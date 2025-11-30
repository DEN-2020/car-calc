/* ============================================================
   PWA + CACHE + PARTIALS SAFE MODE
   ============================================================ */

const CACHE_NAME = "carcalc-cache-v3";

/* STATIC FILES TO CACHE ON FIRST LOAD */
const ASSETS = [
  "./",
  "./index.html",

  "./css/styles.css",

  "./js/include.js",
  "./js/ui.js",
  "./js/lang.js",
  "./js/pwa.js",
  "./js/loan.js",
  "./js/extra.js",
  "./js/calc_all.js",
  "./js/update-notify.js",

  "./manifest.json",

  "./lang/en.json",
  "./lang/ru.json",
  "./lang/fi.json",

  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-maskable-512.png"
];

/* ============================================================
   INSTALL — CACHE STATIC FILES
   ============================================================ */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

/* ============================================================
   ACTIVATE — REMOVE OLD CACHES
   ============================================================ */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((key) => {
        if (key !== CACHE_NAME) return caches.delete(key);
      }))
    )
  );
  self.clients.claim();
});

/* ============================================================
   BYPASS: partials/*  ALWAYS FROM NETWORK
   ============================================================ */
function isPartial(url) {
  return url.includes("/partials/");
}

/* ============================================================
   FETCH HANDLER
   ============================================================ */
self.addEventListener("fetch", (event) => {
  const req = event.request;

  // → Partial HTML always loaded fresh
  if (isPartial(req.url)) {
    event.respondWith(fetch(req));
    return;
  }

  // → Normal cached fetch
  event.respondWith(
    caches.match(req).then((cached) => {
      return (
        cached ||
        fetch(req).then((resp) => {
          // Cache new files dynamically
          if (resp && resp.status === 200 && resp.type === "basic") {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return resp;
        })
      );
    })
  );
});

/* ============================================================
   FORCE UPDATE
   ============================================================ */
self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});
