import { ROUTES } from "@/Routes";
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

function slugify(value: string) {
  return value.toLowerCase().replace(/\s+/g, "-");
}

function normalizeText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return (
      value
        .map((item) => normalizeText(item))
        .find((item) => item.length > 0) ?? ""
    );
  }
  return "";
}

// ─── Sub-components (all server-rendered) ────────────────────────────────────

function QuickAnswer({ product }: { product: SingleProductDetailsType }) {
  const occasions = product.occasion ?? [];
  const fabric = normalizeText(product.fabric);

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
            , a saree brand
          </>
        )}
        {". "}
        {occasions.length > 0 && (
          <>
            It is ideal for{" "}
            {occasions.map((st, i) => (
              <span key={st}>
                {i > 0 && (i === occasions.length - 1 ? " and " : ", ")}
                <Link
                  href={ROUTES.PRODUCTS.OCCASION(st)}
                  className="font-medium text-[#8a1538] underline underline-offset-2 hover:text-[#6b1030]"
                >
                  {st.toLowerCase()}
                </Link>
              </span>
            ))}{" "}
            .{" "}
          </>
        )}
        {fabric && (
          <>
            It is made in{" "}
            <Link
              href={ROUTES.PRODUCTS.FABRIC(fabric)}
              className="font-medium text-[#8a1538] underline underline-offset-2 hover:text-[#6b1030]"
            >
              {fabric.toLowerCase()}
            </Link>
            .{" "}
          </>
        )}
        Available at Bongoboti — Bangladesh&apos;s online saree shop — at{" "}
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
    {
      label: "Weave / Region",
      value: product.origin,
      href: null,
    },
    {
      label: "Size",
      value: product.size,
      href: null,
    },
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

