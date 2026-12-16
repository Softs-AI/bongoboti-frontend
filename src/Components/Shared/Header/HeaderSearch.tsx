"use client";
import SearchSuggestions, {
  SuggestionRow,
} from "@/Components/Shared/SearchSuggestions/SearchSuggestions";
import {
  addRecentSearch,
  clearRecentSearches,
  getRecentSearches,
  removeRecentSearch,
} from "@/Components/utils/recentSearches";
import { ROUTES } from "@/Routes";
import { getSearchSuggestionsApi } from "@/services/productsServices";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { BsSearch } from "react-icons/bs";

interface Props {
  /** Called after the visitor picks a result or runs a search. */
  onDone?: () => void;
  autoFocus?: boolean;
}

/**
 * Search box with live suggestions, recent searches and trending terms.
 * Arrow keys walk the suggestion list; Enter opens the highlighted row or runs
 * a full search.
 */
const HeaderSearch = ({ onDone, autoFocus }: Props) => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  /** Position in the flattened suggestion list; -1 means nothing highlighted. */
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setDebouncedSearchQuery("");
      return;
    }
    const timeoutId = setTimeout(() => setDebouncedSearchQuery(trimmed), 180);
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  // Recent searches live on the device, so they can only be read after mount.
  useEffect(() => {
    setRecentSearches(getRecentSearches());
  }, []);

  useEffect(() => {
    if (!autoFocus) return;
    // Wait a frame so the panel is laid out before focusing (iOS needs this).
    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus();
      setShowSuggestions(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [autoFocus]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
      if (!showSuggestions) return;
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, [showSuggestions]);

  const { api: suggestionsApi, getKey: suggestionsKey } =
    getSearchSuggestionsApi(debouncedSearchQuery);

  const { data: suggestions, isFetching: isSuggestionsLoading } = useQuery(
    suggestionsKey(),
    suggestionsApi,
    {
      refetchOnWindowFocus: false,
      // Runs for the empty query too, which is what powers the trending list.
      enabled: showSuggestions,
      keepPreviousData: true,
      staleTime: 1000 * 60 * 5,
    },
  );

  const trimmedQuery = searchQuery.trim();

  /**
   * One flat, ordered list of everything in the dropdown. Rendering and
   * arrow-key navigation both read from this, so a highlighted index always
   * points at the row on screen.
   */
  const suggestionRows: SuggestionRow[] = useMemo(() => {
    const rows: SuggestionRow[] = [];
    const result = suggestions?.result;

    if (!trimmedQuery) {
      recentSearches.forEach((label) =>
        rows.push({
          key: `recent-${label}`,
          kind: "recent",
          label,
          url: ROUTES.SEARCH(encodeURIComponent(label)),
        }),
      );
      (result?.trending ?? []).forEach((term) =>
        rows.push({
          key: `trending-${term.label}`,
          kind: "term",
          label: term.label,
          url: term.url,
          term,
        }),
      );
      return rows;
    }

    (result?.terms ?? []).forEach((term) =>
      rows.push({
        key: `term-${term.type}-${term.label}`,
        kind: "term",
        label: term.label,
        url: term.url,
        term,
      }),
    );
    (result?.products ?? []).forEach((product) =>
      rows.push({
        key: `product-${product._id}`,
        kind: "product",
        label: product.name,
        url: ROUTES.PRODUCTS.VIEW(product.slug),
        product,
      }),
    );

    if (rows.length) {
      rows.push({
        key: "all-results",
        kind: "all",
        label: trimmedQuery,
        url: ROUTES.SEARCH(encodeURIComponent(trimmedQuery)),
      });
    }

    return rows;
  }, [suggestions, trimmedQuery, recentSearches]);

  // A changing result set invalidates whatever was highlighted.
  useEffect(() => {
    setActiveIndex(-1);
  }, [suggestionRows.length, trimmedQuery]);

  const closeSuggestions = () => {
    setShowSuggestions(false);
    setActiveIndex(-1);
  };

  const finish = (url: string) => {
    closeSuggestions();
    inputRef.current?.blur();
    onDone?.();
    router.push(url);
  };

  const runSearch = (term: string) => {
    const value = term.trim();
    if (!value) return;
    addRecentSearch(value);
    setRecentSearches(getRecentSearches());
    finish(ROUTES.SEARCH(encodeURIComponent(value)));
  };

  const handleSelectRow = (row: SuggestionRow) => {
    // Recents, "see all" and popular terms are searches; the rest are destinations.
    if (
      row.kind === "recent" ||
      row.kind === "all" ||
      row.term?.type === "popular"
    ) {
      runSearch(row.label);
      return;
    }
    addRecentSearch(trimmedQuery || row.label);
    setRecentSearches(getRecentSearches());
    finish(row.url);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      if (showSuggestions) closeSuggestions();
      else onDone?.();
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const row = suggestionRows[activeIndex];
      if (row) handleSelectRow(row);
      else runSearch(searchQuery);
      return;
    }

    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    if (!suggestionRows.length) return;

    event.preventDefault();
    setShowSuggestions(true);
    setActiveIndex((prev) => {
      const total = suggestionRows.length;
      if (event.key === "ArrowDown") return prev + 1 >= total ? 0 : prev + 1;
      return prev - 1 < 0 ? total - 1 : prev - 1;
    });
  };

  return (
    <div
      ref={containerRef}
      className="relative flex h-10 w-full min-w-0 items-center rounded-full border border-gray-200 bg-gray-50 pl-4 pr-1 transition focus-within:border-gray-400 focus-within:bg-white"
    >
      <BsSearch className="shrink-0 text-sm text-gray-500" aria-hidden />
      <input
        ref={inputRef}
        type="search"
        placeholder="Search sarees, weaves, brands…"
        className="min-w-0 flex-1 border-none bg-transparent px-3 py-2 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none lg:text-sm"
        value={searchQuery}
        role="combobox"
        aria-label="Search products"
        aria-expanded={showSuggestions}
        aria-controls="search-suggestions"
        aria-autocomplete="list"
        autoComplete="off"
        onFocus={() => setShowSuggestions(true)}
        onKeyDown={handleKeyDown}
        onChange={(e) => {
          setShowSuggestions(true);
          setSearchQuery(e.target.value);
        }}
      />
      <button
        type="button"
        className="h-8 shrink-0 rounded-full bg-gray-900 px-4 text-[11px] font-semibold uppercase tracking-wider text-white transition hover:bg-primary disabled:cursor-not-allowed disabled:opacity-40"
        disabled={!trimmedQuery}
        onClick={() => runSearch(searchQuery)}
      >
        Search
      </button>
      {showSuggestions ? (
        <SearchSuggestions
          panelClassName="inset-x-0 w-full"
          query={searchQuery}
          rows={suggestionRows}
          activeIndex={activeIndex}
          isLoading={isSuggestionsLoading && !suggestionRows.length}
          hasRecents={recentSearches.length > 0}
          onSelect={handleSelectRow}
          onHoverRow={setActiveIndex}
          onRemoveRecent={(label: string) => {
            removeRecentSearch(label);
            setRecentSearches(getRecentSearches());
          }}
          onClearRecents={() => {
            clearRecentSearches();
            setRecentSearches([]);
          }}
          onClose={() => {
            closeSuggestions();
            inputRef.current?.blur();
          }}
        />
      ) : null}
    </div>
  );
};

export default HeaderSearch;
