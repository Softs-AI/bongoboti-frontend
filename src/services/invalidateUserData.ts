import type { QueryClient } from "@tanstack/react-query";

/**
 * Refresh the three queries a cart, wishlist or order mutation can change.
 *
 * Every one of these call sites used to call `queryClient.invalidateQueries()`
 * with no arguments, which marks *every* query in the cache stale and refetches
 * all the active ones — banners, categories, brands, navbar offers, attribute
 * filters, product lists, reviews, related products. Adding one item to the
 * cart fired a dozen requests and re-rendered most of the page, in the same
 * frame as the tap. That work lands inside the interaction, which is exactly
 * what Interaction to Next Paint measures.
 *
 * Nothing but the visitor's own cart, wishlist and header counters can change
 * as a result of these mutations, so those are the only three refreshed.
 *
 * Returns a promise so the login flow can still await the refetch before it
 * navigates, the way the unscoped call it replaced did.
 */
export function invalidateUserData(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ["getCartApi"] }),
    queryClient.invalidateQueries({ queryKey: ["getWishlistApi"] }),
    queryClient.invalidateQueries({ queryKey: ["getUserHeaderDetailsApi"] }),
  ]);
}
