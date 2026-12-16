"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import Image from "next/image";
import Link from "next/link";
import { useContext } from "react";

/**
 * The catalogue laid out as an icon grid, one tile per category.
 *
 * Categories are already loaded eagerly by the layout context, so opening this
 * costs nothing — the skeleton only shows on a cold first paint.
 */
export const CategoryMegaMenu = ({ onNavigate }: { onNavigate: () => void }) => {
  const { categories, isCategoriesLoading }: ContextDataType =
    useContext(LocalDataContext);

  const gridClass =
    "grid grid-cols-3 gap-1 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10";

  return (
    <div className="mx-auto max-h-[75vh] w-full max-w-[95vw] overflow-y-auto rounded-2xl border border-[#e7cad1] bg-white p-4 shadow-2xl md:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-[#6b1030] md:text-xl">
          Shop by Category
        </h3>
        <Link
          href={ROUTES.CATEGORIES}
          onClick={onNavigate}
          className="shrink-0 text-xs font-medium text-[#8a1538] transition hover:underline md:text-sm"
        >
          View all →
        </Link>
      </div>

      {isCategoriesLoading ? (
        <div className={gridClass}>
          {Array.from({ length: 20 }).map((_, index) => (
            <div
              key={index}
              className="flex animate-pulse flex-col items-center gap-2 p-2"
            >
              <div className="h-14 w-14 rounded-full bg-gray-100" />
              <div className="h-2.5 w-12 rounded bg-gray-100" />
            </div>
          ))}
        </div>
      ) : categories?.length ? (
        <div className={gridClass}>
          {categories.map((category) => (
            <Link
              key={category._id}
              href={ROUTES.PRODUCTS.CATEGORY(category.slug)}
              onClick={onNavigate}
              title={category.name}
              className="group flex flex-col items-center gap-2 rounded-xl border border-transparent p-2 text-center transition hover:border-[#edcbd3] hover:bg-[#fbeff2]"
            >
              <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-[#f9f2f4] ring-1 ring-black/5 transition group-hover:ring-[#e7cad1]">
                {category.imageUrl ? (
                  <Image
                    src={generateProductImage(category.imageUrl)}
                    alt={category.name}
                    fill
                    sizes="56px"
                    className="object-contain p-1.5"
                  />
                ) : (
                  <span className="text-base font-semibold text-[#8a1538]">
                    {category.name?.[0]?.toUpperCase()}
                  </span>
                )}
              </div>
              <span className="line-clamp-2 text-[11px] font-medium leading-tight text-gray-700 transition group-hover:text-[#8a1538] md:text-xs">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="py-6 text-center text-sm text-gray-500">
          Categories are unavailable right now.
        </p>
      )}
    </div>
  );
};

export default CategoryMegaMenu;
