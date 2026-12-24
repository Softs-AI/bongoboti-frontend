"use client";

import {
  fabricsList,
  occasionsList,
} from "@/Components/utils/filterOptionData";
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
  weavePhoto,
  weaveFolds,
} from "./menuParts";

/**
 * The navbar's "Sarees" panel: the three weaves as folds that open when
 * pointed at, occasion and fabric as plain lists, and the full collection.
 *
 * Occasions and fabrics come from the admin; while those lists are empty the
 * standard ones the product filters use are shown instead.
 */
const SareesMenu = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { occasions, fabrics, categories }: ContextDataType =
    useContext(LocalDataContext);

  const occasionNames = (occasions ?? [])
    .map((o) => o.name?.trim())
    .filter(Boolean);
  const fabricNames = (fabrics ?? [])
    .map((f) => f.name?.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const occasionList = occasionNames.length
    ? occasionNames
    : occasionsList.filter((o) => o.value).map((o) => o.label);
  const fabricList = fabricNames.length
    ? fabricNames
    : fabricsList.filter((f) => f.value).map((f) => f.label);

  return (
    <div className={MENU_GRID}>
      <MenuFolds
        title="Shop by weave"
        items={weaveFolds(categories)}
        onNavigate={onNavigate}
      />

      <section>
        <div className="menu-rise" style={rise(1)}>
          <MenuHeading>Occasion</MenuHeading>
        </div>
        <MenuList
          start={2}
          items={occasionList.map((name) => ({
            label: name,
            href: ROUTES.PRODUCTS.OCCASION(encodeURIComponent(name)),
          }))}
          onNavigate={onNavigate}
        />
      </section>

      <section>
        <div className="menu-rise" style={rise(2)}>
          <MenuHeading>Fabric</MenuHeading>
        </div>
        <MenuList
          start={3}
          items={fabricList.map((name) => ({
            label: name,
            href: ROUTES.PRODUCTS.FABRIC(encodeURIComponent(name)),
          }))}
          onNavigate={onNavigate}
        />
      </section>

      <MenuPromo
        title="The new collection"
        text="Fresh handloom sarees, straight from the loom."
        photo={weavePhoto(categories, ["tissue"])}
        main={{ label: "See the collection", href: ROUTES.PRODUCTS.HOME }}
        other={{ label: "Combo deals", href: "/combo" }}
        onNavigate={onNavigate}
      />
    </div>
  );
};

export default SareesMenu;
