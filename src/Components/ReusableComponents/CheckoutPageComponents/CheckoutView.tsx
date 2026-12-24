"use client";
import {
  CartLoading,
  EmptyCart,
  Seal,
  taka,
} from "@/Components/CartComponents/CartView";
import cart from "@/Components/CartComponents/CartView.module.css";
import { ReferralAndPoints } from "@/hooks/useReferralAndPoints";
import { CouponDetailsResponse } from "@/Types/checkoutTypes";
import { SingleProductOfOrderOrCheckout } from "@/Types/public-types";
import { displayFont } from "@/utils/displayFont";
import { OfferTotals } from "@/utils/offerPricing";
import CartSummery from "./CartSummery";
import styles from "./Checkout.module.css";
import DeliveryDetailsForm from "./DeliveryDetailsForm";

interface Props {
  products?: SingleProductOfOrderOrCheckout[];
  /** Still reading the order, or leaving for the thank-you page. */
  isWaiting: boolean;
  delivery: string;
  setDelivery: (zone: string) => void;
  formik: any;
  isOrderCreating: boolean;
  totalQuantity: number;
  totalProductPrice: number;
  totalDiscount: number;
  couponCode: string;
  setCouponCode: (code: string) => void;
  onApplyCoupon: () => void;
  couponDetails?: CouponDetailsResponse;
  couponDiscount: number;
  couponValidationError: string;
  /** Running offers for this basket; its deliveryCharge already reflects them. */
  offerTotals: OfferTotals;
  wallet: ReferralAndPoints;
}

/** The words on both order buttons. */
export const OrderLabel = ({ busy }: { busy: boolean }) =>
  busy ? (
    <>
      <span aria-hidden className={styles.spin} />
      অর্ডার হচ্ছে…
    </>
  ) : (
    <>
      অর্ডার করুন
      <Seal />
    </>
  );

/**
 * The checkout page. It only draws: the guest checkout and the signed-in one
 * each keep their own data and place their own order.
 */
const CheckoutView = ({
  products,
  isWaiting,
  delivery,
  setDelivery,
  formik,
  isOrderCreating,
  ...summary
}: Props) => {
  if (isWaiting) return <CartLoading label="Loading your order" />;
  if (!products?.length)
    return (
      <EmptyCart
        title="Nothing to check out yet"
        note="Choose a saree first, then come back here to order it."
      />
    );

  const { offerTotals, couponDiscount, wallet } = summary;
  const total =
    summary.totalProductPrice -
    summary.totalDiscount +
    offerTotals.deliveryCharge -
    couponDiscount -
    offerTotals.offerDiscount -
    wallet.walletDiscount;
  const isDisabled = isOrderCreating || summary.totalQuantity === 0;
  const placeOrder = () => formik.handleSubmit();

  return (
    <div data-fits-content className="pb-4 pt-4 lg:pt-5">
      <div className="mb-4 flex items-center gap-6 lg:mb-6">
        <h1
          className={`${displayFont.className} m-0 text-[34px] font-semibold leading-tight text-[#5f0e27] md:text-[42px]`}
        >
          Checkout
        </h1>
        <span aria-hidden className={cart.thread} />
      </div>
      <div className="grid grid-cols-1 gap-x-5 gap-y-5 lg:grid-cols-[minmax(0,1fr)_350px] xl:grid-cols-[minmax(0,1fr)_450px] xl:gap-x-6">
        <DeliveryDetailsForm
          formik={formik}
          delivery={delivery}
          setDelivery={setDelivery}
          isFreeDelivery={offerTotals.isFreeDelivery}
        />
        <CartSummery
          {...summary}
          products={products}
          total={total}
          isOrderCreating={isOrderCreating}
          isDisabled={isDisabled}
          onOrder={placeOrder}
        />
      </div>

      {/* On a phone this takes the place of the tab bar (see globals.css). */}
      <div
        role="region"
        aria-label="Place order"
        className={`cart-checkout-bar ${cart.bar} lg:hidden`}
      >
        <div className="min-w-0 flex-1">
          <p className="m-0 text-[13px] leading-5 text-[#6d5a60]">সর্বমোট</p>
          <p className="m-0 text-[22px] font-semibold tabular-nums leading-7 text-[#5f0e27]">
            {taka(total)}
          </p>
        </div>
        <button
          id="button one"
          type="button"
          disabled={isDisabled}
          onClick={placeOrder}
          className={`${cart.main} menu-arrow-host inline-flex pl-6`}
        >
          <OrderLabel busy={isOrderCreating} />
        </button>
      </div>
    </div>
  );
};

export default CheckoutView;
