import Cookies from "js-cookie";

/**
 * First-party identifiers for Meta events.
 *
 * Meta matches a server event to a person using `fbp`, `fbc` and `external_id`.
 * When those are missing it falls back to IP and user agent, which cannot tell
 * apart the many people behind one mobile-carrier or household NAT — the
 * "client IP associated with multiple users" warning in Events Manager.
 *
 * All three were effectively absent here:
 *
 * - `_fbp` and `_fbc` are written by the Meta Pixel, and the pixel arrives via
 *   GTM, which is deliberately held back until the visitor interacts. Events
 *   fired before that carried neither.
 * - `external_id` came from a `sessionId` cookie set with no expiry, so it was
 *   a *session* cookie: a new identity every time the browser restarted, and
 *   reset again after each order.
 *
 * So the cookies are created here instead, in the format Meta specifies, before
 * any event is sent. The pixel reuses an existing `_fbp`/`_fbc` rather than
 * overwriting it, so the browser and server events agree on the same person.
 */

const FBP_COOKIE = "_fbp";
const FBC_COOKIE = "_fbc";
/** Separate from `sessionId`, which the checkout flow resets on purpose. */
const VISITOR_COOKIE = "gmk_vid";

/** Meta expires both of its own cookies after 90 days. */
const META_COOKIE_DAYS = 90;
const VISITOR_COOKIE_DAYS = 365;

/**
 * Widest domain we can safely write to, so the value holds across `www` and any
 * subdomain — matching where the pixel would put it. Hosts without a dot
 * (localhost) get no domain attribute at all, which browsers require.
 */
const cookieDomain = (): string | undefined => {
  const { hostname } = window.location;
  if (!hostname.includes(".") || /^[\d.]+$/.test(hostname)) return undefined;
  return `.${hostname.replace(/^www\./, "")}`;
};

const writeCookie = (name: string, value: string, days: number) => {
  Cookies.set(name, value, {
    expires: days,
    domain: cookieDomain(),
    sameSite: "Lax",
    secure: window.location.protocol === "https:",
  });
};

/**
 * `fb.<subdomain-index>.<created-ms>.<random>` — the format Meta documents and
 * the pixel itself writes.
 */
export const getOrCreateFbp = (): string => {
  const existing = Cookies.get(FBP_COOKIE);
  if (existing) return existing;

  const random = Math.floor(Math.random() * 10_000_000_000);
  const fbp = `fb.1.${Date.now()}.${random}`;
  writeCookie(FBP_COOKIE, fbp, META_COOKIE_DAYS);
  return fbp;
};

/** Meta rejects a click ID more than 90 days after the click. */
const FBC_MAX_AGE_MS = META_COOKIE_DAYS * 24 * 60 * 60 * 1000;

/**
 * Whether an `fbc` value (`fb.<subdomain>.<creationTime>.<fbclid>[.<token>]`)
 * is still inside Meta's 90-day window. The cookie's own expiry is no guide:
 * the Parameter Builder rewrites `_fbc` with a fresh 90-day lifetime on every
 * visit but keeps the original click time, so a returning visitor's cookie can
 * outlive the click it records by months — the "expired fbclid" Meta flags.
 */
export const isFbcFresh = (value: string): boolean => {
  const created = Number(value.split(".")[2]);
  if (!Number.isFinite(created) || created <= 0) return false;
  // Millisecond timestamps are 13 digits; accept seconds too, just in case.
  const createdMs = created < 1e12 ? created * 1000 : created;
  const age = Date.now() - createdMs;
  return age >= -24 * 60 * 60 * 1000 && age <= FBC_MAX_AGE_MS;
};

/** Removes an `_fbc` that has outlived the 90-day window, wherever it was
 * written — ours and the Parameter Builder's may sit on different domains. */
const dropExpiredFbc = () => {
  const existing = Cookies.get(FBC_COOKIE);
  if (!existing || isFbcFresh(existing)) return;
  Cookies.remove(FBC_COOKIE, { path: "/" });
  const domain = cookieDomain();
  if (domain) Cookies.remove(FBC_COOKIE, { path: "/", domain });
};

/**
 * The click identifier, built from `fbclid` in the URL. Only an ad click has
 * one, so this returns whatever already exists otherwise — never a fabricated
 * value, which would claim an attribution that did not happen. An expired one
 * is discarded rather than reported.
 */
export const getOrCreateFbc = (): string => {
  dropExpiredFbc();
  const existing = Cookies.get(FBC_COOKIE);
  if (existing) return existing;

  const fbclid = new URLSearchParams(window.location.search).get("fbclid");
  if (!fbclid) return "";

  const fbc = `fb.1.${Date.now()}.${fbclid}`;
  writeCookie(FBC_COOKIE, fbc, META_COOKIE_DAYS);
  return fbc;
};

/**
 * A stable per-browser id, used as `external_id` when nobody is signed in. A
 * signed-in visitor's own user id is always preferred by the callers.
 */
export const getVisitorId = (): string => {
  const existing = Cookies.get(VISITOR_COOKIE);
  if (existing) return existing;

  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  writeCookie(VISITOR_COOKIE, id, VISITOR_COOKIE_DAYS);
  return id;
};

/*
|------------------------------------------------------------------------------
| Meta Parameter Builder
|------------------------------------------------------------------------------
| Meta's own client library for the three identifiers Events Manager kept
| flagging. It does what the cookie helpers above cannot:
|
| - `_fbc`: finds `fbclid` in the referrer as well as the URL, replaces an
|   older click with a newer one, and — the big one for this site, where most
|   ad traffic opens inside the Facebook and Instagram apps — recovers the
|   click ID from the in-app browser when the URL does not carry it. That is
|   how the Pixel had an fbc while the server sent an empty one.
| - `_fbi`: the visitor's IP as the Pixel sees it. The API host is IPv4-only,
|   so the address on our own request is always IPv4, while the Pixel reports
|   IPv6 for dual-stack phones. A dual-stack lookup returns the IPv6 address
|   when the visitor has one, which is what Meta asks for.
|
| It runs once per page load and events wait for it briefly. It never blocks
| one for long: if it is slow or fails, the event goes out with what the
| helpers above already have, as before.
*/

/**
 * Asked together. The first answers only over IPv6, so it succeeds exactly when
 * the visitor has an IPv6 address — the one Meta's Pixel reports for them. The
 * second is dual-stack and is the fallback for visitors without IPv6, and for
 * the case where the first is blocked. Relying on the dual-stack one alone
 * could return IPv4 to a visitor who has both, which is the mismatch Events
 * Manager flags.
 */
const IP_LOOKUP_URLS = ["https://api6.ipify.org", "https://api64.ipify.org"];
const IP_LOOKUP_TIMEOUT_MS = 1500;
/** The longest any event waits for collection before sending anyway. */
const COLLECT_WAIT_MS = 2500;

let collection: Promise<void> | null = null;

const fetchIp = async (url: string): Promise<string> => {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(IP_LOOKUP_TIMEOUT_MS),
  });
  const ip = (await res.text()).trim();
  // An error page from a blocker or a proxy is not an address.
  if (!isIp(ip)) throw new Error("not an IP address");
  return ip;
};

/** IPv6 if any lookup found one, else whatever IPv4 came back. Bounded by the
 * lookups' own timeout, since they run side by side. */
const lookupClientIp = async (): Promise<string> => {
  const settled = await Promise.allSettled(IP_LOOKUP_URLS.map(fetchIp));
  const found = settled.flatMap((result) =>
    result.status === "fulfilled" ? [result.value] : [],
  );
  const best = found.find((ip) => ip.includes(":")) ?? found[0];
  if (!best) throw new Error("no IP address found");
  return best;
};

/**
 * Starts the Parameter Builder once per page load and waits for it, but never
 * longer than `COLLECT_WAIT_MS`. Safe to call from every event.
 */
export const collectMetaParams = (): Promise<void> => {
  if (typeof window === "undefined") return Promise.resolve();

  if (!collection) {
    // Before the builder sees it: it would otherwise renew a dead click ID's
    // cookie for another 90 days. A new ad click in the URL still wins.
    dropExpiredFbc();
    // Imported here, not at the top: the bundle touches `self` as it loads,
    // which does not exist during server rendering. It also keeps the
    // library out of the first page load's JavaScript.
    collection = import("meta-capi-param-builder-clientjs")
      .then((builder) =>
        builder.processAndCollectAllParams(
          window.location.href,
          lookupClientIp,
        ),
      )
      .then(() => undefined)
      .catch(() => {
        // Ad blockers and privacy modes block the lookup; nothing to do.
      });
  }

  return Promise.race([
    collection,
    new Promise<void>((resolve) => setTimeout(resolve, COLLECT_WAIT_MS)),
  ]);
};

const IPV4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
const IPV6 = /^[0-9a-f:]+$/i;

const isIp = (value: string) =>
  IPV4.test(value) || (value.includes(":") && IPV6.test(value));

/**
 * The address from `_fbi`. The library stores it as `<ip>.<token>`, where the
 * token marks the SDK version, so the token is stripped and what remains must
 * be a real IP.
 */
const readClientIp = (): string => {
  const raw = Cookies.get("_fbi");
  if (!raw) return "";
  if (isIp(raw)) return raw;

  const lastDot = raw.lastIndexOf(".");
  const candidate = lastDot > 0 ? raw.slice(0, lastDot) : "";
  return isIp(candidate) ? candidate : "";
};

/** The identifiers every Meta event should carry. For the fullest set, await
 * `collectMetaParams()` first. */
export const getMetaIdentity = () => ({
  fbp: getOrCreateFbp(),
  fbc: getOrCreateFbc(),
  visitorId: getVisitorId(),
  /** IPv6 when the visitor has it, else IPv4; empty when unknown. */
  clientIp: readClientIp(),
});
