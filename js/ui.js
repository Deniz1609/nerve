'use strict';
// =====================================================================
// HEART SOULS - screens: title, chapters, the map (bonfires, merchants, people), the bonfire
// (rest, level up, inventory), merchants, prepare, results, death, boss rush, menus
// =====================================================================
const SAVE_V = 7;
const hasSave = () => { const s = store.get('run', null); return !!(s && s.v === SAVE_V && s.stats); };
function saveRun() { if (run && !run.rush) store.set('run', run); }
let toastTimer = 0;
function toast(msg) { toastEl.innerHTML = msg; toastEl.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2400); }
function deny(msg) { Snd.deny(); buzz(20); toast(msg); }
function leaveArena() {
  if (fireFx.active || $('#fireov')) closeFire(true);
  G.showArena = false; G.phase = 'idle'; hud.classList.remove('on'); pausebar.classList.remove('on');
  scr.style.pointerEvents = ''; boxCache = ''; boxmsg.innerHTML = ''; G.bgDim = 1; mapView.active = false;
}
function show(html) { scr.innerHTML = html; scr.scrollTop = 0; }
const journeyTag = (j) => ((j || 1) > 1 ? ` · JOURNEY ${j}` : '');
ICON.soul = '<path d="M12 21.5c-3.6 0-6.2-2.5-6.2-5.8 0-3.7 3.1-5.4 4.3-8.7.7 2.1.2 3.5-.4 4.8 1.7-.6 3.7-2.7 3.9-6.8 3.1 2.7 4.6 6.2 4.6 9.7 0 4.2-2.6 6.8-6.2 6.8z"/><path d="M12 18.5c-1.4 0-2.4-1-2.4-2.3 0-1.4 1.2-2.2 1.7-3.5.9 1.2 3.1 2 3.1 3.6 0 1.3-1 2.2-2.4 2.2z"/>';
ICON.vial = '<path d="M9.5 3h5M10.5 3v4.2L6.6 13.5a5.6 5.6 0 1 0 10.8 0L13.5 7.2V3"/><path d="M7.4 14.5h9.2"/>';
ICON.fireico = '<path d="M12 3c1 3.5 5 5.2 5 9.6a5 5 0 0 1-10 0c0-2.6 1.6-3.6 2.1-5.7 1.1 1 1.7 2.3 1.7 3.7 1.2-2 1.5-4.7 1.2-7.6z"/><path d="M5 21h14"/>';
const soulsHTML = (n) => `<span class="souls-n">${svg('soul', 1.8)}${fmt(n || 0)}</span>`;
function hpBarHTML(cur, max, cls = '') { return `<div class="hpline ${cls}"><div class="pbar hp" style="width:${(clamp(max / 1200, .45, 1) * 100).toFixed(1)}%"><i class="fill" style="transform:scaleX(${clamp(cur / max, 0, 1).toFixed(4)})"></i></div><small>${Math.ceil(cur)} / ${max}</small></div>`; }
function topbar(souls) {
  const w = Math.min(run.world, FINAL_WORLD), s = souls == null ? run.souls : souls;
  return `<div class="topbar"><div class="tb-l"><span class="lv">LV ${stats.level}</span>${hpBarHTML(run.hp, stats.maxHP, 'mini')}</div>
    <div class="tb-mid">CHAPTER ${w}${journeyTag(run.journey)}<small>${WORLDS[w - 1].name}</small></div><div class="money">${soulsHTML(s)}</div></div>`;
}
const rarTag = (r) => (r ? `<span class="rar" style="--c:${RHEX[r]}">${RAR[r]}</span>` : '');
// item art as canvases, painted by paintCritters
function itemArt(kind, id, size = 64) {
  const st = `style="width:${size}px;height:${size}px"`;
  if (kind === 'weapon') return `<canvas data-weapon="${id}" ${st}></canvas>`;
  if (kind === 'spell') return `<canvas data-spell="${id}" ${st}></canvas>`;
  if (kind === 'tech') return `<canvas data-tech="${id}" ${st}></canvas>`;
  if (kind === 'skins') return `<canvas data-skin="${id}" ${st}></canvas>`;
  if (kind === 'trails') return `<canvas data-trail="${id}" ${st}></canvas>`;
  if (kind === 'vial') return `<span class="st-icon vialico" ${st}>${svg('vial', 1.6)}</span>`;
  return `<span class="st-icon" ${st}>${svg('soul', 1.6)}</span>`;
}
function paintItem(cvs, draw) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), S = cvs.getBoundingClientRect().width || 64;
  cvs.width = S * dpr; cvs.height = S * dpr; const c = cvs.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); draw(c, S);
}
function paintCritters(root = scr) {
  root.querySelectorAll('canvas[data-prize]').forEach((cvs) => paintItem(cvs, (c, S) => drawPrize(c, S / 2, S / 2, S * .3, +cvs.dataset.prize, 0)));
  root.querySelectorAll('canvas[data-tech]').forEach((cvs) => techPreview(cvs, cvs.dataset.tech));
  root.querySelectorAll('canvas[data-weapon]').forEach((cvs) => paintItem(cvs, (c, S) => {
    const W = WEAPONS[cvs.dataset.weapon], col = RHEX[W.r], g = c.createRadialGradient(S / 2, S / 2, S * .05, S / 2, S / 2, S * .55);
    g.addColorStop(0, col + '40'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, S, S);
    drawWeapon(c, W.id, S / 2, S / 2, S * 1.12, .78, { glow: W.fx ? WFX[W.fx].col : null, blur: S * .08, lw: .6 });
  }));
  root.querySelectorAll('canvas[data-spell]').forEach((cvs) => paintItem(cvs, (c, S) => drawSpell(c, cvs.dataset.spell, S / 2, S / 2, S * .44, .6)));
  root.querySelectorAll('canvas[data-boss]').forEach((cvs) => { const id = cvs.dataset.boss, sz = cvs.getBoundingClientRect().width || 66, im = bossImg(id); bossPortrait(cvs, id, sz); if (im && !im.complete) im.addEventListener('load', () => bossPortrait(cvs, id, sz), { once: true }); });
  root.querySelectorAll('canvas[data-skin]').forEach((cvs) => skinPreview(cvs, cvs.dataset.skin, null));
  root.querySelectorAll('canvas[data-trail]').forEach((cvs) => fxPreview(cvs, cvs.dataset.trail));
  root.querySelectorAll('canvas[data-merchant]').forEach((cvs) => paintItem(cvs, (c, S) => drawMerchant(c, S / 2, S * .56, S * .42, G.time)));
}
function techPreview(cvs, id) {
  paintItem(cvs, (c, S) => {
    const T = TECHS[id], g = c.createRadialGradient(S / 2, S / 2, S * .1, S / 2, S / 2, S * .5); g.addColorStop(0, T.col + '44'); g.addColorStop(1, T.col + '00');
    c.fillStyle = g; c.fillRect(0, 0, S, S);
    if (id === 'arrow') { c.save(); c.translate(S / 2, S / 2); c.rotate(.6); drawArrowShape(c, S * .85, .9, 1.3); c.restore(); return; }
    if (id === 'wheel') { drawShipWheel(c, S / 2, S / 2, S * .44, .2); return; }
    const w = S * .8, h = S * .5, x0 = (S - w) / 2, y0 = (S - h) / 2;
    c.fillStyle = '#5a1a1a'; c.strokeStyle = '#0a0806'; c.lineWidth = 2; c.beginPath(); c.roundRect(x0, y0, w, h, 6); c.fill(); c.stroke();
    const rw = (w - 12) / 3;
    for (let i = 0; i < 3; i++) { const rx = x0 + 4 + i * (rw + 2); c.fillStyle = '#e6dccb'; c.fillRect(rx, y0 + 5, rw, h - 10);
      c.save(); c.translate(rx + rw / 2, y0 + h / 2); const sc = rw * .8 / 24; c.scale(sc, sc); c.translate(-12, -12); c.strokeStyle = '#a01a1a'; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke(glyph('seven')); c.restore(); }
  });
}
// a hooded merchant with a lantern
function drawMerchant(c, x, y, s, t) {
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(0, s * .95, s * .8, s * .2, 0, 0, TAU); c.fill();
  c.fillStyle = '#2a2420'; c.strokeStyle = '#0a0806'; c.lineWidth = Math.max(1, s * .04);
  c.beginPath(); c.moveTo(0, -s * 1.05); c.quadraticCurveTo(s * .75, -s * .7, s * .72, s * .95); c.lineTo(-s * .72, s * .95); c.quadraticCurveTo(-s * .75, -s * .7, 0, -s * 1.05); c.fill(); c.stroke();
  c.fillStyle = '#0c0a08'; c.beginPath(); c.ellipse(0, -s * .42, s * .3, s * .32, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,190,110,.9)'; for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * s * .11, -s * .44, s * .035, 0, TAU); c.fill(); }
  c.fillStyle = '#4a3a2a'; c.fillRect(-s * .8, s * .1, s * .9, s * .55); c.strokeRect(-s * .8, s * .1, s * .9, s * .55); // pack
  const fl = .7 + .3 * Math.sin(t * 7), g = c.createRadialGradient(s * .62, s * .15, 1, s * .62, s * .15, s * .6); g.addColorStop(0, `rgba(255,180,90,${(.55 * fl).toFixed(2)})`); g.addColorStop(1, 'rgba(255,140,60,0)');
  c.fillStyle = g; c.beginPath(); c.arc(s * .62, s * .15, s * .6, 0, TAU); c.fill();
  c.fillStyle = '#3a2a1a'; c.fillRect(s * .5, -s * .08, s * .24, s * .06); c.fillStyle = `rgba(255,200,120,${fl.toFixed(2)})`; c.fillRect(s * .52, -s * .02, s * .2, s * .28);
  c.restore();
}

