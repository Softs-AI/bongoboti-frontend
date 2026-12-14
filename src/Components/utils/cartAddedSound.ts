/**
 * The "added to cart" chime, played from `notifyCartItemAdded` so every add on
 * the site gets it without each component wiring up its own audio.
 *
 * **Why it is unlocked on the first tap.** The chime plays once the add has
 * succeeded — for a signed-in visitor that is after the cart request resolves,
 * outside the tap that started it. iOS Safari only lets an audio element play
 * outside a gesture if that same element has already played *inside* one. So
 * on the visitor's first interaction anywhere on the page, the element is
 * played muted and paused straight away, and every later `play()` is allowed.
 *
 * The file is not fetched until that first interaction either, so it costs
 * nothing on page load.
 */

const SOUND_SRC = "/audio/added-in-cart-sound.mp3";
const VOLUME = 0.6;
/**
 * A few components announce the same add twice — the local-cart helper and
 * the component itself. One click must sound once.
 */
const DEDUPE_MS = 400;

let audio: HTMLAudioElement | null = null;
let lastPlayedAt = 0;
/** Set by a real play, so an unlock still in flight does not pause it. A
 * guest's very first tap can itself be the add: `pointerdown` starts the
 * unlock, and the click that follows plays for real before it settles. */
let playedForReal = false;

const getAudio = () => {
  if (!audio) {
    audio = new Audio(SOUND_SRC);
    audio.preload = "auto";
    audio.volume = VOLUME;
  }
  return audio;
};

const unlock = () => {
  const el = getAudio();
  el.muted = true;
  el.play()
    .then(() => {
      if (playedForReal) return;
      el.pause();
      el.currentTime = 0;
    })
    .catch(() => {
      // Still locked; the next interaction's add will try again.
    })
    .finally(() => {
      el.muted = false;
    });
};

if (typeof window !== "undefined") {
  const options = { once: true, capture: true, passive: true } as const;
  const onFirstInteraction = () => {
    window.removeEventListener("pointerdown", onFirstInteraction, options);
    window.removeEventListener("keydown", onFirstInteraction, options);
    unlock();
  };
  window.addEventListener("pointerdown", onFirstInteraction, options);
  window.addEventListener("keydown", onFirstInteraction, options);
}

export function playCartAddedSound(): void {
  if (typeof window === "undefined") return;

  const now = Date.now();
  if (now - lastPlayedAt < DEDUPE_MS) return;
  lastPlayedAt = now;

  playedForReal = true;
  const el = getAudio();
  el.muted = false;
  el.currentTime = 0;
  // A blocked or failed play is never worth an error — the add still worked.
  el.play().catch(() => {});
}
