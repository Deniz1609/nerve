// HEART SOULS offline cache: once the game has been opened with a connection, all of it works without one.
// Bump CACHE whenever any file changes, so phones fetch the new version.
const CACHE = 'heartsouls-v16';
const CORE = ['./', './index.html', './style.css', './manifest.webmanifest',
  './js/core.js', './js/lang_de.js', './js/souls.js', './js/lore.js', './js/art.js', './js/game.js', './js/casino.js', './js/ui.js',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];
// every painting, sprite and item picture, so chapters you have not visited yet also work offline
const ART = ['./art/hall.mp4', './art/bonfire.mp4', './art/merchant.webp', './art/bonfire.webp', './art/ui/bonfire-still.webp', './art/ui/crown-spin.webp', './art/ui/crown.webp', './art/ui/diamond.webp', './art/b/01-1.webp', './art/b/01-2.webp', './art/b/01-3.webp', './art/b/01-4.webp', './art/b/01-5.webp', './art/b/01-s.webp', './art/b/02-1.webp', './art/b/02-2.webp', './art/b/02-3.webp', './art/b/02-4.webp', './art/b/02-5.webp', './art/b/02-s.webp', './art/b/03-1.webp', './art/b/03-2.webp', './art/b/03-3.webp', './art/b/03-4.webp', './art/b/03-5.webp', './art/b/03-s.webp', './art/b/04-1.webp', './art/b/04-2.webp', './art/b/04-3.webp', './art/b/04-4.webp', './art/b/04-5.webp', './art/b/04-s.webp', './art/b/05-1.webp', './art/b/05-2.webp', './art/b/05-3.webp', './art/b/05-4.webp', './art/b/05-5.webp', './art/b/05-s.webp', './art/b/06-1.webp', './art/b/06-2.webp', './art/b/06-3.webp', './art/b/06-4.webp', './art/b/06-5.webp', './art/b/06-s.webp', './art/b/07-1.webp', './art/b/07-2.webp', './art/b/07-3.webp', './art/b/07-4.webp', './art/b/07-5.webp', './art/b/07-s.webp', './art/b/08-1.webp', './art/b/08-2.webp', './art/b/08-3.webp', './art/b/08-4.webp', './art/b/08-5.webp', './art/b/08-s.webp', './art/b/09-1.webp', './art/b/09-2.webp', './art/b/09-3.webp', './art/b/09-4.webp', './art/b/09-5.webp', './art/b/09-s.webp', './art/b/10-1.webp', './art/b/10-2.webp', './art/b/10-3.webp', './art/b/10-4.webp', './art/b/10-5.webp', './art/b/10-s.webp', './art/bg/01.webp', './art/bg/02.webp', './art/bg/03.webp', './art/bg/04.webp', './art/bg/05.webp', './art/bg/06.webp', './art/bg/07.webp', './art/bg/08.webp', './art/bg/09.webp', './art/bg/10.webp', './art/npc/01.webp', './art/npc/02.webp', './art/npc/03.webp', './art/npc/04.webp', './art/npc/05.webp', './art/npc/06.webp', './art/npc/07.webp', './art/npc/08.webp', './art/npc/09.webp', './art/npc/10.webp', './art/w/abyss.webp', './art/w/banditknife.webp', './art/w/bindery.webp', './art/w/censer.webp', './art/w/cinderaxe.webp', './art/w/crimson.webp', './art/w/duskwater.webp', './art/w/flask.webp', './art/w/frostestoc.webp', './art/w/gravedagger.webp', './art/w/greataxe.webp', './art/w/halberd.webp', './art/w/hatchet.webp', './art/w/hollowhammer.webp', './art/w/hollowkatana.webp', './art/w/knightshield.webp', './art/w/knightsword.webp', './art/w/lanternscythe.webp', './art/w/longsword.webp', './art/w/mace.webp', './art/w/militia.webp', './art/w/oathsworn.webp', './art/w/penitent.webp', './art/w/pilgrimspear.webp', './art/w/shortsword.webp', './art/w/sickle.webp', './art/w/starfall.webp', './art/w/stormspear.webp', './art/w/tallow.webp', './art/w/wolfglass.webp', './art/sp/ashveil.webp', './art/sp/cinderstorm.webp', './art/sp/comet.webp', './art/sp/crystallance.webp', './art/sp/embertoss.webp', './art/sp/gravecall.webp', './art/sp/heavyshard.webp', './art/sp/mending.webp', './art/sp/paleshard.webp', './art/sp/purge.webp', './art/sp/pyrebloom.webp', './art/sp/requiem.webp', './art/sp/smallfire.webp', './art/sp/starvolley.webp', './art/sp/stillness.webp', './art/sp/sunsplitter.webp', './art/sp/ward.webp', './art/sp/wrathspear.webp', './art/tq/arrow.webp', './art/tq/jackpot.webp', './art/tq/wheel.webp', './art/hs/classic.webp', './art/hs/ember.webp', './art/hs/frost.webp', './art/hs/ghost.webp', './art/hs/gold.webp', './art/hs/mint.webp', './art/hs/prism.webp', './art/hs/void.webp', './art/fx/bubbles.webp', './art/fx/confetti.webp', './art/fx/flame.webp', './art/fx/ink.webp', './art/fx/none.webp', './art/fx/nova.webp', './art/fx/petals.webp', './art/fx/shards.webp', './art/fx/sparkle.webp', './art/fx/stardust.webp', './art/fx/thunder.webp', './art/pat/aimed.webp', './art/pat/arrows.webp', './art/pat/beacon.webp', './art/pat/bounce.webp', './art/pat/burst.webp', './art/pat/chase.webp', './art/pat/chorus.webp', './art/pat/coins.webp', './art/pat/cross.webp', './art/pat/diag.webp', './art/pat/eclipse.webp', './art/pat/gargoyles.webp', './art/pat/iris.webp', './art/pat/lasers.webp', './art/pat/pages.webp', './art/pat/pears.webp', './art/pat/phantom.webp', './art/pat/rain.webp', './art/pat/ramcharge.webp', './art/pat/shatter.webp', './art/pat/silk.webp', './art/pat/sleet.webp', './art/pat/spiral.webp', './art/pat/sprinkler.webp', './art/pat/walls.webp', './art/hz/garg0.webp', './art/hz/garg1.webp', './art/hz/garg2.webp', './art/hz/scythe.webp', './art/hz/wall.webp', './art/hz/wisp.webp', './art/hit/abyss-grasping-gloom.webp', './art/hit/abyss-obsidian-collapse.webp', './art/hit/abyss-veil-tear.webp', './art/hit/ash-charred-scales.webp', './art/hit/ash-pale-slough.webp', './art/hit/ash-windworn-ash.webp', './art/hit/blast-ember-breach.webp', './art/hit/blast-iron-spall.webp', './art/hit/blast-powder-vent.webp', './art/hit/bleed-arterial-fan.webp', './art/hit/bleed-crosscut.webp', './art/hit/bleed-raked-cut.webp', './art/hit/burn-cinder-scar.webp', './art/hit/burn-kindle-wound.webp', './art/hit/burn-scouring-flame.webp', './art/hit/ice-glacial-spall.webp', './art/hit/ice-rime-needles.webp', './art/hit/ice-veinfrost.webp', './art/hit/lightning-fulmination.webp', './art/hit/lightning-gilded-fork.webp', './art/hit/lightning-silver-crawler.webp'];
// the soundtrack (about 33 MB): cached in the background after the pictures
const MUSIC = ['./music/01-c.m4a', './music/01-k.m4a', './music/01-x.m4a', './music/02-c.m4a', './music/02-k.m4a', './music/02-x.m4a', './music/03-c.m4a', './music/03-k.m4a', './music/03-x.m4a', './music/04-c.m4a', './music/04-k.m4a', './music/04-x.m4a', './music/05-c.m4a', './music/05-k.m4a', './music/05-x.m4a', './music/06-c.m4a', './music/06-k.m4a', './music/06-x.m4a', './music/07-c.m4a', './music/07-k.m4a', './music/07-x.m4a', './music/08-c.m4a', './music/08-k.m4a', './music/08-x.m4a', './music/09-c.m4a', './music/09-k.m4a', './music/09-x.m4a', './music/10-c.m4a', './music/10-k.m4a', './music/10-x.m4a'];
// a new version takes over as soon as the game itself is cached (a few hundred KB); pictures and music follow in the background
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    // an older update that was cut off half way can leave this site's storage full, and then no update fits:
    // clear every other cache first (the running game falls back to the network meanwhile)
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await (await caches.open(CACHE)).addAll(CORE);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
// the page asks for the rest once it runs: pictures first, then the music one track at a time. Anything the older
// version already had is copied over instead of downloaded again; the older caches go once everything is here.
let filling = null;
async function fill() {
  const c = await caches.open(CACHE), old = (await caches.keys()).filter((k) => k !== CACHE);
  const get = async (u) => {
    if (await c.match(u)) return;
    for (const k of old) { const hit = await (await caches.open(k)).match(u); if (hit) { await c.put(u, hit); return; } }
    await c.add(u).catch(() => {});
  };
  for (let i = 0; i < ART.length; i += 6) await Promise.all(ART.slice(i, i + 6).map(get));
  // the music only when there is room for it (older iPhones give a site little space); otherwise it streams
  let room = true; try { const q = await navigator.storage.estimate(); room = !q.quota || q.quota - q.usage > 60e6; } catch (err) { /* unknown: try */ }
  if (room) for (const u of MUSIC) await get(u);
  await Promise.all(old.map((k) => caches.delete(k)));
}
self.addEventListener('message', (e) => { if (e.data === 'fill') { filling = filling || fill().finally(() => { filling = null; }); e.waitUntil(filling); } });
const fromCache = (u) => caches.open(CACHE).then((c) => c.match(u));
// video players ask for byte ranges; answer them from the cached file (Safari will not play it otherwise)
async function rangeFromCache(req, url) {
  const hit = await fromCache(url.href);
  if (!hit) return fetch(req);
  const buf = await hit.arrayBuffer(), m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || '') || [0, '0', ''];
  const start = +m[1], end = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(start, end + 1), { status: 206, headers: { 'Content-Type': hit.headers.get('Content-Type') || (/\.m4a$/.test(url.pathname) ? 'audio/mp4' : 'video/mp4'),
    'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url); url.search = ''; // ?r=... and similar never miss the cache
  if (e.request.headers.get('range')) { e.respondWith(rangeFromCache(e.request, url)); return; }
  e.respondWith(fromCache(url.href).then((hit) => hit || fetch(e.request).then((res) => {
    if (res.ok && url.origin === location.origin) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(url.href, copy)); }
    return res;
  }).catch(() => (e.request.mode === 'navigate' ? fromCache(new URL('./index.html', location.href).href) : Response.error()))));
});