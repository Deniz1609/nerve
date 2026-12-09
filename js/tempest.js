'use strict';
// =====================================================================
// SILENT SOULS v78 - tempest: the engine of the v78 attacks (tempest_a.js .. tempest_d.js hold them; with the older
// ones that makes 300 foe attacks), the cuts (the Ash Hound pair and the Purse Strider are gone, moths and Orrery Mites
// come alone again) and who knows which attack (tpAssign, called at the end of tempest_d.js).
//
// New zone kinds, in W.lg like the others and pure functions of their own clock, so the test bot can look ahead:
//   inv    everything burns except the safe islands (o.safe, or o.smv(tt) for islands that move), inside o.area or the box
//   poly   a beam along a broken line (o.pts); o.run = seconds for the strike to run from the first point to the last
//   trail  the Soul's own wake: each point it leaves burns from lag to lag + life after it was laid (Z.trail)
//   cover  a harmless stone block: it stops the Soul and every shot, and shades the Soul from zones marked occ
//   wind / belt / slow   harmless: push the Soul (everywhere / inside a band), or slow it inside a shape
//   ghost  a mirrored Soul that has to dodge too;  rails  the Soul rides lines and flicks to change line;  grav  it falls
// Flags on any older zone: occ [x, y] or occDir (light that cover blocks), pale 'still' (pale blue: hurts only a Soul
// that moves) or 'move' (orange: only a Soul that stands still), shell [x, y] or 'sky' (a lobbed shell or a falling
// stone drawn while it warns), and Z.sring for rings whose gaps turn.
// =====================================================================

// ---------------------------------------------------------------- cuts
// The Ash Hounds (always two) and the Purse Strider were cheap: gone. Moths and Orrery Mites come alone again.
for (const k of ['hound', 'purse']) delete MOBS[k];
{ const fill = ['worm', 'bell', 'rope', 'orb', 'hand'];
  MOB_KINDS.forEach((l, i) => { for (const k of ['hound', 'purse']) { const j = l.indexOf(k); if (j >= 0) l.splice(j, 1); }
    for (let n = 0; l.length < 2 && n < 9; n++) { const k = fill[(i + n) % fill.length]; if (!l.includes(k) && MOBS[k]) l.push(k); } }); }
{ const _slC = startLevel; startLevel = function (cfg) { _slC(cfg); if (R && R.mobs) R.mobs = R.mobs.filter((k) => MOBS[k]); }; }
{ const _msT = DN.moth.spawn; DN.moth.spawn = function (d) { const a = _msT.call(this, d), b = a && a.pair;
  if (b) { const i = W.haz.indexOf(b); if (i >= 0) W.haz.splice(i, 1); a.pair = null; a.n = Math.round(a.n / .7); } return a; }; }
{ const _osT = MOB.orb.spawn; MOB.orb.spawn = function (d) { const i0 = W.haz.length; _osT.call(this, d); const a = W.haz[i0], b = a && a.pair;
  if (b) { const i = W.haz.indexOf(b); if (i >= 0) W.haz.splice(i, 1); a.pair = null; a.cnt += 3; } }; }

// ---------------------------------------------------------------- dense curtains of the new shots may hold up to 112 (the old cap of 64 stays for the rest)
{ const _shotT = shot;
  shot = function (x, y, vx, vy, r, o) {
    if (o && o.sh && R && !(R.laserLock || R.halt) && W.bullets.length >= 64 && W.bullets.length < 112) { const b = { x, y, vx, vy, r, t: 0, gz: false, pop: x > 0 && x < 100 && y > 0 && y < 100 ? 1 : 0 }; Object.assign(b, o); W.bullets.push(b); return b; }
    return _shotT(x, y, vx, vy, r, o);
  }; }

// ---------------------------------------------------------------- state and small helpers
const TP = { lx: null, ly: null, PALE_V: 9, hist: [] };
Object.assign(LGT, {
  pale: { hot: '#f2fbff', mid: '#5ccaff', deep: '#0a3a5a', g: '95,200,255' },
  amber: { hot: '#fff4dc', mid: '#ffa01e', deep: '#5a3000', g: '255,160,35' },
  sea: { hot: '#eafffd', mid: '#3fd6c8', deep: '#08413c', g: '70,215,200' },
  rust: { hot: '#fff0e0', mid: '#e0743a', deep: '#4a1c08', g: '225,120,60' },
});
const tpHot = (e, tt) => tt >= e.warn && tt < e.warn + e.on;
function tpInShape(s, x, y, m) {
  if (s.k === 'disc') return Math.hypot(x - s.x, y - s.y) < s.r + m;
  return x > s.x - m && x < s.x + s.w + m && y > s.y - m && y < s.y + s.h + m;
}
const tpSafe = (e, tt) => (e.smv ? e.smv(tt) : e.safe) || [];
const tpTint = (e, k) => `rgba(${Math.round(150 + 60 * k)},20,${e.th === 'void' || e.th === 'rose' ? 70 : 24},${(.1 + .26 * k).toFixed(3)})`;
const tpEdgeC = (k, a = 1) => `rgba(255,${Math.round(120 - 60 * k)},${Math.round(90 - 50 * k)},${((.5 + .45 * k) * a).toFixed(3)})`;
// does the segment cross the rectangle b? (Liang-Barsky)
function tpSegRect(x1, y1, x2, y2, b) {
  let t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1;
  for (const [p, q] of [[-dx, x1 - b.x], [dx, b.x + b.w - x1], [-dy, y1 - b.y], [dy, b.y + b.h - y1]]) {
    if (p === 0) { if (q < 0) return false; continue; }
    const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
  }
  return true;
}
// a polyline's length (cached) and how much of it burns at tt
function tpPolyLen(e) { if (e.L == null) { let L = 0; const cum = [0]; for (let i = 1; i < e.pts.length; i++) { L += Math.hypot(e.pts[i][0] - e.pts[i - 1][0], e.pts[i][1] - e.pts[i - 1][1]); cum.push(L); } e.L = L; e.cum = cum; } return e.L; }
const tpPolyHotLen = (e, tt) => { const L = tpPolyLen(e); return e.run ? L * clamp((tt - e.warn) / e.run, 0, 1) : L; };
function tpPolyDist(e, tt, x, y) {
  if (e.pmv) { const P = e.pmv(tt); let m = 1e9; for (let i = 1; i < P.length; i++) { const d = segPointDist(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], x, y); if (d < m) m = d; } return m; }
  const s = tpPolyHotLen(e, tt), P = e.pts; let m = 1e9;
  for (let i = 1; i < P.length; i++) { const c0 = e.cum[i - 1]; if (c0 >= s) break; const a = P[i - 1], b = P[i], c1 = e.cum[i]; let bx = b[0], by = b[1];
    if (c1 > s) { const f = (s - c0) / (c1 - c0); bx = a[0] + (b[0] - a[0]) * f; by = a[1] + (b[1] - a[1]) * f; }
    const d = segPointDist(a[0], a[1], bx, by, x, y); if (d < m) m = d; }
  return m;
}
function tpTrailHit(e, tt, x, y, rr) {
  const w = e.w / 2 + rr, w2 = w * w;
  for (const p of e.pts) { const a = tt - p.t; if (a < e.lag || a >= e.lag + e.life) continue; const dx = x - p.x, dy = y - p.y; if (dx * dx + dy * dy < w2) return true; }
  return false;
}
// is the Soul at x, y in the shade of a standing cover block, as seen from e's light? (cover blocks at the same moment)
function tpShaded(e, tt, x, y) {
  const dt = tt - e.t;
  for (const c of W.lg) {
    if (c.k !== 'cover' || !tpHot(c, c.t + dt)) continue;
    const b = { x: c.x + .5, y: c.y + .5, w: c.w - 1, h: c.h - 1 };
    if (e.occDir != null) { const a = e.occDir + Math.PI; if (tpSegRect(x, y, x + Math.cos(a) * 220, y + Math.sin(a) * 220, b)) return true; }
    else if (tpSegRect(e.occ[0], e.occ[1], x, y, b)) return true;
  }
  return false;
}
const tpPaleBites = (e) => { const sp = Math.hypot(H.vx || 0, H.vy || 0); return e.pale === 'still' ? sp > TP.PALE_V : sp <= TP.PALE_V; };
const tpMir = (e, x, y) => ({ x: e.ax === 'y' ? x : 100 - x, y: e.ax === 'x' ? y : 100 - y });
function tpGhostZ() { for (const e of W.lg) if (e.k === 'ghost' && tpHot(e, e.t)) return e; return null; }

// ---------------------------------------------------------------- spawning the new zones
Z.inv = (safe, o) => lgZ('inv', Object.assign(typeof safe === 'function' ? { smv: safe } : { safe }, o));
Z.poly = (pts, w, o) => lgZ('poly', Object.assign({ pts, w }, o));
// a polyline whose corner points move: pmv(tt) -> [[x, y], ...] (it all burns at once while hot)
Z.mpoly = (pmv, w, o) => { const e = lgZ('poly', Object.assign({ pmv, w }, o)); e.pts = pmv(0); return e; };
Z.cover = (x, y, w, h, o) => lgZ('cover', Object.assign({ x, y, w, h, th: 'bone', on: 6 }, o));
Z.wind = (vx, vy, o) => lgZ('wind', Object.assign({ vx, vy, on: 4 }, o));
Z.belt = (x, y, w, h, vx, vy, o) => lgZ('belt', Object.assign({ x, y, w, h, vx, vy, on: 4 }, o));
Z.slow = (s, f, o) => lgZ('slow', Object.assign({ s, f, on: 4, look: 'web' }, o));
Z.ghost = (ax, o) => lgZ('ghost', Object.assign({ ax, on: 5, th: 'pale' }, o));
Z.rails = (ys, o) => lgZ('rails', Object.assign({ ys, on: 5, th: 'silk' }, o));
Z.grav = (o) => lgZ('grav', Object.assign({ floor: 90, g: 300, jump: 100, on: 6, th: 'moon' }, o));
Z.shell = (x, y, r, from, o) => Z.disc(x, y, r, Object.assign({ shell: from }, o));
// a ring whose safe gaps turn at `spin` rad/s from the moment it appears
Z.sring = (x, y, r0, r1, tk, gaps, spin, o) => { const e = Z.ring(x, y, r0, r1, tk, Object.assign({ gaps }, o)), m0 = e.mv; e.gspin = spin; e.mv = (tt) => Object.assign(m0(tt), { gaps: gaps.map(([a, w]) => [a + spin * tt, w]) }); return e; };
// the Soul's own wake: laid for `lay` s, each point wet for `lag` s (at least the usual warning), then burning for `life` s
Z.trail = (o) => { const e = Object.assign({ k: 'trail', t: 0, th: 'ink', seed: Math.random() * 99, pts: [], lay: 5, lag: twarn(1) * 1.05, life: 2.4, w: 2.4 }, o);
  e.lag = Math.max(e.lag, twarn(1)); e.warn = e.lay; e.on = e.lag + e.life; W.lg.push(e); return e; };
