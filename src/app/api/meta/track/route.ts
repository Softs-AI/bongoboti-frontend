import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { isIP } from "net";
import {
  META_ACCESS_TOKEN,
  META_PIXEL_ID,
  NEXT_PUBLIC_META_TEST_EVENT_CODE,
} from "@/environment/environment";
import { withTimeout } from "@/services/serverFetch";
import {
  normalizeCity,
  normalizePhone,
  normalizePostalCode,
  normalizeRegion,
} from "@/utils/metaUserData";
import { findBdDistrict } from "@/utils/bdGeo";

type MetaUserData = {
  em?: unknown;
  ph?: unknown;
  fn?: unknown;
  ln?: unknown;
  ge?: unknown;
  db?: unknown;
  ct?: unknown;
  st?: unknown;
  zp?: unknown;
  country?: unknown;
  external_id?: unknown;
  client_ip_address?: unknown;
  client_user_agent?: unknown;
  fbp?: unknown;
  fbc?: unknown;
  [key: string]: unknown;
};

type MetaEventPayload = {
  event_name?: string;
  event_time?: number;
  event_id?: string;
  action_source?: string;
  event_source_url?: string;
  referrer_url?: string;
  user_data?: MetaUserData;
  custom_data?: Record<string, unknown>;
  opt_out?: boolean;
  data_processing_options?: string[];
  data_processing_options_country?: number;
  data_processing_options_state?: number;
  [key: string]: unknown;
};

const hash = (value?: string) =>
  value
    ? crypto
        .createHash("sha256")
        .update(value.trim().toLowerCase())
        .digest("hex")
    : undefined;

const pickFirstString = (value: unknown) => {
  if (Array.isArray(value)) {
    return value.find(
      (item): item is string =>
        typeof item === "string" && item.trim().length > 0,
    );
  }

  if (typeof value === "string" && value.trim().length > 0) {
    return value;
  }

  return undefined;
};

const pickString = (value: unknown) => {
  if (typeof value === "string" && value.trim().length > 0) {
    return value;
  }

  return undefined;
};

/** `normalize` puts the value in the form Meta hashes it in (see metaUserData). */
const hashUserField = (
  value: unknown,
  normalize?: (value: string) => string,
) => {
  const raw = pickFirstString(value);
  // Already a SHA-256 (the browser's remembered email): hashing it again would
  // match no one.
  if (raw && /^[a-f0-9]{64}$/.test(raw.trim())) return [raw.trim()];
  const normalizedValue = raw && normalize ? normalize(raw) : raw;

  return normalizedValue ? [hash(normalizedValue)] : undefined;
};

/** Meta rejects a click ID more than 90 days after the click. */
const FBC_MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;

/**
 * An `fbc` (`fb.<subdomain>.<creationTime>.<fbclid>[.<token>]`) only while it
 * is inside Meta's 90-day window; otherwise nothing, so the event goes out
 * without a click ID instead of with an expired one. Browsers keep renewing the
 * `_fbc` cookie long after the click it records, so its age has to be read
 * from the value itself. This is the guarantee for every caller and for the
 * cookie fallback; the browser also drops expired cookies, but older pages and
 * other tabs may still send them.
 */
const freshFbc = (value: unknown) => {
  const fbc = pickString(value)?.trim();
  if (!fbc) return undefined;

  const parts = fbc.split(".");
  if (parts[0] !== "fb" || parts.length < 4) return undefined;

  const created = Number(parts[2]);
  if (!Number.isFinite(created) || created <= 0) return undefined;
  const createdMs = created < 1e12 ? created * 1000 : created;
  const age = Date.now() - createdMs;
  // A little future skew is a clock difference; more is a bad value.
  if (age > FBC_MAX_AGE_MS || age < -24 * 60 * 60 * 1000) return undefined;

  return fbc;
};

/** Private, loopback and link-local ranges — a proxy hop, never the visitor. */
const isPublicIp = (ip: string) => {
  if (!ip) return false;
  if (
    ip === "::1" ||
    ip.startsWith("fe80:") ||
    ip.startsWith("fc") ||
    ip.startsWith("fd")
  )
    return false;
  if (/^(10\.|127\.|169\.254\.|192\.168\.)/.test(ip)) return false;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) return false;
  return true;
};

/**
 * An address as the browser reported it — the Parameter Builder's `_fbi`, sent
 * in the body or carried by this request's own cookie. The cookie is stored as
 * `<ip>.<sdk token>`, so the token is stripped before checking.
 */
const parseReportedIp = (value: unknown) => {
  const raw = pickString(value)?.trim();
  if (!raw) return undefined;
  if (isIP(raw)) return raw;

  const candidate = raw.slice(0, raw.lastIndexOf("."));
  return isIP(candidate) ? candidate : undefined;
};

/** The request's own address. Proxy-set headers come first because they
 * carry the original client; `x-forwarded-for` is a chain, so the first
 * *public* entry is the visitor and the rest are hops. */
