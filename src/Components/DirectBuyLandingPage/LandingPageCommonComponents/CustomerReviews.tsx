import Modal from "@/Components/ReusableComponents/Modal/Modal";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import Image from "next/image";
import { useState } from "react";
import { BiX } from "react-icons/bi";
import { GoScreenFull } from "react-icons/go";

import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

interface Props {
  reviewImages?: string[];
}

const CustomerReviews = ({ reviewImages }: Props) => {
  const [isImageFullScreenModalOpen, setIsImageFullScreenModalOpen] =
    useState<boolean>(false);
  const [selectedImage, setSelectedImage] = useState<string>("");
  return (
    <div>
      <Swiper
        effect="coverflow"
        grabCursor={true}
        centeredSlides={false}
        slidesPerView={2}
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
            slidesPerView: 5,
          },
          768: {
            slidesPerView: 2,
          },
        }}
        modules={[Autoplay]}
      >
        {reviewImages?.map((imageUrl: string) => {
          return (
            <SwiperSlide key={imageUrl}>
              <div className="relative" key={imageUrl}>
                <Image
                  src={generateProductImage(imageUrl)}
                  alt="AA"
                  height={100}
                  width={100}
                  style={{
                    // height: "300px",
                    width: "100%",
                    borderRadius: "10px",
                  }}
                />
                <div className="absolute bottom-1 right-2">
                  <button
                    className="bg-white p-1"
                    onClick={() => {
                      setSelectedImage(imageUrl);
                      setIsImageFullScreenModalOpen(true);
                    }}
                  >
                    <GoScreenFull className="bg-white text-2xl" />
                  </button>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
      <Modal
        showModal={isImageFullScreenModalOpen}
        setShowModal={setIsImageFullScreenModalOpen}
      >
        <div className="z-10 flex h-full w-full items-center justify-center bg-slate-100">
          <div className="h-[60vh] w-[90vw] md:h-[80vh] md:w-auto">
            <div className="flex items-center justify-end">
              <button onClick={() => setIsImageFullScreenModalOpen(false)}>
                <BiX className="text-4xl" />
              </button>
            </div>
            <div className="flex h-full w-full items-center justify-center">
              <Image
                height={100}
                width={100}
                src={
                  generateProductImage(selectedImage) ??
                  "/images/logo-emblem.png"
                }
                className="object-fit h-full w-full"
                alt="Customer review photo"
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CustomerReviews;
