"use client";

import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import type { SingleBrand } from "@/services/bannerBrandCategoryServices";
import Link from "next/link";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { FiSearch, FiX } from "react-icons/fi";

/**
 * The navbar's Brands dropdown: an A–Z directory with a search box.
 *
 * Brands are grouped by first letter and the groups flow down newspaper-style
 * columns, so on a desktop screen all 180+ brands fit without scrolling. Phones
 * get two columns, which do scroll, so they keep the A–Z jump bar.
 */

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const OTHER = "#";

/** Brand names arrive with stray spaces and curly apostrophes (" Dr.Melaxin",
 * "A’PIEU"), so both display and comparison work from a cleaned copy. */
const cleanName = (name: string) => name.replace(/\s+/g, " ").trim();

/** For matching only: no case, accents, spaces or punctuation, so "axisy"
 * finds "Axis-y" and "apieu" finds "A’PIEU". */
const searchKey = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9ঀ-৿]/g, "");

/** The section a brand is filed under: its first letter, or "#" for brands
 * starting with a digit or symbol ("3W Clinic"). */
const groupOf = (name: string) => {
  const first = searchKey(name).charAt(0).toUpperCase();
  return LETTERS.includes(first) ? first : OTHER;
};

type BrandEntry = { brand: SingleBrand; name: string; key: string };

