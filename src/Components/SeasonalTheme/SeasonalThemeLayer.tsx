"use client";
import { CSSProperties, useEffect, useState } from "react";

export type SeasonalTheme = "none" | "winter" | "monsoon" | "summer";

const THEMES: SeasonalTheme[] = ["winter", "monsoon", "summer"];

/**
 * Decorative seasonal effect over the whole storefront, chosen in
 * Admin → Settings → Seasonal theme.
 *
 * Built to cost (almost) nothing:
 *  - pure CSS animations of `transform`/`opacity` only — the compositor runs
 *    them on the GPU, so the main thread (scrolling, taps, React) is untouched;
 *  - no JS animation loop, no canvas, no `filter: blur()`;
 *  - a small, fixed number of elements (fewer on phones);
 *  - mounted only once the page is idle, so it never delays first paint;
 *  - `pointer-events: none` and `contain: strict`, so it can't block clicks or
 *    trigger layout of the page underneath;
 *  - visitors who ask for reduced motion get a still, subtle version.
 */

/** Small deterministic PRNG so every visit draws the same pattern. */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

type ParticleStyle = CSSProperties & Record<`--${string}`, string>;

const makeParticles = (
  count: number,
  seed: number,
  build: (rand: () => number, i: number) => ParticleStyle,
) => {
  const rand = seeded(seed);
  return Array.from({ length: count }, (_, i) => build(rand, i));
};

const Winter = ({ compact }: { compact: boolean }) => {
  // Snow only — big, soft flakes at a few depths (small ones fall slower,
  // like they're further away).
  const flakes = makeParticles(compact ? 22 : 45, 7, (r) => {
    const depth = r();
    return {
      left: `${(r() * 100).toFixed(2)}%`,
      "--size": `${(6 + depth * 10).toFixed(1)}px`,
      "--drift": `${(r() * 120 - 60).toFixed(0)}px`,
      "--duration": `${(16 - depth * 7 + r() * 3).toFixed(1)}s`,
      "--delay": `-${(r() * 18).toFixed(1)}s`,
      "--alpha": `${(0.7 + depth * 0.3).toFixed(2)}`,
    };
  });
  return (
    <>
      {flakes.map((style, i) => (
        <span key={i} className="st-flake" style={style} />
      ))}
    </>
  );
};

const Monsoon = ({ compact }: { compact: boolean }) => {
  const drops = makeParticles(compact ? 18 : 36, 13, (r) => ({
    left: `${(r() * 105 - 5).toFixed(2)}%`,
    "--len": `${(45 + r() * 45).toFixed(0)}px`,
    "--duration": `${(0.7 + r() * 0.5).toFixed(2)}s`,
    "--delay": `-${(r() * 2).toFixed(2)}s`,
    "--alpha": `${(0.25 + r() * 0.35).toFixed(2)}`,
  }));
  return (
    <>
      <div className="st-rain-tint" />
      {drops.map((style, i) => (
        <span key={i} className="st-drop" style={style} />
      ))}
    </>
  );
};

const Summer = ({ compact }: { compact: boolean }) => {
  const sparkles = makeParticles(compact ? 7 : 14, 29, (r) => ({
    left: `${(r() * 100).toFixed(2)}%`,
    "--size": `${(3 + r() * 4).toFixed(1)}px`,
    "--drift": `${(r() * 80 - 40).toFixed(0)}px`,
    "--duration": `${(12 + r() * 10).toFixed(1)}s`,
    "--delay": `-${(r() * 22).toFixed(1)}s`,
  }));
  return (
    <>
      <div className="st-sun" />
      <div className="st-heat" />
      {sparkles.map((style, i) => (
        <span key={i} className="st-sparkle" style={style} />
      ))}
    </>
  );
};

const asTheme = (value?: string | null) =>
  THEMES.includes(value as SeasonalTheme) ? (value as SeasonalTheme) : null;

const SeasonalThemeLayer = ({ theme }: { theme?: string | null }) => {
  // `?previewTheme=winter|monsoon|summer|none` lets an admin try a theme on
  // the live site before saving it in settings.
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    setPreview(new URLSearchParams(window.location.search).get("previewTheme"));
  }, []);
  const active = preview ? asTheme(preview) : asTheme(theme);
  const [ready, setReady] = useState(false);
  const [compact, setCompact] = useState(false);

  // Mark the page with the active theme so plain CSS can theme things
  // outside this layer (e.g. the monsoon umbrella cursor). Set right away,
  // not after idle — it's a single attribute and costs nothing.
  useEffect(() => {
    const root = document.documentElement;
    if (active) root.dataset.seasonalTheme = active;
    else delete root.dataset.seasonalTheme;
    return () => {
      delete root.dataset.seasonalTheme;
    };
  }, [active]);

  useEffect(() => {
    setReady(false);
    if (!active) return;
    setCompact(window.matchMedia("(max-width: 767px)").matches);

    // Wait for the page to settle so the effect never competes with first
    // paint or hydration.
    const start = () => setReady(true);
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(start, { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(start, 1200);
    return () => window.clearTimeout(id);
  }, [active]);

  if (!active || !ready) return null;

  return (
    <div aria-hidden="true" className={`seasonal-layer seasonal-${active}`}>
      {active === "winter" && <Winter compact={compact} />}
      {active === "monsoon" && <Monsoon compact={compact} />}
      {active === "summer" && <Summer compact={compact} />}
    </div>
  );
};

export default SeasonalThemeLayer;
