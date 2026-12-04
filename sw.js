// Früher lag Undercover hier auf der Hauptadresse. Sein Service Worker galt dadurch für
// alle Unterordner und hat Quiz und Kick League "geschluckt".
// Dieser Ersatz räumt ihn auf den Handys ab: alten Speicher löschen, sich abmelden,
// offene Seiten neu laden. Undercover liegt jetzt unter undercover/.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith("undercover-")).map(k => caches.delete(k)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: "window" });
    clients.forEach(c => { try { c.navigate(c.url); } catch (err) {} });
  })());
});
