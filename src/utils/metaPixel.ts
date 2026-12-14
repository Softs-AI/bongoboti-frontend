import { IS_PRODUCTION } from "@/environment/environment";
import { NEXT_PUBLIC_META_TEST_EVENT_CODE } from "@/environment/environment";

/**
 * Browser-side Meta Pixel events, paired with their Conversions API twins.
 *
 * Every event is sent twice on purpose — once from the browser and once from
 * the server — because each path misses different people: the browser loses ad
 * blockers and ITP, the server loses nothing but cannot see the click. Meta
 * merges the pair into one event when `event_name` and `eventID` match, so the
 * same id is used on both sides.
 *
 * **Why this queues.** `fbq` is defined by the Pixel snippet in GTM, and GTM is
 * deliberately held back until the visitor interacts (`DeferredThirdParties`).
 * An event fired before that — a product view, or a PageView on arrival — would
 * find no `fbq` at all. The previous version dropped those on the floor, which
 * is why Events Manager showed server events with no browser counterpart. They
 * are held here instead and flushed once the pixel arrives.
 */

const isEnabled = Boolean(IS_PRODUCTION || NEXT_PUBLIC_META_TEST_EVENT_CODE);

interface QueuedEvent {
  eventName: string;
  params?: Record<string, any>;
  eventId?: string;
}

/** Bounded so a visitor who never interacts cannot grow this without limit. */
const MAX_QUEUED = 30;
/** Past this, the visitor has almost certainly gone without interacting and the
 * server event is the only one that will ever exist. */
const MAX_WAIT_MS = 60_000;

let queue: QueuedEvent[] = [];
let watching = false;
let gaveUp = false;

const getFbq = (): ((...args: unknown[]) => void) | undefined =>
  (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq;

const send = (fbq: (...args: unknown[]) => void, event: QueuedEvent) => {
  // `eventID` is what Meta deduplicates on; without it the browser and server
  // copies are counted as two separate events.
  fbq("track", event.eventName, event.params ?? {}, {
    eventID: event.eventId,
  });
};

const flush = () => {
  const fbq = getFbq();
  if (!fbq) return false;

  const pending = queue;
  queue = [];
  pending.forEach((event) => send(fbq, event));
  return true;
};

/**
 * Polls for the pixel. GTM injects it on the visitor's first interaction, so
 * there is no load event to listen for — but the check is trivial and stops as
 * soon as it succeeds or the window closes.
 */
const watchForPixel = () => {
  if (watching) return;
  watching = true;

  const startedAt = Date.now();
  const timer = window.setInterval(() => {
    if (flush()) {
      window.clearInterval(timer);
      watching = false;
      return;
    }
    if (Date.now() - startedAt > MAX_WAIT_MS) {
      window.clearInterval(timer);
      watching = false;
      gaveUp = true;
      queue = [];
    }
  }, 400);
};

export const trackMetaEvent = (
  eventName: string,
  params?: Record<string, any>,
  eventId?: string,
) => {
  if (!isEnabled || typeof window === "undefined") return;

  const fbq = getFbq();
  if (fbq) {
    flush();
    send(fbq, { eventName, params, eventId });
    return;
  }

  if (gaveUp) return;

  if (queue.length < MAX_QUEUED) {
    queue.push({ eventName, params, eventId });
  }
  watchForPixel();
};
