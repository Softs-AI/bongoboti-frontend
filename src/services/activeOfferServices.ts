import { BASE_URL } from "@/environment/environment";
import { ActiveOffers } from "@/utils/offerPricing";
import axios from "axios";

export interface GetActiveOffersResponse {
  status: boolean;
  message: string;
  result: ActiveOffers;
  serverTime: string;
}

/** Scheduled shop-wide offers (Settings → Offer Settings) running now. */
export const getActiveOffersApi = () => {
  return {
    api() {
      return axios
        .get<GetActiveOffersResponse>(`${BASE_URL}/settings/active-offers`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["getActiveOffersApi"];
    },
  };
};
