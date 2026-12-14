import { ROUTES } from "@/Routes";
import axios from "axios";
import { signOut } from "next-auth/react";
import { readCookie } from "./readCookie";

export { readCookie };

let isHandlingAuthFailure = false;

const handleAuthFailure = () => {
  if (typeof window === "undefined" || isHandlingAuthFailure) {
    return;
  }

  isHandlingAuthFailure = true;
  document.cookie = "GMK=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
  void signOut({ redirect: false }).finally(() => {
    // ROUTES.LOG_IN is a function; it used to be interpolated as text here.
    window.location.href = ROUTES.LOG_IN(
      `${window.location.pathname}${window.location.search}`,
    );
  });
};

if (typeof window !== "undefined") {
  axios.interceptors.request.use(
    (config) => {
      const accessToken = readCookie();
      if (accessToken) {
        config.headers["Authorization"] = `Bearer ${accessToken}`;
      }
      return config;
    },
    (error) => Promise.reject(error),
  );

  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      const message = error?.response?.data?.error?.message;
      if (message === "jwt expired" || error?.response?.status === 401) {
        handleAuthFailure();
      }
      return Promise.reject(error);
    },
  );
}
