'use strict';
// =====================================================================
// NERVE - screens: title, chapters, map (zoom, people), fights, cash-out, shop, packs, storage, boss rush, menus
// =====================================================================
const SAVE_V = 6;
const hasSave = () => { const s = store.get('run', null); return !!(s && (s.v === SAVE_V || s.v === 5) && !s.over); };
function saveRun() { if (run && !run.over && !run.rush) store.set('run', run); }
let toastTimer = 0;
function toast(msg) { toastEl.innerHTML = msg; toastEl.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2300); }
function deny(msg) { Snd.deny(); buzz(20); toast(msg); }
function leaveArena() {
  G.showArena = false; G.phase = 'idle'; hud.classList.remove('on'); pausebar.classList.remove('on');
  scr.style.pointerEvents = ''; boxCache = ''; boxmsg.innerHTML = ''; G.bgDim = 1; mapView.active = false;
}
function show(html) { scr.innerHTML = html; scr.scrollTop = 0; }
const journeyTag = (j) => ((j || 1) > 1 ? ` · JOURNEY ${j}` : '');
function topbar(money) {
  const m = money == null ? run.money : money, w = Math.min(run.world, FINAL_WORLD);
  return `<div class="topbar"><div class="hearts">${heartsHTML(run.hearts, stats.maxHearts)}</div>
    <div class="tb-mid">CHAPTER ${w}${journeyTag(run.journey)}<small>${WORLDS[w - 1].name}</small></div><div class="money">$${m}</div></div>`;
}
function cardHTML(item, kind, o = {}) {
  const cls = kind === 'pack' ? 'pack' : kind === 'tonic' ? 'tonic' : 'r' + (item.r || 1);
  return `<button class="card ${cls} ${o.deal ? 'deal' : ''} ${o.picked ? 'picked' : ''}" style="--dl:${(o.i || 0) * -.6}s;--rot:${o.rot || 0}deg;--dd:${(o.i || 0) * .09}s" data-a="${o.a || 'sel'}" data-k="${o.k == null ? '' : o.k}" data-i="${o.i || 0}">
    ${o.price != null ? `<span class="price">$${o.price}</span>` : ''}<span class="art">${svg(item.icon)}</span><span class="nm">${item.name}</span>${o.badge ? `<span class="badge">${o.badge}</span>` : ''}${o.dur ? `<span class="dur">${o.dur} LVL</span>` : ''}</button>`;
}
function perkbarHTML() {
  const tk = unlocks.tech && TECHS[unlocks.tech];
  return `<button class="perkbar" data-a="storage"><span class="lbl">PERKS ${equippedPerks()}/${PERK_SLOTS}</span><span class="chips">${run.perks.length ? perkChipsHTML(run.perks) : '<span class="none">None yet. Find them in shops and prize games.</span>'}</span>
    ${tk ? `<span class="tech-badge" style="--c:${tk.col}">${svg(tk.icon, 2.4)}</span>` : ''}</button>`;
}
function paintCritters(root = scr) {
  root.querySelectorAll('canvas[data-critter]').forEach((cvs) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), S = cvs.getBoundingClientRect().width || 34;
    cvs.width = S * dpr; cvs.height = S * dpr; const c = cvs.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawCritter(c, cvs.dataset.critter, S / 2, S / 2 + S * .06, S * .28, 0);
  });
  root.querySelectorAll('canvas[data-prize]').forEach((cvs) => { const dpr = Math.min(window.devicePixelRatio || 1, 2), S = cvs.getBoundingClientRect().width || 66; cvs.width = S * dpr; cvs.height = S * dpr; const c = cvs.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); drawPrize(c, S / 2, S / 2, S * .3, +cvs.dataset.prize, 0); });
  root.querySelectorAll('canvas[data-tech]').forEach((cvs) => techPreview(cvs, cvs.dataset.tech));
  root.querySelectorAll('canvas[data-weapon]').forEach((cvs) => weaponPreview(cvs, cvs.dataset.weapon));
  root.querySelectorAll('canvas[data-boss]').forEach((cvs) => { const id = cvs.dataset.boss, sz = cvs.getBoundingClientRect().width || 66, im = bossImg(id); bossPortrait(cvs, id, sz); if (im && !im.complete) im.addEventListener('load', () => bossPortrait(cvs, id, sz), { once: true }); });
  root.querySelectorAll('canvas[data-skin]').forEach((cvs) => skinPreview(cvs, cvs.dataset.skin, null));
  root.querySelectorAll('canvas[data-trail]').forEach((cvs) => fxPreview(cvs, cvs.dataset.trail));
}
function weaponPreview(cvs, id) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), S = cvs.getBoundingClientRect().width || 64;
  cvs.width = S * dpr; cvs.height = S * dpr; const c = cvs.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = c.createRadialGradient(S / 2, S / 2, S * .1, S / 2, S / 2, S * .5); g.addColorStop(0, '#ff2e6366'); g.addColorStop(1, '#ff2e6300');
  c.fillStyle = g; c.fillRect(0, 0, S, S);
  c.save(); c.translate(S / 2, S / 2); c.scale(S / 15, S / 15); c.rotate(-.6); swordGlyph(c, id); c.restore();
}

// =====================================================================
// title, chapters, new game
// =====================================================================
function showTitle() {
  leaveArena(); R = null; run = null; Snd.setMusic('menu'); G.bgTint = null;
  const best = store.get('best', null), save = hasSave(), hasItems = unlocks.skins.length > 1 || unlocks.trails.length > 1 || unlocks.techs.length > 0 || unlocks.weapons.length > 0;
  const letters = 'NERVE'.split('').map((ch, i) => `<span style="--d:${i * .37}s">${ch}</span>`).join('');
  const bw = best ? (best.w || best.world || 1) : 0;
  const bestTxt = best ? `Best · Journey ${best.journey || 1} · ${bw > FINAL_WORLD ? 'every king fallen' : 'Chapter ' + bw}` : 'Fourteen kings. One Risen.';
  show(`<div class="screen title-scr">
    <div class="logo-wrap"><div class="logo-heart">${heartSVG(false)}</div><h1 class="logo">${letters}</h1><p class="tagline">${unlocks.journey > 1 ? `journey ${unlocks.journey} · ` : ''}the fall of Kenem</p></div>
    <div class="menu">
      ${save ? '<button class="btn mint big" data-a="continue">Continue</button>' : ''}
      <button class="btn ${save ? '' : 'mint big'}" data-a="newgame">New game</button>
      <div class="row"><button class="btn ghost" data-a="chapters">${svg('map', 2.2)} Chapters</button>${unlocks.rush ? `<button class="btn ghost rush-btn" data-a="rush">${svg('rush', 2.2)} Boss Rush</button>` : `<button class="btn ghost locked-btn" data-a="rushlocked">${svg('lock', 2.2)} Boss Rush</button>`}</div>
      <div class="row">${hasItems ? `<button class="btn ghost" data-a="collection">${svg('bag', 2.2)} Collection</button>` : `<button class="btn ghost locked-btn" data-a="colllocked">${svg('lock', 2.2)} Collection</button>`}<button class="btn ghost" data-a="how">${svg('question', 2.2)} How to play</button></div>
      <div class="row"><button class="btn ghost small" data-a="lore">${svg('book', 2.2)} Story</button><button class="btn ghost small" data-a="settings">Settings</button></div>
    </div>
    <div class="best">${bestTxt}</div>
  </div>`);
}
// each painted area is a chapter: beating its king opens the next one for good (per journey),
// and a run can start from any open chapter
function showChapters() {
  leaveArena(); R = null; run = null; Snd.setMusic('menu'); G.bgTint = null;
  const top = Math.min(unlocks.chapter || 1, FINAL_WORLD), cl = store.get('cleared', []) || [];
  const cards = WORLDS.map((W, i) => {
    const n = i + 1, open = n <= top, cleared = cl.includes(n);
    return `<button class="ch-card ${open ? '' : 'locked'}" data-a="${open ? 'chapter' : 'chlocked'}" data-k="${n}" style="--c:${W.tint}">
      <span class="ch-img" style="background-image:url(art/bg/${String(n).padStart(2, '0')}.webp)"></span>
      <span class="ch-txt"><small>CHAPTER ${n}${cleared ? ' · CLEARED' : ''}</small><b>${open ? W.name : '???'}</b></span>${open ? '' : `<i class="ch-lock">${svg('lock', 2.4)}</i>`}</button>`;
  }).join('');
  show(`<div class="screen chapters-scr">
    <div class="sec-h"><span class="riso">Chapters</span><small>${unlocks.journey > 1 ? `JOURNEY ${unlocks.journey} · ` : ''}${top} of ${FINAL_WORLD} open</small></div>
    <p class="st-note">Start a run in any open chapter. Bring down a chapter's king to open the next one.</p>
    <div class="ch-grid">${cards}</div>
    <div class="grow"></div>
    <button class="btn ghost" data-a="title">Back</button>
  </div>`);
}
function askNewRun(n) {
  const save = hasSave();
  confirmBox(n === 1 ? 'New game?' : `Start in Chapter ${n}?`, `${save ? 'Your current run will be <b class="r">lost for good</b>. ' : ''}A new run starts in <b>Chapter ${n}: ${WORLDS[n - 1].name}</b> with 3 hearts and $4.${save ? '' : ' Ready?'}`, save ? 'Yes, start over' : 'Start', () => { store.del('run'); newRun(n); });
}
function newRun(start = 1) {
  run = { v: SAVE_V, journey: unlocks.journey || 1, world: start, startWorld: start, pendingEquip: [], arrowHits: 0, jackHits: 0, money: 4, hearts: 3, bonusHearts: 0, perks: [], ward: 0, tea: false, sharpen: 0,
    st: { grazes: 0, lasers: 0, levels: 0, hits: 0, bosses: 0 }, map: null, at: null, done: [], walked: [], talked: [],
    shop: null, pack: null, casino: null, screen: 'map' };
  run.map = makeWorldMap(start);
  refreshStats(); run.hearts = stats.maxHearts;
  saveRun();
  const go = () => { showMap(); if (!store.get('howSeen', false)) { store.set('howSeen', true); setTimeout(() => { if (run && run.screen === 'map' && !G.showArena && !modal.classList.contains('on')) openHow(); }, 300); } };
  if (!unlocks.intro) { unlocks.intro = true; saveUnlocks(); showMap(); showPages(LORE_INTRO, go, 'Rise'); } else go();
}
function continueRun() {
  const s = store.get('run', null); if (!s || s.over || (s.v !== SAVE_V && s.v !== 5)) { showTitle(); return; }
  run = s; run.pendingEquip = run.pendingEquip || []; run.talked = run.talked || [];
  if (run.v === 5) { run.v = SAVE_V; run.journey = 1; let n = 0; for (const p of run.perks) if (p.on !== false && ++n > PERK_SLOTS) p.on = false; run.perks = run.perks.filter((p) => PK_BY[p.id]); }
  refreshStats();
  if (run.screen === 'shop' && run.shop) showShop();
  else if (run.screen === 'pack' && run.pack) showPack();
  else if (run.screen === 'casino' && run.casino) showCasino();
  else showMap();
}
// a few pages of story, one at a time
function showPages(pages, done, last = 'Continue') {
  let i = 0;
  const render = () => {
    const P = pages[i], end = i === pages.length - 1;
    sheetActs = [{ fn: () => { if (end) { closeModal(); done && done(); } else { i++; Snd.select(); render(); } } }];
    modal.innerHTML = `<div class="modal-bg center"><div class="dialog story"><div class="story-dots">${pages.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <h2 class="riso">${P.h}</h2><p>${P.p}</p><button class="btn mint" data-a="sheet" data-i="0">${end ? last : 'Next'}</button></div></div>`;
    modal.classList.add('on');
  };
  render();
}

