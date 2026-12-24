"use client";
import { Option } from "@/Components/utils/filterOptionData";
import { attributesFor } from "@/services/attributeServices";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { useRouter, useSearchParams } from "next/navigation";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { FiCheck, FiChevronDown, FiSearch, FiX } from "react-icons/fi";

interface Props {
  pageType: string;
  brandName?: string;
  categoryName?: string;
  /** The attribute value this page is about; its group is hidden. */
  fixed?: { attribute: string; value: string };
  /**
   * "bar": one row of filter pills with drop-down panels (desktop).
   * "panel": stacked chip groups, for the mobile filter drawer.
   */
  variant?: "bar" | "panel";
}

/** "brand", "category", "productType" or an attribute slug. */
type FilterKey = string;

interface FilterGroup {
  key: FilterKey;
  label: string;
  options: Option[];
  /** Attributes take several values at once, joined by commas. */
  multi?: boolean;
}

const selectedValues = (group: FilterGroup, value: string) =>
  group.multi ? value.split(",").filter(Boolean) : [value].filter(Boolean);

/** Lists longer than this get a search box (bar) or "show all" (panel). */
const LONG_LIST = 8;

/**
 * Product filters: the admin's filter attributes, category and brand, kept in
 * the URL. Picking a chosen value again clears it. On a
 * brand or category page that group is fixed by the page, so it is hidden.
 */
