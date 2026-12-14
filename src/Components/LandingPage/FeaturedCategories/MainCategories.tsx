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

const MainCategories = ({ categories }: Props) => {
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
          slidesPerView: 6,
        },
        768: {
          slidesPerView: 3,
        },
      }}
      modules={[Autoplay]}
    >
      {categories?.length &&
        categories?.map((card: SingleCategory) => (
          <SwiperSlide
            key={card._id}
            style={{
              display: card?.name?.toLowerCase() === "all" ? "none" : "",
            }}
          >
            <Link href={ROUTES.PRODUCTS.MAIN_CATEGORY(card.slug)}>
              <div className="flex w-fit flex-col">
                <div className="mb-1 h-20 w-20 rounded-full bg-[#f3b6c6] p-[5px] sm:mb-2 sm:h-[180px] sm:w-[180px]">
                  <div className="h-full w-full rounded-full bg-[#f9ebef] p-[5px]">
                    <div
                      className="relative h-full w-full rounded-full"
                      style={{
                        background:
                          "linear-gradient(rgb(255, 255, 255), rgb(250, 232, 237))",
                      }}
                    >
                      <Image
                        src={generateProductImage(card.imageUrl)}
                        alt={card.name}
                        title={card.name}
                        fill
                        className="cursor-pointer overflow-hidden rounded-full object-contain"
                      />
                    </div>
                  </div>
                </div>

                <p
                  className="mb-1 w-20 cursor-pointer truncate text-center text-sm font-semibold leading-[120%] text-black sm:w-[180px] sm:text-xl"
                  title={card.name}
                >
                  {card.name}
                </p>
              </div>
            </Link>
          </SwiperSlide>
        ))}
    </Swiper>
  );
};

export default MainCategories;
