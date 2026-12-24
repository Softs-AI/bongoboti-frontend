"use client";

import { useVoiceAudio } from "@/Components/utils/useVoiceAudio";
import { STOP_VOICEOVER_EVENT } from "@/Components/utils/orderErrorSound";
import { useEffect, useState } from "react";
import { displayFont } from "@/utils/displayFont";
import styles from "./PageVoiceOver.module.css";

interface Props {
  /** A file under `public/`, e.g. "/audio/order-success.mp3". */
  src: string;
  /**
   * Plays on its own only once per browser session for this key, so a reload
   * or coming back to the page does not repeat it. Leave out to play on every
   * visit. The button can always replay it.
   */
  onceKey?: string;
  /** What the button announces to screen readers. */
  label: string;
}

const PLAYED_PREFIX = "bongoboti:voiceover-played:";

const hasPlayed = (key?: string) => {
  if (!key) return false;
  try {
    return window.sessionStorage.getItem(PLAYED_PREFIX + key) === "1";
  } catch {
    return false;
  }
};

const markPlayed = (key?: string) => {
  if (!key) return;
  try {
    window.sessionStorage.setItem(PLAYED_PREFIX + key, "1");
  } catch {
    // Storage blocked — it may play again on a later visit, nothing worse.
  }
};

/**
 * A short voice clip that greets the visitor on a page, with a small speaker
 * button to stop or replay it.
 *
 * Built on `useVoiceAudio`, so it shares its mute preference:
 * someone who has silenced the site's voice is not talked to here either.
 *
 * Browsers refuse sound on arrival unless the visitor has already interacted
 * with the site in this tab. Reaching checkout by clicking through counts, but
 * a fresh load or reload does not — then the clip waits for the first tap or
 * key press on the page instead of failing silently.
 */
const PageVoiceOver = ({ src, onceKey, label }: Props) => {
  // Decided once, after mount, so SSR and the first client render agree.
  const [shouldAutoPlay, setShouldAutoPlay] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setShouldAutoPlay(!hasPlayed(onceKey));
    setReady(true);
  }, [onceKey]);

  const {
    isPlaying,
    isBlocked,
    isMuted,
    hasAudio,
    replay,
    toggle,
    toggleMute,
  } = useVoiceAudio(ready ? src : undefined, { autoPlay: shouldAutoPlay });

  useEffect(() => {
    if (isPlaying) markPlayed(onceKey);
  }, [isPlaying, onceKey]);

  // Another sound needs the floor (e.g. the order error message).
  useEffect(() => {
    if (!isPlaying) return;
    window.addEventListener(STOP_VOICEOVER_EVENT, toggle);
    return () => window.removeEventListener(STOP_VOICEOVER_EVENT, toggle);
  }, [isPlaying, toggle]);

  // Autoplay refused: start on the visitor's first interaction instead.
  useEffect(() => {
    if (!isBlocked || !shouldAutoPlay || isMuted) return;

    const options = { once: true, capture: true } as const;
    const start = () => {
      window.removeEventListener("pointerdown", start, options);
      window.removeEventListener("keydown", start, options);
      replay();
    };
    window.addEventListener("pointerdown", start, options);
    window.addEventListener("keydown", start, options);
    return () => {
      window.removeEventListener("pointerdown", start, options);
      window.removeEventListener("keydown", start, options);
    };
  }, [isBlocked, isMuted, replay, shouldAutoPlay]);

  if (!ready || !hasAudio) return null;

  return (
    <button
      type="button"
      onClick={isPlaying ? toggleMute : replay}
      aria-label={isPlaying ? `Mute ${label}` : `Play ${label}`}
      data-playing={isPlaying || undefined}
      className={`${styles.seal} fixed bottom-24 left-4 z-[90] flex h-12 min-w-[48px] items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a1538] md:bottom-6 md:h-14 md:min-w-[56px]`}
    >
      <span
        aria-hidden="true"
        className="-mx-px flex h-12 w-12 shrink-0 items-center justify-center md:h-14 md:w-14"
      >
        <span className={styles.coin}>
          {isPlaying ? (
            <>
              <span className={styles.bar} />
              <span className={styles.bar} />
              <span className={styles.bar} />
              <span className={styles.bar} />
            </>
          ) : (
            <svg
              viewBox="0 0 24 24"
              className="ml-[3px] h-4 w-4 md:h-[18px] md:w-[18px]"
              fill="currentColor"
            >
              <path d="M6 4.3v15.4c0 1.1 1.2 1.8 2.2 1.2l12.3-7.7c.9-.6.9-1.8 0-2.4L8.2 3.1C7.2 2.5 6 3.2 6 4.3Z" />
            </svg>
          )}
        </span>
      </span>
      <span aria-hidden="true" className={styles.word}>
        <span>
          <span
            className={`${displayFont.className} block pb-0.5 pl-1 pr-6 text-[17px] font-medium`}
          >
            {isPlaying ? "Mute" : "Listen"}
          </span>
        </span>
      </span>
    </button>
  );
};

export default PageVoiceOver;
