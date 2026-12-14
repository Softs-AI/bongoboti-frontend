"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import {
  ContextDataType,
  LocalDataContext,
} from "@/Context/LocalDataProvider";
import { LandingPageProductDetails } from "@/Types/landingPageProductType";
import Image from "next/image";
import { useContext, useState } from "react";
import CheckoutForm from "./CheckoutForm";
import LandingSection from "./LandingSection";
import MediaRenderer from "./MediaRenderer";

interface Props {
  productDetails: LandingPageProductDetails;
}

/**
 * Premium, data-driven landing page. Every section below — hero media,
 * feature blocks, reviews, FAQ, pricing — is rendered from
 * `LandingPageProductDetails` alone; nothing here is hardcoded content.
 */
const LandingPageSixOverview = ({ productDetails }: Props) => {
  const { shopSettings }: ContextDataType = useContext(LocalDataContext);

  const scrollToOrderForm = () => {
    document
      .getElementById("order-form")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const price = productDetails?.productDetails?.price;
  const discountPrice = productDetails?.productDetails?.discountPrice;
  const hasDiscount = price > discountPrice;
  const discountPercent = hasDiscount
    ? Math.round(((price - discountPrice) / price) * 100)
    : 0;

  return (
    <div className="bg-white pb-24 dark:bg-gray-950 lg:pb-0">
      {shopSettings?.logoUrl && (
        <header className="border-b border-gray-100 dark:border-gray-900">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
            <Image
              src={generateProductImage(shopSettings.logoUrl)}
              alt={shopSettings.logoAltText || "Logo"}
              width={120}
              height={36}
              className="h-8 w-auto object-contain"
              priority
            />
            <button
              type="button"
              onClick={scrollToOrderForm}
              className="rounded-full bg-gray-900 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
            >
              Order Now
            </button>
          </div>
        </header>
      )}

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50 via-white to-white dark:from-gray-900 dark:via-gray-950 dark:to-gray-950">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-28">
          <div className="text-center lg:text-left">
            {hasDiscount && (
              <span className="inline-flex items-center rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                Save {discountPercent}% today
              </span>
            )}

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl dark:text-white">
              {productDetails?.title}
            </h1>

            {productDetails?.punchLine && (
              <div
                className="mt-4 text-lg text-gray-600 dark:text-gray-300"
                dangerouslySetInnerHTML={{ __html: productDetails.punchLine }}
              />
            )}

            <div className="mt-6 flex items-baseline justify-center gap-3 lg:justify-start">
              <span className="text-3xl font-bold text-gray-900 dark:text-white">
                ৳{discountPrice}
              </span>
              {hasDiscount && (
                <span className="text-lg text-gray-400 line-through">
                  ৳{price}
                </span>
              )}
            </div>
            {productDetails?.priceLine && (
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {productDetails.priceLine}
              </p>
            )}

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <button
                type="button"
                onClick={scrollToOrderForm}
                className="w-full rounded-full bg-gray-900 px-8 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:w-auto dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
              >
                Order Now — ৳{discountPrice}
              </button>
            </div>
          </div>

          <MediaRenderer
            youtubeUrl={productDetails?.youtubeUrl}
            videoUrl={productDetails?.video}
            imageUrl={productDetails?.imageUrl}
            alt={productDetails?.title || productDetails?.productDetails?.name}
            priority
          />
        </div>
      </section>

      {/* Dynamic feature sections — driven entirely by productDetails.sections */}
      {productDetails?.sections?.map((section, index) => (
        <LandingSection
          key={section._id}
          section={section}
          index={index}
          onCtaClick={scrollToOrderForm}
        />
      ))}

      {/* Reviews */}
      {productDetails?.reviewImages?.length > 0 && (
        <section
          aria-labelledby="reviews-heading"
          className="bg-gray-50 py-16 sm:py-20 dark:bg-gray-900/40"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2
              id="reviews-heading"
              className="text-center text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl dark:text-white"
            >
              What customers are saying
            </h2>
            <div
              className="mt-10 flex snap-x gap-4 overflow-x-auto pb-4"
              role="list"
            >
              {productDetails.reviewImages.map((src, index) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src + index}
                  src={generateProductImage(src)}
                  alt={`Customer review ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                  role="listitem"
                  className="h-64 w-auto flex-shrink-0 snap-center rounded-xl border border-gray-200 object-cover shadow-sm dark:border-gray-800"
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Pricing + checkout */}
      <CheckoutForm productDetails={productDetails?.productDetails} />

      {/* FAQ */}
      {productDetails?.generalQuestions?.length > 0 && (
        <section
          aria-labelledby="faq-heading"
          className="py-16 sm:py-20"
        >
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2
              id="faq-heading"
              className="text-center text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl dark:text-white"
            >
              Frequently asked questions
            </h2>
            <div className="mt-10 space-y-3">
              {productDetails.generalQuestions.map((faq) => (
                <FaqItem key={faq._id} question={faq.question} answer={faq.answer} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Sticky mobile order bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 p-3 backdrop-blur lg:hidden dark:border-gray-800 dark:bg-gray-950/95">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0">
            <p className="text-[11px] text-gray-500 dark:text-gray-400">Price</p>
            <p className="text-base font-bold text-gray-900 dark:text-white">
              ৳{discountPrice}
            </p>
          </div>
          <button
            type="button"
            onClick={scrollToOrderForm}
            className="flex-1 rounded-full bg-gray-900 px-6 py-3 text-sm font-semibold text-white dark:bg-white dark:text-gray-900"
          >
            Order Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default LandingPageSixOverview;

interface FaqItemProps {
  question: string;
  answer: string;
}

const FaqItem = ({ question, answer }: FaqItemProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const id = question.replace(/\s+/g, "-").toLowerCase();

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800">
      <h3>
        <button
          type="button"
          id={`faq-trigger-${id}`}
          aria-expanded={isOpen}
          aria-controls={`faq-panel-${id}`}
          onClick={() => setIsOpen((open) => !open)}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-gray-900 dark:text-white"
        >
          {question}
          <svg
            className={`h-5 w-5 flex-shrink-0 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>
      </h3>
      {isOpen && (
        <div
          id={`faq-panel-${id}`}
          role="region"
          aria-labelledby={`faq-trigger-${id}`}
          className="px-5 pb-4 text-sm text-gray-600 dark:text-gray-300"
          dangerouslySetInnerHTML={{ __html: answer }}
        />
      )}
    </div>
  );
};
