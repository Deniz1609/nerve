'use strict';
// =====================================================================
// SILENT PRAYER v56 - the parry, and the user's list of 1.12:
//  - PARRY: the Ash Hound, the Grave Knight and Moth to the Flame can be parried. Move INTO the foe the moment its
//    strike reaches you (a fresh move toward it, not a long run). A parry throws it back; the third kills it and
//    the riposte strikes the boss. The first boss fight after this update teaches it (time slows on the lunge).
//  - removed: Phantom Blades, The Pack, Pursuing Shade, Toppling Graves, the Inkling, the Wake Mourner, Moth Vigil
//  - Bone Archer: painted in detail, aims where you are going and locks later
//  - Knot Hangman: ends with four ropes thrown at once in a fan
//  - Purse Strider throws more coins; Quarry Hand tracks closely and only stops at the last moment
//  - Barrage: the open lane of each wave is one lane from the last open lane of the same direction
//  - Spike Rams: the rolling cascade leaves time to step through; a double ram never closes the last way out
//  - Walls run 10 s longer; The Orrery reworked; Penitent Flagstones burn with real fire; Masquerade painted anew
// =====================================================================

// ---------------------------------------------------------------- removed attacks, minions and the Moth Vigil
REMOVED_PAT.push('phantom', 'howl', 'echo', 'graves');
ALL_PATTERNS.splice(0, ALL_PATTERNS.length, ...ALL_PATTERNS.filter((k) => !REMOVED_PAT.includes(k)));
(() => {
  const FILL = ['arrows', 'aimed', 'sleet', 'burst', 'spiral', 'iris', 'chase'].filter((k) => PAT[k] && !REMOVED_PAT.includes(k));
  for (const id in BOSSES) {
    const B = BOSSES[id]; if (!B.pool || B.pool === ALL_PATTERNS) continue;
    B.pool = B.pool.filter((k) => !REMOVED_PAT.includes(k));
    const real = new Set(B.pool.filter((k) => k !== 'mobs' && k !== 'minions' && k !== 'lasers'));
    for (const k of FILL) { if (real.size >= 5) break; if (!real.has(k)) { real.add(k); B.pool.push(k); } }
  }
})();
for (const k of ['ink', 'hood']) delete MOBS[k];
MOB_KINDS.forEach((l) => { for (const k of ['ink', 'hood']) { const i = l.indexOf(k); if (i >= 0) l.splice(i, 1); } if (l.length < 2) l.unshift(l.includes('orb') ? 'purse' : 'orb'); });
REMOVED_HAZ.push('vigil'); delete HAZARDS.vigil;

// ---------------------------------------------------------------- the parry
const PY = { t: 0, hist: [], moveT: -9, fx: [], MIN: 32, FRESH: .42 };
function pyTrack(h) { // when did the current move start? (standing still, or a sharp turn, starts a new one)
  PY.t += h;
  const sp = Math.hypot(H.vx, H.vy);
  PY.hist.push({ t: PY.t, vx: H.vx, vy: H.vy, sp }); while (PY.hist.length && PY.t - PY.hist[0].t > .5) PY.hist.shift();
  const old = PY.hist.find((o) => PY.t - o.t <= .12);
  if (sp < 20) PY.moveT = PY.t;
  else if (old && old.sp > 20 && (old.vx * H.vx + old.vy * H.vy) / (old.sp * sp) < .5) PY.moveT = PY.t;
}
function pyToward(fx, fy) { // a fresh move into the foe
  const dx = fx - H.x, dy = fy - H.y, d = Math.hypot(dx, dy) || 1, sp = Math.hypot(H.vx, H.vy), along = (H.vx * dx + H.vy * dy) / d;
  return along > PY.MIN && along > sp * .6 && PY.t - PY.moveT < PY.FRESH;
}
function pyFx(x, y, kill) {
  Snd.fx('parry', kill ? 1 : .85, kill ? .75 : 1.05); if (kill) Snd.fx('hit-crush2', .5, 1.2);
  burstParts(x, y, kill ? 24 : 14, '#fff2c8', kill ? 44 : 32, kill ? .55 : .4, kill ? 1.3 : 1);
  G.hitstop = Math.max(G.hitstop || 0, kill ? .13 : .085); G.shake = Math.max(G.shake, kill ? .6 : .35); buzz(kill ? 40 : 22);
  H.inv = Math.max(H.inv, .45);
  pop(x, y - 6, tl(kill ? 'RIPOSTE' : 'PARRY'), '#ffe6a0', true);
  PY.fx.push({ x: (x + H.x) / 2, y: (y + H.y) / 2, t: 0, kill });
}
// a parried foe: thrown back, or on the third parry slain, and the riposte strikes the boss
function pyLand(z, fx, fy, hit) {
  z.parries = (z.parries || 0) + 1;
  const kill = z.parries >= 3;
  pyFx(fx, fy, kill);
  if (R && R.lesson && z.lesson) { R.lesson.n = z.parries; lessonCount(); }
  if (kill) { if (R && R.boss && G.phase === 'play' && !(R.lesson && z.lesson && !R.lesson.hitBoss)) bossHit(swordDamage() * 2.5, '#ffe6a0'); }
  hit(kill);
  return kill;
}
function pyPips(c, z, x, y, a) { // three studs over a foe: how many parries it has taken
  if (!z.parries && !z.lesson) return;
  c.save(); c.globalAlpha = a;
  for (let i = 0; i < 3; i++) { const px = x + (i - 1) * 3.4, on = i < (z.parries || 0);
    c.fillStyle = on ? '#ffd870' : 'rgba(20,14,10,.75)'; c.strokeStyle = on ? '#fff6d8' : 'rgba(255,220,150,.55)'; c.lineWidth = .35;
    c.beginPath(); c.moveTo(px, y - 1.5); c.lineTo(px + 1.2, y); c.lineTo(px, y + 1.5); c.lineTo(px - 1.2, y); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
}
function pyWrap(o, near, onHit) { // patch strike() while the foe updates, so a hit taken while moving into it is a parry
  const _u = o.upd;
  o.upd = function (z, h) {
    if (z.dead) return false;
    const n = near(z, true);
    if (n && pyToward(n.x, n.y)) { pyLand(z, n.x, n.y, (kill) => onHit(z, kill)); return false; }
    const s0 = strike;
    strike = function () { const m = near(z, false); if (m && pyToward(m.x, m.y)) { pyLand(z, m.x, m.y, (kill) => onHit(z, kill)); return false; } return s0(); };
    try { return _u.call(this, z, h); } finally { strike = s0; }
  };
}
// the Ash Hound: parried during its lunge
pyWrap(MOB.hound, (z, pre) => {
  if (z.ph !== 'dash') return null;
  const d = Math.hypot(H.x - z.x, H.y - z.y);
  return d < (pre ? 9 : 7) + hitR() * .4 ? { x: z.x, y: z.y } : null;
}, (z, kill) => {
  const ca = Math.cos(z.ang), sa = Math.sin(z.ang);
  z.kvx = -ca * 26; z.kvy = -sa * 26;
  if (kill) { z.ph = 'gone'; z.t1 = z.t; z.life = z.t + .45; z.n = z.i + 1; burstParts(z.x, z.y, 18, '#5a4e46', 30, .6); }
  else { z.ph = 'rest'; z.t1 = z.t + .45; z.life += .65; }
});
// the Grave Knight: parried while its sword sweeps through you
pyWrap(MOB.knight, (z, pre) => {
  if (z.ph !== 'swing' || z.t - z.t1 >= .2) return null;
  const cy = z.y - 3, dx = H.x - z.x, dy = H.y - cy, dd = Math.hypot(dx, dy), da = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - z.lock), Math.cos(Math.atan2(dy, dx) - z.lock)));
  return dd < MOB.knight.R + hitR() * .3 + (pre ? 3 : 1) && da < MOB.knight.HALF + (pre ? .15 : .05) ? { x: z.x, y: cy } : null;
}, (z, kill) => {
  z.kvx = -Math.cos(z.lock) * 18; z.kvy = -Math.sin(z.lock) * 18;
  if (kill) { z.ph = 'gone'; z.t1 = z.t; z.life = z.t + .45; z.n = z.i + 1; burstParts(z.x, z.y - 3, 20, '#8a8c94', 36, .6); }
  else { z.ph = 'recover'; z.t1 = z.t + .5; z.life += .75; }
});
// Moth to the Flame: parried when its body reaches you in a dash (its burning trail can't be parried)
pyWrap(DN.moth, (z, pre) => {
  if (z.ph !== 'dash') return null;
  const d = Math.hypot(H.x - z.x, H.y - z.y);
  return d < (pre ? 7 : 5) + hitR() * .55 ? { x: z.x, y: z.y } : null;
}, (z, kill) => {
  z.trail.length = 0;
  if (kill) { z.dead = true; burstParts(z.x, z.y, 22, '#ffb3d2', 40, .6); dnEnd(z); return; }
  z.kvx = -Math.cos(z.an) * 95; z.kvy = -Math.sin(z.an) * 95; z.k++; z.ph = 'rest'; z.ft = -.5; // v57: thrown well back, so its next dash comes from a distance
});
// knock-back drift, and the studs over each foe
for (const [o, dy] of [[MOB.hound, -15], [MOB.knight, -19], [DN.moth, -8]]) {
  const _u = o.upd, _d = o.draw;
  o.upd = function (z, h) { if (z.kvx) { z.x = clamp(z.x + z.kvx * h, 5, 95); z.y = clamp(z.y + z.kvy * h, 7, 95); z.kvx *= Math.pow(.02, h); z.kvy *= Math.pow(.02, h); if (Math.abs(z.kvx) + Math.abs(z.kvy) < .5) z.kvx = z.kvy = 0; } return _u.call(this, z, h); };
  o.draw = function (c, z, a) { if (z.dead) return; _d.call(this, c, z, a); if (z.ph !== 'gone') pyPips(c, z, z.x, z.y + dy, a); };
}

// ---------------------------------------------------------------- the lesson: the first boss fight teaches the parry
function lessonWanted() { return run && !run.rush && !(typeof PRC !== 'undefined' && PRC.active) && run.tips && !run.tips.parry && R && R.boss && R.mode === 'boss' && !(R.cfg && R.cfg.practice); }
function lessonStart() {
  R.lesson = { n: 0, miss: 0, wait: .9, slow: false, hitBoss: true };
  const el = document.createElement('div'); el.className = 'pylesson';
  el.innerHTML = `<div><small>${tl('NEW: PARRY')}</small><b>${tl('Its lunge always finds you. When the hound flashes blue, flick INTO it.')}</b><span class="pyl-n"></span></div><button class="btn ghost small" data-a="pyskip">${tl('Skip')}</button>`;
  app.appendChild(el); R.lesson.el = el; lessonCount();
}
function lessonCount() { const L = R && R.lesson; if (!L || !L.el) return; const s = L.el.querySelector('.pyl-n'); if (s) s.textContent = tl('Parries {0} / 3', L.n); }
function lessonEnd(skipped) {
  const L = R && R.lesson; if (!L) return;
  run.tips.parry = true; saveRun();
  for (const z of W.haz) if (z.lesson && z.ph !== 'gone') { z.ph = 'gone'; z.t1 = z.t; z.life = z.t + .45; }
  const el = L.el;
  if (el) { if (!skipped) { el.querySelector('b').textContent = tl('Three parries and it falls. Whatever flashes blue must be parried: hounds, knights and moths.'); el.querySelector('.pyl-n').textContent = ''; const bt = el.querySelector('button'); if (bt) bt.remove(); }
    setTimeout(() => el.remove(), skipped ? 0 : 2600); }
  R.lesson = null; R.main.gap = Math.max(R.main.gap > 50 ? 0 : R.main.gap, 1.4); R.hazT = Math.max(3, R.hazIv || 5); R.swordT = 2.2; if (R.side) R.side.gap = 2;
}
function lessonTick(h) {
  const L = R.lesson;
  R.main.gap = 99; R.hazT = 99; R.swordT = 1e9; if (R.side) R.side.gap = 99;
  const hd = W.haz.find((z) => z.lesson);
  if (!hd) {
    if (L.n >= 3) { lessonEnd(false); return; }
    if ((L.wait -= h) <= 0) { MOB.hound.spawn(Math.min(R.d, 4.4)); const z = W.haz[W.haz.length - 1]; z.lesson = true; z.n = 99; z.life = 999; z.parries = L.n; announce(MOBS.hound.name); }
    return;
  }
  if (hd.ph === 'gone' && L.n >= 3 && !L.done) { L.done = true; L.wait = .5; }
  const e = hd.t - hd.t1, now = (hd.ph === 'aim' && e > hd.warnT - .32) || hd.ph === 'dash';
  if (now !== L.slow) { L.slow = now; const b = L.el && L.el.querySelector('b'); if (b) b.textContent = tl(now ? 'Now! Flick into it!' : 'Its lunge always finds you. When the hound flashes blue, flick INTO it.'); if (L.el) L.el.classList.toggle('now', now); }
}
{ const _beginPlayP = beginPlay; beginPlay = function (resume) { _beginPlayP(resume); if (!resume && R && !R.lesson && lessonWanted()) lessonStart(); }; }
{ const _hurtP = hurt; hurt = function (...a) {
    if (!(R && R.lesson)) return _hurtP.apply(this, a);
    if (H.inv > 0 || G.phase !== 'play') return false;
    R.lesson.miss++; H.inv = .9; Snd.fx('hurt1', .45); buzz(25); G.flash = Math.max(G.flash || 0, .2); pop(H.x, H.y - 6, tl('HIT'), '#ff6a5a', true);
    return false;
  }; }
{ const _leaveP = typeof leaveArena === 'function' ? leaveArena : null;
  if (_leaveP) leaveArena = function (...a) { document.querySelectorAll('.pylesson').forEach((e) => e.remove()); return _leaveP.apply(this, a); }; }
Object.assign(A, { pyskip: () => { Snd.select(); lessonEnd(true); } });

// ---------------------------------------------------------------- the frame: slow time on the lesson's lunge, track the Soul
{ const _updateP = update;
  update = function (h) {
    const slow = R && R.lesson && R.lesson.slow && G.phase === 'play';
    _updateP(slow ? h * .35 : h);
    if (!R || G.phase !== 'play') return;
    pyTrack(slow ? h * .35 : h);
    for (const f of PY.fx) f.t += h; while (PY.fx.length && PY.fx[0].t > .5) PY.fx.shift();
    for (const z of W.haz) if (z.kind === 'gates' && !z.v56) wallsLonger(z);
    if (R.lesson) lessonTick(h);
  }; }
{ const _drawHazP = drawHaz;
  drawHaz = function (c) {
    _drawHazP(c);
    if (!R) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const f of PY.fx) { const k = clamp(f.t / .5, 0, 1), r = 3 + k * (f.kill ? 22 : 14);
      c.globalAlpha = 1 - k; c.strokeStyle = '#fff2c8'; c.lineWidth = (f.kill ? 2.2 : 1.4) * (1 - k) + .2; c.beginPath(); c.arc(f.x, f.y, r, 0, TAU); c.stroke();
      c.strokeStyle = '#ffc860'; c.lineWidth = .5; for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + f.x; c.beginPath(); c.moveTo(f.x + Math.cos(an) * r * .5, f.y + Math.sin(an) * r * .5); c.lineTo(f.x + Math.cos(an) * r * 1.1, f.y + Math.sin(an) * r * 1.1); c.stroke(); } }
    c.restore();
    const L = R.lesson, hd = L && L.slow && W.haz.find((z) => z.lesson);
    if (hd) { // a gold arrow from the Soul into the hound: this way, now
      const an = Math.atan2(hd.y - H.y, hd.x - H.x), pul = .6 + .4 * Math.sin(G.time * 18);
      c.save(); c.translate(H.x, H.y); c.rotate(an); c.globalAlpha = pul; c.fillStyle = '#8fd0ff'; c.strokeStyle = '#0a2238'; c.lineWidth = .4;
      c.beginPath(); c.moveTo(5, -1); c.lineTo(11, -1); c.lineTo(11, -3); c.lineTo(15.5, 0); c.lineTo(11, 3); c.lineTo(11, 1); c.lineTo(5, 1); c.closePath(); c.fill(); c.stroke(); c.restore();
    }
  }; }

