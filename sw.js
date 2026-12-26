// Lets Allot open without a connection. The app files are cached; the
// page itself is fetched fresh when online (skipping the browser's own
// short-term copy) so updates arrive the next time the app is opened.
const CACHE = "allot-v9";
const FILES = ['./', 'index.html', 'config.js', 'jszip.min.js', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'logo-96.png', 'favicon-32.png', 'cat-alert.png', 'cat-mini.png', 'dog-mini.png', 'win.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // never touch Dropbox calls
  const fresh = e.request.mode === 'navigate' || /\/(index\.html|config\.js)?$/.test(u.pathname) || u.pathname.endsWith('config.js');
  if (fresh) {
    e.respondWith(fetch(u.href, {cache: 'no-cache'}).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
  } else {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  }
});
