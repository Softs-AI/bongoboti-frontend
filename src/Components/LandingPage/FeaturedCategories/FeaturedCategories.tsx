import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ROUTES } from "@/Routes";
import { SingleCategory } from "@/services/bannerBrandCategoryServices";
import Image from "next/image";
import Link from "next/link";

import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

interface Props {
  categories?: SingleCategory[];
}

/**
 * The carousel shows at most 8 tiles at a time, but it was rendering the
 * entire list — every brand and every category the API returns. On the homepage
 * that came to 380 images and 4,551 DOM elements, and Swiper measures the
 * geometry of every slide it owns when it initialises, on a phone CPU, before
 * anything can paint. Nobody swipes through the whole catalogue here; the
 * "See All" button beside the heading is the way through to the full list.
 */
const MAX_SLIDES = 24;

const FeaturedCategories = ({ categories }: Props) => {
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
      pagination={{
        clickable: true,
        el: ".swiper-pagination", // Specify the container for pagination
        type: "bullets", // Use bullets for pagination
      }}
      className="mySwiper"
      autoplay={{
        delay: 3000,
        disableOnInteraction: false,
        reverseDirection: false,
      }}
      loop={true}
      breakpoints={{
        1024: {
          slidesPerView: 8,
        },
        768: {
          slidesPerView: 3,
        },
      }}
      modules={[Autoplay]}
    >
      {categories
        ?.filter((card) => card?.name?.toLowerCase() !== "all")
        ?.slice(0, MAX_SLIDES)
        ?.map((card: SingleCategory) => (
          <SwiperSlide key={card.id}>
            <Link href={ROUTES.PRODUCTS.CATEGORY(card.slug)}>
              <div className="flex cursor-pointer flex-col items-center  justify-center rounded-lg  p-4 ">
                <div className="rounded-full bg-[#f6e2e7] p-[15px] shadow-[inset_0_4px_8px_rgba(0,0,0,0.1)]">
                  <Image
                    height={100}
                    width={100}
                    src={
                      generateProductImage(card?.imageUrl) ??
                      "https://t4.ftcdn.net/jpg/04/73/25/49/360_F_473254957_bxG9yf4ly7OBO5I0O5KABlN930GwaMQz.jpg"
                    }
                    alt="feature"
                    className="h-[40px] w-[40px] transform rounded-lg object-cover transition-transform hover:scale-110 md:h-[50px] md:w-[50px]"
                  />
                </div>
                <p className="mt-1 h-[25px] text-center text-[8px] font-semibold md:text-xs">
                  {card?.name}
                </p>
              </div>
            </Link>
          </SwiperSlide>
        ))}
    </Swiper>
  );
};

export default FeaturedCategories;
