import {
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

/** Where it was left, as a share (0 to 1) of the room it can move in. */
type Place = { x: number; y: number };

/** A press that moves less than this is still a click. */
const DRAG_THRESHOLD = 6;
const EDGE = 8;
/** Phones keep a navigation bar along the bottom of the screen. */
const BOTTOM_NAV = 76;

const readPlace = (key: string): Place | null => {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    return Number.isFinite(saved?.x) && Number.isFinite(saved?.y)
      ? saved
      : null;
  } catch {
    return null;
  }
};

/**
 * Lets the visitor drag an element anywhere on the screen and keeps it there on
 * the next visit. The element's parent must be the fixed box that gives its
 * resting place; the element itself is moved with the CSS `translate` property,
 * which leaves `transform` free for its animations.
 *
 * Spread `handlers` on the button inside: a drag never counts as a click.
 */
export const useDragPlace = (
  ref: RefObject<HTMLElement | null>,
  storageKey: string,
) => {
  const [isDragging, setIsDragging] = useState(false);
  const placeRef = useRef<Place | null>(null);
  const pressRef = useRef<{
    startX: number;
    startY: number;
    /** From the element's corner to the pointer. */
    gripX: number;
    gripY: number;
    moved: boolean;
  } | null>(null);
  const skipClickRef = useRef(false);

  const measure = () => {
    const element = ref.current;
    const home = element?.parentElement?.getBoundingClientRect();
    if (!element || !home) return null;
    const bottom = window.innerWidth < 768 ? BOTTOM_NAV : EDGE;
    return {
      element,
      home,
      roomX: Math.max(
        1,
        document.documentElement.clientWidth - home.width - EDGE,
      ),
      roomY: Math.max(1, window.innerHeight - home.height - EDGE - bottom),
    };
  };

  const applyPlace = () => {
    const box = measure();
    const place = placeRef.current;
    if (!box || !place) return;
    const left = EDGE + place.x * box.roomX - box.home.left;
    const top = EDGE + place.y * box.roomY - box.home.top;
    box.element.style.translate = `${left}px ${top}px`;
  };

  useLayoutEffect(() => {
    placeRef.current = readPlace(storageKey);
    applyPlace();
    window.addEventListener("resize", applyPlace);
    return () => window.removeEventListener("resize", applyPlace);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    skipClickRef.current = false;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || event.button !== 0 || !event.isPrimary) return;
    // From the press on, so a quick flick can't outrun the element.
    event.currentTarget.setPointerCapture(event.pointerId);
    pressRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      gripX: event.clientX - rect.left,
      gripY: event.clientY - rect.top,
      moved: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const press = pressRef.current;
    if (!press || !event.isPrimary) return;

    if (!press.moved) {
      const distance = Math.hypot(
        event.clientX - press.startX,
        event.clientY - press.startY,
      );
      if (distance < DRAG_THRESHOLD) return;
      press.moved = true;
      setIsDragging(true);
    }

    const box = measure();
    if (!box) return;
    const share = (value: number, room: number) =>
      Math.min(1, Math.max(0, (value - EDGE) / room));
    placeRef.current = {
      x: share(event.clientX - press.gripX, box.roomX),
      y: share(event.clientY - press.gripY, box.roomY),
    };
    applyPlace();
  };

  const onPointerEnd = () => {
    const press = pressRef.current;
    pressRef.current = null;
    if (!press?.moved) return;
    skipClickRef.current = true;
    setIsDragging(false);
    try {
      localStorage.setItem(storageKey, JSON.stringify(placeRef.current));
    } catch {
      // It still stays put until the page is reloaded.
    }
  };

  /** The browser sends a click after a drag too; that one is dropped. */
  const onClickCapture = (event: MouseEvent<HTMLElement>) => {
    // A keyboard click (`detail` 0) is always meant.
    if (!skipClickRef.current || event.detail === 0) return;
    skipClickRef.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return {
    isDragging,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onLostPointerCapture: onPointerEnd,
      onClickCapture,
    },
  };
};
