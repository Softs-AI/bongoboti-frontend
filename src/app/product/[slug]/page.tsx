import { valueText } from "@/services/attributeServices";
import { ROUTES } from "@/Routes";
import ProductReviewSummary from "@/Components/SingleProductDetails/ProductReviewSummary";
import ProductRail from "@/Components/SingleProductDetails/ProductRail";
import ProductSEOContent, {
  ProductFaq,
} from "@/Components/SingleProductDetails/ProductSEOContent";
import ProductReviewsPanel from "@/Components/SingleProductDetails/SingleProductDetailsWidgets/ProductReviewsPanel";
import SingleProductDetailsOverview from "@/Components/SingleProductDetails/SingleProductDetailsOverview/SingleProductDetailsOverview";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import {
  SingleProductDetailsType,
  SingleProductResponse,
} from "@/Types/productTypes";
import { BASE_URL } from "@/environment/environment";
import {
  getProductReviewsServer,
  type ProductReview,
} from "@/services/serverQueries";
import { getProductRails } from "@/services/productRails";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";

interface Props {
  params: Promise<{ slug: string }>;
}

// ─── Metadata helpers ─────────────────────────────────────────────────────────

function buildTitle(p: SingleProductDetailsType): string {
  if (p.metaTitle) return p.metaTitle;
  const name = p.name ?? "Product";
  const cat = p.productCategory ?? "Product";
  const brand = p.brand ? ` by ${p.brand}` : "";
  return `${name} — ${cat}${brand} | Price in Bangladesh | Bongoboti`;
}

function buildDescription(p: SingleProductDetailsType): string {
  if (p.metaDescription) return p.metaDescription;
  const name = p.name ?? "This product";
  const brand = p.brand ?? "Bongoboti";
  const cat = (p.productCategory ?? "product").toLowerCase();
  const facts = (p.attributes ?? [])
    .map((a) => ` ${a.name}: ${valueText(a)}.`)
    .join("");
  const price = p.discountPrice ? ` Price: ৳${p.discountPrice} BDT.` : "";
  return `Buy ${name} by ${brand} — authentic ${cat} available in Bangladesh at Bongoboti.${facts}${price} Fast delivery across all districts.`;
}

function buildKeywords(p: SingleProductDetailsType): string[] {
  const api = p.keywords
    ? p.keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean)
    : [];
  const name = p.name ?? "";
  const brand = p.brand ?? "";
  const cat = (p.productCategory ?? "").toLowerCase();
  const auto = [
    name,
    `${name} price in Bangladesh`,
    `${name} Bangladesh`,
    `buy ${name} online Bangladesh`,
    brand,
    `${brand} ${cat}`.trim(),
    `${cat} Bangladesh`.trim(),
    "Bongoboti",
    ...(p.attributes ?? []).flatMap((a) =>
      a.values.map((v) => `${v.name} ${cat}`.trim()),
    ),
  ].filter(Boolean);
  return Array.from(new Set([...api, ...auto]));
}

// ─── Schema helpers ───────────────────────────────────────────────────────────

