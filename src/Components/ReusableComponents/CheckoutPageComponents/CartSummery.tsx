import {
  OfferDiscountRows,
  OfferProgressNotes,
} from "@/Components/ReusableComponents/OfferPrice/OfferSummaryRows";
import { OfferTotals } from "@/utils/offerPricing";
import { CouponDetailsResponse } from "@/Types/checkoutTypes";
import { ReferralAndPoints } from "@/hooks/useReferralAndPoints";
import ReferralAndPointsBox from "./ReferralAndPointsBox";
import { convertToBanglaNumber } from "@/utils/EnglishToBanglaConvert";
import { BsShieldCheck } from "react-icons/bs";
import { FiTag } from "react-icons/fi";

interface Props {
  totalQuantity: number;
  totalProductPrice: number;
  totalDiscount: number;
  deliveryCharge: number;
  formik: any;
  isOrderCreating: boolean;
  couponCode: string;
  setCouponCode: (code: string) => void;
  setIsApiEnabled: (code: boolean) => void;
  refetch: () => void;
  couponDetails?: CouponDetailsResponse;
  couponDiscount?: number;
  couponValidationError?: string;
  /** Running offers for this basket; deliveryCharge already reflects them. */
  offerTotals?: OfferTotals;
  /** Referral code + wallet points state; omitted where not offered. */
  wallet?: ReferralAndPoints;
}

const Row = ({
  label,
  children,
  accent,
}: {
  label: string;
  children: React.ReactNode;
  accent?: "green";
}) => (
  <div className="flex items-center justify-between gap-3 text-sm">
    <span className="text-gray-500">{label}</span>
    <span
      className={
        accent === "green" ? "font-medium text-green-600" : "text-gray-800"
      }
    >
      {children}
    </span>
  </div>
);

const CartSummery = ({
  totalQuantity,
  totalProductPrice,
  totalDiscount,
  deliveryCharge,
  formik,
  isOrderCreating,
  couponCode,
  setCouponCode,
  setIsApiEnabled,
  refetch,
  couponDetails,
  couponDiscount = 0,
  couponValidationError = "",
  offerTotals,
  wallet,
}: Props) => {
  const offerDiscount = offerTotals?.offerDiscount ?? 0;
  const referralDiscount = wallet?.referralDiscount ?? 0;
  const redeemDiscount = wallet?.redeemPoints ?? 0;
  const walletDiscount = referralDiscount + redeemDiscount;
  const subTotal = totalProductPrice - totalDiscount;
  const totalPayable =
    subTotal + deliveryCharge - couponDiscount - offerDiscount - walletDiscount;

  const couponDiscountLabel =
    couponDetails?.result?.discountType === "PERCENTAGE"
      ? `${couponDetails?.result?.discountAmount}%`
      : "Flat";

  const hasCouponValidationError = Boolean(couponValidationError);
  const couponFeedbackMessage = hasCouponValidationError
    ? couponValidationError
    : couponDetails?.message || "";
  const isCouponErrorMessage = hasCouponValidationError
    ? true
    : couponFeedbackMessage.includes("Invalid");

  const totalSavings =
    totalDiscount + couponDiscount + offerDiscount + walletDiscount;

  return (
    <div className="md:w-1/3 md:self-start lg:sticky lg:top-28">
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>
        <p className="mt-0.5 text-sm text-gray-400">
          {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
        </p>

        <div className="mt-5 space-y-3">
          <Row label="Product Price">৳ {totalProductPrice}</Row>
          {totalDiscount > 0 && (
            <Row label="Discount" accent="green">
              - ৳ {totalDiscount}
            </Row>
          )}
          {couponDiscount > 0 && (
            <Row label={`Coupon (${couponDiscountLabel})`} accent="green">
              - ৳ {couponDiscount}
            </Row>
          )}
          {offerTotals && <OfferDiscountRows totals={offerTotals} />}
          {referralDiscount > 0 && (
            <Row
              label={`Referral (${wallet?.appliedReferral?.percent ?? 5}%)`}
              accent="green"
            >
              - ৳ {referralDiscount}
            </Row>
          )}
          {redeemDiscount > 0 && (
            <Row label={`Points (${redeemDiscount} pts)`} accent="green">
              - ৳ {redeemDiscount}
            </Row>
          )}
          <Row label="Subtotal">
            ৳ {subTotal - couponDiscount - offerDiscount - walletDiscount}
          </Row>
          <Row label="Delivery Charge">
            {deliveryCharge > 0 ? (
              `৳ ${deliveryCharge}`
            ) : (
              <span className="font-medium text-green-600">Free</span>
            )}
          </Row>
        </div>

        {offerTotals && (
          <div className="mt-4">
            <OfferProgressNotes totals={offerTotals} />
          </div>
        )}

        {/* Coupon */}
        <div className="mt-5">
          <label
            htmlFor="couponCode"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-gray-700"
          >
            <FiTag className="text-[#8a1538]" /> Have a coupon code?
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              id="couponCode"
              name="couponCode"
              placeholder="Enter code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50/60 px-3 py-2.5 text-base outline-none transition-colors placeholder:text-gray-400 focus:border-[#8a1538] focus:bg-white focus:ring-2 focus:ring-[#8a1538]/20"
            />
            <button
              className="shrink-0 rounded-xl bg-[#8a1538] px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-gray-300"
              onClick={() => {
                setIsApiEnabled(true);
                refetch && refetch();
              }}
              disabled={couponCode.length === 0}
              type="button"
            >
              Apply
            </button>
          </div>
          {couponFeedbackMessage ? (
            <span
              className={`mt-1.5 block text-xs font-medium ${
                isCouponErrorMessage ? "text-red-600" : "text-green-600"
              }`}
            >
              {couponFeedbackMessage}
            </span>
          ) : null}
        </div>

        {wallet && <ReferralAndPointsBox wallet={wallet} />}

        <div className="my-4 border-t border-dashed border-gray-200" />

        <div className="flex items-end justify-between">
          <span className="font-semibold text-gray-900">Total Payable</span>
          <p className="text-2xl font-bold text-[#8a1538]">৳ {totalPayable}</p>
        </div>

        {wallet && wallet.earnPoints > 0 && (
          <p className="mt-2 text-right text-xs font-medium text-[#8a1538]">
            You&apos;ll earn {wallet.earnPoints} points with this order
          </p>
        )}

        {totalSavings > 0 && (
          <div className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-center text-sm font-medium text-green-700">
            🎉 You&apos;re saving ৳ {totalSavings} on this order
          </div>
        )}

        <button
          className="mt-5 w-full rounded-xl bg-[#8a1538] px-4 py-3.5 font-semibold text-white shadow-lg shadow-[#8a1538]/20 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none"
          disabled={isOrderCreating ? true : false || totalQuantity === 0}
          onClick={() => formik.handleSubmit()}
          id="button two"
          type="button"
        >
          {isOrderCreating ? (
            <Spinner />
          ) : (
            <span>
              অর্ডার করুন (৳{convertToBanglaNumber(totalPayable)})
            </span>
          )}
        </button>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
          <BsShieldCheck className="text-[#8a1538]" /> Secure checkout · Fast
          delivery
        </div>
      </div>
    </div>
  );
};

export default CartSummery;

const Spinner = () => {
  return (
    <div
      className="flex items-center justify-center"
      style={{ height: "20px" }}
    >
      <div className="h-[20px] w-[20px] animate-spin rounded-full border-t-4 border-white"></div>
    </div>
  );
};
