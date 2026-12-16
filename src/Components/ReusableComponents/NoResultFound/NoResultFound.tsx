import { ROUTES } from "@/Routes";
import Link from "next/link";
import { displayFont } from "@/utils/displayFont";
import { AiOutlineHeart, AiOutlineShoppingCart } from "react-icons/ai";
import { FiSearch } from "react-icons/fi";

/** Weaves suggested on the empty wishlist, each linking to its origin page. */
const WISHLIST_SUGGESTIONS = [
  { label: "Dhakai Jamdani", href: "/origin/dhakai" },
  { label: "Tangail", href: "/origin/tangail" },
  { label: "Benarasi", href: "/origin/benarasi" },
  { label: "Combo deals", href: "/combo" },
];

export const NoWishlistFound = () => {
  return (
    <div className="relative mt-6 overflow-hidden rounded-3xl border border-[#efdfe3] bg-[radial-gradient(90%_70%_at_50%_0%,#fbeff2_0%,#fffaf8_55%,#ffffff_100%)] px-5 py-14 text-center md:mt-8 md:py-20">
      {/* Heart in two soft rings, with a little gold spark. */}
      <div className="relative mx-auto h-32 w-32">
        <span className="absolute inset-0 rounded-full border border-[#e8c9d1]" />
        <span className="absolute inset-3 rounded-full border border-dashed border-[#e3b9c4]" />
        <span className="absolute inset-6 flex items-center justify-center rounded-full bg-white shadow-[0_18px_40px_-18px_rgba(107,16,48,0.55)]">
          <AiOutlineHeart className="h-9 w-9 text-primary" />
        </span>
        <span className="absolute right-3 top-2 h-2.5 w-2.5 rotate-45 rounded-[2px] bg-[#d9b26a]" />
        <span className="absolute bottom-5 left-2 h-1.5 w-1.5 rotate-45 rounded-[1px] bg-[#d9b26a]/70" />
      </div>

      <h2
        className={`${displayFont.className} mt-8 text-3xl font-semibold text-[#200f13] md:text-4xl`}
      >
        Your wishlist is <span className="italic text-primary">waiting</span>
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-500 md:text-base">
        Tap the heart on any saree you love and it will wait for you here,
        ready when you are.
      </p>

      <Link
        href={ROUTES.PRODUCTS.HOME}
        className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-[#200f13] px-8 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-[0_14px_30px_-14px_rgba(32,15,19,0.8)] transition hover:bg-primary"
      >
        Explore sarees
      </Link>

      <div className="mt-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gray-400">
          Or start with a weave
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {WISHLIST_SUGGESTIONS.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="rounded-full border border-gray-200 bg-white px-4 py-2 text-[13px] text-gray-700 transition hover:border-[#200f13] hover:text-[#200f13]"
            >
              {s.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export const NoCartItemFound = () => {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-gradient-to-b from-[#fcf3f5] via-white to-[#f5d6de] px-4 py-12">
      <div className="w-full max-w-lg text-center">
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-[#8a153814]">
          <AiOutlineShoppingCart className="text-5xl text-[#8a1538]" />
        </div>
        <h2 className="mb-2 text-2xl font-semibold text-gray-900 md:text-3xl">
          Your cart is empty
        </h2>
        <p className="mb-8 text-sm text-gray-600 md:text-base">
          Looks like you haven&apos;t added anything to your cart yet. Start
          shopping to fill it up!
        </p>
        <Link
          href={ROUTES.PRODUCTS.HOME}
          className="rounded-lg bg-[#8a1538] px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#6b1030] md:px-8 md:py-3.5 md:text-base"
        >
          Start Shopping
        </Link>
      </div>
    </div>
  );
};

export const NoProductsFound = () => {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-gradient-to-b from-[#fcf3f5] via-white to-[#f5d6de] px-4 py-12">
      <div className="w-full max-w-lg text-center">
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-[#8a153814]">
          <FiSearch className="text-5xl text-[#8a1538]" />
        </div>
        <h2 className="mb-2 text-2xl font-semibold text-gray-900 md:text-3xl">
          No products found
        </h2>
        <p className="mb-8 text-sm text-gray-600 md:text-base">
          We couldn&apos;t find any products matching your search. Try adjusting
          your filters or browse our full collection.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href={ROUTES.PRODUCTS.HOME}>
            <button className="rounded-lg bg-[#8a1538] px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#6b1030] md:px-8 md:py-3.5 md:text-base">
              Browse All Products
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};
