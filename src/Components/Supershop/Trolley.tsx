"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { useOfferBasketTotal } from "@/hooks/useActiveOffers";
import { ROUTES } from "@/Routes";
import { addToCheckoutApi } from "@/services/checkoutServices";
import { readCookie } from "@/services/readCookie";
import { useMutation } from "@tanstack/react-query";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { FiMinus, FiMove, FiPlus, FiShoppingBag, FiTrash2, FiX } from "react-icons/fi";
import { TROLLEY_ELEMENT_ID } from "./dragToTrolley";
import { MAX_QUANTITY, useTrolley } from "./TrolleyContext";

const POSITION_KEY = "gmk:supershopTrolleyPos";
const WIDTH = 116;
const HEIGHT = 128;
// Clear of the mobile bottom nav (~65px).
const BOTTOM_GAP_MOBILE = 80;

const clampPosition = (x: number, y: number) => {
  const bottomGap = window.innerWidth < 768 ? BOTTOM_GAP_MOBILE : 16;
  return {
    x: Math.min(Math.max(8, x), window.innerWidth - WIDTH - 8),
    y: Math.min(Math.max(72, y), window.innerHeight - HEIGHT - bottomGap),
  };
};

const money = (n: number) => Math.round(n).toLocaleString("en-US");

/** The trolley drawing: basket, handle, wheels, and what's inside. */
const TrolleyArt = ({
  thumbs,
  rolling,
}: {
  thumbs: string[];
  rolling: boolean;
}) => (
  <div className="relative h-[104px] w-[116px]">
    {/* Items poking out of the basket */}
    <div className="absolute left-[24px] top-[6px] flex w-[78px] items-end justify-center">
      {thumbs.map((src, i) => (
        <span
          key={src + i}
          className="relative -mx-1.5 block h-11 w-9"
          style={{ transform: `rotate(${(i - (thumbs.length - 1) / 2) * 9}deg)`, zIndex: i }}
        >
          <Image src={src} alt="" fill sizes="40px" className="object-contain object-bottom drop-shadow" />
        </span>
      ))}
    </div>
    <svg viewBox="0 0 116 104" className="absolute inset-0 h-full w-full" aria-hidden>
      {/* handle */}
      <path d="M4 16 H16 L26 30" fill="none" stroke="#2c1017" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      {/* basket */}
      <path d="M22 30 H108 L98 72 H32 Z" fill="#8a1538" fillOpacity=".92" stroke="#2c1017" strokeWidth="3.5" strokeLinejoin="round" />
      <g stroke="#f3b6c6" strokeOpacity=".7" strokeWidth="1.6">
        <path d="M24 44 H104 M27 58 H101" />
        <path d="M44 30 L47 72 M65 30 V72 M86 30 L83 72" />
      </g>
      {/* frame */}
      <path d="M32 72 L28 84 H100" fill="none" stroke="#2c1017" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    {/* wheels */}
    {[34, 88].map((left) => (
      <span
        key={left}
        className={`absolute top-[82px] block h-[18px] w-[18px] rounded-full border-[3px] border-[#2c1017] bg-[#f3b6c6] ${
          rolling ? "animate-spin" : ""
        }`}
        style={{ left: left - 9, animationDuration: ".5s" }}
      >
        <span className="absolute left-1/2 top-0 h-full w-0.5 -translate-x-1/2 bg-[#2c1017]" />
      </span>
    ))}
  </div>
);

