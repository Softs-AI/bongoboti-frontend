import { CouponDetailsResponse } from "@/Types/checkoutTypes";
import { convertToBanglaNumber } from "@/utils/EnglishToBanglaConvert";
import { useEffect } from "react";

const BANGLA_DIGIT_MAP: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

const labelClass = "mb-1 block text-xs font-medium text-gray-600";

// text-base (16px) is deliberate — anything smaller makes iOS Safari zoom on focus.
const inputClass = (hasError?: boolean) =>
  `w-full rounded-xl border px-3 py-2.5 text-base outline-none transition-colors placeholder:text-gray-400 focus:ring-2 ${
    hasError
      ? "border-red-400 bg-red-50 focus:border-red-400 focus:ring-red-100"
      : "border-gray-200 bg-gray-50 focus:border-[#8a1538] focus:bg-white focus:ring-[#8a1538]/15"
  }`;

const DELIVERY_OPTIONS = [
  { value: "inside dhaka", label: "Inside Dhaka", charge: 80 },
  { value: "outside dhaka", label: "Outside Dhaka", charge: 150 },
];

const normalizePhone = (value: string): string =>
  value
    .replace(/[০-৯]/g, (d) => BANGLA_DIGIT_MAP[d] ?? d)
    .replace(/^\+?88/, "")
    .replace(/\s/g, "");

interface Props {
  delivery: string;
  setDelivery: (id: string) => void;
  paymentMethod: string;
  setPaymentMethod: (id: string) => void;
  formik: any;
  deliveryCharge: number;
  isOrderCreating: boolean;
  totalProductPrice: number;
  totalDiscount: number;
  couponDetails?: CouponDetailsResponse;
  couponDiscount?: number;
  /** Flat + cart-amount offer discount. */
  offerDiscount?: number;
}

