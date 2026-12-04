'use strict';
// =====================================================================
// HEART SOULS - arena: dodging, lasers, gargoyles, obstacles, foes, weapons and their effects, spells, techniques, prize minigames
// Arena units: 0..100 on both axes. The boss lives above the box (negative y).
// =====================================================================
const app = $('#app'), cv = $('#game'), ctx = cv.getContext('2d'), bgc = $('#bg'), bctx = bgc.getContext('2d');
const scr = $('#screen'), modal = $('#modal'), hud = $('#hud'), boxmsg = $('#boxmsg'), toastEl = $('#toast'), pausebar = $('#pausebar'), flashEl = $('#flash');
const scoreEl = $('#score'), bossbarEl = $('#bossbar'), perkrowEl = $('#perkrow');

let cvBlank = false; // v73: the fight canvas is already empty (maps and menus skip clearing it)
const H = { x: 50, y: 50, px: 50, py: 50, inv: 0, vx: 0, vy: 0 };
const W = { bullets: [], lasers: [], marks: [], parts: [], pops: [], swords: [], flying: [], minions: [], trail: [], haz: [], garg: [], threads: [], bolts: [] };
const SP = []; // particles in screen pixels, for the boss area (outside the clipped box)
const G = { phase: 'idle', showArena: false, time: 0, shake: 0, flash: 0, hitstop: 0, ramp: 0, goT: 0, hint: '', hintT: 0,
  endT: 0, done: false, cash: null, bgDim: 1, bgDimC: 1, bgTint: null, chain: 0, lastGraze: -9, borderFlash: 0, newBest: false };
const ptr = { id: null, down: false, dx: 0, dy: 0, lx: 0, ly: 0, sx: 0, sy: 0, holdT: 0, ox: 0, oy: 0, fx: 0, fy: 0 };
const SENS = { slow: 1.05, normal: 1.35, fast: 1.7 };
const box = { x: 0, y: 0, s: 300, u: 3 };
const view = { w: 360, h: 640, dpr: 1 };
const bossA = { cx: 180, cy: 110, size: 70, top: 60, bottom: 170 };
const FIRE = .26, HIT_R = 1.9, GRAZE_R = 5.5, RAISE = 12;
const MONO = 'ui-monospace,"SF Mono","Cascadia Mono",Menlo,Consolas,monospace';
const SERIF = '"Cinzel","Trajan Pro","Perpetua Titling MT","Palatino Linotype","Book Antiqua",Palatino,Georgia,serif';
const hintsSeen = store.get('hints', {});
function hintOnce(key, html, dur = 3.6) { // tutorial hints are gone from the fights (the bonfire teaches instead)
  return;
  hintsSeen[key] = true; store.set('hints', hintsSeen);
  G.hint = html; G.hintT = dur;
}

// ---------------------------------------------------------------- layout
function resize() {
  const r = app.getBoundingClientRect();
  view.w = r.width; view.h = r.height; view.dpr = Math.min(window.devicePixelRatio || 1, IS_PC ? 1.5 : 2); // v36: a PC's big canvas stays light
  cv.width = Math.round(view.w * view.dpr); cv.height = Math.round(view.h * view.dpr); cvBlank = true;
  const hudBottom = $('.hud-top').getBoundingClientRect().bottom - r.top;
  // top to bottom: HUD, boss, play box, perk strip, thumb pad (the thumb never covers the box)
  const padMin = IS_PC ? 70 : clamp(view.h * .3, 170, 272), strip = 26; // a PC needs no thumb pad: the arena takes the room
  const avail = view.h - hudBottom - padMin - strip;
  const bossH = clamp(avail * .36, 118, IS_PC ? 380 : 250); // v72: on a PC the foe and the arena grow with the monitor
  const S = Math.floor(Math.max(150, Math.min(view.w * .9, avail - bossH - 6, IS_PC ? 1000 : 460)));
  const slack = Math.max(0, avail - bossH - 6 - S);
  box.s = S; box.u = S / 100; box.x = Math.round((view.w - S) / 2);
  bossA.top = hudBottom + slack * .25;
  box.y = Math.round(bossA.top + bossH + 6);
  bossA.bottom = box.y - 6;
  const barH = 34, artH = bossA.bottom - bossA.top - barH;
  bossA.cx = view.w / 2; bossA.size = clamp(Math.min(artH * .8, (bossA.top + artH - 4) / 2.3), 44, IS_PC ? 250 : 165); bossA.cy = bossA.top + artH - bossA.size * 1.15;
  // the foe's bar hangs right under the foe and always ends above the box, whatever its height
  Object.assign(bossbarEl.style, { top: (box.y - 7) + 'px', bottom: 'auto', transform: 'translateY(-100%)' }); // anchored to the top like the canvas, so a changing toolbar cannot move it
  Object.assign(boxmsg.style, { left: box.x + 'px', top: box.y + 'px', width: S + 'px', height: S + 'px' });
  perkrowEl.style.top = (box.y + S + 4) + 'px';
  const py = box.y + S + strip + 4;
  Object.assign(pad, { x: 0, y: py, w: view.w, h: Math.max(90, view.h - py - 12) });
  // the touch square is a small copy of the box: each spot in it maps to the same spot in the box
  // the sides are kept free for the Special Technique gadget (left)
  const side = clamp(view.w * .17, 54, 92);
  pad.s = Math.max(120, Math.min(view.w - 2 * side - 8, pad.h - 6)); pad.sx = (view.w - pad.s) / 2; pad.sy = pad.y + (pad.h - pad.s) / 2;
}
const pad = { x: 0, y: 0, w: 300, h: 160, s: 150, sx: 0, sy: 0 };
const padToBox = (x, y) => [clamp((x - pad.sx) / pad.s * 100, 1.5, 98.5), clamp((y - pad.sy) / pad.s * 100, 1.5, 98.5)];
const boxToPad = (x, y) => [pad.sx + x / 100 * pad.s, pad.sy + y / 100 * pad.s];
// the heart keeps its place when the thumb lands: remember the offset between them
function regrab() { const [hx, hy] = boxToPad(H.x, H.y); ptr.ox = hx - ptr.sx; ptr.oy = hy - ptr.sy; ptr.fx = ptr.sx; ptr.fy = ptr.sy; }
const bossArena = () => ({ x: (bossA.cx - box.x) / box.u, y: (bossA.cy - box.y) / box.u });

// ---------------------------------------------------------------- background
const arenaBgEl = document.getElementById('arenabg') || { className: '' };
const BGW = 48, BGH = 86; bgc.width = BGW; bgc.height = BGH;
const bimg = bctx.createImageData(BGW, BGH);
const PAL = [[6, 5, 4], [11, 9, 7], [17, 13, 10], [24, 18, 13], [31, 22, 15], [40, 27, 17]]; // soot and embers
let bgT = Math.random() * 100, bgAcc = 1;
function bgUpdate(dt) {
  bgT += dt * (G.phase === 'play' ? .55 : .35);
  bgAcc += dt; if (bgAcc < 1 / 30) return; bgAcc = 0;
  if (G.showArena && arenaBgEl.className) return; // v73: covered by the chapter painting; redrawing it re-composited a full-screen layer 30 times a second
  G.bgDimC = lerp(G.bgDimC, G.bgDim, .1);
  const d = bimg.data, cx = BGW / 2, cy = BGH * .45, tint = G.bgTint, m = G.bgDimC;
  let i = 0;
  for (let y = 0; y < BGH; y++) for (let x = 0; x < BGW; x++) {
    const dx = x - cx, dy = (y - cy) * .6, rr = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx);
    const v = Math.sin(a * 2 + rr * .22 - bgT * 1.2) * .55 + Math.sin(x * .13 + bgT * .7) * .25 + Math.sin(y * .09 - bgT * .5 + Math.sin(x * .05 + bgT * .3) * 2) * .3;
    let k = Math.floor((v + 1.1) / 2.2 * 6); k = k < 0 ? 0 : k > 5 ? 5 : k;
    const p = PAL[k]; let r0 = p[0], g0 = p[1], b0 = p[2];
    if (tint) { r0 = r0 * .72 + tint[0] * .2; g0 = g0 * .72 + tint[1] * .2; b0 = b0 * .72 + tint[2] * .2; }
    // muted and darkened here (it used to be a CSS filter over the whole screen, redone every frame)
    const gy = .2126 * r0 + .7152 * g0 + .0722 * b0, mm = m * .55;
    d[i++] = (gy + (r0 - gy) * .35) * mm; d[i++] = (gy + (g0 - gy) * .35) * mm; d[i++] = (gy + (b0 - gy) * .35) * mm; d[i++] = 255;
  }
  bctx.putImageData(bimg, 0, 0);
}

// ---------------------------------------------------------------- world helpers
function shot(x, y, vx, vy, r, o) { if (R && (R.laserLock || R.halt || W.bullets.length >= 64)) return { x, y, vx, vy, r, t: 0 }; const b = { x, y, vx, vy, r, t: 0, gz: false, pop: x > 0 && x < 100 && y > 0 && y < 100 ? 1 : 0 }; if (o) Object.assign(b, o); W.bullets.push(b); return b; }
function rectShot(x, y, w, h, vx, vy) { if (R && (R.laserLock || R.halt)) return { rect: true, x, y, w, h, vx, vy, r: 0, t: 0 }; const b = { rect: true, x, y, w, h, vx, vy, r: 0, t: 0, gz: false }; W.bullets.push(b); return b; }
function mark(x, y, dur, type, side) { W.marks.push({ x, y, t: 0, dur, type, side }); }
function later(delay, fn) { R.sched.push({ at: R.t + delay, fn }); }
function edgePoint(out) {
  const s = randi(0, 3), q = rand(10, 90);
  if (s === 0) return { side: 0, x: q, y: -out, mx: q, my: 0 };
  if (s === 1) return { side: 1, x: 100 + out, y: q, mx: 100, my: q };
  if (s === 2) return { side: 2, x: q, y: 100 + out, mx: q, my: 100 };
  return { side: 3, x: -out, y: q, mx: 0, my: q };
}
function farPoint(minD, margin) {
  let best = null, bd = -1;
  for (let i = 0; i < 30; i++) {
    const p = { x: rand(margin, 100 - margin), y: rand(margin, 100 - margin) }, d = Math.hypot(p.x - H.x, p.y - H.y);
    if (d >= minD) return p;
    if (d > bd) { bd = d; best = p; }
  }
  return best;
}
function burstParts(x, y, n, col, sp = 30, life = .5, sz = 1) {
  for (let i = 0; i < n && W.parts.length < 600; i++) {
    const a = Math.random() * TAU, v = rand(.3, 1) * sp;
    W.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: life * rand(.6, 1.2), col, sz: sz * rand(.6, 1.3) });
  }
}
function pop(x, y, txt, col, big) { W.pops.push({ x, y, txt, col, t: 0, life: big ? 1.1 : .75, big: !!big }); }
function popAllBullets() {
  for (const b of W.bullets) {
    if (b.rect) { for (let i = 0; i < 4; i++) burstParts(clamp(b.x + rand(0, b.w), 0, 100), clamp(b.y + rand(0, b.h), 0, 100), 1, '#ffb070', 18, .4); }
    else if (b.x > -2 && b.x < 102 && b.y > -2 && b.y < 102) burstParts(b.x, b.y, 3, '#ffb070', 18, .4);
  }
  W.bullets.length = 0; W.marks.length = 0;
}
function clearAround(x, y, r) {
  for (let i = W.bullets.length - 1; i >= 0; i--) {
    const b = W.bullets[i], d = b.rect ? pointRectDist(x, y, b) : Math.hypot(b.x - x, b.y - y);
    if (d < r) { if (!b.rect) burstParts(b.x, b.y, 2, '#ffb070', 16, .35); W.bullets.splice(i, 1); }
  }
  for (const m of W.minions.slice()) if (Math.hypot(m.x - x, m.y - y) < r && m.spawn <= 0) killMinion(m, 'clear');
}

// ---------------------------------------------------------------- lasers
const AXES = {
  v: { a: 0, off: 0, L: 100 },
  h: { a: Math.PI / 2, off: 0, L: 100 },
  d1: { a: Math.PI / 4, off: 0, L: 100 * Math.SQRT2 },
  d2: { a: -Math.PI / 4, off: 50 * Math.SQRT2, L: 100 * Math.SQRT2 },
};
const axisCoord = (ax, x, y) => { const A = AXES[ax]; return x * Math.cos(A.a) + y * Math.sin(A.a) + A.off; };
const CAGE_AXES = { col: ['v'], row: ['h'], cross: ['v', 'h'], diag1: ['d1'], diag2: ['d2'], diagx: ['d1', 'd2'] };
function gapW(d) { return clamp(19 - 1.15 * (d - 1), 13.5, 19) * (R && R.debuff === 'narrow' ? .8 : 1); }
function warnT(d) { return clamp(1.4 - .1 * (d - 1), 1, 1.4) * stats.warnMul * (R && R.debuff === 'quick' ? .8 : 1); }
function beamCenters(L, g, gap, s) {
  const out = [];
  for (let c = g + gap / 2 + s / 2; c - s / 2 < L; c += s) out.push(c);
  for (let c = g - gap / 2 - s / 2; c + s / 2 > 0; c -= s) out.push(c);
  return out;
}
function clipHalf(poly, f) { // keep the part where f(p) >= 0
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], fa = f(a), fb = f(b);
    if (fa >= 0) out.push(a);
    if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}
function safePoly(lines, gap) {
  let poly = [[0, 0], [100, 0], [100, 100], [0, 100]];
  for (const ln of lines) {
    const lo = ln.g - gap / 2, hi = ln.g + gap / 2;
    poly = clipHalf(poly, (p) => axisCoord(ln.ax, p[0], p[1]) - lo);
    poly = clipHalf(poly, (p) => hi - axisCoord(ln.ax, p[0], p[1]));
  }
  return poly;
}
function inSafe(L, x, y) { for (const ln of L.lines) if (Math.abs(axisCoord(ln.ax, x, y) - ln.g) > L.gap / 2) return false; return true; }
function cage(kind, d, o = {}) {
  const gap = o.gap || gapW(d), warn = o.warn || warnT(d), axes = CAGE_AXES[kind], m = gap / 2 + 6;
  const prev = R.lastSafe, maxMove = o.maxMove || (axes.length > 1 ? 42 : 52); // v41: a reachable gap (was up to 80)
  const moveOf = (P) => axes.length === 1 ? Math.abs(axisCoord(axes[0], P.x, P.y) - axisCoord(axes[0], H.x, H.y)) : Math.hypot(P.x - H.x, P.y - H.y);
  let best = null, bs = -1;
  for (let i = 0; i < 40; i++) {
    const P = { x: rand(m, 100 - m), y: rand(m, 100 - m) }, mv = moveOf(P);
    const sc = (mv >= 16 ? 1 : 0) + (mv <= maxMove ? 1 : 0) + (!prev || Math.hypot(P.x - prev.x, P.y - prev.y) > 14 ? 1 : 0);
    if (sc === 3) { best = P; break; }
    if (sc > bs) { bs = sc; best = P; }
  }
  const lines = axes.map((ax) => { const g = axisCoord(ax, best.x, best.y); return { ax, g, cs: beamCenters(AXES[ax].L, g, gap, 8) }; });
  W.lasers.push({ lines, bw: 8, warn, t: 0, hit: false, done: false, P: best, gap, poly: safePoly(lines, gap) });
  R.lastSafe = best;
  Snd.charge(warn);
  hintOnce('laser', tl('Faint lines will fire <b>red</b>. Slip into the <b>gap</b> between them before they do!'), warn + .5);
}
function laserHits(L) {
  const pts = [[H.px, H.py], [(H.px + H.x) / 2, (H.py + H.y) / 2], [H.x, H.y]];
  for (const [x, y] of pts) if (!inSafe(L, x, y)) return true;
  return false;
}