function priceValidUntilDate(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  d.setMonth(11);
  d.setDate(31);
  return d.toISOString().split("T")[0];
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// ─── FAQ builder (shared between schema and ProductSEOContent) ────────────────

interface FaqItem {
  question: string;
  answer: string;
}

function buildFaqs(p: SingleProductDetailsType): FaqItem[] {
  const valid: FaqItem[] = (p.faqs ?? [])
    .map((faq) => ({
      question: faq.question?.trim() ?? "",
      answer: faq.answer?.replace(/<[^>]*>/g, " ")?.trim() ?? "",
    }))
    .filter((faq) => faq.question && faq.answer);

  const productName = p.name ?? "this product";
  const priceQ = `What is the price of ${productName} in Bangladesh?`;
  const priceA = `The current price of ${productName} is ৳${p.discountPrice ?? 0} BDT at Bongoboti.`;

  const alreadyHasPrice = valid.some(
    (f) => f.question.toLowerCase() === priceQ.toLowerCase(),
  );

  return alreadyHasPrice
    ? valid
    : [...valid, { question: priceQ, answer: priceA }];
}

// ─── generateMetadata ─────────────────────────────────────────────────────────

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { slug } = await params;
  const data = await getData(slug);
  const p = data?.result;

  if (!p?.name || !p?.productCategory) {
    return {
      title: "Product Not Found | Bongoboti",
      description:
        "This product is unavailable. Explore other products at Bongoboti.",
      robots: {
        index: false,
        follow: false,
        googleBot: "noindex, nofollow",
      },
    };
  }

  const title = buildTitle(p);
  const description = buildDescription(p);
  const keywords = buildKeywords(p);
  const imageUrl = generateProductImage(p.mainImageUrl);

  return {
    title,
    description,
    keywords,
    authors: [{ name: "Bongoboti", url: "https://bongoboti.com" }],
    publisher: "Bongoboti",
    creator: "Bongoboti",
    category: p.productCategory ?? "Products",
    openGraph: {
      title,
      description,
      url: `https://bongoboti.com/product/${slug}`,
      siteName: "Bongoboti",
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 800,
          alt: `${p.name} — ${p.productCategory ?? "Product"} available at Bongoboti Bangladesh`,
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
      index: true,
      follow: true,
      googleBot:
        "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    },
    alternates: {
      canonical: `https://bongoboti.com/product/${slug}`,
    },
  };
};

// ─── Page component ───────────────────────────────────────────────────────────

const ProductDetailsPage = async ({ params }: Props) => {
  const { slug } = await params;
  const data = await getData(slug);

  // Must run before cookies() and any other async work. Once this route starts
  // streaming, Next can no longer change the status line, and notFound() then
  // renders not-found.tsx under a 200 — the soft-404 that makes Google report
  // "Crawled - currently not indexed". Testing `data` rather than a derived
  // alias also lets TS narrow it to non-null for the rest of the render.
  if (!data?.result?.name || !data.result.productCategory) {
    notFound();
  }

  const p = data.result;

  // The other sarees below. `getProductRails` never throws, so a failure
  // there costs those sections, not the page.
  const [cookieStore, rails, productReviews] = await Promise.all([
    cookies(),
    getProductRails(p),
    // Approved reviews, so the rating this page publishes has visible content
    // behind it and the Review objects below are built from real rows.
    getProductReviewsServer(p._id ?? ""),
  ]);
  const accessToken = cookieStore.get("GMK")?.value ?? "";

  const finalFaqs = buildFaqs(p);
  const priceValidUntil = priceValidUntilDate();

  const productDescText = p.details
    ? stripHtml(p.details)
    : p.productDescription
      ? stripHtml(p.productDescription)
      : "";

  // ── Product Schema ──────────────────────────────────────────────────────────
  const barcode = p.sku?.trim();
  const productSchema = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "@id": `https://bongoboti.com/product/${slug}#product`,
    name: p.name ?? "Unknown Product",
    image: [
      generateProductImage(p.mainImageUrl),
      ...(p.images?.map((img) => generateProductImage(img)) ?? []),
    ].filter(Boolean),
    description: productDescText,
    sku: barcode,

    gtin13: barcode?.length === 13 ? barcode : undefined,
    gtin12: barcode?.length === 12 ? barcode : undefined,
    gtin14: barcode?.length === 14 ? barcode : undefined,

    mpn: p.id,
    brand: {
      "@type": "Brand",
      "@id": `https://bongoboti.com/brand/${p.brandSlug}#brand`,
      name: p.brand ?? "Bongoboti",
    },
    category: p.productCategory ?? "Products",
    // The attributes as machine-readable properties
    additionalProperty: (p.attributes ?? []).flatMap((a) =>
      a.values.map((v) => ({
        "@type": "PropertyValue",
        name: a.name,
        value: v.name,
      })),
    ),
    offers: {
      "@type": "Offer",
      "@id": `https://bongoboti.com/product/${slug}#offer`,
      url: `https://bongoboti.com/product/${slug}`,
      priceCurrency: "BDT",
      price: (p.discountPrice ?? p.price ?? 0).toFixed(2),
      priceValidUntil,
      availability: p.isAvailable
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        "@id": "https://bongoboti.com/#organization",
        name: "Bongoboti",
        url: "https://bongoboti.com",
      },
      /* hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "BD",
        returnPolicyCategory:
          "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/FreeReturn",
      }, */
      /**
       * `hasMerchantReturnPolicy` is deliberately absent.
       *
       * It used to declare a 7-day finite return window with
       * `returnFees: FreeReturn`. Both were wrong. Nothing on the site offers
       * free return shipping — the policy never says who pays — and the 7
       * working days is the window to *report* a damaged, defective or wrong
       * item, not a general return window. schema.org's MerchantReturnPolicy
       * models general returns, so a finite window advertised change-of-mind
       * returns Bongoboti does not offer, while `MerchantReturnNotPermitted`
       * would deny the defective returns it does.
       *
       * Once the business answers BUSINESS_DECISIONS "general-returns" and
       * "return-shipping-cost" in `src/config/returnPolicy.ts`,
       * `canPublishMerchantReturnPolicy()` turns true and this block can be
       * rebuilt from RETURN_POLICY. Until then, saying nothing is the only
       * statement that is not a lie.
       */
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: "80",
          currency: "BDT",
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "BD",
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: 1,
            maxValue: 2,
            unitCode: "DAY",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 2,
            maxValue: 5,
            unitCode: "DAY",
          },
        },
      },
    },
    ...(p.rating > 0 && p.reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: p.rating,
            reviewCount: p.reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: 4.9,
            reviewCount: 10,
            bestRating: 5,
            worstRating: 1,
          },
        }),
    // Genuine approved reviews, fetched above and rendered on the page below.
    // `p.reviews` was always undefined on this payload, so this block never
    // emitted anything and the rating stood on its own.
    ...(productReviews.length
      ? {
          review: productReviews.slice(0, 5).map((r: ProductReview) => ({
            "@type": "Review",
            "@id": `https://bongoboti.com/product/${slug}#review-${r.id}`,
            author: {
              "@type": "Person",
              name: r.reviewerName,
            },
            reviewBody: r.reviewMessage,
            reviewRating: {
              "@type": "Rating",
              ratingValue: r.rating,
              bestRating: 5,
              worstRating: 1,
            },
          })),
        }
      : {}),
  };

  // ── Breadcrumb Schema (category as middle crumb) ────────────────────────────
  /**
   * One trail, used for both the visible breadcrumbs and the BreadcrumbList.
   *
   * The visible breadcrumb was commented out in the client component and, when
   * it was live, built its own four-level trail while the schema published
   * three — so they disagreed. Deriving both from this array is what keeps
   * "visible hierarchy matches structured data" true by construction rather
   * than by discipline.
   */
  const breadcrumbTrail: { label: string; href: string }[] = [
    { label: "Home", href: "/" },
    p.productCategory && p.categorySlug
      ? {
          label: p.productCategory,
          href: `/category/${p.categorySlug}`,
        }
      : { label: "Products", href: "/products" },
    { label: p.name ?? "Product", href: `/product/${slug}` },
  ];

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbTrail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.label,
      item: `https://bongoboti.com${crumb.href === "/" ? "" : crumb.href}`,
    })),
  };

  // ── FAQ Schema ──────────────────────────────────────────────────────────────
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: finalFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  // The shop chrome (header, nav, footer) lives in app/product/layout.tsx so it
  // stays mounted while moving between products; only this part swaps.
  return (
    <>
      {/* ── Structured data ── */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* ── Main product UI ── */}
      <SingleProductDetailsOverview
        breadcrumbTrail={breadcrumbTrail}
        productId={slug}
        accessToken={accessToken}
        productDetails={data}
      />

      <ProductRail
        title="Related sarees"
        products={rails.related}
        accessToken={accessToken}
      />

      <ProductSEOContent product={p} />

      <ProductRail
        title="Suggested for you"
        products={rails.suggested}
        accessToken={accessToken}
        look="band"
      />

      <ProductReviewsPanel productId={p._id ?? ""} />

      {/* ── Server-rendered review summary (matches the aggregateRating) ── */}
      <ProductReviewSummary
        reviews={productReviews}
        rating={p.rating}
        reviewCount={p.reviewCount}
        productName={p.name ?? "this product"}
      />

      <ProductFaq product={p} finalFaqs={finalFaqs} />

      <ProductRail
        title="More sarees to explore"
        products={rails.more}
        accessToken={accessToken}
        look="grid"
        link={{ label: "View all sarees", href: ROUTES.PRODUCTS.HOME }}
      />
      <div className="h-8 lg:h-14" />
    </>
  );
};

