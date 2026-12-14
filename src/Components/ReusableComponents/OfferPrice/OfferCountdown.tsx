"use client";
import { useCountdown } from "@/hooks/useCountdown";
import { useOfferTimeline } from "@/hooks/useActiveOffers";
import { OfferTimelineEntry } from "@/utils/offerPricing";
import { useEffect, useState } from "react";
import { BsLightningChargeFill } from "react-icons/bs";
import Link from "next/link";
import { FiArrowRight, FiClock, FiX } from "react-icons/fi";

const TYPE_PRIORITY: OfferTimelineEntry["type"][] = [
  "flatDiscount",
  "cartDiscount",
  "freeDelivery",
];

/** The moment the countdown runs to: the end if live, the start if not. */
const countdownTarget = (entry: OfferTimelineEntry) =>
  entry.status === "live" ? entry.endsAt : entry.startsAt;

/**
 * The offer worth a countdown: a live offer with an end beats an upcoming
 * one; then flat discount, cart discount, free delivery.
 */
const pickEntry = (
  timeline: OfferTimelineEntry[],
  types: OfferTimelineEntry["type"][] = TYPE_PRIORITY,
) =>
  timeline
    .filter((entry) => types.includes(entry.type) && countdownTarget(entry))
    .sort(
      (a, b) =>
        Number(b.status === "live") - Number(a.status === "live") ||
        TYPE_PRIORITY.indexOf(a.type) - TYPE_PRIORITY.indexOf(b.type),
    )[0];

const taka = (amount = 0) => `৳${amount}`;

/** "11.11 Mega Sale · 10% OFF on everything" and the like. */
const describeOffer = (entry: OfferTimelineEntry) => {
  const off =
    entry.discountType === "PERCENT"
      ? `${entry.value}% OFF`
      : `${taka(entry.value)} OFF`;
  const overMin = entry.minCartAmount
    ? `orders over ${taka(entry.minCartAmount)}`
    : "every order";
  if (entry.type === "flatDiscount") {
    return {
      title: entry.label || "Flash Sale",
      detail:
        entry.discountType === "PERCENT"
          ? `${off} on everything`
          : `${off} on every item`,
    };
  }
  if (entry.type === "cartDiscount") {
    return { title: entry.label || "Extra Discount", detail: `${off} on ${overMin}` };
  }
  return { title: entry.label || "Free Delivery", detail: `Free delivery on ${overMin}` };
};

/** "Sun, 11 Nov · 11:59 PM", in Bangladesh time. */
const formatMoment = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso));

const pad = (value: number) => String(value).padStart(2, "0");

/** One "05h" unit. The number re-mounts on change to play its tick. */
const TimeBox = ({ value, unit, live }: { value: number; unit: string; live: boolean }) => (
  <span className="inline-flex items-baseline gap-[2px]">
    <span
      className={`inline-flex h-6 min-w-[1.6rem] items-center justify-center overflow-hidden rounded-md px-1 text-[13px] font-extrabold tabular-nums shadow-sm md:h-7 md:min-w-[2rem] md:text-sm ${
        live ? "bg-white text-red-700" : "bg-white/10 text-white ring-1 ring-inset ring-white/15"
      }`}
    >
      <span key={value} className="countdown-digit">
        {pad(value)}
      </span>
    </span>
    <span className={`text-[10px] font-semibold ${live ? "text-white/85" : "text-white/60"}`}>{unit}</span>
  </span>
);

/**
 * Strip at the top of the site counting down to the end of a running offer,
 * or to the start of an upcoming one. Can be closed for the visit.
 */