// =====================================================================
// overworld map
// =====================================================================
function makeWorldMap(w) {
  const A = WORLDS[w - 1], nodes = [], links = [], j = (run && run.journey) || unlocks.journey || 1;
  const add = (type, p, extra) => { nodes.push(Object.assign({ id: nodes.length, type, x: p[0], y: p[1] }, extra || {})); return nodes.length - 1; };
  const RARW = rarWeights(w, j);
  const rollRar = () => weighted([1, 2, 3, 4, 5], (q) => RARW[q]);
  const special = (type) => type === 'vault' ? { rar: rollRar(), game: pick(Object.keys(CATCH_GAMES)) } : type === 'casino' ? { game: pick(Object.keys(CASINO_GAMES)) } : {};
  // the main road: levels and shops in order, the king at its end
  const stopIds = A.stops.map((pi, s) => {
    const kind = STOP_KINDS[s];
    if (kind === 'shop' || kind === 'X') return add('shop', A.main[pi]);
    const k = +kind[1];
    return add('level', A.main[pi], k === 5 ? { k, boss: A.bosses[4], debuff: pick(Object.keys(DEBUFFS)) } : { k, boss: A.bosses[k - 1] });
  });
  for (let s = 0; s + 1 < stopIds.length; s++) links.push({ a: stopIds[s], b: stopIds[s + 1], pts: A.main.slice(A.stops[s], A.stops[s + 1] + 1) });
  // side branches painted in the artwork lead to prize games, bonus rooms, campfires or the secret boss
  const types = shuffle(['vault', pick(['casino', 'vault', 'casino']), Math.random() < .5 ? 'secret' : 'camp']).slice(0, A.sides.length);
  if (!types.includes('vault')) types[0] = 'vault';
  A.sides.forEach((sd, k) => {
    const type = types[k], id = add(type, sd.pts[sd.pts.length - 1], special(type)), a = stopIds[sd.after], b = stopIds[sd.after + 1];
    links.push({ a, b: id, pts: A.main.slice(A.stops[sd.after], sd.from + 1).concat(sd.pts) });
    links.push({ a: id, b, pts: sd.pts.slice().reverse().concat(A.main.slice(sd.from, A.stops[sd.after + 1] + 1)) });
  });
  // chapter 5 is where legendary prize games begin: its first one always is
  const v = nodes.find((n) => n.type === 'vault'); if (v && w === 5) v.rar = 5;
  return { nodes, links, seed: randi(1, 1e9) };
}
// two people stand beside the road in every chapter
// placed on free ground: the nearest spot to a target that keeps clear of every road and map spot
const NPC_CACHE = {};
function npcSpots(w) {
  if (NPC_CACHE[w]) return NPC_CACHE[w];
  const A = WORLDS[w - 1], road = [];
  const dens = (pts) => { for (let i = 1; i < pts.length; i++) for (let k = 0; k <= 6; k++) road.push([lerp(pts[i - 1][0], pts[i][0], k / 6), lerp(pts[i - 1][1], pts[i][1], k / 6)]); };
  dens(A.main); for (const s of A.sides) dens([A.main[s.from]].concat(s.pts));
  const used = [], out = [];
  for (const T of [A.main[1], A.main[A.stops[3]]]) {
    let best = null, bd = 1e9;
    for (let x = .1; x <= .9; x += .02) for (let y = .14; y <= .92; y += .02) {
      const clear = Math.min(...road.map((p) => Math.hypot(p[0] - x, p[1] - y)), ...used.map((p) => Math.hypot(p[0] - x, p[1] - y) - .1));
      if (clear < .075) continue;
      const d = Math.hypot(x - T[0], y - T[1]); if (d < bd) { bd = d; best = [x, y]; }
    }
    best = best || [T[0] < .5 ? .85 : .15, T[1]]; used.push(best); out.push(best);
  }
  return (NPC_CACHE[w] = out);
}
function availNodes() {
  if (run.at == null) return [0];
  return run.map.links.filter((l) => l.a === run.at).map((l) => l.b).filter((b) => !run.done.includes(b));
}
// the map can be zoomed (pinch, mouse wheel or the buttons) and dragged around
const mapView = { active: false, cv: null, sel: null, anim: null, w: 0, h: 0, z: 1, ox: 0, oy: 0, ptrs: new Map(), pinch: null, drag: null };
function nodePos(n) { return mapPt(mapView.w, mapView.h, [n.x, n.y]); }
// even steps along a route, so the heart walks at a steady pace along the painted road
function resample(pts, step) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(d / step)); for (let k = 1; k <= n; k++) out.push({ x: lerp(a.x, b.x, k / n), y: lerp(a.y, b.y, k / n) }); }
  return out;
}
function layoutMap() {
  const cvs = mapView.cv; if (!cvs) return;
  const r = cvs.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  mapView.w = r.width; mapView.h = r.height; mapView.dpr = dpr;
  cvs.width = Math.round(r.width * dpr); cvs.height = Math.round(r.height * dpr);
  for (const n of run.map.nodes) { const p = nodePos(n); n.px = p.x; n.py = p.y; }
  mapView.npcs = npcSpots(run.world).map((p, i) => Object.assign({ i }, mapPt(mapView.w, mapView.h, p)));
  clampView();
}
function clampView() {
  const V = mapView; V.z = clamp(V.z, 1, 3);
  V.ox = clamp(V.ox, V.w - V.w * V.z, 0); V.oy = clamp(V.oy, V.h - V.h * V.z, 0);
}
function zoomAt(sx, sy, nz) { const V = mapView, wx = (sx - V.ox) / V.z, wy = (sy - V.oy) / V.z; V.z = clamp(nz, 1, 3); V.ox = sx - wx * V.z; V.oy = sy - wy * V.z; clampView(); }
function drawNpc(c, p, fresh, sel, t) {
  const x = p.x, y = p.y, s = clamp(Math.min(mapView.w, mapView.h) * .03, 9, 13), col = p.i === 0 ? '#8a6ad0' : '#d0a040';
  if (sel) { c.strokeStyle = '#ffc23d'; c.lineWidth = 3; c.beginPath(); c.arc(x, y - s * .6, s * 1.9 + Math.sin(t * 5) * 2, 0, TAU); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x, y + s * .9, s * .9, s * .32, 0, 0, TAU); c.fill();
  c.strokeStyle = INK; c.lineWidth = 2; c.lineJoin = 'round';
  if (p.i === 0) { c.strokeStyle = '#6a4a2a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + s * .9, y + s * .9); c.lineTo(x + s * .7, y - s * 1.6); c.stroke(); c.strokeStyle = INK; c.lineWidth = 2; }
  c.fillStyle = col; c.beginPath(); c.moveTo(x, y - s * 1.2); c.quadraticCurveTo(x + s * 1.1, y - s * .6, x + s * .85, y + s * .9); c.lineTo(x - s * .85, y + s * .9); c.quadraticCurveTo(x - s * 1.1, y - s * .6, x, y - s * 1.2); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#f4ead5'; c.beginPath(); c.arc(x, y - s * .7, s * .45, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = INK; c.fillRect(x - s * .2, y - s * .75, s * .1, s * .14); c.fillRect(x + s * .1, y - s * .75, s * .1, s * .14);
  if (fresh) {
    const by = y - s * 2.5 + Math.sin(t * 4 + p.i) * 2; c.fillStyle = '#f4ead5'; c.beginPath(); c.roundRect(x - 8, by - 9, 16, 15, 6); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x - 3, by + 6); c.lineTo(x, by + 10); c.lineTo(x + 3, by + 6); c.fill();
    c.fillStyle = INK; c.font = '900 11px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', x, by - 1.5);
  }
}
function drawMapFrame() {
  const cvs = mapView.cv; if (!cvs || !run || !run.map) return;
  if (!mapView.w) layoutMap();
  const c = cvs.getContext('2d'), dpr = mapView.dpr, V = mapView;
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#0a0712'; c.fillRect(0, 0, V.w, V.h);
  c.setTransform(dpr * V.z, 0, 0, dpr * V.z, dpr * V.ox, dpr * V.oy);
  const nodes = run.map.nodes;
  let token;
  if (V.anim) {
    const A = V.anim; A.t = Math.min(1, A.t + 1 / 60 / A.dur * 1);
    const i = Math.min(A.pts.length - 1, Math.floor(A.t * (A.pts.length - 1)));
    token = A.pts[i];
    if (Math.floor(A.t * 8) !== A.step) { A.step = Math.floor(A.t * 8); Snd.walk(); }
    if (A.t >= 1) { const fn = A.done; V.anim = null; fn(); return; }
  } else if (run.at == null) token = { x: nodes[0].px, y: nodes[0].py };
  else token = { x: nodes[run.at].px, y: nodes[run.at].py };
  drawMapScene(c, V.w, V.h, run.world - 1, nodes, run.map.links, {
    seed: run.map.seed, t: G.time, avail: V.anim ? [] : availNodes(), done: new Set(run.done), sel: V.sel,
    walked: new Set(run.walked), token });
  for (const p of V.npcs || []) drawNpc(c, p, !run.talked.includes(run.world + ':' + p.i), V.sel === 'npc' + p.i, G.time);
}
function showMap() {
  leaveArena(); R = null; run.screen = 'map'; saveRun(); Snd.setArea(run.world - 1); Snd.setMusic('map');
  for (const id of WORLDS[run.world - 1].bosses.concat(WORLDS[run.world - 1].secret)) bossImg(id);
  G.bgTint = hexRGB(WORLDS[run.world - 1].tint);
  const av = availNodes();
  mapView.sel = av.length === 1 ? av[0] : null;
  show(`<div class="screen map-scr">
    ${topbar()}
    <div class="map-wrap"><canvas id="mapcv"></canvas><div class="map-title">${WORLDS[run.world - 1].name}<small>CHAPTER ${run.world} OF ${FINAL_WORLD}${journeyTag(run.journey)}</small></div>
      <div class="map-zoom"><button data-a="zoomin" aria-label="Zoom in">${svg('zoomin', 2.2)}</button><button data-a="zoomout" aria-label="Zoom out">${svg('zoomout', 2.2)}</button></div></div>
    <div class="nodepanel" id="nodepanel"></div>
    ${perkbarHTML()}
    <div class="row"><button class="btn ghost small" data-a="runmenu">Menu</button><button class="btn gold small storage-btn" data-a="storage">${svg('bag', 2)} Storage</button><button class="btn ghost small" data-a="how">Help</button></div>
  </div>`);
  mapView.cv = $('#mapcv'); mapView.w = 0; mapView.active = true; mapView.anim = null; mapView.z = 1; mapView.ox = 0; mapView.oy = 0; mapView.ptrs.clear(); mapView.pinch = null; mapView.drag = null;
  layoutMap(); paintCritters();
  const cv2 = mapView.cv;
  cv2.addEventListener('pointerdown', mapPtrDown); cv2.addEventListener('pointermove', mapPtrMove);
  cv2.addEventListener('pointerup', mapPtrUp); cv2.addEventListener('pointercancel', mapPtrUp);
  cv2.addEventListener('wheel', (e) => { e.preventDefault(); const r = cv2.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, mapView.z * Math.pow(1.0015, -e.deltaY)); }, { passive: false });
  renderNodePanel();
}
function mapPtrDown(e) {
  const r = mapView.cv.getBoundingClientRect(), V = mapView;
  V.ptrs.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top });
  try { V.cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  if (V.ptrs.size === 2) {
    const [a, b] = [...V.ptrs.values()]; V.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: V.z, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, ox: V.ox, oy: V.oy }; V.drag = null;
  } else if (V.ptrs.size === 1) V.drag = { x: e.clientX - r.left, y: e.clientY - r.top, ox: V.ox, oy: V.oy, moved: false };
}
function mapPtrMove(e) {
  const V = mapView; if (!V.ptrs.has(e.pointerId)) return;
  const r = V.cv.getBoundingClientRect(); V.ptrs.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top });
  if (V.pinch && V.ptrs.size >= 2) {
    const [a, b] = [...V.ptrs.values()], P = V.pinch, d = Math.hypot(a.x - b.x, a.y - b.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const nz = clamp(P.z * d / P.d, 1, 3), wx = (P.mx - P.ox) / P.z, wy = (P.my - P.oy) / P.z;
    V.z = nz; V.ox = mx - wx * nz; V.oy = my - wy * nz; clampView();
  } else if (V.drag) {
    const D = V.drag, x = e.clientX - r.left, y = e.clientY - r.top;
    if (Math.hypot(x - D.x, y - D.y) > 7) D.moved = true;
    if (D.moved && V.z > 1) { V.ox = D.ox + x - D.x; V.oy = D.oy + y - D.y; clampView(); }
  }
}
function mapPtrUp(e) {
  const V = mapView; if (!V.ptrs.has(e.pointerId)) return;
  const wasPinch = !!V.pinch, D = V.drag; V.ptrs.delete(e.pointerId);
  if (V.ptrs.size < 2) V.pinch = null;
  if (V.ptrs.size === 0) { V.drag = null; if (!wasPinch && D && !D.moved) onMapTap(D.x, D.y); }
}
function onMapTap(sx, sy) {
  if (mapView.anim) return;
  const V = mapView, x = (sx - V.ox) / V.z, y = (sy - V.oy) / V.z, reach = 40 / Math.sqrt(V.z);
  let best = null, bd = reach;
  for (const p of V.npcs || []) { const d = Math.hypot(p.x - x, p.y - y + 6); if (d < bd) { bd = d; best = 'npc' + p.i; } }
  for (const n of run.map.nodes) { const d = Math.hypot(n.px - x, n.py - y); if (d < bd) { bd = d; best = n.id; } }
  if (best == null) return;
  Snd.select(); V.sel = best; renderNodePanel();
}
function nodeInfo(n) {
  const w = run.world, j = run.journey || 1;
  if (n.type === 'level') {
    const b = BOSSES[n.boss], hp = levelHP(w, n.k, j), hz = hazardsFor(w, n.k, j);
    const tag = n.k === 5 ? ['THE KING', 'var(--red)'] : n.k === 4 ? ['COMMANDER', 'var(--gold)'] : ['LEVEL ' + n.k, 'var(--cream)'];
    const was = b.king != null ? `<i class="dim">Once ${KINGS[b.king].was}.</i><br>` : '';
    const deb = n.debuff ? `<br><span class="debuff">${DEBUFFS[n.debuff].name}</span> ${DEBUFFS[n.debuff].desc}` : '';
    const obs = hz.length ? `<br><span class="dim">Obstacles: ${hz.map((h) => HAZARDS[h].name.toLowerCase()).join(', ')}</span>` : '';
    return { tag, name: b.name, desc: `${was}<b>${Math.round(hp)} HP</b> · reward <b class="g">$${levelPay(n.k, j)}</b>${deb}${obs}`, art: `<canvas data-boss="${n.boss}"></canvas>`, btn: 'Fight' };
  }
  if (n.type === 'shop') return { tag: ['SHOP', 'var(--gold)'], name: 'Travelling Merchant', desc: 'Buy perks, booster packs and healing.', icon: 'bag', btn: 'Enter' };
  if (n.type === 'casino') return { tag: ['BONUS ROOM', 'var(--violet)'], name: CASINO_GAMES[n.game], desc: 'One <b>free</b> play. Win perks, skins and hit effects. More plays cost money.', icon: 'dice', btn: 'Enter' };
  if (n.type === 'vault') { const g = CATCH_GAMES[n.game]; return { tag: [RAR[n.rar].toUpperCase() + ' PRIZE', RHEX[n.rar]], name: g.name, desc: `Win the minigame for a <b style="color:${RHEX[n.rar]}">${RAR[n.rar].toLowerCase()}</b> perk or cosmetic.${TECH_CHANCE[n.rar] ? ` <b>${TECH_CHANCE[n.rar] * 100}%</b> chance of a <b class="g">Special Technique</b>.` : ''} Higher rarity, harder game.`, art: `<canvas data-prize="${n.rar}"></canvas>`, btn: 'Play' }; }
  if (n.type === 'camp') return { tag: ['CAMPFIRE', 'var(--orange)'], name: 'Campfire', desc: 'Rest to restore <b class="r">1 heart</b>, or search the ruins for <b class="g">$5</b>.', icon: 'fire', btn: 'Rest' };
  return { tag: ['DANGER', 'var(--red)'], name: '???', desc: 'Something <b class="r">very dangerous</b> waits here. The reward is said to be legendary.', icon: 'skull', btn: 'Approach' };
}
function renderNodePanel() {
  const el = $('#nodepanel'); if (!el) return;
  const sel = mapView.sel;
  if (sel == null) { el.innerHTML = '<div class="np-txt"><div class="np-name">Choose your path</div><div class="np-desc">Tap a glowing spot. At a fork you pick one side. Pinch or use the buttons to zoom.</div></div>'; return; }
  if (typeof sel === 'string') {
    const i = +sel.slice(3), P = NPCS[run.world - 1][i];
    el.innerHTML = `<span class="np-icon">${svg('talk', 2)}</span><div class="np-txt"><span class="np-tag" style="--c:${i === 0 ? '#a57cff' : 'var(--gold)'}">${i === 0 ? 'STORYTELLER' : 'ABOUT THE KING'}</span><div class="np-name">${P.name}</div><div class="np-desc">${P.role}. ${i === 0 ? 'Knows the old tales of Kenem.' : 'Knows about the king of this chapter.'}</div></div><button class="btn mint" data-a="talk" data-k="${i}">Talk</button>`;
    return;
  }
  const n = run.map.nodes[sel], info = nodeInfo(n), avail = availNodes().includes(n.id), done = run.done.includes(n.id);
  const art = info.art ? info.art : `<span class="np-icon">${svg(info.icon || 'map', 2)}</span>`;
  const btn = avail ? `<button class="btn mint" data-a="enter">${info.btn}</button>` : `<button class="btn ghost off" data-a="locked" data-k="${done ? 'done' : 'far'}">${done ? 'Done' : 'Locked'}</button>`;
  el.innerHTML = `${art}<div class="np-txt"><span class="np-tag" style="--c:${info.tag[1]}">${info.tag[0]}</span><div class="np-name">${info.name}</div><div class="np-desc">${info.desc}</div></div>${btn}`;
  paintCritters(el);
}
function talkTo(i) {
  const P = NPCS[run.world - 1][i], key = run.world + ':' + i;
  if (!run.talked.includes(key)) { run.talked.push(key); saveRun(); }
  Snd.talk(5, i === 0 ? .8 : 1.1);
  showPages(P.pages.map((p, k) => ({ h: k === 0 ? `${P.name}<small class="story-role">${P.role}</small>` : P.name, p })), () => renderNodePanel(), 'Farewell');
}
function walkTo(id, then) {
  const from = run.at == null ? null : run.at, nodes = run.map.nodes;
  let pts;
  if (from == null) { const n = nodes[id]; pts = [{ x: n.px, y: n.py }, { x: n.px, y: n.py }]; }
  else { const lk = run.map.links.find((l) => l.a === from && l.b === id); pts = resample(lk ? lk.pts.map((p) => mapPt(mapView.w, mapView.h, p)) : [{ x: nodes[from].px, y: nodes[from].py }, { x: nodes[id].px, y: nodes[id].py }], 4); }
  mapView.anim = { pts, t: 0, dur: clamp(pts.length * 4 / 260, .45, 1.6), step: -1, done: then };
}
function markVisited(id) {
  if (run.at != null) run.walked.push(run.at + '>' + id);
  run.at = id; if (!run.done.includes(id)) run.done.push(id);
}
function enterSelected() {
  const id = mapView.sel; if (id == null || typeof id === 'string' || !availNodes().includes(id) || mapView.anim) return;
  walkTo(id, () => enterNode(run.map.nodes[id]));
}
// how hard a fight is beyond the attack strength: obstacles, how often they come, attack pauses, double attacks
function fightExtras(w, k, j = 1) {
  const i = levelIndex(w, k) + (j - 1) * 40;
  return { haz: hazardsFor(w, k, j), hazIv: clamp(9.5 - i * .09, 4.2, 9.5) * (k >= 5 ? .85 : 1), gapK: clamp(1.15 - i * .011, .5, 1.15),
    side: (k >= 5 && w >= 4) || i >= 40 || (i >= 28 && k >= 3) };
}
function levelCfg(n) {
  const w = run.world, j = run.journey || 1;
  return Object.assign({ mode: 'boss', boss: n.boss, k: n.k, hp: levelHP(w, n.k, j), d: levelD(w, n.k, j), debuff: n.debuff || null, node: n.id }, fightExtras(w, n.k, j));
}
function enterNode(n) {
  if (n.type === 'level') { prepFight(levelCfg(n)); return; }
  if (n.type === 'shop') { markVisited(n.id); run.shop = makeShop(); saveRun(); showShop(); return; }
  if (n.type === 'casino') { markVisited(n.id); run.casino = { game: n.game, free: 1, paid: 0, bj: null }; saveRun(); showCasino(); return; }
  if (n.type === 'vault') { markVisited(n.id); saveRun(); startLevel({ mode: 'catch', rar: n.rar, game: n.game, k: 0, d: 1, node: n.id }); return; }
  if (n.type === 'camp') {
    sheetActs = [{ fn: () => { closeModal(); markVisited(n.id); heal(1); Snd.heal(); toast('You rest. <b class="r">+1 heart</b>'); saveRun(); showMap(); } },
      { fn: () => { closeModal(); markVisited(n.id); run.money += 5; Snd.coin(); toast('You search the ruins. <b class="g">+$5</b>'); saveRun(); showMap(); } }];
    openModal(`<div class="dialog"><h2 class="riso">Campfire</h2><p>The fire crackles. Even the Risen need a moment.</p>
      <div class="row"><button class="btn" data-a="sheet" data-i="0">Rest +1 ♥</button><button class="btn gold" data-a="sheet" data-i="1">Search +$5</button></div></div>`, true);
    return;
  }
  if (n.type === 'secret') {
    const w = run.world, j = run.journey || 1;
    sheetActs = [{ fn: () => { closeModal(); markVisited(n.id); saveRun(); toast('You walk on, heart pounding.'); showMap(); } },
      { fn: () => { closeModal(); prepFight(Object.assign({ mode: 'boss', boss: WORLDS[w - 1].secret, secret: true, k: 0, hp: levelHP(w, 5, j) + 4, d: levelD(w, 5, j) + .3, debuff: null, node: n.id }, fightExtras(w, 5, j), { side: false })); } }];
    openModal(`<div class="dialog danger"><h2 class="riso">A secret boss</h2>
      <p><b class="r">${BOSSES[WORLDS[w - 1].secret].name}</b> crawled out of the sour water here. It is <b class="r">far harder</b> than this chapter's king, and it fights with two attacks at once.</p>
      <p>Beat it for a <b class="g">legendary perk of your choice</b>, <b class="g">$10</b> and an exclusive skin. If your hearts run out here, <b class="r">the run is over</b>.</p>
      <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">Skip it</button><button class="btn" data-a="sheet" data-i="1">Fight</button></div></div>`, true);
  }
}
// before every fight: choose which (up to 3) perks to bring
let prepCfg = null;
function prepFight(cfg) {
  if (!run.perks.length) { startLevel(cfg); return; }
  prepCfg = cfg; renderPrep();
}
function renderPrep() {
  const cfg = prepCfg, b = BOSSES[cfg.boss], on = equippedPerks();
  const cells = run.perks.map((e, i) => { const p = PK_BY[e.id], eq = e.on !== false;
    return `<button class="prep-perk r${p.r} ${eq ? 'on' : ''}" data-a="prepperk" data-i="${i}"><span class="pchip r${p.r}">${svg(p.icon, 2.4)}</span><span><b>${p.name}</b><small>${eq ? 'Bringing it' : 'In storage'} · ${e.left} lvl</small></span></button>`; }).join('');
  modal.innerHTML = `<div class="modal-bg center"><div class="dialog prep"><h2 class="riso">Prepare</h2>
    <p class="dim">Next: <b>${b.name}</b>. Bring up to <b>${PERK_SLOTS} perks</b>. Only perks you bring wear off.</p>
    <div class="prep-slots">${[0, 1, 2].map((k) => `<i class="${k < on ? 'on' : ''}"></i>`).join('')}<span>${on} / ${PERK_SLOTS}</span></div>
    <div class="prep-list">${cells}</div>
    <div class="row"><button class="btn ghost" data-a="prepback">Back</button><button class="btn mint" data-a="prepgo">Fight</button></div></div></div>`;
  modal.classList.add('on');
}

