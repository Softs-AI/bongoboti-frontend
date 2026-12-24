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
