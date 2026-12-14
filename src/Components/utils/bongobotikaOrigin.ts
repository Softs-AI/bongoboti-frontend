/**
 * Credits orders to Bongobotika when a product in them was added from its chat.
 *
 * Buy now inside Bongobotika places the order itself, but Add to cart (and Buy now
 * for signed-in customers) go through the normal checkout, which can't tell
 * where an item came from. So Bongobotika notes the products it added here, and
 * checkout asks before choosing `createdFrom`. Kept in localStorage because the
 * cart outlives the session.
 */

export const BONGOBOTIKA_ORIGIN = "bongobotika";

const STORAGE_KEY = "bongobotika-products";

/** One product's IDs: guest checkout sends `_id`, the signed-in one its own copy's ID. */
type MarkedProduct = string[];

const read = (): MarkedProduct[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter(Array.isArray) : [];
  } catch {
    return [];
  }
};

const write = (products: MarkedProduct[]) => {
  try {
    if (products.length)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Unattributed orders fall back to their normal source.
  }
};

const matches = (product: MarkedProduct, ids: Set<string | undefined>) =>
  product.some((id) => ids.has(id));

export const markBongobotikaProduct = (product?: { _id?: string; id?: string }) => {
  const ids = [product?._id, product?.id].filter((id): id is string =>
    Boolean(id),
  );
  if (!ids.length) return;
  const others = read().filter((marked) => !matches(marked, new Set(ids)));
  write([...others, ids]);
};

/** Bongobotika if any product in the order came from it, else `fallback`. */
export const resolveCreatedFrom = (
  productIds: (string | undefined)[],
  fallback: string,
) => {
  const ordered = new Set(productIds);
  return read().some((marked) => matches(marked, ordered))
    ? BONGOBOTIKA_ORIGIN
    : fallback;
};

/** Once ordered, a product added again later shouldn't still count as Bongobotika's. */
export const clearBongobotikaProducts = (productIds: (string | undefined)[]) => {
  const ordered = new Set(productIds);
  const marked = read();
  const remaining = marked.filter((product) => !matches(product, ordered));
  if (remaining.length !== marked.length) write(remaining);
};
