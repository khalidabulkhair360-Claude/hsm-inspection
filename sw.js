/* Hidden Sea Marine — offline service worker */
var CACHE = "hsm-inspect-v1";
var ASSETS = [
  "./", "index.html", "styles.css", "data.js", "exports.js", "app.js", "manifest.webmanifest",
  "lib/jspdf.umd.min.js", "lib/jspdf.autotable.min.js", "lib/xlsx.full.min.js",
  "assets/chrome_bg.jpg", "assets/icon-180.png", "assets/icon-192.png", "assets/icon-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(function (cached) {
      return cached || fetch(e.request).then(function (resp) {
        if (resp && resp.status === 200 && resp.type === "basic") {
          var copy = resp.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return resp;
      }).catch(function () { return caches.match("index.html"); });
    })
  );
});
