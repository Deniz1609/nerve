'use strict';
// =====================================================================
// SILENT PRAYER v67 - legion: the engine for the new attacks (v67: 85, 150 in all; v69: 68, 132 in all after the user cut some; see legion_a.js / legion_b.js),
// chapter 10 difficulty in every chapter, a faint trail behind the moving Soul, and a back arrow for the menus.
//
// An attack here is a timeline (T.at(time, fn)) that spawns zones and shots. Every zone has a warning of at least
// twarn() (about 1 s) before it can hurt, and its whole shape is drawn during the warning. Zones are pure functions of
// their own clock (LG.geo), so the test bot can look ahead exactly. Zones live in W.lg; while any is alive it counts as
// a running attack (one attack at a time).
// =====================================================================

// ---------------------------------------------------------------- difficulty: chapter 10 everywhere
// Every foe fights at the strength of chapter 10; what changes from chapter to chapter is WHICH attacks and obstacles
// it knows (later chapters bring the harder ones). Health and souls still grow with the chapters.
levelD = function (w, k) { return 5.4 + 39 * .025 + (k >= 5 ? .8 : 0); };
{ const _fe = fightExtras; fightExtras = function (w, k, j) { const o = _fe(w, k, j); o.gapK = .51; o.rest = .18 * (k >= 5 ? .85 : 1); o.spd = 1.6; return o; }; }

// ---------------------------------------------------------------- colours
const LGT = {
  ember: { hot: '#fff1d0', mid: '#ff8a3a', deep: '#7a2410', g: '255,130,50' },
  frost: { hot: '#f2fcff', mid: '#7fd0ff', deep: '#163e6a', g: '130,200,255' },
  gold: { hot: '#fffbe0', mid: '#ffc23d', deep: '#6a4a08', g: '255,200,80' },
  bone: { hot: '#ffffff', mid: '#e2d6ba', deep: '#4a4234', g: '235,225,200' },
  verd: { hot: '#eefff6', mid: '#45dba6', deep: '#0c4a34', g: '70,220,160' },
  blood: { hot: '#ffe6e6', mid: '#ff3048', deep: '#5a0810', g: '240,50,70' },
  void: { hot: '#f6ecff', mid: '#a46cff', deep: '#261056', g: '160,100,255' },
  moon: { hot: '#ffffff', mid: '#b8caff', deep: '#26345e', g: '190,205,255' },
  rose: { hot: '#fff0f6', mid: '#ff5aa0', deep: '#5a0e38', g: '255,90,160' },
  silk: { hot: '#fffaf0', mid: '#d8c8a8', deep: '#40382a', g: '230,215,180' },
  ink: { hot: '#fff2e6', mid: '#ff5a3a', deep: '#1c0c0a', g: '240,90,60' },
};
const lgA = (rgb, a) => `rgba(${rgb},${clamp(a, 0, 1).toFixed(3)})`;
W.lg = [];

// ---------------------------------------------------------------- zones
// kinds: seg (a beam between two points, w wide), band (a rectangle), disc, ring (radius grows or shrinks, may have
// safe gaps), wedge (a sector), lune (inside one circle, outside another), body (something that travels a path; a chain
// of n links when n > 1), src (a harmless emitter sigil). e.mv(tt) may return moving geometry; otherwise it is fixed.
const LG = {
  FADE: .32,
  geo(e, tt) { return e.mv ? Object.assign({}, e, e.mv(tt)) : e; },
  live(e) { return e.t < e.warn + e.on + LG.FADE; },
  hot(e, tt) { return tt >= e.warn && tt < e.warn + e.on && e.k !== 'src'; },
  angIn(a, c, span) { let d = Math.abs(((a - c) % TAU + TAU * 1.5) % TAU - Math.PI); return d < span / 2; },
  // does zone e hurt a Soul of radius r at x,y at its own time tt?
  hits(e, tt, x, y, r) {
    if (!LG.hot(e, tt)) return false;
    const g = LG.geo(e, tt), rr = r * .5;
    switch (g.k) {
      case 'seg': return segPointDist(g.x1, g.y1, g.x2, g.y2, x, y) < g.w / 2 + rr;
      case 'band': return x > g.x - rr && x < g.x + g.w + rr && y > g.y - rr && y < g.y + g.h + rr;
      case 'disc': return Math.hypot(x - g.x, y - g.y) < g.r + rr;
      case 'ring': { const dd = Math.hypot(x - g.x, y - g.y); if (Math.abs(dd - g.r) > g.tk / 2 + rr) return false;
        if (g.gaps) { const a = Math.atan2(y - g.y, x - g.x); for (const gp of g.gaps) if (LG.angIn(a, gp[0], gp[1])) return false; } return true; }
      case 'wedge': { const dd = Math.hypot(x - g.x, y - g.y); if (dd > g.len + rr) return false; if (dd < 2) return true;
        return LG.angIn(Math.atan2(y - g.y, x - g.x), g.a, g.span + 2 * Math.atan(rr / dd)); }
      case 'lune': return Math.hypot(x - g.x, y - g.y) < g.r + rr && Math.hypot(x - g.ox, y - g.oy) > g.or - rr;
      case 'body': { const pts = LG.links(e, tt); for (const p of pts) if (Math.hypot(x - p.x, y - p.y) < g.r + rr) return true; return false; }
    }
    return false;
  },
  // a body's links: the head at tt, then each link a little behind it along the same path
  links(e, tt) {
    const n = e.n || 1, out = [], u0 = tt - e.warn;
    for (let i = 0; i < n; i++) { const u = u0 - i * (e.lag || .06); if (u < 0 && i > 0) break; const p = e.path(Math.max(0, u)); out.push(p); }
    return out;
  },
};
// spawn helpers. o: { th (colour), warn, on, ... }
function lgZ(k, o) { const e = Object.assign({ k, t: 0, th: 'ember', warn: twarn(1), on: .35, seed: Math.random() * 99 }, o); e.warn = Math.max(e.warn, k === 'src' ? 0 : twarn(1) * .98); W.lg.push(e); return e; }
const Z = {
  seg: (x1, y1, x2, y2, w, o) => lgZ('seg', Object.assign({ x1, y1, x2, y2, w }, o)),
  // a beam from a point along an angle, out past the far wall (both ways with o.both)
  beam: (x, y, a, w, o) => { const L = 170, b = o && o.both; return Z.seg(b ? x - Math.cos(a) * L : x, b ? y - Math.sin(a) * L : y, x + Math.cos(a) * L, y + Math.sin(a) * L, w, Object.assign({ ox: x, oy: y }, o)); },
  band: (x, y, w, h, o) => lgZ('band', Object.assign({ x, y, w, h }, o)),
  col: (x, w, o) => Z.band(x - w / 2, -2, w, 104, o),
  row: (y, h, o) => Z.band(-2, y - h / 2, 104, h, o),
  disc: (x, y, r, o) => lgZ('disc', Object.assign({ x, y, r }, o)),
  ring: (x, y, r0, r1, tk, o) => { const e = lgZ('ring', Object.assign({ x, y, r: r0, r0, r1, tk }, o)); const T = e.on; e.mv = (tt) => ({ r: r0 + (r1 - r0) * clamp((tt - e.warn) / T, 0, 1) }); return e; },
  wedge: (x, y, a, span, len, o) => lgZ('wedge', Object.assign({ x, y, a, span, len }, o)),
  lune: (x, y, r, ox, oy, or, o) => lgZ('lune', Object.assign({ x, y, r, ox, oy, or }, o)),
  // path(u) -> {x, y} for u in 0..on (u = time since it set off)
  body: (path, r, o) => { const e = lgZ('body', Object.assign({ path, r, look: 'comet' }, o)); const p0 = path(0); e.x = p0.x; e.y = p0.y; e.mv = (tt) => e.path(clamp(tt - e.warn, 0, e.on)); return e; },
  src: (x, y, o) => lgZ('src', Object.assign({ x, y, warn: twarn(1), on: 1 }, o)),
  // a beam turning about a pivot from angle a0 to a1 while it burns (its whole sweep is shown while it warns)
  sweep: (px, py, a0, a1, w, dur, o) => { const L = 170, e = Z.seg(px, py, px + Math.cos(a0) * L, py + Math.sin(a0) * L, w, Object.assign({ on: dur, sw: [a0, a1], ox: px, oy: py }, o));
    e.mv = (tt) => { const k = clamp((tt - e.warn) / e.on, 0, 1), a = lerp(a0, a1, k * k * (3 - 2 * k) * .35 + k * .65); return { x2: px + Math.cos(a) * L, y2: py + Math.sin(a) * L }; }; return e; },
  // a band that travels (dx, dy) while it burns (its whole track is shown while it warns)
  mband: (x, y, w, h, dx, dy, o) => { const e = Z.band(x, y, w, h, o); e.trk = [dx, dy]; e.mv = (tt) => { const k = clamp((tt - e.warn) / e.on, 0, 1); return { x: x + dx * k, y: y + dy * k }; }; return e; },
};
// straight or eased paths for bodies
const lgLine = (x0, y0, x1, y1, T, ease) => (u) => { let k = clamp(u / T, 0, 1); if (ease) k = k * k * (3 - 2 * k); return { x: lerp(x0, x1, k), y: lerp(y0, y1, k), a: Math.atan2(y1 - y0, x1 - x0) }; };
// where a straight line through (x, y) at angle a leaves the box (both ends), for beams and dashes that cross it
function lgCross(x, y, a, pad = 8) {
  const c = Math.cos(a), s = Math.sin(a), ts = [];
  for (const [p, d, lo, hi] of [[x, c, -pad, 100 + pad], [y, s, -pad, 100 + pad]]) if (Math.abs(d) > 1e-6) { ts.push((lo - p) / d, (hi - p) / d); }
  ts.sort((m, n) => m - n); const t0 = ts[1], t1 = ts[2];
  return { x0: x + c * t0, y0: y + s * t0, x1: x + c * t1, y1: y + s * t1, len: t1 - t0 };
}

