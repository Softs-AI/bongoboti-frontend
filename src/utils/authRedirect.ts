/**
 * Where to send someone after they log in / sign up.
 *
 * The target comes from the URL (`?redirect=`) or, when a link didn't pass
 * one, from the last page they looked at (remembered per tab). Everything is
 * forced to be an on-site path so the login page can't be used to bounce
 * people to another website.
 */

const LAST_PATH_KEY = "gmk:lastPath";

/** Pages that must never be the destination after logging in. */
const NON_RETURNABLE_PREFIXES = ["/auth", "/api", "/success"];

export const sanitizeRedirect = (value?: string | null): string => {
  if (!value || typeof value !== "string") return "";
  let path = value.trim();
  try {
    path = decodeURIComponent(path);
  } catch {
    return "";
  }
  // Only same-site relative paths: "/x" — not "//evil.com", "/\evil.com",
  // "https://…" or "javascript:…".
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) {
    return "";
  }
  if (NON_RETURNABLE_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`) || path.startsWith(`${p}?`))) {
    return "";
  }
  return path;
};

export const rememberLastPath = (path: string) => {
  const safe = sanitizeRedirect(path);
  if (!safe) return;
  try {
    sessionStorage.setItem(LAST_PATH_KEY, safe);
  } catch {
    /* storage blocked: the ?redirect= param still works */
  }
};

export const getRememberedPath = () => {
  try {
    return sanitizeRedirect(sessionStorage.getItem(LAST_PATH_KEY));
  } catch {
    return "";
  }
};

/** Explicit `?redirect=` wins, then the last visited page, then home. */
export const resolveRedirectTarget = (fromQuery?: string | null) =>
  sanitizeRedirect(fromQuery) || getRememberedPath() || "/";

/** Reads `?redirect=` (and the older `?redirectUrl=`) from search params. */
export const readRedirectParam = (params: {
  get: (key: string) => string | null;
}) => params.get("redirect") || params.get("redirectUrl") || "";

/** Current page as a redirect value (path + query). */
export const currentPathForRedirect = () =>
  typeof window === "undefined"
    ? ""
    : `${window.location.pathname}${window.location.search}`;

/** Phone + address are required on every account (Google sign-ups included). */
export const isContactInfoComplete = (user?: {
  mobileNumber?: string;
  deliveryAddress?: string;
} | null) => {
  if (!user) return true; // unknown yet: don't block
  const digits = String(user.mobileNumber ?? "").replace(/\D/g, "");
  let local = digits.startsWith("88") ? digits.slice(2) : digits;
  if (local.length === 10 && local.startsWith("1")) local = `0${local}`;
  return /^01[3-9]\d{8}$/.test(local) && Boolean(String(user.deliveryAddress ?? "").trim());
};
