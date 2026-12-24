import ProductsPage from "@/Components/ProductsPage/ProductsPage";
import TaxonomyFaq, { FaqItem } from "@/Components/TaxonomyLinks/TaxonomyFaq";
import TaxonomyLinks, { LinkGroup } from "@/Components/TaxonomyLinks/TaxonomyLinks";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import ShopLayout from "@/Layouts/ShopLayout";
import { BASE_URL } from "@/environment/environment";
import {
  GetSingleCategoryDetailsResponse,
  SingleCategory,
} from "@/services/bannerBrandCategoryServices";
import { getCategoryKnowledge } from "@/Components/SingleCategoryPage/categoryKnowledge";
import { CategoryLinks, getCategoryLinks } from "@/services/taxonomyLinks";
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

function buildTitle(
  category: SingleCategory,
  slug: string,
  page: number,
): string {
  if (category.metaTitle?.length > 10) {
    return page > 1
      ? `${category.metaTitle} — Page ${page}`
      : category.metaTitle;
  }

  const kb = getCategoryKnowledge(slug);
  const displayName = kb?.displayName ?? category.name ?? slug;
  const base = `${displayName} in Bangladesh — Buy Authentic ${displayName} Online | Bongoboti`;
  return page > 1 ? `${base} — Page ${page}` : base;
}

function buildDescription(category: SingleCategory, slug: string): string {
  if (category.metaDescription?.length > 10) return category.metaDescription;
  if (category.brief?.length > 10) return category.brief;

  const kb = getCategoryKnowledge(slug);
  const name = kb?.displayName ?? category.name ?? slug;
  return `Shop ${name} products in Bangladesh at Bongoboti. Original products, prices in BDT and delivery across Bangladesh.`;
}

function buildKeywords(category: SingleCategory, slug: string): string[] {
  const kb = getCategoryKnowledge(slug);
  const name = kb?.displayName ?? category.name ?? slug;
  const plainName = name;

  const apiKeywords = category.keywords
    ? category.keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean)
    : [];

  const auto = [
    name,
    `${name} Bangladesh`,
    `${name} price in Bangladesh`,
    `buy ${name} online Bangladesh`,
    `authentic ${name} Bangladesh`,
    `best ${plainName} Bangladesh`,
    `${name} Bongoboti`,
    `saree Bangladesh`,
    `${plainName} for wedding Bangladesh`,
    `${plainName} for Eid Bangladesh`,
    `${name} online shopping Bangladesh`,
  ].filter(Boolean);

  return Array.from(new Set([...apiKeywords, ...auto]));
}

// ─── Schema builders ──────────────────────────────────────────────────────────

function buildCollectionPageSchema(
  category: SingleCategory,
  slug: string,
  productCount: number,
  description: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `https://bongoboti.com/category/${slug}#collectionpage`,
    name: `${category.name ?? slug} Products in Bangladesh`,
    description,
    url: `https://bongoboti.com/category/${slug}`,
    numberOfItems: productCount,
    about: {
      "@type": "Thing",
      name: category.name ?? slug,
      description: category.brief || description,
    },
    isPartOf: { "@id": "https://bongoboti.com/#website" },
    publisher: { "@id": "https://bongoboti.com/#organization" },
    inLanguage: "en",
    audience: {
      "@type": "Audience",
      geographicArea: {
        "@type": "Country",
        name: "Bangladesh",
      },
    },
  };
}

function buildItemListSchema(products: any[], slug: string) {
  if (!products.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `https://bongoboti.com/category/${slug}#itemlist`,
    numberOfItems: products.length,
    itemListElement: products.map((product: any, index: number) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `https://bongoboti.com/product/${product.slug}`,
      name: product.name,
    })),
  };
}

/**
 * The category FAQ, shown on the page and mirrored in FAQPage schema. Curated
 * knowledge-base answers are kept, except "where to buy" / "which brands",
 * which claimed every product was imported from South Korea: those are
 * rebuilt from the catalogue.
 */
