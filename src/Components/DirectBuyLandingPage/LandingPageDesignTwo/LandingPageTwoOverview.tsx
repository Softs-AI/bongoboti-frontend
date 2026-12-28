"use client";
import RestingVideo from "@/Components/ReusableComponents/RestingVideo/RestingVideo";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import {
  LandingPageProductDetails,
  WhyBest,
} from "@/Types/landingPageProductType";
import Image from "next/image";
import { useContext } from "react";
import { PiSealCheckFill } from "react-icons/pi";
import { TbHandStop } from "react-icons/tb";
import Iframe from "react-iframe";
import DirectOrderForm from "../LandingPageCommonComponents/DirectOrderForm";
import { OrderButtonVersionFive } from "../LandingPageCommonComponents/CommonOrderNowButton";
import { convertToBanglaNumber } from "@/utils/EnglishToBanglaConvert";

interface Props {
  productDetails: LandingPageProductDetails;
}

const LandingPageTwoOverview = ({ productDetails }: Props) => {
  const { shopSettings }: ContextDataType = useContext(LocalDataContext);
  const handleScrollToOrderForm = () => {
    const orderFormDiv = document?.getElementById("order-form");
    if (orderFormDiv) {
      orderFormDiv?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div
      className="landing-page-two overflow-hidden bg-repeat"
      style={{ backgroundImage: "url('https://i.ibb.co/YFPCdRjV/bg.jpg')" }}
    >
      <section className="hero-section bg-white pb-10">
        <div className="bg-gradient-to-t from-[#FFFF] to-[#7728A8] pb-8">
          <div className="flex justify-center">
            <div className="mt-[-50px] rounded-[100px] bg-white px-10 pt-10">
              <div className="flex justify-center pb-2 pt-4">
                <Image
                  src={generateProductImage(shopSettings?.logoUrl)}
                  alt={shopSettings?.logoAltText}
                  width={200}
                  height={100}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4">
          <div className="flex justify-center">
            <div className="max-w-full sm:max-w-5xl">
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
                <div className="left flex justify-center lg:justify-start">
                  {productDetails?.imageUrl ? (
                    <Image
                      src={generateProductImage(productDetails.imageUrl)}
                      alt={productDetails.productDetails.name}
                      height={100}
                      width={100}
                      className="h-[300px] w-[300px] rounded-[4px] border-white shadow-lg md:h-[400px] md:w-[400px]"
                      style={{
                        borderStyle: "groove",
                        borderWidth: "6px",
                        boxShadow: "4px 0px 23px 0px rgba(195, 120, 120, 0.5)",
                      }}
                    />
                  ) : productDetails?.youtubeUrl ? (
                    <Iframe
                      loading="lazy"
                      className="aspect-video h-96 w-96 self-stretch rounded-lg"
                      url={productDetails?.youtubeUrl}
                      // frameBorder="0"
                      title="Product Overview Video"
                      aria-hidden="true"
                    />
                  ) : (
                    <div>
                      <div className="h-[390px] max-w-6xl rounded-xl border-2 border-[#A2449A] bg-[#A2449A] p-2 shadow-2xl md:h-[500px]">
                        <RestingVideo
                          src={
                            productDetails?.video
                              ? generateProductImage(productDetails?.video)
                              : "https://beautysiaa.com/wp-content/uploads/2023/11/bb-cream-jahsbf.mp4"
                          }
                          className="h-full w-full rounded-lg"
                          controls
                          startedBy="page"
                        />
                      </div>
                    </div>
                  )}
                </div>
                <div className="right">
                  <h1 className="text-center text-3xl font-bold leading-[1.4em] text-[#A2449A] sm:text-3xl sm:leading-[1.5em] lg:text-start">
                    {productDetails?.title}
                  </h1>
                  <div className="mt-3 text-center text-xl sm:text-2xl lg:text-start">
                    <div
                      className="dangerouslyHtml"
                      dangerouslySetInnerHTML={{
                        __html: productDetails?.punchLine
                          ? productDetails?.punchLine
                          : "<p>No answer</p>",
                      }}
                    />{" "}
                    মাএ{" "}
                    <span className="text-gray-600 line-through">
                      {convertToBanglaNumber(
                        productDetails?.productDetails?.price,
                      )}
                    </span>{" "}
                    <span className="text-3xl font-semibold text-[#A2449A]">
                      {convertToBanglaNumber(
                        productDetails?.productDetails?.discountPrice,
                      )}
                    </span>{" "}
                    টাকায়
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="my-8">
        <div className="flex justify-center">
          <OrderButtonVersionFive handleClick={handleScrollToOrderForm} />
        </div>
      </div>

      <section className="">
        <div className="container mx-auto bg-white">
          {productDetails?.sections?.map((section: WhyBest, index: number) => (
            <div key={section._id}>
              <div className="bg-black py-2">
                <h2 className="text-center text-2xl font-bold text-white sm:text-3xl">
                  {section?.title}
                </h2>
              </div>
              <div className="py-5">
                <ul className="ml-0 list-none space-y-3 px-3 sm:ml-10 sm:px-0">
                  {section?.options?.map((option) => (
                    <li
                      className="flex items-center gap-3 text-lg font-bold md:text-2xl"
                      key={option}
                    >
                      {index % 2 === 0 ? (
                        <PiSealCheckFill className="flex-shrink-0 text-black" />
                      ) : (
                        <TbHandStop className="flex-shrink-0 translate-y-1 text-2xl text-black" />
                      )}
                      {option}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-8 bg-white">
        <DirectOrderForm productDetails={productDetails?.productDetails} />
      </div>
    </div>
  );
};

export default LandingPageTwoOverview;
