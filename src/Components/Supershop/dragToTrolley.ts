/**
 * Pick-up-and-drop for the supershop: drag a product off a rack and let go
 * over the trolley to put it in.
 *
 * Mouse: the drag starts once the pointer moves a few pixels.
 * Touch: press and hold for a moment first, so a normal swipe still scrolls
 * the shelf; once picked up, the page stops scrolling until you let go.
 */

export const TROLLEY_ELEMENT_ID = "supershop-trolley";

const MOUSE_THRESHOLD = 6;
const TOUCH_HOLD_MS = 280;
const TOUCH_SLOP = 10;
const DROP_PADDING = 36;

const trolleyRect = () =>
  document.getElementById(TROLLEY_ELEMENT_ID)?.getBoundingClientRect() ?? null;

const isOverTrolley = (x: number, y: number) => {
  const rect = trolleyRect();
  return Boolean(
    rect &&
      x >= rect.left - DROP_PADDING &&
      x <= rect.right + DROP_PADDING &&
      y >= rect.top - DROP_PADDING &&
      y <= rect.bottom + DROP_PADDING,
  );
};

const setTrolleyState = (state: "idle" | "carrying" | "over") => {
  const el = document.getElementById(TROLLEY_ELEMENT_ID);
  if (el) el.dataset.dropState = state;
};

/** A product image that flies from `from` into the trolley. */
export const flyIntoTrolley = (from: HTMLElement | null, imageSrc: string) => {
  const target = trolleyRect();
  if (!from || !target || typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const start = from.getBoundingClientRect();
  const ghost = document.createElement("img");
  ghost.src = imageSrc;
  ghost.alt = "";
  const size = Math.min(start.width, 96);
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${start.left + start.width / 2 - size / 2}px`,
    top: `${start.top + start.height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    objectFit: "contain",
    zIndex: "1200",
    pointerEvents: "none",
    filter: "drop-shadow(0 10px 18px rgba(0,0,0,.25))",
    transition:
      "transform .7s cubic-bezier(.5,-0.35,.6,1), opacity .7s ease-in",
  });
  document.body.appendChild(ghost);

  const dx = target.left + target.width / 2 - (start.left + start.width / 2);
  const dy = target.top + target.height * 0.35 - (start.top + start.height / 2);
  requestAnimationFrame(() => {
    ghost.style.transform = `translate(${dx}px, ${dy}px) scale(.25) rotate(-25deg)`;
    ghost.style.opacity = "0.4";
  });
  setTimeout(() => ghost.remove(), 750);
};

interface DragOptions {
  imageSrc: string;
  /** Called when the product is dropped on the trolley. */
  onDrop: () => void;
  /** Called with true when a drag starts and false when it ends. */
  onDragChange?: (dragging: boolean) => void;
}

/**
 * Wire to a product's onPointerDown. Returns nothing; tracks the gesture on
 * the window until the pointer is released.
 */
export const startProductDrag = (
  event: React.PointerEvent<HTMLElement>,
  { imageSrc, onDrop, onDragChange }: DragOptions,
) => {
  if (event.button !== 0) return;
  const source = event.currentTarget;
  const isTouch = event.pointerType !== "mouse";
  const startX = event.clientX;
  const startY = event.clientY;
  let lastX = startX;
  let lastY = startY;
  let dragging = false;
  let ghost: HTMLImageElement | null = null;
  let holdTimer: number | undefined;

  const blockScroll = (e: TouchEvent) => e.preventDefault();

  const moveGhost = (x: number, y: number) => {
    if (!ghost) return;
    ghost.style.transform = `translate(${x - 48}px, ${y - 60}px) rotate(-6deg)`;
    setTrolleyState(isOverTrolley(x, y) ? "over" : "carrying");
  };

  const beginDrag = () => {
    if (dragging) return;
    dragging = true;
    onDragChange?.(true);
    ghost = document.createElement("img");
    ghost.src = imageSrc;
    ghost.alt = "";
    Object.assign(ghost.style, {
      position: "fixed",
      left: "0",
      top: "0",
      width: "96px",
      height: "96px",
      objectFit: "contain",
      zIndex: "1200",
      pointerEvents: "none",
      filter: "drop-shadow(0 14px 22px rgba(0,0,0,.3))",
      transition: "none",
    });
    document.body.appendChild(ghost);
    document.body.style.userSelect = "none";
    if (isTouch) {
      window.addEventListener("touchmove", blockScroll, { passive: false });
      navigator.vibrate?.(15);
    }
    moveGhost(lastX, lastY);
  };

  const onMove = (e: PointerEvent) => {
    lastX = e.clientX;
    lastY = e.clientY;
    const distance = Math.hypot(lastX - startX, lastY - startY);
    if (!dragging) {
      if (isTouch) {
        // Moved before the hold finished: it's a scroll, not a pick-up.
        if (distance > TOUCH_SLOP) cleanup();
      } else if (distance > MOUSE_THRESHOLD) {
        beginDrag();
      }
      return;
    }
    moveGhost(lastX, lastY);
  };

  const onUp = () => {
    if (dragging) {
      const dropped = isOverTrolley(lastX, lastY);
      if (dropped) onDrop();
      // Swallow the click that follows a drag, so the product link doesn't open.
      source.addEventListener("click", (e) => e.preventDefault(), {
        capture: true,
        once: true,
      });
    }
    cleanup();
  };

  function cleanup() {
    window.clearTimeout(holdTimer);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", cleanup);
    window.removeEventListener("touchmove", blockScroll);
    document.body.style.userSelect = "";
    ghost?.remove();
    ghost = null;
    setTrolleyState("idle");
    if (dragging) onDragChange?.(false);
    dragging = false;
  }

  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", cleanup);
  if (isTouch) holdTimer = window.setTimeout(beginDrag, TOUCH_HOLD_MS);
};
