"use client";
import RestingVideo from "@/Components/ReusableComponents/RestingVideo/RestingVideo";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import {
  LandingPageProductDetails,
  WhyBest,
} from "@/Types/landingPageProductType";
import { convertToBanglaNumber } from "@/utils/EnglishToBanglaConvert";
import Image from "next/image";
import { FaRegHandPaper } from "react-icons/fa";
import { GiMoebiusStar } from "react-icons/gi";
import logo from "../../../../src/dummyImages/logo.png";
import OrderButton from "../LandingPageCommonComponents/OrderButton";
import OrderButtonTwo from "../LandingPageCommonComponents/OrderButtonTwo";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { useContext } from "react";
import DirectOrderForm from "../LandingPageCommonComponents/DirectOrderForm";

interface Props {
  productDetails: LandingPageProductDetails;
}

const LandingPageOneOverview = ({ productDetails }: Props) => {
  const { shopSettings }: ContextDataType = useContext(LocalDataContext);
  const handleScrollToOrderForm = () => {
    const orderFormDiv = document?.getElementById("order-form");
    if (orderFormDiv) {
      orderFormDiv?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="landing-page-two">
      <section className="hero-section bg-gradient-to-b from-[#b9a9e0]  to-white">
        <div className="container mx-auto px-4 sm:px-0">
          <div className="flex justify-center">
            <div className="max-w-full sm:max-w-6xl">
              <div className="flex justify-center pb-5 pt-4">
                <Image
                  src={generateProductImage(shopSettings?.logoUrl)}
                  alt={shopSettings?.logoAltText}
                  width={200}
                  height={100}
                />
              </div>
              <h1 className="text-center text-2xl font-bold leading-[1.4em] sm:text-5xl sm:leading-[1.5em]">
                {productDetails?.title}
              </h1>
              {productDetails?.imageUrl ? (
                <div className="flex items-center justify-center">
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
                </div>
              ) : productDetails?.youtubeUrl ? (
                <iframe
                  loading="lazy"
                  className="md:min-h-96 aspect-video w-full self-stretch"
                  src={productDetails?.youtubeUrl}
                  frameBorder="0"
                  title={productDetails?.productDetails?.name}
                  aria-hidden="true"
                />
              ) : (
                <div className="mx-auto max-w-5xl p-4">
                  <div className="aspect-[16/9] w-full overflow-hidden rounded-xl border-2 border-white bg-white shadow-2xl">
                    <RestingVideo
                      src={
                        productDetails?.video
                          ? generateProductImage(productDetails?.video)
                          : "https://beautysiaa.com/wp-content/uploads/2023/11/bb-cream-jahsbf.mp4"
                      }
                      className="h-full w-full object-cover"
                      controls
                      startedBy="page"
                    />
                  </div>
                </div>
              )}
              <div className="mt-3 text-center text-xl sm:text-2xl">
                <div
                  className="dangerouslyHtml"
                  dangerouslySetInnerHTML={{
                    __html: productDetails?.punchLine
                      ? productDetails?.punchLine
                      : "<p>No answer</p>",
                  }}
                />{" "}
                মাএ{" "}
                <span className="text-red-500 line-through">
                  {convertToBanglaNumber(productDetails?.productDetails?.price)}
                </span>{" "}
                <span className="text-3xl font-semibold text-green-700">
                  {convertToBanglaNumber(
                    productDetails?.productDetails?.discountPrice,
                  )}
                </span>{" "}
                টাকায়
              </div>
              <div className="mb-6 mt-5 flex justify-center">
                <OrderButton handleClick={handleScrollToOrderForm} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {productDetails?.sections?.map((section: WhyBest, index: number) =>
        index !== 2 ? (
          <section
            className="why-buy mt-14 sm:mt-16 md:mt-20 xl:mt-24"
            key={section._id}
          >
            <div className="container mx-auto px-4 sm:px-0">
              <div className="rounded-lg bg-[#4F378B] py-2 lg:py-4">
                <h1 className="text-center text-xl font-bold text-white sm:text-4xl lg:text-4xl">
                  {section?.title}
                </h1>
              </div>
              <div className="mt-4 flex flex-col-reverse items-center justify-between gap-6 sm:flex-row sm:items-start">
                <div className="w-full space-y-4 sm:w-3/4 sm:space-y-7">
                  {section?.options.map((single: string) => (
                    <div
                      className="usefullnessCard flex items-center"
                      key={single}
                    >
                      <div className="icon rounded-full bg-[#4F378B] p-2">
                        <GiMoebiusStar className="text-3xl text-white" />
                      </div>
                      <div className="card-text ml-3">
                        <h3>{single}</h3>
                      </div>
                    </div>
                  ))}
                </div>

                {section?.image && (
                  <div className="flex w-full justify-center sm:w-auto">
                    <Image
                      src={generateProductImage(section.image)}
                      height={100}
                      width={100}
                      alt={section.title}
                      className="h-auto w-full object-contain md:h-[400px] md:w-[400px]"
                    />
                  </div>
                )}
              </div>

              {index % 2 === 0 ? (
                <div className="mt-8 flex justify-center">
                  <OrderButton handleClick={handleScrollToOrderForm} />
                </div>
              ) : (
                ""
              )}
            </div>
          </section>
        ) : (
          <section
            className="how-to-use mt-14 sm:mt-16 md:mt-20 xl:mt-24"
            key={section._id}
          >
            <div className="container mx-auto px-4 sm:px-0">
              <div className="rounded-tl-lg rounded-tr-lg bg-[#4F378B] py-2 lg:py-4">
                <h1 className="text-center text-xl font-bold text-white sm:text-4xl lg:text-4xl">
                  {section.title}
                </h1>
              </div>
              <div className="bg-gradient-to-b from-[#b9a9e0] to-[#bcace6]">
                <div className="items-start gap-8">
                  <div className="pb-5 xl:pb-0">
                    <div className="space-y-3 pt-5 xl:space-y-5 xl:pt-10">
                      {section?.options?.map(
                        (single: string, index: number) => (
                          <div
                            className="step-card flex items-start"
                            key={single}
                          >
                            <div className="step flex rounded-br-full rounded-tr-full bg-white px-3 py-2 sm:px-4">
                              <p className="flex items-center text-lg font-semibold">
                                <FaRegHandPaper />
                                <span>
                                  {" "}
                                  -{convertToBanglaNumber(index + 1)}
                                </span>
                                :
                              </p>
                            </div>
                            <div className="point ml-3">
                              <p>{single}</p>
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                    <div className="mt-3 flex justify-center xl:mt-8">
                      <OrderButton handleClick={handleScrollToOrderForm} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ),
      )}

      <section className="discount mt-8 sm:mt-16 md:mt-20 xl:mt-24">
        <div className="container mx-auto px-4 sm:px-0">
          <div className="rounded-xl bg-[#4F378B] py-10">
            <h3 className="mb-5 text-center text-3xl font-bold text-red-400 line-through sm:text-4xl">
              প্রোডাক্টের রেগুলার মূল্য:{" "}
              {convertToBanglaNumber(productDetails?.productDetails?.price)}{" "}
              টাকা
            </h3>
            <h3 className="text-center text-3xl font-bold text-green-400 sm:text-4xl">
              ডিস্কাউন্ট অফারে বর্তমান মূল্য:{" "}
              {convertToBanglaNumber(
                productDetails?.productDetails?.discountPrice,
              )}{" "}
              টাকা
            </h3>
            <div className="mt-5 flex justify-center">
              <OrderButtonTwo handleClick={handleScrollToOrderForm} />
            </div>
          </div>
        </div>
      </section>

      <div>
        <DirectOrderForm productDetails={productDetails?.productDetails} />
      </div>
    </div>
  );
};

export default LandingPageOneOverview;
