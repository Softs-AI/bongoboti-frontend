"use client";
import { getMyWalletApi, validateReferralCodeApi } from "@/services/walletServices";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

// Mirrors the server's defaults so a guest (no wallet call) still sees the
// right numbers. The server is the source of truth for every amount.
const DEFAULT_REFERRAL_PERCENT = 5;
const DEFAULT_PURCHASE_REWARD_PERCENT = 1;
const DEFAULT_MIN_REDEEM = 100;

const percentOf = (base: number, percent: number) =>
  Math.max(0, Math.floor((Math.max(0, base) * percent) / 100));

interface Options {
  /** Goods total after product and offer discounts (delivery excluded). */
  base: number;
  couponDiscount: number;
  isLoggedIn: boolean;
  /** Guest checkout: lets the pre-check spot an already-used / own code. */
  phone?: string;
}

export interface ReferralAndPoints {
  referralInput: string;
  setReferralInput: (value: string) => void;
  appliedReferral: { code: string; percent: number; referrerName: string } | null;
  referralMessage: { text: string; isError: boolean } | null;
  isCheckingReferral: boolean;
  applyReferral: () => Promise<void>;
  removeReferral: () => void;
  /** True when a coupon is also applied; the referral is then not used. */
  referralBlockedByCoupon: boolean;
  /**
   * Logged-in customer who already used a code: no new code / discount, but
   * their referrer earns on this order automatically.
   */
  linkedReferrerName: string | null;
  referralDiscount: number;
  isLoggedIn: boolean;
  walletPoints: number;
  minRedeemPoints: number;
  canRedeem: boolean;
  useRedeem: boolean;
  setUseRedeem: (value: boolean) => void;
  redeemPoints: number;
  /** Points this order will earn the buyer (1% of the cart value). */
  earnPoints: number;
  walletDiscount: number;
  /** Fields to merge into the create-order request body. */
  orderFields: { referralCode?: string; redeemPoints?: number };
}

export const useReferralAndPoints = ({
  base,
  couponDiscount,
  isLoggedIn,
  phone,
}: Options): ReferralAndPoints => {
  const [referralInput, setReferralInput] = useState("");
  const [appliedReferral, setAppliedReferral] =
    useState<ReferralAndPoints["appliedReferral"]>(null);
  const [referralMessage, setReferralMessage] =
    useState<ReferralAndPoints["referralMessage"]>(null);
  const [isCheckingReferral, setIsCheckingReferral] = useState(false);
  const [useRedeem, setUseRedeem] = useState(false);

  const { api, getKey } = getMyWalletApi();
  const { data: wallet } = useQuery(getKey(), api, {
    enabled: isLoggedIn,
    refetchOnWindowFocus: false,
    cacheTime: 0,
    refetchOnMount: "always",
  });

  const rules = wallet?.result?.rules;
  const minRedeemPoints = rules?.minRedeemPoints ?? DEFAULT_MIN_REDEEM;
  const walletPoints = Number(wallet?.result?.walletPoints ?? 0);
  const canRedeem = isLoggedIn && walletPoints >= minRedeemPoints;

  const applyReferral = async () => {
    const code = referralInput.replace(/\s+/g, "").toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(code)) {
      setReferralMessage({
        text: "Referral code must be 6 letters or numbers",
        isError: true,
      });
      return;
    }
    setIsCheckingReferral(true);
    try {
      const res = await validateReferralCodeApi(
        code,
        isLoggedIn ? undefined : phone,
      );
      if (res.success && res.result) {
        setAppliedReferral({
          code,
          percent: res.result.discountPercent,
          referrerName: res.result.referrerName,
        });
        setReferralMessage({ text: res.message, isError: false });
      } else {
        setAppliedReferral(null);
        setReferralMessage({ text: res.message, isError: true });
      }
    } catch {
      setReferralMessage({ text: "Could not check the code, try again", isError: true });
    } finally {
      setIsCheckingReferral(false);
    }
  };

  const removeReferral = () => {
    setAppliedReferral(null);
    setReferralInput("");
    setReferralMessage(null);
  };

  const referralBlockedByCoupon = Boolean(appliedReferral) && couponDiscount > 0;
  const linkedReferrerName = wallet?.result?.hasUsedReferralCode
    ? wallet.result.referredByName || "your referrer"
    : null;
  const referralActive = Boolean(appliedReferral) && !referralBlockedByCoupon;
  const referralDiscount = referralActive
    ? percentOf(base, appliedReferral?.percent ?? DEFAULT_REFERRAL_PERCENT)
    : 0;

  const redeemCap = Math.max(0, base - referralDiscount - couponDiscount);
  const redeemPoints =
    useRedeem && canRedeem ? Math.min(Math.floor(walletPoints), redeemCap) : 0;

  const earnPoints = percentOf(
    base,
    rules?.selfPurchaseRewardPercent ?? DEFAULT_PURCHASE_REWARD_PERCENT,
  );

  return {
    referralInput,
    setReferralInput,
    appliedReferral,
    referralMessage,
    isCheckingReferral,
    applyReferral,
    removeReferral,
    referralBlockedByCoupon,
    linkedReferrerName,
    referralDiscount,
    isLoggedIn,
    walletPoints,
    minRedeemPoints,
    canRedeem,
    useRedeem,
    setUseRedeem,
    redeemPoints,
    earnPoints,
    walletDiscount: referralDiscount + redeemPoints,
    orderFields: {
      ...(referralActive ? { referralCode: appliedReferral?.code } : {}),
      ...(redeemPoints > 0 ? { redeemPoints } : {}),
    },
  };
};
