import { CouponDetailsResponse } from "@/Types/checkoutTypes";
import { convertToBanglaNumber } from "@/utils/EnglishToBanglaConvert";
import { useEffect } from "react";
import { BsExclamationCircle } from "react-icons/bs";
import { FiTruck } from "react-icons/fi";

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

const normalizePhone = (value: string): string =>
  value
    .replace(/[০-৯]/g, (d) => BANGLA_DIGIT_MAP[d] ?? d)
    .replace(/^\+?88/, "")
    .replace(/\s/g, "");

// text-base (16px) is deliberate — anything smaller makes iOS Safari zoom on focus.
const inputClass =
  "w-full rounded-lg border px-3 py-1.5 text-base text-gray-800 outline-none transition-colors placeholder:text-gray-400 focus:border-[#8a1538] focus:bg-white focus:ring-2 focus:ring-[#8a1538]/20 sm:py-2";
const inputIdle = "border-gray-200 bg-gray-50/60";
const inputError = "border-red-400 bg-red-50";

const SectionTitle = ({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div className="mb-1.5 flex items-center gap-2 sm:mb-2">
    <span className="grid h-5 w-5 place-items-center rounded-full bg-[#8a1538]/10 text-[#8a1538] sm:h-6 sm:w-6">
      {icon}
    </span>
    <h3 className="text-sm font-semibold text-gray-900">{children}</h3>
  </div>
);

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
  /** Referral discount + redeemed points. */
  walletDiscount?: number;
}

