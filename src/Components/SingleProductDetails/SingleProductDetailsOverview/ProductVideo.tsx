"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const ReactPlayer = dynamic(() => import("react-player/lazy"), { ssr: false });

/**
 * The product's video, from any site the player knows. The player is only
 * fetched once the video is near the screen, and rests while it is out of view
 * or the tab is hidden.
 */
const ProductVideo = ({ url }: { url: string }) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const [isNear, setIsNear] = useState(false);
  const [isSeen, setIsSeen] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  /** What the visitor last chose with the player's own controls. */
  const [isWanted, setIsWanted] = useState(false);
  const isResting = !isSeen || isTabHidden;

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsNear(true);
        nearby.disconnect();
      },
      { rootMargin: "300px" },
    );
    const seen = new IntersectionObserver(([entry]) =>
      setIsSeen(entry.isIntersecting),
    );
    const onVisibility = () => setIsTabHidden(document.hidden);
    nearby.observe(frame);
    seen.observe(frame);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      nearby.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      ref={frameRef}
      className="mx-auto mt-8 aspect-video max-w-[960px] overflow-hidden rounded-2xl bg-[#2b1016] lg:mt-10"
    >
      {isNear ? (
        <ReactPlayer
          className="react-player"
          url={url}
          width="100%"
          height="100%"
          controls
          playing={isWanted && !isResting}
          onPlay={() => setIsWanted(true)}
          onPause={() => {
            // A pause while it rests is ours, not the visitor's.
            if (!isResting) setIsWanted(false);
          }}
        />
      ) : null}
    </div>
  );
};

export default ProductVideo;