// ---------------------------------------------------------------- Walls: 10 s longer
function wallsLonger(z) {
  z.v56 = true;
  const extra = Math.ceil(10 * z.sp / z.spacing), lo = z.gh / 2 + 5, hi = 100 - z.gh / 2 - 5;
  let g = z.cols[z.cols.length - 1].g, s = Math.random() < .5 ? 1 : -1;
  for (let i = 0; i < extra; i++) { const step = rand(6, Math.min(18, z.spacing * .7)); if (g + s * step < lo || g + s * step > hi) s = -s; g = clamp(g + s * step, lo, hi); if (Math.random() < .35) s = -s; z.cols.push({ g, passed: false }); }
  z.life += extra * z.spacing / z.sp;
}

// ---------------------------------------------------------------- Barrage: each direction's open lane moves one lane at a time
SET.barrage.spawn = function (d) {
  const n = d < 3 ? 5 : d < 5 ? 6 : 7, warn = twarn(.95), sp = Math.min((100 + d * 8) * (R.speedK || 1), 240), step = Math.max(warn * .7, 110 / sp), L = 7, lw = 100 / L, waves = [];
  const gap = { h: clamp(Math.round(H.y / lw - .5), 0, L - 1), v: clamp(Math.round(H.x / lw - .5), 0, L - 1) }, seen = {};
  const dir = Math.random() < .5 ? 0 : 1;
  for (let i = 0; i < n; i++) {
    const vert = d >= 3.4 && i % 2 === 1, key = vert ? 'v' : 'h';
    if (seen[key] || key === 'v') { const o = gap[key] === 0 ? 1 : gap[key] === L - 1 ? -1 : pick([-1, 1]); gap[key] = clamp(gap[key] + o, 0, L - 1); } // v56: one lane from the last open lane of the same direction (it used to jump up to two lanes from a lane running the other way)
    seen[key] = true;
    const g2 = d < 2.8 ? clamp(gap[key] + (gap[key] === L - 1 ? -1 : 1), 0, L - 1) : -1;
    waves.push({ t0: i * step, vert, dir: (dir + i) % 2, gap: gap[key], g2, shot: false, pj: [] });
  }
  newHaz('barrage', n * step + warn + 100 / sp + .5, { waves, warnT: warn, sp, L, img: 'pj/' + pjFor(run.world) });
  Snd.fx('bowshot', .45, .8);
};

// ---------------------------------------------------------------- Spike Rams: always a way out
SET.spikes.spawn = function (d) {
  const S = SET.spikes, vert = d >= 2.6 && Math.random() < .5, warn = twarn(1), beat = clamp(.98 - (d - 2) * .06, .78, .98); // v56: rams never closer than .78 s (was .66)
  const cascade = d >= 3.6 && Math.random() < .25, rams = [];
  if (cascade) { // the wave rolls toward you; each lane fires only once its neighbour has burned out and you can step back
    const q = vert ? H.x : H.y, down = q > 50, side = Math.random() < .5 ? 0 : 1, gapT = Math.max(beat * .6, S.SH + S.HOLD + .38);
    for (let i = 0; i < 5; i++) rams.push({ t0: .5 + i * gapT, lane: down ? i : 4 - i, side });
    rams.push({ t0: .5 + 4 * gapT + beat, lane: null, side: 1 - side });
  } else {
    const n = d < 3 ? 4 : d < 4.6 ? 5 : 6;
    for (let i = 0; i < n; i++) rams.push({ t0: .5 + i * beat, lane: null, side: i % 2, dbl: d >= 4.6 && i % 4 === 3 });
  }
  const last = Math.max(...rams.map((r) => r.t0));
  newHaz('spikes', last + warn + S.SH + S.HOLD + S.BACK + .2, { rams, warnT: warn, vert });
  Snd.rumble(.5);
};
{ const _su = SET.spikes.upd;
  SET.spikes.upd = function (z, h) {
    const S = SET.spikes, hot = S.SH + S.HOLD;
    for (const r of z.rams) {
      if (z.t < r.t0 || r.lane != null) continue;
      r.lane = S.laneOf(z);
      if (r.dbl) { // the second lane may not take the last free lane beside you
        const f0 = r.t0 + z.warnT, blocked = new Set();
        for (const o of z.rams) { if (o === r || o.lane == null) continue; const of0 = o.t0 + z.warnT; if (of0 < f0 + hot + .1 && of0 + hot > f0 - .4) { blocked.add(o.lane); if (o.lane2 != null) blocked.add(o.lane2); } }
        const nb = [r.lane - 1, r.lane + 1].filter((l) => l >= 0 && l <= 4);
        const opts = [0, 1, 2, 3, 4].filter((l) => Math.abs(l - r.lane) >= 2 && !blocked.has(l) && nb.some((n2) => n2 !== l && !blocked.has(n2)));
        if (opts.length) r.lane2 = pick(opts);
      }
    }
    return _su.call(this, z, h);
  }; }

