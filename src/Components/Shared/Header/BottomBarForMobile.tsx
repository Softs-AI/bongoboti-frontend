"use client";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { signOut } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { redirect, usePathname } from "next/navigation";
import { ReactNode, useContext, useEffect, useState } from "react";
import {
  HiOutlineChartBar,
  HiOutlineClipboardList,
  HiOutlineLogout,
  HiOutlineUser,
} from "react-icons/hi";
import {
  AccountIcon,
  CartIcon,
  HomeIcon,
  ShopIcon,
  WishlistIcon,
} from "./HeaderIcons";

const ITEM =
  "relative flex h-[58px] w-full flex-col items-center justify-center gap-[3px] rounded-2xl text-xs leading-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#8a1538]";
const tone = (active: boolean) =>
  active
    ? "font-semibold text-[#8a1538] [&_.body]:fill-[#fbdfe6]"
    : "font-medium text-[#4a3d41]";

/** The gold thread over the page you are on. */
const Thread = () => (
  <span
    aria-hidden
    className="absolute top-0 h-[3px] w-7 rounded-b-full bg-[linear-gradient(to_right,#c9973f,#f3d9a4,#c9973f)]"
  />
);

const Count = ({ value, gold }: { value: number; gold?: boolean }) =>
  value > 0 ? (
    <span
      className={`absolute flex h-[19px] min-w-[19px] items-center justify-center rounded-full px-1 text-[11px] font-bold leading-none shadow-[0_0_0_2px_#fff] ${
        gold
          ? "-right-1 -top-1 bg-[#f3d9a4] text-[#5f0e27]"
          : "left-[calc(50%+5px)] top-[5px] bg-[#8a1538] text-white"
      }`}
    >
      {value > 99 ? "99+" : value}
    </span>
  ) : null;

const BarLink = ({
  href,
  name,
  active,
  count = 0,
  children,
}: {
  href: string;
  name: string;
  active: boolean;
  count?: number;
  children: ReactNode;
}) => (
  <Link
    href={href}
    aria-current={active ? "page" : undefined}
    className={`${ITEM} ${tone(active)}`}
  >
    {active ? <Thread /> : null}
    {children}
    <Count value={count} />
    {name}
  </Link>
);

/**
 * The phone's main navigation. What stands here is left out of the header and
 * the side menu at the same width.
 */
const BottomBarForMobile = () => {
  const pathname = usePathname() ?? "";
  const { localCartItems, userHeaderDetails }: ContextDataType =
    useContext(LocalDataContext);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => setMenuOpen(false), [pathname]);

  const user = userHeaderDetails?.userDetails;
  const cartCount = userHeaderDetails
    ? (userHeaderDetails.cartCount ?? 0)
    : (localCartItems?.length ?? 0);
  const inAccount =
    pathname.startsWith("/auth") || pathname.startsWith(ROUTES.DASHBOARD.HOME);

  return (
    <nav
      aria-label="Main"
      className="grid grid-cols-5 items-center rounded-[22px] border border-solid border-[#e6cfa3] bg-white px-1.5 shadow-[0_10px_30px_rgba(50,10,24,0.22)]"
    >
      <BarLink href={ROUTES.HOME} name="Home" active={pathname === ROUTES.HOME}>
        <HomeIcon />
      </BarLink>
      <BarLink
        href={ROUTES.PRODUCTS.HOME}
        name="Shop"
        active={pathname === ROUTES.PRODUCTS.HOME}
      >
        <ShopIcon />
      </BarLink>

      <Link
        href={ROUTES.CART}
        aria-current={pathname === ROUTES.CART ? "page" : undefined}
        className={`${ITEM} justify-end pb-[9px] font-semibold text-[#8a1538]`}
      >
        <span
          data-bottom-cart
          className="absolute -top-[20px] flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[linear-gradient(150deg,#8a1538,#5f0e27)] text-white shadow-[0_0_0_2px_#d9b26a,0_0_0_6px_#fff,0_10px_18px_rgba(50,10,24,0.3)]"
        >
          <CartIcon />
          <Count value={cartCount} gold />
        </span>
        Cart
      </Link>

      <BarLink
        href={ROUTES.WISHLIST}
        name="Wishlist"
        active={pathname === ROUTES.WISHLIST}
        count={userHeaderDetails?.wishlistCount ?? 0}
      >
        <WishlistIcon />
      </BarLink>

      {user?.name ? (
        <div className="relative">
          <button
            type="button"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className={`${ITEM} ${tone(inAccount || menuOpen)}`}
          >
            {inAccount ? <Thread /> : null}
            {user.profilePicture ? (
              <Image
                src={
                  user.profilePicture.includes("http")
                    ? user.profilePicture
                    : generateProductImage(user.profilePicture)
                }
                alt=""
                className="h-[26px] w-[26px] rounded-full object-cover"
                height={26}
                width={26}
              />
            ) : (
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#8a1538] text-[13px] font-bold text-white">
                {user.name.slice(0, 1)}
              </span>
            )}
            <span className="max-w-full truncate px-1 leading-[1.15]">
              {user.name.split(" ")[0]}
            </span>
          </button>
          {menuOpen ? (
            <UserMenuDropdownSmall userDetails={userHeaderDetails} />
          ) : null}
        </div>
      ) : (
        <BarLink href={ROUTES.LOG_IN("")} name="Account" active={inAccount}>
          <AccountIcon />
        </BarLink>
      )}
    </nav>
  );
};

