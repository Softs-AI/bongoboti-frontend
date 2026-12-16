"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ROUTES } from "@/Routes";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { HiOutlineArrowRight } from "react-icons/hi";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";

export interface NewCollectionItem {
  _id: string;
  slug: string;
  name: string;
  mainImageUrl: string;
  price: number;
  discountPrice: number;
  productCategory?: string;
}

interface Props {
  items?: NewCollectionItem[];
}

/** How long each card stays in front before the deck shuffles to the next. */
const AUTOPLAY_MS = 3800;
/** Horizontal travel (px) before a press becomes a drag rather than a tap. */
const DRAG_START = 8;
/** Horizontal travel (px) at release that moves the deck. */
const SWIPE_MIN = 50;

const taka = (n: number) => `৳${Math.round(n).toLocaleString("en-US")}`;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Where a card sits in the deck relative to the front card: 0 is the front,
 * 1 / -1 peek out on the right / left, everything else is tucked away behind.
 * Wraps around, so the deck loops forever.
 */
const offsetOf = (index: number, active: number, total: number) => {
  let offset = (index - active + total) % total;
  if (offset > total / 2) offset -= total;
  return offset;
};

const cardStyle = (offset: number): React.CSSProperties => {
  if (offset === 0) {
    return {
      transform: "translateX(0) scale(1) rotateY(0deg)",
      opacity: 1,
      zIndex: 30,
    };
  }
  if (offset === 1 || offset === -1) {
    return {
      transform: `translateX(${offset * 46}%) scale(0.86) rotateY(${-offset * 16}deg)`,
      opacity: 0.55,
      zIndex: 20,
    };
  }
  return {
    transform: "translateX(0) scale(0.7) rotateY(0deg)",
    opacity: 0,
    zIndex: 10,
    pointerEvents: "none",
  };
};

/**
 * "New Collection" showcase, shown right under the hero banner.
 *
 * A deck of the latest sarees: the front card is large, its neighbours peek out
 * at an angle on either side, and the deck shuffles to the next saree by itself
 * every few seconds (it pauses while the visitor hovers or focuses it, and
 * stays still for visitors who prefer reduced motion). Swiping (or dragging with
 * a mouse) left or right, the arrows, the numbered list and the peeking cards
 * all move the deck too. The cards are the newest
 * products flagged "New Arrival" in the admin panel, so it stays current
 * without anyone editing the page.
 */
