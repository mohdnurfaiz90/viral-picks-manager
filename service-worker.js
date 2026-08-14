const CACHE_NAME = "viral-picks-manager-v1";
const APP_SHELL = [
  "/viral-picks-manager/",
  "/viral-picks-manager/index.html",
  "/viral-picks-manager/styles.css?v=9",
  "/viral-picks-manager/manager.js?v=11",
  "/viral-picks-manager/data-service.js?v=3",
  "/viral-picks-manager/config.js?v=3",
  "/viral-picks-manager/legacy-images.js?v=4",
  "/viral-picks-manager/pwa.js?v=9",
  "/viral-picks-manager/app.webmanifest?v=1",
  "/viral-picks-manager/assets/viral-picks-profile.png",
  "/viral-picks-manager/assets/icon-192.png",
  "/viral-picks-manager/assets/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);

  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
        if (response.ok) caches.open(CACHE_NAME).then((cache) => cache.put(event.request, response.clone()));
        return response;
      }))
    );
    return;
  }

  if (url.hostname.endsWith("supabase.co") && url.pathname.includes("/rest/v1/products")) {
    event.respondWith(
      fetch(event.request).then((response) => {
        if (response.ok) caches.open(CACHE_NAME).then((cache) => cache.put(event.request, response.clone()));
        return response;
      }).catch(() => caches.match(event.request))
    );
  }
});
