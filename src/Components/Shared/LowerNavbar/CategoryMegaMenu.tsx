"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { useContext } from "react";
import {
  MENU_GRID,
  MenuFolds,
  MenuHeading,
  MenuList,
  MenuPromo,
  rise,
} from "./menuParts";

/** Categories shown as photos; the rest are listed by name. */
const FOLDS = 3;

/** The navbar's "Categories" panel. */
export const CategoryMegaMenu = ({
  onNavigate,
}: {
  onNavigate?: () => void;
}) => {
  const { categories, isCategoriesLoading }: ContextDataType =
    useContext(LocalDataContext);

  const list = categories ?? [];
  const folds = list.filter((c) => c.imageUrl).slice(0, FOLDS);
  const rest = list
    .filter((c) => !folds.includes(c))
    .map((c) => ({ label: c.name, href: ROUTES.PRODUCTS.CATEGORY(c.slug) }));
  const half = Math.ceil(rest.length / 2);

  return (
    <div className={MENU_GRID}>
      {folds.length ? (
        <MenuFolds
          title="Shop by category"
          items={folds.map((c) => ({
            label: c.name,
            href: ROUTES.PRODUCTS.CATEGORY(c.slug),
            photo: generateProductImage(c.imageUrl),
          }))}
          onNavigate={onNavigate}
        />
      ) : (
        <section>
          <MenuHeading>Shop by category</MenuHeading>
          {isCategoriesLoading ? (
            <div className="mt-4 h-[336px] animate-pulse rounded-2xl bg-[#fbf4f5]" />
          ) : (
            <p className="m-0 mt-4 text-[15px] text-[#4a3d41]">
              Categories are unavailable right now.
            </p>
          )}
        </section>
      )}

      <section className="lg:col-span-2">
        {rest.length ? (
          <>
            <div className="menu-rise" style={rise(1)}>
              <MenuHeading>More categories</MenuHeading>
            </div>
            <div className="grid grid-cols-2 gap-x-10">
              <MenuList
                start={2}
                items={rest.slice(0, half)}
                onNavigate={onNavigate}
              />
              <MenuList
                start={3}
                items={rest.slice(half)}
                onNavigate={onNavigate}
              />
            </div>
          </>
        ) : null}
      </section>

      <MenuPromo
        title="Find your saree"
        text="Every category, with its photo, on one page."
        photo={categories?.filter((c) => c.imageUrl)[0]?.imageUrl}
        main={{ label: "All categories", href: ROUTES.CATEGORIES }}
        other={{ label: "See the offers", href: "/offers" }}
        onNavigate={onNavigate}
      />
    </div>
  );
};

export default CategoryMegaMenu;
