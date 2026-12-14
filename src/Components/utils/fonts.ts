import { Noto_Sans_Bengali } from "next/font/google";

/**
 * Bangla type. The site's Inter has no Bengali glyphs, so without this Bangla
 * falls back to whatever the device has. Loaded here rather than in the root
 * layout, so only the pages that need it pay for it.
 */
export const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
