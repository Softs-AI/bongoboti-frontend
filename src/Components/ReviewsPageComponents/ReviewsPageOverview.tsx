"use client";
import { SingleReview } from "@/app/reviews/page";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import StarRatings from "react-star-ratings";
import CustomPagination from "../ReusableComponents/PaginationComponent/CustomPagination";
import { generateProductImage } from "../utils/GenerateProductImage";
interface Props {
  reviews: SingleReview[];
  totalNoOfPages: number;
}
const ReviewsPageOverview = ({ reviews, totalNoOfPages }: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const page = searchParams.get("page") || 1;

  const handlePageChange = (value: number) => {
    router.push(value > 1 ? `/reviews?page=${value}` : `/reviews`);
  };

  return (
    <div>
      <h2 className="mb-4 text-2xl font-bold">Reviews</h2>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {reviews.map((review) => (
          // The card opens the review's own page, which is what the per-review
          // slug is for; that page carries the product with its buy button.
          <Link href={`/reviews/${review.slug || review._id}`} key={review._id}>
            <div className="flex h-full flex-col gap-3 rounded-xl border border-gray-100 bg-white p-5 shadow-2xl transition-transform hover:scale-[1.02]">
              {/* Reviewer Info */}
              <div className="flex items-center gap-x-3 border-b border-dashed border-gray-200 pb-4">
                <Image
                  src="https://img.freepik.com/premium-vector/young-man-avatar-character-due-avatar-man-vector-icon-cartoon-illustration_1186924-4438.jpg?semt=ais_hybrid&w=740"
                  alt="reviewer"
                  className="h-12 w-12 rounded-full object-cover"
                  height={48}
                  width={48}
                />
                <div>
                  <h4 className="text-base font-semibold text-gray-800">
                    {review.reviewerName}
                  </h4>
                  <StarRatings
                    rating={review.rating}
                    starRatedColor="gold"
                    numberOfStars={5}
                    starDimension="22px"
                    starSpacing="2px"
                    name="rating"
                  />
                </div>
              </div>
              {/* Product Info */}
              <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-2">
                <Image
                  src={generateProductImage(review.productId.mainImageUrl)}
                  alt={review.productId.name}
                  className="h-12 w-12 rounded-lg border object-cover"
                  height={48}
                  width={48}
                />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-gray-700">
                    {review.productId.name}
                  </span>
                </div>
              </div>
              {/* Review Message */}
              <p className="mt-2 text-sm text-gray-700">
                {review.reviewMessage}
              </p>
              {/* Review Image */}
              {review?.reviewImage && (
                <Image
                  src={generateProductImage(review.reviewImage)}
                  alt="review"
                  height={100}
                  width={100}
                  className="mt-2 h-24 w-24 rounded-lg border object-cover"
                />
              )}
            </div>
          </Link>
        ))}
      </div>
      {Number(totalNoOfPages) > 1 ? (
        <CustomPagination
          currentPage={Number(page)}
          totalPages={Math.ceil(Number(totalNoOfPages) / 20)}
          handlePageChange={handlePageChange}
        />
      ) : (
        ""
      )}
    </div>
  );
};

export default ReviewsPageOverview;
