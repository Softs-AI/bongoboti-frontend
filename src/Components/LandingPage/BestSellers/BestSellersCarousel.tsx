"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ROUTES } from "@/Routes";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { HiOutlineArrowRight } from "react-icons/hi";
import { HiChevronLeft, HiChevronRight, HiPlus } from "react-icons/hi2";
import { Autoplay, EffectCoverflow } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css/effect-coverflow";

export interface BestSellerItem {
  _id: string;
  slug: string;
  name: string;
  mainImageUrl: string;
  price: number;
  discountPrice: number;
  productCategory?: string;
  brand?: string;
  isAvailable?: boolean;
}

interface Props {
  items?: BestSellerItem[];
}

const taka = (n: number) => `৳${Math.round(n).toLocaleString("en-US")}`;

/**
 * Cards kept on each side of the centre card before it recentres: more than
 * the widest screen shows on one side.
 */
const BUFFER = 10;

/**
 * "Bestselling Products": a coverflow carousel. The middle card is the biggest
 * and the ones beside it shrink and tuck behind it, so the eye lands on the
 * centre card while the rest still read as a row. Arrows, dots, drag and the
 * auto-advance (paused on hover) all move it.
 *
 * Always centred with the same number of cards on each side. Swiper's own
 * loop leaves the left side empty with centred auto-width slides, so instead
 * the products are repeated into a long strip (a product can appear more than
 * once) and the carousel starts in the middle of it. Whenever it drifts within
 * BUFFER cards of either end it jumps, without animation, to the same product
 * in the middle copy; the cards are identical, so the jump can't be seen.
 *
 * Products flagged "Best Seller" in the admin panel come first; the server tops
 * the list up with other products when fewer than a full row are flagged, so the
 * carousel never looks empty (see `getBestSellers` in `app/page.tsx`).
 */
const BestSellersCarousel = ({ items }: Props) => {
  const list = (items ?? []).filter((item) => item?.slug && item?.mainImageUrl);
  const [swiper, setSwiper] = useState<SwiperType | null>(null);
  const [current, setCurrent] = useState(0);

  if (list.length < 3) return null;

  // Odd, so there is a true middle copy with as many copies either side.
  const copies = Math.ceil(BUFFER / list.length) * 2 + 1;
  const slides = Array.from({ length: copies }, (_, copy) =>
    list.map((item) => ({ item, copy })),
  ).flat();
  const middle = list.length * Math.floor(copies / 2);

  /** Jumps back to the middle copy when too close to either end. */
  const recentre = (s: SwiperType) => {
    const index = s.activeIndex;
    if (index >= BUFFER && index < slides.length - BUFFER) return;
    s.slideTo(middle + (index % list.length), 0, false);
  };

  return (
    <section
      aria-labelledby="bestsellers-heading"
      className="mt-8 md:mt-14"
    >
      <div className="mx-auto max-w-2xl text-center">
        <h2
          id="bestsellers-heading"
          className="text-2xl font-bold text-[#200f13] md:text-4xl"
        >
          Bestselling <span className="text-[#6b1030]">Products</span>
        </h2>
        <p className="mt-2 text-sm text-gray-600 md:text-base">
          Our most loved, chosen by you
        </p>
        <div className="mx-auto mt-4 h-0.5 w-12 rounded-full bg-[#8a1538]" />
      </div>

      <div className="relative mt-8 md:mt-12">
        <button
          type="button"
          aria-label="Previous"
          onClick={() => swiper?.slidePrev()}
          className="absolute left-0 top-1/2 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#e7cad1] bg-white text-[#6b1030] shadow-md transition hover:border-[#8a1538] hover:bg-[#fbeff2] md:left-2"
        >
          <HiChevronLeft className="h-5 w-5" aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Next"
          onClick={() => swiper?.slideNext()}
          className="absolute right-0 top-1/2 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#e7cad1] bg-white text-[#6b1030] shadow-md transition hover:border-[#8a1538] hover:bg-[#fbeff2] md:right-2"
        >
          <HiChevronRight className="h-5 w-5" aria-hidden />
        </button>

        <Swiper
          modules={[EffectCoverflow, Autoplay]}
          effect="coverflow"
          grabCursor
          centeredSlides
          slidesPerView="auto"
          initialSlide={middle}
          onSlideChangeTransitionEnd={recentre}
          speed={650}
          onSwiper={setSwiper}
          onSlideChange={(s) => setCurrent(s.activeIndex % list.length)}
          coverflowEffect={{
            rotate: 0,
            stretch: -26,
            depth: 140,
            modifier: 1,
            scale: 0.9,
            slideShadows: false,
          }}
          autoplay={{
            delay: 3200,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          className="!py-6"
        >
          {slides.map(({ item, copy }) => {
            const off =
              item.price > item.discountPrice
                ? Math.round(((item.price - item.discountPrice) / item.price) * 100)
                : 0;
            const soldOut = item.isAvailable === false;
            return (
              <SwiperSlide key={`${item._id}-${copy}`} className="!w-[230px] md:!w-[270px]">
                <Link
                  href={ROUTES.PRODUCTS.VIEW(item.slug)}
                  className="relative block overflow-hidden rounded-2xl border border-[#efd9de] bg-white shadow-[0_14px_34px_-18px_rgba(107,16,48,0.5)]"
                >
                  <div className="relative aspect-saree bg-[#f6ecee]">
                    <Image
                      src={generateProductImage(item.mainImageUrl)}
                      alt={item.name}
                      fill
                      sizes="270px"
                      className="object-cover"
                    />
                    {soldOut ? (
                      <span className="absolute left-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white">
                        Sold out
                      </span>
                    ) : off > 0 ? (
                      <span className="absolute left-3 top-3 rounded-full bg-[#b8893b] px-2.5 py-1 text-[11px] font-bold text-white">
                        -{off}%
                      </span>
                    ) : null}
                  </div>
                  <div className="p-4">
                    <p className="truncate text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400">
                      {item.productCategory || item.brand || "Product"}
                    </p>
                    <p className="mt-1 line-clamp-2 min-h-[2.6rem] text-[15px] font-semibold leading-snug text-[#200f13]">
                      {item.name}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <p className="text-base font-bold text-[#200f13]">
                        {taka(item.discountPrice)}
                        {off > 0 ? (
                          <span className="ml-2 text-xs font-normal text-gray-400 line-through">
                            {taka(item.price)}
                          </span>
                        ) : null}
                      </p>
                      <span
                        aria-hidden
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-[#8a1538] text-white"
                      >
                        <HiPlus className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              </SwiperSlide>
            );
          })}
        </Swiper>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
          {list.map((item, index) => (
            <button
              key={item._id}
              type="button"
              aria-label={`Show ${item.name}`}
              aria-current={index === current}
              onClick={() => {
                if (!swiper) return;
                const base = swiper.activeIndex - (swiper.activeIndex % list.length);
                swiper.slideTo(base + index);
              }}
              className={`h-1.5 rounded-full transition-all ${
                index === current ? "w-6 bg-[#8a1538]" : "w-1.5 bg-[#e0c3ca]"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <Link
          href={ROUTES.PRODUCTS.HOME}
          className="inline-flex items-center gap-2 rounded-full border border-[#8a1538] px-7 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#8a1538] transition hover:bg-[#8a1538] hover:text-white"
        >
          View all products
          <HiOutlineArrowRight aria-hidden className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
};

export default BestSellersCarousel;
