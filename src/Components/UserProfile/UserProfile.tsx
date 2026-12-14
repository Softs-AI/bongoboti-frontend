"use client";
import { ROUTES } from "@/Routes";
import {
  divisions,
  divisionsWithDistrict,
} from "@/Components/utils/divisionData";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { UserDetails } from "@/Types/userTypes";
import {
  getUserDetailsApi,
  updateUserDetailsApi,
} from "@/services/userServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useFormik } from "formik";
import Link from "next/link";
import { ReactNode, useContext, useEffect, useMemo, useRef } from "react";
import toast from "react-hot-toast";
import * as Yup from "yup";

const MAX_AGE_YEARS = 120;
const MIN_AGE_YEARS = 5;

/** Today as `YYYY-MM-DD`, so the date picker cannot offer a future birthday. */
const todayAsInputValue = () => new Date().toISOString().split("T")[0];

const validationSchema = Yup.object().shape({
  name: Yup.string().required("Name is required"),
  phone: Yup.string()
    .required("Phone number is required")
    .min(11, "Phone number must be 11 digits")
    .max(11, "Phone number must be 11 digits"),
  division: Yup.string().required("Division is required"),
  district: Yup.string().required("District is required"),
  zipCode: Yup.string(),
  deliveryAddress: Yup.string().required("Address is required"),
  dateOfBirth: Yup.string().test(
    "is-a-real-birthday",
    "Please enter a valid date of birth",
    (value) => {
      if (!value) return true;

      const parsed = new Date(value);
      if (Number.isNaN(parsed.getTime())) return false;

      const ageInYears =
        (Date.now() - parsed.getTime()) / (365.25 * 24 * 60 * 60 * 1000);

      return ageInYears >= MIN_AGE_YEARS && ageInYears <= MAX_AGE_YEARS;
    },
  ),
});

interface ProfileFormValues {
  name: string;
  email: string;
  phone: string;
  division: string;
  district: string;
  zipCode: string;
  deliveryAddress: string;
  dateOfBirth: string;
}

const EMPTY_VALUES: ProfileFormValues = {
  name: "",
  email: "",
  phone: "",
  division: "",
  district: "",
  zipCode: "",
  deliveryAddress: "",
  dateOfBirth: "",
};

/**
 * Maps a saved account onto the form.
 *
 * The birthday is stored at UTC midnight, so slicing the ISO string is what
 * keeps the date input showing the day the customer actually picked — building
 * a local Date from it can land on the day before.
 */
const toFormValues = (user: UserDetails): ProfileFormValues => ({
  name: user.name ?? "",
  email: user.email ?? "",
  phone: user.mobileNumber ?? "",
  division: user.division ?? "",
  district: user.district ?? "",
  zipCode: user.zipCode ?? "",
  deliveryAddress: user.deliveryAddress ?? "",
  dateOfBirth: user.dateOfBirth ? String(user.dateOfBirth).slice(0, 10) : "",
});

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal text-gray-900 outline-none ring-0 transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a15381f] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500";

const chipClass = (isSelected: boolean) =>
  `rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
    isSelected
      ? "border-[#8a1538] bg-[#fbeff2] text-[#8a1538]"
      : "border-gray-200 bg-white text-gray-700 hover:border-[#dc9dad]"
  }`;

