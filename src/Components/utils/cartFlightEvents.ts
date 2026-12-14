/**
 * The hand-off between `flyToCartAnimation` and the cart tab.
 *
 * The tab bumps when its item count climbs, but for a guest that count changes
 * the instant the button is pressed — while the product is still sitting on its
 * card. These two events let the tab hold that bump until the product actually
 * lands in it, so the acknowledgement arrives where the eye is.
 *
 * They live in their own module rather than in the animation file because the
 * product lists load the animation lazily; the tab importing from it directly
 * would pull the whole thing back into the layout bundle.
 */
export const CART_FLIGHT_START_EVENT = "cartFlightStart";
export const CART_FLIGHT_LANDED_EVENT = "cartFlightLanded";
