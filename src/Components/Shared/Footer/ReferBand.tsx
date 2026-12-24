"use client";
import { titleClass } from "@/Components/LandingPage/Showcases/titleClass";
import { ROUTES } from "@/Routes";
import { displayFont } from "@/utils/displayFont";
import Lively from "@/Components/ReusableComponents/Lively";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import { LongArrow } from "../LowerNavbar/menuParts";

const REWARDS = [
  { who: "Your friend gets", what: "5% off" },
  { who: "You get", what: "5% in points" },
];

/** The "Refer & Earn" invitation that stands above the footer. */
const ReferBand = () => {
  const pathname = usePathname() ?? "";
  // It would only lead back to the same page, or away from paying.
  if (
    pathname.startsWith(ROUTES.REFER_AND_EARN) ||
    pathname.includes("checkout")
  ) {
    return null;
  }

  return (
    <Lively
      as="section"
      aria-labelledby="refer-heading"
      className="bg-white px-4 py-7 sm:px-6 lg:px-10 lg:py-10 xl:px-16"
    >
      <div className="overflow-hidden rounded-2xl border border-solid border-[#d9b26a] bg-[linear-gradient(115deg,#fbeef1,#efd0d8)] shadow-[0_26px_50px_-34px_rgba(95,14,39,0.6)] md:grid md:grid-cols-[5fr_7fr]">
        <div className="relative aspect-[4/3] overflow-hidden md:aspect-auto">
          <Image
            src="/video/saree-models-desktop-v3.webp"
            alt=""
            fill
            sizes="(min-width: 768px) 1200px, 180vw"
            className="refer-photo origin-[42%_60%] object-cover object-[42%_50%]"
          />
        </div>

        <div className="px-5 py-6 sm:px-8 md:py-8 lg:px-12 lg:py-10 xl:px-14">
          <h2
            id="refer-heading"
            className={`${titleClass} lively-rise text-[#5f0e27]`}
          >
            Refer &amp; Earn
          </h2>
          <p
            lang="bn"
            style={{ "--i": 1 } as CSSProperties}
            className="lively-rise m-0 mt-1 text-[21px] font-medium leading-relaxed text-[#8a1538] lg:text-[28px]"
          >
            রেফার করে আয় করুন
          </p>

          <dl className="refer-rewards m-0 mt-4 grid grid-cols-2 py-4 lg:mt-5 lg:py-5">
            {REWARDS.map(({ who, what }, index) => (
              <div
                key={who}
                style={{ "--i": index + 2 } as CSSProperties}
                className={
                  index
                    ? "lively-rise border-0 border-l border-solid border-[#d9b26a] pl-4 lg:pl-9"
                    : "lively-rise pr-3"
                }
              >
                <dt className="text-base font-normal text-[#4a3d41] lg:text-lg">
                  {who}
                </dt>
                <dd
                  className={`${displayFont.className} refer-prize m-0 mt-1 text-[23px] sm:text-[27px] font-semibold leading-tight lg:text-[clamp(34px,3vw,50px)]`}
                >
                  {what}
                </dd>
              </div>
            ))}
          </dl>

          <div className="lively-rise" style={{ "--i": 4 } as CSSProperties}>
            <Link
              href={ROUTES.REFER_AND_EARN}
              className="refer-cta gold-sheen menu-arrow-host mt-5 inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full bg-[#5f0e27] px-8 text-[17px] font-semibold text-white transition-colors hover:bg-[#8a1538] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a1538] max-sm:w-full lg:mt-6 lg:text-lg"
            >
              Refer a friend
              <LongArrow />
            </Link>
          </div>
        </div>
      </div>
    </Lively>
  );
};

export default ReferBand;
