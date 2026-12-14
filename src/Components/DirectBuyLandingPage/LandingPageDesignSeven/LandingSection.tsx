import { WhyBest } from "@/Types/landingPageProductType";
import { FaCheck } from "react-icons/fa";
import MediaRenderer from "./MediaRenderer";
import { cn } from "./utils/cn";

export interface LandingSectionProps {
  section: WhyBest;
  index: number;
}

/**
 * Renders a single entry from `productDetails.sections` as an
 * alternating media + copy block. The CMS content itself decides
 * whether a given entry reads as "Benefits", "Ingredients",
 * "Features", or "Before & After" — this component stays content-
 * agnostic and just presents title/image/options consistently.
 */
const LandingSection = ({ section, index }: LandingSectionProps) => {
  if (!section?.title) return null;

  const hasImage = Boolean(section.image);
  const isReversed = index % 2 === 1;
  const isTinted = index % 2 === 0;
  const headingId = `landing-section-${section._id}`;

  return (
    <section
      aria-labelledby={headingId}
      className={cn("py-16 sm:py-20 lg:py-24", isTinted && "bg-[#faf1f3]")}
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
              <MediaRenderer
                imageUrl={section.image}
                alt={section.title}
                className="max-w-md mx-auto lg:max-w-none"
              />
            </div>
          )}

          <div
            className={cn(
              "w-full text-center",
              hasImage ? "lg:w-1/2 lg:text-left" : "mx-auto max-w-2xl",
            )}
          >
            <h2
              id={headingId}
              className="font-serif text-3xl tracking-tight text-[#241b1d] sm:text-4xl"
            >
              {section.title}
            </h2>

            {section.options?.length ? (
              <ul className="mt-7 space-y-4 text-left">
                {section.options.map((option) => (
                  <li key={option} className="flex items-start gap-3">
                    <span
                      className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[#f2dee3] text-[#941031]"
                      aria-hidden="true"
                    >
                      <FaCheck className="h-2.5 w-2.5" />
                    </span>
                    <span className="text-base leading-relaxed text-[#4d353b] sm:text-lg">
                      {option}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
};

export default LandingSection;
