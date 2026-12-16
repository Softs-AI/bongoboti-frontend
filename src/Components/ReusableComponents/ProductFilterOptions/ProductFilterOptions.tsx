"use client";
import {
  Option,
  fabricsList,
  occasionsList,
} from "@/Components/utils/filterOptionData";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { useRouter, useSearchParams } from "next/navigation";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { FiCheck, FiChevronDown, FiSearch, FiSliders, FiX } from "react-icons/fi";

interface Props {
  pageType: string;
  brandName?: string;
  categoryName?: string;
  /**
   * "bar": one row of filter pills with drop-down panels (desktop).
   * "panel": stacked chip groups, for the mobile filter drawer.
   */
  variant?: "bar" | "panel";
}

type FilterKey = "brand" | "productType" | "category" | "occasion" | "fabric";

interface FilterGroup {
  key: FilterKey;
  label: string;
  options: Option[];
}

/** Lists longer than this get a search box (bar) or "show all" (panel). */
const LONG_LIST = 8;

/**
 * Product filters: occasion, fabric, category and brand, kept in the URL.
 * Single choice per group; picking the current value again clears it. On a
 * brand or category page that group is fixed by the page, so it is hidden.
 */
const ProductFilterOptions = ({
  pageType,
  brandName,
  categoryName,
  variant = "bar",
}: Props) => {
  const { brands, categories }: ContextDataType = useContext(LocalDataContext);
  const router = useRouter();
  const searchParams = useSearchParams();

  const values: Record<FilterKey, string> = {
    brand: pageType === "brand" ? brandName || "" : searchParams.get("brand") || "",
    productType: searchParams.get("productType") || "",
    category:
      pageType === "category"
        ? categoryName || ""
        : searchParams.get("category") || "",
    occasion: searchParams.get("occasion") || "",
    fabric: searchParams.get("fabric") || "",
  };

  const groups: FilterGroup[] = useMemo(() => {
    const toOptions = (list?: { slug: string; name: string }[]) =>
      (list ?? []).map((item) => ({ value: item.slug, label: item.name }));
    const withoutAll = (list: Option[]) => list.filter((o) => o.value);

    const all: (FilterGroup | null)[] = [
      { key: "occasion", label: "Occasion", options: withoutAll(occasionsList) },
      { key: "fabric", label: "Fabric", options: withoutAll(fabricsList) },
      pageType === "category"
        ? null
        : { key: "category", label: "Category", options: toOptions(categories) },
      pageType === "brand"
        ? null
        : { key: "brand", label: "Brand", options: toOptions(brands) },
    ];
    return all.filter((g): g is FilterGroup => Boolean(g?.options.length));
  }, [brands, categories, pageType]);

  const labelFor = (key: FilterKey, value: string) =>
    groups.find((g) => g.key === key)?.options.find((o) => o.value === value)
      ?.label || value;

  const setFilter = (key: FilterKey, value: string) => {
    const next = { ...values, [key]: value };

    // Fixed by the page itself.
    if (pageType === "brand") next.brand = brandName || "";
    if (pageType === "category") next.category = categoryName || "";

    const params = new URLSearchParams();
    (["brand", "productType", "category", "occasion", "fabric"] as FilterKey[]).forEach(
      (k) => {
        if (next[k]) params.set(k, next[k]);
      },
    );
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  const toggle = (key: FilterKey, value: string) =>
    setFilter(key, values[key] === value ? "" : value);

  const clearAll = () => {
    if (pageType === "brand" && brandName) return router.push(`/brand/${brandName}`);
    if (pageType === "category" && categoryName)
      return router.push(`/category/${categoryName}`);
    router.push(`/products`);
  };

  const active = groups
    .map((g) => ({ group: g, value: values[g.key] }))
    .filter((a) => a.value);

  if (variant === "panel") {
    return (
      <div className="space-y-7">
        {groups.map((group) => (
          <PanelGroup
            key={group.key}
            group={group}
            selected={values[group.key]}
            onToggle={(value) => toggle(group.key, value)}
          />
        ))}
        {active.length ? (
          <button
            type="button"
            onClick={clearAll}
            className="h-11 w-full rounded-full border border-gray-300 text-xs font-semibold uppercase tracking-[0.18em] text-gray-700 transition hover:border-gray-900"
          >
            Clear all filters
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center gap-2 border-y border-[#ecdfe2] py-3">
        <span className="mr-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
          <FiSliders className="h-3.5 w-3.5" aria-hidden />
          Filter by
        </span>

        {groups.map((group) => (
          <FilterPopover
            key={group.key}
            group={group}
            selected={values[group.key]}
            selectedLabel={labelFor(group.key, values[group.key])}
            onToggle={(value) => toggle(group.key, value)}
          />
        ))}

        {active.length ? (
          <button
            type="button"
            onClick={clearAll}
            className="ml-auto text-xs font-semibold uppercase tracking-[0.16em] text-gray-500 underline-offset-4 transition hover:text-primary hover:underline"
          >
            Clear all
          </button>
        ) : null}
      </div>

      {active.length ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {active.map(({ group, value }) => (
            <button
              key={group.key}
              type="button"
              onClick={() => setFilter(group.key, "")}
              aria-label={`Remove ${group.label}: ${labelFor(group.key, value)}`}
              className="group inline-flex items-center gap-2 rounded-full bg-[#f6ecee] py-1.5 pl-3.5 pr-2 text-xs text-[#6b1030] transition hover:bg-[#efdde2]"
            >
              <span className="text-[#6b1030]/60">{group.label}:</span>
              <span className="font-semibold">{labelFor(group.key, value)}</span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/70 transition group-hover:bg-white">
                <FiX className="h-3 w-3" />
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default ProductFilterOptions;

/* ------------------------------------------------------------------------ */

const chipClass = (on: boolean) =>
  `inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-[13px] transition ${
    on
      ? "border-[#200f13] bg-[#200f13] font-medium text-white"
      : "border-gray-200 bg-white text-gray-700 hover:border-gray-900"
  }`;

/** One filter pill and its drop-down panel (bar variant). */
const FilterPopover = ({
  group,
  selected,
  selectedLabel,
  onToggle,
}: {
  group: FilterGroup;
  selected: string;
  selectedLabel: string;
  onToggle: (value: string) => void;
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const isLong = group.options.length > LONG_LIST;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const shown = query
    ? group.options.filter((o) =>
        o.label.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : group.options;

  const pick = (value: string) => {
    onToggle(value);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-10 items-center gap-2 rounded-full border px-4 text-[13px] transition ${
          selected
            ? "border-[#200f13] bg-[#200f13] text-white"
            : open
              ? "border-gray-900 bg-white text-gray-900"
              : "border-gray-200 bg-white text-gray-700 hover:border-gray-900"
        }`}
      >
        <span className="font-medium">{group.label}</span>
        {selected ? (
          <span className="max-w-[140px] truncate text-white/75">· {selectedLabel}</span>
        ) : null}
        <FiChevronDown
          aria-hidden
          className={`h-4 w-4 opacity-70 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open ? (
        <div className="absolute left-0 top-full z-40 mt-2 w-[300px] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_24px_50px_-20px_rgba(32,15,19,0.4)]">
          <div className="flex items-center justify-between px-4 pb-2 pt-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-400">
              {group.label}
            </p>
            {selected ? (
              <button
                type="button"
                onClick={() => pick(selected)}
                className="text-xs font-medium text-primary hover:underline"
              >
                Clear
              </button>
            ) : null}
          </div>

          {isLong ? (
            <>
              <div className="px-4 pb-2">
                <div className="flex h-10 items-center gap-2 rounded-xl bg-[#f7f1ef] px-3">
                  <FiSearch className="h-4 w-4 text-gray-400" aria-hidden />
                  <input
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={`Search ${group.label.toLowerCase()}`}
                    className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
                  />
                </div>
              </div>
              <ul className="max-h-72 overflow-y-auto px-2 pb-2">
                {shown.length ? (
                  shown.map((option) => {
                    const on = option.value === selected;
                    return (
                      <li key={option.value}>
                        <button
                          type="button"
                          onClick={() => pick(option.value)}
                          className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-[#faf3f5] ${
                            on ? "font-semibold text-[#200f13]" : "text-gray-700"
                          }`}
                        >
                          {option.label}
                          {on ? <FiCheck className="h-4 w-4 text-primary" /> : null}
                        </button>
                      </li>
                    );
                  })
                ) : (
                  <li className="px-3 py-6 text-center text-sm text-gray-400">
                    No matches
                  </li>
                )}
              </ul>
            </>
          ) : (
            <div className="flex flex-wrap gap-2 px-4 pb-4 pt-1">
              {group.options.map((option) => {
                const on = option.value === selected;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => pick(option.value)}
                    aria-pressed={on}
                    className={chipClass(on)}
                  >
                    {on ? <FiCheck className="h-3.5 w-3.5" aria-hidden /> : null}
                    {option.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};

/** One group of chips in the mobile drawer (panel variant). */
const PanelGroup = ({
  group,
  selected,
  onToggle,
}: {
  group: FilterGroup;
  selected: string;
  onToggle: (value: string) => void;
}) => {
  const [expanded, setExpanded] = useState(false);
  const isLong = group.options.length > LONG_LIST;
  // Keep the chosen one visible even while the list is collapsed.
  const shown =
    isLong && !expanded
      ? [
          ...group.options.slice(0, LONG_LIST),
          ...group.options
            .slice(LONG_LIST)
            .filter((o) => o.value === selected),
        ]
      : group.options;

  return (
    <section>
      <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
        {group.label}
      </h3>
      <div className="flex flex-wrap gap-2">
        {shown.map((option) => {
          const on = option.value === selected;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onToggle(option.value)}
              aria-pressed={on}
              className={chipClass(on)}
            >
              {on ? <FiCheck className="h-3.5 w-3.5" aria-hidden /> : null}
              {option.label}
            </button>
          );
        })}
      </div>
      {isLong ? (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="mt-3 text-xs font-semibold text-primary hover:underline"
        >
          {expanded ? "Show less" : `Show all ${group.options.length}`}
        </button>
      ) : null}
    </section>
  );
};
