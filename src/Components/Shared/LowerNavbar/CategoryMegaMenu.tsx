"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import { useContext } from "react";
import { FiArrowRight } from "react-icons/fi";
import { MenuHeading } from "./AttributeMenu";

/**
 * The navbar's "Categories" panel: one tall photo card per category, in a row
 * that wraps once there are more than six.
 *
 * Categories are loaded eagerly by the layout context, so opening this costs
 * nothing; the skeleton only shows on a cold first paint.
 */
export const CategoryMegaMenu = ({ onNavigate }: { onNavigate: () => void }) => {
  const { categories, isCategoriesLoading }: ContextDataType =
    useContext(LocalDataContext);

  const gridClass = "grid grid-cols-3 gap-4 md:grid-cols-5 xl:grid-cols-6";

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <MenuHeading>Shop by category</MenuHeading>
        </div>
        <Link
          href={ROUTES.CATEGORIES}
          onClick={onNavigate}
          className="group mb-4 inline-flex shrink-0 items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-600 transition hover:text-primary"
        >
          View all categories
          <FiArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
        </Link>
      </div>

      {isCategoriesLoading ? (
        <div className={gridClass}>
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="aspect-[3/4] rounded-xl bg-gray-100" />
              <div className="mt-3 h-3 w-2/3 rounded bg-gray-100" />
            </div>
          ))}
        </div>
      ) : categories?.length ? (
        <div className={`${gridClass} max-h-[62vh] overflow-y-auto`}>
          {categories.map((category) => (
            <Link
              key={category._id}
              href={ROUTES.PRODUCTS.CATEGORY(category.slug)}
              onClick={onNavigate}
              className="group block"
            >
              <span className="relative block aspect-[3/4] overflow-hidden rounded-xl bg-[#f6ecee]">
                {category.imageUrl ? (
                  <Image
                    src={generateProductImage(category.imageUrl)}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 200px, 160px"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                ) : (
                  <span
                    className={`${displayFont.className} absolute inset-0 flex items-center justify-center text-5xl text-primary/40`}
                  >
                    {category.name?.[0]?.toUpperCase()}
                  </span>
                )}
              </span>
              <span className="mt-3 flex items-center justify-between gap-2">
                <span
                  className={`${displayFont.className} truncate text-[17px] font-semibold text-[#200f13] transition group-hover:text-primary`}
                >
                  {category.name}
                </span>
                <FiArrowRight className="h-4 w-4 shrink-0 -translate-x-1 text-primary opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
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
