"use client";

import TitleViewer from "@/Components/ReusableComponents/TitleViewer/TitleViewer";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import Image from "next/image";
import Link from "next/link";
import { useContext, useMemo, useRef } from "react";
import { FiArrowRight, FiChevronLeft, FiChevronRight } from "react-icons/fi";

/**
 * "Shop by Occasion" on the homepage: one picture card per admin-managed
 * occasion (wedding, Eid, Puja, party, daily wear), linking to the products
 * filtered by it.
 *
 * Reads the list the layout already loads for the navbar's Sarees menu, so the
 * section costs no extra request. It is a horizontal snap scroller rather than
 * a grid because the admin can add or remove occasions, and any count fits a
 * row without leaving a ragged last line. An "All ..." entry, if one exists,
 * goes last: it is the least specific way in.
 */
const ShopByOccasion = () => {
  const { occasions, isOccasionsLoading }: ContextDataType =
    useContext(LocalDataContext);
  const scroller = useRef<HTMLUListElement>(null);

  const types = useMemo(() => {
    const list = (occasions ?? []).filter((type) => type?.name?.trim());
    const isAll = (name: string) => /^all\b/i.test(name.trim());
    return [
      ...list.filter((type) => !isAll(type.name)),
      ...list.filter((type) => isAll(type.name)),
    ];
  }, [occasions]);

  const scrollBy = (direction: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  if (!isOccasionsLoading && !types.length) return null;

  return (
    <section>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          <TitleViewer
            titleOne="Shop by"
            titleTwo="Occasion"
            seeAllButton={false}
          />
        </div>
        <div className="hidden shrink-0 gap-2 pb-8 md:flex">
          <ArrowButton label="Previous occasions" onClick={() => scrollBy(-1)}>
            <FiChevronLeft />
          </ArrowButton>
          <ArrowButton label="More occasions" onClick={() => scrollBy(1)}>
            <FiChevronRight />
          </ArrowButton>
        </div>
      </div>
      <p className="-mt-2 mb-4 text-sm text-gray-500 md:-mt-5 md:mb-6 md:text-base">
        Wedding, Eid, Puja or every day: start with the occasion and see the sarees that suit it.
      </p>

      <ul
        ref={scroller}
        className="m-0 flex list-none snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth p-0 pb-3 pt-1 [scrollbar-width:none] md:gap-5 [&::-webkit-scrollbar]:hidden"
      >
        {isOccasionsLoading
          ? Array.from({ length: 6 }).map((_, i) => (
              <li
                key={i}
                className="m-0 aspect-[4/5] w-[42%] shrink-0 animate-pulse rounded-3xl bg-[#f1e0e4] sm:w-[30%] md:w-[22%] lg:w-[17%]"
              />
            ))
          : types.map((type) => (
              <li
                key={type._id}
                className="m-0 w-[42%] shrink-0 snap-start sm:w-[30%] md:w-[22%] lg:w-[17%]"
              >
                <Link
                  href={ROUTES.PRODUCTS.OCCASION(
                    encodeURIComponent(type.name),
                  )}
                  className="group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-[#f5e4e8] shadow-[0_6px_20px_-8px_rgba(107, 16, 48,0.35)] ring-1 ring-[#e8cbd2] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_-10px_rgba(107, 16, 48,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b1030]"
                >
                  {type.imageUrl ? (
                    <Image
                      src={generateProductImage(type.imageUrl)}
                      alt={`${type.name} sarees`}
                      fill
                      sizes="(min-width: 1024px) 17vw, (min-width: 768px) 22vw, (min-width: 640px) 30vw, 42vw"
                      className="object-cover transition duration-700 ease-out group-hover:scale-110"
                    />
                  ) : null}

                  {/* Legibility scrim, darker at the bottom where the text sits. */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#200f13]/85 via-[#200f13]/20 to-transparent"
                  />

                  <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-3 md:p-4">
                    <span className="text-base font-bold leading-tight text-white drop-shadow md:text-lg">
                      {type.name}
                    </span>
                    {type.brief ? (
                      <span className="line-clamp-2 text-[11px] leading-snug text-white/80 md:text-xs">
                        {type.brief}
                      </span>
                    ) : null}
                    <span className="mt-1 inline-flex w-fit items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#6b1030] transition group-hover:bg-[#6b1030] group-hover:text-white md:text-xs">
                      Shop now
                      <FiArrowRight className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
      </ul>
    </section>
  );
};

const ArrowButton = ({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#9c2543] bg-white text-lg text-[#6b1030] transition hover:bg-[#6b1030] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b1030] focus-visible:ring-offset-2"
  >
    {children}
  </button>
);

export default ShopByOccasion;
