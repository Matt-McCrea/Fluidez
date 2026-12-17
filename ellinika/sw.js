/* ============================================================================
 * SERVICE WORKER: Áptaista's own offline shell, scoped to /ellinika/.
 *
 * Separate from the Spanish apps' workers on purpose: two workers cannot control
 * the same scope, and its cache name starts `aptaista-` so the others never touch it.
 *
 * CACHE_VERSION must equal Perf.BUILD in js/perf.js (tools/test-ellinika-app.js
 * checks). Change both whenever anything listed below changes, or installed copies
 * keep serving the old files.
 *
 * ASSETS must mirror every <script>/<link> in index.html plus the data files.
 * ========================================================================== */
var CACHE_VERSION = 't94edde4f';
var CACHE_NAME = 'aptaista-' + CACHE_VERSION;
/* The audio is on another site (see js/el-audio.js), which fetches and caches it itself
 * in this cache; a new version of the app keeps it, and nothing is downloaded twice. */
var AUDIO_CACHE = 'aptaista-audio';

var ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/aptaista.css',
  '../shared/play.css',
  './fonts/hand.woff2',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',

  './js/perf.js',
  './js/el-text.js',
  './js/el-core.js',
  './js/ui.js',
  './js/srs.js',
  './js/errorlog.js',
  './js/gamescore.js',
  './js/el-audio.js',

  './data/letters.js',
  './data/abc.js',
  './data/audio.js',
  './data/verbs.js',
  './data/irregular.js',
  './data/words.js',
  './data/phrases.js',
  './data/conversations.js',
  './data/speak.js',
  './data/cards.js',
  './data/gaps-ptoseis.js',
  './data/gaps-opsi.js',
  './data/gaps-antonymies.js',
  './data/gaps-epitheta.js',
  './data/gaps-arithmoi.js',
  './data/gaps-rimata.js',

  './js/el-items.js',
  '../shared/round.js',
  '../shared/shelf.js',
  './js/gameround.js',
  './js/el-grammata.js',
  './js/el-convo.js',
  './js/el-speak.js',
  './js/el-check.js',
  '../shared/backup.js',
  '../shared/hoy.js',
  '../shared/abc.js',
  './js/el-abc.js',
  './js/el-arcade.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    /* {cache: 'reload'}: past the browser's HTTP cache. GitHub Pages serves max-age=600,
     * so a plain addAll could fill the NEW version's cache with the OLD files. */
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS.map(function (u) { return new Request(u, { cache: 'reload' }); }));
    })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(
        names.filter(function (n) { return n.indexOf('aptaista-') === 0 && n !== CACHE_NAME && n !== AUDIO_CACHE; })
             .map(function (n) { return caches.delete(n); })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

// Cache-first: every question comes from a file that is either cached or not there at all.
// The page (js/el-arcade.js) asks the browser for a new worker whenever the app comes
// back to the front, and reloads on the board once one has taken over.
self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      if (cached) return cached;
      return fetch(event.request).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(event.request, copy); });
        }
        return res;
      }).catch(function () { return cached; });
    })
  );
});
