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

const TaxonomyFaq = ({
  title,
  items,
  schemaId,
}: {
  title: string;
  items: FaqItem[];
  schemaId: string;
}) => {
  if (!items.length) return null;
  return (
    <section className="mt-8 border-t border-gray-200 pt-6" aria-label={title}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema(items, schemaId)),
        }}
      />
      <h2 className="mb-3 text-base font-semibold text-gray-900 md:text-lg">
        {title}
      </h2>
      <div className="flex flex-col divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
        {items.map((item) => (
          <details key={item.q} className="group px-4 py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-gray-900 md:text-base">
              {item.q}
              <span
                aria-hidden
                className="text-lg leading-none text-[#8a1538] transition group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="m-0 mt-2 text-sm leading-relaxed text-gray-600">
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
};

export default TaxonomyFaq;