// ---------------------------------------------------------------- Bone Archer: aims where you are going, painted in detail
MOB.archer.upd = function (z, h) {
  const e = z.t - z.t1;
  if (z.ph === 'rise') { if (e >= .35) { z.ph = 'aim'; z.t1 = z.t; Snd.fx('bowshot', .25, .6); } return false; }
  if (z.ph === 'aim') {
    if (e < z.aimT * .66) { // v56: it leads you (where you will be when the arrows arrive) and locks later
      const ox = z.x + Math.cos(z.ang) * 9, oy = z.y - 3.6 + Math.sin(z.ang) * 9, T = clamp(Math.hypot(H.x - ox, H.y - oy) / z.sp, .1, .55);
      const tx = clamp(H.x + H.vx * T, 3, 97), ty = clamp(H.y + H.vy * T, 3, 97), want = Math.atan2(ty - oy, tx - ox);
      const da = Math.atan2(Math.sin(want - z.ang), Math.cos(want - z.ang)); z.ang += da * Math.min(1, h * 16);
    } else if (!z.lockS) { z.lockS = true; Snd.fx('parry', .2, 1.6); }
    if (e >= z.aimT) { z.ph = 'fire'; z.t1 = z.t; z.k = 0; z.lockS = false; } return false;
  }
  if (z.ph === 'fire') {
    while (z.k < z.per && e >= z.k * .11) { const sp = z.ang + (z.k % 2 ? 1 : -1) * .045 * Math.ceil(z.k / 2); shot(z.x + Math.cos(z.ang) * 9, z.y - 3.6 + Math.sin(z.ang) * 9, Math.cos(sp) * z.sp, Math.sin(sp) * z.sp, 1.25, { shape: 'shard' }); z.k++; Snd.fx('arrow', .4, 1 + z.k * .05); }
    if (z.k >= z.per && e >= z.per * .11 + .12) { z.ph = 'vanish'; z.t1 = z.t; } return false;
  }
  if (z.ph === 'vanish' && e >= .25) { z.i++; if (z.i >= z.n) { z.ph = 'gone'; z.t1 = z.t; return false; } const p = farPoint(30, 12); z.x = p.x; z.y = p.y; z.ph = 'rise'; z.t1 = z.t; burstParts(z.x, z.y, 10, '#d8ccb0', 16, .45); }
  return false;
};
{ const _as = MOB.archer.spawn; MOB.archer.spawn = function (d) { _as.call(this, d); const z = W.haz[W.haz.length - 1]; if (z && z.kind === 'archer') z.sp *= 1.12; }; }
drawArcher = function (c, x, y, ang, draw, t, a) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(1.5, 1.5);
  cShadow(c, 0, 5.4, 4.8, 1.3);
  const right = Math.cos(ang) >= 0; if (!right) c.scale(-1, 1);
  const aa = right ? ang : Math.PI - ang, sw = Math.sin(t * 2.4);
  const bone = (x0, y0, x1, y1, w) => { c.strokeStyle = '#3a3226'; c.lineWidth = w + .3; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = '#e6dcc2'; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.fillStyle = '#efe6cf'; for (const [px, py] of [[x0, y0], [x1, y1]]) { c.beginPath(); c.arc(px, py, w * .62, 0, TAU); c.fill(); } };
  // the cloak's back panel: dark, moth-eaten, its hem in tatters
  const cb = c.createLinearGradient(0, -6, 0, 5.5); cb.addColorStop(0, '#2a2c24'); cb.addColorStop(1, '#0c0c09'); c.fillStyle = cb;
  c.beginPath(); c.moveTo(-1.9, -4.8); c.quadraticCurveTo(-4.4, -.4, -4 + sw * .2, 4.2);
  for (let i = 0; i < 7; i++) c.lineTo(-4 + i * 1.15 + .55, 5.4 + ((i * 5) % 3) * .45 + Math.sin(t * 3 + i) * .3), c.lineTo(-4 + (i + 1) * 1.15, 4.4);
  c.quadraticCurveTo(2.2, 0, 1.4, -4.8); c.closePath(); c.fill();
  // the legs: thigh and shin bones under the hem, bare feet of bone
  bone(-.9, 2.6, -1.3, 4.9, .45); bone(.8, 2.6, 1.1, 4.9, .45);
  c.fillStyle = '#d8ccb0'; c.beginPath(); c.ellipse(-1.5, 5.2, .8, .3, 0, 0, TAU); c.ellipse(1.3, 5.2, .8, .3, 0, 0, TAU); c.fill();
  // the quiver: leather, a strap across the chest, fletched arrows standing up
  c.save(); c.rotate(-.18); const qg = c.createLinearGradient(-3.4, 0, -1.8, 0); qg.addColorStop(0, '#2a1608'); qg.addColorStop(.5, '#6a3e1c'); qg.addColorStop(1, '#2a1608');
  c.fillStyle = qg; c.beginPath(); c.roundRect(-3.5, -4.6, 1.7, 4.4, .5); c.fill(); c.strokeStyle = '#120a04'; c.lineWidth = .2; c.stroke();
  c.strokeStyle = '#a07840'; c.lineWidth = .2; c.beginPath(); c.moveTo(-3.5, -3.6); c.lineTo(-1.8, -3.6); c.moveTo(-3.5, -1.4); c.lineTo(-1.8, -1.4); c.stroke();
  for (let i = 0; i < 4; i++) { const ax = -3.2 + i * .42; c.strokeStyle = '#b8a07a'; c.lineWidth = .16; c.beginPath(); c.moveTo(ax, -4.6); c.lineTo(ax - .1, -6.2 - (i % 2) * .3); c.stroke();
    c.fillStyle = i % 2 ? '#8a1e18' : '#e8e0cc'; c.beginPath(); c.moveTo(ax - .1, -6.2 - (i % 2) * .3); c.lineTo(ax - .45, -5.4); c.lineTo(ax + .25, -5.4); c.fill(); }
  c.restore();
  // the spine, the ribs and the pelvis, shaded
  c.strokeStyle = '#2a241a'; c.lineWidth = .7; c.beginPath(); c.moveTo(0, -3.6); c.lineTo(.1, 2); c.stroke();
  c.fillStyle = '#e2d8be'; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(.05 + i * .01, -3.4 + i * .8, .32, .26, 0, 0, TAU); c.fill(); }
  for (let i = 0; i < 4; i++) { const ry = -3 + i * .78, w2 = 1.6 - i * .12;
    c.strokeStyle = '#2a241a'; c.lineWidth = .42; c.beginPath(); c.moveTo(0, ry); c.quadraticCurveTo(w2, ry + .2, w2 * .92, ry + .85); c.moveTo(0, ry); c.quadraticCurveTo(-w2 * .9, ry + .2, -w2 * .82, ry + .85); c.stroke();
    c.strokeStyle = '#e6dcc2'; c.lineWidth = .26; c.beginPath(); c.moveTo(0, ry); c.quadraticCurveTo(w2, ry + .2, w2 * .92, ry + .85); c.moveTo(0, ry); c.quadraticCurveTo(-w2 * .9, ry + .2, -w2 * .82, ry + .85); c.stroke(); }
  c.fillStyle = '#d8ccb0'; c.beginPath(); c.moveTo(-1.4, 1.6); c.quadraticCurveTo(0, 1, 1.4, 1.6); c.lineTo(1, 2.8); c.quadraticCurveTo(0, 2.3, -1, 2.8); c.closePath(); c.fill();
  c.fillStyle = '#2a241a'; c.beginPath(); c.ellipse(-.55, 2.1, .3, .38, 0, 0, TAU); c.ellipse(.55, 2.1, .3, .38, 0, 0, TAU); c.fill();
  // the strap across the chest, buckled
  c.strokeStyle = '#4a2a12'; c.lineWidth = .55; c.beginPath(); c.moveTo(-2.4, -4.2); c.lineTo(1.6, 1); c.stroke(); c.fillStyle = '#b89a50'; c.fillRect(-.5, -1.9, .7, .6);
  // the cloak's front edges, open over the bones, with a pale rim of light
  c.fillStyle = '#23251e';
  c.beginPath(); c.moveTo(-1.9, -4.7); c.quadraticCurveTo(-2.9, -1, -2.6, 3.4); c.lineTo(-1.8, 3); c.quadraticCurveTo(-2, -1, -1.2, -4.3); c.fill();
  c.beginPath(); c.moveTo(1.5, -4.7); c.quadraticCurveTo(2.5, -1, 2.3, 3.2); c.lineTo(1.6, 2.8); c.quadraticCurveTo(1.7, -1, .9, -4.3); c.fill();
  c.strokeStyle = 'rgba(190,200,170,.25)'; c.lineWidth = .18; c.beginPath(); c.moveTo(-1.3, -4.3); c.quadraticCurveTo(-2, -1, -1.8, 3); c.stroke();
  // the hood, deep, lit along its rim
  const hg = c.createRadialGradient(.4, -6, .5, .4, -5.8, 3.4); hg.addColorStop(0, '#0a0a08'); hg.addColorStop(.55, '#1c1e18'); hg.addColorStop(1, '#3a3c32'); c.fillStyle = hg;
  c.beginPath(); c.moveTo(-2.3, -3.9); c.quadraticCurveTo(-2.6, -7.9, .2, -8.6); c.quadraticCurveTo(2.8, -8, 2.5, -4.1); c.quadraticCurveTo(.2, -3.2, -2.3, -3.9); c.fill();
  c.strokeStyle = 'rgba(200,205,180,.35)'; c.lineWidth = .22; c.beginPath(); c.moveTo(-2.2, -4.1); c.quadraticCurveTo(-2.4, -7.6, .2, -8.4); c.stroke();
  // the skull in its shadow: cranium, cheekbones, sockets with a cold red fire, teeth
  const sk = c.createRadialGradient(.2, -6.4, .2, .5, -5.8, 1.7); sk.addColorStop(0, '#f6eedc'); sk.addColorStop(1, '#a89c80'); c.fillStyle = sk;
  c.beginPath(); c.ellipse(.5, -6, 1.35, 1.45, 0, Math.PI * .95, Math.PI * 2.05); c.quadraticCurveTo(1.9, -4.9, 1.3, -4.4); c.lineTo(-.3, -4.4); c.quadraticCurveTo(-.9, -4.9, -.85, -5.8); c.fill();
  c.fillStyle = '#0b0807'; c.beginPath(); c.ellipse(.05, -5.95, .36, .42, -.2, 0, TAU); c.ellipse(1.08, -5.95, .36, .42, .2, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(.55, -5.5); c.lineTo(.4, -5); c.lineTo(.7, -5); c.fill();
  c.fillStyle = '#e8dfc8'; for (let i = 0; i < 5; i++) c.fillRect(-.15 + i * .34, -4.75, .24, .32);
  c.strokeStyle = '#2a2018'; c.lineWidth = .1; c.beginPath(); c.moveTo(-.2, -4.6); c.lineTo(1.5, -4.6); c.stroke();
  const fl = .75 + .25 * Math.sin(t * 9);
  cEye(c, .08, -5.95, .26, fl); cEye(c, 1.1, -5.95, .26, fl);
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,70,40,${(.35 * fl).toFixed(3)})`; c.lineWidth = .18; c.beginPath(); c.moveTo(1.1, -6.2); c.quadraticCurveTo(1.6, -7 + sw * .2, 1.3, -7.8); c.stroke(); c.restore();
  // the bow arm, turned to the aim: a recurve bow with a wrapped grip, the string drawn back as it aims
  c.save(); c.translate(.6, -2.6); c.rotate(aa);
  bone(0, 0, 2.2, .1, .34); bone(2.2, .1, 4.2, 0, .3);
  const bg = c.createLinearGradient(4, -4.6, 6.6, 4.6); bg.addColorStop(0, '#3a220e'); bg.addColorStop(.5, '#7a4a22'); bg.addColorStop(1, '#2a1608');
  c.strokeStyle = bg; c.lineWidth = .75; c.beginPath(); c.moveTo(3.9, -4.7); c.quadraticCurveTo(5.4, -4.4, 5.4, -2.4); c.quadraticCurveTo(5.9, 0, 5.4, 2.4); c.quadraticCurveTo(5.4, 4.4, 3.9, 4.7); c.stroke();
  c.strokeStyle = '#d8c8a0'; c.lineWidth = .2; c.beginPath(); c.moveTo(3.9, -4.7); c.lineTo(3.5, -5.2); c.moveTo(3.9, 4.7); c.lineTo(3.5, 5.2); c.stroke(); // horn tips
  c.fillStyle = '#5a2e14'; c.fillRect(5.2, -.8, .8, 1.6); c.strokeStyle = '#b08a50'; c.lineWidth = .12; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(5.2, -.7 + i * .45); c.lineTo(6, -.5 + i * .45); c.stroke(); }
  const pull = 4.4 - draw * 3.4; c.strokeStyle = '#efe8d4'; c.lineWidth = .13; c.beginPath(); c.moveTo(3.6, -5); c.lineTo(pull, 0); c.lineTo(3.6, 5); c.stroke();
  if (draw > .05) { c.strokeStyle = '#c8b898'; c.lineWidth = .28; c.beginPath(); c.moveTo(pull, 0); c.lineTo(pull + 6.2, 0); c.stroke();
    c.fillStyle = '#9aa0a8'; c.beginPath(); c.moveTo(pull + 6, -.65); c.lineTo(pull + 7.6, 0); c.lineTo(pull + 6, .65); c.lineTo(pull + 6.3, 0); c.fill();
    c.fillStyle = '#8a1e18'; c.beginPath(); c.moveTo(pull, 0); c.lineTo(pull + 1, -.75); c.lineTo(pull + 1.4, 0); c.lineTo(pull + 1, .75); c.fill();
    if (draw > .7) { c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(glowSprite('255,90,60', .35), pull + 5.4, -1.6, 3.2, 3.2); c.restore(); } }
  bone(-.4, .3, pull - .2, 0, .3);
  c.restore();
  c.restore();
};

// ---------------------------------------------------------------- Knot Hangman: four ropes at the end
{ const _rs = MOB.rope.spawn, _ru = MOB.rope.upd, _rd = MOB.rope.draw, _rside = MOB.rope.side;
  MOB.rope.spawn = function (d) {
    _rs.call(this, d); const z = W.haz[W.haz.length - 1]; if (!z || z.kind !== 'rope') return;
    z.tf = .6 + (z.n - 1) * z.gapT + z.warnT + .4; z.fw = twarn(1); z.life = z.tf + z.fw + .55;
  };
  MOB.rope.upd = function (z, h) {
    if (_ru.call(this, z, h)) return true;
    if (z.tf == null || z.t < z.tf) return false;
    const hx = sideX(z.side), hy = z.y - 4;
    if (!z.fin) {
      const aim = Math.atan2(H.y - hy, H.x - hx), spr = .34, shift = pick([-1, 0, 1, 2]);
      z.fin = { t0: z.t, ang: [-1, 0, 1, 2].map((k) => aim + (k - shift + .5) * spr - spr * .5 + rand(-.04, .04)) };
      Snd.fx('fog', .35, 1.1); Snd.charge(z.fw);
    }
    const k = z.t - z.fin.t0 - z.fw;
    if (k >= 0 && !z.fin.snap) { z.fin.snap = true; Snd.crack(); Snd.fx('hit-slash2', .5, .7); G.shake = Math.max(G.shake, .45); }
    if (k >= 0 && k < .16) { const hr = hitR(); for (const an of z.fin.ang) if (segPointDist(hx, hy, hx + Math.cos(an) * 160, hy + Math.sin(an) * 160, H.x, H.y) < 2.2 + hr * .4) { if (strike()) return true; } }
    return false;
  };
  MOB.rope.draw = function (c, z, a) {
    _rd.call(this, c, z, a);
    if (!z.fin) return;
    const hx = sideX(z.side), hy = z.y - 4, e = z.t - z.fin.t0, k = clamp(e / z.fw, 0, 1), f = e - z.fw;
    if (f > .4) return;
    c.save(); c.globalAlpha = a * (f > .2 ? 1 - (f - .2) / .2 : 1);
    for (const an of z.fin.ang) {
      c.save(); c.translate(hx, hy); c.rotate(an);
      if (f < 0) { teleFill(c, k); c.fillRect(0, -2.6, 160, 5.2); teleLine(c, k); c.beginPath(); c.moveTo(0, -2.6); c.lineTo(160, -2.6); c.moveTo(0, 2.6); c.lineTo(160, 2.6); c.stroke();
        const sag = 9 * (1 - k * .8); c.strokeStyle = '#7a3020'; c.lineWidth = .9; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(40 * (.4 + k * .6), sag, 70 * (.4 + k * .6), 0); c.stroke(); // the rope flies out, slack
        c.strokeStyle = '#b05a3a'; c.lineWidth = .35; c.setLineDash([1.2, 1]); c.stroke(); c.setLineDash([]);
      } else { if (f < .16) { teleFill(c, 1, true); c.fillRect(0, -2.6, 160, 5.2); }
        c.strokeStyle = '#8a3a24'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, 0); c.lineTo(160, 0); c.stroke(); c.strokeStyle = '#e0a070'; c.lineWidth = .35; c.setLineDash([1.4, 1]); c.stroke(); c.setLineDash([]); }
      c.restore();
    }
    c.restore();
  };
  MOB.rope.side = function (c, z, a) {
    if (z.fin && z.t - z.fin.t0 < z.fw + .4) { const h = Math.min(sideRoom() * 1.15, 30), f = z.t - z.fin.t0 > z.fw - .25 ? 3 : 2; sheet(c, 'mob/rope', 4, f, sideX(z.side), z.y + h * .45, h, { ay: 1, flip: z.side === 1, a }); return; }
    _rside.call(this, c, z, a);
  };
}

// ---------------------------------------------------------------- Purse Strider: more coins
MOB.purse.spawn = function (d) {
  const p = farPoint(30, 16), warn = twarn(1), n = d < 3.4 ? 4 : 5, per = d < 4.6 ? 6 : 7;
  newHaz('purse', .6 + n * (warn + .45) + .6, { x: p.x, y: p.y, n, per, k: 0, warnT: warn, coins: [] });
  Snd.fx('fog', .25, 1.6);
};

// ---------------------------------------------------------------- Quarry Hand: close tracking, and it only stops at the last moment
MOB.hand.spawn = function (d) {
  const n = d < 3 ? 4 : 5, track = .55, lock = .72;
  newHaz('hand', .5 + n * (track + lock + .5) + .2, { n, i: 0, track, lock, fix: .4, x: clamp(H.x, 10, 90), y: clamp(H.y, 10, 90), t1: .5, ph: 'track', r: 8.5 });
  Snd.fx('hit-crush2', .35, .7);
};
MOB.hand.upd = function (z, h) {
  const hr = hitR(), e = z.t - z.t1;
  if (z.i >= z.n) return false;
  const chase = (spd) => { const tx = clamp(H.x + H.vx * .12, 9, 91), ty = clamp(H.y + H.vy * .12, 9, 91), dx = tx - z.x, dy = ty - z.y, dd = Math.hypot(dx, dy), mv = Math.min(dd, spd * h); if (dd > .01) { z.x += dx / dd * mv; z.y += dy / dd * mv; } };
  if (z.ph === 'track') { chase(80); if (e >= z.track) { z.ph = 'lock'; z.t1 = z.t; Snd.charge(z.lock); } }
  else if (z.ph === 'lock') { if (e < z.lock - z.fix) chase(66); else if (!z.fixS) { z.fixS = true; Snd.fx('click', .4, .7); }
    if (e >= z.lock) { z.ph = 'slam'; z.t1 = z.t; z.fixS = false; Snd.fx('hit-crush2', .75, .9); G.shake = Math.max(G.shake, .55); burstParts(z.x, z.y, 12, '#6a5a48', 26, .5, 1.2); } }
  else if (z.ph === 'slam') { if (e < .18 && Math.hypot(H.x - z.x, H.y - z.y) < z.r + hr * .3) { if (strike()) return true; } if (e >= .5) { z.i++; z.ph = 'track'; z.t1 = z.t; } }
  return false;
};
{ const _hd = MOB.hand.draw; MOB.hand.draw = function (c, z, a) {
    _hd.call(this, c, z, a);
    if (z.ph !== 'lock' || z.i >= z.n) return;
    const e = z.t - z.t1, fx = e - (z.lock - z.fix);
    if (fx < 0) { c.save(); c.globalAlpha = a * .5; c.strokeStyle = '#ffb090'; c.lineWidth = .4; c.setLineDash([1.4, 1.2]); c.beginPath(); c.arc(z.x, z.y, z.r + 1.2, G.time * 3, G.time * 3 + TAU); c.stroke(); c.restore(); return; }
    const k = clamp(fx / z.fix, 0, 1); // it has stopped: a white ring closes on the shadow, the fist lands as it meets it
    c.save(); c.globalAlpha = a; c.strokeStyle = '#fff4e0'; c.lineWidth = .8; c.beginPath(); c.arc(z.x, z.y, z.r + (1 - k) * 14, 0, TAU); c.stroke(); c.restore();
  }; }

// ---------------------------------------------------------------- The Orrery, reworked
// Planets circle the sun. On every beat one of them is chosen: a red ray from the sun marks where it is heading,
// and as it arrives on the ray it fires along it. Last, the rings stop: the outer planets fly off along their
// tangents (marked first), then the sun sends out a ring with three gaps.
Object.assign(RELIC.orrery, {
  spawn(d) {
    const q = relQ(d), sp = (1 + q * .4) * Math.min(relK(), 1.3), W0 = twarn(1.15), bw = twarn(1), beat = clamp(1.02 - q * .22, .78, 1.02), nb = Math.round(5 + q * 3);
    const rings = [{ r: 17, n: 1, pr: 3.2, w: .95 * sp, col: '158,200,255' }, { r: 30, n: 2, pr: 4, w: -.66 * sp, col: '217,137,74' }, { r: 43, n: 3, pr: 4.6, w: .45 * sp, col: '232,213,144' }];
    rings.forEach((g) => { g.a = rand(0, TAU); });
    const beams = []; for (let i = 0; i < nb; i++) beams.push({ t0: W0 + .25 + i * beat });
    const tS = W0 + .25 + (nb - 1) * beat + bw + .45, sw = twarn(1), tL = tS + sw, tR = tL + .95;
    const gaps = []; const g0 = rand(0, TAU); for (let i = 0; i < 3; i++) gaps.push(g0 + i * TAU / 3 + rand(-.3, .3));
    Snd.fx('levelup', .25, .5);
    return newHaz('orrery', tR + 1.35, { rings, W0, bw, beams, tS, sw, tL, tR, gaps, fly: [] });
  },
  plan(z, g, j) { const an = g.a + j * TAU / g.n; return { x: 50 + Math.cos(an) * g.r, y: 50 + Math.sin(an) * g.r, an }; },
  upd(z, h) {
    const hr = hitR(), go = z.t < z.tS ? 1 : clamp(1 - (z.t - z.tS) / .3, 0, 1);
    for (const g of z.rings) g.a += g.w * h * (z.t < z.W0 ? .25 : go);
    if (z.t < z.W0) return false;
    if (Math.hypot(H.x - 50, H.y - 50) < 6 + hr * .4) { if (strike()) return true; }
    // the beams: chosen at the start of their warning, the planet whose path crosses nearest to you
    for (const b of z.beams) {
      if (z.t < b.t0) continue;
      if (b.an == null) {
        const pa = Math.atan2(H.y - 50, H.x - 50); let best = null, bd = 9;
        z.rings.forEach((g, gi) => { for (let j = 0; j < g.n; j++) { const an = g.a + j * TAU / g.n + g.w * z.bw, dd = Math.abs(Math.atan2(Math.sin(an - pa), Math.cos(an - pa))); if (dd < bd && (z.lastG !== gi || z.rings.length === 1)) { bd = dd; best = { an, gi, j }; } } });
        b.an = best.an; b.gi = best.gi; b.j = best.j; z.lastG = best.gi; Snd.charge(z.bw * .8);
      }
      const f = z.t - b.t0 - z.bw;
      if (f >= 0 && !b.fired) { b.fired = true; Snd.zap(); G.shake = Math.max(G.shake, .3); }
      if (f >= .03 && f < .34) { const ca = Math.cos(b.an), sa = Math.sin(b.an), px = H.x - 50, py = H.y - 50, along = px * ca + py * sa;
        if (along > 4 && Math.abs(-px * sa + py * ca) < 4 + hr * .4) { if (strike()) return true; } }
    }
    // the planets, on their rings or flying off
    for (let gi = 0; gi < z.rings.length; gi++) { const g = z.rings[gi];
      for (let j = 0; j < g.n; j++) {
        const fl = z.fly.find((o) => o.gi === gi && o.j === j); let p;
        if (fl && z.t >= z.tL) { const e = (z.t - z.tL) * fl.sp; p = { x: fl.x + Math.cos(fl.dir) * e, y: fl.y + Math.sin(fl.dir) * e }; if (p.x < -10 || p.x > 110 || p.y < -10 || p.y > 110) continue; }
        else p = this.plan(z, g, j);
        if (Math.hypot(H.x - p.x, H.y - p.y) < g.pr + hr * .55) { if (strike()) return true; }
      } }
    if (z.t >= z.tS && !z.fly.length) { // the outer planets let go: their tangents are marked
      for (const gi of [1, 2]) { const g = z.rings[gi]; for (let j = 0; j < g.n; j++) { const p = this.plan(z, g, j); z.fly.push({ gi, j, x: p.x, y: p.y, dir: p.an + (g.w > 0 ? 1 : -1) * Math.PI / 2, sp: 92 }); } }
      Snd.fx('parry', .35, .6);
    }
    if (z.t >= z.tL && !z.launched) { z.launched = true; Snd.fx('hit-slash2', .5, .8); }
    const fr = z.t - z.tR;
    if (fr >= 0) { if (!z.ringS) { z.ringS = true; Snd.fx('fire-boom', .45, 1.1); G.shake = Math.max(G.shake, .4); }
      const r = 6 + fr * 62, d0 = Math.hypot(H.x - 50, H.y - 50);
      if (r < 80 && Math.abs(d0 - r) < 2 + hr * .4) { const an = Math.atan2(H.y - 50, H.x - 50); if (!z.gaps.some((g) => Math.abs(Math.atan2(Math.sin(an - g), Math.cos(an - g))) < .42)) { if (strike()) return true; } } }
    return false;
  },
  planet(c, x, y, g) {
    c.drawImage(glowSprite(g.col, .35), x - g.pr * 2.2, y - g.pr * 2.2, g.pr * 4.4, g.pr * 4.4);
    const r0 = Math.hypot(50 - x, 50 - y) || 1, lx = x + (50 - x) / r0 * g.pr * .45, ly = y + (50 - y) / r0 * g.pr * .45, sg = c.createRadialGradient(lx, ly, g.pr * .1, x, y, g.pr);
    sg.addColorStop(0, '#ffffff'); sg.addColorStop(.35, `rgb(${g.col})`); sg.addColorStop(1, 'rgb(20,16,30)');
    c.fillStyle = sg; c.beginPath(); c.arc(x, y, g.pr, 0, TAU); c.fill();
    c.strokeStyle = `rgba(${g.col},.55)`; c.lineWidth = .25; c.beginPath(); c.ellipse(x, y, g.pr * 1.35, g.pr * .38, -.4, 0, TAU); c.stroke();
  },
  draw(c, z, a) {
    const intro = clamp(z.t / z.W0, 0, 1), live = z.t >= z.W0;
    c.save(); c.globalAlpha = a;
    c.strokeStyle = 'rgba(200,168,96,.32)'; c.lineWidth = .4; c.beginPath(); c.arc(50, 50, 48.5, 0, TAU * intro); c.stroke();
    c.beginPath(); for (let i = 0; i < 24 * intro; i++) { const an = i * TAU / 24, r0 = i % 2 ? 47.3 : 46.2; c.moveTo(50 + Math.cos(an) * r0, 50 + Math.sin(an) * r0); c.lineTo(50 + Math.cos(an) * 48.5, 50 + Math.sin(an) * 48.5); } c.stroke();
    // the beams: a red ray from the sun to the wall, the planet's arrival point ringed; then it fires
    for (const b of z.beams) {
      if (b.an == null) continue;
      const k = clamp((z.t - b.t0) / z.bw, 0, 1), f = z.t - b.t0 - z.bw, g = z.rings[b.gi]; if (f > .6) continue;
      c.save(); c.translate(50, 50); c.rotate(b.an);
      if (f < 0) { teleFill(c, k); c.fillRect(4, -4, 80, 8); teleLine(c, k); c.beginPath(); c.moveTo(4, -4); c.lineTo(84, -4); c.moveTo(4, 4); c.lineTo(84, 4); c.stroke();
        c.strokeStyle = `rgba(255,255,255,${(.4 + .5 * k).toFixed(3)})`; c.lineWidth = .4; c.beginPath(); c.arc(g.r, 0, g.pr + 1 + (1 - k) * 4, 0, TAU); c.stroke(); }
      else { const grow = clamp(f / .05, 0, 1), fade = f > .34 ? clamp(1 - (f - .34) / .26, 0, 1) : 1, w = 4 * grow * fade;
        c.globalCompositeOperation = 'lighter';
        c.fillStyle = `rgba(${g.col},${(.35 * fade).toFixed(3)})`; c.fillRect(4, -w * 1.5, 82, w * 3);
        c.fillStyle = `rgba(255,248,230,${(.92 * fade).toFixed(3)})`; c.fillRect(4, -w, 82, w * 2);
        c.fillStyle = `rgba(255,255,255,${fade.toFixed(3)})`; c.fillRect(4, -w * .35, 82, w * .7); }
      c.restore();
    }
    // the orbits and the planets
    for (let gi = 0; gi < z.rings.length; gi++) { const g = z.rings[gi];
      c.strokeStyle = `rgba(${g.col},${z.t >= z.tS ? .15 : .3})`; c.lineWidth = .45; c.setLineDash([1.6, 1.2]); c.beginPath(); c.arc(50, 50, g.r, 0, TAU * intro); c.stroke(); c.setLineDash([]);
      for (let j = 0; j < g.n; j++) {
        const fl = z.fly.find((o) => o.gi === gi && o.j === j); let p;
        if (fl && z.t >= z.tL) { const e = (z.t - z.tL) * fl.sp; p = { x: fl.x + Math.cos(fl.dir) * e, y: fl.y + Math.sin(fl.dir) * e }; if (p.x < -12 || p.x > 112 || p.y < -12 || p.y > 112) continue; }
        else p = this.plan(z, g, j);
        if (fl && z.t < z.tL) { const k = clamp((z.t - z.tS) / z.sw, 0, 1); // the path it will fly
          c.save(); c.translate(fl.x, fl.y); c.rotate(fl.dir); teleFill(c, k); c.fillRect(0, -g.pr - .4, 150, (g.pr + .4) * 2); teleLine(c, k); c.beginPath(); c.moveTo(0, -g.pr - .4); c.lineTo(150, -g.pr - .4); c.moveTo(0, g.pr + .4); c.lineTo(150, g.pr + .4); c.stroke(); c.restore();
          bangMark(c, clamp(fl.x + Math.cos(fl.dir) * 9, 4.5, 95.5), clamp(fl.y + Math.sin(fl.dir) * 9, 4.5, 95.5), k, a, .8); }
        if (!(fl && z.t >= z.tL)) { c.globalAlpha = a * .35 * (live ? 1 : intro * .55); c.strokeStyle = '#c8a860'; c.lineWidth = .3; c.beginPath(); c.moveTo(50, 50); c.lineTo(p.x, p.y); c.stroke(); }
        c.globalAlpha = a * (live ? 1 : intro * .55); this.planet(c, p.x, p.y, g); c.globalAlpha = a;
      } }
    // the sun, and its last ring
    const pulse = .9 + .1 * Math.sin(G.time * 5), heat = z.t > z.tS ? clamp((z.t - z.tS) / (z.tR - z.tS), 0, 1) : 0;
    c.drawImage(glowSprite('255,190,110', .55 + .35 * heat), 50 - 14 - heat * 6, 50 - 14 - heat * 6, 28 + heat * 12, 28 + heat * 12);
    c.fillStyle = '#ffcf7a'; c.beginPath(); for (let i = 0; i < 16; i++) { const an = i * TAU / 16 + G.time * .6, r = (i % 2 ? 6.2 : 7.6) * pulse; c.lineTo(50 + Math.cos(an) * r, 50 + Math.sin(an) * r); } c.closePath(); c.fill();
    const cg = c.createRadialGradient(50, 50, 0, 50, 50, 5.6); cg.addColorStop(0, '#fffbe8'); cg.addColorStop(.6, '#ffb24a'); cg.addColorStop(1, '#a0401c');
    c.fillStyle = cg; c.beginPath(); c.arc(50, 50, 5.6, 0, TAU); c.fill();
    if (z.t >= z.tS) { const fr = z.t - z.tR;
      if (fr < 0) { const k = clamp((z.t - z.tS) / (z.tR - z.tS), 0, 1); // the gaps are shown as bright spokes, the ring as a red line round the sun
        c.strokeStyle = `rgba(255,${Math.round(110 - 60 * k)},70,${(.35 + .5 * k).toFixed(3)})`; c.lineWidth = .8; c.beginPath(); c.arc(50, 50, 9 + 2 * k, 0, TAU); c.stroke();
        c.fillStyle = `rgba(255,250,230,${(.06 + .1 * k).toFixed(3)})`; for (const g of z.gaps) { c.beginPath(); c.moveTo(50, 50); c.arc(50, 50, 70, g - .42, g + .42); c.closePath(); c.fill(); }
        c.strokeStyle = `rgba(255,250,230,${(.4 + .4 * k).toFixed(3)})`; c.lineWidth = .35; for (const g of z.gaps) for (const s of [-.42, .42]) { c.beginPath(); c.moveTo(50 + Math.cos(g + s) * 9, 50 + Math.sin(g + s) * 9); c.lineTo(50 + Math.cos(g + s) * 70, 50 + Math.sin(g + s) * 70); c.stroke(); } }
      else if (fr < 1.35) { const r = 6 + fr * 62, fade = clamp(1 - (r - 60) / 20, 0, 1);
        c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
        for (let i = 0; i < 3; i++) { const g0 = z.gaps[i] + .42, g1 = z.gaps[(i + 1) % 3] - .42 + (i === 2 ? TAU : 0), s1 = g1 < g0 ? g1 + TAU : g1;
          c.strokeStyle = `rgba(255,160,70,${(.35 * fade).toFixed(3)})`; c.lineWidth = 4.5; c.beginPath(); c.arc(50, 50, r, g0, s1); c.stroke();
          c.strokeStyle = `rgba(255,246,220,${(.95 * fade).toFixed(3)})`; c.lineWidth = 1.6; c.beginPath(); c.arc(50, 50, r, g0, s1); c.stroke(); }
        c.restore(); } }
    c.restore();
  },
});

// ---------------------------------------------------------------- Penitent Flagstones: the fire, painted properly
const FG_SEED = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
function flagCracks(N) { // a few hairline cracks per stone, fixed for the fight
  const s = 100 / N, out = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const L = []; const n = 2 + Math.floor(FG_SEED(i, j, 1) * 2);
    for (let m = 0; m < n; m++) { let x = j * s + s * (.2 + .6 * FG_SEED(i, j, m + 3)), y = i * s + s * (.2 + .6 * FG_SEED(i, j, m + 9)); const pts = [[x, y]]; let an = FG_SEED(i, j, m + 15) * TAU;
      for (let q = 0; q < 4; q++) { an += (FG_SEED(i, j, m * 7 + q) - .5) * 1.4; x = clamp(x + Math.cos(an) * s * .16, j * s + 1, (j + 1) * s - 1); y = clamp(y + Math.sin(an) * s * .16, i * s + 1, (i + 1) * s - 1); pts.push([x, y]); }
      L.push(pts); }
    out.push(L); }
  return out;
}
function flameTongue(c, bx, by, w, h, lean, col) { // one tongue of flame: a wide base narrowing to a curling tip
  c.fillStyle = col; c.beginPath(); c.moveTo(bx - w, by);
  c.bezierCurveTo(bx - w * 1.1, by - h * .45, bx - w * .25 + lean * .5, by - h * .7, bx + lean, by - h);
  c.bezierCurveTo(bx + w * .35 + lean * .6, by - h * .66, bx + w * 1.1, by - h * .42, bx + w, by); c.closePath(); c.fill();
}
OMEN.flags.draw = function (c, z, a) {
  const N = z.N, s = 100 / N, ent = clamp(z.t / .35, 0, 1), t = G.time;
  if (!z.cracks) z.cracks = flagCracks(N);
  c.save(); c.globalAlpha = a;
  // the flagstones: worn joints, relief, hairline cracks
  c.globalAlpha = a * ent * .9;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x0 = j * s, y0 = i * s, g = c.createLinearGradient(x0, y0, x0 + s, y0 + s);
    g.addColorStop(0, 'rgba(120,104,84,.14)'); g.addColorStop(1, 'rgba(0,0,0,.24)'); c.fillStyle = g; c.fillRect(x0 + .5, y0 + .5, s - 1, s - 1);
    c.strokeStyle = 'rgba(12,9,7,.85)'; c.lineWidth = .9; c.strokeRect(x0 + .45, y0 + .45, s - .9, s - .9);
    c.strokeStyle = 'rgba(200,180,140,.1)'; c.lineWidth = .3; c.beginPath(); c.moveTo(x0 + 1.2, y0 + s - 1.2); c.lineTo(x0 + 1.2, y0 + 1.2); c.lineTo(x0 + s - 1.2, y0 + 1.2); c.stroke();
    c.strokeStyle = 'rgba(10,7,5,.55)'; c.lineWidth = .22; for (const L of z.cracks[i * N + j]) { c.beginPath(); L.forEach(([px, py], q) => (q ? c.lineTo(px, py) : c.moveTo(px, py))); c.stroke(); }
  }
  c.globalAlpha = a;
  for (const b of z.beats) {
    if (z.t < b.t0) continue;
    const k = (z.t - b.t0) / z.warnT, f = z.t - b.t0 - z.warnT; if (f > 1.1) continue;
    const cells = this.cells(z, b);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      if (!cells[i * N + j]) continue;
      const x0 = j * s, y0 = i * s, cx = x0 + s / 2, cy = y0 + s / 2, id = i * N + j;
      if (f < 0) { // it heats: the cracks glow like lava, red seeps in from the joints, a sigil burns in, heat wavers
        const q = clamp(k, 0, 1);
        teleFill(c, q); c.fillRect(x0 + 1, y0 + 1, s - 2, s - 2);
        const g = c.createRadialGradient(cx, cy, s * .1, cx, cy, s * .72); g.addColorStop(0, 'rgba(255,90,40,0)'); g.addColorStop(1, `rgba(255,90,40,${(.12 + .32 * q).toFixed(3)})`); c.fillStyle = g; c.fillRect(x0 + 1, y0 + 1, s - 2, s - 2);
        c.save(); c.globalCompositeOperation = 'lighter';
        c.strokeStyle = `rgba(255,${Math.round(90 + 120 * q)},${Math.round(30 + 60 * q)},${(.25 + .7 * q).toFixed(3)})`; c.lineWidth = .3 + .45 * q;
        for (const L of z.cracks[id]) { c.beginPath(); L.forEach(([px, py], m) => (m ? c.lineTo(px, py) : c.moveTo(px, py))); c.stroke(); }
        if (q > .55) for (let m = 0; m < 3; m++) { const ph = (t * 1.6 + m * .33 + id * .17) % 1, ex = x0 + s * (.2 + .6 * FG_SEED(i, j, m + 30)), ey = y0 + s * (.85 - ph * .6); c.fillStyle = `rgba(255,${Math.round(200 - 100 * ph)},80,${((1 - ph) * (q - .55) * 1.6).toFixed(3)})`; c.beginPath(); c.arc(ex, ey, .45, 0, TAU); c.fill(); }
        c.restore();
        c.strokeStyle = `rgba(255,${Math.round(150 + 80 * q)},${Math.round(90 + 60 * q)},${(.35 + .55 * q).toFixed(3)})`; c.lineWidth = .5;
        const r = s * .27; c.beginPath(); c.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * q); c.stroke();
        if (q > .35) { const l = (q - .35) / .65 * r * .8; c.beginPath(); c.moveTo(cx, cy - l); c.lineTo(cx, cy + l); c.moveTo(cx - l * .7, cy); c.lineTo(cx + l * .7, cy); c.stroke(); }
        teleLine(c, q); c.strokeRect(x0 + 1, y0 + 1, s - 2, s - 2);
      } else if (f < .42) { // the fire: a white-hot floor, layered tongues of flame, sparks and embers flying up
        const hot = 1 - clamp((f - .05) / .37, 0, 1) * .55, rise = clamp(f / .07, 0, 1), base = y0 + s * .92;
        c.save(); c.beginPath(); c.rect(x0, y0 - s * .5, s, s * 1.5); c.clip(); c.globalCompositeOperation = 'lighter';
        c.drawImage(glowSprite('255,120,40', .6 * hot), cx - s, cy - s, s * 2, s * 2);
        const g = c.createLinearGradient(0, y0, 0, y0 + s); g.addColorStop(0, `rgba(255,170,70,${(.55 * hot).toFixed(3)})`); g.addColorStop(.7, `rgba(255,110,30,${(.75 * hot).toFixed(3)})`); g.addColorStop(1, `rgba(255,236,190,${(.9 * hot).toFixed(3)})`);
        c.fillStyle = g; c.fillRect(x0 + .3, y0 + .3, s - .6, s - .6);
        const nT = 6;
        for (let m = 0; m < nT; m++) { // back layer: tall red-orange tongues
          const bx = x0 + s * (.1 + m * .8 / (nT - 1)), fl = .75 + .25 * Math.sin(t * 19 + m * 2.3 + id) + .12 * Math.sin(t * 31 + m * 5.1), hh = s * (.75 + .35 * FG_SEED(i, j, m)) * fl * rise, lean = Math.sin(t * 7 + m * 1.7 + id) * s * .08;
          flameTongue(c, bx, base, s * .12, hh, lean, `rgba(230,60,20,${(.75 * hot).toFixed(3)})`); }
        for (let m = 0; m < nT - 1; m++) { // middle: orange
          const bx = x0 + s * (.18 + m * .64 / (nT - 2)), fl = .8 + .2 * Math.sin(t * 23 + m * 1.9 + id * 2), hh = s * (.55 + .25 * FG_SEED(i, j, m + 40)) * fl * rise, lean = Math.sin(t * 9 + m * 2.1 + id) * s * .06;
          flameTongue(c, bx, base, s * .1, hh, lean, `rgba(255,150,40,${(.8 * hot).toFixed(3)})`); }
        for (let m = 0; m < 3; m++) { // the core: white-yellow
          const bx = x0 + s * (.28 + m * .22), fl = .8 + .2 * Math.sin(t * 29 + m * 2.7 + id), hh = s * .38 * fl * rise;
          flameTongue(c, bx, base, s * .085, hh, Math.sin(t * 11 + m) * s * .04, `rgba(255,248,215,${(.9 * hot).toFixed(3)})`); }
        for (let m = 0; m < 8; m++) { // embers and sparks
          const ph = (t * 1.9 + FG_SEED(i, j, m + 60) + f * 2) % 1, ex = x0 + s * (.12 + .76 * FG_SEED(i, j, m + 70)) + Math.sin(t * 5 + m) * s * .06, ey = base - ph * s * 1.3;
          c.fillStyle = `rgba(255,${Math.round(230 - 140 * ph)},${Math.round(120 - 90 * ph)},${((1 - ph) * hot).toFixed(3)})`; c.beginPath(); c.arc(ex, ey, .55 * (1 - ph * .6), 0, TAU); c.fill(); }
        c.restore();
        if (f < .08) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,250,235,${(.7 * (1 - f / .08)).toFixed(3)})`; c.fillRect(x0, y0, s, s); c.restore(); } // the burst
      } else { // scorched: black stone, embers dying in the cracks, smoke curling up
        const q = clamp((f - .42) / .68, 0, 1);
        c.fillStyle = `rgba(8,5,3,${(.5 * (1 - q)).toFixed(3)})`; c.fillRect(x0 + 1, y0 + 1, s - 2, s - 2);
        c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,90,30,${(.7 * (1 - q)).toFixed(3)})`; c.lineWidth = .35;
        for (const L of z.cracks[id]) { c.beginPath(); L.forEach(([px, py], m) => (m ? c.lineTo(px, py) : c.moveTo(px, py))); c.stroke(); } c.restore();
        for (let w = 0; w < 4; w++) { const ph = clamp(q * 1.2 - w * .08, 0, 1), sx = cx + (FG_SEED(i, j, w + 80) - .5) * s * .6 + Math.sin(t * 1.5 + w) * s * .08;
          c.fillStyle = `rgba(110,100,92,${(.28 * (1 - ph)).toFixed(3)})`; c.beginPath(); c.arc(sx, cy - ph * s * .7, 1.2 + ph * 2.6, 0, TAU); c.fill(); }
      }
    }
  }
  c.restore();
};

// ---------------------------------------------------------------- Masquerade: dancers and masks painted anew
RELIC.masque.mask = function (c, x, y, face, s, rot) {
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, s);
  // feathers fanning out above the brow
  const fc = ['#6a0f1c', '#c8a040', '#2a0a14', '#9e1a24', '#c8a040'];
  for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + (i - 2) * .32; c.save(); c.rotate(an + Math.PI / 2); c.fillStyle = fc[i];
    c.beginPath(); c.moveTo(0, -1.6); c.quadraticCurveTo(-.55, -3.2, 0, -4.6 - (i % 2) * .5); c.quadraticCurveTo(.55, -3.2, 0, -1.6); c.fill();
    c.strokeStyle = 'rgba(255,230,180,.5)'; c.lineWidth = .08; c.beginPath(); c.moveTo(0, -1.7); c.lineTo(0, -4.4 - (i % 2) * .5); c.stroke(); c.restore(); }
  // the lacquered face: porcelain with a gilded rim
  const g = c.createRadialGradient(-.5, -.7, .2, 0, 0, 2.3); g.addColorStop(0, '#ffffff'); g.addColorStop(.6, '#f0e6d6'); g.addColorStop(1, '#bfae98');
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 1.7, 2.05, 0, 0, TAU); c.fill();
  c.strokeStyle = '#c8a040'; c.lineWidth = .32; c.stroke(); c.strokeStyle = '#7a5a18'; c.lineWidth = .1; c.beginPath(); c.ellipse(0, 0, 1.5, 1.86, 0, 0, TAU); c.stroke();
  // gold filigree at the temples
  c.strokeStyle = '#d6aa50'; c.lineWidth = .12; for (const e of [-1, 1]) { c.beginPath(); c.moveTo(e * 1.25, -.9); c.quadraticCurveTo(e * 1.7, -.2, e * 1.2, .3); c.quadraticCurveTo(e * .9, .5, e * 1.05, .9); c.stroke(); }
  // the eyes: dark hollows lined in gold, laughing or weeping
  for (const e of [-1, 1]) { c.save(); c.translate(e * .68, face > 0 ? -.42 : -.5);
    c.fillStyle = '#120608'; c.beginPath(); if (face > 0) { c.ellipse(0, 0, .48, .26, 0, Math.PI, 0); c.quadraticCurveTo(0, .25, -.48, 0); } else { c.ellipse(0, 0, .48, .26, 0, 0, Math.PI); c.quadraticCurveTo(0, -.25, .48, 0); } c.fill();
    c.strokeStyle = '#c8a040'; c.lineWidth = .1; c.stroke(); c.restore(); }
  // brows, cheeks, the painted mouth
  c.strokeStyle = '#2a0a0a'; c.lineWidth = .14; c.beginPath();
  for (const e of [-1, 1]) { if (face > 0) { c.moveTo(e * 1.05, -1.05); c.quadraticCurveTo(e * .7, -1.3, e * .3, -1.05); } else { c.moveTo(e * 1.05, -1.25); c.quadraticCurveTo(e * .7, -1, e * .3, -1.2); } } c.stroke();
  c.fillStyle = 'rgba(200,40,60,.25)'; for (const e of [-1, 1]) { c.beginPath(); c.ellipse(e * .95, .45, .38, .22, 0, 0, TAU); c.fill(); }
  c.fillStyle = '#9e1a24'; c.beginPath();
  if (face > 0) { c.moveTo(-.75, .7); c.quadraticCurveTo(0, 1.55, .75, .7); c.quadraticCurveTo(0, 1.05, -.75, .7); }
  else { c.moveTo(-.65, 1.35); c.quadraticCurveTo(0, .7, .65, 1.35); c.quadraticCurveTo(0, 1.05, -.65, 1.35); }
  c.fill();
  if (face < 0) { c.fillStyle = '#3a4a8a'; for (const e of [-1, 1]) { c.beginPath(); c.moveTo(e * .68, -.25); c.quadraticCurveTo(e * .82, .35, e * .68, .62); c.quadraticCurveTo(e * .56, .35, e * .68, -.25); c.fill(); } } // painted tears
  else { c.fillStyle = '#c8a040'; c.beginPath(); c.arc(.95, -.1, .13, 0, TAU); c.fill(); } // a beauty mark of gold
  c.restore();
};
RELIC.masque.dancer = function (c, x, y, d, i, tang, sway, face) { // a masked dancer in a full gown, arms raised in the turn
  const spin = Math.sin(G.time * 5 + i * 1.3);
  // the gown: a wide bell of lacquered silk with folds and a gilded hem
  const g = c.createLinearGradient(x - 5, 0, x + 5, 0); g.addColorStop(0, '#22030a'); g.addColorStop(.35, d.col); g.addColorStop(.55, '#e8707a'); g.addColorStop(.75, d.col); g.addColorStop(1, '#22030a');
  c.fillStyle = g; c.beginPath(); c.moveTo(x - 1.1, y - .4); c.quadraticCurveTo(x - 3, y + 2, x - 5.2 - spin * .4, y + 5);
  for (let k = 0; k <= 6; k++) c.quadraticCurveTo(x - 5.2 + k * 1.73 - .86, y + 5.9 + (k % 2) * .4 + sway * .3, x - 5.2 + k * 1.73 + spin * (k === 6 ? .4 : 0), y + 5 + (k % 2 ? .3 : 0));
  c.quadraticCurveTo(x + 3, y + 2, x + 1.1, y - .4); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(20,0,4,.55)'; c.lineWidth = .18; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + k * .35, y + .2); c.quadraticCurveTo(x + k * 1.2 + sway * .2, y + 2.8, x + k * 2.1 + spin * .3, y + 5.3); c.stroke(); } // folds
  c.strokeStyle = '#d6aa50'; c.lineWidth = .32; c.beginPath(); c.moveTo(x - 5.2 - spin * .4, y + 5.1); c.quadraticCurveTo(x, y + 6.2 + sway * .3, x + 5.2 + spin * .4, y + 5.1); c.stroke(); // the gilded hem
  // the bodice and sash
  const bg = c.createLinearGradient(0, y - 2.4, 0, y + .4); bg.addColorStop(0, '#3a0610'); bg.addColorStop(1, d.col); c.fillStyle = bg;
  c.beginPath(); c.moveTo(x - 1.2, y - 2.2); c.lineTo(x + 1.2, y - 2.2); c.lineTo(x + 1, y + .2); c.lineTo(x - 1, y + .2); c.closePath(); c.fill();
  c.fillStyle = '#d6aa50'; c.fillRect(x - 1.15, y - .1, 2.3, .4); c.beginPath(); c.arc(x, y - 1.4, .28, 0, TAU); c.fill();
  // the arms: one raised over the head, one out along the turn, a ribbon trailing from the hand
  c.strokeStyle = '#f0e2cc'; c.lineWidth = .42; c.lineCap = 'round';
  const hx = x - Math.cos(tang) * 3.2, hy = y - 1.6 - Math.sin(tang) * 3.2 + sway * .4;
  c.beginPath(); c.moveTo(x + 1.1, y - 1.9); c.quadraticCurveTo(x + 2.4, y - 4.2, x + .8 + spin * .5, y - 5.4); c.moveTo(x - 1.1, y - 1.9); c.quadraticCurveTo(x - 2, y - 2.2, hx, hy); c.stroke();
  c.strokeStyle = '#d6aa50'; c.lineWidth = .3; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(hx - Math.cos(tang) * 3, hy - Math.sin(tang) * 3 + sway * 1.2, hx - Math.cos(tang) * 6, hy - Math.sin(tang) * 6 + 1.5 + sway); c.stroke();
  c.lineCap = 'butt';
  // the ruff at the neck
  c.fillStyle = '#f4ece0'; c.beginPath(); for (let k = 0; k < 10; k++) { const an = k / 10 * TAU, rr = k % 2 ? .95 : 1.35; c.lineTo(x + Math.cos(an) * rr * 1.2, y - 2.5 + Math.sin(an) * rr * .45); } c.closePath(); c.fill();
  c.strokeStyle = 'rgba(160,130,90,.6)'; c.lineWidth = .08; c.stroke();
  // the hair behind the mask, pinned up with a gold comb
  c.fillStyle = '#140608'; c.beginPath(); c.ellipse(x, y - 4.1, 1.85, 1.6, 0, Math.PI * .9, Math.PI * 2.1); c.fill();
  c.fillStyle = '#c8a040'; c.fillRect(x - .9, y - 5.55, 1.8, .3);
  this.mask(c, x, y - 3.4, face, .78, 0);
};
RELIC.masque.draw = function (c, z, a) {
  c.save(); c.globalAlpha = a;
  const intro = clamp(z.t / z.warnT, 0, 1), sNow = Math.floor((z.t - z.warnT) / z.beat), inBeat = (z.t - z.warnT) / z.beat - sNow;
  for (const d of z.ds) { // the inlaid circle: marble with a gilded ring and eight studs; the next stud glows
    c.fillStyle = `rgba(30,10,14,${(.35 * intro).toFixed(3)})`; c.beginPath(); c.arc(d.cx, d.cy, d.r + 2.2, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(214,170,80,.45)'; c.lineWidth = .5; c.beginPath(); c.arc(d.cx, d.cy, d.r, 0, TAU * intro); c.stroke();
    c.strokeStyle = 'rgba(214,170,80,.18)'; c.lineWidth = .25; c.beginPath(); c.arc(d.cx, d.cy, d.r + 1.6, 0, TAU * intro); c.arc(d.cx, d.cy, d.r - 1.6, 0, TAU * intro); c.stroke();
    const nxt = z.t < z.warnT ? d.p + this.dirOf(d, 0) : d.s + 1 < z.nb ? d.p + this.dirOf(d, d.s + 1) : null;
    for (let i = 0; i < 8; i++) {
      const an = d.a0 + i * Math.PI / 4, x = d.cx + Math.cos(an) * d.r, y = d.cy + Math.sin(an) * d.r, hot = nxt != null && ((nxt % 8) + 8) % 8 === i && (z.t < z.warnT || inBeat > .25);
      c.fillStyle = hot ? '#ff8a5a' : 'rgba(214,170,80,.6)';
      c.beginPath(); c.moveTo(x, y - (hot ? 1.6 : .9)); c.lineTo(x + (hot ? 1.2 : .7), y); c.lineTo(x, y + (hot ? 1.6 : .9)); c.lineTo(x - (hot ? 1.2 : .7), y); c.fill();
      if (hot) c.drawImage(glowSprite('255,140,90', .55), x - 4.5, y - 4.5, 9, 9);
    }
  }
  for (let i = 0; i < z.ds.length; i++) {
    const d = z.ds[i], p = this.pos(z, d), ta = z.tF + .3 + i * z.mi;
    const fade = d.fly ? clamp(1 - (z.t - ta - z.fw) / .3, 0, 1) : 1;
    const face = this.dirOf(d, Math.max(0, Math.min(z.nb - 1, (z.t < z.warnT ? 0 : d.s + (inBeat > .5 ? 1 : 0))))) * d.d0 > 0 ? 1 : -1;
    if (fade > 0) {
      c.globalAlpha = a * intro * fade;
      const tang = p.an + (this.dirOf(d, Math.max(0, d.s)) > 0 ? Math.PI / 2 : -Math.PI / 2), sway = Math.sin(G.time * 7 + i) * .4;
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(p.x, p.y + 5.6, 4.6, 1.1, 0, 0, TAU); c.fill();
      if (d.fly) { c.save(); c.globalAlpha *= .6; } this.dancer(c, p.x, p.y, d, i, tang, sway, d.fly ? -1 : face); if (d.fly) c.restore();
      c.globalAlpha = a;
    }
    if (d.aim && !d.fly) { const k = clamp((z.t - ta) / z.fw, 0, 1); teleFill(c, k); c.save(); c.translate(d.aim.x, d.aim.y); c.rotate(d.aim.an); c.fillRect(0, -2.4, 150, 4.8); teleLine(c, k); c.beginPath(); c.moveTo(0, -2.4); c.lineTo(150, -2.4); c.moveTo(0, 2.4); c.lineTo(150, 2.4); c.stroke(); c.restore();
      bangMark(c, clamp(d.aim.x + Math.cos(d.aim.an) * 8, 4.5, 95.5), clamp(d.aim.y + Math.sin(d.aim.an) * 8, 4.5, 95.5), k, a, .8); }
    if (d.fly) { const e = (z.t - ta - z.fw) * z.mfs; if (e < 160) { const mx = d.aim.x + Math.cos(d.aim.an) * e, my = d.aim.y + Math.sin(d.aim.an) * e; c.drawImage(glowSprite('255,90,80', .45), mx - 6, my - 6, 12, 12); this.mask(c, mx, my, -1, 1.15, z.t * 14); } }
  }
  c.restore();
};
// the masks fly sooner one after another (the timing lives in upd: patched to use z.mi)
{ const _mu = RELIC.masque.upd, _ms = RELIC.masque.spawn;
  RELIC.masque.spawn = function (d) { const z = _ms.call(this, d); z.mi = .3; z.life = z.tF + .3 + z.ds.length * z.mi + z.fw + 130 / z.mfs + .05; return z; };
  RELIC.masque.upd = function (z, h) { // the original reads ta = tF + .4 + i * .55: shift the clock so its masks match z.mi
    const hr = hitR(), sNow = Math.min(z.nb, Math.floor((z.t - z.warnT) / z.beat));
    if (z.t >= z.warnT && sNow > z.ls) { z.ls = sNow; if (sNow < z.nb) Snd.fx('click', .35, sNow % 2 ? 1.25 : 1.6); }
    for (let i = 0; i < z.ds.length; i++) {
      const d = z.ds[i];
      if (z.t >= z.warnT) while (d.s < sNow && d.s < z.nb - 1) { d.s++; d.pp = d.p; d.p += this.dirOf(d, d.s); }
      if (z.t >= z.warnT && sNow >= z.nb && d.s < z.nb) { d.s = z.nb; d.pp = d.p; }
      const p = this.pos(z, d), ta = z.tF + .3 + i * z.mi;
      if (z.t >= ta && !d.aim) { d.aim = { x: p.x, y: p.y, an: Math.atan2(H.y - p.y, H.x - p.x) }; Snd.charge(z.fw * .7); }
      if (d.aim && z.t >= ta + z.fw && !d.fly) { d.fly = true; Snd.fx('hit-slash2', .4, 1.3); }
      if (!d.fly && z.t >= z.warnT && Math.hypot(H.x - p.x, H.y - p.y) < 4.4 + hr * .5) { if (strike()) return true; }
      if (d.fly) { const e = (z.t - ta - z.fw) * z.mfs, mx = d.aim.x + Math.cos(d.aim.an) * e, my = d.aim.y + Math.sin(d.aim.an) * e; if (Math.hypot(H.x - mx, H.y - my) < 2.4 + hr * .5) { if (strike()) return true; } }
    }
    return false;
  };
  void _mu; }

// ---------------------------------------------------------------- texts
{ const de = typeof LANG !== 'undefined' && LANG === 'de';
  MOBS.hound.desc += de ? ' Oder <b>pariere</b>, wenn er <b style="color:#8fd0ff">blau</b> aufblitzt: Beweg dich in ihn hinein, wenn er dich erreicht. Drei Paraden töten ihn.' : ' Or <b>parry</b> when it flashes <b style="color:#8fd0ff">blue</b>: move into it as it reaches you. Three parries kill it.';
  MOBS.knight.desc += de ? ' Oder <b>pariere</b>, wenn er <b style="color:#8fd0ff">blau</b> aufblitzt: Beweg dich in ihn hinein, wenn das Schwert kommt. Drei Paraden fällen ihn.' : ' Or <b>parry</b> when it flashes <b style="color:#8fd0ff">blue</b>: move into it as the sword comes. Three parries fell it.';
  MOBS.rope.desc += de ? ' Zuletzt wirft er <b class="r">vier Seile</b> zugleich im Fächer: Stell dich dazwischen.' : ' Last, he throws <b class="r">four ropes</b> at once in a fan: stand between them.';
  MOBS.hand.desc += de ? ' Er folgt dir auch noch rot; in dem Moment, in dem er <b>stehen bleibt</b>, weich aus.' : ' It follows you even while red; the moment it <b>stops</b>, step away.';
  const mothAdd = de ? ' <b>Pariere</b> sie, wenn sie <b style="color:#8fd0ff">blau</b> aufblitzt: Beweg dich in sie hinein, wenn sie dich erreicht. Drei Paraden töten sie.' : ' <b>Parry</b> it when it flashes <b style="color:#8fd0ff">blue</b>: move into it as it reaches you. Three parries kill it.';
  DN_DESC.moth += mothAdd; PAT_DESC.moth = DN_DESC.moth;
  const orr = de ? 'Planeten kreisen um die Sonne. Ein roter Strahl zeigt, wo der nächste Planet ankommt und <b class="r">feuert</b>. Zuletzt fliegen die Planeten aus der Bahn, und die Sonne sendet einen Ring: Schlüpf durch eine Lücke.'
    : 'Planets circle the sun. A red ray shows where the next planet arrives and <b class="r">fires</b>. Last, the planets fly off their orbits and the sun sends out a ring: slip through a gap.';
  RELIC_DESC.orrery = orr; if (HAZARDS.orrery) HAZARDS.orrery.desc = orr;
  if (de) Object.assign(DE, {
    'PARRY': 'PARADE', 'RIPOSTE': 'GEGENSTOSS', 'NEW: PARRY': 'NEU: PARIEREN',
    'When the hound flashes blue, move INTO it just as it reaches you.': 'Wenn der Hund blau aufblitzt, beweg dich IN ihn hinein, genau wenn er dich erreicht.',
    'Now! Flick toward it!': 'Jetzt! Hinein!', 'Parries {0} / 3': 'Paraden {0} / 3',
    'Three parries and it falls. Whatever flashes blue can be parried: hounds, knights and moths.': 'Drei Paraden, und er fällt. Was blau aufblitzt, lässt sich parieren: Hunde, Ritter und Motten.',
  });
}

// ---------------------------------------------------------------- style
{ const st = document.createElement('style');
  st.textContent = `.pylesson{position:absolute;left:8px;right:8px;top:calc(var(--st) + 6px);z-index:25;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 8px 8px 12px;background:rgba(8,6,4,.86);border:1px solid rgba(217,171,76,.55);pointer-events:auto;transition:border-color .15s,background .15s}
