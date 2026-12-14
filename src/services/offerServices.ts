import { NavbarOffer } from "@/Components/LandingPage/LandingPageOverview/homePageContentTypes";
import { BASE_URL } from "@/environment/environment";
import axios from "axios";

export interface GetNavbarOffersResponse {
  success: boolean;
  message: string;
  results: NavbarOffer[];
}

/** Offers an admin pinned to the navbar. Small enough to sit alongside the
 * other layout-level lookups in `LocalDataProvider`. */
export const getNavbarOffersApi = () => {
  return {
    api() {
      return axios
        .get<GetNavbarOffersResponse>(`${BASE_URL}/offers/navbar`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["getNavbarOffersApi"];
    },
  };
};
