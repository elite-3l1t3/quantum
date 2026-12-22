/* biof service worker: хурдан ачаалал + апп (PWA) + офлайн.
   - HTML: эхлээд сүлжээ (шинэчлэл шууд харагдана), 4 сек хариугүй/офлайн бол хадгалсан хувилбар.
   - ?v= хувилбартай JS/CSS, фонт, платформын дүрс: кэшээс (хурдан).
   - Supabase Storage-ийн ЗУРАГ: кэшээс (?v=timestamp тул өөрчлөгддөггүй) → Supabase egress квот хэмнэнэ.
   - Supabase API (rest/auth/rpc), видео/дуу (Range хүсэлт): огт кэшлэхгүй. */
const SWV = 'biof-sw-43';
const STATIC = SWV + '-static', PAGES = SWV + '-pages', MEDIA = 'biof-media-v2';
const SB = 'https://zyrpzoqdoorekspavocs.supabase.co';
const MEDIA_MAX = 120, PAGES_MAX = 60;

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(PAGES).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== STATIC && k !== PAGES && k !== MEDIA).map(k => caches.delete(k)))).then(() => self.registration.navigationPreload && self.registration.navigationPreload.enable()).catch(() => {}).then(() => self.clients.claim()));
});

const timeout = (p, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(Error('timeout')), ms); p.then(r => { clearTimeout(t); ok(r) }, e => { clearTimeout(t); no(e) }) });
const SHELL = ['/', '/404.html', '/settings', '/leaderboard', '/favicon.svg', '/icon-192.png'];
/* Хуудасны кэш хязгааргүй томрохоос сэргийлнэ; офлайн үндсэн хуудсууд үлдэнэ */
async function trimPages() { const c = await caches.open(PAGES), k = (await c.keys()).filter(x => !SHELL.includes(new URL(x.url).pathname)); for (let i = 0; i < k.length - PAGES_MAX; i++) await c.delete(k[i]); }
async function trim(name, max) { const c = await caches.open(name), k = await c.keys(); for (let i = 0; i < k.length - max; i++) await c.delete(k[i]); }

async function page(req, pre) {
  const c = await caches.open(PAGES), url = new URL(req.url), hit = await c.match(url.pathname.replace(/\/$/, '') || '/');
  try {
    /* Сүлжээ удаан бол хадгалсан хувилбарыг хурдан харуулна (хувилбар солигдвол version.json мэдэгдэнэ) */
    const r = await timeout((pre ? Promise.resolve(pre).catch(() => null) : Promise.resolve(null)).then(x => x || fetch(req)), hit ? 1500 : 12000);
    if (r && (r.ok || r.status === 404) && r.type === 'basic') c.put(url.pathname.replace(/\/$/, '') || '/', r.clone()).then(() => trimPages()).catch(() => {});
    return r;
  } catch (e) {
    return (await c.match(url.pathname.replace(/\/$/, '') || '/')) || (await c.match('/404.html')) || (await c.match('/')) || Response.error();
  }
}
/* Зураг: CORS-оор авч зөвхөн амжилттай (200) хариуг хадгална. Өмнө нь "opaque" хариу хадгалдаг байсан тул
   түр алдаатай (404/5xx) зураг үргэлж эвдэрхий харагдах, кэшийн зай хэт их эзлэх эрсдэлтэй байсан. */
async function media(req) {
  const c = await caches.open(MEDIA), hit = await c.match(req.url);
  if (hit) return hit;
  let r;
  try { r = await fetch(req.url, { mode: 'cors', credentials: 'omit' }); } catch (e) { return fetch(req); }
  if (r.ok) c.put(req.url, r.clone()).then(() => trim(MEDIA, MEDIA_MAX)).catch(() => {});
  return r;
}
async function cacheFirst(req, name, max) {
  const c = await caches.open(name), hit = await c.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r && (r.ok || r.type === 'opaque')) { c.put(req, r.clone()); if (max) trim(name, max); }
  return r;
}
async function swr(req, name) {
  const c = await caches.open(name), hit = await c.match(req);
  const net = fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()); return r }).catch(() => hit);
  return hit || net;
}

self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  try {
    if (url.origin === location.origin) {
      if (req.mode === 'navigate') return ev.respondWith(page(req, ev.preloadResponse));
      if (url.pathname === '/sw.js') return;
      if (url.searchParams.has('v') || url.pathname.startsWith('/js/vendor/') || url.pathname.startsWith('/fonts/')) return ev.respondWith(cacheFirst(req, STATIC));
      if (/\.(png|svg|ico|webmanifest|css|js)$/.test(url.pathname)) return ev.respondWith(swr(req, STATIC));
      return;
    }
    if (url.origin === 'https://img.biof.site') {
      if (url.pathname.startsWith('/media/') && req.destination === 'image') return ev.respondWith(media(req));
      return;
    }
    if (url.origin === SB) {
      if (url.pathname.startsWith('/storage/v1/object/public/media/') && req.destination === 'image') return ev.respondWith(media(req));
      return;
    }
    if (url.hostname === 'fonts.gstatic.com' || (url.hostname === 'cdn.jsdelivr.net' && url.pathname.includes('/simple-icons@'))) return ev.respondWith(cacheFirst(req, STATIC));
    if (url.hostname === 'fonts.googleapis.com') return ev.respondWith(swr(req, STATIC));
  } catch (e) { /* алдаа гарвал хөтөч өөрөө ачаална */ }
});

/* Push мэдэгдэл: зөвхөн биднээс (VAPID) ирсэн, шифрлэгдсэн мессежийг харуулна. Дарахад тухайн хуудсыг нээнэ. */
self.addEventListener('push', ev => {
  let d = {};
  try { d = ev.data ? ev.data.json() : {}; } catch (e) { d = { b: ev.data ? ev.data.text() : '' }; }
  const u = typeof d.u === 'string' && /^\/[a-z0-9_\/-]*$/i.test(d.u) ? d.u : '/';
  const opt = { body: String(d.b || '').slice(0, 200), icon: '/icon-192.png', badge: '/favicon-96.png', tag: String(d.tag || 'biof').slice(0, 40), renotify: true, data: { u } };
  ev.waitUntil(self.registration.showNotification(String(d.t || 'biof').slice(0, 80), opt));
});
self.addEventListener('notificationclick', ev => {
  ev.notification.close();
  const url = new URL((ev.notification.data && ev.notification.data.u) || '/', self.location.origin).href;
  ev.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => {
    for (const c of L) { if (c.url === url && 'focus' in c) return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
