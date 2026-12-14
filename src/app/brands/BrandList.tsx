"use client";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleBrand } from "@/services/bannerBrandCategoryServices";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useContext, useMemo, useState } from "react";

const ALPHABETS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const getBrandLetter = (name?: string) => {
  if (!name) return "#";
  const firstChar = name.trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(firstChar) ? firstChar : "#";
};

const BrandListSkeleton = () => {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: 18 }).map((_, index) => (
        <div
          key={index}
          className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
        >
          <div className="mx-auto h-16 w-16 rounded-xl bg-slate-100" />
          <div className="mx-auto mt-4 h-3 w-20 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
};

const BrandList = () => {
  const { brands, isBrandsLoading }: ContextDataType =
    useContext(LocalDataContext);
  const [searchTerm, setSearchTerm] = useState("");

  const visibleBrands = useMemo(() => {
    const preparedBrands =
      brands?.filter(
        (singleBrand) =>
          singleBrand?.slug &&
          singleBrand?.slug !== "All" &&
          singleBrand?.name?.trim(),
      ) ?? [];

    if (!searchTerm.trim()) {
      return preparedBrands;
    }

    const normalizedSearch = searchTerm.toLowerCase();
    return preparedBrands.filter((singleBrand) =>
      singleBrand.name.toLowerCase().includes(normalizedSearch),
    );
  }, [brands, searchTerm]);

  const groupedBrands = useMemo(() => {
    const baseGrouping = ALPHABETS.reduce(
      (acc, letter) => ({ ...acc, [letter]: [] as SingleBrand[] }),
      {} as Record<string, SingleBrand[]>,
    );

    visibleBrands.forEach((singleBrand) => {
      const letter = getBrandLetter(singleBrand.name);
      if (!baseGrouping[letter]) {
        baseGrouping[letter] = [];
      }
      baseGrouping[letter].push(singleBrand);
    });

    Object.keys(baseGrouping).forEach((letter) => {
      baseGrouping[letter].sort((a, b) => a.name.localeCompare(b.name));
    });

    return baseGrouping;
  }, [visibleBrands]);

  const availableLetters = useMemo(
    () =>
      ALPHABETS.filter((letter) => (groupedBrands[letter] ?? []).length > 0),
    [groupedBrands],
  );

  const highlightedName = useCallback(
    (name: string) => {
      const trimmedTerm = searchTerm.trim();
      if (!trimmedTerm) return name;

      const lowerName = name.toLowerCase();
      const lowerTerm = trimmedTerm.toLowerCase();
      const index = lowerName.indexOf(lowerTerm);

      if (index === -1) return name;

      return (
        <>
          {name.slice(0, index)}
          <mark className="rounded bg-rose-100 px-0.5 text-rose-700">
            {name.slice(index, index + trimmedTerm.length)}
          </mark>
          {name.slice(index + trimmedTerm.length)}
        </>
      );
    },
    [searchTerm],
  );

  const scrollToLetter = useCallback((letter: string) => {
    const element = document.getElementById(`brands-letter-${letter}`);
    if (!element) return;
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="mt-2 w-full pb-12">
      <div className="space-y-4 border-b border-slate-200 bg-slate-50/95 py-4 backdrop-blur">
        <label htmlFor="brand-search" className="sr-only">
          Search brands
        </label>
        <input
          id="brand-search"
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search brands..."
          className="h-10 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-800 outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
        />

        <nav
          aria-label="Alphabetical brand navigation"
          className="overflow-x-auto pb-1"
        >
          <div className="flex min-w-max flex-wrap items-center justify-evenly gap-1">
            {ALPHABETS.map((letter) => {
              const isAvailable = availableLetters.includes(letter);
              return (
                <button
                  type="button"
                  key={letter}
                  onClick={() => scrollToLetter(letter)}
                  disabled={!isAvailable}
                  className={`h-8 w-8 rounded-full text-xs font-semibold transition ${
                    isAvailable
                      ? "bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-900 hover:text-white"
                      : "cursor-not-allowed bg-slate-100 text-slate-400"
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      <div className="mt-6 space-y-10">
        {isBrandsLoading ? (
          <BrandListSkeleton />
        ) : visibleBrands.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-600">
            No brands found
          </div>
        ) : (
          ALPHABETS.map((letter) => {
            const letterBrands = groupedBrands[letter] ?? [];
            if (!letterBrands.length) return null;

            return (
              <section
                id={`brands-letter-${letter}`}
                key={letter}
                aria-labelledby={`brands-heading-${letter}`}
                className="scroll-mt-36"
              >
                <h2
                  id={`brands-heading-${letter}`}
                  className="sticky top-[128px] z-10 mb-4 border-b border-slate-200 bg-slate-50/90 py-2 text-xl font-semibold text-slate-800 backdrop-blur"
                >
                  {letter}
                </h2>

                <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
                  {letterBrands.map((singleBrand: SingleBrand) => (
                    <Link
                      href={ROUTES.BRANDS.VIEW(singleBrand.slug)}
                      key={singleBrand.id}
                      className="group"
                    >
                      <article className="flex h-36 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:shadow-md">
                        {singleBrand.imageUrl ? (
                          <Image
                            height={88}
                            width={88}
                            loading="lazy"
                            src={generateProductImage(singleBrand.imageUrl)}
                            alt={`${singleBrand.name} logo`}
                            className="h-16 w-16 rounded-xl object-contain sm:h-20 sm:w-20"
                          />
                        ) : (
                          <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-slate-100 text-xs font-medium text-slate-500 sm:h-20 sm:w-20">
                            {singleBrand.name.charAt(0)}
                          </div>
                        )}

                        <p className="mt-3 line-clamp-2 text-xs font-medium text-slate-700 sm:text-sm">
                          {highlightedName(singleBrand.name)}
                        </p>
                      </article>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
};

export default BrandList;
