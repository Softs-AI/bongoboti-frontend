import { Tick, taka } from "@/Components/CartComponents/CartView";
import { DELIVERY_ZONES } from "@/utils/deliveryCharges";
import { displayFont } from "@/utils/displayFont";
import { useEffect, type ReactNode } from "react";
import styles from "./Checkout.module.css";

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

const Heading = ({ children }: { children: ReactNode }) => (
  <h2
    className={`${displayFont.className} m-0 mb-4 text-[23px] font-semibold leading-tight text-[#5f0e27]`}
  >
    {children}
  </h2>
);

/** A field's name in both languages, the field, and what is wrong with it. */
const Field = ({
  id,
  label,
  bangla,
  isOptional,
  error,
  className = "",
  children,
}: {
  id: string;
  label: string;
  bangla: string;
  isOptional?: boolean;
  error?: string;
  className?: string;
  children: ReactNode;
}) => (
  <div className={className}>
    <label
      htmlFor={id}
      className="mb-2 flex h-6 items-center whitespace-nowrap text-[15px] font-semibold leading-6 text-[#3a0b1a]"
    >
      {label}
      <span className="ml-2 border-0 border-l border-solid border-[#d9b26a] pl-2 text-[15px] font-normal leading-4 text-[#5c474e]">
        {bangla}
      </span>
      {isOptional ? (
        <span className="ml-auto pl-2 text-sm font-normal text-[#6d5a60]">
          Optional
        </span>
      ) : null}
    </label>
    {children}
    {error ? (
      <p id={`${id}-error`} className="m-0 mt-2 text-sm text-[#b42020]">
        {error}
      </p>
    ) : null}
  </div>
);

interface Props {
  formik: any;
  delivery: string;
  setDelivery: (zone: string) => void;
  isFreeDelivery: boolean;
}

const DeliveryDetailsForm = ({
  formik,
  delivery,
  setDelivery,
  isFreeDelivery,
}: Props) => {
  // Formik only knows the errors once a refused submit has finished, which is
  // when isSubmitting goes back to false.
  useEffect(() => {
    if (
      !formik.isSubmitting &&
      formik.submitCount > 0 &&
      Object.keys(formik.errors).length > 0
    ) {
      for (const field of ["name", "phone", "email", "deliveryAddress"]) {
        if ((formik.errors as Record<string, string>)[field]) {
          const el = document.getElementById(field);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            el.focus({ preventScroll: true });
          }
          break;
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formik.isSubmitting]);

  const errorOf = (field: string): string | undefined =>
    formik.touched[field] ? formik.errors[field] : undefined;

  /** What every field shares. */
  const bind = (field: string) => ({
    id: field,
    name: field,
    value: formik.values[field] ?? "",
    onChange: formik.handleChange,
    className: styles.field,
    "aria-invalid": Boolean(errorOf(field)),
    "aria-describedby": errorOf(field) ? `${field}-error` : undefined,
  });

  return (
    <form onSubmit={formik.handleSubmit} noValidate className={styles.card}>
      <section className={`${styles.part} ${styles.details}`}>
        <Heading>Delivery details</Heading>
        <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
          <Field
            id="name"
            label="Name"
            bangla="আপনার নাম"
            error={errorOf("name")}
          >
            <input
              {...bind("name")}
              type="text"
              autoComplete="name"
              aria-required
              placeholder="Your full name"
            />
          </Field>
          <Field
            id="phone"
            label="Phone number"
            bangla="মোবাইল নাম্বার"
            error={errorOf("phone")}
          >
            <input
              {...bind("phone")}
              type="text"
              inputMode="tel"
              autoComplete="tel"
              aria-required
              placeholder="01XXXXXXXXX"
              value={normalizePhone(formik.values.phone || "")}
              onChange={(e) =>
                formik.setFieldValue("phone", normalizePhone(e.target.value))
              }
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
          </Field>
          <Field
            id="email"
            label="Email"
            bangla="ইমেইল"
            isOptional
            error={errorOf("email")}
            className="sm:col-span-2"
          >
            <input
              {...bind("email")}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              onBlur={formik.handleBlur}
            />
          </Field>
          <Field
            id="deliveryAddress"
            label="Delivery address"
            bangla="আপনার ঠিকানা"
            error={errorOf("deliveryAddress")}
          >
            <textarea
              {...bind("deliveryAddress")}
              autoComplete="street-address"
              aria-required
              placeholder="House, road, area, city"
            />
          </Field>
          <Field id="note" label="Note" bangla="অর্ডার নোট" isOptional>
            <textarea
              {...bind("note")}
              placeholder="Any special instructions?"
            />
          </Field>
        </div>
      </section>

      <section className={styles.part}>
        <Heading>Delivery area</Heading>
        <div
          role="radiogroup"
          aria-label="Delivery area"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5"
        >
          {DELIVERY_ZONES.map((zone) => (
            <label key={zone.value} className={styles.zone}>
              <input
                type="radio"
                className="sr-only"
                name="delivery-location"
                value={zone.value}
                checked={delivery === zone.value}
                onChange={() => setDelivery(zone.value)}
              />
              <span aria-hidden className={styles.dot}>
                <Tick />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold leading-6">
                  {zone.label}
                </span>
                <span className="mt-0.5 block text-[15px] leading-6 opacity-90">
                  {zone.bangla}
                </span>
              </span>
              <span className="text-xl font-semibold tabular-nums">
                {isFreeDelivery ? "Free" : taka(zone.amount)}
              </span>
            </label>
          ))}
        </div>
      </section>

      <section className={styles.part}>
        <Heading>Payment</Heading>
        <div className={styles.note}>
          <span aria-hidden className={styles.noteIcon}>
            <svg
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2.5" y="6" width="19" height="12" rx="2" />
              <circle cx="12" cy="12" r="2.6" />
              <path d="M5.8 12h.01M18.2 12h.01" />
            </svg>
          </span>
          <p className="m-0 text-base font-semibold leading-6 text-[#3a0b1a]">
            Cash on delivery
            <span className="mt-0.5 block text-[15px] font-normal leading-6 text-[#5c474e]">
              পণ্য হাতে পেয়ে টাকা দিন
            </span>
          </p>
        </div>
      </section>
    </form>
  );
};

export default DeliveryDetailsForm;
