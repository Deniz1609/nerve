// HEART SOULS offline cache: once the game has been opened with a connection, all of it works without one.
// Bump CACHE whenever any file changes, so phones fetch the new version.
const CACHE = 'heartsouls-v8';
const CORE = ['./', './index.html', './style.css', './manifest.webmanifest',
  './js/core.js', './js/souls.js', './js/lore.js', './js/art.js', './js/game.js', './js/casino.js', './js/ui.js',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];
// every painting and boss sprite (about 9 MB), so chapters you have not visited yet also work offline
const ART = ['./art/hall.mp4', './art/b/01-1.webp', './art/b/01-2.webp', './art/b/01-3.webp', './art/b/01-4.webp', './art/b/01-5.webp', './art/b/02-1.webp', './art/b/02-2.webp', './art/b/02-3.webp', './art/b/02-4.webp', './art/b/02-5.webp', './art/b/03-1.webp', './art/b/03-2.webp', './art/b/03-3.webp', './art/b/03-4.webp', './art/b/03-5.webp', './art/b/04-1.webp', './art/b/04-2.webp', './art/b/04-3.webp', './art/b/04-4.webp', './art/b/04-5.webp', './art/b/05-1.webp', './art/b/05-2.webp', './art/b/05-3.webp', './art/b/05-4.webp', './art/b/05-5.webp', './art/b/06-1.webp', './art/b/06-2.webp', './art/b/06-3.webp', './art/b/06-4.webp', './art/b/06-5.webp', './art/b/07-1.webp', './art/b/07-2.webp', './art/b/07-3.webp', './art/b/07-4.webp', './art/b/07-5.webp', './art/b/08-1.webp', './art/b/08-2.webp', './art/b/08-3.webp', './art/b/08-4.webp', './art/b/08-5.webp', './art/b/09-1.webp', './art/b/09-2.webp', './art/b/09-3.webp', './art/b/09-4.webp', './art/b/09-5.webp', './art/b/10-1.webp', './art/b/10-2.webp', './art/b/10-3.webp', './art/b/10-4.webp', './art/b/10-5.webp', './art/b/11-1.webp', './art/b/11-2.webp', './art/b/11-3.webp', './art/b/11-4.webp', './art/b/11-5.webp', './art/b/12-1.webp', './art/b/12-2.webp', './art/b/12-3.webp', './art/b/12-4.webp', './art/b/12-5.webp', './art/b/13-1.webp', './art/b/13-2.webp', './art/b/13-3.webp', './art/b/13-4.webp', './art/b/13-5.webp', './art/b/14-1.webp', './art/b/14-2.webp', './art/b/14-3.webp', './art/b/14-4.webp', './art/b/14-5.webp', './art/bg/01.webp', './art/bg/02.webp', './art/bg/03.webp', './art/bg/04.webp', './art/bg/05.webp', './art/bg/06.webp', './art/bg/07.webp', './art/bg/08.webp', './art/bg/09.webp', './art/bg/10.webp', './art/bg/11.webp', './art/bg/12.webp', './art/bg/13.webp', './art/bg/14.webp', './art/bishop.webp', './art/chorus.webp', './art/clam.webp', './art/curtain.webp', './art/cushion.webp', './art/gecko.webp', './art/hare.webp', './art/hushback.webp', './art/kite.webp', './art/matron.webp', './art/noodle.webp', './art/pear.webp', './art/purse.webp', './art/stitch.webp', './art/straw.webp'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    await c.addAll(CORE); // the game itself must be cached, or the install fails and retries
    await Promise.all(ART.map((u) => c.add(u).catch(() => {}))); // one missing picture never blocks the rest
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// video players ask for byte ranges; answer them from the cached file (Safari will not play it otherwise)
async function rangeFromCache(req, url) {
  const hit = await caches.match(url.href);
  if (!hit) return fetch(req);
  const buf = await hit.arrayBuffer(), m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || '') || [0, '0', ''];
  const start = +m[1], end = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(start, end + 1), { status: 206, headers: { 'Content-Type': hit.headers.get('Content-Type') || 'video/mp4',
    'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url); url.search = ''; // ?r=... and similar never miss the cache
  if (e.request.headers.get('range')) { e.respondWith(rangeFromCache(e.request, url)); return; }
  e.respondWith(caches.match(url.href).then((hit) => hit || fetch(e.request).then((res) => {
    if (res.ok && url.origin === location.origin) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(url.href, copy)); }
    return res;
  }).catch(() => (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});