const SectionCard = ({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) => (
  <section className="rounded-2xl border border-[#eedadf] bg-white p-5 shadow-sm sm:p-6">
    <div className="mb-5">
      <h3 className="text-base font-semibold text-gray-900">{title}</h3>
      <p className="mt-0.5 text-xs font-normal text-gray-500">{description}</p>
    </div>
    {children}
  </section>
);

const Field = ({
  label,
  htmlFor,
  hint,
  error,
  className = "",
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) => (
  <div className={className}>
    <label
      htmlFor={htmlFor}
      className="mb-1 block text-xs font-medium text-gray-700"
    >
      {label}
    </label>
    {children}
    {error ? (
      <p className="mt-1 text-[11px] font-normal text-red-500">{error}</p>
    ) : hint ? (
      <p className="mt-1 text-[11px] font-normal text-gray-500">{hint}</p>
    ) : null}
  </div>
);

const ProfileSkeleton = () => (
  <div className="animate-pulse space-y-5">
    <div className="h-28 rounded-2xl bg-[#f3e3e7]" />
    {[0, 1, 2].map((card) => (
      <div key={card} className="rounded-2xl border border-[#eedadf] p-6">
        <div className="mb-5 h-4 w-40 rounded bg-gray-100" />
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((field) => (
            <div key={field} className="h-16 rounded-lg bg-gray-50" />
          ))}
        </div>
      </div>
    ))}
  </div>
);

interface Props {
  accessToken: string;
}

const UserProfile = ({ accessToken }: Props) => {
  const { userHeaderDetails, setUserHeaderDetails }: ContextDataType =
    useContext(LocalDataContext);

  const { api, getKey } = getUserDetailsApi();
  const { data: userDetails, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const { api: updateDetailsApi } = updateUserDetailsApi();
  const { mutateAsync: updateDetailsMutateAsync, isLoading: isSaving } =
    useMutation(updateDetailsApi);

  const formik = useFormik<ProfileFormValues>({
    initialValues: EMPTY_VALUES,
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      if (!accessToken) return;

      const userData = {
        name: values.name,
        mobileNumber: values.phone,
        division: values.division,
        district: values.district,
        zipCode: values.zipCode,
        deliveryAddress: values.deliveryAddress,
        // Sent even when blank so clearing a birthday
        // actually removes it from the account.
        dateOfBirth: values.dateOfBirth,
      };

      let response;
      try {
        response = await toast.promise(
          updateDetailsMutateAsync(userData),
          {
            success: "Profile updated",
            // Surfaces the real reason — a phone number already on another
            // account comes back as a 409 with its own message.
            error: (err: any) =>
              err?.response?.data?.message ?? "Could not update your profile",
            loading: "Saving your profile",
          },
          { id: "update-user-details" },
        );
      } catch {
        // Already reported by the toast; leave the form dirty so nothing typed
        // is lost and the customer can retry.
        return;
      }

      const savedUser: UserDetails | undefined = response?.result;
      if (!savedUser) return;

      // Reset against what the server stored, so the form stops reading as
      // dirty and never shows a value the account does not actually hold.
      formik.resetForm({ values: toFormValues(savedUser) });

      // Keep the header (name, avatar) in step without a second round trip.
      if (userHeaderDetails) {
        setUserHeaderDetails({ ...userHeaderDetails, userDetails: savedUser });
      }
    },
  });

  const profile: UserDetails | undefined =
    userDetails?.result ?? userHeaderDetails?.userDetails;

  // Seeded once: the header details object is replaced whenever the cart or
  // wishlist changes, and re-seeding on that would wipe out whatever the
  // customer is in the middle of typing. Saving re-seeds explicitly.
  const hasSeeded = useRef(false);
  useEffect(() => {
    if (hasSeeded.current || !profile) return;

    hasSeeded.current = true;
    formik.resetForm({ values: toFormValues(profile) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  const districts = useMemo(
    () =>
      divisionsWithDistrict.find(
        (item) => item.division === formik.values.division,
      )?.districts ?? [],
    [formik.values.division],
  );

  // Switching division leaves the old district selected and no longer offered,
  // which would silently submit a district that does not belong to it. A saved
  // pair is always consistent, so this never fires on the initial seed.
  useEffect(() => {
    if (formik.values.district && !districts.includes(formik.values.district)) {
      formik.setFieldValue("district", "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [districts]);

  /**
   * What is still missing, in the order we would like it filled. Drives the
   * meter in the header — the birthday counts towards completion like the
   * address does.
   */
  const completeness = useMemo(() => {
    const checks: { label: string; done: boolean }[] = [
      { label: "your name", done: Boolean(formik.values.name) },
      { label: "a phone number", done: Boolean(formik.values.phone) },
      {
        label: "a delivery address",
        done: Boolean(formik.values.deliveryAddress),
      },
      { label: "your division", done: Boolean(formik.values.division) },
      { label: "your district", done: Boolean(formik.values.district) },
      { label: "your date of birth", done: Boolean(formik.values.dateOfBirth) },
    ];

    const done = checks.filter((check) => check.done).length;

    return {
      percent: Math.round((done / checks.length) * 100),
      missing: checks
        .filter((check) => !check.done)
        .map((check) => check.label),
    };
  }, [formik.values]);

  const initials = (formik.values.name || profile?.name || "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-GB", {
        month: "long",
        year: "numeric",
      })
    : "";

  if (isLoading && !profile) {
    return <ProfileSkeleton />;
  }

  return (
    <div className="space-y-5 font-normal">
      <section className="overflow-hidden rounded-2xl border border-[#edb8c5] bg-gradient-to-br from-[#f9e7ec] to-[#f3ced7]">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/80 text-lg font-semibold text-[#8a1538] shadow-sm">
              {initials || "GM"}
            </div>
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold text-gray-900">
                {formik.values.name || "Your profile"}
              </p>
              <p className="truncate text-xs text-gray-600">
                {formik.values.email || formik.values.phone}
              </p>
              {memberSince ? (
                <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-[#8a1538]">
                  Member since {memberSince}
                </p>
              ) : null}
            </div>
          </div>

          <div className="w-full sm:w-56">
            <div className="flex items-center justify-between text-[11px] font-medium text-gray-700">
              <span>Profile complete</span>
              <span>{completeness.percent}%</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/70">
              <div
                className="h-full rounded-full bg-[#8a1538] transition-all duration-500"
                style={{ width: `${completeness.percent}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-gray-600">
              {completeness.missing.length
                ? `Add ${completeness.missing.slice(0, 2).join(" and ")} for better picks.`
                : "All set — your recommendations are fully personalised."}
            </p>
          </div>
        </div>
      </section>

      <form onSubmit={formik.handleSubmit} className="space-y-5">
        <SectionCard
          title="Personal information"
          description="How we address you, reach you about an order, and know when to wish you a happy birthday."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Full name"
              htmlFor="name"
              error={
                formik.touched.name ? (formik.errors.name as string) : undefined
              }
            >
              <input
                type="text"
                id="name"
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={inputClass}
              />
            </Field>

            <Field
              label="Email"
              htmlFor="email"
              hint="Linked to your sign-in — contact support to change it."
            >
              <input
                type="email"
                id="email"
                name="email"
                value={formik.values.email}
                disabled
                readOnly
                className={inputClass}
              />
            </Field>

            <Field
              label="Phone number"
              htmlFor="phone"
              error={
                formik.touched.phone
                  ? (formik.errors.phone as string)
                  : undefined
              }
            >
              <input
                type="text"
                id="phone"
                name="phone"
                inputMode="numeric"
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                onKeyDown={(e) => {
                  // Digits, backspace and arrows only.
                  if (
                    !/[\d\b]/.test(e.key) &&
                    !["ArrowLeft", "ArrowRight", "Backspace", "Tab"].includes(
                      e.key,
                    )
                  ) {
                    e.preventDefault();
                  }
                }}
                className={inputClass}
              />
            </Field>

            <Field
              label="Date of birth"
              htmlFor="dateOfBirth"
              hint="We use it to send you a birthday treat."
              error={
                formik.touched.dateOfBirth
                  ? (formik.errors.dateOfBirth as string)
                  : undefined
              }
            >
              <input
                type="date"
                id="dateOfBirth"
                name="dateOfBirth"
                max={todayAsInputValue()}
                value={formik.values.dateOfBirth}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={inputClass}
              />
            </Field>
          </div>
        </SectionCard>

        <SectionCard
          title="Delivery address"
          description="Where your orders are sent by default."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Division"
              htmlFor="division"
              error={
                formik.touched.division
                  ? (formik.errors.division as string)
                  : undefined
              }
            >
              <select
                id="division"
                name="division"
                value={formik.values.division}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={inputClass}
              >
                <option value="">Select division</option>
                {divisions.map((division) => (
                  <option value={division} key={division}>
                    {division}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              label="District"
              htmlFor="district"
              error={
                formik.touched.district
                  ? (formik.errors.district as string)
                  : undefined
              }
            >
              <select
                id="district"
                name="district"
                value={formik.values.district}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                disabled={!formik.values.division}
                className={inputClass}
              >
                <option value="">
                  {formik.values.division
                    ? "Select district"
                    : "Select a division first"}
                </option>
                {districts.map((district) => (
                  <option value={district} key={district}>
                    {district}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Post / ZIP code" htmlFor="zipCode">
              <input
                type="text"
                id="zipCode"
                name="zipCode"
                value={formik.values.zipCode}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={inputClass}
              />
            </Field>

            <Field
              label="Delivery address"
              htmlFor="deliveryAddress"
              className="sm:col-span-2"
              error={
                formik.touched.deliveryAddress
                  ? (formik.errors.deliveryAddress as string)
                  : undefined
              }
            >
              <textarea
                id="deliveryAddress"
                name="deliveryAddress"
                rows={3}
                placeholder="House, road, area, city"
                value={formik.values.deliveryAddress}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={inputClass}
              />
            </Field>
          </div>
        </SectionCard>


        <div className="sticky bottom-3 z-10 flex flex-col gap-3 rounded-2xl border border-[#eedadf] bg-white/95 p-4 shadow-lg backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-normal text-gray-600">
            {formik.dirty
              ? "You have unsaved changes."
              : "Everything here is up to date."}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => formik.resetForm()}
              disabled={!formik.dirty || isSaving}
              className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Discard
            </button>
            <button
              type="submit"
              disabled={!formik.dirty || isSaving}
              className="rounded-lg bg-[#8a1538] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#6b1030] disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {isSaving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default UserProfile;
