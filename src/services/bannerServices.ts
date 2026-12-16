import { BASE_URL } from "@/environment/environment";
import { SingleProductOfList } from "@/Types/productTypes";
import axios from "axios";

export const getBannersApi = () => {
  return {
    api() {
      return axios
        .get<GetBannersResponse>(`${BASE_URL}/banners/get-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["getBannersApi"];
    },
  };
};

export interface GetBannersResponse {
  message: string;
  results: SingleBanner[];
  status: boolean;
}

export type HeroTone = "light" | "dark";

/** How light the strip under the header is (see services/bannerTone.ts). */
export interface BannerTone {
  /** Under the 72px header, the only size that overlays the hero (lg+). */
  desktop: HeroTone;
}

export interface SingleBanner {
  order: number;
  _id: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  bannerType: string;
  redirectUrl?: string;
  imageAlt?: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
  /** Filled in on the server for homepage hero banners. */
  tone?: BannerTone;
}

export const getReelsApi = () => {
  return {
    api() {
      return axios
        .get<GetReelsResponse>(`${BASE_URL}/reels/get-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["getReelsApi"];
    },
  };
};

export interface GetReelsResponse {
  success: boolean;
  message: string;
  results: SingleReelDetails[];
}

export interface SingleReelDetails {
  _id: string;
  videoUrl: string;
  thumbnailUrl: string;
  productId: SingleProductOfList;
  imageAlt: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}