"use client";

import { OfferTag } from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { useOfferPrice } from "@/hooks/useActiveOffers";
import { ROUTES } from "@/Routes";
import { getProductListApi } from "@/services/productsServices";
import { SingleProductOfList } from "@/Types/productTypes";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { FiArrowRight, FiPlus } from "react-icons/fi";
import { flyIntoTrolley, startProductDrag } from "./dragToTrolley";
import { useTrolley } from "./TrolleyContext";

export type AisleKind = "brand" | "category";

export interface Aisle {
  key: string;
  name: string;
  slug: string;
  imageUrl?: string;
}

const PRODUCTS_PER_RACK = 18;

const pad = (n: number) => String(n).padStart(2, "0");

/** True once the element is near the viewport; stays true after that. */
const useNearViewport = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setNear(true),
      { rootMargin: "600px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [near]);
  return { ref, near };
};

/** Shelf-edge price label: the price after any running flat offer. */
const PriceTag = ({ product }: { product: SingleProductOfList }) => {
  const sale = product.discountPrice || product.price;
  const { finalPrice, offerLabel, unitOff } = useOfferPrice(sale);
  const regular = Math.max(product.price, sale);
  return (
    <div className="mt-1.5 rounded-md border border-[#e7cbd2] bg-[#fef9fa] px-1.5 py-1 shadow-[0_1px_0_#db889d]">
      <p className="line-clamp-2 min-h-[2rem] text-[11px] font-medium leading-4 text-gray-800">
        {product.name}
      </p>
      <div className="mt-0.5 flex flex-wrap items-baseline gap-x-1">
        <span className="text-sm font-extrabold text-[#850f2c]">৳{finalPrice}</span>
        {regular > finalPrice ? (
          <s className="text-[10px] text-gray-400">৳{regular}</s>
        ) : null}
      </div>
      {unitOff ? <OfferTag label={offerLabel} className="mt-0.5" /> : null}
    </div>
  );
};

const ShelfProduct = ({ product }: { product: SingleProductOfList }) => {
  const { add } = useTrolley();
  const imageRef = useRef<HTMLDivElement>(null);
  const [lifted, setLifted] = useState(false);
  const canBuy = product.isAvailable || product.isPreOrder;
  const imageSrc = generateProductImage(product.mainImageUrl);

  const putInTrolley = (animate: boolean) => {
    if (!canBuy) return;
    add(product);
    if (animate) flyIntoTrolley(imageRef.current, imageSrc);
    toast.success("In your trolley", { id: "supershop-add", duration: 1200 });
  };

  return (
    <div className="relative flex w-[128px] shrink-0 flex-col px-1.5 pt-3 md:w-[150px]">
      <Link
        href={ROUTES.PRODUCTS.VIEW(product.slug)}
        draggable={false}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) =>
          canBuy &&
          startProductDrag(e, {
            imageSrc,
            onDrop: () => putInTrolley(false),
            onDragChange: setLifted,
          })
        }
        className={`group relative block [-webkit-touch-callout:none] ${
          canBuy ? "cursor-grab active:cursor-grabbing" : ""
        }`}
        aria-label={product.name}
      >
        <div
          ref={imageRef}
          className={`relative mx-auto h-[104px] w-full transition duration-200 md:h-[120px] ${
            lifted
              ? "scale-90 opacity-30"
              : "group-hover:-translate-y-1.5 group-hover:drop-shadow-[0_12px_10px_rgba(53, 18, 26,.25)]"
          } ${canBuy ? "" : "opacity-50 grayscale"}`}
        >
          <Image
            src={imageSrc}
            alt=""
            fill
            draggable={false}
            sizes="150px"
            className="pointer-events-none select-none object-contain object-bottom drop-shadow-[0_6px_5px_rgba(53, 18, 26,.22)]"
          />
        </div>
        {product.isPreOrder ? (
          <span className="absolute left-0 top-0 rounded bg-fuchsia-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
            Pre-order
          </span>
        ) : !canBuy ? (
          <span className="absolute left-0 top-0 rounded bg-gray-700 px-1.5 py-0.5 text-[9px] font-bold text-white">
            Sold out
          </span>
        ) : null}
      </Link>

      <button
        type="button"
        onClick={() => putInTrolley(true)}
        disabled={!canBuy}
        aria-label={`Put ${product.name} in the trolley`}
        className="absolute right-1 top-1 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#8a1538] text-white shadow-md ring-2 ring-white transition hover:scale-110 active:scale-95 disabled:hidden"
      >
        <FiPlus />
      </button>

      {/* The plank the product stands on; adjacent planks join into a shelf. */}
      <div className="supershop-plank -mx-1.5 mt-1 h-3" aria-hidden />
      <PriceTag product={product} />
    </div>
  );
};

