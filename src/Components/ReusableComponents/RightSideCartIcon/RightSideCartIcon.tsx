"use client";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import {
  CART_FLIGHT_LANDED_EVENT,
  CART_FLIGHT_START_EVENT,
} from "@/Components/utils/cartFlightEvents";
import { announceCartDrawer } from "@/Components/utils/cartDrawerEvents";
import { useOfferBasketTotal } from "@/hooks/useActiveOffers";
import { useDragPlace } from "@/hooks/useDragPlace";
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import logo from "../../../dummyImages/logo.png";
import RightSideCartSlider from "../RightSideCartSlider/RightSideCartSlider";
import AnimatedTotal from "./AnimatedTotal";

/** The row of peaks along a temple-border saree, over the bag's hem. */
const TEMPLE_BORDER = `M2 71${Array.from(
  { length: 12 },
  (_, i) => `L${2 + i * 6 + 3} 64.5L${2 + i * 6 + 6} 71`,
).join("")}Z`;

/**
 * The cart button floating at the right edge of the viewport: a shopping bag
 * with a zari border and the shop's name on its face, the item count on a gold seal
 * at its corner and the total on its hem.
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
 *
 * Phones do not show it: their bottom bar has the cart (BottomBarForMobile).
 *
 * It starts at the right edge and can be dragged anywhere — see `useDragPlace`.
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
  const { isDragging, handlers: dragHandlers } = useDragPlace(
    cartIconRef,
    "bongoboti:cartBagPlace",
  );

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
      // On a phone the bag is hidden and the bottom bar's cart takes its place.
      const target = [
        cartIconRef.current?.querySelector(".cart-bag"),
        document.querySelector("[data-bottom-cart]"),
      ].find((element) => element?.getClientRects().length);
      if (target) {
        const rect = target.getBoundingClientRect();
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
        {...dragHandlers}
        onClick={() => setOpenCartSlider(true)}
        aria-haspopup="dialog"
        aria-expanded={openCartSlider}
        aria-label={
          hasItems
            ? `Open cart. ${itemCount} ${itemCount === 1 ? "item" : "items"}, total ${totalPrice} taka`
            : "Open cart. Cart is empty"
        }
        className="cart-bag"
        data-filled={hasItems || undefined}
        data-bump={isBumping || undefined}
        data-dragging={isDragging || undefined}
      >
        <svg
          className="cart-bag__shape"
          viewBox="0 0 76 100"
          fill="none"
          aria-hidden
        >
          <defs>
            <linearGradient id="cart-bag-cloth" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#8a1538" />
              <stop offset="1" stopColor="#5f0e27" />
            </linearGradient>
          </defs>
          <path
            d="M10 20h56a5 5 0 0 1 5 4.6L75.5 94a5.6 5.6 0 0 1-5.6 6H6.1a5.6 5.6 0 0 1-5.6-6L5 24.6A5 5 0 0 1 10 20Z"
            fill="url(#cart-bag-cloth)"
            className="cart-bag__body"
          />
          <path
            className="cart-bag__handle"
            d="M25 29V14.5a13 13 0 0 1 26 0V29"
            stroke="#d9b26a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d={TEMPLE_BORDER} fill="#d9b26a" />
          <path
            className="cart-bag__zari"
            pathLength="1"
            d="M2 74.5h72.2"
            stroke="#d9b26a"
          />
          {/* The bag's side, turned from the light. */}
          <path
            d="M63 20h3a5 5 0 0 1 5 4.6L75.5 94a5.6 5.6 0 0 1-5.6 6H67Z"
            fill="#2a0611"
            opacity="0.2"
          />
        </svg>

        {/* aria-hidden because the button's own label already announces it;
            aria-live below carries the updates. */}
        <span aria-hidden className="cart-bag__face">
          <Image
            src={logo}
            alt=""
            draggable={false}
            className="cart-bag__logo"
            sizes="80px"
          />
        </span>
        {hasItems ? (
          <span aria-hidden className="cart-bag__count">
            {itemCount > 99 ? "99+" : itemCount}
          </span>
        ) : null}
        <span aria-hidden className="cart-bag__hem">
          {hasItems ? <AnimatedTotal value={totalPrice} /> : "Cart"}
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