// a floor that turns: inside it the Soul is carried round (x, y) at w rad/s
Z.turn = (x, y, r, w, o) => lgZ('turn', Object.assign({ x, y, r, w, on: 4, th: 'gold' }, o));
// a spoke of length R from a pivot that turns at w rad/s while it burns (it starts at angle a0)
Z.spoke = (px, py, R, a0, w, wd, o) => { const e = Z.seg(px, py, px + Math.cos(a0) * R, py + Math.sin(a0) * R, wd, Object.assign({ spk: w, ox: px, oy: py, bang: false }, o));
  e.mv = (tt) => { const a = a0 + w * Math.max(0, tt - e.warn); return { x2: px + Math.cos(a) * R, y2: py + Math.sin(a) * R }; }; return e; };
// a cone that sweeps from a0 to a1 while it burns; its whole sweep is shown while it warns
Z.wsweep = (x, y, a0, a1, span, len, o) => { const e = Z.wedge(x, y, a0, span, len, o), sw = (o && o.sweep) || 0; e.mv = (tt) => ({ a: lerp(a0, a1, clamp((tt - e.warn) / (sw || e.on), 0, 1)) }); e.wgeo = { a: (a0 + a1) / 2, span: Math.abs(a1 - a0) + span }; return e; };
// where the Soul was at fight time t (TP.hist keeps the last 8 s), and a pursuer that runs along that path `delay` s behind
function tpHistAt(t) { const A = TP.hist; if (!A.length || t >= A[A.length - 1].t) return { x: H.x, y: H.y };
  for (let i = A.length - 1; i > 0; i--) if (A[i - 1].t <= t) { const a = A[i - 1], b = A[i], f = (t - a.t) / ((b.t - a.t) || 1); return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f) }; }
  return { x: A[0].x, y: A[0].y }; }
Z.chaser = (delay, dur, r, o) => { const R0 = R.t, w = Math.max((o && o.warn) || twarn(1), twarn(1) * .98);
  return Z.body((u) => tpHistAt(R0 + w + u - delay), r, Object.assign({ on: dur, look: 'wisp', warn: w }, o)); };
const TP_KINDS = new Set(['inv', 'poly', 'trail', 'cover', 'wind', 'belt', 'slow', 'ghost', 'rails', 'grav', 'turn']);
const TP_NOHIT = new Set(['cover', 'wind', 'belt', 'slow', 'ghost', 'rails', 'grav', 'turn']);

// ---------------------------------------------------------------- hits
{ const _hitsT = LG.hits;
  LG.hits = function (e, tt, x, y, r) {
    const k = e.k;
    if (TP_NOHIT.has(k)) return false;
    if (k === 'inv') { if (!tpHot(e, tt)) return false; const rr = r * .5, A = e.area; if (A && !tpInShape(A, x, y, rr)) return false;
      const px = A && A.k !== 'disc' ? clamp(x, A.x, A.x + A.w) : x, py = A && A.k !== 'disc' ? clamp(y, A.y, A.y + A.h) : y; // a safe shape that touches the edge of the area carries on past it
      for (const s of tpSafe(e, tt)) if (!s.pre && tpInShape(s, px, py, rr * .3)) return false; return true; }
    if (k === 'poly') return tpHot(e, tt) && tpPolyDist(e, tt, x, y) < e.w / 2 + r * .5;
    if (k === 'trail') return tpTrailHit(e, tt, x, y, r * .5);
    if (e.pale && !tpPaleBites(e)) return false;
    if (!_hitsT(e, tt, x, y, r)) return false;
    return !((e.occ || e.occDir != null) && tpShaded(e, tt, x, y));
  }; }

// ---------------------------------------------------------------- what the new zones do to the Soul's movement
function tpPushOut(e) {
  const r = 1.8; if (!(H.x > e.x - r && H.x < e.x + e.w + r && H.y > e.y - r && H.y < e.y + e.h + r)) return;
  const dl = H.x - (e.x - r), dr = e.x + e.w + r - H.x, du = H.y - (e.y - r), dd = e.y + e.h + r - H.y, m = Math.min(dl, dr, du, dd);
  if (m === dl) H.x = e.x - r; else if (m === dr) H.x = e.x + e.w + r; else if (m === du) H.y = e.y - r; else H.y = e.y + e.h + r;
}
function tpRails(e, h, ly) {
  const ys = e.ys, dy = H.y - ly;
  if (e.idx == null) { let b = 0; ys.forEach((y, i) => { if (Math.abs(y - ly) < Math.abs(ys[b] - ly)) b = i; }); e.idx = b; e.acc = 0; e.ry = ly; }
  e.acc = e.acc * Math.exp(-h / .18) + dy;
  if (e.acc > 2.4 && e.idx < ys.length - 1) { e.idx++; e.acc = 0; lgS('tick'); } else if (e.acc < -2.4 && e.idx > 0) { e.idx--; e.acc = 0; lgS('tick'); }
  e.ry += clamp(ys[e.idx] - e.ry, -260 * h, 260 * h); H.y = e.ry;
}
function tpGrav(e, h, ly) {
  const dy = H.y - ly;
  if (e.vy == null) { e.vy = 0; e.gy = ly; e.up = 0; e.buf = 0; e.co = 0; e.gr = false; }
  e.up = Math.max(0, e.up * Math.exp(-h / .13) - dy); e.buf = Math.max(0, e.buf - h); if (e.up > 2.1) { e.buf = .14; e.up = 0; }
  e.co = e.gr ? .1 : Math.max(0, e.co - h);
  if (e.buf > 0 && e.co > 0) { e.vy = -e.jump; e.gr = false; e.co = 0; e.buf = 0; try { Snd.fx('parry', .18, 1.9); } catch (_) { } burstParts(H.x, e.floor, 5, '#d8e6ff', 16, .25, .7); }
  e.vy = Math.min(150, e.vy + e.g * h); e.gy += e.vy * h; const fl = e.floor - 2.4;
  if (e.gy >= fl) { e.gy = fl; e.vy = 0; e.gr = true; } else e.gr = false;
  H.y = e.gy;
}
{ const _hrT = heartRule;
  heartRule = function (h) {
    _hrT(h);
    if (!R || G.phase !== 'play' || !W.lg.length) { TP.lx = H.x; TP.ly = H.y; return; }
    const lx = TP.lx, ly = TP.ly, have = lx != null && Math.hypot(H.x - lx, H.y - ly) < 30;
    for (const e of W.lg) if (e.k === 'slow' && have && tpHot(e, e.t) && tpInShape(e.s, H.x, H.y, 0)) { H.x = lx + (H.x - lx) * e.f; H.y = ly + (H.y - ly) * e.f; }
    for (const e of W.lg) { if (!tpHot(e, e.t)) continue;
      if (e.k === 'wind') { H.x += e.vx * h; H.y += e.vy * h; }
      else if (e.k === 'belt' && tpInShape(e, H.x, H.y, 0)) { H.x += e.vx * h; H.y += e.vy * h; }
      else if (e.k === 'turn') { const dx = H.x - e.x, dy = H.y - e.y; if (dx * dx + dy * dy < e.r * e.r) { const a = e.w * h, ca = Math.cos(a), sa = Math.sin(a); H.x = e.x + dx * ca - dy * sa; H.y = e.y + dx * sa + dy * ca; } } }
    for (const e of W.lg) { if (!tpHot(e, e.t)) continue;
      if (e.k === 'rails') tpRails(e, h, have ? ly : H.y); else if (e.k === 'grav') tpGrav(e, h, have ? ly : H.y); }
    H.x = clamp(H.x, 1.5, 98.5); H.y = clamp(H.y, 1.5, 98.5);
    for (const e of W.lg) if (e.k === 'cover' && tpHot(e, e.t)) tpPushOut(e);
    H.x = clamp(H.x, 1.5, 98.5); H.y = clamp(H.y, 1.5, 98.5);
    TP.lx = H.x; TP.ly = H.y;
  }; }
{ const _slT = startLevel; startLevel = function (cfg) { TP.lx = TP.ly = null; TP.hist.length = 0; return _slT(cfg); }; }

// ---------------------------------------------------------------- the step: wakes, blocks that eat shots, the mirrored Soul
{ const _ssT = simStep;
  simStep = function (h) {
    if (R && G.phase === 'play') {
      const L = TP.hist[TP.hist.length - 1]; if (!L || R.t - L.t >= .03) TP.hist.push({ x: H.x, y: H.y, t: R.t }); while (TP.hist.length > 2 && R.t - TP.hist[0].t > 8) TP.hist.shift();
      for (const e of W.lg) {
        if (e.k === 'trail' && e.t < e.lay) { const p = e.pts[e.pts.length - 1]; if (!p || Math.hypot(H.x - p.x, H.y - p.y) > 1.7) e.pts.push({ x: H.x, y: H.y, t: e.t }); }
        // a mark that hunts the Soul until a moment before it strikes (o.chase = its speed, o.lock = how long before it stops)
        // a zone that does something every so often while it burns (e.every = [seconds, fn(e, time since it began)])
        if (e.every && e.t >= e.warn && e.t < e.warn + e.on) { e._et = (e._et || 0) + h; while (e._et >= e.every[0]) { e._et -= e.every[0]; e.every[1](e, e.t - e.warn); } }
        if (e.chase && e.t < e.warn - (e.lock != null ? e.lock : .45)) { const dx = H.x - e.x, dy = H.y - e.y, d = Math.hypot(dx, dy); if (d > .05) { const m = Math.min(d, e.chase * h); e.x += dx / d * m; e.y += dy / d * m; } }
      }
    }
    _ssT(h);
    for (let i = W.bullets.length - 1; i >= 0; i--) { const b = W.bullets[i]; if (b.lgb && b.sh && b.t > .3 && ((b.x < -18 && b.vx <= 0) || (b.x > 118 && b.vx >= 0) || (b.y < -18 && b.vy <= 0 && !b.ay) || (b.y > 118 && b.vy >= 0))) W.bullets.splice(i, 1); } // shots with a behaviour, far out and still going: gone
    if (G.phase !== 'play' || !R || !W.lg.length) return;
    let cov = null; for (const e of W.lg) if (e.k === 'cover' && tpHot(e, e.t)) (cov = cov || []).push(e);
    if (cov) for (let i = W.bullets.length - 1; i >= 0; i--) { const b = W.bullets[i];
      for (const e of cov) if (b.x > e.x - b.r * .5 && b.x < e.x + e.w + b.r * .5 && b.y > e.y - b.r * .5 && b.y < e.y + e.h + b.r * .5) { W.bullets.splice(i, 1); burstParts(b.x, b.y, 3, '#e2d6ba', 14, .25); break; } }
    const gz = tpGhostZ();
    if (gz && H.inv <= 0 && !(R.gold > 0)) {
      const g = tpMir(gz, H.x, H.y), hr = HIT_R * stats.hitMul; let hit = false;
      for (const e of W.lg) if (e !== gz && e.k !== 'trail' && LG.hits(e, e.t, g.x, g.y, hr)) { hit = true; break; }
      if (!hit && W.bullets.length) { const s = [H.x, H.y, H.px, H.py]; H.x = H.px = g.x; H.y = H.py = g.y;
        try { for (const b of W.bullets) if (shotDist(b) < hr) { hit = true; break; } } finally { H.x = s[0]; H.y = s[1]; H.px = s[2]; H.py = s[3]; } }
      if (hit) { burstParts(g.x, g.y, 16, '#bcd4ff', 30, .45); hurt(); }
    }
  }; }
{ const _sfT = lgStrikeFx;
  lgStrikeFx = function (e) {
    if (!TP_KINDS.has(e.k)) return _sfT(e);
    const T = LGT[e.th] || LGT.ember;
    if (e.k === 'inv') { lgS('burst'); G.shake = Math.max(G.shake, .4); for (let i = 0; i < 14; i++) { const x = rand(4, 96), y = rand(4, 96); if (LG.hits(e, e.warn + .01, x, y, 0)) burstParts(x, y, 1, Math.random() < .5 ? T.mid : T.hot, 24, .4); } }
    else if (e.k === 'poly') { lgS(e.snd || 'zap'); const P = e.pts; for (let i = 0; i < 8; i++) { const j = randi(1, P.length - 1), f = Math.random(); burstParts(lerp(P[j - 1][0], P[j][0], f), lerp(P[j - 1][1], P[j][1], f), 1, T.hot, 24, .35); } }
    else if (e.k === 'cover') { lgS('impact'); G.shake = Math.max(G.shake, .2); burstParts(e.x + e.w / 2, e.y + e.h, 6, '#bfb39a', 18, .35); }
    else if (e.k === 'ghost') lgS('swap');
    else if (e.k === 'rails') lgS('note', 2);
    else if (e.k === 'grav') { try { Snd.fx('dark-cast', .3, 1.3); } catch (_) { } }
    else if (e.k === 'wind') lgS('rumble', .6);
  }; }