// ---------------------------------------------------------------- patterns
function wall(dir, gc, gap, sp) {
  const th = 3.4, a = gc - gap / 2, b = gc + gap / 2;
  if (dir === 0) { rectShot(-10, -th - 1, a + 10, th, 0, sp); rectShot(b, -th - 1, 110 - b, th, 0, sp); }
  else if (dir === 1) { rectShot(-10, 101, a + 10, th, 0, -sp); rectShot(b, 101, 110 - b, th, 0, -sp); }
  else if (dir === 2) { rectShot(-th - 1, -10, th, a + 10, sp, 0); rectShot(-th - 1, b, th, 110 - b, sp, 0); }
  else { rectShot(101, -10, th, a + 10, -sp, 0); rectShot(101, b, th, 110 - b, -sp, 0); }
}
function seqLasers(n, sp, fn) { let k = 0; return { dur: n * sp + .35, upd(p) { while (k < n && p.t >= k * sp) { fn(k); k++; } } }; }
const PAT = {
  rain: { make(d, den) { // v42: a wide cloud drifts along the top and rains on a fixed comb of lanes; between two lanes there is
    // just room for the Soul. Halfway the comb moves half a lane, so you step across once.
    const sp = 20 + 2 * d, pitch = 10, half = 16, iv = .13 / den, drift = 16 + 1.5 * d; let x = H.x < 50 ? 78 : 22, dir = x < 50 ? 1 : -1, acc = 0, m = null, off = rand(0, pitch), moved = false, last = -1;
    return { dur: 7, start(p) { m = { type: 'emitter', x, y: 0, t: 0, dur: p.dur, side: 0, w: half * 2 }; W.marks.push(m); },
      upd(p, dt) { if (p.t < .8) return; // the cloud gathers first
        x += dir * drift * dt; if (x > 84) { x = 84; dir = -1; } else if (x < 16) { x = 16; dir = 1; } if (m) m.x = x;
        if (!moved && p.t > p.dur * .5) { moved = true; off += pitch / 2; }
        acc += dt; while (acc >= iv) { acc -= iv; if (p.t > p.dur - .5) continue;
          const k0 = Math.ceil((x - half - off) / pitch), k1 = Math.floor((x + half - off) / pitch); if (k1 < k0) continue;
          let k = randi(k0, k1); if (k === last && k1 > k0) k = k === k1 ? k0 : k + 1; last = k;
          const lx = off + pitch * k; if (lx > 1 && lx < 99) shot(lx, -3, 0, sp, 1.6); } } };
  } },
  sleet: { make(d, den) { // ash drives in at a slant as straight rows, each with one gap that is marked first
    const dir = Math.random() < .5 ? 1 : -1, sp = 22 + 3 * d, ang = Math.PI / 2 - dir * .5, vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp, sl = vx / vy;
    const iv = 1.4 / (1 + .1 * (d - 1)) / den, gap = Math.max(17, 25 - d * 1.2), step = 7, u0 = Math.min(0, -100 * sl), u1 = Math.max(100, 100 - 100 * sl); let acc = .15, g0 = null;
    return { dur: 6.2, upd(p, dt) { acc += dt; while (acc >= iv) { acc -= iv; if (p.t > p.dur - 1.6) continue;
      const up = H.x - H.y * sl; g0 = clamp((g0 == null ? up + rand(-20, 20) : g0 + rand(-28, 28)), u0 + gap * .6, u1 - gap * .6); const gg = g0;
      W.marks.push({ type: 'slant', u: gg, gap, sl, t: 0, dur: .65 });
      later(.65, () => { for (let u = u0 - 6; u <= u1 + 6; u += step) { if (Math.abs(u - gg) < gap / 2) continue;
        const x0 = u - 4 * sl; if (x0 >= -40 && x0 <= 140) { shot(x0, -4, vx, vy, 1.5); continue; }
        const xe = dir > 0 ? -6 : 106, ye = (xe - u) / sl; later((ye + 4) / vy, () => shot(xe, ye, vx, vy, 1.5)); } }); } } };
  } },
  aimed: { make(d, den) {
    let acc = .45; const iv = 1.05 / (1 + .11 * (d - 1)) / den, sp = 33 + 4.6 * d, fan = d >= 5.2 ? 3 : 1; // v40: nerfed (slower beat, slower shards, a fan only late)
    return { dur: 5, upd(p, dt) { acc += dt; while (acc >= iv) { acc -= iv; if (p.t > p.dur - .6) continue;
      const e = edgePoint(6); mark(e.mx, e.my, .62, 'edge', e.side);
      later(.62, () => { const a = Math.atan2(H.y - e.y, H.x - e.x);
        for (let k = 0; k < fan; k++) { const aa = a + (k - (fan - 1) / 2) * .2; shot(e.x, e.y, Math.cos(aa) * sp, Math.sin(aa) * sp, 1.5, { shape: 'shard' }); }
        Snd.spawn(); }); } } };
  } },
  burst: { make(d, den) {
    let acc = .25; const iv = 1.05 / den, n = Math.min(20, 10 + Math.round(1.4 * d)), sp = 22 + 3.4 * d;
    return { dur: 5.6, upd(p, dt) { acc += dt; while (acc >= iv) { acc -= iv; if (p.t > p.dur - 1) continue;
      const c = farPoint(24, 14); mark(c.x, c.y, .75, 'ring');
      later(.75, () => { const off = Math.random() * TAU; for (let k = 0; k < n; k++) { const a = off + k / n * TAU; shot(c.x, c.y, Math.cos(a) * sp, Math.sin(a) * sp, 1.6); } Snd.burst(); }); } } };
  } },
  walls: { make(d, den) {
    let acc = .2, gc = clamp(H.x + rand(-20, 20), 20, 80); const iv = 1.55 / (1 + .12 * (d - 1)) / den, sp = 21 + 3.6 * d, gap = Math.max(17, 23 - 1.2 * d);
    const dir = d < 2 ? 0 : randi(0, d >= 3 ? 3 : 1);
    return { dur: 6.2, upd(p, dt) { acc += dt; while (acc >= iv) { acc -= iv; if (p.t > p.dur - 1.6) continue;
      gc = clamp(gc + rand(-30, 30), gap / 2 + 5, 100 - gap / 2 - 5); const g0 = gc; W.marks.push({ t: 0, dur: .4, type: 'wallwarn', side: dir, x: g0, gap }); later(.4, () => wall(dir, g0, gap, sp)); } } };
  } },
  bounce: { make(d, den) {
    const n = Math.max(3, Math.round((2.6 + d * .6) * den)), sp = 28 + 3.6 * d; let made = 0;
    return { dur: 6.5, upd(p) { while (made < n && p.t >= made * .42) { made++;
      const e = edgePoint(5), a = Math.atan2(rand(30, 70) - e.y, rand(30, 70) - e.x); mark(e.mx, e.my, .6, 'edge', e.side);
      W.marks.push({ type: 'lane', x: e.x, y: e.y, a, t: 0, dur: .6 }); // its first leg is drawn before it flies
      const bu = R.t + (p.dur - .6 - p.t);
      later(.6, () => { shot(e.x, e.y, Math.cos(a) * sp, Math.sin(a) * sp, 2.6, { shape: 'ring', bu, inside: false }); }); } } };
  } },
  sprinkler: { make(d, den) { // a fountain at the edge swings its stream back and forth like a hose: watch where it points
    const sp = 22 + 2.4 * d, iv = .16 / den, top = Math.random() < .5, em = [rand(38, 62)]; let acc = 0, ms = []; // v42: one fountain, a wide opening
    return { dur: 6, start(p) { ms = em.map((x) => { const m = { type: 'emitter', x, y: top ? 0 : 100, t: 0, dur: p.dur, side: top ? 0 : 2, aim: top ? Math.PI / 2 : -Math.PI / 2 }; W.marks.push(m); return m; }); },
      upd(p, dt) { const base = top ? Math.PI / 2 : -Math.PI / 2;
        em.forEach((ex, k) => { ms[k].aim = base + Math.sin(p.t * 1.1 + (k ? Math.PI : 0)) * .62; });
        if (p.t < .8) return; acc += dt; while (acc >= iv) { acc -= iv; if (p.t > p.dur - .5) continue;
        em.forEach((ex, k) => { const a = ms[k].aim; shot(ex, top ? -4 : 104, Math.cos(a) * sp, Math.sin(a) * sp, 1.5); }); } } };
  } },
  spiral: { make(d, den) {
    let acc = 0, c0 = null, ang = Math.random() * TAU, on = false; const sp = 18 + 2.8 * d, arms = d >= 3 ? 4 : 3, iv = .14 / den, dir = Math.random() < .5 ? 1 : -1;
    return { dur: 4.4, start(p) { c0 = farPoint(32, 22); mark(c0.x, c0.y, .8, 'ring'); mark(c0.x, c0.y, p.dur, 'orb'); },
      upd(p, dt) { if (p.t < .8) return; if (!on) { on = true; Snd.burst(); } acc += dt; ang += dt * 2 * dir;
        while (acc >= iv) { acc -= iv; if (p.t > p.dur - .4) continue; for (let k = 0; k < arms; k++) { const a = ang + k / arms * TAU; shot(c0.x, c0.y, Math.cos(a) * sp, Math.sin(a) * sp, 1.5); } } } };
  } },
  minions: { make(d, den) {
    const n = Math.max(1, Math.round((2 + Math.floor(d / 2)) * den)); let made = 0;
    return { dur: 3.4, upd(p) { while (made < n && p.t >= made * .55) { made++; spawnMinion(); } } };
  } },
  // gargoyles wake on the walls of the arena and spit fire
  gargoyles: { make(d, den) {
    const n = clamp(Math.round((1.4 + d * .3) * den) + 1, 1, 4), shots = 3 + Math.floor(d / 2), gap = Math.max(.42, .72 - d * .045), sp = 27 + 3.4 * d, stag = shots * gap * .55; // they wake in turn, so their fire alternates
    return { dur: 1.2 + (n - 1) * stag + shots * gap + .8, start() {
      const used = [];
      for (let i = 0; i < n; i++) {
        const side = i % 2 ? 3 : 1; // only the left and right walls: they sit outside the box
        let q = 50, k = 0; do { q = rand(16, 84); } while (k++ < 24 && (used.some((u) => u.side === side && Math.abs(u.q - q) < 22) || (side !== 0 && Math.abs(q - H.y) < 6)));
        used.push({ side, q });
        W.garg.push({ side, q, t: 0, warn: .9 + i * stag, shots, gap, fired: 0, aimed: i % 2 === 0 || d >= 4.2, sp, flash: 0 });
      }
      Snd.gargoyle(); hintOnce('garg', tl('<b>Gargoyles</b> wake on the walls. When their eyes glow, they spit fire.'), 3.4);
    }, upd() {} };
  } },
  // a volley of arrows from one side, with one open lane
  arrows: { make(d, den) {
    let acc = .2, gc = clamp(H.x + rand(-15, 15), 15, 85); const iv = 1.5 / (1 + .1 * (d - 1)) / den, sp = 34 + 3.4 * d, lane = Math.max(14, 20 - d); // v42: a steadier volley
    const dir = d < 2.4 ? 0 : randi(0, 3);
    return { dur: 6, upd(p, dt) { acc += dt; while (acc >= iv) { acc -= iv; if (p.t > p.dur - 1.6) continue;
      gc = clamp(gc + rand(-32, 32), lane / 2 + 5, 100 - lane / 2 - 5); const g0 = gc;
      W.marks.push({ t: 0, dur: .5, type: 'wallwarn', side: dir, x: g0, gap: lane });
      later(.5, () => { Snd.arrows();
        for (let c = 3; c < 100; c += 5.2) { if (Math.abs(c - g0) < lane / 2 + 1.2) continue; const back = rand(0, 7);
          if (dir === 0) shot(c, -3 - back, 0, sp, 1.1, { shape: 'arrow' }); else if (dir === 1) shot(c, 103 + back, 0, -sp, 1.1, { shape: 'arrow' });
          else if (dir === 2) shot(-3 - back, c, sp, 0, 1.1, { shape: 'arrow' }); else shot(103 + back, c, -sp, 0, 1.1, { shape: 'arrow' }); } }); } } };
  } },
  // spectral blades fall in marked columns
  phantom: { make(d, den) {
    let acc = .2; const iv = 1.15 / (1 + .1 * (d - 1)) / den, cols = d >= 3 ? 3 : 2, sp = 72 + 6 * d;
    return { dur: 5.4, upd(p, dt) { acc += dt; while (acc >= iv) { acc -= iv; if (p.t > p.dur - 1) continue;
      const xs = []; for (let k = 0; k < cols; k++) { let x = 50, n = 0; do { x = k === 0 ? clamp(H.x + rand(-5, 5), 6, 94) : rand(6, 94); } while (n++ < 20 && xs.some((o) => Math.abs(o - x) < 14)); xs.push(x); }
      for (const x of xs) { W.marks.push({ type: 'column', x, w: 8, t: 0, dur: .7 }); later(.7, () => { for (let j = 0; j < 3; j++) shot(x + (j - 1) * 2.6, -6 - j * 7, 0, sp, 1.4, { shape: 'phantom' }); }); }
      later(.7, () => Snd.sword()); } } };
  } },
  // ---- the kings' own attacks, one per king
  ramcharge: { sig: true, make(d, den) { // the shepherd king's boulders roll across in rows, with one open row
    let acc = .2, gy = clamp(H.y + rand(-10, 10), 15, 85), side = Math.random() < .5 ? 2 : 3; const iv = 1.3 / (1 + .1 * (d - 1)) / den, sp = 30 + 4 * d, gap = Math.max(15, 21 - d);
    return { dur: 6.2, upd(p, dt) { acc += dt; while (acc >= iv) { acc -= iv; if (p.t > p.dur - 1.6) continue;
      gy = clamp(gy + rand(-30, 30), gap / 2 + 4, 100 - gap / 2 - 4); side = side === 2 ? 3 : 2; const g0 = gy, s0 = side;
      W.marks.push({ t: 0, dur: .55, type: 'wallwarn', side: s0, x: g0, gap });
      later(.55, () => { Snd.rumble(.4); for (let y = 4; y < 100; y += 7.6) { if (Math.abs(y - g0) < gap / 2 + 2) continue; shot(s0 === 2 ? -4 : 104, y, s0 === 2 ? sp : -sp, 0, 3, { shape: 'boulder', spin: s0 === 2 ? 1 : -1 }); } }); } } };
  } },
  shatter: { sig: true, make(d, den) { // the glass queen throws panes at a marked spot away from you; there they burst into an even ring of shards
    let acc = .3; const iv = 1.35 / (1 + .08 * (d - 1)) / den;
    return { dur: 6.4, upd(p, dt) { acc += dt; while (acc >= iv) { acc -= iv; if (p.t > p.dur - 1.6) continue;
      const e = edgePoint(5), c = farPoint(26, 14), T = 1.05; mark(e.mx, e.my, .6, 'edge', e.side); mark(c.x, c.y, .6 + T, 'ring');
      later(.6, () => { shot(e.x, e.y, (c.x - e.x) / T, (c.y - e.y) / T, 2.8, { shape: 'pane', burstT: T, seeds: 7 + Math.round(d * .6), seedShape: 'glass' }); Snd.spawn(); }); } } };
  } },
  iris: { sig: true, make(d) { // the watcher's iris closes in a ring of light, with one gap
    const rings = d > 3.5 ? 3 : 2, n = 30, gapN = 4, sp = 20 + 2.2 * d; let k = 0;
    return { dur: rings * 2.4 + 1.2, upd(p) { while (k < rings && p.t >= k * 2.4) { k++;
      const g0 = rand(0, TAU), va = (Math.random() < .5 ? 1 : -1) * (.18 + .03 * d); mark(50, 50, .8, 'ring');
      for (let i = 0; i < n; i++) { if (i < gapN) continue; const a = g0 + i / n * TAU; shot(50 + Math.cos(a) * 78, 50 + Math.sin(a) * 78, 0, 0, 1.7, { orb: { r: 78, a, vr: -sp, va, rmin: 5 }, shape: 'eye' }); }
      Snd.charge(.6); } } };
  } },
  coins: { sig: true, make(d, den) { // silver is counted out coin by coin, two at a time, sweeping in from both sides; each bounces once
    const beat = clamp(.52 - d * .02, .38, .52) / den, xs = [8, 22, 36, 50]; let k = 0;
    return { dur: 5.8, upd(p) { while (p.t >= .3 + k * beat && p.t < p.dur - 1) { const i = k % 4, rev = Math.floor(k / 4) % 2, sh = Math.floor(k / 4) % 2 ? 7 : 0, x = rev ? xs[3 - i] : xs[i]; k++;
      for (const cx of x === 50 ? [50 + sh] : [x + sh, 100 - x + sh].filter((v) => v < 97)) { mark(cx, 0, .4, 'edge', 0); later(.4, () => { shot(cx, -4, 0, 8, 1.8, { shape: 'coin', ay: 30 + 2.5 * d, bounce: 1 }); Snd.coin(randi(0, 4)); }); } } } };
  } },
  beacon: { sig: true, make(d) { // the drowned lighthouse keeper sweeps his beam across the arena
    const n = d > 3.5 ? 3 : 2, dur = clamp(2.6 - d * .1, 1.9, 2.6); let k = 0;
    return { dur: n * (dur + 1.1) + .4, upd(p) { while (k < n && p.t >= k * (dur + 1.1)) { const left = k % 2 === 0; k++;
      // a 65 degree sweep from a bottom corner: the wedge it never reaches is the safe place (near the wall, or near the floor)
      const up = Math.random() < .5, a0 = up ? -Math.PI * .02 : -Math.PI * .5, a1 = up ? -Math.PI * .38 : -Math.PI * .14;
      W.haz.push({ kind: 'beam', px: left ? -2 : 102, py: 104, a0: left ? a0 : Math.PI - a0, a1: left ? a1 : Math.PI - a1, st: 'warn', t: 0, warn: 1, life: dur, w: 6 });
      Snd.charge(1); } } };
  } },
  eclipse: { sig: true, make(d, den) { // the jackal king's corona of fire turns away from you, and the arena dims a little
    let acc = 0, ang = Math.random() * TAU, on = false, c0 = null; const sp = 16 + 2 * d, arms = d >= 3 ? 4 : 3, iv = .17 / den, dir = Math.random() < .5 ? 1 : -1;
    return { dur: 8.5, start(p) { R.eclipseT = p.dur + .6; c0 = farPoint(32, 22); mark(c0.x, c0.y, .9, 'ring'); mark(c0.x, c0.y, p.dur, 'orb'); },
      upd(p, dt) { if (p.t < .9) return; if (!on) { on = true; Snd.burst(); } acc += dt; ang += dt * 1.6 * dir;
        while (acc >= iv) { acc -= iv; if (p.t > p.dur - .4) continue; for (let k = 0; k < arms; k++) { const a = ang + k / arms * TAU; shot(c0.x, c0.y, Math.cos(a) * sp, Math.sin(a) * sp, 1.6, { shape: 'fire' }); } } } };
  } },
  organ: { sig: true, make(d) { // the organ king's pipes burst up from the floor, key after key, leaving one gap
    const cols = 8, w = 100 / cols, n = d > 3.2 ? 3 : 2, step = clamp(.32 - d * .02, .2, .32); let k = 0;
    return { dur: n * (cols * step + 1.1) + .5, upd(p) { while (k < n && p.t >= k * (cols * step + 1.1)) { const kk = k++, rev = kk % 2 === 1;
      const safe = randi(1, cols - 2), safe2 = d < 2.5 ? safe + (safe < cols - 2 ? 1 : -1) : -1;
      for (const sc of [safe, safe2]) if (sc >= 0) W.marks.push({ type: 'safecol', x: sc * w + w / 2, w: w - 1.2, t: 0, dur: cols * step + .8 }); // v41: the open key is shown at once
      for (let c = 0; c < cols; c++) { const ci = rev ? cols - 1 - c : c; if (ci === safe || ci === safe2) continue; const x = ci * w;
        later(c * step, () => { W.marks.push({ type: 'column', x: x + w / 2, w: w - 1.2, t: 0, dur: .5, from: 0 }); later(.5, () => { rectShot(x + .6, 102, w - 1.2, 120, 0, -(85 + 6 * d)); }); }); }
      later(.5, () => Snd.rumble(.5)); } } };
  } },
  storm: { sig: true, make(d, den) { // the brood queen's sky splits: bolts strike marked columns, eggs hatch sparks
    let acc = .3; const iv = 1.25 / (1 + .1 * (d - 1)) / den;
    return { dur: 6, upd(p, dt) { acc += dt; while (acc >= iv) { acc -= iv; if (p.t > p.dur - 1) continue;
      const xs = []; for (let k = 0; k < (d >= 3 ? 3 : 2); k++) { let x = 50, n = 0; do { x = k === 0 ? clamp(H.x + rand(-4, 4), 6, 94) : rand(6, 94); } while (n++ < 20 && xs.some((o) => Math.abs(o - x) < 16)); xs.push(x); }
      for (const x of xs) W.bolts.push({ x, t: 0, warn: .7, fire: .22, seed: Math.random() * 99 });
      if (d >= 2.8 && Math.random() < .6) { const x = clamp(H.x + (H.x < 50 ? 1 : -1) * rand(26, 40), 10, 90), by = rand(40, 75), vy = 18 + 2 * d; mark(x, by, (by + 4) / vy, 'ring'); shot(x, -4, 0, vy, 2.4, { shape: 'egg', burstAt: by, seeds: 7, seedShape: 'spark' }); }
      Snd.zapcharge(); } } };
  } },
  silk: { sig: true, make(d, den) { // the silk queen strings threads across the arena; they snap taut
    let acc = .2; const iv = 1.05 / (1 + .1 * (d - 1)) / den, n = d >= 5 ? 4 : 3;
    return { dur: 6, upd(p, dt) { acc += dt; while (acc >= iv) { acc -= iv; if (p.t > p.dur - 1.6) continue;
      for (let k = 0; k < n; k++) { let a, b, tries = 0;
        do { a = edgePoint(0); b = edgePoint(0); tries++; } while (tries < 30 && (a.side === b.side || segPointDist(a.mx, a.my, b.mx, b.my, H.x, H.y) > (k === 0 ? 18 : 99)));
        W.threads.push({ ax: a.mx, ay: a.my, bx: b.mx, by: b.my, t: 0, warn: .95, life: 1.3 }); }
      Snd.charge(.9); } } };
  } },
  howl: { sig: true, make(d, den) { // the wolf king's pack dashes at you along marked lanes
    let acc = .3; const iv = 1.3 / (1 + .1 * (d - 1)) / den, pack = d >= 3.2 ? 3 : 2, sp = 74 + 6 * d;
    return { dur: 6, upd(p, dt) { acc += dt; while (acc >= iv) { acc -= iv; if (p.t > p.dur - 1.4) continue;
      for (let k = 0; k < pack; k++) later(k * .32, () => { const e = edgePoint(6), tx = H.x + rand(-4, 4), ty = H.y + rand(-4, 4), a = Math.atan2(ty - e.y, tx - e.x);
        W.marks.push({ type: 'lane', x: e.x, y: e.y, a, t: 0, dur: .55 });
        later(.55, () => { shot(e.x, e.y, Math.cos(a) * sp, Math.sin(a) * sp, 3, { shape: 'wolf' }); Snd.burst(); }); }); } } };
  } },
  pages: { sig: true, make(d, den) { // the first king's laws come down as lines of pages, each line with one gap that is marked first; quills fly between
    let acc = .2, q = 1.6, g0 = null; const iv = 1.5 / (1 + .06 * (d - 1)) / den, sp = 13 + 1.3 * d, gap = Math.max(19, 26 - d), step = 9;
    return { dur: 9, upd(p, dt) { acc += dt; q -= dt;
      while (acc >= iv) { acc -= iv; if (p.t > 3.8) continue; // v42: slow pages; the last line still clears the floor before the attack ends
        g0 = clamp(g0 == null ? H.x + rand(-15, 15) : g0 + rand(-30, 30), gap / 2 + 4, 100 - gap / 2 - 4); const gg = g0, ph = rand(0, TAU);
        W.marks.push({ t: 0, dur: .6, type: 'wallwarn', side: 0, x: gg, gap });
        later(.6, () => { for (let x = 4; x < 100; x += step) { if (Math.abs(x - gg) < gap / 2 + 1.5) continue; shot(x, -4, 0, sp, 1.7, { shape: 'page', wave: { amp: 2.2, f: 2.2, ph } }); } Snd.spawn(); }); }
      if (q <= 0 && p.t < 5.6) { q = clamp(2.6 - d * .1, 1.9, 2.6); let e = edgePoint(6); if (e.side === 0) e = { side: 2, x: e.x, y: 106, mx: e.mx, my: 100 }; mark(e.mx, e.my, .6, 'edge', e.side);
        later(.6, () => { const a = Math.atan2(H.y - e.y, H.x - e.x), s2 = 24 + 2.6 * d; for (let k = -1; k <= 1; k++) shot(e.x, e.y, Math.cos(a + k * .2) * s2, Math.sin(a + k * .2) * s2, 1.4, { shape: 'shard' }); Snd.spawn(); }); } } };
  } },
  // older king attacks
  pears: { sig: true, make(d, den) { // lanterns fall beside you and burst at a marked spot
    let acc = .2; const iv = .78 / (1 + .1 * (d - 1)) / den;
    return { dur: 6, upd(p, dt) { acc += dt; while (acc >= iv) { acc -= iv; if (p.t > p.dur - 1.6) continue;
      const side = H.x < 50 ? 1 : -1, x = clamp(H.x + side * rand(16, 32), 8, 92), by = rand(35, 80), vy0 = 10 + 2 * d, ay = 34 + 4 * d;
      const tFall = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * ay * (by + 5))) / ay; mark(x, 0, .55, 'edge', 0); mark(x, by, .55 + tFall, 'ring');
      later(.55, () => { shot(x, -5, 0, vy0, 3.2, { shape: 'pear', ay, burstAt: by, seeds: 6 + Math.round(d * .6) }); Snd.spawn(); }); } } };
  } },
  chorus: { sig: true, make(d, den) {
    const xs = [22, 50, 78], n = 11 + Math.round(d * .8), sp = 18 + 2.8 * d; let k = 0;
    const cycles = d > 4.6 ? 4 : 3;
    return { dur: cycles * 2.1 + .8, upd(p) { while (k < cycles * 3 && p.t >= k * .7) {
      const x = xs[(k % 3 + Math.floor(k / 3)) % 3]; k++; mark(x, 0, .55, 'edge', 0);
      later(.55, () => { const gap = randi(2, n - 5), base = Math.PI * .12; Snd.burst();
        for (let i = 0; i < n; i++) { if (i >= gap && i <= gap + 2) continue; const a = base + (Math.PI - 2 * base) * i / (n - 1); shot(x, -3, Math.cos(a) * sp, Math.sin(a) * sp, 1.5, { shape: 'note' }); } }); } } };
  } },
  hinge: { laser: true, sig: true, make(d) {
    const w = warnT(d) * .95; // v41: .85 left too little time to find a diagonal gap
    return seqLasers(4, w + .42, (k) => cage(k % 2 ? 'cross' : 'diagx', d, { warn: w }));
  } },
  lasers: { laser: true, make(d) {
    const n = d >= 3 ? 4 : 3, w = warnT(d), kinds = d < 1.6 ? ['col', 'row'] : ['col', 'row', 'cross'];
    return seqLasers(n, w + .55, () => cage(pick(kinds), d, { warn: w }));
  } },
  cross: { laser: true, make(d) {
    const n = d >= 2.5 ? 3 : 2, w = warnT(d) * 1.05;
    return seqLasers(n, w + .6, () => cage('cross', d, { warn: w }));
  } },
  diag: { laser: true, make(d) {
    const w = warnT(d) * 1.05;
    return seqLasers(3, w + .6, () => cage(d >= 2.5 && Math.random() < .5 ? 'diagx' : pick(['diag1', 'diag2']), d, { warn: w }));
  } },
  chase: { laser: true, make(d) {
    const n = 4 + Math.floor(d / 2), w = warnT(d) * .92; // v42: a little more time per cage
    return seqLasers(n, w + .38, (k) => cage(k % 2 ? 'row' : 'col', d, { warn: w, maxMove: 42 }));
  } },
};
// every foe attacks in the same order each time you face it, so a death teaches you the next try
function choosePattern(mode, rng) {
  let pool = R.pool.filter((k) => PAT[k] && (mode === 'shot' ? (!PAT[k].laser && k !== 'minions' && k !== 'mobs') : mode === 'nolaser' ? !PAT[k].laser && !(k === 'mobs' && hazLive()) : mode === 'laser' ? PAT[k].laser : true));
  if (!pool.length) pool = ['rain'];
  if (pool.length > 1) pool = pool.filter((k) => k !== R.lastType);
  const wf = (k) => (PAT[k].sig ? (R.stand ? 4 : 1.8) : PAT[k].laser ? 1.5 : k === 'minions' ? .8 : 1);
  if (!rng) return weighted(pool, wf);
  const mr = Math.random; Math.random = rng;
  try { return weighted(pool, wf); } finally { Math.random = mr; }
}
// a fight breathes: after every second attack the foe pauses and your weapon shows up
function volleyDone() {
  if (R.stand || !R.boss) return;
  R.vol = (R.vol || 0) + 1;
  if (R.vol % 2) return;
  R.main.gap += .2; R.breathT = .5; // the second attack finishes; a short breath while your weapon shows up (v44: was .45 + .7)
  if (W.swords.filter((s) => s.kind === 'sword').length < stats.swordMax) spawnSword(); else R.swordT = Math.min(R.swordT, .4);
  if (Math.random() < .4) bossSay('idle');
}
// a king's last stand: below 15% it throws everything it has for a few seconds, no weapon appears; then it is spent
function lastStand() {
  const B = R.boss; if (!B || R.standDone || !(B.def.king != null || B.def.unique)) return;
  R.standDone = true; R.stand = { t: 0, dur: 7.5 + Math.min(2.5, R.d * .3) };
  W.swords = W.swords.filter((s) => s.kind !== 'sword' && s.kind !== 'spell');
  R.breathT = 0; // attacks already running finish first
  R.main.gap = Math.min(R.main.gap, .8);
  G.banner = tl('Last Stand'); G.goT = 1.4; G.flash = Math.max(G.flash, .35); G.shake = Math.max(G.shake, .9); Snd.dark(); buzz([60, 40, 120]);
  bossSay('low', true);
}
function standUpdate(h) {
  const S = R.stand; if (!S) return;
  S.t += h;
  if (S.t >= S.dur && !R.main.p) { // spent: it stops, and your weapon is right there
    R.stand = null; R.stunT = Math.max(R.stunT, 4); R.main.gap = Math.max(R.main.gap, 1);
    spawnSword(); R.swordT = 1.2; bossSay('idle', true, '...');
  }
}
// the walls: every other attack and obstacle stops while they pass
function haltAll() {
  R.halt = true; R.breathT = 0;
  if (W.bullets.length) { popAllBullets(); Snd.burst(); }
  for (const z of W.haz) if (z.kind !== 'gates' && z.st !== 'out') { z.st = 'out'; z.t = 0; }
  R.main.p = null; R.main.pre = null; if (R.side) R.side.p = null;
  W.lasers.length = 0; W.marks.length = 0; W.threads.length = 0; W.bolts.length = 0;
  for (const g of W.garg) if (!g.dead) { g.dead = true; g.deadT = g.t; }
  for (const m of W.minions) burstParts(m.x, m.y, 8, '#79c84a', 26, .5);
  W.minions.length = 0;
}
// 0..1: how furious the boss is (final and secret bosses rage fully, others a little)
function rageK() { const B = R && R.boss; if (!B) return 0; return (1 - B.hp / B.max) * (B.def.unique ? 1 : .35); }
// never too much at once: the second attack track and the obstacles take turns, gargoyles count as one of them
const strSeed = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const hazLive = () => W.haz.some((z) => z.st !== 'out');
const gargLive = () => W.garg.some((g) => !g.dead);
// how many attacks are running right now (a pattern, an obstacle, a minion, a gargoyle wave, a goblin pack, a cage)
function attacksLive() {
  if (!R) return 0;
  const mt = R.main.p && R.main.p.type;
  let n = (R.main.p && mt !== 'mobs' && !(PAT[mt] && PAT[mt].rite) ? 1 : 0) + (R.main.pre ? 1 : 0) + (R.side && R.side.p ? 1 : 0);
  for (const z of W.haz) if (z.st !== 'out') n++;
  if (gargLive() && mt !== 'gargoyles') n++;
  if (W.minions.length && mt !== 'minions') n++;
  if (W.lasers.length && !(mt && PAT[mt] && PAT[mt].laser)) n++;
  return n;
}
// the name of an attack, shown at the top of the box as it begins
function announce(txt) { if (!txt || !R) return; G.atk = { txt, until: R.t + .95, n: ((G.atk && G.atk.n) || 0) + 1 }; }
function startPattern(tr, type, side) {
  const p = Object.assign({ type, t: 0 }, PAT[type].make(R.d * (1 + .24 * rageK()), side ? .4 : 1));
  tr.p = p;
  if (!side && PAT[type].laser && W.bullets.length) { popAllBullets(); Snd.burst(); }
  if (p.start) p.start(p);
}
function runTrack(tr, h, side) {
  if (tr.pre) { tr.pre.t += h; if (R.boss) R.boss.attackT = Math.max(R.boss.attackT, .3); if (tr.pre.t >= tr.pre.dur) { const ty = tr.pre.type; tr.pre = null; startPattern(tr, ty, side); } return; }
  if (tr.p) { tr.p.t += h; tr.p.upd(tr.p, h); if (tr.p.t >= tr.p.dur && (!R.sched.length || tr.p.t > tr.p.dur + 1.5)) { /* shots it has queued still belong to it */ tr.p = null; tr.gap = R.stand && !side ? .25 : (side ? .9 : R.rest) * (1 - .5 * rageK()); if (!side) volleyDone(); } return; }
  if (!side) { // only one attack plays at a time: wait until the last one (and its shots) has left the field
    const live = attacksLive(), inBox = W.bullets.filter((b) => b.x > -3 && b.x < 103 && b.y > -3 && b.y < 103).length; R.tailT = !live && inBox ? (R.tailT || 0) + h : 0;
    if (live || (inBox > 3 && R.tailT < .3)) return; // the last few stray shots do not hold up the next attack
  }
  tr.gap -= h; if (tr.gap > 0) return;
  if (side && (hazLive() || gargLive() || W.minions.length || R.breathT > 0 || R.stand || R.wantGates || attacksLive() >= 1)) { tr.gap = .5; return; }
  if (!side && R.stand && R.stand.t >= R.stand.dur) return; // the last stand is over: no new attack
  if (attacksLive() >= 1 || R.p2wait != null) { tr.gap = .25; return; } // one attack at a time (and none while a king gathers itself)
  if (!side && R.haz.length && !R.laserLock && !R.halt && !R.stand && R.t > 3 && ((R.hazT <= 0 && R.n - (R.hazN || 0) >= (R.d >= 4.6 ? 1 : 2)) || R.wantGates)) { // an obstacle takes its turn, never two in a row: the foe's own attacks come between
    R.hazT = R.hazIv * rand(.8, 1.2); R.hazN = R.n; const nh = W.haz.length; hazSpawn();
    if (W.haz.length > nh) { const z = W.haz[W.haz.length - 1], info = HAZARDS[z.kind] || (typeof MOBS !== 'undefined' && MOBS[z.kind]); if (info) announce(info.name); if (R.boss) R.boss.attackT = .9; }
    if (attacksLive() || R.halt || R.wantGates) { tr.gap = R.rest; return; }
  }
  const busy = attacksLive() > 0 || W.bullets.length > 0; // a laser cage needs the whole field to itself
  let type = side ? choosePattern('shot', R.rngS) : choosePattern(R.n === 0 ? 'shot' : busy ? 'nolaser' : (!R.hadLaser && R.n >= 2) ? 'laser' : null, R.rngM);
  if (side) { startPattern(tr, type, true); return; }
  R.n++; R.lastType = type; if (PAT[type].laser) R.hadLaser = true;
  if (R.boss) R.boss.attackT = .9;
  if (type !== 'mobs') announce(tl(PAT_NAME[type] || ''));
  tr.pre = { type, t: 0, dur: R.stand ? .3 : .65 }; // the foe winds up, then the attack begins
}

// ---------------------------------------------------------------- the weapon and spells in the arena
function spawnSword(kind = 'sword', spell = null) {
  for (let i = 0; i < 40; i++) {
    const x = rand(10, 90), y = rand(12, 90);
    if (Math.hypot(x - H.x, y - H.y) < (i < 30 ? 24 : 14)) continue;
    if (W.swords.some((s) => Math.hypot(s.x - x, s.y - y) < 14)) continue;
    if (W.lasers.some((L) => !inSafe(L, x, y))) continue;
    if (W.haz.some((z) => hazCovers(z, x, y))) continue;
    W.swords.push({ x, y, t: 0, life: (kind === 'spell' ? 8 : 7.5) * stats.swordLife, kind, spell });
    Snd.swordSpawn();
    if (kind === 'spell') hintOnce('spell', tl('A spell is ready. Touch its <b>sigil</b> to cast it.'), 3.2);
    else hintOnce('sword', tl('Touch your <b>weapon</b> when it appears to strike the foe.'), 3.2);
    return true;
  }
  return false;
}
const weaponKind = () => (run && run.eq && WEAPONS[run.eq.weapon] ? run.eq.weapon : START_WEAPON);
const swordDamage = () => stats.ar * rand(.95, 1.05);
function flyToBoss(x, y, dmg, kind, o) { W.flying.push(Object.assign({ x0: x, y0: y, t: 0, dur: kind === 'spell' ? .5 : .42, dmg, kind }, o || {})); }
const fmtDmg = (v) => String(Math.max(1, Math.round(v)));
function bossHit(dmg, col, quiet) {
  const B = R.boss; if (!B || B.hp <= 0 || G.phase !== 'play') return;
  B.hp = Math.max(0, B.hp - dmg);
  if (B.hp < .5) B.hp = 0;
  if (!quiet) {
    B.hurtT = .5; B.tintT = .22; B.shakeT = .3;
    Snd.hitBy(R.hitBy); R.hitBy = null; buzz(18); G.shake = Math.max(G.shake, .35); bloodBurst(rand(-.3, .3), rand(-.45, .1), rand(.75, 1.05));
    const ba = bossArena();
    pop(ba.x + rand(-10, 10), ba.y + 2, fmtDmg(dmg), col || '#f2e6c8', true);
    hitFx(SP, bossA.cx + rand(-1, 1) * bossA.size * .35, bossA.cy + rand(-1, 1) * bossA.size * .25, settings.trail); if (settings.trail === 'thunder') G.flash = Math.max(G.flash, .18);
  }
  if (B.hp <= 0) { bossDefeat(); return; }
  const f = B.hp / B.max, pf = (B.hp + dmg) / B.max;
  if (B.def.phase2 && !R.p2 && !R.p2wait && pf > .5 && f <= .5) { R.p2wait = R.t; return; } // it rises once the attacks on the field are over
  if (pf > .15 && f <= .15 && (B.def.king != null || B.def.unique)) { lastStand(); return; }
  if (!quiet) { if (pf > .5 && f <= .5) bossSay('half', true); else if (pf > .2 && f <= .2) bossSay('low', true); else if (Math.random() < .3) bossSay('hurt'); }
}
// the weapon (or a spell) reached the foe: damage, then the weapon's effect, then the technique counts the hit
const HIT_SHEETS = {
  bleed: ['raked-cut', 'arterial-fan', 'crosscut'], burn: ['kindle-wound', 'scouring-flame', 'cinder-scar'], ash: ['windworn-ash', 'charred-scales', 'pale-slough'],
  ice: ['rime-needles', 'veinfrost', 'glacial-spall'], lightning: ['gilded-fork', 'silver-crawler', 'fulmination'], blast: ['ember-breach', 'powder-vent', 'iron-spall'],
  abyss: ['veil-tear', 'grasping-gloom', 'obsidian-collapse'] };
const FX_CAT = { bleed: 'bleed', fire: 'burn', frost: 'ice', bolt: 'lightning', dark: 'abyss', poison: 'ash', holy: 'lightning' };
const SCHOOL_CAT = { pyro: 'burn', sorc: 'ice', mir: 'lightning', hex: 'abyss' };
const hitSheets = (cat) => (HIT_SHEETS[cat] || HIT_SHEETS.blast).map((n) => `hit/${HIT_SHEETS[cat] ? cat : 'blast'}-${n}`);
function hitMark(cat) {
  if (!R || !R.boss) return;
  R.hfx = R.hfx || []; if (R.hfx.length > 3) R.hfx.shift();
  R.hfx.push({ src: pick(hitSheets(cat)), t0: G.time, ox: rand(-.32, .32), oy: rand(-.5, .12), s: rand(.9, 1.12) });
}
// v70: weapon effects grow with your own hit, never with the foe's health (a share of its health made long fights short)
const bleedK = (p) => (p || .06) * 25; // a bleed deals this many of the hit that opened it (6% -> 1.5x)
const FREEZE_T = 2.5, HOLY_HEAL = .006; // seconds a foe stays frozen; share of three hearts each holy hit heals
function landHit(f) {
  const B = R.boss; if (!B || G.phase !== 'play') return;
  hitMark(f.kind === 'spell' ? SCHOOL_CAT[SPELLS[f.spell].school] : FX_CAT[stats.weapon.fx] || 'blast');
  if (f.kind === 'spell') { spellLand(f); return; }
  let dmg = f.dmg; if (R.empower > 0) { R.empower--; dmg *= 2; }
  const Wp = stats.weapon, fx = Wp.fx, ab = Wp.ab, col = fx ? WFX[fx].col : null;
  if (ab === 'sunder' && B.hp / B.max < .4) dmg *= 1.5;
  if (ab === 'tide') { dmg *= 1 + R.tide; R.tide = Math.min(.3, R.tide + .03); } // v70: up to +30%, lost when you are hit
  if (ab === 'grief' && R.grief) { R.grief = false; dmg *= 3; const b0 = bossArena(); pop(b0.x, b0.y - 14, tl('VENGEANCE'), '#e0203a', true); }
  R.hitBy = /scythe|reaper/i.test(Wp.id + ' ' + Wp.name) ? 'scythe' : Wp.cls;
  bossHit(dmg, col);
  if (G.phase !== 'play') return;
  R.hitN = (R.hitN || 0) + 1;
  const ba = bossArena();
  if (ab) weaponAbility(ab, dmg, col, ba);
  if (G.phase !== 'play') return;
  if (fx === 'bleed' || fx === 'frost' || fx === 'poison') {
    R.fxN++;
    if (R.fxN >= (Wp.fxN || 4)) {
      R.fxN = 0;
      if (fx === 'bleed') {
        pop(ba.x, ba.y - 10, tl('BLOODLETTING'), WFX.bleed.col, true); Snd.crack(); G.shake = Math.max(G.shake, .5);
        for (let i = 0; i < 26; i++) SP.push({ x: bossA.cx + rand(-1, 1) * bossA.size * .3, y: bossA.cy, vx: rand(-200, 200), vy: rand(-220, 40), g: 420, t: 0, life: rand(.4, .8), col: pick(['#8a0612', '#c0182a', '#e0203a']), sz: rand(2, 4.5) });
        bossHit(dmg * bleedK(Wp.fxPct), WFX.bleed.col, true);
      } else if (fx === 'frost') { B.freezeT = FREEZE_T; B.freezeHits = 1; pop(ba.x, ba.y - 10, tl('FROSTBITE'), WFX.frost.col, true); Snd.freeze(); bossHit(dmg, WFX.frost.col, true); }
      else { R.rotT = 20; R.rotTick = 1; R.rotDmg = Math.max(R.rotDmg || 0, dmg * .2); pop(ba.x, ba.y - 10, tl('ROT'), WFX.poison.col, true); Snd.squish(); }
      if (G.phase !== 'play') return;
    }
  } else if (fx === 'fire') { B.burnT = Math.max(B.burnT || 0, 3); B.burnDps = Math.max(B.burnDps || 0, dmg * .25 / 3); }
  else if (fx === 'bolt') { G.bolt = Math.max(G.bolt || 0, .22); Snd.zap(); }
  else if (fx === 'holy') { const v = HEAL_REF * HOLY_HEAL; heal(v); pop(H.x, H.y - 7, heartTxt(v), '#ffd98a'); }
  techHit();
}
function spellLand(f) {
  const S = SPELLS[f.spell], B = R.boss, col = SCHOOL[S.school].col;
  if (S.bolt) { G.bolt = .45; Snd.thunder(); }
  R.hitBy = 'spell:' + S.school;
  bossHit(f.dmg, col);
  if (G.phase !== 'play') return;
  if (S.burnPct) { B.burnT = Math.max(B.burnT || 0, S.burn); B.burnDps = Math.max(B.burnDps || 0, B.max * S.burnPct / S.burn); }
  else if (S.burn) { B.burnT = Math.max(B.burnT || 0, S.burn); B.burnDps = Math.max(B.burnDps || 0, f.dmg * .1); }
  if (S.stun) { R.stunT = S.stun; const ba = bossArena(); pop(ba.x, ba.y - 12, tl('STUNNED'), col, true); }
}
// a sigil was touched: pay the FP and let the spell work
function castSpell(sw) {
  const S = SPELLS[sw.spell], p = spellPower(S.id, run.stats), col = SCHOOL[S.school].col;
  R.fp = Math.max(0, R.fp - S.fp); Snd.cast(S.school); buzz(12);
  burstParts(sw.x, sw.y, 16, col, 32, .5);
  if (S.cost) { const c = Math.round(HEAL_REF * S.cost); run.hp = Math.max(1, run.hp - c); pop(H.x, H.y - 6, heartTxt(c, '-'), '#c04a7a'); }
  const shoot = (dmg) => flyToBoss(sw.x + rand(-3, 3), sw.y, dmg, 'spell', { spell: S.id, col });
  switch (S.kind) {
    case 'pct': if (R.boss) shoot(R.boss.max * S.pct); break;
    case 'dmg': for (let i = 0; i < (S.n || 1); i++) later(i * .16, () => { if (G.phase === 'play') shoot(S.pow * p * rand(.95, 1.05)); }); break;
    case 'heal': { const v = Math.round(HEAL_REF * Math.min(.8, S.pow * p)); heal(v); pop(H.x, H.y - 7, heartTxt(v), col, true); Snd.heal(); break; }
    case 'shield': R.shield += 1; pop(H.x, H.y - 7, tl('WARDED'), col, true); break;
    case 'slow': R.slowT = S.pow; pop(50, 30, tl('STILLNESS'), col, true); break;
    case 'clear': clearAround(H.x, H.y, S.pow); W.marks.push({ type: 'nova', x: H.x, y: H.y, r: S.pow, col, t: 0, dur: .45 }); break;
    case 'purge': popAllBullets(); G.flash = Math.max(G.flash, .3); W.marks.push({ type: 'nova', x: H.x, y: H.y, r: 140, col, t: 0, dur: .6 }); shoot(S.pow * p); break;
    case 'bloom': R.bloomT = S.pow; break;
    case 'empower': R.empower = S.pow; pop(H.x, H.y - 7, tl('EMPOWERED'), col, true); break;
  }
}
// burning, rot and frost tick down on the foe
function bossStatus(h) {
  const B = R.boss; if (!B) return;
  if (B.freezeT > 0) B.freezeT = Math.max(0, B.freezeT - h);
  if (B.burnT > 0) { B.burnT -= h; B.burnAcc = (B.burnAcc || 0) + h; if (B.burnAcc >= .5) { B.burnAcc -= .5; bossHit((B.burnDps || 0) * .5, '#ff7a2a', true); if (G.phase !== 'play') return; } if (B.burnT <= 0) B.burnDps = 0; }
  if (R.rotT > 0) { R.rotT -= h; R.rotTick -= h; if (R.rotTick <= 0) { R.rotTick += 1; bossHit(R.rotDmg || 0, WFX.poison.col, true); if (G.phase !== 'play') return; } }
}
// gargoyles sit on the walls, just outside the arena
function gargPos(g) { return g.side === 3 ? { x: -1.6, y: g.q } : g.side === 1 ? { x: 101.6, y: g.q } : { x: g.q, y: -1.6 }; }
function gargUpdate(h) {
  for (let i = W.garg.length - 1; i >= 0; i--) {
    const g = W.garg[i]; g.t += h; g.flash = Math.max(0, g.flash - h);
    if (g.dead) { if (g.t > g.deadT + .5) W.garg.splice(i, 1); continue; }
    if (g.fired < g.shots && g.t >= g.warn + g.fired * g.gap) {
      g.fired++; g.flash = .18;
      const mx = g.side === 3 ? 1 : g.side === 1 ? 99 : g.q, my = g.side === 0 ? 1 : g.q;
      const a = g.aimed ? Math.atan2(H.y - my, H.x - mx) : (g.side === 3 ? 0 : g.side === 1 ? Math.PI : Math.PI / 2) + rand(-.14, .14);
      shot(mx, my, Math.cos(a) * g.sp, Math.sin(a) * g.sp, 2, { shape: 'fire' }); Snd.fireball();
      if (g.fired >= g.shots) { g.dead = true; g.deadT = g.t + .35; }
    }
  }
}
// silk threads: a faint line, then taut and sharp for a moment
function threadsUpdate(h) {
  const hr = HIT_R * stats.hitMul;
  for (let i = W.threads.length - 1; i >= 0; i--) {
    const T = W.threads[i], pt = T.t; T.t += h;
    if (pt < T.warn && T.t >= T.warn) Snd.crack();
    if (T.t >= T.warn + T.life + .3) { W.threads.splice(i, 1); continue; }
    if (T.t >= T.warn && T.t < T.warn + T.life && H.inv <= 0 && !(R.gold > 0) && segPointDist(T.ax, T.ay, T.bx, T.by, H.x, H.y) < hr + .7) { hurt(); if (G.phase !== 'play') return; }
  }
}
// lightning: a marked column, then a strike
function boltsUpdate(h) {
  const hr = HIT_R * stats.hitMul;
  for (let i = W.bolts.length - 1; i >= 0; i--) {
    const b = W.bolts[i], pt = b.t; b.t += h;
    if (pt < b.warn && b.t >= b.warn) { Snd.thunder(); G.shake = Math.max(G.shake, .5); G.flash = Math.max(G.flash, .1); burstParts(b.x, 96, 10, '#fff3b0', 30, .4); }
    if (b.t >= b.warn && b.t < b.warn + b.fire && H.inv <= 0 && !(R.gold > 0) && Math.abs(H.x - b.x) < 2.6 + hr) { hurt(); if (G.phase !== 'play') return; }
    if (b.t > b.warn + b.fire + .3) W.bolts.splice(i, 1);
  }
}

