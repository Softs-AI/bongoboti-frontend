import localFont from "next/font/local";

/**
 * Lora, the book serif used for headings in the product page's details and
 * reviews cards (the file lives in utils/fonts-files). Its own module so the product
 * page doesn't also load the Bangla font.
 */
export const productSerif = localFont({
  src: "../utils/fonts-files/Lora-Latin-Variable.woff2",
  weight: "500 700",
  style: "normal",
  display: "swap",
  fallback: ["Georgia", "serif"],
});