// ---------------------------------------------------------------- shots with new shapes and small behaviours
// S(x, y, vx, vy, r, {sh, th, ...}): shape sh in orb, needle, petal, rune, star, drop, flake, leaf, coin, moth, skull.
// A needle hurts along its length (SHOT_CAP), the rest by their core.
SHOT_CAP.lgn = [-3.2, 1.7, .55];
function S(x, y, vx, vy, r, o) { const sh = (o && o.sh) || 'orb'; return shot(x, y, vx, vy, r, Object.assign({ shape: sh === 'needle' ? 'lgn' : 'lg', sh, th: 'ember', pop: 1 }, o)); }
// aim from (x, y) at the Soul, leading its movement by `lead` seconds
function lgAim(x, y, lead = 0) { return Math.atan2(clamp(H.y + (H.vy || 0) * lead, 3, 97) - y, clamp(H.x + (H.vx || 0) * lead, 3, 97) - x); }
const lgLead = (lead) => ({ x: clamp(H.x + clamp(H.vx || 0, -60, 60) * lead, 6, 94), y: clamp(H.y + clamp(H.vy || 0, -60, 60) * lead, 6, 94) });
function S_fan(x, y, a, n, spread, sp, r, o) { const out = []; for (let i = 0; i < n; i++) { const aa = a + (n > 1 ? (i / (n - 1) - .5) * spread : 0); out.push(S(x, y, Math.cos(aa) * sp, Math.sin(aa) * sp, r, o)); } return out; }
function S_ring(x, y, n, sp, off, r, o, gapA, gapW) { const out = []; for (let i = 0; i < n; i++) { const aa = off + i / n * TAU; if (gapA != null && LG.angIn(aa, gapA, gapW)) continue; out.push(S(x, y, Math.cos(aa) * sp, Math.sin(aa) * sp, r, o)); } return out; }
// behaviours run every step before the game moves the shot: b.lgb(b, h, K)
const B_ = {
  // slows to a stop at time t1, waits, then flies at the Soul (or along a fixed angle) at speed sp
  stopAim: (t1, wait, sp, lead = 0) => (b, h) => { if (b._f) return; if (b.t < t1) { const k = Math.max(0, 1 - h / Math.max(.01, t1 - b.t)); b.vx *= k; b.vy *= k; return; }
    b.vx = b.vy = 0; if (b.t >= t1 + wait) { const a = b.fa != null ? b.fa : lgAim(b.x, b.y, lead); b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; b._f = true; } },
  // turns toward the Soul at most `rate` rad/s, for `dur` seconds, then flies straight
  home: (rate, dur) => (b, h) => { if (b.t > dur) return; const sp = Math.hypot(b.vx, b.vy), a = Math.atan2(b.vy, b.vx), want = Math.atan2(H.y - b.y, H.x - b.x);
    let da = ((want - a) % TAU + TAU * 1.5) % TAU - Math.PI; da = clamp(da, -rate * h, rate * h); b.vx = Math.cos(a + da) * sp; b.vy = Math.sin(a + da) * sp; },
  // turns at a fixed rate (a curve) between t0 and t1
  turn: (rate, t0 = 0, t1 = 9) => (b, h) => { if (b.t < t0 || b.t > t1) return; const c = Math.cos(rate * h), s = Math.sin(rate * h), vx = b.vx; b.vx = vx * c - b.vy * s; b.vy = vx * s + b.vy * c; },
  // speeds up (or slows down) by factor k per second
  accel: (k, max = 99) => (b, h) => { const sp = Math.hypot(b.vx, b.vy); if (sp <= 0) return; const ns = Math.min(max, sp * Math.pow(k, h)); b.vx *= ns / sp; b.vy *= ns / sp; },
  // orbits (cx, cy) at radius r(t) and angular speed w until t1, then flies off along the tangent or outward
  orbit: (cx, cy, r0, r1, w, a0, t1, out) => (b) => { if (b._f) return; const u = Math.min(b.t, t1), r = lerp(r0, r1, u / t1), a = a0 + w * u;
    b.x = cx + Math.cos(a) * r; b.y = cy + Math.sin(a) * r; b.vx = 0; b.vy = 0;
    if (b.t >= t1) { b._f = true; const oa = out === 'in' ? a + Math.PI : out === 'tan' ? a + Math.sign(w) * Math.PI / 2 : a, sp = b.osp || 30; b.vx = Math.cos(oa) * sp; b.vy = Math.sin(oa) * sp; } },
  all: (...fs) => (b, h, K) => { for (const f of fs) f(b, h, K); },
};

// ---------------------------------------------------------------- the step: zones, shot behaviours, hits
{ const _ss = simStep;
  simStep = function (h) {
    if (R && R.speedK && W.bullets.length) { const K = R.speedK * (R.slowT > 0 ? .5 : 1); for (const b of W.bullets) if (b.lgb) b.lgb(b, h, K); }
    _ss(h);
    if (G.phase !== 'play' || !R) return;
    // new shots that have left the box for good are dropped at once (the game keeps others far outside; with 64 at most, that matters)
    for (let i = W.bullets.length - 1; i >= 0; i--) { const b = W.bullets[i]; if (!b.sh || (b.lgb && !b._f)) continue; if ((b.x < -6 && b.vx <= 0) || (b.x > 106 && b.vx >= 0) || (b.y < -6 && b.vy <= 0 && !b.ay) || (b.y > 106 && b.vy >= 0)) W.bullets.splice(i, 1); }
    const hr = HIT_R * stats.hitMul;
    for (let i = W.lg.length - 1; i >= 0; i--) {
      const e = W.lg[i], pt = e.t; e.t += h;
      if (e.track && e.t < e.warn - e.track) { const ang = Math.atan2(H.y - e.oy, H.x - e.ox), L = 170; e.x1 = e.ox; e.y1 = e.oy; e.x2 = e.ox + Math.cos(ang) * L; e.y2 = e.oy + Math.sin(ang) * L; }
      if (pt < e.warn && e.t >= e.warn) { if (e.k !== 'src') lgStrikeFx(e); if (e.boom) e.boom(e); }
      if (e.fin && pt < e.warn + e.on && e.t >= e.warn + e.on) e.fin(e);
      if (e.k === 'src' && e.fire) e.fire(e, pt, e.t);
      if (!LG.live(e)) { W.lg.splice(i, 1); continue; }
      if (H.inv <= 0 && R.gold <= 0 && LG.hits(e, e.t, H.x, H.y, hr)) { hurt(); if (G.phase !== 'play') return; }
    }
  }; }
