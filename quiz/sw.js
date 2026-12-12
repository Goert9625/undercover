// Service Worker für BSmart Quiz (index.html) und Promi Quiz (promi.html): hält beide Apps offline bereit.
// Fragen und Bilder liegen in IndexedDB, nicht hier. Bei Änderungen CACHE erhöhen (und APP_VERSION in der geänderten Seite).
const CACHE = "bsmartquiz-v10";
const PAGES = ["index.html", "promi.html"];
const CORE = ["./", ...PAGES, "shared.js", "shared.css", "starter.js", "manifest.webmanifest", "promi.webmanifest",
  "vendor/peerjs.min.js", "vendor/qrcode.js", "vendor/leaflet/leaflet.js", "vendor/leaflet/leaflet.css",
  "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/quiz.svg", "icons/quiz-192.png", "icons/quiz-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => (k.startsWith("promiquiz-") || k.startsWith("bsmartquiz-")) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (req.mode === "navigate") {
    // Seiten: immer erst aus dem Netz (neueste Version), offline aus dem Cache – jede Seite unter ihrem eigenen Namen.
    const page = PAGES.find(p => url.pathname.endsWith("/" + p)) || "index.html";
    e.respondWith(fetch(url.origin + url.pathname, { cache: "no-cache" }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(page, copy)); } return r; })
      .catch(() => caches.match(page)));
    return;
  }
  // Kartenkacheln und Ortssuche nicht cachen (zu viele, ändern sich).
  if (url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok || r.type === "opaque") { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return r;
    })));
  }
});