// ---------------------------------------------------------------- obstacles (they join fights as the journey goes on)
// the newer ones: every danger is shown before it can hurt, and only hurts in the moment it strikes
function haz2(z, hr) {
  if (z.st !== 'on') return false;
  const safe = H.inv > 0 || R.gold > 0;
  if (z.kind === 'rubble') {
    for (const p of z.pts) if (!p.hit && z.t >= p.d) {
      p.hit = true; p.ht = z.t; Snd.crack(); G.shake = Math.max(G.shake, .45); burstParts(p.x, p.y, 12, '#8a7a62', 26, .5, 1.2);
      if (!safe && Math.hypot(H.x - p.x, H.y - p.y) < p.r + hr * .4) { hurt(); if (G.phase !== 'play') return true; }
    }
  } else if (z.kind === 'hands') {
    if (z.n < 3 && z.t >= z.n * .75) { z.pts.push({ x: clamp(H.x, 8, 92), y: clamp(H.y, 8, 92), r: 6.2, t0: z.t }); z.n++; Snd.charge(.9); }
    for (const p of z.pts) {
      const k = z.t - p.t0;
      if (k >= .95 && !p.up) { p.up = true; Snd.squish(); G.shake = Math.max(G.shake, .25); }
      if (k >= .95 && k < 1.3 && !safe && Math.hypot(H.x - p.x, H.y - p.y) < p.r + hr * .4) { hurt(); if (G.phase !== 'play') return true; }
    }
  } else if (z.kind === 'gates') {
    const ah = z.dir === 0 ? 100 - H.x : z.dir === 1 ? H.x : z.dir === 2 ? 100 - H.y : H.y, ch = z.dir < 2 ? H.y : H.x, lean = hr * .5;
    for (let i = 0; i < z.cols.length; i++) {
      const col = z.cols[i], a = z.sp * z.t - z.th / 2 - i * z.spacing;
      if (!col.passed && a > ah) { col.passed = true; Snd.sword(); }
      if (!safe && H.inv <= 0 && Math.abs(ah - a) < z.th / 2 + lean && (ch - lean < col.g - z.gh / 2 || ch + lean > col.g + z.gh / 2)) { hurt(); if (G.phase !== 'play') return true; }
    }
  } else if (z.kind === 'pendulum') {
    z.ang = z.A * Math.sin(z.t * z.w) * Math.min(1, z.t / .4, (z.life - z.t) / .4 + .001);
    if (Math.abs(z.ang) < .08) { if (!z.wh) { Snd.sword(); z.wh = true; } } else if (Math.abs(z.ang) > .3) z.wh = false;
    if (!safe) { const s = Math.sin(z.ang), co = Math.cos(z.ang);
      if (segPointDist(50 + s * 75, -32 + co * 75, 50 + s * 94, -32 + co * 94, H.x, H.y) < 3.2 + hr * .5) { hurt(); if (G.phase !== 'play') return true; } }
  }
  return false;
}
// one wall of the 'Walls' obstacle: the painted stone column, tiled outward from the gap, with lit edges at the gap
function drawGateCol(c, X, g, gh, th, al) {
  const wim = artImg('hz/wall'), top = g - gh / 2, bot = g + gh / 2, tile = th * 1.6;
  c.globalAlpha = al;
  for (const [y0, y1, dn] of [[-2, top, -1], [bot, 102, 1]]) {
    if (y1 - y0 < .3) continue;
    c.save(); c.beginPath(); c.rect(X - th / 2, y0, th, y1 - y0); c.clip();
    if (imgOk(wim)) { if (dn < 0) for (let y = top - tile; y > -tile - 2; y -= tile) c.drawImage(wim, X - th / 2, y, th, tile); else for (let y = bot; y < 102; y += tile) c.drawImage(wim, X - th / 2, y, th, tile); }
    else { c.fillStyle = '#3a342d'; c.fillRect(X - th / 2, y0, th, y1 - y0); }
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(X + th * .18, y0, th * .32, y1 - y0); // shaded side
    c.restore();
    c.fillStyle = '#e0904a'; c.fillRect(X - th / 2 - .4, dn < 0 ? top - .9 : bot, th + .8, .9); // lit lip at the gap
  }
  c.globalAlpha = 1;
}
function drawHaz2(c, z, warn, t) {
  if (z.kind === 'gates') {
    c.save(); if (z.dir >= 2) c.transform(0, 1, 1, 0, 0, 0); // vertical runs: draw as if sideways, with x and y swapped
    const flip = z.dir === 0 || z.dir === 2, X = (a) => flip ? 100 - a : a;
    if (warn) { // the first wall shows where it will come in, chevrons show the way it runs
      const fl = .35 + .35 * Math.abs(Math.sin(t * 9)), c0 = z.cols[0], ex = flip ? 100 - z.th / 2 : z.th / 2;
      c.fillStyle = `rgba(200,50,40,${(fl * .45).toFixed(3)})`; c.fillRect(ex - z.th / 2, 0, z.th, c0.g - z.gh / 2); c.fillRect(ex - z.th / 2, c0.g + z.gh / 2, z.th, 100 - c0.g - z.gh / 2);
      c.strokeStyle = `rgba(255,150,110,${fl.toFixed(3)})`; c.lineWidth = .6;
      for (let k = 0; k < 3; k++) { const cx = flip ? 84 - k * 9 : 16 + k * 9, s = flip ? -1 : 1; for (const cy of [20, 50, 80]) { c.beginPath(); c.moveTo(cx - s * 2, cy - 3.5); c.lineTo(cx + s * 1.5, cy); c.lineTo(cx - s * 2, cy + 3.5); c.stroke(); } }
    } else {
      const al = z.st === 'out' ? clamp(1 - z.t / .4, 0, 1) : 1, tt = z.st === 'out' ? z.life : z.t;
      z.cols.forEach((col, i) => { const a = z.sp * tt - z.th / 2 - i * z.spacing; if (a > -z.th && a < 100 + z.th) drawGateCol(c, X(a), col.g, z.gh, z.th, al); });
    }
    c.restore(); return;
  }
  if (z.kind === 'rubble') {
    const age = warn ? z.t : z.warn + z.t;
    for (const p of z.pts) {
      const land = z.warn + p.d, k = clamp(age / land, 0, 1);
      if (!p.hit) {
        c.fillStyle = `rgba(0,0,0,${(.15 + .45 * k).toFixed(3)})`; c.beginPath(); c.ellipse(p.x, p.y, p.r * (.4 + .6 * k), p.r * (.4 + .6 * k) * .8, 0, 0, TAU); c.fill();
        c.strokeStyle = `rgba(200,170,110,${(.25 + .35 * k).toFixed(3)})`; c.lineWidth = .35; c.setLineDash([1.2, 1.2]); c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.stroke(); c.setLineDash([]);
        const fall = land - age;
        if (fall < .35) { const fy = p.y - fall * 90, s = p.r * (.7 + .3 * (1 - fall / .35)); c.save(); c.translate(p.x, fy); c.rotate(p.x); c.fillStyle = '#5a5248'; c.beginPath();
          for (let q = 0; q < 7; q++) { const a = q / 7 * TAU, rr = s * (q % 2 ? .78 : 1); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.strokeStyle = '#1e1a16'; c.lineWidth = .5; c.stroke();
          c.fillStyle = 'rgba(220,200,170,.35)'; c.beginPath(); c.arc(-s * .3, -s * .3, s * .3, 0, TAU); c.fill(); c.restore(); }
      } else {
        const kk = clamp((z.t - p.ht) / .55, 0, 1);
        c.strokeStyle = `rgba(190,170,140,${(.55 * (1 - kk)).toFixed(3)})`; c.lineWidth = 1.2 * (1 - kk) + .2; c.beginPath(); c.arc(p.x, p.y, p.r * (1 + kk * .8), 0, TAU); c.stroke();
        c.fillStyle = `rgba(60,52,44,${(.8 * (1 - kk * .6)).toFixed(3)})`; c.beginPath(); c.arc(p.x, p.y, p.r * .55, 0, TAU); c.fill();
      }
    }
  } else if (z.kind === 'hands') {
    for (const p of z.pts) {
      const k = z.t - p.t0;
      if (k < .95) { const q = k / .95;
        c.fillStyle = `rgba(30,8,40,${(.18 + .35 * q).toFixed(3)})`; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill();
        c.strokeStyle = `rgba(160,110,220,${(.4 + .5 * q).toFixed(3)})`; c.lineWidth = .5; c.beginPath(); c.arc(p.x, p.y, p.r * (1.6 - .6 * q), 0, TAU); c.stroke();
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t; c.beginPath(); c.moveTo(p.x + Math.cos(a) * p.r * .8, p.y + Math.sin(a) * p.r * .8); c.lineTo(p.x + Math.cos(a) * p.r, p.y + Math.sin(a) * p.r); c.stroke(); }
      } else if (k < 1.6) { const q = clamp((k - .95) / .2, 0, 1), out = clamp(1 - (k - 1.3) / .3, 0, 1);
        c.globalAlpha = out; c.fillStyle = '#140a18'; c.strokeStyle = '#9a6ad0'; c.lineWidth = .35;
        for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + p.x, bx = p.x + Math.cos(a) * p.r * .55, by = p.y + Math.sin(a) * p.r * .55, hh = p.r * 1.1 * q;
          c.beginPath(); c.moveTo(bx - 1.1, by + 1); c.quadraticCurveTo(bx + Math.cos(a) * 2, by - hh * .6, bx + Math.cos(a) * 1.5, by - hh); c.lineTo(bx + 1.1, by + 1); c.closePath(); c.fill(); c.stroke(); }
        c.globalAlpha = 1; }
    }
  } else if (z.kind === 'pendulum') {
    const px = 50, py = -32;
    if (warn) { const fl = .35 + .3 * Math.abs(Math.sin(t * 8));
      c.fillStyle = `rgba(200,40,40,${(.1 + .12 * fl).toFixed(3)})`; c.beginPath(); c.arc(px, py, 94, Math.PI / 2 - z.A - .1, Math.PI / 2 + z.A + .1); c.arc(px, py, 75, Math.PI / 2 + z.A + .1, Math.PI / 2 - z.A - .1, true); c.closePath(); c.fill();
      c.strokeStyle = `rgba(255,120,100,${fl.toFixed(3)})`; c.lineWidth = .4; c.setLineDash([2, 2]); c.beginPath(); c.arc(px, py, 84.5, Math.PI / 2 - z.A, Math.PI / 2 + z.A); c.stroke(); c.setLineDash([]);
    } else {
      const s = Math.sin(z.ang), co = Math.cos(z.ang), bx = px + s * 84, by = py + co * 84;
      c.strokeStyle = 'rgba(110,100,90,.9)'; c.lineWidth = .9; c.setLineDash([1.6, .9]); c.beginPath(); c.moveTo(px + s * 30, py + co * 30); c.lineTo(px + s * 76, py + co * 76); c.stroke(); c.setLineDash([]);
      c.strokeStyle = 'rgba(255,190,140,.12)'; c.lineWidth = 6; c.beginPath(); c.arc(px, py, 84, Math.PI / 2 - z.ang - .18 * Math.sign(z.ang || 1), Math.PI / 2 - z.ang, z.ang < 0); c.stroke();
      if (!drawArt(c, 'hz/scythe', bx, by, 26, -z.ang + Math.PI)) { c.fillStyle = '#8a8478'; c.beginPath(); c.arc(bx, by, 4, 0, TAU); c.fill(); }
    }
  }
}
function hazCovers(z, x, y, pad = 0) {
  if (z.kind === 'crush') return z.ax === 'h' ? (x < 26 + pad || x > 74 - pad) : (y < 26 + pad || y > 74 - pad);
  return false;
}
function clearHaz() { for (const z of W.haz) if (z.st !== 'out') { z.st = 'out'; z.t = 0; } }
function hazSpawn() {
  const busy = (k) => W.haz.some((z) => z.kind === k && z.st !== 'out');
  const big = (k) => k === 'crush' || k === 'sweep' || k === 'pendulum';
  const opts = R.haz.filter((k) => !(big(k) && (busy('crush') || busy('sweep') || busy('pendulum'))));
  if (!opts.length) return;
  const kind = pick(opts), d = R.d;
  hintOnce('haz_' + kind, tl('<b>New obstacle: {0}.</b> {1}', HAZARDS[kind].name, HAZARDS[kind].desc), 4.2);
  if (kind === 'gates') { // fast rows of walls, each with one gap; the next gap is always reachable in time
    const sp = Math.min(44 + d * 4, 72), th = 10, spacing = clamp(sp * .5, 24, 30), gh = clamp(34 - d * 1.2, 26, 32), n = Math.min(10 + Math.floor(d * 1.5), 20); // a long run of close-set ancient walls to thread // v42: calmer walls
    const lo = gh / 2 + 5, hi = 100 - gh / 2 - 5, cols = [];
    let g = rand(lo, hi), s = Math.random() < .5 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      if (i) { const step = rand(6, Math.min(18, spacing * .7)); if (g + s * step < lo || g + s * step > hi) s = -s; g = clamp(g + s * step, lo, hi); if (Math.random() < .35) s = -s; } // walls are close now, so each gap moves less
      cols.push({ g, passed: false });
    }
    W.haz.push({ kind, dir: d < 3 ? randi(0, 1) : randi(0, 3), sp, th, spacing, gh, cols, st: 'warn', t: 0, warn: 1.1, life: (100 + th + (n - 1) * spacing) / sp + .1 });
    haltAll(); Snd.rumble(.7);
  } else if (kind === 'crush') {
    W.haz.push({ kind, ax: Math.random() < .5 ? 'h' : 'v', st: 'warn', t: 0, warn: 1.1, depth: 0, life: 3.8 });
  } else if (kind === 'sweep') {
    W.haz.push({ kind, ang: rand(0, TAU), dir: Math.random() < .5 ? 1 : -1, st: 'warn', t: 0, warn: 1.4, life: 3.2, hub: 15 });
  } else if (kind === 'rubble') { // three stones: one where you stand, two elsewhere, each shadow grows before it lands
    const pts = [{ x: clamp(H.x + rand(-3, 3), 9, 91), y: clamp(H.y + rand(-3, 3), 9, 91), r: 7, d: 0 }];
    for (let k = 1; k < 3; k++) { const p = farPoint(22, 10); pts.push({ x: p.x, y: p.y, r: 7, d: k * .38 }); }
    W.haz.push({ kind, pts, st: 'warn', t: 0, warn: 1.05, life: 1.4 }); Snd.rumble(.6);
  } else if (kind === 'hands') {
    W.haz.push({ kind, pts: [], n: 0, st: 'warn', t: 0, warn: .2, life: 3.1 });
  } else if (kind === 'pendulum') {
    W.haz.push({ kind, st: 'warn', t: 0, warn: 1.4, life: 5.4, A: .95, w: TAU / 2.7, ang: 0 });
  }
}
function hazUpdate(h, K) {
  if (R.halt && !W.haz.some((z) => z.kind === 'gates' && z.st !== 'out')) { R.halt = false; R.main.gap = Math.max(R.main.gap, .9); if (R.side) R.side.gap = Math.max(R.side.gap, 1.6); R.hazT = Math.max(R.hazT, R.hazIv); }
  if (R.haz.length && !R.laserLock && R.t > 3 && !hazLive()) { R.hazT -= h; if (R.hazT <= 0) {
    R.hazT = 0; } } // due: the main track starts it when the field is clear
  const hr = HIT_R * stats.hitMul;
  for (let i = W.haz.length - 1; i >= 0; i--) {
    const z = W.haz[i]; z.t += h;
    if (z.st === 'warn' && z.t >= z.warn) { z.st = 'on'; z.t = 0; if (z.kind === 'crush') Snd.rumble(.8); else if (z.kind === 'sweep') Snd.sword(); else if (z.kind === 'beam') { Snd.zap(); G.shake = Math.max(G.shake, .4); } }
    else if (z.st === 'on' && z.t >= z.life) { z.st = 'out'; z.t = 0; }
    else if (z.st === 'out' && z.t >= .4) { W.haz.splice(i, 1); continue; }
    if (z.kind === 'crush') z.depth = z.st === 'warn' ? 0 : z.st === 'on' ? 24 * Math.min(1, z.t / 1.1, (z.life - z.t) / .9 + .0001) : 0;
    if (z.kind === 'sweep' && z.st === 'on') z.ang += z.dir * TAU / z.life * h;
    if (z.kind === 'beam') z.ang = z.st === 'on' ? lerp(z.a0, z.a1, clamp(z.t / z.life, 0, 1)) : z.a0;
    if (z.kind === 'rubble' || z.kind === 'hands' || z.kind === 'pendulum' || z.kind === 'gates') { if (haz2(z, hr)) return; continue; }
    if (z.st !== 'on' || H.inv > 0 || R.gold > 0) continue;
    let hit = false;
    if (z.kind === 'crush') hit = z.ax === 'h' ? (H.x < z.depth + hr * .5 || H.x > 100 - z.depth - hr * .5) : (H.y < z.depth + hr * .5 || H.y > 100 - z.depth - hr * .5);
    else if (z.kind === 'beam') hit = segPointDist(z.px, z.py, z.px + Math.cos(z.ang) * 170, z.py + Math.sin(z.ang) * 170, H.x, H.y) < z.w / 2 + hr * .5;
    else if (z.kind === 'sweep') { const ex = 50 + Math.cos(z.ang) * 80, ey = 50 + Math.sin(z.ang) * 80, sx = 50 + Math.cos(z.ang) * z.hub, sy = 50 + Math.sin(z.ang) * z.hub; hit = segPointDist(sx, sy, ex, ey, H.x, H.y) < hr + .8; }
    if (hit) { hurt(); if (G.phase !== 'play') return; }
  }
}
function drawHaz(c) {
  const t = G.time;
  for (const z of W.haz) {
    const a = z.st === 'out' ? clamp(1 - z.t / .4, 0, 1) : 1, warn = z.st === 'warn', wk = warn ? z.t / z.warn : 1;
    c.globalAlpha = a;
    if (z.kind === 'rubble' || z.kind === 'hands' || z.kind === 'pendulum' || z.kind === 'gates') { if (z.st !== 'out' || z.kind === 'gates') drawHaz2(c, z, warn, t); continue; }
    if (z.kind === 'beam') {
      const L = 170, a0 = z.a0, a1 = z.a1, ccw = a1 < a0;
      if (warn) {
        c.fillStyle = `rgba(232,200,120,${(.06 + .12 * wk).toFixed(3)})`; c.beginPath(); c.moveTo(z.px, z.py); c.arc(z.px, z.py, L, a0, a1, ccw); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(255,220,150,.55)'; c.lineWidth = .5; c.setLineDash([2, 2]); c.beginPath(); c.moveTo(z.px, z.py); c.lineTo(z.px + Math.cos(a0) * L, z.py + Math.sin(a0) * L); c.stroke(); c.setLineDash([]);
      } else {
        const ex = z.px + Math.cos(z.ang) * L, ey = z.py + Math.sin(z.ang) * L;
        c.globalCompositeOperation = 'lighter';
        c.strokeStyle = 'rgba(255,200,110,.25)'; c.lineWidth = z.w * 2.2; c.beginPath(); c.moveTo(z.px, z.py); c.lineTo(ex, ey); c.stroke();
        c.strokeStyle = 'rgba(255,230,170,.85)'; c.lineWidth = z.w; c.stroke(); c.strokeStyle = '#fff8e0'; c.lineWidth = z.w * .3; c.stroke();
        c.globalCompositeOperation = 'source-over';
      }
    } else if (z.kind === 'crush') {
      const dpt = warn ? 0 : z.depth, flick = warn && Math.floor(z.t * 10) % 2;
      c.fillStyle = warn ? (flick ? 'rgba(255,70,110,.35)' : 'rgba(255,70,110,.12)') : '#5a1a2a';
      const wv = warn ? 3 : dpt, wim = artImg('hz/wall');
      if (!warn && dpt > .5 && imgOk(wim)) { // stone walls built from the painted column, never stretched
        const th = dpt * wim.naturalHeight / wim.naturalWidth, n = Math.ceil(100 / th);
        for (const side of [0, 1]) for (let k = 0; k < n; k++) {
          c.save();
          if (z.ax === 'h') { c.translate(side ? 100 - dpt : 0, k * th); c.drawImage(wim, 0, 0, dpt, th); }
          else { c.translate(k * th, side ? 100 - dpt : 0); c.rotate(Math.PI / 2); c.drawImage(wim, 0, -th, dpt, th); }
          c.restore();
        }
      } else if (z.ax === 'h'){ c.fillRect(0, 0, wv, 100); c.fillRect(100 - wv, 0, wv, 100); } else { c.fillRect(0, 0, 100, wv); c.fillRect(0, 100 - wv, 100, wv); }
      if (!warn) { c.fillStyle = '#ff4060'; for (let k = 0; k < 10; k++) { const p = k * 10 + 5; if (z.ax === 'h') { c.beginPath(); c.moveTo(dpt, p - 3); c.lineTo(dpt + 2.2, p); c.lineTo(dpt, p + 3); c.fill(); c.beginPath(); c.moveTo(100 - dpt, p - 3); c.lineTo(100 - dpt - 2.2, p); c.lineTo(100 - dpt, p + 3); c.fill(); } else { c.beginPath(); c.moveTo(p - 3, dpt); c.lineTo(p, dpt + 2.2); c.lineTo(p + 3, dpt); c.fill(); c.beginPath(); c.moveTo(p - 3, 100 - dpt); c.lineTo(p, 100 - dpt - 2.2); c.lineTo(p + 3, 100 - dpt); c.fill(); } } }
    } else if (z.kind === 'sweep') {
      c.strokeStyle = warn ? `rgba(71,240,189,${(.4 + .4 * Math.sin(t * 10)).toFixed(2)})` : 'rgba(71,240,189,.5)'; c.lineWidth = .7; c.beginPath(); c.arc(50, 50, z.hub, 0, TAU); c.stroke();
      if (warn) { c.fillStyle = 'rgba(71,240,189,.1)'; c.beginPath(); c.arc(50, 50, z.hub, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,110,140,.6)'; c.setLineDash([2, 2]); c.beginPath(); c.moveTo(50 + Math.cos(z.ang) * z.hub, 50 + Math.sin(z.ang) * z.hub); c.lineTo(50 + Math.cos(z.ang) * 80, 50 + Math.sin(z.ang) * 80); c.stroke(); c.setLineDash([]); }
      else {
        c.fillStyle = 'rgba(255,45,85,.12)'; c.beginPath(); c.moveTo(50, 50); c.arc(50, 50, 80, z.ang - z.dir * .5, z.ang, z.dir < 0); c.closePath(); c.fill();
        c.strokeStyle = '#ff2d55'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(50 + Math.cos(z.ang) * z.hub, 50 + Math.sin(z.ang) * z.hub); c.lineTo(50 + Math.cos(z.ang) * 80, 50 + Math.sin(z.ang) * 80); c.stroke();
        c.strokeStyle = '#fff'; c.lineWidth = .4; c.stroke();
        drawArt(c, 'hz/scythe', 50 + Math.cos(z.ang) * 66, 50 + Math.sin(z.ang) * 66, 30, z.ang - Math.PI / 2 + (z.dir < 0 ? Math.PI : 0));
      }
    }
  }
  c.globalAlpha = 1;
}
// speech bubble above the arena
function bossSay(kind, force, txt) {
  const B = R && R.boss; if (!B || (G.phase !== 'play' && G.phase !== 'bossdie')) return;
  if (!force && (R.t - (R.lastSay || -9) < 4.5 || (G.say && G.say.t < G.say.dur))) return;
  const line = txt || taunt(B.id, kind);
  G.say = { txt: line, t: 0, dur: Math.max(2.8, line.length / 30 + 1.4), n: 0, pitch: B.def.unique ? .62 : .85 }; R.lastSay = R.t; B.attackT = Math.max(B.attackT, .5);
}
function bossDefeat() {
  G.phase = 'bossdie'; G.endT = 0; G.done = false;
  popAllBullets(); W.lasers.length = 0; R.sched.length = 0; W.swords.length = 0; W.flying.length = 0;
  for (const m of W.minions) burstParts(m.x, m.y, 8, '#79c84a', 26, .5);
  W.minions.length = 0; clearHaz(); R.rotT = 0; W.garg.length = 0; W.threads.length = 0; W.bolts.length = 0;
  G.longDeath = !!(R.boss && R.boss.def.unique); G.say = null; SP.length = 0; G.dis = null;
  if (G.longDeath) { Snd.rumble(2.8); buzz([80, 60, 80, 60, 80, 60, 200]); G.shake = .5; const k = R.boss.def.king; bossSay('low', true, k != null ? KINGS[k].lines.death : pick(DEATH_LINES)); }
  else { Snd.bossDie(); buzz([40, 30, 40, 30, 120]); G.shake = 1.2; G.flash = .4; }
}

// ---------------------------------------------------------------- mini goblins
function minionCap() { return R.debuff === 'swarm' ? 6 : 4; }
function spawnMinion() {
  if (W.minions.filter((m) => m.alive !== false).length >= minionCap()) return;
  let x = rand(14, 86); if (Math.abs(x - H.x) < 14 && H.y < 35) x = x < 50 ? x + 30 : x - 30;
  W.minions.push({ x, y: -2, vx: 0, vy: 0, r: 2.7, spawn: .75, t: 0, life: 15 });
  mark(x, 0, .6, 'edge', 0); Snd.cackle();
  hintOnce('minion', tl('Mini goblins! <b>Run into them</b> to squash them. If they reach you, you get hurt.'), 4);
}
function killMinion(m, by) {
  const i = W.minions.indexOf(m); if (i < 0) return;
  W.minions.splice(i, 1);
  burstParts(m.x, m.y, 12, '#79c84a', 30, .5, 1.1);
  Snd.squish(); R.kills++;
  pop(m.x, m.y - 4, '+15', '#47f0bd');
}
function updateMinions(h, K) {
  const hr = HIT_R * stats.hitMul;
  for (let i = W.minions.length - 1; i >= 0; i--) {
    const m = W.minions[i]; m.t += h;
    if (m.spawn > 0) { m.spawn -= h; m.y += 9 * h; continue; }
    if (m.t > m.life) { burstParts(m.x, m.y, 6, '#79c84a', 18, .4); W.minions.splice(i, 1); continue; }
    const dx = H.x - m.x, dy = H.y - m.y, d = Math.hypot(dx, dy) || .01;
    const ms = Math.min(27, 13 + 2.8 * R.d) * K;
    let ax = dx / d * ms, ay = dy / d * ms;
    for (const o of W.minions) { if (o === m) continue; const ox = m.x - o.x, oy = m.y - o.y, od = Math.hypot(ox, oy); if (od < 6 && od > .01) { ax += ox / od * 14; ay += oy / od * 14; } }
    if (m.stun > 0) { m.stun -= h; ax = 0; ay = 0; }
    const k = Math.min(1, h * (m.stun > 0 ? 1.2 : 2.6)); m.vx += (ax - m.vx) * k; m.vy += (ay - m.vy) * k;
    m.x = clamp(m.x + m.vx * h, m.r, 100 - m.r); m.y = clamp(m.y + m.vy * h, m.r, 100 - m.r);
    // who walked into whom?
    const dd = segPointDist(H.px, H.py, H.x, H.y, m.x, m.y);
    if (R.gold > 0 && dd < hr + m.r) { killMinion(m, 'gold'); continue; }
    const nx = (m.x - H.x) / (Math.hypot(m.x - H.x, m.y - H.y) || 1), ny = (m.y - H.y) / (Math.hypot(m.x - H.x, m.y - H.y) || 1);
    const vh = H.vx * nx + H.vy * ny, vg = -(m.vx * nx + m.vy * ny);
    const charging = vh > Math.max(vg, 0) + 5;
    const killR = hr + m.r * 1.05;
    if (charging && dd < killR) { killMinion(m, 'heart'); continue; }
    if (dd < hr + m.r * .8) {
      if (H.inv > 0) { killMinion(m, 'heart'); continue; }
      W.minions.splice(i, 1); burstParts(m.x, m.y, 8, '#79c84a', 24, .4);
      hurt(); if (G.phase !== 'play') return;
    }
  }
}

// ---------------------------------------------------------------- prize minigames (rarity spots on the map)
// difficulty by rarity, index 1 common .. 5 legendary
const RG = {
  cups: { n: [0, 3, 3, 4, 5, 5], rounds: [0, 1, 2, 3, 3, 5], swaps: [0, 6, 7, 7, 8, 8], dur: [0, .5, .46, .44, .42, .38] },
  simon: { n: [0, 3, 3, 4, 5, 5], rounds: [0, 1, 2, 3, 3, 5], len0: [0, 3, 3, 3, 4, 4], flash: [0, .62, .56, .5, .46, .42], tries: [0, 2, 2, 2, 1, 1] },
  maze: { n: [0, 6, 7, 8, 9, 10], tries: [0, 3, 3, 2, 2, 2], time: [0, 30, 34, 38, 44, 50] },
};
const SIMON_COL = ['#d0482a', '#5aa878', '#5a86d8', '#d9ab4c', '#9a6ad0'];
// runes cut into the stones of the Simon trial
const RUNES = ['M-3 4L0-4 3 4M-1.8 1h3.6', 'M0-4.5v9M-3-1.5L0-4.5 3-1.5', 'M-3-4h6L-3 4h6', 'M-3 4V-4l3 3 3-3v8', 'M0-4.5L3.5 0 0 4.5-3.5 0z'];
const _rune = {}; const runePath = (i) => _rune[i] || (_rune[i] = new Path2D(RUNES[i % RUNES.length]));
const triesTxt = (n) => n === 1 ? tl('{0} try', n) : tl('{0} tries', n);
const CATCH_GAMES = {
  cups: { name: 'Shell Game', how: (C) => tl('Watch the cup that hides the prize, then touch that cup.') + (C.rounds > 1 ? ' ' + tl('Win <b>{0} rounds</b> in a row.', C.rounds) : '') },
  maze: { name: 'Narrow Maze', how: (C) => tl('Guide your heart to the prize before time runs out. Touching a wall sends you back (<b>{0}</b>).', triesTxt(C.tries)) },
  simon: { name: 'Simon Says', how: (C) => tl('Watch the dots light up, then touch them in the same order.') + (C.rounds > 1 ? ' ' + tl('<b>{0} rounds</b>, one dot longer each time.', C.rounds) : '') + ` <b>${triesTxt(C.tries)}</b>.` },
};
function catchInit(C) {
  const r = C.rar;
  if (C.game === 'cups') {
    const g = RG.cups, n = g.n[r], sp = Math.min(28, 84 / (n - 1)), slots = Array.from({ length: n }, (_, i) => 50 + (i - (n - 1) / 2) * sp);
    Object.assign(C, { n, k: Math.min(1, sp / 23), slots, cy: 46, cups: slots.map((x, i) => ({ x, y: 46, slot: i })), hide: randi(0, n - 1),
      round: 1, rounds: g.rounds[r], stage: 'show', st: 0, swaps: g.swaps[r], swapDur: g.dur[r], done: 0, sw: null, armed: false, pick: -1, lift: 1 });
    H.x = H.px = 50; H.y = H.py = 84;
  } else if (C.game === 'maze') {
    const n = RG.maze.n[r], cs = 100 / n, cells = [], walls = [], th = cs * .3; // thick walls keep the corridors narrow
    for (let i = 0; i < n * n; i++) cells.push({ e: true, s: true, v: false });
    const stack = [[0, n - 1]]; cells[(n - 1) * n].v = true;
    while (stack.length) { // depth-first maze
      const [x, y] = stack[stack.length - 1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy, dx, dy]).filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < n && ny < n && !cells[ny * n + nx].v);
      if (!nb.length) { stack.pop(); continue; }
      const [nx, ny, dx, dy] = pick(nb);
      if (dx === 1) cells[y * n + x].e = false; if (dx === -1) cells[y * n + nx].e = false; if (dy === 1) cells[y * n + x].s = false; if (dy === -1) cells[ny * n + x].s = false;
      cells[ny * n + nx].v = true; stack.push([nx, ny]);
    }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const c = cells[y * n + x];
      if (c.e && x < n - 1) walls.push({ x: (x + 1) * cs - th / 2, y: y * cs - th / 2, w: th, h: cs + th });
      if (c.s && y < n - 1) walls.push({ x: x * cs - th / 2, y: (y + 1) * cs - th / 2, w: cs + th, h: th });
    }
    walls.push({ x: -5, y: -5, w: 5 + th / 2, h: 110 }, { x: 100 - th / 2, y: -5, w: 5 + th / 2, h: 110 }, { x: -5, y: -5, w: 110, h: 5 + th / 2 }, { x: -5, y: 100 - th / 2, w: 110, h: 5 + th / 2 });
    // goal: the cell farthest from the start
    const dist = new Array(n * n).fill(-1), q = [(n - 1) * n]; dist[(n - 1) * n] = 0;
    while (q.length) { const i = q.shift(), x = i % n, y = Math.floor(i / n), c = cells[i];
      const go = (j) => { if (dist[j] < 0) { dist[j] = dist[i] + 1; q.push(j); } };
      if (!c.e) go(i + 1); if (!c.s) go(i + n); if (x > 0 && !cells[i - 1].e) go(i - 1); if (y > 0 && !cells[i - n].s) go(i - n); }
    const gi = dist.indexOf(Math.max(...dist));
    Object.assign(C, { n, cs, walls, gx: (gi % n + .5) * cs, gy: (Math.floor(gi / n) + .5) * cs, sx: cs / 2, sy: 100 - cs / 2, tries: RG.maze.tries[r], left: RG.maze.time[r], time: RG.maze.time[r], hitT: 0 });
    H.x = H.px = C.sx; H.y = H.py = C.sy;
  } else {
    const g = RG.simon, n = g.n[r], rad = n === 3 ? 26 : 30;
    const dots = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i / n * TAU; return { x: 50 + Math.cos(a) * rad, y: 52 + Math.sin(a) * rad, lit: 0 }; });
    const seq = [];
    for (let i = 0; i < g.len0[r] + g.rounds[r] - 1; i++) { let d; do { d = randi(0, n - 1); } while (seq.length && d === seq[seq.length - 1] && Math.random() < .7); seq.push(d); }
    Object.assign(C, { n, dots, seq, round: 1, rounds: g.rounds[r], len0: g.len0[r], flash: g.flash[r], tries: g.tries[r], stage: 'watch', st: -.5, idx: 0, armed: false, shown: -1 });
    H.x = H.px = 50; H.y = H.py = 52;
  }
}
const simonLen = (C) => C.len0 + C.round - 1;
function catchEnd(ok) {
  const C = R.critter; G.phase = ok ? 'caught' : 'fled'; G.endT = 0; G.done = false;
  if (ok) { Snd.caught(); setTimeout(() => Snd.jackpot(), 300); buzz([20, 40, 20]); burstParts(C.ax || 50, C.ay || 50, 44, RHEX[C.rar], 46, .9, 1.3); }
  else Snd.lose();
}
function catchUpdate(h) {
  const C = R.critter, hr = HIT_R * stats.hitMul;
  if (C.game === 'cups') {
    C.st += h;
    const k0 = C.k, inCup = (cp) => Math.abs(H.x - cp.x) < 8.5 * k0 && H.y > cp.y - 11 * k0 && H.y < cp.y + 6 * k0;
    if (C.stage === 'show') { C.lift = 1; if (C.st > (C.round === 1 ? 1.6 : 1.1)) { C.stage = 'drop'; C.st = 0; } }
    else if (C.stage === 'drop') { C.lift = 1 - clamp(C.st / .45, 0, 1); if (C.st > .6) { C.stage = 'shuffle'; C.st = 0; } }
    else if (C.stage === 'shuffle') {
      if (!C.sw) { const a = randi(0, C.n - 1); let b = randi(0, C.n - 2); if (b >= a) b++; C.sw = { a, b, t: 0, dur: C.swapDur * (1 - .22 * C.done / C.swaps) * (1 + .1 * (Math.abs(a - b) - 1)), up: Math.random() < .5 }; Snd.swap(); }
      const S = C.sw; S.t += h; const k = clamp(S.t / S.dur, 0, 1), e = k * k * (3 - 2 * k), arc = 9 * k0;
      for (const cp of C.cups) {
        if (cp.slot === S.a) { cp.x = lerp(C.slots[S.a], C.slots[S.b], e); cp.y = C.cy - Math.sin(k * Math.PI) * arc * (S.up ? 1 : -1); }
        else if (cp.slot === S.b) { cp.x = lerp(C.slots[S.b], C.slots[S.a], e); cp.y = C.cy + Math.sin(k * Math.PI) * arc * (S.up ? 1 : -1); }
      }
      if (k >= 1) { for (const cp of C.cups) { if (cp.slot === S.a) cp.slot = S.b; else if (cp.slot === S.b) cp.slot = S.a; cp.x = C.slots[cp.slot]; cp.y = C.cy; } C.sw = null; C.done++; if (C.done >= C.swaps) { C.stage = 'pick'; C.st = 0; C.armed = false; } }
    } else if (C.stage === 'pick') {
      if (!C.cups.some(inCup)) C.armed = true;
      const hit = C.armed ? C.cups.findIndex(inCup) : -1;
      if (hit >= 0) { C.pick = hit; C.stage = 'reveal'; C.st = 0; Snd.select(); }
    } else if (C.stage === 'reveal') {
      C.lift = clamp(C.st / .35, 0, 1);
      if (C.st > .9) {
        const cp = C.cups[C.hide]; C.ax = cp.x; C.ay = cp.y;
        if (C.pick !== C.hide) { catchEnd(false); return; }
        if (C.round >= C.rounds) { catchEnd(true); return; }
        C.round++; Snd.coin(C.round); pop(50, 18, `ROUND ${C.round} / ${C.rounds}`, '#47f0bd', true);
        C.stage = 'show'; C.st = 0; C.done = 0; C.pick = -1; C.lift = 1; C.swapDur *= .95;
      }
    }
    return;
  }
  if (C.game === 'maze') {
    C.left -= h; C.hitT = Math.max(0, C.hitT - h);
    if (C.hitT <= 0 && C.walls.some((wl) => segRectDist(H.px, H.py, H.x, H.y, wl) < hr)) {
      C.tries--; C.hitT = .8; Snd.wrong(); buzz([40, 30, 40]); G.shake = .5; burstParts(H.x, H.y, 14, '#ff4060', 30, .45);
      pop(H.x, H.y - 6, C.tries > 0 ? `${triesTxt(C.tries)} left` : 'OUT', '#ff4060', true);
      H.x = H.px = C.sx; H.y = H.py = C.sy; ptr.dx = ptr.dy = 0; regrab();
      if (C.tries <= 0) { catchEnd(false); return; }
    }
    if (Math.hypot(H.x - C.gx, H.y - C.gy) < C.cs * .38) { C.ax = C.gx; C.ay = C.gy; catchEnd(true); return; }
    if (C.left <= 0) catchEnd(false);
    return;
  }
  // simon says
  C.st += h;
  for (const d of C.dots) d.lit = Math.max(0, d.lit - h);
  if (C.stage === 'watch') {
    const L = simonLen(C), step = C.flash * 1.4, i = Math.floor(C.st / step);
    if (C.st >= 0 && i < L && C.shown !== i) { C.shown = i; const d = C.seq[i]; C.dots[d].lit = C.flash; Snd.note(d); }
    if (C.st >= L * step + .1) { C.stage = 'input'; C.st = 0; C.idx = 0; C.shown = -1; C.armed = false; Snd.go(); }
    return;
  }
  if (C.stage === 'good' || C.stage === 'bad') { if (C.st > (C.stage === 'good' ? .9 : 1.3)) { C.stage = 'watch'; C.st = -.2; C.shown = -1; } return; }
  const on = C.dots.findIndex((d) => Math.hypot(H.x - d.x, H.y - d.y) < 9.5);
  if (on < 0) { C.armed = true; return; }
  if (!C.armed) return;
  C.armed = false; C.dots[on].lit = .3;
  if (on === C.seq[C.idx]) {
    Snd.note(on); burstParts(C.dots[on].x, C.dots[on].y, 8, SIMON_COL[on], 22, .35); C.idx++;
    if (C.idx >= simonLen(C)) {
      if (C.round >= C.rounds) { C.ax = 50; C.ay = 52; catchEnd(true); return; }
      C.round++; C.stage = 'good'; C.st = 0; pop(50, 52, `ROUND ${C.round} / ${C.rounds}`, '#47f0bd', true); Snd.coin(C.round);
    }
  } else {
    C.tries--; Snd.wrong(); buzz([40, 30, 40]); G.shake = .5; burstParts(C.dots[on].x, C.dots[on].y, 14, '#ff4060', 30, .45);
    if (C.tries <= 0) { catchEnd(false); return; }
    pop(50, 52, `WRONG · ${triesTxt(C.tries)} left`, '#ff4060', true); C.stage = 'bad'; C.st = 0;
  }
}
function drawCatchTarget(c) {
  const C = R.critter, t = G.time, over = G.phase === 'caught' || G.phase === 'fled';
  if (C.game === 'cups') {
    const k0 = C.k, showGem = C.stage === 'show' || C.stage === 'drop' || C.stage === 'reveal' || over;
    if (showGem) { const cp = C.cups[C.hide], hop = G.phase === 'caught' ? Math.abs(Math.sin(G.endT * 9)) * 6 : 0; drawPrize(c, cp.x, cp.y - 1 - hop, 4.4 * k0, 0, t); }
    C.cups.forEach((cp, i) => {
      const up = (C.stage === 'reveal' || over) ? (i === C.pick || i === C.hide ? C.lift : 0) : C.lift;
      c.save(); c.translate(cp.x, cp.y - up * 13 * k0); c.scale(k0, k0);
      // an old bronze chalice turned upside down: foot and stem on top, the bowl over the prize
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 7 + up * 13, 8.5, 1.8, 0, 0, TAU); c.fill();
      const br = c.createLinearGradient(-8, 0, 8, 0); br.addColorStop(0, '#2a1c10'); br.addColorStop(.32, '#b08a44'); br.addColorStop(.55, '#6a4c24'); br.addColorStop(1, '#1e140a');
      c.lineJoin = 'round'; c.lineWidth = .5; c.strokeStyle = '#120c06';
      c.beginPath(); c.moveTo(-8, 6); c.bezierCurveTo(-8.5, -1, -6, -5.5, -2, -6.2); c.lineTo(2, -6.2); c.bezierCurveTo(6, -5.5, 8.5, -1, 8, 6); c.quadraticCurveTo(0, 7.6, -8, 6); c.closePath(); c.fillStyle = br; c.fill(); c.stroke();
      c.fillStyle = br; c.fillRect(-1.1, -10, 2.2, 4); c.strokeRect(-1.1, -10, 2.2, 4);
      c.beginPath(); c.ellipse(0, -10.4, 4.2, 1.3, 0, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(240,210,140,.55)'; c.lineWidth = .45; c.beginPath(); c.moveTo(-7.3, 3); c.quadraticCurveTo(0, 4.4, 7.3, 3); c.stroke();
      c.fillStyle = '#7a1010'; c.beginPath(); c.arc(0, -.5, 1.2, 0, TAU); c.fill(); // a garnet set in the bowl
      if (i === C.pick && C.stage === 'reveal') { c.strokeStyle = '#e8c66a'; c.lineWidth = .7; c.beginPath(); c.moveTo(-8.6, 6.4); c.bezierCurveTo(-9, -1.4, -6.4, -6, -2, -6.8); c.lineTo(2, -6.8); c.bezierCurveTo(6.4, -6, 9, -1.4, 8.6, 6.4); c.stroke(); }
      c.restore();
    });
    if (C.stage === 'pick') { c.fillStyle = 'rgba(232,214,170,.9)'; c.font = `600 4.4px ${SERIF}`; c.textAlign = 'center'; c.fillText(tl('Which cup?'), 50, 22); }
    return;
  }
  if (C.game === 'maze') {
    // a crypt: worn flagstones, stone walls, the light of your heart
    const tl0 = c.createRadialGradient(H.x, H.y, 2, H.x, H.y, 38); tl0.addColorStop(0, 'rgba(255,170,90,.16)'); tl0.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = tl0; c.fillRect(0, 0, 100, 100);
    c.fillStyle = 'rgba(232,214,170,.06)'; c.fillRect(C.sx - C.cs / 2, C.sy - C.cs / 2, C.cs, C.cs);
    const hitW = C.hitT > 0;
    for (const wl of C.walls) { const x0 = Math.max(0, wl.x), y0 = Math.max(0, wl.y), w0 = Math.min(100, wl.x + wl.w) - x0, h0 = Math.min(100, wl.y + wl.h) - y0;
      c.fillStyle = hitW ? '#6a1a16' : '#3e362e'; c.fillRect(x0, y0, w0, h0);
      c.fillStyle = hitW ? 'rgba(255,90,70,.45)' : 'rgba(200,180,150,.28)'; c.fillRect(x0, y0, w0, Math.min(h0, .45));
      c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(x0, y0 + h0 - Math.min(h0, .45), w0, Math.min(h0, .45)); }
    const hop = G.phase === 'caught' ? Math.abs(Math.sin(G.endT * 9)) * 3 : 0;
    drawPrize(c, C.gx, C.gy - hop, C.cs * .3, 0, t);
    return;
  }
  // simon: coloured dots around the middle
  const input = C.stage === 'input' && G.phase === 'play';
  C.dots.forEach((d, i) => {
    const col = SIMON_COL[i], lit = d.lit > 0 ? 1 : 0;
    // a runestone: grey stone, its rune burning in its colour when lit
    if (lit) { const g = c.createRadialGradient(d.x, d.y, 3, d.x, d.y, 17); g.addColorStop(0, col + '88'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.beginPath(); c.arc(d.x, d.y, 17, 0, TAU); c.fill(); }
    const sg = c.createRadialGradient(d.x - 3, d.y - 3.5, 1, d.x, d.y, 9.5); sg.addColorStop(0, lit ? '#8a8276' : '#5e5850'); sg.addColorStop(1, lit ? '#3a342e' : '#221e1a');
    c.fillStyle = sg; c.beginPath(); c.arc(d.x, d.y, 8.5 * (lit ? 1.06 : 1), 0, TAU); c.fill();
    c.lineWidth = .7; c.strokeStyle = lit ? col : '#0e0c0a'; c.stroke();
    c.save(); c.translate(d.x, d.y); c.scale(1.05, 1.05); c.lineCap = 'round'; c.lineJoin = 'round';
    c.lineWidth = 1.3; c.strokeStyle = lit ? col : shade(col, input ? -.35 : -.6); c.stroke(runePath(i));
    if (lit) { c.lineWidth = .5; c.strokeStyle = '#fff6e0'; c.stroke(runePath(i)); }
    c.restore();
  });
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 5px ${SERIF}`;
  const L = simonLen(C);
  if (G.phase === 'play') {
    c.fillStyle = 'rgba(244,234,213,.85)';
    if (C.stage === 'watch') c.fillText(tl('WATCH'), 50, 6.5);
    else if (input) { for (let i = 0; i < L; i++) { c.fillStyle = i < C.idx ? '#d9ab4c' : 'rgba(244,234,213,.25)'; c.beginPath(); c.arc(50 + (i - (L - 1) / 2) * 3.4, 6.5, 1.1, 0, TAU); c.fill(); } }
  }
  if (G.phase === 'caught') drawPrize(c, 50, 52 - Math.abs(Math.sin(G.endT * 9)) * 6, 6, 0, t);
}
// above the box: the prize, its rarity and the round counter
function drawCatchHeader(c) {
  const C = R.critter, top = bossA.top, bot = bossA.bottom - 30, cx = view.w / 2, cy = (top + bot) / 2 + 4;
  const s = Math.min(bossA.size * .42, (bot - top) * .3), hop = G.phase === 'caught' ? Math.abs(Math.sin(G.endT * 9)) * s * .3 : 0;
  if (G.phase !== 'fled') drawPrize(c, cx, cy - hop, s, 0, G.time);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `600 12px ${SERIF}`; c.fillStyle = '#d9ab4c';
  c.fillText(tl('A HIDDEN PRIZE'), cx, Math.min(bot - 2, cy + s * 1.35 + 8));
  if (C.rounds > 1) {
    const n = C.rounds, gap = 16, x0 = cx - (n - 1) * gap / 2, y = top + 12;
    for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x0 + i * gap, y, 5, 0, TAU); c.fillStyle = i < C.round - 1 || G.phase === 'caught' ? '#d9ab4c' : i === C.round - 1 ? '#f4ead5' : 'rgba(244,234,213,.2)'; c.fill(); }
  }
}

// ---------------------------------------------------------------- hit effects (cosmetic, screen pixels)
function hitFx(list, x, y, id, sc = 1) {
  const P = (o) => list.push(Object.assign({ x, y, t: 0, g: 0 }, o)), r = (a, b) => rand(a, b) * sc;
  const n = (k) => Math.round(k);
  switch (id) {
    case 'sparkle': for (let i = 0; i < n(16); i++) P({ vx: r(-240, 240), vy: r(-240, 120), g: 320 * sc, life: rand(.3, .6), col: pick(['#fff', '#ffe9a0', '#ffd24a']), sz: r(1.4, 2.8), k: 'sq' }); break;
    case 'confetti': for (let i = 0; i < 22; i++) P({ vx: r(-210, 210), vy: r(-280, -60), g: 280 * sc, life: rand(.7, 1.1), col: pick(['#ff4060', '#47f0bd', '#4cc3ff', '#ffc23d', '#c07aff']), sz: r(2.5, 4), k: 'rect', spin: rand(-12, 12) }); break;
    case 'bubbles': for (let i = 0; i < 12; i++) P({ vx: r(-70, 70), vy: r(-140, -40), g: -30 * sc, life: rand(.7, 1.1), col: '#bfe8ff', sz: r(2.5, 6.5), k: 'ring' }); break;
    case 'petals': for (let i = 0; i < 14; i++) P({ vx: r(-170, 170), vy: r(-170, 30), g: 90 * sc, life: rand(.8, 1.2), col: pick(['#ffb3d0', '#ff7aa8', '#fff0f5']), sz: r(3, 5), k: 'petal', spin: rand(-6, 6) }); break;
    case 'flame': for (let i = 0; i < 22; i++) P({ vx: r(-120, 120), vy: r(-260, -40), g: -80 * sc, life: rand(.35, .6), col: pick(['#ff7a2a', '#ffd24a', '#ff4a1a']), sz: r(2.5, 5.5), fade: true }); break;
    case 'ink': P({ vx: 0, vy: 0, life: .45, col: '#2a1440', sz: 16 * sc, k: 'splat' });
      for (let i = 0; i < 12; i++) P({ vx: r(-250, 250), vy: r(-250, 200), g: 220 * sc, life: rand(.4, .75), col: pick(['#1a0a2a', '#3a1a5a', '#5a2a8a']), sz: r(2.5, 6) }); break;
    case 'stardust': for (let i = 0; i < 18; i++) P({ vx: r(-210, 210), vy: r(-210, 210), g: 40 * sc, life: rand(.6, 1), col: pick(['#c07aff', '#4cc3ff', '#47f0bd', '#ffc23d']), sz: r(3, 5.5), k: 'star', spin: rand(-5, 5) }); break;
    case 'shards': for (let i = 0; i < 14; i++) P({ vx: r(-270, 270), vy: r(-270, 80), g: 440 * sc, life: rand(.5, .85), col: pick(['#e0f4ff', '#bfe8ff', '#ffffff']), sz: r(3.5, 7), k: 'shard', spin: rand(-14, 14) }); break;
    case 'thunder': P({ vx: 0, vy: 0, life: .28, col: '#e8f6ff', sz: 3 * sc, k: 'bolt', seed: Math.random() * 99 });
      for (let i = 0; i < 12; i++) P({ vx: r(-230, 230), vy: r(-200, 150), g: 200 * sc, life: rand(.25, .5), col: pick(['#bfe8ff', '#ffffff', '#7fd4ff']), sz: r(1.5, 3), k: 'sq' }); break;
    case 'nova': P({ vx: 0, vy: 0, life: .55, col: '#fff', sz: 6 * sc, k: 'nova' }); P({ vx: 0, vy: 0, life: .4, col: '#fff', sz: 3 * sc, k: 'nova', hue: 180 });
      for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; P({ vx: Math.cos(a) * 230 * sc, vy: Math.sin(a) * 230 * sc, life: .6, col: `hsl(${i * 20},95%,65%)`, sz: r(2.5, 4), k: 'star', spin: 6 }); } break;
    default: for (let i = 0; i < 9; i++) P({ vx: r(-180, 180), vy: r(-180, 90), g: 200 * sc, life: rand(.3, .5), col: pick(['#ffe27a', '#fff']), sz: r(1.5, 2.5), k: 'sq' });
  }
}
function drawSP(c, list) {
  for (const p of list) {
    const k = clamp(1 - p.t / p.life, 0, 1); c.globalAlpha = k * (p.fade ? .8 : 1);
    c.fillStyle = p.col; c.strokeStyle = p.col;
    const s = p.sz * (p.fade ? 1 + p.t : 1), rot = (p.spin || 0) * p.t;
    switch (p.k) {
      case 'sq': c.fillRect(p.x - s / 2, p.y - s / 2, s, s); break;
      case 'rect': c.save(); c.translate(p.x, p.y); c.rotate(rot); c.scale(1, Math.cos(p.t * 9)); c.fillRect(-s / 2, -s * .3, s, s * .6); c.restore(); break;
      case 'ring': c.lineWidth = 1.3; c.beginPath(); c.arc(p.x, p.y, s, 0, TAU); c.stroke(); break;
      case 'petal': c.save(); c.translate(p.x, p.y); c.rotate(rot); c.beginPath(); c.ellipse(0, 0, s, s * .45, 0, 0, TAU); c.fill(); c.restore(); break;
      case 'star': c.save(); c.translate(p.x, p.y); c.rotate(rot); c.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? s * .35 : s, a = i / 8 * TAU; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.restore(); break;
      case 'shard': c.save(); c.translate(p.x, p.y); c.rotate(rot); c.beginPath(); c.moveTo(0, -s); c.lineTo(s * .45, s * .5); c.lineTo(-s * .3, s * .35); c.closePath(); c.fill(); c.globalAlpha *= .6; c.strokeStyle = '#ffffff'; c.lineWidth = .8; c.stroke(); c.restore(); break;
      case 'ash': { c.save(); c.translate(p.x, p.y); c.rotate(rot); c.scale(1, .35 + .65 * Math.abs(Math.sin(p.t * 4 + p.ph))); c.beginPath(); c.moveTo(-s, -s * .2); c.lineTo(-s * .2, -s * .7); c.lineTo(s * .9, -s * .3); c.lineTo(s * .6, s * .5); c.lineTo(-s * .5, s * .6); c.closePath(); c.fill(); if (p.ember) { c.globalAlpha *= .9; c.strokeStyle = p.ember; c.lineWidth = .7; c.stroke(); } c.restore(); break; }
      case 'splat': c.beginPath(); c.arc(p.x, p.y, s * (1 + p.t * 2.5), 0, TAU); c.fill(); break;
      case 'bolt': { c.lineWidth = s; c.lineJoin = 'round'; c.beginPath(); let x = p.x, y = p.y - 220 * (s / 3); c.moveTo(x, y);
        for (let i = 1; i <= 7; i++) { y = lerp(p.y - 220 * (s / 3), p.y, i / 7); x = p.x + (i < 7 ? Math.sin(p.seed + i * 2.7) * 14 * (s / 3) : 0); c.lineTo(x, y); } c.stroke();
        c.globalAlpha = k * .35; c.lineWidth = s * 4; c.stroke(); break; }
      case 'nova': c.lineWidth = s * (1 - p.t / p.life) + .5; c.strokeStyle = `hsl(${((p.hue || 0) + p.t * 600) % 360},95%,70%)`; c.beginPath(); c.arc(p.x, p.y, 6 + p.t * 260 * (s / 6), 0, TAU); c.stroke(); break;
      default: c.beginPath(); c.arc(p.x, p.y, s, 0, TAU); c.fill();
    }
  }
  c.globalAlpha = 1;
}
function fxPreview(cvs, id) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), S = cvs.getBoundingClientRect().width || 52;
  cvs.width = S * dpr; cvs.height = S * dpr; const c = cvs.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = c.createRadialGradient(S / 2, S / 2, 2, S / 2, S / 2, S / 2); g.addColorStop(0, 'rgba(244,234,213,.14)'); g.addColorStop(1, 'rgba(244,234,213,0)'); c.fillStyle = g; c.fillRect(0, 0, S, S);
  const L = []; hitFx(L, S / 2, S / 2, id, S / 80);
  for (const p of L) { const t = Math.min(.15, p.life * .35); p.t = t; p.x += p.vx * t; p.y += p.vy * t + .5 * (p.g || 0) * t * t; }
  drawSP(c, L);
  c.save(); c.translate(S / 2 - 7, S * .58 - 9); c.rotate(-.6); c.scale(.55, .55); c.translate(-12, -12); c.restore();
}
// the Wheel of Death: a golden ship's wheel
function drawShipWheel(c, x, y, R, ang) {
  c.save(); c.translate(x, y); c.rotate(ang);
  const ball = (bx, by, r) => { const g = c.createRadialGradient(bx - r * .35, by - r * .4, r * .1, bx, by, r); g.addColorStop(0, '#fff6c8'); g.addColorStop(.45, '#e8b84a'); g.addColorStop(1, '#8a5a12'); c.fillStyle = g; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fill(); c.lineWidth = Math.max(1, R * .03); c.strokeStyle = '#5a3a08'; c.stroke(); };
  c.lineCap = 'butt';
  for (const [col, lw] of [['#5a3a08', R * .13], ['#e2b04a', R * .075]]) {
    c.strokeStyle = col; c.lineWidth = lw;
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R * .76, Math.sin(a) * R * .76); c.stroke(); }
    c.lineWidth = lw * 1.45; c.beginPath(); c.arc(0, 0, R * .56, 0, TAU); c.stroke();
  }
  c.strokeStyle = 'rgba(255,246,200,.5)'; c.lineWidth = R * .025; c.beginPath(); c.arc(0, 0, R * .53, Math.PI * 1.1, Math.PI * 1.6); c.stroke();
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ball(Math.cos(a) * R * .86, Math.sin(a) * R * .86, R * .14); }
  ball(0, 0, R * .17);
  c.restore();
}

// ---------------------------------------------------------------- Special Techniques
const WHEEL_AT = [30, 70, 120]; // spins after 30 s, then 40 s and 50 s later
function techInit() {
  const id = unlocks.tech; if (!id || !TECHS[id] || !unlocks.techs.includes(id)) return null;
  return { id, spinT: 0, spins: 0, ang: 0, res: ['seven', 'cherry', 'star'], win: false };
}
function techHit() { // a sword landed on the boss
  const T = R.tech; if (!T || !R.boss || G.phase !== 'play') return;
  if (T.id === 'arrow' && !R.arrowOut) {
    run.arrowHits = Math.min(10, (run.arrowHits || 0) + 1);
    if (run.arrowHits >= 10) spawnArrow();
  } else if (T.id === 'jackpot' && T.spinT <= 0 && !(R.gold > 0)) {
    run.jackHits = (run.jackHits || 0) + 1;
    if (run.jackHits >= 5) {
      run.jackHits = 0; T.spinT = 1.6; T.win = Math.random() < .25; Snd.spin();
      const sy = ['seven', 'cherry', 'star', 'coin'];
      if (T.win) T.res = ['seven', 'seven', 'seven']; else { let r; do { r = [pick(sy), pick(sy), pick(sy)]; } while (r[0] === r[1] && r[1] === r[2]); T.res = r; }
    }
  }
}
function spawnArrow() {
  R.arrowOut = true; W.swords.push({ x: 50, y: 50, t: 0, life: 1e9, kind: 'arrow' });
  Snd.flame(); hintOnce('arrow', tl('The <b>Flame Arrow</b> is ready! Grab it in the middle of the box.'), 3.4);
}
function startGold() {
  R.gold = 30; R.goldN = 0; R.goldPay = 0; G.flash = Math.max(G.flash, .5); Snd.jackpot(); buzz([30, 40, 30, 40, 80]);
  pop(50, 40, tl('JACKPOT!'), '#ffc23d', true); hintOnce('gold', tl('Everything turned to <b>gold</b>! Run into it for souls. Nothing can hurt you.'), 3.4);
}
function goldBullet(x, y) {
  R.goldN++; burstParts(x, y, 4, '#ffc23d', 20, .35);
  if (R.goldN % 4 === 0 && R.goldPay < 20) { const v = Math.max(5, Math.round(soulsFor(run.world, R.cfg.k || 1, run.journey || 1) / 40)); run.souls += v; R.goldPay++; pop(x, y - 4, '+' + v, '#d9ab4c'); Snd.souls(R.goldPay); }
}
function techUpdate(h) {
  const T = R.tech;
  if (R.gold > 0) { R.gold -= h; if (R.gold <= 0) pop(H.x, H.y - 7, tl('GOLD RUSH OVER'), '#d9ab4c'); }
  if (!T) return;
  if (T.id === 'wheel') {
    if (T.spinT > 0) {
      T.spinT -= h; T.ang += h * 16 * (T.spinT / 1.8 + .04);
      if (T.spinT <= 0) {
        T.spins++; Snd.gong(); G.shake = Math.max(G.shake, .6); buzz([30, 30, 60]);
        const ba = bossArena();
        if (T.spins >= 3) { G.flash = 1; G.bolt = .5; Snd.thunder(); pop(ba.x, ba.y - 10, tl('WHEEL OF DEATH'), '#ffe27a', true); bossHit(R.boss.hp + 1, '#ffe27a'); return; }
        pop(ba.x, ba.y - 6, `THE WHEEL TURNS · ${T.spins} / 3`, '#ffe27a', true);
      }
    } else { T.ang += h * .25; if (T.spins < 3 && R.t >= WHEEL_AT[T.spins]) { T.spinT = 1.8; Snd.spin(); } }
  } else if (T.id === 'jackpot' && T.spinT > 0) {
    T.spinT -= h; if (T.spinT <= 0) { if (T.win) startGold(); else Snd.deny(); }
  }
}
// the arrow, drawn pointing up (-y) around the origin; fk = how much it burns (0..1)
function drawArrowShape(c, L, fk, t) {
  const w = L * .036, head = -L * .5, wrap = -L * .3;
  if (fk > 0) { // flames licking back from the wrap
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) {
      const p = i / 9, fl = .55 + .45 * Math.sin(t * 14 + i * 1.7), ln = L * (.12 + .2 * fk) * fl * (1 - p * .4), sw = w * (2.4 + 1.6 * fk) * (1 - p * .5);
      const bx = Math.sin(t * 9 + i * 2.3) * w * .8, by = wrap + w * 1.5 + p * L * .06;
      const g = c.createLinearGradient(0, by, 0, by + ln); g.addColorStop(0, `rgba(255,${Math.round(200 + 40 * fl)},120,${(.55 * fk).toFixed(3)})`); g.addColorStop(.5, `rgba(255,110,30,${(.4 * fk).toFixed(3)})`); g.addColorStop(1, 'rgba(160,30,10,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(bx - sw / 2, by); c.quadraticCurveTo(bx - sw * .4, by + ln * .6, bx + Math.sin(t * 7 + i) * sw * .5, by + ln); c.quadraticCurveTo(bx + sw * .4, by + ln * .6, bx + sw / 2, by); c.closePath(); c.fill();
    }
    const glow = c.createRadialGradient(0, wrap, 0, 0, wrap, L * .22); glow.addColorStop(0, `rgba(255,170,60,${(.45 * fk).toFixed(3)})`); glow.addColorStop(1, 'rgba(255,90,20,0)');
    c.fillStyle = glow; c.beginPath(); c.arc(0, wrap, L * .22, 0, TAU); c.fill();
    c.restore();
  }
  c.lineJoin = 'round'; c.lineCap = 'round';
  const shaft = c.createLinearGradient(-w / 2, 0, w / 2, 0); shaft.addColorStop(0, '#2a1c12'); shaft.addColorStop(.45, '#6a4a30'); shaft.addColorStop(1, '#1c120c');
  c.fillStyle = shaft; c.fillRect(-w / 2, -L * .34, w, L * .8); c.strokeStyle = 'rgba(0,0,0,.85)'; c.lineWidth = Math.max(.25, L * .012); c.strokeRect(-w / 2, -L * .34, w, L * .8);
  c.strokeStyle = 'rgba(255,220,170,.12)'; c.lineWidth = w * .18; c.beginPath(); c.moveTo(-w * .15, -L * .3); c.lineTo(-w * .1, L * .4); c.stroke(); // grain
  // the pitch-soaked wrap
  for (let k = 0; k < 4; k++) { const yy = wrap - w * .6 + k * w * .9; c.fillStyle = k % 2 ? '#1a120e' : '#2e2018'; c.fillRect(-w * .95, yy, w * 1.9, w * .75); }
  if (fk >= 1) { c.fillStyle = `rgba(255,140,40,${(.5 + .3 * Math.sin(t * 20)).toFixed(3)})`; c.fillRect(-w * .95, wrap - w * .6, w * 1.9, w * 3.4); }
  // the iron broadhead, bevelled
  const hg = c.createLinearGradient(-w * 3, 0, w * 3, 0); hg.addColorStop(0, '#3a3836'); hg.addColorStop(.48, '#d8d4cc'); hg.addColorStop(.52, '#8a8680'); hg.addColorStop(1, '#2a2826');
  c.fillStyle = hg; c.beginPath(); c.moveTo(0, head); c.lineTo(w * 2.7, -L * .37); c.lineTo(w * 1.2, -L * .35); c.lineTo(w * .6, -L * .32); c.lineTo(-w * .6, -L * .32); c.lineTo(-w * 1.2, -L * .35); c.lineTo(-w * 2.7, -L * .37); c.closePath(); c.fill();
  c.strokeStyle = '#0c0a08'; c.lineWidth = Math.max(.25, L * .012); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = Math.max(.15, L * .006); c.beginPath(); c.moveTo(0, head + w); c.lineTo(0, -L * .34); c.stroke();
  // black fletching, three vanes
  for (const sg of [-1, 1]) { c.fillStyle = '#16100e'; c.beginPath(); c.moveTo(sg * w * .4, L * .27); c.quadraticCurveTo(sg * w * 3.4, L * .3, sg * w * 3, L * .44); c.lineTo(sg * w * .4, L * .41); c.closePath(); c.fill(); c.strokeStyle = 'rgba(160,140,120,.35)'; c.lineWidth = Math.max(.15, L * .006); c.beginPath(); c.moveTo(sg * w * .5, L * .3); c.lineTo(sg * w * 2.6, L * .42); c.stroke(); }
  c.fillStyle = '#5a1a14'; c.fillRect(-w * .55, L * .25, w * 1.1, L * .2);
}
function startArrowCine(x, y) {
  G.phase = 'cine'; G.cine = { t: 0, x: box.x + x * box.u, y: box.y + y * box.u, hit: false };
  run.arrowHits = 0; R.arrowOut = false; Snd.flame(); Snd.zapcharge(); buzz([20, 30, 20]);
}
function cineUpdate(rdt) {
  const C = G.cine; C.t += rdt;
  if (C.t > .9 && C.t - rdt <= .9) { Snd.flame(); G.shake = .3; }
  if (C.t > 1.3 && C.t - rdt <= 1.3) Snd.burst();
  if (C.t >= 1.55 && !C.hit) {
    C.hit = true; G.phase = 'play';
    const B = R.boss, dmg = Math.max(1, B.hp * .5);
    G.flash = .8; G.shake = 1.3; Snd.thunder(); buzz([60, 30, 120]);
    for (let i = 0; i < 40; i++) SP.push({ x: bossA.cx, y: bossA.cy, vx: rand(-260, 260), vy: rand(-260, 160), g: 240, t: 0, life: rand(.5, 1), col: pick(['#ffd24a', '#ff7a2a', '#ff4060', '#fff']), sz: rand(2, 5) });
    R.hitBy = 'arrow'; Snd.fx('arrow', .9); bossHit(dmg, '#ff7a2a'); const ba = bossArena(); pop(ba.x, ba.y - 12, tl('FLAME ARROW!'), '#ff7a2a', true);
    if (G.phase !== 'play') { G.cine = null; return; }
    G.phase = 'cine';
  }
  if (C.t >= 2) { G.phase = 'play'; G.cine = null; regrab(); if (!ptr.down) pauseGame(); }
}
function drawArrowCine(c) {
  const C = G.cine; if (!C) return;
  const t = C.t, cx = view.w / 2, cy = box.y + box.s * .55, tx = bossA.cx, ty = bossA.cy;
  c.fillStyle = `rgba(6,3,10,${Math.min(.62, t * 1.6).toFixed(3)})`; c.fillRect(0, 0, view.w, view.h);
  const up = Math.atan2(ty - (cy + 40), tx - cx) + Math.PI / 2;
  let x, y, s, ang = up, alpha = 1;
  if (t < .9) { const k = 1 - Math.pow(1 - t / .9, 3); x = lerp(C.x, cx, k); y = lerp(C.y, cy, k); s = lerp(.2, 1, k); ang = lerp(-.8, up, k) + (1 - k) * Math.sin(t * 20) * .2; }
  else if (t < 1.3) { const k = (t - .9) / .4; x = cx + rand(-1, 1) * 4 * k; y = cy + 40 * k * k; s = 1 + .06 * k; }
  else if (t < 1.55) { const k = Math.pow((t - 1.3) / .25, 2); x = lerp(cx, tx, k); y = lerp(cy + 40, ty, k); s = 1 - .5 * k; }
  else { x = tx; y = ty; s = .5; alpha = Math.max(0, 1 - (t - 1.55) / .15); }
  const L = Math.min(view.w * .62, box.s * .8) * s;
  if (alpha > 0) {
    c.save(); c.globalAlpha = alpha; c.translate(x, y); c.rotate(ang);
    c.scale(.6 + .4 * Math.abs(Math.cos(t * 6)), 1); // turning in 3D around its own axis
    if (t >= 1.3 && t < 1.55) { c.globalAlpha = alpha * .35; c.fillStyle = '#ffb347'; c.fillRect(-L * .05, 0, L * .1, L * 1.2); c.globalAlpha = alpha; }
    drawArrowShape(c, L, 1, G.time); c.restore();
  }
  if (t >= 1.55) { const k = (t - 1.55) / .45; c.fillStyle = `rgba(255,150,50,${((1 - k) * .7).toFixed(3)})`; c.beginPath(); c.arc(tx, ty, bossA.size * (.4 + 2.2 * k), 0, TAU); c.fill(); }
  if (t < 1.3) { c.globalAlpha = Math.min(1, t * 3); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 24px ${MONO}`; c.lineWidth = 5; c.strokeStyle = '#0a0712'; c.strokeText(tl('FLAME ARROW'), cx, box.y + 28); c.fillStyle = '#ffb347'; c.fillText(tl('FLAME ARROW'), cx, box.y + 28); c.globalAlpha = 1; }
}
// the technique's gadget, left of the thumb square
function drawTech(c) {
  const T = R && R.tech; if (!T || !['ready', 'paused', 'play', 'cine'].includes(G.phase)) return;
  const sw = pad.sx - 8; if (sw < 34) return;
  const x = pad.sx / 2 + 2, y = pad.sy + pad.s * .45, S = Math.min(sw - 6, 86), t = G.time;
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  let label = '', sub = '';
  if (T.id === 'wheel') {
    const r = S * .46; drawShipWheel(c, x, y, r, T.ang);
    c.fillStyle = '#f4ead5'; c.beginPath(); c.moveTo(x, y - r + 4); c.lineTo(x - 6, y - r - 7); c.lineTo(x + 6, y - r - 7); c.closePath(); c.fill();
    for (let i = 0; i < 3; i++) { c.fillStyle = i < T.spins ? '#ff4060' : 'rgba(244,234,213,.25)'; c.beginPath(); c.arc(x + (i - 1) * 12, y + r + 10, 4, 0, TAU); c.fill(); }
    const next = T.spins < 3 ? Math.max(0, WHEEL_AT[T.spins] - R.t) : 0;
    label = tl('WHEEL'); sub = T.spinT > 0 ? tl('SPINNING') : T.spins >= 3 ? tl('DONE') : `${Math.floor(next / 60)}:${String(Math.floor(next % 60)).padStart(2, '0')}`;
  } else if (T.id === 'arrow') {
    const hits = run.arrowHits || 0, fk = hits / 10, ready = R.arrowOut;
    c.save(); c.translate(x + (ready ? rand(-1.5, 1.5) : 0), y + (ready ? rand(-1.5, 1.5) : 0)); c.rotate(.5);
    drawArrowShape(c, S * .95, ready ? 1 : fk * .85, t); c.restore();
    label = tl('ARROW'); sub = ready ? tl('GRAB IT!') : `${hits} / 10`;
  } else {
    const w = S, h = S * .62, x0 = x - w / 2, y0 = y - h / 2, gold = R.gold > 0;
    c.fillStyle = gold ? '#ffc23d' : '#a8243c'; c.strokeStyle = '#0a0712'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x0, y0, w, h, 8); c.fill(); c.stroke();
    const rw = (w - 14) / 3;
    for (let i = 0; i < 3; i++) {
      const rx = x0 + 5 + i * (rw + 2), ry = y0 + 6, rh = h - 12;
      c.fillStyle = '#f4ead5'; c.beginPath(); c.roundRect(rx, ry, rw, rh, 3); c.fill();
      const spinning = T.spinT > (2 - i) * .45 - .3, sym = spinning ? ['seven', 'cherry', 'star', 'coin'][Math.floor(t * 18 + i * 3) % 4] : T.res[i];
      c.save(); c.translate(rx + rw / 2, ry + rh / 2 + (spinning ? Math.sin(t * 60 + i) * 2 : 0)); const sc = Math.min(rw, rh) * .8 / 24; c.scale(sc, sc); c.translate(-12, -12);
      c.lineWidth = 2.6; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = sym === 'seven' ? '#ff4060' : sym === 'cherry' ? '#c0204a' : sym === 'coin' ? '#c78a12' : '#3a8a4a';
      c.stroke(glyph(sym)); c.restore();
    }
    label = tl('SLOTS'); sub = gold ? `GOLD ${Math.ceil(R.gold)}s` : T.spinT > 0 ? tl('SPINNING') : `${run.jackHits || 0} / 5`;
  }
  c.font = '900 10px system-ui,sans-serif'; c.fillStyle = TECHS[T.id].col; c.fillText(label, x, pad.sy + 4);
  c.font = `800 12px ${MONO}`; c.fillStyle = '#f4ead5'; c.fillText(sub, x, Math.min(view.h - 10, pad.sy + pad.s - 4));
  c.restore();
}
// ---------------------------------------------------------------- level setup
function fightMusic() {
  if (!R || !R.cfg) return;
  Snd.setArea(run.world - 1);
  const B = R.boss && R.boss.def;
  if (B && (B.king != null || B.secret)) { Snd.setKing(B.secret ? 14 : B.king); Snd.setMusic('king'); } else Snd.setMusic('boss');
}
function startLevel(cfg) {
  closeModal(); refreshStats(); mapView.active = false; pausebar.classList.remove('on');
  const bossDef = cfg.boss ? BOSSES[cfg.boss] : null;
  R = { mode: cfg.mode, cfg, d: cfg.d, t: 0, grazes: 0, kills: 0, flawless: true, hitN: 0, fxN: 0, rotT: 0, rotTick: 0,
    gapK: cfg.gapK || 1, haz: (cfg.haz || []).filter((k) => HAZARDS[k]), halt: false, vol: 0, breathT: 0, stand: null, standDone: false,
    rngM: mulberry(strSeed((cfg.boss || '') + ':' + (run.journey || 1))), rngS: mulberry(strSeed((cfg.boss || '') + ':side:' + (run.journey || 1))), hazIv: cfg.hazIv || 9, hazT: 5, dmg: cfg.dmg || 60,
    shield: stats.blocks || 0, laserLock: false, debuff: cfg.debuff || null, fp: stats.maxFP, empower: 0, stunT: 0, slowT: 0, bloomT: 0, eclipseT: 0,
    spells: (run.eq.spells || []).filter((id) => SPELLS[id] && !spellLacks(id, run.stats).length).slice(0, stats.slots).map((id, i) => ({ id, cd: 3.5 + i * 2.5 })),
    speedK: stats.speedMul * (cfg.debuff === 'haste' ? 1.2 : 1) * 1.12 * (cfg.spd || 1), rest: cfg.rest || 1, tailT: 0, blood: [], tide: 0, grief: false, stillT: 0, p2: false, wardBack: false,
    main: { p: null, gap: .4 }, side: bossDef && (bossDef.side || cfg.side) ? { p: null, gap: 2.4 } : null,
    sched: [], lastType: null, lastSafe: null, n: 0, hadLaser: false, dark: false,
    pool: bossDef ? bossDef.pool : [], swordT: 2.2,
    boss: bossDef ? { id: cfg.boss, def: bossDef, hp: cfg.hp, max: cfg.hp, lag: cfg.hp, hurtT: 0, tintT: 0, shakeT: 0, attackT: 0, blinkT: 0, nextBlink: 2, burnT: 0, burnAcc: 0, burnDps: 0, shockT: 0, freezeT: 0, freezeHits: 0 } : null,
    tech: cfg.mode === 'boss' ? techInit() : null, gold: 0, arrowOut: false,
    critter: cfg.mode === 'catch' ? { rar: cfg.rar || 1, game: cfg.game || pick(Object.keys(CATCH_GAMES)) } : null };
  for (const k of ['bullets', 'lasers', 'marks', 'parts', 'pops', 'swords', 'flying', 'minions', 'trail', 'haz', 'garg', 'threads', 'bolts']) W[k].length = 0;
  H.x = H.px = 50; H.y = H.py = 62; H.inv = 0; H.vx = H.vy = 0; ptr.dx = ptr.dy = 0; ptr.holdT = 0;
  if (R.critter) catchInit(R.critter);
  if (R.boss) { for (const cat of new Set([FX_CAT[stats.weapon.fx] || 'blast', ...R.spells.map((s) => SCHOOL_CAT[SPELLS[s.id].school])])) for (const s of hitSheets(cat)) artImg(s);
    R.best = !run.rush && run.best && run.best[cfg.boss] != null ? run.best[cfg.boss] : null; R.hfx = []; R.sfx = {}; }
  if (R.tech && R.tech.id === 'arrow' && (run.arrowHits || 0) >= 10) spawnArrow();
  G.cine = null; G.hpLag = run.hp;
  G.say = null; SP.length = 0; G.longDeath = false;
  G.phase = 'ready'; G.showArena = true; G.shake = 0; G.flash = 0; G.hitstop = 0; G.ramp = 0; G.goT = 0; G.hint = ''; G.hintT = 0; G.done = false;
  G.bgDim = .45; G.bgTint = hexRGB(WORLDS[run.world - 1].tint);
  scr.innerHTML = ''; scr.style.pointerEvents = 'none';
  hudCache = {}; hud.classList.add('on'); hud.classList.toggle('catch', !!R.critter); hud.classList.toggle('boss', !!R.boss); setArenaBg(cfg);
  if (R.boss) Snd.fx('fog', .6);
  updateHUD();
  if (R.boss) { G.phase = 'intro'; fightIntro(); }
  if (R.critter) { Snd.setArea(run.world - 1); Snd.setMusic('play'); } else fightMusic();
}
function beginPlay(resume) {
  G.phase = 'play';
  if (resume) { G.ramp = .45; if (R.critter) Snd.setMusic('play'); else fightMusic(); pausebar.classList.remove('on'); }
  else { G.banner = ''; G.goT = .9; Snd.go(); buzz(12); R.sayT = .8; }
}
function pauseGame() {
  if (G.phase !== 'play') return;
  G.phase = 'paused'; Snd.setMusic('pause'); pausebar.classList.add('on');
}
// a hit lands on the heart: the foe's damage for this fight, unless a ward blocks it
function hurt() {
  if (H.inv > 0 || G.phase !== 'play' || R.gold > 0) return false;
  if (DBG.god) { H.inv = .6; pop(H.x, H.y - 6, 'GOD', '#d9ab4c'); return false; }
  if (R.shield > 0) {
    R.shield--; H.inv = 1; Snd.block(); buzz(25); burstParts(H.x, H.y, 18, '#ffd98a', 34, .5); pop(H.x, H.y - 6, tl('BLOCKED'), '#ffd98a');
    const sab = stats.shield && stats.shield.ab;
    if (sab === 'parry') spellCharge(1); // v62: a block charges every spell like a hit
    else if (sab === 'mend') { const v = Math.round(HEAL_REF * .06); heal(v); pop(H.x, H.y + 6, heartTxt(v), '#ffd98a'); }
    else if (sab === 'ward' && !R.wardBack) { R.wardBack = true; R.shield++; }
    G.shake = Math.max(G.shake, .45); return false;
  }
  if (R.mode === 'catch') return false;
  const dmg = R.dmg; // v45: one heart, always
  run.hp = Math.max(0, run.hp - dmg); R.flawless = false; run.st.hits++; if (stats.weapon.ab === 'grief') R.grief = true; R.tide = 0;
  pop(H.x, H.y - 6, heartTxt(dmg, '-'), '#e04848');
  if (Math.random() < .6) setTimeout(() => bossSay('hit'), 250);
  H.inv = stats.iframes; G.hitstop = .12; G.shake = 1; G.flash = 1;
  Snd.hit(); buzz([60, 40, 60]); burstParts(H.x, H.y, 22, '#c0182a', 40, .55, 1.2);
  if (run.hp <= 0) { die(); return true; }
  saveRun();
  return true;
}
// v36: a shot hurts where it is drawn. Long ones (arrows, phantom blades, shards) hit along their length, the rest by
// the size of their solid core (the glow around a shot never hurts).
const SHOT_CAP = { arrow: [-4.2, 2.4, .55], phantom: [-4, 4.4, .85] }; // along the flight: [back, front, half width]
const SHOT_K = { spark: .85, eye: .9 };
function shotDist(b) {
  if (b.rect) return segRectDist(H.px, H.py, H.x, H.y, b);
  let cap = SHOT_CAP[b.shape];
  if (b.shape === 'shard' || b.shape === 'glass') cap = [-1.3 * b.r, 2.1 * b.r, b.r * .62];
  if (!cap) return segPointDist(H.px, H.py, H.x, H.y, b.x, b.y) - b.r * (SHOT_K[b.shape] || 1);
  const a = b.shape === 'glass' ? G.time * 6 + b.x : Math.atan2(b.vy, b.vx), ux = Math.cos(a), uy = Math.sin(a);
  return segPointDist(b.x + ux * cap[0], b.y + uy * cap[0], b.x + ux * cap[1], b.y + uy * cap[1], H.x, H.y) - cap[2];
}
function graze(b) {
  R.grazes++; run.st.grazes++;
  G.chain = (R.t - G.lastGraze < .7) ? G.chain + 1 : 0; G.lastGraze = R.t;
  Snd.graze(G.chain);
  const gx = b.rect ? clamp(H.x, b.x, b.x + b.w) : b.x, gy = b.rect ? clamp(H.y, b.y, b.y + b.h) : b.y;
  burstParts((gx + H.x) / 2, (gy + H.y) / 2, 4, '#ffd9a0', 22, .35, .8);
}

