import ReviewsPageOverview from "@/Components/ReviewsPageComponents/ReviewsPageOverview";
import { BASE_URL } from "@/environment/environment";
import ShopLayout from "@/Layouts/ShopLayout";
import { getCollectionPageSchema } from "@/utils/seoSchema";
import { Metadata } from "next";
import { notFound } from "next/navigation";

const reviewsTitle = "Bongoboti Reviews | What Real Customers Are Saying";
const reviewsDescription =
  "Read authentic Bongoboti reviews from real customers in Bangladesh. Discover why shoppers trust our sarees every day.";

export const metadata: Metadata = {
  title: reviewsTitle,
  description: reviewsDescription,
  keywords: [
    "Bongoboti reviews",
    "customer reviews",
    "saree reviews Bangladesh",
    "beauty product reviews BD",
    "Dhakai jamdani saree reviews",
    "Bongoboti customer feedback",
  ],
  authors: [{ name: "Bongoboti" }],
  publisher: "Bongoboti",
  creator: "Bongoboti",
  openGraph: {
    title: reviewsTitle,
    description: reviewsDescription,
    url: "https://bongoboti.com/reviews",
    siteName: "Bongoboti",
    images: ["https://bongoboti.com/images/og-image.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: reviewsTitle,
    description: reviewsDescription,
    images: ["https://bongoboti.com/images/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot:
      "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
  alternates: {
    canonical: "https://bongoboti.com/reviews",
  },
};

const Page = async () => {
  const data: GetReviewsResponse = await getReviews();

  const schema = getCollectionPageSchema({
    title: "Customer Reviews | Bongoboti",
    description:
      "Verified customer reviews of sarees bought from Bongoboti in Bangladesh.",
    url: "https://bongoboti.com/reviews",
    itemType: "Review",
    items: (data?.reviews ?? [])
      .filter((review) => review?._id)
      .map((review) => ({
        name: `${review.reviewerName} on ${review.productId?.name ?? "a product"}`,
        url: `https://bongoboti.com/reviews/${review.slug || review._id}`,
      })),
  });

  return (
    <ShopLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <ReviewsPageOverview
        reviews={data.reviews}
        totalNoOfPages={data.totalCount}
      />
    </ShopLayout>
  );
};

export default Page;

async function getReviews(): Promise<GetReviewsResponse> {
  const res = await fetch(`${BASE_URL}/review/get-all`, {
    cache: "no-store", // safest for SSR + export
  });

  if (!res.ok) {
    notFound(); // ✅ correct way
  }

  return res.json();
}

/* ---------------- TYPES ---------------- */

export interface GetReviewsResponse {
  success: boolean;
  reviews: SingleReview[];
  totalCount: number;
}

export interface SingleReview {
  _id: string;
  /**
   * `<product-slug>-review-<n>`. Absent only on reviews written before slugs
   * existed and not yet backfilled, which still resolve by `_id`.
   */
  slug?: string;
  reviewerName: string;
  reviewerEmail: string;
  reviewMessage: string;
  reviewImage: string;
  isApproved: boolean;
  rating: number;
  productId: {
    mainImageUrl: string;
    name: string;
    slug: string;
    _id: string;
  };
  createdAt: string;
  updatedAt: string;
  __v: number;
}
