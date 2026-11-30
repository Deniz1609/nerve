'use strict';
// =====================================================================
// SILENT PRAYER - v39: the vigil
//  - healing flasks lie in the arena during a fight, one for each flask you carry; touch one to drink it
//  - short tips the first time you see each screen on a new playthrough (tap to go on, or skip them all)
//  - every chapter's progress meter under its name; at 100 % a banner, then three diamonds to open
//  - the journey shows a crown on every chapter you have completed
//  - bonfires on the map: travel between the lit ones of a chapter, and kindle them with embers for more flasks
// =====================================================================

// ---------------------------------------------------------------- healing flasks in the fight
// Like the weapon: a flask appears somewhere safe and stays a few seconds. Each one you take is one of your flasks,
// so how many can appear is how many you carry. They come when you are hurt, never two at once.
function flaskTick(h) {
  if (!R || R.mode !== 'boss' || G.phase !== 'play' || !run || R.stand) return;
  if (R.flaskT == null) R.flaskT = 6;
  R.flaskT -= h;
  if (R.flaskT > 0 || W.swords.some((s) => s.kind === 'flask')) return;
  if ((run.vials || 0) <= 0 || run.hp >= stats.maxHP * .8) { R.flaskT = 1; return; }
  R.flaskT = 9;
  for (let i = 0; i < 40; i++) {
    const x = rand(12, 88), y = rand(14, 88);
    if (Math.hypot(x - H.x, y - H.y) < (i < 30 ? 22 : 12)) continue;
    if (W.swords.some((s) => Math.hypot(s.x - x, s.y - y) < 14)) continue;
    if (W.lasers.some((L) => !inSafe(L, x, y))) continue;
    if (W.haz.some((z) => hazCovers(z, x, y))) continue;
    W.swords.push({ x, y, t: 0, life: 6.5, kind: 'flask' }); Snd.fx('item', .35, 1.15); return;
  }
  R.flaskT = .6; // no safe spot right now: try again soon
}
function takeFlask(s) {
  if ((run.vials || 0) <= 0) return;
  run.vials--; const v = Math.round(stats.maxHP * (typeof vialHealFg === 'function' ? vialHealFg() : VIAL_HEAL));
  heal(v); Snd.vial(); buzz(15); R.flaskT = 7;
  pop(s.x, s.y - 4, '+' + fmt(v), '#ff8a7a', true); burstParts(s.x, s.y, 16, '#ff9a6a', 26, .5);
  pop(s.x, s.y + 5, tl('{0} left', run.vials), '#e6dccb');
}
function drawFlaskPickup(c, s, k) {
  const bob = Math.sin(G.time * 3 + s.x) * .8, pulse = 1 + Math.sin(G.time * 6) * .05;
  c.save(); c.translate(s.x, s.y + bob); c.scale(k * pulse, k * pulse);
  c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(0, 0, 1, 0, 0, 9); g.addColorStop(0, 'rgba(255,120,80,.45)'); g.addColorStop(1, 'rgba(255,120,80,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over';
  c.strokeStyle = 'rgba(255,150,110,.55)'; c.lineWidth = .3; c.beginPath(); c.arc(0, 0, 5.8 + Math.sin(G.time * 6) * .3, 0, TAU); c.stroke();
  if (!drawArt(c, 'w/flask', 0, 0, 13)) { c.fillStyle = '#c03a2a'; c.beginPath(); c.arc(0, 1.5, 3.2, 0, TAU); c.fill(); c.fillStyle = '#d9c9a8'; c.fillRect(-1, -3.5, 2, 3); }
  c.restore();
}
{ const _update = update; update = function (h) { _update(h); try { flaskTick(h); } catch (e) { /* never stops the fight */ } }; }

// ---------------------------------------------------------------- first-run tips
// A dark veil with a lit window around one thing at a time, and a card that says what it is. Each set shows once per
// playthrough (a new character starts with none seen); a tap goes on, Skip ends the set.
const TIPS = {
  fire: [
    ['#bfLv', 'Your <b>level</b>. Talk to the <b>Firekeeper</b> to raise it with souls.'],
    ['#bfSouls', 'Your <b>souls</b>. Foes leave them. If you die, they stay where you fell: win that fight to take them back.'],
    ['#bfFlask', 'Your <b>healing flasks</b>. In a fight they appear in the arena: touch one to drink it. Resting refills them.'],
    ['.npc[data-k="keeper"]', 'The <b>Firekeeper</b> levels you up.'],
    ['.npc[data-k="smith"]', 'The <b>Smith</b> reinforces and infuses your weapons.'],
    ['.npc[data-k="merchant"]', 'The <b>Merchant</b> sells spells, weapons and flask shards.'],
    ['.npc[data-k="crone"]', 'The <b>Old Mother</b> trades a king’s soul for its weapon.'],
    ['[data-a="firerest"]', '<b>Rest</b>: full health and full flasks. Every foe you beat since your last rest stays dead.'],
    ['[data-a="fireexit"]', '<b>Leave</b> to return to the road.'],
  ],
  map: [
    ['@next', 'Touch a <b>foe</b> on the road, then <b>Fight</b>. You walk there and the fight begins.'],
    ['@fire', 'A <b>bonfire</b>. Sit at it to rest. From a bonfire you can <b>travel</b> to any other lit one in this chapter.'],
    ['.ch-meter', 'How much of this chapter you have done. Beat <b>every foe</b>, side roads too, for a reward.'],
    ['.map-cog', 'The <b>menu</b>: settings, and saving and quitting.'],
  ],
  prep: [
    ['.pr-you', 'You: your <b>level</b> and your <b>health</b>.'],
    ['.pr-eq', 'Your <b>equipment</b>. Touch it to change weapon, shield and spells.'],
    ['.pr-flask', 'Drink a <b>healing flask</b> now, or keep it: in the fight, flasks appear in the arena.'],
    ['[data-a="prepgo"]', 'In the fight your thumb in the square moves your heart. <b>Dodge</b> everything, <b>touch your weapon</b> when it appears to strike.'],
  ],
};
function tipsShow(key) {
  if (!run || run.rush || !run.tips || run.tips[key] || document.querySelector('.vcoach')) return;
  const steps = TIPS[key].filter(([sel]) => tipRect(sel)); if (!steps.length) return;
  run.tips[key] = true; saveRun();
  const co = document.createElement('div'); co.className = 'vcoach';
  co.innerHTML = '<div class="vc-hole"></div><div class="vc-card"><p></p><div class="vc-foot"><small></small><button class="vc-skip">' + tl('Skip') + '</button></div></div>';
  app.appendChild(co); requestAnimationFrame(() => co.classList.add('on'));
  let i = 0;
  const end = () => { co.classList.remove('on'); setTimeout(() => co.remove(), 300); };
  const show = () => {
    while (i < steps.length && !tipRect(steps[i][0])) i++;
    if (i >= steps.length) { end(); return; }
    const r = tipRect(steps[i][0]), ar = app.getBoundingClientRect(), pad = 6;
    const x = r.left - ar.left - pad, y = r.top - ar.top - pad, w = r.width + pad * 2, hh = r.height + pad * 2;
    Object.assign(co.querySelector('.vc-hole').style, { left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px' });
    const card = co.querySelector('.vc-card'), below = y + hh / 2 < ar.height * .5;
    card.style.top = below ? Math.min(ar.height - 150, y + hh + 14) + 'px' : ''; card.style.bottom = below ? '' : Math.min(ar.height - 150, ar.height - y + 14) + 'px';
    card.querySelector('p').innerHTML = tl(steps[i][1]);
    card.querySelector('small').textContent = `${i + 1} / ${steps.length} · ${tl('Tap to continue')}`;
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
  };
  co.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); if (e.target.closest('.vc-skip')) { Snd.select(); end(); return; } Snd.select(); i++; show(); });
  co.addEventListener('pointerdown', (e) => e.stopPropagation());
  show();
}
function onScreen(n) { const V = mapView, x = V.ox + n.px * V.z, y = V.oy + n.py * V.z; return x > 30 && x < V.w - 30 && y > 60 && y < V.h - 30; }
function tipRect(sel) {
  if (sel[0] !== '@') { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return r.width && r.height ? r : null; }
  if (!mapView.active || !mapView.cv || !run || !run.map) return null;
  const V = mapView, g = mapGraph(), N = run.map.nodes;
  const n = sel === '@next' ? [...g.front].map((id) => N[id]).filter((q) => q.type === 'level' && canVisit(q.id, g)).sort((a, b) => b.py - a.py)[0]
    : N.filter((q) => q.type === 'fire' && onScreen(q)).sort((a, b) => Math.hypot(a.px - N[run.at].px, a.py - N[run.at].py) - Math.hypot(b.px - N[run.at].px, b.py - N[run.at].py))[0];
  if (!n) return null;
  const cr = V.cv.getBoundingClientRect(), sx = cr.left + V.ox + n.px * V.z, sy = cr.top + V.oy + n.py * V.z, rr = 30;
  if (sx < cr.left || sx > cr.right || sy < cr.top || sy > cr.bottom) return null;
  return { left: sx - rr, top: sy - rr, width: rr * 2, height: rr * 2 };
}
fireTutorial = function () { if (fireFx.active && fireView === 'menu') tipsShow('fire'); };
{ const _openFireV = openFire; openFire = function (...a) { const r = _openFireV.apply(this, a); setTimeout(fireTutorial, 750); return r; }; } // per playthrough now, not once ever
{ const _closeFire = closeFire; closeFire = function (...a) { document.querySelectorAll('.vcoach').forEach((e) => e.remove()); return _closeFire.apply(this, a); }; }
{ const _renderPrepV = renderPrep; renderPrep = function () { _renderPrepV(); setTimeout(() => { if (modal.querySelector('.dialog.prep')) tipsShow('prep'); }, 450); }; }
// a new character starts with every tip unseen; a save from before v39 has seen them all
{ const _newRunV = newRun; newRun = function (...a) { const r = _newRunV.apply(this, a); if (run) { run.tips = {}; saveRun(); } return r; }; }
function tipsMigrate() { if (run && !run.tips) run.tips = { fire: true, map: true, prep: true }; }

