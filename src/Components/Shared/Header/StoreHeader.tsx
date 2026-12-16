"use client";
import { useCompareList } from "@/Components/Compare/compareList";
import { NavbarOffer } from "@/Components/LandingPage/LandingPageOverview/homePageContentTypes";
import { OfferCountdownBar } from "@/Components/ReusableComponents/OfferPrice/OfferCountdown";
import BrandsMenu from "@/Components/Shared/LowerNavbar/BrandsMenu";
import CategoryMegaMenu from "@/Components/Shared/LowerNavbar/CategoryMegaMenu";
import SareesMenu from "@/Components/Shared/LowerNavbar/SareesMenu";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useContext, useEffect, useRef, useState } from "react";
import {
  FiChevronDown,
  FiHeart,
  FiMenu,
  FiSearch,
  FiShoppingBag,
  FiUser,
  FiX,
} from "react-icons/fi";
import logo from "../../../dummyImages/logo.png";
import BottomBarForMobile from "./BottomBarForMobile";
import HeaderSearch from "./HeaderSearch";
import Sidebar from "./Sidebar";
import UserMenuDropdown from "./UserMenuDropdown";

type MenuKey =
  | "sarees"
  | "categories"
  | "brands"
  | "weaves"
  | "offers"
  | "more"
  | "account";

/** Panels that span the full width of the header. */
const MEGA_MENUS: MenuKey[] = ["sarees", "categories", "brands"];

const WEAVES = [
  { label: "Dhakai Jamdani", slug: "dhakai", note: "Dhaka" },
  { label: "Tangail Taant", slug: "tangail", note: "Tangail" },
  { label: "Benarasi Silk", slug: "benarasi", note: "Benaras" },
];

/** Scrolled this far (px), the header turns solid. */
const SOLID_AFTER = 16;
/** Grace period before a hover menu closes, so diagonal mouse paths survive. */
const CLOSE_DELAY = 140;

interface Props {
  /** Show the offer countdown strip above the header. */
  showOfferCountdown?: boolean;
  zIndex?: number;
}

/**
 * The site's one navigation bar.
 *
 * Sticky at the top of every page. On a page with a hero marked
 * `data-hero-overlay` it starts transparent with white type laid over the
 * hero, and turns solid white once the page scrolls, the pointer rests on it
 * or a menu opens. The colour switch lives in globals.css (`.store-header`), so
 * it is right on the first paint with no client-side measurement.
 */
