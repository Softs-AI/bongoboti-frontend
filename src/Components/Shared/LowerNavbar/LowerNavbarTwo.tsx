"use client";

import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useContext, useEffect, useRef, useState } from "react";
import { AiOutlineAppstore, AiOutlineDown } from "react-icons/ai";
import { CiDiscount1 } from "react-icons/ci";
import {
  navbarAnimationClass,
  navbarChipStyle,
} from "@/Components/utils/offerStyles";
import { NavbarOffer } from "@/Components/LandingPage/LandingPageOverview/homePageContentTypes";
import BrandsMenu from "./BrandsMenu";
import SareesMenu from "./SareesMenu";
import { useCompareList } from "@/Components/Compare/compareList";
import { MdCompareArrows } from "react-icons/md";
import { FiGift } from "react-icons/fi";

type ActiveMenu = "categories" | "brands" | "sarees" | null;

/** Weaving regions pinned to the navbar; each links to its /origin/<slug> page. */
const REGION_CHIPS = [
  { label: "Dhakai", slug: "dhakai" },
  { label: "Tangail", slug: "tangail" },
  { label: "Benarasi", slug: "benarasi" },
];

// Shared with OfferNavChips below, so it lives outside the component — it only
// ever depended on its `active` argument.
const chipClass = (active: boolean) =>
  `my-[6px] flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition md:text-[13.5px] ${
    active
      ? "bg-[#f3e2e6] text-[#6b1030]"
      : "text-gray-700 hover:bg-[#faf3f5] hover:text-[#6b1030] max-sm:bg-[#faf3f5]"
  }`;

/** Refer & Earn: same shape as a chip, set apart only by brand colour. */
const referChipClass = (active: boolean) =>
  `my-[6px] flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition md:text-[13.5px] ${
    active
      ? "bg-[#8a1538] text-white"
      : "bg-[#8a1538]/10 text-[#850f2c] hover:bg-[#8a1538]/15"
  }`;