// =====================================================================
// title, chapters, new game
// =====================================================================
function showTitle() {
  leaveArena(); R = null; run = null; closeFire(); Snd.setMusic('menu'); G.bgTint = null;
  const save = hasSave(), best = store.get('best', null), sv = save ? store.get('run', null) : null;
  const bw = best ? (best.w || best.world || 1) : 0;
  const sub = sv ? `${charLevel(sv.stats) ? 'Level ' + charLevel(sv.stats) : ''} · Chapter ${Math.min(sv.world, FINAL_WORLD)}${journeyTag(sv.journey)}` : best ? `Furthest · Journey ${best.journey || 1} · ${bw > FINAL_WORLD ? 'every king fallen' : 'Chapter ' + bw}` : 'Fourteen kings. One heart.';
  show(`<div class="screen title-scr">
    <video class="title-vid" src="art/hall.mp4" autoplay muted loop playsinline preload="auto" aria-hidden="true"></video>
    <div class="title-shade"></div>
    <div class="logo-wrap"><h1 class="logo">Heart<span class="logo-mid">${svg('soul', 1.4)}</span>Souls</h1><p class="tagline">${unlocks.journey > 1 ? `journey ${unlocks.journey} · ` : ''}the fall of Kenem</p></div>
    <nav class="menu">
      ${save ? '<button class="mbtn" data-a="continue">Continue</button>' : ''}
      <button class="mbtn" data-a="newgame">New Game</button>
      <button class="mbtn ${save ? '' : 'dim'}" data-a="chapters">Travel</button>
      <button class="mbtn ${unlocks.rush ? '' : 'dim'}" data-a="${unlocks.rush ? 'rush' : 'rushlocked'}">Boss Rush</button>
      <button class="mbtn" data-a="lore">Story</button>
      <button class="mbtn" data-a="how">How to Play</button>
      <button class="mbtn" data-a="settings">Settings</button>
    </nav>
    <div class="best">${sub}</div>
  </div>`);
  const v = scr.querySelector('video'); if (v) { v.muted = true; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
}
// travel: take your character to any chapter you have opened
function showChapters() {
  if (!hasSave()) return deny('Begin a <b>New Game</b> first. Travel takes your character to chapters you have opened.');
  leaveArena(); R = null; Snd.setMusic('menu'); G.bgTint = null;
  const sv = store.get('run', null), top = Math.min(unlocks.chapter || 1, FINAL_WORLD), cl = store.get('cleared', []) || [];
  const cards = WORLDS.map((W, i) => {
    const n = i + 1, open = n <= top, cleared = cl.includes(n), here = sv && sv.world === n;
    return `<button class="ch-card ${open ? '' : 'locked'} ${here ? 'here' : ''}" data-a="${open ? 'chapter' : 'chlocked'}" data-k="${n}" style="--c:${W.tint}">
      <span class="ch-img" style="background-image:url(art/bg/${String(n).padStart(2, '0')}.webp)"></span>
      <span class="ch-txt"><small>CHAPTER ${n}${here ? ' · YOU ARE HERE' : cleared ? ' · CLEARED' : ''}</small><b>${open ? W.name : '???'}</b></span>${open ? '' : `<i class="ch-lock">${svg('lock', 2)}</i>`}</button>`;
  }).join('');
  show(`<div class="screen chapters-scr">
    <div class="sec-h"><span class="riso">Travel</span><small>${unlocks.journey > 1 ? `JOURNEY ${unlocks.journey} · ` : ''}${top} of ${FINAL_WORLD} open</small></div>
    <p class="st-note">Your character travels to the first bonfire of any opened chapter. Bring down a chapter's king to open the next.</p>
    <div class="ch-grid">${cards}</div>
    <div class="grow"></div>
    <button class="btn ghost" data-a="title">Back</button>
  </div>`);
}
function askTravel(n) {
  const sv = store.get('run', null); if (!sv) return;
  if (sv.world === n) { continueRun(); return; }
  confirmBox(`Travel to Chapter ${n}?`, `You will rest at the first bonfire of <b>${WORLDS[n - 1].name}</b>. The foes of that chapter wait again.${sv.blood ? ' <b class="r">The souls you dropped will be lost.</b>' : ''}`, 'Travel', () => {
    run = sv; refreshStats(); run.blood = null; enterChapter(n); saveRun(); showMap();
  });
}
function askNewRun() {
  const save = hasSave();
  confirmBox('New game?', `${save ? 'Your current character will be <b class="r">lost for good</b>. ' : ''}A new Risen wakes in <b>Chapter 1: ${WORLDS[0].name}</b> at level 1.`, save ? 'Yes, start over' : 'Begin', () => { store.del('run'); newRun(); });
}
function enterChapter(n) {
  run.world = n; run.map = makeWorldMap(n); run.done = [0]; run.walked = []; run.at = 0; run.lit = [0]; run.lastFire = 0; run.merch = null;
}
function newRun() {
  run = Object.assign(newCharacter(), { v: SAVE_V, journey: unlocks.journey || 1, world: 1, arrowHits: 0, jackHits: 0, hp: null,
    st: { grazes: 0, lasers: 0, levels: 0, hits: 0, bosses: 0, deaths: 0 }, talked: [], blood: null, screen: 'map' });
  enterChapter(1); refreshStats(); run.hp = stats.maxHP;
  saveRun();
  const go = () => { showMap(); if (!store.get('howSeen', false)) { store.set('howSeen', true); setTimeout(() => { if (run && !G.showArena && !modal.classList.contains('on')) openHow(); }, 300); } };
  if (!unlocks.intro) { unlocks.intro = true; saveUnlocks(); showMap(); showPages(LORE_INTRO, go, 'Rise'); } else go();
}
function continueRun() {
  const s = store.get('run', null); if (!s || s.v !== SAVE_V) { showTitle(); return; }
  run = s; run.talked = run.talked || []; refreshStats();
  if (run.screen === 'casino' && run.casino) showCasino(); else if (run.screen === 'merchant') showMerchant(); else showMap();
}
// a few pages of story, one at a time
function showPages(pages, done, last = 'Continue') {
  let i = 0;
  const render = () => {
    const P = pages[i], end = i === pages.length - 1;
    sheetActs = [{ fn: () => { if (end) { closeModal(); done && done(); } else { i++; Snd.select(); render(); } } }];
    modal.innerHTML = `<div class="modal-bg center"><div class="dialog story"><div class="story-dots">${pages.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <h2 class="riso">${P.h}</h2><p>${P.p}</p><button class="btn" data-a="sheet" data-i="0">${end ? last : 'Next'}</button></div></div>`;
    modal.classList.add('on');
  };
  render();
}

// =====================================================================
// the map: a bonfire at the foot of the road, foes, the merchant, a bonfire before the king
// =====================================================================
function makeWorldMap(w) {
  const A = WORLDS[w - 1], nodes = [], links = [], j = (run && run.journey) || unlocks.journey || 1;
  const add = (type, p, extra) => { nodes.push(Object.assign({ id: nodes.length, type, x: p[0], y: p[1] }, extra || {})); return nodes.length - 1; };
  const RARW = rarWeights(w, j), rollRar = () => weighted([1, 2, 3, 4, 5], (q) => RARW[q]);
  const special = (type) => type === 'vault' ? { rar: rollRar(), game: pick(Object.keys(CATCH_GAMES)) } : type === 'casino' ? { game: pick(Object.keys(CASINO_GAMES)) } : {};
  // the first bonfire sits at the foot of the road, at least a node's width below the first foe
  const m0 = A.main[0], m1 = A.main[A.stops[0]], dd = Math.hypot(m0[0] - m1[0], m0[1] - m1[1]) || 1, k0 = Math.max(1, .095 / dd);
  const start = add('fire', [m1[0] + (m0[0] - m1[0]) * k0, Math.min(1.04, m1[1] + (m0[1] - m1[1]) * k0)], { fk: 'start' });
  const stopIds = A.stops.map((pi, s) => {
    const kind = STOP_KINDS[s];
    if (kind === 'M') return add('merchant', A.main[pi]);
    if (kind === 'B') return add('fire', A.main[pi], { fk: 'king' });
    const k = +kind[1];
    return add('level', A.main[pi], k === 5 ? { k, boss: A.bosses[4], debuff: pick(Object.keys(DEBUFFS)) } : { k, boss: A.bosses[k - 1] });
  });
  links.push({ a: start, b: stopIds[0], pts: [[nodes[start].x, nodes[start].y]].concat(A.main.slice(Math.max(1, Math.round(A.stops[0] * .3)), A.stops[0] + 1)) });
  for (let s = 0; s + 1 < stopIds.length; s++) links.push({ a: stopIds[s], b: stopIds[s + 1], pts: A.main.slice(A.stops[s], A.stops[s + 1] + 1) });
  // side branches painted in the artwork lead to prize games, bonus rooms or a secret horror
  const types = shuffle(['vault', pick(['casino', 'vault']), Math.random() < .5 ? 'secret' : 'vault']).slice(0, A.sides.length);
  if (!types.includes('vault')) types[0] = 'vault';
  A.sides.forEach((sd, k) => {
    const type = types[k], id = add(type, sd.pts[sd.pts.length - 1], special(type)), a = stopIds[sd.after], b = stopIds[sd.after + 1];
    links.push({ a, b: id, pts: A.main.slice(A.stops[sd.after], sd.from + 1).concat(sd.pts) });
    links.push({ a: id, b, pts: sd.pts.slice().reverse().concat(A.main.slice(sd.from, A.stops[sd.after + 1] + 1)) });
  });
  const v = nodes.find((n) => n.type === 'vault'); if (v && w === 5) v.rar = 5;
  return { nodes, links, seed: randi(1, 1e9) };
}
// where you can go: undone spots next to anywhere you have been, plus lit bonfires and merchants you can walk back to
function mapGraph() {
  const N = run.map.nodes, here = run.at, seen = new Set(run.done.concat(here));
  const adj = {}; for (const lk of run.map.links) { (adj[lk.a] = adj[lk.a] || []).push({ to: lk.b, lk, rev: false }); (adj[lk.b] = adj[lk.b] || []).push({ to: lk.a, lk, rev: true }); }
  const prev = { [here]: null }, q = [here], front = new Set(), back = new Set();
  while (q.length) {
    const a = q.shift();
    for (const e of adj[a] || []) {
      if (e.to in prev) continue;
      const n = N[e.to];
      if (!seen.has(e.to)) { if (!e.rev) { prev[e.to] = { from: a, e }; front.add(e.to); } continue; }
      prev[e.to] = { from: a, e }; q.push(e.to);
      if (n.type === 'fire' || n.type === 'merchant') back.add(e.to);
    }
  }
  return { prev, front, back };
}
function availNodes() { return [...mapGraph().front]; }
function canVisit(id) { if (id === run.at) return run.map.nodes[id].type === 'fire' || run.map.nodes[id].type === 'merchant'; const g = mapGraph(); return g.front.has(id) || g.back.has(id); }
function pathTo(id) {
  const g = mapGraph(), steps = []; let cur = id;
  while (g.prev[cur]) { steps.unshift(g.prev[cur].e); cur = g.prev[cur].from; }
  const pts = [];
  for (const e of steps) { const P = e.lk.pts.map((p) => mapPt(mapView.w, mapView.h, p)); pts.push(...(e.rev ? P.reverse() : P)); }
  return pts;
}
// two people stand beside the road in every chapter, on free ground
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
    best = best || [T[0] < .5 ? .85 : .15, T[1]]; used.push(best); out.push({ p: best, T });
  }
  return (NPC_CACHE[w] = out);
}
// a person can be spoken to once you have reached the spot on the road beside them
function npcAnchor(i) {
  const sp = npcSpots(run.world)[i], N = run.map.nodes.filter((n) => n.type !== 'vault' && n.type !== 'casino' && n.type !== 'secret');
  let best = N[0], bd = 1e9; for (const n of N) { const d = Math.hypot(n.x - sp.T[0], n.y - sp.T[1]); if (d < bd) { bd = d; best = n; } }
  return best.id;
}
const npcReached = (i) => { const a = npcAnchor(i); return run.done.includes(a) || run.at === a; };
const mapView = { active: false, cv: null, sel: null, anim: null, w: 0, h: 0, z: 1, ox: 0, oy: 0, ptrs: new Map(), pinch: null, drag: null };
function nodePos(n) { return mapPt(mapView.w, mapView.h, [n.x, n.y]); }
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
  mapView.npcs = npcSpots(run.world).map((s, i) => Object.assign({ i }, mapPt(mapView.w, mapView.h, s.p)));
  clampView();
}
function clampView() { const V = mapView; V.z = clamp(V.z, 1, 3); V.ox = clamp(V.ox, V.w - V.w * V.z, 0); V.oy = clamp(V.oy, V.h - V.h * V.z, 0); }
function zoomAt(sx, sy, nz) { const V = mapView, wx = (sx - V.ox) / V.z, wy = (sy - V.oy) / V.z; V.z = clamp(nz, 1, 3); V.ox = sx - wx * V.z; V.oy = sy - wy * V.z; clampView(); }
function drawNpc(c, p, fresh, reach, sel, t) {
  const x = p.x, y = p.y, s = clamp(Math.min(mapView.w, mapView.h) * .03, 9, 13);
  c.save(); if (!reach) c.globalAlpha = .55;
  if (sel) { c.strokeStyle = '#d9ab4c'; c.lineWidth = 2; c.beginPath(); c.arc(x, y - s * .6, s * 1.9 + Math.sin(t * 5) * 2, 0, TAU); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(x, y + s * .9, s * .9, s * .32, 0, 0, TAU); c.fill();
  c.strokeStyle = '#0a0806'; c.lineWidth = 1.6; c.lineJoin = 'round';
  if (p.i === 0) { c.strokeStyle = '#5a4030'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x + s * .9, y + s * .9); c.lineTo(x + s * .7, y - s * 1.6); c.stroke(); c.strokeStyle = '#0a0806'; c.lineWidth = 1.6; }
  c.fillStyle = p.i === 0 ? '#4a3a52' : '#5a4a32'; c.beginPath(); c.moveTo(x, y - s * 1.3); c.quadraticCurveTo(x + s * 1.1, y - s * .6, x + s * .85, y + s * .9); c.lineTo(x - s * .85, y + s * .9); c.quadraticCurveTo(x - s * 1.1, y - s * .6, x, y - s * 1.3); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#120e0a'; c.beginPath(); c.arc(x, y - s * .65, s * .42, 0, TAU); c.fill();
  c.fillStyle = 'rgba(230,220,200,.8)'; c.fillRect(x - s * .2, y - s * .72, s * .1, s * .1); c.fillRect(x + s * .1, y - s * .72, s * .1, s * .1);
  if (fresh && reach) {
    const by = y - s * 2.4 + Math.sin(t * 4 + p.i) * 2; c.fillStyle = 'rgba(14,11,9,.9)'; c.strokeStyle = '#d9ab4c'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(x - 8, by - 9, 16, 15, 3); c.fill(); c.stroke();
    c.fillStyle = '#d9ab4c'; c.font = `700 11px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', x, by - 1.5);
  }
  c.restore();
}
function drawMapFrame() {
  const cvs = mapView.cv; if (!cvs || !run || !run.map) return;
  if (!mapView.w) layoutMap();
  const c = cvs.getContext('2d'), dpr = mapView.dpr, V = mapView;
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#0a0806'; c.fillRect(0, 0, V.w, V.h);
  c.setTransform(dpr * V.z, 0, 0, dpr * V.z, dpr * V.ox, dpr * V.oy);
  const nodes = run.map.nodes;
  let token;
  if (V.anim) {
    const A = V.anim; A.t = Math.min(1, A.t + 1 / 60 / A.dur);
    const i = Math.min(A.pts.length - 1, Math.floor(A.t * (A.pts.length - 1)));
    token = A.pts[i];
    if (Math.floor(A.t * 8) !== A.step) { A.step = Math.floor(A.t * 8); Snd.walk(); }
    if (A.t >= 1) { const fn = A.done; V.anim = null; fn(); return; }
  } else token = { x: nodes[run.at].px, y: nodes[run.at].py };
  const g = V.anim ? null : mapGraph();
  drawMapScene(c, V.w, V.h, run.world - 1, nodes, run.map.links, {
    seed: run.map.seed, t: G.time, avail: g ? [...g.front] : [], back: g ? [...g.back] : [], done: new Set(run.done), sel: V.sel, at: run.at,
    walked: new Set(run.walked), token, lit: new Set(run.lit || []), blood: run.blood && run.blood.w === run.world ? run.blood.node : null });
  for (const p of V.npcs || []) drawNpc(c, p, !run.talked.includes(run.world + ':' + p.i), npcReached(p.i), V.sel === 'npc' + p.i, G.time);
}
function showMap() {
  leaveArena(); R = null; run.screen = 'map'; refreshStats(); saveRun(); Snd.setArea(run.world - 1); Snd.setMusic('map');
  for (const id of WORLDS[run.world - 1].bosses.concat(WORLDS[run.world - 1].secret)) bossImg(id);
  G.bgTint = hexRGB(WORLDS[run.world - 1].tint);
  const av = availNodes();
  if (!(typeof mapView.sel === 'string' || (typeof mapView.sel === 'number' && mapView.sel < run.map.nodes.length && (av.includes(mapView.sel) || canVisit(mapView.sel))))) mapView.sel = av.length === 1 ? av[0] : null;
  show(`<div class="screen map-scr">
    ${topbar()}
    <div class="map-wrap"><canvas id="mapcv"></canvas><div class="map-title">${WORLDS[run.world - 1].name}<small>CHAPTER ${run.world} OF ${FINAL_WORLD}${journeyTag(run.journey)}</small></div>
      <div class="map-zoom"><button data-a="zoomin" aria-label="Zoom in">${svg('zoomin', 2)}</button><button data-a="zoomout" aria-label="Zoom out">${svg('zoomout', 2)}</button></div></div>
    <div class="nodepanel" id="nodepanel"></div>
    <div class="row"><button class="btn ghost small" data-a="runmenu">Menu</button><button class="btn ghost small vial-btn" data-a="drink">${svg('vial', 1.8)} Vial ${run.vials}/${run.vialMax}</button><button class="btn ghost small" data-a="how">Help</button></div>
  </div>`);
  mapView.cv = $('#mapcv'); mapView.w = 0; mapView.active = true; mapView.anim = null; mapView.z = 1; mapView.ox = 0; mapView.oy = 0; mapView.ptrs.clear(); mapView.pinch = null; mapView.drag = null;
  layoutMap();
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
  if (V.ptrs.size === 2) { const [a, b] = [...V.ptrs.values()]; V.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: V.z, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, ox: V.ox, oy: V.oy }; V.drag = null; }
  else if (V.ptrs.size === 1) V.drag = { x: e.clientX - r.left, y: e.clientY - r.top, ox: V.ox, oy: V.oy, moved: false };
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
const PAT_NAME = { rain: 'Ember rain', sleet: 'Ash sleet', aimed: 'Hunting shards', burst: 'Bursting flames', walls: 'Stone slabs', bounce: 'Ricochets', sprinkler: 'Fire fountain', spiral: 'Ember spiral',
  lasers: 'Light cages', cross: 'Cross cages', diag: 'Slanted cages', chase: 'Hunting cages', gargoyles: 'Gargoyles', arrows: 'Arrow volleys', phantom: 'Phantom blades',
  ramcharge: 'Landslide', shatter: 'Glass panes', iris: 'Closing iris', chorus: 'Hymn of moths', coins: 'Rain of gold', beacon: 'Lighthouse beam', eclipse: 'Eclipse', organ: 'Organ pipes',
  pears: 'Lantern fall', storm: 'Split sky', hinge: 'Checkmate', silk: 'Silk threads', howl: 'The pack', pages: 'Falling laws' };
function nodeInfo(n) {
  const w = run.world, j = run.journey || 1;
  if (n.type === 'level') {
    const b = BOSSES[n.boss], hz = hazardsFor(w, n.k, j);
    const tag = n.k === 5 ? ['THE KING', 'var(--blood)'] : n.k === 4 ? ['COMMANDER', 'var(--gold)'] : ['FOE ' + n.k, 'var(--dim)'];
    const was = b.king != null ? `<i class="dim">Once ${KINGS[b.king].was}.</i><br>` : '';
    const blood = run.blood && run.blood.w === w && run.blood.node === n.id ? `<br><b class="r">Your lost souls lie here (${fmt(run.blood.souls)}).</b>` : '';
    return { tag, name: b.name, desc: `${was}Reward ${soulsHTML(soulsFor(w, n.k, j))}${n.debuff ? ` · <span class="debuff">${DEBUFFS[n.debuff].name}</span>` : ''}${hz.length ? `<br><span class="dim">Obstacles: ${hz.map((h) => HAZARDS[h].name.toLowerCase()).join(', ')}</span>` : ''}${blood}`, art: `<canvas data-boss="${n.boss}"></canvas>`, btn: 'Fight' };
  }
  if (n.type === 'fire') { const lit = (run.lit || []).includes(n.id); return { tag: ['BONFIRE', 'var(--ember)'], name: n.fk === 'start' ? 'Bonfire of the Road' : 'Bonfire before the King', desc: lit ? 'Rest, level up and change your equipment. If you fall, you rise again at the last bonfire you lit.' : 'An unlit bonfire. Kindle it and it becomes your new place to rise.', icon: 'fireico', btn: lit ? 'Sit' : 'Kindle' }; }
  if (n.type === 'merchant') { const M = MERCHANTS[(run.world - 1) % MERCHANTS.length]; return { tag: [`MERCHANT ${run.world} OF ${FINAL_WORLD}`, 'var(--gold)'], name: M.name, desc: 'Sells spells, weapons and vial shards for souls. One merchant waits in every chapter.', art: '<canvas data-merchant="1"></canvas>', btn: 'Trade' }; }
  if (n.type === 'casino') return { tag: ['GAMBLER\'S DEN', 'var(--violet)'], name: CASINO_GAMES[n.game], desc: 'One <b>free</b> play, then more for souls. Win souls and items.', icon: 'dice', btn: 'Enter' };
  if (n.type === 'vault') { const g = CATCH_GAMES[n.game]; return { tag: [RAR[n.rar].toUpperCase() + ' PRIZE', RHEX[n.rar]], name: g.name, desc: `Win the trial for a <b style="color:${RHEX[n.rar]}">${RAR[n.rar].toLowerCase()}</b> weapon, spell or keepsake.${TECH_CHANCE[n.rar] ? ` <b>${TECH_CHANCE[n.rar] * 100}%</b> chance of a <b class="g">Special Technique</b>.` : ''}`, art: `<canvas data-prize="${n.rar}"></canvas>`, btn: 'Play' }; }
  return { tag: ['DANGER', 'var(--blood)'], name: '???', desc: 'Something <b class="r">very dangerous</b> crawled out of the sour water here.', icon: 'skull', btn: 'Approach' };
}
function renderNodePanel() {
  const el = $('#nodepanel'); if (!el) return;
  const sel = mapView.sel;
  if (sel == null) { el.innerHTML = '<div class="np-txt"><div class="np-name">Choose your path</div><div class="np-desc">Tap a glowing spot. Pinch or use the buttons to zoom. Bonfires and the merchant can be visited again.</div></div>'; return; }
  if (typeof sel === 'string') {
    const i = +sel.slice(3), P = NPCS[run.world - 1][i], reach = npcReached(i);
    el.innerHTML = `<span class="np-icon">${svg('talk', 1.8)}</span><div class="np-txt"><span class="np-tag" style="--c:${i === 0 ? 'var(--violet)' : 'var(--gold)'}">${i === 0 ? 'STORYTELLER' : 'ABOUT THE KING'}</span><div class="np-name">${P.name}</div><div class="np-desc">${reach ? P.role + '. ' + (i === 0 ? 'Knows the old tales of Kenem.' : 'Knows about the king of this chapter.') : 'Too far away to hear you. Walk the road until you stand beside them.'}</div></div>${reach ? `<button class="btn" data-a="talk" data-k="${i}">Talk</button>` : `<button class="btn ghost off" data-a="npcfar">Too far</button>`}`;
    return;
  }
  const n = run.map.nodes[sel], info = nodeInfo(n), ok = canVisit(n.id), done = run.done.includes(n.id) && !ok;
  const art = info.art ? info.art : `<span class="np-icon">${svg(info.icon || 'map', 1.8)}</span>`;
  const btn = ok ? `<button class="btn" data-a="enter">${info.btn}</button>` : `<button class="btn ghost off" data-a="locked" data-k="${done ? 'done' : 'far'}">${done ? 'Done' : 'Locked'}</button>`;
  el.innerHTML = `${art}<div class="np-txt"><span class="np-tag" style="--c:${info.tag[1]}">${info.tag[0]}</span><div class="np-name">${info.name}</div><div class="np-desc">${info.desc}</div></div>${btn}`;
  paintCritters(el);
}
function talkTo(i) {
  if (!npcReached(i)) return deny('Walk the road until you stand beside them.');
  const P = NPCS[run.world - 1][i], key = run.world + ':' + i;
  if (!run.talked.includes(key)) { run.talked.push(key); saveRun(); }
  Snd.talk(5, i === 0 ? .8 : 1.1);
  showPages(P.pages.map((p, k) => ({ h: k === 0 ? `${P.name}<small class="story-role">${P.role}</small>` : P.name, p })), () => renderNodePanel(), 'Farewell');
}
function walkTo(id, then) {
  if (id === run.at) { then(); return; }
  const n = run.map.nodes[id], from = run.map.nodes[run.at];
  let pts = pathTo(id); if (pts.length < 2) pts = [{ x: from.px, y: from.py }, { x: n.px, y: n.py }];
  pts = resample(pts, 4);
  mapView.anim = { pts, t: 0, dur: clamp(pts.length * 4 / 260, .45, 2.4), step: -1, done: then };
}
function markVisited(id) {
  if (run.at != null && run.at !== id) run.walked.push(run.at + '>' + id);
  run.at = id; if (!run.done.includes(id)) run.done.push(id);
}
function enterSelected() {
  const id = mapView.sel; if (id == null || typeof id === 'string' || !canVisit(id) || mapView.anim) return;
  walkTo(id, () => enterNode(run.map.nodes[id]));
}
function fightExtras(w, k, j = 1) {
  const i = levelIndex(w, k) + (j - 1) * 40;
  return { haz: hazardsFor(w, k, j), hazIv: clamp(9 - i * .09, 4.2, 9) * (k >= 5 ? .85 : 1), gapK: clamp(1.05 - i * .011, .5, 1.05),
    side: (k >= 5) || i >= 24 || (i >= 12 && k >= 3) };
}
function levelCfg(n) {
  const w = run.world, j = run.journey || 1;
  return Object.assign({ mode: 'boss', boss: n.boss, k: n.k, hp: bossHP(w, n.k, j), d: levelD(w, n.k, j), dmg: bossDamage(w, n.k, j), debuff: n.debuff || null, node: n.id }, fightExtras(w, n.k, j));
}
function enterNode(n) {
  if (n.type === 'level') { prepFight(levelCfg(n)); return; }
  if (n.type === 'fire') { const fresh = !(run.lit || []).includes(n.id); markVisited(n.id); if (fresh) { run.lit = (run.lit || []).concat(n.id); run.lastFire = n.id; saveRun(); kindleBanner(() => openFire(n.id)); } else { run.lastFire = n.id; saveRun(); openFire(n.id); } return; }
  if (n.type === 'merchant') { markVisited(n.id); showMerchant(); return; }
  if (n.type === 'casino') { markVisited(n.id); run.casino = { game: n.game, free: 1, paid: 0, bj: null }; saveRun(); showCasino(); return; }
  if (n.type === 'vault') { markVisited(n.id); saveRun(); startLevel({ mode: 'catch', rar: n.rar, game: n.game, k: 0, d: 1, node: n.id }); return; }
  if (n.type === 'secret') {
    const w = run.world, j = run.journey || 1;
    sheetActs = [{ fn: () => { closeModal(); markVisited(n.id); saveRun(); toast('You walk on, heart pounding.'); showMap(); } },
      { fn: () => { closeModal(); prepFight(Object.assign({ mode: 'boss', boss: WORLDS[w - 1].secret, secret: true, k: 5, hp: Math.round(bossHP(w, 5, j) * 1.15 / 5) * 5, d: levelD(w, 5, j) + .3, dmg: bossDamage(w, 5, j, true), debuff: null, node: n.id }, fightExtras(w, 5, j), { side: true })); } }];
    openModal(`<div class="dialog danger"><h2 class="riso">A horror waits</h2>
      <p><b class="r">${BOSSES[WORLDS[w - 1].secret].name}</b> crawled out of the sour water here. It is <b class="r">far harder</b> than this chapter's king, and it attacks twice at once.</p>
      <p>Beat it for a <b class="g">legendary item</b>, ${soulsHTML(soulsFor(w, 5, j, true))} and an exclusive skin. If you fall here, the door closes <b class="r">and your souls are gone</b>.</p>
      <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">Walk on</button><button class="btn" data-a="sheet" data-i="1">Face it</button></div></div>`, true);
  }
}