.pylesson div{display:flex;flex-direction:column;min-width:0;gap:2px}
.pylesson small{font:600 9px var(--serif);letter-spacing:.24em;color:#d9ab4c}
.pylesson b{font:600 14px var(--serif);color:#f0e2c0;line-height:1.3}
.pylesson .pyl-n{font:500 12px var(--body);color:#d8ccb0}
.pylesson.now{border-color:#8fd0ff;background:rgba(6,22,40,.9);box-shadow:0 0 18px rgba(120,196,255,.45)}
.pylesson.now b{color:#bfe6ff}
.pylesson .btn{flex:0 0 auto;min-height:34px;padding:0 14px}`;
  document.head.appendChild(st); }

// ================================================================ v57: the parry, polished, and shown in blue
// - every parryable strike is announced in blue: a ring closes on the foe and a blue glint flashes over it just before
//   the strike; while the strike can be parried the foe burns blue and a dotted blue line runs from the Soul into it
// - the input is kinder: a flick into the foe up to .2 s before contact still counts (a buffered parry)
// - a parry lands with weight: blue sparks and a shockwave, a short slow-motion, a blue flash, a ringing steel sound;
//   the foe reels with blue sparks circling it; the third parry shatters it and a blue cut runs through it
const PB = '120,196,255';
Object.assign(PY, { flick: null, slowT: 0, flash: 0, bfx: [] });
function pyWin(z) { // where a foe can be parried, and whether its window is coming (soon 0..1) or open now
  if (z.dead || z.ph === 'gone' || z.st === 'out') return null;
  const e = z.t - (z.t1 || 0);
  if (z.kind === 'hound') { if (z.ph === 'dash') return { x: z.x, y: z.y, open: true, key: 'h' + z.i }; if (z.ph === 'aim' && e > z.warnT - .34) return { x: z.x, y: z.y, soon: clamp((e - z.warnT + .34) / .34, 0, 1), key: 'h' + z.i }; }
  if (z.kind === 'knight') { if (z.ph === 'swing' && e < .2) return { x: z.x, y: z.y - 3, open: true, key: 'k' + z.i }; if (z.ph === 'wind' && e > z.warnT - .34) return { x: z.x, y: z.y - 3, soon: clamp((e - z.warnT + .34) / .34, 0, 1), key: 'k' + z.i }; }
  if (z.kind === 'moth') { if (z.ph === 'dash') return { x: z.x, y: z.y, open: true, key: 'm' + z.k }; if (z.ph === 'aim' && z.ft > z.lead - .34) return { x: z.x, y: z.y, soon: clamp((z.ft - z.lead + .34) / .34, 0, 1), key: 'm' + z.k }; }
  return null;
}
{ const _pt = pyTrack; pyTrack = function (h) { // remember the last fresh flick, so a parry a moment early still lands
    _pt(h);
    const sp = Math.hypot(H.vx, H.vy);
    if (sp > 38 && PY.t - PY.moveT < .2) PY.flick = { t: PY.t, vx: H.vx / sp, vy: H.vy / sp };
  }; }
pyToward = function (fx, fy) {
  const dx = fx - H.x, dy = fy - H.y, d = Math.hypot(dx, dy) || 1, sp = Math.hypot(H.vx, H.vy), along = (H.vx * dx + H.vy * dy) / d;
  if (along > PY.MIN && along > sp * .6 && PY.t - PY.moveT < PY.FRESH) return true;
  const f = PY.flick; return !!(f && PY.t - f.t < .2 && (f.vx * dx + f.vy * dy) / d > .57);
};
pyFx = function (x, y, kill) {
  Snd.fx('parry', 1, kill ? .7 : 1.12); Snd.fx('block', .55, kill ? 1.2 : 1.7); if (kill) { Snd.fx('hit-crush2', .5, 1.3); if (Snd.impact) Snd.impact(1.4); }
  burstParts(x, y, kill ? 26 : 16, '#d8f0ff', kill ? 48 : 36, kill ? .6 : .45, kill ? 1.3 : 1.05);
  burstParts(x, y, kill ? 14 : 8, '#5ab0ff', kill ? 30 : 22, .5, .9);
  G.hitstop = Math.max(G.hitstop || 0, kill ? .14 : .09); G.shake = Math.max(G.shake, kill ? .55 : .3); buzz(kill ? 60 : 28);
  if (typeof wgPunch === 'function') wgPunch(kill ? 1.035 : 1.02, kill ? 220 : 160);
  H.inv = Math.max(H.inv, .5); PY.slowT = kill ? .32 : .2; PY.flash = kill ? .55 : .38;
  pop(x, y - 7, tl(kill ? 'RIPOSTE' : 'PARRY'), '#9fd8ff', true);
  const mx = (x + H.x) / 2, my = (y + H.y) / 2, an = Math.atan2(y - H.y, x - H.x);
  PY.bfx.push({ k: 'ring', x: mx, y: my, t: 0, life: kill ? .6 : .45, r: kill ? 26 : 16 });
  PY.bfx.push({ k: 'star', x: mx, y: my, t: 0, life: .28, an, s: kill ? 1.5 : 1 });
  if (kill) PY.bfx.push({ k: 'cut', x, y, t: 0, life: .4, an: an + rand(-.4, .4) });
};
{ const _pl = pyLand; pyLand = function (z, fx, fy, hit) { const k = _pl(z, fx, fy, hit); z.reel = G.time + (k ? 0 : .55); return k; }; }
pyPips = function (c, z, x, y, a) {
  if (!z.parries && !z.lesson) return;
  c.save(); c.globalAlpha = a;
  for (let i = 0; i < 3; i++) { const px = x + (i - 1) * 3.4, on = i < (z.parries || 0);
    if (on) { c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(glowSprite(PB, .5), px - 3, y - 3, 6, 6); c.restore(); }
    c.fillStyle = on ? '#8fd0ff' : 'rgba(8,16,26,.8)'; c.strokeStyle = on ? '#eaf8ff' : 'rgba(150,210,255,.55)'; c.lineWidth = .35;
    c.beginPath(); c.moveTo(px, y - 1.5); c.lineTo(px + 1.2, y); c.lineTo(px, y + 1.5); c.lineTo(px - 1.2, y); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
};
{ const _uB = update;
  update = function (h) {
    const live = R && G.phase === 'play', slow = live && PY.slowT > 0;
    if (live) { PY.slowT = Math.max(0, PY.slowT - h); PY.flash = Math.max(0, PY.flash - h * 1.7); for (const f of PY.bfx) f.t += h; PY.bfx = PY.bfx.filter((f) => f.t < f.life); }
    _uB(slow ? h * .3 : h);
    if (!R || G.phase !== 'play') return;
    for (const z of W.haz) { const w = pyWin(z); if (w && z.pyKey !== w.key) { z.pyKey = w.key; Snd.fx('parry', .3, 2.3); } } // a bright ting: the blue window is coming
  }; }
{ const _dB = drawHaz;
  drawHaz = function (c) {
    _dB(c);
    if (!R) return;
    const t = G.time;
    for (const z of W.haz) {
      const w = pyWin(z);
      if (z.reel && t < z.reel && !z.dead) { // the foe reels: blue sparks circling over it
        const k = (z.reel - t) / .55, fx = z.x, fy = (z.kind === 'knight' ? z.y - 3 : z.y) - (z.kind === 'moth' ? 6 : 12);
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = clamp(k * 1.5, 0, 1);
        for (let i = 0; i < 3; i++) { const an = t * 9 + i * TAU / 3, sx = fx + Math.cos(an) * 3.6, sy = fy + Math.sin(an) * 1.3; c.drawImage(glowSprite(PB, .7), sx - 1.6, sy - 1.6, 3.2, 3.2); }
        c.restore();
      }
      if (!w) continue;
      c.save(); c.globalCompositeOperation = 'lighter';
      if (w.soon != null) { // a blue ring closes on the foe; a glint opens over it as the window arrives
        const k = w.soon, r = 4 + (1 - k) * 12;
        c.globalAlpha = .25 + .6 * k; c.strokeStyle = `rgb(${PB})`; c.lineWidth = .5 + .6 * k; c.beginPath(); c.arc(w.x, w.y, r, 0, TAU); c.stroke();
        if (k > .55) { const g = (k - .55) / .45, gx = w.x, gy = w.y - 9;
          c.globalAlpha = g; c.drawImage(glowSprite(PB, .8), gx - 5, gy - 5, 10, 10);
          c.fillStyle = '#eaf8ff'; c.beginPath(); c.moveTo(gx, gy - 3.2 * g); c.lineTo(gx + .7, gy); c.lineTo(gx, gy + 3.2 * g); c.lineTo(gx - .7, gy); c.closePath(); c.fill();
          c.beginPath(); c.moveTo(gx - 3.2 * g, gy); c.lineTo(gx, gy - .7); c.lineTo(gx + 3.2 * g, gy); c.lineTo(gx, gy + .7); c.closePath(); c.fill(); }
      } else { // the window is open: the foe burns blue, a dotted line runs from the Soul into it
        const pul = .7 + .3 * Math.sin(t * 30);
        c.globalAlpha = pul; c.drawImage(glowSprite(PB, .65), w.x - 9, w.y - 9, 18, 18);
        c.strokeStyle = '#cfeeff'; c.lineWidth = 1; c.beginPath(); c.arc(w.x, w.y, 6.5, 0, TAU); c.stroke();
        const dx = w.x - H.x, dy = w.y - H.y, d = Math.hypot(dx, dy);
        if (d > 7 && d < 60) { c.globalAlpha = .55 * pul; c.strokeStyle = `rgb(${PB})`; c.lineWidth = .45; c.setLineDash([1.2, 1.4]); c.beginPath(); c.moveTo(H.x + dx / d * 4, H.y + dy / d * 4); c.lineTo(w.x - dx / d * 6.5, w.y - dy / d * 6.5); c.stroke(); c.setLineDash([]); }
      }
      c.restore();
    }
    if (PY.bfx.length || PY.flash > 0) {
      c.save(); c.globalCompositeOperation = 'lighter';
      if (PY.flash > 0) { c.fillStyle = `rgba(${PB},${(PY.flash * .22).toFixed(3)})`; c.fillRect(-20, -20, 140, 140); }
      for (const f of PY.bfx) {
        const k = clamp(f.t / f.life, 0, 1);
        if (f.k === 'ring') { const r = 2 + (1 - Math.pow(1 - k, 3)) * f.r;
          c.globalAlpha = 1 - k; c.strokeStyle = '#e6f6ff'; c.lineWidth = 1.8 * (1 - k) + .2; c.beginPath(); c.arc(f.x, f.y, r, 0, TAU); c.stroke();
          c.strokeStyle = `rgb(${PB})`; c.lineWidth = 3.4 * (1 - k) + .2; c.globalAlpha = (1 - k) * .45; c.beginPath(); c.arc(f.x, f.y, r * .85, 0, TAU); c.stroke(); }
        else if (f.k === 'star') { const L = (6 + 10 * k) * f.s; c.globalAlpha = 1 - k; c.save(); c.translate(f.x, f.y); c.rotate(f.an + Math.PI / 2);
          c.drawImage(glowSprite(PB, .9), -L * .6, -L * .6, L * 1.2, L * 1.2); c.fillStyle = '#ffffff';
          c.beginPath(); c.moveTo(0, -L); c.lineTo(.8, 0); c.lineTo(0, L); c.lineTo(-.8, 0); c.closePath(); c.fill();
          c.beginPath(); c.moveTo(-L * .55, 0); c.lineTo(0, -.6); c.lineTo(L * .55, 0); c.lineTo(0, .6); c.closePath(); c.fill(); c.restore(); }
        else if (f.k === 'cut') { const L = 34 * clamp(k / .25, 0, 1), w2 = 2.4 * (1 - k); c.save(); c.translate(f.x, f.y); c.rotate(f.an);
          c.globalAlpha = (1 - k) * .6; c.strokeStyle = `rgb(${PB})`; c.lineWidth = w2 * 2.6; c.beginPath(); c.moveTo(-L / 2, 0); c.lineTo(L / 2, 0); c.stroke();
          c.globalAlpha = 1 - k; c.strokeStyle = '#ffffff'; c.lineWidth = w2; c.beginPath(); c.moveTo(-L / 2, 0); c.lineTo(L / 2, 0); c.stroke(); c.restore(); }
      }
      c.restore();
    }
  }; }
// a parried moth reels harmlessly: its body does not hurt until it takes aim again
{ const _mu2 = DN.moth.upd; DN.moth.upd = function (z, h) {
    if (!(z.ph === 'rest' && z.parries && z.ft < .12)) return _mu2.call(this, z, h);
    const s0 = strike; strike = () => false; try { return _mu2.call(this, z, h); } finally { strike = s0; } }; }

// ================================================================ v58: you stand your ground, and the hound repainted
// While a hound, a knight or a moth is on the field, the Soul is planted where it stands (like the Kneeling Vow):
// the thumb no longer moves it, it aims. A flick toward the foe as it flashes blue parries; there is no stepping
// away, so every strike is parried or taken. A blue stance ring and an arrow show the aim.
const PY_FOES = ['hound', 'knight', 'moth'];
Object.assign(PY, { plantZ: null, ivx: 0, ivy: 0, ax: 0, ay: -1 });
function pyPlant(z) {
  const P = { x: H.x, y: H.y, hx: H.x, hy: H.y };
  z.plant = P; PY.plantZ = z; PY.ivx = PY.ivy = 0;
  hold(z, (h) => { // what the thumb asked for this frame becomes the aim; the Soul stays put
    const ix = H.x - P.hx, iy = H.y - P.hy;
    if (h > 0) { PY.ivx = lerp(PY.ivx, ix / h, .6); PY.ivy = lerp(PY.ivy, iy / h, .6); }
    const L = Math.hypot(ix, iy); if (L > .15) { PY.ax = ix / L; PY.ay = iy / L; }
    H.x = P.x; H.y = P.y; P.hx = H.x; P.hy = H.y;
  });
}
function pyUnplant() { const z = PY.plantZ; PY.plantZ = null; PY.ivx = PY.ivy = 0; if (z) letGo(z); }
const pyVel = () => (PY.plantZ ? { vx: PY.ivx, vy: PY.ivy } : { vx: H.vx, vy: H.vy });
pyTrack = function (h) { // when did the current move (or flick) start; remember the last fresh flick
  PY.t += h;
  const v = pyVel(), sp = Math.hypot(v.vx, v.vy);
  PY.hist.push({ t: PY.t, vx: v.vx, vy: v.vy, sp }); while (PY.hist.length && PY.t - PY.hist[0].t > .5) PY.hist.shift();
  const old = PY.hist.find((o) => PY.t - o.t <= .12);
  if (sp < 20) PY.moveT = PY.t;
  else if (old && old.sp > 20 && (old.vx * v.vx + old.vy * v.vy) / (old.sp * sp) < .5) PY.moveT = PY.t;
  if (sp > 38 && PY.t - PY.moveT < .2) PY.flick = { t: PY.t, vx: v.vx / sp, vy: v.vy / sp };
};
pyToward = function (fx, fy) {
  const v = pyVel(), dx = fx - H.x, dy = fy - H.y, d = Math.hypot(dx, dy) || 1, sp = Math.hypot(v.vx, v.vy), along = (v.vx * dx + v.vy * dy) / d;
  if (along > PY.MIN && along > sp * .6 && PY.t - PY.moveT < PY.FRESH) return true;
  const f = PY.flick; return !!(f && PY.t - f.t < .2 && (f.vx * dx + f.vy * dy) / d > .57);
};
// a planted Soul can't step off the line: the reach for a parry is a little more generous
{ const _uP = update;
  update = function (h) {
    _uP(h);
    if (!R || G.phase !== 'play') { if (!R) PY.plantZ = null; return; }
    const z = PY.plantZ;
    if (z && (!W.haz.includes(z) || z.dead || z.ph === 'gone' || z.st === 'out' || R.bendZ !== z)) pyUnplant();
    // v59: no more planting; the strikes home in instead (see below)
  }; }
{ const _ms = DN.moth.spawn; DN.moth.spawn = function (d) { const z = _ms.call(this, d); z.n = Math.min(z.n, 5); return z; }; } // planted, every dash is parried or taken: five at most
{ const _dP = drawHaz;
  drawHaz = function (c) {
    _dP(c);
    if (!R || !PY.plantZ) return;
    const t = G.time, pul = .6 + .4 * Math.sin(t * 6);
    c.save(); c.globalCompositeOperation = 'lighter';
    c.globalAlpha = .5 * pul; c.strokeStyle = `rgb(${PB})`; c.lineWidth = .45; c.setLineDash([1.4, 1]); c.beginPath(); c.arc(H.x, H.y, 5.2, t * 1.5, t * 1.5 + TAU); c.stroke(); c.setLineDash([]);
    const an = Math.atan2(PY.ay, PY.ax); c.translate(H.x, H.y); c.rotate(an); c.globalAlpha = .85; c.fillStyle = '#bfe6ff';
    c.beginPath(); c.moveTo(7.6, 0); c.lineTo(5.4, -1.5); c.lineTo(5.9, 0); c.lineTo(5.4, 1.5); c.closePath(); c.fill();
    c.restore();
  }; }
{ const de = typeof LANG !== 'undefined' && LANG === 'de', B = '<b style="color:#8fd0ff">';
  MOBS.hound.desc = de ? `Steigt aus der Asche, umkreist dich und <b class="r">springt eine markierte Linie entlang</b>. Du hältst die Stellung: Blitzt er ${B}blau</b> auf, wisch zu ihm hin, um zu <b>parieren</b>. Drei Paraden töten ihn.`
    : `Rises from the ash, circles you and <b class="r">lunges along a marked line</b>. You stand your ground: when it flashes ${B}blue</b>, flick toward it to <b>parry</b>. Three parries kill it.`;
  MOBS.knight.desc = de ? `Geht auf dich zu, hebt das Schwert und <b class="r">fegt einen markierten Bogen</b>. Du hältst die Stellung: Blitzt er ${B}blau</b> auf, wisch zu ihm hin, um zu <b>parieren</b>. Drei Paraden fällen ihn.`
    : `Walks at you, raises its sword and <b class="r">sweeps a marked arc</b>. You stand your ground: when it flashes ${B}blue</b>, flick toward it to <b>parry</b>. Three parries fell it.`;
  DN_DESC.moth = de ? `Eine riesige Motte zielt mit einer weißen Linie und <b class="r">stürzt im Takt</b> auf dich zu. Du hältst die Stellung: Blitzt sie ${B}blau</b> auf, wisch zu ihr hin, um zu <b>parieren</b>. Drei Paraden töten sie.`
    : `A great moth locks on with a white line and <b class="r">dashes on the beat</b>. You stand your ground: when it flashes ${B}blue</b>, flick toward it to <b>parry</b>. Three parries kill it.`;
  PAT_DESC.moth = DN_DESC.moth;
  if (de) Object.assign(DE, { 'You stand your ground. When the hound flashes blue, flick toward it.': 'Du hältst die Stellung. Blitzt der Hund blau auf, wisch zu ihm hin.', 'Now! Flick toward it!': 'Jetzt! Wisch zu ihm hin!',
    'Three parries and it falls. Whatever flashes blue must be parried: hounds, knights and moths.': 'Drei Paraden, und er fällt. Was blau aufblitzt, musst du parieren: Hunde, Ritter und Motten.' });
}

// ---- the Ash Hound, repainted: a starved grave-dog of the old games. Hide stretched over bone, the ribs open to the
// dark on its flank, a spiked iron collar with a broken chain, a long skull of a head with the lips rotted back
// from the teeth, ember-light in its sockets. Drawn facing +x, about 22 units long.
drawHound = drawHound2;
function drawHound2(c, x, y, ang, t, pose, a) { // pose: 0 walk, 1 crouch, 2 leap
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(1.6, 1.6);
  cShadow(c, 0, 3.4, 8, 1.9);
  const flip = Math.cos(ang) < 0; c.rotate(flip ? ang + Math.PI : ang); if (flip) c.scale(-1, 1);
  const sq = pose === 1 ? .84 : 1, st = pose === 2 ? 1.22 : 1; c.scale(st, sq);
  const gait = pose === 0 ? Math.sin(t * 13) : pose === 2 ? 1 : 0, br = Math.sin(t * 3.1) * .12; // stride, breath
  const HIDE = '#3b302a', HIDE_D = '#1a1310', BONE = '#d9ccb2', BONE_D = '#8c7f68', ROT = 'rgba(92,24,18,.75)';
  const ink = (w) => { c.strokeStyle = '#0b0706'; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; };
  // a leg: thigh, shin, a long bony paw with claws. front legs bend back at the wrist, hind legs at the hock
  const leg = (bx, by, ph, hind, far) => {
    const s = pose === 0 ? Math.sin(t * 13 + ph) : 0, ext = pose === 2 ? (hind ? -1 : 1) * 1.8 : pose === 1 ? (hind ? .6 : -.4) : 0;
    const kx = bx + (hind ? .9 : -.3) + s * .9 + ext * .4, ky = by + (hind ? 1.6 : 1.8) - (pose === 1 ? .5 : 0);
    const ax2 = kx + (hind ? -1.2 : .4) + s * 1.1 + ext * .6, ay2 = ky + 1.8 - Math.max(0, -s) * .7;
    const px = ax2 + (hind ? .9 : 1) + ext * .2, py = Math.min(4.3, ay2 + .9);
    const col = far ? HIDE_D : HIDE;
    c.lineCap = 'round'; c.lineJoin = 'round';
    { const w0 = hind ? 1.25 : .95, w1 = hind ? .42 : .36, ux = kx - bx, uy = ky - by, ul = Math.hypot(ux, uy) || 1, nx = -uy / ul, ny = ux / ul; // a sinewy thigh, tapering to the joint
      c.fillStyle = col; c.beginPath(); c.moveTo(bx + nx * w0, by + ny * w0); c.quadraticCurveTo(bx + ux * .5 + nx * w0 * 1.1, by + uy * .5 + ny * w0 * 1.1, kx + nx * w1, ky + ny * w1);
      c.lineTo(kx - nx * w1, ky - ny * w1); c.quadraticCurveTo(bx + ux * .45 - nx * w0 * .7, by + uy * .45 - ny * w0 * .7, bx - nx * w0, by - ny * w0); c.closePath(); c.fill();
      c.strokeStyle = '#0b0706'; c.lineWidth = .24; c.stroke();
      if (!far) { c.strokeStyle = 'rgba(200,180,150,.3)'; c.lineWidth = .16; c.beginPath(); c.moveTo(bx + nx * w0 * .6, by + ny * w0 * .6); c.quadraticCurveTo(bx + ux * .5 + nx * w0 * .8, by + uy * .5 + ny * w0 * .8, kx + nx * w1 * .5, ky + ny * w1 * .5); c.stroke(); } }
    c.strokeStyle = '#0b0706'; c.lineWidth = .95; c.beginPath(); c.moveTo(kx, ky); c.lineTo(ax2, ay2); c.lineTo(px, py); c.stroke();
    c.strokeStyle = far ? '#2a201b' : '#5a4a3e'; c.lineWidth = .62; c.beginPath(); c.moveTo(kx, ky); c.lineTo(ax2, ay2); c.lineTo(px, py); c.stroke();
    c.fillStyle = far ? '#3a3028' : BONE_D; c.beginPath(); c.arc(kx, ky, .24, 0, TAU); c.arc(ax2, ay2, .2, 0, TAU); c.fill(); // knuckles of bone at the joints
    c.strokeStyle = far ? '#6a6050' : '#cfc2a6'; c.lineWidth = .16; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(px - .4 + i * .4, py); c.lineTo(px + .1 + i * .45, py + .55); c.stroke(); } // claws
  };
  leg(-4, .4, 1.5, true, true); leg(3.2, .7, 4.3, false, true); // the far legs, in shadow
  // the tail: bare vertebrae with a few burnt tufts, its tip still smouldering
  const tw = gait * .5 + Math.sin(t * 4) * .3;
  c.strokeStyle = '#0b0706'; c.lineWidth = 1; c.beginPath(); c.moveTo(-5.4, -1.2); c.quadraticCurveTo(-8, -2.8 + tw, -10.2, -1.6 + tw * 1.4); c.stroke();
  c.fillStyle = BONE_D; for (let i = 1; i < 7; i++) { const u = i / 7, tx = lerp(-5.4, -10.2, u), ty = (1 - u) * (1 - u) * -1.2 + 2 * (1 - u) * u * (-2.8 + tw) + u * u * (-1.6 + tw * 1.4); c.beginPath(); c.ellipse(tx, ty, .34 * (1 - u * .5), .28 * (1 - u * .5), 0, 0, TAU); c.fill(); }
  c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(glowSprite('255,110,40', .65), -11.6, -3.4 + tw * 1.4, 3.6, 3.6); c.restore();
  // the body: a starved hound, deep in the chest, the belly sucked up under the ribs, hips like a coat-hanger
  const bg = c.createLinearGradient(0, -4.4, 0, 2.2); bg.addColorStop(0, '#5e5046'); bg.addColorStop(.35, HIDE); bg.addColorStop(1, '#0f0a08');
  c.fillStyle = bg; c.beginPath();
  c.moveTo(-5.8, -1.4); c.quadraticCurveTo(-5.4, -3.4, -3.6, -3.3); // the haunch
  c.quadraticCurveTo(-1.6, -3.1 + br, .6, -3.5); c.quadraticCurveTo(2.6, -4.5, 4.6, -3); // the back, rising to the shoulders
  c.quadraticCurveTo(5.7, -1, 4.6, 1.2); c.quadraticCurveTo(3.4, 2.3, 1.8, 1.7); // the deep chest
  c.quadraticCurveTo(.2, .4 + br, -1.8, .2); c.quadraticCurveTo(-3.4, .4, -4.4, 1); // the tucked belly
  c.quadraticCurveTo(-5.9, .4, -5.8, -1.4); c.closePath(); c.fill(); ink(.32); c.stroke();
  // the spine: a ridge of knuckled vertebrae through the hide
  c.fillStyle = BONE_D; for (let i = 0; i < 9; i++) { const u = i / 8, sx2 = lerp(-4.2, 3.6, u), sy2 = -3.35 - Math.sin(u * Math.PI) * .45 + (u > .7 ? -(u - .7) * 1.6 : 0); c.beginPath(); c.ellipse(sx2, sy2, .34, .24, 0, 0, TAU); c.fill(); }
  // shoulder blade and hip bone pressing out, lit along their ridges
  c.strokeStyle = 'rgba(220,205,180,.5)'; c.lineWidth = .3; c.beginPath(); c.moveTo(2.6, -3.6); c.quadraticCurveTo(3.4, -2, 2.8, -.4); c.moveTo(-4.6, -2.8); c.quadraticCurveTo(-3.6, -2.2, -4.2, -.8); c.stroke();
  // the flank torn open: dark cavity behind bare ribs
  c.fillStyle = '#060303'; c.beginPath(); c.ellipse(.2, -.9, 2.3, 1.45, -.08, 0, TAU); c.fill();
  c.fillStyle = ROT; c.beginPath(); c.ellipse(.2, -.9, 2.6, 1.75, -.08, 0, TAU); c.ellipse(.2, -.9, 2.3, 1.45, -.08, 0, TAU); c.fill('evenodd'); // raw edges
  for (let i = 0; i < 5; i++) { const rx = -1.75 + i * .92 + (i % 2) * .08, bend = .55 + (i % 3) * .12, end = .2 + (i === 2 ? -.35 : 0) + (i % 2) * .15; // bare ribs, uneven, one snapped short
    c.strokeStyle = '#120c08'; c.lineWidth = .36; c.beginPath(); c.moveTo(rx, -2.3); c.quadraticCurveTo(rx + bend, -.9, rx + .2, end); c.stroke();
    const rg = c.createLinearGradient(rx, -2.3, rx, end); rg.addColorStop(0, '#c9bb9e'); rg.addColorStop(.6, '#9c8e74'); rg.addColorStop(1, '#4a3e30');
    c.strokeStyle = rg; c.lineWidth = .2; c.beginPath(); c.moveTo(rx, -2.3); c.quadraticCurveTo(rx + bend, -.9, rx + .2, end); c.stroke(); }
  c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(glowSprite('255,80,30', .3 + .15 * Math.sin(t * 5)), -1.6, -2.4, 3.6, 3); c.restore(); // embers smoulder inside it
  // patches of rot and tufts of matted fur on the hide
  c.fillStyle = ROT; c.beginPath(); c.ellipse(-3.6, -1.6, .8, .5, .4, 0, TAU); c.ellipse(3.6, -.4, .6, .9, -.3, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(30,22,18,.9)'; c.lineWidth = .18; for (let i = 0; i < 14; i++) { const fx = -4.8 + i * .7, fy = -2.9 - Math.sin(i * 1.7) * .35 + (i > 9 ? -(i - 9) * .25 : 0); c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx - .5, fy + .9 + (i % 3) * .2); c.stroke(); }
  c.strokeStyle = 'rgba(150,130,110,.35)'; c.lineWidth = .14; for (let i = 0; i < 8; i++) { const fx = -3 + i * .8; c.beginPath(); c.moveTo(fx, -2.6); c.lineTo(fx - .3, -1.9); c.stroke(); }
  // ember cracks running along the hide
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,${120 + Math.round(40 * Math.sin(t * 7))},40,.8)`; c.lineWidth = .24;
  c.beginPath(); c.moveTo(-5.1, -.6); c.lineTo(-4.3, -.1); c.lineTo(-3.6, -.7); c.moveTo(3.1, .5); c.lineTo(3.9, -.2); c.lineTo(4.3, .4); c.stroke(); c.restore();
  // the hackles: a ridge of black spikes from the shoulders up the neck
  c.fillStyle = '#0c0807'; for (let i = 0; i < 7; i++) { const mx = 2.6 + i * .55, my = -3.7 - i * .2; c.beginPath(); c.moveTo(mx - .45, my + .55); c.lineTo(mx + .1 + Math.sin(t * 9 + i) * .15, my - 1.5 - (i % 2) * .5); c.lineTo(mx + .5, my + .4); c.fill(); }
  leg(-4.4, .7, 0, true, false); leg(3.7, 1.1, 2.9, false, false); // the near legs
  // the collar: black iron studded with spikes, a broken chain swinging from it
  c.save(); c.translate(4.9, -2.6); c.rotate(-.5);
  c.fillStyle = '#26262a'; c.fillRect(-.55, -1.9, 1.1, 3.8); c.strokeStyle = '#6a6a72'; c.lineWidth = .14; c.strokeRect(-.55, -1.9, 1.1, 3.8);
  c.fillStyle = '#8a8a94'; for (let i = 0; i < 4; i++) { const cy = -1.5 + i * 1; c.beginPath(); c.moveTo(.5, cy - .3); c.lineTo(1.4, cy); c.lineTo(.5, cy + .3); c.fill(); }
  c.restore();
  c.strokeStyle = '#4a4a52'; c.lineWidth = .22; const sw2 = Math.sin(t * 5) * .5 + gait * .3; for (let i = 0; i < 3; i++) { const lx = 4.6 + sw2 * i * .3, ly = -.6 + i * .75; c.beginPath(); c.ellipse(lx, ly, .22, .36, sw2 * .3, 0, TAU); c.stroke(); }
  // the head: a long skull with hide drawn tight, ears torn, the lips rotted back from every tooth
  const jaw = pose === 2 ? .95 : pose === 1 ? .4 : .12 + Math.max(0, Math.sin(t * 2.3)) * .08;
  c.save(); c.translate(5.6, -3); c.rotate(pose === 1 ? .28 : pose === 2 ? -.14 : Math.sin(t * 6) * .05);
  c.fillStyle = '#20170f'; c.beginPath(); c.moveTo(-1.3, -1); c.lineTo(-1, -3.4); c.lineTo(-.5, -2.4); c.lineTo(-.2, -3); c.lineTo(.2, -1.1); c.fill(); // a torn ear
  const hg = c.createLinearGradient(0, -1.8, 0, .8); hg.addColorStop(0, '#5a4b40'); hg.addColorStop(.6, '#2a1f18'); hg.addColorStop(1, '#120c09'); c.fillStyle = hg;
  c.beginPath(); c.moveTo(-1.7, -1.3); c.quadraticCurveTo(-.2, -2.2, 1.6, -1.5); c.quadraticCurveTo(3.4, -.9, 4.5, -.45); c.lineTo(4.6, .05); c.lineTo(.8, .25); c.quadraticCurveTo(-1, .9, -1.7, -1.3); c.fill(); ink(.28); c.stroke();
  c.strokeStyle = 'rgba(225,210,185,.45)'; c.lineWidth = .2; c.beginPath(); c.moveTo(-.9, -1.75); c.quadraticCurveTo(1.4, -1.6, 4.3, -.5); c.stroke(); // the bone of the brow and muzzle under the hide
  c.fillStyle = '#0a0606'; c.beginPath(); c.ellipse(4.25, -.42, .28, .17, .2, 0, TAU); c.fill(); // the nostril
  // the lower jaw, opening on the lunge
  c.save(); c.translate(-.2, .2); c.rotate(jaw * .5);
  c.fillStyle = '#1c130e'; c.beginPath(); c.moveTo(-.6, 0); c.lineTo(4, -.05); c.lineTo(3.7, .75); c.quadraticCurveTo(1.2, 1.1, -.4, .8); c.closePath(); c.fill(); ink(.22); c.stroke();
  c.fillStyle = '#7a2020'; c.fillRect(.2, -.05, 3.4, .3); // bare gum
  c.fillStyle = '#ece2cc'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(.5 + i * .58, .05); c.lineTo(.75 + i * .58, -.55 - (i === 0 ? .35 : 0)); c.lineTo(1 + i * .58, .05); c.fill(); }
  c.restore();
  c.fillStyle = '#7a2020'; c.fillRect(.2, .02, 3.6, .3); // the upper gum, the lip rotted away
  c.fillStyle = '#ece2cc'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(.4 + i * .6, .2); c.lineTo(.68 + i * .6, .85 + (i === 0 ? .4 : 0)); c.lineTo(.95 + i * .6, .2); c.fill(); }
  if (jaw > .3) { c.strokeStyle = 'rgba(220,200,190,.4)'; c.lineWidth = .1; c.beginPath(); c.moveTo(1.8, .3); c.quadraticCurveTo(2, 1 + jaw * .6, 2.3, .6 + jaw); c.stroke(); // a string of slaver
    c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(glowSprite('255,70,25', .5), .8, -1, 3.2, 3.2); c.restore(); }
  // the eye: a deep socket with an ember in it
  c.fillStyle = '#050303'; c.beginPath(); c.ellipse(.9, -.95, .62, .4, -.15, 0, TAU); c.fill();
  cEye(c, 1, -.95, .4, .85 + .15 * Math.sin(t * 8));
  c.restore();
  c.restore();
}

// ================================================================ v59: strikes that always find you (instead of standing still)
// The hound's lunge and the moth's dash home in on the Soul like a missile: they turn after you and keep coming until
// they reach you. The knight turns to keep you in its arc and lunges in as it swings. Dodging no longer saves you:
// every strike is parried (flick into the foe as it flashes blue) or it lands.
const HM = { TURN_H: 16, TURN_M: 13, MAX: 2.4 };
function hmSteer(z, h, sp, turn) { // turn the velocity toward the Soul, at a fixed speed
  const want = Math.atan2(H.y - z.y, H.x - z.x); let cur = Math.atan2(z.hm.vy, z.hm.vx), df = want - cur;
  while (df > Math.PI) df -= TAU; while (df < -Math.PI) df += TAU;
  const dist = Math.hypot(H.x - z.x, H.y - z.y), boost = 1 + Math.min(.8, z.hm.t * .5); sp *= boost; // it never orbits you: close in, it heads straight at you, and it speeds up the longer it chases
  cur = dist < 18 ? want : cur + clamp(df, -turn * h, turn * h); z.hm.vx = Math.cos(cur) * sp; z.hm.vy = Math.sin(cur) * sp;
  z.x = clamp(z.x + z.hm.vx * h, 2, 98); z.y = clamp(z.y + z.hm.vy * h, 2, 98); z.hm.t += h;
  (z.hm.trail = z.hm.trail || []).push({ x: z.x, y: z.y, t: z.t }); while (z.hm.trail.length && z.t - z.hm.trail[0].t > .3) z.hm.trail.shift();
  return cur;
}
const hmHound = (z, kill) => { const ca = Math.cos(z.ang), sa = Math.sin(z.ang); z.kvx = -ca * 30; z.kvy = -sa * 30;
  if (kill) { z.ph = 'gone'; z.t1 = z.t; z.life = z.t + .45; z.n = z.i + 1; burstParts(z.x, z.y, 18, '#5a4e46', 30, .6); }
  else { z.ph = 'rest'; z.t1 = z.t + .45; z.life += .65; } };
const hmMoth = (z, kill) => { z.trail.length = 0; if (kill) { z.dead = true; burstParts(z.x, z.y, 22, '#ffb3d2', 40, .6); dnEnd(z); return; }
  z.kvx = -Math.cos(z.an) * 95; z.kvy = -Math.sin(z.an) * 95; z.k++; z.ph = 'rest'; z.ft = -.5; };
// the Ash Hound: its lunge homes in
{ const _hu = MOB.hound.upd;
  MOB.hound.upd = function (z, h) {
    if (z.ph !== 'dash' || z.dead) return _hu.call(this, z, h);
    const hr = hitR(), sp = Math.min(200, 172 + R.d * 3);
    if (!z.hm) { z.hm = { vx: Math.cos(z.ang) * sp, vy: Math.sin(z.ang) * sp, t: 0 }; z.life += HM.MAX; }
    z.ang = hmSteer(z, h, sp, HM.TURN_H); z.sx = z.x - Math.cos(z.ang) * 8; z.sy = z.y - Math.sin(z.ang) * 8; z.t1 = z.t - .1;
    const d = Math.hypot(H.x - z.x, H.y - z.y);
    if (d < 9 + hr * .4 && pyToward(z.x, z.y)) { z.hm = null; pyLand(z, z.x, z.y, (kill) => hmHound(z, kill)); return false; }
    if (d < 5 + hr * .4) { z.hm = null; z.ph = 'rest'; z.t1 = z.t; burstParts(z.x, z.y, 8, '#5a4e46', 18, .4); return strike(); }
    if (z.hm.t > HM.MAX) { z.hm = null; z.ph = 'rest'; z.t1 = z.t; }
    return false;
  };
  const _hd = MOB.hound.draw;
  MOB.hound.draw = function (c, z, a) {
    if (z.hm && z.hm.trail) { const tr = z.hm.trail; c.save(); c.globalAlpha = a; c.lineCap = 'round';
      for (let i = 1; i < tr.length; i++) { const k = 1 - (z.t - tr[i].t) / .3; c.strokeStyle = `rgba(255,${Math.round(120 + 80 * k)},90,${(.55 * k).toFixed(3)})`; c.lineWidth = 6 * k + .5; c.beginPath(); c.moveTo(tr[i - 1].x, tr[i - 1].y); c.lineTo(tr[i].x, tr[i].y); c.stroke(); }
      c.restore(); }
    _hd.call(this, c, z, a);
  }; }
// Moth to the Flame: its dash homes in
{ const _mu = DN.moth.upd;
  DN.moth.upd = function (z, h) {
    if (z.ph !== 'dash' || z.dead) return _mu.call(this, z, h);
    const hr = hitR(), sp = z.sp * .85;
    if (!z.hm) { const a0 = Math.atan2(z.ey - z.y, z.ex - z.x); z.hm = { vx: Math.cos(a0) * sp, vy: Math.sin(a0) * sp, t: 0 }; }
    z.an = hmSteer(z, h, sp, HM.TURN_M); z.trail.push({ x: z.x, y: z.y, t: z.t }); while (z.trail.length && z.t - z.trail[0].t > .42) z.trail.shift();
    const d = Math.hypot(H.x - z.x, H.y - z.y);
    if (d < 7 + hr * .55 && pyToward(z.x, z.y)) { z.hm = null; pyLand(z, z.x, z.y, (kill) => hmMoth(z, kill)); return false; }
    if (d < 4 + hr * .55) { z.hm = null; z.k++; z.ph = 'rest'; z.ft = -.3; G.shake = Math.max(G.shake, .35); burstParts(z.x, z.y, 10, '#ffb3d2', 30, .35); z.trail.length = 0; z.kvx = -Math.cos(z.an) * 80; z.kvy = -Math.sin(z.an) * 80; return strike(); } // it strikes and swings back out
    if (z.hm.t > HM.MAX) { z.hm = null; z.k++; z.ph = 'rest'; z.ft = 0; }
    return false;
  }; }
// the Grave Knight: it keeps you in its arc as it raises the sword, and lunges in as it swings
{ const _ku = MOB.knight.upd;
  MOB.knight.upd = function (z, h) {
    const e = z.t - z.t1;
    if (z.ph === 'wind') { const want = Math.atan2(H.y - (z.y - 3), H.x - z.x); let df = want - z.lock; while (df > Math.PI) df -= TAU; while (df < -Math.PI) df += TAU; z.lock += clamp(df, -7 * h, 7 * h);
      const dd = Math.hypot(H.x - z.x, H.y - (z.y - 3)); if (dd > 15) { z.x = clamp(z.x + (H.x - z.x) / dd * 24 * h, 6, 94); z.y = clamp(z.y + (H.y - z.y + 3) / dd * 24 * h, 8, 94); } }
    if (z.ph === 'swing' && e < .2) {
      z.lock = Math.atan2(H.y - (z.y - 3), H.x - z.x);
      const dd = Math.hypot(H.x - z.x, H.y - (z.y - 3)), R0 = MOB.knight.R - 5;
      if (dd > R0) { const k = (dd - R0) / dd; z.x = clamp(z.x + (H.x - z.x) * k, 6, 94); z.y = clamp(z.y + (H.y - z.y + 3) * k, 8, 94); if (!z.lunged) { z.lunged = true; burstParts(z.x, z.y + 4, 8, '#5a4e46', 20, .35); } }
    } else z.lunged = false;
    return _ku.call(this, z, h);
  }; }
{ const de = typeof LANG !== 'undefined' && LANG === 'de', B = '<b style="color:#8fd0ff">';
  MOBS.hound.desc = de ? `Steigt aus der Asche, umkreist dich und <b class="r">springt dich an</b>. Sein Sprung findet dich immer: Blitzt er ${B}blau</b> auf, wisch IN ihn hinein, um zu <b>parieren</b>. Drei Paraden töten ihn.`
    : `Rises from the ash, circles you and <b class="r">lunges at you</b>. Its lunge always finds you: when it flashes ${B}blue</b>, flick INTO it to <b>parry</b>. Three parries kill it.`;
  MOBS.knight.desc = de ? `Geht auf dich zu, hebt das Schwert und <b class="r">schlägt nach dir</b>. Der Hieb findet dich immer: Blitzt er ${B}blau</b> auf, wisch IN ihn hinein, um zu <b>parieren</b>. Drei Paraden fällen ihn.`
    : `Walks at you, raises its sword and <b class="r">strikes at you</b>. The blow always finds you: when it flashes ${B}blue</b>, flick INTO it to <b>parry</b>. Three parries fell it.`;
  DN_DESC.moth = de ? `Eine riesige Motte nimmt dich ins Visier und <b class="r">stürzt im Takt auf dich zu</b>. Jeder Sturz verfolgt dich: Blitzt sie ${B}blau</b> auf, wisch IN sie hinein, um zu <b>parieren</b>. Drei Paraden töten sie.`
    : `A great moth locks on and <b class="r">dashes at you on the beat</b>. Each dash homes in on you: when it flashes ${B}blue</b>, flick INTO it to <b>parry</b>. Three parries kill it.`;
  PAT_DESC.moth = DN_DESC.moth;
  if (de) Object.assign(DE, { 'Its lunge always finds you. When the hound flashes blue, flick INTO it.': 'Sein Sprung findet dich immer. Blitzt der Hund blau auf, wisch IN ihn hinein.', 'Now! Flick into it!': 'Jetzt! Wisch hinein!' });
}
// only the dash itself hurts: a moth that has struck or been parried swings out and hovers harmlessly until it dives again
{ const _mo = DN.moth.upd; DN.moth.upd = function (z, h) {
    if (z.ph === 'dash') return _mo.call(this, z, h);
    const s0 = strike; strike = () => false; try { return _mo.call(this, z, h); } finally { strike = s0; } }; }
// a flick that carries the Soul right onto the foe still counts (at no distance there is no "toward" left to measure)
// (it must have been aimed at the foe from where the move began)
{ const _ptk = pyTrack; pyTrack = function (h) { _ptk(h); if (PY.moveT === PY.t) { PY.mx = H.x; PY.my = H.y; } }; }
{ const _pt2 = pyToward; pyToward = function (fx, fy) {
    if (Math.hypot(fx - H.x, fy - H.y) < 5 && PY.mx != null) {
      const dx = fx - PY.mx, dy = fy - PY.my, d = Math.hypot(dx, dy) || 1, f = PY.flick, v = pyVel(), sp = Math.hypot(v.vx, v.vy);
      if (sp > PY.MIN && PY.t - PY.moveT < PY.FRESH && (v.vx * dx + v.vy * dy) / (d * sp) > .57) return true;
      return !!(f && PY.t - f.t < .2 && (f.vx * dx + f.vy * dy) / d > .57);
    }
    return _pt2(fx, fy); }; }
