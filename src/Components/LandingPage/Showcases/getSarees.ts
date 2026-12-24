import { SERVER_BASE_URL } from "@/environment/environment";
import { withTimeout } from "@/services/serverFetch";
import type { ShowcaseSaree } from "./shared";

/** An empty list on any failure: its section then does not show. */
export async function getList<T>(path: string): Promise<T[]> {
  try {
    const res = await fetch(
      `${SERVER_BASE_URL}${path}`,
      withTimeout({ next: { revalidate: 300 } }),
    );
    if (!res.ok) return [];
    return (await res.json())?.results ?? [];
  } catch {
    return [];
  }
}

export async function getSarees(
  attribute: string,
  value: string,
): Promise<ShowcaseSaree[]> {
  const list = await getList<ShowcaseSaree>(
    `/products/get-all?${encodeURIComponent(attribute)}=${encodeURIComponent(value)}&size=12&page=1`,
  );
  return list
    .filter((p) => p?.slug && p.mainImageUrl)
    .map(({ _id, slug, name, mainImageUrl, price, discountPrice }) => ({
      _id,
      slug,
      name,
      mainImageUrl,
      price,
      discountPrice,
    }));
}
