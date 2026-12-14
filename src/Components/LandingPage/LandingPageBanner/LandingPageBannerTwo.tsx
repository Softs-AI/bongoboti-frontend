"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { SingleBanner } from "@/services/bannerServices";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

const LandingPageBannerTwo = ({ banners }: { banners?: SingleBanner[] }) => {
  const router = useRouter();

  return (
    <div className="grid grid-cols-12 gap-4">
      <div className="col col-span-12">
        {banners?.length ? (
          <Swiper
            modules={[Autoplay, Pagination]}
            loop
            autoplay={{
              delay: 3500,
              disableOnInteraction: false,
            }}
            speed={500}
            pagination={{
              clickable: true,
            }}
            className="w-full"
          >
            {banners
              ?.filter((sin: SingleBanner) => sin.bannerType === "main")
              ?.map((banner: SingleBanner, index: number) => (
                <SwiperSlide key={banner._id}>
                  <div className="h-[25vh] w-full cursor-pointer overflow-hidden sm:h-[30vh] md:h-[30vh] lg:h-[75vh]">
                    <Image
                      height={1800}
                      width={2400}
                      src={generateProductImage(banner.imageUrl)}
                      alt={banner.imageAlt || "Banner Image"}
                      className="object-fit h-full w-full"
                      priority={index === 0}
                      loading={index === 0 ? "eager" : "lazy"}
                      fetchPriority={index === 0 ? "high" : "auto"}
                      sizes="100vw"
                    />
                  </div>
                </SwiperSlide>
              ))}
          </Swiper>
        ) : (
          <div className="h-[25vh] w-full animate-pulse bg-gray-200 md:h-[30vh] lg:h-[75vh]" />
        )}
      </div>
    </div>
  );
};

export default LandingPageBannerTwo;