// =====================================================================
// level results
// =====================================================================
function onLevelWon() {
  const cfg = R.cfg;
  if (run.rush) { rushWon(); return; }
  const j = run.journey || 1, lines = [], before = run.money;
  lines.push({ t: `${R.boss.def.name} defeated`, v: cfg.secret ? 10 : levelPay(cfg.k, j) });
  if (R.flawless) lines.push({ t: 'Flawless: no damage taken', v: 2 });
  if (stats.roundBonus) lines.push({ t: 'Coin Purse', v: stats.roundBonus });
  const interest = Math.min(stats.interestCap, Math.floor(before / 5));
  if (interest > 0) lines.push({ t: `Interest ($1 per $5 saved, max $${stats.interestCap})`, v: interest });
  const total = lines.reduce((a, l) => a + l.v, 0);
  run.money += total; run.st.levels++; run.st.bosses++;
  // perks you brought wear off
  const expired = [];
  for (const p of run.perks) if (p.on !== false) p.left--;
  run.perks = run.perks.filter((p) => { if (p.left <= 0) { expired.push(PK_BY[p.id].name); return false; } return true; });
  refreshStats();
  markVisited(cfg.node);
  let healed = false, worldDone = false, journeyDone = false;
  if (cfg.k === 5) {
    if (run.hearts < stats.maxHearts) { run.hearts++; healed = true; }
    worldDone = true;
    if (j === unlocks.journey) store.set('cleared', [...new Set((store.get('cleared', []) || []).concat(run.world))]);
    if (run.world >= FINAL_WORLD) {
      journeyDone = true; run.over = true; run.won = true; run.endedAt = run.world;
      if (j >= unlocks.journey) { unlocks.journey = j + 1; unlocks.chapter = 1; store.set('cleared', []); }
      unlocks.rush = true; saveUnlocks(); store.del('run'); recordBest(true);
    } else {
      if (j === unlocks.journey) { unlocks.chapter = Math.max(unlocks.chapter || 1, run.world + 1); saveUnlocks(); }
      run.world++; run.map = makeWorldMap(run.world); run.at = null; run.done = []; run.walked = [];
    }
  }
  if (cfg.secret) {
    unlock('skins', 'void');
    run.pack = { id: 'legend', free: true, back: 'map', choices: shuffle(PERKS.filter((p) => p.r >= 4).map((p) => p.id)).slice(0, 3) };
  }
  G.cash = { lines, total, before, expired, healed, worldDone, journeyDone, secret: !!cfg.secret, name: R.boss.def.name, world: run.world, journey: j };
  if (!journeyDone) { run.screen = cfg.secret ? 'pack' : 'map'; saveRun(); }
  showCashout();
}
function showCashout() {
  const C = G.cash; leaveArena(); Snd.setMusic('menu');
  const lines = C.lines.map((l, i) => `<div class="co-line" style="--dl:${(.15 + i * .3).toFixed(2)}s"><span>${l.t}</span><b>+$${l.v}</b></div>`).join('');
  const tdl = .15 + C.lines.length * .3, notes = [];
  if (C.journeyDone) notes.push(`<div class="note late" style="--dl:${(tdl + .2).toFixed(2)}s">Every king of Kenem has fallen. <b class="t">The Sacred Water</b> is waiting.</div>`);
  else if (C.worldDone) notes.push(`<div class="note late" style="--dl:${(tdl + .2).toFixed(2)}s">The king is gone. <b>Chapter ${C.world}: ${WORLDS[C.world - 1].name}</b> is now open.${C.healed ? ' <b class="r">+1 heart</b> restored.' : ''}</div>`);
  if (C.secret) notes.push(`<div class="note late" style="--dl:${(tdl + .3).toFixed(2)}s">The <b>Void</b> skin is yours. Next: choose a legendary perk.</div>`);
  if (C.expired.length) notes.push(`<div class="note warn late" style="--dl:${(tdl + .4).toFixed(2)}s">Worn off: ${C.expired.join(', ')}</div>`);
  show(`<div class="screen">
    ${C.journeyDone ? '' : topbar(C.before)}
    <div class="co-head riso">${C.secret ? 'Secret boss beaten' : C.worldDone ? 'A king falls' : 'Boss defeated'}</div>
    <div class="panel">${lines}<div class="co-total" style="--dl:${tdl.toFixed(2)}s"><span>TOTAL</span><b>$${C.total}</b></div></div>
    ${notes.join('')}
    <div class="grow"></div>
    <button class="btn gold big late" style="--dl:${(tdl + .3).toFixed(2)}s" data-a="collect">${C.journeyDone ? 'Go to the water' : `Collect $${C.total}`}</button>
  </div>`);
  C.lines.forEach((l, i) => setTimeout(() => Snd.coin(i), 150 + i * 300));
  setTimeout(() => Snd.buy(), tdl * 1000);
}
// a prize spot's reward: perks and cosmetics of that rarity; epic and legendary can hold a Special Technique
function rollPrize(r) {
  const freeTech = Object.keys(TECHS).filter((id) => !unlocks.techs.includes(id));
  if (TECH_CHANCE[r] && freeTech.length && Math.random() < TECH_CHANCE[r]) return { kind: 'tech', id: pick(freeTech) };
  const cos = [];
  for (const id of Object.keys(SKINS)) if (!SKINS[id].secret && SKINS[id].r === r && !unlocks.skins.includes(id)) cos.push({ kind: 'skins', id });
  for (const id of Object.keys(TRAILS)) if (TRAILS[id].r === r && id !== 'none' && !unlocks.trails.includes(id)) cos.push({ kind: 'trails', id });
  if (cos.length && Math.random() < .35) return pick(cos);
  let pool = []; for (let q = r; q >= 1 && !pool.length; q--) pool = PERKS.filter((p) => p.r === q);
  return { kind: 'perk', id: pick(pool).id };
}
function onCatchEnd(ok) {
  const r = R.critter.rar;
  leaveArena(); Snd.setMusic('menu');
  if (!ok) { run.money += 2; saveRun();
    show(`<div class="screen"><div class="co-head riso" style="margin-top:8vh">So close</div><div class="panel" style="padding:16px;display:flex;gap:14px;align-items:center"><canvas data-prize="${r}" style="width:80px;height:80px;flex-shrink:0"></canvas><p style="font:600 15px/1.4 system-ui">The <b style="color:${RHEX[r]}">${RAR[r].toLowerCase()} prize</b> crumbles to dust. You sweep up <b class="g">$2</b> from the floor.</p></div><div class="grow"></div><button class="btn mint big" data-a="tomap">Back to the map</button></div>`);
    paintCritters(); return; }
  const prize = rollPrize(r);
  let item;
  if (prize.kind === 'tech') { unlocks.techs.push(prize.id); saveUnlocks(); item = { kind: 'tech', id: prize.id }; }
  else if (prize.kind === 'perk') { addPerk(prize.id, false); item = { kind: 'perk', idx: run.perks.length - 1 }; }
  else { unlock(prize.kind, prize.id); item = { kind: prize.kind, id: prize.id }; }
  item.rar = r;
  saveRun(); showMap(); askEquip(item);
}

