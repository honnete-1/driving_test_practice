// The service worker: keeps the app on the device, so that it opens without internet. vite.config.js fills in the three lines below.
const FILES = /*FILES*/[];
const APP = 'app-/*VERSION*/', ROADS = 'roads-/*ROADS*/', FONTS = 'fonts-1';
const home = new URL('./', self.location).href;
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(FILES.map(f => new Request(f, f === './' ? { cache: 'reload' } : {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(k => ![APP, ROADS, FONTS].includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const stored = (name, req) => caches.open(name).then(async c => { const old = await c.match(req); if (old) return old; const r = await fetch(req); if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; });
// The page itself comes from the internet when that is quick, so a new version arrives. Otherwise the kept one
const page = req => new Promise(done => { const kept = () => caches.match(home); const late = setTimeout(async () => { const k = await kept(); if (k) done(k); }, 4000); fetch(req).then(r => { clearTimeout(late); done(r); }, async () => { clearTimeout(late); done((await kept()) || Response.error()); }); });
self.addEventListener('fetch', e => {
  const { request: r } = e, u = new URL(r.url); if (r.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return e.respondWith(stored(FONTS, r));
  if (!r.url.startsWith(home)) return;
  if (r.mode === 'navigate') return e.respondWith(page(r));
  e.respondWith(/\/areas\/\w+\.bin$/.test(u.pathname) ? stored(ROADS, r) : caches.match(r).then(k => k || fetch(r)));
});
self.addEventListener('message', e => { const url = e.data?.keep; if (typeof url === 'string') e.waitUntil(stored(ROADS, new Request(new URL(url, home))).catch(() => { /* next time */ })); });
