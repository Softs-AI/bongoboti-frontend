"use client";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { readCookie } from "@/services/readCookie";
import { getMyWalletApi } from "@/services/walletServices";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useContext, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { BsWhatsapp } from "react-icons/bs";
import {
  FiCheck,
  FiChevronDown,
  FiCopy,
  FiClock,
  FiGift,
  FiLock,
  FiPackage,
  FiShare2,
  FiShoppingBag,
  FiStar,
  FiUsers,
  FiXCircle,
} from "react-icons/fi";
import { HiOutlineTranslate } from "react-icons/hi";
import { Lang, referContent } from "./referContent";

const LANG_KEY = "gmk:referLang";
// Used only until Shop Settings / the wallet report the real minimum.
const DEFAULT_MIN_REDEEM = 100;
const PAGE_PATH = "/refer-and-earn";

const SectionHeading = ({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) => (
  <div className="mx-auto mb-8 max-w-2xl text-center md:mb-10">
    <h2 className="text-2xl font-bold text-gray-900 md:text-3xl">{title}</h2>
    {subtitle && (
      <p className="mt-2 text-sm text-gray-500 md:text-base">{subtitle}</p>
    )}
  </div>
);

const ReferAndEarnOverview = ({
  initialLang = "en",
}: {
  initialLang?: Lang;
}) => {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [copied, setCopied] = useState(false);
  const t = referContent[lang];
  const isBn = lang === "bn";
  const { shopSettings }: ContextDataType = useContext(LocalDataContext);

  // Remembered language and login state are only known in the browser.
  useEffect(() => {
    setIsLoggedIn(Boolean(readCookie()));
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === "en" || saved === "bn") setLang(saved);
    } catch {
      /* storage blocked */
    }
  }, []);

  const toggleLang = () => {
    const next: Lang = lang === "en" ? "bn" : "en";
    setLang(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      /* storage blocked */
    }
  };

  const { api, getKey } = getMyWalletApi();
  const { data: wallet } = useQuery(getKey(), api, {
    enabled: isLoggedIn,
    refetchOnWindowFocus: false,
  });
  const code = wallet?.result?.referralCode;
  const points = Number(wallet?.result?.walletPoints ?? 0);
  // Older API responses have no flag: treat the code as active.
  const canRefer = wallet?.result?.canRefer !== false;
  const pending =
    Number(wallet?.result?.pendingReferralPoints ?? 0) +
    Number(wallet?.result?.pendingPurchasePoints ?? 0);
  // The redeem minimum is set in admin → Shop Settings.
  const MIN_REDEEM = Math.max(
    1,
    Number(
      wallet?.result?.rules?.minRedeemPoints ??
        shopSettings?.minRedeemPoints ??
        DEFAULT_MIN_REDEEM,
    ),
  );
  const num = (n: number) => n.toLocaleString(isBn ? "bn-BD" : "en-US");
  /** Fills "{n}" (the minimum) and "{half}" in the page copy. */
  const fill = (text: string) =>
    text
      .replaceAll("{n}", num(MIN_REDEEM))
      .replaceAll("{half}", num(Math.round(MIN_REDEEM / 2)));
  const progress = Math.min(100, Math.round((points / MIN_REDEEM) * 100));

  const copyCode = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy");
    }
  };

  const shareCode = async () => {
    if (!code) return;
    const text = t.shareText(code);
    if (navigator.share) {
      try {
        await navigator.share({ text });
      } catch {
        /* closed the share sheet */
      }
    } else {
      await navigator.clipboard.writeText(text).catch(() => undefined);
      toast.success(t.copied);
    }
  };

  const whatsappHref = code
    ? `https://wa.me/?text=${encodeURIComponent(t.shareText(code))}`
    : "#";

  return (
    <div
      className={`bg-white font-normal ${isBn ? "leading-relaxed" : ""}`}
      lang={lang}
    >
      {/* ------------------------------ Hero ------------------------------ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#fcf3f5] via-[#f8e4e9] to-[#f1c7d2]">
        <div
          aria-hidden
          className="bg-[#8a1538]/15 pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-pink-200/40 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:px-8 md:py-16">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-[#8a1538] shadow-sm ring-1 ring-[#8a1538]/20">
                <FiGift /> {t.badge}
              </span>
              <button
                type="button"
                onClick={toggleLang}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#2c1017] px-3 py-1 text-xs font-semibold text-white shadow-sm transition hover:bg-black"
                aria-label="Switch language"
              >
                <HiOutlineTranslate /> {t.langLabel}
              </button>
            </div>
            <h1 className="mt-5 text-3xl font-extrabold leading-tight text-gray-900 md:text-5xl">
              {t.heroTitle}{" "}
              <span className="bg-gradient-to-r from-[#8a1538] to-[#d1785c] bg-clip-text text-transparent">
                {t.heroTitleAccent}
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-base text-gray-600 md:text-lg">
              {t.heroSubtitle}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2 sm:max-w-lg">
              {t.heroPills.map((pill) => (
                <div
                  key={pill.label}
                  className="rounded-2xl bg-white/80 px-4 py-3 shadow-sm ring-1 ring-white"
                >
                  <p className="text-lg font-extrabold text-[#8a1538] md:text-xl">
                    {pill.value}
                  </p>
                  <p className="text-xs text-gray-600">{pill.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Personal card */}
          <div className="relative">
            <div className="rounded-3xl bg-gradient-to-br from-[#8a1538] via-[#891734] to-[#6b0c24] p-6 text-white shadow-2xl md:p-8">
              {isLoggedIn && code ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm text-white/80">{t.yourCode}</p>
                    {!canRefer && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-0.5 text-[11px] font-semibold text-yellow-100 ring-1 ring-white/20">
                        <FiLock className="h-3 w-3" /> {t.codeLockedBadge}
                      </span>
                    )}
                  </div>
                  {canRefer ? (
                    <>
                      <div className="bg-white/15 mt-2 flex items-center justify-between gap-3 rounded-2xl px-4 py-3 backdrop-blur">
                        <span className="font-mono text-3xl font-bold tracking-[0.3em] md:text-4xl">
                          {code}
                        </span>
                        <button
                          type="button"
                          onClick={copyCode}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#6b1030] transition hover:bg-[#fbeff2]"
                        >
                          {copied ? <FiCheck /> : <FiCopy />}{" "}
                          {copied ? t.copied : t.copy}
                        </button>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-3 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                        >
                          <BsWhatsapp /> WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={shareCode}
                          className="bg-white/15 inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/25"
                        >
                          <FiShare2 /> {t.share}
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="border-white/35 mt-2 rounded-2xl border border-dashed bg-white/10 p-4">
                      <div className="flex items-center gap-3">
                        <span className="text-white/45 font-mono text-3xl font-bold tracking-[0.3em] md:text-4xl">
                          {code}
                        </span>
                        <FiLock className="ml-auto shrink-0 text-xl text-white/70" />
                      </div>
                      <p className="mt-3 text-sm font-semibold">
                        {t.codeLockedTitle}
                      </p>
                      <p className="mt-1 text-xs text-white/80">
                        {t.codeLockedText}
                      </p>
                      <Link
                        href={ROUTES.PRODUCTS.HOME}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#6b1030] transition hover:bg-[#fbeff2]"
                      >
                        <FiShoppingBag /> {t.shopFirst}
                      </Link>
                    </div>
                  )}

                  <div className="mt-6 border-t border-white/20 pt-5">
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-xs text-white/75">
                          {t.walletBalance}
                        </p>
                        <p className="text-2xl font-bold">
                          {points.toLocaleString(isBn ? "bn-BD" : "en-US")}{" "}
                          <span className="text-sm font-medium text-white/80">
                            {t.points}
                          </span>
                        </p>
                      </div>
                      <FiStar className="text-2xl text-yellow-200" />
                    </div>
                    <div className="mt-3 h-2 rounded-full bg-white/20">
                      <div
                        className="h-2 rounded-full bg-yellow-200 transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="text-white/85 mt-2 text-xs">
                      {points >= MIN_REDEEM
                        ? t.canRedeem
                        : t.toRedeem(MIN_REDEEM - points)}
                    </p>
                    {pending > 0 && (
                      <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-black/20 px-2.5 py-1 text-xs text-yellow-100">
                        <FiClock className="shrink-0" />{" "}
                        {t.pendingPoints(pending)}
                      </p>
                    )}
                    <Link
                      href={ROUTES.DASHBOARD.WALLET}
                      className="mt-4 inline-flex text-sm font-semibold text-white underline-offset-4 hover:underline"
                    >
                      {t.viewWallet} →
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <div className="bg-white/15 flex h-14 w-14 items-center justify-center rounded-2xl text-2xl">
                    <FiGift />
                  </div>
                  <h2 className="mt-4 text-2xl font-bold">{t.guestTitle}</h2>
                  <p className="text-white/85 mt-2 text-sm">{t.guestText}</p>
                  <div className="mt-4 rounded-2xl border border-dashed border-white/40 px-4 py-3 text-center font-mono text-3xl font-bold tracking-[0.35em] text-white/50">
                    ••••••
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <Link
                      href={ROUTES.LOG_IN(PAGE_PATH)}
                      className="rounded-xl bg-white px-4 py-2.5 text-center text-sm font-bold text-[#6b1030] transition hover:bg-[#fbeff2]"
                    >
                      {t.login}
                    </Link>
                    <Link
                      href={ROUTES.REGISTER(PAGE_PATH)}
                      className="bg-white/15 rounded-xl px-4 py-2.5 text-center text-sm font-bold text-white ring-1 ring-white/30 transition hover:bg-white/25"
                    >
                      {t.signup}
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------- How it works -------------------------- */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:px-8 md:py-20">
        <SectionHeading title={t.howTitle} subtitle={t.howSubtitle} />
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.howSteps.map((step, i) => (
            <li
              key={step.title}
              className="relative rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#8a1538] text-lg font-bold text-white">
                {isBn ? (i + 1).toLocaleString("bn-BD") : i + 1}
              </span>
              <h3 className="mt-4 font-semibold text-gray-900">{step.title}</h3>
              <p className="mt-1 text-sm text-gray-600">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------------------------- Earn points --------------------------- */}
      <section className="bg-[#fdf7f8] py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <SectionHeading title={t.earnTitle} subtitle={t.earnSubtitle} />
          <div className="grid gap-5 md:grid-cols-2">
            {t.earnCards.map((card, i) => (
              <div
                key={card.tag}
                className="overflow-hidden rounded-3xl border border-[#eed4db] bg-white shadow-sm"
              >
                <div
                  className={`flex items-center gap-4 p-6 ${i === 0 ? "bg-gradient-to-r from-[#f9e7ec] to-white" : "bg-gradient-to-r from-pink-50 to-white"}`}
                >
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl text-white ${i === 0 ? "bg-[#8a1538]" : "bg-pink-500"}`}
                  >
                    {i === 0 ? <FiUsers /> : <FiShoppingBag />}
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      {card.tag}
                    </p>
                    <p className="text-3xl font-extrabold text-gray-900">
                      {card.value}{" "}
                      <span className="text-base font-medium text-gray-600">
                        {card.title}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="p-6 pt-4">
                  <p className="text-sm text-gray-600">{card.text}</p>
                  <div className="mt-4 rounded-2xl bg-gray-50 px-4 py-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8a1538]">
                      {card.exampleLabel}
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-gray-800">
                      {card.example}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 text-center text-xs text-gray-500">{t.earnNote}</p>
        </div>
      </section>

      {/* ----------------------- When points move ----------------------- */}
      <section className="mx-auto max-w-6xl px-4 pt-14 md:px-8 md:pt-20">
        <SectionHeading
          title={t.lifecycleTitle}
          subtitle={t.lifecycleSubtitle}
        />
        <ol className="grid gap-4 md:grid-cols-3">
          {t.lifecycle.map((stage) => {
            const tone = {
              neutral: {
                box: "border-amber-200 bg-amber-50/60",
                icon: "bg-amber-500",
                Icon: FiClock,
              },
              good: {
                box: "border-emerald-200 bg-emerald-50/60",
                icon: "bg-emerald-600",
                Icon: FiPackage,
              },
              bad: {
                box: "border-rose-200 bg-rose-50/60",
                icon: "bg-rose-600",
                Icon: FiXCircle,
              },
            }[stage.tone];
            return (
              <li
                key={stage.title}
                className={`rounded-2xl border p-5 ${tone.box}`}
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg text-white ${tone.icon}`}
                >
                  <tone.Icon />
                </span>
                <h3 className="mt-3 font-semibold text-gray-900">
                  {stage.title}
                </h3>
                <p className="mt-1 text-sm text-gray-600">{stage.text}</p>
              </li>
            );
          })}
        </ol>
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#e3b9c3] bg-[#fdf7f8] p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8a1538] text-lg text-white">
            <FiLock />
          </span>
          <div>
            <h3 className="font-semibold text-gray-900">
              {t.eligibilityTitle}
            </h3>
            <p className="mt-1 text-sm text-gray-600">{t.eligibilityText}</p>
          </div>
        </div>
      </section>

      {/* ------------------------------ Redeem ------------------------------ */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:px-8 md:py-20">
        <SectionHeading title={t.redeemTitle} subtitle={t.redeemSubtitle} />
        <div className="grid items-start gap-8 lg:grid-cols-5">
          <ol className="relative space-y-5 border-l-2 border-dashed border-[#e3b9c3] pl-6 lg:col-span-3">
            {t.redeemSteps.map((step, i) => (
              <li key={step.title} className="relative">
                <span className="absolute -left-[37px] flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-bold text-[#8a1538] ring-2 ring-[#8a1538]">
                  {isBn ? (i + 1).toLocaleString("bn-BD") : i + 1}
                </span>
                <h3 className="font-semibold text-gray-900">
                  {fill(step.title)}
                </h3>
                <p className="mt-0.5 text-sm text-gray-600">
                  {fill(step.text)}
                </p>
              </li>
            ))}
          </ol>

          <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2">
            <p className="font-semibold text-gray-900">{t.progressTitle}</p>
            <div className="mt-5 h-3 rounded-full bg-gray-100">
              <div className="h-3 w-3/4 rounded-full bg-gradient-to-r from-[#e3b9c3] via-[#bf1741] to-[#8a1538]" />
            </div>
            <div className="mt-2 flex justify-between text-xs text-gray-500">
              {t.progressMarks.map((mark, i) => (
                <span
                  key={mark}
                  className={i === 2 ? "font-semibold text-[#8a1538]" : ""}
                >
                  {mark}
                </span>
              ))}
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-2xl bg-[#fbeff2] p-4">
                <p className="text-2xl font-extrabold text-[#8a1538]">
                  {isBn ? "১" : "1"}
                </p>
                <p className="text-xs text-gray-600">{t.points}</p>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-4">
                <p className="text-2xl font-extrabold text-emerald-600">
                  {isBn ? "৳১" : "৳1"}
                </p>
                <p className="text-xs text-gray-600">{isBn ? "ছাড়" : "off"}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------- Rules ------------------------------ */}
      <section className="bg-[#2c1017] py-14 text-white md:py-20">
        <div className="mx-auto max-w-5xl px-4 md:px-8">
          <h2 className="text-center text-2xl font-bold md:text-3xl">
            {t.rulesTitle}
          </h2>
          <ul className="mt-8 grid gap-3 md:grid-cols-2">
            {t.rules.map((rule) => (
              <li
                key={rule}
                className="flex items-start gap-3 rounded-2xl bg-white/[0.05] p-4 ring-1 ring-white/10"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8a1538] text-xs">
                  <FiCheck />
                </span>
                <span className="text-sm text-[#e6cdd3]">{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* -------------------------------- FAQ ------------------------------- */}
      <section className="mx-auto max-w-3xl px-4 py-14 md:px-8 md:py-20">
        <SectionHeading title={t.faqTitle} />
        <div className="space-y-3">
          {t.faqs.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-2xl border border-gray-100 bg-white p-4 shadow-sm open:shadow-md"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold text-gray-900">
                {faq.q}
                <FiChevronDown className="shrink-0 text-gray-400 transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm text-gray-600">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* -------------------------------- CTA ------------------------------- */}
      <section className="px-4 pb-16 md:px-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-5 rounded-3xl bg-gradient-to-r from-[#8a1538] to-[#d1785c] px-6 py-10 text-center text-white shadow-xl md:flex-row md:justify-between md:text-left">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">{t.ctaTitle}</h2>
            <p className="text-white/85 mt-1">{t.ctaText}</p>
          </div>
          <div className="flex shrink-0 flex-wrap justify-center gap-3">
            <Link
              href={
                isLoggedIn
                  ? ROUTES.DASHBOARD.WALLET
                  : ROUTES.REGISTER(PAGE_PATH)
              }
              className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#6b1030] shadow transition hover:bg-[#fbeff2]"
            >
              {isLoggedIn ? t.ctaButtonLoggedIn : t.ctaButtonGuest}
            </Link>
            <Link
              href={ROUTES.PRODUCTS.HOME}
              className="bg-white/15 rounded-xl px-5 py-3 text-sm font-bold text-white ring-1 ring-white/40 transition hover:bg-white/25"
            >
              {t.ctaShop}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ReferAndEarnOverview;
