"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { gtmDataLayerDataPass } from "@/lib/gtm";
import { ROUTES } from "@/Routes";
import { createNewOrderWithoutUserApi } from "@/services/orderServices";
import { LandingOrderableProduct } from "@/Types/landingPageProductType";
import GetCustomerTrackUTMSource from "@/utils/CustomerPlatformSourceTrack";
import { useMutation } from "@tanstack/react-query";
import { useFormik } from "formik";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { FiCheck, FiMinus, FiPlus } from "react-icons/fi";
import * as Yup from "yup";
import { useLandingCart } from "./LandingCart";

/**
 * The order form for landing page design 8.
 *
 * One order can hold the chosen variant of the main product plus any of the
 * page's related products, ticked as add-ons. It posts to the same
 * `orders/add-new-without-user` endpoint every landing page uses, and the
 * server re-prices every line itself.
 *
 * Delivery is sent as "inside dhaka" / "outside dhaka" / "free", the values the
 * order endpoint charges for (80 / 150 / 0) — the totals shown here are the
 * totals the order will carry.
 */

const DELIVERY_OPTIONS = [
  { value: "inside dhaka", label: "ঢাকার ভিতরে", amount: 80 },
  { value: "outside dhaka", label: "ঢাকার বাইরে", amount: 150 },
] as const;

const MAX_QUANTITY = 10;

const money = (value: number) => `${Math.round(value).toLocaleString("en-US")}`;

export const canOrder = (product?: LandingOrderableProduct) =>
  Boolean(product && (product.isAvailable || product.isPreOrder));

interface Props {
  /** The main product first, then its other variants. */
  variants: LandingOrderableProduct[];
  addOns: LandingOrderableProduct[];
  showVariants: boolean;
  title: string;
  subtitle: string;
  addOnTitle: string;
}

