"use client";

import { ROUTES } from "@/Routes";
import { BASE_URL } from "@/environment/environment";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useContext, useState } from "react";
import toast from "react-hot-toast";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";
import Cookies from "js-cookie";
import { LocalDataContext } from "@/Context/LocalDataProvider";

type Step = "phone" | "otp" | "password";

const SEND_OTP_ENDPOINT = "/users/forgot-password/send-otp";
const VERIFY_OTP_ENDPOINT = "/users/forgot-password/verify-otp";
const RESET_PASSWORD_ENDPOINT = "/users/forgot-password/reset-password";

const ForgotPasswordPageOverview = () => {
  const { setUserHeaderDetails } = useContext(LocalDataContext);
  const router = useRouter();

  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [verificationToken, setVerificationToken] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const safeBaseUrl = BASE_URL ?? "";

  const clearError = () => setError("");

  const validatePhone = () => {
    if (!phone.trim()) {
      setError("Phone number is required");
      return false;
    }
    if (phone.trim().length < 10) {
      setError("Enter a valid phone number");
      return false;
    }
    return true;
  };

  const handleSendOtp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearError();

    if (!validatePhone()) {
      return;
    }

    if (!safeBaseUrl) {
      setError("API base URL is missing");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await axios.post(`${safeBaseUrl}${SEND_OTP_ENDPOINT}`, {
        mobileNumber: phone.trim(),
        phone: phone.trim(),
      });

      if (res?.data?.success === false) {
        setError(res?.data?.message || "Failed to send OTP");
      } else {
        toast.success(res?.data?.message || "OTP sent successfully");
        setStep("otp");
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message || "Could not send OTP. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearError();

    if (!otp.trim()) {
      setError("OTP is required");
      return;
    }

    if (!safeBaseUrl) {
      setError("API base URL is missing");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await axios.post(`${safeBaseUrl}${VERIFY_OTP_ENDPOINT}`, {
        mobileNumber: phone.trim(),
        phone: phone.trim(),
        otp: otp.trim(),
      });

      if (res?.data?.success === false) {
        setError(res?.data?.message || "Invalid OTP");
      } else {
        Cookies.set("GMK", res?.data?.token, { expires: 30 });
        setVerificationToken(res?.data?.token);
        setUserHeaderDetails(res?.data?.userDetails);
        toast.success(res?.data?.message || "OTP verified");
        window.location.reload();
        setStep("password");
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || "OTP verification failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearError();

    if (!password || !confirmPassword) {
      setError("Please enter password in both fields");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!safeBaseUrl) {
      setError("API base URL is missing");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await axios.patch(
        `${safeBaseUrl}${RESET_PASSWORD_ENDPOINT}`,
        {
          mobileNumber: phone.trim(),
          phone: phone.trim(),
          otp: otp.trim(),
          verificationToken,
          password,
        },
      );

      if (res?.data?.success === false) {
        setError(res?.data?.message || "Could not update password");
      } else {
        toast.success(res?.data?.message || "Password updated successfully");
        router.push(ROUTES.LOG_IN(""));
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message || "Could not update password. Try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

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
                    Account recovery
                  </p>
                  <p className="text-lg font-semibold text-gray-900">
                    Bongoboti
                  </p>
                </div>
              </div>
              <h1 className="mt-6 text-2xl font-semibold text-gray-900 md:text-3xl">
                Reset your password
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                Recover your account in 3 simple steps: phone verification, OTP
                confirmation, and new password setup.
              </p>

              <div className="mt-6 space-y-2 text-xs">
                <p
                  className={`rounded-md px-3 py-2 ${
                    step === "phone"
                      ? "bg-white text-[#6b1030]"
                      : "bg-white/60 text-gray-500"
                  }`}
                >
                  1. Enter your phone number
                </p>
                <p
                  className={`rounded-md px-3 py-2 ${
                    step === "otp"
                      ? "bg-white text-[#6b1030]"
                      : "bg-white/60 text-gray-500"
                  }`}
                >
                  2. Verify OTP code
                </p>
                <p
                  className={`rounded-md px-3 py-2 ${
                    step === "password"
                      ? "bg-white text-[#6b1030]"
                      : "bg-white/60 text-gray-500"
                  }`}
                >
                  3. Set a new password
                </p>
              </div>
            </div>

            <div className="mt-6 hidden text-xs text-gray-500 md:block">
              Remember your password?{" "}
              <Link
                href={ROUTES.LOG_IN("")}
                className="font-medium text-[#8a1538] underline"
              >
                Back to login
              </Link>
            </div>
          </div>

          <div className="px-6 py-8 sm:px-8">
            {step === "phone" && (
              <form className="space-y-5" onSubmit={handleSendOtp}>
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-1 block text-xs font-medium text-gray-700"
                  >
                    Phone number
                  </label>
                  <input
                    type="text"
                    id="phone"
                    value={phone}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal text-gray-900 outline-none ring-0 transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a15381f]"
                    placeholder="Enter your phone number"
                    onChange={(e) => setPhone(e.target.value)}
                    onKeyDown={(e) => {
                      if (
                        !/[\d\b]/.test(e.key) &&
                        ![
                          "ArrowLeft",
                          "ArrowRight",
                          "Backspace",
                          "Delete",
                          "Tab",
                        ].includes(e.key)
                      ) {
                        e.preventDefault();
                      }
                    }}
                  />
                </div>

                {error && (
                  <p className="text-xs font-normal text-red-500">{error}</p>
                )}

                <button
                  disabled={isSubmitting}
                  type="submit"
                  className="flex w-full items-center justify-center rounded-lg bg-[#8a1538] py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#6b1030] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    "Send OTP"
                  )}
                </button>
              </form>
            )}

            {step === "otp" && (
              <form className="space-y-5" onSubmit={handleVerifyOtp}>
                <div className="rounded-lg border border-[#edb8c5] bg-[#fcf4f6] px-3 py-2 text-[11px] text-gray-700">
                  OTP was sent to <span className="font-semibold">{phone}</span>
                </div>

                <div>
                  <label
                    htmlFor="otp"
                    className="mb-1 block text-xs font-medium text-gray-700"
                  >
                    OTP code
                  </label>
                  <input
                    type="text"
                    id="otp"
                    value={otp}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal text-gray-900 outline-none ring-0 transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a15381f]"
                    placeholder="Enter OTP"
                    onChange={(e) => setOtp(e.target.value)}
                  />
                </div>

                {error && (
                  <p className="text-xs font-normal text-red-500">{error}</p>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    className="w-1/3 rounded-lg border border-gray-200 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                    onClick={() => {
                      clearError();
                      setStep("phone");
                    }}
                  >
                    Back
                  </button>
                  <button
                    disabled={isSubmitting}
                    type="submit"
                    className="flex w-2/3 items-center justify-center rounded-lg bg-[#8a1538] py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#6b1030] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      "Verify OTP"
                    )}
                  </button>
                </div>
              </form>
            )}

            {step === "password" && (
              <form className="space-y-5" onSubmit={handleResetPassword}>
                <div>
                  <label
                    htmlFor="password"
                    className="mb-1 block text-xs font-medium text-gray-700"
                  >
                    New password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      value={password}
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 pr-10 text-sm font-normal text-gray-900 outline-none ring-0 transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a15381f]"
                      placeholder="Enter new password"
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-xs text-gray-500"
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? (
                        <FaRegEyeSlash className="text-sm" />
                      ) : (
                        <FaRegEye className="text-sm" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-1 block text-xs font-medium text-gray-700"
                  >
                    Confirm password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      id="confirmPassword"
                      value={confirmPassword}
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 pr-10 text-sm font-normal text-gray-900 outline-none ring-0 transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a15381f]"
                      placeholder="Re-enter new password"
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-xs text-gray-500"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                    >
                      {showConfirmPassword ? (
                        <FaRegEyeSlash className="text-sm" />
                      ) : (
                        <FaRegEye className="text-sm" />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <p className="text-xs font-normal text-red-500">{error}</p>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    className="w-1/3 rounded-lg border border-gray-200 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                    onClick={() => {
                      clearError();
                      setStep("otp");
                    }}
                  >
                    Back
                  </button>
                  <button
                    disabled={isSubmitting}
                    type="submit"
                    className="flex w-2/3 items-center justify-center rounded-lg bg-[#8a1538] py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#6b1030] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      "Update Password"
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPageOverview;
