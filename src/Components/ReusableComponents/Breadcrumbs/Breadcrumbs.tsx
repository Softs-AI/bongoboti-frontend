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

const Breadcrumbs = ({ items, className }: Props) => {
  if (!items?.length) return null;

  return (
    <nav aria-label="Breadcrumb" className={`w-full ${className}`}>
      <ol className="scrollbar-hide flex items-center gap-x-0 overflow-x-auto whitespace-nowrap text-xs text-gray-500 md:gap-x-2">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          const isCurrent = Boolean(item.current || isLast);

          const content =
            item.href && !isCurrent ? (
              <Link
                href={item.href}
                className="max-w-[120px] truncate transition hover:text-[#8a1538] sm:max-w-[200px] lg:max-w-[400px]"
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={`max-w-[120px] truncate sm:max-w-[200px] lg:max-w-[400px] ${
                  isCurrent ? "font-medium text-gray-900" : ""
                }`}
                aria-current={isCurrent ? "page" : undefined}
              >
                {item.label}
              </span>
            );

          return (
            <li key={`${item.label}-${idx}`} className="flex items-center">
              {idx > 0 && (
                <span className="mx-2 select-none text-gray-300">/</span>
              )}
              {content}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;