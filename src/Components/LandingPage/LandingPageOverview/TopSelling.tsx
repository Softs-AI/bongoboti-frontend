"use client";

import ProductsListViewerTwo from "@/Components/ReusableComponents/ProductsListViewer/ProductListViewerTwo";
import {
  titleAnimationClass,
  titleColorStyle,
} from "@/Components/utils/offerStyles";
import { RingLink } from "../Showcases/shared";
import { titleClass } from "../Showcases/titleClass";
import { SpecialOfferData } from "./homePageContentTypes";
import SareePortrait from "./SareePortrait";

interface Props {
  specialOffer: SpecialOfferData;
  accessToken: string;
  /** Slugs already large further up the page; those come last here. */
  shownAbove?: string[];
}

/** Two rows of four. */
const SHOWN = 8;

/** Every second column hangs lower, so the photos step down and up. */
const LIST_CLASS =
  "grid grid-cols-2 gap-x-3 gap-y-8 pb-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12 lg:pb-14 xl:gap-x-8 [&>*:nth-child(even)]:translate-y-8 lg:[&>*:nth-child(even)]:translate-y-14";

/** An offer section: eight of its sarees as large, uncropped portraits. */
const TopSelling = ({ specialOffer, accessToken, shownAbove }: Props) => {
  const above = new Set(shownAbove);
  const products = [...(specialOffer.products ?? [])]
    .sort((a, b) => Number(above.has(a.slug)) - Number(above.has(b.slug)))
    .slice(0, SHOWN);
  if (!products.length) return null;

  return (
    <section
      aria-label={specialOffer.title}
      className="px-3 pb-12 pt-6 sm:px-6 lg:px-10 lg:pb-20 lg:pt-10 xl:px-16"
    >
      <div className="flex items-center gap-4 lg:gap-8">
        <h2
          className={`${titleClass} shrink-0 text-[#5f0e27] ${titleAnimationClass(specialOffer.titleAnimation)}`}
          style={titleColorStyle(
            specialOffer.titleColor,
            specialOffer.titleAnimation,
          )}
        >
          {specialOffer.title || "Special offer"}
        </h2>
        <span
          aria-hidden
          className="mt-1.5 h-[2px] flex-1 bg-[linear-gradient(to_right,#c9973f,#f3d9a4)]"
        />
        {specialOffer.showSeeAllButton !== false ? (
          <RingLink href={`/offers/${specialOffer.slug}`} className="shrink-0">
            See all
          </RingLink>
        ) : null}
      </div>
      {specialOffer.description ? (
        <p className="m-0 mt-2 max-w-[40em] text-base leading-relaxed text-[#4a3d41] lg:text-lg">
          {specialOffer.description}
        </p>
      ) : null}

      <div className="mt-5 lg:mt-9">
        <ProductsListViewerTwo
          productList={products}
          loading={false}
          accessToken={accessToken}
          Card={SareePortrait}
          listClassName={LIST_CLASS}
        />
      </div>
    </section>
  );
};

export default TopSelling;
