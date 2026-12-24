import { notoSansBengali } from "@/Components/utils/fonts";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import {
  LandingOrderableProduct,
  LandingPageProductDetails,
} from "@/Types/landingPageProductType";
import Image from "next/image";
import { FiAward, FiCheck } from "react-icons/fi";
import AddOnShowcase from "./AddOnShowcase";
import BeforeAfterSlider from "./BeforeAfterSlider";
import { LandingCartProvider } from "./LandingCart";
import LandingOrderForm from "./LandingOrderForm";
import { LandingIcon } from "./landingIcons";

/**
 * Landing page design 8 — a long-form, Bangla-first sales page: announcement
 * bar, hero, trust stats, problems, how it works, ingredients, before/after,
 * reviews, offer card, guarantee, FAQ and an order form that sells the chosen
 * variant plus add-ons in one order.
 *
 * Copy comes from `content` (written in the admin or by its AI creator). A
 * section whose items are empty is skipped; titles fall back to sensible
 * Bangla defaults. The accent colour is one CSS variable, `--lp-accent`.
 */

const DEFAULT_ACCENT = "#1f5a35";
const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

const money = (value: number) => Math.round(value).toLocaleString("en-US");

const Stars = ({ rating = 5, className = "" }: { rating?: number; className?: string }) => (
  <span className={`tracking-[0.15em] text-amber-400 ${className}`} aria-label={`${rating} / 5`}>
    {"★".repeat(Math.max(1, Math.min(5, Math.round(rating))))}
    <span className="text-gray-300">{"★".repeat(5 - Math.max(1, Math.min(5, Math.round(rating))))}</span>
  </span>
);

const SectionHeading = ({
  title,
  subtitle,
  align = "center",
}: {
  title: string;
  subtitle?: string;
  align?: "center" | "left";
}) => (
  <div className={`mb-8 ${align === "center" ? "text-center" : ""}`}>
    <h2 className="text-2xl font-bold leading-snug text-gray-900 md:text-3xl">
      {title}
    </h2>
    {subtitle ? (
      <p className="mt-2 text-sm text-gray-500 md:text-base">{subtitle}</p>
    ) : null}
  </div>
);

const OrderButton = ({ label }: { label: string }) => (
  <a
    href="#order-form"
    className="inline-flex items-center justify-center rounded-full bg-[var(--lp-accent)] px-8 py-3.5 text-sm font-bold text-white shadow-[0_16px_34px_-14px_var(--lp-accent)] transition hover:-translate-y-0.5 hover:brightness-110 md:text-base"
  >
    {label}
  </a>
);

interface Props {
  productDetails: LandingPageProductDetails;
}

