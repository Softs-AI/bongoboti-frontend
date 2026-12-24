"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ROUTES } from "@/Routes";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { RingLink, SareePrice, ShowcaseSaree } from "./shared";
import { titleClass } from "./titleClass";

export interface OccasionChoice {
  _id: string;
  name: string;
  brief?: string;
  /** The page listing this value's sarees. */
  href: string;
  sarees: ShowcaseSaree[];
}

/**
 * Pointing at or tapping a value shows sarees for it. A value's photos are only requested once it has been looked at.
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

  return (
    <section
      aria-labelledby={headingId}
      className="bg-[#fbf4f5] py-10 lg:py-16"
    >
      <div className="grid gap-x-10 lg:grid-cols-[minmax(300px,0.8fr)_2fr] lg:px-10 xl:gap-x-16 xl:px-16">
        <div className="min-w-0">
          <h2
            id={headingId}
            className={`${titleClass} px-4 text-[#5f0e27] sm:px-6 lg:px-0`}
          >
            {title}
          </h2>
          <ul className="m-0 mt-5 flex list-none gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:px-6 lg:mt-7 lg:block lg:overflow-visible lg:p-0 [&::-webkit-scrollbar]:hidden">
            {occasions.map((occasion, index) => {
              const on = index === active;
              return (
                <li
                  key={occasion._id}
                  className="m-0 shrink-0 lg:border-t lg:border-[#ecd3d9] lg:last:border-b"
                >
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => choose(index)}
                    onMouseEnter={() => choose(index)}
                    className={`${displayFont.className} relative min-h-[44px] whitespace-nowrap rounded-full border px-5 text-lg font-medium transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a1538] lg:block lg:w-full lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:py-[0.42em] lg:text-left lg:text-[clamp(24px,2vw,34px)] lg:leading-tight ${
                      on
                        ? "border-[#5f0e27] bg-[#5f0e27] text-[#f3d9a4] lg:text-[#5f0e27]"
                        : "border-[#e2c3cb] bg-white text-[#5f0e27] lg:text-[#94707a]"
                    }`}
                  >
                    {occasion.name}
                    {/* A gold thread drawn under the chosen one. */}
                    <span
                      aria-hidden
                      className={`absolute inset-x-0 -bottom-px hidden h-[2px] origin-left bg-[linear-gradient(to_right,#c9973f,#f3d9a4)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:block ${
                        on ? "" : "scale-x-0"
                      }`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-6 min-w-0 lg:mt-0 lg:flex lg:flex-col lg:justify-between">
          <div className="grid">
            {occasions.map((occasion, index) =>
              seen.includes(index) ? (
                <ul
                  key={occasion._id}
                  aria-label={`${occasion.name} sarees`}
                  className={`m-0 flex min-w-0 snap-x scroll-px-4 list-none gap-3 overflow-x-auto px-4 transition-[opacity,visibility] duration-500 [scrollbar-width:none] [grid-area:1/1] sm:scroll-px-6 sm:gap-5 sm:px-6 lg:grid lg:grid-cols-3 lg:overflow-visible lg:p-0 [&::-webkit-scrollbar]:hidden ${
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
                        className="group block rounded-2xl text-[#5f0e27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a1538]"
                      >
                        <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-[#f3dfe4] lg:aspect-[3/4]">
                          <Image
                            src={generateProductImage(saree.mainImageUrl)}
                            alt=""
                            fill
                            sizes="(min-width: 1024px) 22vw, 300px"
                            className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-105"
                          />
                        </span>
                        <span
                          className={`${displayFont.className} mb-1 mt-3 block text-[17px] font-medium leading-snug text-[#2b1016] lg:text-xl`}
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
          <div className="mt-5 flex flex-col items-start justify-between gap-x-8 gap-y-2 px-4 sm:flex-row sm:items-center sm:px-6 lg:mt-7 lg:px-0">
            <p className="m-0 text-base text-[#4a3d41] lg:text-lg">
              {current.brief}
            </p>
            <RingLink
              href={current.href}
              className="shrink-0"
            >
              See {current.name} sarees
            </RingLink>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OccasionPicker;
