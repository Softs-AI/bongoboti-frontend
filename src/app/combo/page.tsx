import ComboAndOfferPageOverview from "@/Components/ComboAndOfferPageComponents/ComboAndOfferPageOverview";
import ShopLayout from "@/Layouts/ShopLayout";
import { BASE_URL } from "@/environment/environment";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Combo Deals | Bongoboti",
  description:
    "Shop curated saree combo deals at Bongoboti and save more on authentic sarees in Bangladesh.",
  alternates: {
    canonical: "https://bongoboti.com/combo",
  },
  openGraph: {
    title: "Combo Deals | Bongoboti",
    description:
      "Shop curated saree combo deals at Bongoboti and save more on authentic sarees in Bangladesh.",
    url: "https://bongoboti.com/combo",
    images: ["https://bongoboti.com/images/offers-banner.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Combo Deals | Bongoboti",
    description:
      "Shop curated saree combo deals at Bongoboti and save more on authentic sarees in Bangladesh.",
    images: ["https://bongoboti.com/images/offers-banner.jpg"],
  },
};

interface SearchParams {
  size: number;
  page: string;
}

const ComboPage = async ({ searchParams }: { searchParams: SearchParams }) => {
  const accessToken = (await cookies()).get("GMK")?.value;
  const data = await getProductList(searchParams);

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
      <ComboAndOfferPageOverview
        accessToken={accessToken ? accessToken : ""}
        data={data}
        url="combo"
        imageUrl="/images/offers-banner.jpg"
      />
    </ShopLayout>
  );
};

export default ComboPage;

async function getProductList({ size, page }: SearchParams) {
  const queryParams = new URLSearchParams();

  if (size) queryParams.append("size", size.toString());
  if (page) queryParams.append("page", page.toString());
  queryParams.append("isCombo", "true");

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
