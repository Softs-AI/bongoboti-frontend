import { ROUTES } from "@/Routes";
import { Playfair_Display } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { FiCheck } from "react-icons/fi";

/** Display serif for the auth pages' headings: the fashion-editorial voice. */
export const authDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const PERKS = [
  "Authentic handloom sarees",
  "Delivery across Bangladesh",
  "Member-only offers & early access",
];

/** Faint woven lattice for the brand panel, drawn in CSS (no image to load). */
const weave: React.CSSProperties = {
  backgroundImage: [
    "repeating-linear-gradient(45deg, rgba(232,196,132,0.09) 0 1px, transparent 1px 22px)",
    "repeating-linear-gradient(-45deg, rgba(232,196,132,0.09) 0 1px, transparent 1px 22px)",
  ].join(","),
};

interface ShellProps {
  mode: "login" | "register";
  /** Carried across the Log in / Create account switch. */
  redirectParam?: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

/**
 * Shared frame for the login and registration pages: a maroon brand panel
 * with the Bongoboti emblem on the left (desktop), the form on the right, and
 * the emblem above the form on small screens.
 */
const AuthShell = ({
  mode,
  redirectParam,
  title,
  subtitle,
  children,
}: ShellProps) => (
  <div className="mx-auto my-4 w-full max-w-6xl md:my-8">
    <div className="grid overflow-hidden rounded-[28px] border border-[#ecd9dd] bg-white shadow-[0_40px_80px_-40px_rgba(107,16,48,0.45)] lg:min-h-[680px] lg:grid-cols-[1fr_1.05fr]">
      {/* ---------------- brand panel (lg) ---------------- */}
      <aside className="relative hidden flex-col items-center justify-between overflow-hidden bg-[radial-gradient(120%_90%_at_50%_0%,#7a1434_0%,#4a0b1e_55%,#2a0611_100%)] px-10 py-12 text-center text-white lg:flex">
        <div aria-hidden className="absolute inset-0" style={weave} />
        <div
          aria-hidden
          className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#e8c484]/20 blur-3xl"
        />

        <p className="relative text-[11px] font-semibold uppercase tracking-[0.4em] text-[#e8c484]">
          Heritage weaves · Modern women
        </p>

        <div className="relative">
          <div className="mx-auto flex h-64 w-64 items-center justify-center rounded-full bg-[#fffaf4] shadow-[0_0_0_10px_rgba(232,196,132,0.18),0_30px_60px_-20px_rgba(0,0,0,0.6)] xl:h-72 xl:w-72">
            <Image
              src="/images/logo-emblem.png"
              alt="Bongoboti"
              width={600}
              height={600}
              priority
              className="h-[88%] w-[88%] object-contain"
            />
          </div>
          <h2
            className={`${authDisplay.className} mt-10 text-4xl font-semibold leading-tight xl:text-[2.75rem]`}
          >
            Draped in <span className="italic text-[#e8c484]">heritage</span>,
            <br />
            made for you.
          </h2>
        </div>

        <ul className="relative space-y-2.5 text-left text-sm text-white/85">
          {PERKS.map((perk) => (
            <li key={perk} className="flex items-center gap-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e8c484]/20 text-[#e8c484]">
                <FiCheck className="h-3 w-3" />
              </span>
              {perk}
            </li>
          ))}
        </ul>
      </aside>

      {/* ---------------- form panel ---------------- */}
      <section className="flex flex-col justify-center bg-gradient-to-b from-[#fffaf7] to-white px-5 py-10 sm:px-10 lg:px-14 xl:px-16">
        <div className="mx-auto w-full max-w-md">
          {/* Emblem for screens without the brand panel. */}
          <div className="mb-6 flex justify-center lg:hidden">
            <Image
              src="/images/logo-emblem.png"
              alt="Bongoboti"
              width={600}
              height={600}
              priority
              className="h-36 w-36 object-contain sm:h-40 sm:w-40"
            />
          </div>

          <AuthTabs mode={mode} redirectParam={redirectParam} />

          <h1
            className={`${authDisplay.className} mt-8 text-center text-3xl font-semibold text-[#200f13] sm:text-[2.1rem] lg:text-left`}
          >
            {title}
          </h1>
          <p className="mt-2 text-center text-sm text-gray-500 lg:text-left">
            {subtitle}
          </p>

          <div className="mt-8">{children}</div>

          <p className="mt-8 text-center text-[11px] leading-relaxed text-gray-400">
            By continuing you agree to our{" "}
            <Link
              href={ROUTES.TERMS_AND_CONDITIONS}
              className="font-medium text-gray-600 underline-offset-2 hover:text-primary hover:underline"
            >
              Terms
            </Link>{" "}
            and{" "}
            <Link
              href={ROUTES.PRIVACY_POLICY}
              className="font-medium text-gray-600 underline-offset-2 hover:text-primary hover:underline"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  </div>
);

export default AuthShell;

/* ------------------------------------------------------------------------ */

const AuthTabs = ({
  mode,
  redirectParam,
}: {
  mode: "login" | "register";
  redirectParam?: string;
}) => {
  const tab = (active: boolean) =>
    `flex-1 rounded-full py-2.5 text-center text-xs font-semibold uppercase tracking-[0.16em] transition ${
      active
        ? "bg-white text-[#200f13] shadow-[0_4px_14px_-6px_rgba(107,16,48,0.45)]"
        : "text-gray-500 hover:text-[#200f13]"
    }`;
  return (
    <nav
      aria-label="Account"
      className="flex rounded-full bg-[#f4ebe8] p-1"
    >
      <Link
        href={ROUTES.LOG_IN(redirectParam)}
        aria-current={mode === "login" ? "page" : undefined}
        className={tab(mode === "login")}
      >
        Log in
      </Link>
      <Link
        href={ROUTES.REGISTER(redirectParam)}
        aria-current={mode === "register" ? "page" : undefined}
        className={tab(mode === "register")}
      >
        Create account
      </Link>
    </nav>
  );
};

/* ---------------------------- form pieces ---------------------------- */

export const authInputClass =
  "h-12 w-full rounded-xl border border-transparent bg-[#f7f1ef] px-4 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-400 hover:bg-[#f3ebe8] focus:border-[#8a1538]/40 focus:bg-white focus:ring-4 focus:ring-[#8a1538]/10";

export const AuthField = ({
  id,
  label,
  hint,
  error,
  children,
  className = "",
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string | false;
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={className}>
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <label
        htmlFor={id}
        className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-600"
      >
        {label}
      </label>
      {hint ? <span className="text-[11px] text-gray-400">{hint}</span> : null}
    </div>
    {children}
    {error ? <p className="mt-1.5 text-xs text-red-500">{error}</p> : null}
  </div>
);

export const AuthSubmit = ({
  busy,
  children,
}: {
  busy: boolean;
  children: React.ReactNode;
}) => (
  <button
    type="submit"
    disabled={busy}
    className="flex h-12 w-full items-center justify-center rounded-full bg-[#200f13] text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-[0_14px_30px_-14px_rgba(32,15,19,0.8)] transition hover:bg-primary disabled:cursor-not-allowed disabled:opacity-70"
  >
    {busy ? (
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
    ) : (
      children
    )}
  </button>
);

export const AuthDivider = () => (
  <div className="my-6 flex items-center gap-4 text-[11px] uppercase tracking-[0.2em] text-gray-400">
    <span className="h-px flex-1 bg-gray-200" />
    or
    <span className="h-px flex-1 bg-gray-200" />
  </div>
);

export const GoogleButton = ({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="flex h-12 w-full items-center justify-center gap-3 rounded-full border border-gray-200 bg-white text-sm font-medium text-gray-700 transition hover:border-gray-300 hover:bg-gray-50"
  >
    <svg aria-hidden viewBox="0 0 48 48" className="h-5 w-5">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
    {children}
  </button>
);
