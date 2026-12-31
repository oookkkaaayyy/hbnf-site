// Offline cache for the throw page. __VERSION__ is replaced at build time, so any change to any file updates the cache.
// Only this site's own files are cached. Requests to Google (sign-in script, Drive) bypass the cache entirely.
const VERSION = "__VERSION__";
self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const m = await (await fetch("./manifest.json", { cache: "no-store" })).json();
    const c = await caches.open(VERSION);
    await c.addAll(m.files);
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request)));
});