export const OfferCountdownBar = () => {
  const { timeline, clockOffsetMs, refetch } = useOfferTimeline();
  const entry = pickEntry(timeline);
  const target = entry ? countdownTarget(entry) : null;
  const { days, hours, minutes, seconds, isDone } = useCountdown(
    target,
    clockOffsetMs,
    refetch,
  );

  // Closing is remembered per offer run, so the next one shows again.
  const dismissKey = entry
    ? `offer_countdown_closed_${entry.type}_${entry.status}_${target}`
    : "";
  const [isDismissed, setIsDismissed] = useState(true);
  useEffect(() => {
    try {
      setIsDismissed(!!dismissKey && !!sessionStorage.getItem(dismissKey));
    } catch {
      setIsDismissed(false);
    }
  }, [dismissKey]);

  if (!entry || !target || isDone || isDismissed) return null;

  const isLive = entry.status === "live";
  const { title, detail } = describeOffer(entry);

  // Under 6 hours left on a live offer: say so.
  const finalHours = isLive && days === 0 && hours < 6;

  return (
    <div
      role="region"
      aria-label={`${title} countdown`}
      className={`relative overflow-hidden text-white ${
        isLive
          ? "offer-bar-live bg-gradient-to-r from-red-700 via-red-600 to-rose-600"
          : "bg-[#2c1118]"
      }`}
    >
      <div className="container relative mx-auto flex flex-col items-center justify-center gap-1.5 px-8 py-2 md:flex-row md:flex-nowrap md:gap-x-5 md:px-9">
        <p className="flex min-w-0 max-w-full items-center gap-2 whitespace-nowrap text-xs md:text-sm">
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
              isLive ? "bg-white/20 text-white ring-1 ring-inset ring-white/30" : "bg-white/10 text-[#e6c4cc]"
            }`}
          >
            {isLive ? (
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-yellow-300 opacity-90" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-yellow-300" />
              </span>
            ) : (
              <BsLightningChargeFill aria-hidden />
            )}
            {isLive ? "Live" : "Soon"}
          </span>
          <span className="truncate">
            <span className="font-extrabold">{title}</span>
            <span className={isLive ? "font-semibold text-yellow-200" : "text-[#e6c4cc]"}> · {detail}</span>
          </span>
        </p>

        <div className="flex shrink-0 flex-nowrap items-center gap-x-2.5 whitespace-nowrap md:gap-x-5">
        <div className="flex items-center gap-2" title={`${isLive ? "Ends" : "Starts"} ${formatMoment(target)}`}>
          {finalHours ? (
            <span className="animate-pulse rounded-full bg-yellow-300 px-2 py-0.5 max-[380px]:hidden text-[10px] font-extrabold uppercase tracking-wide text-red-800">
              <span className="md:hidden">Hurry</span>
              <span className="max-md:hidden">Final hours</span>
            </span>
          ) : (
            <span className={`text-[11px] font-semibold uppercase tracking-wide max-[380px]:hidden ${isLive ? "text-white/85" : "text-white/60"}`}>
              {isLive ? "Ends in" : "Starts in"}
            </span>
          )}
          <div className="flex items-center gap-1" aria-live="off">
            {days > 0 && <TimeBox value={days} unit="d" live={isLive} />}
            <TimeBox value={hours} unit="h" live={isLive} />
            <TimeBox value={minutes} unit="m" live={isLive} />
            <TimeBox value={seconds} unit="s" live={isLive} />
          </div>
        </div>

        {isLive ? (
          <Link
            href="/offers"
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-yellow-300 px-2.5 py-1 text-xs md:px-3 font-extrabold text-red-800 shadow-sm transition hover:bg-yellow-200 md:text-[13px]"
          >
            Shop now <FiArrowRight aria-hidden />
          </Link>
        ) : null}
        </div>
      </div>

      <button
        type="button"
        aria-label="Close offer countdown"
        onClick={() => {
          try {
            sessionStorage.setItem(dismissKey, "1");
          } catch {
            // Storage blocked: closing still works for this page.
          }
          setIsDismissed(true);
        }}
        className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full p-1 text-white/70 transition hover:bg-white/15 hover:text-white"
      >
        <FiX />
      </button>
    </div>
  );
};

/**
 * Compact countdown for the product page: when the flat offer ends, or
 * when an upcoming one starts.
 */
export const FlatOfferCountdownChip = ({ short = false }: { short?: boolean }) => {
  const { timeline, clockOffsetMs, refetch } = useOfferTimeline();
  const entry = pickEntry(timeline, ["flatDiscount"]);
  const target = entry ? countdownTarget(entry) : null;
  const { days, hours, minutes, seconds, isDone } = useCountdown(
    target,
    clockOffsetMs,
    refetch,
  );

  if (!entry || !target || isDone) return null;

  const isLive = entry.status === "live";
  const { title, detail } = describeOffer(entry);
  const time = `${days > 0 ? `${days}d ` : ""}${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-lg px-2.5 py-1 text-xs ${
        isLive ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-800"
      }`}
    >
      <FiClock className={isLive ? "animate-pulse" : ""} aria-hidden />
      <span className="font-semibold">
        {short
          ? isLive
            ? "Ends in"
            : "Starts in"
          : isLive
            ? `${title} ends in`
            : `${title} starts in`}
      </span>
      <span className="font-bold tabular-nums">
        {time}
      </span>
      {!isLive && !short && <span className="opacity-80">· {detail}</span>}
    </div>
  );
};
