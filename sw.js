// Service Worker: macht die App offline nutzbar und zeigt Benachrichtigungen an.
const CACHE = "notizen-v1";
const FILES = ["./", "index.html", "manifest.json", "icon.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

// Zuerst aus dem Netz laden (Updates greifen sofort), ohne Netz aus dem Cache.
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  // Verbindungen zu Firebase (Login, Datenbank) nicht abfangen; nur das SDK von gstatic wird zwischengespeichert
  const known = url.origin === self.location.origin || url.hostname === "www.gstatic.com";
  if (event.request.method !== "GET" || !known) return;
  event.respondWith(
    fetch(event.request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
      }
      return response;
    }).catch(() => caches.match(event.request))
  );
});

// Antippen einer Benachrichtigung öffnet die App.
self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: "window" }).then(
    windows => windows.length ? windows[0].focus() : self.clients.openWindow("./")));
});
