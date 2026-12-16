"use client";
import { ROUTES } from "@/Routes";
import { BASE_URL } from "@/environment/environment";
import axios from "axios";
import { useFormik } from "formik";
import { signIn } from "next-auth/react";
import AuthShell, {
  AuthDivider,
  AuthField,
  AuthSubmit,
  GoogleButton,
  authInputClass,
} from "@/Components/Authentication/AuthShell";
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

  /** Formik's message for a field once the visitor has been through it. */
  const errorFor = (field: keyof typeof formik.values) =>
    formik.touched[field] && formik.errors[field];

  const fieldProps = (field: keyof typeof formik.values) => ({
    id: field,
    name: field,
    value: formik.values[field],
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    "aria-invalid": Boolean(errorFor(field)) || undefined,
  });

  return (
    <AuthShell
      mode="register"
      redirectParam={redirectParam}
      title="Create your account"
      subtitle="Join Bongoboti for faster checkout, order tracking and member-only offers."
    >
      <GoogleButton onClick={continueWithGoogle}>Sign up with Google</GoogleButton>
      <AuthDivider />

      <form
        className="grid gap-5 sm:grid-cols-2"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          formik.handleSubmit();
        }}
      >
        <AuthField id="name" label="Full name" error={errorFor("name")}>
          <input
            type="text"
            autoComplete="name"
            className={authInputClass}
            placeholder="Your name"
            {...fieldProps("name")}
          />
        </AuthField>

        <AuthField
          id="mobileNumber"
          label="Mobile number"
          error={errorFor("mobileNumber")}
        >
          <input
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={11}
            className={authInputClass}
            placeholder="01XXXXXXXXX"
            {...fieldProps("mobileNumber")}
            onKeyDown={(e) => {
              if (
                !/[\d\b]/.test(e.key) &&
                !["ArrowLeft", "ArrowRight", "Backspace", "Tab", "Delete"].includes(e.key) &&
                !e.metaKey &&
                !e.ctrlKey
              ) {
                e.preventDefault();
              }
            }}
          />
        </AuthField>

        <AuthField
          id="email"
          label="Email"
          error={errorFor("email")}
          className="sm:col-span-2"
        >
          <input
            type="email"
            autoComplete="email"
            className={authInputClass}
            placeholder="you@example.com"
            {...fieldProps("email")}
          />
        </AuthField>

        <AuthField id="username" label="Username" error={errorFor("username")}>
          <input
            type="text"
            autoComplete="username"
            className={authInputClass}
            placeholder="At least 6 characters"
            {...fieldProps("username")}
          />
        </AuthField>

        <AuthField id="password" label="Password" error={errorFor("password")}>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              className={`${authInputClass} pr-12`}
              placeholder="At least 6 characters"
              {...fieldProps("password")}
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-gray-400 transition hover:text-gray-700"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaRegEyeSlash /> : <FaRegEye />}
            </button>
          </div>
        </AuthField>

        <AuthField
          id="deliveryAddress"
          label="Delivery address"
          error={errorFor("deliveryAddress")}
          className="sm:col-span-2"
        >
          <textarea
            rows={2}
            autoComplete="street-address"
            className={`${authInputClass} h-auto min-h-[76px] resize-none py-3`}
            placeholder="House, road, area, city"
            {...fieldProps("deliveryAddress")}
          />
        </AuthField>

        <AuthField
          id="dateOfBirth"
          label="Date of birth"
          hint="Optional"
          error={errorFor("dateOfBirth")}
          className="sm:col-span-2"
        >
          <input
            type="date"
            max={todayAsInputValue()}
            className={authInputClass}
            {...fieldProps("dateOfBirth")}
          />
        </AuthField>

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 sm:col-span-2"
          >
            {error}
          </p>
        )}

        <div className="sm:col-span-2">
          <AuthSubmit busy={isSubmitting}>Create account</AuthSubmit>
        </div>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link
          href={ROUTES.LOG_IN(redirectParam)}
          className="font-semibold text-primary hover:underline"
        >
          Log in
        </Link>
      </p>
    </AuthShell>
  );
};

export default RegistrationComponent;
