"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Shared "voice off" preference, also honoured by other site sounds. */
export const MUTE_STORAGE_KEY = "bongobotika-audio-muted";

interface Options {
  /** Start the clip on its own as soon as it changes. */
  autoPlay?: boolean;
  /** Fired when a clip reaches its end — used to hand over to the next step. */
  onEnded?: () => void;
}

/**
 * Drives a page voice-over from a single reused `<audio>` element.
 *
 * One element for the whole flow means starting the next step's clip
 * implicitly stops the previous one, and it keeps the "unlocked by a user
 * gesture" state browsers attach to an element — so once the customer has hit
 * play (or muted and unmuted) once, later steps autoplay without a prompt.
 */
export const useVoiceAudio = (
  src: string | undefined,
  { autoPlay = true, onEnded }: Options = {},
) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Held in a ref so a fresh inline callback does not resubscribe every render.
  const onEndedRef = useRef(onEnded);
  onEndedRef.current = onEnded;

  const [isPlaying, setIsPlaying] = useState(false);
  /** Autoplay was refused — the customer has to start it themselves. */
  const [isBlocked, setIsBlocked] = useState(false);
  /**
   * The clip could not be loaded — usually a recording that has not been added
   * yet. Controls hide rather than offering a button that can only fail.
   */
  const [isUnavailable, setIsUnavailable] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Read the stored preference after mount so SSR and the first client render
  // agree on `false`.
  useEffect(() => {
    try {
      setIsMuted(window.localStorage.getItem(MUTE_STORAGE_KEY) === "true");
    } catch {
      // Storage blocked (private mode, cookie settings) — sound stays on.
    }
  }, []);

  const getAudio = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!audioRef.current) {
      const audio = new Audio();
      audio.preload = "auto";
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  // Keep React state in step with the element, which can also pause or finish
  // on its own.
  useEffect(() => {
    const audio = getAudio();
    if (!audio) return;

    const onPlay = () => {
      setIsPlaying(true);
      setIsBlocked(false);
    };
    const onStop = () => setIsPlaying(false);
    const onEnd = () => {
      setIsPlaying(false);
      onEndedRef.current?.();
    };
    const onError = () => {
      setIsPlaying(false);
      setIsUnavailable(true);
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onStop);
    audio.addEventListener("ended", onEnd);
    audio.addEventListener("error", onError);
    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onStop);
      audio.removeEventListener("ended", onEnd);
      audio.removeEventListener("error", onError);
    };
  }, [getAudio]);

  // Stop everything when the component using this goes away, otherwise the
  // clip keeps talking over the rest of the site.
  useEffect(
    () => () => {
      audioRef.current?.pause();
      audioRef.current = null;
    },
    [],
  );

  const play = useCallback(
    (fromStart = false) => {
      const audio = getAudio();
      if (!audio || !src) return;

      if (audio.getAttribute("src") !== src) {
        audio.src = src;
      } else if (fromStart) {
        audio.currentTime = 0;
      }

      audio.play().catch((error: DOMException) => {
        setIsPlaying(false);
        // NotAllowedError is "no user gesture yet", which the Listen button
        // fixes. AbortError only says that it was paused before it began.
        // Anything else means the file itself will not play.
        if (error?.name === "NotAllowedError") setIsBlocked(true);
        else if (error?.name !== "AbortError") setIsUnavailable(true);
      });
    },
    [getAudio, src],
  );

  // A new step's clip replaces whatever is playing.
  useEffect(() => {
    const audio = getAudio();
    if (!audio) return;

    audio.pause();
    setIsPlaying(false);

    setIsUnavailable(false);

    if (!src) return;
    audio.src = src;
    audio.currentTime = 0;

    if (!autoPlay || isMuted) return;
    audio.play().catch((error: DOMException) => {
      if (error?.name === "NotAllowedError") setIsBlocked(true);
      else if (error?.name !== "AbortError") setIsUnavailable(true);
    });
    // `isMuted` is deliberately left out: toggling mute should not restart the
    // current clip, only decide whether the *next* one starts on its own.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, autoPlay, getAudio]);

  const setMuted = useCallback((next: boolean) => {
    setIsMuted(next);
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, String(next));
    } catch {
      // Preference just will not persist across visits.
    }
  }, []);

  /** Play this step's clip again from the beginning. */
  const replay = useCallback(() => {
    setIsBlocked(false);
    // Asking to hear it is an unmute: otherwise sound plays while the button
    // still says it is off.
    setMuted(false);
    play(true);
  }, [play, setMuted]);

  /** Play/pause toggle for the same button. */
  const toggle = useCallback(() => {
    const audio = getAudio();
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      return;
    }
    setMuted(false);
    // Restart rather than resume once it has run to the end.
    play(audio.ended || audio.currentTime === 0);
  }, [getAudio, isPlaying, play, setMuted]);

  const toggleMute = useCallback(() => {
    if (!isMuted) audioRef.current?.pause();
    setMuted(!isMuted);
  }, [isMuted, setMuted]);

  return {
    isPlaying,
    isBlocked,
    isMuted,
    hasAudio: Boolean(src) && !isUnavailable,
    replay,
    toggle,
    toggleMute,
  };
};
