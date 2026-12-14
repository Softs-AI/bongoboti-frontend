import {
  CART_FLIGHT_LANDED_EVENT,
  CART_FLIGHT_START_EVENT,
} from "./cartFlightEvents";

export interface FlyToCartProductInfo {
  name: string;
  price: number | string;
  imageUrl: string;
}

/**
 * The add-to-cart flourish: the product pops off its card and arcs across the
 * screen to the cart tab on the right edge. As it arrives a shopping bag pops
 * out of the tab with its flaps open; the product hops and drops inside, the
 * flaps close, and the bag slips back into the tab, which bumps.
 *
 * Implementation notes worth keeping:
 *
 * 1. **Everything animates on `transform` and `opacity` only.** An earlier
 *    version animated `left`/`top`, which makes the browser re-run layout on
 *    every frame — on the main thread, immediately after the tap that started
 *    it. Those two properties are composited off the main thread instead, so
 *    the sequence costs no layout at all. That matters because this runs during
 *    the interaction that Interaction to Next Paint measures.
 *
 * 2. **The flight path is sampled, not eased.** A curved path with its own
 *    timing cannot be expressed as one CSS easing on a transform, so the curve
 *    is evaluated in JS roughly once per frame and handed to the Web Animations
 *    API as linear keyframes. The browser still runs it on the compositor.
 *
 * 3. **The product really does go *into* the bag.** The bag is split into
 *    layers with the product sandwiched between them, so when it drops past the
 *    bag's mouth the front panel occludes it. No masking — z-order does it. Each
 *    bag layer is a full-bag-sized box so they share a transform origin and move
 *    as one when the bag pops, squashes and retreats.
 *
 * The whole thing is decorative, so it is skipped outright when the visitor has
 * asked for reduced motion. They still get the toast, the cart prompt, and the
 * tab's own bump.
 */

const BAG_WIDTH = 64;
const BAG_HEIGHT = 72;
/** Largest the flying product is allowed to be, so a big card does not fill
 * the screen on the way over. */
const MAX_PRODUCT_SIZE = 92;
/** On-screen size of the product while it hovers over the bag, and as it
 * disappears inside. */
const HOVER_SIZE = 46;
const LANDED_SIZE = 26;

const LIFT_DURATION = 150;
/** Short hops feel sluggish at a fixed duration and long ones feel frantic, so
 * the flight time follows the distance, within limits. */
const MIN_FLIGHT = 520;
const MAX_FLIGHT = 820;
const HOP_DURATION = 340;

const PRIMARY = "#8a1538";
const PRIMARY_DARK = "#7d0e2a";
const ACCENT = "#f3b6c6";

/** Back of the bag: handles, rear panel, and the dark interior of the mouth. */
const bagBackSvg = () => `
<svg width="${BAG_WIDTH}" height="${BAG_HEIGHT}" viewBox="0 0 64 72" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M22 24 V16 a10 10 0 0 1 20 0 V24" stroke="${ACCENT}" stroke-width="4" stroke-linecap="round" fill="none"/>
  <rect x="4" y="20" width="56" height="48" rx="9" fill="${PRIMARY_DARK}"/>
  <rect x="8" y="22" width="48" height="8" rx="4" fill="#491824"/>
</svg>`;

/** Front of the bag, drawn over the product so it disappears inside. */
const bagFrontSvg = () => `
<svg width="${BAG_WIDTH}" height="${BAG_HEIGHT}" viewBox="0 0 64 72" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="4" y="28" width="56" height="40" rx="9" fill="${PRIMARY}"/>
  <rect x="4" y="28" width="56" height="6" rx="3" fill="#FFFFFF" fill-opacity="0.16"/>
  <circle cx="32" cy="49" r="8" fill="${ACCENT}" fill-opacity="0.92"/>
  <path d="M28.5 49 l2.5 2.5 L36 46" stroke="${PRIMARY_DARK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
</svg>`;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const place = (
  el: HTMLElement,
  left: number,
  top: number,
  width: number,
  height: number,
) => {
  el.style.position = "fixed";
  el.style.left = `${left}px`;
  el.style.top = `${top}px`;
  el.style.width = `${width}px`;
  el.style.height = `${height}px`;
  el.style.willChange = "transform, opacity";
};

/**
 * Where the cart tab is, in viewport coordinates.
 *
 * The tab answers `cartIconPositionRequest` from inside the dispatch, which is
 * synchronous, so the reply is in hand before this returns. Pages without the
 * tab (the bare landing pages) never answer, and get a sensible spot on the
 * right edge instead.
 */
