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
 * Full width, a fixed shape whatever size the uploaded image is: the standard
 * BANNER_WIDTH x BANNER_HEIGHT (8:3) from lg, a little taller on tablets and
 * phones so it still has presence there. The image is stretched to fill the
 * frame exactly (object-fill), never cropped; artwork made at the standard
 * size shows as designed on desktop and slightly taller on small screens.
 *
 * It starts under the store header, so all of the artwork is visible.
 */
/** Standard banner size. Upload artwork at this size (or the same 8:3 shape). */
export const BANNER_WIDTH = 1920;
export const BANNER_HEIGHT = 720;

const frameClass =
  "relative aspect-[1920/880] w-full sm:aspect-[1920/800] lg:aspect-[1920/720]";

const LandingPageBannerTwo = ({ banners }: { banners?: SingleBanner[] }) => {
  const slides = banners?.filter((banner) => banner.bannerType === "main");

  if (!slides?.length) {
    return (
      <div className={`${frameClass} animate-pulse bg-gray-100`} />
    );
  }

  return (
    <section
      aria-label="Featured"
      className="relative overflow-hidden bg-[#1c0b10]"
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
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </section>
  );
};

export default LandingPageBannerTwo;
