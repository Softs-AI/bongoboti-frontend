import { ROUTES } from "@/Routes";
import Link from "next/link";
import { AiOutlineHeart, AiOutlineShoppingCart } from "react-icons/ai";
import { FiSearch } from "react-icons/fi";

export const NoWishlistFound = () => {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-gradient-to-b from-[#fcf3f5] via-white to-[#f5d6de] px-4 py-12">
      <div className="w-full max-w-lg text-center">
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-[#8a153814]">
          <AiOutlineHeart className="text-5xl text-[#8a1538]" />
        </div>
        <h2 className="mb-2 text-2xl font-semibold text-gray-900 md:text-3xl">
          Your wishlist is empty
        </h2>
        <p className="mb-8 text-sm text-gray-600 md:text-base">
          Start adding products you love to your wishlist and they&apos;ll
          appear here
        </p>
        <Link
          href={ROUTES.PRODUCTS.HOME}
          className="rounded-lg bg-[#8a1538] px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#6b1030] md:px-8 md:py-3.5 md:text-base"
        >
          Browse Products
        </Link>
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
