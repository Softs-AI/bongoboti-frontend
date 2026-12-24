import type { ReactNode } from "react";
import { ROUTES } from "@/Routes";
import { valuePath } from "@/services/attributeServices";
import { SingleProductDetailsType } from "@/Types/productTypes";
import { OfferAmount } from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import { FaqPanel } from "@/Components/TaxonomyLinks/TaxonomyFaq";
import TaxonomyHeading from "@/Components/TaxonomyLinks/TaxonomyHeading";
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
function QuickAnswer({ product }: { product: SingleProductDetailsType }) {
  return (
    <div>
      <TaxonomyHeading thread={false}>
        {`What is ${product.name}?`}
      </TaxonomyHeading>
      <p className="m-0 mt-4 text-base leading-relaxed text-[#4a3d41] lg:mt-6 lg:text-lg lg:leading-loose">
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
    </div>
  );
}

function ProductSpecs({ product }: { product: SingleProductDetailsType }) {
  type Row = {
    label: string;
    value: ReactNode;
    links?: { name: string; href: string }[];
  };
  const rows: Row[] = [
    {
      label: "Brand",
      value: product.brand,
      links: product.brandSlug
        ? [{ name: product.brand, href: ROUTES.BRANDS.VIEW(product.brandSlug) }]
        : undefined,
    },
    {
      label: "Category",
      value: product.productCategory,
      links: product.categorySlug
        ? [
            {
              name: product.productCategory,
              href: ROUTES.PRODUCTS.CATEGORY(product.categorySlug),
            },
          ]
        : undefined,
    },
    ...(product.attributes ?? []).map((attribute) => ({
      label: attribute.name,
      value: attribute.values.map((v) => v.name).join(", "),
      links: attribute.values.map((v) => ({
        name: v.name,
        href: valuePath(attribute.slug, v.slug),
      })),
    })),
    { label: "Code", value: product.id },
    {
      label: "Price in Bangladesh",
      value: product.discountPrice ? (
        <OfferAmount discountPrice={product.discountPrice} />
      ) : null,
    },
    {
      label: "Availability",
      value: product.isAvailable
        ? "In stock"
        : product.isPreOrder
          ? "Pre-order"
          : "Out of stock",
    },
  ].filter((row) => row.value);

  return (
    <dl
      aria-label="Product specifications"
      className="m-0 border-0 border-t border-solid border-[#e6cfa3]"
    >
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex items-baseline gap-4 border-0 border-b border-solid border-[#f0e2c6] py-3 text-base"
        >
          <dt className="w-[44%] shrink-0 font-normal text-[#80606a] sm:w-52">
            {row.label}
          </dt>
          <dd className="m-0 font-medium text-[#2b1016]">
            {row.links?.length
              ? row.links.map((link, index) => (
                  <span key={link.href}>
                    {index ? ", " : ""}
                    <Link href={link.href} className={textLink}>
                      {link.name}
                    </Link>
                  </span>
                ))
              : row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function ExploreMore({ product }: { product: SingleProductDetailsType }) {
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
    <nav
      aria-label="Explore more on Bongoboti"
      className="mt-8 flex flex-wrap gap-2.5"
    >
      {links.map(({ label, href }) => (
        <Link
          key={href}
          href={href}
          className="inline-flex min-h-[44px] items-center rounded-full border border-solid border-[#dcbf8a] px-5 text-[15px] font-medium text-[#7a1232] transition-colors hover:border-[#5f0e27] hover:bg-[#5f0e27] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a1538]"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

const ProductSEOContent = ({ product, finalFaqs }: Props) => (
  <section
    aria-label={`Detailed information about ${product.name}`}
    className="mt-12 pb-10 lg:mt-20"
  >
    <div className="grid gap-x-16 gap-y-8 lg:grid-cols-2 lg:gap-x-24">
      <div>
        <QuickAnswer product={product} />
        <ExploreMore product={product} />
      </div>
      <ProductSpecs product={product} />
    </div>

    <FaqPanel
      title="Questions and answers"
      items={finalFaqs.map((faq) => ({
        q: faq.question,
        a: withOfferPrice(faq.answer, product.discountPrice),
      }))}
    />
  </section>
);

export default ProductSEOContent;
