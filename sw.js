// Speichert die App auf dem Gerät. Neue Versionen werden im Hintergrund
// geladen und sind beim nächsten Öffnen da.
const CACHE = "spass-mit-flaggen";
const DATEIEN = ["./", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const schluessel = e.request.mode === "navigate" ? "./" : e.request;
  const netz = fetch(e.request).then(async antwort => {
    if (antwort.ok) await (await caches.open(CACHE)).put(schluessel, antwort.clone());
    return antwort;
  });
  e.waitUntil(netz.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(schluessel)).then(gespeichert => gespeichert || netz));
});
