// Service worker minimal dédié à Onde TV (scope: ./tv.html)
// Ne met pas en cache les flux audio et n'interfère pas avec le SW mobile.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // Laisse passer toutes les requêtes directement vers le réseau.
});