// ---------------------------------------------------------------- chapter progress, the 100 % banner, three diamonds
const CH_FOES = {};
function chapterFoes(w) { // the foes of a chapter, by their boss id (the map is the same every time it is made)
  if (!CH_FOES[w]) { const m = run && run.world === w && run.map ? run.map : makeWorldMap(w); CH_FOES[w] = [...new Set(m.nodes.filter((n) => n.type === 'level' && n.boss).map((n) => n.boss))]; }
  return CH_FOES[w];
}
function progOf(w) { run.prog = run.prog || {}; return run.prog[w] || (run.prog[w] = []); }
function chapterPct(w) { const all = chapterFoes(w), got = progOf(w).filter((b) => all.includes(b)).length; return all.length ? got / all.length : 0; }
function progMigrate() {
  if (!run || run.rush || run.prog) return;
  run.prog = {};
  if (run.map) { const p = progOf(run.world); for (const id of run.done || []) { const n = run.map.nodes[id]; if (n && n.type === 'level' && n.boss && !p.includes(n.boss)) p.push(n.boss); } }
  for (const w of run.cleared || []) { const p = progOf(w), k = WORLDS[w - 1] && WORLDS[w - 1].final; if (k && !p.includes(k)) p.push(k); }
}
const diaRar = (w) => { const b = clamp(Math.round(1 + w * .4), 2, 5); return [Math.max(1, b - 1), b, Math.min(5, b + 1)]; };
{ const _onLevelWonV = onLevelWon;
  onLevelWon = function () {
    const cfg = R && R.cfg, w = run.world;
    if (run && !run.rush && cfg && cfg.boss && !cfg.secret) {
      progMigrate(); const p = progOf(w), was = chapterPct(w);
      cfg._first = !p.includes(cfg.boss);
      if (cfg._first && chapterFoes(w).includes(cfg.boss)) { p.push(cfg.boss); if (was < 1 && chapterPct(w) >= 1 && !run.chDia) run.chDia = { w, rs: diaRar(w), open: [false, false, false], seen: false }; }
    }
    return _onLevelWonV.apply(this, arguments);
  }; }