const ProductFilterOptions = ({
  pageType,
  brandName,
  categoryName,
  fixed,
  variant = "bar",
}: Props) => {
  const { brands, categories, attributes }: ContextDataType =
    useContext(LocalDataContext);
  const router = useRouter();
  const searchParams = useSearchParams();

  const fixedValues: Record<string, string> = {
    ...(pageType === "brand" ? { brand: brandName || "" } : {}),
    ...(pageType === "category" ? { category: categoryName || "" } : {}),
    ...(fixed ? { [fixed.attribute]: fixed.value } : {}),
  };
  const valueOf = (key: FilterKey) =>
    fixedValues[key] ?? (searchParams.get(key) || "");

  const groups: FilterGroup[] = useMemo(() => {
    const toOptions = (list?: { slug: string; name: string }[]) =>
      (list ?? []).map((item) => ({ value: item.slug, label: item.name }));

    const all: (FilterGroup | null)[] = [
      ...attributesFor(attributes, "showInFilters").map((a) =>
        a.slug === fixed?.attribute
          ? null
          : { key: a.slug, label: a.name, options: toOptions(a.values), multi: true },
      ),
      pageType === "category"
        ? null
        : { key: "category", label: "Category", options: toOptions(categories) },
      pageType === "brand"
        ? null
        : { key: "brand", label: "Brand", options: toOptions(brands) },
    ];
    return all.filter((g): g is FilterGroup => Boolean(g?.options.length));
  }, [attributes, brands, categories, fixed?.attribute, pageType]);

  const labelFor = (group: FilterGroup, value: string) =>
    selectedValues(group, value)
      .map((v) => group.options.find((o) => o.value === v)?.label || v)
      .join(", ");

  const push = (params: URLSearchParams) => {
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  const toggle = (group: FilterGroup, value: string) => {
    const chosen = selectedValues(group, valueOf(group.key));
    const next = chosen.includes(value)
      ? chosen.filter((v) => v !== value)
      : group.multi
        ? [...chosen, value]
        : [value];
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    for (const [key, fixedValue] of Object.entries(fixedValues)) {
      if (fixedValue) params.set(key, fixedValue);
    }
    if (next.length) params.set(group.key, next.join(","));
    else params.delete(group.key);
    push(params);
  };

  const clear = (group: FilterGroup) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    params.delete(group.key);
    for (const [key, fixedValue] of Object.entries(fixedValues)) {
      if (fixedValue) params.set(key, fixedValue);
    }
    push(params);
  };

  const clearAll = () => {
    if (pageType === "brand" && brandName) return router.push(`/brand/${brandName}`);
    if (pageType === "category" && categoryName)
      return router.push(`/category/${categoryName}`);
    if (fixed) return router.push(`/shop/${fixed.attribute}/${fixed.value}`);
    router.push(`/products`);
  };

  const active = groups
    .map((g) => ({ group: g, value: valueOf(g.key) }))
    .filter((a) => a.value);

  if (variant === "panel") {
    return (
      <div className="space-y-7">
        {groups.map((group) => (
          <PanelGroup
            key={group.key}
            group={group}
            selected={selectedValues(group, valueOf(group.key))}
            onToggle={(value) => toggle(group, value)}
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
    <div className="flex flex-wrap items-center gap-2">
      {groups.map((group) => (
        <FilterPopover
          key={group.key}
          group={group}
          selected={selectedValues(group, valueOf(group.key))}
          selectedLabel={labelFor(group, valueOf(group.key))}
          onToggle={(value) => toggle(group, value)}
          onClear={() => clear(group)}
        />
      ))}

      {active.length ? (
        <button
          type="button"
          onClick={clearAll}
          className="h-10 px-2 text-sm font-medium text-[#8a1538] underline-offset-4 hover:underline"
        >
          Clear all
        </button>
      ) : null}
    </div>
  );
};

export default ProductFilterOptions;

/* ------------------------------------------------------------------------ */

const chipClass = (on: boolean) =>
  `inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-[13px] transition ${
    on
      ? "border-[#8a1538] bg-[#8a1538] font-medium text-white"
      : "border-[#ecd9de] bg-white text-gray-700 hover:border-[#8a1538]"
  }`;

/** One filter pill and its drop-down panel (bar variant). */
const FilterPopover = ({
  group,
  selected,
  selectedLabel,
  onToggle,
  onClear,
}: {
  group: FilterGroup;
  selected: string[];
  selectedLabel: string;
  onToggle: (value: string) => void;
  onClear: () => void;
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

  // A group that takes several values stays open for the next pick.
  const pick = (value: string) => {
    onToggle(value);
    if (!group.multi) setOpen(false);
  };
  const reset = () => {
    onClear();
    setOpen(false);
  };
  const isSelected = selected.length > 0;

  return (
    <div ref={ref} className="relative">
      <div
        className={`flex h-10 items-center rounded-full text-sm transition-colors ${
          isSelected
            ? "bg-[#8a1538] text-white"
            : open
              ? "bg-[#f3dfe4] text-[#6b1030]"
              : "bg-[#fbf4f5] text-[#200f13] hover:bg-[#f3dfe4]"
        }`}
      >
        <button
          type="button"
          aria-haspopup="true"
          aria-expanded={open}
          aria-label={isSelected ? `${group.label}: ${selectedLabel}` : undefined}
          onClick={() => setOpen((o) => !o)}
          className={`flex h-full items-center gap-1.5 rounded-full pl-4 font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a1538] ${
            isSelected ? "pr-1.5" : "pr-3"
          }`}
        >
          <span className="max-w-[160px] truncate">
            {isSelected ? selectedLabel : group.label}
          </span>
          {isSelected ? null : (
            <FiChevronDown
              aria-hidden
              className={`h-4 w-4 text-[#8a1538] transition-transform ${open ? "rotate-180" : ""}`}
            />
          )}
        </button>
        {isSelected ? (
          <button
            type="button"
            onClick={reset}
            aria-label={`Remove ${group.label}: ${selectedLabel}`}
            className="mr-1.5 flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <FiX className="h-4 w-4" aria-hidden />
          </button>
        ) : null}
      </div>

      {open ? (
        <div className="absolute left-0 top-full z-40 mt-2 w-[300px] overflow-hidden rounded-2xl border border-[#f0dfe3] bg-white shadow-[0_24px_50px_-20px_rgba(32,15,19,0.4)]">
          <div className="flex items-center justify-between px-4 pb-2 pt-4">
            <p className="text-sm font-semibold text-[#200f13]">
              {group.label}
            </p>
            {isSelected ? (
              <button
                type="button"
                onClick={reset}
                className="text-xs font-medium text-primary hover:underline"
              >
                Clear
              </button>
            ) : null}
          </div>

          {isLong ? (
            <>
              <div className="px-4 pb-2">
                <div className="flex h-10 items-center gap-2 rounded-xl bg-[#fbf4f5] px-3">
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
                    const on = selected.includes(option.value);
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
                const on = selected.includes(option.value);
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
  selected: string[];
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
            .filter((o) => selected.includes(o.value)),
        ]
      : group.options;

  return (
    <section>
      <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
        {group.label}
      </h3>
      <div className="flex flex-wrap gap-2">
        {shown.map((option) => {
          const on = selected.includes(option.value);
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
