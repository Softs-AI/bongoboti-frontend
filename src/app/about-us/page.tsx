import ShopLayout from "@/Layouts/ShopLayout";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Bongoboti | Dhakai, Tangail & Benarasi Sarees in Bangladesh",
  description:
    "Learn about Bongoboti, an online saree shop in Bangladesh offering authentic Dhakai Jamdani, Tangail and Benarasi sarees for weddings, festivals and everyday wear.",
  keywords: [
    "Bongoboti",
    "about Bongoboti",
    "saree shop Bangladesh",
    "Dhakai Jamdani saree",
    "Tangail saree",
    "Benarasi saree",
    "handloom saree",
    "online saree shop",
    "wedding saree",
    "Eid saree",
  ],
  authors: [{ name: "Bongoboti" }],
  publisher: "Bongoboti",
  creator: "Bongoboti",
  alternates: {
    canonical: "https://bongoboti.com/about-us",
  },
  openGraph: {
    title: "About Bongoboti | Handloom Sarees from Bengal",
    description:
      "Discover Bongoboti's story, our weaves and our commitment to authentic, beautifully made sarees.",
    url: "https://bongoboti.com/about-us",
    siteName: "Bongoboti",
    images: ["https://bongoboti.com/images/og-image.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Bongoboti | Handloom Sarees from Bengal",
    description:
      "Explore Bongoboti's mission and why customers trust us for authentic Dhakai, Tangail and Benarasi sarees.",
    images: ["https://bongoboti.com/images/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot:
      "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
};

const values = [
  {
    title: "Authentic Weaves",
    description:
      "Genuine Dhakai Jamdani, Tangail and Benarasi sarees, selected for real craftsmanship.",
  },
  {
    title: "Nationwide Delivery",
    description:
      "Reliable delivery across Bangladesh with Cash on Delivery available.",
  },
  {
    title: "Fabric Transparency",
    description:
      "Every saree lists its fabric, weave and care details so you know what you are buying.",
  },
  {
    title: "Support for Weavers",
    description:
      "We work with weavers and trusted sellers so traditional skills keep their value.",
  },
  {
    title: "Careful Packaging",
    description: "Sarees are folded and packed to arrive fresh and crease-light.",
  },
];

const seoFaqs = [
  {
    question: "What makes Bongoboti different from other saree shops?",
    answer:
      "Bongoboti focuses on authentic handloom sarees, clear fabric and care details on every product, and simple ordering with delivery across Bangladesh.",
  },
  {
    question: "Which sarees does Bongoboti sell?",
    answer:
      "We sell Dhakai Jamdani, Tangail and Benarasi sarees in silk, cotton, katan, muslin and georgette, for weddings, Eid, Puja, parties and daily wear.",
  },
  {
    question: "Can the saree colour look different from the photo?",
    answer:
      "Colours can look slightly different depending on your screen and lighting. We try to photograph every saree as true to life as possible.",
  },
  {
    question: "Do you deliver outside Dhaka?",
    answer:
      "Yes. Bongoboti delivers across Bangladesh, and Cash on Delivery is available.",
  },
];

const AboutUsPage = () => {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Bongoboti",
    url: "https://bongoboti.com",
    logo: "https://bongoboti.com/images/logo-emblem.png",
    description:
      "Bongoboti is an online saree shop in Bangladesh offering authentic Dhakai Jamdani, Tangail and Benarasi sarees.",
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: seoFaqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <ShopLayout>
      <main className="pb-20">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />

        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-rose-50 via-pink-50 to-rose-100 px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
          <div className="pointer-events-none absolute -left-10 top-8 h-40 w-40 rounded-full bg-rose-200/40 blur-3xl" />
          <div className="pointer-events-none absolute -right-12 bottom-0 h-44 w-44 rounded-full bg-pink-300/30 blur-3xl" />

          <div className="relative mx-auto max-w-6xl">
            <p
              className="mb-3 inline-flex rounded-full border border-rose-300 bg-white/70 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-rose-800"
              style={{ fontFamily: "'IBM Plex Sans', 'Segoe UI', sans-serif" }}
            >
              About Bongoboti
            </p>
            <h1
              className="max-w-3xl text-3xl leading-tight text-neutral-900 sm:text-5xl"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Authentic sarees from the looms of Bengal, for every occasion.
            </h1>
            <p className="mt-5 max-w-3xl text-sm leading-7 text-neutral-700 sm:text-base">
              Bongoboti is built for people who love a well-woven saree. We bring
              together Dhakai Jamdani, Tangail and Benarasi sarees, with clear
              fabric details and simple ordering, so choosing the right saree
              feels easy.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <StatCard title="3" subtitle="Signature weaves" />
              <StatCard title="100%" subtitle="Authenticity commitment" />
              <StatCard title="COD" subtitle="Cash on Delivery available" />
            </div>
          </div>
        </section>

        <section className="mx-auto mt-10 grid max-w-6xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <article className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
            <h2
              className="text-2xl text-neutral-900 sm:text-3xl"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Our Story
            </h2>
            <p className="mt-4 text-sm leading-7 text-neutral-700 sm:text-base">
              Bongoboti started with one clear mission: make authentic Bengali
              sarees easy to find and easy to trust online. Buying a saree can be
              confusing when fabric is unclear and photos do not match what
              arrives. Our approach is simpler: honest details, genuine weaves
              and a smooth delivery experience.
            </p>
            <p className="mt-4 text-sm leading-7 text-neutral-700 sm:text-base">
              From the fine muslin of Dhakai Jamdani to the bold borders of
              Tangail and the rich zari of Benarasi, we build each collection
              around the occasions people actually dress for: weddings, Eid,
              Puja, parties and every day.
            </p>
          </article>

          <aside className="rounded-3xl border border-neutral-200 bg-neutral-900 p-6 text-neutral-100 shadow-sm sm:p-8">
            <h2
              className="text-2xl sm:text-3xl"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              What We Stand For
            </h2>
            <ul className="mt-5 space-y-4">
              {values.map((item) => (
                <li key={item.title} className="rounded-2xl bg-white/5 p-4">
                  <h3 className="text-base font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-neutral-300">
                    {item.description}
                  </p>
                </li>
              ))}
            </ul>
          </aside>
        </section>

        <section className="mx-auto mt-10 max-w-6xl rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <h2
            className="text-2xl text-neutral-900 sm:text-3xl"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Why saree lovers choose Bongoboti
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <BenefitCard
              title="Genuine Handloom"
              text="Sarees chosen for real weaving quality, not just a pretty photo."
            />
            <BenefitCard
              title="Comfortable Fabrics"
              text="Breathable cotton and muslin for the heat, rich silk and katan for celebrations."
            />
            <BenefitCard
              title="Easy Browsing"
              text="Shop by occasion, fabric or weave to find the right saree faster."
            />
            <BenefitCard
              title="Honesty Over Hype"
              text="We describe each saree plainly, including how colour and texture may appear."
            />
          </div>
        </section>

        <section className="mx-auto mt-10 max-w-6xl rounded-3xl border border-neutral-200 bg-gradient-to-r from-white to-rose-50 p-6 shadow-sm sm:p-8">
          <h2
            className="text-2xl text-neutral-900 sm:text-3xl"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Frequently asked questions
          </h2>
          <div className="mt-6 space-y-3">
            {seoFaqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-rose-100 bg-white p-4"
              >
                <summary className="cursor-pointer list-none text-sm font-semibold text-neutral-900 sm:text-base">
                  {faq.question}
                </summary>
                <p className="mt-2 text-sm leading-7 text-neutral-700">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </ShopLayout>
  );
};

export default AboutUsPage;

const StatCard = ({ title, subtitle }: { title: string; subtitle: string }) => {
  return (
    <div className="rounded-2xl border border-white/70 bg-white/75 p-4 backdrop-blur">
      <p className="text-2xl font-semibold text-neutral-900">{title}</p>
      <p className="mt-1 text-sm text-neutral-700">{subtitle}</p>
    </div>
  );
};

const BenefitCard = ({ title, text }: { title: string; text: string }) => {
  return (
    <article className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
      <h3 className="text-base font-semibold text-neutral-900">{title}</h3>
      <p className="mt-1 text-sm leading-6 text-neutral-700">{text}</p>
    </article>
  );
};
