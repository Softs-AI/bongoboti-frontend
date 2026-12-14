import ProductsPage from "@/Components/ProductsPage/ProductsPage";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import ShopLayout from "@/Layouts/ShopLayout";
import { BASE_URL } from "@/environment/environment";
import { GetSingleCategoryDetailsResponse } from "@/services/bannerBrandCategoryServices";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParams>;
}

interface SearchParams {
  page: string;
  category: string;
}

export const generateMetadata = async ({
  params,
  searchParams,
}: Props): Promise<Metadata> => {
  const { slug } = await params;
  const { page } = await searchParams;
  const data: GetSingleCategoryDetailsResponse = await getCategoryDetails(slug);
  const pageNumber = Number(page || 1);
  const canonical =
    pageNumber > 1
      ? `https://bongoboti.com/origin/${slug}?page=${pageNumber}`
      : `https://bongoboti.com/origin/${slug}`;

  return {
    title: data?.result?.metaTitle?.length
      ? data?.result?.metaTitle
      : `${data?.result?.name} Products Price In Bangladesh | Bongoboti`,
    description: data?.result?.metaDescription ?? data?.result?.brief,
    keywords: data.result?.keywords,
    authors: [{ name: "Bongoboti" }],
    publisher: "Bongoboti",
    creator: "Bongoboti",
    openGraph: {
      title:
        data?.result?.metaTitle ??
        `${data?.result?.name} Products Price In Bangladesh | Bongoboti`,
      description: data?.result?.metaDescription ?? data?.result?.brief,
      images: [generateProductImage(data?.result?.imageUrl)],
    },
    robots: {
      index: true,
      follow: true,
      googleBot:
        "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    },
    alternates: {
      canonical,
    },
  };
};

const CategoryPage = async ({ params, searchParams }: Props) => {
  const { slug } = await params;
  const { page } = await searchParams;
  const accessToken = (await cookies()).get("GMK")?.value;
  const categoryData: GetSingleCategoryDetailsResponse =
    await getCategoryDetails(slug);
  const data = await getProductList({
    page,
    category: categoryData.result?.name ?? slug,
  });

  const products = data?.result?.products || [];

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
      {products.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(itemListSchema),
          }}
        />
      )}
      <ProductsPage
        accessToken={accessToken ? accessToken : ""}
        data={data}
        pageType="origin"
        description={categoryData?.result?.description}
        banner={categoryData?.result?.banner}
        originName={categoryData?.result?.name}
        originSlug={slug}
      />
    </ShopLayout>
  );
};

export default CategoryPage;

async function getProductList({ page, category }: SearchParams) {
  const queryParams = new URLSearchParams();

  if (page) queryParams.append("page", page.toString());
  if (category) queryParams.append("origin", category);

  const filter = queryParams.toString();
  const res = await fetch(`${BASE_URL}/products/get-all?${filter}`, {
    // cache: "no-cache",
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    notFound();
    throw new Error("Failed to fetch data");
  }

  return res.json();
}

async function getCategoryDetails(slug: string) {
  const res = await fetch(`${BASE_URL}/origins/single/${slug}`, {
    // cache: "no-cache",
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    notFound();
    throw new Error("Failed to fetch data");
  }

  return res.json();
}
