"use client";
import { OfferProgressNotes } from "@/Components/ReusableComponents/OfferPrice/OfferSummaryRows";
import { OfferTag } from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import CartQuantityPicker from "@/Components/ReusableComponents/CartQuantityPicker/CartQuantityPicker";
import {
  LongArrow,
  shortName,
} from "@/Components/Shared/LowerNavbar/menuParts";
import {
  maximumQuantityModal,
  minimumQuantityModal,
} from "@/Components/utils/commonModal";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import {
  useActiveOffers,
  useOfferPrice,
  useOfferTotals,
} from "@/hooks/useActiveOffers";
import { ROUTES } from "@/Routes";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import { useContext, type ReactNode } from "react";
import styles from "./CartView.module.css";

const MAX_QUANTITY = 5;

const taka = (amount: number) =>
  `৳${Math.round(amount).toLocaleString("en-US")}`;

/** One saree in the cart, the same for guests and signed-in customers. */
export interface CartLine {
  key: string;
  name: string;
  variantLabel?: string;
  image: string;
  href?: string;
  price: number;
  discountPrice: number;
  quantity: number;
  isPreOrder?: boolean;
  selected: boolean;
}

interface Props {
  lines: CartLine[];
  onToggle: (key: string) => void;
  onToggleAll: (select: boolean) => void;
  onQuantity: (key: string, quantity: number) => void;
  onRemove: (key: string) => void;
  onClear: () => void;
  onCheckout: () => void;
}

const Tick = () => (
  <svg
    viewBox="0 0 12 10"
    width="12"
    height="10"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="m1.5 5.2 3 3 6-6.7" />
  </svg>
);

const Cross = () => (
  <svg
    viewBox="0 0 14 14"
    width="12"
    height="12"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    aria-hidden
  >
    <path d="m2 2 10 10M12 2 2 12" />
  </svg>
);

const Bin = () => (
  <svg
    viewBox="0 0 18 18"
    width="17"
    height="17"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path className={styles.lid} d="M2.8 4.8h12.4M6.6 4.8V3h4.8v1.8" />
    <path d="m4.3 4.8.8 10.2h7.8l.8-10.2M7.5 8v4M10.5 8v4" />
  </svg>
);

/** The arrow of a main button, on its own small disc. */
const Seal = () => (
  <span className={styles.seal}>
    <LongArrow />
  </span>
);

const Checkbox = ({
  checked,
  onChange,
  label,
  className = "",
  children,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  className?: string;
  children?: ReactNode;
}) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    className={`${styles.check} ${className}`}
  >
    <span className={styles.box}>
      <Tick />
    </span>
    {children}
  </button>
);