const readCartTabPosition = (): { x: number; y: number } => {
  let position: { x: number; y: number } | null = null;
  const receive = (event: Event) => {
    position = (event as CustomEvent<{ x: number; y: number }>).detail;
  };

  window.addEventListener("cartIconPosition", receive);
  window.dispatchEvent(new CustomEvent("cartIconPositionRequest"));
  window.removeEventListener("cartIconPosition", receive);

  return (
    position ?? { x: window.innerWidth - 36, y: window.innerHeight * 0.45 }
  );
};

export function flyToCartAnimation({
  imgRef,
  product,
  cartPosition,
}: {
  /** Where the product takes off from. Only its box is read, so it need not be
   * an image — the product page passes the button when the photo is off screen. */
  imgRef: HTMLElement | null;
  product: FlyToCartProductInfo;
  /** Optional override for the destination. Normally omitted — the cart tab is
   * asked where it is. */
  cartPosition?: { x: number; y: number };
}) {
  if (!imgRef || typeof window === "undefined") return;

  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  // ── Geometry ─────────────────────────────────────────────────────────────
  // Both measurements happen back to back with nothing written in between, so
  // they share a single layout. Everything after this is arithmetic.
  const productRect = imgRef.getBoundingClientRect();
  const target = cartPosition ?? readCartTabPosition();
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  const size = Math.min(productRect.width, MAX_PRODUCT_SIZE);
  const startLeft = productRect.left + (productRect.width - size) / 2;
  const startTop = productRect.top + (productRect.height - size) / 2;
  const startX = startLeft + size / 2;
  const startY = startTop + size / 2;

  // The bag sits just inside the tab, kept fully on screen.
  const bagCenterX = clamp(
    target.x - 6,
    BAG_WIDTH / 2 + 6,
    viewportWidth - BAG_WIDTH / 2 - 6,
  );
  const bagCenterY = clamp(
    target.y,
    BAG_HEIGHT / 2 + 56,
    viewportHeight - BAG_HEIGHT / 2 - 8,
  );
  const bagLeft = bagCenterX - BAG_WIDTH / 2;
  const bagTop = bagCenterY - BAG_HEIGHT / 2;

  const liftY = startY - 12;
  const hoverX = bagCenterX;
  const hoverY = Math.max(14, bagTop - 38);
  const landedY = bagTop + 48;

  // Arc control point: above the higher of the two ends, lifted in proportion
  // to the distance, and pulled down if the curve would leave the top edge.
  const distance = Math.hypot(hoverX - startX, hoverY - liftY);
  const controlX = (startX + hoverX) / 2;
  let controlY = Math.min(liftY, hoverY) - clamp(distance * 0.4, 90, 240);
  const apexY = 0.25 * liftY + 0.5 * controlY + 0.25 * hoverY;
  if (apexY < 16) controlY += (16 - apexY) * 2;

  const flightDuration = clamp(distance * 0.55, MIN_FLIGHT, MAX_FLIGHT);
  const flightEnd = LIFT_DURATION + flightDuration;
  const total = flightEnd + HOP_DURATION;

  // The hop is a real parabola: constant gravity from a small upward kick,
  // rising `HOP_RISE` px before falling to the bottom of the bag.
  const HOP_RISE = 24;
  const fall = landedY - hoverY;
  const hopKick =
    2 * HOP_RISE + Math.sqrt(4 * HOP_RISE * HOP_RISE + 4 * HOP_RISE * fall);
  const hopGravity = fall + hopKick;

  const timings = {
    bagIn: flightEnd - 350,
    flapsOpen: flightEnd - 180,
    land: flightEnd + 300,
    flapsClose: flightEnd + 345,
    gulp: flightEnd + 350,
    bagOut: flightEnd + 640,
  };
  const bagOutDuration = 300;
  const cleanupAt = timings.bagOut + bagOutDuration + 60;

  const hoverScale = Math.min(1, HOVER_SIZE / size);
  const landedScale = LANDED_SIZE / size;
  const direction = Math.sign(hoverX - startX) || 1;

  // ── Stage ────────────────────────────────────────────────────────────────
  const stage = document.createElement("div");
  stage.setAttribute("aria-hidden", "true");
  stage.style.cssText =
    "position:fixed;inset:0;z-index:9998;pointer-events:none;overflow:hidden;";

  const bagBack = document.createElement("div");
  bagBack.innerHTML = bagBackSvg();
  place(bagBack, bagLeft, bagTop, BAG_WIDTH, BAG_HEIGHT);
  bagBack.style.zIndex = "1";

  const flyer = document.createElement("div");
  place(flyer, startLeft, startTop, size, size);
  flyer.style.zIndex = "2";
  flyer.style.borderRadius = "14px";
  flyer.style.overflow = "hidden";
  flyer.style.background = "#fff";
  flyer.style.boxShadow = "0 10px 28px rgba(0,0,0,0.22)";

  const image = document.createElement("img");
  image.src = product.imageUrl;
  image.alt = "";
  image.style.cssText =
    "width:100%;height:100%;object-fit:contain;display:block;";
  flyer.appendChild(image);

  const bagFront = document.createElement("div");
  bagFront.innerHTML = bagFrontSvg();
  place(bagFront, bagLeft, bagTop, BAG_WIDTH, BAG_HEIGHT);
  bagFront.style.zIndex = "3";

  // The flaps get their own full-bag box so the bag-wide moves (pop, squash,
  // retreat) can go on the box while each flap rotates about its own hinge.
  const flaps = document.createElement("div");
  place(flaps, bagLeft, bagTop, BAG_WIDTH, BAG_HEIGHT);
  flaps.style.zIndex = "4";

  const makeFlap = (left: number, origin: string, radius: string) => {
    const flap = document.createElement("div");
    flap.style.cssText = `position:absolute;left:${left}px;top:20px;width:28px;height:9px;background:${PRIMARY};border-radius:${radius};box-shadow:inset 0 2px 0 rgba(255,255,255,0.18);transform-origin:${origin};will-change:transform;`;
    flaps.appendChild(flap);
    return flap;
  };
  const leftFlap = makeFlap(4, "0% 100%", "6px 2px 2px 3px");
  const rightFlap = makeFlap(32, "100% 100%", "2px 6px 3px 2px");

  const mouthX = bagCenterX;
  const mouthY = bagTop + 24;

  const ring = document.createElement("div");
  place(ring, mouthX - 18, mouthY - 18, 36, 36);
  ring.style.zIndex = "5";
  ring.style.borderRadius = "50%";
  ring.style.border = `2px solid ${ACCENT}`;
  ring.style.opacity = "0";

  const sparkles = Array.from({ length: 6 }, (_, i) => {
    const dot = document.createElement("div");
    place(dot, mouthX - 2.5, mouthY - 2.5, 5, 5);
    dot.style.zIndex = "5";
    dot.style.borderRadius = "50%";
    dot.style.background = i % 2 ? ACCENT : "#FFFFFF";
    dot.style.boxShadow = `0 0 6px ${ACCENT}`;
    dot.style.opacity = "0";
    return dot;
  });

  for (const layer of [bagBack, bagFront, flaps]) {
    layer.style.transformOrigin = "50% 100%";
  }

  stage.append(bagBack, flyer, bagFront, flaps, ring, ...sparkles);
  document.body.appendChild(stage);

  // Tell the tab to hold its own count bump until the product lands.
  window.dispatchEvent(new CustomEvent(CART_FLIGHT_START_EVENT));

  // ── The flyer: lift, arc, hop ────────────────────────────────────────────
  const frameCount = Math.min(120, Math.ceil(total / 16));
  const flyerFrames: Keyframe[] = [];

  for (let i = 0; i <= frameCount; i++) {
    const time = (i / frameCount) * total;
    let x: number;
    let y: number;
    let scale: number;
    let rotate: number;
    let opacity = 1;

    if (time <= LIFT_DURATION) {
      const p = easeOutCubic(time / LIFT_DURATION);
      x = startX;
      y = lerp(startY, liftY, p);
      scale = lerp(1, 1.08, p);
      rotate = -6 * direction * p;
    } else if (time <= flightEnd) {
      const p = easeInOutCubic((time - LIFT_DURATION) / flightDuration);
      const q = 1 - p;
      x = q * q * startX + 2 * q * p * controlX + p * p * hoverX;
      y = q * q * liftY + 2 * q * p * controlY + p * p * hoverY;
      scale = lerp(1.08, hoverScale, p);
      rotate = direction * lerp(-6, 10, p);
    } else {
      const u = (time - flightEnd) / HOP_DURATION;
      x = hoverX;
      y = hoverY - hopKick * u + hopGravity * u * u;
      scale = lerp(hoverScale, landedScale, u * u);
      rotate = direction * lerp(10, 0, u);
      if (u > 0.92) opacity = 1 - (u - 0.92) / 0.08;
    }

    flyerFrames.push({
      offset: i / frameCount,
      opacity,
      transform: `translate3d(${x - startX}px, ${y - startY}px, 0) rotate(${rotate}deg) scale(${scale})`,
    });
  }

  flyer.animate(flyerFrames, {
    duration: total,
    easing: "linear",
    fill: "forwards",
  });

  // ── The bag pops out of the tab ──────────────────────────────────────────
  const bagIn: Keyframe[] = [
    { transform: "translate3d(26px,0,0) scale(0.2)", opacity: 0 },
    { transform: "translate3d(-2px,0,0) scale(1.08)", opacity: 1, offset: 0.7 },
    { transform: "translate3d(0,0,0) scale(1)", opacity: 1 },
  ];
  const bagInOptions: KeyframeAnimationOptions = {
    duration: 300,
    delay: timings.bagIn,
    easing: "cubic-bezier(0.2, 1, 0.35, 1)",
    fill: "backwards",
  };

  // ── ...opens, swallows, and slides back in ───────────────────────────────
  const gulp: Keyframe[] = [
    { transform: "scale(1, 1)" },
    { transform: "scale(1.08, 0.9)" },
    { transform: "scale(0.96, 1.05)" },
    { transform: "scale(1, 1)" },
  ];
  const gulpOptions: KeyframeAnimationOptions = {
    duration: 240,
    delay: timings.gulp,
    easing: "ease-in-out",
  };

  const bagOut: Keyframe[] = [
    { transform: "translate3d(0,0,0) scale(1)", opacity: 1 },
    { transform: "translate3d(22px,0,0) scale(0.25)", opacity: 0 },
  ];
  const bagOutOptions: KeyframeAnimationOptions = {
    duration: bagOutDuration,
    delay: timings.bagOut,
    easing: "cubic-bezier(0.55, 0, 0.75, 0.3)",
    fill: "forwards",
  };

  let lastAnimation: Animation | null = null;
  for (const layer of [bagBack, bagFront, flaps]) {
    layer.animate(bagIn, bagInOptions);
    layer.animate(gulp, gulpOptions);
    lastAnimation = layer.animate(bagOut, bagOutOptions);
  }

  // Flaps swing open on their outer hinges just before the product arrives and
  // close once it is inside. Both carry `fill: "forwards"` — without it the
  // close would end and the open's held state would take over again.
  const flapMotion = (flap: HTMLElement, openAngle: number) => {
    flap.animate(
      [{ transform: "rotate(0deg)" }, { transform: `rotate(${openAngle}deg)` }],
      {
        duration: 220,
        delay: timings.flapsOpen,
        easing: "cubic-bezier(0.3, 1.4, 0.5, 1)",
        fill: "forwards",
      },
    );
    flap.animate(
      [{ transform: `rotate(${openAngle}deg)` }, { transform: "rotate(0deg)" }],
      {
        duration: 180,
        delay: timings.flapsClose,
        easing: "cubic-bezier(0.5, 0, 0.7, 1.3)",
        fill: "forwards",
      },
    );
  };
  flapMotion(leftFlap, -120);
  flapMotion(rightFlap, 120);

  // ── A little burst as it lands ───────────────────────────────────────────
  ring.animate(
    [
      { transform: "scale(0.3)", opacity: 0.9 },
      { transform: "scale(1.7)", opacity: 0 },
    ],
    {
      duration: 420,
      delay: timings.land,
      easing: "cubic-bezier(0.2, 0.8, 0.3, 1)",
    },
  );

  sparkles.forEach((dot, i) => {
    const angle = (i / sparkles.length) * Math.PI * 2 - Math.PI / 2;
    const reach = 24 + (i % 2) * 8;
    dot.animate(
      [
        { transform: "translate3d(0,0,0) scale(0.6)", opacity: 1 },
        {
          transform: `translate3d(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach}px, 0) scale(0)`,
          opacity: 0,
        },
      ],
      {
        duration: 460,
        delay: timings.land,
        easing: "cubic-bezier(0.2, 0.8, 0.3, 1)",
      },
    );
  });

  // ── Hand-off and teardown ────────────────────────────────────────────────
  // Landing is announced exactly once: on time normally, or from cleanup if
  // the tab was backgrounded and timers were throttled past it. Either way the
  // tab never waits forever for a product that is not coming.
  let landed = false;
  const announceLanding = () => {
    if (landed) return;
    landed = true;
    window.dispatchEvent(new CustomEvent(CART_FLIGHT_LANDED_EVENT));
  };
  window.setTimeout(announceLanding, timings.land);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    announceLanding();
    stage.remove();
  };

  if (lastAnimation) lastAnimation.onfinish = cleanup;
  window.setTimeout(cleanup, cleanupAt + 800);
}
