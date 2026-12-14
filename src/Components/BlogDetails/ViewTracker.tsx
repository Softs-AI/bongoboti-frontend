"use client";

import { BASE_URL } from "@/environment/environment";
import { useEffect } from "react";

/** Counts one view per post per browser session (pages are cached, so the
    count can't happen on the server). */
const ViewTracker = ({ slug }: { slug: string }) => {
  useEffect(() => {
    const key = `blog-viewed:${slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
    } catch {
      /* storage blocked: still count */
    }
    const timer = setTimeout(() => {
      try {
        sessionStorage.setItem(key, "1");
      } catch {
        /* ignore */
      }
      fetch(`${BASE_URL}/blogs/view/${encodeURIComponent(slug)}`, {
        method: "POST",
        keepalive: true,
      }).catch(() => undefined);
    }, 4000); // a real read, not a bounce
    return () => clearTimeout(timer);
  }, [slug]);
  return null;
};

export default ViewTracker;
