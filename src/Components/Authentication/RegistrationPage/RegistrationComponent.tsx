"use client";
import { ROUTES } from "@/Routes";
import { BASE_URL } from "@/environment/environment";
import axios from "axios";
import { useFormik } from "formik";
import { signIn } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  readRedirectParam,
  resolveRedirectTarget,
} from "@/utils/authRedirect";
import { useState } from "react";
import toast from "react-hot-toast";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";
import * as Yup from "yup";

const MAX_AGE_YEARS = 120;
const MIN_AGE_YEARS = 5;

/** Today as `YYYY-MM-DD`, so the date picker cannot offer a future birthday. */
const todayAsInputValue = () => new Date().toISOString().split("T")[0];

const validationSchema = Yup.object().shape({
  name: Yup.string().required("Name is required"),
  email: Yup.string().email("Invalid email").required("email is required"),
  mobileNumber: Yup.string()
    .required("Phone number is required")
    .min(11)
    .max(11),
  username: Yup.string().required("Username is required").min(6),
  password: Yup.string().required("Password is required").min(6),
  deliveryAddress: Yup.string().required("Delivery address is required"),
  // The birthday is optional — it should never cost us a registration —
  // but one that is present that is present has to be usable.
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

const RegistrationComponent = () => {
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = readRedirectParam(searchParams);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const continueWithGoogle = () => {
    signIn("google", {
      callbackUrl: ROUTES.COMPLETE_PROFILE(resolveRedirectTarget(redirectParam)),
    });
  };

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      mobileNumber: "",
      username: "",
      password: "",
      confirmPassword: "",
      deliveryAddress: "",
      dateOfBirth: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      const userData = {
        name: values.name,
        email: values.email,
        mobileNumber: values.mobileNumber,
        username: values.username,
        password: values.password,
        deliveryAddress: values.deliveryAddress,
        role: "user",
        signUpMethod: "credentials",
        signUpBy: "self",
        // Skipped answers are left out entirely rather than sent as empty
        // strings, so the account keeps the schema defaults.
        ...(values.dateOfBirth ? { dateOfBirth: values.dateOfBirth } : {}),
      };
      setIsSubmitting(true);
      setError("");
      try {
        const res = await axios.post(`${BASE_URL}/users/add-new`, userData);
        if (res.status === 201) {
          setError(res.data.message);
          setIsSubmitting(false);
          return;
        }
        toast.success("Account created successfully");
        // Log them straight in and carry on to where they were going.
        const login = await signIn("credentials", {
          email: values.email,
          password: values.password,
          redirect: false,
        });
        const target = resolveRedirectTarget(redirectParam);
        if (login?.error) {
          router.push(ROUTES.LOG_IN(target));
          return;
        }
        window.location.assign(target);
      } catch (error: any) {
        setError(error?.response?.data?.message || "Something went wrong, please try again");
        setIsSubmitting(false);
      }
    },
  });

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-gradient-to-b from-[#fcf3f5] via-white to-[#f5d6de] px-4 py-10">
      <div className="w-full max-w-4xl overflow-hidden rounded-2xl border border-[#edb8c5] bg-white/90 shadow-xl backdrop-blur-sm">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="flex flex-col justify-between border-b border-[#edb8c5]/60 bg-gradient-to-br from-[#f9e7ec] to-[#f3ced7] px-8 py-8 md:border-b-0 md:border-r">
            <div>
              <div className="flex items-center gap-3">
                <Image
                  height={64}
                  width={64}
                  src="/images/logo-emblem.png"
                  alt="Bongoboti logo"
                  className="h-12 w-12 rounded-full bg-white/80 p-1 shadow-sm"
                />
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#8a1538]">
                    Join the glow
                  </p>
                  <p className="text-lg font-semibold text-gray-900">
                    Create your Bongoboti account
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm text-gray-700">
                Save your favourites, track orders, and get personalized product
                recommendations tailored to your style.
              </p>
              <ul className="mt-4 space-y-1 text-xs text-gray-600">
                <li>• Fast checkout & easy re-order</li>
                <li>• Exclusive offers and member-only deals</li>
                <li>• Secure account and order history</li>
              </ul>
            </div>
            <div className="mt-6 hidden text-xs text-gray-500 md:block">
              By creating an account, you agree to our{" "}
              <span className="font-medium text-[#8a1538]">
                Terms &amp; Conditions
              </span>{" "}
              and{" "}
              <span className="font-medium text-[#8a1538]">Privacy Policy</span>
              .
            </div>
          </div>

          <div className="px-6 py-8 sm:px-8">
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                formik.handleSubmit();
              }}
            >
              <div>
                <label
                  htmlFor="firstName"
                  className="mb-1 block text-xs font-medium text-gray-700"
                >
                  Full name
                </label>
                <input
                  type="text"
                  id="firstName"
                  name="name"
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal text-gray-900 outline-none ring-0 transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a15381f]"
                  placeholder="Enter your full name"
                  onChange={formik.handleChange}
                />
                {formik.errors.name && formik.touched.name ? (
                  <p className="mt-1 text-[11px] text-red-500">
                    {formik.errors.name}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="mobile"
                  className="mb-1 block text-xs font-medium text-gray-700"
                >
                  Mobile number
                </label>
                <input
                  type="text"
                  id="mobile"
                  name="mobileNumber"
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal text-gray-900 outline-none ring-0 transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a15381f]"
                  placeholder="Enter your mobile number"
                  onChange={formik.handleChange}
                  onKeyDown={(e) => {
                    if (
                      !/[\d\b]/.test(e.key) &&
                      !["ArrowLeft", "ArrowRight", "Backspace"].includes(e.key)
                    ) {
                      e.preventDefault();
                    }
                  }}
                />
                {formik.errors.mobileNumber && formik.touched.mobileNumber ? (
                  <p className="mt-1 text-[11px] text-red-500">
                    {formik.errors.mobileNumber}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="deliveryAddress"
                  className="mb-1 block text-xs font-medium text-gray-700"
                >
                  Delivery address
                </label>
                <textarea
                  id="deliveryAddress"
                  name="deliveryAddress"
                  rows={3}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal text-gray-900 outline-none ring-0 transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a15381f]"
                  placeholder="House, road, area, city"
                  onChange={formik.handleChange}
                />
                {formik.errors.deliveryAddress &&
                formik.touched.deliveryAddress ? (
                  <p className="mt-1 text-[11px] text-red-500">
                    {formik.errors.deliveryAddress}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-1 block text-xs font-medium text-gray-700"
                >
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal text-gray-900 outline-none ring-0 transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a15381f]"
                  placeholder="Enter your email address"
                  onChange={formik.handleChange}
                />
                {formik.errors.email && formik.touched.email ? (
                  <p className="mt-1 text-[11px] text-red-500">
                    {formik.errors.email}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="username"
                  className="mb-1 block text-xs font-medium text-gray-700"
                >
                  Username
                </label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal text-gray-900 outline-none ring-0 transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a15381f]"
                  placeholder="Choose a username"
                  onChange={formik.handleChange}
                />
                {formik.errors.username && formik.touched.username ? (
                  <p className="mt-1 text-[11px] text-red-500">
                    {formik.errors.username}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1 block text-xs font-medium text-gray-700"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 pr-10 text-sm font-normal text-gray-900 outline-none ring-0 transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a15381f]"
                    placeholder="Create a password"
                    onChange={formik.handleChange}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-xs text-gray-500"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <FaRegEyeSlash className="mr-1 text-sm" />
                    ) : (
                      <FaRegEye className="mr-1 text-sm" />
                    )}
                    <span className="hidden text-[11px] font-medium sm:inline">
                      {showPassword ? "Hide" : "Show"}
                    </span>
                  </button>
                </div>
                {formik.errors.password && formik.touched.password ? (
                  <p className="mt-1 text-[11px] text-red-500">
                    {formik.errors.password}
                  </p>
                ) : null}
              </div>

              <div className="!mt-6 border-t border-[#eedadf] pt-5">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#8a1538]">
                  Your profile
                </p>
                <p className="mt-1 text-[11px] text-gray-600">
                  Optional — tell us your birthday and we will remember it.
                </p>
              </div>

              <div>
                <label
                  htmlFor="dateOfBirth"
                  className="mb-1 block text-xs font-medium text-gray-700"
                >
                  Date of birth
                </label>
                <input
                  type="date"
                  id="dateOfBirth"
                  name="dateOfBirth"
                  max={todayAsInputValue()}
                  value={formik.values.dateOfBirth}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal text-gray-900 outline-none ring-0 transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a15381f]"
                  onChange={formik.handleChange}
                />
                {formik.errors.dateOfBirth && formik.touched.dateOfBirth ? (
                  <p className="mt-1 text-[11px] text-red-500">
                    {formik.errors.dateOfBirth}
                  </p>
                ) : null}
              </div>

              {error && (
                <p className="text-xs font-normal text-red-500">{error}</p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center rounded-lg bg-[#8a1538] py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#6b1030] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  "Create account"
                )}
              </button>

              <button
                type="button"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:border-[#8a1538] hover:bg-[#fcf3f5]"
                onClick={continueWithGoogle}
              >
                <Image
                  height={24}
                  width={24}
                  src="https://i.ibb.co/JQr2Whx/download-removebg-preview.png"
                  alt="Google"
                  className="h-5 w-5"
                />
                <span>Sign up with Google</span>
              </button>

              <div className="mt-3 text-center text-[11px] text-gray-600 sm:text-xs">
                <span>Already have an account? </span>
                <Link
                  href={ROUTES.LOG_IN(redirectParam)}
                  className="font-semibold text-[#8a1538] hover:underline"
                >
                  Log in
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistrationComponent;
