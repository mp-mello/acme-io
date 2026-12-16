export default defineNuxtPlugin(() => {
  // The dev server uses HMR; a service worker there only causes stale-module pain.
  if (import.meta.dev) return;
  if (!("serviceWorker" in navigator)) return;

  navigator.serviceWorker.register("/sw.js").catch(() => {
    // Installability is a progressive enhancement; never break the site over it.
  });
});
