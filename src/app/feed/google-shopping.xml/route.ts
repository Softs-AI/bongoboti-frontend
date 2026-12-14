import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { BASE_URL } from "@/environment/environment";
import { withTimeout } from "@/services/serverFetch";

/**
 * Google Merchant Center product feed.
 *
 * Served at /feed/google-shopping.xml as RSS 2.0 with the `g:` namespace, which
 * is the format Merchant Center ingests from a scheduled fetch.
 *
 * It reads the same `/products/get-all` endpoint the website's listing pages
 * use, so price, availability, name, brand, image and URL cannot drift from
 * what a shopper sees or from what the product page's Product/Offer JSON-LD
 * publishes.
 *
 * Nothing here is invented. A product missing a field Google requires is
 * skipped rather than padded — a rejected item is recoverable, a wrong price is
 * a Merchant Center suspension.
 */

const SITE = "https://bongoboti.com";
const CURRENCY = "BDT";

/** Matches the page size the sitemap already uses against this endpoint. */
const FEED_SIZE = 2000;

/**
 * Rebuild hourly. Long enough that a crawl does not hammer the API, short
 * enough that a price change reaches Merchant Center the same day — stale
 * prices are the main cause of item disapproval.
 */
export const revalidate = 3600;

interface FeedProduct {
  id?: string;
  _id?: string;
  slug?: string;
  name?: string;
  brand?: string;
  productCategory?: string;
  mainImageUrl?: string;
  price?: number;
  discountPrice?: number;
  isAvailable?: boolean;
}

/** Characters that are simply not legal in XML 1.0 text. */
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;

/** XML text escaping. Product names legitimately contain & and quotes. */
function xml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
    .replace(CONTROL_CHARS, "");
}

const tag = (name: string, value: string) => `<${name}>${xml(value)}</${name}>`;

/**
 * The listing endpoint does not return the product's marketing copy, so the
 * description is composed from fields that are on the record — name, brand and
 * category. Every token is real product data; nothing is asserted that the
 * catalogue does not already say. Returning `details` from `/products/get-all`
 * is a small backend change that would let this carry the real description.
 */
function describe(product: FeedProduct): string {
  const lead = [product.name, product.brand ? `by ${product.brand}` : ""]
    .filter(Boolean)
    .join(" ");
  const category = product.productCategory
    ? `${product.productCategory} available at Bongoboti in Bangladesh.`
    : "Available at Bongoboti in Bangladesh.";
  return `${lead}. ${category}`;
}

function item(product: FeedProduct): string | null {
  const { slug, name, mainImageUrl } = product;
  const offerId = product.id || product._id;

  // Google requires id, title, link, image_link, price and availability. A
  // record missing any of them is dropped rather than guessed at.
  if (!offerId || !slug || !name || !mainImageUrl) return null;

  const regular = Number(product.price) || 0;
  const discounted = Number(product.discountPrice) || 0;
  const sells = discounted > 0 ? discounted : regular;
  if (sells <= 0) return null;

  const fields: string[] = [
    tag("g:id", offerId),
    tag("g:title", name),
    tag("g:description", describe(product)),
    tag("g:link", `${SITE}/product/${slug}`),
    tag("g:image_link", generateProductImage(mainImageUrl)),
    tag("g:availability", product.isAvailable ? "in_stock" : "out_of_stock"),
    // `price` is the regular price and `sale_price` the discounted one, so the
    // effective price equals the `discountPrice` that the product page and its
    // Offer JSON-LD both publish.
    tag("g:price", `${(regular > 0 ? regular : sells).toFixed(2)} ${CURRENCY}`),
    tag("g:condition", "new"),
  ];

  if (discounted > 0 && regular > discounted) {
    fields.push(tag("g:sale_price", `${discounted.toFixed(2)} ${CURRENCY}`));
  }

  // Google product taxonomy: Apparel & Accessories > Clothing > Traditional &
  // Ceremonial Clothing > Saris.
  fields.push(tag("g:google_product_category", "Apparel & Accessories > Clothing > Traditional & Ceremonial Clothing > Saris"));

  if (product.brand) fields.push(tag("g:brand", product.brand));
  if (product.productCategory) {
    fields.push(tag("g:product_type", product.productCategory));
  }

  // The catalogue carries no GTIN or MPN. Google's requirement for products
  // without manufacturer identifiers is to say so explicitly, not to omit the
  // question or to pass the internal SKU off as one.
  fields.push(tag("g:identifier_exists", "no"));

  return `    <item>\n      ${fields.join("\n      ")}\n    </item>`;
}

async function getProducts(): Promise<FeedProduct[]> {
  try {
    const res = await fetch(
      `${BASE_URL}/products/get-all?size=${FEED_SIZE}`,
      withTimeout({ next: { revalidate } }, 20000),
    );
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.results) ? data.results : [];
  } catch {
    return [];
  }
}

export async function GET() {
  const products = await getProducts();
  const items = products
    .map(item)
    .filter((entry): entry is string => Boolean(entry));

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Bongoboti — Sarees in Bangladesh</title>
    <link>${SITE}</link>
    <description>Authentic Dhakai Jamdani, Tangail and Benarasi sarees available from Bongoboti in Bangladesh.</description>
${items.join("\n")}
  </channel>
</rss>
`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": `public, max-age=0, s-maxage=${revalidate}, stale-while-revalidate=86400`,
    },
  });
}
