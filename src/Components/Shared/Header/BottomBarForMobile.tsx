"use client";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { signOut } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { redirect, usePathname, useRouter } from "next/navigation";
import React, { useContext } from "react";
import {
  AiFillHome,
  AiOutlineHeart,
  AiOutlineShoppingCart,
} from "react-icons/ai";
import { FaUserCircle } from "react-icons/fa";
import {
  HiOutlineChartBar,
  HiOutlineClipboardList,
  HiOutlineLogout,
  HiOutlineUser,
} from "react-icons/hi";
import { IoStorefrontSharp } from "react-icons/io5";

const BottomBarForMobile = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { localCartItems, userHeaderDetails }: ContextDataType =
    useContext(LocalDataContext);
  const [showBrandsModal, setShowBrandsModal] = React.useState(false);

  const isActive = (path: string) => pathname === path;
  return (
    <div className="w-full rounded-full bg-[#1B1B1B] px-5 py-1 shadow-[0_8px_24px_rgba(0,0,0,0.25)] ring-1 ring-white/10">
      <div className="grid grid-cols-5 items-center gap-x-1">
        <Link href={ROUTES.HOME} className="flex justify-start">
          <button
            className="flex flex-col items-center gap-0.5"
            aria-label="homePageButton"
          >
            <AiFillHome
              className={`text-xl ${isActive(ROUTES.HOME) ? "text-[#ee6385]" : "text-slate-200"}`}
            />
            <span
              className={`text-[10px] font-medium ${isActive(ROUTES.HOME) ? "text-[#ee6385]" : "text-slate-200"}`}
            >
              Home
            </span>
          </button>
        </Link>
        <Link href={ROUTES.PRODUCTS.HOME} className="flex justify-start">
          <div className="flex flex-col items-center">
            <button
              className="relative flex flex-col items-center gap-0.5"
              aria-label="wishListButton"
            >
              <IoStorefrontSharp
                className={`text-xl ${isActive("/products") ? "text-[#ee6385]" : "text-slate-200"}`}
              />
              <span
                className={`text-[10px] font-medium ${isActive("/products") ? "text-[#ee6385]" : "text-slate-200"}`}
              >
                Shop
              </span>
            </button>
          </div>
        </Link>

        {/* <Link href={ROUTES.WISHLIST} className="flex justify-start">
          <div className="flex flex-col items-center">
            <button
              className="relative flex flex-col items-center gap-0.5"
              aria-label="wishListButton"
            >
              <AiOutlineHeart
                className={`text-xl ${isActive(ROUTES.WISHLIST) ? "text-[#ee6385]" : "text-slate-200"}`}
              />
              <span
                className={`text-[10px] font-medium ${isActive(ROUTES.WISHLIST) ? "text-[#ee6385]" : "text-slate-200"}`}
              >
                Wishlist
                {userHeaderDetails?.wishlistCount ? (
                  <span className="bg-primary absolute -right-4 -top-2 rounded-full px-1.5 py-0.5 text-[10px] text-white">
                    ({userHeaderDetails?.wishlistCount})
                  </span>
                ) : (
                  ""
                )}
              </span>
            </button>
          </div>
        </Link> */}

        <Link
          href={ROUTES.CART}
          className={`mx-auto flex w-[60px] justify-center rounded-lg px-2 py-0.5 transition ${
            isActive(ROUTES.CART)
              ? "bg-[#8a1538] text-white"
              : "hover:bg-white/15 bg-white/10 text-slate-100"
          }`}
        >
          <div className="flex flex-col items-center">
            <button
              className="flex flex-col items-center gap-0.5"
              aria-label="cartButton"
            >
              <AiOutlineShoppingCart className="text-xl" />
              <span className="text-[10px] font-medium">
                Cart{" "}
                <span>
                  {userHeaderDetails?.cartCount ? (
                    <span>({userHeaderDetails?.cartCount})</span>
                  ) : !userHeaderDetails && localCartItems?.length ? (
                    <span>({localCartItems?.length})</span>
                  ) : (
                    ""
                  )}
                </span>
              </span>
            </button>
          </div>
        </Link>

        {/* <Link
          href="http://m.me/bongoboti"
          target="_blank"
          className="flex justify-end"
        >
          <button
            className="flex flex-col items-center gap-0.5"
            aria-label="messangerButton"
          >
            <BiMessageRounded
              className={`text-xl ${isActive("http://m.me/bongoboti") ? "text-[#ee6385]" : "text-slate-200"}`}
            />
            <span
              className={`text-[10px] font-medium ${isActive("http://m.me/bongoboti") ? "text-[#ee6385]" : "text-slate-200"}`}
            >
              Message
            </span>
          </button>
        </Link> */}
        <Link href={ROUTES.WISHLIST} className="flex justify-end">
          <div className="flex flex-col items-center">
            <button
              className="relative flex flex-col items-center gap-0.5"
              aria-label="wishListButton"
            >
              <AiOutlineHeart
                className={`text-xl ${isActive(ROUTES.WISHLIST) ? "text-[#ee6385]" : "text-slate-200"}`}
              />
              <span
                className={`text-[10px] font-medium ${isActive(ROUTES.WISHLIST) ? "text-[#ee6385]" : "text-slate-200"}`}
              >
                Wishlist
                {userHeaderDetails?.wishlistCount ? (
                  <span className="bg-primary absolute -right-4 -top-2 rounded-full px-1.5 py-0.5 text-[10px] text-white">
                    ({userHeaderDetails?.wishlistCount})
                  </span>
                ) : (
                  ""
                )}
              </span>
            </button>
          </div>
        </Link>

        <Link href="#" className="ml-auto flex justify-center">
          <button
            className="relative flex flex-col items-center gap-0.5"
            onClick={() => {
              if (userHeaderDetails?.userDetails?.name) {
                setShowBrandsModal(!showBrandsModal);
              } else {
                router.push(ROUTES.LOG_IN(""));
              }
            }}
            aria-label="UserButton"
          >
            <div className="text-white">
              {userHeaderDetails?.userDetails?.profilePicture ? (
                <Image
                  src={
                    userHeaderDetails?.userDetails?.profilePicture?.includes(
                      "http",
                    )
                      ? userHeaderDetails?.userDetails?.profilePicture
                      : generateProductImage(
                          userHeaderDetails?.userDetails?.profilePicture,
                        )
                  }
                  alt="profile"
                  className="rounded-full"
                  height={22}
                  width={22}
                  style={{ height: "22px", width: "22px" }}
                />
              ) : (
                <>
                  {userHeaderDetails?.userDetails?.name ? (
                    <div className="flex flex-col items-center">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-black">
                        {userHeaderDetails?.userDetails?.name.slice(0, 1)}
                      </span>
                      <span className="text-[10px] text-white">
                        {userHeaderDetails?.userDetails?.name?.split(" ")[0]}
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <FaUserCircle className="text-xl text-white" />
                      <span className="text-[10px] text-white">Account</span>
                    </div>
                  )}
                </>
              )}
            </div>
            {showBrandsModal && (
              <UserMenuDropdownSmall userDetails={userHeaderDetails} />
            )}
          </button>
        </Link>
      </div>
    </div>
  );
};

export default BottomBarForMobile;

const UserMenuDropdownSmall = ({ userDetails }: { userDetails: any }) => {
  const name: string = userDetails?.userDetails?.name ?? "";
  const email: string = userDetails?.userDetails?.email ?? "";

  return (
    <div className="absolute bottom-[44px] right-[-8px] w-52 overflow-hidden rounded-xl border border-[#edcfd6] bg-white shadow-xl">
      {/* Header strip */}
      {name && (
        <div className="bg-gradient-to-r from-[#f9e7ec] to-[#f3ced7] px-4 py-3">
          <p className="truncate text-xs font-semibold text-gray-900">{name}</p>
          {email && (
            <p className="truncate text-[10px] text-gray-500">{email}</p>
          )}
        </div>
      )}

      {/* Menu items */}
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
  );
};
