import { QueryCache, QueryClient } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import { toast } from "react-hot-toast";

export const isAxiosError = (error: any): error is AxiosError<unknown> => {
  return axios.isAxiosError(error);
};
/**
 * A finite `cacheTime` must never reach the server.
 *
 * Building a query schedules `setTimeout(cacheTime)` to garbage-collect it —
 * see `Removable.scheduleGc` in query-core. In the browser that timer fires and
 * the tab moves on. On the server it is a leak with three compounding effects,
 * because a QueryClient is created per request (below) and every SSR render of
 * `LocalDataProvider` builds nine queries seeded with the whole layout payload:
 *
 *   1. The pending timer holds the Query, which holds the QueryCache, the
 *      client and every byte of `initialData` — all of it unreachable to the
 *      request but unreachable to the collector too, for a full hour.
 *   2. Those timers keep the event loop referenced, so the handle count climbs
 *      with traffic instead of draining.
 *   3. The heap that results is nearly all live-but-dead objects, so every
 *      major GC rescans it and finds nothing to free — this is the CPU cost.
 *
 * Measured against the standalone production server: 600 requests to `/` left
 * 3510 pending Timeout handles alive, and none at all with this guard in place.
 * The layout payload is ~54KB of JSON per request, so at a steady 1 req/s the
 * hour-long window retains roughly 3600 copies of it — which is the 800MB.
 *
 * `Infinity` is not "cache forever" here — `isValidTimeout` rejects it, so no
 * timer is scheduled at all and the per-request client is collected normally as
 * soon as the response is sent. It is also what query-core itself defaults to
 * on the server; the explicit hour was silently overriding that.
 */
const isServer = typeof window === "undefined";

const makeQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: Infinity,
        cacheTime: isServer ? Infinity : 1000 * 60 * 60, // 1 hour in the browser
        retry: 1,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
      },
      mutations: {
        retry: 1,
      },
    },
    queryCache: new QueryCache({
      onError: (err: any) => {
        if (isAxiosError(err)) {
          // Auth failures are handled once in apiResource axios interceptors.
          if (err?.response?.status === 401 && typeof window !== "undefined") {
            return;
          }
          if (err?.response?.status === 400) {
            toast.error(`${err}`, {
              id: `${err}`,
            });
            return;
          }
          if (
            err?.response?.status != null &&
            err?.response?.status >= 400 &&
            err?.response?.status < 500
          ) {
            toast.error(`${err}`, {
              id: `${err}`,
            });
          }
        }
      },
    }),
  });

/**
 * A client per server request, one client for the browser tab.
 *
 * On the server the module lives for the life of the process, so a single
 * shared client would let one visitor's SSR write their cart and wishlist into
 * a cache the next visitor's render reads back — `initialData` only applies to
 * a cache entry that does not exist yet. Every request therefore gets its own.
 * In the browser there is exactly one visitor, so the singleton is what keeps
 * cached data alive across client-side navigations.
 */
let browserQueryClient: QueryClient | undefined;

export const getQueryClient = () => {
  if (isServer) {
    return makeQueryClient();
  }

  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }

  return browserQueryClient;
};