let lgSndT = 0;
function lgStrikeFx(e) {
  const T = LGT[e.th] || LGT.ember, g = LG.geo(e, e.warn), now = performance.now();
  if (now - lgSndT > 70) { lgSndT = now; const s = e.snd || ({ seg: 'zap', band: 'impact', disc: 'impact', ring: 'burst', wedge: 'crack', lune: 'gong', body: 'spin' })[e.k];
    try { if (s && Snd[s]) Snd[s](); } catch (_) { } }
  if (e.k === 'disc' || e.k === 'band' || e.k === 'lune') G.shake = Math.max(G.shake, e.k === 'band' ? .25 : .35);
  const pts = [];
  if (g.k === 'seg') for (let i = 0; i < 8; i++) { const k = Math.random(); pts.push([lerp(g.x1, g.x2, k), lerp(g.y1, g.y2, k)]); }
  else if (g.k === 'band') for (let i = 0; i < 8; i++) pts.push([g.x + Math.random() * g.w, g.y + Math.random() * g.h]);
  else if (g.k === 'disc' || g.k === 'wedge' || g.k === 'lune') for (let i = 0; i < 8; i++) { const a = Math.random() * TAU, r = Math.random() * (g.r || g.len || 10); pts.push([g.x + Math.cos(a) * r, g.y + Math.sin(a) * r]); }
  else if (g.k === 'ring') for (let i = 0; i < 8; i++) { const a = Math.random() * TAU; pts.push([g.x + Math.cos(a) * g.r, g.y + Math.sin(a) * g.r]); }
  for (const [x, y] of pts) if (x > -2 && x < 102 && y > -2 && y < 102) burstParts(x, y, 1, Math.random() < .5 ? T.mid : T.hot, 24, .4);
}