const BrandsMenu = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { brands, isBrandsLoading }: ContextDataType =
    useContext(LocalDataContext);
  const [query, setQuery] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Ready to type on desktop. Not on touch screens, where focusing would throw
  // the keyboard up over the menu the moment it opens.
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, []);

  const entries = useMemo<BrandEntry[]>(
    () =>
      (brands ?? [])
        .filter((brand) => brand?.name?.trim())
        .map((brand) => {
          const name = cleanName(brand.name);
          return { brand, name, key: searchKey(name) };
        })
        .sort((a, b) =>
          a.name.localeCompare(b.name, "en", { sensitivity: "base" }),
        ),
    [brands],
  );

  const needle = searchKey(query);
  const visible = needle
    ? entries.filter((entry) => entry.key.includes(needle))
    : entries;

  // Letters in order, "#" last — numbers read as an afterthought in a brand list.
  const groups = useMemo(() => {
    const map = new Map<string, BrandEntry[]>();
    visible.forEach((entry) => {
      const letter = groupOf(entry.name);
      map.set(letter, [...(map.get(letter) ?? []), entry]);
    });
    return [...LETTERS, OTHER]
      .filter((letter) => map.has(letter))
      .map((letter) => ({ letter, items: map.get(letter)! }));
  }, [visible]);

  const available = new Set(groups.map((group) => group.letter));

  const jumpTo = (letter: string) => {
    const container = scrollRef.current;
    const section = container?.querySelector<HTMLElement>(
      `[data-letter="${letter}"]`,
    );
    if (!container || !section) return;
    // Scrolls the list, not the page behind the dropdown. Measured from the
    // rendered boxes, which stays right inside a multi-column layout.
    const top =
      section.getBoundingClientRect().top -
      container.getBoundingClientRect().top +
      container.scrollTop;
    container.scrollTo({ top: Math.max(top - 8, 0), behavior: "smooth" });
  };

  return (
    // Capped to the space under the header; it only scrolls when that's
    // genuinely too short (phones, small laptop screens).
    <div className="mx-auto flex max-h-[calc(100vh-210px)] w-full max-w-[95vw] flex-col overflow-hidden rounded-2xl border border-[#e7cad1] bg-white shadow-2xl">
      {/* ------------------------------ header ------------------------------ */}
      <div className="border-b border-[#efdce1] px-4 py-3 md:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#6b1030] md:text-xl">
              Shop by Brand
            </h3>
            <p className="text-[11px] text-gray-500 md:text-xs">
              {isBrandsLoading
                ? "Loading brands…"
                : `${entries.length} brands, A to Z`}
            </p>
          </div>

          <div className="flex w-full items-center gap-3 sm:w-auto">
            <label className="relative flex-1 sm:w-72 sm:flex-none">
              <span className="sr-only">Search brands</span>
              <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search brands"
                autoComplete="off"
                className="w-full rounded-full border border-[#e7cad1] bg-[#fcf7f8] py-2 pl-9 pr-9 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#8a1538] focus:bg-white focus:ring-2 focus:ring-[#8a1538]/15 [&::-webkit-search-cancel-button]:hidden"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                >
                  <FiX className="text-sm" />
                </button>
              ) : null}
            </label>
            <Link
              href={ROUTES.BRANDS.HOME}
              onClick={onNavigate}
              className="hidden shrink-0 text-xs font-medium text-[#8a1538] transition hover:underline sm:block md:text-sm"
            >
              View all →
            </Link>
          </div>
        </div>

        {/* A–Z jump bar, for phones only: desktop shows every letter at
            once. Hidden while searching, when results are short anyway. */}
        {!needle ? (
          <nav
            aria-label="Jump to letter"
            className="hide-scrollbar -mx-1 mt-3 flex gap-0.5 overflow-x-auto md:hidden"
          >
            {[...LETTERS, OTHER].map((letter) => {
              const enabled = available.has(letter);
              return (
                <button
                  key={letter}
                  type="button"
                  disabled={!enabled}
                  onClick={() => jumpTo(letter)}
                  aria-label={
                    letter === OTHER
                      ? "Brands starting with a number"
                      : `Brands starting with ${letter}`
                  }
                  className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-md text-xs font-semibold text-[#6b1030] transition enabled:hover:bg-[#fbeff2] disabled:cursor-default disabled:text-gray-300"
                >
                  {letter}
                </button>
              );
            })}
          </nav>
        ) : null}
      </div>

      {/* ------------------------------- list ------------------------------- */}
      <div ref={scrollRef} className="relative overflow-y-auto px-4 py-3 md:px-5">
        {isBrandsLoading ? (
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: 24 }).map((_, index) => (
              <div
                key={index}
                className="h-7 animate-pulse rounded-full bg-gray-100"
                style={{ width: `${64 + ((index * 37) % 60)}px` }}
              />
            ))}
          </div>
        ) : groups.length ? (
          // Letter groups flow down the columns and never split across two.
          <div className="columns-2 gap-x-5 sm:columns-3 md:columns-5 lg:columns-7 xl:columns-9 [column-rule:1px_solid_#f3e2e6]">
            {groups.map(({ letter, items }) => (
              <section
                key={letter}
                data-letter={letter}
                aria-label={
                  letter === OTHER ? "Brands starting with a number" : letter
                }
                className="mb-2.5 break-inside-avoid"
              >
                <div className="mb-1 flex items-baseline justify-between border-b border-[#efdce1] pb-0.5">
                  <span className="text-sm font-bold text-[#8a1538]">
                    {letter}
                  </span>
                  <span className="text-[10px] font-medium text-gray-400">
                    {items.length}
                  </span>
                </div>
                {/* The site's global stylesheet bullets and indents every
                    list, so this one opts out explicitly. */}
                <ul className="m-0 list-none p-0">
                  {items.map(({ brand, name }) => (
                    <li key={brand._id} className="m-0">
                      <Link
                        href={ROUTES.BRANDS.VIEW(brand.slug)}
                        onClick={onNavigate}
                        title={name}
                        className="-mx-1 block truncate rounded px-1 py-px text-xs leading-4 text-gray-700 transition-colors hover:bg-[#fbeff2] hover:text-[#6b1030]"
                      >
                        {name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center">
            <p className="text-sm text-gray-600">
              No brand matches &ldquo;{query.trim()}&rdquo;.
            </p>
            <Link
              href={ROUTES.SEARCH(query.trim())}
              onClick={onNavigate}
              className="mt-2 inline-block text-xs font-medium text-[#8a1538] hover:underline md:text-sm"
            >
              Search all products for &ldquo;{query.trim()}&rdquo; →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default BrandsMenu;
