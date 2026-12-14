"use client";
import { getActiveOffersApi } from "@/services/activeOfferServices";
import {
  computeOfferTotals,
  getFlatOfferUnitDiscount,
  NO_ACTIVE_OFFERS,
} from "@/utils/offerPricing";
import { useQuery } from "@tanstack/react-query";

/**
 * Offers running now. Every caller shares one cached request, refreshed
 * every few minutes so an offer that starts or ends mid-visit shows up.
 */
export const useActiveOffers = () => {
  const { api, getKey } = getActiveOffersApi();
  const { data } = useQuery(getKey(), api, {
    staleTime: 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
  });
  return data?.result ?? NO_ACTIVE_OFFERS;
};

/**
 * Running and upcoming offers for countdowns. `clockOffsetMs` corrects for
 * the visitor's clock being off: add it to Date.now() to get server time.
 * `refetch` is for when a countdown reaches zero, so prices update at once.
 */
export const useOfferTimeline = () => {
  const { api, getKey } = getActiveOffersApi();
  const { data, dataUpdatedAt, refetch } = useQuery(getKey(), api, {
    staleTime: 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
  });
  const clockOffsetMs =
    data?.serverTime && dataUpdatedAt
      ? new Date(data.serverTime).getTime() - dataUpdatedAt
      : 0;
  return { timeline: data?.result?.timeline ?? [], clockOffsetMs, refetch };
};

/** A product's selling price after the flat offer, plus the badge text. */
export const useOfferPrice = (discountPrice: number) => {
  const { flatDiscount } = useActiveOffers();
  const unitOff = getFlatOfferUnitDiscount(discountPrice, flatDiscount);
  return {
    finalPrice: (Number(discountPrice) || 0) - unitOff,
    unitOff,
    offerLabel: unitOff > 0 ? flatDiscount?.label || "Offer" : "",
  };
};

/** Offer discounts and delivery charge for a basket. */
export const useOfferTotals = (
  items: { discountPrice: number; quantity: number }[],
  baseDeliveryCharge: number,
) => computeOfferTotals(items, useActiveOffers(), baseDeliveryCharge);

/**
 * What a basket's products cost after every running offer (flat and
 * cart-amount), before delivery — the number the cart page's total shows.
 * Shared by the cart icon and drawer so all three agree.
 */
export const useOfferBasketTotal = (
  items: { discountPrice: number; quantity: number }[],
) => {
  const totals = useOfferTotals(items, 0);
  return {
    total: Math.max(0, totals.cartAmount - totals.cartOfferDiscount),
    totals,
  };
};
