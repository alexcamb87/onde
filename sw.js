const CACHE_NAME = "onde-shell-v38";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./vendor/d3-array.min.js",
  "./vendor/d3-geo.min.js",
  "./vendor/topojson-client.min.js",
  "./vendor/countries-110m.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Laisser passer en direct les flux audio, l'API RadioBrowser et toute requête externe
  if (
    url.origin !== self.location.origin ||
    url.hostname.includes("radio-browser.info") ||
    request.destination === "audio" ||
    request.destination === "video"
  ) {
    return;
  }

  // Navigation : réseau d'abord, puis cache en secours
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          }
          return response;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // Manifest : réseau d'abord pour ne pas bloquer ses mises à jour, puis cache en secours
  if (url.pathname.endsWith("/manifest.json")) {
    event.respondWith(
      fetch(request, { cache: "no-cache" })
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("./manifest.json", copy));
          }
          return response;
        })
        .catch(() => caches.match("./manifest.json"))
    );
    return;
  }

  // Fichiers statiques de l'interface : cache d'abord, puis réseau
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