// =====================================================================
// boss rush: every king, back to back (opens after the last chapter); first clear wins the Abyss Sword
// =====================================================================
function rushIntro() {
  sheetActs = [{ fn: closeModal }, { fn: () => { closeModal(); rushStart(); } }];
  openModal(`<div class="dialog danger"><h2 class="riso">Boss Rush</h2>
    <p>All <b>${FINAL_WORLD} kings</b>, one after another. You start with <b class="r">4 hearts</b> and get <b class="r">1 back</b> after every king. You choose <b>3 perks</b> that last the whole rush.</p>
    <p>${unlocks.rushDone ? 'You have already won the <b style="color:' + RHEX[6] + '">Abyss Sword</b>. Go again for the glory.' : 'Clear it to win the mythic <b style="color:' + RHEX[6] + '">Abyss Sword</b>.'}</p>
    <p class="dim">A boss rush is not saved. Leaving ends it.</p>
    <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">Back</button><button class="btn" data-a="sheet" data-i="1">Begin</button></div></div>`, true);
}
let rushOffer = [], rushPicked = [];
function rushStart() {
  run = { v: SAVE_V, rush: true, rushIdx: 0, journey: 1, world: 1, pendingEquip: [], arrowHits: 0, jackHits: 0, money: 0, hearts: 4, bonusHearts: 0, perks: [], ward: 0, tea: false, sharpen: 0,
    st: { grazes: 0, lasers: 0, levels: 0, hits: 0, bosses: 0 }, talked: [] };
  refreshStats(); run.hearts = stats.maxHearts;
  rushOffer = shuffle(PERKS.filter((p) => p.r >= 2).map((p) => p.id)).slice(0, 6); rushPicked = [];
  showRushPick();
}
function showRushPick() {
  leaveArena(); Snd.setMusic('menu'); G.bgTint = hexRGB('#ff2e63');
  const cards = rushOffer.map((id, i) => cardHTML(PK_BY[id], 'perk', { a: 'rushpick', i, k: '', rot: 0, picked: rushPicked.includes(id) })).join('');
  show(`<div class="screen">
    <div class="sec-h"><span class="riso">Boss Rush</span><small>choose 3 perks · ${rushPicked.length}/3</small></div>
    <p class="st-note">These perks stay with you for the whole rush and never wear off. Tap a card to pick it, tap again to drop it.</p>
    <div class="shelf rush-shelf">${cards}</div>
    <div class="grow"></div>
    <div class="row"><button class="btn ghost" data-a="title">Leave</button><button class="btn mint ${rushPicked.length ? '' : 'off'}" data-a="rushgo">Begin</button></div>
  </div>`);
}
function rushCfg() {
  const w = run.rushIdx + 1, W = WORLDS[w - 1];
  run.world = w;
  return Object.assign({ mode: 'boss', boss: W.final, k: 5, hp: Math.round(levelHP(w, 5, 1) * .85), d: levelD(w, 5, 1), debuff: null, node: null }, fightExtras(w, 5, 1));
}
function rushNext() {
  const w = run.rushIdx + 1, b = BOSSES[WORLDS[w - 1].final];
  leaveArena(); Snd.setMusic('menu'); G.bgTint = hexRGB(WORLDS[w - 1].tint);
  show(`<div class="screen">
    <div class="topbar"><div class="hearts">${heartsHTML(run.hearts, stats.maxHearts)}</div><div class="tb-mid">BOSS RUSH<small>King ${w} of ${FINAL_WORLD}</small></div><div class="money"></div></div>
    <div class="rush-next"><canvas data-boss="${WORLDS[w - 1].final}"></canvas><small>NEXT · CHAPTER ${w}</small><h2 class="riso">${b.name}</h2><p class="dim">Once ${KINGS[b.king].was}.</p><p>${KINGS[b.king].story}</p></div>
    <div class="rush-prog">${WORLDS.map((_, i) => `<i class="${i < run.rushIdx ? 'done' : i === run.rushIdx ? 'now' : ''}"></i>`).join('')}</div>
    <div class="grow"></div>
    <div class="row"><button class="btn ghost" data-a="rushquit">Give up</button><button class="btn mint" data-a="rushfight">Fight</button></div>
  </div>`);
  paintCritters();
}
function rushWon() {
  run.st.bosses++; run.rushIdx++;
  if (run.rushIdx >= FINAL_WORLD) {
    const first = !unlocks.weapons.includes('abyss');
    if (first) unlocks.weapons.push('abyss');
    unlocks.rushDone = true; saveUnlocks(); run.over = true;
    leaveArena(); Snd.setMusic('menu'); G.bgTint = hexRGB('#ff2e63'); Snd.win();
    show(`<div class="screen">
      <div class="end-h riso">Boss Rush<br>cleared</div><div class="end-sub">All ${FINAL_WORLD} kings, back to back.</div>
      <div class="rush-reward"><canvas data-weapon="abyss" style="width:120px;height:120px"></canvas><small style="color:${RHEX[6]}">MYTHIC WEAPON</small><h2 class="riso">Abyss Sword</h2><p>${WEAPONS.abyss.desc}</p></div>
      <div class="grow"></div>
      <button class="btn ghost" data-a="title">Main menu</button>
    </div>`);
    paintCritters();
    if (first) setTimeout(() => askEquip({ kind: 'weapon', id: 'abyss', rar: 6 }), 700);
    return;
  }
  if (run.hearts < stats.maxHearts) run.hearts++;
  rushNext();
}

