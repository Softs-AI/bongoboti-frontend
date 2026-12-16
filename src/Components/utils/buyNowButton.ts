import type { CSSProperties } from "react";

/**
 * The animated "Buy now" look (shine, glow, bolt wiggle) lives in globals.css
 * as `.buy-now-btn`. On a product page there is one button; in a grid there
 * are dozens, so each gets its own start offset (derived from the product id,
 * so it is stable between renders) and the shine ripples across the grid
 * instead of flashing everywhere at once.
 */
export const buyNowDelayStyle = (seed?: string): CSSProperties => {
  let hash = 0;
  for (const ch of seed ?? "") hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  const steps = Math.abs(hash) % 14; // 0 … 2.6s in 0.2s steps
  return { "--buy-now-delay": `${(steps * 0.2).toFixed(1)}s` } as CSSProperties;
};