const LineRow = ({
  line,
  onToggle,
  onQuantity,
  onRemove,
}: { line: CartLine } & Pick<
  Props,
  "onToggle" | "onQuantity" | "onRemove"
>) => {
  // Prices shown with the flat offer applied, as checkout will charge them.
  const { finalPrice, offerLabel } = useOfferPrice(line.discountPrice);
  const photo = (
    <Image
      fill
      sizes="(min-width: 768px) 190px, 104px"
      src={generateProductImage(line.image)}
      alt={line.name}
      className="object-cover object-top"
    />
  );

  return (
    <li
      className={`${styles.line} m-0 list-none`}
      data-off={!line.selected || undefined}
    >
      <div className={styles.photo}>
        {line.href ? (
          <Link href={line.href} className="absolute inset-0">
            {photo}
          </Link>
        ) : (
          photo
        )}
        <Checkbox
          checked={line.selected}
          onChange={() => onToggle(line.key)}
          label={`Order ${line.name}`}
          className={styles.photoCheck}
        />
      </div>

      <div className={styles.body}>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-2">
            <h2
              className={`${displayFont.className} m-0 line-clamp-2 min-w-0 text-[17px] font-medium leading-snug text-[#3a0b1a] sm:text-[22px] xl:text-2xl xl:leading-snug`}
            >
              {line.href ? (
                <Link
                  href={line.href}
                  className="transition-colors hover:text-[#8a1538]"
                >
                  {line.name}
                </Link>
              ) : (
                line.name
              )}
            </h2>
            <button
              type="button"
              onClick={() => onRemove(line.key)}
              aria-label={`Remove ${line.name}`}
              className={`${styles.remove} flex md:hidden lg:flex xl:hidden`}
            >
              <Cross />
            </button>
          </div>
          {line.variantLabel || line.isPreOrder ? (
            <p className="m-0 mt-1 text-sm text-[#6d5a60]">
              {[line.variantLabel, line.isPreOrder && "Pre-order"]
                .filter(Boolean)
                .join(", ")}
            </p>
          ) : null}
          <p className="m-0 mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] tabular-nums text-[#4a3d41] md:text-base">
            <span className="font-medium">{taka(finalPrice)}</span>
            {line.price > finalPrice ? (
              <s className="text-sm text-[#6d5a60]">{taka(line.price)}</s>
            ) : null}
            <OfferTag label={offerLabel} />
          </p>

          <div className="mt-auto flex items-center justify-between gap-2 pt-3 md:justify-start md:gap-4 lg:justify-between xl:justify-start">
            <CartQuantityPicker
              quantity={line.quantity}
              max={MAX_QUANTITY}
              onDecrease={() =>
                line.quantity > 1
                  ? onQuantity(line.key, line.quantity - 1)
                  : minimumQuantityModal()
              }
              onIncrease={() =>
                line.quantity < MAX_QUANTITY
                  ? onQuantity(line.key, line.quantity + 1)
                  : maximumQuantityModal()
              }
            />
            <button
              type="button"
              onClick={() => onRemove(line.key)}
              aria-label={`Remove ${line.name}`}
              className={`${styles.pill} hidden md:inline-flex lg:hidden xl:inline-flex`}
            >
              <span className={styles.pillIcon}>
                <Bin />
              </span>
              Remove
            </button>
            <p className="m-0 text-base font-semibold tabular-nums text-[#5f0e27] md:hidden lg:block lg:text-xl xl:hidden">
              {taka(finalPrice * line.quantity)}
            </p>
          </div>
        </div>

        <div className={`${styles.sum} hidden md:flex lg:hidden xl:flex`}>
          <span className="text-sm text-[#6d5a60]">Total</span>
          <span className="text-2xl font-semibold tabular-nums leading-8 text-[#5f0e27] xl:text-[27px]">
            {taka(finalPrice * line.quantity)}
          </span>
        </div>
      </div>
    </li>
  );
};

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex items-start justify-between gap-4 text-[15px]">
    <span className="text-[#eccdd4]">{label}</span>
    <span className="text-right font-medium tabular-nums text-white">
      {children}
    </span>
  </div>
);

