"use client";

import {
  IS_PRODUCTION,
  NEXT_PUBLIC_META_TEST_EVENT_CODE,
} from "@/environment/environment";
import {
  collectMetaParams,
  getMetaIdentity,
} from "@/Components/utils/metaIdentity";
import { trackMetaEvent } from "@/utils/metaPixel";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Sends PageView through the Conversions API on every route change.
 *
 * Why this exists: the Meta Pixel is injected by GTM, and GTM is deliberately
 * held back until the visitor's first interaction (see `DeferredThirdParties`).
 * A visitor who reads and leaves without touching anything therefore fires no
 * PageView at all, and every PageView that does fire is subject to ad blockers
 * and ITP. This request goes to our own origin and does not wait for GTM, so it
 * reports the visit either way — the coverage gap Meta's dashboard flags.
 *
 * **Deduplication.** Meta collapses a browser and a server event into one when
 * both carry the same `event_name` and `event_id`. The browser PageView is
 * fired by the Pixel tag inside GTM, which code here cannot set an ID on, so
 * the ID is pushed to `dataLayer` as `meta_event_id` for that tag to read:
 *
 *     Pixel PageView tag → Event ID → {{DLV - meta_event_id}}
 *
 * Until that field is mapped in GTM the two events stay separate, and an
 * interacting visitor is counted twice.
 */

/** Test-event codes make this visible in Meta's Test Events tab off production. */
const isEnabled = Boolean(IS_PRODUCTION || NEXT_PUBLIC_META_TEST_EVENT_CODE);

const newEventId = () => {
  const unique =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}_${Math.random().toString(36).slice(2)}`;
  return `PageView_${unique}`;
};

export default function MetaPageView() {
  const pathname = usePathname();
  /**
   * The URL last reported. Guards against React running the effect twice in
   * development, and against re-renders that do not change the route.
   */
  const lastTrackedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isEnabled || !pathname) return;

    // Read the query here rather than through `useSearchParams`, which would
    // force every page under this layout out of static rendering.
    const url = window.location.href;
    if (lastTrackedRef.current === url) return;
    lastTrackedRef.current = url;

    const eventId = newEventId();

    // The browser half of the pair. Queued until GTM brings the pixel in, then
    // sent with this same id so Meta merges it with the server event below.
    trackMetaEvent("PageView", {}, eventId);

    // Also published for GTM, so any tag that fires its own PageView can reuse
    // the id rather than creating a second, unmatched event.
    const w = window as unknown as { dataLayer?: unknown[] };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event: "meta_page_view", meta_event_id: eventId });

    /**
     * Sends the server half once the Parameter Builder has had its moment, so
     * the event carries the in-app click ID and the IPv6 address the Pixel
     * sees. The wait is capped in `collectMetaParams`, and leaving the page
     * sends at once with whatever is known — a read-and-leave visit is the one
     * this component exists to catch, so it must not be lost to the wait.
     */
    let sent = false;
    const send = () => {
      if (sent) return;
      sent = true;
      window.removeEventListener("pagehide", send);

      const identity = getMetaIdentity();

      const payload = {
        data: [
          {
            event_name: "PageView",
            event_time: Math.floor(Date.now() / 1000),
            event_id: eventId,
            action_source: "website",
            event_source_url: url,
            referrer_url: document.referrer || "",
            user_data: {
              country: ["bd"],
              // The visitor's own identifiers. The route fills in the user
              // agent from the request, and hashes anything that needs it.
              external_id: [identity.visitorId],
              fbc: identity.fbc,
              fbp: identity.fbp,
              // IPv6 when the visitor has it. The route prefers it over the
              // IPv4 address its own request arrives from.
              client_ip_address: identity.clientIp,
            },
            opt_out: false,
          },
        ],
        test_event_code: NEXT_PUBLIC_META_TEST_EVENT_CODE,
      };

      const body = JSON.stringify(payload);

      // `sendBeacon` survives the page being closed. `fetch` is the fallback.
      const beaconed =
        typeof navigator.sendBeacon === "function" &&
        navigator.sendBeacon(
          "/api/meta/track",
          new Blob([body], { type: "application/json" }),
        );

      if (!beaconed) {
        fetch("/api/meta/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          keepalive: true,
        }).catch(() => {
          // Analytics must never break the page.
        });
      }
    };

    window.addEventListener("pagehide", send);
    void collectMetaParams().then(send);
  }, [pathname]);

  return null;
}
