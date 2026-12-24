import { HomeIcon } from "@/Components/Shared/Header/HeaderIcons";
import { displayFont } from "@/utils/displayFont";
import Link from "next/link";
import React from "react";

export type BreadcrumbItem = {
  label: string;
  href?: string;
  current?: boolean;
};

interface Props {
  items: BreadcrumbItem[];
  className?: string;
}

const LABEL = "block max-w-[160px] truncate sm:max-w-[220px] lg:max-w-[400px]";

/** The way back up from a page: grey links on gold arrows, then where you are. */
const Breadcrumbs = ({ items, className = "" }: Props) => {
  if (!items?.length) return null;

  return (
    <nav aria-label="Breadcrumb" className={`w-full ${className}`}>
      <ol className="m-0 flex list-none items-center overflow-x-auto whitespace-nowrap p-0 text-[15px] leading-6 text-[#6d5a60] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item, idx) => {
          const isCurrent = Boolean(item.current || idx === items.length - 1);
          const isHome = item.href === "/";

          return (
            <li key={`${item.label}-${idx}`} className="m-0 flex items-center">
              {idx > 0 && (
                <svg
                  aria-hidden
                  viewBox="0 0 8 12"
                  width="7"
                  height="11"
                  fill="none"
                  stroke="#c9973f"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mx-3 shrink-0"
                >
                  <path d="m1.5 1 5 5-5 5" />
                </svg>
              )}
              {item.href && !isCurrent ? (
                <Link
                  href={item.href}
                  className="flex min-h-[36px] items-center gap-1.5 rounded-md decoration-[#d9b26a] decoration-[1.5px] underline-offset-[6px] transition-colors hover:text-[#8a1538] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#8a1538]"
                >
                  {isHome ? (
                    <span className="text-[#8a1538] [&>svg]:block [&>svg]:h-5 [&>svg]:w-5">
                      <HomeIcon />
                    </span>
                  ) : null}
                  <span className={LABEL}>{item.label}</span>
                </Link>
              ) : (
                <span
                  className={`${LABEL} ${
                    isCurrent
                      ? `${displayFont.className} text-[17px] font-semibold text-[#5f0e27]`
                      : ""
                  }`}
                  aria-current={isCurrent ? "page" : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
