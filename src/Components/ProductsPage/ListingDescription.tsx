"use client";

import { displayFont } from "@/utils/displayFont";
import { type CSSProperties, useEffect, useRef, useState } from "react";

/**
 * The long, admin-written description under a brand / category listing,
 * laid out as a readable article card. Long copy starts collapsed behind a
 * fade with "Read more": the full text is always in the HTML (crawlers see all
 * of it), it is only clipped visually.
 */

const COLLAPSED_HEIGHT = 420;

/** A line or two of plain text: no article to lay out. */
const isShort = (html: string) =>
  !/<(h\d|ul|ol|table|img|a|blockquote)[\s>]/i.test(html) &&
  html.replace(/<[^>]*>/g, "").trim().length <= 240;

const ListingDescription = ({ html }: { html: string }) => {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [isLong, setIsLong] = useState(true);

  useEffect(() => {
    const el = bodyRef.current;
    if (el) setIsLong(el.scrollHeight > COLLAPSED_HEIGHT + 80);
  }, [html]);

  if (isShort(html)) {
    return (
      <div
        className={`${displayFont.className} mt-4 max-w-[34em] border-0 border-l-[3px] border-solid border-[#d9b26a] py-1 pl-5 text-[21px] leading-snug text-[#5f0e27] [text-wrap:pretty] lg:mt-8 lg:pl-8 lg:text-[clamp(26px,2vw,34px)] [&_*]:!m-0 [&_*]:![font:inherit]`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  const clipped = isLong && !expanded;

  return (
    <section
      className="mt-8 overflow-hidden rounded-2xl bg-[#fbf4f5]"
      style={
        { "--heading-font": displayFont.style.fontFamily } as CSSProperties
      }
    >
      <div className="relative">
        <div
          ref={bodyRef}
          className="listing-description mx-auto px-5 py-8 md:px-10 md:py-12"
          style={
            clipped
              ? { maxHeight: COLLAPSED_HEIGHT, overflow: "hidden" }
              : undefined
          }
          dangerouslySetInnerHTML={{ __html: html }}
        />
        {clipped ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#fbf4f5] via-[#fbf4f5]/90 to-transparent"
          />
        ) : null}
      </div>
      {isLong ? (
        <div className="flex justify-center px-5 pb-8 pt-2">
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            className="more-link"
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        </div>
      ) : null}
    </section>
  );
};

export default ListingDescription;
