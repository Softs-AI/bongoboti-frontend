"use client";

import { LongArrow } from "@/Components/Shared/LowerNavbar/menuParts";
import { useOfferPrice } from "@/hooks/useActiveOffers";
import { displayFont } from "@/utils/displayFont";
import Link from "next/link";

/** The few fields the showcases read of a product. */
export interface ShowcaseSaree {
  _id: string;
  slug: string;
  name: string;
  mainImageUrl: string;
  price: number;
  discountPrice: number;
}

const taka = (amount: number) =>
  `৳${Math.round(amount).toLocaleString("en-US")}`;

/** The price with the running offer, as on the product cards. */
export const SareePrice = ({ saree }: { saree: ShowcaseSaree }) => {
  const { finalPrice } = useOfferPrice(saree.discountPrice);
  return (
    // `relative` keeps the hidden words inside rows that scroll sideways.
    <span className="relative flex flex-wrap items-baseline gap-x-2">
      <span className="text-base font-semibold lg:text-lg">
        {taka(finalPrice)}
      </span>
      {finalPrice < saree.price ? (
        <s className="text-sm opacity-70">
          <span className="sr-only">Regular price </span>
          {taka(saree.price)}
        </s>
      ) : null}
    </span>
  );
};

/** "See all" link: serif words and an arrow in a gold ring. */
export const RingLink = ({
  href,
  dark = false,
  className = "",
  children,
}: {
  href: string;
  /** For a burgundy background. */
  dark?: boolean;
  className?: string;
  children: React.ReactNode;
}) => (
  <Link
    href={href}
    className={`${displayFont.className} menu-arrow-host group inline-flex min-h-[44px] items-center gap-3 text-lg font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 lg:text-xl ${
      dark
        ? "text-[#f3d9a4] focus-visible:outline-white"
        : "text-[#5f0e27] focus-visible:outline-[#8a1538]"
    } ${className}`}
  >
    {children}
    <span
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d9b26a] transition-colors duration-300 ${
        dark
          ? "group-hover:bg-[#f3d9a4] group-hover:text-[#4d0a1f]"
          : "group-hover:border-[#5f0e27] group-hover:bg-[#5f0e27] group-hover:text-[#f3d9a4]"
      }`}
    >
      <LongArrow />
    </span>
  </Link>
);
