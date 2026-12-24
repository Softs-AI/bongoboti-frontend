"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { useContext } from "react";
import { CategoriesIcon } from "../Header/HeaderIcons";
import {
  MENU_GRID,
  MenuFolds,
  MenuHeading,
  MenuList,
  MenuPromo,
  rise,
  shortName,
} from "./menuParts";

/** Categories shown as large photos. */
const FOLDS = 3;
/** The others, as rows in two columns; "All categories" has the rest. */
const ROWS = 10;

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
  const others = list.filter((c) => !folds.includes(c));
  // The card's photo is one that nothing else in the menu shows, if there is one.
  const promoPhoto = (
    others.slice(ROWS).find((c) => c.imageUrl) ??
    others.filter((c) => c.imageUrl).at(-1) ??
    folds.at(-1)
  )?.imageUrl;

  return (
    <div className={MENU_GRID}>
      {folds.length ? (
        <MenuFolds
          title="Shop by category"
          items={folds.map((c) => ({
            label: shortName(c.name),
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
        {others.length ? (
          <>
            <div className="menu-rise" style={rise(1)}>
              <MenuHeading>More categories</MenuHeading>
            </div>
            <MenuList
              start={2}
              className="grid grid-cols-2 gap-x-3 xl:gap-x-5"
              items={others.slice(0, ROWS).map((c) => ({
                label: shortName(c.name),
                href: ROUTES.PRODUCTS.CATEGORY(c.slug),
                photo: c.imageUrl
                  ? generateProductImage(c.imageUrl)
                  : undefined,
                icon: <CategoriesIcon />,
              }))}
              onNavigate={onNavigate}
            />
          </>
        ) : null}
      </section>

      <MenuPromo
        title="Find your saree"
        text="Every category, with its photo, on one page."
        photo={promoPhoto}
        main={{ label: "All categories", href: ROUTES.CATEGORIES }}
        other={{ label: "See the offers", href: "/offers" }}
        onNavigate={onNavigate}
      />
    </div>
  );
};

export default CategoryMegaMenu;
