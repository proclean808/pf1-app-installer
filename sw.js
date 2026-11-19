const CACHE = 'pf1-shell-v1';
const APPS = 'pf1-apps';

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll([
      '/',
      '/index.html',
      '/manifest.webmanifest',
      '/icons/icon-192.png',
      '/icons/icon-512.png'
    ])).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.pathname.startsWith('/apps/')) {
    let path = url.pathname;
    if (path.endsWith('/')) path += 'index.html';
    else if (!path.includes('.')) path += '/index.html';
    const req = new Request(url.origin + path, e.request);
    e.respondWith(
      caches.open(APPS).then(c => c.match(req).then(r => r || c.match(e.request).then(r2 => r2 || fetch(e.request))))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});
