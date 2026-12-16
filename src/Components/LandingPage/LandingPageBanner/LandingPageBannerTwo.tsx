"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { SingleBanner } from "@/services/bannerServices";
import Image from "next/image";
import Link from "next/link";
import { Autoplay, EffectFade, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

/**
 * Homepage hero.
 *
 * Full width, one fixed shape: BANNER_WIDTH x BANNER_HEIGHT (8:3), whatever
 * size the uploaded image is. The image is stretched to fill that frame
 * exactly (object-fill), never cropped, so artwork made at this size shows
 * exactly as designed; any other shape is squeezed to fit.
 *
 * The store header sits transparent on top of it: `data-hero-overlay` is what
 * tells it to, and the negative margin (64px, 72px from lg, the header's
 * height) pulls the hero up underneath it.
 */
/** Standard banner size. Upload artwork at this size (or the same 8:3 shape). */
export const BANNER_WIDTH = 1920;
export const BANNER_HEIGHT = 720;

const frameClass = "relative aspect-[1920/720] w-full";

const LandingPageBannerTwo = ({ banners }: { banners?: SingleBanner[] }) => {
  const slides = banners?.filter((banner) => banner.bannerType === "main");

  if (!slides?.length) {
    return (
      <div className={`${frameClass} animate-pulse bg-gray-100`} />
    );
  }

  return (
    <section
      data-hero-overlay
      aria-label="Featured"
      className="relative -mt-16 overflow-hidden bg-[#1c0b10] lg:-mt-[72px]"
    >
      <Swiper
        modules={[Autoplay, Pagination, EffectFade]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        loop={slides.length > 1}
        autoplay={
          slides.length > 1
            ? { delay: 5000, disableOnInteraction: false }
            : false
        }
        speed={900}
        pagination={{ clickable: true }}
        className="hero-swiper w-full"
      >
        {slides.map((banner, index) => {
          const first = index === 0;
          const art = (
            <Image
              src={generateProductImage(banner.imageUrl)}
              alt={banner.imageAlt || "Bongoboti saree collection"}
              fill
              className="object-fill"
              priority={first}
              loading={first ? "eager" : "lazy"}
              fetchPriority={first ? "high" : "auto"}
              sizes="100vw"
            />
          );

          return (
            <SwiperSlide key={banner._id}>
              <div className={frameClass}>
                {banner.redirectUrl ? (
                  <Link
                    href={banner.redirectUrl}
                    aria-label={banner.imageAlt || "View collection"}
                    className="absolute inset-0 block"
                  >
                    {art}
                  </Link>
                ) : (
                  art
                )}
                {/* Darkens the top so the header's white type reads on light artwork. */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/65 via-black/30 to-transparent lg:h-40"
                />
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </section>
  );
};

export default LandingPageBannerTwo;
