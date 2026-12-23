"use client";
import { buyNowDelayStyle } from "@/Components/utils/buyNowButton";
import OfferPrice from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { discountPercentage } from "@/Components/utils/PriceCalculator";
import { displayFont } from "@/utils/displayFont";
import { ROUTES } from "@/Routes";
import { SingleProductOfList } from "@/Types/productTypes";
import Image from "next/image";
import Link from "next/link";
import { AiFillHeart, AiOutlineHeart } from "react-icons/ai";
import { IoCartOutline } from "react-icons/io5";

/* The storefront's product tile. Pure presentation: the list that renders it
   owns cart / wishlist / buy-now behaviour and passes the handlers in. */

interface Props {
  product: SingleProductOfList;
  /** Price after any running flat offer. */
  finalPrice: number;
  /** Label of the running flat offer, shown when it lowers this price. */
  offerLabel?: string;
  isInWishlist?: boolean;
  /** Ref to the image, for the fly-to-cart animation. */
  imageRef?: (el: HTMLImageElement | null) => void;
  onWishlist: () => void;
  onAddToCart: () => void;
  onBuyNow: () => void;
  /** Load the image eagerly (first row above the fold). */
  priority?: boolean;
}

const stop = (e: React.MouseEvent, fn: () => void) => {
  e.stopPropagation();
  e.preventDefault();
  fn();
};

const ProductCard = ({
  product,
  finalPrice,
  offerLabel = "Offer",
  isInWishlist = false,
  imageRef,
  onWishlist,
  onAddToCart,
  onBuyNow,
  priority = false,
}: Props) => {
  const percentOff = discountPercentage(product.price, finalPrice);
  const canBuy = product.isAvailable || product.isPreOrder;

  return (
    <Link href={ROUTES.PRODUCTS.VIEW(product?.slug)} className="group block h-full">
      <div className="seasonal-card relative flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-[0_1px_2px_rgba(70,20,35,0.07),0_10px_24px_-16px_rgba(70,20,35,0.3)] transition-shadow duration-300 hover:shadow-[0_2px_4px_rgba(70,20,35,0.08),0_22px_38px_-18px_rgba(70,20,35,0.5)]">
        {/* image */}
        <div className="relative aspect-[4/5] overflow-hidden bg-[#f5ebe6]">
          <Image
            ref={imageRef}
            src={
              product?.mainImageUrl
                ? generateProductImage(product.mainImageUrl)
                : "/images/logo-emblem.png"
            }
            alt={product.name}
            width={400}
            height={500}
            priority={priority}
            loading={priority ? undefined : "lazy"}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className={`h-full w-full object-cover transition duration-500 ease-out group-hover:scale-105 ${
              canBuy ? "" : "opacity-60 grayscale-[40%]"
            }`}
          />

          {/* Top-right: the seasonal theme decorates this badge in place. */}
          {percentOff > 0 ? (
            <span className="seasonal-badge-wrap absolute right-2 top-2 z-[1]">
              <span className="seasonal-badge relative block rounded bg-[#6b1030] px-1.5 py-0.5 text-[11px] font-semibold text-white md:text-xs">
                -{percentOff}%
              </span>
            </span>
          ) : null}

          {!canBuy ? (
            <span className="absolute left-2 top-2 z-[1] rounded-full bg-gray-900/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
              Out of stock
            </span>
          ) : product.isPreOrder ? (
            <span className="absolute left-2 top-2 z-[1] rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
              Pre-order
            </span>
          ) : null}

          {finalPrice !== product.discountPrice ? (
            <div className="offer-paar">
              <span className="offer-paar__buta" aria-hidden />
              <span
                className={`${displayFont.className} zari-text truncate text-sm font-semibold md:text-[15px]`}
              >
                {offerLabel}
              </span>
              <span className="offer-paar__buta" aria-hidden />
            </div>
          ) : null}
        </div>

        {/* body */}
        <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-3 md:px-3.5 md:pb-3.5">
          <h3
            className={`${displayFont.className} line-clamp-2 min-h-[2.75rem] text-[15px] font-semibold leading-[1.375rem] text-[#200f13] transition-colors group-hover:text-[#8a1538] md:text-base md:leading-[1.375rem]`}
          >
            {product?.name}
          </h3>

          <div className="mt-2 flex items-start justify-between gap-1">
            <OfferPrice
              price={product.price}
              discountPrice={product.discountPrice}
              className="text-lg font-bold text-[#7a1232] md:text-xl"
              strikeClassName="ml-1 text-xs font-normal text-gray-400 line-through"
            />
            <button
              type="button"
              aria-label={isInWishlist ? "In wishlist" : "Add to wishlist"}
              title={isInWishlist ? "In wishlist" : "Add to wishlist"}
              className="-mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-500 transition hover:bg-[#faf3f5] hover:text-[#8a1538]"
              onClick={(e) => stop(e, onWishlist)}
            >
              {isInWishlist ? (
                <AiFillHeart className="text-xl text-[#8a1538]" />
              ) : (
                <AiOutlineHeart className="text-xl" />
              )}
            </button>
          </div>

          <div className="mt-auto flex gap-1.5 pt-3">
            <button
              type="button"
              aria-label="addToCartButton"
              title="Add to cart"
              style={buyNowDelayStyle(product._id)}
              className="cart-beat-btn flex h-10 w-11 shrink-0 items-center justify-center rounded-md border border-[#d9b26a] bg-[#fdf6e8] text-[#6b1030] transition-colors hover:bg-[#f8ead0] disabled:bg-white disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-300 disabled:hover:bg-white"
              onClick={(e) => stop(e, onAddToCart)}
              disabled={!canBuy}
            >
              <IoCartOutline className="text-lg" />
            </button>
            <button
              type="button"
              aria-label="buyNowButton"
              className="buy-now-btn flex h-10 flex-1 items-center justify-center rounded-md text-[13px] font-semibold text-white disabled:cursor-not-allowed md:text-sm"
              style={buyNowDelayStyle(product._id)}
              onClick={(e) => stop(e, onBuyNow)}
              disabled={!canBuy}
            >
              {!canBuy ? "Sold out" : product.isPreOrder ? "Pre-Order" : "Buy Now"}
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
