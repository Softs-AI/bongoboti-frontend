"use client";

import { ROUTES } from "@/Routes";
import Link from "next/link";
import toast from "react-hot-toast";
import { MdCompareArrows } from "react-icons/md";
import {
  COMPARE_LIMIT,
  addToCompare,
  removeFromCompare,
  useCompareList,
} from "./compareList";

/**
 * "Compare" on a product page: adds the product to (or takes it off) the
 * compare list, and offers the way to the comparison.
 */
const CompareToggleButton = ({
  slug,
  className = "",
}: {
  slug: string;
  className?: string;
}) => {
  const list = useCompareList();
  const isAdded = list.includes(slug);

  const handleClick = () => {
    if (isAdded) {
      removeFromCompare(slug);
      toast("Removed from compare", { id: "compare-toggle" });
      return;
    }

    if (!addToCompare(slug)) {
      toast.error(
        <span>
          You can compare up to {COMPARE_LIMIT} products.{" "}
          <Link href={ROUTES.COMPARE(list)} className="font-semibold underline">
            Open compare
          </Link>
        </span>,
        { id: "compare-toggle" },
      );
      return;
    }

    const next = [...list, slug];
    toast.success(
      <span>
        Added to compare.{" "}
        <Link href={ROUTES.COMPARE(next)} className="font-semibold underline">
          {next.length > 1 ? `Compare ${next.length} now` : "View"}
        </Link>
      </span>,
      { id: "compare-toggle" },
    );
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isAdded}
      className={`flex items-center gap-1 rounded-lg py-1 text-sm font-medium transition ${
        isAdded ? "text-[#8a1538]" : "text-slate-600 hover:text-[#8a1538]"
      } ${className}`}
    >
      <MdCompareArrows className="text-lg" />
      <span>{isAdded ? "Added to compare" : "Compare"}</span>
    </button>
  );
};

export default CompareToggleButton;
