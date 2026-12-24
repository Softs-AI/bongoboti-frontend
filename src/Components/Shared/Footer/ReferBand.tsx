"use client";
import { titleClass } from "@/Components/LandingPage/Showcases/titleClass";
import { ROUTES } from "@/Routes";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
    <section
      aria-labelledby="refer-heading"
      className="bg-white px-4 py-7 sm:px-6 lg:px-10 lg:py-10 xl:px-16"
    >
      <div className="overflow-hidden rounded-2xl bg-[linear-gradient(115deg,#fbf4f5,#f3dfe4)] md:grid md:grid-cols-[5fr_7fr]">
        <div className="relative aspect-[4/3] overflow-hidden md:aspect-auto">
          <Image
            src="/video/saree-models-desktop-v3.webp"
            alt=""
            fill
            sizes="(min-width: 768px) 1200px, 180vw"
            className="object-cover object-[42%_50%]"
          />
        </div>

        <div className="px-5 py-6 sm:px-8 md:py-8 lg:px-12 lg:py-10 xl:px-14">
          <h2 id="refer-heading" className={`${titleClass} text-[#5f0e27]`}>
            Refer &amp; Earn
          </h2>
          <p
            lang="bn"
            className="m-0 mt-1 text-[21px] font-medium leading-relaxed text-[#8a1538] lg:text-[28px]"
          >
            রেফার করে আয় করুন
          </p>

          <dl className="m-0 mt-4 grid grid-cols-2 border-0 border-y border-solid border-[#d9b26a] py-4 lg:mt-5 lg:py-5">
            {REWARDS.map(({ who, what }, index) => (
              <div
                key={who}
                className={
                  index
                    ? "border-0 border-l border-solid border-[#d9b26a] pl-4 lg:pl-9"
                    : "pr-3"
                }
              >
                <dt className="text-base font-normal text-[#4a3d41] lg:text-lg">
                  {who}
                </dt>
                <dd
                  className={`${displayFont.className} m-0 mt-1 text-[25px] font-medium leading-tight text-[#5f0e27] lg:text-[clamp(30px,2.7vw,44px)]`}
                >
                  {what}
                </dd>
              </div>
            ))}
          </dl>

          <Link
            href={ROUTES.REFER_AND_EARN}
            className="menu-arrow-host mt-5 inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full bg-[#5f0e27] px-8 text-[17px] font-semibold text-white transition-colors hover:bg-[#8a1538] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a1538] max-sm:w-full lg:mt-6 lg:text-lg"
          >
            Refer a friend
            <LongArrow />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ReferBand;
