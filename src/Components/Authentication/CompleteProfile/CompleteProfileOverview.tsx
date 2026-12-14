"use client";
import { divisionsWithDistrict } from "@/Components/utils/divisionData";
import { ROUTES } from "@/Routes";
import { invalidateUserData } from "@/services/invalidateUserData";
import { getUserDetailsApi, updateUserDetailsApi } from "@/services/userServices";
import {
  isContactInfoComplete,
  readRedirectParam,
  resolveRedirectTarget,
} from "@/utils/authRedirect";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useFormik } from "formik";
import { signOut } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { FiCheckCircle, FiMapPin, FiPhone, FiUser } from "react-icons/fi";
import * as Yup from "yup";

const validationSchema = Yup.object().shape({
  name: Yup.string().trim().required("Name is required"),
  mobileNumber: Yup.string()
    .trim()
    .required("Mobile number is required")
    .matches(/^01[3-9]\d{8}$/, "Enter an 11-digit mobile number, e.g. 01712345678"),
  division: Yup.string().required("Select your division"),
  district: Yup.string().required("Select your district"),
  deliveryAddress: Yup.string()
    .trim()
    .min(8, "Please write your full address (house, road, area)")
    .required("Delivery address is required"),
  zipCode: Yup.string().trim(),
});

const inputClass =
  "w-full rounded-lg border bg-white px-3 py-2.5 text-base font-normal text-gray-900 outline-none transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a15381f] md:text-sm";