// ---------------------------------------------------------------- drawing the zones
// Warnings: a dark tint of the zone's colour over the whole shape, edges that crawl, a fill that grows as the strike
// comes, and the red "!" at the point it comes from. Strikes: a wide soft glow, a coloured body, a white-hot core.
function lgDrawZones(c) {
  if (!W.lg.length) return;
  const t = G.time;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const e of W.lg) {
    const T = LGT[e.th] || LGT.ember, tt = e.t, g = LG.geo(e, tt), warnK = clamp(tt / e.warn, 0, 1), fl = .85 + .15 * Math.sin(t * 37 + e.seed * 7);
    const fade = tt > e.warn + e.on ? 1 - (tt - e.warn - e.on) / LG.FADE : 1, appear = clamp(tt / .18, 0, 1);
    c.globalAlpha = clamp(fade, 0, 1) * appear;
    if (e.k === 'src') { lgDrawSrc(c, e, g, T, warnK, tt); continue; }
    if (tt < e.warn) lgWarn(c, e, g, T, warnK, tt); else lgHot(c, e, g, T, fl, tt - e.warn);
  }
  c.restore(); c.globalAlpha = 1;
}
function lgPathShape(c, g, grow) {
  c.beginPath();
  switch (g.k) {
    case 'band': c.rect(g.x, g.y, g.w, g.h); break;
    case 'disc': c.arc(g.x, g.y, Math.max(.1, g.r * (grow == null ? 1 : grow)), 0, TAU); break;
    case 'wedge': c.moveTo(g.x, g.y); c.arc(g.x, g.y, g.len * (grow == null ? 1 : grow), g.a - g.span / 2, g.a + g.span / 2); c.closePath(); break;
    case 'lune': c.arc(g.x, g.y, g.r, 0, TAU); c.moveTo(g.ox + g.or, g.oy); c.arc(g.ox, g.oy, g.or, 0, TAU); break;
  }
}
function lgWarn(c, e, g, T, k, tt) {
  if (e.wgeo) g = Object.assign({}, g, e.wgeo);
  const t = G.time, dash = [1.6, 1.2], march = -t * 9;
  const tint = `rgba(${Math.round(150 + 60 * k)},20,${e.th === 'void' || e.th === 'rose' ? 70 : 24},${(.1 + .26 * k).toFixed(3)})`, edge = `rgba(255,${Math.round(120 - 60 * k)},${Math.round(90 - 50 * k)},${(.5 + .45 * k).toFixed(3)})`;
  if (e.sw) { // the sweep to come: a faint fan and an arrow round its edge
    const [a0, a1] = e.sw, R2 = 160; c.fillStyle = `rgba(150,20,24,${(.05 + .12 * k).toFixed(3)})`; c.beginPath(); c.moveTo(e.ox, e.oy); c.arc(e.ox, e.oy, R2, Math.min(a0, a1), Math.max(a0, a1)); c.closePath(); c.fill();
    const rr = 22 + 6 * Math.sin(t * 3), am = lerp(a0, a1, (t * .8) % 1); c.strokeStyle = lgA(T.g, .35 + .5 * k); c.lineWidth = .5; c.beginPath(); c.arc(e.ox, e.oy, rr, Math.min(a0, a1), Math.max(a0, a1)); c.stroke();
    const tx = e.ox + Math.cos(a1) * rr, ty = e.oy + Math.sin(a1) * rr, da = a1 + Math.sign(a1 - a0) * Math.PI / 2; c.fillStyle = c.strokeStyle; c.beginPath(); c.moveTo(tx + Math.cos(da) * 1.8, ty + Math.sin(da) * 1.8); c.lineTo(tx + Math.cos(da + 2.4) * 1.6, ty + Math.sin(da + 2.4) * 1.6); c.lineTo(tx + Math.cos(da - 2.4) * 1.6, ty + Math.sin(da - 2.4) * 1.6); c.closePath(); c.fill();
    c.strokeStyle = `rgba(255,120,90,${(.25 + .3 * k).toFixed(3)})`; c.lineWidth = .3; c.setLineDash([1, 1.6]); c.beginPath(); c.moveTo(e.ox, e.oy); c.lineTo(e.ox + Math.cos(am) * R2, e.oy + Math.sin(am) * R2); c.stroke(); c.setLineDash([]);
  }
  if (e.trk && g.k === 'band') { // the track a travelling band will cover, and chevrons the way it goes
    const [dx, dy] = e.trk, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, cx = g.x + g.w / 2, cy = g.y + g.h / 2; c.strokeStyle = lgA(T.g, .3 + .4 * k); c.lineWidth = .45;
    for (let j = 0; j < 3; j++) { const s = 3 + ((j / 3 + t * 1.2) % 1) * 14, px = cx + ux * s, py = cy + uy * s; c.save(); c.translate(px, py); c.rotate(Math.atan2(uy, ux)); c.beginPath(); c.moveTo(-1.2, -2); c.lineTo(.6, 0); c.lineTo(-1.2, 2); c.stroke(); c.restore(); }
  }
  if (g.k === 'seg') {
    const a = Math.atan2(g.y2 - g.y1, g.x2 - g.x1), L = Math.hypot(g.x2 - g.x1, g.y2 - g.y1);
    c.save(); c.translate(g.x1, g.y1); c.rotate(a);
    c.fillStyle = tint; c.fillRect(0, -g.w / 2, L, g.w);
    c.fillStyle = lgA(T.g, .16 + .25 * k); c.fillRect(0, -g.w / 2 * k, L, g.w * k); // closes in toward the line as it comes
    c.strokeStyle = edge; c.lineWidth = .4; c.setLineDash(dash); c.lineDashOffset = march;
    c.beginPath(); c.moveTo(0, -g.w / 2); c.lineTo(L, -g.w / 2); c.moveTo(0, g.w / 2); c.lineTo(L, g.w / 2); c.stroke(); c.setLineDash([]);
    c.strokeStyle = lgA(T.g, .3 + .5 * k); c.lineWidth = .3; c.beginPath(); c.moveTo(0, 0); c.lineTo(L * Math.min(1, k * 1.4), 0); c.stroke(); // the line runs out from where it starts
    c.restore();
    if (e.drift) { const dv = Math.sign(e.drift[0] || e.drift[1]), da = e.drift[0] ? 0 : Math.PI / 2; c.strokeStyle = lgA(T.g, .45 + .45 * k); c.lineWidth = .45;
      for (const f of [.3, .5, .7]) { const px = lerp(g.x1, g.x2, f), py = lerp(g.y1, g.y2, f); if (px < 0 || px > 100 || py < 0 || py > 100) continue; c.save(); c.translate(px, py); c.rotate(da + (dv < 0 ? Math.PI : 0)); for (const o of [2.2, 4]) { c.beginPath(); c.moveTo(o - 1, -1.3); c.lineTo(o + .4, 0); c.lineTo(o - 1, 1.3); c.stroke(); } c.restore(); } }
    if (e.bang !== false) { const ox = e.ox != null ? e.ox : g.x1, oy = e.oy != null ? e.oy : g.y1; bangMark(c, clamp(ox, 4.5, 95.5), clamp(oy, 4.5, 95.5), k, 1, .7); }
  } else if (g.k === 'ring') {
    // the ring's first circle, arrows the way it travels, and its safe gaps as bright open brackets
    const r0 = e.r0, r1 = e.r1, dir = Math.sign(r1 - r0);
    { // the whole band it will sweep, faintly, with its gaps left clear
      const ra = Math.max(.5, Math.min(r0, r1)), rb = Math.min(150, Math.max(r0, r1)), gs = (e.gaps || []).map(([a, w]) => [a - w / 2, a + w / 2]).sort((m, n) => m[0] - n[0]), arcs = [];
      if (!gs.length) arcs.push([0, TAU]); else for (let i = 0; i < gs.length; i++) arcs.push([gs[i][1], i + 1 < gs.length ? gs[i + 1][0] : gs[0][0] + TAU]);
      c.fillStyle = `rgba(150,20,24,${(.05 + .09 * k).toFixed(3)})`; c.beginPath();
      for (const [a0, a1] of arcs) { c.moveTo(g.x + Math.cos(a0) * ra, g.y + Math.sin(a0) * ra); c.arc(g.x, g.y, rb, a0, a1); c.arc(g.x, g.y, ra, a1, a0, true); c.closePath(); }
      c.fill(); }
    c.strokeStyle = tint; c.lineWidth = g.tk; c.beginPath(); c.arc(g.x, g.y, Math.max(.5, r0), 0, TAU); c.stroke();
    c.strokeStyle = edge; c.lineWidth = .35; c.setLineDash(dash); c.lineDashOffset = march; c.beginPath(); c.arc(g.x, g.y, Math.max(.5, r0 + g.tk / 2), 0, TAU); c.stroke(); c.setLineDash([]);
    const n = 12, rr = Math.max(4, r0 + dir * (3 + 4 * ((t * 1.5) % 1)));
    c.strokeStyle = lgA(T.g, .35 + .45 * k); c.lineWidth = .45;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + e.seed; if (e.gaps && e.gaps.some((gp) => LG.angIn(a, gp[0], gp[1]))) continue; const px = g.x + Math.cos(a) * rr, py = g.y + Math.sin(a) * rr, ca = Math.cos(a) * dir, sa = Math.sin(a) * dir;
      c.beginPath(); c.moveTo(px - sa * 1.1 - ca, py + ca * 1.1 - sa); c.lineTo(px, py); c.lineTo(px + sa * 1.1 - ca, py - ca * 1.1 - sa); c.stroke(); }
    if (e.gaps) for (const gp of e.gaps) lgGapMark(c, g.x, g.y, gp, Math.max(2, Math.min(r0, r1)), Math.min(60, Math.max(r0, r1)), k);
    c.fillStyle = lgA(T.g, .35 + .4 * k); c.beginPath(); c.arc(g.x, g.y, .9 + .5 * k, 0, TAU); c.fill();
    if (r0 > r1) { /* a closing ring: its end point */ c.strokeStyle = edge; c.lineWidth = .3; c.beginPath(); c.arc(g.x, g.y, Math.max(.5, r1), 0, TAU); c.stroke(); }
  } else if (g.k === 'body') {
    // the whole way it will run: a dotted track with chevrons that run along it, and a ghost at the start
    const N = 28, pts = []; for (let i = 0; i <= N; i++) pts.push(e.path(e.on * i / N));
    c.strokeStyle = tint; c.lineWidth = g.r * 2; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke();
    c.strokeStyle = edge; c.lineWidth = .35; c.setLineDash(dash); c.lineDashOffset = march; c.stroke(); c.setLineDash([]);
    const run = (t * .9) % 1;
    for (let j = 0; j < 5; j++) { const u = ((j / 5 + run) % 1) * Math.min(1, k * 1.5), p = e.path(e.on * u), q = e.path(Math.min(e.on, e.on * u + .02)), a = Math.atan2(q.y - p.y, q.x - p.x);
      c.save(); c.translate(p.x, p.y); c.rotate(a); c.strokeStyle = lgA(T.g, .5 + .4 * k); c.lineWidth = .5; c.beginPath(); c.moveTo(-1, -1.4); c.lineTo(.6, 0); c.lineTo(-1, 1.4); c.stroke(); c.restore(); }
    const p0 = e.path(0), p1 = e.path(.05); c.save(); c.globalAlpha *= .3 + .5 * k; lgLook(c, e, p0.x, p0.y, Math.atan2(p1.y - p0.y, p1.x - p0.x), g.r, T, 0); c.restore();
    bangMark(c, clamp(p0.x, 4.5, 95.5), clamp(p0.y, 4.5, 95.5), k, 1, .7);
  } else {
    lgPathShape(c, g); c.fillStyle = tint; c.fill('evenodd');
    c.strokeStyle = edge; c.lineWidth = .4; c.setLineDash(dash); c.lineDashOffset = march; c.stroke(); c.setLineDash([]);
    // a fill that grows from the middle (or the point of a wedge) as the strike comes
    if (g.k === 'band') { const cx = g.x + g.w / 2, cy = g.y + g.h / 2; c.fillStyle = lgA(T.g, .1 + .22 * k); c.fillRect(cx - g.w / 2 * k, cy - g.h / 2 * k, g.w * k, g.h * k);
      c.save(); c.beginPath(); c.rect(g.x, g.y, g.w, g.h); c.clip(); c.strokeStyle = lgA(T.g, .08 + .14 * k); c.lineWidth = .35; const off = (t * 6) % 4; // hatching that drifts
      for (let s = -g.h - 4 + off; s < g.w + 4; s += 4) { c.beginPath(); c.moveTo(g.x + s, g.y); c.lineTo(g.x + s + g.h, g.y + g.h); c.stroke(); } c.restore(); }
    else { lgPathShape(c, g, g.k === 'lune' ? 1 : k); c.fillStyle = lgA(T.g, .1 + .24 * k * (g.k === 'lune' ? .6 : 1)); c.fill('evenodd'); }
    if (e.spokes) { c.strokeStyle = lgA(T.g, .3 + .5 * k); c.lineWidth = .6; for (const a of e.spokes) { c.beginPath(); c.moveTo(g.x + Math.cos(a) * (g.r + 1), g.y + Math.sin(a) * (g.r + 1)); c.lineTo(g.x + Math.cos(a) * (g.r + 7 + 3 * k), g.y + Math.sin(a) * (g.r + 7 + 3 * k)); c.stroke(); } }
    if (g.k === 'disc') { countArc(c, g.x, g.y, g.r + .9, k, .9); c.strokeStyle = lgA(T.g, .4 * k); c.lineWidth = .3; c.beginPath(); c.moveTo(g.x - 1.6, g.y); c.lineTo(g.x + 1.6, g.y); c.moveTo(g.x, g.y - 1.6); c.lineTo(g.x, g.y + 1.6); c.stroke(); }
    if (g.k === 'lune') { c.strokeStyle = `rgba(255,244,210,${(.5 + .45 * k).toFixed(3)})`; c.lineWidth = .55; c.setLineDash([1.2, 1]); c.lineDashOffset = t * 4; c.beginPath(); c.arc(g.ox, g.oy, g.or, 0, TAU); c.stroke(); c.setLineDash([]); }
    if (e.bang) bangMark(c, clamp(e.bang[0], 4.5, 95.5), clamp(e.bang[1], 4.5, 95.5), k, 1, .7);
  }
}
// a safe gap in a ring: two bright posts and a soft path between them
function lgGapMark(c, x, y, gp, ra, rb, k) {
  const [a, w] = gp; c.strokeStyle = `rgba(255,244,210,${(.45 + .45 * k).toFixed(3)})`; c.lineWidth = .5;
  for (const s of [-1, 1]) { const aa = a + s * w / 2; c.beginPath(); c.moveTo(x + Math.cos(aa) * Math.max(2, ra - 2), y + Math.sin(aa) * Math.max(2, ra - 2)); c.lineTo(x + Math.cos(aa) * (rb + 2), y + Math.sin(aa) * (rb + 2)); c.stroke(); }
  c.fillStyle = `rgba(255,244,210,${(.06 + .08 * k).toFixed(3)})`; c.beginPath(); c.moveTo(x, y); c.arc(x, y, Math.min(rb + 2, 150), a - w / 2, a + w / 2); c.closePath(); c.fill();
}
function lgHot(c, e, g, T, fl, u) {
  const kick = clamp(1 - u / .12, 0, 1); // a white flash as it lands
  if (g.k === 'seg') {
    c.strokeStyle = lgA(T.g, .22 * fl); c.lineWidth = g.w * 2.4; c.beginPath(); c.moveTo(g.x1, g.y1); c.lineTo(g.x2, g.y2); c.stroke();
    c.strokeStyle = T.mid; c.lineWidth = g.w * (.95 + .1 * fl); c.stroke();
    c.strokeStyle = kick > 0 ? '#ffffff' : T.hot; c.lineWidth = g.w * (.38 + .3 * kick); c.stroke();
    // crackle along the edges
    const a = Math.atan2(g.y2 - g.y1, g.x2 - g.x1), L = Math.hypot(g.x2 - g.x1, g.y2 - g.y1), nx = -Math.sin(a), ny = Math.cos(a);
    c.strokeStyle = lgA(T.g, .6); c.lineWidth = .25; c.beginPath();
    for (let s = 0; s < L; s += 3) { const j = Math.sin(s * 1.7 + G.time * 50 + e.seed) * g.w * .7; const px = g.x1 + Math.cos(a) * s, py = g.y1 + Math.sin(a) * s; if (s) c.lineTo(px + nx * j, py + ny * j); else c.moveTo(px + nx * j, py + ny * j); } c.stroke();
  } else if (g.k === 'ring') {
    const gaps = e.gaps || [];
    const arcs = []; if (!gaps.length) arcs.push([0, TAU]); else { const gs = gaps.map(([a, w]) => [a - w / 2, a + w / 2]).sort((m, n) => m[0] - n[0]); for (let i = 0; i < gs.length; i++) arcs.push([gs[i][1], (i + 1 < gs.length ? gs[i + 1][0] : gs[0][0] + TAU)]); }
    for (const [lw, col] of [[g.tk * 2.2, lgA(T.g, .22 * fl)], [g.tk, T.mid], [g.tk * (.35 + .3 * kick), kick > 0 ? '#fff' : T.hot]]) {
      c.strokeStyle = col; c.lineWidth = lw; for (const [a0, a1] of arcs) { c.beginPath(); c.arc(g.x, g.y, Math.max(.3, g.r), a0, a1); c.stroke(); } }
    for (const gp of gaps) lgGapMark(c, g.x, g.y, gp, Math.max(2, g.r - 4), g.r + 4, 1);
  } else if (g.k === 'body') {
    const pts = LG.links(e, e.warn + u);
    for (let i = pts.length - 1; i >= 1; i--) { const p = pts[i], q = pts[i - 1]; c.globalAlpha *= 1; lgLook(c, e, p.x, p.y, Math.atan2(q.y - p.y, q.x - p.x), g.r * (1 - i / (pts.length + 2) * .5), T, i); }
    const p = pts[0], q = e.path(Math.min(e.on, u + .03)), a = p.a != null ? p.a : Math.atan2(q.y - p.y, q.x - p.x);
    c.drawImage(glowSprite(T.g, .45), p.x - g.r * 3, p.y - g.r * 3, g.r * 6, g.r * 6);
    lgLook(c, e, p.x, p.y, a, g.r, T, 0, u);
  } else {
    lgPathShape(c, g);
    c.save(); c.clip('evenodd');
    const cx = g.k === 'band' ? g.x + g.w / 2 : g.k === 'lune' ? 100 - g.ox : g.x, cy = g.k === 'band' ? g.y + g.h / 2 : g.k === 'lune' ? 100 - g.oy : g.y, R0 = g.k === 'band' ? Math.hypot(g.w, g.h) / 2 : g.k === 'lune' ? 90 : (g.r || g.len);
    const gr = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, R0)); gr.addColorStop(0, kick > 0 ? '#ffffff' : T.hot); gr.addColorStop(.45, T.mid); gr.addColorStop(1, lgA(T.g, .55));
    c.fillStyle = gr; c.fillRect(-5, -5, 110, 110);
    // a pattern of hot cracks inside
    c.strokeStyle = lgA('255,255,255', .35 * fl); c.lineWidth = .3; c.beginPath();
    for (let i = 0; i < 6; i++) { const a = e.seed + i * 1.05, r1 = R0 * (.35 + .12 * Math.sin(G.time * 20 + i)); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); c.lineTo(cx + Math.cos(a + .3) * R0, cy + Math.sin(a + .3) * R0); }
    c.stroke(); c.restore();
    lgPathShape(c, g); c.strokeStyle = T.hot; c.lineWidth = .5 + .5 * kick; c.stroke();
    if (e.swell && g.k === 'disc') { const left = e.on - u; if (left < .8) { const k = 1 - left / .8; c.strokeStyle = lgA(T.g, .3 + .6 * k); c.lineWidth = .5; c.beginPath(); c.arc(g.x, g.y, g.r + 1 + 6 * ((G.time * 3) % 1), 0, TAU); c.stroke(); bangMark(c, clamp(g.x, 4.5, 95.5), clamp(g.y, 4.5, 95.5), k, 1, .6); } }
  }
}
// emitter sigils: a turning ring of runes that charges (with the red "!") and then glows while it fires
function lgDrawSrc(c, e, g, T, k, tt) {
  const t = G.time, r = e.r || 4.2, live = tt >= e.warn;
  c.save(); c.translate(g.x, g.y);
  c.drawImage(glowSprite(T.g, live ? .5 : .25 * k), -r * 2.6, -r * 2.6, r * 5.2, r * 5.2);
  c.rotate(t * (live ? 2.4 : .9) + e.seed);
  c.strokeStyle = live ? T.hot : lgA(T.g, .4 + .5 * k); c.lineWidth = .45; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
  c.lineWidth = .3; c.beginPath(); c.arc(0, 0, r * .7, 0, TAU); c.stroke();
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.save(); c.rotate(a); c.translate(0, -r * .85); c.beginPath(); c.moveTo(-.5, -.4); c.lineTo(0, .5); c.lineTo(.5, -.4); c.stroke(); c.restore(); }
  c.fillStyle = live ? T.hot : T.mid; c.beginPath(); c.arc(0, 0, r * (live ? .32 + .06 * Math.sin(t * 20) : .22), 0, TAU); c.fill();
  c.restore();
  if (!live) bangMark(c, clamp(g.x, 4.5, 95.5), clamp(g.y, 4.5, 95.5), k, .9, .6);
}
// what a body looks like
function lgLook(c, e, x, y, a, r, T, link, u = 0) {
  c.save(); c.translate(x, y); c.rotate(a);
  switch (e.look) {
    case 'wheel': { c.rotate(u * 14); c.strokeStyle = T.mid; c.lineWidth = r * .22; c.beginPath(); c.arc(0, 0, r * .85, 0, TAU); c.stroke(); c.strokeStyle = T.hot; c.lineWidth = r * .1;
      for (let i = 0; i < 8; i++) { const aa = i / 8 * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(aa) * r * .85, Math.sin(aa) * r * .85); c.stroke(); c.beginPath(); c.moveTo(Math.cos(aa) * r * .85, Math.sin(aa) * r * .85); c.lineTo(Math.cos(aa + .2) * r * 1.15, Math.sin(aa + .2) * r * 1.15); c.stroke(); }
      c.fillStyle = T.hot; c.beginPath(); c.arc(0, 0, r * .22, 0, TAU); c.fill(); break; }
    case 'wolf': { c.fillStyle = lgA(T.g, .3); c.beginPath(); c.ellipse(-r * 1.6, 0, r * 1.8, r * .6, 0, 0, TAU); c.fill();
      c.fillStyle = T.mid; c.beginPath(); c.moveTo(r * 1.3, 0); c.lineTo(r * .5, -r * .55); c.lineTo(r * .1, -r * 1.05); c.lineTo(-r * .2, -r * .5); c.lineTo(-r * 1.2, -r * .55); c.lineTo(-r * 1.5, 0); c.lineTo(-r * 1.2, r * .55); c.lineTo(r * .5, r * .6); c.closePath(); c.fill();
      c.strokeStyle = T.hot; c.lineWidth = .3; c.stroke(); c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(r * .6, -r * .2, r * .13, 0, TAU); c.fill(); break; }
    case 'blade': { c.rotate(link ? 0 : u * 18); c.fillStyle = T.mid; c.beginPath(); for (let i = 0; i < 3; i++) { const aa = i / 3 * TAU; c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(aa + .5) * r * 1.1, Math.sin(aa + .5) * r * 1.1, Math.cos(aa) * r * 1.2, Math.sin(aa) * r * 1.2); c.quadraticCurveTo(Math.cos(aa - .2) * r * .5, Math.sin(aa - .2) * r * .5, 0, 0); } c.fill();
      c.strokeStyle = T.hot; c.lineWidth = .25; c.stroke(); c.fillStyle = T.deep; c.beginPath(); c.arc(0, 0, r * .25, 0, TAU); c.fill(); break; }
    case 'serpent': { const s = r * (link ? 1 : 1.15); c.fillStyle = link % 2 ? T.deep : T.mid; c.beginPath(); c.ellipse(0, 0, s, s * .82, 0, 0, TAU); c.fill(); c.strokeStyle = T.hot; c.lineWidth = .25; c.stroke();
      if (!link) { c.fillStyle = T.hot; c.beginPath(); c.arc(s * .4, -s * .4, s * .16, 0, TAU); c.arc(s * .4, s * .4, s * .16, 0, TAU); c.fill(); c.strokeStyle = '#ff3b3b'; c.lineWidth = .25; c.beginPath(); c.moveTo(s, 0); c.lineTo(s * 1.6, 0); c.lineTo(s * 1.9, -.4); c.moveTo(s * 1.6, 0); c.lineTo(s * 1.9, .4); c.stroke(); }
      else { c.strokeStyle = lgA(T.g, .5); c.beginPath(); c.moveTo(-s * .3, -s * .7); c.lineTo(s * .2, 0); c.lineTo(-s * .3, s * .7); c.stroke(); } break; }
    case 'wisp': { const f = Math.sin(G.time * 18 + link); c.fillStyle = lgA(T.g, .35); c.beginPath(); c.moveTo(r, 0); c.quadraticCurveTo(-r, -r * 1.4 - f * .4, -r * 3, f * .6); c.quadraticCurveTo(-r, r * 1.4 + f * .4, r, 0); c.fill();
      c.fillStyle = T.mid; c.beginPath(); c.arc(0, 0, r * .8, 0, TAU); c.fill(); c.fillStyle = T.hot; c.beginPath(); c.arc(r * .15, 0, r * .45, 0, TAU); c.fill(); break; }
    case 'needle': { c.fillStyle = T.mid; c.beginPath(); c.moveTo(r * 1.6, 0); c.lineTo(-r * 1.2, -r * .35); c.lineTo(-r * 1.2, r * .35); c.closePath(); c.fill(); c.strokeStyle = T.hot; c.lineWidth = .25; c.beginPath(); c.ellipse(-r * .9, 0, r * .25, r * .15, 0, 0, TAU); c.stroke();
      c.strokeStyle = lgA(T.g, .55); c.beginPath(); c.moveTo(-r * 1.1, 0); c.bezierCurveTo(-r * 2, -r, -r * 3, r, -r * 4, 0); c.stroke(); break; }
    case 'skull': { c.rotate(-a); c.fillStyle = T.mid; c.beginPath(); c.arc(0, -r * .1, r * .9, Math.PI, 0); c.lineTo(r * .6, r * .7); c.lineTo(-r * .6, r * .7); c.closePath(); c.fill();
      c.fillStyle = T.deep; c.beginPath(); c.arc(-r * .35, 0, r * .24, 0, TAU); c.arc(r * .35, 0, r * .24, 0, TAU); c.fill(); c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(-r * .35, 0, r * .08, 0, TAU); c.arc(r * .35, 0, r * .08, 0, TAU); c.fill();
      c.strokeStyle = T.deep; c.lineWidth = .2; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * r * .2, r * .45); c.lineTo(i * r * .2, r * .7); c.stroke(); } break; }
    case 'quill': { c.fillStyle = T.hot; c.beginPath(); c.moveTo(r * 1.4, 0); c.quadraticCurveTo(-r * .4, -r * 1.1, -r * 2.6, -r * .2); c.lineTo(-r * 2.6, r * .2); c.quadraticCurveTo(-r * .4, r * 1.1, r * 1.4, 0); c.fill();
      c.strokeStyle = T.deep; c.lineWidth = .25; c.beginPath(); c.moveTo(r * 1.4, 0); c.lineTo(-r * 2.6, 0); c.stroke(); c.fillStyle = T.mid; c.beginPath(); c.arc(r * 1.4, 0, r * .25, 0, TAU); c.fill(); break; }
    case 'moon': { c.rotate(u * 6); c.fillStyle = T.mid; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.fillStyle = T.deep; c.beginPath(); c.arc(r * .45, -r * .1, r * .85, 0, TAU); c.fill(); c.strokeStyle = T.hot; c.lineWidth = .3; c.beginPath(); c.arc(0, 0, r, Math.PI * .55, Math.PI * 1.45); c.stroke(); break; }
    default: { // comet
      const tl2 = r * 4; const gr = c.createLinearGradient(-tl2, 0, 0, 0); gr.addColorStop(0, lgA(T.g, 0)); gr.addColorStop(1, lgA(T.g, .7));
      c.fillStyle = gr; c.beginPath(); c.moveTo(0, -r * .8); c.lineTo(-tl2, 0); c.lineTo(0, r * .8); c.closePath(); c.fill();
      c.fillStyle = T.mid; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.fillStyle = T.hot; c.beginPath(); c.arc(r * .15, 0, r * .55, 0, TAU); c.fill(); }
  }
  c.restore();
}
{ const _dh = drawHaz; drawHaz = function (c) { _dh(c); lgDrawZones(c); }; }

