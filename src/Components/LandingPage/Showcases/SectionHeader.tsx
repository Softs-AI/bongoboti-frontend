import { CSSProperties } from "react";
import { RingLink } from "./shared";
import { titleClass } from "./titleClass";

/**
 * The head of a homepage section: title, a gold thread, and a link at the end
 * of it, with an optional line of text underneath.
 */
const SectionHeader = ({
  id,
  title,
  titleClassName = "",
  titleStyle,
  text,
  textClassName = "",
  link,
}: {
  id?: string;
  title: string;
  titleClassName?: string;
  titleStyle?: CSSProperties;
  text?: string;
  textClassName?: string;
  /** On a phone `short` keeps only the arrow and `wideOnly` drops the link. */
  link?: { href: string; label: string; short?: boolean; wideOnly?: boolean };
}) => (
  <div>
    <div className="flex min-h-[44px] items-center gap-4 lg:gap-8">
      <h2
        id={id}
        className={`${titleClass} shrink-0 text-[#5f0e27] ${titleClassName}`}
        style={titleStyle}
      >
        {title}
      </h2>
      <span
        aria-hidden
        className="mt-1.5 h-[2px] flex-1 bg-[linear-gradient(to_right,#c9973f,#f3d9a4)]"
      />
      {link ? (
        <RingLink
          href={link.href}
          className={`relative shrink-0 ${link.wideOnly ? "max-sm:hidden" : ""}`}
        >
          <span className={link.short ? "max-sm:sr-only" : ""}>
            {link.label}
          </span>
        </RingLink>
      ) : null}
    </div>
    {text ? (
      <p
        className={`m-0 mt-1.5 max-w-[40em] text-base leading-relaxed text-[#4a3d41] lg:mt-2 lg:text-lg ${textClassName}`}
      >
        {text}
      </p>
    ) : null}
  </div>
);

export default SectionHeader;