/** An empty cart opens onto the categories instead of a dead end. */
const EmptyCart = () => {
  const { categories }: ContextDataType = useContext(LocalDataContext);
  const folds = (categories ?? []).filter((c) => c.imageUrl).slice(0, 4);

  return (
    <div
      data-fits-content
      className="grid items-center gap-8 pb-10 pt-6 md:pb-6 lg:grid-cols-[5fr_7fr] lg:gap-14 lg:pt-8"
    >
      <div>
        <h1
          className={`${displayFont.className} m-0 text-[34px] font-semibold leading-tight text-[#5f0e27] md:text-5xl md:leading-[1.15]`}
        >
          Your cart is empty
        </h1>
        <p className="m-0 mt-4 max-w-[42ch] text-base leading-7 text-[#4a3d41] md:text-lg md:leading-8">
          Sarees you add will wait for you here. Start with a weave you love.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
          <Link
            href={ROUTES.PRODUCTS.HOME}
            className={`${styles.main} menu-arrow-host inline-flex pl-8`}
          >
            Shop sarees
            <Seal />
          </Link>
          <Link href={ROUTES.CATEGORIES} className={styles.quiet}>
            See all categories
          </Link>
        </div>
      </div>
      {folds.length ? (
        <div className="weave-folds h-[300px] sm:h-[380px] lg:h-[460px]">
          {folds.map((category) => (
            <Link
              key={category.slug}
              href={ROUTES.PRODUCTS.CATEGORY(category.slug)}
              className="weave-fold"
            >
              <Image
                src={generateProductImage(category.imageUrl)}
                alt=""
                fill
                sizes="(min-width: 1024px) 24vw, 40vw"
                className="object-cover object-[50%_16%]"
              />
              <span className="weave-fold__text">
                <span
                  className={`${displayFont.className} block text-[15px] font-medium leading-tight sm:text-xl`}
                >
                  {shortName(category.name)}
                </span>
              </span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
};

/** The outline of the page while the cart is being read. */
export const CartLoading = () => (
  <div className="min-h-[60vh] pt-6 lg:pt-8" role="status">
    <span className="sr-only">Loading your cart</span>
    <div className={`${styles.wait} h-11 w-52`} />
    <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
      <div className={`${styles.wait} h-[340px]`} />
      <div className={`${styles.wait} h-[340px]`} />
    </div>
  </div>
);

/**
 * The cart page. It only draws: the guest cart (in the browser) and the
 * signed-in cart (on the server) each keep their own data and hand it over as
 * `lines`.
 */
const CartView = ({
  lines,
  onToggle,
  onToggleAll,
  onQuantity,
  onRemove,
  onClear,
  onCheckout,
}: Props) => {
  const { shopSettings }: ContextDataType = useContext(LocalDataContext);
  const { flatDiscount, cartDiscount } = useActiveOffers();
  const chosen = lines.filter((line) => line.selected);
  // Delivery zone isn't chosen yet, so only the discounts and thresholds matter.
  const offerTotals = useOfferTotals(chosen, 0);

  if (!lines.length) return <EmptyCart />;

  const pieces = chosen.reduce((sum, line) => sum + line.quantity, 0);
  const price = chosen.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const discount = chosen.reduce(
    (sum, l) => sum + (l.price - l.discountPrice) * l.quantity,
    0,
  );
  const total = price - discount - offerTotals.offerDiscount;
  const saved = discount + offerTotals.offerDiscount;
  const allSelected = chosen.length === lines.length;
  const isFreeDelivery =
    shopSettings?.isFreeDeliveryOn || offerTotals.isFreeDelivery;
  const charges = shopSettings?.deliveryCharges ?? [];

  return (
    <div data-fits-content className="pb-4 pt-4 lg:pt-5">
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-12 xl:grid-cols-[minmax(0,1fr)_430px] xl:gap-16">
        <section aria-label="Sarees in your cart">
          <div className="flex items-center gap-6">
            <h1
              className={`${displayFont.className} m-0 text-[34px] font-semibold leading-tight text-[#5f0e27] md:text-[42px]`}
            >
              Your cart
            </h1>
            <span aria-hidden className={styles.thread} />
          </div>
          <div className="mt-2 flex items-center justify-between gap-4">
            <Checkbox
              checked={allSelected}
              onChange={() => onToggleAll(!allSelected)}
              label="Select all"
            >
              <span className="text-[15px] text-[#4a3d41]">
                {allSelected
                  ? `All ${lines.length > 1 ? `${lines.length} sarees` : "selected"}`
                  : `${chosen.length} of ${lines.length} selected`}
              </span>
            </Checkbox>
            <button
              type="button"
              onClick={onClear}
              className={`${styles.pill} inline-flex`}
            >
              <span className={styles.pillIcon}>
                <Bin />
              </span>
              Clear cart
            </button>
          </div>
          <ul className="m-0 mt-3 grid list-none gap-3 p-0 lg:gap-4">
            {lines.map((line) => (
              <LineRow
                key={line.key}
                line={line}
                onToggle={onToggle}
                onQuantity={onQuantity}
                onRemove={onRemove}
              />
            ))}
          </ul>
        </section>

        <section
          aria-label="Order summary"
          className={`${styles.summary} relative lg:sticky lg:top-28`}
        >
          <h2
            className={`${displayFont.className} m-0 text-[25px] font-semibold leading-tight text-[#f9e7c4]`}
          >
            Order summary
          </h2>
          <div className="mt-5 space-y-3">
            <Row label={`Price (${pieces} ${pieces === 1 ? "item" : "items"})`}>
              {taka(price)}
            </Row>
            {discount > 0 ? (
              <Row label="Discount">
                <span className="text-[#f3d9a4]">−{taka(discount)}</span>
              </Row>
            ) : null}
            {offerTotals.flatOfferDiscount > 0 ? (
              <Row label={`${flatDiscount?.label || "Offer"} discount`}>
                <span className="text-[#f3d9a4]">
                  −{taka(offerTotals.flatOfferDiscount)}
                </span>
              </Row>
            ) : null}
            {offerTotals.cartOfferDiscount > 0 ? (
              <Row label={cartDiscount?.label || "Extra discount"}>
                <span className="text-[#f3d9a4]">
                  −{taka(offerTotals.cartOfferDiscount)}
                </span>
              </Row>
            ) : null}
            {isFreeDelivery ? (
              <Row label="Delivery">
                <span className="text-[#f3d9a4]">Free</span>
              </Row>
            ) : charges.length ? (
              charges.map((charge) => (
                <Row key={charge._id} label={`Delivery, ${charge.label}`}>
                  {taka(charge.amount)}
                </Row>
              ))
            ) : (
              <Row label="Delivery">Added at checkout</Row>
            )}
          </div>

          <div className="mt-4 empty:hidden">
            <OfferProgressNotes totals={offerTotals} />
          </div>

          <div className="mt-5 flex items-end justify-between gap-4 border-t border-[rgba(217,178,106,0.5)] pt-5">
            <div>
              <p
                className={`${displayFont.className} m-0 text-xl font-semibold leading-tight text-white`}
              >
                Total
              </p>
              {isFreeDelivery ? null : (
                <p className="m-0 mt-1 text-sm text-[#eccdd4]">
                  Before delivery
                </p>
              )}
            </div>
            <p className="m-0 text-[32px] font-semibold tabular-nums leading-none text-[#f9e7c4]">
              {taka(total)}
            </p>
          </div>
          {saved > 0 ? (
            <p className={styles.saved}>You save {taka(saved)} on this order</p>
          ) : null}

          <button
            type="button"
            disabled={!chosen.length}
            onClick={onCheckout}
            className={`${styles.gold} menu-arrow-host mt-5 hidden w-full lg:flex`}
          >
            Checkout
            <Seal />
          </button>
          <p className="m-0 mt-3">
            <Link
              href={ROUTES.PRODUCTS.HOME}
              className={`${styles.ghost} hidden lg:flex`}
            >
              Continue shopping
            </Link>
          </p>
        </section>
      </div>

      {/* On a phone this takes the place of the tab bar (see globals.css). */}
      <div
        role="region"
        aria-label="Checkout"
        className={`cart-checkout-bar ${styles.bar} lg:hidden`}
      >
        <div className="min-w-0 flex-1">
          <p className="m-0 text-[13px] leading-5 text-[#6d5a60]">
            {isFreeDelivery ? "Total" : "Total before delivery"}
          </p>
          <p className="m-0 text-[22px] font-semibold tabular-nums leading-7 text-[#5f0e27]">
            {taka(total)}
          </p>
        </div>
        <button
          type="button"
          disabled={!chosen.length}
          onClick={onCheckout}
          className={`${styles.main} menu-arrow-host inline-flex pl-6`}
        >
          Checkout
          <Seal />
        </button>
      </div>
    </div>
  );
};

export default CartView;