// ---------------------------------------------------------------- drawing
const TPD = {};
function tpShapePath(c, g) {
  c.beginPath();
  switch (g.k) {
    case 'band': c.rect(g.x, g.y, g.w, g.h); break;
    case 'disc': c.arc(g.x, g.y, Math.max(.1, g.r), 0, TAU); break;
    case 'wedge': c.moveTo(g.x, g.y); c.arc(g.x, g.y, g.len, g.a - g.span / 2, g.a + g.span / 2); c.closePath(); break;
    case 'ring': { const ro = g.r + g.tk / 2, ri = Math.max(0, g.r - g.tk / 2); c.arc(g.x, g.y, ro, 0, TAU); c.moveTo(g.x + ri, g.y); c.arc(g.x, g.y, ri, 0, TAU, true); break; }
    case 'seg': { const a = Math.atan2(g.y2 - g.y1, g.x2 - g.x1), nx = -Math.sin(a) * g.w / 2, ny = Math.cos(a) * g.w / 2;
      c.moveTo(g.x1 + nx, g.y1 + ny); c.lineTo(g.x2 + nx, g.y2 + ny); c.lineTo(g.x2 - nx, g.y2 - ny); c.lineTo(g.x1 - nx, g.y1 - ny); c.closePath(); break; }
    case 'lune': c.arc(g.x, g.y, g.r, 0, TAU); c.moveTo(g.ox + g.or, g.oy); c.arc(g.ox, g.oy, g.or, 0, TAU, true); break;
    default: c.rect(-2, -2, 104, 104);
  }
}
function tpCenter(g) {
  if (g.k === 'band') return { x: clamp(g.x + g.w / 2, 6, 94), y: clamp(g.y + g.h / 2, 6, 94) };
  if (g.k === 'seg') { const dx = g.x2 - g.x1, dy = g.y2 - g.y1, l2 = dx * dx + dy * dy || 1, t = clamp(((50 - g.x1) * dx + (50 - g.y1) * dy) / l2, 0, 1); return { x: clamp(g.x1 + dx * t, 6, 94), y: clamp(g.y1 + dy * t, 6, 94) }; }
  if (g.k === 'wedge') return { x: clamp(g.x + Math.cos(g.a) * g.len * .4, 6, 94), y: clamp(g.y + Math.sin(g.a) * g.len * .4, 6, 94) };
  return { x: clamp(g.x, 6, 94), y: clamp(g.y, 6, 94) };
}
// pale blue: stand still (a pause sign); orange: keep moving (running chevrons)
function tpPaleGlyph(c, x, y, still, k) {
  const rgb = still ? '120,205,255' : '255,165,45';
  c.save(); c.translate(x, y); c.fillStyle = 'rgba(8,10,18,.78)'; c.beginPath(); c.arc(0, 0, 3.2, 0, TAU); c.fill();
  c.strokeStyle = `rgba(${rgb},${(.7 + .3 * k).toFixed(3)})`; c.lineWidth = .55; c.stroke();
  c.fillStyle = c.strokeStyle;
  if (still) { c.fillRect(-1.3, -1.5, .9, 3); c.fillRect(.4, -1.5, .9, 3); }
  else { c.lineWidth = .6; const o = (G.time * 3) % 1 * .8; for (const s of [-1, .4]) { c.beginPath(); c.moveTo(s - .6 + o, -1.4); c.lineTo(s + .6 + o, 0); c.lineTo(s - .6 + o, 1.4); c.stroke(); } }
  c.restore();
}
function tpPaleWarn(c, e, g, k) {
  const still = e.pale === 'still', rgb = still ? '110,200,255' : '255,160,40';
  tpShapePath(c, g); c.fillStyle = `rgba(${rgb},${(.1 + .22 * k).toFixed(3)})`; c.fill('evenodd');
  c.strokeStyle = `rgba(${rgb},${(.55 + .4 * k).toFixed(3)})`; c.lineWidth = .45; c.setLineDash([1.6, 1.2]); c.lineDashOffset = -G.time * 9; c.stroke(); c.setLineDash([]);
  const p = tpCenter(g); tpPaleGlyph(c, p.x, p.y, still, k);
}
function tpPaleHot(c, e, g) { // a pale zone while it burns: its colour, and the sign along a ring
  const still = e.pale === 'still', rgb = still ? '110,200,255' : '255,160,40';
  tpShapePath(c, g); c.fillStyle = `rgba(${rgb},.5)`; c.fill('evenodd'); c.strokeStyle = still ? 'rgba(225,242,255,.9)' : 'rgba(255,228,175,.9)'; c.lineWidth = .5; c.stroke();
  if (g.k === 'ring') { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + e.seed, x = g.x + Math.cos(a) * g.r, y = g.y + Math.sin(a) * g.r; if (x > 3 && x < 97 && y > 3 && y < 97) tpPaleGlyph(c, x, y, still, 1); } }
  else { const p = tpCenter(g); tpPaleGlyph(c, p.x, p.y, still, 1); }
}
function tpHull(e, cv) { // the shadow a block throws: hull of its corners and the corners pushed far away from the light
  const P = [[cv.x, cv.y], [cv.x + cv.w, cv.y], [cv.x + cv.w, cv.y + cv.h], [cv.x, cv.y + cv.h]], Q = P.slice();
  for (const p of P) { let dx, dy; if (e.occDir != null) { dx = Math.cos(e.occDir); dy = Math.sin(e.occDir); } else { dx = p[0] - e.occ[0]; dy = p[1] - e.occ[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; } Q.push([p[0] + dx * 220, p[1] + dy * 220]); }
  Q.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of Q) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = Q.length - 1; i >= 0; i--) { const p = Q[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
function tpShade(c, e, g, tt, hot) {
  const dt = tt - e.t, hulls = [];
  for (const k of W.lg) if (k.k === 'cover' && k.t + dt >= k.warn * .3 && k.t + dt < k.warn + k.on) hulls.push(tpHull(e, k));
  if (!hulls.length) return;
  c.save(); tpShapePath(c, g); c.clip('evenodd');
  c.beginPath(); for (const P of hulls) { c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.closePath(); }
  if (hot) { c.fillStyle = 'rgba(14,20,38,.86)'; c.fill(); c.strokeStyle = 'rgba(200,225,255,.6)'; c.lineWidth = .35; c.stroke(); }
  else { c.fillStyle = 'rgba(120,175,255,.17)'; c.fill(); c.strokeStyle = 'rgba(205,228,255,.65)'; c.lineWidth = .35; c.setLineDash([1, 1]); c.stroke(); c.setLineDash([]); }
  c.restore();
}
function tpShell(c, e, g, k) { // a lobbed shell (or a stone that falls from the sky) on its way to the mark
  const u = ease(clamp(k, 0, 1)); let x, y;
  if (e.shell === 'sky') { x = g.x; y = g.y - (1 - u) * (g.y + 14); } else { x = lerp(e.shell[0], g.x, u); y = lerp(e.shell[1], g.y, u) - Math.sin(Math.PI * u) * 22; }
  c.fillStyle = `rgba(0,0,0,${(.12 + .25 * u).toFixed(3)})`; c.beginPath(); c.ellipse(g.x, g.y, g.r * .45 * (.3 + .7 * u), g.r * .25 * (.3 + .7 * u), 0, 0, TAU); c.fill();
  c.save(); c.translate(x, y); c.rotate(G.time * 5 + e.seed); const r = 1.6 + .6 * u, T = LGT[e.th] || LGT.ember;
  c.drawImage(glowSprite(T.g, .35), -r * 2.6, -r * 2.6, r * 5.2, r * 5.2);
  c.fillStyle = e.shell === 'sky' ? T.deep : '#2a2622'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = T.mid; c.lineWidth = .3; c.stroke();
  c.fillStyle = T.hot; c.beginPath(); c.arc(r * .7, -r * .7, .45 + .25 * Math.sin(G.time * 30), 0, TAU); c.fill();
  c.restore();
}
{ const _wT = lgWarn, _hotT = lgHot;
  const withGaps = (fn, c, e, g, a, b, d) => { if (g.gaps && g.gaps !== e.gaps) { const kp = e.gaps; e.gaps = g.gaps; try { fn(c, e, g, a, b, d); } finally { e.gaps = kp; } } else fn(c, e, g, a, b, d); };
  lgWarn = function (c, e, g, T, k, tt) {
    if (TPD[e.k]) return TPD[e.k](c, e, g, T, k, tt, false);
    if (e.tether && g.k === 'body') { const p = e.path(0); c.strokeStyle = lgA(T.g, .2 + .3 * k); c.lineWidth = .4; c.setLineDash([1, 1.2]); c.beginPath(); c.moveTo(e.tether[0], e.tether[1]); c.lineTo(p.x, p.y); c.stroke(); c.setLineDash([]); }
    if (e.pale) tpPaleWarn(c, e, g, k); else withGaps(_wT, c, e, g, T, k, tt);
    if (e.shell) tpShell(c, e, g, k);
    if (e.occ || e.occDir != null) tpShade(c, e, g, tt, false);
    if (e.spk) { const a0 = Math.atan2(g.y2 - g.y1, g.x2 - g.x1), L = Math.hypot(g.x2 - g.x1, g.y2 - g.y1) * .62, d = Math.sign(e.spk), a1 = a0 + d * 1.1; // which way it will turn
      c.strokeStyle = lgA(T.g, .35 + .5 * k); c.lineWidth = .45; c.beginPath(); c.arc(g.x1, g.y1, L, Math.min(a0, a1), Math.max(a0, a1)); c.stroke();
      const tx = g.x1 + Math.cos(a1) * L, ty = g.y1 + Math.sin(a1) * L, da = a1 + d * Math.PI / 2; c.fillStyle = c.strokeStyle; c.beginPath(); c.moveTo(tx + Math.cos(da) * 1.6, ty + Math.sin(da) * 1.6); c.lineTo(tx + Math.cos(da + 2.4) * 1.4, ty + Math.sin(da + 2.4) * 1.4); c.lineTo(tx + Math.cos(da - 2.4) * 1.4, ty + Math.sin(da - 2.4) * 1.4); c.closePath(); c.fill(); }
    if (e.chase && tt >= e.warn - (e.lock != null ? e.lock : .45) && g.r) { c.strokeStyle = `rgba(255,236,220,${(.5 + .4 * k).toFixed(3)})`; c.lineWidth = .4; c.beginPath(); // locked: a bracket round the mark
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; c.moveTo(g.x + Math.cos(a - .3) * (g.r + 1.6), g.y + Math.sin(a - .3) * (g.r + 1.6)); c.arc(g.x, g.y, g.r + 1.6, a - .3, a + .3); } c.stroke(); }
  };
  lgHot = function (c, e, g, T, fl, u) {
    if (TPD[e.k]) return TPD[e.k](c, e, g, T, 1, e.warn + u, true);
    if (e.pale) return tpPaleHot(c, e, g);
    if (e.tether && g.k === 'body') { const p = LG.links(e, e.warn + u)[0]; c.strokeStyle = lgA(T.g, .6); c.lineWidth = .5; c.beginPath(); c.moveTo(e.tether[0], e.tether[1]); c.lineTo(p.x, p.y); c.stroke(); }
    withGaps(_hotT, c, e, g, T, fl, u);
    if (e.occ || e.occDir != null) tpShade(c, e, g, e.warn + u, true);
  }; }
// the islands as a path: the area with holes, or the holes alone
function tpInvPath(c, A, S) { c.beginPath(); c.rect(A.x, A.y, A.w, A.h);
  for (const s of S) { if (s.k === 'disc') { c.moveTo(s.x + s.r, s.y); c.arc(s.x, s.y, s.r, 0, TAU, true); } else { c.moveTo(s.x, s.y); c.lineTo(s.x, s.y + s.h); c.lineTo(s.x + s.w, s.y + s.h); c.lineTo(s.x + s.w, s.y); c.closePath(); } } }
function tpSafePath(c, S) { c.beginPath(); for (const s of S) { if (s.k === 'disc') { c.moveTo(s.x + s.r, s.y); c.arc(s.x, s.y, s.r, 0, TAU); } else c.rect(s.x, s.y, s.w, s.h); } }
// islands that are coming (dashed, not safe yet) and islands that are about to sink (they blink red)
function tpPre(c, P) { if (!P.length) return; tpSafePath(c, P); c.strokeStyle = 'rgba(255,244,210,.55)'; c.lineWidth = .4; c.setLineDash([.8, 1]); c.lineDashOffset = G.time * 4; c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(255,244,210,.05)'; c.fill(); }
function tpDying(c, V) { const D = V.filter((s) => s.die > 0); if (!D.length) return; for (const s of D) { const bl = Math.sin(G.time * (14 + 10 * s.die)) > 0; if (!bl) continue; tpSafePath(c, [s]); c.strokeStyle = `rgba(255,70,50,${(.5 + .45 * s.die).toFixed(3)})`; c.lineWidth = .7; c.stroke(); } }
const tpMid = (s) => (s.k === 'disc' ? [s.x, s.y] : [s.x + s.w / 2, s.y + s.h / 2]);
TPD.inv = (c, e, g, T, k, tt, hot) => {
  const A = e.area || { x: -2, y: -2, w: 104, h: 104 }, S0 = tpSafe(e, tt), S = S0.filter((s) => !s.pre), V = S.filter((s) => !s.q), P = S0.filter((s) => s.pre);
  tpPre(c, P);
  if (!hot) {
    tpInvPath(c, A, S); c.fillStyle = tpTint(e, k); c.fill();
    if (e.smv && !e.notrack) { // where the islands go: a dotted track from now to the end
      const n = 14, t1 = e.warn + e.on, tr = []; for (let i = 0; i <= n; i++) tr.push(e.smv(lerp(tt, t1, i / n)));
      c.strokeStyle = `rgba(255,244,210,${(.25 + .3 * k).toFixed(3)})`; c.lineWidth = .35; c.setLineDash([.6, 1.4]);
      for (let j = 0; j < S0.length; j++) { if (S0[j].q) continue; c.beginPath(); tr.forEach((L, i) => { const p = tpMid(L[j] || S0[j]); if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke(); }
      c.setLineDash([]);
    }
    tpSafePath(c, V); c.fillStyle = `rgba(255,244,210,${(.07 + .1 * k).toFixed(3)})`; c.fill();
    c.strokeStyle = `rgba(255,244,210,${(.55 + .4 * k).toFixed(3)})`; c.lineWidth = .5; c.setLineDash([1.4, 1]); c.lineDashOffset = -G.time * 6; c.stroke(); c.setLineDash([]); tpDying(c, V);
    if (e.area) { c.strokeStyle = tpEdgeC(k); c.lineWidth = .4; c.setLineDash([1.6, 1.2]); c.strokeRect(A.x, A.y, A.w, A.h); c.setLineDash([]); }
  } else {
    const kick = clamp(1 - (tt - e.warn) / .12, 0, 1);
    tpInvPath(c, A, S); c.fillStyle = lgA(T.g, .5 + .04 * Math.sin(G.time * 30)); c.fill();
    if (kick > 0) { c.fillStyle = `rgba(255,255,255,${(.5 * kick).toFixed(3)})`; c.fill(); }
    tpSafePath(c, V); c.strokeStyle = T.hot; c.lineWidth = .9; c.stroke(); c.strokeStyle = 'rgba(255,244,210,.95)'; c.lineWidth = .35; c.stroke(); tpDying(c, V);
    if (e.area) { c.strokeStyle = T.hot; c.lineWidth = .5; c.strokeRect(A.x, A.y, A.w, A.h); }
  }
};
TPD.poly = (c, e, g, T, k, tt, hot) => {
  if (e.pmv) { const P = e.pmv(tt); if (P.length < 2) return; c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]);
    if (!hot) { c.strokeStyle = tpEdgeC(k, .45); c.lineWidth = e.w + .8; c.stroke(); c.strokeStyle = tpTint(e, k); c.lineWidth = e.w; c.stroke(); c.strokeStyle = lgA(T.g, .3 + .5 * k); c.lineWidth = .3; c.setLineDash([1.6, 1.2]); c.lineDashOffset = -G.time * 9; c.stroke(); c.setLineDash([]); }
    else { c.strokeStyle = lgA(T.g, .22); c.lineWidth = e.w * 2.4; c.stroke(); c.strokeStyle = T.mid; c.lineWidth = e.w; c.stroke(); c.strokeStyle = T.hot; c.lineWidth = e.w * .38; c.stroke(); }
    return; }
  const P = e.pts; tpPolyLen(e);
  const line = (s) => { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) { if (e.cum[i] <= s) c.lineTo(P[i][0], P[i][1]); else { const f = (s - e.cum[i - 1]) / ((e.cum[i] - e.cum[i - 1]) || 1); c.lineTo(lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f)); break; } } };
  if (!hot) {
    line(e.L); c.strokeStyle = tpEdgeC(k, .45); c.lineWidth = e.w + .8; c.stroke(); c.strokeStyle = tpTint(e, k); c.lineWidth = e.w; c.stroke();
    c.strokeStyle = lgA(T.g, .3 + .5 * k); c.lineWidth = .3; c.setLineDash([1.6, 1.2]); c.lineDashOffset = -G.time * 9; line(e.L * Math.min(1, k * 1.4)); c.stroke(); c.setLineDash([]);
    if (e.bang !== false) bangMark(c, clamp(P[0][0], 4.5, 95.5), clamp(P[0][1], 4.5, 95.5), k, 1, .7);
  } else {
    const kick = clamp(1 - (tt - e.warn) / .12, 0, 1); line(tpPolyHotLen(e, tt));
    c.strokeStyle = lgA(T.g, .22); c.lineWidth = e.w * 2.4; c.stroke(); c.strokeStyle = T.mid; c.lineWidth = e.w; c.stroke();
    c.strokeStyle = kick > 0 ? '#fff' : T.hot; c.lineWidth = e.w * (.38 + .3 * kick); c.stroke();
    if (e.run && tt - e.warn < e.run) { const s = tpPolyHotLen(e, tt); let i = 1; while (i < P.length - 1 && e.cum[i] < s) i++; const f = clamp((s - e.cum[i - 1]) / ((e.cum[i] - e.cum[i - 1]) || 1), 0, 1);
      const x = lerp(P[i - 1][0], P[i][0], f), y = lerp(P[i - 1][1], P[i][1], f); c.drawImage(glowSprite(T.g, .7), x - 5, y - 5, 10, 10); }
  }
};
TPD.trail = (c, e, g, T, k, tt) => {
  const P = e.pts; if (P.length < 2) return;
  const st = (p) => { const a = tt - p.t; return a < e.lag * .55 ? 0 : a < e.lag ? 1 : a < e.lag + e.life ? 2 : 3; };
  for (const pass of [0, 1, 2]) {
    c.beginPath(); let open = false, any = false;
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (st(a) !== pass || Math.abs(b.x - a.x) + Math.abs(b.y - a.y) > 8) { open = false; continue; } if (!open) { c.moveTo(a.x, a.y); open = true; } c.lineTo(b.x, b.y); any = true; }
    if (!any) continue;
    if (pass === 0) { c.strokeStyle = 'rgba(255,120,90,.4)'; c.lineWidth = .6; c.stroke(); }
    else if (pass === 1) { c.strokeStyle = tpTint(e, .9); c.lineWidth = e.w; c.stroke(); c.strokeStyle = tpEdgeC(.8); c.lineWidth = .35; c.setLineDash([1, 1]); c.stroke(); c.setLineDash([]); }
    else { c.strokeStyle = lgA(T.g, .25); c.lineWidth = e.w * 2.2; c.stroke(); c.strokeStyle = T.mid; c.lineWidth = e.w; c.stroke(); c.strokeStyle = T.hot; c.lineWidth = e.w * .35; c.stroke(); }
  }
};
TPD.cover = () => { };
TPD.turn = (c, e, g, T, k, tt, hot) => {
  const a = hot ? 1 : .3 + .7 * k, rot = G.time * e.w * (hot ? 1 : .3);
  c.strokeStyle = lgA(T.g, .5 * a); c.lineWidth = .45; c.beginPath(); c.arc(e.x, e.y, e.r, 0, TAU); c.stroke();
  c.fillStyle = lgA(T.g, (hot ? .07 : .04) * a); c.fill();
  c.strokeStyle = lgA(T.g, .45 * a); c.lineWidth = .4;
  for (const f of [.4, .7, .95]) for (let i = 0; i < 4; i++) { const a0 = rot * (1.2 - f * .3) + i * Math.PI / 2, a1 = a0 + .7 * Math.sign(e.w); c.beginPath(); c.arc(e.x, e.y, e.r * f, Math.min(a0, a1), Math.max(a0, a1)); c.stroke();
    const tx = e.x + Math.cos(a1) * e.r * f, ty = e.y + Math.sin(a1) * e.r * f, da = a1 + Math.sign(e.w) * Math.PI / 2; c.beginPath(); c.moveTo(tx + Math.cos(da - 2.5) * 1.3, ty + Math.sin(da - 2.5) * 1.3); c.lineTo(tx, ty); c.lineTo(tx + Math.cos(da + 2.5) * 1.3, ty + Math.sin(da + 2.5) * 1.3); c.stroke(); }
};
function tpDrawCover(c, e) {
  const tt = e.t, k = clamp(tt / e.warn, 0, 1), T = LGT[e.th] || LGT.bone;
  c.globalAlpha = tt > e.warn + e.on ? clamp(1 - (tt - e.warn - e.on) / LG.FADE, 0, 1) : 1;
  if (tt < e.warn) { // it rises out of the floor: its outline, and the stone growing into it
    c.strokeStyle = `rgba(255,244,210,${(.3 + .5 * k).toFixed(3)})`; c.lineWidth = .4; c.setLineDash([1.2, 1]); c.strokeRect(e.x, e.y, e.w, e.h); c.setLineDash([]);
    const hh = e.h * ease(k); c.fillStyle = 'rgba(46,40,34,.9)'; c.fillRect(e.x, e.y + e.h - hh, e.w, hh);
  } else {
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(e.x + .8, e.y + .8, e.w, e.h); // a drop shadow
    c.fillStyle = '#3a332b'; c.fillRect(e.x, e.y, e.w, e.h);
    c.fillStyle = '#564b3f'; c.fillRect(e.x, e.y, e.w, Math.min(1.4, e.h * .3)); c.fillRect(e.x, e.y, Math.min(1, e.w * .25), e.h);
    c.strokeStyle = 'rgba(20,16,12,.7)'; c.lineWidth = .25; c.beginPath(); // masonry
    for (let y = e.y + 3; y < e.y + e.h - .5; y += 3) { c.moveTo(e.x + .3, y); c.lineTo(e.x + e.w - .3, y); }
    for (let y = e.y, r = 0; y < e.y + e.h - .5; y += 3, r++) for (let x = e.x + (r % 2 ? 2 : 3.5); x < e.x + e.w - .5; x += 3.5) { c.moveTo(x, y); c.lineTo(x, Math.min(y + 3, e.y + e.h)); }
    c.stroke(); c.strokeStyle = lgA(T.g, .75); c.lineWidth = .4; c.strokeRect(e.x, e.y, e.w, e.h);
  }
  c.globalAlpha = 1;
}
{ const _dzT = lgDrawZones; lgDrawZones = function (c) { _dzT(c); if (!W.lg.length || !W.lg.some((e) => e.k === 'cover')) return; c.save(); for (const e of W.lg) if (e.k === 'cover') tpDrawCover(c, e); c.restore(); }; }
TPD.wind = (c, e, g, T, k, tt, hot) => {
  const a = Math.atan2(e.vy, e.vx), ca = Math.cos(a), sa = Math.sin(a), sp = Math.hypot(e.vx, e.vy);
  c.strokeStyle = `rgba(225,238,255,${(hot ? .34 : .1 + .22 * k).toFixed(3)})`; c.lineWidth = .35; c.beginPath();
  for (let i = 0; i < 20; i++) { const s = (i * 37.7 + e.seed * 13) % 104 - 52, run = ((G.time * (hot ? sp * 2.4 : 22) + i * 53) % 150) - 75, L = 5 + (i % 3) * 3;
    const px = 50 + ca * run - sa * s, py = 50 + sa * run + ca * s; c.moveTo(px, py); c.lineTo(px - ca * L, py - sa * L); }
  c.stroke();
  if (!hot) { c.save(); c.translate(50, 50); c.rotate(a); c.strokeStyle = `rgba(225,238,255,${(.25 + .5 * k).toFixed(3)})`; c.lineWidth = 1.1; const o = (G.time * 1.4) % 1 * 6;
    for (const x of [-8, 0, 8]) { c.beginPath(); c.moveTo(x + o - 3, -4.5); c.lineTo(x + o + 1.5, 0); c.lineTo(x + o - 3, 4.5); c.stroke(); } c.restore(); }
};
TPD.belt = (c, e, g, T, k, tt, hot) => {
  const a = Math.atan2(e.vy, e.vx), ca = Math.cos(a), sa = Math.sin(a);
  c.fillStyle = hot ? 'rgba(40,34,28,.45)' : `rgba(40,34,28,${(.15 + .25 * k).toFixed(3)})`; c.fillRect(e.x, e.y, e.w, e.h);
  c.strokeStyle = hot ? lgA(T.g, .6) : tpEdgeC(k, .7); c.lineWidth = .4; c.strokeRect(e.x, e.y, e.w, e.h);
  c.save(); c.beginPath(); c.rect(e.x, e.y, e.w, e.h); c.clip(); c.strokeStyle = lgA(T.g, hot ? .55 : .2 + .3 * k); c.lineWidth = .5;
  const step = 5, off = (G.time * Math.hypot(e.vx, e.vy) * (hot ? 1 : .3)) % step, cx = e.x + e.w / 2, cy = e.y + e.h / 2, L = Math.hypot(e.w, e.h) / 2 + step;
  for (let s = -L; s < L; s += step) for (let q = -L; q < L; q += step) { const px = cx + ca * (s + off) - sa * q, py = cy + sa * (s + off) + ca * q; if (px < e.x - 2 || px > e.x + e.w + 2 || py < e.y - 2 || py > e.y + e.h + 2) continue;
    c.beginPath(); c.moveTo(px - ca * 1 - sa * 1.2, py - sa * 1 + ca * 1.2); c.lineTo(px, py); c.lineTo(px - ca * 1 + sa * 1.2, py - sa * 1 - ca * 1.2); c.stroke(); }
  c.restore();
};
TPD.slow = (c, e, g, T, k, tt, hot) => {
  const s = e.s, al = hot ? 1 : .3 + .7 * k;
  c.save(); c.globalAlpha *= al;
  if (s.k === 'disc') { c.beginPath(); c.arc(s.x, s.y, s.r, 0, TAU); } else { c.beginPath(); c.rect(s.x, s.y, s.w, s.h); }
  c.fillStyle = e.look === 'web' ? 'rgba(230,225,210,.08)' : lgA(T.g, .16); c.fill(); c.strokeStyle = lgA(T.g, .5); c.lineWidth = .35; c.setLineDash([1, 1]); c.stroke(); c.setLineDash([]);
  c.clip(); c.strokeStyle = e.look === 'web' ? 'rgba(235,230,215,.4)' : lgA(T.g, .35); c.lineWidth = .25;
  const cx = s.k === 'disc' ? s.x : s.x + s.w / 2, cy = s.k === 'disc' ? s.y : s.y + s.h / 2, R0 = s.k === 'disc' ? s.r : Math.hypot(s.w, s.h) / 2;
  c.beginPath();
  if (e.look === 'web') { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + e.seed; c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * R0, cy + Math.sin(a) * R0); } for (let r = 3; r < R0; r += 3.2) { for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU + e.seed, px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r; if (i) c.lineTo(px, py); else c.moveTo(px, py); } } }
  else for (let i = 0; i < 14; i++) { const a = e.seed * 7 + i * 2.4, r = (i * 7.3) % R0, px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r, rr = .6 + (i % 3) * .4 + .3 * Math.sin(G.time * 3 + i); c.moveTo(px + rr, py); c.arc(px, py, rr, 0, TAU); }
  c.stroke(); c.restore();
};
TPD.ghost = (c, e, g, T, k, tt, hot) => {
  c.strokeStyle = `rgba(170,205,255,${(hot ? .35 : .2 + .5 * k).toFixed(3)})`; c.lineWidth = .4; c.setLineDash([1.4, 1.4]); c.lineDashOffset = -G.time * 5; c.beginPath();
  if (e.ax === 'x') { c.moveTo(50, -2); c.lineTo(50, 102); } else if (e.ax === 'y') { c.moveTo(-2, 50); c.lineTo(102, 50); } else { c.arc(50, 50, 3 + 1 * Math.sin(G.time * 4), 0, TAU); c.moveTo(46, 50); c.lineTo(54, 50); c.moveTo(50, 46); c.lineTo(50, 54); }
  c.stroke(); c.setLineDash([]);
};
TPD.rails = (c, e, g, T, k, tt, hot) => {
  for (let i = 0; i < e.ys.length; i++) { const y = e.ys[i], on = hot && e.idx === i;
    if (!hot) { c.strokeStyle = lgA(T.g, .2 + .5 * k); c.lineWidth = .4; c.setLineDash([1.6, 1.2]); c.lineDashOffset = -G.time * 6; c.beginPath(); c.moveTo(-2, y); c.lineTo(lerp(-2, 102, Math.min(1, k * 1.3)), y); c.stroke(); c.setLineDash([]); continue; }
    c.strokeStyle = lgA(T.g, on ? .3 : .15); c.lineWidth = on ? 2.2 : 1.4; c.beginPath(); c.moveTo(-2, y); c.lineTo(102, y); c.stroke();
    c.strokeStyle = on ? T.hot : T.mid; c.lineWidth = on ? .55 : .35; c.stroke(); }
};
TPD.grav = (c, e, g, T, k, tt, hot) => {
  const y = e.floor; c.strokeStyle = hot ? T.hot : lgA(T.g, .3 + .5 * k); c.lineWidth = hot ? .6 : .45; c.beginPath(); c.moveTo(-2, y); c.lineTo(102, y); c.stroke();
  c.fillStyle = lgA(T.g, hot ? .1 : .05 + .08 * k); c.fillRect(-2, y, 104, 102 - y);
  if (!hot) { c.strokeStyle = lgA(T.g, .3 + .5 * k); c.lineWidth = .5; const o = (G.time * 1.5) % 1 * 8; for (const x of [20, 50, 80]) { c.beginPath(); c.moveTo(x - 2, 30 + o); c.lineTo(x, 33 + o); c.lineTo(x + 2, 30 + o); c.stroke(); } }
};
// the mirrored Soul
{ const _dhT = drawHeart;
  drawHeart = function (c) {
    _dhT(c);
    if (!R || !W.lg.length || (G.phase !== 'play' && G.phase !== 'paused')) return;
    for (const e of W.lg) { if (e.k !== 'ghost') continue;
      const k = clamp(e.t / e.warn, 0, 1), live = tpHot(e, e.t), g = tpMir(e, H.x, H.y), end = e.t > e.warn + e.on ? clamp(1 - (e.t - e.warn - e.on) / LG.FADE, 0, 1) : 1;
      c.save(); c.globalAlpha = (live ? .72 : .28 * k) * end; drawHeartSkin(c, g.x, g.y, 4.6, settings.skin, G.time); c.restore();
      c.strokeStyle = `rgba(185,212,255,${((live ? .6 : .3 * k) * end).toFixed(3)})`; c.lineWidth = .4; c.beginPath(); c.arc(g.x, g.y, 4.4 + .4 * Math.sin(G.time * 6), 0, TAU); c.stroke(); }
  }; }