function simStep(h) {
  R.t += h; H.inv = Math.max(0, H.inv - h);
  if (R.mode === 'catch') { catchUpdate(h); return; }
  const B = R.boss;
  R.stillT = Math.max(0, (R.stillT || 0) - h);
  const slow = (B && B.freezeT > 0) || R.stillT > 0 ? .75 : 1; // v70: a frozen (or stilled) foe attacks a quarter slower (it was half: frost weapons kept every foe slowed)
  R.stunT = Math.max(0, R.stunT - h); R.slowT = Math.max(0, R.slowT - h); R.eclipseT = Math.max(0, R.eclipseT - h);
  R.breathT = Math.max(0, (R.breathT || 0) - h); standUpdate(h);
  if (!R.halt && (R.main.p || !(R.stunT > 0))) runTrack(R.main, h * slow, false); // a stun delays the next attack, it never freezes one half way
  laserLock();
  if (R.side && !R.laserLock && !R.halt && (R.side.p || !(R.stunT > 0))) runTrack(R.side, h * slow, true);
  if (R.halt) { W.marks.length = 0; W.threads.length = 0; W.bolts.length = 0; for (const g of W.garg) if (!g.dead) { g.dead = true; g.deadT = g.t; } }
  if (R.sched.length) {
    const due = R.sched.filter((s) => s.at <= R.t);
    if (due.length) { R.sched = R.sched.filter((s) => s.at > R.t); for (const s of due) s.fn(); }
  }
  for (let i = W.marks.length - 1; i >= 0; i--) { const m = W.marks[i]; m.t += h; if (m.t >= m.dur) W.marks.splice(i, 1); }
  if (R.sayT > 0) { R.sayT -= h; if (R.sayT <= 0) { bossSay(R.started ? 'idle' : 'start', true); R.started = true; R.sayT = rand(10, 15); } }
  // the weapon comes back after a while (faster with Endurance and light weapons)
  if (!R.stand) R.swordT -= h;
  if (R.swordT <= 0) { if (W.swords.filter((s) => s.kind === 'sword').length < stats.swordMax) spawnSword(); R.swordT = 3.1 * stats.wInt; }
  // spells: each slot shows its sigil when its cooldown is over and there is FP for it
  for (const sl of R.spells) {
    if (R.stand || W.swords.some((s) => s.kind === 'spell' && s.spell === sl.id)) continue;
    sl.cd -= h;
    if (sl.cd <= 0 && R.fp >= SPELLS[sl.id].fp) sl.cd = spawnSword('spell', sl.id) ? 1e9 : .5;
  }
  const K = R.speedK * (R.slowT > 0 ? .5 : 1), hr = HIT_R * stats.hitMul, gr = GRAZE_R * stats.grazeMul;
  for (let i = W.swords.length - 1; i >= 0; i--) {
    const s = W.swords[i]; s.t += h;
    if (segPointDist(H.px, H.py, H.x, H.y, s.x, s.y) < hr + 4.4) {
      W.swords.splice(i, 1);
      if (s.kind === 'arrow') { startArrowCine(s.x, s.y); return; }
      if (s.kind === 'flask') { takeFlask(s); continue; } // v39 (vigil.js): a healing flask
      if (s.kind === 'spell') { castSpell(s); const sl = R.spells.find((q) => q.id === s.spell); if (sl) sl.cd = SPELLS[s.spell].cd; continue; }
      flyToBoss(s.x, s.y, swordDamage(), 'sword'); Snd.sword(); buzz(12);
      burstParts(s.x, s.y, 12, stats.weapon.fx ? WFX[stats.weapon.fx].col : '#ffe2a0', 30, .4); R.swordT = 2.8 * stats.wInt;
    } else if (s.t >= s.life) {
      W.swords.splice(i, 1); burstParts(s.x, s.y, 6, '#ffe2a0', 14, .4);
      if (s.kind === 'sword') R.swordT = Math.min(R.swordT, .9);
      if (s.kind === 'flask') R.flaskT = Math.min(R.flaskT || 0, 3);
      if (s.kind === 'spell') { const sl = R.spells.find((q) => q.id === s.spell); if (sl) sl.cd = 2; }
    }
  }
  for (let i = W.flying.length - 1; i >= 0; i--) {
    const f = W.flying[i]; f.t += h;
    if (f.t >= f.dur) { W.flying.splice(i, 1); landHit(f); if (G.phase !== 'play') return; }
  }
  bossStatus(h); if (G.phase !== 'play') return;
  if (R.bloomT > 0) { R.bloomT -= h; clearAround(H.x, H.y, 10); }
  gargUpdate(h);
  threadsUpdate(h); if (G.phase !== 'play') return;
  boltsUpdate(h); if (G.phase !== 'play') return;
  // shots
  for (let i = W.bullets.length - 1; i >= 0; i--) {
    const b = W.bullets[i];
    b.t += h;
    if (b.orb) {
      const o = b.orb; o.r += o.vr * h * K; o.a += o.va * h * K;
      if (o.r <= o.rmin) { o.r = o.rmin; o.vr = Math.abs(o.vr); }
      b.x = 50 + Math.cos(o.a) * o.r; b.y = 50 + Math.sin(o.a) * o.r;
      if (o.vr > 0 && o.r > 82) { W.bullets.splice(i, 1); continue; }
    } else {
      if (b.ay) b.vy += b.ay * h * K;
      b.x += b.vx * h * K; b.y += b.vy * h * K;
      if (b.wave) b.x += Math.cos(b.t * b.wave.f + b.wave.ph) * b.wave.amp * b.wave.f * h * K;
      if (b.bounce && b.vy > 0 && b.y > 100 - b.r) { b.bounce--; b.y = 100 - b.r; b.vy = -b.vy * .72; }
    }
    if ((b.burstAt != null && b.y >= b.burstAt) || (b.burstT != null && b.t >= b.burstT)) {
      W.bullets.splice(i, 1); burstParts(b.x, b.y, 10, b.seedShape === 'glass' ? '#cfeff0' : '#ff8a4a', 26, .4); Snd[b.seedShape === 'glass' ? 'shatter' : 'burst']();
      const off = rand(0, TAU), sp = b.seedShape === 'glass' ? 12 + 1.5 * R.d : 20 + 3 * R.d; for (let k = 0; k < b.seeds; k++) { const a = off + k / b.seeds * TAU; shot(b.x, b.y, Math.cos(a) * sp, Math.sin(a) * sp, 1.3, { pop: 1, shape: b.seedShape }); } continue; }
    if (b.bu !== undefined && R.t < b.bu) {
      if (!b.inside) { if (b.x > b.r && b.x < 100 - b.r && b.y > b.r && b.y < 100 - b.r) b.inside = true; }
      else {
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); } else if (b.x > 100 - b.r) { b.x = 100 - b.r; b.vx = -Math.abs(b.vx); }
        if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy); } else if (b.y > 100 - b.r) { b.y = 100 - b.r; b.vy = -Math.abs(b.vy); }
      }
    }
    if (b.x < -45 || b.x > 145 || b.y < -45 || b.y > 145) { W.bullets.splice(i, 1); continue; }
    const d = shotDist(b);
    if (d < hr) {
      if (R.gold > 0) { if (!b.rect) { W.bullets.splice(i, 1); goldBullet(b.x, b.y); } continue; }
      if (H.inv > 0) continue;
      const took = hurt();
      if (G.phase !== 'play') return;
      if (took && !b.rect) { const j = W.bullets.indexOf(b); if (j >= 0) W.bullets.splice(j, 1); }
      break;
    }
    if (!b.gz && H.inv <= 0 && d < hr + gr) { b.gz = true; graze(b); }
  }
  updateMinions(h, K); if (G.phase !== 'play') return;
  hazUpdate(h, K); if (G.phase !== 'play') return;
  techUpdate(h); if (G.phase !== 'play') return;
  for (let i = W.lasers.length - 1; i >= 0; i--) {
    const L = W.lasers[i], pt = L.t; L.t += h;
    if (pt < L.warn && L.t >= L.warn) { Snd.zap(); G.shake = Math.max(G.shake, .45); G.borderFlash = 1; buzz(14);
      for (let s = 0; s < 18; s++) { let x = rand(0, 100), y = rand(0, 100), n = 0; while (inSafe(L, x, y) && n++ < 8) { x = rand(0, 100); y = rand(0, 100); } burstParts(x, y, 1, pick(['#e8402a', '#ffd0a0']), 22, .35); } }
    if (L.t >= L.warn && L.t < L.warn + FIRE && !L.hit && laserHits(L)) { L.hit = true; hurt(); if (G.phase !== 'play') return; }
    if (!L.done && L.t >= L.warn + FIRE) {
      L.done = true;
      if (!L.hit) { run.st.lasers++; Snd.tick(); }
    }
    if (L.t >= L.warn + FIRE + .35) W.lasers.splice(i, 1);
  }
}
// A laser cage asks you to reach its gap, so while one is coming or firing nothing else may be in the way:
// shots, gargoyles, threads, bolts and obstacles are cleared when it begins, the second attack track pauses,
// and shot() refuses new shots until the cage is gone.
function laserLock() {
  const on = !!((R.main.p && PAT[R.main.p.type] && PAT[R.main.p.type].laser) || W.lasers.length);
  if (on && !R.laserLock) {
    if (W.bullets.length) { popAllBullets(); Snd.burst(); }
    clearHaz();
    if (R.side) R.side.p = null;
  }
  if (on) { // anything a callback queued before the cage began is dropped too (shot() refuses bullets)
    if (W.marks.length) W.marks = W.marks.filter((m) => m.type === 'nova');
    for (const g of W.garg) if (!g.dead) { g.dead = true; g.deadT = g.t; }
    W.threads.length = 0; W.bolts.length = 0;
  }
  if (!on && R.laserLock && R.side) R.side.gap = Math.max(R.side.gap, .8);
  R.laserLock = on;
}
function die() {
  G.phase = 'dead'; G.endT = 0; G.done = false;
  Snd.die(); Snd.dark(); buzz([200, 80, 300]); G.flash = 1; G.shake = 1.4;
  burstParts(H.x, H.y, 50, '#c0182a', 46, 1.1, 1.5);
  for (const b of W.bullets) { b.fade = true; b.t = 0; }
  for (const k of ['lasers', 'marks', 'swords', 'flying', 'minions', 'haz', 'garg', 'threads', 'bolts']) W[k].length = 0;
  R.sched.length = 0;
  setTimeout(() => { if (G.phase !== 'dead' || document.querySelector('.diedband')) return; const el = document.createElement('div'); el.className = 'diedband'; el.innerHTML = `<span>${tl('SILENCED')}</span>`; app.appendChild(el); Snd.youDied(); }, 900);
}
// best = the furthest point reached: journey first, then chapter (boss rush runs are not counted)
function recordBest(won) {
  G.newBest = false;
  if (DBG.god || run.rush) return;
  const b = store.get('best', null), j = run.journey || 1, w = Math.min(run.world, FINAL_WORLD) + (won ? 1 : 0);
  const sc = (x) => (x.journey || 1) * 100 + (x.w || x.world || 0);
  if (!b || sc({ journey: j, w }) > sc(b)) { G.newBest = !!b; store.set('best', { journey: j, w, won }); }
}

