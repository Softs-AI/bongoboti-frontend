"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import {
  ContextDataType,
  LocalDataContext,
} from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleProductDetailsType } from "@/Types/productTypes";
import { createNewOrderWithoutUserApi } from "@/services/orderServices";
import { useMutation } from "@tanstack/react-query";
import { useFormik } from "formik";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import * as Yup from "yup";
import { cn } from "./utils/cn";

export interface CheckoutFormProps {
  productDetails: SingleProductDetailsType;
}

const FALLBACK_MAX_QUANTITY = 10;

/**
 * Order/checkout form. Submits through the same
 * `orders/add-new-without-user` contract the existing landing page
 * themes use, so orders created here land in the real order pipeline
 * unchanged. Quantity is capped against `availableQuantity` when the
 * product exposes it, so the form can't oversell real stock.
 */
const CheckoutForm = ({ productDetails }: CheckoutFormProps) => {
  const router = useRouter();
  const { shopSettings }: ContextDataType = useContext(LocalDataContext);

  const isAvailable = productDetails?.isAvailable !== false;
  const maxQuantity =
    typeof productDetails?.availableQuantity === "number" &&
    productDetails.availableQuantity > 0
      ? Math.min(productDetails.availableQuantity, FALLBACK_MAX_QUANTITY)
      : FALLBACK_MAX_QUANTITY;

  const [quantity, setQuantity] = useState(1);
  const [delivery, setDelivery] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const deliveryCharge = shopSettings?.isFreeDeliveryOn
    ? 0
    : (shopSettings?.deliveryCharges?.find((d) => d._id === delivery)
        ?.amount ?? 0);

  const subtotal = (productDetails?.discountPrice ?? 0) * quantity;
  const total = subtotal + deliveryCharge;

  useEffect(() => {
    if (shopSettings?.isFreeDeliveryOn) {
      setDelivery("free");
    } else if (shopSettings?.deliveryCharges?.length) {
      setDelivery((current) => current || shopSettings.deliveryCharges[0]._id);
    }
  }, [shopSettings]);

  const { api: createOrderApi } = createNewOrderWithoutUserApi();
  const { mutateAsync: createOrder } = useMutation(createOrderApi, {
    onSuccess: (data) => {
      setIsSubmitting(false);
      router.push(ROUTES.SUCCESS(data?.result?.orderId ?? data?.result?._id));
    },
    onError: () => {
      setIsSubmitting(false);
    },
  });

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      phone: "",
      deliveryAddress: "",
      note: "",
    },
    validationSchema: Yup.object({
      name: Yup.string().required("Please enter your full name"),
      email: Yup.string().email("Enter a valid email address"),
      phone: Yup.string()
        .required("Please enter your phone number")
        .min(11, "Phone number must be 11 digits")
        .max(11, "Phone number must be 11 digits"),
      deliveryAddress: Yup.string().required("Please enter your address"),
    }),
    onSubmit: (values) => {
      setIsSubmitting(true);

      localStorage.setItem(
        "userDetails",
        JSON.stringify({
          name: values.name,
          phone: values.phone,
          deliveryAddress: values.deliveryAddress,
          note: values.note,
        }),
      );

      const orderData = {
        name: values.name,
        phoneNumber: values.phone,
        email: values.email,
        deliveryAddress: values.deliveryAddress,
        delivery,
        paymentMethod: "COD",
        orderStatus: "Pending",
        orderType: "auto",
        createdBy: "user",
        createdFrom: "landing page",
        trackingHistory: [
          { time: new Date(), message: "Order Created Successfully" },
        ],
        notes: values.note
          ? [{ name: values.name, image: "", time: new Date(), message: values.note }]
          : [],
        products: [{ productId: productDetails?._id, quantity }],
        userSubmittedAmount: 0,
      };

      toast.promise(
        createOrder(orderData),
        {
          loading: "Placing your order…",
          success: "Order placed successfully",
          error: "Couldn't place order — please try again",
        },
        { id: "checkout-order" },
      );
    },
  });

  useEffect(() => {
    const saved = localStorage.getItem("userDetails");
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (parsed?.name) formik.setFieldValue("name", parsed.name);
      if (parsed?.phone) formik.setFieldValue("phone", parsed.phone);
      if (parsed?.deliveryAddress)
        formik.setFieldValue("deliveryAddress", parsed.deliveryAddress);
      // eslint-disable-next-line no-empty
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section
      id="order-form"
      aria-labelledby="checkout-heading"
      className="bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h2
            id="checkout-heading"
            className="font-serif text-3xl tracking-tight text-[#241b1d] sm:text-4xl"
          >
            Complete your order
          </h2>
          <p className="mt-3 text-[#8A8078]">
            Cash on delivery. No account required.
          </p>
        </div>

        {!isAvailable ? (
          <div className="mx-auto max-w-lg rounded-3xl border border-[#ecdfe2] bg-[#faf1f3] p-8 text-center">
            <p className="font-serif text-xl text-[#241b1d]">
              This product is currently unavailable
            </p>
            <p className="mt-2 text-sm text-[#8A8078]">
              Please check back soon or explore our other products.
            </p>
          </div>
        ) : (
          <form
            onSubmit={formik.handleSubmit}
            noValidate
            className="grid grid-cols-1 gap-6 lg:grid-cols-5 lg:gap-8"
          >
            {/* Order summary — shown first on mobile to build trust before the form */}
            <div className="order-first lg:order-last lg:col-span-2">
              <div className="sticky top-6 overflow-hidden rounded-[2rem] border border-[#ecdfe2] bg-[#faf1f3] shadow-[0_30px_60px_-30px_rgba(113, 38, 56,0.35)]">
                <div className="p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#79515b]">
                    Your order
                  </p>

                  <div className="mt-4 flex items-center gap-4">
                    {productDetails?.mainImageUrl && (
                      <Image
                        src={generateProductImage(productDetails.mainImageUrl)}
                        alt={productDetails?.name}
                        width={64}
                        height={64}
                        className="h-16 w-16 flex-shrink-0 rounded-2xl border border-[#ecdfe2] object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold text-[#241b1d]">
                        {productDetails?.name}
                      </h3>
                      <p className="mt-1 text-sm text-[#8A8078]">
                        ৳{productDetails?.discountPrice}
                        {productDetails?.price !== productDetails?.discountPrice && (
                          <span className="ml-2 text-[#a06272] line-through">
                            ৳{productDetails?.price}
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="flex flex-shrink-0 items-center rounded-full border border-[#dbc6cb] bg-white">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="rounded-l-full px-3 py-1.5 text-[#5a3f46] hover:bg-[#f3e8eb] disabled:opacity-40"
                        aria-label="Decrease quantity"
                        disabled={quantity <= 1}
                      >
                        −
                      </button>
                      <span
                        className="w-6 text-center text-sm font-medium text-[#241b1d]"
                        aria-live="polite"
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((q) => Math.min(maxQuantity, q + 1))
                        }
                        className="rounded-r-full px-3 py-1.5 text-[#5a3f46] hover:bg-[#f3e8eb] disabled:opacity-40"
                        aria-label="Increase quantity"
                        disabled={quantity >= maxQuantity}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {!shopSettings?.isFreeDeliveryOn &&
                    shopSettings?.deliveryCharges?.length > 0 && (
                      <fieldset className="mt-6">
                        <legend className="text-sm font-medium text-[#241b1d]">
                          Delivery location
                        </legend>
                        <div className="mt-3 space-y-2">
                          {shopSettings.deliveryCharges.map((location) => (
                            <label
                              key={location._id}
                              className={cn(
                                "flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-sm transition-colors",
                                delivery === location._id
                                  ? "border-[#941031] bg-[#f2dee3]"
                                  : "border-[#ecdfe2] bg-white hover:bg-[#f3e8eb]",
                              )}
                            >
                              <span className="flex items-center gap-2 text-[#4d353b]">
                                <input
                                  type="radio"
                                  name="delivery"
                                  value={location._id}
                                  checked={delivery === location._id}
                                  onChange={() => setDelivery(location._id)}
                                  className="h-4 w-4 text-[#941031] focus:ring-[#941031]"
                                />
                                {location.label}
                              </span>
                              <span className="font-medium text-[#241b1d]">
                                ৳{location.amount}
                              </span>
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    )}

                  <dl className="mt-6 space-y-2 border-t border-dashed border-[#dbc6cb] pt-4 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-[#8A8078]">Subtotal</dt>
                      <dd className="text-[#241b1d]">৳{subtotal}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#8A8078]">Delivery</dt>
                      <dd className="text-[#241b1d]">
                        {deliveryCharge === 0 ? "Free" : `৳${deliveryCharge}`}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-[#dbc6cb] pt-2 text-base font-semibold">
                      <dt className="text-[#241b1d]">Total</dt>
                      <dd className="text-[#241b1d]">৳{total}</dd>
                    </div>
                  </dl>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-6 w-full rounded-full bg-[#241b1d] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_20px_40px_-15px_rgba(36, 27, 29,0.5)] transition-all hover:-translate-y-0.5 hover:bg-[#40272d] disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-[#a06272] disabled:shadow-none"
                  >
                    {isSubmitting ? "Placing order…" : `Place order · ৳${total}`}
                  </button>

                  <p className="mt-3 text-center text-xs text-[#79515b]">
                    By ordering you agree to our{" "}
                    <Link
                      href={ROUTES.PRIVACY_POLICY}
                      className="font-medium text-[#4d353b] underline underline-offset-2"
                    >
                      privacy policy
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </div>

            {/* Contact + delivery details */}
            <div className="lg:col-span-3">
              <div className="rounded-[2rem] border border-[#ecdfe2] bg-white p-5 shadow-[0_20px_50px_-35px_rgba(113, 38, 56,0.4)] sm:p-8">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field
                    id="name"
                    label="Full name"
                    required
                    value={formik.values.name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.name ? formik.errors.name : undefined}
                    placeholder="Jane Doe"
                  />
                  <Field
                    id="phone"
                    label="Phone number"
                    required
                    value={formik.values.phone}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.phone ? formik.errors.phone : undefined}
                    placeholder="01XXXXXXXXX"
                    inputMode="numeric"
                  />
                  <div className="sm:col-span-2">
                    <Field
                      id="email"
                      label="Email"
                      type="email"
                      value={formik.values.email}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.email ? formik.errors.email : undefined}
                      placeholder="jane@example.com (optional)"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <TextAreaField
                      id="deliveryAddress"
                      label="Delivery address"
                      required
                      value={formik.values.deliveryAddress}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={
                        formik.touched.deliveryAddress
                          ? formik.errors.deliveryAddress
                          : undefined
                      }
                      placeholder="House, road, area, district"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <TextAreaField
                      id="note"
                      label="Order note (optional)"
                      value={formik.values.note}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      placeholder="Anything we should know?"
                      rows={2}
                    />
                  </div>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};

export default CheckoutForm;

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  onBlur: React.FocusEventHandler<HTMLInputElement>;
  error?: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}

const Field = ({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  required,
  type = "text",
  placeholder,
  inputMode,
}: FieldProps) => (
  <div>
    <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-[#241b1d]">
      {label} {required && <span className="text-[#941031]">*</span>}
    </label>
    <input
      id={id}
      name={id}
      type={type}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      placeholder={placeholder}
      inputMode={inputMode}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
      className={cn(
        "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#241b1d] shadow-sm outline-none transition-colors placeholder:text-[#a06272] focus:border-[#941031] focus:ring-1 focus:ring-[#941031]",
        error ? "border-red-400" : "border-[#dbc6cb]",
      )}
    />
    {error && (
      <p id={`${id}-error`} className="mt-1.5 text-xs text-red-600">
        {error}
      </p>
    )}
  </div>
);

interface TextAreaFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLTextAreaElement>;
  onBlur: React.FocusEventHandler<HTMLTextAreaElement>;
  error?: string;
  required?: boolean;
  placeholder?: string;
  rows?: number;
}

const TextAreaField = ({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  required,
  placeholder,
  rows = 3,
}: TextAreaFieldProps) => (
  <div>
    <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-[#241b1d]">
      {label} {required && <span className="text-[#941031]">*</span>}
    </label>
    <textarea
      id={id}
      name={id}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      placeholder={placeholder}
      rows={rows}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
      className={cn(
        "w-full resize-none rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#241b1d] shadow-sm outline-none transition-colors placeholder:text-[#a06272] focus:border-[#941031] focus:ring-1 focus:ring-[#941031]",
        error ? "border-red-400" : "border-[#dbc6cb]",
      )}
    />
    {error && (
      <p id={`${id}-error`} className="mt-1.5 text-xs text-red-600">
        {error}
      </p>
    )}
  </div>
);