// ---------------------------------------------------------------- drawing the new shots
function lgDrawShot(c, b) {
  const T = LGT[b.th] || LGT.ember, pk = b.pop ? Math.min(1, .3 + b.t / .14 * .7) : 1, r = b.r * pk, sp = Math.hypot(b.vx, b.vy), dir = sp > .01 ? Math.atan2(b.vy, b.vx) : (b.la || 0), t = G.time;
  b.la = dir;
  if (sp > 12) { c.strokeStyle = lgA(T.g, .22); c.lineWidth = r * 1.3; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx / sp * r * 3.4, b.y - b.vy / sp * r * 3.4); c.stroke(); }
  c.drawImage(glowSprite(T.g, .42), b.x - r * 2.5, b.y - r * 2.5, r * 5, r * 5);
  c.save(); c.translate(b.x, b.y);
  switch (b.sh) {
    case 'needle': c.rotate(dir); c.fillStyle = T.mid; c.beginPath(); c.moveTo(1.7, 0); c.lineTo(-3.2, -.5); c.lineTo(-3.2, .5); c.closePath(); c.fill(); c.fillStyle = T.hot; c.beginPath(); c.moveTo(1.7, 0); c.lineTo(-1.2, -.22); c.lineTo(-1.2, .22); c.closePath(); c.fill(); break;
    case 'petal': c.rotate(dir + Math.sin(t * 8 + b.x) * .4); c.fillStyle = T.mid; c.beginPath(); c.moveTo(r * 1.5, 0); c.quadraticCurveTo(0, -r * 1.2, -r * 1.2, 0); c.quadraticCurveTo(0, r * 1.2, r * 1.5, 0); c.fill(); c.strokeStyle = T.hot; c.lineWidth = .25; c.beginPath(); c.moveTo(r * 1.2, 0); c.lineTo(-r * .8, 0); c.stroke(); break;
    case 'rune': c.rotate(t * 5 + b.x * .3); c.strokeStyle = T.hot; c.lineWidth = r * .25; c.beginPath(); c.arc(0, 0, r * .9, 0, TAU); c.stroke(); c.fillStyle = T.mid; c.beginPath(); c.moveTo(0, -r * .6); c.lineTo(r * .5, r * .4); c.lineTo(-r * .5, r * .4); c.closePath(); c.fill(); break;
    case 'star': c.rotate(t * 4 + b.y); c.fillStyle = T.mid; c.beginPath(); for (let i = 0; i < 10; i++) { const aa = i / 10 * TAU - Math.PI / 2, rr = i % 2 ? r * .5 : r * 1.25; c.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } c.closePath(); c.fill(); c.fillStyle = T.hot; c.beginPath(); c.arc(0, 0, r * .42, 0, TAU); c.fill(); break;
    case 'drop': c.rotate(dir); c.fillStyle = T.mid; c.beginPath(); c.moveTo(r * 1.1, 0); c.quadraticCurveTo(-r * .2, -r * 1.05, -r * 1.6, 0); c.quadraticCurveTo(-r * .2, r * 1.05, r * 1.1, 0); c.fill(); c.fillStyle = T.hot; c.beginPath(); c.arc(r * .3, -r * .2, r * .3, 0, TAU); c.fill(); break;
    case 'flake': c.rotate(t * 3 + b.x); c.strokeStyle = T.hot; c.lineWidth = r * .28; for (let i = 0; i < 3; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-r * 1.2, 0); c.lineTo(r * 1.2, 0); c.moveTo(r * .7, 0); c.lineTo(r * 1, -r * .35); c.moveTo(r * .7, 0); c.lineTo(r * 1, r * .35); c.stroke(); } c.fillStyle = T.mid; c.beginPath(); c.arc(0, 0, r * .35, 0, TAU); c.fill(); break;
    case 'leaf': c.rotate(dir + Math.sin(t * 6 + b.y) * .6); c.fillStyle = T.mid; c.beginPath(); c.ellipse(0, 0, r * 1.3, r * .6, 0, 0, TAU); c.fill(); c.strokeStyle = T.deep; c.lineWidth = .2; c.beginPath(); c.moveTo(-r * 1.2, 0); c.lineTo(r * 1.2, 0); for (const s of [-.5, 0, .5]) { c.moveTo(s * r, 0); c.lineTo(s * r + r * .35, -r * .4); c.moveTo(s * r, 0); c.lineTo(s * r + r * .35, r * .4); } c.stroke(); break;
    case 'coin': { const sq = Math.max(.2, Math.abs(Math.cos(b.t * 9))); c.fillStyle = T.mid; c.beginPath(); c.ellipse(0, 0, r * sq, r, 0, 0, TAU); c.fill(); c.strokeStyle = T.deep; c.lineWidth = .2; c.beginPath(); c.ellipse(0, 0, r * .65 * sq, r * .65, 0, 0, TAU); c.stroke(); c.fillStyle = T.hot; c.beginPath(); c.ellipse(-r * .2 * sq, -r * .25, r * .25 * sq, r * .25, 0, 0, TAU); c.fill(); break; }
    case 'moth': { const fl = Math.sin(t * 30 + b.x) * .5 + .5; c.rotate(dir); c.fillStyle = T.mid; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(-r * .2, s * r * .55, r * .8, r * (.35 + .35 * fl), s * .5, 0, TAU); c.fill(); } c.fillStyle = T.deep; c.beginPath(); c.ellipse(0, 0, r * .7, r * .22, 0, 0, TAU); c.fill(); break; }
    case 'crescent': c.rotate(dir); c.fillStyle = T.mid; c.beginPath(); c.arc(0, 0, r * 1.25, -Math.PI / 2, Math.PI / 2); c.arc(-r * .55, 0, r * 1.05, Math.PI / 2, -Math.PI / 2, true); c.fill(); c.strokeStyle = T.hot; c.lineWidth = .25; c.beginPath(); c.arc(0, 0, r * 1.25, -Math.PI / 2.4, Math.PI / 2.4); c.stroke(); break;
    case 'skull': { c.fillStyle = T.mid; c.beginPath(); c.arc(0, -r * .1, r, Math.PI, 0); c.lineTo(r * .65, r * .8); c.lineTo(-r * .65, r * .8); c.closePath(); c.fill(); c.fillStyle = T.deep; c.beginPath(); c.arc(-r * .38, 0, r * .26, 0, TAU); c.arc(r * .38, 0, r * .26, 0, TAU); c.fill(); break; }
    default: c.fillStyle = T.mid; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = T.hot; c.lineWidth = r * .18; c.beginPath(); c.arc(0, 0, r * 1.35, t * 4, t * 4 + Math.PI * 1.2); c.stroke(); c.fillStyle = T.hot; c.beginPath(); c.arc(0, 0, r * .5, 0, TAU); c.fill();
  }
  c.restore();
}
{ const _db = drawBullets;
  drawBullets = function (c) {
    if (!W.bullets.some((b) => b.sh)) return _db(c);
    const all = W.bullets, mine = all.filter((b) => b.sh);
    W.bullets = all.filter((b) => !b.sh); try { _db(c); } finally { W.bullets = all; }
    for (const b of mine) { let a = 1; if (b.fade) a *= clamp(1 - b.t / 1.2, 0, 1); if (a <= 0) continue; c.globalAlpha = a; lgDrawShot(c, b); }
    c.globalAlpha = 1;
  }; }
