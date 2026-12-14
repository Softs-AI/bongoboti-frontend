"use client";
import { useActiveOffers } from "@/hooks/useActiveOffers";
import { OfferTotals } from "@/utils/offerPricing";

const formatTaka = (amount: number) => `৳ ${Math.round(amount)}`;

/** "- ৳X" lines for the flat and cart-amount offers in an order summary. */
export const OfferDiscountRows = ({
  totals,
  className = "flex items-center justify-between gap-3 text-sm",
}: {
  totals: OfferTotals;
  className?: string;
}) => {
  const { flatDiscount, cartDiscount } = useActiveOffers();
  return (
    <>
      {totals.flatOfferDiscount > 0 && (
        <div className={className}>
          <span className="text-gray-500">
            {flatDiscount?.label || "Offer"} discount
          </span>
          <span className="font-medium text-green-600">
            - {formatTaka(totals.flatOfferDiscount)}
          </span>
        </div>
      )}
      {totals.cartOfferDiscount > 0 && (
        <div className={className}>
          <span className="text-gray-500">
            {cartDiscount?.label || "Extra discount"}
          </span>
          <span className="font-medium text-green-600">
            - {formatTaka(totals.cartOfferDiscount)}
          </span>
        </div>
      )}
    </>
  );
};

/** Nudges towards the cart-amount offers, or a note that they're unlocked. */
export const OfferProgressNotes = ({ totals }: { totals: OfferTotals }) => {
  const { cartDiscount, freeDelivery } = useActiveOffers();
  if (!totals.cartAmount) return null;

  const cartDiscountText =
    cartDiscount?.discountType === "PERCENT"
      ? `${cartDiscount.value}% extra off`
      : `৳${cartDiscount?.value} extra off`;

  const notes = [
    totals.amountToCartDiscount > 0 &&
      `Add ${formatTaka(totals.amountToCartDiscount)} more to get ${cartDiscountText}`,
    totals.amountToFreeDelivery > 0 &&
      `Add ${formatTaka(totals.amountToFreeDelivery)} more for free delivery`,
    totals.isFreeDelivery &&
      `🎉 ${freeDelivery?.label || "Free delivery"} unlocked`,
  ].filter(Boolean) as string[];

  if (!notes.length) return null;
  return (
    <div className="space-y-1 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
      {notes.map((note) => (
        <p key={note}>{note}</p>
      ))}
    </div>
  );
};
