import type { BannerTone, HeroTone } from "@/services/bannerServices";
import sharp from "sharp";

/**
 * Whether the strip of a banner that the transparent header sits on is light
 * or dark, so the header can pick dark or white type to match.
 *
 * Worked out on the server because the browser can't: banners come straight
 * from the CDN with no CORS headers, so a canvas can't read their pixels.
 *
 * Server only: it uses sharp.
 */

/**
 * Vertical band under the header, as fractions of the banner's height: a 72px
 * header over a 1920:720 frame is roughly the top 13%. The banner is stretched
 * to its frame (object-fill), so a fraction of the frame is the same fraction
 * of the image whatever its real size.
 */
const BAND = [0.01, 0.13] as const;

/** Mean luminance (0-1) above this reads as light. */
const LIGHT_ABOVE = 0.58;
const FETCH_TIMEOUT_MS = 2500;
const FALLBACK: BannerTone = { desktop: "dark" };

/** Banner images are immutable uploads, so one answer per URL lasts. */
const cache = new Map<string, Promise<BannerTone>>();

export function getBannerTone(url: string): Promise<BannerTone> {
  let pending = cache.get(url);
  if (!pending) {
    pending = measure(url).catch(() => {
      // Don't remember a failure (timeout, CDN hiccup): try again next time.
      cache.delete(url);
      return FALLBACK;
    });
    cache.set(url, pending);
  }
  return pending;
}

async function measure(url: string): Promise<BannerTone> {
  const res = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`banner ${res.status}`);

  // Small greyscale copy with the frame's shape: plenty to judge brightness.
  const width = 96;
  const height = 36;
  const pixels = await sharp(Buffer.from(await res.arrayBuffer()))
    .resize(width, height, { fit: "fill" })
    .greyscale()
    .raw()
    .toBuffer();

  const toneOf = ([from, to]: readonly [number, number]): HeroTone => {
    const startRow = Math.floor(from * height);
    const endRow = Math.max(startRow + 1, Math.ceil(to * height));
    let sum = 0;
    for (let y = startRow; y < endRow; y++) {
      for (let x = 0; x < width; x++) sum += pixels[y * width + x];
    }
    const mean = sum / ((endRow - startRow) * width) / 255;
    return mean > LIGHT_ABOVE ? "light" : "dark";
  };

  return { desktop: toneOf(BAND) };
}
