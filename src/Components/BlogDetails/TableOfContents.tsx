"use client";

import { useEffect, useState } from "react";
import { FiChevronDown, FiList } from "react-icons/fi";
import type { TocItem } from "@/utils/blogFormat";

/**
 * "In this article": links to every h2/h3. Highlights the section in view.
 * Collapsible on mobile (rendered once inline above the content), sticky in
 * the sidebar on desktop.
 */
const TableOfContents = ({
  items,
  variant = "sidebar",
}: {
  items: TocItem[];
  variant?: "sidebar" | "inline";
}) => {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!items.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-120px 0px -65% 0px" },
    );
    items.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [items]);

  if (items.length < 2) return null;

  const list = (
    <ol className="space-y-0.5 border-l border-[#eddadf]">
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            onClick={() => setOpen(false)}
            className={`-ml-px block border-l-2 py-1.5 text-sm leading-snug transition ${
              item.level === 3 ? "pl-6 text-[13px]" : "pl-3"
            } ${
              active === item.id
                ? "border-[#8a1538] font-medium text-[#6b1030]"
                : "border-transparent text-gray-600 hover:border-gray-300 hover:text-gray-900"
            }`}
          >
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );

  if (variant === "inline") {
    return (
      <nav aria-label="Table of contents" className="mb-8 rounded-2xl border border-[#eddadf] bg-[#faf3f5] lg:hidden">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold text-gray-900"
        >
          <span className="inline-flex items-center gap-2">
            <FiList className="h-4 w-4 text-[#8a1538]" /> In this article
          </span>
          <FiChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
        </button>
        {open ? <div className="px-4 pb-4">{list}</div> : null}
      </nav>
    );
  }

  return (
    <nav aria-label="Table of contents">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">
        In this article
      </p>
      {list}
    </nav>
  );
};

export default TableOfContents;
