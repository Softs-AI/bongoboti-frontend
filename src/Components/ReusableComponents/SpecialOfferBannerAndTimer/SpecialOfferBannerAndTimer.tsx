import { SpecialOfferData } from "@/Components/LandingPage/LandingPageOverview/homePageContentTypes";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import {
  contentAlignmentClass,
  showsSeeAllAt,
  titleAnimationClass,
  titleColorStyle,
} from "@/Components/utils/offerStyles";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import SeeAllOfferButton from "./SeeAllOfferButton";

const SpecialOfferBannerAndTimer = ({
  specialOffer,
}: {
  specialOffer: SpecialOfferData;
}) => {
  const [timeLeft, setTimeLeft] = useState({
    days: "00",
    hours: "00",
    minutes: "00",
    seconds: "00",
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();

      // Set end of today (23:59:59.999)
      const endOfDay =
        new Date(specialOffer?.endTime ?? "") < now
          ? new Date()
          : new Date(specialOffer?.endTime ?? "");
      endOfDay.setHours(23, 59, 59, 999);

      const difference = endOfDay.getTime() - now.getTime();

      if (difference <= 0) {
        setTimeLeft({ days: "00", hours: "00", minutes: "00", seconds: "00" });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
      );
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({
        days: String(days).padStart(2, "0"),
        hours: String(hours).padStart(2, "0"),
        minutes: String(minutes).padStart(2, "0"),
        seconds: String(seconds).padStart(2, "0"),
      });
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(interval);
  }, []);

  // Both layouts below draw the same heading, so the admin's colour and
  // animation are resolved once.
  const titleClass = titleAnimationClass(specialOffer?.titleAnimation);
  const titleStyle = titleColorStyle(
    specialOffer?.titleColor,
    specialOffer?.titleAnimation,
  );
  // The banner-less layout's heading is burgundy, like the page's other titles,
  // unless the admin has picked a colour or the "shine" animation, which brings
  // its own gradient.
  const usesDefaultColor =
    !titleStyle && specialOffer?.titleAnimation !== "shine";

  const alignmentClass = contentAlignmentClass(specialOffer?.contentAlignment);
  const isCentered = specialOffer?.contentAlignment === "center";
  // "bottom" is drawn by SpecialOfferSection, under the products.
  const showSeeAllOnRight = showsSeeAllAt(specialOffer, "right");

  return (
    <div>
      {specialOffer?.bannerUrl ? (
        <>
          <div className="relative mb-8 overflow-hidden rounded-3xl">
            <Image
              src={generateProductImage(specialOffer?.bannerUrl ?? "")}
              alt="Special Offer Banner"
              height={400}
              width={1200}
              className="h-52 w-full object-cover sm:h-64 md:h-72"
            />

            {/* Gradient Overlay — the left-biased scrim only reads well behind
                left-aligned text, so centred text gets an even one. */}
            <div
              className={`absolute inset-0 ${
                isCentered
                  ? "bg-black/50"
                  : "bg-gradient-to-r from-black/70 via-black/40 to-transparent"
              }`}
            />

            {/* Text Overlay */}
            <div
              className={`absolute inset-0 flex flex-col justify-center px-6 sm:px-10 ${alignmentClass}`}
            >
              <h2
                className={`${displayFont.className} text-[28px] font-medium leading-tight text-white sm:text-4xl md:text-5xl ${titleClass}`}
                style={titleStyle}
              >
                {specialOffer?.title || "Special Offer"}
              </h2>
              <p className="mt-2 max-w-md text-sm text-gray-200 sm:text-base">
                {specialOffer?.description ??
                  "Grab your favorite products before the deal ends!"}
              </p>
              <div className="mt-4">
                {showSeeAllOnRight ? (
                  <SeeAllOfferButton slug={specialOffer?.slug} />
                ) : null}
              </div>
            </div>
          </div>
          {/* ⏳ Countdown */}
          {specialOffer?.endTime ? (
            <div className="mb-8 flex items-end justify-between md:items-start">
              <div className="flex flex-wrap items-center gap-4">
                <span className="text-sm font-semibold uppercase tracking-wider text-gray-500">
                  Ends In:
                </span>

                <div className="flex gap-3">
                  {/* Days */}
                  <div className="flex flex-col items-center rounded-xl bg-black px-4 py-3 text-white shadow-lg">
                    <span className="text-xs font-bold tracking-widest md:text-xl">
                      {timeLeft.days}
                    </span>
                    <span className="text-xs text-gray-400">DAYS</span>
                  </div>

                  {/* Hours */}
                  <div className="flex flex-col items-center rounded-xl bg-black px-4 py-3 text-white shadow-lg">
                    <span className="text-xs font-bold tracking-widest md:text-xl">
                      {timeLeft.hours}
                    </span>
                    <span className="text-xs text-gray-400">HRS</span>
                  </div>

                  {/* Minutes */}
                  <div className="flex flex-col items-center rounded-xl bg-black px-4 py-3 text-white shadow-lg">
                    <span className="text-xs font-bold tracking-widest md:text-xl">
                      {timeLeft.minutes}
                    </span>
                    <span className="text-xs text-gray-400">MINS</span>
                  </div>

                  {/* Seconds */}
                  <div className="flex flex-col items-center rounded-xl bg-black px-4 py-3 text-white shadow-lg">
                    <span className="text-xs font-bold tracking-widest md:text-xl">
                      {timeLeft.seconds}
                    </span>
                    <span className="text-xs text-gray-400">SECS</span>
                  </div>
                </div>
              </div>

              {showSeeAllOnRight ? (
                <SeeAllOfferButton slug={specialOffer?.slug} />
              ) : null}
            </div>
          ) : null}
        </>
      ) : (
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className={`flex min-w-0 flex-1 flex-col ${alignmentClass}`}>
            <h2
              className={`${displayFont.className} text-[25px] font-medium leading-tight tracking-[-0.01em] md:text-[32px] lg:text-[40px] ${
                usesDefaultColor ? "text-[#5f0e27]" : ""
              } ${titleClass}`}
              style={titleStyle}
            >
              {specialOffer?.title || "Special Offer"}
            </h2>
            {/* Was `max-w-md`, which broke even a short blurb onto three lines
                while the rest of the row sat empty. A wider cap still keeps a
                readable line length once an admin writes a long description. */}
            <p className="mt-2 max-w-3xl text-sm text-[#6b5a5f] sm:text-base">
              {specialOffer?.description ??
                "Grab your favorite products before the deal ends!"}
            </p>
          </div>
          {showSeeAllOnRight ? (
            <SeeAllOfferButton slug={specialOffer?.slug} className="shrink-0" />
          ) : null}
        </div>
      )}
    </div>
  );
};

export default SpecialOfferBannerAndTimer;