const getRequestIp = (req: NextRequest) => {
  const direct = [
    "cf-connecting-ip",
    "true-client-ip",
    "x-real-ip",
    "x-vercel-forwarded-for",
  ];

  for (const header of direct) {
    const ip = req.headers.get(header)?.trim();
    if (ip && isPublicIp(ip)) return ip;
  }

  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const candidates = forwardedFor.split(",").map((part) => part.trim());
    const publicIp = candidates.find(isPublicIp);
    if (publicIp) return publicIp;
  }

  return undefined;
};

/**
 * The visitor's IP, as Meta expects it: the same address the Pixel saw.
 *
 * This server is reachable over IPv4 only, so the address on this request is
 * always IPv4 — while the Pixel, talking to Meta over IPv6, reports IPv6 for
 * most phones here. Events Manager flags exactly that mismatch. The browser
 * looks up its own address through a dual-stack endpoint (see
 * `collectMetaParams`), which answers in IPv6 when the visitor has it, so a
 * reported IPv6 address wins. Otherwise the request's own address is used, as
 * before; a reported IPv4 is only the last resort, since it can be up to a day
 * old and the request's is current.
 */
const getClientIpAddress = (req: NextRequest, value: unknown) => {
  const reported =
    parseReportedIp(value) ?? parseReportedIp(req.cookies.get("_fbi")?.value);

  if (reported && isIP(reported) === 6 && isPublicIp(reported)) {
    return reported;
  }

  return getRequestIp(req) ?? reported;
};

/**
 * Events worth a geo lookup when the caller sent no location. PageView is
 * beaconed on every route change and would burn the free lookup budget for
 * little gain. ViewContent is included: lookups are cached per IP, so a
 * visitor browsing many products costs one, and Events Manager scores its
 * city, region and postcode coverage.
 */
const GEO_LOOKUP_EVENTS = new Set([
  "ViewContent",
  "Purchase",
  "Purchase_Server",
  "InitiateCheckout",
  "AddPaymentInfo",
  "AddToCart",
  "AddToWishlist",
  "CompleteRegistration",
  "Lead",
]);

type IpGeo = { city?: string; region?: string; postal?: string };

/** Per-process cache: an address's city does not move within hours, and the
 * free lookup services rate limit hard. Bounded so it cannot grow forever. */
const IP_GEO_TTL_MS = 6 * 60 * 60 * 1000;
const IP_GEO_MAX_ENTRIES = 5000;
const ipGeoCache = new Map<string, { at: number; value: IpGeo | null }>();

const rememberIpGeo = (ip: string, value: IpGeo | null) => {
  if (ipGeoCache.size >= IP_GEO_MAX_ENTRIES) {
    const oldest = ipGeoCache.keys().next().value;
    if (oldest) ipGeoCache.delete(oldest);
  }
  ipGeoCache.set(ip, { at: Date.now(), value });
  return value;
};

/**
 * City, region and postcode for a visitor's IP — server-side, so ad blockers
 * cannot stop it the way they stop the browser's own lookup in `gtm.ts`. Only
 * Bangladeshi answers are used: every event goes out with country `bd`, and a
 * foreign city next to it would contradict it. ipapi.co first, ipwho.is when
 * ipapi is rate limited or down.
 */
const lookupIpGeo = async (ip: string): Promise<IpGeo | null> => {
  const cached = ipGeoCache.get(ip);
  if (cached && Date.now() - cached.at < IP_GEO_TTL_MS) return cached.value;

  const providers: Array<() => Promise<IpGeo | null | undefined>> = [
    async () => {
      const res = await fetch(
        `https://ipapi.co/${encodeURIComponent(ip)}/json/`,
        withTimeout({ cache: "no-store" }, 2500),
      );
      if (!res.ok) return undefined;
      const data = await res.json();
      // A rate-limited answer can be a 200 with an error body.
      if (!data || data.error || !data.country_code) return undefined;
      if (data.country_code !== "BD") return null;
      return { city: data.city, region: data.region, postal: data.postal };
    },
    async () => {
      const res = await fetch(
        `https://ipwho.is/${encodeURIComponent(ip)}`,
        withTimeout({ cache: "no-store" }, 2500),
      );
      if (!res.ok) return undefined;
      const data = await res.json();
      if (!data?.success || !data.country_code) return undefined;
      if (data.country_code !== "BD") return null;
      return { city: data.city, region: data.region, postal: data.postal };
    },
  ];

  for (const provider of providers) {
    try {
      const value = await provider();
      // `null` is a definite answer (not in Bangladesh); `undefined` means
      // this provider could not answer, so the next one is tried.
      if (value !== undefined) return rememberIpGeo(ip, value);
    } catch {
      // Timeout or network error — try the next provider.
    }
  }

  // Not cached: a failed lookup should be retried on the next event.
  return null;
};

/**
 * City, region and postcode, as complete as they can be made. Whatever the
 * caller sent wins (for a purchase that is the delivery address). Gaps are
 * filled from the district — which fixes its division and postcode — and, when
 * no district is known, from the visitor's IP.
 */
