import ProductsPage from "@/Components/ProductsPage/ProductsPage";
import TaxonomyLinks, { LinkGroup } from "@/Components/TaxonomyLinks/TaxonomyLinks";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import ShopLayout from "@/Layouts/ShopLayout";
import { BASE_URL } from "@/environment/environment";
import { GetSingleCategoryDetailsResponse } from "@/services/bannerBrandCategoryServices";
import { getProductTypeLinks } from "@/services/taxonomyLinks";
import { getBreadcrumbSchema } from "@/utils/seoSchema";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";

/**
 * Main category (product type) hub: /main-category/saree etc.
 *
 * It used to have no <h1>, no structured data, no links to its categories, no
 * caching (every visit hit the backend) and was indexed even when empty; and
 * products stored under a category name instead of its slug never showed
 * here (fixed in the data and in the admin form).
 */

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export const generateMetadata = async ({
  params,
  searchParams,
}: Props): Promise<Metadata> => {
  const { slug } = await params;
  const { page } = await searchParams;
  const pageNumber = Number(page || 1);
  const [data, productData] = await Promise.all([
    getProductTypeDetails(slug),
    getProductList({ page, productType: slug }),
  ]);
  const type = data?.result;
  if (!type?.name) {
    return {
      title: "Category Not Found | Bongoboti",
      robots: { index: false, follow: false },
    };
  }

  const base =
    type.metaTitle?.length > 10
      ? type.metaTitle
      : `${type.name} Products Price in Bangladesh | Bongoboti`;
  const title = pageNumber > 1 ? `${base} — Page ${pageNumber}` : base;
  const description =
    (type.metaDescription?.length > 10 && type.metaDescription) ||
    (type.brief?.length > 10 && type.brief) ||
    `Shop ${type.name.toLowerCase()} products in Bangladesh at Bongoboti, with prices in BDT and delivery across Bangladesh.`;
  const canonical =
    pageNumber > 1
      ? `https://bongoboti.com/main-category/${type.slug}?page=${pageNumber}`
      : `https://bongoboti.com/main-category/${type.slug}`;
  const shouldIndex = Number(productData?.count ?? 0) > 0;

  return {
    title,
    description,
    keywords: type.keywords,
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "Bongoboti",
      images: [generateProductImage(type.imageUrl)],
      type: "website",
      locale: "en_BD",
    },
    robots: {
      index: shouldIndex,
      follow: true,
      googleBot: shouldIndex
        ? "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        : "noindex, follow",
    },
    alternates: { canonical },
  };
};

const MainCategoryPage = async ({ params, searchParams }: Props) => {
  const { slug } = await params;
  const { page } = await searchParams;
  const accessToken = (await cookies()).get("GMK")?.value;

  const typeData = await getProductTypeDetails(slug);
  const type = typeData?.result;
  if (!type?.name) notFound();

  if (type.slug && type.slug !== slug) {
    const pageNumber = Number(page || 1);
    permanentRedirect(
      `/main-category/${type.slug}${pageNumber > 1 ? `?page=${pageNumber}` : ""}`,
    );
  }

  const [data, links] = await Promise.all([
    getProductList({ page, productType: slug }),
    getProductTypeLinks(slug),
  ]);
  const products = data?.results ?? [];
  const url = `https://bongoboti.com/main-category/${slug}`;

  const breadcrumbSchema = getBreadcrumbSchema(
    [
      { name: "Home", url: "https://bongoboti.com" },
      { name: "Categories", url: "https://bongoboti.com/categories" },
      { name: type.name, url },
    ],
    `${url}#breadcrumb`,
  );
  const collectionPageSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collectionpage`,
    name: `${type.name} Products in Bangladesh`,
    url,
    numberOfItems: Number(data?.count ?? products.length) || 0,
    breadcrumb: { "@id": `${url}#breadcrumb` },
    isPartOf: { "@id": "https://bongoboti.com/#website" },
    publisher: { "@id": "https://bongoboti.com/#organization" },
    // The categories under this hub, as the page's main sections.
    hasPart: (links?.categories ?? []).map((c) => ({
      "@type": "CollectionPage",
      name: c.name,
      url: `https://bongoboti.com/category/${c.slug}`,
    })),
  };
  const itemListSchema = products.length
    ? {
        "@context": "https://schema.org",
        "@type": "ItemList",
        "@id": `${url}#itemlist`,
        numberOfItems: products.length,
        itemListElement: products.map((product: any, index: number) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `https://bongoboti.com/product/${product.slug}`,
          name: product.name,
        })),
      }
    : null;

  const linkGroups: LinkGroup[] = [
    {
      title: `Shop ${type.name} by category`,
      links: (links?.categories ?? []).map((c) => ({
        href: `/category/${c.slug}`,
        label: c.name,
        count: c.count,
      })),
    },
    {
      title: `Top ${type.name} brands`,
      links: (links?.brands ?? []).map((b) => ({
        href: `/brand/${b.slug}`,
        label: b.name,
        count: b.count,
      })),
    },
    {
      title: "Other main categories",
      links: (links?.otherTypes ?? []).map((t) => ({
        href: `/main-category/${t.slug}`,
        label: t.name,
      })),
    },
  ];

  return (
    <ShopLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionPageSchema) }}
      />
      {itemListSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
        />
      )}
      <ProductsPage
        accessToken={accessToken ? accessToken : ""}
        data={data}
        pageType="main-category"
        categoryName={slug}
        displayName={type.name}
        heading={`${type.name} Products in Bangladesh`}
        description={type.description}
        banner={type.banner}
      />
      <TaxonomyLinks groups={linkGroups} />
    </ShopLayout>
  );
};

export default MainCategoryPage;

async function getProductList({
  page,
  productType,
}: {
  page?: string;
  productType: string;
}) {
  const queryParams = new URLSearchParams();
  if (page) queryParams.append("page", page.toString());
  if (productType) queryParams.append("productType", productType);

  const res = await fetch(`${BASE_URL}/products/get-all?${queryParams}`, {
    next: { revalidate: 300 },
  });
  // The hub still exists when its product list fails to load: render it empty.
  if (!res.ok) return { status: false, count: 0, results: [] };
  return res.json();
}

const getProductTypeDetails = cache(
  async (slug: string): Promise<GetSingleCategoryDetailsResponse> => {
    const res = await fetch(`${BASE_URL}/product-types/single/${slug}`, {
      next: { revalidate: 3600 },
    });
    if (res.status === 404) {
      return { message: "", result: null as any, status: false };
    }
    if (!res.ok) {
      throw new Error(`Main category fetch failed (${res.status}) for "${slug}"`);
    }
    return res.json();
  },
);
