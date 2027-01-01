// Service Worker für LootOrbit (früher Space Jack): eigene App, komplett offline spielbar.
// Bei Änderungen an index.html die Versionsnummer erhöhen.
const CACHE = "spacejack-v454";
const CORE = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png", "icons/logo.png", "peerjs.min.js"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => (k.startsWith("spacejack-")||k.startsWith("gluecksritter-")) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.endsWith("/live.json")) return; // Live-Einstellungen immer frisch aus dem Netz
  // Seite: erst Netz (Updates), offline aus dem Speicher
  if (req.mode === "navigate") {
    e.respondWith(fetch(req.url, { cache: "no-cache" }).then(r => {
      const game = /\/(index\.html)?$/.test(url.pathname);
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(game ? "index.html" : req, copy)); }
      return r;
    }).catch(() => /\/(index\.html)?$/.test(url.pathname) ? caches.match("index.html") : caches.match(req)));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.status === 200 && !req.headers.has("range")) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {}); }
    return r;
  })));
});
