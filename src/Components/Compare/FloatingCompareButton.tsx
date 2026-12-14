"use client";

import { useCartDrawerOpen } from "@/Components/utils/cartDrawerEvents";
import { ROUTES } from "@/Routes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MdCompareArrows } from "react-icons/md";
import { useCompareList } from "./compareList";

/**
 * Floating shortcut to the compare page, bottom-left — the mirror of the
 * Bongobotika launcher on the right, at the same height so the two read as a pair.
 */
const FloatingCompareButton = () => {
  const pathname = usePathname();
  const isCartDrawerOpen = useCartDrawerOpen();
  const list = useCompareList();

  // Same screens the Bongobotika launcher steps aside on, plus the compare page
  // itself, where the button would only link to where you already are.
  if (
    pathname?.startsWith("/compare") ||
    // The supershop's movable trolley owns the bottom of that screen.
    pathname?.startsWith("/supershop") ||
    pathname?.startsWith("/checkout") ||
    pathname === "/cart" ||
    pathname === "/no-user/cart" ||
    isCartDrawerOpen
  ) {
    return null;
  }

  // Matches the Bongobotika launcher: just above the mobile bottom nav. On a
  // phone's product page both are hidden — the Add to Cart / Buy Now buttons
  // and the floating bar fill the bottom of the screen there.
  const visibility = pathname?.startsWith("/product/") ? "hidden md:flex" : "flex";

  return (
    <Link
      href={ROUTES.COMPARE(list)}
      aria-label={
        list.length
          ? `Compare ${list.length} selected product${list.length > 1 ? "s" : ""}`
          : "Compare products"
      }
      className={`fixed bottom-[76px] left-4 z-[998] items-center gap-2 rounded-full border-2 border-[#f3b6c6] bg-white px-4 py-3 text-primary shadow-lg transition hover:bg-[#fbeff2] md:bottom-4 ${visibility}`}
    >
      <MdCompareArrows className="text-lg" />
      <span className="text-sm font-medium">Compare</span>
      {list.length ? (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold leading-none text-white">
          {list.length}
        </span>
      ) : null}
    </Link>
  );
};

export default FloatingCompareButton;