// W.bullets is a property of the const W, so swapping it above is safe; nothing keeps the old array

// ---------------------------------------------------------------- the attacks: registration
// def: { id, ch (chapter 1..10 it belongs to), th (colour), n: [English name, German], ds: [English, German], make(T, d, q) }
// make() fills the timeline: T.at(time, fn), T.hold(time). q (0..1) is the foe's strength: 0.55 for a normal foe, 0.87 for
// a king. Practice and the info sheet list them like every other attack.
const LG_DEFS = [];
const LG_DE = typeof LANG !== 'undefined' && LANG === 'de';
function lgDef(def) {
  LG_DEFS.push(def);
  PAT[def.id] = { lg: true, make(d, den) {
    const q = clamp((d - 5) / 2.2, 0, 1), ev = []; let end = 0;
    const T = { d, q, den, at(t, fn) { ev.push({ t, fn }); end = Math.max(end, t); }, hold(t) { end = Math.max(end, t); },
      every(t0, n, dt, fn) { for (let i = 0; i < n; i++) T.at(t0 + i * dt, () => fn(i)); return t0 + (n - 1) * dt; } };
    def.make(T, d, q);
    ev.sort((m, n) => m.t - n.t); let i = 0;
    return { dur: end + .15, lg: true, upd(p) { while (i < ev.length && ev[i].t <= p.t) { const e = ev[i++]; try { e.fn(); } catch (err) { console.error('lg', def.id, err); } } } };
  } };
  PAT_NAME[def.id] = def.n[LG_DE ? 1 : 0]; PAT_DESC[def.id] = def.ds[LG_DE ? 1 : 0];
}
// a pattern of these counts as running while its zones are still out
{ const _al = attacksLive; attacksLive = function () { let n = _al(); if (R && W.lg.length && !(R.main.p && R.main.p.lg)) n++; return n; }; }
// the second attack track (only the horrors have one) never plays these: one attack at a time
{ const _cp = choosePattern; choosePattern = function (mode, rng) { if (mode !== 'shot' || !R || !R.pool) return _cp(mode, rng); const keep = R.pool, ok = keep.filter((k) => !(PAT[k] && PAT[k].lg)); R.pool = ok.length ? ok : ['aimed']; try { return _cp(mode, rng); } finally { R.pool = keep; } }; }
// gone with everything else: walls, death, a new fight
{ const _ha = haltAll; haltAll = function () { _ha(); W.lg.length = 0; }; }
{ const _ch = clearHaz; clearHaz = function () { _ch(); W.lg.length = 0; }; }
{ const _di = die; die = function () { W.lg.length = 0; _di(); }; }
{ const _sl = startLevel; startLevel = function (cfg) { W.lg.length = 0; LGTR.length = 0; return _sl(cfg); }; }