const StoreHeader = ({ showOfferCountdown = true, zIndex = 99 }: Props) => {
  const pathname = usePathname();
  const {
    localCartItems,
    userHeaderDetails,
    navbarOffers,
    prefetchTaxonomyFilters,
  }: ContextDataType = useContext(LocalDataContext);
  const compareList = useCompareList();

  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [menu, setMenu] = useState<MenuKey | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** When the current menu was opened by hover; see `toggleMenu`. */
  const openedAt = useRef(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > SOLID_AFTER);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Following a link leaves nothing hanging open over the next page.
  useEffect(() => {
    setMenu(null);
    setSearchOpen(false);
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenu(null);
      setSearchOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };

  const openMenu = (key: MenuKey) => {
    cancelClose();
    if (key === "sarees") prefetchTaxonomyFilters();
    setMenu((current) => {
      if (current !== key) openedAt.current = Date.now();
      return key;
    });
    setSearchOpen(false);
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setMenu(null), CLOSE_DELAY);
  };

  const closeAll = () => {
    cancelClose();
    setMenu(null);
    setSearchOpen(false);
  };

  /**
   * Click toggles, but a tap on a touch screen fires `mouseenter` (which opens
   * the menu) right before `click`; without this guard the click would shut
   * the menu the tap just opened.
   */
  const toggleMenu = (key: MenuKey) => {
    if (menu === key && Date.now() - openedAt.current < 400) return;
    if (menu === key) {
      setMenu(null);
      return;
    }
    openMenu(key);
  };

  const cartCount = userHeaderDetails
    ? userHeaderDetails.cartCount
    : localCartItems?.length;
  const wishlistCount = userHeaderDetails?.wishlistCount;
  const user = userHeaderDetails?.userDetails;

  const solid = scrolled || hovered || Boolean(menu) || searchOpen;
  const isMegaOpen = menu !== null && MEGA_MENUS.includes(menu);

  const triggerProps = (key: MenuKey) => ({
    type: "button" as const,
    "aria-haspopup": true,
    "aria-expanded": menu === key,
    onMouseEnter: () => openMenu(key),
    onClick: () => toggleMenu(key),
  });

  return (
    <>
      {showOfferCountdown && <OfferCountdownBar />}

      <header
        className="store-header sticky top-0"
        data-solid={solid || undefined}
        data-scrolled={scrolled || undefined}
        style={{ zIndex }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
          scheduleClose();
        }}
      >
        <div className="relative mx-auto grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:px-6 lg:h-[72px] lg:grid-cols-[auto_1fr_auto] lg:gap-6 lg:px-10 xl:px-16">
          {/* ---------- left: menu button (small screens) / logo ---------- */}
          <div className="flex items-center">
            <button
              type="button"
              aria-label="Open menu"
              className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-black/5 lg:hidden"
              onClick={() => setDrawerOpen(true)}
            >
              <FiMenu className="text-[22px]" />
            </button>
            <HeaderLogo className="hidden lg:block" />
          </div>

          {/* ---------- centre: logo (small screens) / primary nav ---------- */}
          <div className="flex min-w-0 justify-center lg:w-full">
            <HeaderLogo className="lg:hidden" />

            <nav
              aria-label="Main"
              className={`${searchOpen ? "lg:hidden" : "lg:flex"} hidden h-[72px] items-stretch gap-5 xl:gap-7`}
              onMouseLeave={scheduleClose}
            >
              <NavLink
                href={ROUTES.PRODUCTS.HOME}
                active={pathname === ROUTES.PRODUCTS.HOME}
                onMouseEnter={scheduleClose}
              >
                Shop All
              </NavLink>

              <NavTrigger
                label="Sarees"
                open={menu === "sarees"}
                {...triggerProps("sarees")}
              />
              <NavTrigger
                label="Categories"
                open={menu === "categories"}
                {...triggerProps("categories")}
              />
              <NavTrigger
                label="Brands"
                open={menu === "brands"}
                {...triggerProps("brands")}
              />

              {/* Weaves and Combo fold into "More" below xl, where they don't fit. */}
              <div className="relative hidden xl:flex">
                <NavTrigger
                  label="Weaves"
                  open={menu === "weaves"}
                  active={pathname?.startsWith("/origin")}
                  {...triggerProps("weaves")}
                />
                {menu === "weaves" && (
                  <Dropdown align="center">
                    {WEAVES.map((weave) => (
                      <DropdownLink
                        key={weave.slug}
                        href={`/origin/${weave.slug}`}
                        hint={weave.note}
                      >
                        {weave.label}
                      </DropdownLink>
                    ))}
                  </Dropdown>
                )}
              </div>

              <NavLink
                href="/combo"
                active={pathname?.startsWith("/combo")}
                onMouseEnter={scheduleClose}
                className="hidden xl:flex"
              >
                Combo
              </NavLink>

              {navbarOffers?.length ? (
                <div className="relative flex">
                  <NavTrigger
                    label="Offers"
                    accent
                    open={menu === "offers"}
                    active={pathname?.startsWith("/offers")}
                    {...triggerProps("offers")}
                  />
                  {menu === "offers" && (
                    <Dropdown align="center">
                      {navbarOffers.map((offer: NavbarOffer) => (
                        <DropdownLink
                          key={offer._id}
                          href={`/offers/${offer.slug}`}
                        >
                          {offer.navbarLabel || offer.title}
                        </DropdownLink>
                      ))}
                      <DropdownDivider />
                      <DropdownLink href="/offers" strong>
                        All offers →
                      </DropdownLink>
                    </Dropdown>
                  )}
                </div>
              ) : (
                <NavLink
                  href="/offers"
                  accent
                  active={pathname?.startsWith("/offers")}
                  onMouseEnter={scheduleClose}
                >
                  Offers
                </NavLink>
              )}

              <div className="relative flex">
                <NavTrigger
                  label="More"
                  open={menu === "more"}
                  {...triggerProps("more")}
                />
                {menu === "more" && (
                  <Dropdown align="right">
                    <div className="xl:hidden">
                      <DropdownHeading>Weaves</DropdownHeading>
                      {WEAVES.map((weave) => (
                        <DropdownLink
                          key={weave.slug}
                          href={`/origin/${weave.slug}`}
                        >
                          {weave.label}
                        </DropdownLink>
                      ))}
                      <DropdownLink href="/combo">Combo deals</DropdownLink>
                      <DropdownDivider />
                    </div>
                    <DropdownLink
                      href={ROUTES.COMPARE(compareList)}
                      hint={compareList.length ? `${compareList.length}` : undefined}
                    >
                      Compare
                    </DropdownLink>
                    <DropdownLink href={ROUTES.REFER_AND_EARN}>
                      Refer &amp; Earn
                    </DropdownLink>
                    <DropdownLink href="/track">Track order</DropdownLink>
                    <DropdownDivider />
                    <DropdownLink href={ROUTES.REVIEWS}>
                      Customer reviews
                    </DropdownLink>
                    <DropdownLink href={ROUTES.VIDEOS}>Videos</DropdownLink>
                    <DropdownLink href={ROUTES.BLOGS.HOME}>Journal</DropdownLink>
                    <DropdownLink href={ROUTES.CONTACT_US}>Contact us</DropdownLink>
                  </Dropdown>
                )}
              </div>
            </nav>

            {/* Search lives in the bar itself. From lg it takes the links'
                place; below that it covers the whole row. */}
            {searchOpen && (
              <div className="absolute inset-0 z-10 flex items-center gap-2 bg-white px-4 sm:px-6 lg:static lg:inset-auto lg:w-full lg:max-w-2xl lg:bg-transparent lg:px-0">
                <HeaderSearch autoFocus onDone={() => setSearchOpen(false)} />
                <button
                  type="button"
                  aria-label="Close search"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[20px] text-gray-700 transition hover:bg-black/5 lg:hidden"
                  onClick={() => setSearchOpen(false)}
                >
                  <FiX />
                </button>
              </div>
            )}
          </div>

          {/* ---------- right: actions ---------- */}
          <div className="flex items-center justify-end gap-0.5 sm:gap-1">
            <IconButton
              label={searchOpen ? "Close search" : "Search"}
              onClick={() => {
                setMenu(null);
                setSearchOpen((open) => !open);
              }}
            >
              {searchOpen ? <FiX /> : <FiSearch />}
            </IconButton>

            {user ? (
              <div
                className="relative hidden md:block"
                onMouseEnter={() => openMenu("account")}
                onMouseLeave={scheduleClose}
              >
                <button
                  type="button"
                  aria-label="Account"
                  aria-haspopup
                  aria-expanded={menu === "account"}
                  onClick={() => toggleMenu("account")}
                  className="flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-black/5"
                >
                  <Avatar
                    name={user.name}
                    picture={user.profilePicture}
                  />
                </button>
                {menu === "account" && (
                  <UserMenuDropdown userDetails={userHeaderDetails} />
                )}
              </div>
            ) : (
              <IconLink
                href={ROUTES.LOG_IN("")}
                label="Log in or sign up"
                className="hidden md:flex"
              >
                <FiUser />
              </IconLink>
            )}

            <IconLink
              href={ROUTES.WISHLIST}
              label="Wishlist"
              count={wishlistCount}
              className="hidden md:flex"
            >
              <FiHeart />
            </IconLink>

            <IconLink href={ROUTES.CART} label="Cart" count={cartCount}>
              <FiShoppingBag />
            </IconLink>
          </div>
        </div>

        {/* ---------- full-width panels ---------- */}
        {isMegaOpen && (
          <div
            className="absolute inset-x-0 top-full px-3 pt-2 sm:px-6 lg:px-10 xl:px-16"
            onMouseEnter={cancelClose}
          >
            {menu === "sarees" && <SareesMenu onNavigate={closeAll} />}
            {menu === "categories" && (
              <CategoryMegaMenu onNavigate={closeAll} />
            )}
            {menu === "brands" && <BrandsMenu onNavigate={closeAll} />}
          </div>
        )}

      </header>

      {/* Dims the page behind an open panel; a click on it closes the panel. */}
      {(isMegaOpen || searchOpen) && (
        <div
          aria-hidden
          className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
          style={{ zIndex: zIndex - 1 }}
          onClick={closeAll}
        />
      )}

      <div className="fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 md:hidden">
        <BottomBarForMobile />
      </div>
      <Sidebar openFilterSlider={drawerOpen} setOpenFilterSlider={setDrawerOpen} />
    </>
  );
};

