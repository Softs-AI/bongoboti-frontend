import type {
  SingleProductDetailsType,
  SingleProductOfList,
} from "@/Types/productTypes";
import { BASE_URL } from "@/environment/environment";
import { withTimeout } from "./serverFetch";
import { getRelatedProductsServer } from "./serverQueries";

const PER_SECTION = 10;

/** Sarees matching a listing filter; none when the API does not answer. */
const getList = async (query: string): Promise<SingleProductOfList[]> => {
  try {
    const res = await fetch(
      `${BASE_URL}/products/get-all?${query}&page=1`,
      withTimeout({ next: { revalidate: 300 } }),
    );
    return res.ok ? ((await res.json())?.results ?? []) : [];
  } catch {
    return [];
  }
};

/**
 * The other sarees on a product page, each shown once:
 * - related: the admin's own picks, then the same category, the same values of
 *   every attribute but the first, and brand;
 * - suggested: the same value of the first attribute (in the admin's order),
 *   then the closest in price;
 * - more: the newest of what is left.
 */
export const getProductRails = async (product: SingleProductDetailsType) => {
  const [first, ...others] = product.attributes ?? [];
  const matching = (attributes: NonNullable<typeof product.attributes>) =>
    Promise.all(
      attributes.flatMap((attribute) =>
          attribute.values.map((value) =>
            getList(
              `${encodeURIComponent(attribute.slug)}=${encodeURIComponent(value.slug)}&size=12`,
            ),
          ),
        ),
    ).then((lists) => lists.flat());

  const [byShop, sameMake, sameFirst, newest] = await Promise.all([
    getRelatedProductsServer(
      product._id ?? "",
      product.productCategory,
      product.brand,
    ),
    matching(others),
    matching(first ? [first] : []),
    getList("size=60"),
  ]);

  const seen = new Set<string>([product._id]);
  const take = (list: SingleProductOfList[]) => {
    const picked: SingleProductOfList[] = [];
    for (const item of list) {
      if (picked.length === PER_SECTION) break;
      if (!item?._id || !item.slug || seen.has(item._id)) continue;
      seen.add(item._id);
      picked.push(item);
    }
    return picked;
  };

  const priceGap = (item: SingleProductOfList) =>
    Math.abs(Number(item.discountPrice) - Number(product.discountPrice));

  return {
    related: take([
      ...(product.relatedProducts ?? []),
      ...byShop.relatedProducts,
      ...sameMake,
      ...byShop.sameBrandProducts,
    ]),
    suggested: take([
      ...sameFirst,
      ...[...newest].sort((a, b) => priceGap(a) - priceGap(b)),
    ]),
    more: take(newest),
  };
};