// ---------------------------------------------------------------- the Soul's faint trail
// A few soft afterimages along the last fraction of a second of movement; nothing when it stands still.
const LGTR = [];
{ const _dh2 = drawHeart;
  drawHeart = function (c) {
    if (G.phase === 'play' && R) {
      const last = LGTR[LGTR.length - 1];
      if (!last || Math.hypot(H.x - last.x, H.y - last.y) > .9) LGTR.push({ x: H.x, y: H.y, t: G.time });
      while (LGTR.length && (G.time - LGTR[0].t > .2 || LGTR.length > 14)) LGTR.shift();
      if (LGTR.length > 1) {
        const col = (typeof SKINS !== 'undefined' && SKINS[settings.skin] && SKINS[settings.skin].trail) || '255,214,190';
        c.save(); c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < LGTR.length - 1; i++) { const p = LGTR[i], k = 1 - (G.time - p.t) / .2; if (k <= 0) continue;
          c.fillStyle = `rgba(${col},${(.09 * k).toFixed(3)})`; c.beginPath(); c.arc(p.x, p.y, 1.2 + 2.4 * k, 0, TAU); c.fill(); }
        c.restore();
      }
    } else LGTR.length = 0;
    _dh2(c);
  }; }

// ---------------------------------------------------------------- a back arrow at the top left, for every menu
// It shows whenever a window or a screen has a way back, and presses that way back (the same one Esc takes on a PC).
(() => {
  const bt = document.createElement('button'); bt.id = 'lgback'; bt.setAttribute('aria-label', tl('Back'));
  bt.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  document.getElementById('app').appendChild(bt);
  const st = document.createElement('style');
  st.textContent = '#lgback{position:absolute;left:calc(6px + env(safe-area-inset-left,0px));top:calc(16px + var(--st));z-index:400;width:34px;height:34px;border-radius:50%;display:none;align-items:center;justify-content:center;padding:0;' +
    'background:radial-gradient(circle at 50% 40%,rgba(40,30,22,.92),rgba(12,9,7,.92));border:1px solid rgba(217,171,76,.45);color:#e8d2a0;box-shadow:0 2px 8px rgba(0,0,0,.6);cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#lgback.on{display:flex}#lgback svg{width:18px;height:18px}#lgback:active{transform:scale(.92);background:rgba(60,44,30,.95)}' +
    // painted attack icons sit in the picture column of the info sheet (the omens' icons broke the layout before)
    '.ic-list li.wi canvas.om-ico{grid-row:1/3;width:46px;height:46px}' +
    // practice: every chapter fights at the same strength now, so the chapter picker is gone
    '.prc-scr .prc-ch{display:none}';
  document.head.appendChild(st);
  const vis = (b) => b && b.offsetParent !== null && !b.classList.contains('off') && !b.disabled;
  const first = (root, sels) => { if (!root) return null; for (const s of sels) { const b = [...root.querySelectorAll(s)].find(vis); if (b) return b; } return null; };
  const target = () => {
    const mod = modal.classList.contains('on') ? modal : null, fire = document.querySelector('#fireov.on');
    if (mod) return first(mod, ['[data-a="close"]', '[data-a="prepback"]', '[data-a="prepinfoback"]', '[data-a="prepinvback"]', '[data-a="sheet"][data-i="0"]', '[data-a="back"]', '.btn.ghost']);
    if (G.showArena && R && !['bossdie', 'dead'].includes(G.phase) && document.getElementById('hud').classList.contains('on')) return null; // in a fight: the pause button
    if (fire) return first(fire, ['[data-a="fireback"]', '[data-a="fireexit"]']);
    return first(scr, ['[data-a="title"]', '[data-a="leavemerch"]', '[data-a="casleave"]', '[data-a="rushquit"]', '[data-a="back"]']);
  };
  bt.addEventListener('click', (e) => { e.stopPropagation(); const b = target(); if (b) { try { Snd.click(); } catch (_) { } b.click(); } });
  setInterval(() => { const on = !!target(); if (on !== bt.classList.contains('on')) bt.classList.toggle('on', on); }, 250);
})();

