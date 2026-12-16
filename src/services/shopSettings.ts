import { SERVER_BASE_URL } from "@/environment/environment";
import { withTimeout } from "@/services/serverFetch";
import { GetShopSettingsResponse } from "@/Types/public-types";
import { contactFrom } from "@/utils/contactInfo";
import { cache } from "react";

/**
 * Shop settings (admin → Shop Settings), for server components. One request
 * per render however many components ask, refreshed every 5 minutes so a
 * change in the admin shows up quickly. On failure `result` is null and every
 * caller falls back to leaving the setting out.
 *
 * Client components read the same data from LocalDataContext (`shopSettings`),
 * which the root layout seeds from this.
 */
export const getShopSettings = cache(
  async (): Promise<GetShopSettingsResponse> => {
    try {
      const res = await fetch(
        `${SERVER_BASE_URL}/settings/get-all`,
        withTimeout({ next: { revalidate: 300 } }),
      );
      if (!res.ok) throw new Error("Failed to fetch shop settings");
      return res.json();
    } catch {
      return { result: null } as unknown as GetShopSettingsResponse;
    }
  },
);

/** Contact details and social links from the shop settings. */
export const getContactInfo = async () =>
  contactFrom((await getShopSettings()).result);