// =====================================================================
// storage: every collectible, equip and unequip
// =====================================================================
let storageFrom = 'map', storageTab = 'techs';
const equippedPerks = () => (run && run.perks ? run.perks.filter((p) => p.on !== false).length : 0);
const rarTag = (r) => (r ? `<span class="rar" style="--c:${RHEX[r]}">${RAR[r]}</span>` : '');
function techPreview(cvs, id) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), S = cvs.getBoundingClientRect().width || 64;
  cvs.width = S * dpr; cvs.height = S * dpr; const c = cvs.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const T = TECHS[id], g = c.createRadialGradient(S / 2, S / 2, S * .1, S / 2, S / 2, S * .5); g.addColorStop(0, T.col + '55'); g.addColorStop(1, T.col + '00');
  c.fillStyle = g; c.fillRect(0, 0, S, S);
  if (id === 'arrow') { c.save(); c.translate(S / 2, S / 2); c.rotate(.6); drawArrowShape(c, S * .85, .9, 1.3); c.restore(); return; }
  if (id === 'wheel') { drawShipWheel(c, S / 2, S / 2, S * .44, .2); return; }
  const w = S * .8, h = S * .5, x0 = (S - w) / 2, y0 = (S - h) / 2;
  c.fillStyle = '#a8243c'; c.strokeStyle = '#0a0712'; c.lineWidth = 2; c.beginPath(); c.roundRect(x0, y0, w, h, 6); c.fill(); c.stroke();
  const rw = (w - 12) / 3;
  for (let i = 0; i < 3; i++) { const rx = x0 + 4 + i * (rw + 2); c.fillStyle = '#f4ead5'; c.fillRect(rx, y0 + 5, rw, h - 10);
    c.save(); c.translate(rx + rw / 2, y0 + h / 2); const sc = rw * .8 / 24; c.scale(sc, sc); c.translate(-12, -12); c.strokeStyle = '#ff4060'; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke(glyph('seven')); c.restore(); }
}
function itemArt(kind, id, size = 64) {
  if (kind === 'tech') return `<canvas data-tech="${id}" style="width:${size}px;height:${size}px"></canvas>`;
  if (kind === 'weapon') return `<canvas data-weapon="${id}" style="width:${size}px;height:${size}px"></canvas>`;
  if (kind === 'skins') return `<canvas data-skin="${id}" style="width:${size}px;height:${size}px"></canvas>`;
  if (kind === 'trails') return `<canvas data-trail="${id}" style="width:${size}px;height:${size}px"></canvas>`;
  const p = PK_BY[id]; return `<span class="st-icon r${p.r}" style="width:${size}px;height:${size}px">${svg(p.icon, size / 26)}</span>`;
}
function itemInfo(kind, key) {
  if (kind === 'tech') { const T = TECHS[key], own = unlocks.techs.includes(key), on = own && unlocks.tech === key;
    return { id: key, name: T.name, desc: T.desc, own, on, r: 0, how: 'Win an <b style="color:' + RHEX[4] + '">epic</b> or <b style="color:' + RHEX[5] + '">legendary</b> prize game on the map. Kept forever.', tag: on ? 'Equipped' : own ? 'Owned' : 'Not found yet' }; }
  if (kind === 'weapon') { const Wp = WEAPONS[key], own = unlocks.weapons.includes(key), on = own && unlocks.weapon === key;
    return { id: key, name: Wp.name, desc: Wp.desc, own, on, r: Wp.r, how: 'Clear the <b>Boss Rush</b>. It opens once every king has fallen.', tag: on ? 'Equipped' : own ? 'Owned' : 'Locked' }; }
  if (kind === 'perk') { const e = run.perks[+key], p = PK_BY[e.id];
    return { id: e.id, name: p.name, desc: `${p.desc}<br><span class="dim">${e.left} level${e.left > 1 ? 's' : ''} left once you bring it</span>`, own: true, on: e.on !== false, r: p.r, tag: e.on !== false ? 'Equipped' : 'In storage' }; }
  if (kind === 'perkcat') { const p = PK_BY[key]; return { id: key, name: p.name, desc: `${p.desc}<br><span class="dim">Lasts ${DURATION[p.r]} levels</span>`, own: false, on: false, r: p.r, how: 'Buy it in a shop, pull it from a pack, or win it in a prize game or bonus room.', tag: 'Not found yet' }; }
  const L = kind === 'skins' ? SKINS : TRAILS, own = unlocks[kind].includes(key), on = (kind === 'skins' ? settings.skin : settings.trail) === key;
  return { id: key, name: L[key].name + (kind === 'skins' ? ' skin' : ''), desc: kind === 'skins' ? 'Changes how your heart looks. Kept forever.' : 'What bursts out of the boss when your sword lands. Kept forever.', own, on, r: L[key].r,
    how: L[key].secret ? 'Beat a secret boss.' : `Win it in a <b style="color:${RHEX[L[key].r]}">${RAR[L[key].r].toLowerCase()}</b> prize game or a bonus room.`, tag: on ? 'Equipped' : own ? 'Owned' : 'Locked' };
}
function showStorage(tab) {
  leaveArena();
  const inRun = storageFrom === 'map' && run && !run.over && !run.rush;
  if (!inRun && tab === 'perks') tab = 'techs';
  storageTab = tab; Snd.setMusic('menu');
  const tabs = [['techs', 'Techniques']].concat(inRun ? [['perks', 'Perks']] : [], [['skins', 'Skins'], ['trails', 'Hit FX']]);
  const cell = (kind, key, art) => { const i = itemInfo(kind, key);
    return `<button class="st-item ${i.on ? 'on' : ''} ${i.own ? '' : 'locked'}" data-a="sitem" data-k="${kind}" data-i="${key}" style="--rc:${i.r ? RHEX[i.r] : 'var(--line)'}">${art}<b>${i.own ? i.name : '???'}</b><small>${i.tag}</small>${i.r ? `<i class="rdot" title="${RAR[i.r]}"></i>` : ''}</button>`; };
  let body = '', note = '';
  if (tab === 'techs') { const n = unlocks.techs.length;
    body = Object.keys(TECHS).map((id) => cell('tech', id, itemArt('tech', id, 60))).join('') + `<div class="st-sub">MYTHIC WEAPON</div>` + Object.keys(WEAPONS).map((id) => cell('weapon', id, itemArt('weapon', id, 60))).join('');
    note = n ? `<b>${n} of ${Object.keys(TECHS).length}</b> found. One can be equipped at a time and you can swap whenever you like. Kept forever.` : 'Special Techniques hide in <b style="color:' + RHEX[4] + '">epic</b> and <b style="color:' + RHEX[5] + '">legendary</b> prize games on the map. They are kept forever.'; }
  else if (tab === 'perks') {
    body = run.perks.map((e, i) => cell('perk', i, itemArt('perk', e.id, 48))).join('') + PERKS.filter((p) => !run.perks.some((e) => e.id === p.id)).map((p) => cell('perkcat', p.id, itemArt('perk', p.id, 48))).join('');
    note = `<b>${equippedPerks()} of ${PERK_SLOTS}</b> perks equipped. You bring equipped perks into fights, and only those wear off. You can also choose right before each fight.`; }
  else { const L = tab === 'skins' ? SKINS : TRAILS; body = Object.keys(L).map((id) => cell(tab, id, itemArt(tab, id, 52))).join(''); note = `<b>${unlocks[tab].length} of ${Object.keys(L).length}</b> owned. Kept forever, across runs.`; }
  const legend = [1, 2, 3, 4, 5].map((r) => `<span><i style="background:${RHEX[r]}"></i>${RAR[r]}</span>`).join('');
  show(`<div class="screen storage-scr">
    ${inRun ? topbar() : ''}
    <div class="sec-h"><span class="riso">Storage</span><small>tap an item to see it</small></div>
    <div class="st-tabs">${tabs.map(([k, l]) => `<button class="${k === tab ? 'on' : ''}" data-a="stab" data-k="${k}">${l}</button>`).join('')}</div>
    <p class="st-note">${note}</p>
    ${tab === 'techs' ? '' : `<div class="st-legend">${legend}</div>`}
    <div class="st-grid ${tab === 'techs' ? 'wide' : ''}">${body}</div>
    <div class="st-soon">More coming soon!</div>
    <div class="grow"></div>
    <button class="btn mint" data-a="sback">${inRun ? 'Back to the map' : 'Back'}</button>
  </div>`);
  paintCritters();
}
// the detail sheet with the one button that matters
function storageItem(kind, key) {
  const i = itemInfo(kind, key);
  let acts;
  if (!i.own) acts = [{ label: 'Close', cls: 'ghost', fn: closeModal }];
  else acts = [{ label: 'Close', cls: 'ghost', fn: closeModal }, { label: i.on ? 'Unequip' : 'Equip', cls: i.on ? '' : 'mint', fn: () => { setEquipped(kind, key, !i.on); closeModal(); showStorage(storageTab); } }];
  if (i.own && !i.on && kind === 'perk' && equippedPerks() >= PERK_SLOTS) { acts[1].off = true; acts[1].why = `All ${PERK_SLOTS} perk slots are full. Unequip a perk first.`; }
  sheetActs = acts;
  openModal(`<div class="dialog st-sheet"><div class="st-art">${itemArt(kind === 'perkcat' ? 'perk' : kind, i.id, 84)}</div>${rarTag(i.r)}<h2 class="riso">${i.own ? i.name : '???'}</h2>
    <div class="st-tag ${i.on ? 'on' : ''}">${i.tag}</div><p>${i.own ? i.desc : i.how}</p>
    <div class="row">${acts.map((a, n) => `<button class="btn ${a.cls} ${a.off ? 'off' : ''}" data-a="sheet" data-i="${n}">${a.label}</button>`).join('')}</div></div>`, true);
}
function setEquipped(kind, key, on) {
  if (kind === 'tech') { unlocks.tech = on ? key : null; saveUnlocks(); }
  else if (kind === 'weapon') { unlocks.weapon = on ? key : null; saveUnlocks(); }
  else if (kind === 'perk') { const e = run.perks[+key]; if (on && equippedPerks() >= PERK_SLOTS) return deny('All perk slots are full.'); e.on = on; }
  else if (kind === 'skins') settings.skin = on ? key : 'classic';
  else if (kind === 'trails') settings.trail = on ? key : 'none';
  if (kind === 'skins' || kind === 'trails') saveSettings();
  if (run) { refreshStats(); saveRun(); }
  Snd.select(); toast(on ? 'Equipped' : 'Moved to storage');
}
// "You got X. Equip it now?" for every new technique, weapon, perk or cosmetic
function queueEquip(item) { if (run) { run.pendingEquip.push(item); saveRun(); } }
function flushEquip() { if (run && run.pendingEquip && run.pendingEquip.length && !modal.classList.contains('on')) askEquip(run.pendingEquip.shift()); }
function askEquip(item) {
  const kind = item.kind, key = kind === 'perk' ? item.idx : item.id;
  if (kind === 'perk' && !run.perks[key]) return flushEquip();
  const i = itemInfo(kind, key), full = kind === 'perk' && equippedPerks() >= PERK_SLOTS, r = item.rar || i.r;
  const cur = kind === 'tech' && unlocks.tech && unlocks.tech !== key ? `<p class="dim">${TECHS[unlocks.tech].name} will go back to storage.</p>` : '';
  const next = () => { closeModal(); saveRun(); setTimeout(flushEquip, 150); };
  sheetActs = [{ fn: () => { Snd.click(); toast('Saved in Storage'); next(); } },
    { off: full, why: `All ${PERK_SLOTS} perk slots are full. You can swap perks in Storage or before the next fight.`, fn: () => { setEquipped(kind, key, true); next(); } }];
  const what = kind === 'tech' ? 'SPECIAL TECHNIQUE' : kind === 'weapon' ? 'WEAPON' : kind === 'perk' ? 'PERK' : kind === 'skins' ? 'SKIN' : 'HIT EFFECT';
  openModal(`<div class="dialog st-sheet ${kind === 'tech' || kind === 'weapon' ? 'tech-get' : ''}" style="--rc:${r ? RHEX[r] : 'var(--mint)'}"><div class="st-new">NEW ${r ? RAR[r].toUpperCase() + ' ' : ''}${what}</div>
    <div class="st-art">${itemArt(kind, i.id, 84)}</div><h2 class="riso">${i.name}</h2><p>${i.desc}</p>${cur}
    <p class="ask">Equip it now?</p>
    <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">Keep in storage</button><button class="btn mint ${full ? 'off' : ''}" data-a="sheet" data-i="1">${full ? 'Slots full' : 'Equip'}</button></div></div>`, true);
  if (kind === 'tech' || kind === 'weapon' || r >= 4) Snd.jackpot(); else Snd.pack();
}

