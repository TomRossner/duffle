"use client";

import { useEffect } from "react";
import {
  clearOfflineCopy,
  OFFLINE_CACHE,
  OFFLINE_DATA_URL,
  OFFLINE_FILES_BUDGET,
  OFFLINE_REFRESH_MS,
} from "@/lib/offline-cache";

type Snapshot = { userId: string; savedAt: string; trips: { files: { url: string }[] }[] };

async function saveCopy(userId: string) {
  const cache = await caches.open(OFFLINE_CACHE);
  const previous = await cache.match(OFFLINE_DATA_URL);
  const old = previous ? ((await previous.json().catch(() => null)) as Snapshot | null) : null;
  // Another person used this device: nothing of theirs stays.
  if (old && old.userId !== userId) {
    await clearOfflineCopy();
    return saveCopy(userId);
  }
  if (old && Date.now() - Date.parse(old.savedAt) < OFFLINE_REFRESH_MS) return;

  const response = await fetch("/api/offline", { cache: "no-store" });
  if (!response.ok) return;
  const snapshot = (await response.json()) as Snapshot;
  if (snapshot.userId !== userId) return;
  await cache.put(OFFLINE_DATA_URL, new Response(JSON.stringify(snapshot), { headers: { "Content-Type": "application/json" } }));

  // Each trip's documents, newest trips first, until the budget is spent. Files no longer listed go.
  const wanted = new Set(snapshot.trips.flatMap((trip) => trip.files.map((file) => new URL(file.url, location.origin).href)));
  for (const request of await cache.keys()) {
    if (request.url.includes("/api/files/") && !wanted.has(request.url)) await cache.delete(request);
  }
  let used = 0;
  for (const url of wanted) {
    const cached = await cache.match(url);
    if (cached) {
      used += Number(cached.headers.get("content-length") ?? 0) || (await cached.clone().blob()).size;
      continue;
    }
    const file = await fetch(url, { cache: "no-store" }).catch(() => null);
    if (!file?.ok) continue;
    const size = (await file.clone().blob()).size;
    if (used + size > OFFLINE_FILES_BUDGET) continue;
    used += size;
    await cache.put(url, file);
  }
}

/**
 * Keeps a read-only copy of the traveler's current and coming trips (the next two weeks) on the device, so
 * the offline page can show the schedule, stays and documents without a connection. It refreshes at most
 * every 15 minutes while the app is open.
 */
export function OfflineSaver({ userId }: { userId: string }) {
  useEffect(() => {
    if (typeof caches === "undefined") return;
    const run = () => void saveCopy(userId).catch(() => {});
    const idle = window.requestIdleCallback ? window.requestIdleCallback(run, { timeout: 5000 }) : window.setTimeout(run, 2000);
    const timer = window.setInterval(run, OFFLINE_REFRESH_MS);
    return () => {
      window.cancelIdleCallback?.(idle);
      window.clearTimeout(idle);
      window.clearInterval(timer);
    };
  }, [userId]);
  return null;
}

/** Wipes the offline copy whenever nobody is signed in, such as right after signing out. */
export function OfflineCopyGuard({ signedIn }: { signedIn: boolean }) {
  useEffect(() => {
    if (!signedIn) void clearOfflineCopy().catch(() => {});
  }, [signedIn]);
  return null;
}
