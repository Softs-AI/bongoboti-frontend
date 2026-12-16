import FaqAccordion from "@/Components/FooterComponents/FaqAccordion";
import Breadcrumbs from "@/Components/ReusableComponents/Breadcrumbs/Breadcrumbs";
import ShopLayout from "@/Layouts/ShopLayout";
import { Metadata } from "next";
import Link from "next/link";
import { FiMail, FiMessageCircle } from "react-icons/fi";
import { getContactInfo } from "@/services/shopSettings";
import { ContactInfo, whatsappHref } from "@/utils/contactInfo";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQ) | Bongoboti Sarees",
  description:
    "Answers about authentic Dhakai, Tangail and Benarasi sarees, delivery across Bangladesh, payment options, returns and refunds, and how to choose and care for your saree.",
  keywords: [
    "FAQ",
    "frequently asked questions",
    "Bongoboti FAQ",
    "saree FAQ",
    "authentic saree Bangladesh",
    "how to order saree online",
    "Bongoboti delivery",
    "Bongoboti return policy",
    "order tracking",
    "saree care",
  ],
  authors: [{ name: "Bongoboti" }],
  publisher: "Bongoboti",
  creator: "Bongoboti",
  openGraph: {
    title: "FAQ | Bongoboti Sarees",
    description:
      "Answers about authentic Dhakai, Tangail and Benarasi sarees, delivery across Bangladesh, payment options, returns and refunds, and how to choose and care for your saree.",
    url: "https://bongoboti.com/faq",
    siteName: "Bongoboti",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FAQ | Bongoboti Sarees",
    description:
      "Answers about authentic Dhakai, Tangail and Benarasi sarees, delivery across Bangladesh, payment options, returns and refunds, and how to choose and care for your saree.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot:
      "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
  alternates: {
    canonical: "https://bongoboti.com/faq",
  },
};

/**
 * The FAQ content, grouped the way a shopper actually arrives at it.
 *
 * Every operational answer here restates what the shipping, return and support
 * pages already say — nothing is asserted that those pages do not. The saree
 * choosing and care answers are general guidance only.
 *
 * `answer` is plain text so the same string can feed both the visible page and
 * the FAQPage schema below, which is what keeps the two from drifting. Where an
 * answer benefits from a link, `links` adds them under the text rather than
 * inside it.
 */
interface Faq {
  question: string;
  answer: string;
  links?: { label: string; href: string }[];
}

interface FaqGroup {
  id: string;
  title: string;
  blurb: string;
  faqs: Faq[];
}

