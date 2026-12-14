/**
 * The "we couldn't process your order" voice message, played when placing an
 * order fails at checkout or in the Buy Now popup.
 *
 * Like the cart chime (see cartAddedSound.ts), the element is unlocked on the
 * visitor's first tap: the failure arrives after the order request settles,
 * outside the click, and iOS Safari only allows that once the same element
 * has played inside a gesture. The file isn't fetched until then either.
 *
 * It honours the voice mute preference shared with the page voice-overs, and
 * stops any voice-over that is still talking so the two don't overlap.
 */
import { MUTE_STORAGE_KEY } from "@/Components/utils/useVoiceAudio";

const SOUND_SRC = "/audio/bongoboti-order-processing-error.mp3";
/** A retry that fails straight away shouldn't restart the message. */
const DEDUPE_MS = 3000;

/** Fired on `window` to ask any playing page voice-over to stop. */
export const STOP_VOICEOVER_EVENT = "bongoboti:stop-voiceover";

let audio: HTMLAudioElement | null = null;
let lastPlayedAt = 0;
let playedForReal = false;

const getAudio = () => {
  if (!audio) {
    audio = new Audio(SOUND_SRC);
    audio.preload = "auto";
  }
  return audio;
};

const isMuted = () => {
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
};

if (typeof window !== "undefined") {
  const options = { once: true, capture: true, passive: true } as const;
  const unlock = () => {
    window.removeEventListener("pointerdown", unlock, options);
    window.removeEventListener("keydown", unlock, options);
    const el = getAudio();
    el.muted = true;
    el.play()
      .then(() => {
        if (playedForReal) return;
        el.pause();
        el.currentTime = 0;
      })
      .catch(() => {
        // Still locked; a later play may be refused, which is harmless.
      })
      .finally(() => {
        el.muted = false;
      });
  };
  window.addEventListener("pointerdown", unlock, options);
  window.addEventListener("keydown", unlock, options);
}

export function playOrderErrorSound(): void {
  if (typeof window === "undefined" || isMuted()) return;

  const now = Date.now();
  if (now - lastPlayedAt < DEDUPE_MS) return;
  lastPlayedAt = now;

  window.dispatchEvent(new Event(STOP_VOICEOVER_EVENT));

  playedForReal = true;
  const el = getAudio();
  el.muted = false;
  el.currentTime = 0;
  // The error toast still tells them; a refused play needs no handling.
  el.play().catch(() => {});
}
