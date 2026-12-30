/* Service Worker — Dr. Tabibzadeh Veterinary Specialty Academy v7.4.13 (Instant Stale-While-Revalidate!) */
const CACHE_NAME = "dr-tabibzadeh-academy-v7.4.13";
const CORE_ASSETS = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", function(event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return Promise.all(CORE_ASSETS.map(function(u) {
        return cache.add(u).catch(function() {});
      }));
    })
  );
});

self.addEventListener("activate", function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.map(function(k) {
        if (k !== CACHE_NAME) return caches.delete(k);
      }));
    }).then(function() {
      return self.clients.claim();
    })
  );
});

self.addEventListener("message", function(event) {
  if (event.data && event.data.type === "PURGE_AND_SKIP") {
    event.waitUntil(
      caches.keys().then(function(keys) {
        return Promise.all(keys.map(function(k) { return caches.delete(k); }));
      }).then(function() {
        return self.skipWaiting();
      })
    );
  }
});

self.addEventListener("fetch", function(event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  if (url.searchParams.has("_t") || url.searchParams.has("_upd") || url.pathname.indexOf("version.json") !== -1 || url.pathname.indexOf("users.json") !== -1 || url.pathname.indexOf("exams_index.json") !== -1 || url.pathname.indexOf("notifications.json") !== -1 || url.pathname.indexOf("exam_stats.json") !== -1 || url.pathname.indexOf("/exams/") !== -1) {
    return;
  }
  var isAppShell = (req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("/index.html"));
  var cacheKey = isAppShell ? "./index.html" : req;
  event.respondWith(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.match(cacheKey).then(function(cached) {
        var netFetch = fetch(isAppShell ? "./index.html" : req, { cache: "no-cache" }).then(function(res) {
          if (res && res.status === 200 && res.type === "basic") {
            cache.put(cacheKey, res.clone()).catch(function() {});
          }
          return res;
        }).catch(function() { return cached; });
        return cached || netFetch;
      });
    })
  );
});