// =====================================================================
// prepare: everything about the coming fight on one sheet
// =====================================================================
let prepCfg = null;
function prepFight(cfg) { prepCfg = cfg; renderPrep(); }
function renderPrep() {
  const cfg = prepCfg, b = BOSSES[cfg.boss], w = run.world, j = run.journey || 1, kg = b.king;
  refreshStats();
  const tag = run.rush ? `BOSS RUSH · KING ${run.rushIdx + 1} OF ${FINAL_WORLD}` : cfg.secret ? 'A HORROR OF THE SOUR WATER' : cfg.k === 5 ? `CHAPTER ${w} · THE KING` : cfg.k === 4 ? `CHAPTER ${w} · THE COMMANDER` : `CHAPTER ${w} · FOE ${cfg.k}`;
  const pats = [...new Set(b.pool)].map((p) => PAT_NAME[p] || p), sig = WORLDS[w - 1].sig;
  const hz = cfg.haz || [], Wp = stats.weapon, sp = (run.eq.spells || []).filter((id) => SPELLS[id]);
  const reward = run.rush ? '' : `<div class="pr-kv"><span>Reward</span><b>${soulsHTML(soulsFor(w, cfg.k, j, cfg.secret))}</b></div>`;
  const spells = sp.length ? sp.slice(0, stats.slots).map((id) => { const S = SPELLS[id], lack = spellLacks(id, run.stats).length; return `<span class="pr-spell ${lack ? 'lack' : ''}" style="--c:${SCHOOL[S.school].col}">${S.name} <small>${S.fp} FP${lack ? ' · cannot cast' : ''}</small></span>`; }).join('') : '<span class="dim">No spells attuned.</span>';
  const tk = unlocks.tech && TECHS[unlocks.tech];
  modal.innerHTML = `<div class="modal-bg center"><div class="dialog prep">
    <div class="pr-head"><canvas data-boss="${cfg.boss}"></canvas><div><small>${tag}</small><h2 class="riso">${b.name}</h2>${kg != null ? `<i class="dim">Once ${KINGS[kg].was}.</i>` : ''}</div></div>
    <div class="pr-sec"><div class="pr-kv"><span>Health</span><b>${fmt(cfg.hp)}</b></div><div class="pr-kv"><span>Each hit on you</span><b class="r">${fmt(cfg.dmg)}</b></div>${reward}
      <div class="pr-kv wide"><span>Attacks</span><b class="pr-list">${pats.map((p) => `<i class="${PAT_NAME[sig] === p && kg != null ? 'sig' : ''}">${p}</i>`).join('')}</b></div>
      ${hz.length ? `<div class="pr-kv wide"><span>Obstacles</span><b class="pr-list">${hz.map((h) => `<i>${HAZARDS[h].name}</i>`).join('')}</b></div>` : ''}
      ${cfg.debuff ? `<div class="pr-kv wide"><span>Curse</span><b><span class="debuff">${DEBUFFS[cfg.debuff].name}</span> ${DEBUFFS[cfg.debuff].desc}</b></div>` : ''}</div>
    <div class="pr-sec you"><div class="pr-you"><span class="lv">LEVEL ${stats.level}</span>${hpBarHTML(run.hp, stats.maxHP)}</div>
      <div class="pr-wep">${itemArt('weapon', Wp.id, 46)}<div><b>${Wp.name}</b><small>${WCLASS[Wp.cls].name} · ${stats.ar} damage${stats.lacking.length ? ' · <b class="r">too weak to wield</b>' : ''}${Wp.fx ? ' · ' + WFX[Wp.fx].name : ''}</small></div></div>
      <div class="pr-spells"><small>SPELLS · ${stats.maxFP} FP</small>${spells}</div>
      ${tk ? `<div class="pr-kv"><span>Technique</span><b style="color:${tk.col}">${tk.name}</b></div>` : ''}</div>
    <div class="row"><button class="btn ghost" data-a="prepback">Back</button><button class="btn ghost ${run.vials > 0 && run.hp < stats.maxHP ? '' : 'off'}" data-a="prepdrink">${svg('vial', 1.8)} ${run.vials}</button><button class="btn" data-a="prepgo">Fight</button></div></div></div>`;
  modal.classList.add('on'); paintCritters(modal);
}
function drinkVial(after) {
  refreshStats();
  if (run.vials <= 0) return deny('Your vials are empty. Rest at a bonfire to refill them.');
  if (run.hp >= stats.maxHP) return deny('Your HP is already full.');
  run.vials--; const v = Math.round(stats.maxHP * VIAL_HEAL); heal(v); Snd.vial(); buzz(15); saveRun(); toast(`You drink from the Heart Vial. <b class="r">+${v} HP</b>`);
  if (after) after();
}