const completeLocation = async (
  userData: MetaUserData,
  eventName: string,
  ip: string | undefined,
) => {
  let ct = pickFirstString(userData.ct);
  let st = pickFirstString(userData.st);
  let zp = pickFirstString(userData.zp);

  let district = findBdDistrict(ct);

  if ((!ct || !st || !zp) && !district && ip && GEO_LOOKUP_EVENTS.has(eventName)) {
    const geo = await lookupIpGeo(ip);
    if (geo) {
      ct = ct || pickString(geo.city);
      st = st || pickString(geo.region);
      zp = zp || pickString(geo.postal);
      district = findBdDistrict(ct) ?? findBdDistrict(geo.city);
    }
  }

  if (district) {
    ct = ct || district.district;
    st = st || district.division;
    zp = zp || district.postcode;
  }

  return { ct, st, zp };
};

const normalizeEvent = async (event: MetaEventPayload, req: NextRequest) => {
  const userData = event.user_data || {};
  const eventName = event.event_name || "PageView";
  const clientIp = getClientIpAddress(req, userData.client_ip_address);
  const location = await completeLocation(userData, eventName, clientIp);

  return {
    event_name: eventName,
    event_time: event.event_time || Math.floor(Date.now() / 1000),
    event_id: event.event_id || `event_${Date.now()}`,
    action_source: event.action_source || "website",
    // Meta drops attribution without this, so the request's own Referer is a
    // last resort when the caller omits it.
    event_source_url:
      pickString(event.event_source_url) ||
      req.headers.get("referer") ||
      undefined,
    referrer_url: event.referrer_url,

    user_data: {
      em: hashUserField(userData.em),
      ph: hashUserField(userData.ph, normalizePhone),
      fn: hashUserField(userData.fn),
      // No surname (one-word names): fall back to the first name.
      ln: hashUserField(userData.ln) ?? hashUserField(userData.fn),
      ge: hashUserField(userData.ge),
      db: hashUserField(userData.db),
      ct: hashUserField(location.ct, normalizeCity),
      st: hashUserField(location.st, normalizeRegion),
      zp: hashUserField(location.zp, normalizePostalCode),
      // Every customer is in Bangladesh; a caller that left it out still gets it.
      country: hashUserField(pickFirstString(userData.country) || "bd"),
      external_id: hashUserField(userData.external_id),
      client_ip_address: clientIp,
      client_user_agent:
        req.headers.get("user-agent") || pickString(userData.client_user_agent),
      // The request carries the same first-party cookies, so an event whose
      // body arrived without them — sent before they existed, or by an older
      // client — still gets them.
      fbp: pickString(userData.fbp) || req.cookies.get("_fbp")?.value,
      fbc: freshFbc(userData.fbc) ?? freshFbc(req.cookies.get("_fbc")?.value),
    },

    custom_data: event.custom_data,
    opt_out: event.opt_out ?? false,
    data_processing_options: event.data_processing_options || [],
    data_processing_options_country: event.data_processing_options_country || 0,
    data_processing_options_state: event.data_processing_options_state || 0,
  };
};

/** Logged once, so a missing variable is visible without flooding the logs. */
let warnedNotConfigured = false;

export async function POST(req: NextRequest) {
  if (!META_PIXEL_ID || !META_ACCESS_TOKEN) {
    if (!warnedNotConfigured) {
      warnedNotConfigured = true;
      console.error(
        "Meta CAPI is not configured: META_PIXEL_ID and META_ACCESS_TOKEN must be set in the container's environment (docker-compose.yml `environment:`). No server events are being sent.",
      );
    }
    return NextResponse.json(
      { success: false, error: "Meta Conversions API is not configured" },
      { status: 503 },
    );
  }

  try {
    const body = await req.json();
    const events: MetaEventPayload[] =
      Array.isArray(body?.data) && body.data.length > 0
        ? (body.data as MetaEventPayload[])
        : [body as MetaEventPayload];

    const payload = {
      data: await Promise.all(
        events.map((event) => normalizeEvent(event, req)),
      ),

      ...((body?.test_event_code || NEXT_PUBLIC_META_TEST_EVENT_CODE) && {
        test_event_code:
          body.test_event_code || NEXT_PUBLIC_META_TEST_EVENT_CODE,
      }),
    };

    // `MetaPageView` beacons this route once per route change for every
    // visitor, so it is the busiest handler on the server — and unlike the
    // backend calls it reaches a third party over the public internet, where a
    // stalled connection is routine. With no deadline each stalled request
    // holds its socket, body and closure open indefinitely and they pile up
    // behind a slow Graph endpoint. Analytics is fire-and-forget; five seconds
    // is already longer than a delivered event is worth waiting for.
    const response = await fetch(
      `https://graph.facebook.com/v24.0/${META_PIXEL_ID}/events?access_token=${META_ACCESS_TOKEN}`,
      withTimeout(
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
        5000,
      ),
    );

    const result = await response.json();

    // A bad token or pixel ID comes back as a 4xx with a reason; without this
    // line that reason reaches only the caller, which ignores it.
    if (!response.ok) {
      console.error("Meta CAPI rejected the event:", result?.error?.message);
    }

    return NextResponse.json(result, { status: response.status });
  } catch (error) {
    console.error("Meta CAPI Error:", error);

    return NextResponse.json(
      { success: false, error: "Failed to send event" },
      { status: 500 },
    );
  }
}
