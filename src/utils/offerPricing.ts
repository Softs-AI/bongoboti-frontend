export type OfferDiscountType = "PERCENT" | "FIXED";

/** A discount or delivery offer that is running or still to come. */
export interface OfferTimelineEntry {
  type: "flatDiscount" | "cartDiscount" | "freeDelivery";
  status: "live" | "upcoming";
  label: string;
  discountType?: OfferDiscountType;
  value?: number;
  minCartAmount?: number;
  /** ISO time; set for upcoming offers. */
  startsAt: string | null;
  /** ISO time the run ends; null when it has no end. */
  endsAt: string | null;
}

/** Offers running right now, as judged by the server. `null` = not running. */
export interface ActiveOffers {
  flatDiscount: {
    label: string;
    discountType: OfferDiscountType;
    value: number;
  } | null;
  freeDelivery: { label: string; minCartAmount: number } | null;
  cartDiscount: {
    label: string;
    minCartAmount: number;
    discountType: OfferDiscountType;
    value: number;
    maxDiscount: number;
  } | null;
  popupBanner: {
    imageUrl: string;
    redirectUrl: string;
    version: string;
  } | null;
  /** Running and upcoming offers with their times (for countdowns). */
  timeline?: OfferTimelineEntry[];
}

export const NO_ACTIVE_OFFERS: ActiveOffers = {
  flatDiscount: null,
  freeDelivery: null,
  cartDiscount: null,
  popupBanner: null,
  timeline: [],
};

const clamp = (value: number, max: number) =>
  Math.max(0, Math.min(Math.round(value), max));

/**
 * Taka the flat offer takes off one unit. Mirrors the backend's
 * Utils/offerUtils.ts so the price shown is the price charged.
 */
export const getFlatOfferUnitDiscount = (
  discountPrice: number,
  flatDiscount: ActiveOffers["flatDiscount"],
) => {
  const unitPrice = Number(discountPrice) || 0;
  if (!flatDiscount) return 0;
  return clamp(
    flatDiscount.discountType === "PERCENT"
      ? (unitPrice * flatDiscount.value) / 100
      : flatDiscount.value,
    unitPrice,
  );
};

export interface OfferTotals {
  flatOfferDiscount: number;
  cartOfferDiscount: number;
  /** flat + cart discount. */
  offerDiscount: number;
  isFreeDelivery: boolean;
  /** Delivery after the free delivery offer. */
  deliveryCharge: number;
  /** Product total after the flat offer; what the thresholds compare to. */
  cartAmount: number;
  /** Taka still needed to unlock each threshold offer (0 = unlocked/none). */
  amountToFreeDelivery: number;
  amountToCartDiscount: number;
}

/** Mirrors computeOfferTotals in the backend's Utils/offerUtils.ts. */
export const computeOfferTotals = (
  items: { discountPrice: number; quantity: number }[],
  offers: ActiveOffers,
  baseDeliveryCharge: number,
): OfferTotals => {
  let subTotal = 0;
  let flatOfferDiscount = 0;
  for (const item of items) {
    const quantity = Number(item.quantity) || 0;
    subTotal += (Number(item.discountPrice) || 0) * quantity;
    flatOfferDiscount +=
      getFlatOfferUnitDiscount(item.discountPrice, offers.flatDiscount) *
      quantity;
  }
  const cartAmount = subTotal - flatOfferDiscount;

  const { cartDiscount, freeDelivery } = offers;
  let cartOfferDiscount = 0;
  if (
    cartDiscount &&
    cartAmount > 0 &&
    cartAmount >= cartDiscount.minCartAmount
  ) {
    let amount =
      cartDiscount.discountType === "PERCENT"
        ? (cartAmount * cartDiscount.value) / 100
        : cartDiscount.value;
    if (
      cartDiscount.discountType === "PERCENT" &&
      cartDiscount.maxDiscount > 0
    ) {
      amount = Math.min(amount, cartDiscount.maxDiscount);
    }
    cartOfferDiscount = clamp(amount, cartAmount);
  }

  const isFreeDelivery = Boolean(
    freeDelivery && cartAmount > 0 && cartAmount >= freeDelivery.minCartAmount,
  );

  return {
    flatOfferDiscount,
    cartOfferDiscount,
    offerDiscount: flatOfferDiscount + cartOfferDiscount,
    isFreeDelivery,
    deliveryCharge: isFreeDelivery ? 0 : baseDeliveryCharge,
    cartAmount,
    amountToFreeDelivery:
      freeDelivery && !isFreeDelivery
        ? Math.max(0, freeDelivery.minCartAmount - cartAmount)
        : 0,
    amountToCartDiscount:
      cartDiscount && !cartOfferDiscount
        ? Math.max(0, cartDiscount.minCartAmount - cartAmount)
        : 0,
  };
};
