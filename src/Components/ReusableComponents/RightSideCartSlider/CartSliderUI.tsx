"use client";

import { OfferTag } from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import {
  OfferDiscountRows,
  OfferProgressNotes,
} from "@/Components/ReusableComponents/OfferPrice/OfferSummaryRows";
import { useOfferBasketTotal, useOfferPrice } from "@/hooks/useActiveOffers";
import { Minus, Plus, ShoppingBag, Trash2, Zap } from "lucide-react";
import Image from "next/image";

export const CartQuantityPicker = ({
  quantity,
  onDecrease,
  onIncrease,
}: {
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
}) => (
  <div className="inline-flex items-center rounded-full border border-[#8a1538]/25 bg-white p-0.5 shadow-sm">
    <button
      type="button"
      onClick={onDecrease}
      aria-label="Decrease quantity"
      className="flex h-7 w-7 items-center justify-center rounded-full text-gray-600 transition-all hover:bg-[#fcf5f7] active:scale-95"
    >
      <Minus className="h-3.5 w-3.5" />
    </button>
    <span className="min-w-[1.75rem] text-center text-xs font-semibold tabular-nums text-gray-900">
      {quantity}
    </span>
    <button
      type="button"
      onClick={onIncrease}
      aria-label="Increase quantity"
      className="flex h-7 w-7 items-center justify-center rounded-full text-gray-600 transition-all hover:bg-[#fcf5f7] active:scale-95"
    >
      <Plus className="h-3.5 w-3.5" />
    </button>
  </div>
);

/**
 * One line in the drawer. `price` is the product's sale price; with a flat
 * offer running the card shows the offer price instead, the sale and regular
 * prices struck through, and the offer's badge — the same prices the cart page
 * shows — and the subtotal follows the offer price.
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
    originalPrice && Number(originalPrice) > Number(price) ? originalPrice : null,
    unitOff > 0 ? price : null,
  ].filter((value): value is number => value != null);

  return (
  <article className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all hover:border-[#8a1538]/15 hover:shadow-md">
    <div className="flex gap-3 p-3">
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#fcf5f7] ring-1 ring-[#8a1538]/10">
        <Image
          src={imageSrc}
          alt={name}
          height={64}
          width={64}
          className="h-full w-full object-contain p-1.5"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h4 className="line-clamp-2 text-xs font-semibold leading-snug text-gray-900">
            {name}
          </h4>
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove item"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-gray-400 transition-all hover:bg-red-50 hover:text-red-500"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
        {unitOff > 0 ? (
          <OfferTag label={offerLabel} className="mt-1" />
        ) : null}
        <div className="mt-2 flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-bold tabular-nums text-[#8a1538]">
              ৳{finalPrice}
            </p>
            {struckPrices.length ? (
              <p className="flex gap-1.5 text-[10px] tabular-nums text-gray-400">
                {struckPrices.map((value) => (
                  <s key={value}>৳{value}</s>
                ))}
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
    </div>
    <div className="border-t border-gray-50 bg-[#fcf5f7]/40 px-3 py-1.5 text-right">
      <span className="text-[11px] font-medium text-gray-500">
        Subtotal{" "}
        <span className="font-bold text-gray-900">
          ৳{finalPrice * quantity}
        </span>
      </span>
    </div>
  </article>
  );
};

export const CartEmptyState = ({ onContinue }: { onContinue: () => void }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-[#fcf5f7]/50 px-6 py-12 text-center">
    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#8a1538]/10 text-[#8a1538]">
      <ShoppingBag className="h-7 w-7" />
    </div>
    <p className="text-sm font-semibold text-gray-900">Your bag is empty</p>
    <p className="mt-1 text-xs text-gray-500">
      Discover authentic sarees
    </p>
    <button
      type="button"
      onClick={onContinue}
      className="mt-5 rounded-xl border border-[#8a1538] bg-white px-5 py-2.5 text-sm font-semibold text-[#8a1538] transition-all hover:bg-[#fcf5f7] hover:shadow-md"
    >
      Continue Shopping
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
  const itemCount = items.length;
  const beforeOffers = total + totals.offerDiscount;

  return (
  <div className="border-t border-gray-100 bg-white/95 px-4 py-4 backdrop-blur-sm">
    {totals.offerDiscount > 0 ? (
      <div className="mb-2 space-y-1">
        <OfferDiscountRows
          totals={totals}
          className="flex items-center justify-between gap-3 text-xs"
        />
      </div>
    ) : null}
    <div className="mb-2">
      <OfferProgressNotes totals={totals} />
    </div>
    <div className="mb-3 flex items-end justify-between">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
          Order Total
        </p>
        <p className="flex items-baseline gap-2 text-2xl font-bold tabular-nums text-[#8a1538]">
          ৳{total}
          {totals.offerDiscount > 0 ? (
            <s className="text-sm font-medium text-gray-400">৳{beforeOffers}</s>
          ) : null}
        </p>
        {itemCount > 0 && (
          <p className="text-[11px] text-gray-500">
            {itemCount} item{itemCount !== 1 ? "s" : ""}
          </p>
        )}
      </div>
    </div>
    <button
      type="button"
      onClick={onCheckout}
      disabled={disabled || isLoading}
      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#8a1538] to-[#861733] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#8a1538]/20 transition-all hover:scale-[1.01] hover:shadow-xl active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
    >
      <Zap className="h-4 w-4" />
      {isLoading ? "Processing…" : "Secure Checkout"}
    </button>
    <button
      type="button"
      onClick={onContinue}
      className="mt-2 w-full py-2 text-center text-sm font-medium text-gray-500 transition-colors hover:text-[#8a1538]"
    >
      Continue Shopping
    </button>
    <p className="mt-2 text-center text-[10px] text-gray-400">
      🔒 Safe & encrypted payment · 100% authentic sarees
    </p>
  </div>
  );
};
