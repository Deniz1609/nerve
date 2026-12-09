'use strict';
// =====================================================================
// SILENT SOULS v78 - finale: a felled foe is a spectacle. At the killing blow the picture inverts for a heartbeat
// and every shot still in the air turns to light and is pulled into your heart. While the foe bleeds, rays break out
// of it and a swell rises; when it bursts, shockwaves roll across the screen and its soul streams into your heart as
// motes that count up the souls you won, each one a rising note, and a chord when the last one lands. Kings and
// horrors burn gold and give more. It is drawn on a canvas of its own, over the banner, and only while it plays.
// =====================================================================
const FN = { on: false, t: 0, sp: [], mo: [], rg: [], inv: 0, glow: 0, pop: 0, got: 0, n: 0, total: 0, gold: false, burst: false, swell: false, done: 0, tickT: 0, cv: null, x: null };
const FN_SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093]; // the motes climb this scale
const fnLow = () => settings.gfxFx === 'low';
const fnHeart = () => [box.x + H.x * box.u, box.y + H.y * box.u];
const fnTimes = () => { const L = G.longDeath ? 9.4 : 7.6; return [L, L - 4.6]; }; // the same clock as game.js: [whole death, the burst]
const FN_RAY = {};
function fnRay(rgb) { // one long tapered ray, drawn once and turned for every beam
  if (FN_RAY[rgb]) return FN_RAY[rgb];
  const c = document.createElement('canvas'); c.width = 256; c.height = 32; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(.3, `rgba(${rgb},.5)`); g.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = g; x.beginPath(); x.moveTo(0, 15); x.lineTo(256, 0); x.lineTo(256, 32); x.lineTo(0, 17); x.closePath(); x.fill();
  return (FN_RAY[rgb] = c);
}
function fnCanvas() {
  if (!FN.cv) { const c = document.createElement('canvas'); c.id = 'fncv'; c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:63;pointer-events:none;display:none'; app.appendChild(c); FN.cv = c; FN.x = c.getContext('2d'); }
  const W = Math.round(view.w * view.dpr), Hh = Math.round(view.h * view.dpr);
  if (FN.cv.width !== W || FN.cv.height !== Hh) { FN.cv.width = W; FN.cv.height = Hh; }
  FN.cv.style.display = 'block';
}
function fnStop() {
  FN.on = false; FN.sp.length = 0; FN.mo.length = 0; FN.rg.length = 0; FN.inv = 0;
  if (FN.cv) { FN.x.setTransform(1, 0, 0, 1, 0, 0); FN.x.clearRect(0, 0, FN.cv.width, FN.cv.height); FN.cv.style.display = 'none'; }
}

// ---------------------------------------------------------------- the killing blow
function fnHarvest() { // where every shot was when the foe fell (arena units), at most 70 of them
  const o = []; if (!W || !W.bullets) return o;
  for (const b of W.bullets) { const x = b.rect ? b.x + (b.w || 0) / 2 : b.x, y = b.rect ? b.y + (b.h || 0) / 2 : b.y; if (x > -2 && x < 102 && y > -2 && y < 102) o.push([x, y]); }
  if (o.length <= 70) return o;
  const k = o.length / 70; return Array.from({ length: 70 }, (_, i) => o[Math.floor(i * k)]);
}
function fnStart(shots) {
  if (!R || !R.boss) return;
  const def = R.boss.def || {};
  fnStop(); FN.on = true; FN.t = 0; FN.gold = !!(def.unique || def.king != null || (R.cfg && R.cfg.secret));
  FN.burst = false; FN.swell = false; FN.done = 0; FN.got = 0; FN.n = 0; FN.glow = 0; FN.pop = 0; FN.tickT = 0; FN.inv = .075; // the white frame
  FN.total = 0; // what the spoils screen will add up: the souls, untouched, recovered, and the Signet doubles it all
  if (run && !run.rush && R.cfg && typeof soulsFor === 'function') { const w = run.world, base = soulsFor(w, R.cfg.k, run.journey || 1, R.cfg.secret);
    FN.total = base + (R.flawless ? Math.round(base * .2 / 10) * 10 : 0) + (run.blood && run.blood.w === w && run.blood.node === R.cfg.node ? run.blood.souls || 0 : 0);
    if (typeof ringOn === 'function' && ringOn()) FN.total *= 2; }
  const u = box.u;
  for (const [x, y] of fnLow() ? shots.slice(0, 24) : shots) { const a = rand(0, TAU), v = rand(30, 110);
    FN.sp.push({ x: box.x + x * u, y: box.y + y * u, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: -rand(.32, .5), free: .16, acc: 3600, ramp: 3, curl: rand(-300, 300), s: 1 }); }
  fnCanvas();
  Snd.tone({ f: 72, f2: 26, type: 'sine', dur: 1.7, vol: .34, a: .006 }); // the floor drops out under the blow
  Snd.bell(2637, .5, .045); Snd.noise({ f: 6000, dur: .12, vol: .12, ft: 'highpass' }); // and the white frame snaps like glass
}
{ const _bossDefeatFn = bossDefeat;
  bossDefeat = function (...a) { let shots = []; try { shots = fnHarvest(); } catch (_) { /* none */ } const r = _bossDefeatFn.apply(this, a); try { fnStart(shots); } catch (_) { fnStop(); } return r; }; } // an effect must never stop the game
{ const _startLevelFn = startLevel; startLevel = function (...a) { fnStop(); return _startLevelFn.apply(this, a); }; }

// ---------------------------------------------------------------- the burst: shockwaves and the soul set free
function fnBurst() {
  const S = bossA.size, cx = bossA.cx, cy = bossA.cy, far = Math.max(view.w, view.h) * 1.15;
  for (let i = 0; i < 3; i++) FN.rg.push({ x: cx, y: cy, r0: S * .25, r1: far * (1 - i * .18), t: -i * .13, life: .95, w: 12 - i * 3 });
  const n = Math.round((FN.gold ? 64 : 40) * (fnLow() ? .5 : 1)); FN.n = n;
  for (let i = 0; i < n; i++) { const a = rand(0, TAU), r = rand(0, S * .42), v = rand(140, 420);
    FN.mo.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * .8, vx: Math.cos(a) * v, vy: Math.sin(a) * v - rand(40, 160), g: 90,
      t: -i * (FN.gold ? .014 : .016), free: rand(.28, .45), acc: rand(2400, 3400), ramp: 2.2, curl: rand(-700, 700), s: rand(.75, 1.25) }); }
  Snd.thud(46, 1.8, .5);
}
function fnSeek(p, tx, ty, dt, vmax) { // drift free for a moment, then be pulled in, curling a little; true once it lands
  const age = p.t - p.free;
  if (age < 0) { p.vx *= 1 - 2.2 * dt; p.vy *= 1 - 2.2 * dt; if (p.g) p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; return false; }
  const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, age * (p.ramp || 2));
  const cap = vmax * (.35 + .65 * k), cu = (p.curl || 0) * (1 - k);
  p.vx += (dx / d * p.acc * k - dy / d * cu) * dt; p.vy += (dy / d * p.acc * k + dx / d * cu) * dt;
  const st = Math.min(1, dt * 8 * k * k); p.vx += (dx / d * cap - p.vx) * st; p.vy += (dy / d * cap - p.vy) * st; // more and more it simply flies at the heart
  const v = Math.hypot(p.vx, p.vy); if (v > cap) { p.vx *= cap / v; p.vy *= cap / v; }
  if (d <= Math.min(v, cap) * dt + 12 || age > 2.2) return true; // lands this frame (no overshooting past it)
  p.x += p.vx * dt; p.y += p.vy * dt;
  return false;
}
function fnNote() { // each mote that lands rings a little higher
  if (FN.tickT > 0) return; FN.tickT = .07;
  Snd.bell(FN_SCALE[Math.min(FN_SCALE.length - 1, Math.floor(FN.got / Math.max(1, FN.n) * FN_SCALE.length))], .5, .03);
}
function fnStep(dt) {
  FN.t += dt; FN.inv = Math.max(0, FN.inv - dt); FN.glow = Math.max(0, FN.glow - dt * 2.5); FN.pop = Math.max(0, FN.pop - dt * 4); FN.tickT -= dt;
  const [hx, hy] = fnHeart(), dying = G.phase === 'bossdie', [, bEnd] = fnTimes();
  if (dying && !FN.swell && G.endT > bEnd - 1.3) { FN.swell = true; Snd.noise({ f: 180, f2: 3600, dur: 1.3, vol: .16, q: .7 }); Snd.tone({ f: 98, f2: 196, type: 'sawtooth', dur: 1.3, vol: .05, a: .9 }); }
  if (dying && !FN.burst && G.endT >= bEnd) { FN.burst = true; fnBurst(); }
  for (let i = FN.sp.length - 1; i >= 0; i--) { const p = FN.sp[i]; p.t += dt; if (p.t < 0) continue;
    if (fnSeek(p, hx, hy, dt, 1300)) { FN.sp.splice(i, 1); FN.glow = Math.min(1, FN.glow + .25); if (FN.tickT <= 0) { FN.tickT = .045; Snd.bell(2093 + rand(-60, 160), .22, .016); } } }
  for (let i = FN.mo.length - 1; i >= 0; i--) { const p = FN.mo[i]; p.t += dt; if (p.t < 0) continue;
    if (fnSeek(p, hx, hy, dt, 1250)) { FN.mo.splice(i, 1); FN.got++; FN.glow = 1; FN.pop = 1; fnNote(); } }
  if (FN.burst && FN.n && FN.got >= FN.n && !FN.done) { // the last one: a chord, and a ring out of the heart
    FN.done = FN.t; [523, 659, 784, 1047].forEach((f, i) => Snd.bell(f, 1.4, .045, i * .05)); Snd.thud(82, .6, .2);
    FN.rg.push({ x: hx, y: hy, r0: 6, r1: 80, t: 0, life: .7, w: 5 }); }
  for (let i = FN.rg.length - 1; i >= 0; i--) { const r = FN.rg[i]; r.t += dt; if (r.t > r.life) FN.rg.splice(i, 1); }
  if (!G.showArena || FN.t > 14 || (FN.done && FN.t - FN.done > 1.6 && !FN.rg.length)) fnStop();
}
{ const _updateFn = update; update = function (rdt) { const r = _updateFn(rdt); if (FN.on) try { fnStep(Math.min(rdt || 0, .05)); } catch (_) { fnStop(); } return r; }; }

