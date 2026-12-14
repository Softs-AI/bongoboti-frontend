import ProductsPage from "@/Components/ProductsPage/ProductsPage";
import TaxonomyFaq, { FaqItem } from "@/Components/TaxonomyLinks/TaxonomyFaq";
import TaxonomyLinks, { LinkGroup } from "@/Components/TaxonomyLinks/TaxonomyLinks";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import ShopLayout from "@/Layouts/ShopLayout";
import { BASE_URL } from "@/environment/environment";
import {
  GetSingleBrandDetailsResponse,
  SingleBrand,
} from "@/services/bannerBrandCategoryServices";
import {
  BrandLinks,
  getBrandLinks,
  originAdjective,
  originCountryCode,
} from "@/services/taxonomyLinks";
import { getBreadcrumbSchema } from "@/utils/seoSchema";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

// ─── Metadata helpers ─────────────────────────────────────────────────────────

/**
 * Fallbacks no longer call every brand "Korean": the brand's origin comes from
 * where its products are made (Neutrogena, CeraVe, Minimalist... are not).
 */
function buildTitle(
  brand: SingleBrand,
  page: number,
  links: BrandLinks | null,
): string {
  const adjective = originAdjective(links?.origin?.name);
  const base =
    brand.metaTitle?.length > 10
      ? brand.metaTitle
      : `${brand.name} ${adjective ? `${adjective} ` : ""}Products Price in Bangladesh | Bongoboti`;
  return page > 1 ? `${base} — Page ${page}` : base;
}

function buildDescription(brand: SingleBrand, links?: BrandLinks | null): string {
  if (brand.metaDescription?.length > 10) return brand.metaDescription;
  if (brand.brief?.length > 10) return brand.brief;
  const adjective = originAdjective(links?.origin?.name);
  return `Shop ${brand.name}${adjective ? ` ${adjective}` : ""} products in Bangladesh at Bongoboti. Original products with delivery across Bangladesh.`;
}

function buildKeywords(brand: SingleBrand): string[] {
  const apiKeywords = brand.keywords
    ? brand.keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean)
    : [];

  const auto = [
    brand.name,
    `${brand.name} products Bangladesh`,
    `${brand.name} price in Bangladesh`,
    `buy ${brand.name} Bangladesh`,
    `${brand.name} saree`,
    `authentic ${brand.name}`,
    `${brand.name} Bongoboti`,
    `${brand.name} saree price Bangladesh`,
    `${brand.name} review Bangladesh`,
    `best ${brand.name} products`,
    `${brand.name} online Bangladesh`,
  ].filter(Boolean);

  return Array.from(new Set([...apiKeywords, ...auto]));
}

// ─── Schema builders ──────────────────────────────────────────────────────────

function buildBrandSchema(
  brand: SingleBrand,
  slug: string,
  links: BrandLinks | null,
) {
  const country = links?.origin?.name;
  const code = originCountryCode(country);
  return {
    "@context": "https://schema.org",
    "@type": "Brand",
    "@id": `https://bongoboti.com/brand/${slug}#brand`,
    name: brand.name,
    description: buildDescription(brand, links),
    url: `https://bongoboti.com/brand/${slug}`,
    logo: brand.imageUrl ? generateProductImage(brand.imageUrl) : undefined,
    image: brand.imageUrl ? generateProductImage(brand.imageUrl) : undefined,
    // Only when the catalogue says where the products come from.
    ...(country
      ? {
          countryOfOrigin: {
            "@type": "Country",
            name: country,
            ...(code ? { identifier: code } : {}),
          },
        }
      : {}),
  };
}

function buildCollectionPageSchema(
  brand: SingleBrand,
  slug: string,
  productCount: number,
  links: BrandLinks | null,
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `https://bongoboti.com/brand/${slug}#collectionpage`,
    name: `${brand.name} Products in Bangladesh`,
    description: buildDescription(brand, links),
    url: `https://bongoboti.com/brand/${slug}`,
    numberOfItems: productCount,
    about: {
      "@id": `https://bongoboti.com/brand/${slug}#brand`,
    },
    breadcrumb: { "@id": `https://bongoboti.com/brand/${slug}#breadcrumb` },
    isPartOf: {
      "@id": "https://bongoboti.com/#website",
    },
    publisher: {
      "@id": "https://bongoboti.com/#organization",
    },
  };
}

function buildItemListSchema(products: any[], slug: string) {
  if (!products.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `https://bongoboti.com/brand/${slug}#itemlist`,
    name: `Products`,
    numberOfItems: products.length,
    itemListElement: products.map((product: any, index: number) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `https://bongoboti.com/product/${product.slug}`,
      name: product.name,
    })),
  };
}

const taka = (value: number) => `৳${Math.round(value).toLocaleString("en-US")}`;

