"use client";
import { BASE_URL } from "@/environment/environment";
import { ProductListType, SingleProductOfList } from "@/Types/productTypes";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef } from "react";

/** Several screens early, so the next cards are in place before anyone arrives. */
const PRELOAD_MARGIN = "3000px 0px";

/**
 * Infinite scroll for a server-rendered product list.
 *
 * The first page always comes from the server; only the pages after it are
 * fetched here. They stay cached for a few minutes, so coming back from a
 * product shows the same long list at the same scroll position.
 */
export const useMoreProducts = ({
  firstPage,
  startPage,
  filter,
}: {
  firstPage: ProductListType;
  /** The page number the server rendered. */
  startPage: number;
  /** The list's query string, without `page`. */
  filter: string;
}) => {
  const { data, fetchNextPage, isFetching, isError } =
    useInfiniteQuery<ProductListType>({
      queryKey: ["more-products", filter, startPage],
      queryFn: async ({ pageParam = startPage + 1, signal }) => {
        const params = new URLSearchParams(filter);
        params.set("page", String(pageParam));
        const res = await fetch(`${BASE_URL}/products/get-all?${params}`, {
          signal,
        });
        if (!res.ok) throw new Error("Failed to load more products");
        return res.json();
      },
      getNextPageParam: (_last, pages) => startPage + pages.length + 1,
      // Nothing loads by itself; the end of the list asks for each page.
      enabled: false,
      // Never a finite time on the server: see makeQueryClient.
      cacheTime: typeof window === "undefined" ? Infinity : 5 * 60 * 1000,
    });

  const pages = data?.pages;
  const loadedPage = startPage + (pages?.length ?? 0);
  const totalPages =
    Number((pages?.[pages.length - 1] ?? firstPage)?.totalNoOfPages) || 0;
  const hasMore = loadedPage < totalPages;

  // A product can move between pages while someone scrolls: show it once.
  const products = useMemo(() => {
    const byId = new Map<string, SingleProductOfList>();
    for (const list of [firstPage, ...(pages ?? [])]) {
      for (const product of list?.results ?? []) {
        if (!byId.has(product._id)) byId.set(product._id, product);
      }
    }
    return Array.from(byId.values());
  }, [firstPage, pages]);

  const endRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const end = endRef.current;
    // After a failure it waits for a tap or the connection, so it can't loop.
    if (!end || !hasMore || isFetching || isError) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) fetchNextPage({ cancelRefetch: false });
      },
      { rootMargin: PRELOAD_MARGIN },
    );
    observer.observe(end);
    return () => observer.disconnect();
  }, [fetchNextPage, filter, hasMore, isError, isFetching, loadedPage]);

  useEffect(() => {
    if (!isError) return;
    const retry = () => fetchNextPage({ cancelRefetch: false });
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, [fetchNextPage, isError]);

  return {
    products,
    hasMore,
    nextPage: loadedPage + 1,
    isLoadingMore: isFetching,
    isError,
    loadMore: () => fetchNextPage({ cancelRefetch: false }),
    endRef,
  };
};
