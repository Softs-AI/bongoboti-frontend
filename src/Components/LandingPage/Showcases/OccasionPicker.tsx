"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ROUTES } from "@/Routes";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import SectionHeader from "./SectionHeader";
import { RingLink, SareePrice, ShowcaseSaree } from "./shared";

export interface OccasionChoice {
  _id: string;
  name: string;
  brief?: string;
  /** The page listing this value's sarees. */
  href: string;
  sarees: ShowcaseSaree[];
}

/**
 * "What is the occasion?": pointing at or tapping an occasion shows sarees for
 * it. An occasion's photos are only requested once it has been looked at.
 */
const OccasionPicker = ({
  title,
  occasions,
}: {
  title: string;
  occasions: OccasionChoice[];
}) => {
  const headingId = useId();
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState([0]);
  if (!occasions.length) return null;

  const choose = (index: number) => {
    setActive(index);
    setSeen((list) => (list.includes(index) ? list : [...list, index]));
  };
  const current = occasions[active];
  const link = {
    href: current.href,
    label: `See ${current.name} sarees`,
  };

  return (
    <section
      aria-labelledby={headingId}
      className="bg-[#fbf4f5] py-10 lg:py-14"
    >
      <div className="px-4 sm:px-6 lg:px-10 xl:px-16">
        <SectionHeader
          id={headingId}
          title={title}
          text={current.brief}
          // Two lines on a phone, so the names below stay put.
          textClassName="max-sm:min-h-[3.25em]"
          link={{ ...link, wideOnly: true }}
        />
      </div>

      <div className="mt-4 lg:mx-10 lg:mt-6 lg:border-b lg:border-[#e6c8d0] xl:mx-16">
        <ul className="m-0 flex list-none gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:px-6 lg:-mb-px lg:gap-10 lg:p-0 xl:gap-14 [&::-webkit-scrollbar]:hidden">
          {occasions.map((occasion, index) => {
            const on = index === active;
            return (
              <li key={occasion._id} className="m-0 shrink-0">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => choose(index)}
                  onMouseEnter={() => choose(index)}
                  className={`${displayFont.className} relative min-h-[44px] whitespace-nowrap rounded-full border px-5 text-lg font-medium transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#8a1538] lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:pb-4 lg:pt-2 lg:text-[clamp(20px,1.6vw,28px)] lg:hover:text-[#5f0e27] ${
                    on
                      ? "border-[#5f0e27] bg-[#5f0e27] text-[#f3d9a4] lg:text-[#5f0e27]"
                      : "border-[#e2c3cb] bg-white text-[#5f0e27] lg:text-[#80606a]"
                  }`}
                >
                  {occasion.name}
                  {/* A gold thread drawn under the chosen one. */}
                  <span
                    aria-hidden
                    className={`absolute inset-x-0 bottom-0 hidden h-[3px] origin-left bg-[linear-gradient(to_right,#c9973f,#e3bd7c)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:block ${
                      on ? "" : "scale-x-0"
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-5 grid lg:mt-8">
        {occasions.map((occasion, index) =>
          seen.includes(index) ? (
            <ul
              key={occasion._id}
              aria-label={`${occasion.name} sarees`}
              className={`m-0 flex min-w-0 snap-x scroll-px-4 list-none gap-3 overflow-x-auto px-4 transition-[opacity,visibility] duration-500 [scrollbar-width:none] [grid-area:1/1] sm:scroll-px-6 sm:gap-5 sm:px-6 lg:grid lg:grid-cols-4 lg:gap-x-6 lg:overflow-visible lg:px-10 xl:gap-x-8 xl:px-16 [&::-webkit-scrollbar]:hidden ${
                index === active ? "" : "invisible opacity-0"
              }`}
            >
              {occasion.sarees.map((saree) => (
                <li
                  key={saree._id}
                  className="m-0 w-[62vw] max-w-[300px] shrink-0 snap-start lg:w-auto lg:max-w-none"
                >
                  <Link
                    href={ROUTES.PRODUCTS.VIEW(saree.slug)}
                    className="group block rounded-2xl text-[#8a1538] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a1538]"
                  >
                    <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-[#f3dfe4]">
                      <Image
                        src={generateProductImage(saree.mainImageUrl)}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 23vw, 300px"
                        className="object-cover transition-transform duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.04]"
                      />
                    </span>
                    <span
                      className={`${displayFont.className} mb-1 mt-3 block text-[17px] font-medium leading-snug text-[#2b1016] [text-wrap:balance] lg:mt-4 lg:text-[clamp(19px,1.5vw,27px)]`}
                    >
                      {saree.name}
                    </span>
                    <SareePrice saree={saree} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : null,
        )}
      </div>

      <RingLink href={link.href} className="ml-4 mt-5 sm:hidden">
        {link.label}
      </RingLink>
    </section>
  );
};

export default OccasionPicker;
