import { ROUTES } from "@/Routes";
import { valuePath } from "@/services/attributeServices";
import { SingleProductDetailsType } from "@/Types/productTypes";
import Link from "next/link";

interface FaqItem {
  question: string;
  answer: string;
}

interface Props {
  product: SingleProductDetailsType;
  finalFaqs: FaqItem[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const TRUST_ICONS: Record<string, string> = {
  authentic: "✓",
  shipping: "✓",
  payment: "✓",
  delivery: "✓",
  returns: "✓",
};

// ─── Sub-components (all server-rendered) ────────────────────────────────────

function QuickAnswer({ product }: { product: SingleProductDetailsType }) {
  return (
    <div className="mb-8">
      <h2 className="mb-3 text-xl font-bold text-gray-900 md:text-2xl">
        What is {product.name}?
      </h2>
      <p className="leading-7 text-gray-700">
        <strong>{product.name}</strong>
        {product.brand && product.productCategory && (
          <>
            {" "}
            is a{" "}
            <Link
              href={ROUTES.PRODUCTS.CATEGORY(product.categorySlug)}
              className="font-medium text-[#8a1538] underline underline-offset-2 hover:text-[#6b1030]"
            >
              {product.productCategory.toLowerCase()}
            </Link>{" "}
            by{" "}
            <Link
              href={ROUTES.BRANDS.VIEW(product.brandSlug)}
              className="font-medium text-[#8a1538] underline underline-offset-2 hover:text-[#6b1030]"
            >
              {product.brand}
            </Link>
          </>
        )}
        {". "}
        Available at Bongoboti — Bangladesh&apos;s online shop — at{" "}
        <strong className="text-gray-900">৳{product.discountPrice} BDT</strong>,
        with delivery across all districts of Bangladesh.
      </p>
    </div>
  );
}

function ProductSpecs({ product }: { product: SingleProductDetailsType }) {
  const rows = [
    {
      label: "Brand",
      value: product.brand,
      href: product.brandSlug ? ROUTES.BRANDS.VIEW(product.brandSlug) : null,
    },
    {
      label: "Category",
      value: product.productCategory,
      href: product.categorySlug
        ? ROUTES.PRODUCTS.CATEGORY(product.categorySlug)
        : null,
    },
    ...(product.attributes ?? []).map((attribute) => ({
      label: attribute.name,
      value: attribute.values.map((v) => v.name).join(", "),
      href: null,
    })),
    {
      label: "SKU",
      value: product.id,
      href: null,
    },
    {
      label: "Price in Bangladesh",
      value: product.discountPrice ? `৳${product.discountPrice} BDT` : null,
      href: null,
    },
    {
      label: "Availability",
      value: product.isAvailable ? "In Stock" : "Out of Stock",
      href: null,
      highlight: product.isAvailable,
    },
  ].filter((r) => r.value);

  return (
    <div>
      <h2 className="mb-4 text-lg font-bold text-gray-900">
        Product Specifications
      </h2>
      <dl className="divide-y divide-gray-100">
        {rows.map((row) => (
          <div key={row.label} className="flex items-start gap-3 py-2 text-sm">
            <dt className="w-36 shrink-0 font-semibold text-gray-500">
              {row.label}
            </dt>
            <dd
              className={
                "highlight" in row && row.highlight
                  ? "font-medium text-green-600"
                  : "text-gray-800"
              }
            >
              {row.href ? (
                <Link
                  href={row.href}
                  className="text-[#8a1538] underline underline-offset-2 hover:text-[#6b1030]"
                >
                  {String(row.value)}
                </Link>
              ) : (
                String(row.value)
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function BestForAndTrust({ product }: { product: SingleProductDetailsType }) {
  return (
    <div>
      {(product.attributes ?? []).map((attribute) => (
        <div key={attribute.slug} className="mb-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            {attribute.name}
          </p>
          <div className="flex flex-wrap gap-2">
            {attribute.values.map((value) => (
              <Link
                key={value._id}
                href={valuePath(attribute.slug, value.slug)}
                className="rounded-full border border-[#8a1538] bg-[#fcf3f5] px-3 py-1 text-sm font-medium text-[#8a1538] transition-colors duration-150 hover:bg-[#8a1538] hover:text-white"
              >
                {value.name}
              </Link>
            ))}
          </div>
        </div>
      ))}

      {/* Trust signals directly below the attributes — same column */}
      <div className="mt-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
          Bongoboti Guarantee
        </p>
        <ul className="space-y-1.5 text-sm text-gray-700">
          {[
            {
              key: "authentic",
              text: "100% Authentic — checked before shipping",
            },
            {
              key: "delivery",
              text: "Delivered in 1–5 business days across Bangladesh",
            },
            {
              key: "payment",
              text: "Cash on Delivery · bKash · Nagad · Card",
            },
            {
              key: "returns",
              text:
                "Returns for damaged, defective or wrong items — report within 7 working days",
            },
            {
              key: "shipping",
              text:
                "Delivery charge shown at checkout · 1-3 days in Dhaka, 2-5 days outside",
            },
          ].map(({ key, text }) => (
            <li key={key} className="flex items-start gap-2">
              <span className="mt-0.5 shrink-0 text-green-500">
                {TRUST_ICONS[key]}
              </span>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function FaqSection({
  faqs,
  productName,
}: {
  faqs: FaqItem[];
  productName: string;
}) {
  if (!faqs.length) return null;

  return (
    <div className="border-t border-gray-200 pt-8">
      <h2 className="mb-5 text-xl font-bold text-gray-900">
        Frequently Asked Questions about {productName}
      </h2>
      <div className="space-y-2">
        {faqs.map((faq, i) => (
          <details
            key={i}
            className="group overflow-hidden rounded-xl border border-gray-200 bg-gray-50 open:border-[#8a1538]/30 open:bg-[#f9f2f4]"
          >
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 px-5 py-4 font-semibold text-gray-900 hover:text-[#8a1538]">
              <span className="text-sm md:text-base">{faq.question}</span>
              <span
                className="mt-0.5 shrink-0 text-xs text-gray-400 transition-transform duration-200 group-open:rotate-180"
                aria-hidden="true"
              >
                ▼
              </span>
            </summary>
            <div
              className="border-t border-gray-200 px-5 py-4 text-sm leading-7 text-gray-700"
              dangerouslySetInnerHTML={{ __html: faq.answer }}
            />
          </details>
        ))}
      </div>
    </div>
  );
}

function ExploreMore({ product }: { product: SingleProductDetailsType }) {
  const links = [
    { label: "All Products", href: ROUTES.PRODUCTS.HOME },
    { label: "All Brands", href: ROUTES.BRANDS.HOME },
    { label: "Guides & Articles", href: ROUTES.BLOGS.HOME },
    { label: "FAQs", href: ROUTES.FAQ },
    ...(product.categorySlug
      ? [{ label: product.productCategory ?? "This Category", href: ROUTES.PRODUCTS.CATEGORY(product.categorySlug) }]
      : []),
    ...(product.brandSlug
      ? [{ label: `All ${product.brand} Products`, href: ROUTES.BRANDS.VIEW(product.brandSlug) }]
      : []),
  ];
  return (
    <nav
      aria-label="Explore more on Bongoboti"
      className="mt-8 rounded-xl border border-[#e8d7db] bg-[#f9f2f4] p-5"
    >
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
        Explore More
      </p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
        {links.map(({ label, href }) => (
          <Link key={href} href={href} className="font-medium text-[#8a1538] underline underline-offset-2 hover:text-[#6b1030]">
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

const ProductSEOContent = ({ product, finalFaqs }: Props) => {
  return (
    <section
      aria-label={`Detailed information about ${product.name}`}
      className="mx-auto mt-4 px-2 pb-10 sm:px-6 md:px-6 lg:px-20 xl:px-28 2xl:px-32"
    >
      <div className="rounded-2xl border border-[#e8d7db] bg-white p-5 shadow-sm md:p-8">
        {/* 1 ─ Quick Answer */}
        <QuickAnswer product={product} />

        {/* 2 ─ Specs + attributes (two-column grid on md+) */}
        <div className="mb-8 grid gap-8 md:grid-cols-2">
          <ProductSpecs product={product} />
          <BestForAndTrust product={product} />
        </div>

        {/* 3 ─ FAQ */}
        <FaqSection
          faqs={finalFaqs}
          productName={product.name ?? "this product"}
        />

        {/* 4 ─ Internal link cluster */}
        <ExploreMore product={product} />
      </div>
    </section>
  );
};

export default ProductSEOContent;