const NewCollectionShowcase = ({ items }: Props) => {
  const list = (items ?? []).filter((item) => item?.slug && item?.mainImageUrl);
  const total = list.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(query.matches);
    const onChange = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const go = useCallback(
    (delta: number) => setActive((a) => (a + delta + total) % total),
    [total],
  );

  /* ---- swipe ------------------------------------------------------------
   * The front card follows the finger while it moves; on release it either
   * moves the deck (past SWIPE_MIN) or springs back. `touch-action: pan-y`
   * leaves vertical swipes to the page, so scrolling still works. The pointer
   * is captured only once a drag has really started, so a plain tap still
   * reaches the card's link; after a drag the click that follows is dropped. */
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const suppressClick = useRef(false);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    suppressClick.current = false;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointer.current;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!dragging) {
      // Mostly vertical: a scroll, not a swipe. Let it go.
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > DRAG_START) {
        pointer.current = null;
        return;
      }
      if (Math.abs(dx) < DRAG_START) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
      setPaused(true);
    }
    setDragX(dx);
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointer.current;
    pointer.current = null;
    if (!start || start.id !== e.pointerId || !dragging) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) >= SWIPE_MIN) go(dx < 0 ? 1 : -1);
    suppressClick.current = true;
    setDragging(false);
    setDragX(0);
    if (e.pointerType !== "mouse") setPaused(false);
  };

  useEffect(() => {
    if (total < 2 || paused || reduceMotion) return;
    const timer = setInterval(() => go(1), AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [go, paused, reduceMotion, total]);

  if (total < 3) return null;

  return (
    <section
      aria-labelledby="new-collection-heading"
      className="mt-4 overflow-hidden rounded-2xl border border-[#efd9de] bg-gradient-to-br from-[#fbf3f5] via-white to-[#f6e7eb] px-4 py-8 md:mt-8 md:px-10 md:py-14"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8a1538]">
          Just woven
        </p>
        <h2
          id="new-collection-heading"
          className="mt-2 text-2xl font-bold leading-tight text-[#200f13] md:text-4xl"
        >
          The new collection,
          <span className="block text-[#6b1030]">straight from the loom</span>
        </h2>
        <p className="mt-3 text-sm text-gray-600 md:text-base">
          Fresh handloom sarees from Dhaka, Tangail and Varanasi.
        </p>
      </div>

      <div className="mt-8 grid items-center gap-8 md:mt-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:gap-6">
        {/* The deck */}
        <div>
          <div
            className={`relative mx-auto aspect-[3/4] w-[min(72vw,300px)] touch-pan-y select-none md:w-[340px] lg:w-[360px] ${
              dragging ? "cursor-grabbing" : "cursor-grab"
            }`}
            style={{ perspective: "1400px" }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onClickCapture={(e) => {
              if (!suppressClick.current) return;
              suppressClick.current = false;
              e.preventDefault();
              e.stopPropagation();
            }}
            onDragStart={(e) => e.preventDefault()}
          >
            {list.map((item, index) => {
              const offset = offsetOf(index, active, total);
              const isFront = offset === 0;
              const hasDiscount = item.discountPrice < item.price;
              return (
                <div
                  key={item._id}
                  className={`absolute inset-0 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isFront && dragging
                      ? "transition-none"
                      : "transition-[transform,opacity] duration-700"
                  }`}
                  style={
                    isFront && dragX
                      ? {
                          ...cardStyle(0),
                          transform: `translateX(${dragX}px) rotate(${dragX * 0.03}deg)`,
                        }
                      : cardStyle(offset)
                  }
                  aria-hidden={!isFront}
                >
                  <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[#f3e4e8] shadow-[0_24px_48px_-20px_rgba(107,16,48,0.55)] ring-1 ring-[#6b1030]/10">
                    <Image
                      src={generateProductImage(item.mainImageUrl)}
                      alt={isFront ? item.name : ""}
                      fill
                      sizes="(min-width: 1024px) 360px, 300px"
                      className="pointer-events-none object-cover"
                      draggable={false}
                      priority={index === 0}
                    />
                    {isFront ? (
                      <Link
                        href={ROUTES.PRODUCTS.VIEW(item.slug)}
                        draggable={false}
                        className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/75 via-black/20 to-transparent p-5 text-white"
                      >
                        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/80">
                          {item.productCategory || "New arrival"}
                        </span>
                        <span className="mt-1 line-clamp-2 text-xl font-semibold leading-snug">
                          {item.name}
                        </span>
                        <span className="mt-1 text-sm">
                          <span className="font-bold">
                            {taka(item.discountPrice)}
                          </span>
                          {hasDiscount ? (
                            <span className="ml-2 text-white/70 line-through">
                              {taka(item.price)}
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-3 inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#200f13]">
                          Explore
                          <HiOutlineArrowRight
                            aria-hidden
                            className="h-3.5 w-3.5"
                          />
                        </span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label={`Show ${item.name}`}
                        onClick={() => setActive(index)}
                        className="absolute inset-0"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Arrows + counter */}
          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous saree"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e7cad1] bg-white text-[#6b1030] shadow-sm transition hover:border-[#8a1538] hover:bg-[#fbeff2]"
            >
              <HiChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <span className="min-w-[4.5rem] text-center text-sm font-semibold tabular-nums tracking-wider text-[#6b1030]">
              {pad(active + 1)} / {pad(total)}
            </span>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next saree"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e7cad1] bg-white text-[#6b1030] shadow-sm transition hover:border-[#8a1538] hover:bg-[#fbeff2]"
            >
              <HiChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>

        {/* The list. Below lg, where it would stack under the carousel, only
            the saree on show is listed. */}
        <div className="min-w-0">
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.3em] text-[#200f13] lg:text-right">
            Latest arrivals
          </p>
          <ol className="mt-3 border-y border-[#efd9de] lg:divide-y lg:divide-[#efd9de]">
            {list.map((item, index) => {
              const distance = Math.abs(offsetOf(index, active, total));
              const isActive = distance === 0;
              return (
                <li key={item._id} className={isActive ? "" : "hidden lg:block"}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(index)}
                    onClick={() => setActive(index)}
                    aria-current={isActive}
                    className="flex w-full flex-col items-center gap-0.5 px-2 py-3 text-center transition-opacity duration-500 lg:items-end lg:text-right"
                    style={{ opacity: isActive ? 1 : distance === 1 ? 0.6 : 0.4 }}
                  >
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${
                        isActive ? "text-[#b8893b]" : "text-gray-400"
                      }`}
                    >
                      {pad(index + 1)} · {item.productCategory || "Saree"}
                    </span>
                    <span
                      className={`max-w-full truncate text-base md:text-lg ${
                        isActive
                          ? "font-semibold text-[#200f13]"
                          : "font-medium text-gray-600"
                      }`}
                    >
                      {item.name}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="mt-5 flex justify-center lg:justify-end">
            <Link
              href={ROUTES.PRODUCTS.HOME}
              className="inline-flex items-center gap-2 rounded-full bg-[#8a1538] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6b1030]"
            >
              Shop all sarees
              <HiOutlineArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NewCollectionShowcase;
