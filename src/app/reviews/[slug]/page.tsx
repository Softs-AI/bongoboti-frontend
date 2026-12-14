import ProductDetailsWithCartAndOtherIcons from "@/Components/SingleProductDetails/SingleProductDetailsOverview/ProductDetailsWithCartAndOtherIcons";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { BASE_URL } from "@/environment/environment";
import ShopLayout from "@/Layouts/ShopLayout";
import { SingleProductDetailsType } from "@/Types/productTypes";
import Image from "next/image";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import ReviewsPageOverview from "@/Components/ReviewsPageComponents/ReviewsPageOverview";

interface Props {
  params: Promise<{ slug: string }>;
}

export interface ReviewDetails {
  success: boolean;
  message: string;
  result: {
    _id: string;
    slug?: string;
    reviewerName: string;
    reviewerEmail: string;
    reviewMessage: string;
    reviewImage: string;
    isApproved: boolean;
    rating: number;
    productId: SingleProductDetailsType;
  };
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { slug } = await params;
  const data: ReviewDetails = await getData(slug);
  return {
    title: `${data?.result?.productId?.name} Review`,
    description:
      data?.result?.reviewMessage ??
      `Read the review of ${data?.result?.productId?.name} by ${data?.result?.reviewerName}. Find out about the product's performance, quality, and user experience to make an informed decision before purchasing.`,
    keywords: `${data?.result?.productId?.keywords}, ${data?.result?.reviewerName} review, ${data?.result?.productId?.name} user experience, ${data?.result?.productId?.name} performance, ${data?.result?.productId?.name} quality`,
    openGraph: {
      title: `${data?.result?.productId?.name} Review`,
      description:
        data?.result?.reviewMessage ??
        `Read the review of ${data?.result?.productId?.name} by ${data?.result?.reviewerName}. Find out about the product's performance, quality, and user experience to make an informed decision before purchasing.`,
      images: [generateProductImage(data?.result?.productId?.mainImageUrl)],
      tags: data?.result?.productId?.keywords,
    },
    robots: {
      index: true,
      follow: true,
      googleBot:
        "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    },
    alternates: {
      // Always the slug, so an old ObjectId link consolidates onto one URL
      // rather than competing with it as duplicate content.
      canonical: `https://bongoboti.com/reviews/${data?.result?.slug || slug}`,
    },
  };
};

const ReviewDetailsPage = async ({ params }: Props) => {
  const { slug } = await params;
  const data: ReviewDetails = await getData(slug);
  const review = data.result;

  // The API answers 404 for a miss, but an unexpected shape should still render
  // the not-found page rather than throw on the next line.
  if (!review?.productId) notFound();

  const product = review.productId;

  //fetch related reviews for the same product and show them at the bottom of the page to increase user engagement and time on page. You can also add a section for related products based on the same category or keywords to further enhance user experience and increase chances of conversion.
  const relatedReviews = await getRelatedReviews(product._id);

  return (
    <ShopLayout>
      <div className="container mx-auto max-w-5xl px-4 py-10">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">
          Review Details
        </h1>

        <div className="grid gap-10 md:grid-cols-2">
          {/* PRODUCT SECTION */}

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="relative aspect-square w-full overflow-hidden rounded-lg">
              <Image
                src={generateProductImage(product.mainImageUrl)}
                alt={product.name}
                fill
                className="object-cover"
              />
            </div>
            <ProductDetailsWithCartAndOtherIcons
              accessToken=""
              productDetails={product}
            />

            {/* <h2 className="mt-4 text-xl font-semibold text-gray-900">
              {product.name}
            </h2>

            <div className="mt-2 flex items-center gap-3">
              <span className="text-primary text-lg font-bold">
                ৳{product.discountPrice}
              </span>
              <span className="text-gray-400 line-through">
                ৳{product.price}
              </span>
            </div>

            <p className="mt-4 text-sm text-gray-600">{product.details}</p> */}
          </div>

          {/* REVIEW SECTION */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {review.reviewerName}
                </h3>
                <p className="text-sm text-gray-500">{review.reviewerEmail}</p>
              </div>

              {/* Rating Stars */}
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, index) => (
                  <svg
                    key={index}
                    className={`h-5 w-5 ${
                      index < review.rating
                        ? "text-yellow-400"
                        : "text-gray-300"
                    }`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.963a1 1 0 00.95.69h4.168c.969 0 1.371 1.24.588 1.81l-3.373 2.452a1 1 0 00-.364 1.118l1.287 3.963c.3.921-.755 1.688-1.54 1.118l-3.373-2.452a1 1 0 00-1.176 0l-3.373 2.452c-.784.57-1.838-.197-1.539-1.118l1.287-3.963a1 1 0 00-.364-1.118L2.075 9.39c-.783-.57-.38-1.81.588-1.81h4.168a1 1 0 00.95-.69l1.268-3.963z" />
                  </svg>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <p className="leading-relaxed text-gray-700">
                {review.reviewMessage}
              </p>
            </div>

            {review.reviewImage && (
              <div className="relative mt-6 h-60 w-full overflow-hidden rounded-lg">
                <Image
                  src={generateProductImage(review.reviewImage)}
                  alt="Review Image"
                  fill
                  className="object-cover"
                />
              </div>
            )}

            {/* Approval Status */}
            <div className="mt-6">
              {review.isApproved ? (
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-600">
                  Approved
                </span>
              ) : (
                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-600">
                  Pending Approval
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      <div>
        {relatedReviews?.reviews.length > 0 && (
          <ReviewsPageOverview
            reviews={relatedReviews?.reviews}
            totalNoOfPages={1}
          />
        )}
      </div>
    </ShopLayout>
  );
};

export default ReviewDetailsPage;

/**
 * The route segment is the review's own slug (`<product-slug>-review-<n>`).
 * The API also still accepts an ObjectId, so links published before slugs
 * existed keep resolving.
 */
async function getData(slug: string) {
  const res = await fetch(`${BASE_URL}/review/single/${slug}`, {
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    notFound();
  }

  return res.json();
}

async function getRelatedReviews(productId: string) {
  const res = await fetch(`${BASE_URL}/review/get-all?productId=${productId}`, {
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    notFound();
  }

  return res.json();
}
