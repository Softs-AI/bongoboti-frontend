import { getAttributesServer } from "@/services/serverQueries";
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
  /** Plus one key per attribute slug. */
  [attribute: string]: string | number;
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

  const params = await searchParams;
  const { brand, category, productType } = params;
  const attributes = await getAttributesServer();
  const chosen = attributes.filter((a) => params[a.slug]);

  if (brand) parts.push(brand);
  if (category) parts.push(category);
  if (productType) parts.push(productType);
  for (const attribute of chosen) {
    for (const slug of String(params[attribute.slug]).split(",")) {
      const value = attribute.values.find((v) => v.slug === slug);
      parts.push(value?.name ?? slug);
    }
  }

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
      ? `Shop ${filterText.toLowerCase()} at the best price in Bangladesh from Bongoboti.`
      : `Shop all products at the best price in Bangladesh from Bongoboti.`;

  /* ---------------- Canonical ---------------- */
  // Prefer clean URLs: omit size and page=1 from canonical
  const queryParams = new URLSearchParams();

  if (page && pageNumber > 1) queryParams.append("page", page);
  if (brand) queryParams.append("brand", brand);
  if (category) queryParams.append("category", category);
  if (productType) queryParams.append("productType", productType);
  // attribute filters stay off canonical — they are noindexed thin facets
  // (the /shop, /category and /brand routes are the indexable destinations)

  const hasThinFacets = chosen.length > 0;
  // Index clean /products and brand/category/productType filters; noindex thin attribute facets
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
      `Bongoboti products`,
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
  ...rest
}: SearchParams) {
  const queryParams = new URLSearchParams();

  if (size) queryParams.append("size", size.toString());
  if (page) queryParams.append("page", page.toString());
  if (category) queryParams.append("productCategory", category);
  if (productType) queryParams.append("productType", productType);
  if (brand) queryParams.append("brand", brand);
  for (const attribute of await getAttributesServer()) {
    const value = rest[attribute.slug];
    if (value) queryParams.append(attribute.slug, String(value));
  }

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