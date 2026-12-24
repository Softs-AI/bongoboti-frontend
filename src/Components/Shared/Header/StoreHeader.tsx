"use client";
import { OfferCountdownBar } from "@/Components/ReusableComponents/OfferPrice/OfferCountdown";
import MegaPanel, {
  type MegaKey,
} from "@/Components/Shared/LowerNavbar/MegaPanel";
import { attributesFor } from "@/services/attributeServices";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { usePresence } from "@/hooks/usePresence";
import { ROUTES } from "@/Routes";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { FiChevronDown } from "react-icons/fi";
import { PiUserLight, PiXLight } from "react-icons/pi";
import logo from "../../../dummyImages/logo.png";
import BottomBarForMobile from "./BottomBarForMobile";
import {
  AccountIcon,
  CartIcon,
  MenuIcon,
  SearchIcon,
  WishlistIcon,
} from "./HeaderIcons";
import HeaderSearch from "./HeaderSearch";
import Sidebar from "./Sidebar";
import UserMenuDropdown from "./UserMenuDropdown";

type MenuKey = MegaKey | "account";

/** Scrolled this far (px), the header gains its shadow. */
const SHADOW_AFTER = 16;
/** Grace period before a hover menu closes, so diagonal mouse paths survive. */
const CLOSE_DELAY = 140;

interface Props {
  /** Show the offer countdown strip above the header. */
  showOfferCountdown?: boolean;
  zIndex?: number;
}

/**
 * The menu link the pointer still rests on after a click. Kept outside the
 * component because every page mounts a header of its own.
 */
let clickedLink: MenuKey | null = null;

/**
 * The site's one navigation bar.
 *
 * Sticky at the top of every page. From lg the logo sits in the middle with
 * the shopping links on its left and the rest, then the actions, on its right.
 */