const CompleteProfileOverview = () => {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const redirectParam = readRedirectParam(searchParams);
  const [serverError, setServerError] = useState("");

  const { api, getKey } = getUserDetailsApi();
  const { data, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    cacheTime: 0,
    refetchOnMount: "always",
  });
  const user = data?.result;

  // Nothing to complete (e.g. a returning Google user): carry straight on.
  useEffect(() => {
    if (user && isContactInfoComplete(user)) {
      window.location.replace(resolveRedirectTarget(redirectParam));
    }
  }, [user, redirectParam]);

  const { api: updateApi } = updateUserDetailsApi();
  const { mutateAsync: saveProfile } = useMutation(updateApi);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: user?.name ?? "",
      mobileNumber: (user?.mobileNumber ?? "").trim(),
      division: user?.division ?? "",
      district: user?.district ?? "",
      deliveryAddress: user?.deliveryAddress ?? "",
      zipCode: user?.zipCode ?? "",
    },
    validationSchema,
    onSubmit: async (values) => {
      setServerError("");
      try {
        await saveProfile({
          name: values.name.trim(),
          mobileNumber: values.mobileNumber.trim(),
          division: values.division,
          district: values.district,
          deliveryAddress: values.deliveryAddress.trim(),
          zipCode: values.zipCode.trim(),
        });
        await invalidateUserData(queryClient);
        toast.success("You're all set!");
        window.location.assign(resolveRedirectTarget(redirectParam));
      } catch (error: any) {
        setServerError(
          error?.response?.data?.message ?? "Could not save your details. Please try again.",
        );
      }
    },
  });

  const districts = useMemo(
    () =>
      divisionsWithDistrict.find((d) => d.division === formik.values.division)
        ?.districts ?? [],
    [formik.values.division],
  );

  const fieldError = (field: keyof typeof formik.values) =>
    formik.touched[field] && formik.errors[field] ? (
      <p className="mt-1 text-[11px] text-red-500">{formik.errors[field]}</p>
    ) : null;

  const borderFor = (field: keyof typeof formik.values) =>
    formik.touched[field] && formik.errors[field] ? "border-red-300" : "border-gray-200";

  const logout = () => {
    document.cookie = `GMK=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
    signOut({ callbackUrl: ROUTES.HOME });
  };

  if (isLoading || (user && isContactInfoComplete(user))) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#8a1538] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-gradient-to-b from-[#fcf3f5] via-white to-[#f5d6de] px-4 py-10 font-normal">
      <div className="w-full max-w-lg rounded-2xl border border-[#edb8c5] bg-white/95 p-6 shadow-xl sm:p-8">
        <div className="flex items-center gap-2 text-xs font-medium text-[#8a1538]">
          <FiCheckCircle /> Signed in{user?.email ? ` as ${user.email}` : ""}
        </div>
        <h1 className="mt-2 text-2xl font-semibold text-gray-900">
          One last step
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          We need your mobile number and delivery address to confirm and
          deliver your orders.
        </p>

        <form className="mt-6 space-y-4" onSubmit={formik.handleSubmit} noValidate>
          <div>
            <label htmlFor="name" className="mb-1 flex items-center gap-1.5 text-xs font-medium text-gray-700">
              <FiUser /> Full name
            </label>
            <input
              id="name"
              name="name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`${inputClass} ${borderFor("name")}`}
            />
            {fieldError("name")}
          </div>

          <div>
            <label htmlFor="mobileNumber" className="mb-1 flex items-center gap-1.5 text-xs font-medium text-gray-700">
              <FiPhone /> Mobile number <span className="text-red-500">*</span>
            </label>
            <input
              id="mobileNumber"
              name="mobileNumber"
              inputMode="numeric"
              maxLength={11}
              placeholder="01XXXXXXXXX"
              value={formik.values.mobileNumber}
              onChange={(e) =>
                formik.setFieldValue("mobileNumber", e.target.value.replace(/\D/g, ""))
              }
              onBlur={formik.handleBlur}
              className={`${inputClass} ${borderFor("mobileNumber")}`}
            />
            {fieldError("mobileNumber")}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="division" className="mb-1 block text-xs font-medium text-gray-700">
                Division <span className="text-red-500">*</span>
              </label>
              <select
                id="division"
                name="division"
                value={formik.values.division}
                onChange={(e) => {
                  formik.setFieldValue("division", e.target.value);
                  formik.setFieldValue("district", "");
                }}
                onBlur={formik.handleBlur}
                className={`${inputClass} ${borderFor("division")}`}
              >
                <option value="">Select division</option>
                {divisionsWithDistrict.map((d) => (
                  <option key={d.division} value={d.division}>
                    {d.division}
                  </option>
                ))}
              </select>
              {fieldError("division")}
            </div>
            <div>
              <label htmlFor="district" className="mb-1 block text-xs font-medium text-gray-700">
                District <span className="text-red-500">*</span>
              </label>
              <select
                id="district"
                name="district"
                value={formik.values.district}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                disabled={!formik.values.division}
                className={`${inputClass} ${borderFor("district")} disabled:bg-gray-50`}
              >
                <option value="">Select district</option>
                {districts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
              {fieldError("district")}
            </div>
          </div>

          <div>
            <label htmlFor="deliveryAddress" className="mb-1 flex items-center gap-1.5 text-xs font-medium text-gray-700">
              <FiMapPin /> Delivery address <span className="text-red-500">*</span>
            </label>
            <textarea
              id="deliveryAddress"
              name="deliveryAddress"
              rows={3}
              placeholder="House, road, area"
              value={formik.values.deliveryAddress}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`${inputClass} ${borderFor("deliveryAddress")}`}
            />
            {fieldError("deliveryAddress")}
          </div>

          <div>
            <label htmlFor="zipCode" className="mb-1 block text-xs font-medium text-gray-700">
              Post code <span className="font-normal text-gray-400">(optional)</span>
            </label>
            <input
              id="zipCode"
              name="zipCode"
              inputMode="numeric"
              value={formik.values.zipCode}
              onChange={formik.handleChange}
              className={`${inputClass} border-gray-200`}
            />
          </div>

          {serverError && (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
              {serverError}
              {serverError.toLowerCase().includes("mobile number") && (
                <span className="block text-gray-600">
                  If that number is yours, log out and sign in with it (or use
                  Forgot password).
                </span>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={formik.isSubmitting}
            className="flex w-full items-center justify-center rounded-lg bg-[#8a1538] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6b1030] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {formik.isSubmitting ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              "Save and continue"
            )}
          </button>

          <p className="text-center text-xs text-gray-500">
            Not you?{" "}
            <button type="button" onClick={logout} className="font-semibold text-[#8a1538] hover:underline">
              Log out
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};

export default CompleteProfileOverview;
