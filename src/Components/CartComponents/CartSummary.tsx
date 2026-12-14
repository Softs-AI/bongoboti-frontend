"use client";
import {
  OfferDiscountRows,
  OfferProgressNotes,
} from "@/Components/ReusableComponents/OfferPrice/OfferSummaryRows";
import { OfferTotals } from "@/utils/offerPricing";
import { ROUTES } from "@/Routes";
import { ShopSettings } from "@/Types/public-types";
import Link from "next/link";
import { BsShieldCheck, BsTruck } from "react-icons/bs";
import { FiShoppingBag } from "react-icons/fi";
import { IoArrowBack } from "react-icons/io5";

interface Props {
  totalQuantity: number;
  totalProductPrice: number;
  totalDiscount: number;
  selectedCount: number;
  shopSettings?: ShopSettings;
  onCheckout: () => void;
  /** Running offers for the selected items (delivery zone not known yet). */
  offerTotals?: OfferTotals;
}

const Row = ({
  label,
  children,
  strong,
}: {
  label: string;
  children: React.ReactNode;
  strong?: boolean;
}) => (
  <div className="flex items-start justify-between gap-3">
    <span className={strong ? "font-medium text-gray-800" : "text-gray-500"}>
      {label}
    </span>
    <span
      className={
        strong ? "text-right font-semibold" : "text-right text-gray-700"
      }
    >
      {children}
    </span>
  </div>
);

const CartSummary = ({
  totalQuantity,
  totalProductPrice,
  totalDiscount,
  selectedCount,
  shopSettings,
  onCheckout,
  offerTotals,
}: Props) => {
  const offerDiscount = offerTotals?.offerDiscount ?? 0;
  const subtotalAfterDiscount =
    totalProductPrice - totalDiscount - offerDiscount;
  const isFreeDelivery =
    shopSettings?.isFreeDeliveryOn || offerTotals?.isFreeDelivery;
  const deliveryCharges = shopSettings?.deliveryCharges ?? [];

  return (
    <>
      {/* Mobile sticky checkout bar — sits just above the bottom navigation */}
      <div className="fixed inset-x-0 bottom-[4.25rem] z-[100] border-t border-[#8a1538]/15 bg-white/95 px-4 py-3 shadow-[0_-8px_32px_rgba(0,0,0,0.12)] backdrop-blur-xl lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="leading-tight">
            <p className="text-[11px] text-gray-400">Total</p>
            <p className="text-lg font-bold text-[#8a1538]">
              ৳ {subtotalAfterDiscount}
              {!isFreeDelivery && (
                <span className="ml-1 text-[10px] font-normal text-gray-400">
                  + delivery
                </span>
              )}
            </p>
          </div>
          <button
            className="flex items-center gap-2 rounded-xl bg-[#8a1538] px-6 py-3 font-semibold text-white shadow-lg shadow-[#8a1538]/20 transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none"
            disabled={!selectedCount}
            onClick={onCheckout}
            type="button"
          >
            <FiShoppingBag className="text-lg" />
            Checkout
            {selectedCount > 0 && (
              <span className="rounded-full bg-white/25 px-2 py-0.5 text-xs">
                {selectedCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="lg:sticky lg:top-28">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>
          <p className="mt-0.5 text-sm text-gray-400">
            {selectedCount} {selectedCount === 1 ? "item" : "items"} selected
          </p>

          <div className="mt-5 space-y-3 text-sm">
            <Row label="Quantity">{totalQuantity}</Row>
            <Row label="Product Price">৳ {totalProductPrice}</Row>
            {totalDiscount > 0 && (
              <Row label="Discount">
                <span className="text-green-600">- ৳ {totalDiscount}</span>
              </Row>
            )}
            {offerTotals && <OfferDiscountRows totals={offerTotals} />}
            <Row label="Delivery Charge">
              {isFreeDelivery ? (
                <span className="font-medium text-green-600">Free</span>
              ) : deliveryCharges.length ? (
                <span className="flex flex-col items-end gap-0.5">
                  {deliveryCharges.map((item) => (
                    <span key={item._id} className="text-xs text-gray-600">
                      {item.label} : ৳ {item.amount}
                    </span>
                  ))}
                </span>
              ) : (
                <span className="flex flex-col items-end gap-0.5 text-xs text-gray-600">
                  <span>Inside Dhaka : ৳ 80</span>
                  <span>Outside Dhaka : ৳ 150</span>
                </span>
              )}
            </Row>
          </div>

          {offerTotals && (
            <div className="mt-4">
              <OfferProgressNotes totals={offerTotals} />
            </div>
          )}

          <div className="my-4 border-t border-dashed border-gray-200" />

          <div className="flex items-end justify-between">
            <span className="font-semibold text-gray-900">Total</span>
            <div className="text-right">
              <p className="text-2xl font-bold text-[#8a1538]">
                ৳ {subtotalAfterDiscount}
              </p>
              {!isFreeDelivery && (
                <p className="text-[11px] text-gray-400">
                  + delivery charge at checkout
                </p>
              )}
            </div>
          </div>

          {totalDiscount + offerDiscount > 0 && (
            <div className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-center text-sm font-medium text-green-700">
              🎉 You saved ৳ {totalDiscount + offerDiscount} on this order
            </div>
          )}

          {/* Desktop CTA — mobile uses the sticky bar above */}
          <button
            className="mt-5 hidden w-full items-center justify-center gap-2 rounded-xl bg-[#8a1538] px-4 py-3.5 font-semibold text-white shadow-lg shadow-[#8a1538]/20 transition-all hover:opacity-90 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none lg:flex"
            disabled={!selectedCount}
            onClick={onCheckout}
            type="button"
          >
            <FiShoppingBag className="text-lg" />
            Proceed to Checkout
            {selectedCount > 0 && (
              <span className="rounded-full bg-white/25 px-2 py-0.5 text-xs">
                {selectedCount}
              </span>
            )}
          </button>

          <Link
            href={ROUTES.PRODUCTS.HOME}
            className="mt-3 flex items-center justify-center gap-1.5 text-sm font-medium text-gray-500 transition-colors hover:text-[#8a1538]"
          >
            <IoArrowBack /> Continue Shopping
          </Link>

          <div className="mt-5 flex flex-col gap-2 border-t border-gray-100 pt-4 text-xs text-gray-500">
            <span className="flex items-center gap-2">
              <BsShieldCheck className="shrink-0 text-[#8a1538]" /> Secure &amp;
              encrypted checkout
            </span>
            <span className="flex items-center gap-2">
              <BsTruck className="shrink-0 text-[#8a1538]" /> Fast &amp;
              reliable delivery
            </span>
          </div>
        </div>
      </div>
    </>
  );
};

export default CartSummary;
