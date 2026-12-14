"use client";
import { ROUTES } from "@/Routes";
import { useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import { signIn } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  readRedirectParam,
  resolveRedirectTarget,
} from "@/utils/authRedirect";

// NextAuth sends errors back as ?error=<code>.
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  GoogleSignIn: "Google sign-in didn't work. Please try again.",
  OAuthSignin: "That sign-in option isn't available. Please use another.",
  OAuthCallback: "Google sign-in was cancelled or failed. Please try again.",
  AccessDenied: "Sign-in was cancelled.",
};
import toast from "react-hot-toast";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";

const LoginPageOverview = () => {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const errorCode = searchParams.get("error") ?? "";
  const [error, setError] = useState(
    errorCode ? (AUTH_ERROR_MESSAGES[errorCode] ?? "Sign-in failed. Please try again.") : "",
  );
  const redirectParam = readRedirectParam(searchParams);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError("Enter your email / phone and password");
      return;
    }
    setIsLoggingIn(true);
    setError("");
    try {
      const res = await signIn("credentials", {
        email: username.trim(),
        password: password,
        redirect: false,
      });
      if (res?.error) {
        setError(res.error);
        setIsLoggingIn(false);
        return;
      }
      await invalidateUserData(queryClient);
      // A full navigation (not router.push) so server components and the
      // header pick up the new login cookie.
      window.location.assign(resolveRedirectTarget(redirectParam));
    } catch (error) {
      setIsLoggingIn(false);
      toast.error("Error on log in");
    }
  };

  const continueWithGoogle = () => {
    // Back through the phone/address step, then on to where they were going.
    signIn("google", {
      callbackUrl: ROUTES.COMPLETE_PROFILE(resolveRedirectTarget(redirectParam)),
    });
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
                    Welcome to
                  </p>
                  <p className="text-lg font-semibold text-gray-900">
                    Bongoboti
                  </p>
                </div>
              </div>
              <h1 className="mt-6 text-2xl font-semibold text-gray-900 md:text-3xl">
                Sign in to your glow
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                Access your account, track orders, and discover curated beauty
                picks made just for you.
              </p>
            </div>
            <div className="mt-6 hidden text-xs text-gray-500 md:block">
              By continuing, you agree to our{" "}
              <Link
                href={ROUTES.TERMS_AND_CONDITIONS}
                className="font-medium text-[#8a1538] underline"
              >
                Terms &amp; Conditions
              </Link>{" "}
              and{" "}
              <Link
                href={ROUTES.PRIVACY_POLICY}
                className="font-medium text-[#8a1538] underline"
              >
                Privacy Policy
              </Link>
              .
            </div>
          </div>

          <div className="px-6 py-8 sm:px-8">
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label
                  htmlFor="username"
                  className="mb-1 block text-xs font-medium text-gray-700"
                >
                  Email / Phone
                </label>
                <input
                  type="text"
                  id="username"
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal text-gray-900 outline-none ring-0 transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a15381f]"
                  placeholder="Enter your email or phone"
                  onChange={(e) => setUsername(e.target.value)}
                />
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
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 pr-10 text-sm font-normal text-gray-900 outline-none ring-0 transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a15381f]"
                    placeholder="Enter your password"
                    onChange={(e) => setPassword(e.target.value)}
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
              </div>

              {error && (
                <p className="text-xs font-normal text-red-500">{error}</p>
              )}

              <button
                disabled={isLoggingIn}
                type="submit"
                className="flex w-full items-center justify-center rounded-lg bg-[#8a1538] py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#6b1030] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoggingIn ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  "Log in"
                )}
              </button>

              <div className="flex items-center justify-between text-[11px] text-gray-600 sm:text-xs">
                <Link
                  href={ROUTES.FORGOT_PASSWORD}
                  className="font-medium text-[#8a1538] hover:underline"
                >
                  Forgot password?
                </Link>
                <div className="flex items-center gap-1">
                  <span>New to Bongoboti?</span>
                  <Link
                    href={ROUTES.REGISTER(redirectParam)}
                    className="font-semibold text-[#8a1538] hover:underline"
                  >
                    Create account
                  </Link>
                </div>
              </div>

              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-dashed border-gray-200" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-3 text-[11px] uppercase tracking-[0.2em] text-gray-400">
                    Or continue with
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:border-[#8a1538] hover:bg-[#fcf3f5]"
                onClick={continueWithGoogle}
              >
                <Image
                  height={24}
                  width={24}
                  src="https://i.ibb.co/JQr2Whx/download-removebg-preview.png"
                  alt="Google"
                  className="h-5 w-5"
                />
                <span>Sign in with Google</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPageOverview;
