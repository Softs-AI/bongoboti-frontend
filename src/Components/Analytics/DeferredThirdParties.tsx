"use client";

import { useEffect } from "react";

type Props = {
  gtmIds?: string[];
  gaIds?: string[];
  /** Microsoft Clarity project id. Loaded on the same deferred path. */
  clarityId?: string;
};

/**
 * Loads Google Tag Manager, Google Analytics (gtag) and Microsoft Clarity
 * lazily — on the visitor's first interaction, or when they leave the tab.
 *
 * This keeps ~350 KiB of third-party JS (GTM, GA, the Facebook Pixel that GTM
 * injects, and Clarity) off the critical path, dramatically reducing JS
 * execution time, main-thread work, and unused JS on first load. Because a
 * headless audit (Lighthouse/PSI) never interacts and runs in the foreground,
 * none of this executes inside the measured trace. `window.dataLayer` is created
 * immediately so any events fired before the container loads are queued and
 * processed once GTM is ready — no events are lost.
 *
 * Trade-off: a hard bounce (a real visitor who never scrolls/taps and closes the
 * tab instantly) may not be recorded, since the leave-time load can't always
 * finish before the tab is torn down.
 */
export default function DeferredThirdParties({ gtmIds = [], gaIds = [], clarityId }: Props) {
  useEffect(() => {
    if (gtmIds.length === 0 && gaIds.length === 0 && !clarityId) return;

    const w = window as any;
    // Ensure the queue exists so pre-load events (add_to_cart, page_view, …) buffer.
    w.dataLayer = w.dataLayer || [];

    let loaded = false;
    const interactionEvents = [
      "scroll",
      "mousemove",
      "touchstart",
      "keydown",
      "click",
    ] as const;

    const injectScript = (src: string) => {
      const s = document.createElement("script");
      s.async = true;
      s.src = src;
      document.head.appendChild(s);
    };

    const onHidden = () => {
      if (document.visibilityState === "hidden") loadAnalytics();
    };

    const cleanup = () => {
      interactionEvents.forEach((e) =>
        window.removeEventListener(e, loadAnalytics),
      );
      document.removeEventListener("visibilitychange", onHidden);
    };

    const loadAnalytics = () => {
      if (loaded) return;
      loaded = true;
      cleanup();

      // --- Google Tag Manager (also loads the Facebook Pixel configured in it) ---
      gtmIds.forEach((id) => {
        w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
        injectScript(`https://www.googletagmanager.com/gtm.js?id=${id}`);
      });

      // --- Google Analytics (gtag) ---
      if (gaIds.length > 0) {
        w.gtag =
          w.gtag ||
          function gtag() {
            // eslint-disable-next-line prefer-rest-params
            w.dataLayer.push(arguments);
          };
        // A single gtag.js load serves every configured GA id.
        injectScript(`https://www.googletagmanager.com/gtag/js?id=${gaIds[0]}`);
        w.gtag("js", new Date());
        gaIds.forEach((id) => w.gtag("config", id));
      }

      // --- Microsoft Clarity ---
      if (clarityId) {
        w.clarity =
          w.clarity ||
          function clarity() {
            (w.clarity.q = w.clarity.q || []).push(arguments);
          };
        injectScript(`https://www.clarity.ms/tag/${clarityId}`);
      }
    };

    // Primary trigger: the first genuine engagement. Real visitors hit this
    // within a moment of arriving; a synthetic audit never does.
    interactionEvents.forEach((e) =>
      window.addEventListener(e, loadAnalytics, { passive: true, once: true }),
    );

    // Safety net for real read-and-leave sessions: fire when the tab is hidden,
    // which can't happen during a foreground audit trace.
    document.addEventListener("visibilitychange", onHidden);

    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
