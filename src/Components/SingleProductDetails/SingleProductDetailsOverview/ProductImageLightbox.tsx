"use client";
import OfferPrice from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiX, FiZap, FiZoomIn, FiZoomOut } from "react-icons/fi";
import { IoCartOutline } from "react-icons/io5";

/* Full-screen product photo viewer: browse, zoom and pan, and buy from it.
   Cart / checkout run in the buy box (ProductDetailsWithCartAndOtherIcons),
   which listens for PRODUCT_GALLERY_ACTION — one code path for both places. */

export const PRODUCT_GALLERY_ACTION = "bongoboti:product-gallery-action";
export type ProductGalleryAction = "addToCart" | "buyNow";

const ZOOM = 2.5;

interface Props {
  images: string[];
  startIndex: number;
  name: string;
  price: number;
  discountPrice: number;
  canOrder: boolean;
  isPreOrder: boolean;
  onClose: () => void;
}

const ProductImageLightbox = ({
  images,
  startIndex,
  name,
  price,
  discountPrice,
  canOrder,
  isPreOrder,
  onClose,
}: Props) => {
  const [index, setIndex] = useState(startIndex);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const count = images.length;

  const go = useCallback(
    (step: number) => {
      if (count < 2) return;
      setZoomed(false);
      setOrigin("50% 50%");
      setIndex((i) => (i + step + count) % count);
    },
    [count],
  );

  // Keyboard + body scroll lock.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [go, onClose]);

  const originFrom = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
    setOrigin(`${x}% ${y}%`);
  };

  const toggleZoom = (clientX?: number, clientY?: number) => {
    if (!zoomed && clientX !== undefined && clientY !== undefined) originFrom(clientX, clientY);
    if (zoomed) setOrigin("50% 50%");
    setZoomed((z) => !z);
  };

  const fire = (action: ProductGalleryAction, button?: HTMLElement | null) => {
    window.dispatchEvent(
      new CustomEvent(PRODUCT_GALLERY_ACTION, { detail: { action, button } }),
    );
  };

  const iconBtn =
    "flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-sm ring-1 ring-black/5 transition hover:bg-white hover:text-[#6b1030]";

  const content = (
    <div
      className="fixed inset-0 z-[1000] flex flex-col bg-[#faf5f6]"
      role="dialog"
      aria-modal="true"
      aria-label={`${name} photos`}
    >
      {/* top bar */}
      <div className="flex items-center justify-between gap-3 px-3 py-3 md:px-6">
        <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium tabular-nums text-gray-600 ring-1 ring-black/5">
          {index + 1} / {count}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={iconBtn}
            onClick={() => toggleZoom()}
            aria-label={zoomed ? "Zoom out" : "Zoom in"}
            title={zoomed ? "Zoom out" : "Zoom in"}
          >
            {zoomed ? <FiZoomOut className="text-lg" /> : <FiZoomIn className="text-lg" />}
          </button>
          <button type="button" className={iconBtn} onClick={onClose} aria-label="Close" title="Close (Esc)">
            <FiX className="text-xl" />
          </button>
        </div>
      </div>

      {/* stage */}
      <div className="relative min-h-0 flex-1 px-2 md:px-16">
        <div
          ref={stageRef}
          className={`relative h-full w-full overflow-hidden ${zoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`}
          onClick={(e) => toggleZoom(e.clientX, e.clientY)}
          onMouseMove={(e) => zoomed && originFrom(e.clientX, e.clientY)}
          onTouchStart={(e) => {
            const t = e.touches[0];
            touchStart.current = { x: t.clientX, y: t.clientY };
          }}
          onTouchMove={(e) => {
            if (!zoomed) return;
            const t = e.touches[0];
            originFrom(t.clientX, t.clientY);
          }}
          onTouchEnd={(e) => {
            const start = touchStart.current;
            touchStart.current = null;
            if (!start || zoomed) return;
            const t = e.changedTouches[0];
            const dx = t.clientX - start.x;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - start.y)) {
              e.preventDefault(); // a swipe, not a tap-to-zoom
              go(dx < 0 ? 1 : -1);
            }
          }}
        >
          <Image
            key={images[index]}
            src={generateProductImage(images[index])}
            alt={`${name} — image ${index + 1}`}
            fill
            sizes="100vw"
            quality={90}
            draggable={false}
            className="select-none object-contain mix-blend-multiply transition-transform duration-200 ease-out"
            style={{ transform: zoomed ? `scale(${ZOOM})` : "scale(1)", transformOrigin: origin }}
          />
        </div>

        {count > 1 ? (
          <>
            <button
              type="button"
              className={`${iconBtn} absolute left-2 top-1/2 -translate-y-1/2 md:left-5 md:h-12 md:w-12`}
              onClick={() => go(-1)}
              aria-label="Previous image"
            >
              <FiChevronLeft className="text-xl" />
            </button>
            <button
              type="button"
              className={`${iconBtn} absolute right-2 top-1/2 -translate-y-1/2 md:right-5 md:h-12 md:w-12`}
              onClick={() => go(1)}
              aria-label="Next image"
            >
              <FiChevronRight className="text-xl" />
            </button>
          </>
        ) : null}

        {!zoomed ? (
          <p className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-white/80 px-2.5 py-1 text-[11px] text-gray-500">
            Tap the photo to zoom
          </p>
        ) : null}
      </div>

      {/* thumbnails */}
      {count > 1 ? (
        <div className="flex justify-center gap-2 overflow-x-auto px-3 pt-3 [scrollbar-width:none]">
          {images.map((image, i) => (
            <button
              type="button"
              key={`${image}-${i}`}
              onClick={() => {
                setZoomed(false);
                setIndex(i);
              }}
              className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border bg-white transition md:h-16 md:w-16 ${
                i === index
                  ? "border-[#8a1538] ring-2 ring-[#8a1538]/20"
                  : "border-[#eddadf] opacity-70 hover:opacity-100"
              }`}
              aria-label={`Show image ${i + 1}`}
              aria-current={i === index}
            >
              <Image fill src={generateProductImage(image)} alt="" sizes="64px" className="object-contain p-1 mix-blend-multiply" />
            </button>
          ))}
        </div>
      ) : null}

      {/* buy bar */}
      <div className="mt-3 border-t border-[#eddadf] bg-white px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 md:px-6">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1 basis-full md:basis-auto">
            <p className="truncate text-sm font-medium text-gray-800">{name}</p>
            <OfferPrice
              price={price}
              discountPrice={discountPrice}
              className="text-lg font-bold text-gray-900"
              strikeClassName="ml-1 text-xs font-normal text-gray-400 line-through"
            />
          </div>
          <div className="flex w-full gap-2 md:w-auto">
            <button
              type="button"
              disabled={!canOrder}
              onClick={(e) => fire("addToCart", e.currentTarget)}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white transition hover:bg-[#6b1030] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 md:flex-none"
            >
              <IoCartOutline className="text-lg" />
              Add to cart
            </button>
            <button
              type="button"
              disabled={!canOrder}
              onClick={() => fire("buyNow")}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#da8da0] bg-white px-5 text-sm font-semibold text-[#6b1030] transition hover:border-[#8a1538] hover:bg-[#faf3f5] disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-400 md:flex-none"
            >
              <FiZap className="text-base" />
              {!canOrder ? "Sold out" : isPreOrder ? "Pre-order" : "Buy now"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return content;
};

export default ProductImageLightbox;
