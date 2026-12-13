// Lets OI1 open without internet once it has been visited, and open fast every time.
// - Pages (index.html, the app itself): network first, so every update shows up at the next start; if the
//   network is slow (more than 4 s) or absent, the copy on the device opens at once and the new version is
//   still fetched and kept for the next start.
// - Versioned files (assets/ names carry a hash of their content, so they never change): from the device
//   first, from the network only the first time. Opening an app no longer waits for the network.
// - Only good answers (200) are kept, so an error page is never kept and served again.
// Sources: Jake Archibald, "The offline cookbook" (web.dev); MDN "Caching" (Service Worker API).
const PAGES = 'oi1-v13';
const ASSETS = 'oi1-assets-v1';
/** The versioned files kept on the device; the oldest go first (about 3 releases of what a person uses). */
const MAX_ASSETS = 900;
const PAGE_TIMEOUT_MS = 4000;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(PAGES).then(c => c.addAll(['./', 'index.html'])));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== PAGES && k !== ASSETS && k !== 'oi1-share').map(k => caches.delete(k)))));
  self.clients.claim();
});

const isAsset = url => /\/assets\/[^/]+-[A-Za-z0-9_-]{8,}\.[a-z0-9]+$/.test(url.pathname);

async function keep(cacheName, request, res) {
  if (!res || res.status !== 200 || res.type !== 'basic') return;
  const cache = await caches.open(cacheName);
  await cache.put(request, res);
  if (cacheName === ASSETS) {
    const keys = await cache.keys();
    for (const k of keys.slice(0, Math.max(0, keys.length - MAX_ASSETS))) await cache.delete(k);
  }
}

async function assetFirst(event) {
  const hit = await caches.match(event.request, { cacheName: ASSETS });
  if (hit) return hit;
  const res = await fetch(event.request);
  event.waitUntil(keep(ASSETS, event.request, res.clone()));
  return res;
}

async function networkFirst(event) {
  const fresh = fetch(event.request).then(res => { event.waitUntil(keep(PAGES, event.request, res.clone())); return res; });
  // The page waits for the network a few seconds at most, and only if there is a copy to fall back on.
  const cached = caches.match(event.request, { cacheName: PAGES, ignoreSearch: event.request.mode === 'navigate' });
  event.waitUntil(fresh.then(() => {}, () => {}));
  const late = new Promise(r => setTimeout(r, PAGE_TIMEOUT_MS)).then(() => cached);
  try {
    return await Promise.race([fresh, late.then(c => c || fresh)]);
  } catch {
    const c = await cached;
    if (c) return c;
    throw new Error('offline');
  }
}

// "Share" from another app on Android (manifest share_target): the files are kept in 'oi1-share' and the app opens
// them at ./?shared=1 (src/shell/launch.ts). Nothing leaves the device.
async function receiveShare(event) {
  const data = await event.request.formData();
  const cache = await caches.open('oi1-share');
  let i = 0;
  for (const f of data.getAll('files')) {
    if (!(f instanceof File)) continue;
    await cache.put(new Request(`./shared/${Date.now()}-${i++}`), new Response(f, { headers: { 'content-type': f.type || 'application/octet-stream', 'x-oi1-name': encodeURIComponent(f.name) } }));
  }
  return Response.redirect('./?shared=1', 303);
}

self.addEventListener('fetch', e => {
  if (!e.request.url.startsWith(self.location.origin)) return;
  if (e.request.method === 'POST' && new URL(e.request.url).pathname.endsWith('/share')) { e.respondWith(receiveShare(e)); return; }
  if (e.request.method !== 'GET') return;
  if (e.request.headers.has('range')) return;
  const url = new URL(e.request.url);
  e.respondWith(isAsset(url) ? assetFirst(e) : networkFirst(e));
});
