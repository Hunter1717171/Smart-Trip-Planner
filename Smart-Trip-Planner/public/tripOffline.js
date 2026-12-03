let assets = [];
let cacheName = "smart-trip-shell-dev";
try { importScripts("/tripAssets.js"); assets = self.tripAssets; cacheName = self.tripCacheName; } catch { assets = []; }
self.addEventListener("install", event => {
  if (assets.length) event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});
self.addEventListener("activate", event => {
  if (assets.length) event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("smart-trip-shell-") && key !== cacheName).map(key => caches.delete(key)))));
});
self.handleTripAsset = event => {
  const url = new URL(event.request.url);
  if (!assets.length || event.request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return false;
  if (event.request.mode !== "navigate" && !assets.includes(url.pathname)) return false;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    if (event.request.mode === "navigate") {
      try { const response = await fetch(event.request); if (response.ok) return response; } catch { const fallback = await cache.match("/index.html"); if (fallback) return fallback; }
      return (await cache.match("/index.html")) || Response.error();
    }
    return (await cache.match(url.pathname)) || fetch(event.request);
  })());
  return true;
};