function BestForOccasions({ product }: { product: SingleProductDetailsType }) {
  const occasions = product.occasion ?? [];
  const fabric = normalizeText(product.fabric);

  if (!occasions.length && !fabric) return null;

  return (
    <div>
      {occasions.length > 0 && (
        <>
          <h2 className="mb-3 text-lg font-bold text-gray-900">Best For</h2>
          <div className="flex flex-wrap gap-2">
            {occasions.map((st) => (
              <Link
                key={st}
                href={ROUTES.PRODUCTS.OCCASION(st)}
                className="rounded-full border border-[#8a1538] bg-[#fcf3f5] px-3 py-1 text-sm font-medium text-[#8a1538] transition-colors duration-150 hover:bg-[#8a1538] hover:text-white"
              >
                {st}
              </Link>
            ))}
          </div>
        </>
      )}
      {fabric && (
        <div className={occasions.length > 0 ? "mt-4" : ""}>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Fabric
          </p>
          <Link
            href={ROUTES.PRODUCTS.FABRIC(fabric)}
            className="inline-block rounded-full border border-[#8a1538] bg-[#fcf3f5] px-3 py-1 text-sm font-medium text-[#8a1538] transition-colors duration-150 hover:bg-[#8a1538] hover:text-white"
          >
            {fabric}
          </Link>
        </div>
      )}

      {/* Trust signals directly below occasion — same column */}
      <div className="mt-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
          Bongoboti Guarantee
        </p>
        <ul className="space-y-1.5 text-sm text-gray-700">
          {[
            {
              key: "authentic",
              text: "100% Authentic Saree — checked before shipping",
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

function SareeContext({
  product,
}: {
  product: SingleProductDetailsType;
}) {
  const fabric = normalizeText(product.fabric);

  return (
    <div className="mt-8 rounded-xl border border-[#e8d7db] bg-[#f9f2f4] p-5">
      <h2 className="mb-3 text-base font-bold text-gray-900 md:text-lg">
        About Sarees at Bongoboti
      </h2>
      <p className="mb-4 text-sm leading-7 text-gray-700">
        {product.name} is part of Bongoboti&apos;s curated collection of
        authentic{" "}
        {product.categorySlug ? (
          <Link
            href={ROUTES.PRODUCTS.CATEGORY(product.categorySlug)}
            className="font-medium text-[#8a1538] underline underline-offset-2 hover:text-[#6b1030]"
          >
            {(product.productCategory ?? "saree").toLowerCase()}
          </Link>
        ) : (
          "sarees"
        )}{" "}
        available in Bangladesh. Bongoboti selects sarees from weavers and
        trusted sellers, and every product page lists the fabric, weave and
        care details. Colours can look slightly different on different
        screens. This saree is offered by{" "}
        {product.brandSlug ? (
          <Link
            href={ROUTES.BRANDS.VIEW(product.brandSlug)}
            className="font-medium text-[#8a1538] underline underline-offset-2 hover:text-[#6b1030]"
          >
            {product.brand}
          </Link>
        ) : (
          "our trusted sellers"
        )}{" "}
        and delivered across Bangladesh.
      </p>

      {/* Entity-rich internal link cluster */}
      <nav aria-label="Explore more on Bongoboti">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
          Explore More
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
          {[
            { label: "All Sarees", href: ROUTES.PRODUCTS.HOME },
            { label: "All Brands", href: ROUTES.BRANDS.HOME },
            { label: "Saree Guides & Articles", href: ROUTES.BLOGS.HOME },
            { label: "FAQs", href: ROUTES.FAQ },
            ...(product.categorySlug
              ? [
                  {
                    label: product.productCategory ?? "This Category",
                    href: ROUTES.PRODUCTS.CATEGORY(product.categorySlug),
                  },
                ]
              : []),
            ...(product.brandSlug
              ? [
                  {
                    label: `All ${product.brand} Products`,
                    href: ROUTES.BRANDS.VIEW(product.brandSlug),
                  },
                ]
              : []),
            ...(product.occasion?.map((st) => ({
              label: `${st} Sarees`,
              href: ROUTES.PRODUCTS.OCCASION(st),
            })) ?? []),
            ...(fabric
              ? [
                  {
                    label: `${fabric} Sarees`,
                    href: ROUTES.PRODUCTS.FABRIC(fabric),
                  },
                ]
              : []),
          ].map(({ label, href }, i, arr) => (
            <span key={href} className="flex items-center gap-3">
              <Link
                href={href}
                className="text-[#8a1538] underline underline-offset-2 hover:text-[#6b1030]"
              >
                {label}
              </Link>
              {i < arr.length - 1 && (
                <span className="text-gray-300" aria-hidden="true">
                  ·
                </span>
              )}
            </span>
          ))}
        </div>
      </nav>
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

const ProductSEOContent = ({ product, finalFaqs }: Props) => {
  const hasSpecs = Boolean(
    product.brand ||
      product.productCategory ||
      product.size ||
      product.origin ||
      product.id,
  );
  const hasOccasionInfo = Boolean(product.occasion?.length || product.fabric);

  return (
    <section
      aria-label={`Detailed information about ${product.name}`}
      className="mx-auto mt-4 px-2 pb-10 sm:px-6 md:px-6 lg:px-20 xl:px-28 2xl:px-32"
    >
      <div className="rounded-2xl border border-[#e8d7db] bg-white p-5 shadow-sm md:p-8">
        {/* 1 ─ Quick Answer */}
        <QuickAnswer product={product} />

        {/* 2 ─ Specs + Occasions (two-column grid on md+) */}
        {(hasSpecs || hasOccasionInfo) && (
          <div className="mb-8 grid gap-8 md:grid-cols-2">
            {hasSpecs && <ProductSpecs product={product} />}
            {hasOccasionInfo && <BestForOccasions product={product} />}
          </div>
        )}

        {/* 3 ─ FAQ */}
        <FaqSection
          faqs={finalFaqs}
          productName={product.name ?? "this product"}
        />

        {/* 4 ─ Saree context + internal link cluster */}
        <SareeContext product={product} />
      </div>
    </section>
  );
};

export default ProductSEOContent;
