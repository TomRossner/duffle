/** The device cache holding the offline copy of a traveler's trips. public/sw.js and offline.html use the same names. */
export const OFFLINE_CACHE = "duffle-offline";
export const OFFLINE_DATA_URL = "/offline-data/trips.json";
/** Document files kept with the offline copy, at most this many bytes in all. */
export const OFFLINE_FILES_BUDGET = 30 * 1024 * 1024;
/** How often the copy is refreshed while the app is open. */
export const OFFLINE_REFRESH_MS = 15 * 60 * 1000;

export async function clearOfflineCopy() {
  if (typeof caches === "undefined") return;
  await caches.delete(OFFLINE_CACHE);
}
