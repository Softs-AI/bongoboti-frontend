"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import { useContext, useState } from "react";
import { LongArrow, MenuHeading, rise } from "./menuParts";

/**
 * The navbar's "Categories" panel: every category by name with a small photo,
 * beside one large photo that changes to the category pointed at.
 */
export const CategoryMegaMenu = ({
  onNavigate,
}: {
  onNavigate: () => void;
}) => {
  const { categories, isCategoriesLoading }: ContextDataType =
    useContext(LocalDataContext);

  /** Categories pointed at so far; only their large photos are loaded. */
  const [visited, setVisited] = useState<string[]>([]);
  /** The one whose large photo has arrived and is on show. */
  const [loaded, setLoaded] = useState<string[]>([]);

  const list = categories ?? [];
  const first = list[0]?._id;
  const stack = visited.length || !first ? visited : [first];
  // The newest photo that is ready stays up until the next one arrives.
  const front = stack.filter((id) => loaded.includes(id)).at(-1);
  const active = list.find((c) => c._id === stack.at(-1));

  const point = (id: string) =>
    setVisited((ids) => [
      ...(ids.length || !first ? ids : [first]).filter((v) => v !== id),
      id,
    ]);

  return (
    <div>
      <div
        className="menu-rise flex items-center justify-between gap-4"
        style={rise(0)}
      >
        <MenuHeading>Shop by category</MenuHeading>
        <Link
          href={ROUTES.CATEGORIES}
          onClick={onNavigate}
          className="menu-arrow-host inline-flex shrink-0 items-center gap-2.5 text-[15px] font-medium text-[#7a1232]"
        >
          View all categories
          <LongArrow />
        </Link>
      </div>

      {isCategoriesLoading ? (
        <div className="mt-5 grid grid-cols-3 gap-x-6 gap-y-3">
          {Array.from({ length: 12 }).map((_, index) => (
            <div
              key={index}
              className="h-[68px] animate-pulse rounded-xl bg-[#fbf4f5]"
            />
          ))}
        </div>
      ) : list.length ? (
        <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_220px] xl:grid-cols-[1fr_320px] xl:gap-10">
          <ul className="m-0 grid list-none auto-rows-min grid-cols-3 gap-x-1 gap-y-1 p-0 xl:gap-x-4">
            {list.map((category, index) => {
              const photo = category.imageUrl;
              return (
                <li
                  key={category._id}
                  className="menu-rise m-0"
                  style={rise(1 + Math.floor(index / 3))}
                >
                  <Link
                    href={ROUTES.PRODUCTS.CATEGORY(category.slug)}
                    onClick={onNavigate}
                    onMouseEnter={() => point(category._id)}
                    onFocus={() => point(category._id)}
                    className="category-row"
                    data-active={category._id === active?._id || undefined}
                  >
                    <span className="category-row__photo">
                      {photo ? (
                        <Image
                          src={generateProductImage(photo)}
                          alt=""
                          fill
                          sizes="56px"
                          className="object-cover object-[50%_20%]"
                        />
                      ) : null}
                    </span>
                    <span
                      className={`${displayFont.className} min-w-0 flex-1 truncate text-base font-semibold xl:text-[17px]`}
                    >
                      {category.name}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div
            className="menu-rise relative hidden min-h-[380px] overflow-hidden rounded-2xl bg-[#5f0e27] lg:block"
            style={rise(3)}
            aria-hidden
          >
            {stack.map((id) => {
              const photo = list.find((c) => c._id === id)?.imageUrl;
              return photo ? (
                <Image
                  key={id}
                  src={generateProductImage(photo)}
                  alt=""
                  fill
                  sizes="320px"
                  onLoad={() =>
                    setLoaded((ids) => (ids.includes(id) ? ids : [...ids, id]))
                  }
                  className={`category-preview object-cover object-[50%_25%] ${
                    id === front ? "is-front" : ""
                  }`}
                />
              ) : null;
            })}
            <span className="from-[#2a0611]/85 absolute inset-x-0 bottom-0 bg-gradient-to-t to-transparent px-5 pb-5 pt-16">
              <span
                key={active?._id}
                className={`${displayFont.className} menu-rise block text-[24px] font-semibold leading-tight text-white`}
              >
                {active?.name}
              </span>
            </span>
          </div>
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
