"use client";

import ProductsListViewerTwo from "@/Components/ReusableComponents/ProductsListViewer/ProductListViewerTwo";
import {
  titleAnimationClass,
  titleColorStyle,
} from "@/Components/utils/offerStyles";
import SectionHeader from "../Showcases/SectionHeader";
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
      className="px-4 pb-8 pt-2 sm:px-6 lg:px-10 lg:pb-12 lg:pt-2 xl:px-16"
    >
      <SectionHeader
        title={specialOffer.title || "Special offer"}
        titleClassName={titleAnimationClass(specialOffer.titleAnimation)}
        titleStyle={titleColorStyle(
          specialOffer.titleColor,
          specialOffer.titleAnimation,
        )}
        text={specialOffer.description}
        link={
          specialOffer.showSeeAllButton !== false
            ? { href: `/offers/${specialOffer.slug}`, label: "See all" }
            : undefined
        }
      />

      <div className="mt-5 lg:mt-8">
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
