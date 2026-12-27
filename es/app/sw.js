// Ovelani offline app shell: cache static assets only; never cache account or sign-in requests.
const CACHE = "ovelani-app-es-v57";
const SHELL = ["/es/app/", "/es/app/index.html", "/ovel.js", "/ovel-a11y.js?v=2", "/es/app/manifest.webmanifest", "/app/icon-192.png", "/app/icon-512.png"];
const APP_PATHS = new Set(["/es/app/", "/es/app/index.html"]);
const STATIC = new Set(["script", "style", "image", "font", "manifest"]);
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) =>
    k !== CACHE && /^ovelani-app-es-v\d+$/ .test(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || req.headers.has("authorization")) return;
  const nav = req.mode === "navigate";
  if (nav ? (!APP_PATHS.has(url.pathname) || url.search) : (!STATIC.has(req.destination) || [...url.searchParams.keys()].some((k) => k !== "v"))) return;
  e.respondWith(fetch(req).then(async (res) => {
    if (res.ok && !res.redirected && !/\b(?:no-store|private)\b/i.test(res.headers.get("cache-control") || "")) {
      try { const c = await caches.open(CACHE); await c.put(req, res.clone()); } catch {}
    }
    return res;
  }).catch(async () => {
    const c = await caches.open(CACHE);
    return (await c.match(req)) || (nav && await c.match("/es/app/")) || Response.error();
  }));
});