function buildCategoryFaq(
  slug: string,
  category: SingleCategory,
  productCount: number,
  links: CategoryLinks | null,
): FaqItem[] {
  const kb = getCategoryKnowledge(slug);
  const name = category.name ?? slug;
  const curated = (kb?.faqs ?? []).filter(
    (faq) => !/where to buy|brands does bongoboti carry/i.test(faq.q),
  );
  const items: FaqItem[] = curated.length
    ? curated
    : category.brief?.length > 20
      ? [{ q: `What is ${name}?`, a: category.brief }]
      : [];

  if (productCount > 0) {
    items.push({
      q: `Where can I buy ${name} in Bangladesh?`,
      a: `You can order ${name.toLowerCase()} online at Bongoboti (bongoboti.com/category/${slug}). We currently list ${productCount} product${productCount === 1 ? "" : "s"} in this category and deliver across Bangladesh.`,
    });
  }
  const brandNames = (links?.brands ?? []).slice(0, 6).map((b) => b.name);
  if (brandNames.length > 1) {
    items.push({
      q: `Which ${name.toLowerCase()} brands does Bongoboti carry?`,
      a: `Popular ${name.toLowerCase()} brands at Bongoboti include ${brandNames.slice(0, -1).join(", ")} and ${brandNames[brandNames.length - 1]}. The full list is in the filters on this page.`,
    });
  }
  return items;
}

function buildWebPageSchema(
  category: SingleCategory,
  slug: string,
  description: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `https://bongoboti.com/category/${slug}#webpage`,
    name: `${category.name ?? slug} Products in Bangladesh | Bongoboti`,
    description,
    url: `https://bongoboti.com/category/${slug}`,
    isPartOf: { "@id": "https://bongoboti.com/#website" },
    publisher: { "@id": "https://bongoboti.com/#organization" },
    about: {
      "@type": "Thing",
      name: category.name ?? slug,
    },
    breadcrumb: {
      "@id": `https://bongoboti.com/category/${slug}#breadcrumb`,
    },
  };
}

// ─── generateMetadata ─────────────────────────────────────────────────────────

