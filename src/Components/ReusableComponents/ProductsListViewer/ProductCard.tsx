"use client";
import { buyNowDelayStyle } from "@/Components/utils/buyNowButton";
import { FiZap } from "react-icons/fi";
import OfferPrice, { OfferTag } from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { discountPercentage } from "@/Components/utils/PriceCalculator";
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
      <div className="seasonal-card relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#eddadf] bg-white transition duration-300 hover:-translate-y-0.5 hover:border-[#da8da0] hover:shadow-[0_12px_28px_-14px_rgba(107, 16, 48,0.45)]">
        {/* image */}
        <div className="relative aspect-square overflow-hidden bg-[#faf5f6]">
          <Image
            ref={imageRef}
            src={
              product?.mainImageUrl
                ? generateProductImage(product.mainImageUrl)
                : "/images/logo-emblem.png"
            }
            alt={product.name}
            width={400}
            height={400}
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
              <span className="seasonal-badge relative block rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white shadow-sm md:text-xs">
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
        </div>

        {/* body */}
        <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-2.5 md:px-3 md:pb-3">
          {finalPrice !== product.discountPrice ? (
            <div className="mb-1 flex">
              <OfferTag label={offerLabel} size="sm" className="max-w-full truncate" />
            </div>
          ) : null}
          <h3 className="line-clamp-2 min-h-[2.5rem] text-[13px] font-medium leading-5 text-gray-800 transition group-hover:text-[#6b1030] md:text-sm">
            {product?.name}
          </h3>

          <div className="mt-2 flex items-start justify-between gap-1">
            <OfferPrice
              price={product.price}
              discountPrice={product.discountPrice}
              className="text-base font-bold text-gray-900 md:text-lg"
              strikeClassName="ml-1 text-xs font-normal text-gray-400 line-through"
            />
            <button
              type="button"
              aria-label={isInWishlist ? "In wishlist" : "Add to wishlist"}
              title={isInWishlist ? "In wishlist" : "Add to wishlist"}
              className="-mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-500 transition hover:bg-red-50 hover:text-red-500"
              onClick={(e) => stop(e, onWishlist)}
            >
              {isInWishlist ? (
                <AiFillHeart className="text-xl text-red-500" />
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
              className="flex h-9 w-10 shrink-0 items-center justify-center rounded-lg border border-[#da8da0] text-[#6b1030] transition hover:border-[#8a1538] hover:bg-[#faf3f5] disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-300 disabled:hover:bg-white"
              onClick={(e) => stop(e, onAddToCart)}
              disabled={!canBuy}
            >
              <IoCartOutline className="text-lg" />
            </button>
            <button
              type="button"
              aria-label="buyNowButton"
              className="buy-now-btn flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-white transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed md:text-sm"
              style={buyNowDelayStyle(product._id)}
              onClick={(e) => stop(e, onBuyNow)}
              disabled={!canBuy}
            >
              <FiZap className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {!canBuy ? "Sold out" : product.isPreOrder ? "Pre-Order" : "Buy Now"}
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