/** The FAQ, with the support contacts from admin → Shop Settings. */
const buildFaqGroups = (contact: ContactInfo): FaqGroup[] => [
  {
    id: "products",
    title: "Sarees & authenticity",
    blurb: "What we sell and how we handle it.",
    faqs: [
      {
        question: "Are all Bongoboti sarees authentic?",
        answer:
          "Yes. We source sarees from weavers and trusted suppliers, and every saree is checked before shipping. Each product page lists the fabric and weave so you know exactly what you are buying.",
      },
      {
        question: "Which types of sarees do you sell?",
        answer:
          "We sell Dhakai Jamdani, Tangail and Benarasi sarees in silk, cotton, katan, muslin and georgette. You can browse by weave, fabric or occasion.",
        links: [
          { label: "Dhakai Jamdani", href: "/origin/dhakai" },
          { label: "Tangail", href: "/origin/tangail" },
          { label: "Benarasi", href: "/origin/benarasi" },
          { label: "All sarees", href: "/products" },
        ],
      },
      {
        question: "Will the saree look exactly like the photo?",
        answer:
          "We photograph every saree as true to life as we can, but colour and texture can look slightly different depending on your screen and lighting. If you want to confirm a shade before ordering, contact our support team.",
      },
      {
        question: "Does the saree come with a blouse piece?",
        answer:
          "This depends on the saree. The product page states whether a blouse piece is included. If it is not mentioned, please ask our support team before ordering.",
      },
      {
        question: "Do you sell combo offers or sets?",
        answer:
          "Yes. From time to time we offer combo deals and festive offers on selected sarees.",
        links: [
          { label: "Combo offers", href: "/combo" },
          { label: "Current offers", href: "/offers" },
        ],
      },
    ],
  },
  {
    id: "routine",
    title: "Choosing & caring for your saree",
    blurb: "Practical guidance for picking a saree and keeping it beautiful.",
    faqs: [
      {
        question: "How can I choose the right saree for an occasion?",
        answer:
          "Rich silk and katan sarees, such as Benarasi, are popular for weddings and formal events. Dhakai Jamdani suits festivals and elegant evenings, and lighter cotton or Tangail sarees are comfortable for daily wear. You can filter sarees by occasion and fabric on the products page.",
        links: [{ label: "Browse all sarees", href: "/products" }],
      },
      {
        question: "Which fabric is best for Bangladesh's hot, humid weather?",
        answer:
          "Cotton, muslin and light Jamdani are breathable and comfortable in heat and humidity. Silk and katan look grand but are warmer, so many people keep them for weddings and winter occasions.",
      },
      {
        question: "How should I wash my saree?",
        answer:
          "Each product page lists the care instructions. As a general rule, silk, katan, Benarasi and Jamdani sarees are best dry-cleaned or gently hand-washed in cold water with a mild detergent, never wrung or scrubbed. Dry in the shade, away from direct sun.",
      },
      {
        question: "How should I store my saree?",
        answer:
          "Fold sarees in a soft cotton or muslin cloth and refold them along different lines every few months to avoid permanent creases. Keep zari sarees away from damp and perfume.",
      },
    ],
  },
  {
    id: "ordering",
    title: "Ordering & payment",
    blurb: "Placing an order, paying for it, and changing it.",
    faqs: [
      {
        question: "What payment methods are available?",
        answer:
          "We support available payment options shown at checkout, including card payment, mobile banking, and other approved methods in Bangladesh.",
      },
      {
        question: "Do I need an account to place an order?",
        answer:
          "No. You can check out as a guest by entering your delivery details. Creating an account is optional and mainly makes it easier to track past orders and keep a wishlist.",
      },
      {
        question: "How do I use a coupon code?",
        answer:
          "Enter your coupon code in the coupon field on the checkout page before confirming the order. The discount is applied to your order total once the code is validated.",
      },
      {
        question: "Can I cancel my order after placing it?",
        answer:
          "Orders can be canceled only while the order status is pending. Once processing or shipment begins, cancellation may not be possible.",
      },
    ],
  },
  {
    id: "delivery",
    title: "Delivery & tracking",
    blurb: "Where we deliver, how long it takes, and what it costs.",
    faqs: [
      {
        question: "How long does delivery take?",
        answer:
          "Inside Dhaka, delivery usually takes 1-3 business days. Outside Dhaka, it generally takes 2-5 business days. Delivery time may vary during public holidays or courier disruptions.",
      },
      {
        question: "Do you deliver outside Dhaka?",
        answer:
          "Yes. We deliver across Bangladesh through trusted courier and logistics partners. Orders are processed within 1-2 business days of payment confirmation, and delivery times outside Dhaka are typically 2-5 business days.",
      },
      {
        question: "How much does delivery cost?",
        answer:
          "The delivery charge depends on your location and the size of your order. The exact amount is shown at checkout before you confirm, so there is no charge added after you place the order.",
        links: [{ label: "Shipping policy", href: "/shipping-and-delivery" }],
      },
      {
        question: "How do I track my order?",
        answer:
          "After dispatch, you will receive order tracking updates by SMS, email, or WhatsApp. You can use that tracking information to follow the live delivery status.",
        links: [{ label: "Track your order", href: "/track" }],
      },
      {
        question:
          "What happens if I am not available when the courier arrives?",
        answer:
          "Our courier partners may attempt delivery more than once and will usually call you to reschedule. If delivery repeatedly fails, the parcel may be returned to us. Please give an accurate phone number and full address at checkout to avoid delays, as a redelivery may carry an additional charge.",
      },
    ],
  },
  {
    id: "returns",
    title: "Returns, refunds & support",
    blurb: "What can be returned, and how to reach a person.",
    faqs: [
      {
        question: "What is your return and refund policy?",
        answer:
          "Returns are accepted for damaged, defective, or wrong items only. You must report the issue within 7 working days with photo or video proof. The saree must be unworn, unwashed and in its original packaging. Approved refunds are processed to the original payment method based on policy terms.",
        links: [
          { label: "Return and refund policy", href: "/return-and-refund" },
        ],
      },
      {
        question: "How long does a refund take?",
        answer:
          "Once we receive and inspect the returned item, we confirm whether the refund is approved. Approved refunds are processed to your original payment method, typically within 7-10 business days. The exact timing can depend on your bank or payment provider.",
      },
      {
        question: "Are sale or discounted items refundable?",
        answer:
          "Usually no. Products purchased under sale, discount, or final-sale campaigns are generally non-refundable unless there is a verified quality or delivery issue.",
      },
      {
        question: "Can I return a product because I changed my mind?",
        answer:
          "Our return policy covers damaged, defective or wrong items rather than change of mind. Sarees that have been worn, washed, altered or have lost their original packaging cannot be accepted back. Because colour can look slightly different on different screens, please contact support before ordering if you want to confirm a shade.",
      },
      {
        question: "My package arrived damaged. What should I do?",
        answer:
          "Please take clear photos or videos of the package and product immediately, then contact Bongoboti support within 24 hours of delivery. Our team will investigate and guide you with the next steps.",
      },
      {
        question: "How can I contact Bongoboti support?",
        answer: supportAnswer(contact),
        links: [{ label: "Contact page", href: "/contact-us" }],
      },
    ],
  },
];

