import { useEffect, useState } from "react";

/**
 * Whether the right-side cart drawer is open, for components outside it.
 *
 * The drawer's state lives in `RightSideCartIcon`; the Bongobotika launcher needs
 * it to get out of the way, since both sit in the bottom-right corner and the
 * launcher landed on the drawer's checkout button. Like `cartFlightEvents`,
 * it is announced on `window` rather than lifted into context, so the two
 * stay independent.
 *
 * The current value is kept as well as announced: the Bongobotika widget mounts
 * lazily, once the page is idle, and may arrive after the drawer has opened.
 */

export const CART_DRAWER_TOGGLE_EVENT = "cartDrawerToggle";

let drawerOpen = false;

export function announceCartDrawer(open: boolean): void {
  if (typeof window === "undefined" || drawerOpen === open) return;
  drawerOpen = open;
  window.dispatchEvent(
    new CustomEvent<boolean>(CART_DRAWER_TOGGLE_EVENT, { detail: open }),
  );
}

/** True while the cart drawer is open. */
export function useCartDrawerOpen(): boolean {
  const [open, setOpen] = useState(drawerOpen);

  useEffect(() => {
    // Catch a change between the first render and this listener attaching.
    setOpen(drawerOpen);
    const onToggle = (event: Event) =>
      setOpen(Boolean((event as CustomEvent<boolean>).detail));
    window.addEventListener(CART_DRAWER_TOGGLE_EVENT, onToggle);
    return () => window.removeEventListener(CART_DRAWER_TOGGLE_EVENT, onToggle);
  }, []);

  return open;
}