// ---------------------------------------------------------------- main update
let hudCache = {}, pulseChips = false;
// what an obstacle does to the heart's movement: a king's relic may bind or pull it (R.bend), the Vise holds it
function heartRule(h) {
  if (R.bend) R.bend(h);
  if (R.vise) { H.x = clamp(H.x, R.vise.l, R.vise.r); H.y = clamp(H.y, R.vise.t, R.vise.b); }
  H.x = clamp(H.x, 1.5, 98.5); H.y = clamp(H.y, 1.5, 98.5);
}
function update(rdt) {
  G.time += rdt;
  bgUpdate(rdt);
  G.flash = Math.max(0, G.flash - rdt * 2.6);
  flashEl.style.opacity = G.flash.toFixed(3);
  if (!G.showArena || !R) return;
  G.shake = Math.max(0, G.shake - rdt * 3.2);
  G.borderFlash = Math.max(0, G.borderFlash - rdt * 3); G.bolt = Math.max(0, (G.bolt || 0) - rdt);
  let ts = 1;
  if (G.hitstop > 0) { G.hitstop -= rdt; ts = .06; }
  if (G.ramp > 0) { G.ramp = Math.max(0, G.ramp - rdt); ts *= 1 - (G.ramp / .45) * .75; }
  const dt = rdt * ts * DBG.fast;
  const B = R.boss;
  if (B) {
    B.hurtT = Math.max(0, B.hurtT - rdt); B.tintT = Math.max(0, B.tintT - rdt); B.shakeT = Math.max(0, B.shakeT - rdt); B.attackT = Math.max(0, B.attackT - rdt);
    B.lag = B.lag > B.hp ? Math.max(B.hp, B.lag - rdt * B.max * .6) : B.hp;
    B.nextBlink -= rdt; if (B.nextBlink <= 0) { B.blinkT = .12; B.nextBlink = rand(2, 4.5); } B.blinkT = Math.max(0, B.blinkT - rdt);
  }
  if (G.phase === 'ready' || G.phase === 'paused') {
    // touch and hold anywhere below the box: play starts or resumes and the heart stays where it is
    const inPad = ptr.down && (ptr.bot || ptr.sy > box.y + box.s + 4);
    ptr.holdT = inPad ? ptr.holdT + rdt : 0;
    if (ptr.holdT > .05) { regrab(); H.px = H.x; H.py = H.y; beginPlay(G.phase === 'paused'); }
  } else if (G.phase === 'cine') {
    cineUpdate(rdt);
  } else if (G.phase === 'play') {
    const ox = H.x, oy = H.y;
    if (ptr.down && !ptr.bot) {
      // exactly 1:1 with the thumb; pushing against a wall drags the offset along, so reversing responds at once
      [H.x, H.y] = padToBox(ptr.sx + ptr.ox, ptr.sy + ptr.oy);
      heartRule(rdt); // threads, a pull, a closed box: the thumb's offset absorbs what they do to the heart
      const [px, py] = boxToPad(H.x, H.y); ptr.ox = px - ptr.sx; ptr.oy = py - ptr.sy;
    }
    else if (ptr.down) { H.x = clamp(H.x + ptr.dx, 1.5, 98.5); H.y = clamp(H.y + ptr.dy, 1.5, 98.5); heartRule(rdt); }
    ptr.dx = ptr.dy = 0;
    if (rdt > 0) { H.vx = lerp(H.vx, (H.x - ox) / rdt, .6); H.vy = lerp(H.vy, (H.y - oy) / rdt, .6); }
    const steps = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / steps;
    for (let i = 0; i < steps; i++) { simStep(h); if (G.phase !== 'play') break; H.px = H.x; H.py = H.y; }
    G.goT = Math.max(0, G.goT - rdt); G.hintT = Math.max(0, G.hintT - dt);
  } else if (G.phase === 'bossdie') {
    const pe = G.endT; G.endT += rdt;
    const L = G.longDeath ? 9.4 : 7.6, bEnd = L - 4.6; // it lingers and bleeds, a last great burst, then it crumbles into ash
    if (G.endT < bEnd) {
      G.bloodAcc = (G.bloodAcc || 0) + rdt; const iv = G.longDeath ? .2 : .28;
      while (G.bloodAcc > iv) { G.bloodAcc -= iv; bloodBurst(rand(-.4, .4), rand(-.5, .2), rand(.8, 1.35)); if (Math.random() < .45) Snd.fx('blood', .35, rand(.85, 1.15)); }
      G.shake = Math.max(G.shake, (G.longDeath ? .3 : .15) + (G.longDeath ? .6 : .3) * (G.endT / bEnd));
    }
    if (pe < bEnd && G.endT >= bEnd) { for (let i = 0; i < 4; i++) bloodBurst(rand(-.25, .25), rand(-.35, .1), rand(1.4, 1.9)); Snd.fx('hit-crush2', .9, .8); Snd.fx('blood', .9); for (let i = 0; i < 46; i++) SP.push(ashFlake(bossA.cx + rand(-1, 1) * bossA.size * .5, bossA.cy + rand(-1, 1) * bossA.size * .5, 2.2)); G.flash = .45; G.shake = 1.2; buzz([40, 30, 200]); }
    if (G.endT > L && !G.done) { G.done = true; onLevelWon(); }
  } else if (G.phase === 'caught' || G.phase === 'fled') {
    G.endT += rdt; if (G.endT > (G.phase === 'caught' ? 2 : 2.2) && !G.done) { G.done = true; onCatchEnd(G.phase === 'caught'); }
  } else if (G.phase === 'dead') {
    G.endT += rdt; if (G.endT > 5 && !G.done) { G.done = true; onDeath(); }
  }
  const pdt = G.phase === 'paused' ? 0 : rdt * (G.hitstop > 0 ? .3 : 1);
  for (const arr of [W.parts, W.trail]) for (let i = arr.length - 1; i >= 0; i--) { const p = arr[i]; p.t += pdt; p.x += p.vx * pdt; p.y += p.vy * pdt; p.vx *= 1 - 2.5 * pdt; p.vy *= 1 - 2.5 * pdt; if (p.t >= p.life) arr.splice(i, 1); }
  for (let i = W.pops.length - 1; i >= 0; i--) { const p = W.pops[i]; p.t += pdt; if (p.t >= p.life) W.pops.splice(i, 1); }
  for (let i = SP.length - 1; i >= 0; i--) { const p = SP[i]; p.t += rdt; p.x += p.vx * rdt; p.y += p.vy * rdt; p.vy += (p.g || 0) * rdt; if (p.sw) p.x += Math.sin(p.t * p.sw + p.ph) * 26 * rdt; if (p.t >= p.life) SP.splice(i, 1); }
  if (G.say) { G.say.t += rdt; if (G.say.t > G.say.dur) G.say = null; }
  if (R && R.boss) Snd.setRage(rageK());
  if (run && G.hpLag != null) G.hpLag = G.hpLag > run.hp ? Math.max(run.hp, G.hpLag - rdt * stats.maxHP * .35) : run.hp;
  if (R && R.boss && G.bgTint) { const base = hexRGB(WORLDS[run.world - 1].tint), k = rageK() * .8; G.bgTint = [lerp(base[0], 255, k), lerp(base[1], 40, k), lerp(base[2], 60, k)]; }
  if (G.phase === 'dead') for (const b of W.bullets) b.t += rdt;
  updateHUD(); updateBoxMsg();
}
function emitTrail() {
  if (W.trail.length > 120) return;
  const tr = settings.trail, x = H.x + rand(-.8, .8), y = H.y + rand(-.8, .8);
  if (tr === 'sparkle') W.trail.push({ x, y, vx: rand(-4, 4), vy: rand(-4, 4), t: 0, life: .45, col: Math.random() < .5 ? '#ffffff' : '#ffe9a0', sz: .9, kind: 'sq' });
  else if (tr === 'flame') W.trail.push({ x, y, vx: rand(-3, 3), vy: rand(-14, -6), t: 0, life: .4, col: Math.random() < .5 ? '#ff7a2a' : '#ffd24a', sz: 1.3, kind: 'sq' });
  else if (tr === 'stardust') W.trail.push({ x, y, vx: rand(-6, 6), vy: rand(-6, 6), t: 0, life: .6, col: pick(['#a57cff', '#4cc3ff', '#47f0bd', '#ffc23d']), sz: .8, kind: 'sq' });
  else if (tr === 'bubbles' && Math.random() < .4) W.trail.push({ x, y, vx: rand(-2, 2), vy: rand(-7, -3), t: 0, life: .7, col: '#bfe8ff', sz: rand(.7, 1.4), kind: 'ring' });
}

