"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { getSearchSuggestionsApi } from "@/services/productsServices";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FiCheck, FiPlus, FiSearch } from "react-icons/fi";
import { COMPARE_LIMIT } from "./compareList";

/**
 * "Add a product" for the compare page: a typeahead over the same lightweight
 * suggestions endpoint the navbar search uses, so it stays fast per keystroke.
 */
const CompareProductSearch = ({
  selected,
  onAdd,
  autoFocus = false,
  inline = false,
}: {
  selected: string[];
  onAdd: (slug: string) => void;
  autoFocus?: boolean;
  /** Results as a list under the input instead of a floating dropdown —
   * for use inside a modal, where a dropdown would be clipped. */
  inline?: boolean;
}) => {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const isFull = selected.length >= COMPARE_LIMIT;

  // Debounced: one request per pause in typing, not per key.
  useEffect(() => {
    const handle = window.setTimeout(() => setQuery(input.trim()), 250);
    return () => window.clearTimeout(handle);
  }, [input]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const { api, getKey } = getSearchSuggestionsApi(query);
  const { data, isFetching } = useQuery(getKey(), api, {
    enabled: query.length >= 2,
    staleTime: 60 * 1000,
    keepPreviousData: true,
  });
  const products = query.length >= 2 ? (data?.result?.products ?? []) : [];

  return (
    <div ref={wrapperRef} className="relative w-full">
      <label className="relative block">
        <span className="sr-only">Search a product to compare</span>
        <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          value={input}
          autoFocus={autoFocus}
          disabled={isFull}
          onChange={(event) => {
            setInput(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={
            isFull
              ? `You can compare up to ${COMPARE_LIMIT} products`
              : "Search a product to add, e.g. Dhakai jamdani"
          }
          autoComplete="off"
          className="w-full rounded-full border border-[#e7cad1] bg-white py-3 pl-11 pr-4 text-sm text-gray-800 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/15 disabled:cursor-not-allowed disabled:bg-gray-50 [&::-webkit-search-cancel-button]:hidden"
        />
      </label>

      {inline && query.length < 2 ? (
        <p className="mt-6 px-3 pb-4 text-center text-sm text-gray-500">
          Type at least 2 letters to search the catalogue.
        </p>
      ) : null}

      {(open || inline) && query.length >= 2 ? (
        <div
          className={
            inline
              ? "mt-3 max-h-[55vh] overflow-y-auto"
              : "absolute left-0 right-0 top-full z-30 mt-2 max-h-80 overflow-y-auto rounded-2xl border border-[#e7cad1] bg-white p-2 shadow-2xl"
          }
        >
          {products.length ? (
            products.map((product) => {
              const isAdded = selected.includes(product.slug);
              return (
                <button
                  key={product._id}
                  type="button"
                  disabled={isAdded || isFull}
                  onClick={() => {
                    onAdd(product.slug);
                    setInput("");
                    setQuery("");
                    setOpen(false);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition enabled:hover:bg-[#fbeff2] disabled:cursor-default disabled:opacity-60"
                >
                  <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#f9f2f4]">
                    {product.mainImageUrl ? (
                      <Image
                        src={generateProductImage(product.mainImageUrl)}
                        alt=""
                        fill
                        sizes="44px"
                        className="object-contain p-1"
                      />
                    ) : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-gray-900">
                      {product.name}
                    </span>
                    <span className="block text-xs text-gray-500">
                      {product.brand} · ৳{product.discountPrice}
                    </span>
                  </span>
                  <span
                    className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      isAdded
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-[#fbeff2] text-[#6b1030]"
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <FiCheck /> Added
                      </>
                    ) : (
                      <>
                        <FiPlus /> Add
                      </>
                    )}
                  </span>
                </button>
              );
            })
          ) : (
            <p className="px-3 py-4 text-center text-sm text-gray-500">
              {isFetching ? "Searching…" : `No products match "${query}".`}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default CompareProductSearch;