const StoreHeader = ({ showOfferCountdown = true, zIndex = 99 }: Props) => {
  const pathname = usePathname();
  const {
    localCartItems,
    userHeaderDetails,
    navbarOffers,
    prefetchTaxonomyFilters,
    attributes,
  }: ContextDataType = useContext(LocalDataContext);

  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<MenuKey | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const hasMenuAttributes = attributesFor(attributes, "showInMenu").length > 0;

  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** When the current menu was opened by hover; see `toggleMenu`. */
  const openedAt = useRef(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > SHADOW_AFTER);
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

  const megaMenu = menu === "account" ? null : menu;
  const scrim = usePresence(megaMenu || searchOpen ? true : null, 240);

  /* One gold thread under the links: it slides to the link pointed at, and
     rests under the open menu or the current page. */
  const navRef = useRef<HTMLDivElement>(null);
  const threadRef = useRef<HTMLSpanElement>(null);
  const moveThread = useCallback((to?: Element | null) => {
    const nav = navRef.current;
    const thread = threadRef.current;
    if (!nav || !thread) return;
    const target =
      to ??
      nav.querySelector('[data-nav-item][aria-expanded="true"]') ??
      nav.querySelector("[data-nav-item][data-current]");
    const box = target?.getBoundingClientRect();
    if (!box?.width) {
      thread.style.opacity = "0";
      return;
    }
    // Appearing from nothing it starts in place; only later moves slide.
    const appearing = thread.style.opacity !== "1";
    if (appearing) thread.style.transitionProperty = "opacity";
    thread.style.transform = `translateX(${box.left - nav.getBoundingClientRect().left}px) scaleX(${box.width})`;
    if (appearing) {
      void thread.offsetWidth;
      thread.style.transitionProperty = "";
    }
    thread.style.opacity = "1";
  }, []);
  useEffect(() => {
    moveThread();
    if (!navRef.current) return;
    // Also fires when the font or the offers arrive and the links shift.
    const observer = new ResizeObserver(() => moveThread());
    observer.observe(navRef.current);
    return () => observer.disconnect();
  }, [menu, pathname, searchOpen, moveThread]);

  /** Not for the link just clicked: its menu would cover the page it led to. */
  const hoverMenu = (key: MenuKey) => {
    if (key === clickedLink) return;
    clickedLink = null;
    openMenu(key);
  };

  const triggerProps = (key: MenuKey) => ({
    type: "button" as const,
    "aria-haspopup": true,
    "aria-expanded": menu === key,
    onMouseEnter: () => hoverMenu(key),
    onMouseLeave: () => {
      clickedLink = null;
    },
    onClick: () => toggleMenu(key),
  });

  return (
    <>
      {showOfferCountdown && <OfferCountdownBar />}

      <header
        className="store-header sticky top-0"
        data-scrolled={scrolled || undefined}
        data-clear={(!scrolled && !menu && !searchOpen) || undefined}
        style={{ zIndex }}
        onMouseLeave={scheduleClose}
      >
        <div
          ref={navRef}
          className="relative mx-auto grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:px-6 lg:h-20 lg:gap-8 lg:px-10 xl:px-16"
          onMouseOver={(event) => {
            const item = (event.target as Element).closest("[data-nav-item]");
            if (item) moveThread(item);
          }}
          onMouseLeave={() => moveThread()}
        >
          <span
            ref={threadRef}
            aria-hidden
            className="nav-thread hidden lg:block"
          />

          {/* ---------- left: menu button (small screens) / shopping links ---------- */}
          <div className="flex items-center">
            <button
              type="button"
              aria-label="Open menu"
              className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-[#5f0e27] transition-colors duration-200 hover:bg-[#fbeef1] lg:hidden"
              onClick={() => setDrawerOpen(true)}
            >
              <MenuIcon />
            </button>
            <nav
              aria-label="Shop"
              className={navClass}
              onMouseLeave={scheduleClose}
            >
              <NavLink
                href={ROUTES.PRODUCTS.HOME}
                active={pathname === ROUTES.PRODUCTS.HOME}
                onMouseEnter={scheduleClose}
              >
                Collection
              </NavLink>

              {hasMenuAttributes && (
                <NavTrigger
                  label="Sarees"
                  open={menu === "sarees"}
                  {...triggerProps("sarees")}
                />
              )}
              <NavTrigger
                label="Categories"
                href={ROUTES.CATEGORIES}
                open={menu === "categories"}
                active={/^\/(categories|category|main-category)(\/|$)/.test(
                  pathname ?? "",
                )}
                {...triggerProps("categories")}
                onClick={() => {
                  clickedLink = "categories";
                  closeAll();
                }}
              />
            </nav>
          </div>

          <HeaderLogo />

          {/* ---------- right: the other links, then the actions ---------- */}
          <div className="flex items-center justify-end gap-5 min-[1760px]:gap-9">
            <nav
              aria-label="More"
              className={navClass}
              onMouseLeave={scheduleClose}
            >
              <NavLink
                href="/combo"
                active={pathname?.startsWith("/combo")}
                onMouseEnter={scheduleClose}
                className="hidden xl:flex"
              >
                Combo
              </NavLink>

              {navbarOffers?.length ? (
                <NavTrigger
                  label="Offers"
                  open={menu === "offers"}
                  active={pathname?.startsWith("/offers")}
                  {...triggerProps("offers")}
                />
              ) : (
                <NavLink
                  href="/offers"
                  active={pathname?.startsWith("/offers")}
                  onMouseEnter={scheduleClose}
                >
                  Offers
                </NavLink>
              )}

              <NavTrigger
                label="More"
                open={menu === "more"}
                {...triggerProps("more")}
              />
            </nav>

            <div className="header-actions flex items-center">
              <button
                type="button"
                aria-label="Search"
                aria-expanded={searchOpen}
                onClick={() => {
                  setMenu(null);
                  setSearchOpen((open) => !open);
                }}
                className="header-action"
              >
                <SearchIcon />
                <ActionName>Search</ActionName>
              </button>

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
                    className="header-action"
                  >
                    <Avatar name={user.name} picture={user.profilePicture} />
                    <ActionName>Account</ActionName>
                  </button>
                  {menu === "account" && (
                    <UserMenuDropdown userDetails={userHeaderDetails} />
                  )}
                </div>
              ) : (
                <ActionLink
                  href={ROUTES.LOG_IN("")}
                  name="Log in"
                  label="Log in or sign up"
                  className="max-md:hidden"
                >
                  <AccountIcon />
                </ActionLink>
              )}

              <ActionLink
                href={ROUTES.WISHLIST}
                name="Wishlist"
                count={wishlistCount}
                className="max-md:hidden"
              >
                <WishlistIcon />
              </ActionLink>

              {/* On a phone these three stand in the bar at the bottom. */}
              <ActionLink
                href={ROUTES.CART}
                name="Cart"
                count={cartCount}
                className="header-cart max-md:hidden"
                nameClass={displayFont.className}
              >
                {/* Products added to the cart fly here (flyToCartAnimation). */}
                <span data-cart-target className="flex">
                  <CartIcon />
                </span>
              </ActionLink>
            </div>
          </div>

          {/* Search: from lg it takes the links' place beside the logo; below
              that it opens as a second row, so the logo stays in view. */}
          {searchOpen && (
            <div className="store-header-search absolute inset-x-0 top-full z-10 flex items-center gap-2 bg-white px-4 pb-3 pt-1 sm:px-6 lg:inset-0 lg:grid lg:grid-cols-[minmax(156px,1fr)_minmax(0,48rem)_minmax(40px,1fr)] lg:gap-6 lg:px-10 lg:py-0 xl:px-16">
              <div className="hidden lg:block">
                <HeaderLogo />
              </div>
              <div className="min-w-0 flex-1">
                <HeaderSearch autoFocus onDone={() => setSearchOpen(false)} />
              </div>
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[25px] transition-colors duration-200 hover:bg-[#fbeef1] hover:text-[#8a1538]"
              >
                <PiXLight />
              </button>
            </div>
          )}
        </div>

        {/* ---------- full-width panels ---------- */}
        <MegaPanel
          menu={megaMenu}
          onMouseEnter={cancelClose}
          onNavigate={closeAll}
        />
      </header>

      {/* Dims the page behind an open panel; a click on it closes the panel. */}
      {scrim.shown && (
        <div
          aria-hidden
          className="store-scrim fixed inset-0 bg-[#200f13]/40"
          data-closing={scrim.closing || undefined}
          style={{ zIndex: zIndex - 1 }}
          onClick={closeAll}
        />
      )}

      <div className="store-tabbar fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 md:hidden">
        <BottomBarForMobile />
      </div>
      <Sidebar
        openFilterSlider={drawerOpen}
        setOpenFilterSlider={setDrawerOpen}
      />
    </>
  );
};

