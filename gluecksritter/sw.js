// Glücksritter heißt jetzt LootOrbit (früher Space Jack) und liegt unter spacejack/.
// Dieser Ersatz räumt den alten Service Worker ab: Speicher löschen, abmelden, Seiten neu laden.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("gluecksritter-")).map(k => caches.delete(k))))
    .then(() => self.registration.unregister())
    .then(() => self.clients.matchAll({ type: "window" }))
    .then(cs => cs.forEach(c => c.navigate("../spacejack/"))));
});
