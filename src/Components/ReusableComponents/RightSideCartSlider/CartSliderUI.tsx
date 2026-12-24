"use client";

import { OfferTag } from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import {
  OfferDiscountRows,
  OfferProgressNotes,
} from "@/Components/ReusableComponents/OfferPrice/OfferSummaryRows";
import { useOfferBasketTotal, useOfferPrice } from "@/hooks/useActiveOffers";
import { LongArrow } from "@/Components/Shared/LowerNavbar/menuParts";
import { CartIcon } from "@/Components/Shared/Header/HeaderIcons";
import { displayFont } from "@/utils/displayFont";
import { Lock, Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";

const taka = (amount: number) => `৳${Number(amount).toLocaleString("en-US")}`;

export const CartQuantityPicker = ({
  quantity,
  onDecrease,
  onIncrease,
}: {
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
}) => (
  <div className="inline-flex shrink-0 items-center rounded-full bg-[#fbf1f3] p-0.5 sm:p-1">
    <button
      type="button"
      onClick={onDecrease}
      aria-label="Decrease quantity"
      className="flex h-8 w-8 items-center justify-center rounded-full text-[#7a1232] transition-colors hover:bg-[#7a1232] hover:text-white"
    >
      <Minus className="h-3.5 w-3.5" />
    </button>
    <span className="min-w-[1.5rem] text-center text-[15px] font-semibold tabular-nums text-[#200f13]">
      {quantity}
    </span>
    <button
      type="button"
      onClick={onIncrease}
      aria-label="Increase quantity"
      className="flex h-8 w-8 items-center justify-center rounded-full text-[#7a1232] transition-colors hover:bg-[#7a1232] hover:text-white"
    >
      <Plus className="h-3.5 w-3.5" />
    </button>
  </div>
);

/**
 * One line in the drawer. `price` is the product's sale price; with a flat
 * offer running the card shows the offer price instead, the sale and regular
 * prices struck through, and the offer's badge — the same prices the cart page
 * shows. With more than one piece, the line's own total is shown too.
 */
export const CartItemCard = ({
  name,
  imageSrc,
  price,
  originalPrice,
  quantity,
  onDecrease,
  onIncrease,
  onRemove,
}: {
  name: string;
  imageSrc: string;
  /** Sale price, before any running offer. */
  price: number;
  /** Regular price. */
  originalPrice?: number;
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  onRemove: () => void;
}) => {
  const { finalPrice, unitOff, offerLabel } = useOfferPrice(price);
  const struckPrices = [
    originalPrice && Number(originalPrice) > Number(price)
      ? originalPrice
      : null,
    unitOff > 0 ? price : null,
  ].filter((value): value is number => value != null);

  return (
    <article className="menu-rise flex gap-3 py-5 sm:gap-4">
      <div className="relative h-[112px] w-[84px] shrink-0 overflow-hidden rounded-xl bg-[#f3dfe4] sm:h-[124px] sm:w-[93px]">
        <Image
          src={imageSrc}
          alt={name}
          fill
          sizes="93px"
          className="object-cover object-[50%_20%]"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <h4
            className={`${displayFont.className} m-0 line-clamp-2 text-[17px] font-semibold leading-[23px] text-[#200f13]`}
          >
            {name}
          </h4>
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove item"
            className="-mr-2 -mt-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#8b767c] transition-colors hover:bg-[#fbf1f3] hover:text-[#8a1538]"
          >
            <Trash2 className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </button>
        </div>
        {unitOff > 0 ? (
          <OfferTag label={offerLabel} className="mt-1.5 self-start" />
        ) : null}
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="tabular-nums">
            {struckPrices.length ? (
              <p className="m-0 flex flex-wrap gap-x-1.5 text-xs leading-5 text-[#8b767c] sm:gap-x-2 sm:text-[13px]">
                {struckPrices.map((value) => (
                  <s key={value}>{taka(value)}</s>
                ))}
              </p>
            ) : null}
            <p className="m-0 text-lg font-bold leading-6 text-[#8a1538]">
              {taka(finalPrice)}
            </p>
            {quantity > 1 ? (
              <p className="m-0 text-[13px] leading-5 text-[#6b5a5f]">
                {quantity} pieces: {taka(finalPrice * quantity)}
              </p>
            ) : null}
          </div>
          <CartQuantityPicker
            quantity={quantity}
            onDecrease={onDecrease}
            onIncrease={onIncrease}
          />
        </div>
      </div>
    </article>
  );
};

export const CartEmptyState = ({ onContinue }: { onContinue: () => void }) => (
  <div className="flex h-full flex-col items-center justify-center px-6 pb-16 text-center">
    <span className="text-[#7a1232] [&_svg]:h-20 [&_svg]:w-20 [&_svg]:stroke-1">
      <CartIcon />
    </span>
    <p
      className={`${displayFont.className} m-0 mt-4 text-2xl font-semibold text-[#5f0e27]`}
    >
      Your cart is empty
    </p>
    <p className="m-0 mt-2 text-[15px] text-[#6b5a5f]">
      Sarees you add will wait for you here.
    </p>
    <button
      type="button"
      onClick={onContinue}
      className="menu-arrow-host mt-7 inline-flex h-12 items-center gap-2.5 rounded-full bg-[#7a1232] px-7 text-[15px] font-semibold text-white transition-colors hover:bg-[#5f0e27]"
    >
      Continue shopping
      <LongArrow />
    </button>
  </div>
);

/**
 * The drawer's total, priced with every running offer — the same total the
 * cart page shows — plus the offer's discount lines and "add ৳X more" nudges.
 */
export const CartFooter = ({
  items,
  onCheckout,
  onContinue,
  isLoading,
  disabled,
}: {
  /** The basket, at sale prices; offers are applied here. */
  items: { discountPrice: number; quantity: number }[];
  onCheckout: () => void;
  onContinue: () => void;
  isLoading?: boolean;
  disabled?: boolean;
}) => {
  const { total, totals } = useOfferBasketTotal(items);
  const beforeOffers = total + totals.offerDiscount;

  return (
    <div className="border-t border-[#ecdcc0] px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 shadow-[0_-16px_30px_-26px_rgba(50,10,24,0.6)]">
      {totals.offerDiscount > 0 ? (
        <div className="mb-1.5 space-y-1">
          <OfferDiscountRows
            totals={totals}
            className="flex items-center justify-between gap-3 text-sm"
          />
        </div>
      ) : null}
      <OfferProgressNotes totals={totals} />
      <div className="mb-4 mt-1 flex items-baseline justify-between gap-3">
        <span
          className={`${displayFont.className} text-xl font-semibold text-[#200f13]`}
        >
          Total
        </span>
        <span className="flex items-baseline gap-2.5 tabular-nums">
          {totals.offerDiscount > 0 ? (
            <s className="text-[15px] text-[#8b767c]">{taka(beforeOffers)}</s>
          ) : null}
          <span className="text-[26px] font-bold leading-8 text-[#8a1538]">
            {taka(total)}
          </span>
        </span>
      </div>
      <button
        type="button"
        onClick={onCheckout}
        disabled={disabled || isLoading}
        className="menu-arrow-host flex h-[52px] w-full items-center justify-center gap-3 rounded-full bg-[#7a1232] text-base font-semibold text-white transition-colors hover:bg-[#5f0e27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9973f] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? "Processing…" : "Secure checkout"}
        <LongArrow className="text-[#f3d9a4]" />
      </button>
      <button
        type="button"
        onClick={onContinue}
        className="mt-1 h-10 w-full text-[15px] font-medium text-[#6b5a5f] transition-colors hover:text-[#8a1538]"
      >
        Continue shopping
      </button>
      <p className="m-0 mt-1 flex items-center justify-center gap-1.5 text-xs text-[#6b5a5f]">
        <Lock className="h-3.5 w-3.5 text-[#a87a2c]" strokeWidth={1.75} />
        Safe &amp; encrypted payment, 100% authentic sarees
      </p>
    </div>
  );
};
