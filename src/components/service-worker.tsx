"use client";

import { useEffect } from "react";
import { listenForInstallPrompt } from "@/lib/install-prompt";

/**
 * Registers /sw.js on every page, so Packstork can be installed and shows an offline page without a connection.
 * Also catches the browser's install prompt early, for the install button on the profile page.
 */
export function ServiceWorker() {
  useEffect(() => {
    listenForInstallPrompt();
    // Skipped in development, where a cached build would hide fresh changes.
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
  }, []);
  return null;
}
