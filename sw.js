// Offline cache only. This worker never sends your data anywhere.
const VERSION = '1.6';
const CACHE = 'helm-' + VERSION;
const FILES = ['./', './index.html', './manifest.webmanifest', './config.js', './icon.svg', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  // Download fresh copies (skip the browser's HTTP cache), then take over immediately.
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // Instant open: serve the saved copy straight away, never wait for the network.
    // New versions arrive through a new sw.js (the app checks on every open) and show an "Update" bar.
    e.respondWith(caches.match('./index.html').then(r => r || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req)));
});
