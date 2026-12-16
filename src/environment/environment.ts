export const IS_PRODUCTION = process.env.NEXT_PUBLIC_APP_ENV === "production";

// Every backend call (browser and server) goes to the public API.
export const API_ORIGIN = "https://api.bongoboti.com/v1";

export const BASE_URL = API_ORIGIN;
export const SERVER_BASE_URL = API_ORIGIN;
export const BASE_URL_ADMIN = `${API_ORIGIN}/admin`;
export const AWS_IMAGE_URL = process.env.NEXT_PUBLIC_AWS_IMAGE_URL;
export const META_PIXEL_ID = process.env.META_PIXEL_ID;
export const META_ACCESS_TOKEN = process.env.META_ACCESS_TOKEN;
export const NEXT_PUBLIC_META_TEST_EVENT_CODE =
  process.env.NEXT_PUBLIC_META_TEST_EVENT_CODE;