// ---------------------------------------------------------------- drawing
function fnDraw() {
  const c = FN.x, d = view.dpr; if (!c) return;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, FN.cv.width, FN.cv.height); c.setTransform(d, 0, 0, d, 0, 0);
  c.globalCompositeOperation = 'lighter';
  const gold = FN.gold, rgb = gold ? '255,206,120' : '214,232,255', [, bEnd] = fnTimes();
  if (G.phase === 'bossdie' && G.endT < bEnd + .35 && !fnLow()) { // rays break out of it while it bleeds
    const k = clamp(G.endT / bEnd, 0, 1), fade = G.endT > bEnd ? 1 - (G.endT - bEnd) / .35 : 1, n = gold ? 14 : 10, len = Math.max(view.w, view.h) * 1.25, spr = fnRay(gold ? '255,214,140' : '255,240,214');
    c.globalAlpha = clamp((.06 + .4 * k * k) * fade, 0, 1);
    for (let i = 0; i < n; i++) { const a = i / n * TAU + FN.t * (.22 + .1 * k) + Math.sin(i * 7.3) * .2, w = len * (.05 + .04 * Math.abs(Math.sin(i * 3.1 + FN.t * 1.5))) * (.6 + .6 * k);
      c.save(); c.translate(bossA.cx, bossA.cy); c.rotate(a); c.drawImage(spr, 0, -w / 2, len, w); c.restore(); }
    c.globalAlpha = 1;
  }
  for (const r of FN.rg) { if (r.t < 0) continue; const k = r.t / r.life, e = 1 - Math.pow(1 - k, 3);
    c.strokeStyle = `rgba(${gold ? '255,214,150' : '235,240,255'},${(.75 * (1 - k)).toFixed(3)})`; c.lineWidth = Math.max(.5, r.w * (1 - k)); c.beginPath(); c.arc(r.x, r.y, r.r0 + (r.r1 - r.r0) * e, 0, TAU); c.stroke(); }
  const g1 = glowSprite('200,225,255', .85), g2 = glowSprite(rgb, .9);
  for (const p of FN.sp) { const s = p.t < 0 ? 9 + 3 * Math.sin(FN.t * 30) : 8; c.drawImage(g1, p.x - s, p.y - s, s * 2, s * 2); c.fillStyle = '#ffffff'; c.fillRect(p.x - 1, p.y - 1, 2, 2); }
  c.lineCap = 'round';
  for (const p of FN.mo) { if (p.t < 0) continue; const s = 9 * p.s;
    c.strokeStyle = `rgba(${rgb},.32)`; c.lineWidth = 2.4 * p.s; c.beginPath(); c.moveTo(p.x - p.vx * .05, p.y - p.vy * .05); c.lineTo(p.x, p.y); c.stroke(); // a short tail, as long as it is fast
    c.drawImage(g2, p.x - s, p.y - s, s * 2, s * 2); c.fillStyle = gold ? '#fff3cf' : '#f4f8ff'; c.fillRect(p.x - 1.2, p.y - 1.2, 2.4, 2.4); }
  const [hx, hy] = fnHeart();
  if (FN.glow > 0) { const s = 26 + 30 * FN.glow; c.drawImage(glowSprite(rgb, .8 * FN.glow), hx - s, hy - s, s * 2, s * 2); } // the heart drinks them in
  c.globalCompositeOperation = 'source-over';
  if (FN.total && FN.got) { // the souls, counted up as they land
    const v = FN.got >= FN.n ? FN.total : Math.round(FN.total * FN.got / FN.n / 10) * 10, a = FN.done ? clamp(1 - (FN.t - FN.done - .9) / .6, 0, 1) : 1;
    if (a > 0) { const sc = 1 + .25 * FN.pop, t = '+' + fmt(v); c.save(); c.translate(hx, hy - 34); c.scale(sc, sc); c.globalAlpha = a;
      c.font = `700 20px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 4; c.strokeStyle = '#050403'; c.strokeText(t, 0, 0);
      c.fillStyle = gold ? '#ffd98a' : '#e9f0ff'; c.fillText(t, 0, 0); c.restore(); }
  }
}
{ const _drawFn = draw;
  draw = function (...a) {
    const r = _drawFn.apply(this, a);
    if (FN.inv > 0 && G.showArena) { const c = ctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'difference'; c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.restore(); } // the white frame: the picture inverted
    if (FN.on) try { fnDraw(); } catch (_) { fnStop(); }
    return r;
  }; }
