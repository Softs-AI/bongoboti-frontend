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
    return { title: entry.label || "Extra Discount", detail: `${off} ${overMin}` };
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
const TimeUnit = ({ value, unit }: { value: number; unit: string }) => (
  <span className="inline-flex items-baseline">
    <span className="inline-block min-w-[2ch] text-right text-sm font-semibold tabular-nums text-white md:text-[15px]">
      <span key={value} className="countdown-digit">
        {pad(value)}
      </span>
    </span>
    <span className="ml-px text-xs text-[#e9cdb0]">{unit}</span>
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
      className={`offer-bar relative text-white ${isLive ? "bg-[#5f0e27]" : "bg-[#2c1118]"}`}
    >
      <div className="mx-auto flex max-w-screen-xl flex-col items-center justify-center gap-x-7 px-11 pb-[11px] pt-1.5 md:flex-row md:items-baseline md:pt-1">
        <p className="flex min-w-0 max-w-full items-baseline gap-2 whitespace-nowrap md:gap-2.5">
          <span
            className={`${displayFont.className} truncate text-[15px] font-semibold md:text-[17px]`}
          >
            {title}
          </span>
          <span className="shrink-0 text-[13px] text-[#f3d9a4] md:text-sm">{detail}</span>
        </p>

        <div className="flex shrink-0 items-baseline gap-x-4 whitespace-nowrap md:gap-x-7">
          <div
            className="flex items-baseline gap-2"
            title={`${isLive ? "Ends" : "Starts"} ${formatMoment(target)}`}
          >
            <span
              className={`text-[13px] max-[359px]:hidden ${finalHours ? "font-semibold text-[#f3d9a4]" : "text-white/80"}`}
            >
              {finalHours ? "Final hours" : isLive ? "Ends in" : "Starts in"}
            </span>
            <span className="flex items-baseline gap-1.5" role="timer" aria-live="off">
              {days > 0 && <TimeUnit value={days} unit="d" />}
              <TimeUnit value={hours} unit="h" />
              <TimeUnit value={minutes} unit="m" />
              <TimeUnit value={seconds} unit="s" />
            </span>
          </div>

          {isLive ? (
            <Link
              href="/offers"
              className="group py-1.5 text-[13px] font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f3d9a4] md:text-sm"
            >
              <span className="border-b border-[#d9b26a] pb-0.5 transition-colors group-hover:border-white">
                Shop now
              </span>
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
        className="absolute right-1 top-[calc(50%-3px)] z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-white/75 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f3d9a4] md:right-3"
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
