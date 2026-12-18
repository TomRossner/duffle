"use client";

import { useEffect } from "react";

/** Registers /sw.js on every page, so Duffle can be installed and shows an offline page without a connection. */
export function ServiceWorker() {
  useEffect(() => {
    // Skipped in development, where a cached build would hide fresh changes.
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
  }, []);
  return null;
}
