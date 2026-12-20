/* Hope Anchored in Christ service worker (v406).
   Network-first for pages, code and content so updates arrive
   immediately; cache fallback makes read pages work offline.
   Cache-first for images, audio and fonts. */
var CACHE = "hac-v412";
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(["./", "index.html", "manifest.json",
      "assets/icon-192.png", "assets/icon-512.png"]);
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  var isMedia = /\.(png|jpe?g|gif|webp|svg|mp3|woff2?)$/i.test(url.pathname) ||
    url.hostname.indexOf("fonts.g") !== -1;
  if (isMedia) {
    e.respondWith(caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    }));
    return;
  }
  e.respondWith(fetch(req).then(function (res) {
    if (res.ok && url.origin === location.origin) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
    }
    return res;
  }).catch(function () {
    return caches.match(req).then(function (hit) {
      return hit || caches.match("index.html");
    });
  }));
});
