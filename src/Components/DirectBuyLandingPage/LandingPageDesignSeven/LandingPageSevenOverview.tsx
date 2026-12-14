"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { LandingPageProductDetails } from "@/Types/landingPageProductType";
import Image from "next/image";
import Link from "next/link";
import { useContext, useState } from "react";
import CheckoutForm from "./CheckoutForm";
import HeroSection from "./HeroSection";
import LandingSection from "./LandingSection";
import PricingSection from "./PricingSection";
import Testimonials from "./Testimonials";

interface Props {
  productDetails: LandingPageProductDetails;
}

/**
 * Premium product landing page. Every section — hero media, benefit
 * blocks, reviews, pricing, FAQ — is rendered from
 * `LandingPageProductDetails` alone; nothing here is hardcoded copy.
 */
const LandingPageSevenOverview = ({ productDetails }: Props) => {
  const { shopSettings }: ContextDataType = useContext(LocalDataContext);
  const product = productDetails?.productDetails;

  const scrollToOrderForm = () => {
    document
      .getElementById("order-form")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="bg-white pb-24 lg:pb-0">
      <HeroSection productDetails={productDetails} onCtaClick={scrollToOrderForm} />

      {/* Dynamic feature sections — driven entirely by productDetails.sections */}
      {productDetails?.sections?.map((section, index) => (
        <LandingSection key={section._id} section={section} index={index} />
      ))}

      <Testimonials
        reviewImages={productDetails?.reviewImages}
        rating={product?.rating}
        reviewCount={product?.reviewCount}
      />

      <PricingSection productDetails={product} onCtaClick={scrollToOrderForm} />

      <CheckoutForm productDetails={product} />

      {productDetails?.generalQuestions?.length > 0 && (
        <section aria-labelledby="faq-heading" className="bg-[#faf1f3] py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2
              id="faq-heading"
              className="text-center font-serif text-3xl tracking-tight text-[#241b1d] sm:text-4xl"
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

      <footer className="border-t border-[#ecdfe2] bg-white py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center sm:px-6 lg:px-8">
          {shopSettings?.footerLogoUrl && (
            <Image
              src={generateProductImage(shopSettings.footerLogoUrl)}
              alt={shopSettings.footerLogoAltText || "Logo"}
              width={100}
              height={32}
              className="h-7 w-auto object-contain opacity-80"
            />
          )}
          {shopSettings?.footerSloganText && (
            <p className="font-serif text-lg text-[#241b1d]">
              {shopSettings.footerSloganText}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-[#8A8078]">
            <Link href={ROUTES.PRIVACY_POLICY} className="hover:text-[#241b1d]">
              Privacy Policy
            </Link>
            <Link href={ROUTES.TERMS_AND_CONDITIONS} className="hover:text-[#241b1d]">
              Terms &amp; Conditions
            </Link>
            <Link href={ROUTES.RETURN_AND_REFUND} className="hover:text-[#241b1d]">
              Returns &amp; Refund
            </Link>
            <Link href={ROUTES.CONTACT_US} className="hover:text-[#241b1d]">
              Contact Us
            </Link>
          </div>
          <p className="text-xs text-[#a06272]">
            © {new Date().getFullYear()} All rights reserved.
          </p>
        </div>
      </footer>

      {/* Sticky mobile order bar */}
      {typeof product?.discountPrice === "number" && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#ecdfe2] bg-white/95 p-3 backdrop-blur lg:hidden">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0">
              <p className="text-[11px] text-[#79515b]">Price</p>
              <p className="text-base font-semibold text-[#241b1d]">
                ৳{product.discountPrice}
              </p>
            </div>
            <button
              type="button"
              onClick={scrollToOrderForm}
              disabled={product.isAvailable === false}
              className="flex-1 rounded-full bg-[#241b1d] px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-[#a06272]"
            >
              {product.isAvailable === false ? "Unavailable" : "Shop Now"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPageSevenOverview;

interface FaqItemProps {
  question: string;
  answer: string;
}

const FaqItem = ({ question, answer }: FaqItemProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const id = question.replace(/\s+/g, "-").toLowerCase();

  return (
    <div className="rounded-2xl border border-[#ecdfe2] bg-white">
      <h3>
        <button
          type="button"
          id={`faq-trigger-${id}`}
          aria-expanded={isOpen}
          aria-controls={`faq-panel-${id}`}
          onClick={() => setIsOpen((open) => !open)}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-[#241b1d]"
        >
          {question}
          <svg
            className={`h-5 w-5 flex-shrink-0 text-[#79515b] transition-transform ${isOpen ? "rotate-180" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </h3>
      {isOpen && (
        <div
          id={`faq-panel-${id}`}
          role="region"
          aria-labelledby={`faq-trigger-${id}`}
          className="px-5 pb-4 text-sm leading-relaxed text-[#5a3f46]"
          dangerouslySetInnerHTML={{ __html: answer }}
        />
      )}
    </div>
  );
};