const TrolleyPanel = ({ onClose }: { onClose: () => void }) => {
  const router = useRouter();
  const { items, count, setQuantity, remove, clear } = useTrolley();
  const { handleAddToLocalCheckout }: ContextDataType = useContext(LocalDataContext);
  const { total, totals } = useOfferBasketTotal(
    items.map((item) => ({
      discountPrice: item.product.discountPrice || item.product.price,
      quantity: item.quantity,
    })),
  );
  const subtotal = items.reduce(
    (sum, item) => sum + (item.product.discountPrice || item.product.price) * item.quantity,
    0,
  );

  const { api: checkoutApi } = addToCheckoutApi();
  const { mutateAsync: sendToCheckout, isLoading } = useMutation(checkoutApi);

  const placeOrder = async () => {
    if (!items.length) return;
    if (readCookie()) {
      try {
        await toast.promise(
          sendToCheckout({
            products: items.map((item) => ({
              productDetails: item.product._id,
              quantity: item.quantity,
            })),
          }),
          {
            loading: "Taking your trolley to the counter…",
            success: "Ready to check out",
            error: "Couldn't start checkout. Please try again.",
          },
          { id: "supershop-checkout" },
        );
      } catch {
        return;
      }
    } else {
      handleAddToLocalCheckout(
        items.map((item) => ({ ...item.product, quantity: item.quantity })),
      );
    }
    clear();
    router.push(ROUTES.CHECKOUT);
  };

  return (
    <div className="fixed inset-0 z-[1100] flex justify-end bg-black/40" onClick={onClose}>
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col bg-[#fdf6f8] shadow-2xl"
        aria-label="Your trolley"
      >
        <header className="flex items-center justify-between border-b border-[#edd5db] bg-white px-4 py-3">
          <div>
            <h2 className="text-base font-bold text-gray-900">Your trolley</h2>
            <p className="text-xs text-gray-500">
              {count} item{count === 1 ? "" : "s"} picked
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close trolley"
            className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
          >
            <FiX />
          </button>
        </header>

        {items.length ? (
          <ul className="m-0 flex-1 list-none space-y-2 overflow-y-auto p-3">
            {items.map(({ product, quantity }) => {
              const price = product.discountPrice || product.price;
              return (
                <li key={product._id} className="m-0 flex gap-3 rounded-xl border border-[#edd5db] bg-white p-2.5">
                  <span className="relative block h-16 w-16 shrink-0 rounded-lg bg-[#faf0f2]">
                    <Image
                      src={generateProductImage(product.mainImageUrl)}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-contain p-1"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs font-semibold text-gray-900">{product.name}</p>
                    <p className="mt-0.5 text-[11px] text-gray-500">{product.brand}</p>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <div className="flex items-center rounded-lg border border-[#dfbbc4]">
                        <button
                          type="button"
                          onClick={() => setQuantity(product._id, quantity - 1)}
                          aria-label="One less"
                          className="flex h-7 w-7 items-center justify-center text-gray-600"
                        >
                          <FiMinus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity(product._id, quantity + 1)}
                          disabled={quantity >= MAX_QUANTITY}
                          aria-label="One more"
                          className="flex h-7 w-7 items-center justify-center text-gray-600 disabled:opacity-30"
                        >
                          <FiPlus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#850f2c]">৳{money(price * quantity)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(product._id)}
                    aria-label={`Take ${product.name} out`}
                    className="self-start p-1 text-gray-400 hover:text-rose-600"
                  >
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
            <FiShoppingBag className="h-10 w-10 text-[#d51948]" />
            <p className="font-semibold text-gray-800">Your trolley is empty</p>
            <p className="text-sm text-gray-500">
              Tap <strong>+</strong> on a product, or drag it off the shelf and drop it in the trolley.
            </p>
          </div>
        )}

        <footer className="border-t border-[#edd5db] bg-white p-4">
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>৳{money(subtotal)}</span>
            </div>
            {totals.offerDiscount ? (
              <div className="flex justify-between text-emerald-700">
                <span>Offer discount</span>
                <span>−৳{money(totals.offerDiscount)}</span>
              </div>
            ) : null}
            <div className="flex justify-between text-base font-bold text-gray-900">
              <span>Total</span>
              <span>৳{money(total)}</span>
            </div>
            <p className="text-[11px] text-gray-400">Delivery charge is added at checkout.</p>
          </div>
          <button
            type="button"
            onClick={placeOrder}
            disabled={!items.length || isLoading}
            className="mt-3 w-full rounded-xl bg-[#8a1538] py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
          >
            Place order
          </button>
          <button
            type="button"
            onClick={onClose}
            className="mt-2 w-full rounded-xl py-2 text-sm font-semibold text-[#890f2e] hover:bg-[#fbeff2]"
          >
            Keep shopping
          </button>
        </footer>
      </aside>
    </div>
  );
};

/**
 * The shopper's trolley, floating over the aisles. Drag it anywhere by its
 * body; tap it to open. Products dropped on it (or added with +) go inside.
 */
const Trolley = () => {
  const { items, count, addTick } = useTrolley();
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const [moving, setMoving] = useState(false);
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(false);
  const { total } = useOfferBasketTotal(
    items.map((item) => ({
      discountPrice: item.product.discountPrice || item.product.price,
      quantity: item.quantity,
    })),
  );
  const drag = useRef<{ dx: number; dy: number; startX: number; startY: number; moved: boolean } | null>(null);

  // Start bottom-right (or where the shopper last parked it).
  useEffect(() => {
    let saved: { x: number; y: number } | null = null;
    try {
      saved = JSON.parse(localStorage.getItem(POSITION_KEY) ?? "null");
    } catch {
      saved = null;
    }
    setPosition(
      clampPosition(saved?.x ?? window.innerWidth - WIDTH - 16, saved?.y ?? window.innerHeight),
    );
    const onResize = () => setPosition((p) => (p ? clampPosition(p.x, p.y) : p));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!addTick) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 450);
    return () => clearTimeout(t);
  }, [addTick]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!position) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      dx: e.clientX - position.x,
      dy: e.clientY - position.y,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < 6) return;
    d.moved = true;
    setMoving(true);
    setPosition(clampPosition(e.clientX - d.dx, e.clientY - d.dy));
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    setMoving(false);
    if (!d) return;
    if (d.moved) {
      try {
        localStorage.setItem(POSITION_KEY, JSON.stringify(position));
      } catch {
        /* storage blocked */
      }
    } else {
      setOpen(true);
    }
  };

  if (!position) return null;
  const thumbs = items.slice(-3).map((item) => generateProductImage(item.product.mainImageUrl));

  return (
    <>
      <div
        id={TROLLEY_ELEMENT_ID}
        data-drop-state="idle"
        role="button"
        tabIndex={0}
        aria-label={`Trolley, ${count} items. Drag to move, tap to open.`}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setOpen(true)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{ left: position.x, top: position.y, width: WIDTH, height: HEIGHT }}
        className={`supershop-trolley fixed z-[1000] touch-none select-none ${
          moving ? "cursor-grabbing" : "cursor-grab"
        } ${bump ? "supershop-trolley--bump" : ""}`}
      >
        <TrolleyArt thumbs={thumbs} rolling={moving} />
        {count ? (
          <span className="absolute right-0 top-5 flex h-6 min-w-6 items-center justify-center rounded-full bg-rose-600 px-1.5 text-xs font-bold text-white ring-2 ring-white">
            {count}
          </span>
        ) : null}
        <span className="absolute -bottom-0.5 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-[#2c1017] px-2.5 py-0.5 text-[11px] font-bold text-[#f3b6c6] shadow">
          {count ? `৳${money(total)}` : (
            <>
              <FiMove className="h-3 w-3" /> Drag me
            </>
          )}
        </span>
        <span className="supershop-trolley-drop pointer-events-none absolute -inset-3 rounded-3xl" aria-hidden />
      </div>
      {open ? <TrolleyPanel onClose={() => setOpen(false)} /> : null}
    </>
  );
};

export default Trolley;
