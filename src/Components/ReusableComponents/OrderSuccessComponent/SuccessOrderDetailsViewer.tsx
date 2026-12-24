import { taka } from "@/Components/CartComponents/CartView";
import form from "@/Components/ReusableComponents/CheckoutPageComponents/Checkout.module.css";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { SingleOrderDetails } from "@/Types/orderTypes";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import type { ReactNode } from "react";

const Heading = ({ children }: { children: ReactNode }) => (
  <h2
    className={`${displayFont.className} m-0 mb-4 text-[23px] font-semibold leading-tight text-[#5f0e27]`}
  >
    {children}
  </h2>
);

const Row = ({
  label,
  isLess,
  children,
}: {
  label: string;
  isLess?: boolean;
  children: ReactNode;
}) => (
  <div className="flex items-start justify-between gap-4 text-[15px] leading-6">
    <span className="text-[#5c474e]">{label}</span>
    <span
      className={`text-right font-medium tabular-nums ${isLess ? "text-[#8a1538]" : "text-[#2b1016]"}`}
    >
      {isLess ? "−" : null}
      {children}
    </span>
  </div>
);

const paymentName = (method?: string) =>
  method?.toUpperCase() === "COD" ? "Cash on delivery" : method;

/**
 * What was ordered, where it goes and what it costs. Given `updates`, it opens
 * into two cards, with the updates under the sarees.
 */
const SuccessOrderDetailsViewer = ({
  orderDetails: order,
  updates,
}: {
  orderDetails: SingleOrderDetails;
  updates?: ReactNode;
}) => {
  const address = [
    order?.deliveryAddress?.trim().replace(/,$/, ""),
    [order?.district, order?.zipCode].filter(Boolean).join(" - "),
  ]
    .filter(Boolean)
    .join(", ");
  const reductions = [
    { label: "Discount", amount: order?.discount },
    {
      label: order?.offerLabel
        ? `${order.offerLabel} discount`
        : "Offer discount",
      amount: order?.offerDiscount,
    },
    { label: "Coupon", amount: order?.couponDiscount },
    {
      label: order?.referralCode
        ? `Referral (${order.referralCode})`
        : "Referral",
      amount: order?.referralDiscount,
    },
    { label: "Points used", amount: order?.pointsRedeemed },
  ];

  const sarees = order?.products?.length ? (
    <div className={form.part}>
      <Heading>
        {order.products.length > 1 ? "Your sarees" : "Your saree"}
      </Heading>
      <ul className="m-0 list-none space-y-4 p-0">
        {order.products.map((product, index) => {
          const photo = product.mainImageUrl || product.image;
          return (
            <li
              key={product._id ?? index}
              className="m-0 flex list-none items-center gap-4"
            >
              <span className={`${form.thumb} !h-[92px] !w-[74px]`}>
                {photo ? (
                  <Image
                    src={generateProductImage(photo)}
                    alt=""
                    fill
                    sizes="74px"
                    className="object-cover object-top"
                  />
                ) : null}
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`${displayFont.className} line-clamp-2 text-[17px] font-medium leading-snug text-[#2b1016]`}
                >
                  {product.name}
                </span>
                <span className="mt-1 block text-sm leading-5 text-[#6d5a60]">
                  {product.variantLabel ? `${product.variantLabel}, ` : null}
                  {product.quantity} × {taka(product.discountPrice)}
                </span>
              </span>
              <span className="text-base font-semibold tabular-nums text-[#2b1016]">
                {taka(product.discountPrice * product.quantity)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  ) : null;
  const costs = (
    <>
      <div className={form.part}>
        <Heading>Delivery to</Heading>
        <p className="m-0 text-base font-semibold leading-6 text-[#2b1016]">
          {order?.name}
        </p>
        <p className="m-0 mt-1 text-[15px] leading-6 text-[#5c474e]">
          {address}
        </p>
        <p className="m-0 mt-1 text-[15px] tabular-nums leading-6 text-[#5c474e]">
          {order?.phoneNumber}
        </p>
      </div>

      <div className={form.part}>
        <Heading>Payment</Heading>
        <div className="space-y-2.5">
          <Row label="Price">{taka(order?.productPrice ?? 0)}</Row>
          {reductions.map(({ label, amount }) =>
            amount ? (
              <Row key={label} label={label} isLess>
                {taka(amount)}
              </Row>
            ) : null,
          )}
          <Row label="Delivery">
            {order?.deliveryCharge ? taka(order.deliveryCharge) : "Free"}
          </Row>
        </div>
        <div className="mt-4 flex items-end justify-between gap-4 border-0 border-t border-solid border-[#e2c58c] pt-4">
          <div>
            <p
              className={`${displayFont.className} m-0 text-xl font-semibold leading-tight text-[#5f0e27]`}
            >
              Total
            </p>
            {order?.paymentMethod ? (
              <p className="m-0 mt-1 text-sm leading-5 text-[#6d5a60]">
                {paymentName(order.paymentMethod)}
              </p>
            ) : null}
          </div>
          <p className="m-0 text-[30px] font-semibold tabular-nums leading-none text-[#5f0e27]">
            {taka(order?.totalAmount ?? 0)}
          </p>
        </div>
        {order?.paidAmount > 0 ? (
          <div className="mt-4 space-y-2.5">
            <Row label="Paid">{taka(order.paidAmount)}</Row>
            {order.dueAmount > 0 ? (
              <Row label="Still to pay">{taka(order.dueAmount)}</Row>
            ) : null}
          </div>
        ) : null}
      </div>
    </>
  );

  if (updates)
    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:gap-6">
        <section aria-label="Sarees and updates" className={form.card}>
          {sarees}
          <div className={form.part}>{updates}</div>
        </section>
        <section aria-label="Delivery and payment" className={form.card}>
          {costs}
        </section>
      </div>
    );

  return (
    <section
      aria-label="Order details"
      className={`${form.card} justify-between`}
    >
      {sarees}
      {costs}
    </section>
  );
};

export default SuccessOrderDetailsViewer;
