/**
 * The customer's own recent searches, kept on their device only.
 *
 * Shown in the search dropdown before they type anything, so repeating a
 * previous search is one tap rather than retyping it.
 */

const STORAGE_KEY = "recentSearches";
const MAX_ENTRIES = 5;

export const getRecentSearches = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
};

export const addRecentSearch = (query: string) => {
  if (typeof window === "undefined") return;
  const trimmed = query.trim();
  if (trimmed.length < 2) return;

  try {
    // Case-insensitive dedupe, most recent first.
    const existing = getRecentSearches().filter(
      (item) => item.toLowerCase() !== trimmed.toLowerCase(),
    );
    const next = [trimmed, ...existing].slice(0, MAX_ENTRIES);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable — recent searches are a convenience, not a feature
    // worth throwing over.
  }
};

export const removeRecentSearch = (query: string) => {
  if (typeof window === "undefined") return;
  try {
    const next = getRecentSearches().filter((item) => item !== query);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Nothing useful to do here.
  }
};

export const clearRecentSearches = () => {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing useful to do here.
  }
};
