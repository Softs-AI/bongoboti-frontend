import { SingleHomeContent } from "@/Components/LandingPage/LandingPageOverview/homePageContentTypes";
import { BASE_URL } from "@/environment/environment";
import axios from "axios";

interface GetSingleHomepageItemResponse {
  status: boolean;
  message: string;
  results: SingleHomeContent;
}
export const getHomepageSingleItemApi = (id: string) => {
  return {
    api() {
      return axios
        .get<GetSingleHomepageItemResponse>(`${BASE_URL}/homepage/single/${id}`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getHomepageSingleItemApi`, id];
    },
  };
};