// =====================================================================
// shop and packs
// =====================================================================
// rarer perks show up more often the further the journey goes
function shopWeight(p) { const w = (run && run.world) || 1, j = (run && run.journey) || 1, f = (w - 1) / 13 + (j > 1 ? 1 : 0); return RW[p.r] * (1 + f * (p.r - 1) * .6); }
function rollPerks(n) {
  const out = [];
  for (let i = 0; i < n; i++) { const avail = PERKS.filter((p) => !out.includes(p.id)); out.push(weighted(avail, shopWeight).id); }
  return out;
}
function rollTonics(n) {
  const out = [];
  for (let i = 0; i < n; i++) { const avail = TONICS.filter((t) => !out.includes(t.id)); out.push(weighted(avail, (t) => RW[t.r]).id); }
  return out;
}
function makeShop() { return { perks: rollPerks(3).map((id) => ({ id, sold: false })), packs: [0, 1].map(() => ({ id: weighted(PACKS, (p) => p.w).id, sold: false })), mend: 3, reroll: 2 }; }
function showShop() {
  leaveArena(); R = null; run.screen = 'shop'; saveRun(); Snd.setMusic('menu');
  const S = run.shop;
  const perks = S.perks.map((p, i) => p.sold ? '<div class="ph"></div>' : cardHTML(PK_BY[p.id], 'perk', { k: 'shop', i, price: PRICE[PK_BY[p.id].r], rot: (i - 1) * 2, dur: DURATION[PK_BY[p.id].r] })).join('');
  const mend = cardHTML({ name: 'Mend +1 ♥', icon: 'cross' }, 'tonic', { k: 'mend', i: 0, price: S.mend, rot: -1 });
  const packs = S.packs.map((p, i) => p.sold ? '<div class="ph"></div>' : cardHTML(PA_BY[p.id], 'pack', { k: 'pack', i, price: PA_BY[p.id].price, rot: i ? 2 : -2, badge: PA_BY[p.id].show > 3 ? '1 of 5' : '1 of 3' })).join('');
  show(`<div class="screen">
    ${topbar()}
    ${perkbarHTML()}
    <div class="sec-h"><span class="riso">Shop</span><small>perks last a few fights</small></div>
    <div class="shelf">${perks}</div>
    <div class="shelf">${packs}${mend}</div>
    <div class="grow"></div>
    <div class="row"><button class="btn gold ${run.money < S.reroll ? 'off' : ''}" data-a="reroll">Reroll <span class="pr">$${S.reroll}</span></button>
      <button class="btn mint" data-a="leaveshop">Leave</button></div>
  </div>`);
  paintCritters();
}
function openPack(id, free, back) {
  const def = PA_BY[id];
  run.pack = { id, free: !!free, back: back || 'shop', choices: def.kind === 'perk' ? rollPerks(def.show) : rollTonics(def.show) };
  Snd.pack(); buzz(20); showPack();
}
function showPack() {
  leaveArena(); R = null; run.screen = 'pack'; saveRun();
  const P = run.pack, legend = P.id === 'legend', def = legend ? { name: 'Legendary Hoard', kind: 'perk' } : PA_BY[P.id], isPerk = def.kind === 'perk';
  const n = P.choices.length;
  const cards = P.choices.map((id, i) => isPerk ? cardHTML(PK_BY[id], 'perk', { k: 'pick', i, deal: true, rot: (i - (n - 1) / 2) * 3, dur: DURATION[PK_BY[id].r] })
    : cardHTML(TN_BY[id], 'tonic', { k: 'pick', i, deal: true, rot: (i - 1) * 3 })).join('');
  show(`<div class="screen">
    ${topbar()}
    ${perkbarHTML()}
    <div class="sec-h"><span class="riso">${def.name}</span><small>choose 1${P.free ? ' · free' : ''}</small></div>
    <div class="shelf" style="--cw:min(96px,calc((100vw - 80px) / 3.2));gap:16px;padding-top:24px">${cards}</div>
    <div class="grow"></div>
    ${legend ? '' : '<button class="btn ghost" data-a="skippack">Skip pack</button>'}
  </div>`);
  paintCritters();
}
function closePack() {
  const back = run.pack ? run.pack.back : 'shop'; run.pack = null;
  if (back === 'map' || !run.shop) showMap(); else showShop();
}
function takePick(i) {
  const P = run.pack, id = P.choices[i], isPerk = P.id === 'legend' || PA_BY[P.id].kind === 'perk';
  closeModal(); Snd.buy(); buzz(15);
  if (isPerk) { addPerk(id, false); closePack(); askEquip({ kind: 'perk', idx: run.perks.length - 1 }); return; }
  TN_BY[id].use(); refreshStats(); toast(`<b>${TN_BY[id].name}</b> used`); closePack();
}