function chMeterHTML() { const p = chapterPct(run.world), v = Math.round(p * 100); return `<div class="ch-meter ${v >= 100 ? 'full' : ''}"><span class="cm-bar"><i style="width:${v}%"></i></span><b>${v}%</b></div>`; }
function chDoneShow() {
  const D = run.chDia; if (!D || document.querySelector('.chdone')) return;
  const el = document.createElement('div'); el.className = 'chdone' + (D.seen ? ' quick' : '');
  const dias = D.rs.map((r, i) => `<button class="cd-dia ${D.open[i] ? 'open' : ''}" data-i="${i}" style="--d:${(.15 * i).toFixed(2)}s;--rc:${RHEX[r]}"><canvas data-prize="0"></canvas><small>${RAR[r]}</small></button>`).join('');
  el.innerHTML = `<div class="cd-glow"></div><div class="cd-band"><small>${tl('CHAPTER {0}', D.w)} · ${WORLDS[D.w - 1].name}</small><h2>${tl('100% Completed')}</h2></div>
    <div class="cd-dias">${dias}</div><p class="cd-hint">${tl('Touch a diamond to open it.')}</p><button class="btn cd-go">${tl('Continue')}</button>`;
  app.appendChild(el); paintCritters(el);
  if (!D.seen) { D.seen = true; saveRun(); Snd.victory(true); buzz([30, 40, 90]); }
  const sync = () => { const all = D.open.every(Boolean); el.classList.toggle('all', all); };
  sync();
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.cd-dia');
    if (b && !b.classList.contains('open')) {
      const i = +b.dataset.i, r = D.rs[i]; D.open[i] = true; b.classList.add('open');
      const prize = rollPrize(r);
      if (prize.kind === 'tech') { unlocks.techs.push(prize.id); saveUnlocks(); }
      else if (prize.kind === 'weapon' || prize.kind === 'spell' || prize.kind === 'shield') giveItem(prize.kind, prize.id);
      else if (prize.kind === 'souls') run.souls += prize.v;
      else unlock(prize.kind, prize.id);
      saveRun(); Snd.jackpot(); showGot(prize, r); sync(); return;
    }
    if (e.target.closest('.cd-go') && D.open.every(Boolean)) { Snd.select(); run.chDia = null; saveRun(); el.classList.add('out'); setTimeout(() => el.remove(), 500); if (mapView.active) refreshMapBits(); }
  });
}
// the journey: a crown on every completed chapter, and how far each one is
function decorateJourney() {
  if (!run || !run.prog) return;
  document.querySelectorAll('#fireov .ch-card[data-k]').forEach((c) => {
    const n = +c.dataset.k, p = Math.round(chapterPct(n) * 100); if (c.querySelector('.ch-pct')) return;
    const t = c.querySelector('.ch-txt'); if (t) t.insertAdjacentHTML('beforeend', `<span class="ch-pct ${p >= 100 ? 'full' : ''}"><i style="width:${p}%"></i></span>`);
    if (p >= 100) c.insertAdjacentHTML('beforeend', '<img class="ch-crown" src="art/ui/crown.webp" alt="" draggable="false">');
  });
}
{ const _renderFireV = renderFire; renderFire = function (...a) { const r = _renderFireV.apply(this, a); if (fireView === 'travel') { progMigrate(); decorateJourney(); } return r; }; }

