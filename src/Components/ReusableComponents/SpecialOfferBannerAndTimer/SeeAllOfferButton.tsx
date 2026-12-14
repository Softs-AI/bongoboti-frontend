import Link from "next/link";

/**
 * Through to the offer's own page, where the full product list lives — the
 * homepage section only ever renders the first ten.
 *
 * Rendered either beside the countdown or under the product row, so the caller
 * owns the placement and this only owns the look.
 */
const SeeAllOfferButton = ({
  slug,
  className = "",
}: {
  slug: string;
  className?: string;
}) => (
  <Link
    className={`whitespace-nowrap rounded-lg bg-primary px-4 py-2 text-white hover:underline ${className}`}
    href={`/offers/${slug}`}
  >
    See All
  </Link>
);

export default SeeAllOfferButton;
