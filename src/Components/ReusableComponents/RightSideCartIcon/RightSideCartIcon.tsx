"use client";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import {
  CART_FLIGHT_LANDED_EVENT,
  CART_FLIGHT_START_EVENT,
} from "@/Components/utils/cartFlightEvents";
import { announceCartDrawer } from "@/Components/utils/cartDrawerEvents";
import { useOfferBasketTotal } from "@/hooks/useActiveOffers";
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { IoCartOutline } from "react-icons/io5";
import RightSideCartSlider from "../RightSideCartSlider/RightSideCartSlider";
import AnimatedTotal from "./AnimatedTotal";

/**
 * The cart tab pinned to the right edge of the viewport.
 *
 * Two things here are load-bearing beyond the visuals:
 *
 * 1. It answers the `cartIconPositionRequest` event with its own centre point.
 *    `flyToCartAnimation` fires that request and waits for the reply to know
 *    where to fly a product card to. Breaking it silently breaks the add-to-cart
 *    animation across the whole site, so the listener below is unchanged.
 *
 * 2. It reads from two sources depending on who is looking: `userHeaderDetails`
 *    for a signed-in visitor, whose cart lives on the server, and
 *    `localCartItems` for a guest, whose cart lives in localStorage.
 *
 * 3. While a product is flying in, it holds its bump until the product lands —
 *    see `cartFlightEvents`.
 */
