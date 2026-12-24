"use client";

import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { useContext } from "react";
import { OffersIcon } from "../Header/HeaderIcons";
import {
  MENU_GRID,
  MenuFolds,
  MenuHeading,
  MenuList,
  MenuPromo,
  rise,
} from "./menuParts";

/** The navbar's "Offers" panel, shown while the admin has offers in the menu. */
const OffersMenu = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { navbarOffers, categories }: ContextDataType =
    useContext(LocalDataContext);

  return (
    <div className={MENU_GRID}>
      <MenuFolds
        title="Save on sarees"
        items={[
          {
            label: "All offers",
            note: "Every offer running now",
            href: "/offers",
            photo: "/video/saree-models-desktop-v3.webp",
          },
          {
            label: "Combo deals",
            note: "Sarees priced together",
            href: "/combo",
            photo: "/video/saree-hero-mobile-v1.webp",
          },
        ]}
        sizes="480px"
        onNavigate={onNavigate}
      />
      <section className="lg:col-span-2">
        <div className="menu-rise" style={rise(1)}>
          <MenuHeading>Running now</MenuHeading>
        </div>
        <MenuList
          start={2}
          items={(navbarOffers ?? []).map((offer) => ({
            label: offer.navbarLabel || offer.title,
            href: `/offers/${offer.slug}`,
            icon: <OffersIcon />,
          }))}
          onNavigate={onNavigate}
        />
      </section>
      <MenuPromo
        title="The new collection"
        text="Fresh handloom sarees, straight from the loom."
        photo={categories?.filter((c) => c.imageUrl)[2]?.imageUrl}
        main={{ label: "See the collection", href: ROUTES.PRODUCTS.HOME }}
        other={{ label: "Browse categories", href: ROUTES.CATEGORIES }}
        onNavigate={onNavigate}
      />
    </div>
  );
};

export default OffersMenu;
