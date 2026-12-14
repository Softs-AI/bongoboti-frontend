/**
 * Admin-chosen presentation for homepage offer sections and their navbar chips.
 *
 * The API stores an animation as a plain slug (`"pulse"`, `"shine"`, …). Those
 * slugs are looked up in the maps below rather than interpolated into a class
 * name, so a value the storefront does not know about degrades to no animation
 * instead of emitting a class that does not exist. The classes themselves live
 * in `globals.css`.
 *
 * Keep the keys in sync with `Utils/homepageOfferStyles.ts` in the backend.
 */

import type { CSSProperties } from "react";

const TITLE_ANIMATION_CLASS: Record<string, string> = {
  none: "",
  "fade-in": "offer-anim-fade-in",
  "slide-up": "offer-anim-slide-up",
  "zoom-in": "offer-anim-zoom-in",
  bounce: "offer-anim-bounce",
  pulse: "offer-anim-pulse",
  shine: "offer-anim-shine",
};

const NAVBAR_ANIMATION_CLASS: Record<string, string> = {
  none: "",
  pulse: "offer-nav-pulse",
  bounce: "offer-nav-bounce",
  blink: "offer-nav-blink",
  glow: "offer-nav-glow",
  shine: "offer-nav-shine",
};

/** Alignment of a section's title and description block. */
const CONTENT_ALIGNMENT_CLASS: Record<string, string> = {
  left: "items-start text-left",
  center: "items-center text-center",
};

export const contentAlignmentClass = (alignment?: string) =>
  CONTENT_ALIGNMENT_CLASS[alignment ?? "left"] ?? CONTENT_ALIGNMENT_CLASS.left;

/**
 * Whether the "See All" button belongs at `position` for this offer.
 *
 * `showSeeAllButton` is missing on offers that predate the field, so anything
 * other than an explicit `false` counts as enabled — those sections already
 * had the button and should keep it.
 */
export const showsSeeAllAt = (
  offer: { showSeeAllButton?: boolean; seeAllPosition?: string } | undefined,
  position: "right" | "bottom",
) =>
  offer?.showSeeAllButton !== false &&
  (offer?.seeAllPosition ?? "right") === position;

export const titleAnimationClass = (animation?: string) =>
  TITLE_ANIMATION_CLASS[animation ?? "none"] ?? "";

export const navbarAnimationClass = (animation?: string) =>
  NAVBAR_ANIMATION_CLASS[animation ?? "none"] ?? "";

/**
 * "shine" paints the text with its own gradient, so a colour picked alongside
 * it would be overwritten anyway — drop it rather than fight the class.
 */
export const titleColorStyle = (color?: string, animation?: string) =>
  color && animation !== "shine" ? { color } : undefined;

/** Only the colours an admin actually set are emitted, so the chip's own
 * Tailwind defaults keep applying to the rest. */
export const navbarChipStyle = (offer: {
  navbarBgColor?: string;
  navbarTextColor?: string;
  navbarBorderColor?: string;
}) => {
  const style: CSSProperties = {};
  if (offer.navbarBgColor) style.backgroundColor = offer.navbarBgColor;
  if (offer.navbarTextColor) style.color = offer.navbarTextColor;
  if (offer.navbarBorderColor) style.borderColor = offer.navbarBorderColor;
  return style;
};
