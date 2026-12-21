// Packstork's service worker: makes the app installable, keeps built assets on the device so it opens fast,
// shows an offline page when there's no connection, and delivers push notifications.
// Pages and API responses are never cached here. The one exception is the offline copy of the signed-in
// traveler's current and coming trips, which the app writes to its own cache (src/components/offline-saver.tsx)
// and wipes on sign-out; the offline page reads it, and document files fall back to it without a connection.
const CACHE = "packstork-v3";
const OFFLINE_CACHE = "duffle-offline";
const OFFLINE_URL = "/offline.html";
const PRECACHE = [OFFLINE_URL, "/icons/icon-192.png", "/icons/icon-512.png", "/icons/badge-96.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE && key !== OFFLINE_CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Pages: always from the network; the offline page when that fails.
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_URL)));
    return;
  }

  // A trip document: the network first, then the offline copy.
  if (url.pathname.startsWith("/api/files/")) {
    event.respondWith(
      fetch(request).catch(() =>
        caches.open(OFFLINE_CACHE).then((cache) => cache.match(request)).then((cached) => cached || Response.error()),
      ),
    );
    return;
  }

  // Next's built files have a content hash in their name, so a cached copy never goes stale.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          }),
      ),
    );
  }
});

self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  event.waitUntil(
    self.registration.showNotification(data.title || "Packstork", {
      body: data.body || "",
      icon: "/icons/icon-192.png",
      badge: "/icons/badge-96.png",
      data: { href: data.href || "/trips" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const href = event.notification.data?.href || "/trips";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      // Reuse an open Packstork window rather than stacking a new one.
      const open = windows.find((client) => new URL(client.url).origin === self.location.origin);
      if (open) return open.navigate(href).then((client) => (client || open).focus());
      return self.clients.openWindow(href);
    }),
  );
});
