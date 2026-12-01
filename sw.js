const CACHE = "129-gala-seating-v3";
const entry = new URL("./index.html", self.location.href).href;

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.add(new Request(entry, { cache: "reload" })))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith("129-gala-seating-") && key !== CACHE).map(key => caches.delete(key)),
  )).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.mode !== "navigate" || url.origin !== self.location.origin) return;
  const { pathname } = new URL(entry);
  if (url.pathname !== pathname && url.pathname !== pathname.replace(/index\.html$/, "")) return;
  event.respondWith(fetch(event.request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE).then(cache => cache.put(entry, copy)));
    }
    return response;
  }).catch(() => caches.match(entry)));
});
