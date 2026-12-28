"use client";

import { releaseVideo, shouldHoldVideos } from "@/Components/utils/videoCare";
import { useEffect, useRef, type VideoHTMLAttributes } from "react";

interface Props extends Omit<
  VideoHTMLAttributes<HTMLVideoElement>,
  "src" | "autoPlay"
> {
  src: string;
  /**
   * `page`: starts by itself once seen, unless the visitor saves data or
   * prefers reduced motion. `visitor`: they asked for it, so it always starts.
   * Without it the video waits for its play button.
   */
  startedBy?: "page" | "visitor";
}

/**
 * A `<video>` that costs nothing while nobody sees it. It is requested when it
 * comes within a screen of the view, pauses while it is out of view or the tab
 * is hidden, carries on where it was when it is seen again, and gives its
 * memory back once it is far away. The browser's cache brings the file back.
 */
const RestingVideo = ({
  src,
  startedBy,
  preload = "metadata",
  ...rest
}: Props) => {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let isLoaded = false;
    let isSeen = false;
    /** To be started when it is next seen. */
    let isDue =
      startedBy === "visitor" || (startedBy === "page" && !shouldHoldVideos());
    let position = 0;

    const load = () => {
      if (isLoaded) return;
      isLoaded = true;
      video.src = src;
      if (position) video.currentTime = position;
    };
    const pause = () => {
      // In a floating window it is still being watched.
      if (video.paused || document.pictureInPictureElement === video) return;
      isDue = true;
      video.pause();
    };
    const play = () => {
      if (!isDue || !isSeen || document.hidden) return;
      isDue = false;
      load();
      // Browsers may refuse sound without a click; the controls stay.
      video.play().catch(() => {});
    };

    const seen = new IntersectionObserver(([entry]) => {
      isSeen = entry.isIntersecting;
      if (isSeen) play();
      else pause();
    });
    const around = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) return load();
        if (!isLoaded || document.pictureInPictureElement === video) return;
        pause();
        position = video.currentTime;
        isLoaded = false;
        releaseVideo(video);
      },
      { rootMargin: "100%" },
    );
    const onVisibility = () => (document.hidden ? pause() : play());

    around.observe(video);
    seen.observe(video);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      around.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      releaseVideo(video);
    };
  }, [src, startedBy]);

  return <video {...rest} ref={ref} preload={preload} />;
};

export default RestingVideo;
