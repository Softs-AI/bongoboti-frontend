/**
 * The "added to cart" announcement.
 *
 * Thirteen different components add to the cart — five product-list variants,
 * two product-detail layouts, the buy-now modal, the wishlist, the reels and
 * the videos page. Giving each one its own dialog state would mean thirteen
 * copies of the same modal to keep in step. Instead they each announce the
 * event, and a single `<CartAddedPrompt />` mounted in the layouts listens.
 *
 * This mirrors how `flyToCartAnimation` already talks to the cart icon, so it
 * follows a pattern the codebase established rather than introducing a new one.
 */

import { playCartAddedSound } from "./cartAddedSound";

export const CART_ITEM_ADDED_EVENT = "cartItemAdded";

/** The little the prompt needs to show what was just added. */
export interface CartAddedDetail {
  /** Optional: some call sites only hold the product id. The prompt renders
   * without the product card in that case rather than not opening. */
  name?: string;
  imageUrl?: string;
  /** Unit price before the running flat offer; the prompt applies the offer. */
  price?: number;
  quantity?: number;
}

/**
 * Announce that an item reached the cart.
 *
 * Call this only once the add has actually succeeded — after the mutation
 * resolves for a signed-in visitor, or after the item is written to local
 * storage for a guest. Firing it on click would promise something that may
 * still fail.
 */
export function notifyCartItemAdded(detail: CartAddedDetail): void {
  if (typeof window === "undefined") return;

  playCartAddedSound();

  window.dispatchEvent(
    new CustomEvent<CartAddedDetail>(CART_ITEM_ADDED_EVENT, { detail }),
  );
}
