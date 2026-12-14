import { SearchSuggestionsResponse } from "@/Types/searchSuggestionTypes";
import {
  ProductListType,
  RelatedProductListType,
  SingleProductResponse,
} from "@/Types/productTypes";
import { GetReviewsResponse } from "@/app/reviews/page";
import { BASE_URL } from "@/environment/environment";
import axios from "axios";

interface filters {
  size?: number;
  page?: number;
  productCategory?: string;
  productType?: string;
  occasion?: string;
  brand?: string;
  fabric?: string;
  isTopSelling?: string;
  isFeatured?: string;
  isCombo?: string;
  isOnSale?: string;
  isAvailable?: string;
}
export const getProductListApi = ({
  productCategory,
  productType,
  occasion,
  brand,
  fabric,
  isTopSelling,
  isFeatured,
  isCombo,
  isOnSale,
  isAvailable,
  size,
  page,
}: filters) => {
  const queryParams = new URLSearchParams();

  if (size) queryParams.append("size", size.toString());
  if (page) queryParams.append("page", page.toString());
  if (productCategory) queryParams.append("productCategory", productCategory);
  if (productType) queryParams.append("productType", productType);
  if (occasion) queryParams.append("occasion", occasion);
  if (brand) queryParams.append("brand", brand);
  if (fabric) queryParams.append("fabric", fabric);
  if (isTopSelling) queryParams.append("isTopSelling", isTopSelling);
  if (isFeatured) queryParams.append("isFeatured", isFeatured);
  if (isCombo) queryParams.append("isCombo", isCombo);
  if (isOnSale) queryParams.append("isOnSale", isOnSale);
  if (isAvailable) queryParams.append("isAvailable", isAvailable);

  const filter = queryParams.toString();

  return {
    api() {
      return axios
        .get<ProductListType>(`${BASE_URL}/products/get-all?${filter}`)
        .then(({ data }) => data);
    },
    getKey() {
      return [
        `getProductList`,
        productCategory,
        productType,
        occasion,
        brand,
        fabric,
        isTopSelling,
        isFeatured,
        isCombo,
        isOnSale,
        isAvailable,
        size,
        page,
      ];
    },
  };
};

export const getHomePageProductListApi = ({
  productType,
}: {
  productType: string;
}) => {
  const queryParams = new URLSearchParams({
    productType: productType ?? "",
  });

  const filter = queryParams.toString();

  return {
    api() {
      return axios
        .get<ProductListType>(`${BASE_URL}/products/home/get-all?${filter}`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getHomePageProductListApi`, productType];
    },
  };
};

export const getOfferProductListApi = () => {
  const queryParams = new URLSearchParams();
  queryParams.append("size", "20");
  queryParams.append("page", "1");

  const filter = queryParams.toString();

  return {
    api() {
      return axios
        .get<ProductListType>(`${BASE_URL}/products/get-offers?${filter}`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getOfferProductListApi`];
    },
  };
};

export const getRelatedProductListApi = ({
  productId,
  category,
  brand,
}: {
  productId: string;
  category: string;
  brand: string;
}) => {
  const queryParams = new URLSearchParams({
    productId: productId ?? "",
    productCategory: category ?? "",
    brand: brand ?? "",
  });

  const filter = queryParams.toString();

  return {
    api() {
      return axios
        .get<RelatedProductListType>(
          `${BASE_URL}/products/get-related-products?${filter}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getRelatedProductListApi`, productId, category, brand];
    },
  };
};

export const getSingleProductDetailsApi = (slug: string) => {
  return {
    api() {
      return axios
        .get<SingleProductResponse>(`${BASE_URL}/products/single/${slug}`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getSingleProductDetailsApi`, slug];
    },
  };
};

export const getSearchProductListApi = (query: string) => {
  return {
    api() {
      return axios
        .get<ProductListType>(`${BASE_URL}/products/search?query=${query}`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getSearchProductListApi`, query];
    },
  };
};

export const getProductWiseReviewsApi = (productId: string) => {
  return {
    api() {
      return axios
        .get<GetReviewsResponse>(
          `${BASE_URL}/review/get-all?productId=${productId}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getProductWiseReviewsApi`, productId];
    },
  };
};

/**
 * Lightweight typeahead for the navbar search bar. Separate from
 * `getSearchProductListApi`, which hits the unbounded full-search endpoint and
 * is far too heavy to run per keystroke.
 */
export const getSearchSuggestionsApi = (query: string) => {
  return {
    api() {
      return axios
        .get<SearchSuggestionsResponse>(
          `${BASE_URL}/products/suggestions?query=${encodeURIComponent(query)}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getSearchSuggestions`, query];
    },
  };
};
