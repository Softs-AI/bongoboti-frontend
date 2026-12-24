"use client";

import { useCompareList } from "@/Components/Compare/compareList";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { useContext } from "react";
import {
  PiArrowUUpLeftLight,
  PiChatCircleLight,
  PiGiftLight,
  PiHeartLight,
  PiPackageLight,
  PiScalesLight,
  PiStorefrontLight,
  PiTagLight,
  PiTruckLight,
} from "react-icons/pi";
import {
  MENU_GRID,
  MenuFolds,
  MenuHeading,
  MenuList,
  MenuPromo,
  rise,
} from "./menuParts";

/**
 * The navbar's "More" panel: what there is to watch and read, then shopping
 * tools and help. Below xl it also holds combos, which the bar
 * itself has no room for there.
 */
const MoreMenu = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { categories }: ContextDataType = useContext(LocalDataContext);
  const compareList = useCompareList();
  const journalPhoto = categories?.find((c) => c.imageUrl)?.imageUrl;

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
        <div className="mb-6 xl:hidden">
          <div className="menu-rise" style={rise(1)}>
            <MenuHeading>Deals</MenuHeading>
          </div>
          <MenuList
            start={2}
            items={[
              { label: "Combo deals", href: "/combo", icon: <PiTagLight /> },
            ]}
            onNavigate={onNavigate}
          />
        </div>
        <div className="menu-rise" style={rise(1)}>
          <MenuHeading>Shopping</MenuHeading>
        </div>
        <MenuList
          start={2}
          items={[
            {
              label: "Track order",
              note: "See where it is",
              href: "/track",
              icon: <PiPackageLight />,
            },
            {
              label: compareList.length
                ? `Compare (${compareList.length})`
                : "Compare",
              note: "Side by side",
              href: ROUTES.COMPARE(compareList),
              icon: <PiScalesLight />,
            },
            {
              label: "Wishlist",
              note: "Your favourites",
              href: ROUTES.WISHLIST,
              icon: <PiHeartLight />,
            },
            {
              label: "Refer & Earn",
              note: "Earn points",
              href: ROUTES.REFER_AND_EARN,
              icon: <PiGiftLight />,
            },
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
            {
              label: "Questions",
              note: "Quick answers",
              href: ROUTES.FAQ,
              icon: <PiChatCircleLight />,
            },
            {
              label: "Delivery",
              note: "Time and charges",
              href: ROUTES.SHIPPING_AND_DELIVERY,
              icon: <PiTruckLight />,
            },
            {
              label: "Returns",
              note: "And refunds",
              href: ROUTES.RETURN_AND_REFUND,
              icon: <PiArrowUUpLeftLight />,
            },
            {
              label: "About us",
              note: "Who we are",
              href: ROUTES.ABOUT_US,
              icon: <PiStorefrontLight />,
            },
          ]}
          onNavigate={onNavigate}
        />
      </section>

      <MenuPromo
        title="Need help choosing?"
        text="Ask us about a saree, a colour or your order."
        photo={categories?.filter((c) => c.imageUrl).at(-1)?.imageUrl}
        main={{ label: "Contact us", href: ROUTES.CONTACT_US }}
        other={{ label: "Track your order", href: "/track" }}
        onNavigate={onNavigate}
      />
    </div>
  );
};

export default MoreMenu;
