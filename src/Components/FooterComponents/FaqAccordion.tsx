import { FiChevronDown } from "react-icons/fi";

/**
 * A disclosure built on native `<details>`, rendered on the server.
 *
 * The accordion this replaces was a client component that rendered
 * `{isOpen && <p>{answer}</p>}` — so a closed question had no answer in the
 * HTML at all. Every answer on the FAQ page existed only inside the FAQPage
 * JSON-LD; the page a crawler or an answer engine actually read contained
 * twelve questions and nothing else.
 *
 * `<details>` costs no JavaScript, opens and closes without hydration, is
 * keyboard operable and screen-reader announced for free, and — the point —
 * keeps the answer in the markup whether it is open or shut.
 */

interface Props {
  question: string;
  answer: React.ReactNode;
  /** Opened on load. Used for the first entry in each group so the page never
   * reads as a wall of closed rows. */
  defaultOpen?: boolean;
}

const FaqAccordion = ({ question, answer, defaultOpen = false }: Props) => (
  <details
    open={defaultOpen}
    className="group border-b border-[#e8d3d8] last:border-b-0 [&_summary::-webkit-details-marker]:hidden"
  >
    <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
      <h3 className="text-[15px] font-semibold leading-6 text-gray-900 md:text-base">
        {question}
      </h3>
      <span
        aria-hidden="true"
        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f5e5e9] text-primary transition-transform duration-200 group-open:rotate-180"
      >
        <FiChevronDown className="text-sm" />
      </span>
    </summary>
    <div className="pb-5 pr-10 text-[15px] leading-7 text-gray-600">
      {answer}
    </div>
  </details>
);

export default FaqAccordion;
