"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts from the previous value to the next one instead of snapping.
 *
 * Used for the cart total, so adding an item reads as the number climbing
 * rather than simply being different a frame later — the difference between a
 * shopper noticing the cart updated and not.
 *
 * Driven by `requestAnimationFrame` rather than a timer, so it stays in step
 * with the compositor and stops cleanly when the value changes mid-flight. It
 * returns the target immediately when the visitor has asked for reduced motion,
 * and on the first render, so nothing ever counts up from zero on page load.
 */
export function useAnimatedNumber(value: number, durationMs = 550): number {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const from = fromRef.current;
    const to = Number.isFinite(value) ? value : 0;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || from === to) {
      fromRef.current = to;
      setDisplay(to);
      return;
    }

    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      // easeOutCubic — quick to start, settles gently on the final figure.
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (to - from) * eased));

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = to;
        frameRef.current = null;
      }
    };

    frameRef.current = requestAnimationFrame(tick);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        // Start the next run from wherever this one stopped, so a burst of
        // quick additions reads as one continuous climb.
        fromRef.current = display;
      }
    };
    // `display` is intentionally not a dependency: including it would restart
    // the animation on every frame it sets.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, durationMs]);

  return display;
}