const DeliveryDetailsFormForBuyNow = ({
  formik,
  delivery,
  setDelivery,
  deliveryCharge,
  isOrderCreating,
  totalProductPrice,
  totalDiscount,
  couponDiscount,
  offerDiscount = 0,
}: Props) => {
  useEffect(() => {
    if (formik.submitCount > 0 && Object.keys(formik.errors).length > 0) {
      for (const field of ["name", "phone", "email", "deliveryAddress"]) {
        if ((formik.errors as Record<string, string>)[field]) {
          const el = document.getElementById(field);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            el.focus();
          }
          break;
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formik.submitCount]);

  return (
    <div className="w-full bg-white p-5 sm:p-6">
      <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
        Delivery Details
      </h3>
      <form onSubmit={formik.handleSubmit}>
        <div className="flex w-full flex-wrap gap-1 md:flex-nowrap md:gap-4">
          <div className="mb-2 w-full md:mb-4">
            <label htmlFor="name" className={labelClass}>
              Name (আপনার নাম) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="আপনার সম্পূর্ণ নাম"
              value={formik.values.name}
              onChange={formik.handleChange}
              className={inputClass(formik.errors.name && formik.touched.name)}
            />
            {formik.errors.name && formik.touched.name && (
              <p className="mt-1 text-xs text-red-600">{formik.errors.name}</p>
            )}
          </div>
          <div className="mb-2 w-full md:mb-4">
            <label htmlFor="phone" className={labelClass}>
              Phone Number (মোবাইল নাম্বার){" "}
              <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="phone"
              name="phone"
              inputMode="numeric"
              placeholder="01XXXXXXXXX"
              value={normalizePhone(formik.values.phone || "")}
              onChange={(e) =>
                formik.setFieldValue("phone", normalizePhone(e.target.value))
              }
              className={inputClass(
                formik.errors.phone && formik.touched.phone,
              )}
              onKeyDown={(e) => {
                // Allow only digits (0-9), backspace, arrow keys, and modifier shortcuts
                if (
                  !/[\d\b]/.test(e.key) &&
                  ![
                    "ArrowLeft",
                    "ArrowRight",
                    "Backspace",
                    "Delete",
                    "Tab",
                    "Home",
                    "End",
                  ].includes(e.key) &&
                  !e.ctrlKey &&
                  !e.metaKey
                ) {
                  e.preventDefault();
                }
              }}
            />
            {formik.errors.phone && formik.touched.phone && (
              <p className="mt-1 text-xs text-red-600">{formik.errors.phone}</p>
            )}
          </div>
        </div>

        <div className="mb-2 w-full md:mb-4">
          <label htmlFor="email" className={labelClass}>
            Email (ইমেইল) (optional)
          </label>
          <input
            type="email"
            id="email"
            name="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={formik.values.email ?? ""}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={inputClass(formik.errors.email && formik.touched.email)}
          />
          {formik.errors.email && formik.touched.email && (
            <p className="mt-1 text-xs text-red-600">{formik.errors.email}</p>
          )}
        </div>

        <div className="flex w-full flex-wrap gap-1 md:flex-nowrap md:gap-4">
          <div className="mb-0 w-full md:mb-4">
            <label htmlFor="deliveryAddress" className={labelClass}>
              Delivery Address (আপনার ঠিকানা){" "}
              <span className="text-red-500">*</span>
            </label>
            <textarea
              id="deliveryAddress"
              name="deliveryAddress"
              placeholder="বাসা, রোড, এলাকা, থানা, জেলা"
              value={formik.values.deliveryAddress}
              onChange={formik.handleChange}
              className={`h-16 resize-none ${inputClass(
                formik.errors.deliveryAddress && formik.touched.deliveryAddress,
              )}`}
            />
            {formik.errors.deliveryAddress &&
              formik.touched.deliveryAddress && (
                <p className="mt-1 text-xs text-red-600">
                  {formik.errors.deliveryAddress}
                </p>
              )}
          </div>
          <div className="mb-2 w-full md:mb-4">
            <label htmlFor="note" className={labelClass}>
              Note (অর্ডার নোট) (optional):
            </label>
            <textarea
              id="note"
              name="note"
              placeholder="বিশেষ কোনো নির্দেশনা থাকলে লিখুন"
              value={formik.values.note}
              onChange={formik.handleChange}
              className={`h-16 resize-none ${inputClass(false)}`}
            />
          </div>
        </div>
        <div className="mb-4 w-full">
          <span className={labelClass}>Delivery Charge (ডেলিভারী চার্জ) :</span>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {DELIVERY_OPTIONS.map((option) => {
              const isSelected = delivery === option.value;
              return (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm transition-all ${
                    isSelected
                      ? "border-[#8a1538] bg-[#8a1538]/5 shadow-sm"
                      : "border-gray-200 hover:border-[#8a1538]/50"
                  }`}
                >
                  <input
                    type="radio"
                    className="h-4 w-4 accent-[#8a1538]"
                    name="deliveryCharge"
                    value={option.value}
                    onChange={() => setDelivery(option.value)}
                    checked={isSelected}
                  />
                  <span className="flex-1 font-medium text-gray-900">
                    {option.label}
                  </span>
                  <span className="font-semibold text-[#8a1538]">
                    ৳{option.charge}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Pinned to the bottom of the modal's scroll area so the CTA stays
            reachable without scrolling the whole form. Negative margins let the
            bar span the container's padding edge to edge. */}
        <div className="sticky bottom-0 -mx-5 -mb-5 border-t border-gray-100 bg-white/95 px-5 py-3 backdrop-blur sm:-mx-6 sm:-mb-6 sm:px-6">
          <button
            className="flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.99] disabled:translate-y-0 disabled:bg-gray-400 disabled:shadow-none"
            id="button one"
            disabled={isOrderCreating ? true : false || totalProductPrice === 0}
            onClick={() => formik.handleSubmit()}
            type="button"
          >
            {isOrderCreating ? (
              <Spinner />
            ) : (
              <span>
                অর্ডার করুন (৳
                {convertToBanglaNumber(
                  totalProductPrice -
                    totalDiscount +
                    deliveryCharge -
                    Number(couponDiscount ?? 0) -
                    offerDiscount,
                )}
                )
              </span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DeliveryDetailsFormForBuyNow;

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
