"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { OfferTag } from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import { useOfferPrice } from "@/hooks/useActiveOffers";
import { ROUTES } from "@/Routes";
import {
  SuggestionProduct,
  SuggestionTerm,
  SuggestionTermType,
} from "@/Types/searchSuggestionTypes";
import Image from "next/image";
import { BsSearch } from "react-icons/bs";
import { BiTrendingUp } from "react-icons/bi";
import { FiClock, FiTag, FiX } from "react-icons/fi";
import { MdOutlineCategory } from "react-icons/md";

/** A single navigable row, flattened so arrow keys can walk the whole list. */
export interface SuggestionRow {
  key: string;
  kind: "recent" | "term" | "product" | "all";
  label: string;
  url: string;
  term?: SuggestionTerm;
  product?: SuggestionProduct;
}

const TERM_ICON: Record<SuggestionTermType, JSX.Element> = {
  popular: <BiTrendingUp className="text-sm" />,
  brand: <FiTag className="text-sm" />,
  category: <MdOutlineCategory className="text-sm" />,
  attribute: <BsSearch className="text-xs" />,
};

/** Escapes a word so it can be embedded in a RegExp without being read as syntax. */
const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Bolds every occurrence of every word in the query.
 *
 * Matching is per-word rather than on the query as a whole: someone typing
 * "cosrx acid" expects both words lit up inside "COSRX Hyaluronic Acid
 * Intensive Cream", even though that exact phrase appears nowhere in it.
 */
