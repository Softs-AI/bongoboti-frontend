import { useEffect, useState } from "react";

/**
 * The products a visitor has picked to compare, by slug.
 *
 * Kept in localStorage so "Add to compare" on one product page is still there
 * on the next, and announced on `window` (like `cartAddedEvent`) so every
 * button and the compare page stay in step without a shared context.
 */

export const COMPARE_LIMIT = 4;
const STORAGE_KEY = "bongoboti:compare";
const CHANGE_EVENT = "compareListChange";

export const readCompareList = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved)
      ? saved.filter((slug) => typeof slug === "string").slice(0, COMPARE_LIMIT)
      : [];
  } catch {
    return [];
  }
};

export const writeCompareList = (slugs: string[]) => {
  const unique = [...new Set(slugs.filter(Boolean))].slice(0, COMPARE_LIMIT);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(unique));
  } catch {
    // Storage blocked: the list still lives in the compare page's URL.
  }
  window.dispatchEvent(new CustomEvent<string[]>(CHANGE_EVENT, { detail: unique }));
  return unique;
};

/** Adds a product. Returns false when the list is already full. */
export const addToCompare = (slug: string): boolean => {
  const list = readCompareList();
  if (list.includes(slug)) return true;
  if (list.length >= COMPARE_LIMIT) return false;
  writeCompareList([...list, slug]);
  return true;
};

export const removeFromCompare = (slug: string) =>
  writeCompareList(readCompareList().filter((item) => item !== slug));

/** The current list, kept up to date across components and tabs. */
export const useCompareList = () => {
  const [list, setList] = useState<string[]>([]);

  useEffect(() => {
    setList(readCompareList());
    const onChange = (event: Event) =>
      setList((event as CustomEvent<string[]>).detail ?? readCompareList());
    // Another tab changed it.
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setList(readCompareList());
    };
    window.addEventListener(CHANGE_EVENT, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CHANGE_EVENT, onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return list;
};
