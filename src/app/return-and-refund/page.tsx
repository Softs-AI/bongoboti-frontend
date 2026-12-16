import Breadcrumbs from "@/Components/ReusableComponents/Breadcrumbs/Breadcrumbs";
import { RETURN_POLICY } from "@/config/returnPolicy";
import { getContactInfo } from "@/services/shopSettings";
import { whatsappHref } from "@/utils/contactInfo";
import ShopLayout from "@/Layouts/ShopLayout";
import { Metadata } from "next";
import Link from "next/link";

const DESCRIPTION =
  "Bongoboti's return and refund policy for Bangladesh. Returns are accepted for damaged, defective or incorrect items reported within 7 working days of delivery. Refunds are issued to the original payment method.";

export const metadata: Metadata = {
  title: "Return & Refund Policy | Bongoboti",
  description: DESCRIPTION,
  keywords: [
    "Return Policy",
    "Refund Policy",
    "Bongoboti return",
    "Bongoboti refund",
    "saree return policy Bangladesh",
  ],
  openGraph: {
    title: "Return & Refund Policy | Bongoboti",
    description: DESCRIPTION,
    url: RETURN_POLICY.policyUrl,
    siteName: "Bongoboti",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Return & Refund Policy | Bongoboti",
    description: DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot:
      "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
  alternates: {
    canonical: RETURN_POLICY.policyUrl,
  },
};

/**
 * The public return and refund policy.
 *
 * Every statement is either transcribed from the policy the business already
 * published or derived from `src/config/returnPolicy.ts`. Where that config
 * holds `null` — return shipping cost, exchanges, restocking fee, general
 * change-of-mind returns — this page says the rule is arranged with support
 * rather than inventing one. That wording is deliberate: it is what actually
 * happens today, and stating a figure would be a promise the business has not
 * made.
 *
 * All policy text is plain server-rendered markup. Nothing is behind a tab, an
 * accordion or a click, because Merchant Center reviewers and crawlers must be
 * able to read the whole policy from the HTML.
 */

const { defectiveReturns, refund, exclusions } = RETURN_POLICY;

const Section = ({
  id,
  english,
  bengali,
  children,
}: {
  id: string;
  english: string;
  bengali?: string;
  children: React.ReactNode;
}) => (
  <article
    id={id}
    className="scroll-mt-32 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
  >
    <h2 className="text-lg font-semibold text-gray-900 sm:text-xl">
      {english}
      {bengali ? (
        <span className="mt-0.5 block text-base font-normal text-gray-500">
          {bengali}
        </span>
      ) : null}
    </h2>
    <div className="mt-4 space-y-3 text-[15px] leading-7 text-gray-700">
      {children}
    </div>
  </article>
);

const ReturnAndRefundPage = async () => {
  // Email and WhatsApp: admin → Shop Settings.
  const contact = await getContactInfo();
  const whatsapp = whatsappHref(contact);
  const breadcrumbTrail = [
    { label: "Home", href: "/" },
    { label: "Return & Refund Policy", href: "/return-and-refund" },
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div className="px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="pt-4">
            <Breadcrumbs
              items={breadcrumbTrail.map((crumb, index) => ({
                ...crumb,
                current: index === breadcrumbTrail.length - 1,
              }))}
            />
          </div>

          {/* ── Summary ────────────────────────────────────────────────── */}
          <header className="mt-4 overflow-hidden rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-50 via-white to-orange-50 p-6 sm:p-8">
            <h1 className="text-2xl font-bold leading-tight text-gray-900 sm:text-3xl">
              Return &amp; Refund Policy
            </h1>
            <p className="mt-1 text-base text-gray-500">
              রিটার্ন ও রিফান্ড নীতিমালা
            </p>
            <p className="mt-4 text-[15px] leading-7 text-gray-700 sm:text-base">
              Bongoboti accepts returns for items that arrive{" "}
              <strong>damaged, defective or incorrect</strong>. Report the
              problem within{" "}
              <strong>
                {defectiveReturns.reportWindowDays} working days of delivery
              </strong>{" "}
              with photo or video evidence. Approved refunds are issued to your
              original payment method within {refund.processingDaysMin}–
              {refund.processingDaysMax} working days of the returned item being
              received and inspected.
            </p>
            <p className="mt-3 text-[15px] leading-7 text-gray-700 sm:text-base">
              Bongoboti-তে আপনার সন্তুষ্টিই আমাদের কাছে সবচেয়ে গুরুত্বপূর্ণ।
              আমরা শুধুমাত্র সেইসব পণ্যের ক্ষেত্রে রিটার্ন ও রিফান্ড গ্রহণ করি,
              যেগুলো ড্যামেজড, ডিফেক্টিভ বা ভুল পণ্য হিসেবে আপনার কাছে পৌঁছায়।
            </p>
          </header>

          <div className="mt-6 grid gap-5">
            {/* 1. Who can request */}
            <Section
              id="eligibility"
              english="Who can request a return"
              bengali="রিটার্নের জন্য যোগ্যতা"
            >
              <p>
                A return can be requested if the item you received is damaged,
                defective, or is not the item you ordered.
              </p>
              <p className="text-gray-500">
                শুধুমাত্র তখনই রিটার্ন গ্রহণ করা হবে যদি আপনি ড্যামেজড,
                ত্রুটিপূর্ণ বা ভুল পণ্য পেয়ে থাকেন।
              </p>
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4">
                <p className="text-sm font-semibold text-rose-900">
                  Change-of-mind returns
                </p>
                <p className="mt-1 text-sm leading-6 text-rose-800">
                  This policy does not currently cover returns simply because
                  you changed your mind. Colours can look slightly different on
                  different screens, so if you are unsure about a shade or
                  fabric before ordering, contact us first and we will help you
                  choose.
                </p>
              </div>
            </Section>

            {/* 2. Return window */}
            <Section
              id="window"
              english="Return window"
              bengali="রিটার্নের সময়সীমা"
            >
              <p>
                You must report the problem to us within{" "}
                <strong>
                  {defectiveReturns.reportWindowDays} working days of delivery
                </strong>
                , with clear photo or video evidence of the issue. Requests
                raised after this window cannot be processed.
              </p>
              <p className="text-gray-500">
                ডেলিভারির ৭ কার্যদিবসের মধ্যে আমাদের জানাতে হবে এবং সমস্যার
                স্পষ্ট প্রমাণ (ছবি বা ভিডিও) দিতে হবে।
              </p>
            </Section>

            {/* 3. Product condition */}
            <Section
              id="condition"
              english="Eligible product condition"
              bengali="পণ্যের অবস্থা"
            >
              <p>
                The saree must be returned <strong>unworn and unwashed</strong>,
                in its original packaging and with everything it came with.
              </p>
              <p>
                Sarees that have been worn, washed or altered, and sarees
                returned without their original packaging, are not eligible for
                a refund.
              </p>
              <p className="text-gray-500">
                পরা, ধোয়া, পরিবর্তিত বা মূল প্যাকেজিং ছাড়া শাড়ি রিফান্ডের
                জন্য গ্রহণযোগ্য হবে না।
              </p>
            </Section>

            {/* 4. How to request */}
            <Section
              id="how-to-request"
              english="How to request a return"
              bengali="কীভাবে রিটার্ন শুরু করবেন"
            >
              <ol className="list-decimal space-y-2 pl-5">
                <li>
                  Contact our customer support at{" "}
                  <a
                    className="font-medium text-primary underline underline-offset-2"
                    href={`mailto:${contact.email}`}
                  >
                    {contact.email}
                  </a>{" "}
                  or on WhatsApp at{" "}
                  <a
                    className="font-medium text-primary underline underline-offset-2"
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {contact.whatsappDisplay}
                  </a>
                  , with your order number and photo or video evidence of the
                  problem.
                </li>
                <li>
                  Our team reviews the request, confirms whether it is eligible,
                  and explains the return steps to you.
                </li>
                <li>
                  Once approved, send the item back in its original condition
                  and packaging, following the instructions our team gives you.
                </li>
              </ol>
            </Section>

            {/* 5. Return method */}
            <Section
              id="return-method"
              english="How to send the product back"
              bengali="পণ্য ফেরত পাঠানোর পদ্ধতি"
            >
              <p>
                Returns are sent back by courier or post{" "}
                <strong>after your request has been approved</strong>. Do not
                ship an item back before approval — unapproved returns cannot be
                processed.
              </p>
              <p>
                Our support team confirms the return address and the
                arrangements for sending the item back when they approve your
                request.
              </p>
            </Section>

            {/* 6. Return shipping cost */}
            <Section
              id="return-shipping"
              english="Return shipping cost"
              bengali="রিটার্ন শিপিং খরচ"
            >
              <p>
                Return shipping is arranged with our support team at the point
                your return is approved. Please confirm who arranges and pays
                for the return shipment with the team before sending an item
                back, so there is no misunderstanding.
              </p>
            </Section>

            {/* 7. Refund process */}
            <Section
              id="refund-process"
              english="Refund process"
              bengali="রিফান্ড প্রক্রিয়া"
            >
              <ol className="list-decimal space-y-2 pl-5">
                <li>You submit a return request with evidence.</li>
                <li>We review it and confirm whether it is approved.</li>
                <li>You send the item back.</li>
                <li>We receive and inspect the returned item.</li>
                <li>
                  We tell you whether the refund is approved after inspection.
                </li>
                <li>
                  Approved refunds are issued to your{" "}
                  <strong>original payment method</strong>.
                </li>
              </ol>
              <p className="text-gray-500">
                আমরা রিটার্নকৃত পণ্যটি গ্রহণ ও পরীক্ষা করার পর আপনার রিফান্ড
                অনুমোদনের অবস্থা জানাবো।
              </p>
            </Section>

            {/* 8. Refund timeline */}
            <Section
              id="refund-timeline"
              english="Refund timeline"
              bengali="রিফান্ডের সময়"
            >
              <p>
                Once approved, refunds are processed within{" "}
                <strong>
                  {refund.processingDaysMin}–{refund.processingDaysMax} working
                  days
                </strong>
                . The time it then takes to appear in your account depends on
                your bank or payment provider, which is outside our control.
              </p>
              <p className="text-gray-500">
                অনুমোদিত হলে ৭-১০ কর্মদিবসের মধ্যে আপনার মূল পেমেন্ট মেথডে
                রিফান্ড প্রক্রিয়া সম্পন্ন করা হবে।
              </p>
            </Section>

            {/* 9. Exchanges */}
            <Section id="exchanges" english="Exchanges" bengali="এক্সচেঞ্জ">
              <p>
                This policy sets out refunds for damaged, defective or incorrect
                items. If you would prefer a replacement instead of a refund,
                raise it with support when you report the problem and they will
                confirm whether that is possible for your order.
              </p>
            </Section>

            {/* 10. Non-returnable */}
            <Section
              id="non-returnable"
              english="Non-returnable products"
              bengali="যেসব পণ্য ফেরতযোগ্য নয়"
            >
              <ul className="list-disc space-y-2 pl-5">
                <li>Sarees that have been worn, washed or altered.</li>
                <li>Products returned without their original packaging.</li>
                {exclusions.saleItemsRefundable ? null : (
                  <li>
                    Products bought under a sale, discount or final-sale
                    campaign — see below.
                  </li>
                )}
              </ul>
            </Section>

            {/* 11. Sale items */}
            <Section
              id="sale-items"
              english="Sale and discounted products"
              bengali="সেল ও ডিসকাউন্ট পণ্য"
            >
              <p>
                Products purchased under sale, discount or final-sale campaigns
                are <strong>not refundable</strong>, unless there is a verified
                quality or delivery issue with the item.
              </p>
              <p className="text-gray-500">
                সেল, ডিসকাউন্ট বা ফাইনাল সেল হিসেবে কেনা পণ্য রিফান্ডযোগ্য নয়।
              </p>
            </Section>

            {/* 12. Damaged on arrival */}
            <Section
              id="damaged-on-arrival"
              english="If your parcel arrives damaged"
              bengali="প্যাকেজ ড্যামেজড হলে"
            >
              <p>
                Photograph or film the parcel and the product straight away,
                before opening any further, and contact support within 24 hours
                of delivery. Our team will investigate and guide you through the
                next steps.
              </p>
            </Section>

            {/* 13. Contact */}
            <Section
              id="contact"
              english="Contact us about a return"
              bengali="যোগাযোগ"
            >
              <p>
                Email{" "}
                <a
                  className="font-medium text-primary underline underline-offset-2"
                  href={`mailto:${contact.email}`}
                >
                  {contact.email}
                </a>{" "}
                or message us on WhatsApp at{" "}
                <a
                  className="font-medium text-primary underline underline-offset-2"
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {contact.whatsappDisplay}
                </a>
                . Please include your order number.
              </p>
              <p>
                You can also use our{" "}
                <Link
                  className="font-medium text-primary underline underline-offset-2"
                  href="/contact-us"
                >
                  contact page
                </Link>
                , or read the{" "}
                <Link
                  className="font-medium text-primary underline underline-offset-2"
                  href="/shipping-and-delivery"
                >
                  shipping and delivery policy
                </Link>
                .
              </p>
            </Section>
          </div>
        </div>
      </div>
    </ShopLayout>
  );
};

export default ReturnAndRefundPage;