const Highlight = ({ text, query }: { text: string; query: string }) => {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return <>{text}</>;

  // Longest first: alternation is leftmost-first, so a short word must not be
  // allowed to claim the opening of a longer one it prefixes.
  const pattern = [...words]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join("|");

  // The capture group keeps the matches in the output of split().
  const parts = text.split(new RegExp(`(${pattern})`, "gi"));

  return (
    <>
      {parts.map((part, i) =>
        words.includes(part.toLowerCase()) ? (
          <mark key={i} className="bg-transparent font-semibold text-[#6b1030]">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
};

interface Props {
  /** Overrides the panel's horizontal placement and width. */
  panelClassName?: string;
  query: string;
  rows: SuggestionRow[];
  /** Index into `rows` currently highlighted by the keyboard. */
  activeIndex: number;
  isLoading: boolean;
  hasRecents: boolean;
  onSelect: (row: SuggestionRow) => void;
  onHoverRow: (index: number) => void;
  onRemoveRecent: (label: string) => void;
  onClearRecents: () => void;
  onClose: () => void;
}

/**
 * Search bar dropdown.
 *
 * Before anything is typed it offers the customer's recent searches and what
 * is trending; while typing it offers matching brands, categories and concerns
 * above a short list of products. Rows arrive pre-flattened from the navbar so
 * that keyboard navigation and rendering agree on the ordering.
 */
const SearchSuggestions = ({
  panelClassName,
  query,
  rows,
  activeIndex,
  isLoading,
  hasRecents,
  onSelect,
  onHoverRow,
  onRemoveRecent,
  onClearRecents,
  onClose,
}: Props) => {
  const recentRows = rows.filter((row) => row.kind === "recent");
  const termRows = rows.filter((row) => row.kind === "term");
  const productRows = rows.filter((row) => row.kind === "product");
  const allRow = rows.find((row) => row.kind === "all");

  const isEmpty = !isLoading && rows.length === 0;

  /** Shared row chrome; `index` is the position within the flattened list. */
  const rowClass = (index: number) =>
    `flex w-full items-center gap-2.5 px-3 py-2 text-left transition ${
      index === activeIndex ? "bg-[#fbeff2]" : "hover:bg-[#fcf7f8]"
    }`;

  return (
    <div
      id="search-suggestions"
      role="listbox"
      aria-label="Search suggestions"
      /* The panel sets its own width rather than inheriting the search box's.
         It is pinned by its RIGHT edge at every breakpoint: the navbar row, the
         middle column and the input all end at the same x, so `right-0` lands
         in the same place no matter which of them resolves as the containing
         block — and the panel can never run off the right of the screen. It
         then grows leftward into the logo's space, where there is room. */
      className={`absolute top-[calc(100%+8px)] z-50 flex max-h-[70vh] flex-col overflow-hidden rounded-2xl border border-[#ecd8dd] bg-white shadow-2xl ${
        panelClassName ?? "right-0 w-[90vw] sm:w-[420px] lg:w-[480px]"
      }`}
    >
      {/* Phones only: the panel covers most of the screen there, so it needs a
          visible way out. Larger screens already have Escape and click-away,
          and a stray X would just be clutter. */}
      <div className="flex shrink-0 items-center justify-between border-b border-[#f3e3e7] px-3 py-2 sm:hidden">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
          Search suggestions
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search suggestions"
          className="-mr-1 rounded-full p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
        >
          <FiX className="text-base" />
        </button>
      </div>

      {/* Only this region scrolls, so the footer below stays put. `min-h-0` is
          required: a flex child defaults to min-height:auto and would otherwise
          refuse to shrink, pushing the footer out of the panel. */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-2">
        {isLoading ? (
          <p className="px-3 py-3 text-xs text-gray-500">Searching…</p>
        ) : null}

        {recentRows.length ? (
          <section>
            <header className="flex items-center justify-between px-3 py-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                Recent
              </span>
              {hasRecents ? (
                <button
                  type="button"
                  onClick={onClearRecents}
                  className="text-[11px] text-gray-400 underline transition hover:text-gray-600"
                >
                  Clear
                </button>
              ) : null}
            </header>

            {recentRows.map((row) => {
              const index = rows.indexOf(row);
              return (
                <div
                  key={row.key}
                  role="option"
                  aria-selected={index === activeIndex}
                  onMouseEnter={() => onHoverRow(index)}
                  className={`${rowClass(index)} group`}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(row)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <FiClock className="shrink-0 text-sm text-gray-400" />
                    <span className="truncate text-sm text-gray-700">
                      {row.label}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${row.label} from recent searches`}
                    onClick={() => onRemoveRecent(row.label)}
                    className="shrink-0 rounded-full p-1 text-gray-300 transition hover:bg-gray-100 hover:text-gray-600"
                  >
                    <FiX className="text-xs" />
                  </button>
                </div>
              );
            })}
          </section>
        ) : null}

        {termRows.length ? (
          <section>
            <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
              {query.trim() ? "Suggestions" : "Trending"}
            </p>
            {termRows.map((row) => {
              const index = rows.indexOf(row);
              return (
                <button
                  key={row.key}
                  type="button"
                  role="option"
                  aria-selected={index === activeIndex}
                  onMouseEnter={() => onHoverRow(index)}
                  onClick={() => onSelect(row)}
                  className={rowClass(index)}
                >
                  <span className="shrink-0 text-gray-400">
                    {TERM_ICON[row.term?.type ?? "popular"]}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-gray-700">
                    <Highlight text={row.label} query={query} />
                  </span>
                  {row.term && row.term.type !== "popular" ? (
                    <span className="shrink-0 rounded-full bg-[#fcf7f8] px-2 py-0.5 text-[10px] capitalize text-gray-500">
                      {row.term.type}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </section>
        ) : null}

        {productRows.length ? (
          <section className="mt-1 border-t border-[#f3e3e7] pt-1">
            <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
              Products
            </p>
            {productRows.map((row) => {
              const index = rows.indexOf(row);
              const product = row.product!;

              return (
                <button
                  key={row.key}
                  type="button"
                  role="option"
                  aria-selected={index === activeIndex}
                  onMouseEnter={() => onHoverRow(index)}
                  onClick={() => onSelect(row)}
                  className={rowClass(index)}
                >
                  <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-[#fcf7f8]">
                    <Image
                      src={generateProductImage(product.mainImageUrl)}
                      alt={product.name}
                      fill
                      sizes="40px"
                      className="object-contain p-0.5"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    {/* Deliberately not truncated: the distinguishing part of a
                      product name is often the tail (size, variant, "2nd
                      Edition"), so a clipped name hides what sets two rows
                      apart. Long names wrap instead. */}
                    <span className="block text-sm leading-snug text-gray-800">
                      <Highlight text={product.name} query={query} />
                    </span>
                    <span className="block truncate text-[11px] text-gray-400">
                      {product.brand}
                    </span>
                  </span>
                  <SearchRowPrice
                    price={product.price}
                    discountPrice={product.discountPrice || product.price}
                  />
                </button>
              );
            })}
          </section>
        ) : null}

        {isEmpty ? (
          <div className="px-3 py-4 text-center">
            <p className="text-sm text-gray-600">
              {query.trim()
                ? `No matches for "${query.trim()}"`
                : "Start typing to search"}
            </p>
            {query.trim() ? (
              <a
                href={ROUTES.PRODUCTS.HOME}
                className="mt-1 inline-block text-xs text-primary underline"
              >
                Browse all products
              </a>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Pinned footer: always reachable without scrolling past every product. */}
      {allRow ? (
        <button
          type="button"
          role="option"
          aria-selected={rows.indexOf(allRow) === activeIndex}
          onMouseEnter={() => onHoverRow(rows.indexOf(allRow))}
          onClick={() => onSelect(allRow)}
          className={`flex w-full shrink-0 items-center justify-center gap-2 border-t border-[#f3e3e7] px-3 py-3 text-xs font-medium text-[#6b1030] transition ${
            rows.indexOf(allRow) === activeIndex
              ? "bg-[#fbeff2]"
              : "bg-white hover:bg-[#fcf7f8]"
          }`}
        >
          <BsSearch className="shrink-0 text-xs" />
          <span className="truncate">
            See all results for &ldquo;{query.trim()}&rdquo;
          </span>
        </button>
      ) : null}
    </div>
  );
};

/**
 * A search row's price: the final price after any running flat offer (with
 * the offer's tag), then the regular price struck through and the total
 * discount. Its own component because useOfferPrice is a hook.
 */
const SearchRowPrice = ({
  price,
  discountPrice,
}: {
  price: number;
  discountPrice: number;
}) => {
  const { finalPrice, offerLabel, unitOff } = useOfferPrice(discountPrice);
  const regular = Math.max(Number(price) || 0, discountPrice);
  const off =
    regular > finalPrice
      ? Math.round(((regular - finalPrice) / regular) * 100)
      : 0;

  return (
    <span className="flex shrink-0 flex-col items-end gap-0.5 leading-tight">
      {unitOff ? <OfferTag label={offerLabel} /> : null}
      <span className="text-sm font-semibold text-[#850f2c]">৳{finalPrice}</span>
      {off ? (
        <span className="flex items-center gap-1">
          <span className="text-[11px] text-gray-400 line-through">
            ৳{regular}
          </span>
          <span className="rounded bg-rose-50 px-1 text-[10px] font-semibold text-rose-600">
            -{off}%
          </span>
        </span>
      ) : null}
    </span>
  );
};

export default SearchSuggestions;
