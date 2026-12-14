import { Hind_Siliguri } from "next/font/google";

/** Bangla text face for articles (Inter has no Bengali glyphs). */
export const banglaFont = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-bangla",
});
