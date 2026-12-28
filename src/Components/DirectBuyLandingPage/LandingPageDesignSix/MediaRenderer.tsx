"use client";

import RestingVideo from "@/Components/ReusableComponents/RestingVideo/RestingVideo";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import Image from "next/image";
import { useState } from "react";
import { FaPlay } from "react-icons/fa";
import { cn } from "./utils/cn";
import { getYouTubeEmbedInfo } from "./utils/youtube";

export interface MediaRendererProps {
  /** Highest priority: rendered as an embedded YouTube player when present. */
  youtubeUrl?: string | null;
  /** Fallback when there's no YouTube URL: rendered as an HTML5 <video>. */
  videoUrl?: string | null;
  /** Minimum requirement: rendered as a responsive <Image>. */
  imageUrl?: string | null;
  /** Required for accessibility: describes the media for screen readers. */
  alt: string;
  /** Marks the image as LCP for above-the-fold hero usage. */
  priority?: boolean;
  className?: string;
}

/**
 * Renders exactly one media type per the priority contract:
 * YouTube > direct video > product image. Each tier is mutually
 * exclusive — as soon as one resolves, the rest are ignored.
 */
const MediaRenderer = ({
  youtubeUrl,
  videoUrl,
  imageUrl,
  alt,
  priority,
  className,
}: MediaRendererProps) => {
  const youtube = getYouTubeEmbedInfo(youtubeUrl);

  if (youtube) {
    return <YouTubeFacade info={youtube} title={alt} className={className} />;
  }

  if (videoUrl) {
    return (
      <div
        className={cn(
          "relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-xl shadow-black/10 dark:shadow-black/40",
          className,
        )}
      >
        <RestingVideo
          key={videoUrl}
          src={generateProductImage(videoUrl)}
          className="h-full w-full object-cover"
          controls
          muted
          loop
          playsInline
          aria-label={alt}
        >
          Your browser doesn&apos;t support embedded video.
        </RestingVideo>
      </div>
    );
  }

  if (imageUrl) {
    return (
      <div
        className={cn(
          "relative aspect-video w-full overflow-hidden rounded-2xl bg-gray-100 shadow-xl shadow-black/10 dark:bg-gray-900 dark:shadow-black/40",
          className,
        )}
      >
        <Image
          src={generateProductImage(imageUrl)}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 640px, 100vw"
          className="object-cover"
          priority={priority}
        />
      </div>
    );
  }

  return null;
};

export default MediaRenderer;

interface YouTubeFacadeProps {
  info: { id: string; embedUrl: string; thumbnailUrl: string };
  title: string;
  className?: string;
}

/**
 * Click-to-load facade: ships only a thumbnail + play button until the
 * user interacts, avoiding YouTube's ~1MB iframe bundle on initial paint.
 */
const YouTubeFacade = ({ info, title, className }: YouTubeFacadeProps) => {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div
      className={cn(
        "relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-xl shadow-black/10 dark:shadow-black/40",
        className,
      )}
    >
      {isPlaying ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`${info.embedUrl}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setIsPlaying(true)}
          className="group absolute inset-0 h-full w-full cursor-pointer"
          aria-label={`Play video: ${title}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={info.thumbnailUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/30" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-indigo-600 shadow-lg transition-transform duration-300 group-hover:scale-110 sm:h-20 sm:w-20">
              <FaPlay className="ml-1 text-xl sm:text-2xl" />
            </span>
          </span>
        </button>
      )}
    </div>
  );
};
