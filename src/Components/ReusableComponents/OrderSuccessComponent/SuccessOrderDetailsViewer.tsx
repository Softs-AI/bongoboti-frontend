import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { SingleOrderDetails } from "@/Types/orderTypes";
import { SingleProductOfOrderOrCheckout } from "@/Types/public-types";
import Image from "next/image";

const SuccessOrderDetailsViewer = ({
  orderDetails,
}: {
  orderDetails: SingleOrderDetails;
}) => {
  const summaryRows = [
    { label: "Product Price", value: `৳ ${orderDetails?.productPrice}` },
    ...(orderDetails?.discount
      ? [
          {
            label: "Discount",
            value: `- ৳ ${orderDetails.discount}`,
            highlight: true,
          },
        ]
      : []),
    ...(orderDetails?.couponDiscount
      ? [
          {
            label: "Coupon Discount",
            value: `- ৳ ${orderDetails.couponDiscount}`,
            highlight: true,
          },
        ]
      : []),
    ...(orderDetails?.offerDiscount
      ? [
          {
            label: `Offer Discount${
              orderDetails.offerLabel ? ` (${orderDetails.offerLabel})` : ""
            }`,
            value: `- ৳ ${orderDetails.offerDiscount}`,
            highlight: true,
          },
        ]
      : []),
    ...(orderDetails?.referralDiscount
      ? [
          {
            label: `Referral Discount (${orderDetails.referralCode})`,
            value: `- ৳ ${orderDetails.referralDiscount}`,
            highlight: true,
          },
        ]
      : []),
    ...(orderDetails?.pointsRedeemed
      ? [
          {
            label: `Points Redeemed (${orderDetails.pointsRedeemed} pts)`,
            value: `- ৳ ${orderDetails.pointsRedeemed}`,
            highlight: true,
          },
        ]
      : []),
    {
      label: "Delivery Charge",
      value: orderDetails?.deliveryCharge
        ? `৳ ${orderDetails.deliveryCharge}`
        : "Free",
    },
  ];
  return (
    <div className="rounded-2xl border border-gray-100 bg-white shadow-lg">
      {/* Delivery Info */}
      <div className="flex items-start gap-3 border-b border-gray-100 px-5 py-4">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100">
          <svg
            className="h-4 w-4 text-gray-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-900">
            {orderDetails?.name}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">
            {orderDetails?.deliveryAddress}, {orderDetails?.district}
            {orderDetails?.zipCode ? ` - ${orderDetails.zipCode}` : ""}
          </p>
          <p className="mt-0.5 text-xs text-gray-400">
            {orderDetails?.phoneNumber}
          </p>
        </div>
      </div>

      {/* Products */}
      {orderDetails?.products?.length > 0 && (
        <div className="border-b border-gray-100 px-5 py-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Items ({orderDetails.products.length})
          </p>
          <div className="flex flex-col gap-3">
            {orderDetails.products.map(
              (product: SingleProductOfOrderOrCheckout) => (
                <div key={product._id} className="flex items-center gap-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
                    {product.mainImageUrl || product.image ? (
                      <Image
                        src={generateProductImage(
                          product.mainImageUrl || product.image,
                        )}
                        alt={product.name}
                        fill
                        className="object-cover"
                        sizes="48px"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-gray-300">
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={1.5}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-800">
                      {product.name}
                    </p>
                    <p className="text-xs text-gray-400">
                      Qty: {product.quantity}
                      {product.variantLabel ? ` · ${product.variantLabel}` : ""}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-gray-800">
                    ৳ {product.discountPrice * product.quantity}
                  </p>
                </div>
              ),
            )}
          </div>
        </div>
      )}

      {/* Order Summary */}
      <div className="px-5 py-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Order Summary
        </p>
        <div className="flex flex-col gap-2">
          {summaryRows.map((row) => (
            <div key={row.label} className="flex items-center justify-between">
              <span className="text-sm text-gray-500">{row.label}</span>
              <span
                className={`text-sm ${
                  "highlight" in row && row.highlight
                    ? "font-medium text-green-600"
                    : "text-gray-700"
                }`}
              >
                {row.value}
              </span>
            </div>
          ))}

          {/* Total */}
          <div className="mt-2 flex items-center justify-between border-t border-dashed border-gray-200 pt-3">
            <span className="text-sm font-bold text-gray-900">Total</span>
            <span className="text-lg font-bold text-gray-900">
              ৳ {orderDetails?.totalAmount}
            </span>
          </div>

          {/* Payment breakdown */}
          <div className="mt-1 flex items-center justify-between">
            <span className="text-xs text-gray-400">Paid</span>
            <span className="text-xs font-medium text-green-600">
              ৳ {orderDetails?.paidAmount}
            </span>
          </div>
          {orderDetails?.dueAmount > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400">Due</span>
              <span className="text-xs font-medium text-red-500">
                ৳ {orderDetails?.dueAmount}
              </span>
            </div>
          )}

          {/* Payment method badge */}
          <div className="mt-2 flex items-center gap-1.5">
            <svg
              className="h-3.5 w-3.5 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
              />
            </svg>
            <span className="text-xs text-gray-400">
              {orderDetails?.paymentMethod}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuccessOrderDetailsViewer;
