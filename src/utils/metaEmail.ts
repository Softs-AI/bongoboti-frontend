/**
 * The visitor's email for Meta matching, remembered across visits.
 *
 * Checkout makes email optional and most customers skip it, so a Purchase
 * usually arrives without one even when the same person gave it earlier — at
 * sign-up, login, or a previous order. Whenever any event carries an email it
 * is kept here, and events without one reuse it.
 *
 * Only the SHA-256 hash is stored (the same hash Meta expects), never the
 * address itself, and only in this site's own storage. A browser cannot read
 * another site's cookies, so an email the visitor never gave this site cannot
 * be obtained at all.
 */

import { normalizePhone } from "@/utils/metaUserData";

const STORAGE_KEY = "gmk_meta_em";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Meta's normalisation: trimmed, lowercase. */
export const cleanEmail = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  const email = value.trim().toLowerCase();
  return EMAIL_PATTERN.test(email) ? email : undefined;
};

const sha256 = async (value: string) => {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
};

export const rememberEmail = async (value: unknown) => {
  const email = cleanEmail(value);
  if (!email || typeof window === "undefined" || !crypto?.subtle) return;
  try {
    localStorage.setItem(STORAGE_KEY, await sha256(email));
  } catch {
    // Storage blocked or full — the email still goes out on this event.
  }
};

/** The remembered email's SHA-256, or nothing. */
export const getRememberedEmailHash = (): string | undefined => {
  if (typeof window === "undefined") return undefined;
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value && /^[a-f0-9]{64}$/.test(value) ? value : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Phone and name, remembered the same way (hashed, this site's storage only).
 * ViewContent fires long before anyone fills a form, so a returning customer's
 * contact details can only come from an earlier order or login.
 */
const IDENTITY_KEY = "gmk_meta_id";
type StoredIdentity = { ph?: string; fn?: string; ln?: string };

const normalizeName = (value: unknown) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

export const rememberIdentity = async (input: {
  phone?: string;
  firstName?: string;
  lastName?: string;
}) => {
  if (typeof window === "undefined" || !crypto?.subtle) return;
  try {
    const stored: StoredIdentity = JSON.parse(
      localStorage.getItem(IDENTITY_KEY) || "{}",
    );
    const phone = normalizePhone(input.phone ?? "");
    // 880 + 10 digits: anything else is not a usable Bangladeshi number.
    if (/^8801\d{9}$/.test(phone)) stored.ph = await sha256(phone);
    const fn = normalizeName(input.firstName);
    const ln = normalizeName(input.lastName);
    if (fn) stored.fn = await sha256(fn);
    if (ln) stored.ln = await sha256(ln);
    localStorage.setItem(IDENTITY_KEY, JSON.stringify(stored));
  } catch {
    // Storage blocked — events still carry whatever they were given.
  }
};

export const getRememberedIdentity = (): StoredIdentity => {
  if (typeof window === "undefined") return {};
  try {
    const raw = JSON.parse(localStorage.getItem(IDENTITY_KEY) || "{}");
    const ok = (v: unknown) =>
      typeof v === "string" && /^[a-f0-9]{64}$/.test(v) ? v : undefined;
    return { ph: ok(raw.ph), fn: ok(raw.fn), ln: ok(raw.ln) };
  } catch {
    return {};
  }
};
