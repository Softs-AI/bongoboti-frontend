import { Playfair_Display } from "next/font/google";

/**
 * Display serif for editorial headings (auth pages, wishlist…): the
 * fashion-magazine voice next to Inter's body text. Loaded only by the pages
 * that import it.
 */
export const displayFont = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});