const LowerNavbarTwo = () => {
  const pathname = usePathname();
  const { prefetchTaxonomyFilters }: ContextDataType = useContext(LocalDataContext);
  const containerRef = useRef<HTMLDivElement>(null);
  const mobileContainerRef = useRef<HTMLDivElement>(null);

  const [activeDesktopMenu, setActiveDesktopMenu] = useState<ActiveMenu>(null);
  const [activeMobileMenu, setActiveMobileMenu] = useState<ActiveMenu>(null);

  const dragActiveRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollRef = useRef(0);

  const handleDragStart = (e: React.MouseEvent<HTMLDivElement>) => {
    dragActiveRef.current = true;
    dragStartXRef.current = e.pageX - e.currentTarget.offsetLeft;
    dragStartScrollRef.current = e.currentTarget.scrollLeft;
  };

  const handleDragMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragActiveRef.current) return;
    e.preventDefault();
    const x = e.pageX - e.currentTarget.offsetLeft;
    const walk = (x - dragStartXRef.current) * 1.15;
    e.currentTarget.scrollLeft = dragStartScrollRef.current - walk;
  };

  const handleDragEnd = () => {
    dragActiveRef.current = false;
  };

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;

      if (containerRef.current && !containerRef.current.contains(target)) {
        setActiveDesktopMenu(null);
      }

      if (
        mobileContainerRef.current &&
        !mobileContainerRef.current.contains(target)
      ) {
        setActiveMobileMenu(null);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setActiveDesktopMenu(null);
      setActiveMobileMenu(null);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Following a link inside a panel leaves it hanging open over the new page,
  // since nothing about the panel itself changed.
  useEffect(() => {
    setActiveDesktopMenu(null);
    setActiveMobileMenu(null);
  }, [pathname]);

  // Deliberately not a chip: this is the primary way into the catalogue, so it
  // reads as a solid button against the outlined links beside it.
  const categoryTriggerClass = (isOpen: boolean) =>
    `my-[6px] flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white transition md:text-[13.5px] ${
      isOpen ? "bg-[#6b1030]" : "bg-primary hover:bg-[#6b1030]"
    }`;

  const openSareesMenu = (menuType: "desktop" | "mobile") => {
    prefetchTaxonomyFilters();
    if (menuType === "desktop") {
      setActiveDesktopMenu("sarees");
      return;
    }

    setActiveMobileMenu((prev) => (prev === "sarees" ? null : "sarees"));
  };

  return (
    <div>
      <div className="hidden border-b border-t border-[#eddadf] bg-white sm:block">
        <div
          className="relative px-4 md:px-6 lg:px-20 xl:px-28"
          ref={containerRef}
          onMouseLeave={() => setActiveDesktopMenu(null)}
        >
          <div className="flex items-center justify-between gap-2">
            {/* Outside the scrolling strip so it never slides out of reach. */}
            <button
              type="button"
              className={categoryTriggerClass(
                activeDesktopMenu === "categories",
              )}
              aria-haspopup="true"
              aria-expanded={activeDesktopMenu === "categories"}
              onMouseEnter={() => setActiveDesktopMenu("categories")}
              onClick={() =>
                setActiveDesktopMenu((prev) =>
                  prev === "categories" ? null : "categories",
                )
              }
            >
              <AiOutlineAppstore className="text-sm md:text-base" />
              Categories
              <AiOutlineDown
                className={`text-[10px] transition-transform md:text-xs ${
                  activeDesktopMenu === "categories" ? "rotate-180" : ""
                }`}
              />
            </button>

            <div
              className="hide-scrollbar flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto whitespace-nowrap text-black [&>*]:shrink-0"
              onMouseDown={handleDragStart}
              onMouseMove={handleDragMove}
              onMouseUp={handleDragEnd}
              onMouseLeave={handleDragEnd}
            >
              <Link href={ROUTES.HOME} className="hidden md:block">
                <span className={chipClass(pathname === "/")}>Home</span>
              </Link>

              <Link href={ROUTES.PRODUCTS.HOME} className="hidden md:block">
                <span className={chipClass(pathname?.includes("/products"))}>
                  Products
                </span>
              </Link>

              <button
                type="button"
                className={`${chipClass(pathname?.includes("/brands") || activeDesktopMenu === "brands")} hidden md:flex`}
                onMouseEnter={() => setActiveDesktopMenu("brands")}
                onClick={() =>
                  setActiveDesktopMenu((prev) =>
                    prev === "brands" ? null : "brands",
                  )
                }
              >
                Brands <AiOutlineDown className="text-[10px] opacity-60" />
              </button>

              <button
                type="button"
                className={`${chipClass(activeDesktopMenu === "sarees")} hidden md:flex`}
                onMouseEnter={() => openSareesMenu("desktop")}
                onClick={() => {
                  prefetchTaxonomyFilters();
                  setActiveDesktopMenu((prev) =>
                    prev === "sarees" ? null : "sarees",
                  );
                }}
              >
                Sarees <AiOutlineDown className="text-[10px] opacity-60" />
              </button>

              <CompareNavChip linkClassName="hidden md:block" />

              <Link href={ROUTES.REFER_AND_EARN} className="hidden md:block">
                <span
                  className={referChipClass(Boolean(pathname?.includes(ROUTES.REFER_AND_EARN)))}
                >
                  <FiGift className="text-xs md:text-sm" />
                  Refer &amp; Earn
                </span>
              </Link>

              <Link href="/combo" className="hidden md:block">
                <span className={chipClass(pathname?.includes("/combo"))}>
                  Combo
                </span>
              </Link>

              {REGION_CHIPS.map((region) => (
                <Link
                  key={region.slug}
                  href={`/origin/${region.slug}`}
                  className="hidden md:block"
                >
                  <span
                    className={chipClass(
                      pathname?.includes(`/origin/${region.slug}`),
                    )}
                  >
                    {region.label}
                  </span>
                </Link>
              ))}
              <OfferNavChips linkClassName="hidden md:block" />
            </div>

            <div className="hidden shrink-0 border-l border-[#eddadf] pl-2 md:block">
              <Link href="/offers">
                <span
                  className={`my-[6px] flex items-center gap-1.5 rounded-full bg-gradient-to-r from-red-600 to-rose-600 px-3.5 py-1.5 text-[13.5px] font-bold text-white shadow-sm shadow-red-600/30 transition hover:from-red-700 hover:to-rose-700 ${
                    pathname?.includes("/offers") ? "ring-2 ring-red-300 ring-offset-1" : ""
                  }`}
                >
                  <CiDiscount1 className="text-base" />
                  Offers
                </span>
              </Link>
            </div>
          </div>

          {activeDesktopMenu === "categories" ? (
            <PopupWrapper>
              <CategoryMegaMenu onNavigate={() => setActiveDesktopMenu(null)} />
            </PopupWrapper>
          ) : null}

          {activeDesktopMenu === "brands" ? (
            <PopupWrapper>
              <BrandsMenu onNavigate={() => setActiveDesktopMenu(null)} />
            </PopupWrapper>
          ) : null}

          {activeDesktopMenu === "sarees" ? (
            <PopupWrapper>
              <SareesMenu onNavigate={() => setActiveDesktopMenu(null)} />
            </PopupWrapper>
          ) : null}
        </div>
      </div>

      <div className="block border-b border-t border-[#eddadf] bg-white pl-2 sm:hidden">
        <div className="relative" ref={mobileContainerRef}>
          <div
            className="hide-scrollbar flex w-full items-center gap-1 overflow-x-auto whitespace-nowrap pr-2 text-black [&>*]:shrink-0"
            onMouseDown={handleDragStart}
            onMouseMove={handleDragMove}
            onMouseUp={handleDragEnd}
            onMouseLeave={handleDragEnd}
          >
            <button
              type="button"
              className={categoryTriggerClass(
                activeMobileMenu === "categories",
              )}
              aria-haspopup="true"
              aria-expanded={activeMobileMenu === "categories"}
              onClick={() =>
                setActiveMobileMenu((prev) =>
                  prev === "categories" ? null : "categories",
                )
              }
            >
              <AiOutlineAppstore className="text-sm" />
              Categories
              <AiOutlineDown
                className={`text-[10px] transition-transform ${
                  activeMobileMenu === "categories" ? "rotate-180" : ""
                }`}
              />
            </button>

            <Link href={ROUTES.HOME}>
              <span className={chipClass(pathname === "/")}>Home</span>
            </Link>
            <Link href={ROUTES.REFER_AND_EARN}>
              <span
                className={referChipClass(Boolean(pathname?.includes(ROUTES.REFER_AND_EARN)))}
              >
                <FiGift className="text-xs md:text-sm" />
                Refer &amp; Earn
              </span>
            </Link>

            <Link href={ROUTES.PRODUCTS.HOME}>
              <span className={chipClass(pathname?.includes("/products"))}>
                Shop
              </span>
            </Link>

            <button
              type="button"
              className={chipClass(pathname?.includes("/brands"))}
              onClick={() =>
                setActiveMobileMenu((prev) =>
                  prev === "brands" ? null : "brands",
                )
              }
            >
              Brands <AiOutlineDown className="text-[10px] opacity-60" />
            </button>

            <button
              type="button"
              className={chipClass(activeMobileMenu === "sarees")}
              onClick={() => openSareesMenu("mobile")}
            >
              Sarees <AiOutlineDown className="text-[10px] opacity-60" />
            </button>

            <CompareNavChip />


            {REGION_CHIPS.map((region) => (
              <Link key={region.slug} href={`/origin/${region.slug}`}>
                <span
                  className={chipClass(
                    pathname?.includes(`/origin/${region.slug}`),
                  )}
                >
                  {region.label}
                </span>
              </Link>
            ))}

            <Link href="/combo">
              <span className={chipClass(pathname?.includes("/combo"))}>
                Combo
              </span>
            </Link>

            <OfferNavChips />

            <Link href="/offers">
              <span className="my-[6px] flex items-center gap-1.5 rounded-full bg-gradient-to-r from-red-600 to-rose-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
                <CiDiscount1 className="text-sm" />
                Offers
              </span>
            </Link>
          </div>

          {activeMobileMenu === "categories" ? (
            <PopupWrapper>
              <CategoryMegaMenu onNavigate={() => setActiveMobileMenu(null)} />
            </PopupWrapper>
          ) : null}

          {activeMobileMenu === "brands" ? (
            <PopupWrapper>
              <BrandsMenu onNavigate={() => setActiveMobileMenu(null)} />
            </PopupWrapper>
          ) : null}

          {activeMobileMenu === "sarees" ? (
            <PopupWrapper>
              <SareesMenu onNavigate={() => setActiveMobileMenu(null)} />
            </PopupWrapper>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default LowerNavbarTwo;

/**
 * Offers an admin pinned to the navbar, each drawn with the colours and
 * animation chosen for it in the admin panel. Anything left unset falls through
 * to the ordinary chip styling, so a half-configured offer still looks right.
 */
const OfferNavChips = ({ linkClassName = "" }: { linkClassName?: string }) => {
  const pathname = usePathname();
  const { navbarOffers }: ContextDataType = useContext(LocalDataContext);

  if (!navbarOffers?.length) return null;

  return (
    <>
      {navbarOffers.map((offer: NavbarOffer) => (
        <Link
          key={offer._id}
          href={`/offers/${offer.slug}`}
          className={linkClassName}
        >
          <span
            className={`${chipClass(
              pathname === `/offers/${offer.slug}`,
            )} ${navbarAnimationClass(offer.navbarAnimation)}`}
            style={navbarChipStyle(offer)}
          >
            {offer.navbarLabel || offer.title}
          </span>
        </Link>
      ))}
    </>
  );
};

/** "Compare", with how many products are waiting in the comparison. */
const CompareNavChip = ({ linkClassName = "" }: { linkClassName?: string }) => {
  const pathname = usePathname();
  const list = useCompareList();

  return (
    <Link href={ROUTES.COMPARE(list)} className={linkClassName}>
      <span className={chipClass(pathname === "/compare")}>
        <MdCompareArrows className="text-xs md:text-sm" />
        Compare
        {list.length ? (
          <span className="min-w-4 ml-0.5 flex h-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
            {list.length}
          </span>
        ) : null}
      </span>
    </Link>
  );
};

const PopupWrapper = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="absolute left-0 right-0 top-full z-40 px-2 pt-2">
      {children}
    </div>
  );
};

/**
 * The catalogue laid out as an icon grid, one tile per category.
 *
 * Categories are already loaded eagerly by the layout context, so opening this
 * costs nothing — the skeleton only shows on a cold first paint.
 */
const CategoryMegaMenu = ({ onNavigate }: { onNavigate: () => void }) => {
  const { categories, isCategoriesLoading }: ContextDataType =
    useContext(LocalDataContext);

  const gridClass =
    "grid grid-cols-3 gap-1 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10";

  return (
    <div className="mx-auto max-h-[75vh] w-full max-w-[95vw] overflow-y-auto rounded-2xl border border-[#e7cad1] bg-white p-4 shadow-2xl md:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-[#6b1030] md:text-xl">
          Shop by Category
        </h3>
        <Link
          href={ROUTES.CATEGORIES}
          onClick={onNavigate}
          className="shrink-0 text-xs font-medium text-[#8a1538] transition hover:underline md:text-sm"
        >
          View all →
        </Link>
      </div>

      {isCategoriesLoading ? (
        <div className={gridClass}>
          {Array.from({ length: 20 }).map((_, index) => (
            <div
              key={index}
              className="flex animate-pulse flex-col items-center gap-2 p-2"
            >
              <div className="h-14 w-14 rounded-full bg-gray-100" />
              <div className="h-2.5 w-12 rounded bg-gray-100" />
            </div>
          ))}
        </div>
      ) : categories?.length ? (
        <div className={gridClass}>
          {categories.map((category) => (
            <Link
              key={category._id}
              href={ROUTES.PRODUCTS.CATEGORY(category.slug)}
              onClick={onNavigate}
              title={category.name}
              className="group flex flex-col items-center gap-2 rounded-xl border border-transparent p-2 text-center transition hover:border-[#edcbd3] hover:bg-[#fbeff2]"
            >
              <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-[#f9f2f4] ring-1 ring-black/5 transition group-hover:ring-[#e7cad1]">
                {category.imageUrl ? (
                  <Image
                    src={generateProductImage(category.imageUrl)}
                    alt={category.name}
                    fill
                    sizes="56px"
                    className="object-contain p-1.5"
                  />
                ) : (
                  <span className="text-base font-semibold text-[#8a1538]">
                    {category.name?.[0]?.toUpperCase()}
                  </span>
                )}
              </div>
              <span className="line-clamp-2 text-[11px] font-medium leading-tight text-gray-700 transition group-hover:text-[#8a1538] md:text-xs">
                {category.name}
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