const LandingOrderForm = ({
  variants,
  addOns,
  showVariants,
  title,
  subtitle,
  addOnTitle,
}: Props) => {
  const router = useRouter();
  const { shopSettings }: ContextDataType = useContext(LocalDataContext);

  const [variantId, setVariantId] = useState(variants[0]?._id ?? "");
  const [quantity, setQuantity] = useState(1);
  // Shared with the add-on cards section above the form.
  const { addOnQty, setAddOnQuantity, toggleAddOn } = useLandingCart();
  const [delivery, setDelivery] = useState<string>("inside dhaka");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "BKASH">("COD");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isFreeDelivery = Boolean(shopSettings?.isFreeDeliveryOn);
  useEffect(() => {
    if (isFreeDelivery) setDelivery("free");
  }, [isFreeDelivery]);

  const selected = variants.find((v) => v._id === variantId) ?? variants[0];
  const orderableAddOns = useMemo(
    () => addOns.filter((p) => canOrder(p) && p._id !== selected?._id),
    [addOns, selected?._id],
  );

  const lines = useMemo(() => {
    const list = selected ? [{ product: selected, quantity }] : [];
    orderableAddOns.forEach((product) => {
      const qty = addOnQty[product._id];
      if (qty) list.push({ product, quantity: qty });
    });
    return list;
  }, [selected, quantity, orderableAddOns, addOnQty]);

  const subtotal = lines.reduce(
    (sum, line) =>
      sum + (line.product.discountPrice || line.product.price) * line.quantity,
    0,
  );
  const deliveryCharge = isFreeDelivery
    ? 0
    : (DELIVERY_OPTIONS.find((o) => o.value === delivery)?.amount ?? 150);
  const total = subtotal + deliveryCharge;
  const selectedOrderable = canOrder(selected);

  // Same funnel event the older landing forms send.
  useEffect(() => {
    if (!selected) return;
    gtmDataLayerDataPass({
      event: "initiate_checkout",
      value: selected.discountPrice,
      user_id: "",
      user_name: "",
      user_phone_number: "",
      user_email: "",
      user_zip: "",
      user_district: "",
      user_log_in_status: "not logged in",
      items: [
        {
          item_id: selected.id,
          item_name: selected.name,
          price: selected.discountPrice,
          item_brand: selected.brand,
          item_category: selected.productCategory,
          slug: selected.slug,
          sku: selected.id?.replace(/^[A-Z]+-/, ""),
        },
      ],
    });
    // Once per page view, not on every variant switch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { api: createOrderApi } = createNewOrderWithoutUserApi();
  const { mutateAsync: createOrder } = useMutation(createOrderApi, {
    onSuccess: (data) => {
      router.push(ROUTES.SUCCESS(data?.result?.orderId ?? data?.result?._id));
    },
    onSettled: () => setIsSubmitting(false),
  });

  const formik = useFormik({
    initialValues: { name: "", phone: "", deliveryAddress: "", note: "" },
    validationSchema: Yup.object({
      name: Yup.string().trim().required("আপনার নাম লিখুন"),
      phone: Yup.string()
        .trim()
        .required("মোবাইল নম্বর লিখুন")
        .matches(/^01[3-9]\d{8}$/, "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন"),
      deliveryAddress: Yup.string().trim().required("পূর্ণ ঠিকানা লিখুন"),
    }),
    onSubmit: (values) => {
      if (!selectedOrderable || !lines.length) return;
      setIsSubmitting(true);

      try {
        localStorage.setItem(
          "userDetails",
          JSON.stringify({
            name: values.name,
            phone: values.phone,
            deliveryAddress: values.deliveryAddress,
            note: values.note,
          }),
        );
      } catch {
        // storage can be unavailable (private mode); the order still goes out
      }

      const readStorage = (key: string) => {
        try {
          return localStorage.getItem(key) ?? "not-found";
        } catch {
          return "not-found";
        }
      };

      const orderData = {
        name: values.name.trim(),
        phoneNumber: values.phone.trim(),
        deliveryAddress: values.deliveryAddress.trim(),
        delivery,
        paymentMethod,
        orderStatus: "Pending",
        orderType: "auto",
        createdBy: "user",
        createdFrom: "landing page",
        userIpAddress: readStorage("ip_address"),
        customerSource: readStorage("utm_source"),
        trackingHistory: [
          { time: new Date(), message: "Order Created Successfully" },
        ],
        notes: values.note.trim()
          ? [
              {
                name: values.name,
                image: "",
                time: new Date(),
                message: values.note.trim(),
              },
            ]
          : [],
        products: lines.map((line) => ({
          productId: line.product._id,
          quantity: line.quantity,
        })),
        userSubmittedAmount: 0,
      };

      toast.promise(
        createOrder(orderData),
        {
          loading: "অর্ডার করা হচ্ছে…",
          success: "অর্ডার সফল হয়েছে!",
          error: "অর্ডার করা যায়নি — আবার চেষ্টা করুন",
        },
        { id: "landing-order" },
      );
    },
  });

  // Returning customers: fill in what they used last time.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("userDetails") ?? "null");
      if (saved?.name) formik.setFieldValue("name", saved.name);
      if (saved?.phone) formik.setFieldValue("phone", saved.phone);
      if (saved?.deliveryAddress)
        formik.setFieldValue("deliveryAddress", saved.deliveryAddress);
    } catch {
      // ignore unreadable storage
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const submitLabel = isSubmitting
    ? "অর্ডার হচ্ছে…"
    : `অর্ডার কনফার্ম করুন  ৳${money(total)}`;

  const submitButton = (
    <button
      type="submit"
      disabled={isSubmitting || !selectedOrderable}
      className="w-full rounded-xl bg-[var(--lp-accent)] px-5 py-3.5 text-sm font-bold text-white shadow-[0_14px_30px_-12px_var(--lp-accent)] transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 md:text-base"
    >
      {submitLabel}
    </button>
  );

  return (
    <section id="order-form" className="scroll-mt-4 bg-[#faf0f2] px-4 py-14 md:py-20">
      <form
        onSubmit={formik.handleSubmit}
        noValidate
        className="mx-auto max-w-5xl rounded-3xl border border-[#ead5da] bg-white p-5 shadow-[0_30px_70px_-40px_rgba(60, 20, 30,0.45)] md:p-10"
      >
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-[var(--lp-accent)] md:text-3xl">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-2 text-sm text-gray-500 md:text-base">{subtitle}</p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
          {/* ------------------------- customer details ------------------------- */}
          <div className="lg:col-span-3">
            <h3 className="mb-4 text-sm font-bold text-gray-900">
              ডেলিভারি তথ্য
            </h3>
            <div className="flex flex-col gap-4">
              <Field
                id="name"
                label="আপনার নাম"
                placeholder="যেমন: রাহিমা আক্তার"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.name ? formik.errors.name : undefined}
                autoComplete="name"
              />
              <Field
                id="phone"
                label="মোবাইল নম্বর"
                placeholder="01XXXXXXXXX"
                inputMode="tel"
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.phone ? formik.errors.phone : undefined}
                autoComplete="tel"
              />
              <Field
                id="deliveryAddress"
                label="পূর্ণ ঠিকানা"
                placeholder="বাসা/রোড, এলাকা, থানা, জেলা"
                multiline
                value={formik.values.deliveryAddress}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.deliveryAddress
                    ? formik.errors.deliveryAddress
                    : undefined
                }
                autoComplete="street-address"
              />
              <Field
                id="note"
                label="অর্ডার নোট (ঐচ্ছিক)"
                placeholder="বিশেষ কিছু জানাতে চাইলে লিখুন"
                multiline
                optional
                value={formik.values.note}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
            </div>
            {/* Right after the details too, so phone users don't have to
                scroll past the whole summary to order. */}
            <div className="mt-6">{submitButton}</div>
          </div>

          {/* ---------------------------- order summary --------------------------- */}
          <div className="flex flex-col gap-4 lg:col-span-2">
            <Panel title="আপনার প্রোডাক্ট">
              {showVariants && variants.length > 1 ? (
                <div className="mb-3 grid grid-cols-2 gap-2">
                  {variants.map((variant) => {
                    const active = variant._id === selected?._id;
                    const available = canOrder(variant);
                    return (
                      <button
                        type="button"
                        key={variant._id}
                        disabled={!available}
                        onClick={() => {
                          setVariantId(variant._id);
                          setQuantity(1);
                        }}
                        className={`relative rounded-xl border px-3 py-2 text-left transition disabled:cursor-not-allowed disabled:opacity-45 ${
                          active
                            ? "border-[var(--lp-accent)] bg-[color-mix(in_srgb,var(--lp-accent)_8%,white)] ring-1 ring-[var(--lp-accent)]"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        {active ? (
                          <FiCheck className="absolute right-2 top-2 h-3.5 w-3.5 text-[var(--lp-accent)]" />
                        ) : null}
                        <span className="block text-xs font-bold text-gray-900">
                          {variant.variantLabel || variant.name}
                        </span>
                        <span className="text-[11px] text-gray-500">
                          {available
                            ? `৳${money(variant.discountPrice || variant.price)}`
                            : "স্টক নেই"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {selected ? (
                <div className="flex items-center gap-3">
                  <ProductThumb product={selected} />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs font-semibold text-gray-900">
                      {selected.name}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-[var(--lp-accent)]">
                      ৳{money(selected.discountPrice || selected.price)}
                      {selected.price > selected.discountPrice &&
                      selected.discountPrice > 0 ? (
                        <span className="ml-1.5 font-normal text-gray-400 line-through">
                          ৳{money(selected.price)}
                        </span>
                      ) : null}
                    </p>
                    {selected.isPreOrder ? (
                      <span className="mt-1 inline-block rounded-full bg-fuchsia-50 px-2 py-0.5 text-[10px] font-semibold text-fuchsia-700">
                        প্রি-অর্ডার · স্টক আসলে পাঠানো হবে
                      </span>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-gray-500">পরিমাণ</span>
                <Stepper
                  value={quantity}
                  onChange={setQuantity}
                  max={MAX_QUANTITY}
                />
              </div>

              {!selectedOrderable ? (
                <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  এই প্রোডাক্টটি এখন স্টকে নেই।
                </p>
              ) : null}
            </Panel>

            {orderableAddOns.length ? (
              <Panel title={addOnTitle}>
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {orderableAddOns.map((product) => {
                    const qty = addOnQty[product._id] ?? 0;
                    const added = qty > 0;
                    return (
                      <li
                        key={product._id}
                        className={`m-0 rounded-xl border p-2 transition ${
                          added
                            ? "border-[var(--lp-accent)] bg-[color-mix(in_srgb,var(--lp-accent)_6%,white)]"
                            : "border-gray-200"
                        }`}
                      >
                        <label className="flex cursor-pointer items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={added}
                            onChange={() => toggleAddOn(product._id)}
                            className="h-4 w-4 shrink-0 accent-[var(--lp-accent)]"
                          />
                          <ProductThumb product={product} small />
                          <span className="min-w-0 flex-1">
                            <span className="line-clamp-2 text-[11px] font-semibold text-gray-800">
                              {product.name}
                            </span>
                            <span className="text-[11px] font-bold text-[var(--lp-accent)]">
                              ৳{money(product.discountPrice || product.price)}
                            </span>
                          </span>
                        </label>
                        {added ? (
                          <div className="mt-2 flex justify-end">
                            <Stepper
                              value={qty}
                              max={MAX_QUANTITY}
                              onChange={(value) =>
                                setAddOnQuantity(product._id, value)
                              }
                            />
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </Panel>
            ) : null}

            <Panel title="ডেলিভারি">
              {isFreeDelivery ? (
                <p className="text-xs font-semibold text-emerald-700">
                  ফ্রি ডেলিভারি চলছে 🎉
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {DELIVERY_OPTIONS.map((option) => (
                    <label
                      key={option.value}
                      className="flex cursor-pointer items-center justify-between gap-2 text-xs text-gray-700"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="delivery"
                          checked={delivery === option.value}
                          onChange={() => setDelivery(option.value)}
                          className="accent-[var(--lp-accent)]"
                        />
                        {option.label}
                      </span>
                      <span className="font-semibold">৳{option.amount}</span>
                    </label>
                  ))}
                </div>
              )}
            </Panel>

            <Panel>
              <dl className="m-0 flex flex-col gap-1.5 text-sm">
                <Row label="সাবটোটাল" value={`৳${money(subtotal)}`} />
                <Row
                  label="ডেলিভারি চার্জ"
                  value={deliveryCharge ? `৳${money(deliveryCharge)}` : "ফ্রি"}
                />
                <div className="mt-1 border-t border-dashed border-gray-200 pt-2">
                  <Row label="সর্বমোট" value={`৳${money(total)}`} strong />
                </div>
              </dl>
            </Panel>

            <Panel title="পেমেন্ট পদ্ধতি">
              <div className="flex flex-col gap-2">
                <label className="flex cursor-pointer items-start gap-2 text-xs text-gray-700">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                    className="mt-0.5 accent-[var(--lp-accent)]"
                  />
                  <span>
                    <span className="font-semibold text-gray-900">
                      ক্যাশ অন ডেলিভারি
                    </span>
                    <span className="block text-[11px] text-gray-500">
                      প্রোডাক্ট হাতে পেয়ে টাকা দিন।
                    </span>
                  </span>
                </label>
                <label className="flex cursor-pointer items-start gap-2 text-xs text-gray-700">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "BKASH"}
                    onChange={() => setPaymentMethod("BKASH")}
                    className="mt-0.5 accent-[var(--lp-accent)]"
                  />
                  <span>
                    <span className="font-semibold text-[#e2136e]">bKash</span>
                    <span className="block text-[11px] text-gray-500">
                      অর্ডারের পর পেমেন্ট নম্বর ও TrxID দেওয়ার অপশন পাবেন।
                    </span>
                  </span>
                </label>
              </div>
            </Panel>

            <p className="text-[11px] leading-relaxed text-gray-500">
              আপনার তথ্য শুধু অর্ডার প্রসেস করতে ব্যবহার করা হবে — বিস্তারিত{" "}
              <Link
                href={ROUTES.PRIVACY_POLICY}
                className="font-semibold text-[var(--lp-accent)] underline underline-offset-2"
              >
                প্রাইভেসি পলিসি
              </Link>
              -তে।
            </p>
            {submitButton}
          </div>
        </div>
      </form>
      <GetCustomerTrackUTMSource />
    </section>
  );
};

export default LandingOrderForm;

/* ------------------------------------------------------------------------ */

const Panel = ({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) => (
  <div className="rounded-2xl border border-gray-200 bg-[#fdf9fa] p-4">
    {title ? (
      <h3 className="mb-3 text-xs font-bold text-gray-900">{title}</h3>
    ) : null}
    {children}
  </div>
);

const Row = ({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) => (
  <div className="flex items-center justify-between">
    <dt className={strong ? "font-bold text-gray-900" : "text-gray-500"}>
      {label}
    </dt>
    <dd
      className={`m-0 ${strong ? "text-base font-bold text-[var(--lp-accent)]" : "font-semibold text-gray-800"}`}
    >
      {value}
    </dd>
  </div>
);

const ProductThumb = ({
  product,
  small,
}: {
  product: LandingOrderableProduct;
  small?: boolean;
}) => (
  <span
    className={`relative block shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-white ${
      small ? "h-10 w-10" : "h-14 w-14"
    }`}
  >
    {product.mainImageUrl ? (
      <Image
        src={generateProductImage(product.mainImageUrl)}
        alt={product.name}
        fill
        sizes="56px"
        className="object-contain p-0.5"
      />
    ) : null}
  </span>
);

const Stepper = ({
  value,
  onChange,
  max,
}: {
  value: number;
  onChange: (value: number) => void;
  max: number;
}) => (
  <div className="flex items-center overflow-hidden rounded-lg border border-gray-200 bg-white">
    <button
      type="button"
      aria-label="কমান"
      disabled={value <= 1}
      onClick={() => onChange(Math.max(1, value - 1))}
      className="flex h-7 w-7 items-center justify-center text-gray-600 transition hover:bg-gray-50 disabled:opacity-40"
    >
      <FiMinus className="h-3 w-3" />
    </button>
    <span className="w-7 text-center text-xs font-bold" aria-live="polite">
      {value}
    </span>
    <button
      type="button"
      aria-label="বাড়ান"
      disabled={value >= max}
      onClick={() => onChange(Math.min(max, value + 1))}
      className="flex h-7 w-7 items-center justify-center text-gray-600 transition hover:bg-gray-50 disabled:opacity-40"
    >
      <FiPlus className="h-3 w-3" />
    </button>
  </div>
);

interface FieldProps {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  onChange: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  onBlur: React.FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  error?: string;
  multiline?: boolean;
  optional?: boolean;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
}

const Field = ({
  id,
  label,
  value,
  placeholder,
  onChange,
  onBlur,
  error,
  multiline,
  optional,
  inputMode,
  autoComplete,
}: FieldProps) => {
  const className = `w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[var(--lp-accent)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--lp-accent)_20%,transparent)] ${
    error ? "border-rose-400" : "border-gray-200"
  }`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-gray-700">
        {label} {optional ? null : <span className="text-rose-500">*</span>}
      </label>
      {multiline ? (
        <textarea
          id={id}
          name={id}
          rows={2}
          value={value}
          placeholder={placeholder}
          onChange={onChange}
          onBlur={onBlur}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          className={`${className} resize-none`}
        />
      ) : (
        <input
          id={id}
          name={id}
          value={value}
          placeholder={placeholder}
          onChange={onChange}
          onBlur={onBlur}
          inputMode={inputMode}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          className={className}
        />
      )}
      {error ? <p className="mt-1 text-[11px] text-rose-600">{error}</p> : null}
    </div>
  );
};