export default StoreHeader;

/* -------------------------------------------------------------------------- */

const HeaderLogo = ({ className = "" }: { className?: string }) => (
  <Link href={ROUTES.HOME} aria-label="Bongoboti home" className={className}>
    <Image
      src={logo}
      alt="Bongoboti"
      width={120}
      height={40}
      priority
      className="store-header-logo h-8 w-[96px] object-contain lg:h-10 lg:w-[120px]"
    />
  </Link>
);

/** Underline that grows in from the left on hover, and stays when active. */
const underline = (active?: boolean) =>
  `relative after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:origin-left after:bg-current after:transition-transform after:duration-300 ${
    active ? "after:scale-x-100" : "after:scale-x-0 group-hover:after:scale-x-100"
  }`;

const navTextClass =
  "text-[12px] font-medium uppercase tracking-[0.12em] xl:text-[12.5px] xl:tracking-[0.14em]";

const NavLink = ({
  href,
  active,
  accent,
  className = "",
  onMouseEnter,
  children,
}: {
  href: string;
  active?: boolean;
  accent?: boolean;
  className?: string;
  onMouseEnter?: () => void;
  children: React.ReactNode;
}) => (
  <Link
    href={href}
    onMouseEnter={onMouseEnter}
    className={`group flex items-center whitespace-nowrap ${navTextClass} ${
      accent ? "store-header-accent" : ""
    } ${className}`}
  >
    <span className={underline(active)}>{children}</span>
  </Link>
);