// =====================================================================
// results, death, prizes
// =====================================================================
// a king or a commander may leave something behind
function rollDrop(r) {
  const own = (k, id) => run.inv[k === 'weapon' ? 'weapons' : 'spells'].includes(id);
  for (let q = r; q >= 1; q--) {
    const pool = [...Object.values(WEAPONS).filter((x) => !x.mythic && x.r === q && !own('weapon', x.id)).map((x) => ['weapon', x.id]), ...Object.values(SPELLS).filter((x) => x.r === q && !own('spell', x.id)).map((x) => ['spell', x.id])];
    if (pool.length) return pick(pool);
  }
  return null;
}
function giveItem(kind, id) { const l = run.inv[kind === 'weapon' ? 'weapons' : 'spells']; if (!l.includes(id)) l.push(id); }
function onLevelWon() {
  const cfg = R.cfg;
  if (run.rush) { rushWon(); return; }
  const w = run.world, j = run.journey || 1, lines = [], before = run.souls;
  const base = soulsFor(w, cfg.k, j, cfg.secret);
  lines.push({ t: `${R.boss.def.name} ${cfg.k === 5 && !cfg.secret ? 'has fallen' : 'vanquished'}`, v: base });
  if (R.flawless) lines.push({ t: 'Untouched: no damage taken', v: Math.round(base * .2 / 10) * 10 });
  let blood = 0;
  if (run.blood && run.blood.w === w && run.blood.node === cfg.node) { blood = run.blood.souls; lines.push({ t: 'Your lost souls, taken back', v: blood }); run.blood = null; }
  const total = lines.reduce((a, l) => a + l.v, 0);
  run.souls += total; run.st.levels++; run.st.bosses++;
  markVisited(cfg.node);
  let drop = null;
  if (cfg.secret) { drop = rollDrop(5); unlock('skins', 'void'); }
  else if (cfg.k === 5) drop = rollDrop(Math.min(5, maxRarAt(w, j) + (Math.random() < .3 ? 0 : -1) + (w >= 13 ? 1 : 0)));
  else if (cfg.k === 4 && Math.random() < .35) drop = rollDrop(Math.max(1, maxRarAt(w, j) - 1));
  if (drop) giveItem(drop[0], drop[1]);
  let worldDone = false, journeyDone = false;
  if (cfg.k === 5 && !cfg.secret) {
    worldDone = true;
    if (j === unlocks.journey) store.set('cleared', [...new Set((store.get('cleared', []) || []).concat(w))]);
    if (w >= FINAL_WORLD) {
      journeyDone = true; run.won = true;
      if (j >= unlocks.journey) { unlocks.journey = j + 1; unlocks.chapter = 1; store.set('cleared', []); }
      unlocks.rush = true; saveUnlocks(); recordBest(true);
    } else {
      if (j === unlocks.journey) { unlocks.chapter = Math.max(unlocks.chapter || 1, w + 1); saveUnlocks(); }
      if (run.blood && run.blood.w === w) run.blood = null;
      enterChapter(w + 1);
    }
  }
  G.cash = { lines, total, before, worldDone, journeyDone, secret: !!cfg.secret, name: R.boss.def.name, world: run.world, drop, king: cfg.k === 5 && !cfg.secret };
  run.screen = 'map'; saveRun();
  showCashout();
}
function showCashout() {
  const C = G.cash; leaveArena(); Snd.setMusic('menu');
  const lines = C.lines.map((l, i) => `<div class="co-line" style="--dl:${(.15 + i * .3).toFixed(2)}s"><span>${l.t}</span><b>+${fmt(l.v)}</b></div>`).join('');
  const tdl = .15 + C.lines.length * .3, notes = [];
  if (C.drop) { const [k, id] = C.drop, it = k === 'weapon' ? WEAPONS[id] : SPELLS[id];
    notes.push(`<div class="drop late" style="--dl:${(tdl + .1).toFixed(2)}s;--rc:${RHEX[it.r]}">${itemArt(k, id, 56)}<div><small>${C.king ? 'THE KING LEFT BEHIND' : 'IT LEFT BEHIND'}</small><b>${it.name}</b>${rarTag(it.r)}<span class="dim">${k === 'weapon' ? WCLASS[it.cls].name : SCHOOL[it.school].name} · equip it at a bonfire</span></div></div>`); }
  if (C.journeyDone) notes.push(`<div class="note late" style="--dl:${(tdl + .2).toFixed(2)}s">Every king of Kenem has fallen. <b class="g">The Sacred Water</b> is waiting.</div>`);
  else if (C.worldDone) notes.push(`<div class="note late" style="--dl:${(tdl + .2).toFixed(2)}s">The road opens. <b>Chapter ${C.world}: ${WORLDS[C.world - 1].name}</b> awaits.</div>`);
  if (C.secret) notes.push(`<div class="note late" style="--dl:${(tdl + .3).toFixed(2)}s">The <b>Void</b> skin is yours.</div>`);
  show(`<div class="screen">
    ${C.journeyDone ? '' : topbar(C.before)}
    <div class="co-head riso">${C.secret ? 'Horror unmade' : C.king ? 'A king falls' : 'Foe vanquished'}</div>
    <div class="panel">${lines}<div class="co-total" style="--dl:${tdl.toFixed(2)}s"><span>SOULS</span><b>${soulsHTML(C.total)}</b></div></div>
    ${notes.join('')}
    <div class="grow"></div>
    <button class="btn big late" style="--dl:${(tdl + .3).toFixed(2)}s" data-a="collect">${C.journeyDone ? 'Go to the water' : 'Take the souls'}</button>
  </div>`);
  paintCritters();
  C.lines.forEach((l, i) => setTimeout(() => Snd.souls(i), 150 + i * 300));
  setTimeout(() => Snd.buy(), tdl * 1000);
}
// your heart shattered: the souls stay where you fell, you rise at the last bonfire
function onDeath() {
  if (run.rush) { showEnd(false); return; }
  const cfg = R.cfg; run.st.deaths = (run.st.deaths || 0) + 1;
  const lostOld = run.blood && run.blood.souls, carried = run.souls;
  run.blood = null;
  if (carried > 0 && !cfg.secret && cfg.node != null) run.blood = { w: run.world, node: cfg.node, souls: carried };
  if (cfg.secret) markVisited(cfg.node);
  run.souls = 0; refreshStats(); run.hp = stats.maxHP; run.vials = run.vialMax; run.at = run.lastFire != null ? run.lastFire : 0;
  saveRun();
  leaveArena(); Snd.setMusic('menu'); G.bgTint = [120, 20, 20];
  show(`<div class="screen death-scr">
    <div class="grow"></div>
    <div class="death-h">Heart Shattered</div>
    <p class="death-sub">${carried > 0 ? (cfg.secret ? `Your <b>${fmt(carried)}</b> souls sank into the sour water. They are gone.` : `Your <b>${fmt(carried)}</b> souls lie where you fell. Win that fight to take them back. Fall first, and they are lost.`) : 'You carried no souls.'}${lostOld && carried >= 0 ? `<br><span class="dim">The ${fmt(lostOld)} souls you dropped before are gone for good.</span>` : ''}</p>
    <div class="grow"></div>
    <button class="btn big" data-a="rise">Rise at the bonfire</button>
  </div>`);
}
function rollPrize(r) {
  const freeTech = Object.keys(TECHS).filter((id) => !unlocks.techs.includes(id));
  if (TECH_CHANCE[r] && freeTech.length && Math.random() < TECH_CHANCE[r]) return { kind: 'tech', id: pick(freeTech) };
  const cos = [];
  for (const id of Object.keys(SKINS)) if (!SKINS[id].secret && SKINS[id].r === r && !unlocks.skins.includes(id)) cos.push({ kind: 'skins', id });
  for (const id of Object.keys(TRAILS)) if (TRAILS[id].r === r && id !== 'none' && !unlocks.trails.includes(id)) cos.push({ kind: 'trails', id });
  if (cos.length && Math.random() < .3) return pick(cos);
  const d = rollDrop(r); if (d) return { kind: d[0], id: d[1] };
  return { kind: 'souls', v: soulsFor(run.world, 3, run.journey || 1) };
}
function onCatchEnd(ok) {
  const r = R.critter.rar;
  leaveArena(); Snd.setMusic('menu');
  if (!ok) { const v = Math.round(soulsFor(run.world, 1, run.journey || 1) * .25 / 10) * 10; run.souls += v; saveRun();
    show(`<div class="screen"><div class="co-head riso" style="margin-top:8vh">Lost to dust</div><div class="panel" style="padding:16px;display:flex;gap:14px;align-items:center"><canvas data-prize="${r}" style="width:80px;height:80px;flex-shrink:0"></canvas><p class="prose">The <b style="color:${RHEX[r]}">${RAR[r].toLowerCase()} prize</b> crumbles to dust. A few souls rise from it: ${soulsHTML(v)}.</p></div><div class="grow"></div><button class="btn big" data-a="tomap">Back to the road</button></div>`);
    paintCritters(); return; }
  const prize = rollPrize(r);
  if (prize.kind === 'tech') { unlocks.techs.push(prize.id); saveUnlocks(); }
  else if (prize.kind === 'weapon' || prize.kind === 'spell') giveItem(prize.kind, prize.id);
  else if (prize.kind === 'souls') run.souls += prize.v;
  else unlock(prize.kind, prize.id);
  saveRun(); showMap(); showGot(prize, r);
}
// "You found X" for a prize; equipping happens at a bonfire (cosmetics and techniques right away if you like)
function showGot(item, r) {
  const what = { tech: 'SPECIAL TECHNIQUE', weapon: 'WEAPON', spell: 'SPELL', skins: 'SKIN', trails: 'HIT EFFECT', souls: 'SOULS' }[item.kind];
  if (item.kind === 'souls') { toast(`The prize held ${soulsHTML(item.v)}.`); return; }
  const i = itemInfo(item.kind, item.id), quick = ['tech', 'skins', 'trails'].includes(item.kind);
  sheetActs = [{ fn: () => { closeModal(); } }, { fn: () => { setEquipped(item.kind, item.id, true); closeModal(); } }];
  openModal(`<div class="dialog st-sheet tech-get" style="--rc:${RHEX[r] || 'var(--gold)'}"><div class="st-new">NEW ${RAR[r] ? RAR[r].toUpperCase() + ' ' : ''}${what}</div>
    <div class="st-art">${itemArt(item.kind, item.id, 84)}</div><h2 class="riso">${i.name}</h2><p>${i.desc}</p>
    ${quick ? '<p class="ask">Equip it now?</p><div class="row"><button class="btn ghost" data-a="sheet" data-i="0">Later</button><button class="btn" data-a="sheet" data-i="1">Equip</button></div>' : '<p class="dim">Added to your inventory. Equip it at a bonfire.</p><button class="btn" data-a="sheet" data-i="0">Onward</button>'}</div>`, true);
  if (r >= 4 || item.kind === 'tech') Snd.jackpot(); else Snd.pack();
}

