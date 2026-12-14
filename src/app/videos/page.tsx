import TitleViewer from "@/Components/ReusableComponents/TitleViewer/TitleViewer";
import { BASE_URL } from "@/environment/environment";
import ShopLayout from "@/Layouts/ShopLayout";
import { getCollectionPageSchema } from "@/utils/seoSchema";
import { GetReelsResponse } from "@/services/bannerServices";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import VideosOverview from "./VideosOverview";

const baseUrl = "https://bongoboti.com";

export const metadata: Metadata = {
  title: "Videos | Bongoboti",
  description:
    "Watch saree videos, draping tutorials and styling reels from Bongoboti. See Dhakai, Tangail and Benarasi sarees in motion before you buy.",

  alternates: {
    canonical: `${baseUrl}/videos`,
  },

  openGraph: {
    title: "Videos | Bongoboti",
    description:
      "Watch saree videos, draping tutorials and styling reels from Bongoboti. See Dhakai, Tangail and Benarasi sarees in motion before you buy.",
    url: `${baseUrl}/videos`,
    siteName: "Bongoboti",
    type: "website",
    images: [
      {
        url: `https://bongoboti.com/images/og-image.jpg`, // 🔥 replace with real image
        width: 1200,
        height: 630,
        alt: "Bongoboti Videos",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Videos | Bongoboti",
    description: "Watch saree videos, draping tutorials and styling reels from Bongoboti. See Dhakai, Tangail and Benarasi sarees in motion before you buy.",
    images: [`https://bongoboti.com/images/og-image.jpg`],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const VideosPage = async () => {
  const accessToken = (await cookies()).get("GMK")?.value;
  const data: GetReelsResponse = await getProductList();
  const schema = getCollectionPageSchema({
    title: "Videos | Bongoboti",
    description:
      "Short saree videos and styling demos from Bongoboti.",
    url: "https://bongoboti.com/videos",
    itemType: "VideoObject",
    items: (data?.results ?? [])
      .filter((reel) => reel?.productId?.slug)
      .map((reel) => ({
        name: reel.productId.name,
        url: `https://bongoboti.com/product/${reel.productId.slug}`,
      })),
  });

  return (
    <ShopLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <TitleViewer titleOne="" titleTwo="Videos" seeAllButton={false} />
      <VideosOverview videos={data.results} accessToken={accessToken ?? ""} />
    </ShopLayout>
  );
};

export default VideosPage;

async function getProductList() {
  const res = await fetch(`${BASE_URL}/reels/get-all`, {
    // cache: "no-cache",
    next: { revalidate: 120 },
  });

  if (!res.ok) {
    notFound();
    throw new Error("Failed to fetch data");
  }

  return res.json();
}
