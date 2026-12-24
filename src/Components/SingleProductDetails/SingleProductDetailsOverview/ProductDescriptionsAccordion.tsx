"use client";
import { ROUTES } from "@/Routes";
import { SingleProductResponse } from "@/Types/productTypes";
import { displayFont } from "@/utils/displayFont";
import Link from "next/link";
import { ReactNode } from "react";
import { ProductSummary } from "../ProductSEOContent";

interface Props {
  productDetails: SingleProductResponse;
}

const hasText = (html?: string) =>
  Boolean(html?.replace(/<[^>]*>/g, "").trim());

/** Admin-written HTML, in the shop's own list and link style. */
const RichText = ({ html }: { html: string }) => (
  <div
    className="text-base leading-7 text-[#4a3d41] [&>*:last-child]:mb-0 [&_a]:text-[#8a1538] [&_a]:underline [&_a]:underline-offset-4 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl [&_li]:relative [&_li]:m-0 [&_li]:list-none [&_li]:py-0.5 [&_li]:pl-5 [&_ol]:m-0 [&_ol]:mb-3 [&_ol]:p-0 [&_p]:m-0 [&_p]:mb-3 [&_ul>li]:before:absolute [&_ul>li]:before:left-0 [&_ul>li]:before:top-[13px] [&_ul>li]:before:h-1.5 [&_ul>li]:before:w-1.5 [&_ul>li]:before:rotate-45 [&_ul>li]:before:bg-[#c9973f] [&_ul>li]:before:content-[''] [&_ul]:m-0 [&_ul]:mb-3 [&_ul]:p-0"
    dangerouslySetInnerHTML={{ __html: html }}
  />
);

const DELIVERY_POINTS = [
  "Delivery in 1 to 3 days in Dhaka, 2 to 5 days outside",
  "Delivery charge shown at checkout",
  "Cash on delivery",
  "Every saree checked before shipping",
  "Returns for damaged, defective or wrong items, reported within 7 working days",
];

/** The saree's details under the buy box: what it is, its care, delivery. */
const ProductDescriptionsAccordion = ({ productDetails }: Props) => {
  const product = productDetails?.result;

  const sections: { title: string; body: ReactNode }[] = [
    // A section shows only when it has something to say.
    {
      title: "About this saree",
      body: (
        <>
          {hasText(product?.productDescription) ? (
            <RichText html={product.productDescription} />
          ) : null}
          {product ? <ProductSummary product={product} /> : null}
        </>
      ),
    },
    ...(hasText(product?.howToUse)
      ? [{ title: "Care", body: <RichText html={product.howToUse} /> }]
      : []),
    {
      title: "Delivery and returns",
      body: (
        <>
          <RichText
            html={`<ul>${DELIVERY_POINTS.map((point) => `<li>${point}</li>`).join("")}</ul>`}
          />
          <p className="m-0 mt-3 flex flex-wrap gap-x-6 gap-y-1">
            <Link href={ROUTES.SHIPPING_AND_DELIVERY} className={policyLink}>
              Delivery details
            </Link>
            <Link href={ROUTES.RETURN_AND_REFUND} className={policyLink}>
              Return policy
            </Link>
          </p>
        </>
      ),
    },
  ];

  return (
    <div className="border-0 border-t border-solid border-[#e6cfa3]">
      {sections.map((section, index) => (
        <details
          key={section.title}
          open={index === 0}
          className="group border-0 border-b border-solid border-[#e6cfa3]"
        >
          <summary
            className={`${displayFont.className} flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 rounded-lg text-[20px] font-medium text-[#2b1016] transition-colors hover:text-[#8a1538] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#8a1538] lg:text-[22px] [&::-webkit-details-marker]:hidden`}
          >
            {section.title}
            <span
              aria-hidden
              className="relative mr-1 h-4 w-4 shrink-0 text-[#8a1538] before:absolute before:left-0 before:top-1/2 before:h-[1.5px] before:w-4 before:-translate-y-1/2 before:bg-current before:content-[''] after:absolute after:left-1/2 after:top-0 after:h-4 after:w-[1.5px] after:-translate-x-1/2 after:bg-current after:transition-transform after:duration-300 after:content-[''] group-open:after:scale-y-0"
            />
          </summary>
          <div className="pb-6 pt-1">{section.body}</div>
        </details>
      ))}
    </div>
  );
};

export default ProductDescriptionsAccordion;

const policyLink =
  "inline-flex min-h-[40px] items-center rounded font-medium text-[#8a1538] underline decoration-[#d9b26a] decoration-[1.5px] underline-offset-[6px] transition-colors hover:text-[#5f0e27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8a1538]";