// =====================================================================
// the bonfire: rest, level up, inventory. The menu sits beside the fire on the map.
// =====================================================================
const fireFx = { active: false, cv: null, parts: [], x: 0, y: 0 };
let fireNode = null, fireView = 'menu';
function kindleBanner(then) {
  Snd.kindle(); buzz([30, 40, 60]);
  modal.innerHTML = '<div class="kindle"><span>Bonfire Kindled</span></div>'; modal.classList.add('on');
  setTimeout(() => { closeModal(); then(); }, 1900);
}
function fireScreenPos() {
  const n = run.map.nodes[fireNode], cv = mapView.cv, ar = app.getBoundingClientRect();
  if (!cv) return { x: view.w / 2, y: view.h / 2 };
  const r = cv.getBoundingClientRect();
  return { x: r.left - ar.left + mapView.ox + n.px * mapView.z, y: r.top - ar.top + mapView.oy + n.py * mapView.z };
}
function openFire(id) {
  fireNode = id; fireView = 'menu'; mapView.sel = id; refreshStats();
  Snd.setMusic('fire');
  const P = fireScreenPos(); fireFx.x = P.x; fireFx.y = P.y;
  if (!$('#fireov')) {
    const ov = document.createElement('div'); ov.id = 'fireov'; ov.innerHTML = '<canvas class="sparks"></canvas><div class="fire-glow"></div><div class="fire-panel"></div>'; app.appendChild(ov);
    fireFx.cv = ov.querySelector('canvas'); fireFx.parts = [];
    requestAnimationFrame(() => ov.classList.add('on'));
  }
  fireFx.active = true;
  const gl = $('#fireov .fire-glow'); gl.style.left = P.x + 'px'; gl.style.top = P.y + 'px';
  renderFire();
}
function closeFire(quiet) {
  fireFx.active = false; fireNode = null;
  const ov = $('#fireov'); if (!ov) return;
  if (quiet) { ov.remove(); return; }
  ov.classList.remove('on'); setTimeout(() => { if (!fireFx.active && ov.parentNode) ov.remove(); }, 380);
  if (run && !G.showArena) Snd.setMusic('map');
}
function renderFire() {
  const ov = $('#fireov'); if (!ov) return;
  const panel = ov.querySelector('.fire-panel'), P = { x: fireFx.x, y: fireFx.y };
  refreshStats();
  if (fireView === 'menu') {
    panel.className = 'fire-panel menu';
    panel.innerHTML = `<div class="fm-head"><small>BONFIRE</small><b>${WORLDS[run.world - 1].name}</b></div>
      ${hpBarHTML(run.hp, stats.maxHP, 'fire-hp')}<div class="fm-vials">${svg('vial', 1.6)} ${run.vials} / ${run.vialMax}<span>${soulsHTML(run.souls)}</span></div>
      <button class="fm-btn" data-a="firerest">Rest</button><button class="fm-btn" data-a="firelevel">Level Up</button><button class="fm-btn" data-a="fireinv">Inventory</button><button class="fm-btn exit" data-a="fireexit">Leave</button>`;
    // place the menu beside the fire: right of it if there is room, else left; never off screen
    const pw = Math.min(210, view.w - 24), ph = panel.offsetHeight || 300;
    let x = P.x + 34; if (x + pw > view.w - 10) x = P.x - 34 - pw; x = clamp(x, 10, view.w - pw - 10);
    const y = clamp(P.y - ph * .45, 10, view.h - ph - 10);
    Object.assign(panel.style, { left: x + 'px', top: y + 'px', width: pw + 'px' });
  } else {
    panel.className = 'fire-panel big';
    Object.assign(panel.style, { left: '', top: '', width: '' });
    panel.innerHTML = fireView === 'level' ? levelHTML() : inventoryHTML();
    paintCritters(panel);
  }
}
function fireRest() {
  refreshStats();
  const from = run.hp, to = stats.maxHP, need = from < to;
  run.hp = to; run.vials = run.vialMax; saveRun(); Snd.rest(); buzz([20, 40, 20]);
  const bar = $('#fireov .fire-hp .fill'), num = $('#fireov .fire-hp small');
  if (bar && need) {
    bar.style.transition = 'none'; bar.style.transform = `scaleX(${(from / to).toFixed(4)})`; void bar.offsetWidth;
    bar.style.transition = 'transform 1.4s cubic-bezier(.25,.6,.3,1)'; bar.style.transform = 'scaleX(1)';
    $('#fireov .fire-hp').classList.add('filling');
    const t0 = performance.now(); const tick = (now) => { const k = Math.min(1, (now - t0) / 1400), e = 1 - Math.pow(1 - k, 2.4); if (num) num.textContent = `${Math.round(from + (to - from) * e)} / ${to}`; if (k < 1) requestAnimationFrame(tick); else { const h = $('#fireov .fire-hp'); if (h) h.classList.remove('filling'); } };
    requestAnimationFrame(tick);
    for (let i = 0; i < 40; i++) fireFx.parts.push(spark(true));
  }
  const vi = $('#fireov .fm-vials'); if (vi) vi.innerHTML = `${svg('vial', 1.6)} ${run.vials} / ${run.vialMax}<span>${soulsHTML(run.souls)}</span>`;
  toast(need ? 'You rest by the fire. <b class="r">HP restored</b>, vials refilled.' : 'You rest by the fire. Your vials are full.');
}
// ---- level up
let lvlAdd = null;
function levelHTML() {
  const base = run.stats, add = lvlAdd, s = {}; for (const k of STAT_KEYS) s[k] = base[k] + add[k];
  const L0 = charLevel(base), n = STAT_KEYS.reduce((a, k) => a + add[k], 0);
  let cost = 0; for (let i = 0; i < n; i++) cost += levelCost(L0 + i);
  const next = levelCost(L0 + n), canAdd = run.souls - cost >= next;
  const W = WEAPONS[run.eq.weapon], ar0 = weaponAR(W.id, base).ar, ar1 = weaponAR(W.id, s).ar;
  const row = (k) => `<div class="lv-row"><span>${STAT_INFO[k].name}<small>${STAT_INFO[k].desc}</small></span>
    <button class="lv-b" data-a="lvminus" data-k="${k}" ${add[k] ? '' : 'disabled'}>−</button><b class="${add[k] ? 'up' : ''}">${s[k]}</b><button class="lv-b" data-a="lvplus" data-k="${k}" ${canAdd && s[k] < STAT_CAP ? '' : 'disabled'}>+</button></div>`;
  const d = (a, b) => a === b ? `<b>${b}</b>` : `<b class="up">${a} → ${b}</b>`;
  return `<div class="fp-head"><h2 class="riso">Level Up</h2><span>${soulsHTML(run.souls - cost)}</span></div>
    <div class="lv-top"><div>LEVEL ${d(L0, L0 + n)}</div><div>Next level costs <b>${fmt(next)}</b></div></div>
    <div class="lv-list">${STAT_KEYS.map(row).join('')}</div>
    <div class="lv-der"><span>HP ${d(hpFor(base.vig), hpFor(s.vig))}</span><span>FP ${d(fpFor(base.mnd), fpFor(s.mnd))}</span><span>Spell slots ${d(slotsFor(base.mnd), slotsFor(s.mnd))}</span><span>${W.name} ${d(ar0, ar1)}</span></div>
    <div class="row"><button class="btn ghost" data-a="fireback">Back</button><button class="btn ${n ? '' : 'off'}" data-a="lvok">Confirm${n ? ` · ${fmt(cost)}` : ''}</button></div>`;
}
function lvlConfirm() {
  const L0 = charLevel(run.stats), n = STAT_KEYS.reduce((a, k) => a + lvlAdd[k], 0); if (!n) return deny('Raise a stat first.');
  let cost = 0; for (let i = 0; i < n; i++) cost += levelCost(L0 + i);
  if (cost > run.souls) return deny('Not enough souls.');
  const hp0 = hpFor(run.stats.vig);
  run.souls -= cost; for (const k of STAT_KEYS) run.stats[k] += lvlAdd[k];
  refreshStats(); run.hp = Math.min(stats.maxHP, run.hp + Math.max(0, stats.maxHP - hp0));
  lvlAdd = Object.fromEntries(STAT_KEYS.map((k) => [k, 0])); saveRun(); Snd.levelup(); buzz([20, 30, 40]);
  for (let i = 0; i < 30; i++) fireFx.parts.push(spark(true));
  toast(`You feel stronger. <b>Level ${charLevel(run.stats)}</b>`); renderFire();
}
// ---- inventory (the old storage, now only at bonfires)
let invTab = 'weapons';
function itemInfo(kind, key) {
  const s = run ? run.stats : BASE_STATS;
  if (kind === 'weapon') { const W = WEAPONS[key], own = run && run.inv.weapons.includes(key), on = run && run.eq.weapon === key, A = weaponAR(key, s);
    return { id: key, name: W.name, r: W.r, own, on, tag: on ? 'Equipped' : own ? 'Owned' : 'Not found yet',
      desc: `<span class="kv">${WCLASS[W.cls].name} · speed ${WCLASS[W.cls].speed <= .8 ? 'fast' : WCLASS[W.cls].speed >= 1.4 ? 'slow' : 'normal'}</span><span class="kv">Damage <b>${A.ar}</b> with your stats</span><span class="kv">Scaling ${scaleTxt(W.sc)}</span><span class="kv">Needs ${reqTxt(W.req, s)}</span>${A.lacking.length ? '<span class="kv r">Too weak to wield it properly: damage is cut almost in half.</span>' : ''}${W.fx ? `<span class="kv">${WFX[W.fx].desc(W.fxN)}</span>` : ''}<i class="lore">${W.lore}</i>` }; }
  if (kind === 'spell') { const S = SPELLS[key], own = run && run.inv.spells.includes(key), on = run && run.eq.spells.includes(key), lack = spellLacks(key, s);
    return { id: key, name: S.name, r: S.r, own, on, tag: on ? 'Attuned' : own ? 'Owned' : 'Not found yet',
      desc: `<span class="kv">${SCHOOL[S.school].name} · ${S.fp} FP · every ${S.cd} s</span><span class="kv">${S.desc}</span>${spellEffectTxt(key, s) ? `<span class="kv">With your stats: <b>${spellEffectTxt(key, s)}</b></span>` : ''}<span class="kv">Needs ${reqTxt(S.req, s)}</span>${lack.length ? '<span class="kv r">You cannot cast it yet.</span>' : ''}` }; }
  if (kind === 'tech') { const T = TECHS[key], own = unlocks.techs.includes(key), on = own && unlocks.tech === key;
    return { id: key, name: T.name, desc: T.desc, own, on, r: 0, tag: on ? 'Equipped' : own ? 'Owned' : 'Not found yet' }; }
  const L = kind === 'skins' ? SKINS : TRAILS, own = unlocks[kind].includes(key), on = (kind === 'skins' ? settings.skin : settings.trail) === key;
  return { id: key, name: L[key].name + (kind === 'skins' ? ' heart' : ''), desc: kind === 'skins' ? 'Changes how your heart looks. Kept forever.' : 'What bursts out of the foe when your weapon lands. Kept forever.', own, on, r: L[key].r, tag: on ? 'Equipped' : own ? 'Owned' : 'Locked' };
}
function inventoryHTML() {
  const tabs = [['weapons', 'Weapons'], ['spells', 'Spells'], ['techs', 'Techniques'], ['skins', 'Hearts'], ['trails', 'Hit FX']];
  const cell = (kind, key) => { const i = itemInfo(kind, key);
    return `<button class="st-item ${i.on ? 'on' : ''} ${i.own ? '' : 'locked'}" data-a="sitem" data-k="${kind}" data-i="${key}" style="--rc:${i.r ? RHEX[i.r] : 'var(--line)'}">${itemArt(kind, key, 52)}<b>${i.own ? i.name : '???'}</b><small>${i.tag}</small>${i.r ? '<i class="rdot"></i>' : ''}</button>`; };
  let body = '', note = '';
  if (invTab === 'weapons') { body = run.inv.weapons.map((id) => cell('weapon', id)).join(''); note = `One weapon at a time. It appears in the arena; touch it to strike. Find more from kings, prize trials and merchants.`; }
  else if (invTab === 'spells') { body = run.inv.spells.length ? run.inv.spells.map((id) => cell('spell', id)).join('') : ''; note = `<b>${run.eq.spells.length} of ${stats.slots}</b> slots attuned (more slots with Mind). Each spell appears as a sigil when ready. Merchants sell spells.`; }
  else if (invTab === 'techs') { body = Object.keys(TECHS).map((id) => cell('tech', id)).join(''); note = 'Special Techniques hide in epic and legendary prize trials. Kept forever.'; }
  else { const L = invTab === 'skins' ? SKINS : TRAILS; body = Object.keys(L).map((id) => cell(invTab, id)).join(''); note = `<b>${unlocks[invTab].length} of ${Object.keys(L).length}</b> found. Kept forever.`; }
  return `<div class="fp-head"><h2 class="riso">Inventory</h2><span>${soulsHTML(run.souls)}</span></div>
    <div class="st-tabs">${tabs.map(([k, l]) => `<button class="${k === invTab ? 'on' : ''}" data-a="stab" data-k="${k}">${l}</button>`).join('')}</div>
    <p class="st-note">${note}</p>
    <div class="st-grid ${invTab === 'techs' ? 'wide' : ''}">${body || '<p class="st-note">Nothing here yet.</p>'}</div>
    <button class="btn ghost" data-a="fireback">Back</button>`;
}
function storageItem(kind, key) {
  const i = itemInfo(kind, key);
  let acts = [{ label: 'Close', cls: 'ghost', fn: closeModal }];
  if (i.own) {
    if (kind === 'weapon') acts.push({ label: i.on ? 'Equipped' : 'Equip', cls: i.on ? 'ghost off' : '', off: i.on, why: 'Already in your hand.', fn: () => { setEquipped(kind, key, true); closeModal(); renderFire(); } });
    else { const full = kind === 'spell' && !i.on && run.eq.spells.length >= stats.slots;
      acts.push({ label: i.on ? (kind === 'spell' ? 'Forget' : 'Unequip') : (kind === 'spell' ? 'Attune' : 'Equip'), cls: i.on ? 'ghost' : '', off: full, why: `All ${stats.slots} spell slots are full. Raise Mind for more, or forget a spell first.`, fn: () => { setEquipped(kind, key, !i.on); closeModal(); renderFire(); } }); }
  }
  sheetActs = acts;
  openModal(`<div class="dialog st-sheet" style="--rc:${i.r ? RHEX[i.r] : 'var(--line)'}"><div class="st-art">${itemArt(kind, i.id, 84)}</div>${rarTag(i.r)}<h2 class="riso">${i.own ? i.name : '???'}</h2>
    <div class="st-tag ${i.on ? 'on' : ''}">${i.tag}</div><div class="st-desc">${i.desc}</div>
    <div class="row">${acts.map((a, n) => `<button class="btn ${a.cls || ''} ${a.off ? 'off' : ''}" data-a="sheet" data-i="${n}">${a.label}</button>`).join('')}</div></div>`, true);
}
function setEquipped(kind, key, on) {
  if (kind === 'weapon') { if (run.inv.weapons.includes(key)) run.eq.weapon = key; }
  else if (kind === 'spell') { const l = run.eq.spells; if (on) { if (l.length >= stats.slots) return deny('All spell slots are full.'); if (!l.includes(key)) l.push(key); } else run.eq.spells = l.filter((x) => x !== key); }
  else if (kind === 'tech') { unlocks.tech = on ? key : null; saveUnlocks(); }
  else if (kind === 'skins') settings.skin = on ? key : 'classic';
  else if (kind === 'trails') settings.trail = on ? key : 'none';
  if (kind === 'skins' || kind === 'trails') saveSettings();
  if (run) { refreshStats(); saveRun(); }
  Snd.select(); toast(on ? (kind === 'spell' ? 'Attuned' : 'Equipped') : (kind === 'spell' ? 'Forgotten' : 'Unequipped'));
}
// embers drifting up across the darkened screen
function spark(burst) {
  const fromFire = burst || Math.random() < .55;
  return { x: fromFire ? fireFx.x + rand(-14, 14) : rand(0, view.w), y: fromFire ? fireFx.y + rand(-6, 6) : view.h + 10, vx: rand(-14, 14) * (burst ? 3 : 1), vy: -rand(28, 80) * (burst ? 1.6 : 1), t: 0, life: rand(1.6, 4.2), sz: rand(.8, 2.4), wob: rand(0, TAU) };
}
function fireFrame(dt) {
  const cv = fireFx.cv; if (!cv || !fireFx.active) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (cv.width !== Math.round(view.w * dpr)) { cv.width = Math.round(view.w * dpr); cv.height = Math.round(view.h * dpr); }
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, view.w, view.h);
  if (fireFx.parts.length < 90 && Math.random() < .6) fireFx.parts.push(spark(false));
  c.globalCompositeOperation = 'lighter';
  for (let i = fireFx.parts.length - 1; i >= 0; i--) {
    const p = fireFx.parts[i]; p.t += dt; p.x += (p.vx + Math.sin(p.t * 3 + p.wob) * 12) * dt; p.y += p.vy * dt; p.vx *= 1 - dt;
    if (p.t > p.life || p.y < -10) { fireFx.parts.splice(i, 1); continue; }
    const a = Math.min(1, p.t * 3) * (1 - p.t / p.life), fl = .6 + .4 * Math.sin(p.t * 20 + p.wob);
    c.fillStyle = `rgba(255,${Math.round(120 + 90 * fl)},50,${(a * .9).toFixed(3)})`; c.beginPath(); c.arc(p.x, p.y, p.sz, 0, TAU); c.fill();
    c.fillStyle = `rgba(255,140,40,${(a * .18).toFixed(3)})`; c.beginPath(); c.arc(p.x, p.y, p.sz * 3.2, 0, TAU); c.fill();
  }
  c.globalCompositeOperation = 'source-over';
}

