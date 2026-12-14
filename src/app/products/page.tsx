import ProductsPage from "@/Components/ProductsPage/ProductsPage";
import ShopLayout from "@/Layouts/ShopLayout";
import { BASE_URL } from "@/environment/environment";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";

interface SearchParams {
  size: number;
  page: string;
  brand: string;
  productType: string;
  category: string;
  occasion: string;
  fabric: string;
}

export const generateMetadata = async ({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> => {
  const { page } = await searchParams;
  const pageNumber = Number(page || 1);

  /* ---------------- Build title parts ---------------- */
  const parts: string[] = [];

  const { brand, category, productType, occasion, fabric } =
    await searchParams;

  if (brand) parts.push(brand);
  if (category) parts.push(category);
  if (productType) parts.push(productType);
  if (occasion) parts.push(occasion);
  if (fabric) parts.push(fabric);

  const filterText = parts.length
    ? `${parts.join(" ")} Products`
    : "All Products";

  /* ---------------- Title ---------------- */
  const title =
    pageNumber > 1
      ? `${filterText} - Page ${pageNumber} | Bongoboti`
      : `${filterText} Price In Bangladesh | Bongoboti`;

  /* ---------------- Description ---------------- */
  const description =
    parts.length > 0
      ? `Shop ${filterText.toLowerCase()} at the best price in Bangladesh. 100% authentic sarees available at Bongoboti.`
      : `Shop authentic Dhakai, Tangail and Benarasi sarees at the best price in Bangladesh. Fast delivery and trusted quality from Bongoboti.`;

  /* ---------------- Canonical ---------------- */
  // Prefer clean URLs: omit size and page=1 from canonical
  const queryParams = new URLSearchParams();

  if (page && pageNumber > 1) queryParams.append("page", page);
  if (brand) queryParams.append("brand", brand);
  if (category) queryParams.append("category", category);
  if (productType) queryParams.append("productType", productType);
  // occasion / fabric stay off canonical — they are noindexed thin facets
  // (dedicated /category and /brand routes are the indexable destinations)

  const hasThinFacets = Boolean(occasion || fabric);
  // Index clean /products and brand/category/productType filters; noindex thin occasion and fabric facets
  const shouldIndex = !hasThinFacets;

  const qs = queryParams.toString();
  // Canonical for thin facets points to clean /products to consolidate signals
  const canonical =
    hasThinFacets
      ? "https://bongoboti.com/products"
      : qs
        ? `https://bongoboti.com/products?${qs}`
        : "https://bongoboti.com/products";

  /* ---------------- OG Image (static safe) ---------------- */
  const ogImage = "https://bongoboti.com/images/og-image.jpg";

  return {
    title,
    description,
    keywords: [
      "saree price in Bangladesh",
      "beauty products BD",
      "Bongoboti products",
      filterText.toLowerCase(),
    ],
    alternates: {
      canonical,
    },
    robots: {
      index: shouldIndex,
      follow: true,
      googleBot: shouldIndex
        ? "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        : "noindex, follow",
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "Bongoboti",
      images: [ogImage],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
};

const Products = async ({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) => {
  const accessToken = (await cookies()).get("GMK")?.value;
  const data = await getProductList(await searchParams);

  const products = data?.results ?? data?.result?.products ?? [];

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: products.map((product: any, index: number) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        name: product.name, // ✅ FIXES YOUR ERROR
        url: `https://bongoboti.com/product/${product.slug}`,
        image: product.mainImageUrl,
        offers: {
          "@type": "Offer",
          price: product.discountPrice,
          priceCurrency: "BDT",
          availability: product.isAvailable
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        },
      },
    })),
  };

  return (
    <ShopLayout>
      {/* ✅ ItemList Schema */}
      {products.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(itemListSchema),
          }}
        />
      )}
      <Suspense fallback={<ProductsPageFallback />}>
        <ProductsPage
          accessToken={accessToken ? accessToken : ""}
          data={data}
          pageType="products"
        />
      </Suspense>
    </ShopLayout>
  );
};

export default Products;

function ProductsPageFallback() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="h-72 animate-pulse rounded-xl bg-gray-100"
        />
      ))}
    </div>
  );
}

async function getProductList({
  size,
  page,
  brand,
  productType,
  category,
  occasion,
  fabric,
}: SearchParams) {
  const queryParams = new URLSearchParams();

  if (size) queryParams.append("size", size.toString());
  if (page) queryParams.append("page", page.toString());
  if (category) queryParams.append("productCategory", category);
  if (productType) queryParams.append("productType", productType);
  if (occasion) queryParams.append("occasion", occasion);
  if (brand) queryParams.append("brand", brand);
  if (fabric) queryParams.append("fabric", fabric);

  const filter = queryParams.toString();
  const res = await fetch(`${BASE_URL}/products/get-all?${filter}`, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    notFound();
    throw new Error("Failed to fetch data");
  }

  return res.json();
}