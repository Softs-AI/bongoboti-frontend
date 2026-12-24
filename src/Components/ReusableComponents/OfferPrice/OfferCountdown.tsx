"use client";
import { useCountdown } from "@/hooks/useCountdown";
import { useOfferTimeline } from "@/hooks/useActiveOffers";
import { OfferTimelineEntry } from "@/utils/offerPricing";
import { useEffect, useState } from "react";
import { displayFont } from "@/utils/displayFont";
import Link from "next/link";
import { FiClock, FiX } from "react-icons/fi";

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

/** "11.11 Mega Sale" + "10% off everything" and the like. */
const describeOffer = (entry: OfferTimelineEntry) => {
  const off =
    entry.discountType === "PERCENT"
      ? `${entry.value}% off`
      : `${taka(entry.value)} off`;
  const overMin = entry.minCartAmount
    ? `orders over ${taka(entry.minCartAmount)}`
    : "every order";
  if (entry.type === "flatDiscount") {
    return {
      title: entry.label || "Flash Sale",
      detail:
        entry.discountType === "PERCENT"
          ? `${off} everything`
          : `${off} every item`,
    };
  }
  if (entry.type === "cartDiscount") {
    return {
      title: entry.label || "Extra Discount",
      detail: `${off} ${overMin}`,
    };
  }
  return {
    title: entry.label || "Free Delivery",
    detail: `Free delivery on ${overMin}`,
  };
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

/** One "05 / Hours" unit. The number re-mounts on change to play its tick. */
const TimeUnit = ({ value, unit }: { value: number; unit: string }) => (
  <span className="offer-unit">
    <span className="text-[17px] font-semibold tabular-nums leading-5 text-white md:text-xl md:leading-6">
      <span key={value} className="countdown-digit">
        {pad(value)}
      </span>
    </span>
    <span className="text-[11px] leading-[14px] text-[#e9cdb0]">{unit}</span>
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

  const status = finalHours ? "Final hours" : isLive ? "Ends in" : "Starts in";

  return (
    <div
      role="region"
      aria-label={`${title} countdown`}
      className={`offer-bar relative text-white ${isLive ? "" : "offer-bar--soon"}`}
    >
      <div className="mx-auto flex max-w-screen-xl items-center justify-between gap-3 py-2 pl-4 pr-12 md:justify-center md:gap-9 md:px-14 lg:gap-14">
        <p className="m-0 min-w-0 lg:flex lg:items-baseline lg:gap-3">
          <span
            className={`${displayFont.className} block truncate text-[17px] font-semibold leading-6 lg:text-[22px] lg:leading-7`}
          >
            {title}
          </span>
          <span className="block truncate text-[13px] leading-[18px] text-[#f3d9a4] lg:shrink-0 lg:text-[15px]">
            {detail}
          </span>
        </p>

        <div
          className="flex shrink-0 items-center gap-3"
          title={`${isLive ? "Ends" : "Starts"} ${formatMoment(target)}`}
        >
          <span
            className={`text-sm max-md:sr-only ${finalHours ? "font-semibold text-[#f3d9a4]" : "text-white/80"}`}
          >
            {status}
          </span>
          <span className="flex" role="timer" aria-live="off">
            {days > 0 && (
              <TimeUnit value={days} unit={days === 1 ? "Day" : "Days"} />
            )}
            <TimeUnit value={hours} unit="Hrs" />
            <TimeUnit value={minutes} unit="Min" />
            <TimeUnit value={seconds} unit="Sec" />
          </span>
        </div>

        {/* On phones the whole strip is the link. */}
        {isLive ? (
          <Link href="/offers" className="offer-cta">
            <span className="max-md:sr-only">Shop now</span>
            <svg
              className="max-md:hidden"
              viewBox="0 0 16 10"
              width="16"
              height="10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M1 5h14" />
              <path d="m11 1 4 4-4 4" />
            </svg>
          </Link>
        ) : null}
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
        className="absolute right-1 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-white/75 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f3d9a4] md:right-3"
      >
        <FiX aria-hidden />
      </button>
    </div>
  );
};

/**
 * Compact countdown for the product page: when the flat offer ends, or
 * when an upcoming one starts.
 */
export const FlatOfferCountdownChip = ({
  short = false,
}: {
  short?: boolean;
}) => {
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
      className={`inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-full px-3 py-1 text-[13px] ${
        isLive ? "bg-[#f8ead0] text-[#6b1030]" : "bg-amber-50 text-amber-800"
      }`}
    >
      <FiClock aria-hidden />
      <span className="font-semibold">
        {short
          ? isLive
            ? "Ends in"
            : "Starts in"
          : isLive
            ? `${title} ends in`
            : `${title} starts in`}
      </span>
      {/* The seconds move on between the server render and hydration. */}
      <span className="font-bold tabular-nums" suppressHydrationWarning>
        {time}
      </span>
      {!isLive && !short && <span className="opacity-80">· {detail}</span>}
    </div>
  );
};
