// BEFAQ SAFAR — offline shell
var CACHE = 'cte-shell-2026-12-24-cte-41';
var FILES = ['./', './index.html', './config.js', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  // Never cache sync calls to Google.
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  // পেজ খোলার সময় পুরনো ক্যাশ থেকে পুরনো সংস্করণ আসবে না:
  // navigation সবসময় নেটওয়ার্ক থেকে নতুন করে আনা হয়।
  var req = e.request.mode === 'navigate'
    ? new Request(e.request.url, { cache: 'no-store' })
    : e.request;
  e.respondWith(
    fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
        return hit || caches.match('./index.html');
      });
    })
  );
});
