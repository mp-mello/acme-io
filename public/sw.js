// Minimal service worker: enough for installability, no offline cache yet.
// Add a precache/runtime strategy here (or adopt Workbox) when offline support is required.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// A fetch handler is part of the installability criteria in Chromium.
self.addEventListener("fetch", () => {});
