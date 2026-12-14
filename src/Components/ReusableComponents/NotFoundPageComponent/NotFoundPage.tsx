"use client";

import ProductsListViewer from "@/Components/ReusableComponents/ProductsListViewer/ProductsListViewer";
import { productSerif } from "@/Components/SingleProductDetails/serifFont";
import { ROUTES } from "@/Routes";
import {
  getProductListApi,
  getSearchProductListApi,
} from "@/services/productsServices";
import { readCookie } from "@/services/readCookie";
import { SingleProductOfList } from "@/Types/productTypes";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  FiArrowRight,
  FiAward,
  FiGrid,
  FiHome,
  FiSearch,
  FiTag,
} from "react-icons/fi";
import { PiSparkleFill } from "react-icons/pi";

const SUGGESTIONS = 8;

/** Words worth searching for, from the broken URL's last part. */
const wordsFromPath = (path: string | null) => {
  const last = (path ?? "").split("/").filter(Boolean).pop() ?? "";
  let text = last;
  try {
    text = decodeURIComponent(last);
  } catch {
    // keep it raw
  }
  const words = text
    .toLowerCase()
    .split(/[^a-z0-9ঀ-৿]+/)
    .filter((word) => word.length >= 3 && !/^\d+(ml|g|gm)?$/.test(word));
  // A string of random letters isn't worth searching for.
  const looksReal = words.some((word) => /[aeiou]/.test(word) && word.length <= 14);
  return looksReal ? words.slice(0, 4).join(" ") : "";
};

const QUICK_LINKS = [
  { label: "Shop all", href: ROUTES.PRODUCTS.HOME, icon: FiGrid },
  { label: "Offers", href: "/offers", icon: FiTag },
  { label: "Brands", href: ROUTES.BRANDS.HOME, icon: FiAward },
  { label: "Categories", href: ROUTES.CATEGORIES, icon: PiSparkleFill },
];

/** A cream jar with its lid off and nothing inside: "it isn't here". */
const EmptyJar = () => (
  <svg viewBox="0 0 220 200" className="h-40 w-auto md:h-48" aria-hidden>
    <ellipse cx="110" cy="184" rx="78" ry="9" fill="#e6c6ce" opacity="0.7" />
    {/* lid, tipped over */}
    <g transform="rotate(-18 170 62)">
      <rect x="128" y="44" width="86" height="26" rx="10" fill="#8a1538" />
      <rect x="134" y="50" width="74" height="5" rx="2.5" fill="#c01540" />
    </g>
    {/* jar */}
    <path d="M44 92 h132 v70 a20 20 0 0 1 -20 20 h-92 a20 20 0 0 1 -20 -20 z" fill="#fdf6f8" stroke="#8a1538" strokeWidth="4" />
    <rect x="38" y="80" width="144" height="18" rx="8" fill="#f1d4db" stroke="#8a1538" strokeWidth="4" />
    <rect x="66" y="118" width="88" height="40" rx="8" fill="#f4e3e7" />
    <text x="110" y="146" textAnchor="middle" fontSize="26" fontWeight="800" fill="#8a1538" fontFamily="system-ui, sans-serif">
      404
    </text>
    {/* sparkles */}
    <path d="M38 40 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 z" fill="#ed6184" />
    <path d="M86 22 l2.5 6 l6 2.5 l-6 2.5 l-2.5 6 l-2.5 -6 l-6 -2.5 l6 -2.5 z" fill="#e61e50" />
  </svg>
);

const NotFoundPage = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [accessToken, setAccessToken] = useState("");
  const guess = useMemo(() => wordsFromPath(pathname), [pathname]);
  const [term, setTerm] = useState("");

  useEffect(() => {
    setAccessToken(readCookie() || "");
    setTerm(guess);
  }, [guess]);

  // Products matching the broken link's words…
  const search = getSearchProductListApi(encodeURIComponent(guess));
  const { data: matches, isLoading: matchesLoading } = useQuery(search.getKey(), search.api, {
    enabled: Boolean(guess),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
  const matched = ((matches?.results ?? []) as SingleProductOfList[])
    .filter((product) => product.isAvailable || product.isPreOrder)
    .slice(0, SUGGESTIONS);

  // …otherwise the best sellers.
  const best = getProductListApi({ isTopSelling: "true", isAvailable: "true", size: SUGGESTIONS });
  const needBest = !guess || (!matchesLoading && !matched.length);
  const { data: bestData, isLoading: bestLoading } = useQuery(best.getKey(), best.api, {
    enabled: needBest,
    staleTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
  });

  const showingMatches = matched.length > 0;
  const products = showingMatches ? matched : bestData?.results ?? [];
  const loading = showingMatches ? false : guess ? matchesLoading || bestLoading : bestLoading;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const query = term.trim();
    router.push(ROUTES.SEARCH(encodeURIComponent(query)));
  };

  return (
    <div className="bg-[#fbf4f6] px-4 pb-16 pt-6 md:px-8 md:pt-10">
      <div className="mx-auto max-w-6xl">
        {/* Message card */}
        <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#fbf0f3] via-[#f8e5ea] to-[#f1c8d2] px-6 py-10 md:px-12 md:py-14">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/50 blur-3xl" />
          <div className="relative grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#9a1133]">Error 404</p>
              <h1 className={`${productSerif.className} mt-2 text-3xl font-medium leading-tight text-[#2c1017] md:text-5xl`}>
                This page has slipped away.
              </h1>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-gray-600 md:text-base">
                The link may be old, or the product may have moved. Search for
                what you need — or pick one of the products below.
              </p>

              <form onSubmit={submit} className="mt-6 flex max-w-lg items-center gap-2 rounded-full bg-white p-1.5 shadow-[0_10px_30px_-18px_rgba(101, 11, 34,0.5)] ring-1 ring-[#e9ccd3]">
                <FiSearch className="ml-3 shrink-0 text-gray-400" />
                <input
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder="Search products, brands or concerns"
                  aria-label="Search products"
                  className="min-w-0 flex-1 bg-transparent py-2 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-[#8a1538] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#851833]"
                >
                  Search
                </button>
              </form>

              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  href={ROUTES.HOME}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#2c1017] px-4 py-2 text-xs font-semibold text-white transition hover:bg-black"
                >
                  <FiHome /> Home
                </Link>
                {QUICK_LINKS.map(({ label, href, icon: Icon }) => (
                  <Link
                    key={label}
                    href={href}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-4 py-2 text-xs font-semibold text-[#6b1030] ring-1 ring-[#e9ccd3] transition hover:bg-white"
                  >
                    <Icon /> {label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="hidden justify-center md:flex">
              <EmptyJar />
            </div>
          </div>
        </section>

        {/* Suggestions */}
        <section className="mt-12">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9a1133]">
                {showingMatches ? "Were you looking for" : "You might like"}
              </p>
              <h2 className={`${productSerif.className} mt-1 text-2xl font-medium text-[#2c1017] md:text-3xl`}>
                {showingMatches ? `Products matching “${guess}”` : "Our best sellers"}
              </h2>
            </div>
            <Link
              href={showingMatches ? ROUTES.SEARCH(encodeURIComponent(guess)) : ROUTES.PRODUCTS.HOME}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#890f2e] hover:underline"
            >
              See all <FiArrowRight />
            </Link>
          </div>
          <ProductsListViewer
            productList={products}
            loading={loading}
            accessToken={accessToken}
            xxl={4}
            xl={4}
            lg={4}
            md={3}
            sm={2}
          />
        </section>
      </div>
    </div>
  );
};

export default NotFoundPage;
