"use client";
import { ROUTES } from "@/Routes";
import { UserHeaderResponse } from "@/Types/userTypes";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  HiOutlineChartBar,
  HiOutlineClipboardList,
  HiOutlineLogout,
  HiOutlineUser,
} from "react-icons/hi";

const UserMenuDropdown = ({
  userDetails,
}: {
  userDetails: UserHeaderResponse;
}) => {
  const name = userDetails?.userDetails?.name ?? "";
  const email = userDetails?.userDetails?.email ?? "";

  return (
    // pt-2 + the negative-space pseudo bridge ensures hover doesn't break when
    // the cursor travels from the trigger button into the dropdown
    <div className="absolute right-0 top-full z-[200] pt-2">
      {/* transparent hover bridge — fills the gap so mouseLeave never fires */}
      <div className="absolute left-0 top-0 h-2 w-full" />

      <div className="w-56 overflow-hidden rounded-xl border border-[#edcfd6] bg-white shadow-xl">
        {/* User info header */}
        {name && (
          <div className="bg-gradient-to-r from-[#f9e7ec] to-[#f3ced7] px-4 py-3">
            <p className="truncate text-sm font-semibold text-gray-900">
              {name}
            </p>
            {email && (
              <p className="truncate text-[11px] text-gray-500">{email}</p>
            )}
          </div>
        )}

        {/* Nav items */}
        <nav className="flex flex-col py-1">
          <Link
            href={ROUTES.DASHBOARD.HOME}
            className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-700 transition hover:bg-[#fcf5f7] hover:text-[#8a1538]"
          >
            <HiOutlineChartBar className="flex-shrink-0 text-base text-[#8a1538]" />
            Dashboard
          </Link>
          <Link
            href={ROUTES.DASHBOARD.ORDERS.HOME}
            className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-700 transition hover:bg-[#fcf5f7] hover:text-[#8a1538]"
          >
            <HiOutlineClipboardList className="flex-shrink-0 text-base text-[#8a1538]" />
            My Orders
          </Link>
          <Link
            href={ROUTES.DASHBOARD.PROFILE}
            className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-700 transition hover:bg-[#fcf5f7] hover:text-[#8a1538]"
          >
            <HiOutlineUser className="flex-shrink-0 text-base text-[#8a1538]" />
            Profile
          </Link>

          <div className="mx-3 my-1 border-t border-dashed border-gray-200" />

          {email ? (
            <button
              className="flex w-full items-center gap-3 px-4 py-2.5 text-xs text-red-500 transition hover:bg-red-50"
              onClick={() => {
                document.cookie = `GMK=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
                signOut();
                redirect(ROUTES.HOME);
              }}
            >
              <HiOutlineLogout className="flex-shrink-0 text-base" />
              Log Out
            </button>
          ) : (
            <Link
              href={ROUTES.LOG_IN("")}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-[#8a1538] transition hover:bg-[#fcf5f7]"
            >
              Log In
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
};

export default UserMenuDropdown;
