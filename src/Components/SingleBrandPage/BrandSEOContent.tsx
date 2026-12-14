import { SingleBrand } from "@/services/bannerBrandCategoryServices";
import { ROUTES } from "@/Routes";
import Link from "next/link";

interface Props {
  brand: SingleBrand;
  slug: string;
}

interface FaqItem {
  q: string;
  a: string;
}

// ─── Content builders ─────────────────────────────────────────────────────────
// A "brand" on Bongoboti is a saree brand, weaver or seller. The copy below is
// deliberately generic: it states only what is true of every brand on the shop.

function buildFaqs(brand: SingleBrand, slug: string): FaqItem[] {
  const name = brand.name;
  const brief =
    brand.brief || `${name} offers sarees available at Bongoboti in Bangladesh.`;

  return [
    { q: `What is ${name}?`, a: brief },
    {
      q: `Where can I buy ${name} sarees in Bangladesh?`,
      a: `${name} sarees are available at Bongoboti (bongoboti.com), with delivery across Bangladesh. Visit bongoboti.com/brand/${slug} for the full range and current prices.`,
    },
    {
      q: `Are ${name} sarees authentic?`,
      a: `Bongoboti checks every saree for genuine weave and fabric before shipping. Each product page lists the fabric and care details.`,
    },
    {
      q: `What fabrics does ${name} offer?`,
      a: `Fabrics differ by product. Check each ${name} product page for fabric, weave, length and care details, or browse by fabric on Bongoboti.`,
    },
    {
      q: `Does delivery take long for ${name} sarees?`,
      a: `Delivery usually takes 1–3 business days in Dhaka and 2–5 business days outside Dhaka. Cash on Delivery is available.`,
    },
    {
      q: `Can I return ${name} sarees bought from Bongoboti?`,
      a: `Bongoboti has a return and refund policy for damaged, defective or wrong items. Visit our return policy page or contact customer support for details.`,
    },
  ];
}

// ─── Sub-components (all server-rendered, no JS needed) ──────────────────────

function BrandStorySection({ brand }: { brand: SingleBrand }) {
  const brief = brand.brief;
  const hasDescription =
    brand.description && brand.description.trim().length > 20;

  return (
    <section
      id="brand-overview"
      aria-labelledby="brand-overview-heading"
      className="mb-10"
    >
      <h2
        id="brand-overview-heading"
        className="mb-4 text-2xl font-bold text-gray-900 md:text-3xl"
      >
        About {brand.name}
      </h2>

      <p className="mb-4 text-base leading-7 text-gray-700 md:text-lg">
        <strong>{brand.name}</strong> sarees are available in Bangladesh at{" "}
        <Link
          href={ROUTES.HOME}
          className="font-medium text-[#8a1538] underline underline-offset-2 hover:text-[#6b1030]"
        >
          Bongoboti
        </Link>
        {brief
          ? `. ${brief}`
          : ". Shop authentic sarees with delivery across Bangladesh."}
      </p>

      {hasDescription && (
        <div
          className="prose prose-sm max-w-none text-gray-700 md:prose-base [&_a]:text-[#8a1538] [&_a]:underline [&_h2]:text-gray-900 [&_h3]:text-gray-800 [&_strong]:text-gray-900"
          dangerouslySetInnerHTML={{ __html: brand.description }}
        />
      )}
    </section>
  );
}

function BrowseSection({ brand }: { brand: SingleBrand }) {
  const weaves = [
    { label: "Dhakai Jamdani", href: "/origin/dhakai" },
    { label: "Tangail", href: "/origin/tangail" },
    { label: "Benarasi", href: "/origin/benarasi" },
  ];
  const fabrics = [
    { label: "Silk", href: ROUTES.PRODUCTS.FABRIC("silk") },
    { label: "Cotton", href: ROUTES.PRODUCTS.FABRIC("cotton") },
    { label: "Katan", href: ROUTES.PRODUCTS.FABRIC("katan") },
    { label: "Muslin", href: ROUTES.PRODUCTS.FABRIC("muslin") },
    { label: "Georgette", href: ROUTES.PRODUCTS.FABRIC("georgette") },
  ];
  const occasions = [
    { label: "Wedding", href: ROUTES.PRODUCTS.OCCASION("wedding") },
    { label: "Eid", href: ROUTES.PRODUCTS.OCCASION("eid") },
    { label: "Puja", href: ROUTES.PRODUCTS.OCCASION("puja") },
    { label: "Party", href: ROUTES.PRODUCTS.OCCASION("party") },
    { label: "Daily Wear", href: ROUTES.PRODUCTS.OCCASION("daily-wear") },
  ];

  const groups = [
    { title: "By weave", links: weaves },
    { title: "By fabric", links: fabrics },
    { title: "By occasion", links: occasions },
  ];

  return (
    <section
      id="brand-browse"
      aria-labelledby="brand-browse-heading"
      className="mb-10"
    >
      <h2
        id="brand-browse-heading"
        className="mb-4 text-xl font-bold text-gray-900 md:text-2xl"
      >
        Explore sarees like {brand.name}
      </h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {groups.map((group) => (
          <div
            key={group.title}
            className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
          >
            <h3 className="mb-3 font-semibold text-gray-900">{group.title}</h3>
            <ul className="space-y-2">
              {group.links.map((link) => (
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
        ))}
      </div>
    </section>
  );
}

function AuthenticitySection({ brand }: { brand: SingleBrand }) {
  const trust = [
    {
      title: "Authentic Sarees",
      body: `Every ${brand.name} saree at Bongoboti is checked for genuine weave and fabric before it is shipped.`,
    },
    {
      title: "Clear Product Details",
      body: "Each product page lists the fabric, weave and care instructions.",
    },
    {
      title: "Delivery Across Bangladesh",
      body: "We deliver to Dhaka and all districts, with Cash on Delivery available.",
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
        className="mb-5 text-xl font-bold text-gray-900 md:text-2xl"
      >
        Why Buy {brand.name} from Bongoboti?
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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

function FaqSection({ brand, slug }: { brand: SingleBrand; slug: string }) {
  const faqs = buildFaqs(brand, slug);

  return (
    <section id="faq" aria-labelledby="faq-heading" className="mb-10">
      <h2
        id="faq-heading"
        className="mb-6 text-xl font-bold text-gray-900 md:text-2xl"
      >
        Frequently Asked Questions: {brand.name}
      </h2>
      <div className="space-y-3">
        {faqs.map((faq) => (
          <details
            key={faq.q}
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

function InternalLinksSection() {
  const links = [
    { label: "All Sarees", href: ROUTES.PRODUCTS.HOME },
    { label: "All Brands", href: ROUTES.BRANDS.HOME },
    { label: "All Categories", href: ROUTES.CATEGORIES },
    { label: "Saree Guides & Blog", href: ROUTES.BLOGS.HOME },
    { label: "Customer Reviews", href: ROUTES.REVIEWS },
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
        Explore More at Bongoboti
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

const BrandSEOContent = ({ brand, slug }: Props) => {
  return (
    <article
      aria-label={`${brand.name} brand content`}
      className="mx-auto mt-10 max-w-5xl px-0"
    >
      <BrandStorySection brand={brand} />
      <BrowseSection brand={brand} />
      <AuthenticitySection brand={brand} />
      <FaqSection brand={brand} slug={slug} />
      <InternalLinksSection />
    </article>
  );
};

export default BrandSEOContent;
