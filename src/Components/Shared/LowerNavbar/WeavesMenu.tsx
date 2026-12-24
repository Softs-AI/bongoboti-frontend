"use client";

import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { useContext } from "react";
import { MenuFolds, MenuPromo, weaveFolds, weavePhoto } from "./menuParts";

/** The navbar's "Weaves" panel: the three weaves, each a wide photo. */
const WeavesMenu = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { categories }: ContextDataType = useContext(LocalDataContext);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,9fr)_minmax(0,3fr)] lg:gap-10">
      <MenuFolds
        title="Shop by weave"
        items={weaveFolds(categories)}
        sizes="640px"
        onNavigate={onNavigate}
      />
      <MenuPromo
        title="Every weave, one place"
        text="See Jamdani, Tangail and Benarasi sarees side by side."
        photo={weavePhoto(categories, ["cotton"])}
        main={{ label: "See the collection", href: ROUTES.PRODUCTS.HOME }}
        other={{ label: "Browse categories", href: ROUTES.CATEGORIES }}
        onNavigate={onNavigate}
      />
    </div>
  );
};

export default WeavesMenu;