export const generateMetadata = async ({
  params,
  searchParams,
}: Props): Promise<Metadata> => {
  const { slug } = await params;
  const { page } = await searchParams;
  const pageNumber = Number(page || 1);
  const [categoryData, productData] = await Promise.all([
    getCategoryDetails(slug),
    getProductList({ page, category: slug }),
  ]);
  const category = categoryData?.result;
  const productCount =
    // `count` is the total across all pages and must be consulted first:
    // `results.length` is only this page's slice, and being 0 is not nullish,
    // so it short-circuits the ?? chain and would noindex every page past the
    // last one.
    productData?.count ??
    productData?.results?.length ??
    productData?.result?.products?.length ??
    0;

  if (!category?.name) {
    return {
      title: "Category Not Found | Bongoboti",
      robots: {
        index: false,
        follow: false,
        googleBot: "noindex, nofollow",
      },
    };
  }

  const title = buildTitle(category, slug, pageNumber);
  const description = buildDescription(category, slug);
  const keywords = buildKeywords(category, slug);
  const imageUrl = category.imageUrl
    ? generateProductImage(category.imageUrl)
    : "https://bongoboti.com/images/og-image.jpg";
  // Always the category's current slug: an old slug redirects here.
  const canonical =
    pageNumber > 1
      ? `https://bongoboti.com/category/${category.slug}?page=${pageNumber}`
      : `https://bongoboti.com/category/${category.slug}`;

  const shouldIndex = productCount > 0;

  return {
    title,
    description,
    keywords,
    authors: [{ name: "Bongoboti", url: "https://bongoboti.com" }],
    publisher: "Bongoboti",
    creator: "Bongoboti",
    category: "Sarees",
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
          alt:
            category.imageAlt ||
            `${category.name} products available at Bongoboti Bangladesh`,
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

const CategoryPage = async ({ params, searchParams }: Props) => {
  const { slug } = await params;
  const { page } = await searchParams;
  const accessToken = (await cookies()).get("GMK")?.value;

  const categoryData = await getCategoryDetails(slug);
  const category = categoryData?.result;
  if (!category?.name) notFound();

  // A renamed category's old slug ("hair-tretment") resolves to the category:
  // send visitors and Google to its current URL.
  if (category.slug && category.slug !== slug) {
    const pageNumber = Number(page || 1);
    permanentRedirect(
      `/category/${category.slug}${pageNumber > 1 ? `?page=${pageNumber}` : ""}`,
    );
  }

  const [productData, links] = await Promise.all([
    getProductList({ page, category: slug }),
    getCategoryLinks(slug),
  ]);

  const products = productData?.results ?? productData?.result?.products ?? [];
  const productCount = Number(productData?.count ?? products.length) || 0;
  const description = buildDescription(category, slug);
  const parent = links?.productType ?? null;

  // ── Schemas ─────────────────────────────────────────────────────────────────
  // Home › Sarees › Jamdani, matching the visible trail.
  const breadcrumbSchema = getBreadcrumbSchema(
    [
      { name: "Home", url: "https://bongoboti.com" },
      parent
        ? {
            name: parent.name,
            url: `https://bongoboti.com/main-category/${parent.slug}`,
          }
        : { name: "Categories", url: "https://bongoboti.com/categories" },
      { name: category.name, url: `https://bongoboti.com/category/${slug}` },
    ],
    `https://bongoboti.com/category/${slug}#breadcrumb`,
  );

  const collectionPageSchema = buildCollectionPageSchema(
    category,
    slug,
    productCount,
    description,
  );
  const itemListSchema = buildItemListSchema(products, slug);
  const webPageSchema = buildWebPageSchema(category, slug, description);
  const faq = buildCategoryFaq(slug, category, productCount, links);

  // ── Internal links ─────────────────────────────────────────────────────────
  const linkGroups: LinkGroup[] = [
    {
      title: `Top ${category.name.toLowerCase()} brands`,
      links: (links?.brands ?? []).map((b) => ({
        href: `/brand/${b.slug}`,
        label: b.name,
        count: b.count,
      })),
    },
    {
      title: parent ? `More in ${parent.name}` : "Related categories",
      links: (links?.relatedCategories ?? []).map((c) => ({
        href: `/category/${c.slug}`,
        label: c.name,
        count: c.count,
      })),
    },
    {
      title: "Browse more",
      links: [
        ...(parent
          ? [{ href: `/main-category/${parent.slug}`, label: `All ${parent.name}` }]
          : []),
        { href: "/categories", label: "All categories" },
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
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
        pageType="category"
        categoryName={slug}
        displayName={category.name}
        parentCrumb={
          parent
            ? { label: parent.name, href: `/main-category/${parent.slug}` }
            : undefined
        }
        heading={`${category.name} Price in Bangladesh`}
        description={category.description}
        // The category photo is often saved as its banner too; that is no banner.
        banner={
          category.banner !== category.imageUrl ? category.banner : undefined
        }
      />

      {/* ── Server-rendered internal links + FAQ ── */}
      <TaxonomyLinks groups={linkGroups} />
      <TaxonomyFaq
        title={`${category.name} FAQs`}
        items={faq}
        schemaId={`https://bongoboti.com/category/${slug}#faqpage`}
      />
    </ShopLayout>
  );
};

export default CategoryPage;

// ─── Data fetchers ────────────────────────────────────────────────────────────

const getCategoryDetails = cache(
  async (slug: string): Promise<GetSingleCategoryDetailsResponse> => {
    const res = await fetch(`${BASE_URL}/categories/single/${slug}`, {
      next: { revalidate: 3600 },
    });
    // A 404 means the category is genuinely gone, and the caller renders
    // notFound(). Anything else is an outage: returning an empty result here
    // would make the caller 404 a category that still exists.
    if (res.status === 404) {
      return { message: "", result: null as any, status: false };
    }
    if (!res.ok) {
      throw new Error(`Category fetch failed (${res.status}) for "${slug}"`);
    }
    return res.json();
  },
);

async function getProductList({
  page,
  category,
}: {
  page?: string;
  category: string;
}) {
  const queryParams = new URLSearchParams();
  if (page) queryParams.append("page", page);
  if (category) queryParams.append("productCategory", category);

  const res = await fetch(
    `${BASE_URL}/products/get-all?${queryParams.toString()}`,
    { next: { revalidate: 300 } },
  );
  // The category itself still exists even when its product list fails to
  // load, so render it empty rather than 404-ing the whole page on a hiccup.
  if (!res.ok) return { status: false, count: 0, results: [] };
  return res.json();
}
