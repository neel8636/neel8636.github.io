/* Offline support. Online, every request goes to the network first, so a new
   version of the site shows straight away; the saved copy is used only when
   the network fails or takes longer than 4 seconds. */
var CACHE = 'nd-site-v1';
var CORE = ['./', 'kit.js', 'objects.js', 'film.js', 'env-1k-rgb.png', 'env-1k-exp.png',
  'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'logo-mack-trucks.png', 'logo-northeastern-university.png', 'logo-srm.png',
  'logo-university-of-the-cumberlands.png', 'asn-validator-illustration.png',
  'machine-vision-illustration.png', 'packaging-reference-illustration.png',
  'work-bottle-prototypes.jpg', 'work-iotmatic-device.jpg', 'Neel-Desai-Resume.pdf'];
var THREE = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    var jobs = CORE.map(function (u) { return c.add(u).catch(function () {}); });
    jobs.push(fetch(new Request(THREE, { mode: 'no-cors' })).then(function (r) { return c.put(THREE, r); }).catch(function () {}));
    return Promise.all(jobs);
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.url.indexOf('http') !== 0) return;
  var key = req.mode === 'navigate' ? './' : req;
  e.respondWith(new Promise(function (resolve, reject) {
    var done = false;
    function fromCache(err) {
      return caches.match(key, { ignoreSearch: req.mode === 'navigate' }).then(function (hit) {
        if (done) return; if (hit) { done = true; resolve(hit); } else if (err) { done = true; reject(err); }
      });
    }
    var timer = setTimeout(function () { fromCache(null); }, 4000);
    fetch(req).then(function (res) {
      clearTimeout(timer);
      if (res && (res.ok || res.type === 'opaque')) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(key, copy); }).catch(function () {});
      }
      if (!done) { done = true; resolve(res); }
    }).catch(function (err) { clearTimeout(timer); fromCache(err || new Error('offline')); });
  }));
});