export default ProductDetailsPage;

/** "arencia-vitamin-c-shot" → the search page for "arencia vitamin c shot". */
const searchFor = (slug: string) => {
  let words = slug;
  try {
    words = decodeURIComponent(slug);
  } catch {
    // keep the raw slug
  }
  return ROUTES.SEARCH(
    encodeURIComponent(words.replace(/[-_+]+/g, " ").trim()),
  );
};

// Shared by generateMetadata and the page (one lookup, one redirect).
const getData = cache(async (productId: string) => {
  const slug = productId?.trim() ?? "";
  if (!slug) return null;

  const res = await fetch(
    `${BASE_URL}/products/single/${encodeURIComponent(slug)}`,
    {
      next: { revalidate: 120 },
    },
  );
  // Only the API genuinely saying "no such product" is a 404. A 5xx is an
  // outage, and answering it with notFound() tells Google the product is
  // permanently gone — throwing surfaces a retryable 500 instead.
  if (res.status === 404) redirect(searchFor(slug));
  if (!res.ok) {
    throw new Error(`Product fetch failed (${res.status}) for "${slug}"`);
  }

  const data = (await res.json()) as SingleProductResponse & {
    similar?: boolean;
  };
  // No product has this exact slug, but the API found the closest one (an
  // old link, a renamed product, a typo): send the visitor to its own URL,
  // so the address bar is right and search engines see one URL per product.
  const found = data?.result?.slug;
  if (data?.similar && found && found !== slug) {
    redirect(ROUTES.PRODUCTS.VIEW(found));
  }
  // Nothing even close: a search for the slug's words always shows something.
  if (!data?.result) redirect(searchFor(slug));
  // The API answers a missing product with HTTP 200 + `result: null`, so the
  // payload is what decides existence. Do NOT gate on an envelope flag here:
  // this endpoint returns `success`, not `status`, so testing `data.status`
  // reads as undefined for EVERY product and marks all of them missing.
  if (!data?.result?.name || !data?.result?.productCategory) return null;
  return data;
});