// ---------------------------------------------------------------- bonfires on the map: travel and kindling
// Travel: standing at a bonfire, touch any other lit bonfire of this chapter to travel there through the fire. The
// road behind you is no longer lost for good: go back for the side roads and the foes you skipped.
// Kindling: a commander, a champion or a king leaves an ember the first time you beat it. Feed it to a bonfire
// (twice at most): each kindling gives one more flask every time you rest there.
const KINDLE_MAX = 2;
const kindleKey = (id) => run.world + ':' + id;
function kindleBonus(id) { return run && run.kindle && id != null ? run.kindle[kindleKey(id)] || 0 : 0; }
function atFire() { const n = run.map.nodes[run.at]; return n && n.type === 'fire' && (run.pos == null || run.pos === run.at); }
const litFire = (id) => { const n = run.map.nodes[id]; return n && n.type === 'fire' && (run.lit || []).includes(id); };
const emberIcon = (sz = 34) => `<span class="ember-ico" style="width:${sz}px;height:${sz}px">${svg('fireico', 1.5)}</span>`;
{ const _shrineSpoilsV = shrineSpoils;
  shrineSpoils = function (cfg) {
    const out = _shrineSpoilsV(cfg);
    if (!run.rush && cfg && cfg._first && !cfg.secret && (cfg.k >= 4 || cfg.champ)) {
      run.embers = (run.embers || 0) + 1;
      out.push({ html: `${emberIcon(34)}<span><small>${tl('FOR THE BONFIRES')}</small><b>${tl('Ember')}</b><i>${tl('Kindle a bonfire with it: one more flask each time you rest there.')}</i></span>` });
    }
    return out;
  }; }
{ const _fireRestV = fireRest;
  fireRest = function (...a) {
    const r = _fireRestV.apply(this, a), b = kindleBonus(run.at);
    if (b) { run.vials = run.vialMax + b; saveRun(); const vi = $('#fireov #bfFlask b'); if (vi) vi.textContent = run.vials; }
    return r;
  }; }
function kindleHere() {
  const id = run.at, k = kindleBonus(id);
  if (!atFire()) return;
  if (k >= KINDLE_MAX) return deny(tl('This bonfire burns as high as it can.'));
  if ((run.embers || 0) <= 0) return deny(tl('You have no ember. Commanders, champions and kings leave one the first time you beat them.'));
  run.embers--; run.kindle = run.kindle || {}; run.kindle[kindleKey(id)] = k + 1;
  run.vials = Math.min(run.vials + 1, run.vialMax + k + 1); saveRun();
  Snd.kindle(); buzz([20, 30, 60]); fireBurst(id, 'kin');
  toast(tl('The bonfire burns higher. {0}', `<b class="g">+1 ${tl('Healing Flask')}</b>`)); renderNodePanel();
}
function travelTo(id) {
  if (!atFire() || !litFire(id) || id === run.at || mapView.anim || mapView.warp) return;
  mapView.warp = true; Snd.fx('fog', .55, .7); Snd.kindle(); buzz([15, 30, 15]);
  fireBurst(run.at, 'out');
  setTimeout(() => {
    run.at = id; run.lastFire = id; run.pos = null; run.since = []; saveRun();
    const n = run.map.nodes[id]; focusMap(n.px, n.py); mapView.sel = id; mapView.warp = false;
    fireBurst(id, 'in'); renderNodePanel();
  }, 700);
}
function fireBurst(id, kind) { // a column of fire where the Soul leaves or arrives
  const n = run.map.nodes[id], V = mapView; if (!n || !V.cv) return;
  const cr = V.cv.getBoundingClientRect(), ar = app.getBoundingClientRect(), el = document.createElement('div');
  el.className = 'warpfx ' + kind; el.style.left = (cr.left - ar.left + V.ox + n.px * V.z) + 'px'; el.style.top = (cr.top - ar.top + V.oy + n.py * V.z) + 'px';
  el.innerHTML = '<i></i><b></b>'; app.appendChild(el); setTimeout(() => el.remove(), 1300);
}
{ const _renderNodePanelV = renderNodePanel;
  renderNodePanel = function () {
    const sel = mapView.sel, isFire = typeof sel === 'number' && run.map.nodes[sel] && run.map.nodes[sel].type === 'fire';
    if (!(isFire && litFire(sel) && sel !== run.at)) _renderNodePanelV(); // (the old panel cannot describe a bonfire behind you)
    const el = $('#nodepanel'); if (!el || !isFire) return;
    if (sel === run.at && atFire()) { // where you stand: rest, or kindle it
      const k = kindleBonus(sel), e = run.embers || 0, pips = Array.from({ length: KINDLE_MAX }, (_, i) => `<i class="${i < k ? 'on' : ''}"></i>`).join('');
      el.insertAdjacentHTML('beforeend', `<button class="btn ghost vkindle ${e > 0 && k < KINDLE_MAX ? '' : 'off'}" data-a="kindle">${emberIcon(22)}<span>${tl('Kindle')}<small>${tl('Embers: {0}', e)}</small></span><span class="kpips">${pips}</span></button>`);
      el.classList.add('np-two'); return;
    }
    if (litFire(sel) && sel !== run.at) { // another lit bonfire: travel there through the fire
      const ok = atFire();
      el.className = 'nodepanel np-in';
      el.innerHTML = `<span class="np-icon">${svg('fireico', 1.8)}</span><div class="np-txt"><span class="np-tag" style="--c:var(--ember)">${tl('LIT BONFIRE')}</span><div class="np-name">${tl('Bonfire')}${kindleBonus(sel) ? ` <small class="kl">${'✦'.repeat(kindleBonus(sel))}</small>` : ''}</div><div class="np-desc">${ok ? tl('Travel here through the fire.') : tl('Sit at a bonfire first. From there you can travel to any lit one.')}</div></div>${ok ? `<button class="btn" data-a="warp" data-k="${sel}">${tl('Travel')}</button>` : `<button class="btn ghost off" data-a="locked" data-k="far">${tl('Travel')}</button>`}`;
    }
  }; }