export default BottomBarForMobile;

const UserMenuDropdownSmall = ({ userDetails }: { userDetails: any }) => {
  const name: string = userDetails?.userDetails?.name ?? "";
  const email: string = userDetails?.userDetails?.email ?? "";

  return (
    <div className="absolute bottom-[calc(100%+14px)] right-0 w-60 overflow-hidden rounded-2xl border border-solid border-[#e6cfa3] bg-white shadow-xl">
      {/* Header strip */}
      {name && (
        <div className="bg-gradient-to-r from-[#f9e7ec] to-[#f3ced7] px-4 py-3">
          <p className="m-0 truncate text-[15px] font-semibold text-gray-900">
            {name}
          </p>
          {email && (
            <p className="m-0 truncate text-[13px] text-[#4a3d41]">{email}</p>
          )}
        </div>
      )}

      {/* Menu items */}
      <nav className="flex flex-col py-1">
        <Link
          href={ROUTES.DASHBOARD.HOME}
          className="flex min-h-[46px] items-center gap-3 px-4 text-[15px] text-gray-700 transition hover:bg-[#fcf5f7] hover:text-[#8a1538]"
        >
          <HiOutlineChartBar className="flex-shrink-0 text-xl text-[#8a1538]" />
          Dashboard
        </Link>
        <Link
          href={ROUTES.DASHBOARD.ORDERS.HOME}
          className="flex min-h-[46px] items-center gap-3 px-4 text-[15px] text-gray-700 transition hover:bg-[#fcf5f7] hover:text-[#8a1538]"
        >
          <HiOutlineClipboardList className="flex-shrink-0 text-xl text-[#8a1538]" />
          My Orders
        </Link>
        <Link
          href={ROUTES.DASHBOARD.PROFILE}
          className="flex min-h-[46px] items-center gap-3 px-4 text-[15px] text-gray-700 transition hover:bg-[#fcf5f7] hover:text-[#8a1538]"
        >
          <HiOutlineUser className="flex-shrink-0 text-xl text-[#8a1538]" />
          Profile
        </Link>

        <div className="mx-3 my-1 border-t border-dashed border-gray-200" />

        {email ? (
          <button
            className="flex min-h-[46px] w-full items-center gap-3 px-4 text-[15px] text-red-500 transition hover:bg-red-50"
            onClick={() => {
              document.cookie = `GMK=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
              signOut();
              redirect(ROUTES.HOME);
            }}
          >
            <HiOutlineLogout className="flex-shrink-0 text-xl" />
            Log Out
          </button>
        ) : (
          <Link
            href={ROUTES.LOG_IN("")}
            className="flex min-h-[46px] items-center gap-3 px-4 text-[15px] font-medium text-[#8a1538] transition hover:bg-[#fcf5f7]"
          >
            Log In
          </Link>
        )}
      </nav>
    </div>
  );
};
