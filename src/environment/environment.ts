export const IS_PRODUCTION = process.env.NEXT_PUBLIC_APP_ENV === "production";

export const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

/**
 * Base URL for fetches made *on the server* — layout data, page data, anything
 * rendered before the HTML is flushed.
 *
 * The Next server and the API run on the same host, so `BASE_URL` sends every
 * one of those requests out to the public hostname and back in: a DNS lookup, a
 * TCP connect and a TLS handshake through the reverse proxy, to reach a process
 * listening on loopback. Rendering the homepage does that ten times.
 *
 * Set `INTERNAL_API_URL` (e.g. `http://127.0.0.1:5000/v1`) in the server's
 * environment to talk to it directly instead. It is deliberately *not*
 * `NEXT_PUBLIC_`: an internal address is useless to the browser, and inlining
 * one into the client bundle would break every request it makes. Unset, this
 * falls back to the public URL and nothing changes.
 */
export const SERVER_BASE_URL = process.env.INTERNAL_API_URL || BASE_URL;
export const BASE_URL_ADMIN = process.env.NEXT_PUBLIC_API_URL_ADMIN;
export const AWS_IMAGE_URL = process.env.NEXT_PUBLIC_AWS_IMAGE_URL;
export const META_PIXEL_ID = process.env.META_PIXEL_ID;
export const META_ACCESS_TOKEN = process.env.META_ACCESS_TOKEN;
export const NEXT_PUBLIC_META_TEST_EVENT_CODE =
  process.env.NEXT_PUBLIC_META_TEST_EVENT_CODE;