// a lit bonfire behind you can be touched on the map, so you can travel to it
{ const _onMapTapV = onMapTap;
  onMapTap = function (sx, sy) {
    if (mapView.anim || mapView.warp) return;
    const V = mapView, x = (sx - V.ox) / V.z, y = (sy - V.oy) / V.z, reach = 34 / V.z;
    let best = null, bd = reach;
    for (const n of run.map.nodes) { if (!litFire(n.id) || canVisit(n.id)) continue; const d = Math.hypot(n.px - x, n.py - y); if (d < bd) { bd = d; best = n.id; } }
    if (best != null) { // only when no reachable stop is nearer
      let near = Infinity; for (const n of run.map.nodes) if (canVisit(n.id)) near = Math.min(near, Math.hypot(n.px - x, n.py - y));
      if (bd < near) { Snd.select(); V.sel = best; renderNodePanel(); return; }
    }
    return _onMapTapV(sx, sy);
  }; }
// on the map: every lit bonfire you could travel to breathes, and a kindled one shows its embers
{ const _drawMapFrameV = drawMapFrame;
  drawMapFrame = function () {
    _drawMapFrameV();
    const V = mapView, cvs = V.cv; if (!cvs || !run || !run.map || V.anim || !V.active) return;
    const c = cvs.getContext('2d'), dpr = V.dpr, q = 1.15 / V.z, nodeR = clamp(Math.min(V.w, V.h) * .05, 14, 23), t = G.time, here = atFire();
    c.save(); c.setTransform(dpr * V.z, 0, 0, dpr * V.z, dpr * V.ox, dpr * V.oy);
    for (const n of run.map.nodes) {
      if (!litFire(n.id)) continue;
      c.save(); c.translate(n.px, n.py); c.scale(q, q);
      if (here && n.id !== run.at) { const k = (Math.sin(t * 2.6 + n.id) + 1) / 2; c.strokeStyle = `rgba(255,150,70,${(.25 + .35 * k).toFixed(3)})`; c.lineWidth = 1.6; c.setLineDash([3, 4]); c.lineDashOffset = -t * 8; c.beginPath(); c.arc(0, 0, nodeR + 5 + k * 2, 0, TAU); c.stroke(); c.setLineDash([]); }
      const kl = kindleBonus(n.id);
      for (let i = 0; i < kl; i++) { // beside the bonfire, clear of its name: one flame per kindling
        const x = nodeR + 12, y = (i - (kl - 1) / 2) * 20 - nodeR * .3, f = 1 + Math.sin(t * 9 + i * 2) * .12;
        c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(217,171,76,.8)'; c.lineWidth = 1.2; c.stroke();
        const gl = c.createRadialGradient(x, y, 0, x, y, 9); gl.addColorStop(0, 'rgba(255,170,80,.55)'); gl.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = gl; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill();
        c.fillStyle = '#ff8a2a'; c.beginPath(); c.moveTo(x, y - 7 * f); c.quadraticCurveTo(x + 5, y, x, y + 5); c.quadraticCurveTo(x - 5, y, x, y - 7 * f); c.fill();
        c.fillStyle = '#ffd27a'; c.beginPath(); c.moveTo(x, y - 3.5 * f); c.quadraticCurveTo(x + 2.6, y + 1.2, x, y + 4); c.quadraticCurveTo(x - 2.6, y + 1.2, x, y - 3.5 * f); c.fill();
      }
      c.restore();
    }
    c.restore();
  }; }
Object.assign(A, {
  kindle: () => kindleHere(),
  warp: (el) => travelTo(+el.dataset.k),
});

