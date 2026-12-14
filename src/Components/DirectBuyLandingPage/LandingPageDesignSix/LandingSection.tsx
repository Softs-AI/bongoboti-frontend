import { WhyBest } from "@/Types/landingPageProductType";
import { FaCheckCircle } from "react-icons/fa";
import MediaRenderer from "./MediaRenderer";
import { cn } from "./utils/cn";

export interface LandingSectionProps {
  section: WhyBest;
  index: number;
  onCtaClick?: () => void;
  ctaLabel?: string;
}

/**
 * Renders a single entry from `productDetails.sections` as an
 * alternating media + copy block. Sections without an image collapse
 * to a centered, text-only layout instead of leaving a blank column.
 */
const LandingSection = ({
  section,
  index,
  onCtaClick,
  ctaLabel = "Order Now",
}: LandingSectionProps) => {
  if (!section?.title) return null;

  const hasImage = Boolean(section.image);
  const isReversed = index % 2 === 1;
  const headingId = `landing-section-${section._id}`;

  return (
    <section
      aria-labelledby={headingId}
      className="py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div
          className={cn(
            "flex flex-col items-center gap-10 lg:gap-16",
            hasImage && "lg:flex-row",
            hasImage && isReversed && "lg:flex-row-reverse",
          )}
        >
          {hasImage && (
            <div className="w-full lg:w-1/2">
              <MediaRenderer imageUrl={section.image} alt={section.title} />
            </div>
          )}

          <div
            className={cn(
              "w-full text-center",
              hasImage
                ? "lg:w-1/2 lg:text-left"
                : "mx-auto max-w-3xl",
            )}
          >
            <h2
              id={headingId}
              className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl lg:text-4xl dark:text-white"
            >
              {section.title}
            </h2>

            {section.options?.length ? (
              <ul className="mt-6 space-y-4 text-left">
                {section.options.map((option) => (
                  <li key={option} className="flex items-start gap-3">
                    <FaCheckCircle
                      className="mt-1 h-4 w-4 flex-shrink-0 text-indigo-600 dark:text-indigo-400"
                      aria-hidden="true"
                    />
                    <span className="text-base text-gray-600 sm:text-lg dark:text-gray-300">
                      {option}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}

            {onCtaClick && (
              <div className={cn("mt-8", !hasImage && "flex justify-center")}>
                <button
                  type="button"
                  onClick={onCtaClick}
                  className="inline-flex items-center justify-center rounded-full bg-gray-900 px-7 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                >
                  {ctaLabel}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default LandingSection;
