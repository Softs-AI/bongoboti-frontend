import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleBrand } from "@/services/bannerBrandCategoryServices";
import Image from "next/image";
import Link from "next/link";
import { useContext } from "react";

import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

/**
 * The carousel shows at most 7 tiles at a time, but it was rendering the
 * entire list — every brand and every category the API returns. On the homepage
 * that came to 380 images and 4,551 DOM elements, and Swiper measures the
 * geometry of every slide it owns when it initialises, on a phone CPU, before
 * anything can paint. Nobody swipes through the whole catalogue here; the
 * "See All" button beside the heading is the way through to the full list.
 */
const MAX_SLIDES = 24;

const BrandListCarousel = () => {
  const { brands, isBrandsLoading }: ContextDataType =
    useContext(LocalDataContext);
  return (
    <Swiper
      effect="coverflow"
      grabCursor={true}
      centeredSlides={false}
      slidesPerView={4}
      spaceBetween={6}
      coverflowEffect={{
        rotate: 0,
        stretch: 10,
        depth: 100,
        modifier: 1,
        slideShadows: true,
      }}
      pagination={{ clickable: true }}
      className="mySwiper"
      autoplay={{
        delay: 3000,
        disableOnInteraction: false,
        reverseDirection: false,
      }}
      loop={true}
      breakpoints={{
        1024: {
          slidesPerView: 7,
        },
        768: {
          slidesPerView: 3,
        },
      }}
      modules={[Autoplay]}
    >
      {!isBrandsLoading &&
        brands
          ?.filter((card) => card?.name?.toLowerCase() !== "none")
          ?.slice(0, MAX_SLIDES)
          ?.map((card: SingleBrand) => (
            <SwiperSlide key={card.name}>
              <Link href={ROUTES.BRANDS.VIEW(card.slug)}>
                <div className="overflow-hidden rounded-lg border bg-white px-1 py-2 shadow hover:shadow-lg">
                  <Image
                    height={100}
                    width={100}
                    src={
                      card?.imageUrl
                        ? generateProductImage(card?.imageUrl)
                        : "https://cdn-icons-png.flaticon.com/512/5309/5309779.png"
                    }
                    alt={card?.name}
                    className="h-20 w-full rounded-lg  transition-transform hover:scale-105"
                  />
                </div>
              </Link>
            </SwiperSlide>
          ))}
    </Swiper>
  );
};

export default BrandListCarousel;