// ---------------------------------------------------------------- shot behaviours
Object.assign(B_, {
  // flies off the walls n times (the shot must start inside the box)
  bounce: (n) => (b) => { if (b._f) return; if (b.nb == null) b.nb = n; const r = Math.max(.8, b.r * .8); let hit = 0;
    if (b.x < r && b.vx < 0) { b.vx = -b.vx; hit = 1; } else if (b.x > 100 - r && b.vx > 0) { b.vx = -b.vx; hit = 1; }
    if (b.y < r && b.vy < 0) { b.vy = -b.vy; hit = 1; } else if (b.y > 100 - r && b.vy > 0) { b.vy = -b.vy; hit = 1; }
    if (hit) { if (--b.nb <= 0) b._f = true; lgS('ball'); burstParts(b.x, b.y, 2, (LGT[b.th] || LGT.ember).hot, 14, .2); } },
  // after t seconds it breaks into n shots: a ring (o.off turns it), a fan (o.spread), aimed at the Soul (o.aim)
  split: (t, n, sp, o = {}) => (b) => { if (b._sp) return; if (b.spT == null) b.spT = t; if (b.t < t) return; b._sp = 1; const x = b.x, y = b.y;
    const base = o.aim ? lgAim(x, y, o.lead || 0) : o.a != null ? o.a : Math.atan2(b.vy, b.vx) + (o.off || 0);
    for (let i = 0; i < n; i++) { const a = o.spread != null ? base + (n > 1 ? (i / (n - 1) - .5) * o.spread : 0) : base + i / n * TAU;
      S(x, y, Math.cos(a) * sp, Math.sin(a) * sp, o.r || 1.1, { th: o.th || b.th, sh: o.sh || 'orb', lgb: o.then ? o.then(i) : undefined }); }
    b.x = 999; b.vx = b.vy = 0; b._f = true; burstParts(x, y, 6, (LGT[b.th] || LGT.ember).hot, 20, .3); lgS('burst'); },
  // out and back: slows to a stop at T/2, comes back along its way at full speed from T
  boomer: (T) => (b) => { if (b._bv == null) b._bv = [b.vx, b.vy]; const k = b.t < T ? Math.cos(Math.PI * b.t / T) : -1; b.vx = b._bv[0] * k; b.vy = b._bv[1] * k; if (b.t > T * 1.1) b._f = true; },
  // weaves left and right of its course
  snake: (amp, f, ph = 0) => (b) => { if (b._ba == null) { b._ba = Math.atan2(b.vy, b.vx); b._s0 = Math.hypot(b.vx, b.vy); } const a = b._ba + amp * Math.sin(f * b.t + ph); b.vx = Math.cos(a) * b._s0; b.vy = Math.sin(a) * b._s0; },
  // falls toward a point (a weight of g)
  pull: (cx, cy, g, t1 = 99) => (b, h) => { if (b.t > t1) return; const dx = cx - b.x, dy = cy - b.y, d2 = Math.max(80, dx * dx + dy * dy), d = Math.sqrt(d2), k = g * h / (d2 * d); b.vx += dx * k; b.vy += dy * k; },
  // calls fn(b) once at time t
  at: (t, fn) => (b) => { if (!b._at && b.t >= t) { b._at = 1; fn(b); } },
  // sits (barely drifting) until t, then flies on along its course at speed sp
  launch: (t, sp) => (b) => { if (b._lch || b.t < t) return; b._lch = 1; const a = Math.atan2(b.vy, b.vx); b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; },
  // gone after t seconds (with a little puff)
  ttl: (t) => (b) => { if (b.t >= t && b.x < 900) { burstParts(b.x, b.y, 3, (LGT[b.th] || LGT.ember).mid, 12, .2); b.x = 999; b._f = true; } },
});

