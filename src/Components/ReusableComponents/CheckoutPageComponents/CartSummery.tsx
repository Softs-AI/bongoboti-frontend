import { Row, taka } from "@/Components/CartComponents/CartView";
import cart from "@/Components/CartComponents/CartView.module.css";
import { OfferProgressNotes } from "@/Components/ReusableComponents/OfferPrice/OfferSummaryRows";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { useActiveOffers } from "@/hooks/useActiveOffers";
import { ReferralAndPoints } from "@/hooks/useReferralAndPoints";
import { CouponDetailsResponse } from "@/Types/checkoutTypes";
import { SingleProductOfOrderOrCheckout } from "@/Types/public-types";
import { displayFont } from "@/utils/displayFont";
import { OfferTotals } from "@/utils/offerPricing";
import Image from "next/image";
import styles from "./Checkout.module.css";
import { OrderLabel } from "./CheckoutView";
import ReferralAndPointsBox, { CodeMessage } from "./ReferralAndPointsBox";

interface Props {
  products: SingleProductOfOrderOrCheckout[];
  totalQuantity: number;
  totalProductPrice: number;
  totalDiscount: number;
  /** What the customer pays, delivery included. */
  total: number;
  isOrderCreating: boolean;
  isDisabled: boolean;
  onOrder: () => void;
  couponCode: string;
  setCouponCode: (code: string) => void;
  onApplyCoupon: () => void;
  couponDetails?: CouponDetailsResponse;
  couponDiscount: number;
  couponValidationError: string;
  offerTotals: OfferTotals;
  wallet: ReferralAndPoints;
}

const Less = ({ amount }: { amount: number }) => (
  <span className="text-[#f3d9a4]">−{taka(amount)}</span>
);

const CartSummery = ({
  products,
  totalQuantity,
  totalProductPrice,
  totalDiscount,
  total,
  isOrderCreating,
  isDisabled,
  onOrder,
  couponCode,
  setCouponCode,
  onApplyCoupon,
  couponDetails,
  couponDiscount,
  couponValidationError,
  offerTotals,
  wallet,
}: Props) => {
  const { flatDiscount, cartDiscount } = useActiveOffers();
  const { referralDiscount, redeemPoints } = wallet;
  const { deliveryCharge } = offerTotals;

  const couponDiscountLabel =
    couponDetails?.result?.discountType === "PERCENTAGE"
      ? `${couponDetails?.result?.discountAmount}%`
      : "Flat";
  const couponMessage = couponValidationError || couponDetails?.message || "";
  const isCouponError =
    Boolean(couponValidationError) || couponMessage.includes("Invalid");

  const saved =
    totalDiscount +
    couponDiscount +
    offerTotals.offerDiscount +
    wallet.walletDiscount;

  return (
    <section
      aria-label="Your order"
      className={`${cart.summary} relative lg:sticky lg:top-28 lg:self-start`}
    >
      <h2
        className={`${displayFont.className} m-0 text-[25px] font-semibold leading-tight text-[#f9e7c4]`}
      >
        Your order
      </h2>

      <ul className={`${styles.items} m-0 mt-5 list-none space-y-3 p-0`}>
        {products.map((product, index) => (
          <li
            key={product._id ?? product.productId ?? index}
            className="m-0 flex list-none items-center gap-4"
          >
            <span className={styles.thumb}>
              <Image
                src={generateProductImage(
                  product.image || product.mainImageUrl,
                )}
                alt=""
                fill
                sizes="58px"
                className="object-cover object-top"
              />
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={`${displayFont.className} line-clamp-2 text-base font-medium leading-snug text-white`}
              >
                {product.name}
              </span>
              <span className="mt-1 block text-sm leading-5 text-[#eccdd4]">
                {product.variantLabel ? `${product.variantLabel}, ` : null}
                {product.quantity} × {taka(product.discountPrice)}
              </span>
            </span>
            <span className="text-[15px] font-medium tabular-nums text-white">
              {taka(product.discountPrice * product.quantity)}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-5 space-y-3 border-t border-[rgba(217,178,106,0.5)] pt-5">
        <div>
          <form
            className={styles.code}
            onSubmit={(e) => {
              e.preventDefault();
              if (couponCode) onApplyCoupon();
            }}
          >
            <input
              type="text"
              id="couponCode"
              name="couponCode"
              autoComplete="off"
              aria-label="Coupon code"
              placeholder="Coupon code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
            />
            <button
              type="submit"
              disabled={!couponCode}
              aria-label="Apply coupon code"
              className={styles.apply}
            >
              Apply
            </button>
          </form>
          <CodeMessage text={couponMessage} isError={isCouponError} />
        </div>
        <ReferralAndPointsBox wallet={wallet} />
      </div>

      <div className="mt-5 space-y-3">
        <Row
          label={`Price (${totalQuantity} ${totalQuantity === 1 ? "item" : "items"})`}
        >
          {taka(totalProductPrice)}
        </Row>
        {totalDiscount > 0 ? (
          <Row label="Discount">
            <Less amount={totalDiscount} />
          </Row>
        ) : null}
        {offerTotals.flatOfferDiscount > 0 ? (
          <Row label={`${flatDiscount?.label || "Offer"} discount`}>
            <Less amount={offerTotals.flatOfferDiscount} />
          </Row>
        ) : null}
        {offerTotals.cartOfferDiscount > 0 ? (
          <Row label={cartDiscount?.label || "Extra discount"}>
            <Less amount={offerTotals.cartOfferDiscount} />
          </Row>
        ) : null}
        {couponDiscount > 0 ? (
          <Row label={`Coupon (${couponDiscountLabel})`}>
            <Less amount={couponDiscount} />
          </Row>
        ) : null}
        {referralDiscount > 0 ? (
          <Row label={`Referral (${wallet.appliedReferral?.percent ?? 5}%)`}>
            <Less amount={referralDiscount} />
          </Row>
        ) : null}
        {redeemPoints > 0 ? (
          <Row label={`Points (${redeemPoints})`}>
            <Less amount={redeemPoints} />
          </Row>
        ) : null}
        <Row label="Delivery">
          {deliveryCharge > 0 ? (
            taka(deliveryCharge)
          ) : (
            <span className="text-[#f3d9a4]">Free</span>
          )}
        </Row>
      </div>

      <div className="mt-4 empty:hidden">
        <OfferProgressNotes totals={offerTotals} />
      </div>

      <div className="mt-5 flex items-end justify-between gap-4 border-t border-[rgba(217,178,106,0.5)] pt-5">
        <p
          className={`${displayFont.className} m-0 text-xl font-semibold leading-tight text-white`}
        >
          Total
        </p>
        <p className="m-0 text-[32px] font-semibold tabular-nums leading-none text-[#f9e7c4]">
          {taka(total)}
        </p>
      </div>
      {saved > 0 ? (
        <p className={cart.saved}>You save {taka(saved)} on this order</p>
      ) : null}

      <button
        id="button two"
        type="button"
        disabled={isDisabled}
        onClick={onOrder}
        className={`${cart.gold} menu-arrow-host mt-5 hidden w-full lg:flex`}
      >
        <OrderLabel busy={isOrderCreating} />
      </button>
      {wallet.earnPoints > 0 ? (
        <p className="m-0 mt-3 text-center text-sm leading-6 text-[#eccdd4]">
          You&apos;ll earn {wallet.earnPoints} points with this order
        </p>
      ) : null}
    </section>
  );
};

export default CartSummery;
