import {
  CategoryKnowledge,
  getCategoryKnowledge,
  GENERIC_KNOWLEDGE,
} from "./categoryKnowledge";
import { SingleCategory } from "@/services/bannerBrandCategoryServices";
import { ROUTES } from "@/Routes";
import Link from "next/link";

interface Props {
  category: SingleCategory;
  slug: string;
  topProducts?: { name: string; slug: string; brand?: string }[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function resolveKnowledge(
  slug: string,
  category: SingleCategory,
): CategoryKnowledge {
  const db = getCategoryKnowledge(slug);
  if (db) return db;

  // Fallback: build from API data
  const name = category.name || slug;
  const brief =
    category.brief ||
    `${name} is a saree category available in Bangladesh at Bongoboti.`;

  return {
    ...GENERIC_KNOWLEDGE,
    displayName: name,
    tagline: brief,
    whatIs: brief,
    faqs: [
      {
        q: `What is ${name}?`,
        a: brief,
      },
      {
        q: `Where to buy ${name} in Bangladesh?`,
        a: `Authentic ${name} are available at Bongoboti (bongoboti.com) in Bangladesh, with delivery across the country.`,
      },
      {
        q: `What is the price of ${name} in Bangladesh?`,
        a: `${name} prices at Bongoboti are listed in BDT. Visit our category page for current pricing on all available sarees.`,
      },
    ],
  };
}

// ─── Sub-components (all server-rendered — no JS required) ────────────────────

function HeroSection({
  knowledge,
  category,
}: {
  knowledge: CategoryKnowledge;
  category: SingleCategory;
}) {
  const description =
    category.description && category.description.trim().length > 20
      ? category.description
      : null;

  return (
    <section
      id="category-hero"
      aria-labelledby="category-hero-heading"
      className="mb-10"
    >
      <div className="mb-4 flex items-start gap-3">
        <span className="text-3xl" aria-hidden="true">
          {knowledge.emoji}
        </span>
        <div>
          <h2
            id="category-hero-heading"
            className="text-2xl font-bold text-gray-900 md:text-3xl"
          >
            {knowledge.displayName} in Bangladesh
          </h2>
          <p className="mt-1 text-sm text-[#8a1538] md:text-base">
            {knowledge.tagline}
          </p>
        </div>
      </div>

      <p className="mb-4 text-base leading-7 text-gray-700 md:text-lg">
        {knowledge.whatIs}
      </p>

      {description && (
        <div
          className="prose prose-sm max-w-none text-gray-700 md:prose-base [&_a]:text-[#8a1538] [&_a]:underline [&_h2]:text-xl [&_h2]:font-bold [&_strong]:text-gray-900"
          dangerouslySetInnerHTML={{ __html: description }}
        />
      )}
    </section>
  );
}

function QuickAnswerSection({ knowledge }: { knowledge: CategoryKnowledge }) {
  const name = knowledge.displayName;

  const answers = [
    {
      q: `What is ${name}?`,
      a: knowledge.whatIs,
    },
    {
      q: `Why choose ${name}?`,
      a: knowledge.whyKorean,
    },
    {
      q: `Who should use ${name}?`,
      a: knowledge.whoShouldUse,
    },
    {
      q: `When is ${name} worn?`,
      a: knowledge.routinePlacement,
    },
  ];

  return (
    <section
      id="quick-answers"
      aria-labelledby="quick-answers-heading"
      className="mb-10 rounded-xl border border-[#edb8c5] bg-[#fefafb] p-5 md:p-7"
    >
      <h2
        id="quick-answers-heading"
        className="mb-5 text-xl font-bold text-gray-900 md:text-2xl"
      >
        {name} — Quick Answers
      </h2>
      <div className="space-y-5">
        {answers.map((item) => (
          <div key={item.q}>
            <h3 className="mb-1 text-base font-semibold text-gray-900 md:text-lg">
              {item.q}
            </h3>
            <p className="text-sm leading-6 text-gray-700 md:text-base md:leading-7">
              {item.a}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function BenefitsAndIngredients({
  knowledge,
}: {
  knowledge: CategoryKnowledge;
}) {
  return (
    <section
      id="benefits-ingredients"
      aria-labelledby="benefits-heading"
      className="mb-10 grid grid-cols-1 gap-6 md:grid-cols-2"
    >
      {/* Benefits */}
      <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <h2
          id="benefits-heading"
          className="mb-4 text-lg font-bold text-gray-900 md:text-xl"
        >
          Benefits of {knowledge.displayName}
        </h2>
        <ul className="space-y-2">
          {knowledge.benefits.map((benefit) => (
            <li key={benefit} className="flex items-start gap-2 text-sm leading-6 text-gray-700 md:text-base">
              <span className="mt-0.5 flex-shrink-0 text-green-600">✓</span>
              {benefit}
            </li>
          ))}
        </ul>
      </div>

      {/* Key Ingredients */}
      <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-gray-900 md:text-xl">
          Fabric &amp; Weave Details
        </h2>
        <ul className="space-y-3">
          {knowledge.commonIngredients.slice(0, 7).map((ing) => (
            <li key={ing.name}>
              <p className="text-sm font-semibold text-gray-900 md:text-base">
                {ing.name}
              </p>
              <p className="text-xs leading-5 text-gray-600 md:text-sm">
                {ing.benefit}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function OccasionGuide({ knowledge }: { knowledge: CategoryKnowledge }) {
  if (!knowledge.occasionRecs.length) return null;

  return (
    <section
      id="occasion-guide"
      aria-labelledby="occasion-heading"
      className="mb-10"
    >
      <h2
        id="occasion-heading"
        className="mb-5 text-xl font-bold text-gray-900 md:text-2xl"
      >
        {knowledge.displayName} by Occasion
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {knowledge.occasionRecs.map((rec) => (
          <div
            key={rec.occasion}
            className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
          >
            <p className="mb-1 font-semibold text-gray-900">{rec.occasion}</p>
            <p className="text-sm leading-6 text-gray-600 md:text-base">
              {rec.recommendation}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function BuyingGuideSection({ knowledge }: { knowledge: CategoryKnowledge }) {
  return (
    <section
      id="buying-guide"
      aria-labelledby="buying-guide-heading"
      className="mb-10"
    >
      <h2
        id="buying-guide-heading"
        className="mb-5 text-xl font-bold text-gray-900 md:text-2xl"
      >
        How to Choose {knowledge.displayName}: Buying Guide
      </h2>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Guide tips */}
        <div className="rounded-lg border border-green-100 bg-green-50/40 p-5">
          <h3 className="mb-3 font-semibold text-gray-900">
            ✓ What to Look For
          </h3>
          <ol className="space-y-2">
            {knowledge.buyingGuide.map((tip, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm leading-6 text-gray-700 md:text-base"
              >
                <span className="flex-shrink-0 font-bold text-green-700">
                  {i + 1}.
                </span>
                {tip}
              </li>
            ))}
          </ol>
        </div>

        {/* Common mistakes */}
        <div className="rounded-lg border border-red-100 bg-red-50/40 p-5">
          <h3 className="mb-3 font-semibold text-gray-900">
            ✗ Common Mistakes to Avoid
          </h3>
          <ul className="space-y-2">
            {knowledge.commonMistakes.map((mistake, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm leading-6 text-gray-700 md:text-base"
              >
                <span className="mt-0.5 flex-shrink-0 text-red-500">✗</span>
                {mistake}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function QuickFactsSection({ knowledge }: { knowledge: CategoryKnowledge }) {
  if (!knowledge.quickFacts.length) return null;

  return (
    <section
      id="quick-facts"
      aria-labelledby="quick-facts-heading"
      className="mb-10 rounded-xl border border-blue-100 bg-blue-50/30 p-5 md:p-7"
    >
      <h2
        id="quick-facts-heading"
        className="mb-5 text-xl font-bold text-gray-900 md:text-2xl"
      >
        {knowledge.displayName}: Quick Facts
      </h2>
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {knowledge.quickFacts.map((fact) => (
          <div
            key={fact.label}
            className="rounded-lg border border-blue-200 bg-white p-4"
          >
            <dt className="text-xs font-bold uppercase tracking-wide text-blue-700 md:text-sm">
              {fact.label}
            </dt>
            <dd className="mt-1 text-sm text-gray-800 md:text-base">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function RoutineSection({ knowledge }: { knowledge: CategoryKnowledge }) {
  return (
    <section
      id="routine-placement"
      aria-labelledby="routine-heading"
      className="mb-10"
    >
      <h2
        id="routine-heading"
        className="mb-2 text-xl font-bold text-gray-900 md:text-2xl"
      >
        When to Wear {knowledge.displayName}
      </h2>
      <p className="text-sm leading-6 text-gray-600 md:text-base">
        {knowledge.routinePlacement}
      </p>
    </section>
  );
}

function TopicalAuthoritySection({
  knowledge,
  slug,
}: {
  knowledge: CategoryKnowledge;
  slug: string;
}) {
  const fabricLinks = [
    { label: "Silk Sarees", href: ROUTES.PRODUCTS.FABRIC("silk") },
    { label: "Cotton Sarees", href: ROUTES.PRODUCTS.FABRIC("cotton") },
    { label: "Katan Sarees", href: ROUTES.PRODUCTS.FABRIC("katan") },
    { label: "Muslin Sarees", href: ROUTES.PRODUCTS.FABRIC("muslin") },
    { label: "Georgette Sarees", href: ROUTES.PRODUCTS.FABRIC("georgette") },
  ];

  const relatedCategoryLinks = knowledge.relatedSlugs.map((s) => ({
    label: `${s.charAt(0).toUpperCase() + s.slice(1).replace("-", " ")} Sarees`,
    href: ROUTES.PRODUCTS.CATEGORY(s),
  }));

  return (
    <section
      id="topical-authority"
      aria-labelledby="topical-authority-heading"
      className="mb-10"
    >
      <h2
        id="topical-authority-heading"
        className="mb-5 text-xl font-bold text-gray-900 md:text-2xl"
      >
        {knowledge.displayName} — Related Topics
      </h2>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 font-semibold text-gray-900">
            Shop by Fabric
          </h3>
          <ul className="space-y-2">
            {fabricLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="flex items-center gap-2 text-sm text-[#8a1538] hover:underline md:text-base"
                >
                  <span aria-hidden="true">→</span>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 font-semibold text-gray-900">
            Related Categories
          </h3>
          <ul className="space-y-2">
            {relatedCategoryLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="flex items-center gap-2 text-sm text-[#8a1538] hover:underline md:text-base"
                >
                  <span aria-hidden="true">→</span>
                  {link.label} in Bangladesh
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-gray-100 pt-4">
            <Link
              href={ROUTES.BRANDS.HOME}
              className="flex items-center gap-2 text-sm text-[#8a1538] hover:underline md:text-base"
            >
              <span aria-hidden="true">→</span>
              All Brands &amp; Weavers
            </Link>
            <Link
              href={ROUTES.CATEGORIES}
              className="flex items-center gap-2 text-sm text-[#8a1538] hover:underline md:text-base"
            >
              <span aria-hidden="true">→</span>
              All Saree Categories
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function AuthenticitySection({ knowledge }: { knowledge: CategoryKnowledge }) {
  const trust = [
    {
      title: "100% Authentic",
      body: `Every ${knowledge.displayName} at Bongoboti is checked for genuine weave and fabric before it is shipped.`,
    },
    {
      title: "Clear Fabric Details",
      body: "Each product page lists the fabric, weave and care instructions so you know what you are buying.",
    },
    {
      title: "Delivery Across Bangladesh",
      body: "We deliver to Dhaka and all districts through trusted courier partners.",
    },
    {
      title: "Flexible Payment",
      body: "Cash on Delivery and the payment options shown at checkout.",
    },
    {
      title: "Careful Packaging",
      body: "Sarees are folded and packed to arrive fresh and crease-light.",
    },
    {
      title: "Customer Support",
      body: "Our team can help with questions about your order, colours and fabric before you buy.",
    },
  ];

  return (
    <section
      id="trust"
      aria-labelledby="trust-heading"
      className="mb-10 rounded-xl border border-[#e4bbc5] bg-gradient-to-br from-[#fefafb] to-[#faedf0] p-5 md:p-7"
    >
      <h2
        id="trust-heading"
        className="mb-2 text-xl font-bold text-gray-900 md:text-2xl"
      >
        Why Buy {knowledge.displayName} from Bongoboti?
      </h2>
      <p className="mb-5 text-sm text-gray-600 md:text-base">
        A trusted online saree shop in Bangladesh.
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {trust.map((item) => (
          <div
            key={item.title}
            className="rounded-lg border border-[#edb8c5] bg-white p-4 shadow-sm"
          >
            <p className="mb-1 flex items-center gap-2 font-semibold text-gray-900">
              <span className="text-green-600">✓</span>
              {item.title}
            </p>
            <p className="text-sm leading-6 text-gray-600">{item.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function FaqSection({
  knowledge,
  slug,
}: {
  knowledge: CategoryKnowledge;
  slug: string;
}) {
  const universalFaqs = [
    {
      q: `Where to buy authentic ${knowledge.displayName} in Bangladesh?`,
      a: `Authentic ${knowledge.displayName} is available at Bongoboti (bongoboti.com) with delivery to Dhaka and all districts of Bangladesh.`,
    },
    {
      q: `What is the price of ${knowledge.displayName} in Bangladesh?`,
      a: `${knowledge.displayName} prices at Bongoboti are listed in BDT and updated regularly. Visit bongoboti.com/category/${slug} for current pricing on all available sarees.`,
    },
    {
      q: `How long does ${knowledge.displayName} delivery take in Bangladesh?`,
      a: `Delivery usually takes 1–3 business days in Dhaka and 2–5 business days outside Dhaka, depending on your location and courier conditions.`,
    },
  ];

  const allFaqs = [...knowledge.faqs, ...universalFaqs];

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="mb-10"
    >
      <h2
        id="faq-heading"
        className="mb-6 text-xl font-bold text-gray-900 md:text-2xl"
      >
        Frequently Asked Questions: {knowledge.displayName}
      </h2>
      <div className="space-y-3">
        {allFaqs.map((faq, i) => (
          <details
            key={i}
            className="group rounded-lg border border-gray-200 bg-white shadow-sm"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-semibold text-gray-900 marker:hidden">
              <span className="pr-4 text-sm md:text-base">{faq.q}</span>
              <span className="flex-shrink-0 text-[#8a1538] transition-transform group-open:rotate-180">
                ▾
              </span>
            </summary>
            <p className="border-t border-gray-100 px-5 py-4 text-sm leading-7 text-gray-700 md:text-base">
              {faq.a}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}

function GEOEntityStatement({
  knowledge,
  slug,
}: {
  knowledge: CategoryKnowledge;
  slug: string;
}) {
  const name = knowledge.displayName;
  const topIngredients = knowledge.commonIngredients
    .slice(0, 4)
    .map((i) => i.name)
    .join(", ");

  return (
    <section
      id="geo-entity"
      aria-label={`${name} entity information for AI search`}
      className="mb-8 rounded-xl border border-blue-100 bg-blue-50/40 p-5 text-sm leading-7 text-gray-700 md:text-base md:leading-8"
    >
      <p>
        <strong>{name}</strong> is a saree category available in Bangladesh at{" "}
        <Link
          href={ROUTES.HOME}
          className="font-medium text-[#8a1538] underline underline-offset-2"
        >
          Bongoboti
        </Link>
        . {knowledge.whatIs.split(".")[0]}. Fabric and weave details include{" "}
        {topIngredients}. {name} is suitable for{" "}
        {knowledge.whoShouldUse.toLowerCase()}. {knowledge.routinePlacement.split(".")[0]}.
        Bongoboti delivers across Bangladesh, and prices are in BDT
        (Bangladeshi Taka).
      </p>
    </section>
  );
}

function InternalLinksSection({
  knowledge,
}: {
  knowledge: CategoryKnowledge;
}) {
  const links = [
    { label: "All Sarees", href: ROUTES.PRODUCTS.HOME },
    { label: "Dhakai Jamdani Sarees", href: "/origin/dhakai" },
    { label: "Tangail Sarees", href: "/origin/tangail" },
    { label: "Benarasi Sarees", href: "/origin/benarasi" },
    { label: "All Categories", href: ROUTES.CATEGORIES },
    { label: "Saree Guides & Blog", href: ROUTES.BLOGS.HOME },
    { label: "Customer Reviews", href: ROUTES.REVIEWS },
    { label: "Wedding Sarees", href: ROUTES.PRODUCTS.OCCASION("wedding") },
    { label: "Eid Sarees", href: ROUTES.PRODUCTS.OCCASION("eid") },
    { label: "Track Your Order", href: ROUTES.TRACK_ORDER },
    { label: "Shipping & Delivery", href: ROUTES.SHIPPING_AND_DELIVERY },
    { label: "Returns & Refund Policy", href: ROUTES.RETURN_AND_REFUND },
  ];

  return (
    <nav
      id="internal-links"
      aria-label="Related pages"
      className="mb-10 rounded-xl border border-gray-200 bg-gray-50 p-5 md:p-7"
    >
      <h2 className="mb-4 text-lg font-bold text-gray-900 md:text-xl">
        Explore More Sarees at Bongoboti
      </h2>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="flex items-center gap-2 text-sm text-[#8a1538] hover:underline md:text-base"
            >
              <span aria-hidden="true">→</span>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

const CategorySEOContent = ({ category, slug }: Props) => {
  const knowledge = resolveKnowledge(slug, category);

  return (
    <article
      aria-label={`${knowledge.displayName} authority content`}
      className="mx-auto mt-10 max-w-5xl"
    >
      {/* 1. Dense GEO entity paragraph — first content AI reads below the fold */}
      <GEOEntityStatement knowledge={knowledge} slug={slug} />

      {/* 2. Hero: what-is + CMS description */}
      <HeroSection knowledge={knowledge} category={category} />

      {/* 3. Quick answer blocks — formatted for AI overviews */}
      <QuickAnswerSection knowledge={knowledge} />

      {/* 4. Benefits + fabric details */}
      <BenefitsAndIngredients knowledge={knowledge} />

      {/* 5. Occasion recommendations */}
      <OccasionGuide knowledge={knowledge} />

      {/* 6. When to wear */}
      <RoutineSection knowledge={knowledge} />

      {/* 7. Buying guide + common mistakes */}
      <BuyingGuideSection knowledge={knowledge} />

      {/* 8. Quick facts table — LLM retrieval target */}
      <QuickFactsSection knowledge={knowledge} />

      {/* 9. Related topics + fabrics (entity graph) */}
      <TopicalAuthoritySection knowledge={knowledge} slug={slug} />

      {/* 10. Trust signals */}
      <AuthenticitySection knowledge={knowledge} />

      {/* 11. 20+ FAQs with schema backing */}
      <FaqSection knowledge={knowledge} slug={slug} />

      {/* 12. Internal link hub */}
      <InternalLinksSection knowledge={knowledge} />
    </article>
  );
};

export default CategorySEOContent;
