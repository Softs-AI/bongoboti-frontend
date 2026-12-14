"use server";

import {
  DeliveryZone,
  zoneFromLocation,
} from "@/Components/utils/deliveryZone";
import { headers } from "next/headers";
// ipapi.co is a free tier on the public internet that already answers 429 once
// the day's budget is gone; a rate limiter that stalls rather than rejects would
// otherwise hold a checkout render open with no upper bound.
import { withTimeout } from "@/services/serverFetch";

/** Loopback and the private ranges — a proxy that forwards nothing lands here,
 * and looking one of these up only wastes a request. */
const NON_ROUTABLE =
  /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|::1$|fc|fd)/i;

const isUsableIp = (value: string | undefined | null): value is string =>
  typeof value === "string" &&
  /^[0-9a-fA-F.:]{3,45}$/.test(value) &&
  !NON_ROUTABLE.test(value);

/** The visitor's address as nginx forwarded it. */
async function requestIp(): Promise<string | null> {
  const h = await headers();
  const candidates = [
    h.get("x-forwarded-for")?.split(",")[0]?.trim(),
    h.get("x-real-ip")?.trim(),
  ];

  return candidates.find(isUsableIp) ?? null;
}

/**
 * Where the visitor is, for pre-selecting the delivery zone at checkout.
 *
 * This runs on the server for two reasons. The lookup is keyed by IP, so Next's
 * data cache makes every repeat visitor from one address free — a per-browser
 * lookup is what gets this rate limited, and ipapi.co's free tier is already
 * answering 429 once the day's budget is gone. And the address nginx forwards
 * is the authoritative one, rather than whatever a client cached earlier.
 *
 * `fallbackIp` is the address the site already stores for the data layer, used
 * only when the request carries no forwarded address of its own.
 */
export async function resolveDeliveryZoneAction(
  fallbackIp?: string,
): Promise<DeliveryZone | null> {
  const ip =
    (await requestIp()) ?? (isUsableIp(fallbackIp) ? fallbackIp : null);
  if (!ip) return null;

  try {
    const res = await fetch(
      `https://ipapi.co/${encodeURIComponent(ip)}/json/`,
      withTimeout({
        // One lookup per address per day. An IP's city does not move.
        next: { revalidate: 86400 },
      }),
    );

    if (!res.ok) return null;

    const data = await res.json();
    // A rate-limited answer can arrive as a 200-shaped error body, so the flag
    // is checked as well as the status.
    if (!data || data.error) return null;

    return zoneFromLocation({ city: data.city, country: data.country_code });
  } catch {
    return null;
  }
}