// =====================================================================
// chapter clear, end screens
// =====================================================================
function chapterChoice() {
  showMap();
  const W = WORLDS[run.world - 1];
  sheetActs = [{ fn: () => { closeModal(); saveRun(); showTitle(); toast('Saved. Press <b>Continue</b> to carry on.'); } },
    { fn: () => { closeModal(); toast(`Chapter ${run.world}: <b>${W.name}</b>`); } }];
  openModal(`<div class="dialog"><h2 class="riso">Chapter cleared</h2>
    <p>The road leads on to <b>Chapter ${run.world}: ${W.name}</b>. Your hearts, perks and money come with you.</p>
    <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">Main menu</button><button class="btn mint" data-a="sheet" data-i="1">Continue</button></div></div>`, true);
}
function showEnd(won) {
  leaveArena(); Snd.setMusic('menu'); G.bgTint = won ? hexRGB('#47f0bd') : hexRGB('#ff4060');
  const st = run.st, w = Math.min(run.world, FINAL_WORLD), j = run.journey || 1;
  let head, sub, btns;
  if (run.rush) { head = 'Your nerve<br>broke'; sub = `Boss Rush · fell to king ${run.rushIdx + 1} of ${FINAL_WORLD}`; btns = '<button class="btn mint big" data-a="rush">Try again</button><button class="btn ghost" data-a="title">Main menu</button>'; }
  else if (won) { head = 'The water<br>is yours'; sub = `Journey ${j} complete · a new world begins`; btns = `<button class="btn mint big" data-a="journeygo">Begin Journey ${j + 1}</button><button class="btn ghost" data-a="title">Main menu</button>`; }
  else { head = 'Your nerve<br>broke'; sub = `Chapter ${w} · ${WORLDS[w - 1].name}${journeyTag(j)}`; btns = '<button class="btn mint big" data-a="chapters">Try again</button><button class="btn ghost" data-a="title">Main menu</button>'; }
  show(`<div class="screen">
    <div class="end-h riso">${head}</div>
    <div class="end-sub">${sub}</div>
    ${G.newBest ? '<div class="newbest">★ NEW BEST ★</div>' : ''}
    ${won ? '<p class="st-note" style="text-align:center">The <b>Boss Rush</b> is open on the main menu. The kings will return stronger in the next journey, with better rewards.</p>' : ''}
    <div class="panel" style="padding:14px"><div class="stats">
      <div>${run.rush ? 'KINGS' : 'CHAPTER'}<b>${run.rush ? run.rushIdx : w}</b></div><div>BOSSES<b>${st.bosses}</b></div>
      <div>GRAZES<b>${fmt(st.grazes)}</b></div><div>LASERS DODGED<b>${st.lasers}</b></div>
      <div>HITS TAKEN<b>${st.hits}</b></div><div>PERKS HELD<b>${run.perks.length}</b></div>
    </div></div>
    <div class="grow"></div>
    ${btns}
  </div>`);
}

// =====================================================================
// modals
// =====================================================================
let sheetActs = [];
function closeModal() { modal.classList.remove('on'); modal.innerHTML = ''; sheetActs = []; }
function openModal(html, center) { modal.innerHTML = `<div class="modal-bg ${center ? 'center' : ''}">${html}</div>`; modal.classList.add('on'); paintCritters(modal); }
function openSheet(item, kind, tagTxt, tagCol, desc, acts, note, dur) {
  sheetActs = acts; acts.forEach((a) => { if (a.off) a.why = note; });
  const btns = acts.map((a, i) => `<button class="btn ${a.cls || ''} ${a.off ? 'off' : ''}" data-a="sheet" data-i="${i}">${a.label}</button>`).join('');
  openModal(`<div class="sheet"><div class="sh-top">${cardHTML(item, kind, { a: 'none', dur })}<div class="sh-txt"><div class="sh-name">${item.name}</div>
    <div class="sh-tag" style="--c:${tagCol}">${tagTxt}</div><div class="sh-desc">${desc}</div>${note ? `<div class="sh-note">${note}</div>` : ''}</div></div>
    <div class="row">${btns}</div></div>`);
  Snd.select();
}
function confirmBox(title, text, yes, fn) {
  sheetActs = [{ fn: closeModal }, { fn: () => { closeModal(); fn(); } }];
  openModal(`<div class="dialog"><h2 class="riso">${title}</h2><p>${text}</p>
    <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">Cancel</button><button class="btn" data-a="sheet" data-i="1">${yes}</button></div></div>`, true);
}
function openHow() {
  const row = (ic, col, t) => `<div><i style="--c:${col}">${svg(ic, 2.4)}</i><span>${t}</span></div>`;
  openModal(`<div class="dialog"><h2 class="riso">How to play</h2><div class="how">
    ${row('thumb', 'var(--cream)', '<b>Move:</b> put your thumb in the square under the box. The <b class="r">heart</b> copies your thumb. Let go to pause.')}
    ${row('heart', 'var(--red)', '<b>Dodge:</b> don\'t let anything touch the heart. You have <b class="r">3 hearts</b> for the whole run.')}
    ${row('laser', 'var(--red)', '<b>Lasers:</b> faint lines turn red and fire. Move into the gap before they do.')}
    ${row('sword', 'var(--gold)', '<b>Attack:</b> touch a glowing <b class="g">sword</b>. It flies at the boss. Empty its health bar to win.')}
    ${row('map', 'var(--mint)', '<b>Map:</b> pick your path. Gems are prize games, people tell stories, and the king waits at the end.')}
    ${row('cards', 'var(--violet)', '<b>Perks:</b> buy or win them. Bring up to <b>3</b> into each fight. They wear off after a few fights.')}
  </div><button class="btn mint" data-a="close">Got it</button></div>`, true);
}
function openSettings() {
  const sw = (k, label, sub) => `<div class="set-row"><div>${label}${sub ? `<small>${sub}</small>` : ''}</div><button class="sw ${settings[k] ? 'on' : ''}" data-a="tog" data-k="${k}" aria-label="${label}"></button></div>`;
  openModal(`<div class="dialog"><h2 class="riso">Settings</h2><div class="set">
    ${sw('sound', 'Sound effects')}${sw('music', 'Music')}${sw('haptics', 'Vibration', 'Not every phone supports it')}${sw('shake', 'Screen shake')}
  </div>
  <div class="set-test"><small>TEST TOOLS</small><div class="row"><button class="btn ghost small" data-a="unlockall">Unlock all</button><button class="btn ghost small" data-a="resetall">Reset progress</button></div></div>
  <button class="btn mint" data-a="close">Done</button></div>`, true);
}
function unlockAll() {
  unlocks.chapter = FINAL_WORLD; unlocks.techs = Object.keys(TECHS); unlocks.skins = Object.keys(SKINS); unlocks.trails = Object.keys(TRAILS);
  unlocks.weapons = Object.keys(WEAPONS); unlocks.rush = true; unlocks.intro = true; saveUnlocks();
  closeModal(); Snd.jackpot(); toast('Everything is unlocked: every chapter, technique, skin, hit effect, the Boss Rush and the Abyss Sword.');
  if (!run && !G.showArena) showTitle();
}
function resetAll() {
  confirmBox('Reset progress?', 'This deletes your saved run, chapters, journey, unlocks and best result. Settings are kept. It <b class="r">cannot be undone</b>.', 'Reset', () => {
    ['run', 'unlocks', 'best', 'cleared', 'hints', 'howSeen'].forEach((k) => store.del(k)); location.reload();
  });
}
function openRunMenu() {
  sheetActs = [{ fn: () => { closeModal(); openSettings(); } }, { fn: () => { closeModal(); saveRun(); showTitle(); } }, { fn: () => confirmAbandon() }, { fn: closeModal }];
  openModal(`<div class="dialog"><h2 class="riso">Menu</h2>
    <button class="btn ghost" data-a="sheet" data-i="0">Settings</button>
    <button class="btn ghost" data-a="sheet" data-i="1">Save &amp; quit to title</button>
    <button class="btn" data-a="sheet" data-i="2">Abandon run</button>
    <button class="btn mint" data-a="sheet" data-i="3">Back</button></div>`, true);
}
function confirmAbandon() {
  const rush = run && run.rush;
  confirmBox(rush ? 'Leave the Boss Rush?' : 'Abandon run?', rush ? 'The rush ends here. Your saved chapter run is not affected.' : 'This run will be lost for good.', rush ? 'Leave' : 'Abandon', () => { if (!rush) store.del('run'); run = null; R = null; showTitle(); });
}
function selectCard(k, i) {
  if (k === 'shop') {
    const s = run.shop.perks[i]; if (!s || s.sold) return;
    const p = PK_BY[s.id], price = PRICE[p.r], poor = run.money < price;
    openSheet(p, 'perk', `${RAR[p.r]} perk · ${DURATION[p.r]} levels`, RCOL[p.r], p.desc, [
      { label: 'Close', cls: 'ghost', fn: closeModal },
      { label: `Buy <span class="pr">$${price}</span>`, cls: 'gold', off: poor, fn: () => buyPerk(i) }], poor ? 'Not enough money.' : '', DURATION[p.r]);
  } else if (k === 'pack') {
    const s = run.shop.packs[i]; if (!s || s.sold) return;
    const p = PA_BY[s.id], poor = run.money < p.price;
    openSheet(p, 'pack', 'Booster pack', 'var(--gold)', p.desc, [
      { label: 'Close', cls: 'ghost', fn: closeModal },
      { label: `Open <span class="pr">$${p.price}</span>`, cls: 'gold', off: poor, fn: () => buyPack(i) }], poor ? 'Not enough money.' : '');
  } else if (k === 'mend') {
    const S = run.shop, full = run.hearts >= stats.maxHearts, poor = run.money < S.mend;
    openSheet({ name: 'Mend', icon: 'cross' }, 'tonic', 'Shop service', 'var(--mint)', 'Restore <b class="r">1 heart</b> right now. Costs $2 more each time in this shop.', [
      { label: 'Close', cls: 'ghost', fn: closeModal },
      { label: `Heal <span class="pr">$${S.mend}</span>`, cls: 'gold', off: full || poor, fn: buyMend }], full ? 'Your hearts are already full.' : poor ? 'Not enough money.' : '');
  } else if (k === 'pick') {
    const P = run.pack, id = P.choices[i], isPerk = P.id === 'legend' || PA_BY[P.id].kind === 'perk';
    if (isPerk) { const p = PK_BY[id]; openSheet(p, 'perk', `${RAR[p.r]} perk · ${DURATION[p.r]} levels`, RCOL[p.r], p.desc, [{ label: 'Back', cls: 'ghost', fn: closeModal }, { label: 'Take it', cls: 'mint', fn: () => takePick(i) }], '', DURATION[p.r]); }
    else { const t = TN_BY[id], useless = (id === 'mend' || id === 'fullmend') && run.hearts >= stats.maxHearts;
      openSheet(t, 'tonic', RAR[t.r] + ' tonic', 'var(--mint)', t.desc, [{ label: 'Back', cls: 'ghost', fn: closeModal }, { label: 'Use it', cls: 'mint', fn: () => takePick(i) }], useless ? 'Your hearts are already full.' : ''); }
  }
}
function buyPerk(i) {
  const s = run.shop.perks[i], p = PK_BY[s.id], price = PRICE[p.r];
  if (run.money < price) return deny('Not enough money.');
  run.money -= price; s.sold = true; addPerk(p.id, false);
  closeModal(); Snd.buy(); buzz(15); saveRun(); showShop(); askEquip({ kind: 'perk', idx: run.perks.length - 1 });
}
function buyPack(i) {
  const s = run.shop.packs[i], p = PA_BY[s.id];
  if (run.money < p.price) return deny('Not enough money.');
  run.money -= p.price; s.sold = true; closeModal(); openPack(s.id, false, 'shop');
}
function buyMend() {
  const S = run.shop;
  if (run.hearts >= stats.maxHearts) return deny('Your hearts are already full.');
  if (run.money < S.mend) return deny('Not enough money.');
  run.money -= S.mend; S.mend += 2; heal(1); closeModal(); Snd.heal(); buzz(15); saveRun(); showShop();
}