// ---------------------------------------------------------------- the map screen: the meter, the diamonds, the tips
{ const _showMapV = showMap;
  showMap = function (...a) {
    const r = _showMapV.apply(this, a);
    if (!run || run.rush || !mapView.active) return r;
    progMigrate(); tipsMigrate();
    const t = $('.map-title'); if (t && !t.querySelector('.ch-meter')) t.insertAdjacentHTML('beforeend', chMeterHTML());
    if (run.chDia) setTimeout(() => { if (mapView.active && !modal.classList.contains('on')) chDoneShow(); }, 600);
    else setTimeout(() => { if (mapView.active && !modal.classList.contains('on') && !mapView.anim) tipsShow('map'); }, 1100);
    return r;
  }; }
{ const _refreshMapBitsV = refreshMapBits; refreshMapBits = function (...a) { const r = _refreshMapBitsV.apply(this, a); const m = $('.map-title .ch-meter'); if (m && run) m.outerHTML = chMeterHTML(); return r; }; }

// ---------------------------------------------------------------- the look
{ const st = document.createElement('style'); st.textContent = `
.vcoach{position:absolute;inset:0;z-index:45;opacity:0;transition:opacity .3s}
.vcoach.on{opacity:1}
.vc-hole{position:absolute;border:1.5px solid rgba(233,207,134,.9);box-shadow:0 0 0 9999px rgba(4,3,2,.74),0 0 18px rgba(232,150,70,.55),inset 0 0 12px rgba(232,150,70,.3);transition:left .35s,top .35s,width .35s,height .35s;animation:vcPulse 1.6s ease-in-out infinite;pointer-events:none}
@keyframes vcPulse{50%{box-shadow:0 0 0 9999px rgba(4,3,2,.74),0 0 28px rgba(232,150,70,.85),inset 0 0 16px rgba(232,150,70,.45)}}
.vc-card{position:absolute;left:16px;right:16px;padding:14px 16px 10px;background:linear-gradient(180deg,#1c1510,#0d0a07);border:1px solid rgba(217,171,76,.45);border-left:3px solid #d9ab4c;box-shadow:0 10px 30px rgba(0,0,0,.6)}
.vc-card.in{animation:vcIn .3s ease-out}
@keyframes vcIn{from{opacity:0;transform:translateY(6px)}}
.vc-card p{margin:0 0 10px;font:400 16px/1.4 var(--body);color:#ece3d0}
.vc-card p b{color:#e9cf86}
.vc-foot{display:flex;align-items:center;justify-content:space-between;gap:10px}
.vc-foot small{font:600 10px var(--serif);letter-spacing:.2em;text-transform:uppercase;color:#a99878}
.vc-skip{background:none;border:1px solid rgba(217,171,76,.35);color:#d9c9a8;font:600 11px var(--serif);letter-spacing:.18em;text-transform:uppercase;padding:6px 12px}
.ch-meter{display:flex;align-items:center;gap:8px;margin-top:5px;pointer-events:none}
.ch-meter .cm-bar{position:relative;width:120px;height:5px;background:rgba(0,0,0,.55);border:1px solid rgba(217,171,76,.4);overflow:hidden}
.ch-meter .cm-bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#8a5a1c,#e9b44c);box-shadow:0 0 6px rgba(233,180,76,.7);transition:width .8s}
.ch-meter b{font:600 11px var(--serif);letter-spacing:.08em;color:#e9cf86;text-shadow:0 1px 2px #000}
.ch-meter.full .cm-bar{border-color:#f2d88e}
.chdone{position:absolute;inset:0;z-index:38;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px 16px;background:radial-gradient(ellipse at 50% 42%,rgba(40,26,10,.82),rgba(0,0,0,.94));animation:cdIn .6s ease-out both}
.chdone.out{animation:cdOut .5s ease-in both}
@keyframes cdIn{from{opacity:0}} @keyframes cdOut{to{opacity:0}}
.cd-glow{position:absolute;left:50%;top:34%;width:340px;height:340px;margin:-170px 0 0 -170px;background:radial-gradient(circle,rgba(255,200,110,.28),rgba(255,200,110,0) 65%);animation:cdGlow 2.4s ease-out both;pointer-events:none}
@keyframes cdGlow{0%{transform:scale(.3);opacity:0}30%{opacity:1}100%{transform:scale(1)}}
.cd-band{position:relative;align-self:stretch;margin:0 -16px;padding:18px 10px;text-align:center;background:linear-gradient(90deg,rgba(0,0,0,0),rgba(0,0,0,.75) 16%,rgba(0,0,0,.75) 84%,rgba(0,0,0,0))}
.cd-band::before,.cd-band::after{content:'';position:absolute;left:12%;right:12%;height:1px;background:linear-gradient(90deg,rgba(217,171,76,0),rgba(217,171,76,.6),rgba(217,171,76,0))}
.cd-band::before{top:6px}.cd-band::after{bottom:6px}
.cd-band small{display:block;font:600 11px var(--serif);letter-spacing:.3em;text-transform:uppercase;color:#b9aa8c;animation:fade 1s .2s backwards}
.cd-band h2{margin:6px 0 0;font:400 clamp(28px,8.4vw,38px)/1.05 var(--roman,var(--serif));letter-spacing:.14em;text-transform:uppercase;color:#f2d88e;text-shadow:0 0 16px rgba(255,210,120,.7),0 0 46px rgba(220,150,40,.45),0 2px 3px #000;animation:vqTxt 1.8s cubic-bezier(.2,.7,.25,1) both}
.chdone.quick .cd-band h2,.chdone.quick .cd-glow{animation-duration:.01s}
.cd-dias{display:flex;gap:14px;justify-content:center}
.cd-dia{position:relative;width:88px;height:108px;display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;padding:0;opacity:0;animation:cdDia .7s cubic-bezier(.2,.8,.3,1.2) both;animation-delay:calc(1.8s + var(--d))}
.chdone.quick .cd-dia{animation-delay:var(--d);animation-duration:.3s}
@keyframes cdDia{from{opacity:0;transform:translateY(30px) scale(.6)}to{opacity:1;transform:none}}
.cd-dia canvas{width:84px;height:84px;filter:drop-shadow(0 0 10px var(--rc))}
.cd-dia small{font:600 10px var(--serif);letter-spacing:.16em;text-transform:uppercase;color:var(--rc)}
.cd-dia::after{content:'';position:absolute;left:50%;top:42px;width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;border:1px solid var(--rc);opacity:.5;animation:cdRing 1.8s ease-out infinite}
@keyframes cdRing{from{transform:scale(.6);opacity:.7}to{transform:scale(1.3);opacity:0}}
.cd-dia.open{opacity:.3!important;animation:none;filter:grayscale(1)}
.cd-dia.open::after{display:none}
.cd-hint{margin:0;font:italic 15px var(--body);color:#c9b998;animation:fade 1s 2.2s backwards}
.chdone.quick .cd-hint{animation-delay:0s}
.cd-go{min-width:200px;opacity:.35;pointer-events:none}
.chdone.all .cd-go{opacity:1;pointer-events:auto}
.chdone.all .cd-hint{visibility:hidden}
.ch-card{position:relative}
.ch-crown{position:absolute;right:6px;top:4px;width:44px;height:44px;object-fit:contain;filter:drop-shadow(0 0 6px rgba(233,180,76,.7)) drop-shadow(0 2px 2px #000);pointer-events:none}
.ch-pct{display:block;margin-top:5px;height:3px;width:86%;background:rgba(0,0,0,.5);overflow:hidden}
.ch-pct i{display:block;height:100%;background:linear-gradient(90deg,#8a5a1c,#e9b44c)}
.ember-ico{display:inline-grid;place-items:center;flex-shrink:0;border-radius:50%;background:radial-gradient(circle at 50% 60%,rgba(255,170,70,.55),rgba(120,40,10,.5) 55%,rgba(0,0,0,.3));color:#ffd08a;box-shadow:0 0 10px rgba(255,140,50,.45)}
.ember-ico svg{width:62%;height:62%}
.nodepanel.np-two{gap:8px}
.nodepanel .btn.vkindle{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:6px 10px;min-height:54px}
.btn.vkindle span{display:flex;flex-direction:column;align-items:flex-start;font:600 12px var(--serif);letter-spacing:.1em}
.btn.vkindle small{font:500 11px var(--body);letter-spacing:0;color:#a99878;text-transform:none}
.btn.vkindle .kpips{flex-direction:row;gap:3px}
.kpips i{width:7px;height:7px;transform:rotate(45deg);border:1px solid #d9ab4c}
.kpips i.on{background:#ffb24a;box-shadow:0 0 6px #ff9a3a}
.np-name .kl{color:#ffb24a;font-size:12px;letter-spacing:.1em}
.warpfx{position:absolute;z-index:30;width:0;height:0;pointer-events:none}
.warpfx i{position:absolute;left:-26px;bottom:-14px;width:52px;height:150px;background:radial-gradient(ellipse at 50% 100%,rgba(255,240,200,.95),rgba(255,150,60,.75) 25%,rgba(200,70,20,.4) 55%,rgba(0,0,0,0) 75%);filter:blur(1px);transform-origin:50% 100%;animation:wpCol 1.2s ease-out both}
.warpfx b{position:absolute;left:-40px;top:-40px;width:80px;height:80px;border-radius:50%;background:radial-gradient(circle,rgba(255,230,180,.9),rgba(255,140,50,0) 70%);animation:wpFlash .9s ease-out both}
.warpfx.kin i{height:110px;animation-duration:1s}
@keyframes wpCol{0%{transform:scaleY(.1);opacity:0}25%{transform:scaleY(1);opacity:1}100%{transform:scaleY(1.15);opacity:0}}
@keyframes wpFlash{0%{transform:scale(.2);opacity:0}30%{opacity:1}100%{transform:scale(1.6);opacity:0}}
`; document.head.appendChild(st); }

