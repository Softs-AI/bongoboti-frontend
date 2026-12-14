//banners

import { BASE_URL } from "@/environment/environment";
import axios from "axios";

//brands
export interface GetBrandsResponse {
  message: string;
  results: SingleBrand[];
  status: boolean;
}

export interface GetSingleBrandDetailsResponse {
  message: string;
  result: SingleBrand;
  status: boolean;
}

export interface SingleBrand {
  _id: string;
  name: string;
  slug: string;
  brief: string;
  description: string;
  id: number;
  imageUrl: string;
  banner: string;
  metaTitle: string;
  metaDescription: string;
  imageAlt?: string;
  keywords: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export const getBrandsListApi = () => {
  return {
    api() {
      return axios
        .get<GetBrandsResponse>(`${BASE_URL}/brands/get-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminBrandsListApi`];
    },
  };
};

export const getSingleBrandDetailsApi = (slug: string) => {
  return {
    api() {
      return axios
        .get<any>(`${BASE_URL}/brand/single/${slug}`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getSingleBrandDetailsApi`, slug];
    },
  };
};

//categories
export interface GetCategoriesResponse {
  message: string;
  results: SingleBrand[];
  status: boolean;
}

export interface GetSingleCategoryDetailsResponse {
  message: string;
  result: SingleCategory;
  status: boolean;
}

export interface SingleCategory {
  _id: string;
  name: string;
  slug: string;
  id: number;
  imageUrl: string;
  metaTitle: string;
  metaDescription: string;
  imageAlt?: string;
  keywords: string;
  createdAt: string;
  updatedAt: string;
  banner: string;
  subCategories: SingleSubCategory[];
  productType: string;
  productTypeId: number;
  brief: string;
  description: string;
  __v: number;
}

export interface SingleSubCategory {
  _id: string;
  name: string;
  slug: string;
  id: number;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export const getCategoryListApi = () => {
  return {
    api() {
      return axios
        .get<GetCategoriesResponse>(`${BASE_URL}/categories/get-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminCategoryListApi`];
    },
  };
};

export const getSingleCategoryDetailsApi = (slug: string) => {
  return {
    api() {
      return axios
        .get<any>(`${BASE_URL}/categories/single/${slug}`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getSingleCategoryDetailsApi`, slug];
    },
  };
};

export const getOccasionListApi = () => {
  return {
    api() {
      return axios
        .get<GetCategoriesResponse>(`${BASE_URL}/occasions/get-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getOccasionListApi`];
    },
  };
};

export const getFabricListApi = () => {
  return {
    api() {
      return axios
        .get<GetCategoriesResponse>(`${BASE_URL}/fabrics/get-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getFabricListApi`];
    },
  };
};