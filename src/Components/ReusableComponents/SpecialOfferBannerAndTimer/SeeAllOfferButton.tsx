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
    className={`whitespace-nowrap rounded-full bg-[#5f0e27] px-5 py-2.5 text-sm font-semibold text-[#f3d9a4] transition-colors hover:bg-[#8a1538] hover:text-white ${className}`}
    href={`/offers/${slug}`}
  >
    See all
  </Link>
);

export default SeeAllOfferButton;
