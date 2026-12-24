import { displayFont } from "@/utils/displayFont";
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
  <span aria-hidden="true" className="text-base tracking-tight text-[#c9973f]">
    {"★".repeat(Math.max(0, Math.min(5, Math.round(score))))}
    <span className="text-[#e8d7db]">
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
      className="mt-10 lg:mt-14"
    >
      <h2
        id="product-review-summary"
        className={`${displayFont.className} m-0 mb-3 text-[23px] font-medium leading-tight text-[#5f0e27] lg:text-[28px]`}
      >
        Customer reviews for {productName}
      </h2>

      {average > 0 && total > 0 ? (
        <p className="mb-4 flex flex-wrap items-center gap-2 text-base text-[#4a3d41]">
          <Stars score={average} />
          <span className="font-semibold text-[#2b1016]">
            {average.toFixed(1)} out of 5
          </span>
          <span className="text-[#80606a]">
            based on {total} {total === 1 ? "review" : "reviews"}
          </span>
        </p>
      ) : null}

      {reviews.length ? (
        <ul className="m-0 grid list-none gap-x-10 gap-y-6 p-0 md:grid-cols-3">
          {reviews.slice(0, 3).map((review) => (
            <li
              key={review.id}
              className="m-0 border-0 border-t border-solid border-[#e6cfa3] pt-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Stars score={review.rating} />
                <span className="text-base font-medium text-[#2b1016]">
                  {review.reviewerName}
                </span>
                {formatted(review.createdAt) ? (
                  <span className="text-sm text-[#80606a]">
                    {formatted(review.createdAt)}
                  </span>
                ) : null}
              </div>
              <p className="m-0 mt-1 text-base leading-relaxed text-[#4a3d41]">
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
