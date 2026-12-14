"use client";
import { OfferCountdownBar } from "@/Components/ReusableComponents/OfferPrice/OfferCountdown";
import { ReactNode, useEffect, useRef, useState } from "react";

/** Scroll this far (px) in one direction before the header reacts. */
const SCROLL_THRESHOLD = 8;

interface Props {
  /** Strip above the main bar (upper navbar). */
  top?: ReactNode;
  /** The main bar; always visible. */
  main: ReactNode;
  /** Bar below the main one (category chips). */
  lower?: ReactNode;
  /** Show the offer countdown above everything. */
  showOfferCountdown?: boolean;
  zIndex?: number;
  /**
   * Space reserved before the header has been measured, so the first paint
   * doesn't jump. Tailwind height classes.
   */
  initialSpacerClassName?: string;
}

/**
 * Site header, fixed to the top. Scrolling down tucks away the top strip and
 * the lower bar so only the main bar stays; scrolling up brings them back.
 *
 * A spacer the header's full height sits in the page flow, so collapsing
 * never shifts the content. The header moves by changing `top`, not by a
 * transform, because the main bar contains `position: fixed` children (the
 * mobile bottom bar) that a transformed ancestor would pin to itself.
 */
const SiteHeader = ({
  top,
  main,
  lower,
  showOfferCountdown = true,
  zIndex = 99,
  initialSpacerClassName = "h-[135px]",
}: Props) => {
  const headerRef = useRef<HTMLElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const [headerHeight, setHeaderHeight] = useState<number | null>(null);
  const [topHeight, setTopHeight] = useState(0);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Track heights: the countdown bar can appear or be closed at any time.
  useEffect(() => {
    const header = headerRef.current;
    const topSection = topRef.current;
    if (!header) return;
    const measure = () => {
      setHeaderHeight(header.offsetHeight);
      setTopHeight(topSection?.offsetHeight ?? 0);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    if (topSection) observer.observe(topSection);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY;
      const header = headerRef.current;

      if (y <= (headerHeight ?? 0)) {
        // Near the top of the page: always show everything.
        setIsCollapsed(false);
        lastY = y;
      } else if (delta > SCROLL_THRESHOLD) {
        // Don't pull a menu out from under the pointer or keyboard.
        if (!header?.matches(":hover, :focus-within")) setIsCollapsed(true);
        lastY = y;
      } else if (delta < -SCROLL_THRESHOLD) {
        setIsCollapsed(false);
        lastY = y;
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [headerHeight]);

  return (
    <>
      <header
        ref={headerRef}
        onFocus={() => setIsCollapsed(false)}
        // Click-through itself: once the lower bar slides away, its empty
        // slot mustn't block the page underneath.
        className="pointer-events-none fixed inset-x-0 transition-[top] duration-300 ease-out motion-reduce:transition-none"
        style={{ zIndex, top: isCollapsed ? -topHeight : 0 }}
      >
        <div
          ref={topRef}
          aria-hidden={isCollapsed || undefined}
          className="pointer-events-auto"
        >
          {showOfferCountdown && <OfferCountdownBar />}
          {top}
        </div>

        <div
          className={`pointer-events-auto relative z-20 bg-white transition-shadow duration-300 ${
            isCollapsed ? "shadow-[0_6px_20px_-12px_rgba(0,0,0,0.35)]" : ""
          }`}
        >
          {main}
        </div>

        {lower && (
          <div
            aria-hidden={isCollapsed || undefined}
            className={`relative z-10 transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none ${
              // No transform at all while shown: a transform would trap any
              // fixed-position menu inside this bar.
              isCollapsed
                ? "pointer-events-none -translate-y-full opacity-0"
                : "pointer-events-auto"
            }`}
          >
            {lower}
          </div>
        )}
      </header>

      <div
        aria-hidden
        className={headerHeight === null ? initialSpacerClassName : ""}
        style={headerHeight === null ? undefined : { height: headerHeight }}
      />
    </>
  );
};

export default SiteHeader;