export default StoreHeader;

/* -------------------------------------------------------------------------- */

const HeaderLogo = () => (
  <Link href={ROUTES.HOME} aria-label="Bongoboti home">
    <Image
      src={logo}
      alt="Bongoboti"
      width={186}
      height={63}
      priority
      className="store-logo h-8 w-[96px] object-contain lg:h-[53px] lg:w-[156px] 2xl:h-[63px] 2xl:w-[186px]"
    />
  </Link>
);

const navClass =
  "hidden h-20 items-stretch gap-5 lg:flex xl:gap-6 min-[1760px]:gap-10";

const navTextClass = `${displayFont.className} store-nav-item text-[17px] font-medium min-[1760px]:text-[19px]`;

const NavLink = ({
  href,
  active,
  className = "",
  onMouseEnter,
  children,
}: {
  href: string;
  active?: boolean;
  className?: string;
  onMouseEnter?: () => void;
  children: React.ReactNode;
}) => (
  <Link
    href={href}
    onMouseEnter={onMouseEnter}
    data-nav-item
    data-current={active || undefined}
    aria-current={active ? "page" : undefined}
    className={`flex items-center whitespace-nowrap ${navTextClass} ${className}`}
  >
    {children}
  </Link>
);

/** Opens its menu when pointed at. With `href`, a click goes to that page. */
const NavTrigger = ({
  label,
  open,
  active,
  href,
  type,
  ...rest
}: {
  label: string;
  open: boolean;
  active?: boolean;
  href?: string;
  type: "button";
  "aria-haspopup": boolean;
  "aria-expanded": boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClick: () => void;
}) => {
  const shared = {
    ...rest,
    "data-nav-item": true,
    "data-current": active || undefined,
    className: `flex items-center gap-1.5 whitespace-nowrap ${navTextClass}`,
  };
  const content = (
    <>
      {label}
      <FiChevronDown
        aria-hidden
        className={`text-[13px] opacity-50 transition-transform duration-300 ${
          open ? "rotate-180" : ""
        }`}
      />
    </>
  );
  return href ? (
    <Link href={href} {...shared}>
      {content}
    </Link>
  ) : (
    <button type={type} {...shared}>
      {content}
    </button>
  );
};

/** An action's name: shown under its seal when pointed at (globals.css). */
const ActionName = ({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => <span className={`header-action__name ${className}`}>{children}</span>;

const ActionLink = ({
  href,
  name,
  label = name,
  count,
  className = "",
  nameClass,
  children,
}: {
  href: string;
  name: string;
  /** Read out instead of `name` where that alone is too short. */
  label?: string;
  count?: number;
  className?: string;
  nameClass?: string;
  children: React.ReactNode;
}) => (
  <Link
    href={href}
    aria-label={count ? `${label}, ${count} items` : label}
    className={`header-action ${className}`}
  >
    {children}
    <ActionName className={nameClass}>{name}</ActionName>
    {count ? (
      <span key={count} className="header-action__count">
        {count}
      </span>
    ) : null}
  </Link>
);

const Avatar = ({ name, picture }: { name?: string; picture?: string }) => {
  if (picture) {
    return (
      <Image
        src={
          picture.includes("https")
            ? picture
            : (generateProductImage(picture) ?? "")
        }
        alt=""
        width={28}
        height={28}
        className="h-7 w-7 rounded-full object-cover ring-1 ring-black/10"
      />
    );
  }
  return (
    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold uppercase text-white">
      {name?.slice(0, 1) || <PiUserLight />}
    </span>
  );
};
