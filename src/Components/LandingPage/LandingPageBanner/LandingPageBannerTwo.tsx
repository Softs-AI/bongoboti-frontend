"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { SingleBanner } from "@/services/bannerServices";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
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
 * From lg the store header sits transparent on top of it: `data-hero-overlay`
 * is what tells it to, and the negative margin (72px, the header's height)
 * pulls the hero up underneath it. Below lg the header stays solid and the
 * banner starts under it, all of it visible. `data-hero-tone-desktop` carries
 * how light the active banner is under the header (measured on the server);
 * the header switches to dark type over light artwork (see globals.css).
 */
/** Standard banner size. Upload artwork at this size (or the same 8:3 shape). */
export const BANNER_WIDTH = 1920;
export const BANNER_HEIGHT = 720;

const frameClass =
  "relative aspect-[1920/880] w-full sm:aspect-[1920/800] lg:aspect-[1920/720]";

const LandingPageBannerTwo = ({ banners }: { banners?: SingleBanner[] }) => {
  const slides = banners?.filter((banner) => banner.bannerType === "main");
  const [active, setActive] = useState(0);
  const tone = slides?.[active]?.tone;

  if (!slides?.length) {
    return (
      <div className={`${frameClass} animate-pulse bg-gray-100`} />
    );
  }

  return (
    <section
      data-hero-overlay
      data-hero-tone-desktop={tone?.desktop ?? "dark"}
      aria-label="Featured"
      className="relative overflow-hidden bg-[#1c0b10] lg:-mt-[72px]"
    >
      <Swiper
        modules={[Autoplay, Pagination, EffectFade]}
        onSlideChange={(swiper) => setActive(swiper.realIndex)}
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