// ---------------------------------------------------------------- drawing
function draw() {
  const c = ctx, dpr = view.dpr;
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (!G.showArena || !R) { if (!cvBlank) { c.clearRect(0, 0, cv.width, cv.height); cvBlank = true; } return; } // v73: maps and menus leave it alone
  c.clearRect(0, 0, cv.width, cv.height); cvBlank = false;
  const u = box.u;
  let sx = 0, sy = 0;
  if (G.shake > 0 && settings.shake) { sx = rand(-1, 1) * G.shake * u * 1.1; sy = rand(-1, 1) * G.shake * u * 1.1; }
  c.setTransform(dpr, 0, 0, dpr, dpr * sx * .5, dpr * sy * .5);
  drawBossArea(c, dpr);
  c.setTransform(dpr, 0, 0, dpr, dpr * sx, dpr * sy);
  { const g = c.createRadialGradient(box.x + box.s / 2, box.y + box.s * .45, box.s * .1, box.x + box.s / 2, box.y + box.s / 2, box.s * .75); g.addColorStop(0, 'rgba(22,18,15,.94)'); g.addColorStop(1, 'rgba(5,4,3,.96)'); c.fillStyle = g; c.fillRect(box.x, box.y, box.s, box.s); }
  c.setTransform(dpr * u, 0, 0, dpr * u, dpr * (box.x + sx), dpr * (box.y + sy));
  c.save(); c.beginPath(); c.rect(0, 0, 100, 100); c.clip();
  c.strokeStyle = 'rgba(200,170,110,.05)'; c.lineWidth = .25; // worn flagstones
  for (let i = 12.5; i < 100; i += 12.5) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 100); c.moveTo(0, i); c.lineTo(100, i); c.stroke(); }
  drawSwords(c);
  const gold = R.gold > 0 && !(R.gold < 3 && Math.floor(G.time * 8) % 2);
  if (gold) c.filter = 'sepia(1) saturate(6) hue-rotate(-12deg) brightness(1.2)';
  drawHaz(c);
  drawThreads(c);
  drawBolts(c);
  drawBullets(c);
  drawMinions(c);
  if (gold) c.filter = 'none';
  if (R.critter) drawCatchTarget(c);
  if (R.eclipseT > 0 && G.phase !== 'bossdie') { c.fillStyle = `rgba(10,4,0,${(.28 * clamp(R.eclipseT, 0, 1)).toFixed(3)})`; c.fillRect(0, 0, 100, 100); } // the eclipse only dims the arena a little
  if (gold) c.filter = 'sepia(1) saturate(6) hue-rotate(-12deg) brightness(1.2)';
  drawLasers(c);
  if (gold) c.filter = 'none';
  drawMarksInside(c);
  if (R.bloomT > 0) { c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 10; k++) { const a = G.time * 4 + k / 10 * TAU, fl = .6 + .4 * Math.sin(G.time * 13 + k); c.fillStyle = `rgba(255,${Math.round(110 + 80 * fl)},40,.5)`; c.beginPath(); c.arc(H.x + Math.cos(a) * 9, H.y + Math.sin(a) * 9, 1.6 * fl + .6, 0, TAU); c.fill(); } c.restore(); }
  if (R.gold > 0) { c.strokeStyle = `rgba(255,194,61,${(.5 + .3 * Math.sin(G.time * 8)).toFixed(2)})`; c.lineWidth = .8; c.beginPath(); c.arc(H.x, H.y, 6.5, 0, TAU); c.stroke(); }
  for (const p of W.trail) { c.globalAlpha = clamp(1 - p.t / p.life, 0, 1); if (p.kind === 'ring') { c.strokeStyle = p.col; c.lineWidth = .25; c.beginPath(); c.arc(p.x, p.y, p.sz, 0, TAU); c.stroke(); } else { c.fillStyle = p.col; c.fillRect(p.x - p.sz / 2, p.y - p.sz / 2, p.sz, p.sz); } }
  for (const p of W.parts) { c.globalAlpha = clamp(1 - p.t / p.life, 0, 1); c.fillStyle = p.col; c.fillRect(p.x - p.sz / 2, p.y - p.sz / 2, p.sz, p.sz); }
  c.globalAlpha = 1;
  drawHeart(c);
  c.restore();
  const lw = Math.max(2.5, u * .8) / u;
  const fin = R.cfg.k === 5 || R.cfg.secret;
  const bc = G.borderFlash > 0 ? `rgba(255,${Math.round(200 - 120 * G.borderFlash)},${Math.round(150 - 100 * G.borderFlash)},1)` : (fin ? '#8a2a22' : '#6a5a40');
  c.lineWidth = lw; c.strokeStyle = 'rgba(0,0,0,.6)'; c.strokeRect(-lw, -lw, 100 + lw * 2, 100 + lw * 2);
  c.lineWidth = lw * .55; c.strokeStyle = bc; c.strokeRect(-lw / 2, -lw / 2, 100 + lw, 100 + lw);
  c.lineWidth = lw * .2; c.strokeStyle = 'rgba(217,171,76,.35)'; c.strokeRect(-lw * 1.1, -lw * 1.1, 100 + lw * 2.2, 100 + lw * 2.2);
  { const cl = 8, k = lw * .45; c.strokeStyle = fin ? '#e0b860' : 'rgba(217,171,76,.75)'; c.fillStyle = c.strokeStyle; c.lineWidth = k;
    for (const [cx, cy, dx, dy] of [[0, 0, 1, 1], [100, 0, -1, 1], [0, 100, 1, -1], [100, 100, -1, -1]]) {
      const ox = cx - dx * lw * 1.1, oy = cy - dy * lw * 1.1;
      c.beginPath(); c.moveTo(ox, oy + dy * cl); c.lineTo(ox, oy); c.lineTo(ox + dx * cl, oy); c.stroke();
      c.beginPath(); c.moveTo(ox, oy - dy * 1.6); c.lineTo(ox + dx * 1.6, oy); c.lineTo(ox, oy + dy * 1.6); c.lineTo(ox - dx * 1.6, oy); c.closePath(); c.fill();
    } }
  drawGargoyles(c);
  drawEdgeMarks(c);
  drawFlying(c);
  c.setTransform(dpr, 0, 0, dpr, dpr * sx, dpr * sy);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const p of W.pops) {
    const k = p.t / p.life, X = box.x + p.x * u, Y = box.y + (p.y - k * 6) * u;
    c.globalAlpha = clamp(1.4 - k * 1.4, 0, 1);
    c.font = `700 ${p.big ? 17 : 12}px ${SERIF}`;
    c.lineWidth = 3.5; c.strokeStyle = '#050403'; c.strokeText(p.txt, X, Y); c.fillStyle = p.col; c.fillText(p.txt, X, Y);
  }
  c.globalAlpha = 1;
  drawPad(c);
  drawTech(c);
  if (G.phase === 'cine') drawArrowCine(c);
}
function drawBossArea(c, dpr) {
  const B = R.boss;
  if (R.critter) { drawCatchHeader(c); return; }
  if (!B) return;
  const hx = box.x + H.x * box.u, hy = box.y + H.y * box.u, rage = rageK(), S = bossA.size;
  const st = { t: G.time, hurt: B.hurtT > 0 ? 1 : 0, blink: B.blinkT > 0, angry: B.hp / B.max < .4, attack: B.attackT > 0 ? 1 : 0,
    lx: clamp((hx - bossA.cx) / (view.w * .35), -1, 1), ly: clamp((hy - bossA.cy) / (view.h * .35), -.3, 1), tint: B.tintT > 0 ? 1 : 0 };
  // a furious boss trembles and pulses red
  const jit = (B.shakeT > 0 ? .06 : 0) + (B.def.unique ? rage * rage * .05 : 0);
  let x = bossA.cx + rand(-1, 1) * S * jit, y = bossA.cy + Math.sin(G.time * (1.8 + rage * 3)) * S * .04 + rand(-1, 1) * S * jit * .5;
  if (B.def.unique && rage > .45 && !st.tint) st.tint = (.15 + .25 * (rage - .45)) * (.5 + .5 * Math.sin(G.time * (6 + rage * 10)));
  let alpha = 1, sx = 1, sy = 1;
  if (G.phase === 'bossdie') {
    const L = G.longDeath ? 9.4 : 7.6, bEnd = L - 4.6, k1 = clamp(G.endT / bEnd, 0, 1), k2 = clamp((G.endT - bEnd - .5) / 3.4, 0, 1);
    const amp = S * (.015 + (G.longDeath ? .09 : .05) * k1) * (1 - k2);
    x = bossA.cx + rand(-1, 1) * amp; y = bossA.cy + rand(-1, 1) * amp * .5;
    st.hurt = 1; st.tint = k2 > 0 ? .6 * (1 - k2) : (Math.floor(G.endT * (5 + 6 * k1)) % 2 ? .55 : .12);
    if (G.endT > bEnd) { alpha = 0; st.tint = 0; }
    if (G.endT > bEnd) dissolveBoss(c, B, x, y, S, st, dpr, k2, clamp((G.endT - bEnd) / .5, 0, 1));
  }
  st.ice = B.freezeT > 0 ? 1 : 0; st.burn = B.burnT > 0 ? 1 : 0; st.shock = B.shockT > 0 ? 1 : 0; st.frozen = B.freezeT > 0;
  if (st.frozen) { st.hurt = 0; x = bossA.cx; }
  if (R.p2 && G.phase !== 'bossdie') { // the second phase: it burns, and it is bigger
    const a = .3 + .14 * Math.sin(G.time * 5), ga = c.createRadialGradient(x, y, S * .3, x, y, S * 1.7);
    ga.addColorStop(0, `rgba(255,90,40,${a.toFixed(3)})`); ga.addColorStop(1, 'rgba(255,60,20,0)'); c.fillStyle = ga; c.fillRect(x - S * 1.8, y - S * 1.8, S * 3.6, S * 3.6);
    sx *= 1.1; sy *= 1.1; st.angry = true;
  }
  // soft spotlight so dark drawings stand out
  const g = c.createRadialGradient(bossA.cx, bossA.cy, S * .2, bossA.cx, bossA.cy, S * 1.4);
  g.addColorStop(0, B.def.unique && rage > .45 ? `rgba(255,64,96,${(.1 + .12 * rage).toFixed(3)})` : 'rgba(244,234,213,.13)'); g.addColorStop(1, 'rgba(244,234,213,0)');
  c.fillStyle = g; c.fillRect(bossA.cx - S * 1.5, bossA.cy - S * 1.5, S * 3, S * 3);
  if (alpha > 0) {
    c.save(); c.globalAlpha = alpha; c.translate(x, y); c.scale(sx, sy); c.translate(-x, -y);
    renderBoss(c, B.id, x, y, S, st, dpr);
    c.restore();
  }
  if (R.hfx && R.hfx.length) for (let i = R.hfx.length - 1; i >= 0; i--) {
    const h = R.hfx[i], f = Math.floor((G.time - h.t0) * 30); if (f >= 20) { R.hfx.splice(i, 1); continue; }
    const im = artImg(h.src); if (!imgOk(im)) continue;
    const fw = im.naturalWidth / 5, fh = im.naturalHeight / 4, d = S * 1.4 * h.s;
    c.globalAlpha = alpha; c.drawImage(im, (f % 5) * fw, Math.floor(f / 5) * fh, fw, fh, x + h.ox * S - d / 2, y + h.oy * S - d / 2, d, d); c.globalAlpha = 1;
  }
  drawBlood(c, x, y, S);
  if (G.phase === 'play' || G.phase === 'paused') drawBossStatus(c, B, x, y);
  drawSP(c, SP);
  c.globalAlpha = 1;
  if (G.say) drawSpeech(c, G.say, x, y);
}
function drawSpeech(c, say, bx, by) {
  const S = bossA.size, k = Math.min(1, say.t / .15), out = say.dur - say.t < .25 ? (say.dur - say.t) / .25 : 1;
  const shown = say.txt.slice(0, Math.ceil(say.t * 30));
  if (shown.length > (say.n || 0)) { const ch = shown[shown.length - 1]; say.n = shown.length; if (/[\p{L}\p{N}]/u.test(ch) && say.n % 2) Snd.blip(say.pitch || .85); }
  c.save(); c.font = `italic 15px "Cormorant Garamond","Palatino Linotype","Book Antiqua",Georgia,serif`;
  const words = say.txt.split(' '), lines = []; let ln = '';
  for (const w of words) { const tst = ln ? ln + ' ' + w : w; if (c.measureText(tst).width > 150 && ln) { lines.push(ln); ln = w; } else ln = tst; }
  lines.push(ln);
  const tw = Math.max(...lines.map((l) => c.measureText(l).width)) + 22, th = lines.length * 18 + 14;
  const right = bx + S * .75 + tw < view.w - 6;
  const hudLow = right ? bossA.top - 4 : ($('.hud-l') ? $('.hud-l').getBoundingClientRect().bottom - app.getBoundingClientRect().top + 6 : bossA.top); // never over your bars and shields
  const x0 = right ? bx + S * .7 : Math.max(6, bx - S * .7 - tw), y0 = Math.max(hudLow, by - S * .9);
  c.globalAlpha = out; c.translate(x0 + (right ? 0 : tw), y0 + th); c.scale(.6 + .4 * k, .6 + .4 * k); c.translate(-(x0 + (right ? 0 : tw)), -(y0 + th));
  c.fillStyle = 'rgba(10,8,6,.92)'; c.strokeStyle = 'rgba(200,170,110,.55)'; c.lineWidth = 1;
  c.beginPath(); c.rect(x0, y0, tw, th); c.fill(); c.stroke();
  const tx = right ? x0 + 14 : x0 + tw - 14;
  c.beginPath(); c.moveTo(tx - 7, y0 + th - 1); c.lineTo(right ? x0 - 8 : x0 + tw + 8, y0 + th + 12); c.lineTo(tx + 7, y0 + th - 1); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(tx - 7, y0 + th); c.lineTo(right ? x0 - 8 : x0 + tw + 8, y0 + th + 12); c.lineTo(tx + 7, y0 + th); c.stroke();
  c.fillStyle = '#e6dccb'; c.textAlign = 'left'; c.textBaseline = 'top';
  let left = shown.length;
  lines.forEach((l, i) => { const part = l.slice(0, Math.max(0, left)); left -= l.length + 1; c.fillText(part, x0 + 11, y0 + 8 + i * 18); });
  c.restore();
}function drawSwords(c) {
  for (const s of W.swords) {
    const left = s.life - s.t; if (left < 2 && Math.floor(s.t * 8) % 2) continue;
    const pulse = 1 + Math.sin(G.time * 6) * .06, k = Math.min(1, s.t / .3);
    if (s.kind === 'flask') { drawFlaskPickup(c, s, k); continue; }
    if (s.kind === 'arrow') { c.save(); c.translate(s.x, s.y + Math.sin(G.time * 3) * .8); c.scale(k, k); c.fillStyle = 'rgba(255,122,42,.22)'; c.beginPath(); c.arc(0, 0, 9 + Math.sin(G.time * 6), 0, TAU); c.fill(); c.rotate(Math.sin(G.time * 2.5) * .25); drawArrowShape(c, 17, 1, G.time); c.restore(); continue; }
    c.save(); c.translate(s.x, s.y + Math.sin(G.time * 3 + s.x) * .8); c.scale(k * pulse, k * pulse);
    if (s.kind === 'spell') {
      const col = SCHOOL[SPELLS[s.spell].school].col;
      c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, 1, 0, 0, 9); g.addColorStop(0, col + '66'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over';
      if (!drawArt(c, 'sp/' + s.spell, 0, 0, 13)) drawSpell(c, s.spell, 0, 0, 5.2, G.time, {});
    } else {
      const fx = stats.weapon.fx, col = fx ? WFX[fx].col : '#ffd9a0';
      c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, 1, 0, 0, 8); g.addColorStop(0, col + '55'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over';
      c.strokeStyle = col; c.globalAlpha = .55; c.lineWidth = .3; c.beginPath(); c.arc(0, 0, 5.6 + Math.sin(G.time * 6) * .3, 0, TAU); c.stroke(); c.globalAlpha = 1;
      if (!drawArt(c, 'w/' + weaponKind(), 0, 0, 15)) drawWeapon(c, weaponKind(), 0, 0, 12.5, -.6, { lw: .35 });
    }
    c.restore();
  }
}
function drawBossStatus(c, B, x, y) {
  const s = bossA.size, t = G.time;
  if (R.rotT > 0) { // rot: drops running down the foe
    statusFx(c, 'rot', 'ash', x, y, s, 1, false);
    for (let i = 0; i < 6; i++) { const ph = (t * .7 + i * .37) % 1, bx = x + (i / 5 - .5) * s * .9, by = y - s * .3 + ph * s * .9; c.globalAlpha = .85 * (1 - ph); c.fillStyle = '#7a8a2a'; c.beginPath(); c.ellipse(bx, by, 2.2, 3.4, 0, 0, TAU); c.fill(); }
    if (Math.random() < .25) SP.push({ x: x + rand(-1, 1) * s * .45, y: y + rand(-.2, .4) * s, vx: rand(-10, 10), vy: rand(10, 40), g: 260, t: 0, life: .6, col: '#5a6a1a', sz: rand(1.5, 3) });
    c.globalAlpha = 1;
  }
  if (B.burnT > 0) statusFx(c, 'burn', 'burn', x, y, s, 2, true);
  if (B.shockT > 0) statusFx(c, 'shock', 'lightning', x, y, s, 2, true);
  if (B.freezeT > 0) {
    statusFx(c, 'ice', 'ice', x, y, s, 2, false);
    c.save(); c.globalAlpha = .85;
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.6;
    for (let k = 0; k < B.freezeHits; k++) { // cracks, one per sword
      c.beginPath(); let px = x + (k - 1) * s * .35, py = y - s * .6; c.moveTo(px, py);
      for (let j = 0; j < 4; j++) { px += Math.sin(k * 3 + j * 2) * s * .18; py += s * .3; c.lineTo(px, py); } c.stroke();
    }
    c.restore();
  }
  if (G.bolt > 0) { // the big lightning strike
    c.strokeStyle = '#ffffff'; c.lineWidth = 5 * G.bolt / .45 + 1; c.globalAlpha = Math.min(1, G.bolt / .2);
    c.beginPath(); let px = x + rand(-10, 10), py = 0; c.moveTo(px, py);
    while (py < y) { py += rand(10, 22); px += rand(-14, 14); c.lineTo(px, Math.min(py, y)); } c.stroke();
    c.strokeStyle = '#7fd4ff'; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1;
  }
}
function drawFlying(c) {
  const ba = bossArena();
  for (const f of W.flying) {
    const k = clamp(f.t / f.dur, 0, 1), e = k * k * (3 - 2 * k);
    const x = lerp(f.x0, ba.x, e) + Math.sin(k * Math.PI) * 8 * (f.x0 < 50 ? -1 : 1), y = lerp(f.y0, ba.y, e);
    const ang = Math.atan2(ba.y - f.y0, ba.x - f.x0) + Math.PI / 2;
    if (f.kind === 'spell') {
      burstParts(x, y, 2, f.col, 8, .35, .9);
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, .2, x, y, 4); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, f.col); g.addColorStop(1, f.col + '00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); c.restore();
      continue;
    }
    const fx = stats.weapon.fx;
    burstParts(x, y, 1, fx ? WFX[fx].col : '#ffe2a0', 6, .3, .8);
    if (!drawArt(c, 'w/' + weaponKind(), x, y, 14, G.time * 16 + f.x0)) drawWeapon(c, weaponKind(), x, y, 12.5, ang, { lw: .35 });
  }
}
// a soft round glow, painted once per colour and reused (gradients per shot per frame made phones stutter)
const GLOW = {};
function glowSprite(rgb, a) {
  a = Math.round(clamp(+a || 0, 0, 1) * 20) / 20; // v36: 21 steps, so a fading glow reuses its sprites instead of making new ones
  const key = rgb + '|' + a; let g = GLOW[key]; if (g) return g;
  g = document.createElement('canvas'); g.width = g.height = 64; const x = g.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  return (GLOW[key] = g);
}
// shots: embers, fire, arrows, phantom blades, glass, coins, pages, boulders and the rest
function drawBullets(c) {
  const dark = false, t = G.time; // shots are always fully visible
  for (const b of W.bullets) {
    let a = 1;
    if (dark) { const dd = b.rect ? pointRectDist(H.x, H.y, b) : Math.hypot(b.x - H.x, b.y - H.y); a = dd < 20 ? 1 : dd < 34 ? 1 - (dd - 20) / 14 * .9 : .1; if (b.shape === 'fire') a = Math.max(a, .55); }
    if (b.fade) a *= clamp(1 - b.t / 1.2, 0, 1);
    if (a <= 0) continue;
    c.globalAlpha = a;
    const pk = b.pop ? Math.min(1, .3 + b.t / .14 * .7) : 1, r = b.r * pk;
    const dir = Math.atan2(b.vy, b.vx);
    switch (b.shape) {
      case 'fire': {
        c.drawImage(glowSprite('255,150,60', .55), b.x - r * 2.4, b.y - r * 2.4, r * 4.8, r * 4.8);
        c.save(); c.translate(b.x, b.y); c.rotate(dir); c.fillStyle = '#ff7a2a'; c.beginPath(); c.moveTo(-r * 2.6, 0); c.quadraticCurveTo(-r * .6, -r * 1.1, r, 0); c.quadraticCurveTo(-r * .6, r * 1.1, -r * 2.6, 0); c.fill(); c.restore();
        c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(b.x, b.y, r * .85, 0, TAU); c.fill(); c.fillStyle = '#fff6e0'; c.beginPath(); c.arc(b.x, b.y, r * .45, 0, TAU); c.fill(); break; }
      case 'arrow': c.save(); c.translate(b.x, b.y); c.rotate(dir); c.strokeStyle = '#8a6a48'; c.lineWidth = .5; c.beginPath(); c.moveTo(-5, 0); c.lineTo(1.4, 0); c.stroke();
        c.fillStyle = '#d8d2c8'; c.beginPath(); c.moveTo(2.6, 0); c.lineTo(.8, -1); c.lineTo(.8, 1); c.closePath(); c.fill();
        c.fillStyle = '#7a2a22'; c.beginPath(); c.moveTo(-5, 0); c.lineTo(-3.4, -1.1); c.lineTo(-3, 0); c.lineTo(-3.4, 1.1); c.closePath(); c.fill(); c.restore(); break;
      case 'phantom': c.save(); c.translate(b.x, b.y); c.rotate(dir + Math.PI / 2); c.globalAlpha = a * .4; c.fillStyle = '#9fc8ff'; c.fillRect(-.9, -9, 1.8, 8); c.globalAlpha = a;
        c.fillStyle = '#d8ecff'; c.beginPath(); c.moveTo(0, 4); c.lineTo(1, 1.5); c.lineTo(.8, -5); c.lineTo(-.8, -5); c.lineTo(-1, 1.5); c.closePath(); c.fill(); c.fillStyle = '#7aa8e0'; c.fillRect(-2, -5.6, 4, .8); c.restore(); break;
      case 'shard': case 'glass': c.save(); c.translate(b.x, b.y); c.rotate(b.shape === 'glass' ? t * 6 + b.x : dir);
        c.fillStyle = b.shape === 'glass' ? 'rgba(200,240,240,.25)' : 'rgba(255,200,150,.18)'; c.beginPath(); c.ellipse(0, 0, r * 3, r * 1.8, 0, 0, TAU); c.fill();
        c.fillStyle = b.shape === 'glass' ? '#d8fbf6' : '#ffe8d0'; c.beginPath(); c.moveTo(r * 2.4, 0); c.lineTo(0, r); c.lineTo(-r * 1.6, 0); c.lineTo(0, -r); c.closePath(); c.fill(); c.restore(); break;
      case 'pane': c.save(); c.translate(b.x, b.y); c.rotate(t * 3 + b.x); c.fillStyle = 'rgba(190,240,235,.35)'; c.strokeStyle = '#e8fffb'; c.lineWidth = .4; c.beginPath(); c.rect(-r, -r * 1.2, r * 2, r * 2.4); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-r, -r * .2); c.lineTo(r * .3, r * 1.2); c.stroke(); c.restore(); break;
      case 'coin': { const sq = Math.abs(Math.cos(b.t * 9)); c.fillStyle = 'rgba(255,200,90,.2)'; c.beginPath(); c.arc(b.x, b.y, r * 1.8, 0, TAU); c.fill(); c.fillStyle = '#d9ab4c'; c.beginPath(); c.ellipse(b.x, b.y, r * Math.max(.2, sq), r, 0, 0, TAU); c.fill(); c.fillStyle = '#fff0b0'; c.beginPath(); c.ellipse(b.x - r * .2 * sq, b.y - r * .2, r * .4 * Math.max(.2, sq), r * .4, 0, 0, TAU); c.fill(); break; }
      case 'page': c.save(); c.translate(b.x, b.y); c.rotate(Math.sin(b.t * 4 + b.x) * .6); c.fillStyle = '#e8dcc0'; c.fillRect(-r * 1.1, -r * 1.4, r * 2.2, r * 2.8); c.fillStyle = 'rgba(60,40,30,.6)'; for (let k = 0; k < 3; k++) c.fillRect(-r * .8, -r * .8 + k * r * .7, r * 1.6, r * .16); c.restore(); break;
      case 'boulder': c.save(); c.translate(b.x, b.y); c.rotate(b.t * 5 * (b.spin || 1)); c.fillStyle = '#5a5248'; c.beginPath(); for (let k = 0; k < 8; k++) { const aa = k / 8 * TAU, rr = r * (k % 2 ? .86 : 1); c.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } c.closePath(); c.fill();
        c.strokeStyle = '#2a2420'; c.lineWidth = .4; c.stroke(); c.strokeStyle = '#c8b898'; c.lineWidth = .5; c.beginPath(); c.arc(0, 0, r * .5, 0, Math.PI * 1.4); c.stroke(); c.restore(); break;
      case 'eye': c.fillStyle = 'rgba(160,190,255,.22)'; c.beginPath(); c.arc(b.x, b.y, r * 2, 0, TAU); c.fill(); c.fillStyle = '#e8f0ff'; c.beginPath(); c.ellipse(b.x, b.y, r * 1.2, r * .75, 0, 0, TAU); c.fill(); c.fillStyle = '#2a3a8a'; c.beginPath(); c.arc(b.x, b.y, r * .45, 0, TAU); c.fill(); break;
      case 'egg': c.fillStyle = 'rgba(255,240,150,.25)'; c.beginPath(); c.arc(b.x, b.y, r * 1.9, 0, TAU); c.fill(); c.fillStyle = '#e8e0c8'; c.beginPath(); c.ellipse(b.x, b.y, r * .85, r * 1.1, 0, 0, TAU); c.fill(); c.strokeStyle = '#ffe27a'; c.lineWidth = .35; c.beginPath(); c.moveTo(b.x - r * .6, b.y); c.lineTo(b.x - r * .2, b.y - r * .3); c.lineTo(b.x + r * .2, b.y + r * .2); c.lineTo(b.x + r * .6, b.y - r * .2); c.stroke(); break;
      case 'spark': c.strokeStyle = 'rgba(255,243,176,.7)'; c.lineWidth = r * .9; c.beginPath(); c.moveTo(b.x - b.vx * .03, b.y - b.vy * .03); c.lineTo(b.x, b.y); c.stroke(); c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(b.x, b.y, r * .85, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(b.x, b.y, r * .5, 0, TAU); c.fill(); break;
      case 'wolf': c.save(); c.translate(b.x, b.y); c.rotate(dir); c.globalAlpha = a * .35; c.fillStyle = '#a8c8ff'; c.beginPath(); c.ellipse(-r * 2, 0, r * 2.6, r * .9, 0, 0, TAU); c.fill(); c.globalAlpha = a;
        c.fillStyle = '#c8d8f0'; c.beginPath(); c.moveTo(r * 1.6, 0); c.lineTo(r * .4, -r * .8); c.lineTo(-r * .2, -r * 1.3); c.lineTo(-r * .5, -r * .6); c.lineTo(-r * 1.4, -r * .5); c.lineTo(-r * 1.4, r * .5); c.lineTo(r * .4, r * .8); c.closePath(); c.fill();
        c.fillStyle = '#ff4a4a'; c.beginPath(); c.arc(r * .7, -r * .25, r * .16, 0, TAU); c.fill(); c.restore(); break;
      case 'pear': { // a hanging lantern that bursts
        c.save(); c.translate(b.x, b.y); c.rotate(Math.sin(b.t * 6) * .25);
        c.drawImage(glowSprite('255,170,80', .45), -b.r * 2.4, -b.r * 2.4, b.r * 4.8, b.r * 4.8);
        c.fillStyle = '#c84a2a'; c.beginPath(); c.ellipse(0, 0, b.r * .9, b.r * 1.15, 0, 0, TAU); c.fill(); c.fillStyle = '#ffd08a'; c.beginPath(); c.ellipse(0, 0, b.r * .45, b.r * .8, 0, 0, TAU); c.fill();
        c.fillStyle = '#2a1a12'; c.fillRect(-b.r * .5, -b.r * 1.3, b.r, b.r * .25); c.fillRect(-b.r * .5, b.r * 1.05, b.r, b.r * .25); c.restore(); break; }
      case 'note': c.fillStyle = 'rgba(200,170,255,.2)'; c.beginPath(); c.arc(b.x, b.y, r * 1.9, 0, TAU); c.fill(); c.fillStyle = '#efe6ff'; c.beginPath(); c.ellipse(b.x, b.y, r * 1.1, r * .8, -.4, 0, TAU); c.fill(); c.fillRect(b.x + r * .8, b.y - r * 2.4, .45, r * 2.4); break;
      case 'ring': c.fillStyle = 'rgba(255,170,90,.12)'; c.beginPath(); c.arc(b.x, b.y, r * 1.7, 0, TAU); c.fill(); c.lineWidth = r * .5; c.strokeStyle = '#ffd9a8'; c.beginPath(); c.arc(b.x, b.y, r * .75, 0, TAU); c.stroke(); break;
      default:
        if (b.rect) { // stone slab with a glowing edge
          c.fillStyle = 'rgba(255,140,60,.18)'; c.fillRect(b.x - .9, b.y - .9, b.w + 1.8, b.h + 1.8);
          c.fillStyle = '#4a423a'; c.fillRect(b.x, b.y, b.w, b.h); c.fillStyle = '#ffb070'; const e = .5;
          if (b.w > b.h) { c.fillRect(b.x, b.vy > 0 ? b.y + b.h - e : b.y, b.w, e); } else { c.fillRect(b.vx > 0 ? b.x + b.w - e : b.x, b.y, e, b.h); }
        } else { // an ember
          const sp = Math.hypot(b.vx, b.vy); if (sp > 30) { c.strokeStyle = 'rgba(255,140,60,.25)'; c.lineWidth = r * 1.2; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx / sp * r * 3, b.y - b.vy / sp * r * 3); c.stroke(); }
          c.fillStyle = 'rgba(255,120,50,.22)'; c.beginPath(); c.arc(b.x, b.y, r * 1.9, 0, TAU); c.fill();
          c.fillStyle = '#ffb870'; c.beginPath(); c.arc(b.x, b.y, r, 0, TAU); c.fill(); c.fillStyle = '#fff4e2'; c.beginPath(); c.arc(b.x, b.y, r * .55, 0, TAU); c.fill();
        }
    }
  }
  c.globalAlpha = 1;
}
// stone gargoyles perched on the arena walls (drawn outside the clip)
function drawGargoyles(c) {
  for (const g of W.garg) if (!g.dead && g.t < g.warn && g.fired < g.shots) { const P = gargPos(g), iv = g.side === 3 ? [1, 0] : g.side === 1 ? [-1, 0] : [0, 1]; bangMark(c, clamp(P.x + iv[0] * 7, 4.5, 95.5), clamp(P.y + iv[1] * 7, 4.5, 95.5), g.t / g.warn, clamp(g.t / .2, 0, 1)); }
  for (const g of W.garg) {
    const P = gargPos(g), wk = clamp(g.t / g.warn, 0, 1), crumble = g.dead ? clamp((g.t - g.deadT) / .5, 0, 1) : 0;
    const appear = clamp(g.t / .3, 0, 1), s = 4.4 * (.6 + .4 * appear), ink = '#0c0a09';
    const glow = g.fired < g.shots ? (g.t < g.warn ? wk : 1) : .25, fl = g.flash / .18;
    c.save(); c.translate(P.x, P.y); c.rotate(g.side === 3 ? -Math.PI / 2 : g.side === 1 ? Math.PI / 2 : 0); // face into the arena (down = +y)
    c.globalAlpha = (1 - crumble) * appear; c.translate(0, crumble * 4 - (1 - appear) * 2);
    const gim = artImg(g.flash > 0 || (glow >= 1 && g.fired > 0 && g.fired < g.shots) ? 'hz/garg2' : glow > .3 ? 'hz/garg1' : 'hz/garg0');
    if (imgOk(gim)) { // the painted gargoyle, perched fully outside the wall, its mouth at the edge
      const room = box.x / box.u - .8, gh = clamp(room, 5, 17) * (.6 + .4 * appear), gw = gh * gim.naturalWidth / gim.naturalHeight;
      c.translate(0, 1.6); // back to the wall line (gargPos sits 1.6 outside it)
      c.drawImage(gim, -gw / 2, -gh - .3, gw, gh);
      if (crumble > 0) { c.fillStyle = '#4a4640'; for (let i = 0; i < 6; i++) c.fillRect(Math.sin(i * 7.1) * s, s * .5 + crumble * s * (1 + i * .3), s * .18, s * .18); }
      c.restore(); continue;
    }
    c.lineJoin = 'round'; c.lineWidth = .3; c.strokeStyle = ink;
    const stone =(x0, y0, x1, y1, a, b) => { const q = c.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
    // wings, folded back along the wall
    for (const sx of [-1, 1]) {
      c.beginPath(); c.moveTo(sx * s * .7, -s * .3); c.quadraticCurveTo(sx * s * 1.9, -s * 1.3, sx * s * 2.7, -s * .9);
      c.lineTo(sx * s * 2.35, -s * .45); c.lineTo(sx * s * 2.5, -s * .05); c.lineTo(sx * s * 2, -s * .15); c.lineTo(sx * s * 1.95, s * .3); c.lineTo(sx * s * 1.4, 0); c.quadraticCurveTo(sx * s * 1, s * .2, sx * s * .6, s * .2); c.closePath();
      c.fillStyle = stone(0, -s, sx * s * 2.6, s * .3, '#3e3a35', '#1c1a18'); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = .18; c.beginPath(); c.moveTo(sx * s * .8, -s * .25); c.lineTo(sx * s * 2.35, -s * .45); c.moveTo(sx * s * .8, -s * .1); c.lineTo(sx * s * 2, -s * .15); c.stroke(); c.strokeStyle = ink; c.lineWidth = .3;
    }
    // horns, swept back
    for (const sx of [-1, 1]) {
      c.beginPath(); c.moveTo(sx * s * .42, -s * .62); c.quadraticCurveTo(sx * s * .9, -s * 1.5, sx * s * 1.5, -s * 1.55); c.quadraticCurveTo(sx * s * 1, -s * 1.15, sx * s * .72, -s * .45); c.closePath();
      c.fillStyle = stone(0, -s * .5, sx * s * 1.5, -s * 1.5, '#6a645a', '#2a2622'); c.fill(); c.stroke();
    }
    // the head: a heavy skull narrowing to a snout
    const head = () => { c.beginPath(); c.moveTo(0, -s * .95); c.bezierCurveTo(s * .95, -s * .95, s * 1.1, -s * .1, s * .62, s * .55); c.quadraticCurveTo(s * .4, s * 1.35, 0, s * 1.5); c.quadraticCurveTo(-s * .4, s * 1.35, -s * .62, s * .55); c.bezierCurveTo(-s * 1.1, -s * .1, -s * .95, -s * .95, 0, -s * .95); c.closePath(); };
    head(); const hg = c.createRadialGradient(-s * .3, -s * .4, s * .1, 0, s * .2, s * 1.5); hg.addColorStop(0, '#7a746a'); hg.addColorStop(.55, '#4a4640'); hg.addColorStop(1, '#22201d'); c.fillStyle = hg; c.fill();
    c.save(); head(); c.clip();
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, -s * 2, s * 2, s * 4); // shadowed half
    c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = .16; c.beginPath(); c.moveTo(s * .15, -s * .9); c.lineTo(s * .3, -s * .55); c.lineTo(s * .18, -s * .3); c.moveTo(-s * .55, s * .2); c.lineTo(-s * .35, s * .45); c.stroke();
    c.fillStyle = 'rgba(90,110,60,.22)'; c.beginPath(); c.ellipse(-s * .5, -s * .7, s * .35, s * .18, -.4, 0, TAU); c.fill(); // a little moss
    c.restore();
    head(); c.stroke();
    // brow ridge and the eyes beneath it
    c.fillStyle = '#2a2622'; c.beginPath(); c.moveTo(-s * .78, -s * .28); c.quadraticCurveTo(0, -s * .05, s * .78, -s * .28); c.lineTo(s * .7, -s * .05); c.quadraticCurveTo(0, s * .12, -s * .7, -s * .05); c.closePath(); c.fill();
    c.fillStyle = `rgba(255,${Math.round(110 + 110 * glow)},40,${(.2 + .8 * glow).toFixed(2)})`;
    if (glow > .3) { c.shadowColor = '#ff7a2a'; c.shadowBlur = 2.5 * glow; }
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * s * .2, s * .02); c.lineTo(sx * s * .62, -s * .08); c.lineTo(sx * s * .5, s * .12); c.closePath(); c.fill(); }
    c.shadowBlur = 0;
    // the maw: open, teeth, fire inside when it spits
    c.fillStyle = '#0a0806'; c.beginPath(); c.moveTo(-s * .36, s * .78); c.quadraticCurveTo(0, s * .62, s * .36, s * .78); c.quadraticCurveTo(s * .2, s * 1.32, 0, s * 1.34); c.quadraticCurveTo(-s * .2, s * 1.32, -s * .36, s * .78); c.closePath(); c.fill();
    if (glow > .5 || fl > 0) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,140,50,${(.25 * glow + .6 * fl).toFixed(2)})`; c.beginPath(); c.ellipse(0, s * 1.02, s * .24, s * .24, 0, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; }
    c.fillStyle = '#b8b0a0'; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * s * .3, s * .78); c.lineTo(sx * s * .2, s * 1.02); c.lineTo(sx * s * .12, s * .74); c.closePath(); c.fill(); }
    c.fillStyle = '#18110d'; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * s * .12, s * 1.42, s * .06, s * .04, 0, 0, TAU); c.fill(); } // nostrils
    if (g.flash > 0) { c.globalCompositeOperation = 'lighter'; const fg = c.createRadialGradient(0, s * 1.5, 0, 0, s * 1.5, s * 1.1); fg.addColorStop(0, `rgba(255,200,110,${fl.toFixed(2)})`); fg.addColorStop(1, 'rgba(255,90,30,0)'); c.fillStyle = fg; c.beginPath(); c.arc(0, s * 1.5, s * 1.1, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; }
    if (crumble > 0) { c.fillStyle = '#4a4640'; for (let i = 0; i < 6; i++) { c.fillRect(Math.sin(i * 7.1) * s, s * .5 + crumble * s * (1 + i * .3), s * .18, s * .18); } }
    c.restore();
  }
  c.globalAlpha = 1;
}
function drawThreads(c) {
  for (const T of W.threads) {
    const warn = T.t < T.warn, k = warn ? T.t / T.warn : 1, out = T.t > T.warn + T.life ? clamp(1 - (T.t - T.warn - T.life) / .3, 0, 1) : 1;
    c.globalAlpha = out;
    if (warn) { c.strokeStyle = `rgba(230,220,255,${(.15 + .4 * k).toFixed(2)})`; c.lineWidth = .25; c.setLineDash([1.4, 1.4]); c.beginPath(); c.moveTo(T.ax, T.ay); c.lineTo(T.bx, T.by); c.stroke(); c.setLineDash([]); }
    else { c.strokeStyle = 'rgba(220,200,255,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(T.ax, T.ay); c.lineTo(T.bx, T.by); c.stroke(); c.strokeStyle = '#f4eeff'; c.lineWidth = .6; c.stroke(); }
  }
  c.globalAlpha = 1;
}
function drawBolts(c) {
  for (const b of W.bolts) {
    if (b.t < b.warn) { const k = b.t / b.warn; c.fillStyle = `rgba(255,240,170,${(.05 + .16 * k).toFixed(3)})`; c.fillRect(b.x - 3, 0, 6, 100); c.strokeStyle = `rgba(255,240,170,${(.3 + .5 * k).toFixed(2)})`; c.lineWidth = .3; c.setLineDash([2, 2]); c.beginPath(); c.moveTo(b.x, 0); c.lineTo(b.x, 100); c.stroke(); c.setLineDash([]); continue; }
    const k = clamp(1 - (b.t - b.warn) / (b.fire + .3), 0, 1), r = mulberry(Math.floor(b.seed * 1000 + b.t * 20));
    c.globalAlpha = k; c.globalCompositeOperation = 'lighter';
    for (const [col, lw] of [['rgba(160,200,255,.5)', 3], ['#fffbe0', 1]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); let x = b.x; c.moveTo(x, -4); for (let y = 0; y <= 104; y += 8) { x = b.x + (r() - .5) * 4; c.lineTo(x, y); } c.stroke(); }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  }
}
function drawMinions(c) {
  for (const m of W.minions) {
    const k = m.spawn > 0 ? 1 - m.spawn / .75 : 1, r = m.r * (.4 + .6 * k);
    c.globalAlpha = m.spawn > 0 ? .5 : 1;
    if (m.life - m.t < 2 && Math.floor(m.t * 8) % 2) c.globalAlpha = .45;
    const wob = Math.sin(m.t * 14) * .25;
    c.save(); c.translate(m.x, m.y); c.rotate(wob * .3);
    c.lineWidth = .35; c.strokeStyle = INK; c.lineJoin = 'round';
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * r * .6, -r * .2); c.lineTo(sx * r * 1.7, -r * .7); c.lineTo(sx * r * .7, r * .25); c.closePath(); c.fillStyle = '#79c84a'; c.fill(); c.stroke(); }
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = '#79c84a'; c.fill(); c.stroke();
    const lx = clamp((H.x - m.x) / 20, -1, 1) * r * .12, ly = clamp((H.y - m.y) / 20, -1, 1) * r * .12;
    for (const sx of [-1, 1]) { c.fillStyle = '#ffe46b'; c.beginPath(); c.arc(sx * r * .36, -r * .15, r * .27, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(sx * r * .36 + lx, -r * .15 + ly, r * .14, 0, TAU); c.fill(); }
    c.beginPath(); c.moveTo(-r * .45, -r * .55); c.lineTo(-r * .12, -r * .38); c.moveTo(r * .45, -r * .55); c.lineTo(r * .12, -r * .38); c.stroke();
    c.beginPath(); c.moveTo(-r * .4, r * .35); c.quadraticCurveTo(0, r * .7, r * .4, r * .35); c.stroke();
    c.restore();
  }
  c.globalAlpha = 1;
}
function drawLasers(c) {
  for (const L of W.lasers) {
    const warn = L.t < L.warn, k = warn ? L.t / L.warn : 0;
    const flick = warn && k > .78 ? (Math.sin(L.t * 70) > 0 ? 1 : .45) : 1;
    const ft = L.t - L.warn; let fade = 1;
    if (!warn && ft >= FIRE) fade = clamp(1 - (ft - FIRE) / .35, 0, 1);
    // everything except the safe spot
    c.save();
    c.beginPath(); c.rect(-2, -2, 104, 104);
    if (L.poly.length > 2) { c.moveTo(L.poly[0][0], L.poly[0][1]); for (let i = 1; i < L.poly.length; i++) c.lineTo(L.poly[i][0], L.poly[i][1]); c.closePath(); }
    c.clip('evenodd');
    if (warn) { c.fillStyle = `rgba(220,60,30,${((.05 + .12 * k) * flick).toFixed(3)})`; c.fillRect(-2, -2, 104, 104); }
    else { c.globalAlpha = fade; c.fillStyle = ft < FIRE ? '#d83a1a' : '#8a1a10'; c.fillRect(-2, -2, 104, 104); c.globalAlpha = 1; }
    for (const ln of L.lines) {
      const A = AXES[ln.ax];
      c.save(); c.rotate(A.a);
      for (const cc of ln.cs) {
        const x0 = cc - A.off;
        if (warn) { const lw = .3 + .35 * k; c.fillStyle = `rgba(255,170,110,${((.2 + .55 * k) * flick).toFixed(3)})`; c.fillRect(x0 - lw / 2, -200, lw, 400); }
        else { c.globalAlpha = fade; c.fillStyle = 'rgba(255,236,200,.85)'; c.fillRect(x0 - L.bw * .12, -200, L.bw * .24, 400); c.globalAlpha = 1; }
      }
      c.restore();
    }
    c.restore();
  }
}
// ---- warnings (v29): every one shows WHERE, WHICH WAY and HOW SOON. A filling countdown, a soft glow and a crisp edge.
const WARN = { hot: [255, 96, 52], ember: [255, 170, 96], safe: [255, 236, 190] };
const wcol = (rgb, a) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${clamp(a, 0, 1).toFixed(3)})`;
// diagonal hatching inside a rectangle (box units), drifting slowly
function hatch(c, x, y, w, h, a, gapU = 3.2) {
  if (w <= 0 || h <= 0) return;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = wcol(WARN.hot, a); c.lineWidth = .45;
  const off = (G.time * 6) % gapU; c.beginPath();
  for (let k = -h - gapU + off; k < w + gapU; k += gapU) { c.moveTo(x + k, y + h); c.lineTo(x + k + h, y); }
  c.stroke(); c.restore();
}
// v41: the warning for anything that flies at you: a red "!" in a circle; the pale ring around it counts down to the shot
function bangMark(c, x, y, k, a = 1, s = 1) {
  k = clamp(k, 0, 1); s *= 1.2; const r = 3 * s * (1 + .1 * Math.sin(G.time * 18) * (1 - k));
  c.save(); c.globalAlpha *= clamp(a, 0, 1);
  c.fillStyle = 'rgba(28,2,2,.82)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.lineWidth = .6 * s; c.strokeStyle = '#ff3b2f'; c.stroke();
  c.lineWidth = .5 * s; c.strokeStyle = 'rgba(255,220,205,.95)'; c.beginPath(); c.arc(x, y, r + .95 * s, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke();
  c.fillStyle = '#ff3b2f'; // the "!": a tapering bar and a dot
  c.beginPath(); c.moveTo(x - .66 * s, y - 1.95 * s); c.lineTo(x + .66 * s, y - 1.95 * s); c.lineTo(x + .32 * s, y + .5 * s); c.lineTo(x - .32 * s, y + .5 * s); c.closePath(); c.fill();
  c.beginPath(); c.arc(x, y + 1.32 * s, .44 * s, 0, TAU); c.fill();
  c.restore();
}
// a countdown arc: fills clockwise as the strike comes
function countArc(c, x, y, r, k, a = 1) {
  c.lineWidth = .55; c.strokeStyle = wcol(WARN.ember, .25 * a); c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
  c.lineWidth = .9; c.strokeStyle = wcol(k > .75 ? WARN.safe : WARN.ember, .95 * a); c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(k, 0, 1)); c.stroke();
}
function drawMarksInside(c) {
  for (const m of W.marks) {
    const k = m.dur ? clamp(m.t / m.dur, 0, 1) : 0, pulse = .5 + .5 * Math.sin(G.time * 14);
    if (m.type === 'safecol') { // v41: the one column that stays open: a pale lane with dashed edges
      const fade = clamp(m.t / .25, 0, 1) * clamp((m.dur - m.t) / .3, 0, 1), x0 = m.x - m.w / 2;
      c.fillStyle = wcol(WARN.safe, (.07 + .05 * pulse) * fade); c.fillRect(x0, 0, m.w, 100);
      c.strokeStyle = wcol(WARN.safe, .7 * fade); c.lineWidth = .5; c.setLineDash([2, 2]); c.lineDashOffset = -G.time * 10;
      c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0, 100); c.moveTo(x0 + m.w, 0); c.lineTo(x0 + m.w, 100); c.stroke(); c.setLineDash([]);
      continue; }
    if (m.type === 'column') { // a falling column: hatched lane, bright head line, chevrons falling the way the blades come
      const y0 = m.from || 0, x0 = m.x - m.w / 2;
      c.fillStyle = wcol(WARN.hot, .06 + .16 * k); c.fillRect(x0, y0, m.w, 100 - y0); hatch(c, x0, y0, m.w, 100 - y0, .12 + .25 * k);
      c.fillStyle = wcol(WARN.ember, .5 + .5 * k); c.fillRect(x0, y0, .5, 100 - y0); c.fillRect(x0 + m.w - .5, y0, .5, 100 - y0);
      c.fillStyle = wcol(WARN.safe, .4 + .5 * k); for (let yy = y0 + 6 + (G.time * 40) % 12; yy < 100; yy += 12) { c.beginPath(); c.moveTo(m.x - 1.6, yy); c.lineTo(m.x, yy + 1.8); c.lineTo(m.x + 1.6, yy); c.lineTo(m.x, yy + .8); c.fill(); }
      continue; }
    if (m.type === 'lane') { // the line something will dash or fly along
      const L = 170, ex = m.x + Math.cos(m.a) * L, ey = m.y + Math.sin(m.a) * L;
      c.strokeStyle = wcol(WARN.hot, .12 + .2 * k); c.lineWidth = 4.5; c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = wcol(WARN.ember, .45 + .5 * k); c.lineWidth = .5; c.setLineDash([2.4, 1.6]); c.lineDashOffset = -G.time * 18; c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(ex, ey); c.stroke(); c.setLineDash([]);
      // the countdown runs along the line
      c.strokeStyle = wcol(WARN.safe, .9); c.lineWidth = .9; c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(m.x + Math.cos(m.a) * L * k, m.y + Math.sin(m.a) * L * k); c.stroke();
      { let bx = m.x, by = m.y; for (let s2 = 0; s2 < 60 && (bx < 4.5 || bx > 95.5 || by < 4.5 || by > 95.5); s2++) { bx += Math.cos(m.a); by += Math.sin(m.a); } bangMark(c, bx, by, k); }
      continue; }
    if (m.type === 'nova') { c.strokeStyle = m.col; c.globalAlpha = 1 - k; c.lineWidth = 1.2; c.beginPath(); c.arc(m.x, m.y, m.r * (.3 + .7 * k), 0, TAU); c.stroke(); c.globalAlpha = 1; continue; }
    if (m.type === 'ring') { // something bursts HERE: a closing ring, four ticks, a countdown arc and the danger zone
      const R0 = lerp(13, 4.5, k * k);
      const g = c.createRadialGradient(m.x, m.y, 0, m.x, m.y, 12); g.addColorStop(0, wcol(WARN.hot, .28 * k)); g.addColorStop(1, wcol(WARN.hot, 0));
      c.fillStyle = g; c.beginPath(); c.arc(m.x, m.y, 12, 0, TAU); c.fill();
      c.strokeStyle = wcol(WARN.ember, .55 + .45 * k); c.lineWidth = .6; c.beginPath(); c.arc(m.x, m.y, R0, 0, TAU); c.stroke();
      c.save(); c.translate(m.x, m.y); c.rotate(G.time * 1.6); c.strokeStyle = wcol(WARN.safe, .8); c.lineWidth = .6;
      for (let q = 0; q < 4; q++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(R0 + .8, 0); c.lineTo(R0 + 2.6, 0); c.stroke(); } c.restore();
      bangMark(c, m.x, m.y, k, 1, .85);
      continue; }
    if (m.type === 'wallwarn') { // a wall comes from this side: red bars with a marked gap, and the safe corridor drawn across the whole field
      const a = m.x - m.gap / 2, bb = m.x + m.gap / 2, vert = m.side < 2, th = 2.4 + 1.2 * k;
      // the corridor: where you will be safe
      c.fillStyle = wcol(WARN.safe, .05 + .07 * k);
      if (vert) c.fillRect(a, 0, m.gap, 100); else c.fillRect(0, a, 100, m.gap);
      c.strokeStyle = wcol(WARN.safe, .3 + .45 * k); c.lineWidth = .45; c.setLineDash([2, 2]); c.lineDashOffset = -G.time * 10; c.beginPath();
      if (vert) { c.moveTo(a, 0); c.lineTo(a, 100); c.moveTo(bb, 0); c.lineTo(bb, 100); } else { c.moveTo(0, a); c.lineTo(100, a); c.moveTo(0, bb); c.lineTo(100, bb); } c.stroke(); c.setLineDash([]);
      // the bars along the edge it comes from, filling up as it nears
      const bars = vert ? [[0, a], [bb, 100]] : [[0, a], [bb, 100]];
      for (const [u0, u1] of bars) { if (u1 - u0 <= 0) continue;
        let x, y, w, h; const e = m.side === 1 || m.side === 3 ? 100 - th : 0;
        if (vert) { x = u0; y = e; w = u1 - u0; h = th; } else { x = e; y = u0; w = th; h = u1 - u0; }
        c.fillStyle = wcol(WARN.hot, .35 + .45 * k); c.fillRect(x, y, w, h); hatch(c, x, y, w, h, .5);
        // a soft shadow of the wall reaching in
        const deep = 10 * k, gx = vert ? 0 : 1; const g = vert ? c.createLinearGradient(0, m.side === 0 ? 0 : 100, 0, m.side === 0 ? deep + th : 100 - deep - th) : c.createLinearGradient(m.side === 2 ? 0 : 100, 0, m.side === 2 ? deep + th : 100 - deep - th, 0);
        g.addColorStop(0, wcol(WARN.hot, .25 * k)); g.addColorStop(1, wcol(WARN.hot, 0)); c.fillStyle = g;
        if (vert) c.fillRect(u0, m.side === 0 ? 0 : 100 - deep - th, u1 - u0, deep + th); else c.fillRect(m.side === 2 ? 0 : 100 - deep - th, u0, deep + th, u1 - u0); }
      // brackets on the gap
      c.strokeStyle = wcol(WARN.safe, .75 + .25 * pulse); c.lineWidth = .7; c.beginPath();
      if (vert) { const e = m.side === 0 ? 0 : 100, s2 = m.side === 0 ? 1 : -1; c.moveTo(a, e); c.lineTo(a, e + s2 * 4); c.moveTo(bb, e); c.lineTo(bb, e + s2 * 4); }
      else { const e = m.side === 2 ? 0 : 100, s2 = m.side === 2 ? 1 : -1; c.moveTo(e, a); c.lineTo(e + s2 * 4, a); c.moveTo(e, bb); c.lineTo(e + s2 * 4, bb); } c.stroke();
      continue; }
    if (m.type === 'slant') { // a slanted row of ash: the safe corridor along its path
      const pts = (u) => [[u, 0], [u + 100 * m.sl, 100]];
      const [p0, p1] = pts(m.u - m.gap / 2), [q0, q1] = pts(m.u + m.gap / 2);
      c.fillStyle = wcol(WARN.safe, .05 + .08 * k); c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.lineTo(q1[0], q1[1]); c.lineTo(q0[0], q0[1]); c.closePath(); c.fill();
      c.strokeStyle = wcol(WARN.safe, .35 + .5 * k); c.lineWidth = .45; c.setLineDash([2, 2]); c.lineDashOffset = -G.time * 10;
      c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); c.stroke(); c.setLineDash([]);
      c.fillStyle = wcol(WARN.hot, .35 + .45 * k); c.fillRect(0, 0, 100, 1.2 + k); hatch(c, 0, 0, 100, 1.2 + k, .5);
      continue; }
    if (m.type === 'orb' || m.type === 'emitter') { // a source of shots: a pulsing core with turning ticks (and its aim, for a fountain)
      const fade = clamp((m.dur - m.t) / .4, 0, 1) * clamp(m.t / .3, 0, 1), cx = m.x, cy = m.type === 'emitter' ? (m.side === 2 ? 98.5 : 1.5) : m.y;
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, 8); g.addColorStop(0, wcol(WARN.ember, .45 * fade)); g.addColorStop(1, wcol(WARN.ember, 0));
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, 8, 0, TAU); c.fill();
      c.save(); c.translate(cx, cy); c.rotate(G.time * 2.4); c.strokeStyle = wcol(WARN.safe, .7 * fade); c.lineWidth = .5;
      for (let q = 0; q < 6; q++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(3.2, 0); c.lineTo(4.4, 0); c.stroke(); } c.restore();
      c.fillStyle = wcol(WARN.safe, (.75 + .25 * pulse) * fade); c.beginPath(); c.arc(cx, cy, 1.5, 0, TAU); c.fill();
      if (m.aim != null) { c.strokeStyle = wcol(WARN.ember, .55 * fade); c.lineWidth = .6; c.setLineDash([1.8, 1.8]); c.lineDashOffset = -G.time * 20; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(m.aim) * 26, cy + Math.sin(m.aim) * 26); c.stroke(); c.setLineDash([]); }
      if (m.type === 'emitter' && m.aim == null) { const hw = (m.w || 9) / 2; c.fillStyle = wcol(WARN.hot, .07 * fade); c.fillRect(cx - hw, 0, hw * 2, 100); } // the curtain under the cloud
      if (m.type === 'emitter' && m.t < .95) bangMark(c, clamp(cx, 5, 95), m.side === 2 ? 93 : 7, m.t / .85, clamp((.95 - m.t) / .15, 0, 1));
      continue; }
  }
}
// an edge mark: something comes in HERE - a glowing notch on the wall, an arrow pointing in, and a countdown
function drawEdgeMarks(c) {
  for (const m of W.marks) {
    if (m.type !== 'edge') continue;
    const k = m.dur ? clamp(m.t / m.dur, 0, 1) : 0, iv = [[0, 1], [-1, 0], [0, -1], [1, 0]][m.side] || [0, 1];
    c.save(); c.translate(m.x, m.y); c.rotate([Math.PI / 2, Math.PI, -Math.PI / 2, 0][m.side]);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 9); g.addColorStop(0, wcol(WARN.hot, .55)); g.addColorStop(1, wcol(WARN.hot, 0));
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 9, -Math.PI / 2, Math.PI / 2); c.fill();
    c.restore();
    bangMark(c, clamp(m.x + iv[0] * 4.6, 4.5, 95.5), clamp(m.y + iv[1] * 4.6, 4.5, 95.5), k); // v41: a red "!" where it comes in
  }
}
function drawPad(c) {
  if (!['ready', 'paused', 'play'].includes(G.phase)) return;
  const p = pad, waiting = G.phase !== 'play', on = ptr.down && !waiting;
  c.save();
  // the touch square: a copy of the box, slide anywhere inside it
  c.beginPath(); c.roundRect(p.sx, p.sy, p.s, p.s, 18);
  c.fillStyle = on ? 'rgba(217,171,76,.06)' : 'rgba(217,200,170,.035)'; c.fill();
  c.lineWidth = 1.5; c.strokeStyle = on ? 'rgba(232,121,43,.5)' : 'rgba(200,170,110,.25)'; c.stroke();
  c.fillStyle = 'rgba(200,170,110,.07)';
  for (let i = 1; i < 4; i++) { c.fillRect(p.sx + p.s * i / 4 - .5, p.sy + 10, 1, p.s - 20); c.fillRect(p.sx + 10, p.sy + p.s * i / 4 - .5, p.s - 20, 1); }
  const [hx, hy] = boxToPad(H.x, H.y);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  if (waiting) {
    const cx = p.sx + p.s / 2, cy = p.sy + p.s / 2, r = Math.max(26, p.s * .15) + Math.sin(G.time * 5) * 3;
    const ownThumb = typeof drawThumbSprite === 'function' && imgOk(artImg('ui/thumb')); // v40: the user's thumb has its own ring of fire
    c.fillStyle = 'rgba(232,121,43,.1)'; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
    if (!ownThumb) { c.strokeStyle = 'rgba(232,150,70,.85)'; c.lineWidth = 2.5; c.setLineDash([6, 6]); c.lineDashOffset = -G.time * 12; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); c.setLineDash([]); }
    (typeof drawThumbSprite === 'function' ? drawThumbSprite : drawPointHand)(c, cx, cy + 4, Math.max(16, r * .62), G.time); // v40: the user's thumb // v39: a hand pointing up at the arena
    c.font = `600 14px ${SERIF}`; c.fillStyle = 'rgba(230,220,203,.92)';
    c.fillText(G.phase === 'paused' ? tl('Touch here to continue') : tl('Touch here to start'), cx, cy + r + 18);
  } else {
    c.fillStyle = 'rgba(200,40,40,.55)'; c.beginPath(); c.arc(hx, hy, 4.5, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(200,170,110,.25)'; c.lineWidth = 1.5; c.beginPath(); c.arc(ptr.sx, ptr.sy, 24, 0, TAU); c.stroke();
  }
  c.restore();
}// v39: a pale hand in a dark sleeve, the index finger raised towards the arena, tapping gently
function drawPointHand(c, x, y, s, t) {
  const tap = Math.max(0, Math.sin(t * 3.2)) ** 3 * .14;
  c.save(); c.translate(x, y - tap * s); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  const ink = '#2e1f16', lw = .055;
  // the shadow it casts on the square
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(.22, 1.28 + tap, .78, .13, 0, 0, TAU); c.fill();
  // the sleeve: dark wool with a worn gold hem
  const sl = c.createLinearGradient(-.5, .78, .98, 1.2); sl.addColorStop(0, '#3a2a20'); sl.addColorStop(.5, '#241912'); sl.addColorStop(1, '#140e0a');
  c.fillStyle = sl; c.beginPath(); c.moveTo(-.5, .78); c.lineTo(.98, .78); c.lineTo(1.04, 1.24); c.quadraticCurveTo(.25, 1.32, -.56, 1.24); c.closePath(); c.fill();
  c.strokeStyle = ink; c.lineWidth = lw; c.stroke();
  c.strokeStyle = '#c9a050'; c.lineWidth = .07; c.beginPath(); c.moveTo(-.48, .86); c.lineTo(.97, .86); c.stroke();
  c.strokeStyle = 'rgba(201,160,80,.45)'; c.lineWidth = .03; c.beginPath(); c.moveTo(-.5, .95); c.lineTo(.99, .95); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .03; for (const fx of [-.1, .3, .7]) { c.beginPath(); c.moveTo(fx, 1); c.quadraticCurveTo(fx + .05, 1.12, fx + .02, 1.25); c.stroke(); }
  const skin = (y0, y1) => { const g = c.createLinearGradient(-.4, y0, .9, y1); g.addColorStop(0, '#f1e0c8'); g.addColorStop(.55, '#d9bd9c'); g.addColorStop(1, '#a9876a'); return g; };
  // the palm and the back of the hand
  c.fillStyle = skin(-.2, .85); c.beginPath(); c.moveTo(-.36, .8); c.quadraticCurveTo(-.44, .2, -.24, -.08); c.lineTo(.86, -.04); c.quadraticCurveTo(.98, .35, .9, .8); c.closePath(); c.fill();
  c.strokeStyle = ink; c.lineWidth = lw; c.stroke();
  // the three curled fingers, their knuckles in a row
  for (let i = 0; i < 3; i++) {
    const fx = .12 + i * .25, top = -.2 + i * .05;
    c.fillStyle = skin(top, top + .5); c.beginPath(); c.moveTo(fx, top + .5); c.lineTo(fx, top + .12); c.quadraticCurveTo(fx, top - .04, fx + .125, top - .04); c.quadraticCurveTo(fx + .25, top - .04, fx + .25, top + .12); c.lineTo(fx + .25, top + .5); c.closePath(); c.fill();
    c.strokeStyle = ink; c.lineWidth = lw; c.stroke();
    c.strokeStyle = 'rgba(120,80,55,.55)'; c.lineWidth = .028; c.beginPath(); c.moveTo(fx + .05, top + .2); c.quadraticCurveTo(fx + .125, top + .25, fx + .2, top + .2); c.stroke(); // the crease of the curled joint
    c.fillStyle = 'rgba(255,240,220,.45)'; c.beginPath(); c.ellipse(fx + .09, top + .06, .045, .025, -.3, 0, TAU); c.fill(); // light on the knuckle
  }
  // the raised index finger
  c.fillStyle = skin(-1.3, -.1); c.beginPath(); c.moveTo(-.25, -.02); c.lineTo(-.25, -1.12); c.quadraticCurveTo(-.25, -1.3, -.08, -1.3); c.quadraticCurveTo(.1, -1.3, .1, -1.12); c.lineTo(.12, -.02); c.closePath(); c.fill();
  c.strokeStyle = ink; c.lineWidth = lw; c.stroke();
  c.fillStyle = 'rgba(255,248,236,.5)'; c.beginPath(); c.roundRect(-.2, -1.15, .07, .9, .035); c.fill(); // the light along its edge
  c.fillStyle = '#f2ddd0'; c.strokeStyle = 'rgba(110,70,50,.7)'; c.lineWidth = .025; c.beginPath(); c.roundRect(-.17, -1.24, .19, .22, .08); c.fill(); c.stroke(); // the nail
  c.strokeStyle = 'rgba(120,80,55,.6)'; c.lineWidth = .03;
  for (const cy of [-.78, -.45]) { c.beginPath(); c.moveTo(-.2, cy); c.quadraticCurveTo(-.07, cy + .04, .06, cy); c.stroke(); c.beginPath(); c.moveTo(-.17, cy + .05); c.quadraticCurveTo(-.07, cy + .08, .03, cy + .05); c.stroke(); }
  // the thumb, folded across the curled fingers
  c.fillStyle = skin(.1, .6); c.beginPath(); c.moveTo(-.38, .5); c.quadraticCurveTo(-.3, .2, .05, .16); c.quadraticCurveTo(.42, .12, .5, .24); c.quadraticCurveTo(.5, .36, .3, .38); c.quadraticCurveTo(0, .4, -.2, .62); c.closePath(); c.fill();
  c.strokeStyle = ink; c.lineWidth = lw; c.stroke();
  c.fillStyle = '#efd8c8'; c.strokeStyle = 'rgba(110,70,50,.6)'; c.lineWidth = .02; c.beginPath(); c.ellipse(.38, .25, .1, .07, -.15, 0, TAU); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(120,80,55,.45)'; c.lineWidth = .028; c.beginPath(); c.moveTo(-.28, .62); c.quadraticCurveTo(.2, .48, .62, .64); c.stroke(); // the line of the palm
  // a soft glow at the fingertip, where it points
  c.globalCompositeOperation = 'lighter'; const gl = c.createRadialGradient(-.07, -1.38, 0, -.07, -1.38, .4); gl.addColorStop(0, `rgba(255,200,120,${(.35 + tap * 2).toFixed(3)})`); gl.addColorStop(1, 'rgba(255,200,120,0)');
  c.fillStyle = gl; c.beginPath(); c.arc(-.07, -1.38, .4, 0, TAU); c.fill();
  c.restore();
}
function drawHeart(c) {
  if (G.phase === 'dead') return;
  const waiting = G.phase === 'ready' || G.phase === 'paused';
  if (waiting) { c.strokeStyle = 'rgba(244,234,213,.35)'; c.lineWidth = .5; c.beginPath(); c.arc(H.x, H.y, 7 + Math.sin(G.time * 5) * 1, 0, TAU); c.stroke(); }
  if (R.shield > 0 && G.phase !== 'bossdie') {
    c.save(); c.translate(H.x, H.y); c.rotate(G.time * 1.5);
    c.strokeStyle = 'rgba(255,217,138,.9)'; c.lineWidth = .6; c.setLineDash([2, 1.5]);
    c.beginPath(); c.arc(0, 0, 5.2, 0, TAU); c.stroke(); c.setLineDash([]); c.restore();
  }
  c.globalAlpha = H.inv > 0 && Math.floor(G.time * 16) % 2 === 0 ? .3 : 1;
  drawHeartSkin(c, H.x, H.y, 4.6 * (waiting ? 1 + Math.sin(G.time * 5) * .06 : 1), settings.skin, G.time);
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------- HUD
function setHTML(el, key, val) { if (hudCache[key] !== val) { hudCache[key] = val; el.innerHTML = val; return true; } return false; }
function updateHUD() {
  if (!R || !run) return;
  // HP and FP bars grow with Vigor and Mind, like the old games
  const hpW = clamp(stats.maxHP / 1200, .45, 1), fpW = clamp(stats.maxFP / 200, .3, 1) * hpW;
  const hpE = $('#hHP'), fpE = $('#hFP');
  if (hudCache.hpW !== hpW) { hudCache.hpW = hpW; hpE.style.width = (hpW * 100).toFixed(1) + '%'; fpE.style.width = (fpW * 100).toFixed(1) + '%'; }
  $('#hHPfill').style.transform = `scaleX(${clamp(run.hp / stats.maxHP, 0, 1).toFixed(4)})`;
  $('#hHPlag').style.transform = `scaleX(${clamp((G.hpLag == null ? run.hp : G.hpLag) / stats.maxHP, 0, 1).toFixed(4)})`;
  $('#hFPfill').style.transform = `scaleX(${clamp((R.fp || 0) / stats.maxFP, 0, 1).toFixed(4)})`;
  fpE.style.visibility = R.spells && R.spells.length ? '' : 'hidden';
  setHTML($('#hShield'), 's', R.shield > 0 ? svg('shield', 2.2) + '×' + R.shield : '');
  $('#hShield').classList.toggle('on', R.shield > 0);
  setHTML($('#hMoney'), 'm', soulsHTML(run.souls));
  if (R.boss) {
    const B = R.boss;
    setHTML($('#bbName'), 'bn', `${B.def.name}${R.debuff ? `<span class="debuff">${DEBUFFS[R.debuff].name}</span>` : ''}`);
    $('#bbHp').style.transform = `scaleX(${(B.hp / B.max).toFixed(4)})`;
    $('#bbLag').style.transform = `scaleX(${(B.lag / B.max).toFixed(4)})`;
    $('#bbBar').classList.remove('catch');
    const pbE = $('#bbPB'), pbV = R.best != null && R.best < 1 ? R.best : null;
    if (hudCache.pb !== pbV) { hudCache.pb = pbV; pbE.classList.toggle('on', pbV != null); if (pbV != null) pbE.style.left = (pbV * 100).toFixed(2) + '%'; }
    const Wp = stats.weapon, bu = (Wp.fx === 'bleed' || Wp.fx === 'frost' || Wp.fx === 'poison'), bb = $('#bbBuild');
    if (bb) { bb.classList.toggle('on', bu); if (bu) { if (hudCache.buc !== Wp.fx) { hudCache.buc = Wp.fx; bb.style.setProperty('--c', WFX[Wp.fx].col); } $('#bbBuildFill').style.transform = `scaleX(${clamp((R.fxN || 0) / (Wp.fxN || 4), 0, 1).toFixed(3)})`; } }
  } else if (R.critter) {
    const bb = $('#bbBuild'); if (bb) bb.classList.remove('on');
    const C = R.critter;
    let txt = '', frac = 0;
    if (C.game === 'cups') { txt = (C.rounds > 1 ? tl('Round {0}/{1}', C.round, C.rounds) + ' · ' : '') + (C.stage === 'pick' ? tl('Which cup hides the prize?') : tl('Keep your eye on the prize')); frac = (C.round - 1 + (C.stage === 'pick' || C.stage === 'reveal' ? 1 : C.done / C.swaps)) / C.rounds; }
    else if (C.game === 'maze') { txt = `${tl('Reach the prize')} · ${triesTxt(C.tries)} · ${Math.max(0, Math.ceil(C.left))}s`; frac = C.left / C.time; }
    else { txt = (C.rounds > 1 ? tl('Round {0}/{1}', C.round, C.rounds) + ' · ' : '') + (C.stage === 'input' ? tl('Your turn {0}/{1}', C.idx, simonLen(C)) : tl('Watch the lights')) + ` · ${triesTxt(C.tries)}`; frac = (C.round - 1 + (C.stage === 'input' ? C.idx / simonLen(C) : 0)) / C.rounds; }
    setHTML($('#bbName'), 'bn', txt);
    $('#bbHp').style.transform = `scaleX(${clamp(frac, 0, 1).toFixed(4)})`;
    $('#bbLag').style.transform = 'scaleX(0)';
    $('#bbBar').classList.add('catch'); $('#bbPB').classList.remove('on'); hudCache.pb = undefined;
  }
  const J = (run.journey || 1) > 1 ? `<small>${tl('JOURNEY {0}', run.journey)}</small>` : '';
  setHTML($('#hMid'), 'mid', run.rush ? tl('BOSS RUSH {0}/{1}', run.rushIdx + 1, FINAL_WORLD) + J : R.mode === 'catch' ? tl('PRIZE GAME') + J : '');
  // the strip under the arena: equipped spells and how close each is
  setHTML(perkrowEl, 'pr', R.spells && R.spells.length ? spellRowHTML() : ''); // v62: a charge bar per spell (parry.js)
}
const fightTag = (cfg) => run.rush ? tl('BOSS RUSH · {0} OF {1}', run.rushIdx + 1, FINAL_WORLD) : cfg.secret ? tl('A HORROR OF THE SOUR WATER') : cfg.k === 5 ? tl('CHAPTER {0} · THE KING', run.world) : cfg.k === 4 ? tl('CHAPTER {0} · THE COMMANDER', run.world) : tl('CHAPTER {0} · FOE {1}', run.world, cfg.k);
let boxCache = '';
function updateBoxMsg() {
  let h = '';
  if (G.showArena && R) {
    if (G.phase === 'ready') {
      if (R.mode === 'catch') { const C = R.critter, g = CATCH_GAMES[C.game]; h = `<div class="bm-top"><small>${tl('A TRIAL')}</small><big>${g.name}</big><p>${g.how(C)}</p></div>`; }
    } else if (G.phase === 'paused') h = `<div class="bm-top"><big>${tl('Paused')}</big><p>${tl('Touch the square below to carry on.')}</p></div>`;
    else if (G.phase === 'play') { if (G.goT > 0) h = `<div class="bm-mid go">${G.banner || tl('Fight')}</div>`; else if (G.hintT > 0 && G.hint) h = `<div class="bm-top hint">${G.hint}</div>`; } // v73: no attack name over the box any more (the red eyes and the tell sound announce it)
    else if (G.phase === 'bossdie') h = '';
    else if (G.phase === 'caught') h = `<div class="bm-mid clear">${tl('Prize Claimed')}</div>`;
    else if (G.phase === 'fled' && G.endT > .2) h = `<div class="bm-mid dead">${tl('You Lost')}</div>`;
    else if (G.phase === 'dead') h = '';
  }
  if (h !== boxCache) { boxCache = h; boxmsg.innerHTML = h; }
}

// ---------------------------------------------------------------- input
function ptrPos(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
function ptrMove(e) {
  const [x, y] = ptrPos(e), k = (SENS[settings.sens] || SENS.normal) / box.u;
  ptr.dx += (x - ptr.lx) * k; ptr.dy += (y - ptr.ly) * k; ptr.lx = x; ptr.ly = y; ptr.sx = x; ptr.sy = y;
}
cv.addEventListener('pointerdown', (e) => {
  Snd.init();
  if (ptr.id !== null) return;
  ptr.id = e.pointerId; ptr.down = true; ptr.holdT = 0;
  try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  [ptr.lx, ptr.ly] = ptrPos(e); ptr.sx = ptr.lx; ptr.sy = ptr.ly; ptr.dx = ptr.dy = 0; e.preventDefault();
  if (G.phase === 'play') regrab(); // the fight began from the intro window: the heart stays put when the thumb lands
});
cv.addEventListener('pointermove', (e) => {
  if (e.pointerId !== ptr.id) return;
  if (e.getCoalescedEvents) { const ce = e.getCoalescedEvents(); if (ce.length) { for (const p of ce) ptrMove(p); e.preventDefault(); return; } }
  ptrMove(e); e.preventDefault();
});
function ptrUp(e) { if (e.pointerId !== ptr.id) return; ptr.id = null; ptr.down = false; if (G.phase === 'play') pauseGame(); }
cv.addEventListener('pointerup', ptrUp);
cv.addEventListener('pointercancel', ptrUp);
cv.addEventListener('lostpointercapture', ptrUp);
cv.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (e.target === cv) e.preventDefault(); }, { passive: false });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (G.phase === 'play') pauseGame(); ptr.id = null; ptr.down = false; Snd.suspend(); }
  else if (Snd.ctx) Snd.init();
});
window.addEventListener('blur', () => { if (G.phase === 'play') { ptr.id = null; ptr.down = false; pauseGame(); } });
$('#hPause').addEventListener('click', () => { Snd.init(); Snd.click(); pauseGame(); });

