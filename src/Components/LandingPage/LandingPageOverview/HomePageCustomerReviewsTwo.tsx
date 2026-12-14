"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { BASE_URL } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const HomePageCustomerReviewsTwo = () => {
  const router = useRouter();
  const [reviews, setReviews] = useState<SingleReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await fetch(`${BASE_URL}/review/get-all`, {
          cache: "no-store",
        });

        const data: GetReviewsResponse = await res.json();
        setReviews(data?.reviews || []);
      } catch (error) {
        console.error("Failed to load reviews", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, []);

  if (loading) {
    return (
      <div className="my-12 text-center text-sm text-gray-500">
        Loading reviews...
      </div>
    );
  }

  if (!reviews.length) return null;

  return (
    <section className="my-12">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold sm:text-3xl">
          ⭐ What Our Customers Say
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Real feedback from our happy shoppers
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {reviews.slice(0, 8).map((review) => (
          <Link
            // href={ROUTES.PRODUCTS.VIEW(review?.productId?.slug)}
            href={ROUTES.REVIEW_DETAILS(review._id)}
            key={review._id}
            className="group rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-lg"
          >
            {/* Reviewer */}
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-full bg-gray-100">
                <Image
                  src="https://img.freepik.com/premium-vector/young-man-avatar-character-due-avatar-man-vector-icon-cartoon-illustration_1186924-4438.jpg?semt=ais_hybrid&w=740"
                  alt="reviewer"
                  className="h-12 w-12 rounded-full object-cover"
                  height={48}
                  width={48}
                />
                {/* {review.reviewImage ? (
                  <Image
                    src={generateProductImage(review.reviewImage)}
                    alt={review.reviewerName}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-gray-500">
                    {review.reviewerName?.charAt(0)}
                  </div>
                )} */}
              </div>

              <div>
                <h4 className="text-sm font-semibold">{review.reviewerName}</h4>
                <p className="text-xs text-gray-400">
                  {new Date(review.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Stars */}
            <div className="mt-3 flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <span
                  key={i}
                  className={`text-lg ${
                    i < review.rating ? "text-yellow-400" : "text-gray-300"
                  }`}
                >
                  ★
                </span>
              ))}
            </div>
            <div className="relative h-20 w-20 overflow-hidden bg-gray-100">
              {review.reviewImage ? (
                <Image
                  src={generateProductImage(review.reviewImage)}
                  alt={`${review?.productId?.name} review`}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-gray-500">
                  {review.reviewerName?.charAt(0)}
                </div>
              )}
            </div>

            {/* Message */}
            <p className="mt-3 line-clamp-4 text-sm text-gray-600">
              {review.reviewMessage}
            </p>

            {/* Product */}
            <div
              className="mt-4 flex items-center gap-3 rounded-xl bg-gray-50 p-2"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                router.push(ROUTES.PRODUCTS.VIEW(review?.productId?.slug));
              }}
            >
              <div className="relative h-10 w-10 overflow-hidden rounded-md">
                <Image
                  src={generateProductImage(review.productId.mainImageUrl)}
                  alt={review.productId.name}
                  fill
                  className="object-cover"
                />
              </div>
              <p className="line-clamp-1 text-xs font-medium text-gray-700">
                {review.productId.name}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default HomePageCustomerReviewsTwo;

/* ---------------- TYPES ---------------- */

interface GetReviewsResponse {
  success: boolean;
  reviews: SingleReview[];
  totalCount: number;
}

interface SingleReview {
  _id: string;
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
