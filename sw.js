/* Speak Lab — funciona sin conexión tras la primera visita */
const CACHE = "speaklab-v8";
const FILES = [
  "./", "index.html", "manifest.webmanifest", "css/styles.css",
  "data/m0-pronunciacion.js", "data/content.js", "data/dialogos.js",
  "js/core.js", "js/speech.js", "js/views.js", "js/learn.js", "js/extra.js", "js/app.js",
  "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Red primero (para ver siempre la versión nueva) y caché si no hay internet */
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then((r) => {
      const copy = r.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request).then((m) => m || caches.match("index.html")))
  );
});