// =====================================================================
// the merchant
// =====================================================================
function merchantStock() {
  const key = run.world + ':' + (run.journey || 1);
  if (!run.merch || run.merch.key !== key) run.merch = { key, items: makeStock(run.world, run.journey || 1) };
  return run.merch.items;
}
function showMerchant() {
  leaveArena(); R = null; run.screen = 'merchant';
  const M = MERCHANTS[(run.world - 1) % MERCHANTS.length], items = merchantStock();
  saveRun(); Snd.setMusic('fire');
  const rows = items.map((it, i) => { const nm = it.kind === 'vial' ? 'Vial Shard' : it.kind === 'weapon' ? WEAPONS[it.id].name : SPELLS[it.id].name, r = it.kind === 'vial' ? 0 : (it.kind === 'weapon' ? WEAPONS[it.id] : SPELLS[it.id]).r;
    const sub = it.kind === 'vial' ? '+1 Heart Vial' : it.kind === 'weapon' ? WCLASS[WEAPONS[it.id].cls].name : `${SCHOOL[SPELLS[it.id].school].name} · ${SPELLS[it.id].fp} FP`;
    return `<button class="mr-item ${it.sold ? 'sold' : ''}" data-a="mitem" data-i="${i}" style="--rc:${r ? RHEX[r] : 'var(--line)'}">${itemArt(it.kind, it.id, 44)}<span><b>${nm}</b><small>${r ? RAR[r] + ' · ' : ''}${sub}</small></span><em>${it.sold ? 'Sold' : soulsHTML(it.price)}</em></button>`; }).join('');
  show(`<div class="screen merchant-scr">
    ${topbar()}
    <div class="mr-head"><canvas data-merchant="1"></canvas><div><small>MERCHANT ${run.world} OF ${FINAL_WORLD}</small><h2 class="riso">${M.name}</h2><p>&ldquo;${M.line}&rdquo;</p></div></div>
    <div class="mr-list">${rows || '<p class="st-note">Sold out.</p>'}</div>
    <div class="grow"></div>
    <button class="btn ghost" data-a="leavemerch">Leave</button>
  </div>`);
  paintCritters();
}
function merchItem(i) {
  const it = merchantStock()[i]; if (!it || it.sold) return;
  const poor = run.souls < it.price;
  if (it.kind === 'vial') {
    sheetActs = [{ fn: closeModal }, { off: poor, why: 'Not enough souls.', fn: () => buyItem(i) }];
    openModal(`<div class="dialog st-sheet"><div class="st-art">${itemArt('vial', 'vial', 84)}</div><h2 class="riso">Vial Shard</h2><div class="st-desc"><span class="kv">Adds one more Heart Vial, up to ${VIAL_MAX}. Each vial restores ${VIAL_HEAL * 100}% of your HP. Vials refill when you rest.</span><span class="kv">You have <b>${run.vialMax}</b>.</span></div>
      <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">Close</button><button class="btn ${poor ? 'off' : ''}" data-a="sheet" data-i="1">Buy · ${fmt(it.price)}</button></div></div>`, true);
    return;
  }
  const i2 = itemInfo(it.kind, it.id);
  sheetActs = [{ fn: closeModal }, { off: poor, why: 'Not enough souls.', fn: () => buyItem(i) }];
  openModal(`<div class="dialog st-sheet" style="--rc:${RHEX[i2.r]}"><div class="st-art">${itemArt(it.kind, it.id, 84)}</div>${rarTag(i2.r)}<h2 class="riso">${i2.name}</h2><div class="st-desc">${i2.desc}</div>
    <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">Close</button><button class="btn ${poor ? 'off' : ''}" data-a="sheet" data-i="1">Buy · ${fmt(it.price)}</button></div></div>`, true);
}
function buyItem(i) {
  const it = merchantStock()[i]; if (!it || it.sold) return;
  if (run.souls < it.price) return deny('Not enough souls.');
  run.souls -= it.price; it.sold = true;
  if (it.kind === 'vial') { run.vialMax = Math.min(VIAL_MAX, run.vialMax + 1); run.vials = Math.min(run.vialMax, run.vials + 1); }
  else giveItem(it.kind, it.id);
  closeModal(); Snd.buy(); buzz(15); saveRun(); showMerchant();
  toast(it.kind === 'vial' ? 'One more Heart Vial.' : 'Bought. Equip it at a bonfire.');
}

