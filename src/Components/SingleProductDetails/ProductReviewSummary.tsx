import type { ProductReview } from "@/services/serverQueries";

/**
 * The crawlable half of the product's review section.
 *
 * The interactive review list — write a review, upload a photo, open the
 * lightbox — stays in the existing client component. This renders the summary
 * and a few approved reviews on the server, because the page publishes
 * `aggregateRating` and Google expects a rating to have matching content
 * visible on the page. Before this, the initial HTML contained no rating and no
 * review text at all.
 *
 * Only approved reviews reach this component, and only the name, score, date
 * and body are shown — never the reviewer's email.
 */

interface Props {
  reviews: ProductReview[];
  /** The catalogue's own average and count, the same numbers the Product
   * schema publishes. */
  rating?: number;
  reviewCount?: number;
  productName: string;
}

/** Formatted in a fixed locale and timezone so the server and the browser
 * agree — a plain toLocaleDateString() differs between them. */
const formatted = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const Stars = ({ score }: { score: number }) => (
  <span aria-hidden="true" className="text-sm tracking-tight text-[#E8A33D]">
    {"★".repeat(Math.max(0, Math.min(5, Math.round(score))))}
    <span className="text-gray-300">
      {"★".repeat(Math.max(0, 5 - Math.min(5, Math.round(score))))}
    </span>
  </span>
);

const ProductReviewSummary = ({
  reviews,
  rating,
  reviewCount,
  productName,
}: Props) => {
  const average = Number(rating) || 0;
  const total = Number(reviewCount) || reviews.length;

  // No genuine reviews means no summary. An empty state here would be a rating
  // with nothing behind it, which is the problem this component exists to fix.
  if (!reviews.length && !(average > 0 && total > 0)) return null;

  return (
    <section
      aria-labelledby="product-review-summary"
      className="mt-6 rounded-lg border-2 px-3 py-4 shadow-lg md:px-4"
    >
      <h2
        id="product-review-summary"
        className="mb-3 text-lg font-semibold text-gray-900 md:text-xl"
      >
        Customer reviews for {productName}
      </h2>

      {average > 0 && total > 0 ? (
        <p className="mb-4 flex flex-wrap items-center gap-2 text-sm text-gray-700">
          <Stars score={average} />
          <span className="font-semibold text-gray-900">
            {average.toFixed(1)} out of 5
          </span>
          <span className="text-gray-500">
            based on {total} {total === 1 ? "review" : "reviews"}
          </span>
        </p>
      ) : null}

      {reviews.length ? (
        <ul className="flex flex-col gap-3">
          {reviews.slice(0, 3).map((review) => (
            <li
              key={review.id}
              className="border-t pt-3 first:border-t-0 first:pt-0"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Stars score={review.rating} />
                <span className="text-sm font-medium text-gray-900">
                  {review.reviewerName}
                </span>
                {formatted(review.createdAt) ? (
                  <span className="text-xs text-gray-400">
                    {formatted(review.createdAt)}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-sm leading-relaxed text-gray-600">
                {review.reviewMessage}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
};

export default ProductReviewSummary;
