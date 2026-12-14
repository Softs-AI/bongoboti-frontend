"use client";

import Image from "next/image";
import { useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

interface Props {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel: string;
  afterLabel: string;
  alt: string;
}

/**
 * Drag to compare. A transparent range input covers the frame, so mouse,
 * touch and keyboard all work without pointer bookkeeping; the before image
 * is clipped to the handle's position.
 */
const BeforeAfterSlider = ({
  beforeSrc,
  afterSrc,
  beforeLabel,
  afterLabel,
  alt,
}: Props) => {
  const [position, setPosition] = useState(50);

  return (
    <div className="relative mx-auto aspect-[4/3] w-full max-w-3xl select-none overflow-hidden rounded-3xl bg-gray-100 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)]">
      <Image
        src={afterSrc}
        alt={`${alt} — ${afterLabel}`}
        fill
        sizes="(min-width: 768px) 768px, 100vw"
        className="object-cover"
      />
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <Image
          src={beforeSrc}
          alt={`${alt} — ${beforeLabel}`}
          fill
          sizes="(min-width: 768px) 768px, 100vw"
          className="object-cover"
        />
      </div>

      <span className="absolute left-3 top-3 rounded-full bg-black/55 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
        {beforeLabel}
      </span>
      <span className="absolute right-3 top-3 rounded-full bg-[var(--lp-accent)] px-3 py-1 text-[11px] font-semibold text-white">
        {afterLabel}
      </span>

      {/* divider + handle */}
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/90 shadow-[0_0_10px_rgba(0,0,0,0.35)]"
        style={{ left: `${position}%` }}
      >
        <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-700 shadow-lg">
          <FiChevronLeft className="-mr-1 h-4 w-4" />
          <FiChevronRight className="-ml-1 h-4 w-4" />
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-label={`${beforeLabel} / ${afterLabel}`}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
};

export default BeforeAfterSlider;