// =====================================================================
// action dispatch
// =====================================================================
const A = {
  continue: continueRun,
  newgame: () => askNewRun(1),
  chapters: showChapters,
  newrun2: showChapters,
  chapter: (el) => { const n = +el.dataset.k; if (n > (unlocks.chapter || 1)) return; askNewRun(n); },
  chlocked: () => deny('Bring down the king of the chapter before it to open this one.'),
  journeygo: () => { store.del('run'); newRun(1); },
  rush: () => { if (!unlocks.rush) return deny('The Boss Rush opens once every king has fallen.'); run = null; showTitle(); rushIntro(); },
  rushlocked: () => deny('The Boss Rush opens once every king has fallen.'),
  rushpick: (el) => { const id = rushOffer[+el.dataset.i]; const k = rushPicked.indexOf(id); if (k >= 0) rushPicked.splice(k, 1); else if (rushPicked.length < 3) rushPicked.push(id); else return deny('You already have 3 perks. Tap one to drop it.'); Snd.select(); showRushPick(); },
  rushgo: () => { if (!rushPicked.length) return deny('Pick at least one perk.'); run.perks = rushPicked.map((id) => ({ id, left: 99, on: true })); refreshStats(); run.hearts = stats.maxHearts; rushNext(); },
  rushfight: () => startLevel(rushCfg()),
  rushquit: () => confirmAbandon(),
  title: () => { if (run && (run.over || run.rush)) run = null; showTitle(); },
  lore: () => showPages(LORE_INTRO, null, 'Close'),
  how: openHow, settings: openSettings, close: closeModal, runmenu: openRunMenu,
  unlockall: () => confirmBox('Unlock everything?', 'Opens every chapter, technique, skin, hit effect, the Boss Rush and the Abyss Sword, for testing.', 'Unlock all', unlockAll),
  resetall: resetAll,
  collection: () => { storageFrom = 'title'; showStorage('techs'); }, perklist: () => { storageFrom = 'map'; showStorage('perks'); },
  storage: () => { storageFrom = 'map'; showStorage('techs'); }, stab: (el) => showStorage(el.dataset.k), sitem: (el) => storageItem(el.dataset.k, el.dataset.i), sback: () => (storageFrom === 'map' && run && !run.over ? showMap() : showTitle()),
  enter: enterSelected,
  talk: (el) => talkTo(+el.dataset.k),
  zoomin: () => { zoomAt(mapView.w / 2, mapView.h / 2, mapView.z * 1.4); Snd.select(); },
  zoomout: () => { zoomAt(mapView.w / 2, mapView.h / 2, mapView.z / 1.4); Snd.select(); },
  prepperk: (el) => { const e = run.perks[+el.dataset.i]; if (!e) return; if (e.on === false && equippedPerks() >= PERK_SLOTS) return deny(`You can bring ${PERK_SLOTS} perks. Tap one to leave it behind first.`); e.on = e.on === false; refreshStats(); saveRun(); Snd.select(); renderPrep(); },
  prepgo: () => { const cfg = prepCfg; prepCfg = null; closeModal(); saveRun(); startLevel(cfg); },
  prepback: () => { prepCfg = null; closeModal(); },
  colllocked: () => deny('Win your first item (a skin, hit effect or Special Technique) to open the Collection.'),
  locked: (el) => deny(el.dataset.k === 'done' ? 'You have already been here.' : 'You cannot reach this spot yet. Follow the glowing path.'),
  sel: (el) => selectCard(el.dataset.k, +el.dataset.i),
  sheet: (el) => { const a = sheetActs[+el.dataset.i]; if (!a) return; if (a.off) { deny(a.why || 'Not possible right now.'); return; } a.fn(); },
  collect: () => { Snd.buy(); const C = G.cash; if (C && C.journeyDone) showPages(LORE_ENDING, () => showEnd(true), 'Drink'); else if (C && C.worldDone) chapterChoice(); else if (run.pack && run.screen === 'pack') showPack(); else showMap(); },
  tomap: () => showMap(),
  reroll: () => {
    const S = run.shop; if (run.money < S.reroll) return deny('Not enough money to reroll.');
    run.money -= S.reroll; S.reroll += 1; S.perks = rollPerks(3).map((id) => ({ id, sold: false }));
    Snd.pack(); saveRun(); showShop();
  },
  leaveshop: () => { run.shop = null; saveRun(); showMap(); },
  skippack: () => closePack(),
  tog: (el) => { const k = el.dataset.k; settings[k] = !settings[k]; saveSettings(); el.classList.toggle('on', settings[k]); Snd.init(); Snd.sync(); if (k === 'haptics' && settings.haptics) buzz(30); },
  abandon: () => confirmAbandon(),
  casplay: () => casinoPlay(),
  casleave: () => { if (casBusy) return; run.casino = null; saveRun(); showMap(); },
  roubet: (el) => { if (casBusy) return; rouBet.type = el.dataset.k; showCasino(); },
  rounum: (el) => { if (casBusy) return; rouBet.n = +el.dataset.k; showCasino(); },
  bjhit: () => bjHit(), bjstand: () => bjStand(),
  none: () => {},
};
app.addEventListener('click', (e) => {
  if (e.target.classList && e.target.classList.contains('modal-bg')) { if (!modal.querySelector('.story,.prep')) closeModal(); return; }
  const el = e.target.closest('[data-a]'); if (!el || !app.contains(el)) return;
  Snd.init();
  const a = el.dataset.a;
  if (!['sel', 'none', 'locked', 'rushpick', 'prepperk', 'zoomin', 'zoomout'].includes(a)) Snd.click();
  if (A[a]) A[a](el);
});

// =====================================================================
// boot
// =====================================================================
window.addEventListener('resize', () => { resize(); if (mapView.active) { mapView.w = 0; layoutMap(); } });
window.addEventListener('orientationchange', () => setTimeout(() => { resize(); if (mapView.active) { mapView.w = 0; layoutMap(); } }, 200));
resize();
showTitle();
let last = performance.now();
function frame(now) {
  let dt = (now - last) / 1000; last = now;
  if (!(dt > 0)) dt = 0; if (dt > .05) dt = .05;
  try { update(dt); draw(); if (mapView.active) drawMapFrame(); } catch (err) { console.error(err); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
if ('serviceWorker' in navigator && /^https:$|^http:$/.test(location.protocol) && !TEST) {
  try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* not available here */ }
}
if (TEST) window.__nerve = { tick(dt) { update(dt); draw(); if (mapView.active) drawMapFrame(); }, get run() { return run; }, set run(v) { run = v; }, get R() { return R; }, G, H, W, ptr, box, bossA, PAT,
  get stats() { return stats; }, refreshStats, startLevel, newRun, showMap, showShop, enterNode, makeWorldMap, mapView, laserHits, inSafe, cage, spawnSword, settings, unlocks, landHit, pad, TECHS, rollPrize, onCatchEnd, BOSS_IMG, CATCH_GAMES, onLevelWon,
  levelCfg, levelD, levelHP, fightExtras, rushStart, rushCfg, hazSpawn, prepFight, unlockAll, onMapTap, zoomAt };