// ---------------------------------------------------------------- icons for the info sheet
// Each new attack is painted from its own shapes in its own colour (they have no picture file).
function lgIcon(c, id, S2) {
  const def = LG_DEFS.find((d) => d.id === id); if (!def) return; const T = LGT[def.th] || LGT.ember;
  c.save(); c.scale(S2 / 100, S2 / 100);
  const bg = c.createRadialGradient(50, 50, 4, 50, 50, 60); bg.addColorStop(0, lgA(T.g, .25)); bg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = bg; c.fillRect(0, 0, 100, 100);
  let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const rnd = () => ((h = (h * 16807) % 2147483647) / 2147483647);
  c.lineCap = 'round'; const ic = def.ic || 'beam';
  c.strokeStyle = T.mid; c.fillStyle = T.mid;
  if (ic === 'beam') { for (let i = 0; i < 3; i++) { const a = rnd() * Math.PI, x = 30 + rnd() * 40, y = 30 + rnd() * 40; c.strokeStyle = lgA(T.g, .35); c.lineWidth = 12; c.beginPath(); c.moveTo(x - Math.cos(a) * 70, y - Math.sin(a) * 70); c.lineTo(x + Math.cos(a) * 70, y + Math.sin(a) * 70); c.stroke(); c.strokeStyle = T.hot; c.lineWidth = 4; c.stroke(); } }
  else if (ic === 'ring') { for (let i = 0; i < 3; i++) { c.strokeStyle = i ? T.mid : T.hot; c.lineWidth = 6 - i * 1.5; c.beginPath(); c.arc(50, 50, 14 + i * 13, rnd() * TAU, rnd() * TAU + 4.8); c.stroke(); } }
  else if (ic === 'disc') { for (let i = 0; i < 4; i++) { const x = 22 + rnd() * 56, y = 22 + rnd() * 56, r = 8 + rnd() * 10; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, T.hot); g.addColorStop(.5, T.mid); g.addColorStop(1, lgA(T.g, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } }
  else if (ic === 'band') { for (let i = 0; i < 3; i++) { const v = rnd() < .5, p = 15 + i * 30 + rnd() * 6; c.fillStyle = i % 2 ? T.mid : lgA(T.g, .7); if (v) c.fillRect(p, 8, 12, 84); else c.fillRect(8, p, 84, 12); } }
  else if (ic === 'body') { c.strokeStyle = lgA(T.g, .4); c.lineWidth = 3; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(12, 80); c.bezierCurveTo(30, 10, 70, 90, 88, 22); c.stroke(); c.setLineDash([]); lgLook(c, { look: def.look || 'comet' }, 80, 30, -1, 11, T, 0); }
  else { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + rnd(), r = 12 + rnd() * 26; lgDrawShot(c, { x: 50 + Math.cos(a) * r, y: 50 + Math.sin(a) * r, vx: Math.cos(a), vy: Math.sin(a), r: 5, t: 1, sh: def.sh || 'orb', th: def.th }); } }
  c.restore();
}
PRC.w = FINAL_WORLD;
{ const _pi = prepInfo; prepInfo = function () { _pi();
  modal.querySelectorAll('img').forEach((im) => { const m = /art\/pat\/(\w+)\.webp/.exec(im.getAttribute('src') || ''); if (!m || !PAT[m[1]] || !PAT[m[1]].lg) return;
    const cv2 = document.createElement('canvas'); cv2.className = 'om-ico'; cv2.width = 72; cv2.height = 72; im.replaceWith(cv2); lgIcon(cv2.getContext('2d'), m[1], 72); }); }; }

// ---------------------------------------------------------------- who knows which (called at the end of legion_b.js)
// Each chapter has its own new attacks; the later chapters' are the harder ones. A foe knows three of its chapter's and
// one from an earlier chapter, a champion two and one, a king all of its chapter's and two older ones, the region's horror
// its chapter's; the last king knows every one.
function lgAssign() {
  const by = {}; for (const d of LG_DEFS) (by[d.ch] = by[d.ch] || []).push(d.id);
  WORLDS.forEach((Wd, a) => {
    const mine = by[a + 1] || [], older = [].concat(...Object.keys(by).filter((k) => +k <= a).map((k) => by[k]));
    let seed = a * 104729 + 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const take = (arr, n, off) => { const out = []; for (let i = 0; i < Math.min(n, arr.length); i++) out.push(arr[(off + i) % arr.length]); return out; };
    const old = (n) => older.length ? older.slice().sort(() => rnd() - .5).slice(0, n) : [];
    (Wd.bosses || []).forEach((id, s) => { const B = BOSSES[id]; if (!B || !B.pool) return;
      const add = s === 4 ? (a === WORLDS.length - 1 ? LG_DEFS.map((d) => d.id) : mine.concat(old(2))) : take(mine, 3, s * 2).concat(old(1));
      B.pool = [...new Set(B.pool.concat(add))]; });
    const C = BOSSES[Wd.champ]; if (C && C.pool) C.pool = [...new Set(C.pool.concat(take(mine, 2, 5), old(1)))];
    const X = BOSSES[Wd.secret]; if (X && X.pool) X.pool = [...new Set((X.pool === ALL_PATTERNS ? X.pool.slice() : X.pool).concat(mine))];
  });
}