/**
 * A short FAQ built from the catalogue (what the brand sells here, its price
 * range, where it comes from), shown on the page and mirrored in FAQPage
 * schema. It replaces 22 template answers that claimed every brand was Korean
 * and "directly imported from South Korea".
 */
function buildBrandFaq(
  brand: SingleBrand,
  slug: string,
  productCount: number,
  links: BrandLinks | null,
): FaqItem[] {
  const name = brand.name;
  const items: FaqItem[] = [];
  const categoryNames = (links?.categories ?? []).slice(0, 5).map((c) => c.name.toLowerCase());

  if (productCount > 0) {
    items.push({
      q: `Where can I buy ${name} in Bangladesh?`,
      a: `You can order ${name} online at Bongoboti (bongoboti.com/brand/${slug}). We currently list ${productCount} ${name} product${productCount === 1 ? "" : "s"} and deliver across Bangladesh.`,
    });
  }
  if (categoryNames.length) {
    items.push({
      q: `Which ${name} products does Bongoboti sell?`,
      a: `Bongoboti's ${name} range includes ${categoryNames.length > 1 ? `${categoryNames.slice(0, -1).join(", ")} and ${categoryNames[categoryNames.length - 1]}` : categoryNames[0]}. See every product with its current price on this page.`,
    });
  }
  if (links?.priceRange && links.priceRange.max > 0) {
    const { min, max } = links.priceRange;
    items.push({
      q: `What is the price of ${name} products in Bangladesh?`,
      a:
        min === max
          ? `${name} products in stock at Bongoboti are currently ${taka(min)}. Prices are shown in BDT on each product.`
          : `${name} products in stock at Bongoboti currently range from ${taka(min)} to ${taka(max)}. Prices are shown in BDT on each product.`,
    });
  }
  const adjective = originAdjective(links?.origin?.name);
  if (adjective) {
    items.push({
      q: `Is ${name} a ${adjective} brand?`,
      a: `The ${name} products we sell are made in ${/^korea$/i.test(links!.origin!.name) ? "South Korea" : links!.origin!.name}. Each product page lists its origin.`,
    });
  }
  items.push({
    q: `Are ${name} products at Bongoboti original?`,
    a: `Yes. Bongoboti sells original ${name} products. If anything arrives damaged or not as described, our return and refund policy covers it.`,
  });
  return items;
}

// ─── generateMetadata ─────────────────────────────────────────────────────────

export const generateMetadata = async ({
  params,
  searchParams,
}: Props): Promise<Metadata> => {
  const { slug } = await params;
  const { page } = await searchParams;
  const pageNumber = Number(page || 1);
  const [brandData, productData, links] = await Promise.all([
    getBrandDetails(slug),
    getProductList({ page, brand: slug }),
    getBrandLinks(slug),
  ]);
  const brand = brandData?.result;
  const productCount =
    // `count` is the total across all pages and must be consulted first:
    // `results.length` is only this page's slice, and being 0 is not nullish,
    // so it short-circuits the ?? chain and would noindex every page past the
    // last one.
    productData?.count ??
    productData?.results?.length ??
    productData?.result?.products?.length ??
    0;

  if (!brand?.name) {
    return {
      title: "Brand Not Found | Bongoboti",
      robots: { index: false, follow: false, googleBot: "noindex, nofollow" },
    };
  }

  const title = buildTitle(brand, pageNumber, links);
  const description = buildDescription(brand, links);
  const keywords = buildKeywords(brand);
  const imageUrl = brand.imageUrl
    ? generateProductImage(brand.imageUrl)
    : "https://bongoboti.com/images/og-image.jpg";
  // Always the brand's current slug: an old slug redirects here.
  const canonical =
    pageNumber > 1
      ? `https://bongoboti.com/brand/${brand.slug}?page=${pageNumber}`
      : `https://bongoboti.com/brand/${brand.slug}`;

  const shouldIndex = productCount > 0;

  return {
    title,
    description,
    keywords,
    authors: [{ name: "Bongoboti", url: "https://bongoboti.com" }],
    publisher: "Bongoboti",
    creator: "Bongoboti",
    category: "Beauty",
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "Bongoboti",
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 800,
          alt: brand.imageAlt || `${brand.name} products at Bongoboti Bangladesh`,
        },
      ],
      type: "website",
      locale: "en_BD",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
      site: "@bongoboti",
    },
    robots: {
      index: shouldIndex,
      follow: true,
      googleBot: shouldIndex
        ? "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        : "noindex, follow",
    },
    alternates: {
      canonical,
    },
  };
};

// ─── Page component ───────────────────────────────────────────────────────────

