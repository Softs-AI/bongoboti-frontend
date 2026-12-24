import type { ReactNode } from "react";
import { displayFont } from "@/utils/displayFont";
import TaxonomyHeading from "./TaxonomyHeading";

/**
 * A visible FAQ plus its FAQPage schema, from the same list, so the structured
 * data never describes questions the visitor can't see (Google treats that as
 * a guideline violation; the old brand/category FAQ schema had no visible
 * counterpart).
 */

export type FaqItem = { q: string; a: string };

export const faqSchema = (items: FaqItem[], id: string) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": id,
  mainEntity: items.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
});

/** The panel itself, for a page that publishes its own schema. */
export const FaqPanel = ({
  title,
  items,
  // Outer margins and inner height; the default suits the listing pages.
  className = "mb-4 mt-10 py-8 lg:mb-6 lg:mt-16 lg:py-14",
}: {
  className?: string;
  title: string;
  items: { q: string; a: ReactNode }[];
}) => {
  if (!items.length) return null;
  return (
    <section
      className={`grid gap-x-16 gap-y-4 rounded-2xl bg-[#fbf4f5] px-5 sm:px-8 lg:grid-cols-[4fr_7fr] lg:px-14 ${className}`}
      aria-label={title}
    >
      <TaxonomyHeading thread={false}>{title}</TaxonomyHeading>
      <div>
        {items.map((item, index) => (
          <details
            key={item.q}
            // The first answer shows at once, so the panel never looks empty.
            open={index === 0}
            className="group border-0 border-b border-solid border-[#e6cfa3] py-4 first:pt-0 last:border-b-0 last:pb-0 lg:py-6"
          >
            <summary
              className={`${displayFont.className} flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-5 rounded-lg text-[19px] font-medium leading-snug text-[#2b1016] transition-colors hover:text-[#8a1538] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a1538] lg:text-[23px] [&::-webkit-details-marker]:hidden`}
            >
              {item.q}
              <span
                aria-hidden
                className="relative h-10 w-10 shrink-0 rounded-full border border-solid border-[#d9b26a] text-[#8a1538] transition-colors before:absolute before:left-1/2 before:top-1/2 before:h-[1.5px] before:w-3.5 before:-translate-x-1/2 before:-translate-y-1/2 before:bg-current before:content-[''] after:absolute after:left-1/2 after:top-1/2 after:h-3.5 after:w-[1.5px] after:-translate-x-1/2 after:-translate-y-1/2 after:bg-current after:transition-transform after:duration-300 after:content-[''] group-open:border-[#5f0e27] group-open:bg-[#5f0e27] group-open:text-[#f3d9a4] group-open:after:scale-y-0"
              />
            </summary>
            <p className="m-0 mt-2 max-w-[44em] pr-14 text-base leading-relaxed text-[#4a3d41] lg:text-lg">
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
};

const TaxonomyFaq = ({
  schemaId,
  ...panel
}: {
  title: string;
  items: FaqItem[];
  schemaId: string;
}) => {
  if (!panel.items.length) return null;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema(panel.items, schemaId)),
        }}
      />
      <FaqPanel {...panel} />
    </>
  );
};

export default TaxonomyFaq;
