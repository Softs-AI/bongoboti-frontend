"use client";

import { resolveDeliveryZoneAction } from "@/actions/geo";
import { useCallback, useEffect, useRef } from "react";

/**
 * Pre-selects the delivery zone from where the visitor's IP says they are.
 *
 * Every checkout opens on "inside dhaka", which is right for the capital and
 * silently undercharges everyone else by 70 taka until they notice the radio.
 * This looks the visitor up once on mount and moves the selection if they are
 * somewhere else.
 *
 * The customer still decides. The setter this returns is the one the form
 * should be given: calling it marks the choice as theirs, and the lookup —
 * which may land a second or two later — will not touch the selection again.
 *
 * Pass a stable `setDelivery`; a `useState` setter already is one.
 */
export function useAutoDeliveryZone(setDelivery: (zone: string) => void) {
  const pickedManually = useRef(false);

  useEffect(() => {
    let cancelled = false;

    // The address the data layer stored, offered to the server for the case
    // where the request itself arrives without a forwarded one.
    let storedIp: string | undefined;
    try {
      storedIp = localStorage.getItem("ip_address") ?? undefined;
    } catch {
      // Storage can throw when the browser blocks site data.
    }

    void resolveDeliveryZoneAction(storedIp)
      .then((zone) => {
        // `null` means the lookup could not tell — leave the default alone
        // rather than guess and overcharge somebody.
        if (cancelled || pickedManually.current || !zone) return;
        setDelivery(zone);
      })
      .catch(() => {
        // Same as an unknown location: keep the default.
      });

    return () => {
      cancelled = true;
    };
  }, [setDelivery]);

  return useCallback(
    (zone: string) => {
      pickedManually.current = true;
      setDelivery(zone);
    },
    [setDelivery],
  );
}