// ---------------------------------------------------------------- German
if (typeof LANG !== 'undefined' && LANG === 'de') Object.assign(DE, {
  '{0} left': 'noch {0}', 'Skip': 'Überspringen', 'Tap to continue': 'Tippen zum Fortfahren',
  'Your <b>level</b>. Talk to the <b>Firekeeper</b> to raise it with souls.': 'Deine <b>Stufe</b>. Die <b>Feuerhüterin</b> erhöht sie gegen Seelen.',
  'Your <b>souls</b>. Foes leave them. If you die, they stay where you fell: win that fight to take them back.': 'Deine <b>Seelen</b>. Feinde lassen sie zurück. Stirbst du, bleiben sie, wo du gefallen bist: gewinn diesen Kampf, um sie zurückzuholen.',
  'Your <b>healing flasks</b>. In a fight they appear in the arena: touch one to drink it. Resting refills them.': 'Deine <b>Heilphiolen</b>. Im Kampf erscheinen sie in der Arena: berühr eine, um sie zu trinken. Rasten füllt sie wieder auf.',
  'The <b>Firekeeper</b> levels you up.': 'Die <b>Feuerhüterin</b> lässt dich aufsteigen.',
  'The <b>Smith</b> reinforces and infuses your weapons.': 'Der <b>Schmied</b> verstärkt und veredelt deine Waffen.',
  'The <b>Merchant</b> sells spells, weapons and flask shards.': 'Der <b>Händler</b> verkauft Zauber, Waffen und Phiolensplitter.',
  'The <b>Old Mother</b> trades a king’s soul for its weapon.': 'Die <b>Alte Mutter</b> tauscht die Seele eines Königs gegen seine Waffe.',
  '<b>Rest</b>: full health and full flasks. Every foe you beat since your last rest stays dead.': '<b>Rasten</b>: volle Gesundheit und volle Phiolen. Jeder Feind, den du seit der letzten Rast besiegt hast, bleibt tot.',
  '<b>Leave</b> to return to the road.': '<b>Gehen</b>, um auf die Straße zurückzukehren.',
  'Touch a <b>foe</b> on the road, then <b>Fight</b>. You walk there and the fight begins.': 'Berühr einen <b>Feind</b> auf der Straße, dann <b>Kämpfen</b>. Du gehst hin und der Kampf beginnt.',
  'A <b>bonfire</b>. Sit at it to rest. From a bonfire you can <b>travel</b> to any other lit one in this chapter.': 'Ein <b>Leuchtfeuer</b>. Setz dich, um zu rasten. Von einem Leuchtfeuer aus kannst du zu jedem anderen entzündeten in diesem Kapitel <b>reisen</b>.',
  'How much of this chapter you have done. Beat <b>every foe</b>, side roads too, for a reward.': 'Wie viel du von diesem Kapitel geschafft hast. Besiege <b>jeden Feind</b>, auch auf den Nebenwegen, für eine Belohnung.',
  'The <b>menu</b>: settings, and saving and quitting.': 'Das <b>Menü</b>: Einstellungen, Speichern und Beenden.',
  'You: your <b>level</b> and your <b>health</b>.': 'Du: deine <b>Stufe</b> und deine <b>Gesundheit</b>.',
  'Your <b>equipment</b>. Touch it to change weapon, shield and spells.': 'Deine <b>Ausrüstung</b>. Berühr sie, um Waffe, Schild und Zauber zu wechseln.',
  'Drink a <b>healing flask</b> now, or keep it: in the fight, flasks appear in the arena.': 'Trink jetzt eine <b>Heilphiole</b> oder heb sie auf: im Kampf erscheinen Phiolen in der Arena.',
  'In the fight your thumb in the square moves your heart. <b>Dodge</b> everything, <b>touch your weapon</b> when it appears to strike.': 'Im Kampf bewegt dein Daumen im Quadrat dein Herz. <b>Weich</b> allem aus und <b>berühr deine Waffe</b>, wenn sie erscheint, um zuzuschlagen.',
  '100% Completed': '100 % abgeschlossen', 'Touch a diamond to open it.': 'Berühr einen Diamanten, um ihn zu öffnen.',
  'FOR THE BONFIRES': 'FÜR DIE LEUCHTFEUER', 'Ember': 'Glut', 'Kindle a bonfire with it: one more flask each time you rest there.': 'Entfache damit ein Leuchtfeuer: eine Phiole mehr bei jeder Rast dort.',
  'This bonfire burns as high as it can.': 'Dieses Leuchtfeuer brennt so hoch es kann.',
  'You have no ember. Commanders, champions and kings leave one the first time you beat them.': 'Du hast keine Glut. Heerführer, Champions und Könige hinterlassen eine, wenn du sie zum ersten Mal besiegst.',
  'The bonfire burns higher. {0}': 'Das Leuchtfeuer brennt höher. {0}', 'Healing Flask': 'Heilphiole', 'Kindle': 'Entfachen', 'Embers: {0}': 'Glut: {0}',
  'LIT BONFIRE': 'ENTZÜNDETES LEUCHTFEUER', 'Bonfire': 'Leuchtfeuer', 'Travel here through the fire.': 'Reise durch das Feuer hierher.',
  'Sit at a bonfire first. From there you can travel to any lit one.': 'Setz dich zuerst an ein Leuchtfeuer. Von dort kannst du zu jedem entzündeten reisen.',
  'Travel': 'Reisen', 'Equipment': 'Ausrüstung', 'Music volume': 'Musiklautstärke', 'Sound effects volume': 'Lautstärke der Geräusche',
});