// =====================================================================
// boss rush: every king, back to back, with your own character
// =====================================================================
function rushIntro() {
  if (!hasSave()) return deny('The Boss Rush needs your character. Continue or begin a game first.');
  sheetActs = [{ fn: closeModal }, { fn: () => { closeModal(); rushStart(); } }];
  openModal(`<div class="dialog danger"><h2 class="riso">Boss Rush</h2>
    <p>All <b>${FINAL_WORLD} kings</b>, one after another, with your character as it is now. You get back <b class="r">30% of your HP</b> after every king and may drink your vials between fights.</p>
    <p>${unlocks.rushDone ? 'You have already won the <b style="color:' + RHEX[6] + '">Abyss Sword</b>. Go again for the glory.' : 'Clear it to win the mythic <b style="color:' + RHEX[6] + '">Abyss Sword</b>.'}</p>
    <p class="dim">Souls are not won or lost in the rush. Leaving ends it.</p>
    <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">Back</button><button class="btn" data-a="sheet" data-i="1">Begin</button></div></div>`, true);
}
function rushStart() {
  run = JSON.parse(JSON.stringify(store.get('run', null))); if (!run) return showTitle();
  Object.assign(run, { rush: true, rushIdx: 0 }); refreshStats(); run.hp = stats.maxHP; run.vials = run.vialMax;
  rushNext();
}
function rushCfg() {
  const w = run.rushIdx + 1, W = WORLDS[w - 1]; run.world = w;
  return Object.assign({ mode: 'boss', boss: W.final, k: 5, hp: Math.round(bossHP(w, 5, 1) * .85 / 5) * 5, d: levelD(w, 5, 1), dmg: bossDamage(w, 5, 1), debuff: null, node: null }, fightExtras(w, 5, 1));
}
function rushNext() {
  const w = run.rushIdx + 1, b = BOSSES[WORLDS[w - 1].final];
  leaveArena(); Snd.setMusic('menu'); G.bgTint = hexRGB(WORLDS[w - 1].tint); refreshStats();
  show(`<div class="screen">
    <div class="topbar"><div class="tb-l"><span class="lv">LV ${stats.level}</span>${hpBarHTML(run.hp, stats.maxHP, 'mini')}</div><div class="tb-mid">BOSS RUSH<small>King ${w} of ${FINAL_WORLD}</small></div><div class="money"></div></div>
    <div class="rush-next"><canvas data-boss="${WORLDS[w - 1].final}"></canvas><small>NEXT · CHAPTER ${w}</small><h2 class="riso">${b.name}</h2><p class="dim">Once ${KINGS[b.king].was}.</p><p>${KINGS[b.king].story}</p></div>
    <div class="rush-prog">${WORLDS.map((_, i) => `<i class="${i < run.rushIdx ? 'done' : i === run.rushIdx ? 'now' : ''}"></i>`).join('')}</div>
    <div class="grow"></div>
    <div class="row"><button class="btn ghost" data-a="rushquit">Give up</button><button class="btn ghost ${run.vials > 0 && run.hp < stats.maxHP ? '' : 'off'}" data-a="rushdrink">${svg('vial', 1.8)} ${run.vials}</button><button class="btn" data-a="rushfight">Fight</button></div>
  </div>`);
  paintCritters();
}
function rushWon() {
  run.st.bosses++; run.rushIdx++;
  if (run.rushIdx >= FINAL_WORLD) {
    const first = !unlocks.weapons.includes('abyss');
    if (first) unlocks.weapons.push('abyss');
    unlocks.rushDone = true; saveUnlocks();
    const sv = store.get('run', null); if (sv && !sv.inv.weapons.includes('abyss')) { sv.inv.weapons.push('abyss'); store.set('run', sv); }
    leaveArena(); Snd.setMusic('menu'); G.bgTint = hexRGB('#c8303c'); Snd.win();
    show(`<div class="screen">
      <div class="end-h riso">Boss Rush<br>cleared</div><div class="end-sub">All ${FINAL_WORLD} kings, back to back.</div>
      <div class="rush-reward">${itemArt('weapon', 'abyss', 120)}<small style="color:${RHEX[6]}">MYTHIC WEAPON</small><h2 class="riso">Abyss Sword</h2><p>${WEAPONS.abyss.lore} It waits in your inventory: equip it at a bonfire.</p></div>
      <div class="grow"></div>
      <button class="btn ghost" data-a="title">Main menu</button>
    </div>`);
    paintCritters(); run = null; return;
  }
  refreshStats(); heal(Math.round(stats.maxHP * .3));
  rushNext();
}

