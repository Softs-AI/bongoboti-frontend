"use client";

import { useCompareList } from "@/Components/Compare/compareList";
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
  weaveFolds,
  weavePhoto,
} from "./menuParts";

/**
 * The navbar's "More" panel: what there is to watch and read, then shopping
 * tools and help. Below xl it also holds the weaves and combos, which the bar
 * itself has no room for there.
 */
const MoreMenu = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { categories }: ContextDataType = useContext(LocalDataContext);
  const compareList = useCompareList();
  const journalPhoto = weavePhoto(categories, ["katan", "silk"]);

  return (
    <div className={MENU_GRID}>
      <MenuFolds
        title="Discover"
        items={[
          {
            label: "Reviews",
            note: "What our customers say",
            href: ROUTES.REVIEWS,
            photo: "/video/saree-models-mobile-v3.webp",
          },
          {
            label: "Journal",
            note: "Stories and saree care",
            href: ROUTES.BLOGS.HOME,
            photo: journalPhoto
              ? generateProductImage(journalPhoto)
              : undefined,
          },
          {
            label: "Videos",
            note: "See the sarees in motion",
            href: ROUTES.VIDEOS,
            photo: "/video/saree-hero-mobile-v1.webp",
          },
        ]}
        onNavigate={onNavigate}
      />

      <section>
        <div className="xl:hidden">
          <div className="menu-rise" style={rise(1)}>
            <MenuHeading>Weaves</MenuHeading>
          </div>
          <div className="mb-6">
            <MenuList
              start={2}
              items={[
                ...weaveFolds(categories),
                { label: "Combo deals", href: "/combo" },
              ]}
              onNavigate={onNavigate}
            />
          </div>
        </div>
        <div className="menu-rise" style={rise(1)}>
          <MenuHeading>Shopping</MenuHeading>
        </div>
        <MenuList
          start={2}
          items={[
            { label: "Track order", href: "/track" },
            {
              label: compareList.length
                ? `Compare (${compareList.length})`
                : "Compare",
              href: ROUTES.COMPARE(compareList),
            },
            { label: "Wishlist", href: ROUTES.WISHLIST },
            { label: "Refer & Earn", href: ROUTES.REFER_AND_EARN },
          ]}
          onNavigate={onNavigate}
        />
      </section>

      <section>
        <div className="menu-rise" style={rise(2)}>
          <MenuHeading>Help</MenuHeading>
        </div>
        <MenuList
          start={3}
          items={[
            { label: "Questions & answers", href: ROUTES.FAQ },
            {
              label: "Shipping & delivery",
              href: ROUTES.SHIPPING_AND_DELIVERY,
            },
            { label: "Return & refund", href: ROUTES.RETURN_AND_REFUND },
            { label: "About us", href: ROUTES.ABOUT_US },
          ]}
          onNavigate={onNavigate}
        />
      </section>

      <MenuPromo
        title="Need help choosing?"
        text="Ask us about a saree, a colour or your order."
        photo={weavePhoto(categories, ["khadi"])}
        main={{ label: "Contact us", href: ROUTES.CONTACT_US }}
        other={{ label: "Track your order", href: "/track" }}
        onNavigate={onNavigate}
      />
    </div>
  );
};

export default MoreMenu;
