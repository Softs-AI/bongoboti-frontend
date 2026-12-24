import Lively from "@/Components/ReusableComponents/Lively";
import type { CSSProperties, ReactNode } from "react";
import { ROUTES } from "@/Routes";
import { SingleProductDetailsType } from "@/Types/productTypes";
import { OfferAmount } from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import { FaqPanel } from "@/Components/TaxonomyLinks/TaxonomyFaq";
import Link from "next/link";

interface FaqItem {
  question: string;
  answer: string;
}

interface Props {
  product: SingleProductDetailsType;
  finalFaqs: FaqItem[];
}

const textLink =
  "rounded font-medium text-[#8a1538] underline decoration-[#d9b26a] decoration-[1.5px] underline-offset-[5px] transition-colors hover:text-[#5f0e27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8a1538]";

/** An answer that quotes the sale price shows what it costs with a running
 * offer, like the price at the top of the page. */
const withOfferPrice = (answer: string, discountPrice: number): ReactNode => {
  const [before, ...after] = answer.split(`৳${discountPrice} `);
  if (!after.length) return answer;
  return (
    <>
      {before}
      <OfferAmount discountPrice={discountPrice} />{" "}
      {after.join(`৳${discountPrice} `)}
    </>
  );
};

/** The saree in one sentence, with the ways to more like it. */
export function ProductSummary({
  product,
}: {
  product: SingleProductDetailsType;
}) {
  return (
    <p className="m-0 mt-3 text-base leading-7 text-[#4a3d41]">
      <strong className="font-semibold text-[#2b1016]">{product.name}</strong>
      {product.brand && product.productCategory ? (
        <>
          {" "}
          is a{" "}
          <Link
            href={ROUTES.PRODUCTS.CATEGORY(product.categorySlug)}
            className={textLink}
          >
            {product.productCategory.toLowerCase()}
          </Link>{" "}
          by{" "}
          <Link
            href={ROUTES.BRANDS.VIEW(product.brandSlug)}
            className={textLink}
          >
            {product.brand}
          </Link>
          . It is available
        </>
      ) : (
        " is available"
      )}{" "}
      at Bongoboti for{" "}
      <strong className="font-semibold text-[#2b1016]">
        <OfferAmount discountPrice={product.discountPrice} />
      </strong>
      , with delivery across all districts of Bangladesh.
    </p>
  );
}

/** Ways on from this saree, at the end of the page. */
export function ExploreMore({
  product,
}: {
  product: SingleProductDetailsType;
}) {
  const links = [
    ...(product.categorySlug
      ? [
          {
            label: product.productCategory ?? "This category",
            href: ROUTES.PRODUCTS.CATEGORY(product.categorySlug),
          },
        ]
      : []),
    ...(product.brandSlug
      ? [
          {
            label: `All ${product.brand}`,
            href: ROUTES.BRANDS.VIEW(product.brandSlug),
          },
        ]
      : []),
    { label: "All sarees", href: ROUTES.PRODUCTS.HOME },
    { label: "All brands", href: ROUTES.BRANDS.HOME },
    { label: "Guides and articles", href: ROUTES.BLOGS.HOME },
    { label: "FAQ", href: ROUTES.FAQ },
  ];
  return (
    <Lively
      as="nav"
      aria-label="Explore more on Bongoboti"
      className="mt-6 flex flex-wrap gap-2.5 md:justify-center lg:mt-8"
    >
      {links.map(({ label, href }, index) => (
        <span
          key={href}
          className="lively-rise inline-flex"
          style={{ "--i": index } as CSSProperties}
        >
          <Link
            href={href}
            className={`gold-sheen inline-flex min-h-[46px] items-center rounded-full border border-solid border-[#c9973f] px-5 text-base font-semibold shadow-[0_8px_18px_-12px_rgba(95,14,39,0.55)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a1538] lg:px-6 ${
              // The way back to sarees like this one leads.
              index
                ? "bg-[#fbf0f2] text-[#7a1232] hover:bg-[#5f0e27] hover:text-white"
                : "bg-[#5f0e27] text-white hover:bg-[#8a1538]"
            }`}
          >
            {label}
          </Link>
        </span>
      ))}
    </Lively>
  );
}

const ProductFaq = ({ product, finalFaqs }: Props) => (
  <FaqPanel
    className="mt-4 py-6 lg:mt-5 lg:py-9"
    title="Questions and answers"
    items={finalFaqs.map((faq) => ({
      q: faq.question,
      a: withOfferPrice(faq.answer, product.discountPrice),
    }))}
  />
);

export default ProductFaq;