const RightSideCartIcon = ({ accessToken }: { accessToken?: string }) => {
  const [openCartSlider, setOpenCartSlider] = useState<boolean>(false);

  // Lets the Bongobotika launcher step aside while the drawer is open.
  useEffect(() => {
    announceCartDrawer(openCartSlider);
    return () => announceCartDrawer(false);
  }, [openCartSlider]);
  const { localCartItems, cartItems, userHeaderDetails }: ContextDataType =
    useContext(LocalDataContext);
  const cartIconRef = useRef<HTMLDivElement>(null);

  /**
   * The basket the total is worked out from. A signed-in visitor's cart lives
   * on the server; the header's `totalCartPrice` knows nothing about running
   * offers, so the items are priced here instead — the same way the cart page
   * and drawer price them. The header figure is only a stopgap until the
   * items have loaded.
   */
  const basket = useMemo(
    () =>
      (userHeaderDetails ? (cartItems ?? []) : (localCartItems ?? [])).map(
        (item: { discountPrice: number; quantity: number }) => ({
          discountPrice: item.discountPrice,
          quantity: item.quantity,
        }),
      ),
    [userHeaderDetails, cartItems, localCartItems],
  );
  const { total: offerTotal } = useOfferBasketTotal(basket);

  const itemCount = userHeaderDetails
    ? (userHeaderDetails?.cartCount ?? 0)
    : (localCartItems?.length ?? 0);

  const totalPrice =
    userHeaderDetails && !cartItems?.length && itemCount > 0
      ? (userHeaderDetails?.totalCartPrice ?? 0)
      : offerTotal;

  // A short bump whenever the count climbs, so an add registers even though the
  // tab sits at the edge of the screen. It is not fired when the count falls,
  // because removing an item should not feel like a win.
  const [isBumping, setIsBumping] = useState(false);
  const previousCountRef = useRef(itemCount);
  const bumpTimerRef = useRef<number | undefined>(undefined);
  /** Products currently flying toward the tab. */
  const flightsRef = useRef(0);

  const bump = useCallback(() => {
    window.clearTimeout(bumpTimerRef.current);
    setIsBumping(true);
    bumpTimerRef.current = window.setTimeout(() => setIsBumping(false), 460);
  }, []);

  useEffect(() => {
    const previous = previousCountRef.current;
    previousCountRef.current = itemCount;

    if (itemCount <= previous) return;

    // A guest's count rises on the click itself, a moment before the product
    // lists announce their flight (they load the animation lazily). Waiting a
    // beat lets that announcement arrive, so the landing bumps instead of this.
    const timer = window.setTimeout(() => {
      if (flightsRef.current === 0) bump();
    }, 80);
    return () => window.clearTimeout(timer);
  }, [itemCount, bump]);

  useEffect(() => {
    const onFlightStart = () => {
      flightsRef.current += 1;
    };
    const onFlightLanded = () => {
      flightsRef.current = Math.max(0, flightsRef.current - 1);
      bump();
    };

    window.addEventListener(CART_FLIGHT_START_EVENT, onFlightStart);
    window.addEventListener(CART_FLIGHT_LANDED_EVENT, onFlightLanded);
    return () => {
      window.removeEventListener(CART_FLIGHT_START_EVENT, onFlightStart);
      window.removeEventListener(CART_FLIGHT_LANDED_EVENT, onFlightLanded);
      window.clearTimeout(bumpTimerRef.current);
    };
  }, [bump]);

  // ── Position broadcast for flyToCartAnimation (do not change the contract) ──
  useEffect(() => {
    const sendCartIconPosition = () => {
      if (cartIconRef.current) {
        const rect = cartIconRef.current.getBoundingClientRect();
        window.dispatchEvent(
          new CustomEvent("cartIconPosition", {
            detail: {
              x: rect.left + rect.width / 2,
              y: rect.top + rect.height / 2,
            },
          }),
        );
      }
    };
    window.addEventListener("cartIconPositionRequest", sendCartIconPosition);
    // Send once on mount for initial listeners
    sendCartIconPosition();
    return () => {
      window.removeEventListener(
        "cartIconPositionRequest",
        sendCartIconPosition,
      );
    };
  }, []);

  const hasItems = itemCount > 0;

  return (
    <div ref={cartIconRef}>
      <button
        type="button"
        onClick={() => setOpenCartSlider(true)}
        aria-haspopup="dialog"
        aria-expanded={openCartSlider}
        aria-label={
          hasItems
            ? `Open cart. ${itemCount} ${itemCount === 1 ? "item" : "items"}, total ${totalPrice} taka`
            : "Open cart. Cart is empty"
        }
        className="group relative flex w-[62px] translate-x-[3px] cursor-pointer flex-col items-center overflow-visible rounded-l-2xl border-2 border-r-0 border-[#f3b6c6] bg-primary pb-0 pt-2 text-white shadow-[0_6px_20px_rgba(0,0,0,0.18)] transition-transform duration-200 hover:translate-x-0 focus-visible:translate-x-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3b6c6] focus-visible:ring-offset-0 md:w-[70px] md:pt-2.5"
      >
        {/* Icon + badge + live dot */}
        <span className="relative inline-flex">
          <IoCartOutline
            className={`text-[22px] md:text-2xl ${
              isBumping ? "animate-cart-bump" : ""
            }`}
            aria-hidden="true"
          />

          {hasItems ? (
            <>
              {/* Count badge */}
              <span
                className={`absolute -right-2.5 -top-2 inline-flex min-w-[18px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold leading-[18px] text-primary shadow-sm ring-2 ring-primary ${
                  isBumping ? "animate-cart-bump" : ""
                }`}
              >
                {itemCount > 99 ? "99+" : itemCount}
              </span>

              {/* Blinking dot — the ping ring is decorative and is dropped
                  entirely for anyone who prefers reduced motion. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-3.5 -top-3 flex h-2.5 w-2.5"
              >
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#f3b6c6] opacity-80 motion-reduce:hidden" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#f3b6c6] ring-1 ring-primary" />
              </span>
            </>
          ) : null}
        </span>

        {/* Item count label. aria-hidden because the button's own label already
            announces it; aria-live below carries the updates. */}
        <span
          aria-hidden="true"
          className="mt-0.5 px-1 text-[10px] font-medium leading-tight tracking-tight text-white/90 md:text-[11px]"
        >
          {itemCount} {itemCount === 1 ? "Item" : "Items"}
        </span>

        {/* Running total */}
        <span className="mt-1 w-full rounded-bl-[13px] bg-tertiary px-1 py-1 text-center text-[11px] font-bold tabular-nums text-black md:text-xs">
          <AnimatedTotal value={totalPrice} />
        </span>
      </button>

      {/* Announced to screen readers when the cart changes, without moving
          focus or interrupting what the visitor is doing. */}
      <span aria-live="polite" className="sr-only">
        {hasItems
          ? `Cart: ${itemCount} ${itemCount === 1 ? "item" : "items"}, ${totalPrice} taka`
          : "Cart is empty"}
      </span>

      <RightSideCartSlider
        openCartSlider={openCartSlider}
        setOpenCartSlider={setOpenCartSlider}
        accessToken={accessToken ? accessToken : ""}
      />
    </div>
  );
};

export default RightSideCartIcon;
