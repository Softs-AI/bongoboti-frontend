"use client";
import { buyNowDelayStyle } from "@/Components/utils/buyNowButton";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { discountPercentage } from "@/Components/utils/PriceCalculator";
import { displayFont } from "@/utils/displayFont";
import { markOnScreen } from "@/utils/onScreen";
import { ROUTES } from "@/Routes";
import { SingleProductOfList } from "@/Types/productTypes";
import Image from "next/image";
import Link from "next/link";
import { memo } from "react";

/* The storefront's product tile. Pure presentation: the list that renders it
   owns the wishlist behaviour. Buying happens on the product page, where the
   customer has seen the whole saree, so the tile only leads there. */

export interface ProductCardProps {
  product: SingleProductOfList;
  /** Price after any running flat offer. */
  finalPrice: number;
  /** Label of the running flat offer, shown when it lowers this price. */
  offerLabel?: string;
  isInWishlist?: boolean;
  onWishlist: (product: SingleProductOfList) => void;
  /** Load the image eagerly (first row above the fold). */
  priority?: boolean;
}

const stop = (e: React.MouseEvent, fn: () => void) => {
  e.stopPropagation();
  e.preventDefault();
  fn();
};

/** Thin space after the sign: its top bar otherwise runs into the digits. */
const taka = (amount: number) =>
  `৳\u2009${Number(amount).toLocaleString("en-US")}`;

const ProductCard = ({
  product,
  finalPrice,
  offerLabel = "Offer",
  isInWishlist = false,
  onWishlist,
  priority = false,
}: ProductCardProps) => {
  const percentOff = discountPercentage(product.price, finalPrice);
  const saved = Math.max(0, Number(product.price) - finalPrice) || 0;
  const canBuy = product.isAvailable || product.isPreOrder;
  const photo = product?.mainImageUrl
    ? generateProductImage(product.mainImageUrl)
    : "";
  const fade = canBuy ? "" : "opacity-60 grayscale-[40%]";

  return (
    <Link
      href={ROUTES.PRODUCTS.VIEW(product?.slug)}
      className="group block h-full"
    >
      <div
        ref={markOnScreen}
        className="seasonal-card relative flex h-full flex-col overflow-hidden rounded-2xl bg-[#fbf4f5]"
      >
        {/* image */}
        <div className="relative">
          <div className="card-photo aspect-saree overflow-hidden bg-[#f3e6e9]">
            <Image
              src={photo || "/images/logo-emblem.png"}
              alt={product.name}
              width={400}
              height={600}
              priority={priority}
              loading={priority ? undefined : "lazy"}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              className={`h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.03] ${fade}`}
            />
          </div>

          {/* Only while a seasonal theme is on: it dresses this badge up. */}
          {percentOff > 0 ? (
            <span className="seasonal-badge-wrap card-season-badge absolute right-1.5 top-1.5 z-[1]">
              <span className="seasonal-badge zari-seal relative">
                {percentOff}%<small>off</small>
              </span>
            </span>
          ) : null}

          {!canBuy ? (
            <span className="absolute bottom-2 left-2 z-[1] rounded-full bg-gray-900/85 px-2 py-0.5 text-[10px] font-semibold text-white">
              Out of stock
            </span>
          ) : product.isPreOrder ? (
            <span className="absolute bottom-2 left-2 z-[1] rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-semibold text-[#200f13]">
              Pre-order
            </span>
          ) : null}

          <button
            type="button"
            aria-label={isInWishlist ? "In wishlist" : "Add to wishlist"}
            title={isInWishlist ? "In wishlist" : "Add to wishlist"}
            data-saved={isInWishlist}
            className="card-heart"
            onClick={(e) => stop(e, () => onWishlist(product))}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
              <path d="M12 20.3C7.2 16.6 3 13.1 3 8.9 3 6.2 5.1 4.2 7.6 4.2c1.8 0 3.4 1 4.4 2.7 1-1.7 2.6-2.7 4.4-2.7C18.9 4.2 21 6.2 21 8.9c0 4.2-4.2 7.7-9 11.4Z" />
            </svg>
          </button>

          {/* The weave, up close: the lower part of the same photo, enlarged. */}
          {photo ? (
            <span className="fabric-lens" aria-hidden>
              <Image
                src={photo}
                alt=""
                width={400}
                height={600}
                sizes="360px"
                className={fade}
              />
            </span>
          ) : null}
        </div>

        {/* body */}
        <div className="flex flex-1 flex-col px-2.5 pb-3 pt-2 md:px-3.5 md:pb-3.5">
          <p className="card-offer m-0 flex h-[22px] pr-[4.25rem] text-[11px] md:pr-24 md:text-xs">
            {finalPrice !== product.discountPrice ? (
              <span className="flat-offer-badge max-w-full self-center overflow-hidden">
                <span className="zari-text block truncate">{offerLabel}</span>
              </span>
            ) : null}
          </p>
          <h3
            className={`${displayFont.className} mt-1.5 line-clamp-2 min-h-[2.75rem] text-[15px] font-semibold leading-[1.375rem] text-[#200f13] transition-colors group-hover:text-[#8a1538] md:mt-2.5 md:text-base md:leading-[1.375rem]`}
          >
            {product?.name}
          </h3>

          <div
            className={`mt-auto flex items-center justify-between gap-1.5 pt-2.5 ${
              finalPrice !== product.discountPrice ? "price-live" : ""
            }`}
            style={buyNowDelayStyle(product._id)}
          >
            <div className="min-w-0">
              <p className="m-0 whitespace-nowrap text-lg font-bold leading-6 text-[#8a1538] md:text-[22px] md:leading-7">
                <span className="price-now">{taka(finalPrice)}</span>
              </p>
              <p className="m-0 mt-0.5 flex min-h-[18px] flex-wrap items-center gap-x-1.5 whitespace-nowrap text-[11px] leading-[18px] md:text-xs min-[1400px]:text-[13px]">
                {saved > 0 ? (
                  <s className="price-was text-gray-500" title="Regular price">
                    {taka(product.price)}
                  </s>
                ) : null}
                {percentOff > 0 ? (
                  <span className="font-semibold text-[#8a1538]">
                    {percentOff}% off
                  </span>
                ) : null}
              </p>
            </div>
            <span className="view-btn text-sm font-medium">
              <span className="max-lg:sr-only">View</span>
              <svg
                className="view-btn__arrow"
                viewBox="0 0 16 10"
                width="16"
                height="10"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M1 5h14" />
                <path d="m11 1 4 4-4 4" />
              </svg>
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

/* Memoised: a long list grows without redrawing the cards already on it. */
export default memo(ProductCard);
