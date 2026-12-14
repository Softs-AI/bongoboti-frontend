import { CouponDetailsResponse } from "@/Types/checkoutTypes";

// Statuses the backend uses to mark a coupon as unusable. Anything else is
// treated as usable so a new status value never silently blocks a valid coupon.
const INACTIVE_STATUSES = ["INACTIVE", "EXPIRED", "BLOCKED", "DISABLED"];

/**
 * Why a coupon cannot be applied, or "" when it is usable.
 * An empty string is also returned when no coupon has been looked up yet.
 */
export const getCouponValidationError = (
  couponDetails: CouponDetailsResponse | undefined,
  subTotal: number,
): string => {
  const coupon = couponDetails?.result;
  if (!coupon?._id) return "";

  if (INACTIVE_STATUSES.includes(coupon.status?.toUpperCase() ?? "")) {
    return "This coupon is no longer active";
  }

  if (coupon.expiryDate && new Date(coupon.expiryDate).getTime() < Date.now()) {
    return "This coupon has expired";
  }

  if (coupon.minimumOrderAmount && subTotal < coupon.minimumOrderAmount) {
    return `Minimum order of ৳${coupon.minimumOrderAmount} required for this coupon`;
  }

  return "";
};

/**
 * Discount amount in taka. Returns 0 when the coupon is missing or invalid, so
 * an unusable coupon can never reduce the payable total.
 */
export const calculateCouponDiscount = (
  couponDetails: CouponDetailsResponse | undefined,
  subTotal: number,
): number => {
  const coupon = couponDetails?.result;
  if (!coupon?._id) return 0;
  if (getCouponValidationError(couponDetails, subTotal)) return 0;

  const discount =
    coupon.discountType === "FIXED"
      ? coupon.discountAmount
      : (subTotal * coupon.discountAmount) / 100;

  // Never discount past free — the payable total must not go negative.
  return Math.max(0, Math.min(Math.round(discount), subTotal));
};
