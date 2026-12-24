"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { attributesFor, valuePath } from "@/services/attributeServices";
import { useContext } from "react";
import {
  MENU_GRID,
  MenuFolds,
  MenuHeading,
  MenuList,
  MenuPromo,
  rise,
  valueFolds,
} from "./menuParts";

/** How many values of one attribute a list shows. */
const PER_LIST = 10;

/**
 * The navbar's shopping panel, built from the attributes the admin shows in the
 * menu: one of them as photo folds, the others as plain lists, and the full
 * collection. The one with the most photographs gets the folds.
 */
const SareesMenu = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { attributes, categories }: ContextDataType =
    useContext(LocalDataContext);
  const shown = attributesFor(attributes, "showInMenu");
  const folded = shown
    .map((attribute) => {
      const folds = valueFolds(attribute, categories);
      return { attribute, folds, photos: folds.filter((f) => f.photo).length };
    })
    .sort((a, b) => b.photos - a.photos)[0];
  if (!folded) return null;
  const inFolds = folded.folds.map((fold) => fold.photo);
  const promoPhoto = categories?.find(
    (c) => c.imageUrl && !inFolds.includes(generateProductImage(c.imageUrl)),
  )?.imageUrl;

  return (
    <div className={MENU_GRID}>
      <MenuFolds
        title={`Shop by ${folded.attribute.name.toLowerCase()}`}
        items={folded.folds}
        onNavigate={onNavigate}
      />

      <div className="grid content-start gap-8 sm:grid-cols-2 lg:col-span-2 lg:gap-10">
        {shown
          .filter((attribute) => attribute._id !== folded.attribute._id)
          .map((attribute, index) => (
            <section key={attribute._id}>
              <div className="menu-rise" style={rise(index + 1)}>
                <MenuHeading>{attribute.name}</MenuHeading>
              </div>
              <MenuList
                start={index + 2}
                items={attribute.values.slice(0, PER_LIST).map((value) => ({
                  label: value.name,
                  href: valuePath(attribute.slug, value.slug),
                }))}
                onNavigate={onNavigate}
              />
            </section>
          ))}
      </div>

      <MenuPromo
        title="The new collection"
        photo={promoPhoto}
        text="Fresh handloom sarees, straight from the loom."
        main={{ label: "See the collection", href: ROUTES.PRODUCTS.HOME }}
        other={{ label: "Combo deals", href: "/combo" }}
        onNavigate={onNavigate}
      />
    </div>
  );
};

export default SareesMenu;