// ---------------------------------------------------------------- v14: blood, boss weapons, the second phase, the arena's backdrop
// blood: the user's 4 x 2 sheet (art/fx/blood.webp) bursts out of the foe on every hit and while it dies
function bloodBurst(ox, oy, s) { if (!R || !R.boss) return; R.blood = R.blood || []; if (R.blood.length > 10) R.blood.shift(); R.blood.push({ ox, oy, s, t0: G.time, rot: rand(-.7, .7), flip: Math.random() < .5 }); }
function drawBlood(c, x, y, S) {
  if (!R.blood || !R.blood.length) return;
  const im = artImg('fx/blood'); if (!imgOk(im)) return;
  const fw = im.naturalWidth / 4, fh = im.naturalHeight / 2;
  for (let i = R.blood.length - 1; i >= 0; i--) {
    const b = R.blood[i], f = Math.floor((G.time - b.t0) / .055); if (f >= 8) { R.blood.splice(i, 1); continue; }
    const d = S * 1.5 * b.s;
    c.save(); c.translate(x + b.ox * S, y + b.oy * S); c.rotate(b.rot); if (b.flip) c.scale(-1, 1);
    c.drawImage(im, (f % 4) * fw, Math.floor(f / 4) * fh, fw, fh, -d / 2, -d * fh / fw / 2, d, d * fh / fw); c.restore();
  }
}
function weaponAbility(ab, dmg, col, ba) {
  const B = R.boss;
  if (ab === 'ward' && R.hitN % 10 === 0 && R.shield < (stats.blocks || 0) + 1) { R.shield++; pop(H.x, H.y - 7, tl('WARDED'), '#ffd98a', true); Snd.block(); }
  else if (ab === 'still') { if (R.hitN % 4 === 0) R.stillT = Math.max(R.stillT || 0, 1.5); }
  else if (ab === 'echo' && Math.random() < .3) later(.18, () => { if (G.phase === 'play' && R.boss) { const b1 = bossArena(); bossHit(dmg * .6, col, true); pop(b1.x + rand(-8, 8), b1.y + 6, fmtDmg(dmg * .6), col || '#c8b4ff'); } });
  else if (ab === 'kindle') spellCharge(.5); // v62: each hit charges the spells half again
  else if (ab === 'storm' && R.hitN % 6 === 0) { R.stunT = Math.max(R.stunT, 1); pop(ba.x, ba.y - 12, tl('STUNNED'), '#ffe27a', true); G.bolt = .3; }
  else if (ab === 'drink') { const v = HEAL_REF * .01; heal(v); pop(H.x, H.y - 7, heartTxt(v), '#c0182a'); }
  else if (ab === 'mirror') { let n = 0; for (const b of W.bullets) if (!b.fade && Math.hypot(b.x - H.x, b.y - H.y) < 12) { b.fade = true; b.t = 0; n++; } if (n) burstParts(H.x, H.y, 14, '#c8b4ff', 30, .4); }
}
// some kings rise again at half health: a breath, a roar, and then they fight harder and burn
function phaseTwo() {
  const B = R.boss; R.p2 = true;
  popAllBullets(); clearHaz(); R.main.p = null; R.main.pre = null; if (R.side) R.side.p = null; W.lasers.length = 0; W.marks.length = 0; R.breathT = 0;
  R.stunT = Math.max(R.stunT, 1.8); R.d += .45; R.speedK *= 1.08; R.gapK *= .85;
  R.pool = [...new Set(R.pool.concat(['spiral', 'chase', WORLDS[B.def.area].sig]))].filter((k) => PAT[k]);
  G.banner = tl('Phase Two'); G.goT = 1.6; G.flash = Math.max(G.flash, .6); G.shake = Math.max(G.shake, 1.2);
  Snd.fx('dragon', .85); Snd.dark(); buzz([80, 40, 160]);
  for (let i = 0; i < 3; i++) bloodBurst(rand(-.3, .3), rand(-.3, .1), 1.5);
  bossSay('half', true);
}
// the painting of the chapter behind the fight, cut around the spot of the map where the foe waits
function setArenaBg(cfg) {
  const el = document.getElementById('arenabg'); if (!el) return;
  if (!cfg || !run) { el.className = ''; return; }
  const n = cfg.node != null && run.map && run.map.nodes[cfg.node], w = Math.min(run.world, FINAL_WORLD);
  const px = n ? n.x * 100 : 55, py = n ? n.y * 100 : 22;
  el.style.backgroundImage = `url(art/bg/${String(w).padStart(2, '0')}.webp)`;
  el.style.backgroundPosition = `${px.toFixed(1)}% ${py.toFixed(1)}%`;
  const look = cfg.mode === 'catch' ? 'trial' : cfg.k === 5 || cfg.secret ? 'grand' : 'on';
  el.className = 'on' + (look === 'grand' ? ' grand' : '') + (look === 'trial' ? ' trial' : '');
  const src = `art/bg/${String(w).padStart(2, '0')}.webp`;
  const want = el.dataset.want = src + '|' + look;
  bakeArenaBg(src, look, (url) => { if (el.dataset.want === want && el.classList.contains('on')) { el.style.backgroundImage = `url(${url})`; el.classList.add('baked'); } });
}
// v73: the painting used to be dimmed, greyed and blurred by a CSS filter, which the phone redid over the whole screen
// every frame (the kings' light rays move inside it). Now it is done once: drawn small (stretching it back up softens it
// like the blur did), darkened and greyed on a canvas, and shown as a plain picture.
const ABG_LOOK = { on: [.4, .72, 1.6, 1.75], grand: [.55, .95, 1, 2.15], trial: [.3, .5, 2.5, 1.75] }; // brightness, saturation, blur px, size
const abgCache = new Map();
function bakeArenaBg(src, look, done) {
  const key = src + '|' + look;
  if (abgCache.has(key)) { const u = abgCache.get(key); if (u) done(u); return; }
  abgCache.set(key, null);
  const img = new Image();
  img.onload = () => {
    try {
      const [br, sat, bl, size] = ABG_LOOK[look];
      const shown = Math.max(400, (app.clientHeight || innerHeight) * 1.06 * size); // CSS px tall on screen
      const h = Math.max(120, Math.round(shown / (1 + bl * 1.2))), wd = Math.round(img.naturalWidth * h / img.naturalHeight);
      const oc = document.createElement('canvas'); oc.width = wd; oc.height = h;
      const o = oc.getContext('2d'); o.imageSmoothingQuality = 'high';
      o.drawImage(img, 0, 0, wd, h);
      o.globalCompositeOperation = 'saturation'; o.fillStyle = `rgba(128,128,128,${(1 - sat).toFixed(3)})`; o.fillRect(0, 0, wd, h);
      o.globalCompositeOperation = 'source-over'; o.fillStyle = `rgba(0,0,0,${(1 - br).toFixed(3)})`; o.fillRect(0, 0, wd, h);
      oc.toBlob((b) => { if (!b) { abgCache.delete(key); return; } const u = URL.createObjectURL(b); abgCache.set(key, u); done(u); }, 'image/jpeg', .9);
    } catch (e) { abgCache.delete(key); } // it stays the filtered painting
  };
  img.onerror = () => abgCache.delete(key);
  img.src = src;
}