const LandingPageEightOverview = ({ productDetails: page }: Props) => {
  const product = page.productDetails;
  const c = page.content ?? {};
  const accent = c.accentColor && HEX_COLOR.test(c.accentColor) ? c.accentColor : DEFAULT_ACCENT;
  const ctaLabel = c.ctaLabel || "এখনই অর্ডার করুন";

  const price = Number(product?.price ?? 0);
  const salePrice = Number(product?.discountPrice || price);
  const discountPct = price > salePrice ? Math.round(((price - salePrice) / price) * 100) : 0;

  const heroImage = page.imageUrl || product?.mainImageUrl;
  const showcaseImage = c.showcaseImage || product?.mainImageUrl;
  // A bare product shot is shown whole; an uploaded lifestyle photo fills.
  const fit = (src?: string) =>
    src && src !== product?.mainImageUrl ? "object-cover" : "object-contain p-6";

  // The page's product leads the variant list; the rest follow without repeats.
  const base: LandingOrderableProduct | null = product
    ? {
        _id: product._id,
        id: product.id,
        slug: product.slug,
        name: product.name,
        variantLabel: product.variantLabel,
        brand: product.brand,
        productCategory: product.productCategory,
        price: product.price,
        discountPrice: product.discountPrice,
        mainImageUrl: product.mainImageUrl,
        rating: product.rating,
        reviewCount: product.reviewCount,
        isAvailable: product.isAvailable,
        isPreOrder: (product as { isPreOrder?: boolean }).isPreOrder,
        availableQuantity: product.availableQuantity,
      }
    : null;
  const variantList = (product?.variants ?? []) as unknown as LandingOrderableProduct[];
  const variants = base
    ? [base, ...variantList.filter((v) => v && v._id !== base._id)]
    : variantList;

  const announcements = (c.announcements ?? []).filter((t) => t?.trim());
  const stats = (c.stats ?? []).filter((s) => s?.value || s?.label);
  const problems = (c.problems ?? []).filter((p) => p?.title || p?.description);
  const benefits = (c.benefits ?? []).filter((p) => p?.title || p?.description);
  const ingredients = (c.ingredients ?? []).filter((p) => p?.title || p?.description);
  const testimonials = (c.testimonials ?? []).filter((t) => t?.text);
  const faqs = (page.generalQuestions ?? []).filter((q) => q?.question && q?.answer);
  // Add-ons customers can actually order (the form hides the rest too).
  const addOns = (page.relatedProducts ?? []).filter(
    (p) => p && (p.isAvailable || p.isPreOrder) && p._id !== product?._id,
  );
  const addOnTitle = c.addOnTitle || "সাথে নিতে পারেন";

  return (
    <div
      className={`${notoSansBengali.className} bg-white text-gray-800`}
      style={{ "--lp-accent": accent } as React.CSSProperties}
    >
      <LandingCartProvider>
      {/* ---------------------------- announcement ---------------------------- */}
      {announcements.length ? (
        <div className="overflow-x-auto bg-[var(--lp-accent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <p className="mx-auto flex w-max items-center gap-3 whitespace-nowrap px-4 py-2 text-[11px] font-semibold text-white md:text-xs">
            {announcements.map((item, index) => (
              <span key={index} className="flex items-center gap-3">
                {index ? <span className="text-white/50">·</span> : null}
                {item}
              </span>
            ))}
          </p>
        </div>
      ) : null}

      {/* -------------------------------- hero -------------------------------- */}
      <section className="bg-[#faf0f2] px-4 pb-14 pt-10 md:pb-20 md:pt-16">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          {c.heroBadge ? (
            <span className="mb-4 rounded-full bg-[color-mix(in_srgb,var(--lp-accent)_10%,white)] px-4 py-1 text-xs font-semibold text-[var(--lp-accent)] ring-1 ring-[color-mix(in_srgb,var(--lp-accent)_25%,transparent)]">
              {c.heroBadge}
            </span>
          ) : null}
          <h1 className="text-3xl font-extrabold leading-tight text-[var(--lp-accent)] md:text-5xl">
            {page.title || product?.name}
          </h1>
          {page.punchLine ? (
            <p className="mt-3 text-base font-bold text-[#850f2c] md:text-xl">
              {page.punchLine}
            </p>
          ) : null}
          {c.heroDescription ? (
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-gray-600 md:text-base">
              {c.heroDescription}
            </p>
          ) : null}
          {c.ratingText ? (
            <p className="mt-3 flex items-center gap-2 text-xs text-gray-500 md:text-sm">
              <Stars /> {c.ratingText}
            </p>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <span className="text-3xl font-extrabold text-[var(--lp-accent)] md:text-4xl">
              ৳{money(salePrice)}
            </span>
            {discountPct ? (
              <>
                <span className="text-base text-gray-400 line-through">৳{money(price)}</span>
                <span className="rounded-full bg-[#850f2c] px-2.5 py-0.5 text-xs font-bold text-white">
                  -{discountPct}%
                </span>
              </>
            ) : null}
          </div>

          <div className="mt-6">
            <OrderButton label={ctaLabel} />
          </div>

          {heroImage ? (
            <div className="relative mt-10 aspect-square w-full max-w-md overflow-hidden rounded-[2rem] bg-white shadow-[0_40px_80px_-40px_rgba(60, 20, 30,0.55)]">
              <Image
                src={generateProductImage(heroImage)}
                alt={product?.name ?? page.title}
                fill
                priority
                sizes="(min-width: 768px) 448px, 92vw"
                className={fit(heroImage)}
              />
            </div>
          ) : null}
        </div>
      </section>

      {/* -------------------------------- stats ------------------------------- */}
      {stats.length ? (
        <section className="bg-[var(--lp-accent)] px-4 py-8 md:py-10">
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 md:grid-cols-4">
            {stats.map((stat, index) => (
              <div key={index} className="flex flex-col items-center text-center text-white">
                <LandingIcon name={stat.icon} className="mb-2 h-6 w-6 text-amber-300" />
                <span className="text-2xl font-extrabold md:text-3xl">{stat.value}</span>
                <span className="mt-1 text-xs text-white/80">{stat.label}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* ------------------------------ problems ------------------------------ */}
      {problems.length ? (
        <section className="px-4 py-14 md:py-20">
          <div className="mx-auto max-w-3xl">
            <SectionHeading
              title={c.problemsTitle || "ত্বকের এই সমস্যাগুলো কি আপনারও?"}
              subtitle={c.problemsSubtitle}
            />
            <ol className="m-0 flex list-none flex-col gap-3 p-0">
              {problems.map((item, index) => (
                <li
                  key={index}
                  className="m-0 flex items-start gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
                >
                  <span className="mt-0.5 text-xs font-bold text-[var(--lp-accent)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-gray-900 md:text-base">
                      {item.title}
                    </span>
                    {item.description ? (
                      <span className="mt-1 block text-xs leading-relaxed text-gray-500 md:text-sm">
                        {item.description}
                      </span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* --------------------------- benefits + ingredients --------------------------- */}
      {benefits.length || ingredients.length ? (
        <section className="bg-[#faf0f2] px-4 py-14 md:py-20">
          <div className="mx-auto max-w-5xl">
            {benefits.length ? (
              <div className="mx-auto max-w-3xl">
                <SectionHeading
                  align="left"
                  title={c.benefitsTitle || "যেভাবে কাজ করে"}
                  subtitle={c.benefitsSubtitle}
                />
                <ul className="m-0 flex list-none flex-col gap-5 p-0">
                  {benefits.map((item, index) => (
                    <li key={index} className="m-0 flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[var(--lp-accent)] shadow-sm ring-1 ring-[color-mix(in_srgb,var(--lp-accent)_20%,transparent)]">
                        <LandingIcon name={item.icon} className="h-4 w-4" />
                      </span>
                      <span>
                        <span className="block text-sm font-bold text-gray-900 md:text-base">
                          {item.title}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-gray-500 md:text-sm">
                          {item.description}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {ingredients.length ? (
              <div className={benefits.length ? "mt-16" : ""}>
                <SectionHeading
                  title={c.ingredientsTitle || "যা যা আছে ভেতরে"}
                  subtitle={c.ingredientsSubtitle}
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {ingredients.map((item, index) => (
                    <div
                      key={index}
                      className="rounded-2xl border border-[#ead5da] bg-white p-4 text-center shadow-sm"
                    >
                      <p className="text-sm font-bold text-[var(--lp-accent)]">{item.title}</p>
                      <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* ---------------------------- before / after --------------------------- */}
      {c.beforeImage && c.afterImage ? (
        <section className="px-4 py-14 md:py-20">
          <div className="mx-auto max-w-3xl">
            <SectionHeading
              align="left"
              title={c.beforeAfterTitle || "ব্যবহারের আগে ও পরে"}
              subtitle={c.beforeAfterSubtitle}
            />
            <BeforeAfterSlider
              beforeSrc={generateProductImage(c.beforeImage)}
              afterSrc={generateProductImage(c.afterImage)}
              beforeLabel={c.beforeLabel || "ব্যবহারের আগে"}
              afterLabel={c.afterLabel || "ব্যবহারের পরে"}
              alt={product?.name ?? page.title}
            />
          </div>
        </section>
      ) : null}

      {/* ------------------------------ testimonials ----------------------------- */}
      {testimonials.length ? (
        <section className="bg-[#faf0f2] px-4 py-14 md:py-20">
          <div className="mx-auto max-w-5xl">
            <SectionHeading
              align="left"
              title={c.testimonialsTitle || "ক্রেতাদের অভিজ্ঞতা"}
              subtitle={c.testimonialsSubtitle}
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {testimonials.map((review, index) => (
                <figure
                  key={index}
                  className="m-0 flex flex-col border-t-2 border-[var(--lp-accent)] bg-white p-5 shadow-sm"
                >
                  <Stars rating={review.rating} className="text-sm" />
                  <blockquote className="m-0 mt-3 flex-1 text-sm leading-relaxed text-gray-600">
                    {review.text}
                  </blockquote>
                  <figcaption className="mt-4 flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--lp-accent)] text-xs font-bold text-white">
                      {review.name?.trim()?.charAt(0) || "★"}
                    </span>
                    <span>
                      <span className="block text-xs font-bold text-gray-900">{review.name}</span>
                      {review.location ? (
                        <span className="block text-[11px] text-gray-500">{review.location}</span>
                      ) : null}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* -------------------------------- showcase ------------------------------- */}
      <section className="px-4 py-14 md:py-20">
        <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-gray-200 bg-[#faf0f2] shadow-[0_30px_70px_-40px_rgba(60, 20, 30,0.45)]">
          {showcaseImage ? (
            <div className="relative aspect-[16/10] w-full bg-gradient-to-b from-gray-100 to-white">
              <Image
                src={generateProductImage(showcaseImage)}
                alt={product?.name ?? page.title}
                fill
                sizes="(min-width: 768px) 768px, 100vw"
                className={fit(showcaseImage)}
              />
            </div>
          ) : null}
          <div className="flex flex-col items-center px-6 py-8 text-center">
            <h2 className="text-xl font-bold text-gray-900 md:text-2xl">
              {product?.name ?? page.title}
            </h2>
            {c.showcaseSubtitle ? (
              <p className="mt-1.5 max-w-md text-xs text-gray-500 md:text-sm">
                {c.showcaseSubtitle}
              </p>
            ) : null}
            <Stars className="mt-2 text-sm" />
            <div className="mt-3 flex items-center gap-2">
              <span className="text-2xl font-extrabold text-[var(--lp-accent)]">
                ৳{money(salePrice)}
              </span>
              {discountPct ? (
                <span className="text-sm text-gray-400 line-through">৳{money(price)}</span>
              ) : null}
            </div>
            <div className="mt-5">
              <OrderButton label={ctaLabel} />
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------- guarantee ------------------------------- */}
      {c.guaranteeTitle || c.guaranteeText ? (
        <section className="bg-[var(--lp-accent)] px-4 py-8">
          <div className="mx-auto flex max-w-3xl items-start gap-4 rounded-2xl bg-white p-5 shadow-lg">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-500">
              <FiAward className="h-5 w-5" />
            </span>
            <div>
              {c.guaranteeTitle ? (
                <p className="text-base font-bold text-[var(--lp-accent)] md:text-lg">
                  {c.guaranteeTitle}
                </p>
              ) : null}
              {c.guaranteeText ? (
                <p className="mt-1 text-xs leading-relaxed text-gray-600 md:text-sm">
                  {c.guaranteeText}
                </p>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* -------------------------------- add-ons -------------------------------- */}
      {addOns.length ? <AddOnShowcase products={addOns} title={addOnTitle} /> : null}

      {/* ---------------------------------- faq ---------------------------------- */}
      {faqs.length ? (
        <section className="bg-[#faf0f2] px-4 py-14 md:py-20">
          <div className="mx-auto max-w-3xl">
            <SectionHeading align="left" title={c.faqTitle || "সাধারণ কিছু প্রশ্ন"} />
            <div className="divide-y divide-[#ead5da] border-y border-[#ead5da]">
              {faqs.map((faq, index) => (
                <details key={index} open={index === 0} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-gray-900 md:text-base [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span className="text-lg leading-none text-gray-400 group-open:hidden">+</span>
                    <span className="hidden text-lg leading-none text-gray-400 group-open:inline">−</span>
                  </summary>
                  <p className="mt-2 text-xs leading-relaxed text-gray-500 md:text-sm">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ------------------------------- order form ------------------------------- */}
      <LandingOrderForm
        variants={variants}
        addOns={page.relatedProducts ?? []}
        showVariants={c.showVariants !== false}
        title={c.orderTitle || "অর্ডার করতে নিচের ফর্মটি পূরণ করুন"}
        subtitle={c.orderSubtitle || "নাম, মোবাইল নম্বর ও ঠিকানা দিন — বাকিটা আমরা দেখছি।"}
        addOnTitle={addOnTitle}
      />

      <footer className="bg-white px-4 py-6 text-center text-[11px] text-gray-400">
        <span className="inline-flex items-center gap-1">
          <FiCheck className="h-3 w-3" /> ১০০% অরিজিনাল প্রোডাক্ট · © {new Date().getFullYear()} Bongoboti
        </span>
      </footer>
      </LandingCartProvider>
    </div>
  );
};

export default LandingPageEightOverview;