/** "You can contact us at … or WhatsApp … ", with whatever is set. */
const supportAnswer = (contact: ContactInfo) => {
  const ways = [
    contact.email,
    contact.whatsapp ? `WhatsApp ${contact.whatsappDisplay}` : "",
    !contact.whatsapp && contact.phone ? `call ${contact.phoneDisplay}` : "",
  ].filter(Boolean);
  const how = ways.length
    ? `at ${ways.join(" or ")}`
    : "through our contact page";
  return `You can contact us ${how} for order help, saree guidance, and product-related questions.`;
};

const FaqPage = async () => {
  const contact = await getContactInfo();
  const whatsapp = whatsappHref(contact);
  const faqGroups = buildFaqGroups(contact);
  const allFaqs = faqGroups.flatMap((group) => group.faqs);

  // Built from the same array the page renders, so the structured data and the
  // visible answers cannot fall out of step.
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: allFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  const breadcrumbTrail = [
    { label: "Home", href: "/" },
    { label: "FAQ", href: "/faq" },
  ];

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbTrail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.label,
      item: `https://bongoboti.com${crumb.href === "/" ? "" : crumb.href}`,
    })),
  };

  return (
    <ShopLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div className="px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="pt-4">
            <Breadcrumbs
              items={breadcrumbTrail.map((crumb, index) => ({
                ...crumb,
                current: index === breadcrumbTrail.length - 1,
              }))}
            />
          </div>

          {/* ── Header ─────────────────────────────────────────────────── */}
          <header className="mt-4 rounded-2xl border border-[#e8d3d8] bg-gradient-to-br from-[#faebef] via-white to-[#FDF0F3] p-6 sm:p-9">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Help centre
            </p>
            <h1 className="mt-2 text-2xl font-bold leading-tight text-gray-900 sm:text-4xl">
              Frequently asked questions
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-7 text-gray-700 sm:text-base">
              Everything about authenticity, delivery across Bangladesh,
              payment, returns — and how to choose and care for your saree.
            </p>

            {/* Jump links — plain anchors, so they work before any JS runs. */}
            <nav aria-label="FAQ sections" className="mt-6">
              <ul className="flex flex-wrap gap-2">
                {faqGroups.map((group) => (
                  <li key={group.id}>
                    <a
                      href={`#${group.id}`}
                      className="inline-flex rounded-full border border-[#e0bfc7] bg-white/80 px-3.5 py-1.5 text-[13px] font-medium text-gray-700 transition hover:border-primary hover:text-primary"
                    >
                      {group.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </header>

          {/* ── Grouped questions ──────────────────────────────────────── */}
          <div className="mt-8 flex flex-col gap-6">
            {faqGroups.map((group) => (
              <section
                key={group.id}
                id={group.id}
                aria-labelledby={`${group.id}-heading`}
                className="scroll-mt-32 rounded-2xl border border-[#e8d3d8] bg-white p-5 shadow-sm sm:p-7"
              >
                <div className="mb-2">
                  <h2
                    id={`${group.id}-heading`}
                    className="text-lg font-bold text-gray-900 sm:text-xl"
                  >
                    {group.title}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">{group.blurb}</p>
                </div>

                <div className="mt-3">
                  {group.faqs.map((faq, index) => (
                    <FaqAccordion
                      key={faq.question}
                      question={faq.question}
                      defaultOpen={index === 0}
                      answer={
                        <>
                          <p>{faq.answer}</p>
                          {faq.links?.length ? (
                            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                              {faq.links.map((link) => (
                                <Link
                                  key={link.href}
                                  href={link.href}
                                  className="text-sm font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
                                >
                                  {link.label}
                                </Link>
                              ))}
                            </p>
                          ) : null}
                        </>
                      }
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* ── Still stuck ────────────────────────────────────────────── */}
          <section
            aria-labelledby="faq-contact"
            className="mt-8 rounded-2xl border border-[#e8d3d8] bg-[#4a0a22] p-6 text-white sm:p-8"
          >
            <h2 id="faq-contact" className="text-xl font-bold sm:text-2xl">
              Still have a question?
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/80 sm:text-[15px]">
              Tell us the occasion, fabric and budget you have in mind, and our
              team will suggest sarees from what we stock. For order issues,
              have your order number ready.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {whatsapp ? (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#880f2d]"
                >
                  <FiMessageCircle aria-hidden="true" />
                  WhatsApp {contact.whatsappDisplay}
                </a>
              ) : null}
              {contact.email ? (
                <a
                  href={contact.emailHref}
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-white"
                >
                  <FiMail aria-hidden="true" />
                  {contact.email}
                </a>
              ) : null}
            </div>
          </section>
        </div>
      </div>
    </ShopLayout>
  );
};

export default FaqPage;