// white ash: flakes that flutter, sway and drift up as a felled foe falls apart
function ashFlake(x, y, burst) {
  const a = rand(0, TAU), v = burst > 1 ? rand(40, 160) : rand(4, 20);
  return { k: 'ash', x, y, vx: Math.cos(a) * v, vy: -rand(30, 80) - (burst > 1 ? Math.abs(Math.sin(a)) * v * .6 : 0), g: -10, t: 0, life: rand(1.4, 2.6), col: pick(['#f4f1ea', '#e6e1d8', '#d2ccc2', '#b9b2a8', '#ffffff']), sz: rand(1.6, 3.4), spin: rand(-4, 4), ph: rand(0, TAU), sw: rand(1.5, 3.5), ember: Math.random() < .18 ? 'rgba(255,170,90,.8)' : null };
}

// a lasting condition on the foe (burning, shocked, frozen, rotting): the painted effect sheets play in a loop over it,
// each loop at a new spot, staggered so the foe never looks stamped
function statusFx(c, key, cat, x, y, s, n, glow) {
  R.sfx = R.sfx || {}; const L = R.sfx[key] = R.sfx[key] || [];
  while (L.length < n) L.push({ src: pick(hitSheets(cat)), t0: G.time + L.length * .33, ox: rand(-.35, .35), oy: rand(-.45, .3), s: rand(.8, 1.05) });
  for (const h of L) {
    let f = Math.floor((G.time - h.t0) * 24); if (f < 0) continue;
    if (f >= 20) { Object.assign(h, { src: pick(hitSheets(cat)), t0: G.time, ox: rand(-.35, .35), oy: rand(-.45, .3), s: rand(.8, 1.05) }); f = 0; }
    const im = artImg(h.src); if (!imgOk(im)) continue;
    const fw = im.naturalWidth / 5, fh = im.naturalHeight / 4, d = s * 1.6 * h.s;
    c.save(); if (glow) c.globalCompositeOperation = "lighter"; c.globalAlpha = 1;
    c.drawImage(im, (f % 5) * fw, Math.floor(f / 5) * fh, fw, fh, x + h.ox * s - d / 2, y + h.oy * s - d / 2, d, d); c.restore();
  }
}

// ---------------------------------------------------------------- turning to ash
// the foe is frozen in its last pose on a canvas of its own; it greys, an ember line runs down it from the top,
// and every piece behind the line falls away as a flake of ash
function dissolveBoss(c, B, x, y, S, st, dpr, k, grey) {
  let D = G.dis;
  if (!D || D.id !== B.id) {
    const size = Math.ceil(S * 3.4), oc = document.createElement('canvas'), q = Math.min(dpr, 2);
    oc.width = oc.height = Math.ceil(size * q); const o = oc.getContext('2d'); o.setTransform(q, 0, 0, q, 0, 0);
    renderBoss(o, B.id, size / 2, size / 2, S, Object.assign({}, st, { hurt: 0, tint: 0, blink: false, attack: 0 }), q);
    const N = 64, cs = size / N, px = oc.width, data = o.getImageData(0, 0, px, px).data, cells = [];
    let top = N, bot = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const sx = Math.floor((i + .5) * cs * q), sy = Math.floor((j + .5) * cs * q), a = data[(sy * px + sx) * 4 + 3];
      if (a < 20) continue; top = Math.min(top, j); bot = Math.max(bot, j);
      cells.push({ i, j, r: data[(sy * px + sx) * 4], g: data[(sy * px + sx) * 4 + 1], b: data[(sy * px + sx) * 4 + 2] });
    }
    for (const ce of cells) ce.die = .04 + .78 * (ce.j - top) / Math.max(1, bot - top) + Math.random() * .16 + Math.sin(ce.i * 1.7) * .03;
    D = G.dis = { id: B.id, oc, o, size, cs, cells, q };
  }
  const { o, size, cs } = D, x0 = x - size / 2, y0 = y - size / 2;
  for (const ce of D.cells) {
    if (ce.gone) continue;
    if (ce.die <= k) { // this piece breaks off
      ce.gone = true; o.clearRect(ce.i * cs - .5, ce.j * cs - .5, cs + 1, cs + 1);
      if (Math.random() < .16) { const f = ashFlake(x0 + (ce.i + .5) * cs, y0 + (ce.j + .5) * cs, 1), lum = (ce.r + ce.g + ce.b) / 3, m = .55;
        f.col = `rgb(${Math.round(ce.r * (1 - m) + 225 * m)},${Math.round(ce.g * (1 - m) + 220 * m)},${Math.round(ce.b * (1 - m) + 212 * m)})`; f.sz = rand(1, 2.2) + lum / 300; f.vy -= 20; SP.push(f); }
    } else if (ce.die <= k + .05 && !ce.lit) { ce.lit = true; o.save(); o.globalCompositeOperation = 'source-atop'; o.fillStyle = 'rgba(255,140,50,.5)'; o.beginPath(); o.arc((ce.i + .5) * cs, (ce.j + .5) * cs, cs * .9, 0, TAU); o.fill(); o.restore(); }
  }
  c.save();
  if ('filter' in c) c.filter = `grayscale(${(grey * .85).toFixed(2)}) brightness(${(1 - .25 * grey).toFixed(2)}) contrast(${(1 + .15 * grey).toFixed(2)})`;
  c.drawImage(D.oc, x0, y0, size, size); c.restore();
  // the ember line, glowing where it eats into the foe
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const ce of D.cells) if (!ce.gone && ce.die <= k + .035) { const fl = .5 + .5 * Math.random(); c.fillStyle = `rgba(255,${Math.round(110 + 90 * fl)},50,${(.16 * fl).toFixed(3)})`; c.beginPath(); c.arc(x0 + (ce.i + .5) * cs, y0 + (ce.j + .5) * cs, cs * 1.6, 0, TAU); c.fill(); }
  c.restore();
}
