"use client";
import { SingleProductResponse } from "@/Types/productTypes";
import { ReactNode, useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import { productSerif } from "../serifFont";
import AdditionalInfoTab from "../SingleProductDetailsWidgets/AdditionalInfoTab";
import ProductReviewsPanel from "../SingleProductDetailsWidgets/ProductReviewsPanel";

interface Props {
  productDetails: SingleProductResponse;
}

type SectionKey = "description" | "ingredients" | "howToUse" | "faq";

const SECTIONS: { key: SectionKey; kicker: string; title: string }[] = [
  { key: "description", kicker: "About this product", title: "Description" },
  { key: "ingredients", kicker: "Fabric & weave", title: "Fabric & weave details" },
  { key: "howToUse", kicker: "Look after it", title: "Care instructions" },
  { key: "faq", kicker: "Good to know", title: "Questions & answers" },
];

const RichText = ({ html, empty }: { html?: string; empty: string }) => (
  <div
    className="textStyle text-sm leading-relaxed text-[#3d4a42]"
    dangerouslySetInnerHTML={{ __html: html?.trim() ? html : `<p>${empty}</p>` }}
  />
);

/**
 * The product's details as an accordion (left) beside its reviews (right):
 * description, ingredients, how to use and FAQ, then customer voices.
 */
const ProductDescriptionsAccordion = ({ productDetails }: Props) => {
  const [open, setOpen] = useState<SectionKey[]>([]);
  const product = productDetails?.result;
  const validFaqs =
    product?.faqs?.filter((faq) => faq?.question?.trim() && faq?.answer?.trim()) ?? [];

  const toggle = (key: SectionKey) =>
    setOpen((current) =>
      current.includes(key) ? current.filter((k) => k !== key) : [...current, key],
    );

  const faqItems = [
    ...validFaqs.map((faq) => ({ id: faq._id, question: faq.question, answer: faq.answer })),
    {
      id: "price",
      question: `What is the price of ${product?.name} in Bangladesh?`,
      answer: `The current price of ${product?.name} is ${product?.discountPrice} BDT.`,
    },
  ];

  // Sarees often have no fabric or care text yet: show a section only when it
  // has something to say, instead of an empty "No instructions yet." panel.
  const hasText = (html?: string) => Boolean(html?.replace(/<[^>]*>/g, "").trim());
  const visibleSections = SECTIONS.filter(
    (section) =>
      (section.key !== "ingredients" || hasText(product?.ingredients)) &&
      (section.key !== "howToUse" || hasText(product?.howToUse)),
  );

  const content: Record<SectionKey, ReactNode> = {
    description: <RichText html={product?.productDescription} empty="No description yet." />,
    ingredients: <AdditionalInfoTab productDetails={product} />,
    howToUse: <RichText html={product?.howToUse} empty="No instructions yet." />,
    faq: (
      <div className="divide-y divide-[#eedde1] rounded-2xl border border-[#eedde1]">
        {faqItems.map((faq) => (
          <details key={faq.id} className="group px-4 py-3">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-sm font-semibold text-[#1f2a24]">
              <span>{faq.question}</span>
              <FiChevronDown className="mt-0.5 shrink-0 text-[#8a1538] transition group-open:rotate-180" />
            </summary>
            <div
              className="mt-2 text-sm leading-relaxed text-[#3d4a42]"
              dangerouslySetInnerHTML={{ __html: faq.answer }}
            />
          </details>
        ))}
      </div>
    ),
  };

  return (
    <div className="mt-8 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-7">
      <section className="min-w-0 rounded-[28px] border border-[#ead8dc] bg-white px-5 md:px-7">
        {visibleSections.map((section, index) => {
          const isOpen = open.includes(section.key);
          const panelId = `product-section-${section.key}`;
          return (
            <div key={section.key} className={index ? "border-t border-[#eedde1]" : ""}>
              <button
                type="button"
                onClick={() => toggle(section.key)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="flex w-full items-center justify-between gap-4 py-5 text-left md:py-6"
              >
                <span>
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9a1133]">
                    {section.kicker}
                  </span>
                  <span
                    className={`${productSerif.className} mt-1 block text-xl font-medium text-[#1f2a24] md:text-[26px]`}
                  >
                    {section.title}
                  </span>
                </span>
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition ${
                    isOpen ? "rotate-180 bg-[#8a1538] text-white" : "bg-[#f4e3e7] text-[#8a1538]"
                  }`}
                  aria-hidden
                >
                  <FiChevronDown />
                </span>
              </button>
              {isOpen ? (
                <div id={panelId} className="pb-6">
                  {content[section.key]}
                </div>
              ) : null}
            </div>
          );
        })}
      </section>

      {/* Stays in view beside a long description on desktop. */}
      <div className="min-w-0 lg:sticky lg:top-24">
        <ProductReviewsPanel productId={product?._id ?? ""} />
      </div>
    </div>
  );
};

export default ProductDescriptionsAccordion;
