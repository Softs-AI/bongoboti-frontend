"use client";

import Lively from "@/Components/ReusableComponents/Lively";
import { releaseVideo, shouldHoldVideos } from "@/Components/utils/videoCare";
import { Cormorant_Garamond } from "next/font/google";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import styles from "./FilmBanner.module.css";

/** Flowing italic for the titles on film, close to the logo's lettering. */
const filmFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: "500",
  style: "italic",
  display: "swap",
});

interface Props {
  /**
   * The film's files are `public/video/<film>.<webm|mp4|webp>`, where `*` in
   * the name stands for the cut: `desktop` or `mobile`.
   * They are cached for a year (next.config.js), so a new cut needs a new
   * version number in its name.
   */
  film: string;
  /** Describes the still shown before the film starts. */
  alt: string;
  title: string;
  /** The frame's shape, and how the film sits in it from `sm` up. */
  frameClass: string;
  filmClass?: string;
  /**
   * First thing on the page: its still loads at once, and it runs up behind
   * the header, which stays clear until the page scrolls (globals.css).
   */
  priority?: boolean;
}

/** Below this the upright cut is used; matches Tailwind's `sm`. */
const PHONE = "(max-width: 639px)";

const AV1 = 'video/webm; codecs="av01.0.08M.10"';

/** How long a hidden tab keeps its film loaded, in milliseconds. */
const HIDDEN_FOR = 30_000;

/**
 * Whether the device plays the AV1 cut without wearing itself out. That file is
 * the smaller one, but many phones can only decode it on the processor, while
 * every device has a chip for the MP4. Browsers that cannot tell get the AV1.
 */
const playsAv1Easily = async () => {
  try {
    const { supported, powerEfficient } =
      await navigator.mediaCapabilities.decodingInfo({
        type: "file",
        video: {
          contentType: AV1,
          width: 1920,
          height: 864,
          bitrate: 820_000,
          framerate: 25,
        },
      });
    return supported && powerEfficient;
  } catch {
    return true;
  }
};

/**
 * A silent, looping, full-width film with a title on it.
 *
 * The page never waits for it. What arrives first is a still of the film's
 * opening frame; the film itself is only requested once the page has finished
 * loading and it is close to the screen, and not at all on a slow or
 * data-saving connection or for visitors who prefer reduced motion: they keep
 * the still. It rests while it is out of view or the tab is hidden, and is let
 * go, with the memory it holds, once it has left the screen or the tab stays
 * hidden; the browser's cache brings it back.
 */
const FilmBanner = ({
  film,
  alt,
  title,
  frameClass,
  filmClass = "",
  priority = false,
}: Props) => {
  const file = (cut: "desktop" | "mobile", type: "webm" | "mp4" | "webp") =>
    `/video/${film.replace("*", cut)}.${type}`;
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  /** Which cut to load; null until the film is wanted. */
  const [shape, setShape] = useState<"desktop" | "mobile" | null>(null);
  const [isAv1, setIsAv1] = useState(true);
  const [hasFrames, setHasFrames] = useState(false);

  useEffect(() => {
    if (shouldHoldVideos()) return;
    const section = sectionRef.current;
    if (!section) return;
    let isNear = false;
    let timer: number | undefined;
    const load = async () => {
      const easily = await playsAv1Easily();
      // It may have been scrolled past, or the page left, in the meantime.
      if (!isNear || document.hidden) return;
      setIsAv1(easily);
      setShape(window.matchMedia(PHONE).matches ? "mobile" : "desktop");
    };
    const letGo = () => {
      setShape(null);
      setHasFrames(false);
    };
    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        isNear = true;
        load();
      },
      { rootMargin: "100px" },
    );
    // A little further out, so that a small scroll does not swap back and forth.
    const away = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) return;
        isNear = false;
        letGo();
      },
      { rootMargin: "200px" },
    );
    const onVisibility = () => {
      window.clearTimeout(timer);
      if (document.hidden) timer = window.setTimeout(letGo, HIDDEN_FOR);
      else if (isNear) load();
    };
    const start = () => {
      timer = window.setTimeout(() => {
        nearby.observe(section);
        away.observe(section);
        document.addEventListener("visibilitychange", onVisibility);
      }, 300);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", start);
      document.removeEventListener("visibilitychange", onVisibility);
      isNear = false;
      nearby.disconnect();
      away.disconnect();
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!shape || !video) return;
    // React does not write the `muted` attribute browsers check for autoplay.
    video.muted = true;
    let isSeen = false;
    const update = () => {
      if (isSeen && !document.hidden) video.play().catch(() => {});
      else video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      isSeen = entry.isIntersecting;
      update();
    });
    observer.observe(video);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      releaseVideo(video);
    };
  }, [shape]);

  return (
    <section
      ref={sectionRef}
      aria-label={title}
      data-under-header={priority || undefined}
      className={`relative w-full overflow-hidden bg-[#2b0814] ${styles.banner} ${
        priority ? `-mt-16 lg:-mt-20 ${styles.opening}` : ""
      } ${frameClass}`}
    >
      <div className={`absolute inset-0 ${styles.shaded}`}>
        <picture>
          <source media={PHONE} srcSet={file("mobile", "webp")} />
          <img
            src={file("desktop", "webp")}
            alt={alt}
            fetchPriority={priority ? "high" : "auto"}
            loading={priority ? "eager" : "lazy"}
            className={`absolute inset-0 h-full w-full object-cover ${filmClass}`}
          />
        </picture>
        {shape ? (
          <video
            key={shape}
            ref={videoRef}
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden
            tabIndex={-1}
            onPlaying={() => setHasFrames(true)}
            className={`absolute inset-0 h-full w-full object-cover ${filmClass} ${
              hasFrames ? "" : "opacity-0"
            }`}
          >
            {isAv1 ? <source src={file(shape, "webm")} type={AV1} /> : null}
            <source src={file(shape, "mp4")} type="video/mp4" />
          </video>
        ) : null}
      </div>

      {/* The hero fills the screen, but the offer bar can push its foot below
          it (and a phone has the menu bar there): its title stands higher. */}
      <Lively
        className={`absolute inset-x-0 bottom-0 flex flex-col items-center px-4 text-center ${
          priority ? "pb-52 md:pb-28" : "pb-28 sm:pb-12 lg:pb-14"
        }`}
      >
        <h2
          className={`${filmFont.className} m-0 text-[clamp(42px,12vw,80px)] leading-none tracking-[-0.015em] text-white [text-wrap:balance] lg:text-[clamp(80px,8.4vw,150px)]`}
        >
          {title.split(" ").map((word, i) => (
            <span key={i}>
              {i ? " " : ""}
              <span
                className={styles.word}
                style={{ "--i": i } as CSSProperties}
              >
                {word}
              </span>
            </span>
          ))}
        </h2>
        <div
          aria-hidden
          className={`${styles.drawn} mt-4 w-56 sm:mt-5 sm:w-80 lg:mt-7 lg:w-[34vw]`}
        >
          <div className={styles.thread} />
        </div>
      </Lively>
    </section>
  );
};

export default FilmBanner;
