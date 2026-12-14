"use client";

import { BASE_URL } from "@/environment/environment";
import Cookies from "js-cookie";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { v4 as uuidv4 } from "uuid";

export type StorefrontEventType =
  | "page_view"
  | "heartbeat"
  | "add_to_cart"
  | "checkout"
  | "order_placed";

/** Presence ping so a visitor reading one page still counts as active. */
const HEARTBEAT_MS = 60_000;

const getSessionId = () => {
  let sessionId = Cookies.get("sessionId");
  if (!sessionId) {
    sessionId = uuidv4();
    Cookies.set("sessionId", sessionId, { expires: 30 });
  }
  return sessionId;
};

/**
 * Sends one visitor event to the admin realtime-traffic pipeline.
 * Fire and forget: tracking must never surface an error to the shopper.
 */
export const trackStorefrontEvent = (
  type: StorefrontEventType,
  payload: { path?: string; title?: string } = {}
) => {
  if (typeof window === "undefined" || !BASE_URL) return;

  try {
    const body = JSON.stringify({
      sessionId: getSessionId(),
      type,
      path: payload.path ?? window.location.pathname,
      title: payload.title ?? document.title,
      referrer: document.referrer,
    });

    // keepalive lets the request outlive the navigation that triggered it
    void fetch(`${BASE_URL}/track/event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // ignored on purpose
  }
};

const VisitorTracker = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedRef = useRef<string>("");

  // page views on every client-side navigation
  useEffect(() => {
    if (!pathname) return;

    const key = `${pathname}?${searchParams?.toString() ?? ""}`;
    if (lastTrackedRef.current === key) return; // guards the double effect run
    lastTrackedRef.current = key;

    // let the new route settle so document.title is the page's own title
    const timer = setTimeout(
      () => trackStorefrontEvent("page_view", { path: pathname }),
      400
    );
    return () => clearTimeout(timer);
  }, [pathname, searchParams]);

  // presence heartbeat while the tab is actually being looked at
  useEffect(() => {
    const beat = () => {
      if (document.visibilityState === "visible") {
        trackStorefrontEvent("heartbeat");
      }
    };

    const interval = setInterval(beat, HEARTBEAT_MS);
    document.addEventListener("visibilitychange", beat);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", beat);
    };
  }, []);

  return null;
};

export default VisitorTracker;