const DeliveryDetailsForm = ({
  formik,
  delivery,
  setDelivery,
  deliveryCharge,
  isOrderCreating,
  totalProductPrice,
  totalDiscount,
  couponDiscount,
  offerDiscount = 0,
  walletDiscount = 0,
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

  const getFormikErrors = () => {
    if (!formik.submitCount || !formik.errors) return [];
    return Object.values(formik.errors).filter(Boolean);
  };

  const fieldClass = (field: string) =>
    `${inputClass} ${
      formik.errors[field] && formik.touched[field] ? inputError : inputIdle
    }`;

  const optionClass = (selected: boolean) =>
    `flex cursor-pointer items-center gap-2 rounded-lg border p-2 text-sm transition-colors sm:gap-2.5 sm:p-2.5 ${
      selected
        ? "border-[#8a1538] bg-[#8a1538]/5 text-gray-900"
        : "border-gray-200 text-gray-600 hover:border-gray-300"
    }`;

  const payableTotal =
    totalProductPrice -
    totalDiscount +
    deliveryCharge -
    Number(couponDiscount ?? 0) -
    offerDiscount -
    walletDiscount;

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm sm:p-5 md:w-2/3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-gray-900 md:text-lg">
          Delivery Details
        </h2>
        {getFormikErrors().length > 0 && (
          <div className="flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1">
            <BsExclamationCircle className="text-xs text-red-500" />
            <p className="text-xs font-medium text-red-600">
              {getFormikErrors().length} error
              {getFormikErrors().length > 1 ? "s" : ""}
            </p>
          </div>
        )}
      </div>

      <form onSubmit={formik.handleSubmit} className="mt-3 sm:mt-4">
        {/*  <SectionTitle icon={<FiUser className="text-sm" />}>
          Contact Information
        </SectionTitle> */}
        <div className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2 sm:gap-y-2.5">
          <div>
            <label htmlFor="name" className="mb-1 block text-xs text-gray-600">
              Name (আপনার নাম) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="Your full name"
              value={formik.values.name}
              onChange={formik.handleChange}
              className={fieldClass("name")}
            />
            {formik.errors.name && formik.touched.name && (
              <p className="mt-1 text-xs text-red-600">{formik.errors.name}</p>
            )}
          </div>
          <div>
            <label htmlFor="phone" className="mb-1 block text-xs text-gray-600">
              Phone Number (মোবাইল নাম্বার){" "}
              <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="phone"
              name="phone"
              placeholder="01XXXXXXXXX"
              value={normalizePhone(formik.values.phone || "")}
              onChange={(e) =>
                formik.setFieldValue("phone", normalizePhone(e.target.value))
              }
              className={fieldClass("phone")}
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
          <div className="sm:col-span-2">
            <label htmlFor="email" className="mb-1 block text-xs text-gray-600">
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
              className={fieldClass("email")}
            />
            {formik.errors.email && formik.touched.email && (
              <p className="mt-1 text-xs text-red-600">{formik.errors.email}</p>
            )}
          </div>
        </div>

        <div className="mt-3 sm:mt-4">
          {/* <SectionTitle icon={<FiMapPin className="text-sm" />}>
            Shipping Address
          </SectionTitle> */}
          <div className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2 sm:gap-y-2.5">
            <div>
              <label
                htmlFor="deliveryAddress"
                className="mb-1 block text-xs text-gray-600"
              >
                Delivery Address (আপনার ঠিকানা){" "}
                <span className="text-red-500">*</span>
              </label>
              <textarea
                id="deliveryAddress"
                name="deliveryAddress"
                placeholder="House, road, area, city..."
                value={formik.values.deliveryAddress}
                onChange={formik.handleChange}
                className={`${fieldClass("deliveryAddress")} h-14 resize-none sm:h-20`}
              />
              {formik.errors.deliveryAddress &&
                formik.touched.deliveryAddress && (
                  <p className="mt-1 text-xs text-red-600">
                    {formik.errors.deliveryAddress}
                  </p>
                )}
            </div>
            <div>
              <label
                htmlFor="note"
                className="mb-1 block text-xs text-gray-600"
              >
                Note (অর্ডার নোট) (optional)
              </label>
              <textarea
                id="note"
                name="note"
                placeholder="Any special instructions?"
                value={formik.values.note}
                onChange={formik.handleChange}
                className={`${inputClass} ${inputIdle} h-14 resize-none sm:h-20`}
              />
            </div>
          </div>
        </div>

        <div className="mt-3 sm:mt-4">
          <SectionTitle icon={<FiTruck className="text-sm" />}>
            Delivery Charge (ডেলিভারী চার্জ)
          </SectionTitle>
          <div className="grid grid-cols-2 gap-2">
            <label className={optionClass(delivery === "inside dhaka")}>
              <input
                type="radio"
                className="h-4 w-4 accent-[#8a1538]"
                name="delivery-location"
                value="inside dhaka"
                checked={delivery === "inside dhaka"}
                onChange={() => setDelivery("inside dhaka")}
              />
              <span className="flex-1">Inside Dhaka</span>
              <span className="font-semibold text-gray-900">৳ 80</span>
            </label>
            <label className={optionClass(delivery === "outside dhaka")}>
              <input
                type="radio"
                className="h-4 w-4 accent-[#8a1538]"
                name="delivery-location"
                value="outside dhaka"
                checked={delivery === "outside dhaka"}
                onChange={() => setDelivery("outside dhaka")}
              />
              <span className="flex-1">Outside Dhaka</span>
              <span className="font-semibold text-gray-900">৳ 150</span>
            </label>
          </div>
        </div>

        {getFormikErrors().length > 0 && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-2.5">
            <p className="mb-1 text-sm font-medium text-red-600">
              Please fix the following:
            </p>
            <ul className="list-disc pl-5 text-xs text-red-600">
              {getFormikErrors().map((error: any, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-5 justify-center md:flex">
          <button
            className="w-full rounded-xl bg-[#8a1538] px-4 py-3 font-semibold text-white shadow-lg shadow-[#8a1538]/20 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-gray-400 disabled:shadow-none md:w-[320px]"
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
                {convertToBanglaNumber(payableTotal)})
              </span>
            )}
          </button>
        </div>
      </form>

      {/* Mobile floating order bar — sits just above the bottom navigation.
          The inline button above is kept; this only mirrors it on small screens. */}
      <div className="border-[#8a1538]/15 fixed inset-x-0 bottom-[4.25rem] z-[100] border-t bg-white/95 px-4 py-2.5 shadow-[0_-8px_32px_rgba(0,0,0,0.12)] backdrop-blur-xl md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="leading-tight">
            <p className="text-[11px] text-gray-400">সর্বমোট</p>
            <p className="text-lg font-bold text-[#8a1538]">
              ৳{convertToBanglaNumber(payableTotal)}
            </p>
          </div>
          <button
            className="flex min-w-[150px] items-center justify-center rounded-xl bg-[#8a1538] px-6 py-3 font-semibold text-white shadow-lg shadow-[#8a1538]/20 transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-gray-400 disabled:shadow-none"
            disabled={isOrderCreating ? true : false || totalProductPrice === 0}
            onClick={() => formik.handleSubmit()}
            type="button"
          >
            {isOrderCreating ? <Spinner /> : <span>অর্ডার করুন</span>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeliveryDetailsForm;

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
