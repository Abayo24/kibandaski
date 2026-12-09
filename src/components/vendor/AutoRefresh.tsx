"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Re-fetches the page data every `seconds` while the tab is visible, and
 * shows the number of new orders in the browser tab title.
 */
export function AutoRefresh({ seconds = 30, newOrders = 0 }: { seconds?: number; newOrders?: number }) {
  const router = useRouter();
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const id = setInterval(tick, seconds * 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [router, seconds]);

  useEffect(() => {
    const base = document.title.replace(/^\(\d+\)\s*/, "");
    document.title = newOrders > 0 ? `(${newOrders}) ${base}` : base;
  }, [newOrders]);

  return null;
}