const AisleRack = ({
  aisle,
  index,
  kind,
}: {
  aisle: Aisle;
  index: number;
  kind: AisleKind;
}) => {
  const { ref, near } = useNearViewport<HTMLElement>();
  const { api, getKey } = getProductListApi({
    ...(kind === "brand"
      ? { brand: aisle.slug }
      : { productCategory: aisle.slug }),
    size: PRODUCTS_PER_RACK,
  });
  const { data, isLoading } = useQuery(getKey(), api, {
    enabled: near,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  const products = data?.results ?? [];
  const total = data?.count ?? 0;
  // An empty aisle isn't worth walking past.
  if (near && !isLoading && data && !products.length) return null;

  const viewAll =
    kind === "brand"
      ? ROUTES.BRANDS.VIEW(aisle.slug)
      : ROUTES.PRODUCTS.CATEGORY(aisle.slug);
  const twoShelves = products.length > 6;
  const rows = twoShelves
    ? [
        products.slice(0, Math.ceil(products.length / 2)),
        products.slice(Math.ceil(products.length / 2)),
      ]
    : [products];

  return (
    <section ref={ref} id={`aisle-${aisle.key}`} className="scroll-mt-[190px]">
      {/* Hanging aisle sign */}
      <div className="relative flex items-end justify-between gap-3 px-1">
        <div className="relative inline-flex items-center gap-3 rounded-xl bg-[#2c1017] py-2 pl-2 pr-4 text-white shadow-lg">
          <span className="pointer-events-none absolute -top-3 left-6 h-3 w-0.5 bg-[#2c1017]/60" aria-hidden />
          <span className="pointer-events-none absolute -top-3 right-6 h-3 w-0.5 bg-[#2c1017]/60" aria-hidden />
          <span className="flex flex-col items-center justify-center rounded-lg bg-[#f3b6c6] px-2 py-1 text-[#2c1017]">
            <span className="text-[8px] font-bold uppercase tracking-widest">Aisle</span>
            <span className="text-lg font-black leading-none">{pad(index + 1)}</span>
          </span>
          {aisle.imageUrl && kind === "brand" ? (
            <span className="relative hidden h-9 w-9 overflow-hidden rounded-md bg-white sm:block">
              <Image
                src={generateProductImage(aisle.imageUrl)}
                alt=""
                fill
                sizes="36px"
                className="object-contain p-0.5"
              />
            </span>
          ) : null}
          <span className="min-w-0">
            <span className="block truncate text-base font-bold leading-tight md:text-lg">
              {aisle.name}
            </span>
            <span className="block text-[11px] text-white/65">
              {total ? `${total} products` : "Stocking the shelves…"}
            </span>
          </span>
        </div>
        {total > products.length ? (
          <Link
            href={viewAll}
            className="mb-1 inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#890f2e] hover:underline"
          >
            View all <FiArrowRight />
          </Link>
        ) : null}
      </div>

      {/* The rack: metal uprights, pegboard back, wooden shelves */}
      <div className="supershop-rack mt-3 rounded-2xl p-2 md:p-3">
        <div className="supershop-rack-back overflow-x-auto rounded-xl [scrollbar-width:thin]">
          {!near || isLoading ? (
            <div className="flex gap-0 px-2 pb-3">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="w-[128px] shrink-0 px-1.5 pt-3 md:w-[150px]">
                  <div className="mx-auto h-[104px] w-16 animate-pulse rounded-lg bg-white/60 md:h-[120px]" />
                  <div className="supershop-plank -mx-1.5 mt-1 h-3" />
                  <div className="mt-1.5 h-12 animate-pulse rounded-md bg-white/70" />
                </div>
              ))}
            </div>
          ) : (
            <div className="w-max min-w-full px-2">
              {rows.map((row, i) => (
                <div key={i} className={`flex ${i ? "mt-1 border-t border-black/5" : ""} pb-3`}>
                  {row.map((product) => (
                    <ShelfProduct key={product._id} product={product} />
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AisleRack;
