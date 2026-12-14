import { BASE_URL } from "@/environment/environment";
import { withTimeout } from "@/services/serverFetch";
import { cache } from "react";

/**
 * Internal-link data for brand, category and main-category pages, built by the
 * backend from what is in the catalogue (so every link lands on a page with
 * products). A failure returns null: the page still renders, just without the
 * link sections.
 */

export type TaxonomyLink = { name: string; slug: string; count: number };

export interface BrandLinks {
  categories: TaxonomyLink[];
  productTypes: TaxonomyLink[];
  relatedBrands: TaxonomyLink[];
  origin: { name: string; slug: string | null } | null;
  priceRange: { min: number; max: number } | null;
}

export interface CategoryLinks {
  brands: TaxonomyLink[];
  relatedCategories: TaxonomyLink[];
  productType: { name: string; slug: string } | null;
}

export interface ProductTypeLinks {
  categories: TaxonomyLink[];
  brands: TaxonomyLink[];
  otherTypes: TaxonomyLink[];
}

export interface TaxonomyCounts {
  brands: Record<string, number>;
  categories: Record<string, number>;
  productTypes: Record<string, number>;
}

const getJson = async <T>(path: string): Promise<T | null> => {
  try {
    const res = await fetch(
      `${BASE_URL}${path}`,
      withTimeout({ next: { revalidate: 600 } }),
    );
    if (!res.ok) return null;
    const json = await res.json();
    return (json?.result as T) ?? null;
  } catch {
    return null;
  }
};

export const getBrandLinks = cache((slug: string) =>
  getJson<BrandLinks>(`/brands/links/${encodeURIComponent(slug)}`),
);

export const getCategoryLinks = cache((slug: string) =>
  getJson<CategoryLinks>(`/categories/links/${encodeURIComponent(slug)}`),
);

export const getProductTypeLinks = cache((slug: string) =>
  getJson<ProductTypeLinks>(`/product-types/links/${encodeURIComponent(slug)}`),
);

export const getTaxonomyCounts = () =>
  getJson<TaxonomyCounts>(`/brands/product-counts`);

/** "KOREA" -> "Korean", "India" -> "Indian"; null when unknown. */
export const originAdjective = (country?: string | null): string | null => {
  const key = String(country ?? "").trim().toLowerCase();
  const map: Record<string, string> = {
    korea: "Korean",
    "south korea": "Korean",
    japan: "Japanese",
    india: "Indian",
    usa: "American",
    "united states": "American",
    uk: "British",
    canada: "Canadian",
    france: "French",
    china: "Chinese",
    thailand: "Thai",
    bangladesh: "Bangladeshi",
    poland: "Polish",
  };
  return map[key] ?? null;
};

/** ISO country code for schema.org, when known. */
export const originCountryCode = (country?: string | null): string | null => {
  const key = String(country ?? "").trim().toLowerCase();
  const map: Record<string, string> = {
    korea: "KR",
    "south korea": "KR",
    japan: "JP",
    india: "IN",
    usa: "US",
    uk: "GB",
    canada: "CA",
    france: "FR",
    china: "CN",
    thailand: "TH",
    bangladesh: "BD",
    poland: "PL",
  };
  return map[key] ?? null;
};