// =====================================================================
// chapter clear, end screens
// =====================================================================
function chapterChoice() {
  showMap();
  const W = WORLDS[run.world - 1];
  sheetActs = [{ fn: () => { closeModal(); saveRun(); showTitle(); toast('Saved. Press <b>Continue</b> to carry on.'); } },
    { fn: () => { closeModal(); toast(`Chapter ${run.world}: <b>${W.name}</b>`); } }];
  openModal(`<div class="dialog"><h2 class="riso">The road goes on</h2>
    <p>Ahead lies <b>Chapter ${run.world}: ${W.name}</b>. Its first bonfire is already burning for you.</p>
    <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">Main menu</button><button class="btn" data-a="sheet" data-i="1">Continue</button></div></div>`, true);
}
function showEnd(won) {
  leaveArena(); Snd.setMusic('menu'); G.bgTint = won ? hexRGB('#d9ab4c') : hexRGB('#8a1a1a');
  const st = run.st, j = run.journey || 1;
  let head, sub, btns;
  if (run.rush) { head = 'Heart<br>Shattered'; sub = `Boss Rush · fell to king ${run.rushIdx + 1} of ${FINAL_WORLD}`; btns = '<button class="btn big" data-a="rush">Try again</button><button class="btn ghost" data-a="title">Main menu</button>'; }
  else { head = 'The water<br>is yours'; sub = `Journey ${j} complete · a new world begins`; btns = `<button class="btn big" data-a="journeygo">Begin Journey ${j + 1}</button><button class="btn ghost" data-a="title">Main menu</button>`; }
  show(`<div class="screen">
    <div class="end-h riso">${head}</div>
    <div class="end-sub">${sub}</div>
    ${won ? '<p class="st-note" style="text-align:center">The <b>Boss Rush</b> is open on the main menu. Your character walks on into the next journey; the kings return stronger, and so do their souls.</p>' : ''}
    <div class="panel" style="padding:14px"><div class="stats">
      <div>${run.rush ? 'KINGS' : 'LEVEL'}<b>${run.rush ? run.rushIdx : stats.level}</b></div><div>FOES FELLED<b>${st.bosses}</b></div>
      <div>GRAZES<b>${fmt(st.grazes)}</b></div><div>LASERS DODGED<b>${st.lasers}</b></div>
      <div>HITS TAKEN<b>${st.hits}</b></div><div>DEATHS<b>${st.deaths || 0}</b></div>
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
function confirmBox(title, text, yes, fn) {
  sheetActs = [{ fn: closeModal }, { fn: () => { closeModal(); fn(); } }];
  openModal(`<div class="dialog"><h2 class="riso">${title}</h2><p>${text}</p>
    <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">Cancel</button><button class="btn" data-a="sheet" data-i="1">${yes}</button></div></div>`, true);
}
function openHow() {
  const row = (ic, col, t) => `<div><i style="--c:${col}">${svg(ic, 2)}</i><span>${t}</span></div>`;
  openModal(`<div class="dialog"><h2 class="riso">How to play</h2><div class="how">
    ${row('thumb', 'var(--text)', '<b>Move:</b> put your thumb in the square under the arena. Your <b class="r">heart</b> copies it. Let go to pause.')}
    ${row('heart', 'var(--blood)', '<b>Dodge:</b> every hit costs HP. HP does not come back by itself: drink a <b>Heart Vial</b> or rest at a bonfire.')}
    ${row('sword', 'var(--gold)', '<b>Strike:</b> touch your <b class="g">weapon</b> when it appears. Spells appear as <b>sigils</b>: touch one to cast it.')}
    ${row('fireico', 'var(--ember)', '<b>Bonfires:</b> rest, level up with <b>souls</b>, change weapons and spells. If you fall, you rise at the last one you lit.')}
    ${row('soul', 'var(--text)', '<b>Souls:</b> won from every foe. Falling drops them where you fell. Win that fight to take them back.')}
    ${row('bag', 'var(--gold)', '<b>Merchants:</b> one in every chapter sells spells, weapons and vial shards.')}
  </div><button class="btn" data-a="close">Understood</button></div>`, true);
}
function openSettings() {
  const sw = (k, label, sub) => `<div class="set-row"><div>${label}${sub ? `<small>${sub}</small>` : ''}</div><button class="sw ${settings[k] ? 'on' : ''}" data-a="tog" data-k="${k}" aria-label="${label}"></button></div>`;
  openModal(`<div class="dialog"><h2 class="riso">Settings</h2><div class="set">
    ${sw('sound', 'Sound effects')}${sw('music', 'Music')}${sw('haptics', 'Vibration', 'Not every phone supports it')}${sw('shake', 'Screen shake')}
  </div>
  <div class="set-test"><small>TEST TOOLS</small><div class="row"><button class="btn ghost small" data-a="unlockall">Unlock all</button><button class="btn ghost small" data-a="resetall">Reset progress</button></div></div>
  <button class="btn" data-a="close">Done</button></div>`, true);
}
function unlockAll() {
  unlocks.chapter = FINAL_WORLD; unlocks.techs = Object.keys(TECHS); unlocks.skins = Object.keys(SKINS); unlocks.trails = Object.keys(TRAILS);
  unlocks.weapons = ['abyss']; unlocks.rush = true; unlocks.intro = true; saveUnlocks();
  const sv = run && !run.rush ? run : store.get('run', null);
  if (sv && sv.inv) { sv.inv.weapons = Object.keys(WEAPONS); sv.inv.spells = Object.keys(SPELLS); sv.souls += 200000; if (sv === run) saveRun(); else store.set('run', sv); }
  closeModal(); Snd.jackpot(); toast('Unlocked: every chapter, technique, heart, hit effect and the Boss Rush. Your character got every weapon and spell, and 200,000 souls.');
  if (!run && !G.showArena) showTitle(); else if (run && mapView.active) showMap();
}
function resetAll() {
  confirmBox('Reset progress?', 'This deletes your character, chapters, journey, unlocks and best result. Settings are kept. It <b class="r">cannot be undone</b>.', 'Reset', () => {
    ['run', 'unlocks', 'best', 'cleared', 'hints', 'howSeen'].forEach((k) => store.del(k)); location.reload();
  });
}
function openRunMenu() {
  sheetActs = [{ fn: () => { closeModal(); openSettings(); } }, { fn: () => { closeModal(); saveRun(); showTitle(); } }, { fn: () => confirmAbandon() }, { fn: closeModal }];
  openModal(`<div class="dialog"><h2 class="riso">Menu</h2>
    <button class="btn ghost" data-a="sheet" data-i="0">Settings</button>
    <button class="btn ghost" data-a="sheet" data-i="1">Save &amp; quit to title</button>
    <button class="btn ghost danger-btn" data-a="sheet" data-i="2">Abandon character</button>
    <button class="btn" data-a="sheet" data-i="3">Back</button></div>`, true);
}
function confirmAbandon() {
  const rush = run && run.rush;
  if (rush) return confirmBox('Leave the Boss Rush?', 'The rush ends here. Your character is not affected.', 'Leave', () => { run = null; R = null; showTitle(); });
  if (G.showArena && R && R.mode === 'boss') return confirmBox('Flee the fight?', 'You run back to the last bonfire you lit. Fleeing costs nothing, but the foe will be waiting.', 'Flee', () => { refreshStats(); run.at = run.lastFire || 0; saveRun(); R = null; showMap(); });
  confirmBox('Abandon character?', 'Your character, level, items and souls will be <b class="r">lost for good</b>. Opened chapters stay open.', 'Abandon', () => { store.del('run'); run = null; R = null; showTitle(); });
}

// =====================================================================
// action dispatch
// =====================================================================
const A = {
  continue: continueRun,
  newgame: () => askNewRun(),
  chapters: showChapters,
  chapter: (el) => { const n = +el.dataset.k; if (n > (unlocks.chapter || 1)) return; askTravel(n); },
  chlocked: () => deny('Bring down the king of the chapter before it to open this one.'),
  journeygo: () => { if (!run) return showTitle(); run.journey = unlocks.journey; run.won = false; enterChapter(1); refreshStats(); run.hp = stats.maxHP; run.vials = run.vialMax; saveRun(); showMap(); },
  rush: () => { run = null; showTitle(); rushIntro(); },
  rushlocked: () => deny('The Boss Rush opens once every king has fallen.'),
  rushfight: () => prepFight(rushCfg()),
  rushdrink: () => drinkVial(rushNext),
  rushquit: () => confirmAbandon(),
  title: () => { if (run && run.rush) run = null; showTitle(); },
  lore: () => showPages(LORE_INTRO, null, 'Close'),
  how: openHow, settings: openSettings, close: closeModal, runmenu: openRunMenu,
  unlockall: () => confirmBox('Unlock everything?', 'For testing: opens every chapter, technique, heart, hit effect and the Boss Rush, and gives your character every weapon, every spell and 200,000 souls.', 'Unlock all', unlockAll),
  resetall: resetAll,
  stab: (el) => { invTab = el.dataset.k; renderFire(); }, sitem: (el) => storageItem(el.dataset.k, el.dataset.i),
  enter: enterSelected,
  talk: (el) => talkTo(+el.dataset.k),
  npcfar: () => deny('Walk the road until you stand beside them.'),
  zoomin: () => { zoomAt(mapView.w / 2, mapView.h / 2, mapView.z * 1.4); Snd.select(); },
  zoomout: () => { zoomAt(mapView.w / 2, mapView.h / 2, mapView.z / 1.4); Snd.select(); },
  drink: () => drinkVial(() => { if (mapView.active) { const b = $('.vial-btn'); if (b) b.innerHTML = `${svg('vial', 1.8)} Vial ${run.vials}/${run.vialMax}`; const tb = $('.topbar'); if (tb) tb.outerHTML = topbar(); } }),
  prepgo: () => { const cfg = prepCfg; prepCfg = null; closeModal(); saveRun(); startLevel(cfg); },
  prepback: () => { prepCfg = null; closeModal(); },
  prepdrink: () => drinkVial(renderPrep),
  locked: (el) => deny(el.dataset.k === 'done' ? 'You have already been here.' : 'You cannot reach this spot yet. Follow the glowing path.'),
  sheet: (el) => { const a = sheetActs[+el.dataset.i]; if (!a) return; if (a.off) { deny(a.why || 'Not possible right now.'); return; } a.fn(); },
  collect: () => { Snd.buy(); const C = G.cash; if (C && C.journeyDone) showPages(LORE_ENDING, () => showEnd(true), 'Drink'); else if (C && C.worldDone) chapterChoice(); else showMap(); },
  tomap: () => showMap(),
  rise: () => { Snd.kindle(); showMap(); const n = run.map.nodes[run.at]; if (n && n.type === 'fire') setTimeout(() => { if (mapView.active && run && run.at === n.id && !modal.classList.contains('on') && !G.showArena) openFire(n.id); }, 350); },
  firerest: fireRest,
  firelevel: () => { lvlAdd = Object.fromEntries(STAT_KEYS.map((k) => [k, 0])); fireView = 'level'; renderFire(); },
  fireinv: () => { fireView = 'inv'; renderFire(); },
  fireback: () => { fireView = 'menu'; renderFire(); },
  fireexit: () => { closeFire(); renderNodePanel(); const tb = $('.topbar'); if (tb) tb.outerHTML = topbar(); const b = $('.vial-btn'); if (b) b.innerHTML = `${svg('vial', 1.8)} Vial ${run.vials}/${run.vialMax}`; },
  lvplus: (el) => { const k = el.dataset.k; lvlAdd[k]++; Snd.tick(); renderFire(); },
  lvminus: (el) => { const k = el.dataset.k; if (lvlAdd[k] > 0) lvlAdd[k]--; Snd.tick(); renderFire(); },
  lvok: lvlConfirm,
  mitem: (el) => merchItem(+el.dataset.i),
  leavemerch: () => { run.screen = 'map'; saveRun(); showMap(); },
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
  const el = e.target.closest('[data-a]'); if (!el || !app.contains(el) || el.disabled) return;
  Snd.init();
  const a = el.dataset.a;
  if (!['none', 'locked', 'zoomin', 'zoomout', 'lvplus', 'lvminus'].includes(a)) Snd.click();
  if (A[a]) A[a](el);
});

// =====================================================================
// boot
// =====================================================================
window.addEventListener('resize', () => { resize(); if (mapView.active) { mapView.w = 0; layoutMap(); } if (fireFx.active && fireView === 'menu') { const P = fireScreenPos(); fireFx.x = P.x; fireFx.y = P.y; renderFire(); } });
window.addEventListener('orientationchange', () => setTimeout(() => { resize(); if (mapView.active) { mapView.w = 0; layoutMap(); } }, 200));
resize();
showTitle();
let last = performance.now();
function frame(now) {
  let dt = (now - last) / 1000; last = now;
  if (!(dt > 0)) dt = 0; if (dt > .05) dt = .05;
  try { update(dt); draw(); if (mapView.active) drawMapFrame(); fireFrame(dt); } catch (err) { console.error(err); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
if ('serviceWorker' in navigator && /^https:$|^http:$/.test(location.protocol) && !TEST) {
  try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* not available here */ }
}
if (TEST) window.__nerve = { tick(dt) { update(dt); draw(); if (mapView.active) drawMapFrame(); fireFrame(dt || 0); }, get run() { return run; }, set run(v) { run = v; }, get R() { return R; }, G, H, W, ptr, box, bossA, PAT,
  get stats() { return stats; }, refreshStats, renderNodePanel, startLevel, newRun, showMap, enterNode, makeWorldMap, mapView, laserHits, inSafe, cage, spawnSword, settings, unlocks, landHit, pad, TECHS, rollPrize, onCatchEnd, BOSS_IMG, CATCH_GAMES, onLevelWon,
  levelCfg, levelD, levelHP, bossHP, bossDamage, soulsFor, fightExtras, rushStart, rushCfg, hazSpawn, prepFight, unlockAll, onMapTap, zoomAt, mapGraph, canVisit, openFire, onDeath, showMerchant, fireFx, enterChapter };
