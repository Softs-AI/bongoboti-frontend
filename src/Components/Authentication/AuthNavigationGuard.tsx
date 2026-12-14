"use client";
import { ROUTES } from "@/Routes";
import { readCookie } from "@/services/readCookie";
import { getUserHeaderDetailsApi } from "@/services/userServices";
import {
  currentPathForRedirect,
  isContactInfoComplete,
  rememberLastPath,
} from "@/utils/authRedirect";
import { useQuery } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const isAuthPath = (path: string) => path.startsWith("/auth") || path.startsWith("/api");

/**
 * 1. Remembers the last real page this tab visited, so a "Log in" link that
 *    doesn't carry ?redirect= still brings the customer back afterwards.
 * 2. Sends Google accounts without a phone number / address to the
 *    complete-profile step until they fill it in.
 */
const AuthNavigationGuard = () => {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const isLoggedIn = Boolean(readCookie());

  useEffect(() => {
    if (!isAuthPath(pathname)) rememberLastPath(currentPathForRedirect());
  }, [pathname]);

  // Same query the header already runs, so this adds no request.
  const { api, getKey } = getUserHeaderDetailsApi();
  const { data } = useQuery(getKey(), api, {
    enabled: isLoggedIn,
    refetchOnWindowFocus: false,
  });
  const user = data?.userDetails;

  useEffect(() => {
    if (!user || isAuthPath(pathname)) return;
    if (user.signUpMethod === "google" && !isContactInfoComplete(user)) {
      router.replace(ROUTES.COMPLETE_PROFILE(currentPathForRedirect()));
    }
  }, [user, pathname, router]);

  return null;
};

export default AuthNavigationGuard;
