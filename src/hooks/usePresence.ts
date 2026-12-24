"use client";
import { useEffect, useState } from "react";

/**
 * Keeps the last value for `exitMs` after it turns null, so what it renders
 * can animate out before it is removed. `closing` is true during that time.
 */
export const usePresence = <T>(value: T | null, exitMs: number) => {
  const [kept, setKept] = useState<T | null>(value);
  if (value !== null && value !== kept) setKept(value);

  useEffect(() => {
    if (value !== null || kept === null) return;
    const timer = setTimeout(() => setKept(null), exitMs);
    return () => clearTimeout(timer);
  }, [value, kept, exitMs]);

  return { shown: value ?? kept, closing: value === null && kept !== null };
};