// ---------------------------------------------------------------- new shot shapes and body looks
const TPSH = {
  shell: (c, r, T) => { c.rotate(G.time * 6); c.fillStyle = '#2a2622'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = T.mid; c.lineWidth = r * .2; c.stroke(); c.fillStyle = T.hot; c.beginPath(); c.arc(r * .7, -r * .7, r * .35, 0, TAU); c.fill(); },
  spark: (c, r, T) => { c.rotate(G.time * 9); c.fillStyle = T.hot; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, rr = i % 2 ? r * .35 : r * 1.3; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.fillStyle = T.mid; c.beginPath(); c.arc(0, 0, r * .3, 0, TAU); c.fill(); },
  card: (c, r, T, dir, b) => { c.rotate(b.t * 7 + (b.ph || 0)); c.fillStyle = '#f4ecdc'; c.fillRect(-r * .8, -r * 1.15, r * 1.6, r * 2.3); c.strokeStyle = T.mid; c.lineWidth = r * .14; c.strokeRect(-r * .8, -r * 1.15, r * 1.6, r * 2.3);
    c.fillStyle = T.mid; c.beginPath(); c.moveTo(0, -r * .55); c.quadraticCurveTo(r * .55, 0, 0, r * .55); c.quadraticCurveTo(-r * .55, 0, 0, -r * .55); c.fill(); },
  glyph: (c, r, T, dir, b) => { c.fillStyle = T.hot; c.font = `bold ${(r * 2.6).toFixed(2)}px Georgia,serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.ch || 'A', 0, r * .1); },
  feather: (c, r, T, dir, b) => { c.rotate(dir + Math.sin(G.time * 5 + b.x) * .3); c.fillStyle = T.mid; c.beginPath(); c.moveTo(r * 1.8, 0); c.quadraticCurveTo(0, -r * .9, -r * 1.8, -r * .15); c.lineTo(-r * 1.8, r * .15); c.quadraticCurveTo(0, r * .9, r * 1.8, 0); c.fill(); c.strokeStyle = T.hot; c.lineWidth = .22; c.beginPath(); c.moveTo(r * 1.8, 0); c.lineTo(-r * 2.3, 0); c.stroke(); },
  bubble: (c, r, T) => { c.strokeStyle = T.mid; c.lineWidth = r * .22; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.fillStyle = lgA(T.g, .18); c.fill(); c.fillStyle = T.hot; c.beginPath(); c.arc(-r * .35, -r * .4, r * .25, 0, TAU); c.fill(); },
  saw: (c, r, T) => { c.rotate(G.time * 16); c.fillStyle = T.mid; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, rr = i % 2 ? r * .78 : r * 1.12; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.fillStyle = T.deep; c.beginPath(); c.arc(0, 0, r * .3, 0, TAU); c.fill(); },
  bat: (c, r, T, dir) => { c.rotate(dir); const f = Math.sin(G.time * 26) * .5 + .5; c.fillStyle = T.deep; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-r * .4, s * r * (1.6 * f + .4), -r * 1.1, s * r * (1.4 * f + .3)); c.lineTo(-r * .3, s * r * .3); c.closePath(); c.fill(); }
    c.fillStyle = T.mid; c.beginPath(); c.ellipse(0, 0, r * .7, r * .4, 0, 0, TAU); c.fill(); c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(r * .4, -r * .12, r * .1, 0, TAU); c.arc(r * .4, r * .12, r * .1, 0, TAU); c.fill(); },
  shard: (c, r, T, dir) => { c.rotate(dir + G.time * 3); c.fillStyle = lgA(T.g, .75); c.beginPath(); c.moveTo(r * 1.5, 0); c.lineTo(-r * .8, -r * .8); c.lineTo(-r * .4, r * .9); c.closePath(); c.fill(); c.strokeStyle = T.hot; c.lineWidth = .25; c.stroke(); },
  bead: (c, r, T) => { c.fillStyle = T.mid; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.fillStyle = T.deep; c.beginPath(); c.arc(0, 0, r * .35, 0, TAU); c.fill(); c.fillStyle = T.hot; c.beginPath(); c.arc(-r * .4, -r * .45, r * .22, 0, TAU); c.fill(); },
  seed: (c, r, T, dir) => { c.rotate(dir); c.fillStyle = T.mid; c.beginPath(); c.moveTo(r * 1.4, 0); c.quadraticCurveTo(0, -r, -r, 0); c.quadraticCurveTo(0, r, r * 1.4, 0); c.fill(); c.strokeStyle = T.hot; c.lineWidth = .2; c.beginPath(); c.moveTo(-r, 0); c.lineTo(-r * 1.8, -r * .5); c.moveTo(-r, 0); c.lineTo(-r * 1.8, r * .5); c.stroke(); },
  bolt: (c, r, T, dir) => { c.rotate(dir); c.strokeStyle = T.hot; c.lineWidth = r * .45; c.beginPath(); c.moveTo(r * 1.6, 0); c.lineTo(r * .3, -r * .6); c.lineTo(-r * .2, r * .5); c.lineTo(-r * 1.6, 0); c.stroke(); },
  note: (c, r, T) => { c.fillStyle = T.mid; c.beginPath(); c.ellipse(-r * .3, r * .45, r * .62, r * .45, -.4, 0, TAU); c.fill(); c.fillRect(r * .2, -r * 1.4, r * .2, r * 1.9); c.beginPath(); c.moveTo(r * .4, -r * 1.4); c.quadraticCurveTo(r * 1.3, -r * 1, r * 1, -r * .3); c.lineTo(r * .4, -r * .9); c.fill(); },
  ring: (c, r, T) => { c.strokeStyle = T.hot; c.lineWidth = r * .3; c.beginPath(); c.arc(0, 0, r * .85, 0, TAU); c.stroke(); c.strokeStyle = T.mid; c.lineWidth = r * .15; c.beginPath(); c.arc(0, 0, r * .45, G.time * 5, G.time * 5 + 3); c.stroke(); },
  gear: (c, r, T) => { c.rotate(G.time * 4); c.fillStyle = T.mid; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, rr = (i >> 0) % 2 ? r * .8 : r * 1.1; c.lineTo(Math.cos(a - .12) * rr, Math.sin(a - .12) * rr); c.lineTo(Math.cos(a + .12) * rr, Math.sin(a + .12) * rr); } c.closePath(); c.fill(); c.fillStyle = T.deep; c.beginPath(); c.arc(0, 0, r * .35, 0, TAU); c.fill(); },
  coal: (c, r, T) => { c.rotate(G.time * 2); c.fillStyle = '#231a16'; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, rr = r * (.85 + .2 * ((i * 7) % 3) / 2); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.strokeStyle = T.mid; c.lineWidth = r * .18; c.beginPath(); c.moveTo(-r * .5, -r * .2); c.lineTo(0, r * .1); c.lineTo(r * .4, -r * .3); c.stroke(); },
};
{ const _dsT = lgDrawShot;
  lgDrawShot = function (c, b) {
    const f = TPSH[b.sh];
    if (!f) _dsT(c, b);
    else { const T = LGT[b.th] || LGT.ember, pk = b.pop ? Math.min(1, .3 + b.t / .14 * .7) : 1, r = b.r * pk, sp = Math.hypot(b.vx, b.vy), dir = sp > .01 ? Math.atan2(b.vy, b.vx) : (b.la || 0); b.la = dir;
      if (sp > 12) { c.strokeStyle = lgA(T.g, .2); c.lineWidth = r * 1.2; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx / sp * r * 3, b.y - b.vy / sp * r * 3); c.stroke(); }
      c.drawImage(glowSprite(T.g, .42), b.x - r * 2.5, b.y - r * 2.5, r * 5, r * 5); c.save(); c.translate(b.x, b.y); f(c, r, T, dir, b); c.restore(); }
    if (b.spT != null && !b._sp) { const k = clamp(b.t / b.spT, 0, 1), T = LGT[b.th] || LGT.ember; // the countdown to its break: a ring that closes in
      c.strokeStyle = lgA(T.g, .35 + .5 * k); c.lineWidth = .35; c.beginPath(); c.arc(b.x, b.y, b.r * (1.6 + 2.6 * (1 - k)), 0, TAU); c.stroke(); }
  }; }
const TPLK = {
  saw: (c, r, T, link, u) => { c.rotate(u * 20); c.fillStyle = T.mid; c.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, rr = i % 2 ? r * .82 : r * 1.1; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.strokeStyle = T.hot; c.lineWidth = .3; c.stroke(); c.fillStyle = T.deep; c.beginPath(); c.arc(0, 0, r * .28, 0, TAU); c.fill(); },
  bat: (c, r, T) => TPSH.bat(c, r, T, 0),
  spider: (c, r, T, link, u) => { c.lineCap = 'round'; c.lineJoin = 'round'; const L = []; // a garden spider: pale legs with a dark rim, a banded body, red eyes
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const w = Math.sin(u * 20 + i * 1.7 + (s > 0 ? 1.4 : 0)) * r * .1; L.push([r * .3, s * r * .18, r * (.75 - i * .42) + w, s * r * (.95 + .08 * i), r * (1.35 - i * .82) + w * 1.5, s * r * (1.6 - .05 * i)]); }
    const legs = () => { c.beginPath(); for (const l of L) { c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.lineTo(l[4], l[5]); } c.stroke(); };
    c.strokeStyle = 'rgba(0,0,0,.75)'; c.lineWidth = r * .24; legs(); c.strokeStyle = '#e4d6b8'; c.lineWidth = r * .11; legs();
    c.fillStyle = '#2a2218'; c.strokeStyle = '#e4d6b8'; c.lineWidth = r * .07; c.beginPath(); c.ellipse(-r * .5, 0, r * .82, r * .66, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = '#f0c63c'; c.lineWidth = r * .1; c.beginPath(); for (let k = 0; k < 3; k++) { const x = -r * (.15 + k * .38); c.moveTo(x - r * .2, -r * .42 + k * r * .06); c.lineTo(x, 0); c.lineTo(x - r * .2, r * .42 - k * r * .06); } c.stroke();
    c.fillStyle = '#3a3024'; c.strokeStyle = '#e4d6b8'; c.lineWidth = r * .07; c.beginPath(); c.arc(r * .42, 0, r * .36, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ff3b3b'; for (const s of [-1, 1]) { c.beginPath(); c.arc(r * .64, s * r * .13, r * .08, 0, TAU); c.fill(); } },
  fish: (c, r, T, link, u) => { const w = Math.sin(u * 14) * .4; c.fillStyle = T.mid; c.beginPath(); c.ellipse(0, 0, r * 1.2, r * .55, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-r * 1, 0); c.lineTo(-r * 1.8, -r * .6 + w); c.lineTo(-r * 1.8, r * .6 + w); c.closePath(); c.fill();
    c.strokeStyle = T.hot; c.lineWidth = .25; c.beginPath(); c.arc(0, 0, r * .45, -1, 1); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(r * .7, -r * .15, r * .12, 0, TAU); c.fill(); },
  boulder: (c, r, T, link, u) => { c.rotate(u * 5); c.fillStyle = '#4a4036'; c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, rr = r * (.88 + .14 * Math.sin(i * 2.3)); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.strokeStyle = T.mid; c.lineWidth = .4; c.stroke();
    c.strokeStyle = 'rgba(20,14,10,.6)'; c.lineWidth = .3; c.beginPath(); c.moveTo(-r * .4, -r * .3); c.lineTo(r * .1, 0); c.lineTo(r * .2, r * .5); c.stroke(); },
  card: (c, r, T, link, u) => { c.rotate(u * 3); c.fillStyle = '#f4ecdc'; c.fillRect(-r * .75, -r * 1.1, r * 1.5, r * 2.2); c.strokeStyle = T.mid; c.lineWidth = .4; c.strokeRect(-r * .75, -r * 1.1, r * 1.5, r * 2.2); c.fillStyle = T.mid; c.beginPath(); c.moveTo(0, -r * .5); c.lineTo(r * .4, 0); c.lineTo(0, r * .5); c.lineTo(-r * .4, 0); c.closePath(); c.fill(); },
  eye: (c, r, T, link, u, a) => { c.rotate(-a); c.fillStyle = '#f2eadb'; c.beginPath(); c.moveTo(-r * 1.3, 0); c.quadraticCurveTo(0, -r * 1.1, r * 1.3, 0); c.quadraticCurveTo(0, r * 1.1, -r * 1.3, 0); c.fill(); c.strokeStyle = T.mid; c.lineWidth = .35; c.stroke();
    const lx = clamp((H.x - 50) * .02, -.35, .35) * r, ly = clamp((H.y - 50) * .02, -.2, .2) * r; c.fillStyle = T.mid; c.beginPath(); c.arc(lx, ly, r * .5, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(lx, ly, r * .22, 0, TAU); c.fill(); },
  hand: (c, r, T) => { c.fillStyle = T.mid; c.beginPath(); c.ellipse(-r * .2, 0, r * .75, r * .7, 0, 0, TAU); c.fill(); c.strokeStyle = T.mid; c.lineWidth = r * .28; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const yy = (i - 1.5) * r * .36; c.beginPath(); c.moveTo(r * .3, yy); c.lineTo(r * 1.3, yy * 1.2); c.stroke(); } c.beginPath(); c.moveTo(-r * .2, -r * .6); c.lineTo(r * .4, -r * 1.2); c.stroke(); },
  book: (c, r, T, link, u) => { const f = Math.sin(u * 12) * .5; c.fillStyle = T.deep; c.fillRect(-r * .1, -r, r * .2, r * 2); c.fillStyle = '#efe4cc'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -r * .9); c.lineTo(s * r * (1.2 - f * .4), -r * (.8 + f * .3)); c.lineTo(s * r * (1.2 - f * .4), r * .9); c.lineTo(0, r * .9); c.closePath(); c.fill(); }
    c.strokeStyle = T.mid; c.lineWidth = .2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(-r * .9, i * r * .3); c.lineTo(-r * .2, i * r * .3); c.moveTo(r * .2, i * r * .3); c.lineTo(r * .9, i * r * .3); c.stroke(); } },
  bell: (c, r, T, link, u, a) => { c.rotate(-a + Math.sin(u * 10) * .3); c.fillStyle = T.mid; c.beginPath(); c.moveTo(-r * .9, r * .7); c.quadraticCurveTo(-r * .8, -r * 1.1, 0, -r * 1.1); c.quadraticCurveTo(r * .8, -r * 1.1, r * .9, r * .7); c.closePath(); c.fill(); c.strokeStyle = T.hot; c.lineWidth = .3; c.stroke(); c.fillStyle = T.deep; c.beginPath(); c.arc(0, r * .8, r * .22, 0, TAU); c.fill(); },
  lantern: (c, r, T, link, u, a) => { c.rotate(-a); c.fillStyle = T.deep; c.fillRect(-r * .7, -r * 1, r * 1.4, r * 2); c.drawImage(glowSprite(T.g, .8), -r * 1.5, -r * 1.5, r * 3, r * 3); c.fillStyle = T.hot; c.beginPath(); c.ellipse(0, r * .1, r * .32, r * .55 + .1 * Math.sin(G.time * 20), 0, 0, TAU); c.fill(); c.strokeStyle = T.mid; c.lineWidth = .3; c.strokeRect(-r * .7, -r * 1, r * 1.4, r * 2); },
  mine: (c, r, T) => { c.strokeStyle = T.mid; c.lineWidth = r * .18; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * r * .7, Math.sin(a) * r * .7); c.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25); c.stroke(); }
    c.fillStyle = '#2a2622'; c.beginPath(); c.arc(0, 0, r * .8, 0, TAU); c.fill(); c.fillStyle = Math.sin(G.time * 12) > 0 ? '#ff3b3b' : T.deep; c.beginPath(); c.arc(0, 0, r * .25, 0, TAU); c.fill(); },
  cart: (c, r, T, link, u, a) => { c.rotate(-a); if (Math.cos(a) < -.1) c.scale(-1, 1); c.fillStyle = '#4a3a2c'; c.beginPath(); c.moveTo(-r * 1.2, -r * .7); c.lineTo(r * 1.2, -r * .7); c.lineTo(r * .9, r * .5); c.lineTo(-r * .9, r * .5); c.closePath(); c.fill(); c.strokeStyle = T.mid; c.lineWidth = .35; c.stroke(); // stays upright, faces the way it runs
    c.fillStyle = '#7a6a58'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * .6, r * .7, r * .3, 0, TAU); c.fill(); } c.fillStyle = T.hot; c.beginPath(); c.arc(-r * .3, -r * .8, r * .3, 0, TAU); c.arc(r * .3, -r * .85, r * .25, 0, TAU); c.fill(); },
  raven: (c, r, T, link, u) => { const f = Math.sin(u * 22) * .6; c.fillStyle = '#1c1a22'; c.beginPath(); c.ellipse(0, 0, r * 1, r * .38, 0, 0, TAU); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(r * .2, 0); c.quadraticCurveTo(-r * .4, s * r * (1.4 + f), -r * .9, s * r * (1.2 + f)); c.lineTo(-r * .5, 0); c.closePath(); c.fill(); }
    c.fillStyle = T.mid; c.beginPath(); c.moveTo(r * 1, -r * .1); c.lineTo(r * 1.5, 0); c.lineTo(r * 1, r * .1); c.fill(); c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(r * .75, -r * .12, r * .08, 0, TAU); c.fill(); },
  mask: (c, r, T, link, u, a) => { c.rotate(-a); c.fillStyle = '#efe6d6'; c.beginPath(); c.moveTo(-r * 1.1, -r * .5); c.quadraticCurveTo(0, -r * 1.2, r * 1.1, -r * .5); c.quadraticCurveTo(r * .9, r * .9, 0, r * 1.1); c.quadraticCurveTo(-r * .9, r * .9, -r * 1.1, -r * .5); c.fill(); c.strokeStyle = T.mid; c.lineWidth = .35; c.stroke();
    c.fillStyle = '#16101a'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * .42, -r * .15, r * .28, r * .16, s * .3, 0, TAU); c.fill(); } c.strokeStyle = T.mid; c.beginPath(); c.arc(0, r * .3, r * .35, .3, Math.PI - .3); c.stroke(); },
  gear: (c, r, T, link, u) => { c.rotate(u * 3); TPSH.gear(c, r, T); },
  die: (c, r, T, link, u) => { c.rotate(u * 9); c.fillStyle = '#f4ecdc'; c.beginPath(); c.rect(-r, -r, r * 2, r * 2); c.fill(); c.strokeStyle = T.mid; c.lineWidth = .35; c.stroke(); c.fillStyle = T.deep; for (const [x, y] of [[-.5, -.5], [.5, .5], [0, 0], [.5, -.5], [-.5, .5]]) { c.beginPath(); c.arc(x * r, y * r, r * .16, 0, TAU); c.fill(); } },
  star: (c, r, T, link, u) => { c.rotate(u * 6); c.fillStyle = T.mid; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, rr = i % 2 ? r * .45 : r * 1.2; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.fillStyle = T.hot; c.beginPath(); c.arc(0, 0, r * .35, 0, TAU); c.fill(); },
  ship: (c, r, T) => { c.fillStyle = '#2e2620'; c.beginPath(); c.moveTo(r * 1.4, 0); c.lineTo(r * .8, r * .6); c.lineTo(-r * 1.2, r * .6); c.lineTo(-r * 1.4, 0); c.closePath(); c.fill(); c.fillStyle = lgA(T.g, .7); c.beginPath(); c.moveTo(0, -r * 1.4); c.lineTo(r * .9, -r * .1); c.lineTo(0, -r * .1); c.closePath(); c.fill(); c.strokeStyle = T.hot; c.lineWidth = .3; c.beginPath(); c.moveTo(0, -r * 1.5); c.lineTo(0, 0); c.stroke(); },
};
{ const _lkT = lgLook;
  lgLook = function (c, e, x, y, a, r, T, link, u = 0) { const f = TPLK[e.look]; if (!f) return _lkT(c, e, x, y, a, r, T, link, u); c.save(); c.translate(x, y); c.rotate(a); f(c, r, T, link, u, a); c.restore(); }; }

// ---------------------------------------------------------------- helpers for the attacks
// a point on the wall `side` (0 top, 1 right, 2 bottom, 3 left) at u along it, `out` outside the box; the way into the box from it
const tpWallOut = (side, u, out = 3) => (side === 0 ? { x: u, y: -out } : side === 1 ? { x: 100 + out, y: u } : side === 2 ? { x: u, y: 100 + out } : { x: -out, y: u });
const tpIn = (side) => [Math.PI / 2, Math.PI, -Math.PI / 2, 0][side];
// a random point at least `min` from the Soul (and `pad` inside the walls)
function tpFar(min = 30, pad = 10) { for (let i = 0; i < 40; i++) { const p = { x: rand(pad, 100 - pad), y: rand(pad, 100 - pad) }; if (Math.hypot(p.x - H.x, p.y - H.y) >= min) return p; } return { x: H.x < 50 ? 100 - pad : pad, y: H.y < 50 ? 100 - pad : pad }; }
// the wall nearest to / farthest from the Soul
const tpNearWall = () => { const d = [H.y, 100 - H.x, 100 - H.y, H.x]; return d.indexOf(Math.min(...d)); };
const tpFarWall = () => { const d = [H.y, 100 - H.x, 100 - H.y, H.x]; return d.indexOf(Math.max(...d)); };
// n points around (x, y) at radius r, turned by off
// a ring of n shots that gathers round (x, y) at radius r0, waits `wait` s, then bursts outward at sp (a burst you can see coming)
function tpBurst(x, y, n, r0, wait, sp, o) { const off = rand(0, TAU); for (let i = 0; i < n; i++) { const a = off + i / n * TAU; S(x + Math.cos(a) * r0, y + Math.sin(a) * r0, Math.cos(a) * .4, Math.sin(a) * .4, (o && o.r) || 1.1, Object.assign({ th: 'ember', sh: 'spark' }, o, { lgb: B_.launch(wait, sp) })); } }
const tpAround = (n, r, x, y, off = 0) => Array.from({ length: n }, (_, i) => { const a = off + i / n * TAU; return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, a }; });

// a band fixed to wall `side` (0 top, 1 right, 2 bottom, 3 left) whose depth grows from d0 to d1 in `rise` s, then holds;
// its warning shows the full depth
Z.rise = (side, d0, d1, rise, o) => { const box = (dp) => (side === 0 ? { x: -2, y: -2, w: 104, h: dp + 2 } : side === 1 ? { x: 100 - dp, y: -2, w: dp + 2, h: 104 } : side === 2 ? { x: -2, y: 100 - dp, w: 104, h: dp + 2 } : { x: -2, y: -2, w: dp + 2, h: 104 });
  const e = Z.band(0, 0, 1, 1, o); Object.assign(e, box(d0)); e.mv = (tt) => { const k = clamp((tt - e.warn) / rise, 0, 1); return box(lerp(d0, d1, k * k * (3 - 2 * k))); }; e.wgeo = box(d1); return e; };
// a ray from x, y at angle a that glances off the walls n times: its corner points
function tpReflect(x, y, a, n, lo = 0, hi = 100) { const pts = [[x, y]]; let dx = Math.cos(a), dy = Math.sin(a);
  for (let i = 0; i <= n; i++) { const tx = dx > 1e-6 ? (hi - x) / dx : dx < -1e-6 ? (lo - x) / dx : 1e9, ty = dy > 1e-6 ? (hi - y) / dy : dy < -1e-6 ? (lo - y) / dy : 1e9, t = Math.max(0, Math.min(tx, ty));
    x += dx * t; y += dy * t; pts.push([x, y]); if (tx <= ty) dx = -dx; if (ty <= tx) dy = -dy; }
  return pts; }
// a shot thrown from x0, y0 that brakes to a stop on x1, y1 after t1 seconds (with B_.brake(t1))
const tpToss = (x0, y0, x1, y1, t1) => { const K = R.speedK || 1; return { vx: 2 * (x1 - x0) / (t1 * K), vy: 2 * (y1 - y0) / (t1 * K) }; };
Object.assign(B_, {
  // slows evenly to a stop at t1 and stays there (other behaviours may move it on)
  brake: (t1) => (b, h) => { if (b._bk) return; if (b.t >= t1) { b.vx = b.vy = 0; b._bk = 1; return; } const k = Math.max(0, 1 - h / Math.max(.01, t1 - b.t)); b.vx *= k; b.vy *= k; },
});

// a ring of n shots that gathers at radius r0 round x, y, waits (its gap shows), then flies out at sp
function tpRingW(x, y, n, r0, wait, sp, gapA, gapW, o) { const off = rand(0, TAU);
  for (let i = 0; i < n; i++) { const a = off + i / n * TAU; if (gapA != null && LG.angIn(a, gapA, gapW)) continue;
    S(x + Math.cos(a) * r0, y + Math.sin(a) * r0, Math.cos(a) * .4, Math.sin(a) * .4, (o && o.r) || 1.15, Object.assign({ th: 'gold', sh: 'star' }, o, { lgb: B_.launch(wait, sp) })); } }

// a path along corner points at speed sp: u (seconds) -> point; f.dur is how long it takes
function tpAlong(pts, sp) { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1], f = (u) => { const s = clamp(u * sp, 0, L); let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const k = (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return { x: lerp(pts[i - 1][0], pts[i][0], k), y: lerp(pts[i - 1][1], pts[i][1], k) }; };
  f.dur = L / sp; return f; }
// a row of shots that waits at a wall for `wait` s (so it is seen) and then flies in; `open` lanes are left out
function tpRow(side, n, open, wait, sp, o) { const v = tpIn(side);
  for (let j = 0; j < n; j++) { if (open.includes(j)) continue; const p = lgWall(side, (j + .5) * 100 / n, 2.5); if (Math.hypot(p.x - H.x, p.y - H.y) < 7) continue; // never on the Soul
    S(p.x, p.y, Math.cos(v) * .4, Math.sin(v) * .4, (o && o.r) || 1.2, Object.assign({}, o, { lgb: B_.launch(wait, sp) })); } }

// ---------------------------------------------------------------- registering the v78 attacks, and who knows which
const TP_DEFS = [];
function tpDef(def) { if (PAT[def.id]) console.error('tempest: the id is taken', def.id); lgDef(def); TP_DEFS.push(def); }
// Every chapter gets its own new attacks; each foe of the chapter knows a different part of them and one from an earlier
// chapter, the champion a few, the king all of them and three older ones, the region's horror its chapter's, and the
// last king every one of them.
function tpAssign() {
  const by = {}; for (const d of TP_DEFS) (by[d.ch] = by[d.ch] || []).push(d.id);
  WORLDS.forEach((Wd, a) => {
    const mine = by[a + 1] || [], older = [].concat(...Object.keys(by).filter((k) => +k <= a).map((k) => by[k]));
    let seed = a * 7919 + 13; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const old = (n) => (older.length ? older.slice().sort(() => rnd() - .5).slice(0, n) : []);
    (Wd.bosses || []).forEach((id, s) => { const B = BOSSES[id]; if (!B || !B.pool) return;
      const add = s === 4 ? (a === WORLDS.length - 1 ? TP_DEFS.map((d) => d.id) : mine.concat(old(3))) : mine.filter((_, i) => i % 4 === s).concat(old(1));
      B.pool = [...new Set(B.pool.concat(add))]; });
    const C = BOSSES[Wd.champ]; if (C && C.pool) C.pool = [...new Set(C.pool.concat(mine.filter((_, i) => i % 3 === 1).slice(0, 5), old(2)))];
    const X = BOSSES[Wd.secret]; if (X && X.pool) X.pool = [...new Set((X.pool === ALL_PATTERNS ? X.pool.slice() : X.pool).concat(mine))];
  });
}
