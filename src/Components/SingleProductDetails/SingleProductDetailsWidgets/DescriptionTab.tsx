"use client";

import { ROUTES } from "@/Routes";
import { SingleProductOfList } from "@/Types/productTypes";
import Link from "next/link";

interface Props {
  description?: string;
  faqs?: {
    _id: string;
    question: string;
    answer: string;
  }[];
  product?: {
    name: string;
    discountPrice: number;
    brand?: string;
    brandSlug?: string;
    productCategory?: string;
    categorySlug?: string;
  };
  relatedProducts?: SingleProductOfList[];
  sameBrandProducts?: SingleProductOfList[];
}
const DescriptionTab = ({
  description,
  faqs,
  product,
  relatedProducts,
  sameBrandProducts,
}: Props) => {
  const validFaqs =
    faqs?.filter((faq) => faq?.question?.trim() && faq?.answer?.trim()) ?? [];

  return (
    <div>
      <div
        dangerouslySetInnerHTML={{
          __html: description ? description : "<p>No Description</p>",
        }}
        className="textStyle"
      />

      <div className="mt-8 border-t border-gray-200 pt-4">
        <h3 className="mb-3 text-lg font-semibold">
          Frequently Asked Questions
        </h3>
        <div className="space-y-2">
          {validFaqs.length > 0 ? (
            <>
              {validFaqs.map((faq) => (
                <details
                  key={faq._id}
                  className="group overflow-hidden rounded-md border border-gray-200 bg-white"
                >
                  <summary className="cursor-pointer list-none px-4 py-3 font-medium text-gray-900">
                    <div className="flex items-start justify-between gap-3">
                      <span>{faq.question}</span>
                      <span className="text-secondary text-sm transition-transform group-open:rotate-180">
                        ▼
                      </span>
                    </div>
                  </summary>
                  <div
                    className="border-t border-gray-100 px-4 py-3 text-sm leading-6 text-gray-700"
                    dangerouslySetInnerHTML={{ __html: faq.answer }}
                  />
                </details>
              ))}
            </>
          ) : null}
          <details className="group overflow-hidden rounded-md border border-gray-200 bg-white">
            <summary className="cursor-pointer list-none px-4 py-3 font-medium text-gray-900">
              <div className="flex items-start justify-between gap-3">
                <span>What is the price of {product?.name} in Bangladesh?</span>
                <span className="text-secondary text-sm transition-transform group-open:rotate-180">
                  ▼
                </span>
              </div>
            </summary>
            <div
              className="border-t border-gray-100 px-4 py-3 text-sm leading-6 text-gray-700"
              dangerouslySetInnerHTML={{
                __html: `The current price of ${product?.name} is ${product?.discountPrice} BDT.`,
              }}
            />
          </details>
        </div>
      </div>

      {relatedProducts && relatedProducts.length > 0 && (
        <section className="mt-8 border-t border-gray-200 pt-4">
          <h3 className="mb-2 text-sm font-semibold text-gray-700">
            Related Products:
          </h3>
          <p className="text-sm leading-7 text-gray-600">
            {relatedProducts.slice(0, 10).map((p, i) => (
              <span key={p._id}>
                <Link
                  href={ROUTES.PRODUCTS.VIEW(p.slug)}
                  className="rounded bg-[#fcf3f5] px-1 py-0.5 text-[#8a1538] underline underline-offset-2 hover:bg-[#8a1538] hover:text-white"
                >
                  {p.name}
                </Link>
                {i < relatedProducts.slice(0, 10).length - 1 && (
                  <span className="mx-1 text-gray-400">·</span>
                )}
              </span>
            ))}
          </p>
        </section>
      )}

      {sameBrandProducts && sameBrandProducts.length > 0 && (
        <section className="mt-4 border-t border-gray-200 pt-4">
          <h3 className="mb-2 text-sm font-semibold text-gray-700">
            More from{" "}
            {product?.brandSlug ? (
              <Link
                href={ROUTES.BRANDS.VIEW(product.brandSlug)}
                className="text-[#8a1538] underline underline-offset-2 hover:text-[#6b1030]"
              >
                {product?.brand}
              </Link>
            ) : (
              product?.brand
            )}
            :
          </h3>
          <p className="text-sm leading-7 text-gray-600">
            {sameBrandProducts.slice(0, 10).map((p, i) => (
              <span key={p._id}>
                <Link
                  href={ROUTES.PRODUCTS.VIEW(p.slug)}
                  className="rounded bg-[#fcf3f5] px-1 py-0.5 text-[#8a1538] underline underline-offset-2 hover:bg-[#8a1538] hover:text-white"
                >
                  {p.name}
                </Link>
                {i < sameBrandProducts.slice(0, 10).length - 1 && (
                  <span className="mx-1 text-gray-400">·</span>
                )}
              </span>
            ))}
          </p>
        </section>
      )}
    </div>
  );
};

export default DescriptionTab;
