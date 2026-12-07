// Offline cache only. This worker never sends your data anywhere.
const VERSION = '1.3';
const CACHE = 'helm-' + VERSION;
const FILES = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-180.png', './icon-192.png', './icon-512.png'];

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
    // Page: always ask GitHub for the newest version (no 10-minute browser cache),
    // but if the network is slow or offline, open the saved copy after 2.5 seconds.
    e.respondWith(new Promise(resolve => {
      let done = false;
      const fallback = () => caches.match('./index.html').then(r => { if (r && !done) { done = true; resolve(r); } });
      const timer = setTimeout(fallback, 2500);
      fetch(req, { cache: 'no-cache' }).then(r => {
        clearTimeout(timer);
        if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); }
        if (!done) { done = true; resolve(r); }
      }).catch(() => { clearTimeout(timer); fallback().then(() => { if (!done) { done = true; resolve(Response.error()); } }); });
    }));
    return;
  }
  // Icons and manifest: saved copy first (they rarely change), refreshed when the version changes.
  e.respondWith(caches.match(req).then(r => r || fetch(req)));
});
