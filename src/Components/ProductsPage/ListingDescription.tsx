"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The long, admin-written description under a brand / category listing,
 * laid out as a readable article card. Long copy starts collapsed behind a
 * fade with "Read more": the full text is always in the HTML (crawlers see all
 * of it), it is only clipped visually.
 */

const COLLAPSED_HEIGHT = 420;

const ListingDescription = ({ html }: { html: string }) => {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [isLong, setIsLong] = useState(true);

  useEffect(() => {
    const el = bodyRef.current;
    if (el) setIsLong(el.scrollHeight > COLLAPSED_HEIGHT + 80);
  }, [html]);

  const clipped = isLong && !expanded;

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-[#eddadf] bg-white shadow-sm">
      <div className="relative">
        <div
          ref={bodyRef}
          className="listing-description px-5 py-6 md:px-10 md:py-8"
          style={clipped ? { maxHeight: COLLAPSED_HEIGHT, overflow: "hidden" } : undefined}
          dangerouslySetInnerHTML={{ __html: html }}
        />
        {clipped ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white via-white/90 to-transparent"
          />
        ) : null}
      </div>
      {isLong ? (
        <div className="flex justify-center border-t border-[#eddadf] bg-[#faf3f5] px-5 py-3">
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            className="rounded-full border border-[#8a1538] px-5 py-1.5 text-sm font-semibold text-[#8a1538] transition hover:bg-[#8a1538] hover:text-white"
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        </div>
      ) : null}
    </section>
  );
};

export default ListingDescription;
