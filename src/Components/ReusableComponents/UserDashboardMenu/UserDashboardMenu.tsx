"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ROUTES } from "@/Routes";
import { getUserDetailsApi } from "@/services/userServices";
import { useQuery } from "@tanstack/react-query";
import { signOut } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { IconType } from "react-icons";
import {
  FiCreditCard,
  FiGrid,
  FiLogOut,
  FiPackage,
  FiSettings,
  FiTrendingUp,
  FiUser,
} from "react-icons/fi";

const DEFAULT_AVATAR =
  "https://png.pngtree.com/element_our/20190604/ourmid/pngtree-user-avatar-boy-image_1482937.jpg";

interface NavItem {
  href: string;
  label: string;
  icon: IconType;
  isActive: (pathname: string) => boolean;
}

const UserDashboardMenu = ({ accessToken }: { accessToken?: string }) => {
  const pathname = usePathname();
  const router = useRouter();

  const { api, getKey } = getUserDetailsApi();
  const { data: userDetails } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    enabled: accessToken ? true : false,
  });

  const user = userDetails?.result;
  const avatar = user?.profilePicture
    ? user.profilePicture.includes("https")
      ? user.profilePicture
      : generateProductImage(user.profilePicture)
    : DEFAULT_AVATAR;

  const items: NavItem[] = [
    {
      href: ROUTES.DASHBOARD.HOME,
      label: "Dashboard",
      icon: FiGrid,
      isActive: (p) => p.split("/").pop() === "dashboard",
    },
    {
      href: ROUTES.DASHBOARD.ORDERS.HOME,
      label: "Orders",
      icon: FiPackage,
      isActive: (p) => p.includes("orders"),
    },
    {
      href: ROUTES.DASHBOARD.WALLET,
      label: "Wallet & Referrals",
      icon: FiCreditCard,
      isActive: (p) => p.includes("wallet"),
    },
    {
      href: ROUTES.DASHBOARD.PROFILE,
      label: "Profile",
      icon: FiUser,
      isActive: (p) => p.includes("profile"),
    },
    ...(user?.role === "collaborator"
      ? [
          {
            href: ROUTES.DASHBOARD.AFFILIATE_DASHBOARD,
            label: "Affiliate Dashboard",
            icon: FiTrendingUp,
            isActive: (p: string) => p.includes("affiliate-dashboard"),
          },
        ]
      : []),
    {
      href: ROUTES.DASHBOARD.ACCOUNT,
      label: "Account Details",
      icon: FiSettings,
      isActive: (p) => p.includes("account"),
    },
  ];

  const logout = () => {
    document.cookie = `GMK=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
    signOut();
    router.push(ROUTES.HOME);
  };

  return (
    <aside className="font-normal md:sticky md:top-28 md:w-60">
      <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm md:p-4">
        {/* Profile */}
        <div className="flex items-center gap-3 md:flex-col md:text-center">
          <Image
            src={avatar}
            alt={user?.name ?? "Profile picture"}
            height={80}
            width={80}
            className="h-12 w-12 rounded-full object-cover ring-2 ring-[#8a1538]/30 ring-offset-2 md:h-20 md:w-20"
          />
          <div className="min-w-0 flex-1 md:flex-none">
            <p className="truncate font-semibold text-gray-900">
              {user?.name ?? "My account"}
            </p>
            {user?.mobileNumber && (
              <p className="truncate text-xs text-gray-500">
                {user.mobileNumber}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-lg p-2 text-gray-500 hover:bg-rose-50 hover:text-rose-600 md:hidden"
            aria-label="Log out"
          >
            <FiLogOut />
          </button>
        </div>

        <div className="my-3 hidden border-t border-gray-100 md:block" />

        {/* Nav: a scrolling tab row on phones, a list on desktop */}
        <nav className="-mx-1 mt-3 flex gap-1 overflow-x-auto px-1 pb-1 md:mx-0 md:mt-0 md:flex-col md:overflow-visible md:p-0">
          {items.map(({ href, label, icon: Icon, isActive }) => {
            const active = isActive(pathname);
            return (
              <Link
                key={label}
                href={href}
                className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-[#8a1538] text-white shadow-sm shadow-[#8a1538]/20"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={logout}
          className="mt-4 hidden w-full items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 md:flex"
        >
          <FiLogOut /> Log out
        </button>
      </div>
    </aside>
  );
};

export default UserDashboardMenu;
