import { BASE_URL } from "@/environment/environment";
import {
  ReferralValidationResponse,
  WalletHistoryResponse,
  WalletSummaryResponse,
} from "@/Types/walletTypes";
import axios from "axios";

export const getMyWalletApi = () => {
  return {
    api() {
      return axios
        .get<WalletSummaryResponse>(`${BASE_URL}/wallet`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["getMyWalletApi"];
    },
  };
};

export const getMyWalletHistoryApi = (page: number, limit = 20) => {
  return {
    api() {
      return axios
        .get<WalletHistoryResponse>(`${BASE_URL}/wallet/history`, {
          params: { page, limit },
        })
        .then(({ data }) => data);
    },
    getKey() {
      return ["getMyWalletHistoryApi", page, limit];
    },
  };
};

/** Advisory check; the order endpoint validates the code again. */
export const validateReferralCodeApi = (code: string, phone?: string) =>
  axios
    .get<ReferralValidationResponse>(
      `${BASE_URL}/wallet/referral/validate/${encodeURIComponent(code)}`,
      { params: phone ? { phone } : undefined },
    )
    .then(({ data }) => data);
