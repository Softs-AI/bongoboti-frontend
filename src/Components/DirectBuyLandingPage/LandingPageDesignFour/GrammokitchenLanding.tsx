"use client";
import RestingVideo from "@/Components/ReusableComponents/RestingVideo/RestingVideo";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { LandingPageProductDetails } from "@/Types/landingPageProductType";
import { useContext } from "react";
import DirectOrderFormTwo from "../LandingPageCommonComponents/DirectOrderFormTwo";
import Image from "next/image";

interface Props {
  productDetails: LandingPageProductDetails;
}
const GrammokitchenLanding = ({ productDetails }: Props) => {
  const { shopSettings }: ContextDataType = useContext(LocalDataContext);

  const handleScrollToOrderForm = () => {
    const orderFormDiv = document?.getElementById("checkout-section");
    if (orderFormDiv) {
      orderFormDiv?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="font-sans text-gray-900 antialiased">
      {/* HERO SECTION */}
      <section className="relative bg-[#eaf6e5] from-[#eaf6e5] to-gray-900 py-6 md:py-10">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mb-2 flex justify-center md:mb-8">
            {shopSettings?.logoUrl ? (
              <Image
                src={generateProductImage(shopSettings?.logoUrl)}
                alt="Bongoboti"
                className="h-auto w-40 md:w-48"
                loading="lazy"
                height={100}
                width={100}
              />
            ) : (
              ""
            )}
          </div>

          <h1 className="mb-4 text-center text-2xl font-black text-[#780d28] md:text-3xl lg:text-4xl">
            {productDetails?.title}
          </h1>

          <div className="flex w-full items-center justify-center">
            <h2 className="mb-8 mt-2 inline-block rounded-md border-2 border-dashed border-[#026254] bg-white px-4 py-4 text-center text-xl font-bold text-[#026254] shadow-md md:text-2xl">
              {productDetails?.productDetails?.name}
            </h2>
          </div>

          <div className="mb-6 flex justify-center">
            {productDetails?.video ? (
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
            ) : (
              <Image
                src={generateProductImage(
                  productDetails?.imageUrl ||
                    productDetails?.productDetails?.mainImageUrl,
                )}
                alt={
                  productDetails?.productDetails?.name || "Hero Product Image"
                }
                className="w-full max-w-md rounded-lg shadow-2xl md:max-w-lg"
                loading="eager"
                fetchPriority="high"
                height={100}
                width={100}
              />
            )}
          </div>
          <div
            className="dangerouslyHtml mb-8 text-center"
            dangerouslySetInnerHTML={{
              __html: productDetails?.punchLine
                ? productDetails?.punchLine
                : "<p>No Tag Found</p>",
            }}
          />
          <div className="flex flex-col items-center justify-center gap-4">
            <a
              href="#checkout-section"
              onClick={handleScrollToOrderForm}
              className="hover:bg-emerald-60 inline-block w-[390px] rounded-full bg-[#026254] px-6 py-4 text-center text-lg font-bold text-white transition-colors"
            >
              🚚 {shopSettings?.isFreeDeliveryOn ? "ফ্রি ডেলিভারিতে" : ""} এখনই
              অর্ডার করুন
            </a>
            <a
              href={`tel:${shopSettings?.phoneNumber}`}
              className="inline-block w-[390px] rounded-full border-2 border-white bg-[#FF6A2A] px-5 py-4 text-center text-lg font-bold text-white transition-colors hover:bg-white hover:text-gray-900"
            >
              ফোন করুন: {shopSettings?.phoneNumber}
            </a>
          </div>
        </div>
      </section>

      {/* DYNAMIC SECTIONS FROM SECTIONS ARRAY */}
      {productDetails?.sections && productDetails.sections.length > 0 && (
        <>
          {productDetails.sections.map((section, sectionIndex) => {
            // Determine layout based on index
            // Even indices (0, 2, 4...) = image left, content right
            // Odd indices (1, 3, 5...) = content left, image right
            const isEven = sectionIndex % 2 === 0;
            const bgClass =
              sectionIndex % 2 === 0
                ? "bg-white"
                : "bg-gradient-to-b from-gray-50 to-white";

            return (
              <section
                key={section._id || sectionIndex}
                id={sectionIndex === 0 ? "product_section" : undefined}
                className={`${bgClass} py-12 md:py-16`}
              >
                <div className="mx-auto max-w-6xl px-4 md:px-6">
                  <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-5">
                    {/* Image Column */}
                    {section.image && (
                      <div
                        className={`${
                          isEven
                            ? "order-1 md:col-span-2"
                            : "order-2 md:col-span-2"
                        }`}
                      >
                        <img
                          src={generateProductImage(section.image)}
                          alt={section.title || `Section ${sectionIndex + 1}`}
                          className="w-full rounded-lg shadow-lg"
                          loading="lazy"
                        />
                      </div>
                    )}

                    {/* Content Column */}
                    <div
                      className={`space-y-6 ${
                        section.image ? "md:col-span-3" : "md:col-span-5"
                      } ${isEven ? "order-2" : "order-1"}`}
                    >
                      {section.title && (
                        <h2 className="text-2xl font-bold md:text-3xl">
                          {section.title}
                        </h2>
                      )}

                      {section.options && section.options.length > 0 && (
                        <div className="space-y-4">
                          {section.options.map((option, optionIndex) => (
                            <div
                              key={optionIndex}
                              className="rounded-lg border bg-white p-4 shadow-sm"
                            >
                              <p className="font-semibold text-gray-700">
                                {option}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="pt-4">
                        <a
                          href="#checkout-section"
                          onClick={handleScrollToOrderForm}
                          className="inline-block w-full rounded-full bg-[#026254] px-6 py-3 text-center font-bold text-white transition-colors hover:bg-emerald-600"
                        >
                          অর্ডার করুন
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </>
      )}

      {/* GALLERY SECTION */}
      <section className="bg-white py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <h4 className="mb-2 text-center text-xl font-semibold md:text-2xl">
            আমাদের{" "}
            <span className="text-yellow-500">
              {productDetails?.productDetails?.name}
            </span>{" "}
            এর কিছু ছবি দেখুন!
          </h4>

          <div className="scrollbar-hide flex snap-x gap-4 overflow-x-auto pb-4">
            {productDetails?.productDetails?.images?.length > 0 ? (
              productDetails?.productDetails?.images?.map((src, index) => (
                <div
                  key={index}
                  className="min-w-[280px] flex-shrink-0 snap-center md:min-w-[320px]"
                >
                  <img
                    src={generateProductImage(src)}
                    alt={`Gallery image ${index + 1}`}
                    className="h-64 w-full rounded-lg object-cover shadow-lg md:h-80"
                    loading="lazy"
                  />
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500">No images available</p>
            )}
          </div>

          <div className="mt-8 text-center">
            <a
              href="#checkout-section"
              className="inline-block w-full rounded-full bg-[#026254] px-6 py-3 font-bold text-white transition-colors hover:bg-emerald-600"
            >
              নিশ্চিন্তে এখনই অর্ডার করুন
            </a>
          </div>
        </div>
      </section>

      {/* REVIEWS SECTION */}
      {productDetails?.reviewImages?.length ? (
        <section className="bg-gray-50 py-12 md:py-16">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <p className="mb-8 text-center text-lg font-semibold md:text-xl">
              কাস্টমার দের কিছু🥰রিভিউ দেখুন!
            </p>

            <div className="scrollbar-hide flex snap-x gap-4 overflow-x-auto pb-4">
              {productDetails?.reviewImages?.length > 0 ? (
                productDetails?.reviewImages?.map((src, index) => (
                  <div
                    key={index}
                    className="min-w-[280px] flex-shrink-0 snap-center md:min-w-[320px]"
                  >
                    <img
                      src={generateProductImage(src)}
                      alt={`Review ${index + 1}`}
                      className="h-auto w-full rounded-lg shadow-lg"
                      loading="lazy"
                    />
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500">
                  No reviews available
                </p>
              )}
            </div>

            <div className="mt-8 text-center">
              <a
                href="#checkout-section"
                className="inline-block w-full rounded-full bg-[#026254] px-6 py-3 font-bold text-white transition-colors hover:bg-emerald-600"
              >
                নিশ্চিন্তে এখনই অর্ডার করুন
              </a>
            </div>
          </div>
        </section>
      ) : (
        ""
      )}

      {/* PRICING & OFFER SECTION */}
      <section className="bg-gradient-to-b from-pink-500 to-rose-600 py-12 text-white md:py-16">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <p className="mb-2 text-center text-lg md:text-xl">
            💥 সীমিত সময়ের জন্য 💥
          </p>
          <h4 className="mb-8 text-center text-lg font-semibold md:text-xl">
            📢<span className="text-green-300"> সর্বোচ্চ ডিসকাউন্ট</span> + 🚚
            <span className="text-cyan-300">
              {shopSettings?.isFreeDeliveryOn ? "ফ্রি" : ""} হোম ডেলিভারিতে
            </span>{" "}
            <span className="underline">অগ্রিম পেমেন্ট ছাড়া</span> এখনই অর্ডার
            করুন
          </h4>

          <div className="mx-auto grid max-w-3xl grid-cols-1 gap-6 md:grid-cols-1">
            <div className="rounded-lg border border-white/20 bg-white/10 p-6 backdrop-blur-sm">
              <p className="mb-2 text-lg font-bold text-green-200">
                {productDetails?.productDetails?.name ||
                  "Product"}
              </p>
              {productDetails?.productDetails?.price !==
                productDetails?.productDetails?.discountPrice && (
                <p className="mb-2">
                  ❌রেগুলার মূল্য{" "}
                  <span className="font-bold line-through">
                    {productDetails?.productDetails?.price}
                  </span>{" "}
                  টাকা❌
                </p>
              )}
              <p className="text-xl font-bold text-orange-300">
                📢 চলমান স্পেশাল অফার মূল্য{" "}
                <span className="text-2xl">
                  {productDetails?.productDetails?.discountPrice ||
                    productDetails?.productDetails?.price}{" "}
                  টাকা
                </span>
              </p>
              {/* {productDetails?.priceLine ? (
                <p className="mt-2 text-sm">{productDetails.priceLine}</p>
              ) : (
                ""
              )} */}
            </div>
          </div>

          <div className="mt-8 text-center">
            <a
              href="#checkout-section"
              className="inline-block w-full rounded-full bg-white px-6 py-3 font-bold text-pink-600 transition-colors hover:bg-gray-100 md:w-1/2"
            >
              নিশ্চিন্তে এখনই অর্ডার করুন
            </a>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      {productDetails?.generalQuestions?.length ? (
        <section className="bg-gray-50 py-12 md:py-16">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <h3 className="mb-4 text-center text-2xl font-bold md:text-3xl">
              গ্রাহকদের কিছু{" "}
              <span className="text-emerald-600">সাধারণ প্রশ্ন (FAQ)❓</span>
            </h3>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
              {productDetails?.generalQuestions &&
              productDetails.generalQuestions.length > 0 ? (
                productDetails.generalQuestions.map((faq, index) => (
                  <details
                    key={faq._id || index}
                    className={`rounded-lg bg-white p-6 shadow-sm ${index === productDetails.generalQuestions.length - 1 && productDetails.generalQuestions.length % 2 === 1 ? "md:col-span-2" : ""}`}
                  >
                    <summary className="mb-2 cursor-pointer text-lg font-semibold">
                      ❓প্রশ্ন: {faq.question}
                    </summary>
                    <p className="mt-3 text-gray-700">
                      <span className="text-green-600 underline">উত্তর:</span>{" "}
                      {faq.answer}
                    </p>
                  </details>
                ))
              ) : (
                <p className="text-center text-gray-500 md:col-span-2">
                  No FAQ available
                </p>
              )}
            </div>

            <div className="mt-8 text-center">
              <a
                href="#checkout-section"
                onClick={handleScrollToOrderForm}
                className="inline-block rounded-md bg-emerald-500 px-6 py-3 font-medium text-white transition-colors hover:bg-emerald-600"
              >
                এখনই অর্ডার করুন
              </a>
            </div>
          </div>
        </section>
      ) : (
        ""
      )}

      {/* CONTACT SECTION */}
      <section className="bg-white py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <h1 className="mb-4 text-center text-2xl font-bold md:text-3xl">
            যেকোন বিষয়ে জানতে বা প্রয়োজনে{" "}
            <span className="text-green-500">যোগাযোগ করুন</span>
          </h1>
          <h3 className="mb-8 text-center text-xl font-bold md:text-2xl">
            <span className="text-yellow-500">{shopSettings?.phoneNumber}</span>
          </h3>

          <div className="mb-8 flex flex-wrap justify-center gap-4">
            <a
              href={`tel:${shopSettings?.phoneNumber}`}
              className="rounded-md bg-gray-800 px-6 py-3 font-medium text-white transition-colors hover:bg-gray-900"
            >
              ফোন
            </a>
            <a
              href="https://wa.link/it38m1"
              target="_blank"
              rel="noreferrer"
              className="rounded-md bg-green-500 px-6 py-3 font-medium text-white transition-colors hover:bg-green-600"
            >
              Whatsapp
            </a>
            <a
              href={shopSettings?.facebook}
              target="_blank"
              rel="noreferrer"
              className="rounded-md bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-700"
            >
              Facebook
            </a>
          </div>

          <h2 className="mb-6 text-center text-xl font-bold md:text-2xl">
            🚚 {shopSettings?.isFreeDeliveryOn ? "ফ্রি" : ""} হোম ডেলিভারিতে কোন
            অগ্রিম পেমেন্ট ছাড়া এখনই অর্ডার করুন 👇
          </h2>

          <div className="text-center">
            <a
              href="#checkout-section"
              onClick={handleScrollToOrderForm}
              className="inline-block w-full rounded-full bg-[#026254] px-6 py-3 font-bold text-white transition-colors hover:bg-emerald-600 md:w-1/2"
            >
              নিশ্চিন্তে এখনই অর্ডার করুন
            </a>
          </div>
        </div>
      </section>

      <section className="bg-[#E7F3DF] px-4 py-4 md:px-20 md:py-8">
        <DirectOrderFormTwo productDetails={productDetails?.productDetails} />
      </section>

      {/* FOOTER */}
      <footer className="border-t bg-white py-8">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mb-6 flex justify-center">
            {shopSettings?.logoUrl ? (
              <img
                src={generateProductImage(shopSettings?.logoUrl)}
                alt="Bongoboti"
                className="h-16 md:h-20"
                loading="lazy"
              />
            ) : (
              ""
            )}
          </div>

          <p className="text-center text-sm text-gray-600">
            All Right Reserved{" "}
            <span>
              © 2025 | {shopSettings?.openGraphSiteName} |{" "}
              <span className="underline">
                <a href="https://softs.ai/" target="_blank" rel="noopener">
                  Developed by → SOFTS.AI
                </a>
              </span>
            </span>
          </p>
        </div>
      </footer>

      {/* FLOATING ACTION BUTTONS */}
      {/*  <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
        <a
          href="tel:01XXXXXXXXX"
          className="rounded-full bg-gray-800 p-4 text-white shadow-lg transition-colors hover:bg-gray-900"
          aria-label="Call"
        >
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
            />
          </svg>
        </a>
        <a
          href="https://wa.link/it38m1"
          target="_blank"
          rel="noreferrer"
          className="rounded-full bg-green-500 p-4 text-white shadow-lg transition-colors hover:bg-green-600"
          aria-label="WhatsApp"
        >
          <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
        </a>
      </div> */}
    </div>
  );
};

export default GrammokitchenLanding;
