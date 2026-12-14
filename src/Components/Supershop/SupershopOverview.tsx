"use client";

import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import {
  getBrandsListApi,
  getCategoryListApi,
} from "@/services/bannerBrandCategoryServices";
import { useQuery } from "@tanstack/react-query";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { FiGrid, FiMove, FiPlus, FiSearch, FiShoppingCart, FiTag } from "react-icons/fi";
import AisleRack, { Aisle, AisleKind } from "./AisleRack";
import Trolley from "./Trolley";
import { TrolleyProvider } from "./TrolleyContext";

const AISLES_PER_BATCH = 6;

const byName = (a: Aisle, b: Aisle) =>
  a.name.localeCompare(b.name, "en", { sensitivity: "base" });

/**
 * Bongoboti Supershop: every product on racks, one aisle per brand or per
 * category, and a trolley the shopper pushes around and fills.
 */
const SupershopOverview = ({ initialKind }: { initialKind: AisleKind }) => {
  const context: ContextDataType = useContext(LocalDataContext);
  // The site layout usually supplies both lists; fetch them here if it didn't
  // (own cache key: the layout seeds the shared one, even when empty).
  const brandsApi = getBrandsListApi();
  const categoriesApi = getCategoryListApi();
  const { data: brandData } = useQuery([...brandsApi.getKey(), "supershop"], brandsApi.api, {
    enabled: !context.brands?.length,
    staleTime: 1000 * 60 * 10,
  });
  const { data: categoryData } = useQuery([...categoriesApi.getKey(), "supershop"], categoriesApi.api, {
    enabled: !context.categories?.length,
    staleTime: 1000 * 60 * 10,
  });
  const brands = context.brands?.length ? context.brands : (brandData as any)?.results;
  const categories = context.categories?.length
    ? context.categories
    : (categoryData as any)?.results;
  const [kind, setKind] = useState<AisleKind>(initialKind);
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(AISLES_PER_BATCH);
  const sentinel = useRef<HTMLDivElement>(null);

  const aisles = useMemo<Aisle[]>(() => {
    const source = kind === "brand" ? brands : categories;
    return (source ?? [])
      .filter((item: any) => item?.slug && item?.name?.trim())
      .map((item: any) => ({
        key: `${kind}-${item.slug}`,
        name: item.name.trim(),
        slug: item.slug,
        imageUrl: item.imageUrl,
      }))
      .sort(byName);
  }, [kind, brands, categories]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? aisles.filter((a) => a.name.toLowerCase().includes(q)) : aisles;
  }, [aisles, query]);

  // Switching brand/category or searching starts again from the first aisle.
  useEffect(() => setVisible(AISLES_PER_BATCH), [kind, query]);

  // Keep the URL shareable: /supershop?by=category
  useEffect(() => {
    const url = new URL(window.location.href);
    if (kind === "category") url.searchParams.set("by", "category");
    else url.searchParams.delete("by");
    window.history.replaceState(null, "", url.toString());
  }, [kind]);

  // Walk further down the store: more aisles as the shopper nears the end.
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) =>
        entry.isIntersecting && setVisible((v) => Math.min(v + AISLES_PER_BATCH, shown.length)),
      { rootMargin: "800px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shown.length]);

  const jumpTo = (aisle: Aisle) => {
    const index = shown.findIndex((a) => a.key === aisle.key);
    if (index >= visible) setVisible(index + 2);
    setTimeout(
      () =>
        document
          .getElementById(`aisle-${aisle.key}`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      60,
    );
  };

  return (
    <TrolleyProvider>
      <div className="min-h-screen bg-[#f6e9ec] pb-40">
        {/* Storefront */}
        <header className="relative overflow-hidden bg-[#2c1017] text-white">
          <div className="supershop-awning h-6 md:h-8" aria-hidden />
          <div className="mx-auto max-w-6xl px-4 pb-8 pt-6 md:px-8 md:pb-10 md:pt-8">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#f3b6c6]">Bongoboti</p>
            <h1 className="mt-1 text-3xl font-black md:text-5xl">Saree Supershop</h1>
            <p className="mt-2 max-w-xl text-sm text-white/75 md:text-base">
              Walk the aisles, pick what you love and drop it in your trolley — then head to the
              counter and place one order for everything.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2 text-xs">
              <li className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/15">
                <FiPlus className="text-[#f3b6c6]" /> Tap + to add
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/15">
                <FiShoppingCart className="text-[#f3b6c6]" /> Or drag a product into the trolley
                <span className="text-white/50 md:hidden">(press &amp; hold)</span>
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/15">
                <FiMove className="text-[#f3b6c6]" /> Push the trolley anywhere
              </li>
            </ul>
          </div>
        </header>

        {/* Store directory: arrange by brand or category, find an aisle */}
        {/* Sticks just under the site header's search bar (58px tall). */}
        <div className="sticky top-[58px] z-30 border-b border-[#e3c4cc] bg-[#f6e9ec]/95 backdrop-blur">
          <div className="mx-auto max-w-6xl px-4 py-3 md:px-8">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl bg-white p-1 shadow-sm ring-1 ring-[#e3c4cc]" role="tablist">
                {(
                  [
                    ["brand", "By brand", FiTag],
                    ["category", "By category", FiGrid],
                  ] as const
                ).map(([value, label, Icon]) => (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={kind === value}
                    onClick={() => {
                      setKind(value);
                      setQuery("");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                      kind === value ? "bg-[#8a1538] text-white shadow" : "text-gray-600 hover:text-[#8a1538]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" /> {label}
                  </button>
                ))}
              </div>
              <label className="relative min-w-[180px] flex-1 md:max-w-xs">
                <FiSearch className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={kind === "brand" ? "Find a brand aisle" : "Find a category aisle"}
                  className="w-full rounded-xl border border-[#e3c4cc] bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20"
                />
              </label>
              <span className="text-xs text-gray-500">{shown.length} aisles</span>
            </div>
            <div className="-mx-1 mt-2 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
              {shown.map((aisle, i) => (
                <button
                  key={aisle.key}
                  type="button"
                  onClick={() => jumpTo(aisle)}
                  className="shrink-0 rounded-full border border-[#e3c4cc] bg-white px-3 py-1 text-xs font-medium text-gray-700 transition hover:border-[#8a1538] hover:text-[#8a1538]"
                >
                  <span className="mr-1 font-bold text-[#8a1538]">{String(i + 1).padStart(2, "0")}</span>
                  {aisle.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* The aisles */}
        <main className="mx-auto max-w-6xl space-y-10 px-3 pt-8 md:px-8">
          {shown.slice(0, visible).map((aisle, i) => (
            <AisleRack key={aisle.key} aisle={aisle} index={i} kind={kind} />
          ))}
          {!shown.length ? (
            <p className="py-16 text-center text-sm text-gray-500">
              {aisles.length ? "No aisle matches that name." : "Opening the store…"}
            </p>
          ) : null}
          <div ref={sentinel} aria-hidden className="h-1" />
        </main>
      </div>
      <Trolley />
    </TrolleyProvider>
  );
};

export default SupershopOverview;
