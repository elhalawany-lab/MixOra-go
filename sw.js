const CACHE = 'mixora-old-v3';
const PREFIX = 'mixora-old-'; // كل كاشات التطبيق ده بادئتها كده — بيمسحها هي بس، ومش بيلمس كاش أي تطبيق تاني على نفس الدومين
const ASSETS = ['./', 'index.html', 'styles.css', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(ASSETS.map(function (u) { var abs = new URL(u, self.location.href).href;
      return fetch(new Request(abs, { cache: 'reload' })).then(function (r) { if (!r || !r.ok) throw new Error(u); return c.put(abs, r); }); }));
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return (k.indexOf(PREFIX) === 0 && k !== CACHE) || k === 'mixora-go-v1' || k === 'mixora-old-v1' || k === 'mixora-old-v2'; }).map(function (k) { return caches.delete(k); }));
  }).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(resp => {
    const copy = resp.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy));
    return resp;
  }).catch(() => caches.match('index.html').then(r => r || new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MixOra</title><body style="font-family:system-ui,sans-serif;padding:24px;line-height:1.7"><h3>مفيش اتصال</h3><p>افتح التطبيق مرة والنت شغال عشان ملفاته تتخزن.</p></body></html>', { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } })))));
});
