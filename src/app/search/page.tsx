import AreYouLookingForProductsViewer from "@/Components/ReusableComponents/ProductsListViewer/AreYouLookingForProductsViewer";
import ProductsListViewer from "@/Components/ReusableComponents/ProductsListViewer/ProductsListViewer";
import { BASE_URL } from "@/environment/environment";
import ShopLayout from "@/Layouts/ShopLayout";
import { SingleProductOfList } from "@/Types/productTypes";
import { Metadata } from "next";
import { cookies } from "next/headers";
import notFound from "../not-found";

interface SearchParams {
  searchQuery: string;
}

export const generateMetadata = async ({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> => {
  const { searchQuery } = await searchParams;
  const query = (searchQuery || "").trim();
  const encodedQuery = encodeURIComponent(query);

  const title = query
    ? `Search Results for ${query} | Bongoboti`
    : "Search Products | Bongoboti";

  const description = query
    ? `Browse Bongoboti search results for ${query}. Discover authentic sarees at the best prices in Bangladesh.`
    : "Search authentic sarees on Bongoboti. Find Dhakai, Tangail and Benarasi sarees at the best prices in Bangladesh.";

  const canonical = query
    ? `https://bongoboti.com/search?searchQuery=${encodedQuery}`
    : "https://bongoboti.com/search";

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    robots: {
      index: false,
      follow: true,
      googleBot:
        "noindex, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "Bongoboti",
      type: "website",
      images: ["https://bongoboti.com/images/og-image.jpg"],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["https://bongoboti.com/images/og-image.jpg"],
    },
  };
};

const Products = async ({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) => {
  const { searchQuery } = await searchParams;
  const accessToken = (await cookies()).get("GMK")?.value;
  const data = await getProductList({ searchQuery });

  return (
    <ShopLayout>
      <div>
        <span className="text-sm font-semibold italic">
          Showing result for &quot;{searchQuery}&quot;
        </span>
        {data?.results?.length ? (
          <ProductsListViewer
            productList={data?.results}
            loading={false}
            accessToken={accessToken ?? ""}
            xxl={6}
            xl={5}
            lg={4}
            md={3}
            sm={2}
          />
        ) : (
          <div>
            <AreYouLookingForProductsViewer
              productList={data?.areYouLookingFor as SingleProductOfList[]}
            />
          </div>
        )}
        {/* {Number(products?.totalNoOfPages) > 1 ? (
        <CustomPagination
          currentPage={Number(page)}
          totalPages={Number(products?.totalNoOfPages)}
          handlePageChange={handlePageChange}
        />
      ) : (
        ""
      )} */}
      </div>
    </ShopLayout>
  );
};

export default Products;

async function getProductList({ searchQuery }: SearchParams) {
  const res = await fetch(`${BASE_URL}/products/search?query=${searchQuery}`, {
    // cache: "no-cache",
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    notFound();
    throw new Error("Failed to fetch data");
  }

  return res.json();
}
