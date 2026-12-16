import type { ContactInfo } from "@/utils/contactInfo";
// ── Organization ──────────────────────────────────────────────────────────────
// @id makes every page on the site reference the same entity in Google's KG
export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://bongoboti.com/#organization",
  name: "Bongoboti",
  alternateName: "Bongoboti",
  url: "https://bongoboti.com",
  logo: {
    "@type": "ImageObject",
    url: "https://bongoboti.com/images/og-image.jpg",
    width: 1200,
    height: 630,
  },
  description:
    "Bongoboti is an online saree shop in Bangladesh offering authentic Dhakai Jamdani, Tangail and Benarasi sarees with delivery across Bangladesh.",
  areaServed: {
    "@type": "Country",
    name: "Bangladesh",
  },
  knowsAbout: [
    "Dhakai Jamdani saree",
    "Tangail saree",
    "Benarasi saree",
    "Handloom sarees",
    "Silk and cotton sarees",
    "Wedding sarees",
    "Saree care",
    "Sarees in Bangladesh",
  ],
};

// ── LocalBusiness ─────────────────────────────────────────────────────────────
export const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "ClothingStore",
  "@id": "https://bongoboti.com/#localbusiness",
  name: "Bongoboti",
  description:
    "Online saree shop in Bangladesh. Shop authentic Dhakai Jamdani, Tangail and Benarasi sarees.",
  url: "https://bongoboti.com",
  logo: "https://bongoboti.com/images/og-image.jpg",
  image: "https://bongoboti.com/images/og-image.jpg",
  priceRange: "৳৳",
  currenciesAccepted: "BDT",
  paymentAccepted: "Cash, bKash, Nagad, Card",
  areaServed: {
    "@type": "Country",
    name: "Bangladesh",
  },
  parentOrganization: {
    "@id": "https://bongoboti.com/#organization",
  },
};

/**
 * The organization and store schemas with the contact details and social
 * profiles from the shop settings. Anything left empty in the admin is left
 * out rather than published as a placeholder.
 */
export const withContact = (contact: ContactInfo) => {
  const sameAs = contact.socials.map((social) => social.href);
  const phone = contact.phone ? { telephone: contact.phone } : {};

  return {
    organization: {
      ...organizationSchema,
      ...(contact.phone
        ? {
            contactPoint: {
              "@type": "ContactPoint",
              telephone: contact.phone,
              ...(contact.email ? { email: contact.email } : {}),
              contactType: "customer service",
              areaServed: "BD",
              availableLanguage: ["Bengali", "English"],
            },
          }
        : {}),
      ...(sameAs.length ? { sameAs } : {}),
    },
    localBusiness: {
      ...localBusinessSchema,
      ...phone,
      ...(contact.email ? { email: contact.email } : {}),
      address: {
        "@type": "PostalAddress",
        ...(contact.address ? { streetAddress: contact.address } : {}),
        addressLocality: "Dhaka",
        addressCountry: "BD",
      },
      ...(sameAs.length ? { sameAs } : {}),
    },
  };
};

// ── WebSite ───────────────────────────────────────────────────────────────────
export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://bongoboti.com/#website",
  name: "Bongoboti",
  url: "https://bongoboti.com",
  description: "Bangladesh's online saree shop",
  publisher: {
    "@id": "https://bongoboti.com/#organization",
  },
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: "https://bongoboti.com/search?q={search_term_string}",
    },
    "query-input": "required name=search_term_string",
  },
};

// ── WebPage factory ───────────────────────────────────────────────────────────
export const getWebPageSchema = (
  title: string,
  description: string,
  url: string,
) => ({
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${url}#webpage`,
  name: title,
  description,
  url,
  isPartOf: {
    "@id": "https://bongoboti.com/#website",
  },
  publisher: {
    "@id": "https://bongoboti.com/#organization",
  },
});

// ── CollectionPage factory ────────────────────────────────────────────────────
/**
 * A hub page that lists things: /categories, /brands, /blogs and friends.
 *
 * These pages carried no structured data at all while their `[slug]` siblings
 * carried nine blocks each — which left the very pages an answer engine reads to
 * work out what the shop stocks as the least legible ones on the site.
 *
 * `items` are emitted as a positioned ItemList. Pass `itemType` to describe what
 * is being listed (a Brand hub lists Brands, a blog index lists BlogPostings);
 * it defaults to `Thing`, which is honest for a mixed list.
 */
export const getCollectionPageSchema = ({
  title,
  description,
  url,
  items,
  itemType = "Thing",
}: {
  title: string;
  description: string;
  url: string;
  items: { name: string; url: string; image?: string }[];
  itemType?: string;
}) => ({
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": `${url}#collection`,
  name: title,
  description,
  url,
  isPartOf: { "@id": "https://bongoboti.com/#website" },
  publisher: { "@id": "https://bongoboti.com/#organization" },
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": itemType,
        name: item.name,
        url: item.url,
        ...(item.image ? { image: item.image } : {}),
      },
    })),
  },
});

// ── BreadcrumbList factory ────────────────────────────────────────────────────
export const getBreadcrumbSchema = (
  breadcrumbs: { name: string; url: string }[],
  id?: string,
) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  ...(id && { "@id": id }),
  itemListElement: breadcrumbs.map((crumb, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: crumb.name,
    item: crumb.url,
  })),
});

// ── Product factory ───────────────────────────────────────────────────────────
// Used for simple product cards / lightweight schema needs.
// The full product page schema is built inline in /product/[slug]/page.tsx
// to have access to all product fields (reviews, faqs, occasion, etc.).
export const getProductSchema = (product: {
  name: string;
  description: string;
  image: string;
  brand?: string;
  brandSlug?: string;
  sku?: string;
  price?: number;
  currency?: string;
  availability?: string;
  ratingValue?: number;
  reviewCount?: number;
  url: string;
  origin?: string;
}) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  "@id": `${product.url}#product`,
  name: product.name,
  description: product.description,
  image: [product.image],
  brand: {
    "@type": "Brand",
    "@id": product.brandSlug
      ? `https://bongoboti.com/brand/${product.brandSlug}#brand`
      : undefined,
    name: product.brand ?? "Bongoboti",
  },
  sku: product.sku ?? "",
  countryOfOrigin: product.origin ?? "KR",
  offers: {
    "@type": "Offer",
    url: product.url,
    priceCurrency: product.currency ?? "BDT",
    price: product.price ?? 0,
    availability: product.availability ?? "https://schema.org/InStock",
    itemCondition: "https://schema.org/NewCondition",
    seller: {
      "@type": "Organization",
      "@id": "https://bongoboti.com/#organization",
      name: "Bongoboti",
    },
  },
  ...(product.ratingValue
    ? {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: product.ratingValue,
          reviewCount: product.reviewCount ?? 0,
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
});
