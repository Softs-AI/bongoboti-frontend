import ShopLayout from "@/Layouts/ShopLayout";
import { BASE_URL } from "@/environment/environment";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import SingleOfferPageOverview from "./SingleOfferPageOverview";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { SpecialOfferData } from "@/Components/LandingPage/LandingPageOverview/homePageContentTypes";

interface Props {
  params: Promise<{ slug: string }>;
}

export interface GetSingleOfferDetailsResponse {
  status: number;
  message: string;
  result: SpecialOfferData;
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { slug } = await params;
  const data: GetSingleOfferDetailsResponse = await getSingleOfferData(slug);
  const offer = data?.result;

  // A meta title set in the admin panel is used verbatim — whoever wrote it
  // owns the whole string, suffix included. Without one, keep the site-wide
  // "<offer> | Bongoboti" shape.
  const title = offer?.metaTitle || `${offer?.title} | Bongoboti`;
  const description = offer?.metaDescription || offer?.description;
  const imageUrl = generateProductImage(offer?.bannerUrl);

  return {
    title,
    description,
    keywords: offer?.keywords,
    openGraph: {
      title,
      description,
      url: `https://bongoboti.com/offers/${slug}`,
      siteName: "Bongoboti",
      images: [imageUrl],
      tags: offer?.keywords,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
    authors: [{ name: "Bongoboti" }],
    publisher: "Bongoboti",
    creator: "Bongoboti",
    robots: {
      index: true,
      follow: true,
      googleBot:
        "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    },
    alternates: {
      canonical: `https://bongoboti.com/offers/${slug}`,
    },
  };
};

const SingleOfferPage = async ({ params }: Props) => {
  const { slug } = await params;
  const accessToken = (await cookies()).get("GMK")?.value;
  const data = await getSingleOfferData(slug);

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
      <SingleOfferPageOverview
        specialOffer={data.result}
        accessToken={accessToken as string}
      />
    </ShopLayout>
  );
};

export default SingleOfferPage;

async function getSingleOfferData(id: string) {
  const res = await fetch(`${BASE_URL}/offers/single/${id}`, {
    // cache: "no-cache",
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    notFound();
    throw new Error("Failed to fetch data");
  }

  return res.json();
}
