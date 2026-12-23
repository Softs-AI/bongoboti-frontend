"use client";
import {
  getActiveOffersApi,
  GetActiveOffersResponse,
} from "@/services/activeOfferServices";
import {
  computeOfferTotals,
  getFlatOfferUnitDiscount,
  NO_ACTIVE_OFFERS,
} from "@/utils/offerPricing";
import { useQuery } from "@tanstack/react-query";
import { createContext, useContext } from "react";

/** Offers the server rendered this page with; provided by Providers. */
export const ActiveOffersSeedContext =
  createContext<GetActiveOffersResponse | null>(null);

/**
 * The one shared offers request. It starts from the server's copy, so the
 * browser's first render shows the same prices as the HTML. Dating that copy 0
 * marks it stale: it is re-checked as soon as the page loads.
 */
const useOffersQuery = () => {
  const seed = useContext(ActiveOffersSeedContext);
  const { api, getKey } = getActiveOffersApi();
  return useQuery(getKey(), api, {
    initialData: seed ?? undefined,
    initialDataUpdatedAt: 0,
    staleTime: 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
  });
};

/**
 * Offers running now. Every caller shares one cached request, refreshed
 * every few minutes so an offer that starts or ends mid-visit shows up.
 */
export const useActiveOffers = () => {
  const { data } = useOffersQuery();
  return data?.result ?? NO_ACTIVE_OFFERS;
};

/**
 * Running and upcoming offers for countdowns. `clockOffsetMs` corrects for
 * the visitor's clock being off: add it to Date.now() to get server time.
 * `refetch` is for when a countdown reaches zero, so prices update at once.
 */
export const useOfferTimeline = () => {
  const { data, dataUpdatedAt, refetch } = useOffersQuery();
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
