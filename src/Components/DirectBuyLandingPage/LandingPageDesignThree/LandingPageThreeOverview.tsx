"use client";
import RestingVideo from "@/Components/ReusableComponents/RestingVideo/RestingVideo";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import {
  LandingPageProductDetails,
  WhyBest,
} from "@/Types/landingPageProductType";
import { convertToBanglaNumber } from "@/utils/EnglishToBanglaConvert";
import Image from "next/image";
import logo from "../../../../src/dummyImages/logo.png";
import Accordion from "../LandingPageCommonComponents/Accordion";
import DirectOrderForm from "../LandingPageCommonComponents/DirectOrderForm";

// import { SingleReview } from "@/app/reviews/page";
// import { StarRatingViewer } from "@/Components/SingleProductDetails/SingleProductDetailsWidgets/TakeRatingInput";
import { FaCheckSquare } from "react-icons/fa";
import { VscDebugBreakpointLogUnverified } from "react-icons/vsc";
import Iframe from "react-iframe";
import { OrderButtonVersionFour } from "../LandingPageCommonComponents/CommonOrderNowButton";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { useContext } from "react";

interface Props {
  productDetails: LandingPageProductDetails;
}

const LandingPageThreeOverview = ({ productDetails }: Props) => {
  const { shopSettings }: ContextDataType = useContext(LocalDataContext);
  const handleScrollToOrderForm = () => {
    const orderFormDiv = document?.getElementById("order-form");
    if (orderFormDiv) {
      orderFormDiv?.scrollIntoView({ behavior: "smooth" });
    }
  };
  return (
    <div className="landing-page-two overflow-hidden">
      <section className="hero-section bg-gradient-to-t from-[#EEFFF4] to-[#6EDDBF] pb-16">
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
        <div className="container mx-auto px-4">
          <div className="flex justify-center">
            <div className="max-w-full sm:max-w-6xl">
              <h1 className="mt-8 px-0 text-center text-3xl font-bold leading-[1.4em] text-[#A2449A] sm:px-20 sm:text-5xl sm:leading-[1.5em]">
                {productDetails?.title}
              </h1>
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
                <span className="text-gray-600 line-through">
                  {convertToBanglaNumber(productDetails?.productDetails?.price)}
                </span>{" "}
                <span className="text-3xl font-semibold text-white">
                  {convertToBanglaNumber(
                    productDetails?.productDetails?.discountPrice,
                  )}
                </span>{" "}
                টাকায়
              </div>
              <div className="mt-8 flex justify-center">
                <OrderButtonVersionFour handleClick={handleScrollToOrderForm} />
              </div>
              <div className="main-video mt-8">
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
                ) : (
                  <div className="mx-auto max-w-full rounded-2xl bg-[#A2449A] p-2 sm:max-w-6xl">
                    {productDetails?.youtubeUrl ? (
                      <Iframe
                        loading="lazy"
                        className="md:min-h-96 aspect-video w-full self-stretch rounded-lg"
                        url={productDetails?.youtubeUrl}
                        // frameBorder="0"
                        title="Product Overview Video"
                        aria-hidden="true"
                      />
                    ) : (
                      <div>
                        <div className="h-[450px] max-w-6xl rounded-xl border-2 border-[#A2449A] bg-[#A2449A] p-2 shadow-2xl md:h-[550px]">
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
                )}
              </div>
              <div className="points mt-8">
                <div className="flex items-center justify-center">
                  <div className="max-w-full sm:max-w-3xl">
                    <ul className="ml-0 flex list-none flex-col items-start space-y-4 sm:items-center">
                      {productDetails?.sections[0]?.options?.map(
                        (option: string) => (
                          <li
                            className="flex items-center gap-2 text-xl sm:text-2xl"
                            key={option}
                          >
                            <VscDebugBreakpointLogUnverified className="text-[#A2449A]" />
                            {option}
                          </li>
                        ),
                      )}
                    </ul>
                  </div>
                </div>
              </div>
              <div className="des mt-10">
                <div className="flex items-center justify-center">
                  <div className="max-w-full sm:max-w-5xl">
                    <div className="mt-8 flex justify-center">
                      <OrderButtonVersionFour
                        handleClick={handleScrollToOrderForm}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {productDetails?.sections?.slice(1)?.map((section: WhyBest) => (
        <section className="bg-[#F8F6F8] py-14" key={section._id}>
          <div className="container mx-auto px-4">
            <div className="flex justify-center">
              <div className="max-w-full sm:max-w-6xl">
                <h1 className="mb-10 text-center text-3xl font-bold text-gray-800 sm:text-4xl">
                  {section.title}
                </h1>
                <ul className="ml-0">
                  {section?.options?.map((option: string) => (
                    <li
                      className="flex items-center gap-2 border-b border-dashed border-gray-800 pb-3 text-xl font-semibold sm:text-2xl"
                      key={option}
                    >
                      <FaCheckSquare className="flex-shrink-0 text-[#1C4B13]" />
                      <span>{option}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex justify-center">
                  <OrderButtonVersionFour
                    handleClick={handleScrollToOrderForm}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}

      <div>
        <DirectOrderForm productDetails={productDetails?.productDetails} />
      </div>

      {productDetails?.generalQuestions?.length ? (
        <div className="px-2 py-6 text-start md:px-10 md:py-10 lg:px-20 xl:px-40">
          <div className="pb-4 text-center text-2xl font-bold">
            সাধারণ জিজ্ঞাসা
          </div>
          {productDetails?.generalQuestions?.map((single) => (
            <Accordion title={single?.question} key={single?.question}>
              <div
                dangerouslySetInnerHTML={{
                  __html: single?.answer ? single?.answer : "<p>No answer</p>",
                }}
              />
            </Accordion>
          ))}
        </div>
      ) : (
        ""
      )}
    </div>
  );
};

export default LandingPageThreeOverview;
