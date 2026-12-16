"use client";
import { ROUTES } from "@/Routes";
import { useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import { signIn } from "next-auth/react";
import AuthShell, {
  AuthDivider,
  AuthField,
  AuthSubmit,
  GoogleButton,
  authInputClass,
} from "@/Components/Authentication/AuthShell";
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
    <AuthShell
      mode="login"
      redirectParam={redirectParam}
      title="Welcome back"
      subtitle="Sign in to track orders, see your wishlist and check out faster."
    >
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <AuthField id="username" label="Email or phone">
          <input
            type="text"
            id="username"
            autoComplete="username"
            className={authInputClass}
            placeholder="you@example.com or 01XXXXXXXXX"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </AuthField>

        <AuthField id="password" label="Password">
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              autoComplete="current-password"
              className={`${authInputClass} pr-12`}
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

        <div className="flex justify-end">
          <Link
            href={ROUTES.FORGOT_PASSWORD}
            className="text-xs font-medium text-gray-500 transition hover:text-primary"
          >
            Forgot password?
          </Link>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        <AuthSubmit busy={isLoggingIn}>Log in</AuthSubmit>
      </form>

      <AuthDivider />
      <GoogleButton onClick={continueWithGoogle}>Continue with Google</GoogleButton>

      <p className="mt-6 text-center text-sm text-gray-500">
        New to Bongoboti?{" "}
        <Link
          href={ROUTES.REGISTER(redirectParam)}
          className="font-semibold text-primary hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
};

export default LoginPageOverview;