const NavTrigger = ({
  label,
  open,
  active,
  accent,
  ...rest
}: {
  label: string;
  open: boolean;
  active?: boolean;
  accent?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    {...rest}
    className={`group flex items-center gap-1 whitespace-nowrap ${navTextClass} ${
      accent ? "store-header-accent" : ""
    }`}
  >
    <span className={underline(open || active)}>{label}</span>
    <FiChevronDown
      aria-hidden
      className={`text-[13px] opacity-70 transition-transform duration-200 ${
        open ? "rotate-180" : ""
      }`}
    />
  </button>
);

const Dropdown = ({
  align,
  children,
}: {
  align: "center" | "right";
  children: React.ReactNode;
}) => (
  <div
    className={`absolute top-full z-10 pt-1 ${
      align === "center" ? "left-1/2 -translate-x-1/2" : "right-0"
    }`}
  >
    <div className="min-w-[220px] rounded-xl border border-gray-100 bg-white py-2 text-gray-800 shadow-[0_20px_45px_-20px_rgba(0,0,0,0.35)]">
      {children}
    </div>
  </div>
);

const DropdownLink = ({
  href,
  hint,
  strong,
  children,
}: {
  href: string;
  hint?: string;
  strong?: boolean;
  children: React.ReactNode;
}) => (
  <Link
    href={href}
    className={`flex items-center justify-between gap-6 px-5 py-2 text-sm transition hover:bg-[#faf3f5] hover:text-primary ${
      strong ? "font-semibold text-primary" : ""
    }`}
  >
    <span>{children}</span>
    {hint ? <span className="text-xs text-gray-400">{hint}</span> : null}
  </Link>
);

const DropdownHeading = ({ children }: { children: React.ReactNode }) => (
  <p className="px-5 pb-1 pt-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-gray-400">
    {children}
  </p>
);

const DropdownDivider = () => <div className="mx-5 my-2 h-px bg-gray-100" />;

const iconClass =
  "relative flex h-10 w-10 items-center justify-center rounded-full text-[20px] transition hover:bg-black/5";

const CountBadge = ({ count }: { count?: number }) =>
  count ? (
    <span className="absolute right-0.5 top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-white">
      {count}
    </span>
  ) : null;

const IconButton = ({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button type="button" aria-label={label} onClick={onClick} className={iconClass}>
    {children}
  </button>
);

const IconLink = ({
  href,
  label,
  count,
  className = "",
  children,
}: {
  href: string;
  label: string;
  count?: number;
  className?: string;
  children: React.ReactNode;
}) => (
  <Link href={href} aria-label={label} className={`${iconClass} ${className}`}>
    {children}
    <CountBadge count={count} />
  </Link>
);

const Avatar = ({ name, picture }: { name?: string; picture?: string }) => {
  if (picture) {
    return (
      <Image
        src={picture.includes("https") ? picture : generateProductImage(picture) ?? ""}
        alt=""
        width={28}
        height={28}
        className="h-7 w-7 rounded-full object-cover ring-1 ring-black/10"
      />
    );
  }
  return (
    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold uppercase text-white">
      {name?.slice(0, 1) || <FiUser />}
    </span>
  );
};