const BrandPage = async ({ params, searchParams }: Props) => {
  const { slug } = await params;
  const { page } = await searchParams;
  const accessToken = (await cookies()).get("GMK")?.value;

  const brandData = await getBrandDetails(slug);
  const brand = brandData?.result;
  if (!brand?.name) notFound();

  // An old or malformed slug (a renamed brand, "-drmelaxin") resolves to the
  // brand: send visitors and Google to its current URL.
  if (brand.slug && brand.slug !== slug) {
    const pageNumber = Number(page || 1);
    permanentRedirect(
      `/brand/${brand.slug}${pageNumber > 1 ? `?page=${pageNumber}` : ""}`,
    );
  }

  const [productData, links] = await Promise.all([
    getProductList({ page, brand: slug }),
    getBrandLinks(slug),
  ]);

  const products = productData?.results ?? productData?.result?.products ?? [];
  const productCount = Number(productData?.count ?? products.length) || 0;

  // ── Schemas ─────────────────────────────────────────────────────────────────
  const breadcrumbSchema = getBreadcrumbSchema(
    [
      { name: "Home", url: "https://bongoboti.com" },
      { name: "Brands", url: "https://bongoboti.com/brands" },
      { name: brand.name, url: `https://bongoboti.com/brand/${slug}` },
    ],
    `https://bongoboti.com/brand/${slug}#breadcrumb`,
  );

  const brandSchema = buildBrandSchema(brand, slug, links);
  const collectionPageSchema = buildCollectionPageSchema(
    brand,
    slug,
    productCount,
    links,
  );
  const itemListSchema = buildItemListSchema(products, slug);
  const faq = buildBrandFaq(brand, slug, productCount, links);

  // ── Internal links ─────────────────────────────────────────────────────────
  const adjective = originAdjective(links?.origin?.name);
  const linkGroups: LinkGroup[] = [
    {
      title: `Shop the categories ${brand.name} makes`,
      links: (links?.categories ?? []).map((c) => ({
        href: `/category/${c.slug}`,
        label: c.name,
      })),
    },
    {
      title: `Brands similar to ${brand.name}`,
      links: (links?.relatedBrands ?? []).map((b) => ({
        href: `/brand/${b.slug}`,
        label: b.name,
      })),
    },
    {
      title: "Browse more",
      links: [
        ...(links?.productTypes ?? []).map((t) => ({
          href: `/main-category/${t.slug}`,
          label: `All ${t.name}`,
        })),
        ...(links?.origin?.slug && adjective
          ? [{ href: `/origin/${links.origin.slug}`, label: `${adjective} beauty` }]
          : []),
        { href: "/brands", label: "All brands" },
      ],
    },
  ];

  return (
    <ShopLayout>
      {/* ── Structured Data ── */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(brandSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(collectionPageSchema),
        }}
      />
      {itemListSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
        />
      )}

      {/* ── Product listing (client component) ── */}
      <ProductsPage
        accessToken={accessToken ?? ""}
        data={productData}
        pageType="brand"
        brandName={slug}
        displayName={brand.name}
        heading={`${brand.name} Products in Bangladesh`}
        description={brand.description}
        banner={brand.banner}
      />

      {/* ── Server-rendered internal links + FAQ ── */}
      <TaxonomyLinks groups={linkGroups} />
      <TaxonomyFaq
        title={`${brand.name} FAQs`}
        items={faq}
        schemaId={`https://bongoboti.com/brand/${slug}#faqpage`}
      />
    </ShopLayout>
  );
};

export default BrandPage;

// ─── Data fetchers ────────────────────────────────────────────────────────────

const getBrandDetails = cache(
  async (slug: string): Promise<GetSingleBrandDetailsResponse> => {
    const res = await fetch(`${BASE_URL}/brands/single/${slug}`, {
      next: { revalidate: 3600 },
    });
    // A 404 means the brand is genuinely gone, and the caller renders
    // notFound(). Anything else is an outage: returning an empty result here
    // would make the caller 404 a brand that still exists.
    if (res.status === 404) {
      return { message: "", result: null as any, status: false };
    }
    if (!res.ok) {
      throw new Error(`Brand fetch failed (${res.status}) for "${slug}"`);
    }
    return res.json();
  },
);

async function getProductList({
  page,
  brand,
}: {
  page?: string;
  brand: string;
}) {
  const queryParams = new URLSearchParams();
  if (page) queryParams.append("page", page);
  if (brand) queryParams.append("brand", brand);

  const res = await fetch(
    `${BASE_URL}/products/get-all?${queryParams.toString()}`,
    {
      next: { revalidate: 120 },
    },
  );
  // The brand itself still exists even when its product list fails to
  // load, so render it empty rather than 404-ing the whole page on a hiccup.
  if (!res.ok) return { status: false, count: 0, results: [] };
  return res.json();
}
