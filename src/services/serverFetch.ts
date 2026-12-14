/**
 * Every server-side request to the backend, with a deadline on it.
 *
 * Nothing in this app used to set one. A `fetch` with no timeout waits as long
 * as the other end keeps the socket open, which is how a Vercel build died:
 * page generation sat on a request to the API until the platform killed the
 * worker at 60 seconds, retried twice, and failed the deploy. The endpoints
 * answer in about 300ms, so anything past a few seconds is not slow, it is
 * stuck — and a render that gives up quickly can still show a degraded page,
 * while one that hangs shows nothing at all.
 */

/** Generous next to a ~300ms p50, tight next to a 60s worker limit. */
export const SERVER_FETCH_TIMEOUT_MS = 8000;

export function withTimeout(
  init: RequestInit = {},
  timeoutMs: number = SERVER_FETCH_TIMEOUT_MS,
): RequestInit {
  // Next strips the signal when it revalidates a cached entry in the
  // background, and decides cacheability from `cache`/`next` alone, so adding
  // one here does not opt the request out of the data cache.
  return { ...init, signal: AbortSignal.timeout(timeoutMs) };
}
