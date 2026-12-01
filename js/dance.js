'use strict';
// =====================================================================
// SILENT PRAYER - the Dance (v34). Ten attacks after the boss fights of Just Shapes & Beats, fought inside the box of
// Undertale. Everything pulses on a beat; a dark shape shows where the danger will land, then it strikes in hot pink
// and is gone at once. Two of them change the Soul itself, as Undertale does: it kneels behind a shield (Kneeling Vow)
// or turns heavy and must jump (Weight of Debt). Every chapter's foes bring one; later chapters keep them, and the
// last king knows all ten.
// =====================================================================
const DN = {};
const DN_OF = ['vow', 'eels', 'arms', 'bells', 'weight', 'moth', 'shade', 'waltz', 'web', 'margin']; // one per chapter
const DN_HOT = '255,46,122';
const dnQ = (d) => clamp((d - 3) / 3.6, 0, 1.25);
const dnBeat = (d) => clamp(.56 - (d - 3) * .035, .42, .56); // v43: quick, but each beat still readable (v41 .36, v42 .5)
const dnT = (z) => (z.st === 'out' ? z.life + z.t : z.t);
const dnAng = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return Math.abs(d); };
const dnPulse = (t, beat) => (t < 0 ? 0 : Math.pow(1 - (t % beat) / beat, 4));
const dnWarnFill = (k) => `rgba(150,16,70,${(.1 + .3 * clamp(k, 0, 1)).toFixed(3)})`;
const dnWarnLine = (k) => `rgba(255,80,150,${(.3 + .55 * clamp(k, 0, 1)).toFixed(3)})`;
const dnShuffle = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const dnWall = (side, u, out = 7) => (side === 0 ? { x: u, y: -out } : side === 1 ? { x: 100 + out, y: u } : side === 2 ? { x: u, y: 100 + out } : { x: -out, y: u });
const dnSoulMode = () => W.haz.some((z) => (z.kind === 'vow' || z.kind === 'weight') && z.st === 'on');
const dnWhoosh = () => (typeof Snd.whoosh === 'function' ? Snd.whoosh() : Snd.fx('arrow', .22, 1.5));
function dnEnd(z) { if (z.life > z.t + .06) z.life = z.t + .06; }
// a spiked ball: the dance's body
function dnSpiky(c, x, y, r, rot, col, n = 9) {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.beginPath();
  for (let i = 0; i < n * 2; i++) { const an = i / (n * 2) * TAU, rr = i % 2 ? r * .8 : r * 1.22; c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
  c.closePath(); c.fill(); c.fillStyle = 'rgba(255,225,238,.85)'; c.beginPath(); c.arc(-r * .22, -r * .22, r * .3, 0, TAU); c.fill(); c.restore();
}
function dnGlow(c, x, y, s, a, col = DN_HOT) { c.globalCompositeOperation = 'lighter'; c.drawImage(glowSprite(col, clamp(a, 0, 1)), x - s / 2, y - s / 2, s, s); c.globalCompositeOperation = 'source-over'; }
// a curve with its arc length, so a body can follow it bead by bead
function dnBez(p0, p1, p2, p3, n = 64) {
  const pts = [], cum = [0];
  for (let i = 0; i <= n; i++) {
    const u = i / n, v = 1 - u, a = v * v * v, b = 3 * v * v * u, cc = 3 * v * u * u, dd = u * u * u;
    pts.push({ x: a * p0.x + b * p1.x + cc * p2.x + dd * p3.x, y: a * p0.y + b * p1.y + cc * p2.y + dd * p3.y });
    if (i) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  }
  return { pts, cum, L: cum[n] };
}
function dnAt(P, s) {
  const n = P.pts.length - 1;
  if (s <= 0) { const a = P.pts[0], b = P.pts[1]; return { x: a.x, y: a.y, a: Math.atan2(b.y - a.y, b.x - a.x) }; }
  if (s >= P.L) { const a = P.pts[n - 1], b = P.pts[n]; return { x: b.x, y: b.y, a: Math.atan2(b.y - a.y, b.x - a.x) }; }
  let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P.cum[m] < s) lo = m; else hi = m; }
  const a = P.pts[lo], b = P.pts[hi], k = (s - P.cum[lo]) / ((P.cum[hi] - P.cum[lo]) || 1);
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, a: Math.atan2(b.y - a.y, b.x - a.x) };
}

// ---- 1 · KNEELING VOW (the Knotted Pass; Undertale's shield soul): the Soul is held in the middle and given a shield.
// Push toward a spear to face it. Gold spears swing round the Soul at the last moment and strike from the far side.
const VOW_R = 6.6;
function vowFlight(s) { return s.gold ? (50 - 17) / s.sp + .32 + (17 - VOW_R) / (s.sp * 1.15) : (50 - VOW_R) / s.sp; }
function vowBend(z, h) {
  const ix = H.x - z.hx, iy = H.y - z.hy; // what the thumb asked for this frame
  let sx = z.sx + ix * 1.5, sy = z.sy + iy * 1.5; const L = Math.hypot(sx, sy);
  if (L > 8) { sx *= 8 / L; sy *= 8 / L; } z.sx = sx; z.sy = sy;
  if (L > 1.2) { const ta = Math.atan2(sy, sx); let df = ta - z.sa; while (df > Math.PI) df -= TAU; while (df < -Math.PI) df += TAU; z.sa += df * Math.min(1, h * 26); }
  const k = ease(Math.min(1, z.t / .45)); H.x = z.gx + (50 - z.gx) * k; H.y = z.gy + (50 - z.gy) * k;
  z.hx = H.x; z.hy = H.y;
}
function dnSpear(c, x, y, ang, gold, sc) {
  c.save(); c.translate(x, y); c.rotate(ang); if (sc) c.scale(sc, sc);
  const col = gold ? '255,206,90' : DN_HOT;
  dnGlow(c, 0, 0, 12, .4, col);
  c.strokeStyle = `rgba(${col},.4)`; c.lineWidth = .35; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(-6, i * .7); c.lineTo(-14, i * .7); c.stroke(); }
  c.fillStyle = gold ? '#a8781e' : '#8e0c3e'; c.fillRect(-8, -.45, 8.6, .9);
  c.strokeStyle = gold ? '#ffe7a0' : '#ff9ac4'; c.lineWidth = .35;
  for (let i = 0; i < 3; i++) { const px = -2.6 - i * 1.7; c.beginPath(); c.moveTo(px - .9, -1.05); c.lineTo(px, 0); c.lineTo(px - .9, 1.05); c.stroke(); }
  c.fillStyle = gold ? '#ffd86a' : `rgb(${col})`; c.beginPath(); c.moveTo(3.4, 0); c.lineTo(-.5, -1.8); c.lineTo(.4, 0); c.lineTo(-.5, 1.8); c.closePath(); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(2.8, 0); c.lineTo(.7, -.6); c.lineTo(1, 0); c.lineTo(.7, .6); c.closePath(); c.fill();
  c.restore();
}
DN.vow = {
  spawn(d) {
    const q = dnQ(d), beat = dnBeat(d) + .14, n = Math.round(7 + q * 5), sp = 58 + q * 26, dirs = q > .45 ? 8 : 4, sps = [];
    let t = 1.15, last = -1, end = 0;
    for (let i = 0; i < n; i++) {
      let k; do k = Math.floor(Math.random() * dirs); while (k === last && Math.random() < .75); last = k;
      const s = { a: k / dirs * TAU - Math.PI / 2, gold: i > 1 && i < n - 1 && Math.random() < .16 + q * .22, t0: t, lead: twarn(.62), st: 0, turn: Math.random() < .5 ? 1 : -1 };
      s.sp = sp * (s.gold ? .92 : 1);
      const fa = (o) => (o.gold ? o.a + o.turn * Math.PI : o.a), imp = (o) => o.t0 + vowFlight(o);
      for (const o of sps) { const g = imp(s) - imp(o); if (Math.abs(g) < .32 && dnAng(fa(s), fa(o)) > 1.2) { s.t0 += .32 - g; t = s.t0; } } // never two far-apart blows at once
      sps.push(s); end = Math.max(end, s.t0 + vowFlight(s));
      t += beat * (i < n - 1 && Math.random() < .16 + q * .26 ? .55 : 1);
    }
    popAllBullets();
    for (const o of W.haz) if (RELIC[o.kind] && o.st !== 'out') { o.st = 'out'; o.t = 0; } // an obstacle never fights the Soul's new shape
    const z = newHaz('vow', end + .4, { sps, beat, sa: -Math.PI / 2, sx: 0, sy: -6, gx: H.x, gy: H.y, hx: H.x, hy: H.y, st: 'on' });
    hold(z, (h) => vowBend(z, h));
    // v39: no tutorial text inside a fight
    Snd.fx('kindle', .35, 1.4);
    return z;
  },
  upd(z, h) {
    if (R.side) R.side.gap = Math.max(R.side.gap || 0, .4);
    const t = z.t;
    if (t >= z.life - .35) letGo(z);
    for (const s of z.sps) {
      if (s.st >= 3 || t < s.t0) continue;
      if (s.st === 0) { s.st = 1; dnWhoosh(); }
      const f = t - s.t0;
      if (!s.gold) { s.r = 50 - s.sp * f; s.ang = s.a; }
      else {
        const t1 = (50 - 17) / s.sp, t2 = t1 + .32;
        if (f < t1) { s.r = 50 - s.sp * f; s.ang = s.a; }
        else if (f < t2) { s.r = 17; s.ang = s.a + s.turn * Math.PI * ease((f - t1) / .32); if (!s.swung) { s.swung = true; Snd.fx('parry', .25, 1.5); } }
        else { s.r = 17 - s.sp * 1.15 * (f - t2); s.ang = s.a + s.turn * Math.PI; }
      }
      if (s.r <= VOW_R) {
        s.st = 3; s.tEnd = t; s.blocked = dnAng(s.ang, z.sa) < .98;
        const bx = 50 + Math.cos(s.ang) * VOW_R, by = 50 + Math.sin(s.ang) * VOW_R;
        if (s.blocked) { Snd.block(); buzz(10); G.shake = Math.max(G.shake, .22); burstParts(bx, by, 12, s.gold ? '#ffd25a' : '#ff8ab8', 34, .35); }
        else { burstParts(bx, by, 10, '#ff2e7a', 30, .35); if (strike()) return true; }
      }
    }
    return false;
  },
  draw(c, z, a) {
    const t = dnT(z), cx = 50, cy = 50, pu = dnPulse(t - 1.15, z.beat);
    c.globalAlpha = a;
    for (const s of z.sps) { // the lanes light up before each spear flies
      const t0 = s.t0 - s.lead; if (t < t0 || t > s.t0 + .05) continue;
      const k = clamp((t - t0) / s.lead, 0, 1), ca = Math.cos(s.a), sa = Math.sin(s.a);
      c.strokeStyle = s.gold ? `rgba(255,206,90,${(.25 + .55 * k).toFixed(3)})` : dnWarnLine(k); c.lineWidth = .45 + .5 * k; c.setLineDash([1.6, 1.3]);
      c.beginPath(); c.moveTo(cx + ca * 9, cy + sa * 9); c.lineTo(cx + ca * 72, cy + sa * 72); c.stroke(); c.setLineDash([]);
      const ex = cx + ca * (47 - k * 3), ey = cy + sa * (47 - k * 3); // the spear waits at the wall, trembling
      dnSpear(c, ex + rand(-.15, .15) * k, ey + rand(-.15, .15) * k, s.a + Math.PI, s.gold, 1.35); // v65: a little bigger
      if (s.gold) { // where it will come from: the far side, round the Soul
        c.strokeStyle = `rgba(255,206,90,${(.2 + .5 * k).toFixed(3)})`; c.lineWidth = .5; c.beginPath(); c.arc(cx, cy, 17, s.a, s.a + s.turn * Math.PI, s.turn < 0); c.stroke();
        const fa = s.a + s.turn * Math.PI; c.fillStyle = `rgba(255,226,140,${(.4 + .5 * k).toFixed(3)})`;
        c.save(); c.translate(cx + Math.cos(fa) * 17, cy + Math.sin(fa) * 17); c.rotate(fa + Math.PI); c.scale(1.4, 1.4); c.beginPath(); c.moveTo(3, 0); c.lineTo(-.9, -1.25); c.lineTo(.1, 0); c.lineTo(-.9, 1.25); c.closePath(); c.fill(); c.restore(); // v45: it points at the Soul, where the blow lands
      }
    }
    for (const s of z.sps) if (s.st >= 1 && s.st < 3) dnSpear(c, cx + Math.cos(s.ang) * s.r, cy + Math.sin(s.ang) * s.r, s.ang + Math.PI, s.gold);
    for (const s of z.sps) if (s.st === 3 && t - s.tEnd < .22) { // a block rings out in a white arc
      const k = (t - s.tEnd) / .22; c.strokeStyle = s.blocked ? `rgba(200,255,235,${(1 - k).toFixed(3)})` : `rgba(${DN_HOT},${(1 - k).toFixed(3)})`; c.lineWidth = 1.2 * (1 - k) + .2;
      c.beginPath(); c.arc(cx, cy, VOW_R + k * 4, s.ang - .7, s.ang + .7); c.stroke();
    }
    const k0 = ease(clamp(t / .45, 0, 1)) * (z.st === 'out' ? clamp(1 - z.t / .3, 0, 1) : 1);
    c.strokeStyle = `rgba(110,255,200,${(.28 * k0).toFixed(3)})`; c.lineWidth = .3; c.beginPath(); c.arc(cx, cy, VOW_R, 0, TAU); c.stroke();
    for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t * .4; c.beginPath(); c.moveTo(cx + Math.cos(an) * (VOW_R + .6), cy + Math.sin(an) * (VOW_R + .6)); c.lineTo(cx + Math.cos(an) * (VOW_R + 1.4 + pu), cy + Math.sin(an) * (VOW_R + 1.4 + pu)); c.stroke(); }
    dnGlow(c, cx + Math.cos(z.sa) * VOW_R, cy + Math.sin(z.sa) * VOW_R, 13, .5 * k0, '110,255,200');
    c.lineCap = 'round'; c.strokeStyle = `rgba(120,255,205,${(.95 * k0).toFixed(3)})`; c.lineWidth = 1.7; c.beginPath(); c.arc(cx, cy, VOW_R, z.sa - .92, z.sa + .92); c.stroke();
    c.strokeStyle = `rgba(255,255,255,${(.9 * k0).toFixed(3)})`; c.lineWidth = .45; c.stroke(); c.lineCap = 'butt';
  },
};

// ---- 2 · EEL CHAINS (the Verdigris Weir): chains of spiked beads burst from the walls along a dotted path and
// whip across the arena, body after head
DN.eels = {
  spawn(d) {
    const q = dnQ(d), beat = dnBeat(d), n = Math.round(6 + q * 3), v = 74 + q * 34, nb = Math.round(9 + q * 4), E = [];
    let t = .1, side = Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) { side = (side + 1 + Math.floor(Math.random() * 3)) % 4; E.push({ tw: t, side, v, nb, gap: 4.3 }); t += beat * (1.02 - q * .2); }
    return newHaz('eels', 99, { E, warn: twarn(.85), beat, st: 'on' });
  },
  path(e) { // the path is chosen when it is shown, through where the Soul is then
    const to = Math.random() < .65 ? (e.side + 2) % 4 : (e.side + (Math.random() < .5 ? 1 : 3)) % 4;
    const p0 = dnWall(e.side, rand(18, 82)), p3 = dnWall(to, rand(18, 82));
    const hx = clamp(H.x + rand(-9, 9), 12, 88), hy = clamp(H.y + rand(-9, 9), 12, 88), sw = rand(-26, 26);
    const nx = -(p3.y - p0.y), ny = p3.x - p0.x, nl = Math.hypot(nx, ny) || 1;
    e.P = dnBez(p0, { x: p0.x + (hx - p0.x) * .75 + nx / nl * sw, y: p0.y + (hy - p0.y) * .75 + ny / nl * sw }, { x: p3.x + (hx - p3.x) * .75 - nx / nl * sw, y: p3.y + (hy - p3.y) * .75 - ny / nl * sw }, p3);
  },
  upd(z, h) {
    const t = z.t, hr = hitR(); let alive = false;
    for (const e of z.E) {
      if (t < e.tw) { alive = true; continue; }
      if (!e.P) { this.path(e); e.go = t + z.warn; Snd.charge(z.warn * .7); }
      const head = (t - e.go) * e.v;
      if (head > e.P.L + e.nb * e.gap + 2) continue;
      alive = true;
      if (t < e.go) continue;
      if (!e.hiss) { e.hiss = true; dnWhoosh(); G.shake = Math.max(G.shake, .28); }
      if (head < e.P.L && Math.random() < h * 30) { const p = dnAt(e.P, head); W.parts.length < 400 && burstParts(p.x, p.y, 1, '#ff6aa6', 14, .35, .7); }
      for (let j = 0; j < e.nb; j++) {
        const s = head - j * e.gap; if (s < 0 || s > e.P.L) continue;
        const p = dnAt(e.P, s), br = j ? 2.3 : 3.1;
        if ((H.x - p.x) * (H.x - p.x) + (H.y - p.y) * (H.y - p.y) < (br + hr * .55) * (br + hr * .55)) { if (strike()) return true; break; }
      }
    }
    if (!alive) dnEnd(z);
    return false;
  },
  draw(c, z, a) {
    const t = dnT(z), pu = dnPulse(t, z.beat);
    c.globalAlpha = a;
    for (const e of z.E) {
      if (!e.P) continue;
      const head = (t - e.go) * e.v; if (head > e.P.L + e.nb * e.gap + 2) continue;
      const k = clamp((t - e.tw) / (e.go - e.tw), 0, 1), shown = e.P.L * Math.min(1, k * 1.3);
      c.fillStyle = dnWarnLine(t < e.go ? k : .35);
      for (let s = Math.max(0, head) + 1.5; s < shown; s += 3) { const p = dnAt(e.P, s); c.beginPath(); c.arc(p.x, p.y, .5 + .3 * k, 0, TAU); c.fill(); }
      if (t < e.go) { // the head peeks out of the wall and shakes
        const p = dnAt(e.P, 0), dx = Math.cos(p.a), dy = Math.sin(p.a), o = -4 + k * 5.5;
        this.head(c, p.x + dx * o + rand(-.3, .3) * k, p.y + dy * o + rand(-.3, .3) * k, p.a, 3.1, t);
        continue;
      }
      for (let j = e.nb - 1; j >= 0; j--) {
        const s = head - j * e.gap; if (s < -4 || s > e.P.L + 4) continue;
        const p = dnAt(e.P, s);
        if (j) dnSpiky(c, p.x, p.y, 2.3 * (1 + .1 * pu) * (1 - j / e.nb * .25), t * 5 + j * .7, `rgb(${255 - j * 7},${46 + j * 2},${122 - j * 4})`, 8);
        else { dnGlow(c, p.x, p.y, 16, .45); this.head(c, p.x, p.y, p.a, 3.1 * (1 + .12 * pu), t); }
      }
    }
  },
  head(c, x, y, an, r, t) {
    dnSpiky(c, x, y, r, t * 4, `rgb(${DN_HOT})`, 10);
    c.save(); c.translate(x, y); c.rotate(an);
    for (const sd of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(r * .25, sd * r * .38, r * .3, r * .24, 0, 0, TAU); c.fill(); c.fillStyle = '#3a0016'; c.beginPath(); c.arc(r * .36, sd * r * .36, r * .13, 0, TAU); c.fill(); }
    c.restore();
  },
};

// ---- 3 · ORRERY ARMS (the Starless Orrery): chevron arms turn round a burning core. Each beat they step on; a white
// outline shows where they will stand next, so move with them
DN.arms = {
  spawn(d) {
    const q = dnQ(d), beat = dnBeat(d) + .16, n = 3 + (q > .4 ? 1 : 0), steps = Math.round(5 + q * 3), warn = twarn(.95), gap = TAU / n;
    const A = [Math.atan2(H.y - 50, H.x - 50) + gap / 2]; let dir = Math.random() < .5 ? 1 : -1;
    for (let i = 0; i < steps; i++) { if (i > 1 && Math.random() < .3) dir = -dir; A.push(A[i] + dir * gap * rand(.3, .4)); }
    const T0 = warn + .3, end = T0 + steps * beat + .12;
    return newHaz('arms', end + .2, { A, n, gap, beat, warn, T0, end, steps, w: 7.5, st: 'on' });
  },
  angAt(z, t) {
    if (t < z.T0) return z.A[0];
    const i = Math.floor((t - z.T0) / z.beat); if (i >= z.steps) return z.A[z.steps];
    const f = (t - z.T0 - i * z.beat) / .2; return z.A[i] + (z.A[i + 1] - z.A[i]) * ease(Math.min(1, f));
  },
  upd(z, h) {
    const t = z.t;
    if (!z.lit && t >= z.warn) { z.lit = true; Snd.zap(); G.shake = Math.max(G.shake, .5); }
    if (t >= z.T0) { const i = Math.floor((t - z.T0) / z.beat); if (i !== z.si && i < z.steps) { z.si = i; Snd.fx('hit-crush', .18, 1.4 + i * .05); G.shake = Math.max(G.shake, .2); } }
    if (t < z.warn + .05 || t > z.end) return false;
    const an = this.angAt(z, t), dx = H.x - 50, dy = H.y - 50, br = beamR();
    if (dx * dx + dy * dy < (4.6 + hitR() * .4) ** 2) return strike();
    for (let j = 0; j < z.n; j++) {
      const f = an + j * z.gap, ca = Math.cos(f), sa = Math.sin(f), along = dx * ca + dy * sa;
      if (along > 3 && Math.abs(-dx * sa + dy * ca) < z.w / 2 + br) return strike();
    }
    return false;
  },
  draw(c, z, a) {
    const t = dnT(z), an = this.angAt(z, t), pu = dnPulse(t - z.T0, z.beat), k = clamp(t / z.warn, 0, 1);
    const ext = t < z.warn ? k : t > z.end ? Math.max(0, 1 - (t - z.end) / .14) : 1, live = t >= z.warn;
    c.globalAlpha = a;
    // the next stand, in white, while the arms wait for the beat
    if (live && t >= z.T0 - z.beat * .75 && t < z.end - .1) {
      const i = t < z.T0 ? 0 : Math.floor((t - z.T0) / z.beat) + 1, nt = z.T0 + i * z.beat;
      if (i < z.steps && t > nt - z.beat * .75 && t < nt) { const ga = z.A[i + 1]; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .35; c.setLineDash([1.4, 1.2]);
        for (let j = 0; j < z.n; j++) { c.save(); c.translate(50, 50); c.rotate(ga + j * z.gap); c.strokeRect(5, -z.w / 2, 150, z.w); c.restore(); } c.setLineDash([]); }
    }
    for (let j = 0; j < z.n; j++) {
      c.save(); c.translate(50, 50); c.rotate(an + j * z.gap);
      if (!live) { c.fillStyle = dnWarnFill(k); c.fillRect(5, -z.w / 2, 150 * ext, z.w); c.strokeStyle = dnWarnLine(k); c.lineWidth = .4; c.strokeRect(5, -z.w / 2, 150 * ext, z.w); }
      else {
        const w = z.w * (1 + .07 * pu), L = 150 * ext;
        c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(${DN_HOT},.28)`; c.fillRect(4, -w * .75, L, w * 1.5); c.globalCompositeOperation = 'source-over';
        c.fillStyle = `rgb(${DN_HOT})`; c.fillRect(4, -w / 2, L, w);
        c.save(); c.beginPath(); c.rect(4, -w / 2, L, w); c.clip(); c.strokeStyle = 'rgba(255,235,245,.85)'; c.lineWidth = 1.1; c.lineJoin = 'miter';
        for (let x = 4 + ((t * 26) % 6) - 6; x < L; x += 6) { c.beginPath(); c.moveTo(x - 1.6, -w * .36); c.lineTo(x + 1.4, 0); c.lineTo(x - 1.6, w * .36); c.stroke(); }
        c.restore();
      }
      c.restore();
    }
    // the core: a burning orrery with a ring and a little planet
    const cr = 4.6 * (live ? 1 + .1 * pu : k);
    dnGlow(c, 50, 50, 26, live ? .55 : .25 * k);
    c.fillStyle = live ? `rgb(${DN_HOT})` : dnWarnFill(1); c.beginPath(); c.arc(50, 50, cr, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,240,248,.9)'; c.beginPath(); c.arc(50, 50, cr * .42, 0, TAU); c.fill();
    c.strokeStyle = `rgba(255,170,205,${(.5 * (live ? 1 : k)).toFixed(3)})`; c.lineWidth = .35; c.beginPath(); c.ellipse(50, 50, 8, 3.2, an * .5, 0, TAU); c.stroke();
    const pa = t * 2.4; c.fillStyle = '#ffd6e8'; c.beginPath(); c.arc(50 + Math.cos(pa) * 8 * Math.cos(an * .5) - Math.sin(pa) * 3.2 * Math.sin(an * .5), 50 + Math.cos(pa) * 8 * Math.sin(an * .5) + Math.sin(pa) * 3.2 * Math.cos(an * .5), .9, 0, TAU); c.fill();
  },
};

// ---- 4 · VIGIL BELLS (the Violet Wake): chapel bells toll on the beat; each toll is a ring of beads with a gap,
// marked in white before it rings. Find the gap
function dnBell(c, x, y, sw, hot) {
  c.save(); c.translate(x, y); c.rotate(sw);
  c.fillStyle = '#2e2018'; c.fillRect(-3.2, -6.6, 6.4, 1.1);
  const g = c.createLinearGradient(-3.6, 0, 3.6, 0); g.addColorStop(0, '#4a2e12'); g.addColorStop(.45, hot ? '#fff0d0' : '#c9963e'); g.addColorStop(1, '#3a2410');
  c.fillStyle = g; c.beginPath(); c.moveTo(-1.4, -5.5); c.quadraticCurveTo(-2, -4.6, -2.4, -1.4); c.quadraticCurveTo(-2.8, 1.2, -3.7, 2); c.lineTo(3.7, 2); c.quadraticCurveTo(2.8, 1.2, 2.4, -1.4); c.quadraticCurveTo(2, -4.6, 1.4, -5.5); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(20,10,4,.9)'; c.lineWidth = .3; c.stroke();
  c.fillStyle = hot ? '#fff' : '#e8c27a'; c.fillRect(-3.7, 1.7, 7.4, .5);
  c.fillStyle = '#2a1a0c'; c.beginPath(); c.arc(Math.sin(sw * 3) * .8, 2.7, .7, 0, TAU); c.fill();
  c.restore();
}
DN.bells = {
  spawn(d) {
    const q = dnQ(d), beat = dnBeat(d) + .25 + q * .1, nb = 2 + (q > .45 ? 1 : 0), n = Math.round(6 + q * 4);
    const spots = dnShuffle([[11, 12], [89, 12], [11, 88], [89, 88], [50, 9], [50, 91], [9, 50], [91, 50]]).sort((p, o) => (Math.hypot(o[0] - H.x, o[1] - H.y) > 34) - (Math.hypot(p[0] - H.x, p[1] - H.y) > 34));
    const bs = spots.slice(0, nb).map(([x, y]) => ({ x, y, rung: -9 })), T = [];
    let t = .45, b = Math.floor(Math.random() * nb); // a bell tolls two or three times, then the next one takes over
    for (let i = 0; i < n;) { const k = Math.min(n - i, Math.random() < .5 ? 3 : 2); for (let j = 0; j < k; j++, i++) { T.push({ b, grp: j, tw: t, t: t + twarn(.72) }); t += beat; } t += .18; b = (b + 1 + Math.floor(Math.random() * (nb - 1))) % nb; }
    return newHaz('bells', 99, { bs, T, vr: 36 + q * 10, two: q > .7, beat, st: 'on' });
  },
  upd(z, h) {
    const t = z.t, hr = hitR(); let alive = false;
    for (const T of z.T) {
      const B = z.bs[T.b];
      if (t >= T.tw && !T.g) { // the gap is chosen when the toll is shown: the first near the Soul, the next ones a step round the ring
        const dh = Math.max(10, Math.hypot(H.x - B.x, H.y - B.y)), prev = T.grp ? z.T[z.T.indexOf(T) - 1] : null;
        // v41: a gap always opens inside the arena (from a corner bell a step round the ring could point out of the box)
        const rr = clamp(dh, 16, 60), inb = (an) => { const x = B.x + Math.cos(an) * rr, y = B.y + Math.sin(an) * rr; return x > 7 && x < 93 && y > 7 && y < 93; };
        const fits = (b0) => (z.two ? [b0 - .75, b0 + .75] : [b0]).some(inb);
        // where you will stand: in the gap of a ring from another bell that has yet to reach you, else right here
        let sx = H.x, sy = H.y; const pv0 = z.T[z.T.indexOf(T) - 1];
        if (pv0 && pv0.g && pv0.b !== T.b) { const A = z.bs[pv0.b], da = Math.hypot(H.x - A.x, H.y - A.y);
          if (pv0.t + da / z.vr > t - .1) { const ha = Math.atan2(H.y - A.y, H.x - A.x); let ga = pv0.g[0]; for (const g of pv0.g) if (dnAng(ha, g) < dnAng(ha, ga)) ga = g; sx = clamp(A.x + Math.cos(ga) * da, 6, 94); sy = clamp(A.y + Math.sin(ga) * da, 6, 94); } }
        const here = Math.atan2(sy - B.y, sx - B.x);
        let base;
        if (prev && prev.g) { const p0 = prev.g[0] + (prev.g.length > 1 ? .75 : 0), st = clamp(rand(16, 26) / dh, .22, .65), sg = Math.random() < .5 ? 1 : -1; base = p0 + sg * st; if (!fits(base)) base = p0 - sg * st; if (!fits(base)) base = here + sg * st * .5; if (!fits(base)) base = here; }
        else { base = here + (dh < 20 || z.T.indexOf(T) > 0 ? 0 : rand(-.45, .45)); if (!fits(base)) base = here; } // a new bell opens its first gap right where you stand
        T.half = Math.max(.28, 7.5 / dh); T.g = z.two ? [base - .75, base + .75] : [base]; Snd.charge((T.t - T.tw) * .6);
        const ix = z.T.indexOf(T), pv = ix > 0 ? z.T[ix - 1] : null; // v41: two rings from two bells never cross you at the same moment
        if (pv && pv.b !== T.b) { const pB = z.bs[pv.b], arrP = pv.t + Math.hypot(H.x - pB.x, H.y - pB.y) / z.vr, arr = T.t + dh / z.vr, need = arrP + .5 - arr;
          if (need > 0) for (let j = ix; j < z.T.length; j++) { z.T[j].t += need; if (j > ix) z.T[j].tw += need; } }
      }
      if (t < T.t) { alive = true; continue; }
      if (!T.rung) { T.rung = true; B.rung = t; Snd.gong(); G.shake = Math.max(G.shake, .3); buzz(8); }
      const r = (t - T.t) * z.vr + 2, dh = Math.hypot(H.x - B.x, H.y - B.y);
      if (r < dh + 9 && r < 150) alive = true;
      if (r > 150 || T.gone) continue;
      if (Math.abs(dh - r) < 1.5 + hr * .55) { const an = Math.atan2(H.y - B.y, H.x - B.x); if (!T.g.some((g) => dnAng(an, g) < T.half)) { if (strike()) return true; } }
    }
    if (!alive) { for (const T of z.T) T.gone = true; dnEnd(z); }
    return false;
  },
  draw(c, z, a) {
    const t = dnT(z);
    c.globalAlpha = a;
    for (const T of z.T) {
      const B = z.bs[T.b];
      if (t >= T.tw && t < T.t && T.g) { // the coming ring, and its gap in white
        const k = clamp((t - T.tw) / (T.t - T.tw), 0, 1);
        c.strokeStyle = dnWarnLine(k * .8); c.lineWidth = .4; c.setLineDash([.8, 1.6]); c.beginPath(); c.arc(B.x, B.y, 9, 0, TAU); c.stroke(); c.setLineDash([]);
        for (const g of T.g) {
          c.strokeStyle = `rgba(255,255,255,${(.4 + .55 * k).toFixed(3)})`; c.lineWidth = 1.1; c.beginPath(); c.arc(B.x, B.y, 9, g - T.half, g + T.half); c.stroke();
          c.lineWidth = .35; c.setLineDash([1, 1.2]); c.beginPath(); c.moveTo(B.x + Math.cos(g) * 10, B.y + Math.sin(g) * 10); c.lineTo(B.x + Math.cos(g) * (10 + 22 * k), B.y + Math.sin(g) * (10 + 22 * k)); c.stroke(); c.setLineDash([]);
        }
      }
      if (!T.rung || T.gone) continue;
      const r = (t - T.t) * z.vr + 2; if (r > 150) continue;
      const fade = clamp((150 - r) / 30, 0, 1);
      c.lineCap = 'round'; c.strokeStyle = `rgba(${DN_HOT},${(.95 * fade).toFixed(3)})`; c.lineWidth = 2.5; c.setLineDash([0, 3.1]);
      const gs = T.g.map((g) => [g - T.half, g + T.half]).sort((p, o) => p[0] - o[0]);
      for (let i = 0; i < gs.length; i++) { const from = gs[i][1], to = (i + 1 < gs.length ? gs[i + 1][0] : gs[0][0] + TAU); c.beginPath(); c.arc(B.x, B.y, r, from, to); c.stroke(); }
      c.setLineDash([]); c.lineCap = 'butt';
      c.strokeStyle = `rgba(255,200,225,${(.35 * fade).toFixed(3)})`; c.lineWidth = .3;
      for (let i = 0; i < gs.length; i++) { const from = gs[i][1], to = (i + 1 < gs.length ? gs[i + 1][0] : gs[0][0] + TAU); c.beginPath(); c.arc(B.x, B.y, r, from, to); c.stroke(); }
      c.fillStyle = `rgba(255,255,255,${fade.toFixed(3)})`;
      for (const [g0, g1] of gs) for (const e of [g0, g1]) { c.beginPath(); c.arc(B.x + Math.cos(e) * r, B.y + Math.sin(e) * r, .9, 0, TAU); c.fill(); }
    }
    for (const B of z.bs) { // the bells themselves
      const since = t - B.rung, warnK = z.T.reduce((m, T) => (T.b === z.bs.indexOf(B) && t >= T.tw && t < T.t ? Math.max(m, (t - T.tw) / (T.t - T.tw)) : m), 0);
      const sw = Math.sin(t * 12) * .25 * warnK + (since < .5 ? Math.sin(since * 30) * .4 * (1 - since / .5) : 0);
      if (since < .3) { c.strokeStyle = `rgba(255,255,255,${(1 - since / .3).toFixed(3)})`; c.lineWidth = .8; c.beginPath(); c.arc(B.x, B.y, 3 + since * 30, 0, TAU); c.stroke(); dnGlow(c, B.x, B.y, 22, .7 * (1 - since / .3)); }
      dnBell(c, B.x, B.y + 1.5, sw, since < .2);
    }
  },
};

// ---- 5 · WEIGHT OF DEBT (the Debt Quarry; Undertale's heavy soul): the Soul turns heavy and falls to a floor that
// pulses with the beat. Flick up to jump the bones; when the floor swells, run from it
const DN_FLOOR = 88, DN_GRAV = 300, DN_JUMP = 100; // a jump: 16.7 high, 0.67 s in the air
function weightBend(z, h) {
  const ix = H.x - z.hx, iy = H.y - z.hy, fl = DN_FLOOR - 2.4;
  z.up = Math.max(0, z.up * Math.exp(-h / .13) - iy); // how far the thumb has flicked upward just now
  z.buf = Math.max(0, z.buf - h); if (z.up > 2.1) { z.buf = .14; z.up = 0; }
  z.co = z.ground ? .1 : Math.max(0, z.co - h);
  if (z.buf > 0 && z.co > 0 && z.t > .35 && !z.free) { z.vy = -DN_JUMP; z.ground = false; z.co = 0; z.buf = 0; Snd.fx('parry', .18, 1.9); burstParts(H.x, fl + 2, 6, '#ff9ac4', 18, .3, .8); }
  z.vy = Math.min(150, z.vy + DN_GRAV * h); z.y += z.vy * h;
  if (z.y >= fl) { if (!z.ground && z.vy > 50) { Snd.fx('hit-crush', .1, 1.8); burstParts(H.x, fl + 2.4, 5, '#ff6aa6', 16, .25, .7); } z.y = fl; z.vy = 0; z.ground = true; } else z.ground = false;
  H.x = clamp(z.hx + ix, 2.5, 97.5); H.y = z.y; z.hx = H.x; z.hy = H.y;
}
DN.weight = {
  spawn(d) {
    const q = dnQ(d), beat = dnBeat(d) + .2, n = Math.round(7 + q * 4), vb = 44 + q * 22, B = [];
    let t = 1.3, side = Math.random() < .5 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const kind = i > 3 && Math.random() < .17 + q * .12 ? 'swell' : i > 2 && Math.random() < .2 + q * .2 ? 'pair' : 'bone';
      if (Math.random() < .45) side = -side;
      if (kind === 'swell') B.push({ k: 'swell', tw: t - twarn(.75), t0: t });
      else if (kind === 'pair') { const h = rand(5, 6.5); B.push({ k: 'bone', t0: t, side, h, v: vb }, { k: 'bone', t0: t + .16, side, h, v: vb }); } // low twins: one long jump clears both
      else B.push({ k: 'bone', t0: t, side, h: rand(6, 10), v: vb });
      t += beat * (kind === 'pair' ? 1.5 : kind === 'swell' ? 1.3 : 1.12);
    }
    popAllBullets();
    for (const o of W.haz) if (RELIC[o.kind] && o.st !== 'out') { o.st = 'out'; o.t = 0; }
    const z = newHaz('weight', 99, { B, beat, y: H.y, vy: 0, up: 0, buf: 0, co: 0, ground: false, hx: H.x, hy: H.y, st: 'on' });
    hold(z, (h) => weightBend(z, h));
    // v39: no tutorial text inside a fight
    Snd.fx('dark-cast', .4, .7);
    return z;
  },
  bx(b, t) { return b.side > 0 ? 104 - b.v * (t - b.t0) : -4 + b.v * (t - b.t0); },
  upd(z, h) {
    if (R.side) R.side.gap = Math.max(R.side.gap || 0, .4);
    const t = z.t, hr = hitR(); let alive = false;
    for (const b of z.B) {
      if (b.k === 'swell') {
        if (t < b.tw) { alive = true; continue; }
        if (b.x == null) { b.x = clamp(H.x, 16, 84); Snd.charge(b.t0 - b.tw); }
        const f = t - b.t0; if (f < .55) alive = true;
        if (f >= 0 && !b.up) { b.up = true; Snd.fx('fire-boom', .3, 1.2); G.shake = Math.max(G.shake, .45); }
        const hgt = f < 0 ? 0 : f < .12 ? 22 * f / .12 : f < .32 ? 22 : f < .52 ? 22 * (1 - (f - .32) / .2) : 0;
        if (hgt > 3 && Math.abs(H.x - b.x) < 15 + hr * .3 && H.y > DN_FLOOR - hgt - hr * .5) { if (strike()) return true; }
        continue;
      }
      if (t < b.t0) { alive = true; continue; }
      const x = this.bx(b, t);
      if (b.side > 0 ? x > H.x - 7 : x < H.x + 7) alive = true; // it has not passed the Soul yet
      if (x < -6 || x > 106) continue;
      const nx = clamp(H.x, x - 1.6, x + 1.6), ny = clamp(H.y, DN_FLOOR - b.h, DN_FLOOR);
      if ((H.x - nx) * (H.x - nx) + (H.y - ny) * (H.y - ny) < (hr * .7) * (hr * .7)) { if (strike()) return true; }
    }
    if (!alive && !z.free) { z.free = true; z.freeT = t; letGo(z); }
    if (z.free && t > z.freeT + .35) dnEnd(z);
    return false;
  },
  draw(c, z, a) {
    const t = dnT(z), pu = dnPulse(t - 1.3, z.beat), rise = ease(clamp(t / .5, 0, 1)) * (z.free ? 1 - ease(clamp((t - z.freeT) / .35, 0, 1)) : 1);
    c.globalAlpha = a;
    // the floor: a spectrum that breathes with the beat
    const top = DN_FLOOR + (1 - rise) * 14;
    for (let x = 0; x < 100; x += 2.5) {
      const hh = (2 + 1.6 * Math.sin(x * .37 + t * 7) * Math.sin(x * .11 - t * 3) + 2.6 * pu * (.6 + .4 * Math.sin(x * .9))) * rise;
      c.fillStyle = `rgba(${DN_HOT},${(.55 + .35 * rise).toFixed(3)})`; c.fillRect(x + .2, top - Math.max(0, hh), 2.1, 100 - top + Math.max(0, hh));
    }
    c.fillStyle = `rgba(255,190,220,${(.7 * rise).toFixed(3)})`; c.fillRect(0, top - .2, 100, .4);
    c.fillStyle = `rgba(${DN_HOT},${(.5 * rise).toFixed(3)})`; c.beginPath(); c.moveTo(0, 0); // the teeth of the ceiling
    for (let x = 0; x <= 100; x += 4) { c.lineTo(x, 0); c.lineTo(x + 2, 3.2 * rise); } c.lineTo(100, 0); c.closePath(); c.fill();
    for (const b of z.B) {
      if (b.k === 'swell') {
        if (b.x == null || t < b.tw) continue;
        const f = t - b.t0, k = clamp((t - b.tw) / (b.t0 - b.tw), 0, 1), hgt = f < 0 ? 0 : f < .12 ? 22 * f / .12 : f < .32 ? 22 : f < .52 ? 22 * (1 - (f - .32) / .2) : 0;
        if (f < 0) { c.fillStyle = dnWarnFill(k); c.strokeStyle = dnWarnLine(k); c.lineWidth = .4; c.beginPath(); c.moveTo(b.x - 15, DN_FLOOR); c.quadraticCurveTo(b.x, DN_FLOOR - 44, b.x + 15, DN_FLOOR); c.closePath(); c.fill(); c.stroke(); }
        else if (hgt > 0) { dnGlow(c, b.x, DN_FLOOR - hgt / 2, 34, .5); c.fillStyle = `rgb(${DN_HOT})`; c.beginPath(); c.moveTo(b.x - 15, DN_FLOOR + 1); c.quadraticCurveTo(b.x, DN_FLOOR - hgt * 2, b.x + 15, DN_FLOOR + 1); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,235,245,.9)'; c.lineWidth = .5; c.stroke(); }
        continue;
      }
      if (t < b.t0 - .6) continue;
      if (t < b.t0) { bangMark(c, b.side > 0 ? 94.5 : 5.5, DN_FLOOR - 9, (t - (b.t0 - .6)) / .6, 1, .85); continue; } // v41: a red "!" at the wall it slides from, .6 s ahead (was a small arrow, .45 s)
      const x = this.bx(b, t); if (x < -6 || x > 106) continue;
      dnGlow(c, x, DN_FLOOR - b.h / 2, 12, .35);
      c.fillStyle = '#f6eee6'; c.fillRect(x - 1.1, DN_FLOOR - b.h + 1.2, 2.2, b.h - 1.2);
      c.beginPath(); c.arc(x - .9, DN_FLOOR - b.h + 1, 1.15, 0, TAU); c.arc(x + .9, DN_FLOOR - b.h + 1, 1.15, 0, TAU); c.fill();
      c.strokeStyle = `rgba(${DN_HOT},.9)`; c.lineWidth = .35; c.strokeRect(x - 1.1, DN_FLOOR - b.h + 1.2, 2.2, b.h - 1.2);
    }
    if (!z.free) { // the heavy Soul: a deep blue weight around it
      const k = clamp(t / .4, 0, 1); c.strokeStyle = `rgba(90,130,255,${(.75 * k).toFixed(3)})`; c.lineWidth = .6; c.beginPath(); c.arc(H.x, H.y, hitR() * 1.9 + .4 * pu, 0, TAU); c.stroke();
      if (!z.ground) { c.fillStyle = `rgba(140,170,255,${(.5 * k).toFixed(3)})`; for (let i = 0; i < 2; i++) { const yy = H.y + 4 + i * 2 + ((t * 9) % 2); c.beginPath(); c.moveTo(H.x - 1.2, yy); c.lineTo(H.x, yy + 1); c.lineTo(H.x + 1.2, yy); c.lineTo(H.x, yy + .4); c.closePath(); c.fill(); } }
    }
  },
};

// ---- 6 · MOTH TO THE FLAME (the Widow's Beacon): a great moth drawn to the Soul's light hovers, locks on with a white
// line, and dashes on the beat. Its burning dust stays in the air for a moment
function dnMoth(c, x, y, an, t, dash) {
  c.save(); c.translate(x, y); c.rotate(an + Math.PI / 2);
  const f = dash ? .35 : .55 + .45 * Math.abs(Math.sin(t * 22));
  for (const sd of [-1, 1]) {
    c.save(); c.scale(sd * f, 1);
    c.fillStyle = '#ffd4e6'; c.beginPath(); c.moveTo(0, -1); c.bezierCurveTo(3, -7.5, 9, -6, 7.6, -1.2); c.bezierCurveTo(6.8, 1.4, 2.6, 1.2, 0, .6); c.closePath(); c.fill();
    c.fillStyle = '#ffb3d2'; c.beginPath(); c.moveTo(0, .6); c.bezierCurveTo(3.2, 1.2, 6, 3.8, 3.4, 5.8); c.bezierCurveTo(1.6, 6.6, .4, 3.6, 0, 2); c.closePath(); c.fill();
    c.strokeStyle = `rgba(${DN_HOT},.9)`; c.lineWidth = .3; c.beginPath(); c.moveTo(.4, -.4); c.lineTo(6.4, -4.2); c.moveTo(.4, 0); c.lineTo(7, -1.6); c.moveTo(.4, 1.4); c.lineTo(3.6, 4.6); c.stroke();
    c.fillStyle = `rgb(${DN_HOT})`; c.beginPath(); c.arc(4.6, -2.9, 1.25, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(4.6, -2.9, .5, 0, TAU); c.fill();
    c.restore();
  }
  c.fillStyle = '#5a1030'; c.beginPath(); c.ellipse(0, 1.2, 1.1, 4, 0, 0, TAU); c.fill();
  c.strokeStyle = '#ffd4e6'; c.lineWidth = .25; c.beginPath(); c.moveTo(-.3, -2.4); c.quadraticCurveTo(-1.6, -5, -2.6, -5.4); c.moveTo(.3, -2.4); c.quadraticCurveTo(1.6, -5, 2.6, -5.4); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(-.5, -2.2, .35, 0, TAU); c.arc(.5, -2.2, .35, 0, TAU); c.fill();
  c.restore();
}
DN.moth = {
  spawn(d) {
    const q = dnQ(d), side = Math.floor(Math.random() * 4), u = rand(25, 75), p = dnWall(side, u, 12), ip = dnWall(side, u, -14);
    return newHaz('moth', 99, { x: p.x, y: p.y, x0: p.x, y0: p.y, ix: ip.x, iy: ip.y, n: Math.round(5 + q * 3), k: 0, sp: 150 + q * 50, lead: twarn(.62), beat: dnBeat(d) + .24, ph: 'in', ft: 0, an: 0, trail: [], st: 'on' });
  },
  aimEnd(z) { // the dash runs from the moth through the mark to the wall
    let dx = z.tx - z.x, dy = z.ty - z.y; const L = Math.hypot(dx, dy); if (L < 6) { dx = 50 - z.x; dy = 50 - z.y; }
    const l2 = Math.hypot(dx, dy) || 1; dx /= l2; dy /= l2; let s = 1e9;
    if (dx > 1e-4) s = Math.min(s, (93 - z.x) / dx); else if (dx < -1e-4) s = Math.min(s, (7 - z.x) / dx);
    if (dy > 1e-4) s = Math.min(s, (93 - z.y) / dy); else if (dy < -1e-4) s = Math.min(s, (7 - z.y) / dy);
    z.ex = z.x + dx * s; z.ey = z.y + dy * s; z.an = Math.atan2(dy, dx);
  },
  upd(z, h) {
    const t = z.t, hr = hitR(); z.ft += h;
    if (z.ph === 'in') { const k = ease(Math.min(1, z.ft / .5)); z.x = z.x0 + (z.ix - z.x0) * k; z.y = z.y0 + (z.iy - z.y0) * k; z.an = Math.atan2(z.iy - z.y0, z.ix - z.x0); if (z.ft >= .5) { z.ph = 'aim'; z.ft = 0; z.locked = false; } }
    else if (z.ph === 'aim') {
      if (z.ft < z.lead * .62) { z.tx = H.x; z.ty = H.y; this.aimEnd(z); } else if (!z.locked) { z.locked = true; this.aimEnd(z); Snd.fx('parry', .3, 1.2); }
      z.x += Math.sin(t * 5) * h * 4; z.y += Math.cos(t * 6.3) * h * 4;
      if (z.ft >= z.lead) { z.ph = 'dash'; z.ft = 0; z.sx = z.x; z.sy = z.y; dnWhoosh(); this.aimEnd(z); }
    } else if (z.ph === 'dash') {
      const L = Math.hypot(z.ex - z.sx, z.ey - z.sy), s = Math.min(L, z.ft * z.sp);
      z.x = z.sx + (z.ex - z.sx) * (s / (L || 1)); z.y = z.sy + (z.ey - z.sy) * (s / (L || 1)); z.trail.push({ x: z.x, y: z.y, t });
      if (s >= L) { z.k++; z.ph = 'rest'; z.ft = 0; G.shake = Math.max(G.shake, .35); Snd.fx('hit-crush', .22, 1.3); burstParts(z.x, z.y, 10, '#ffb3d2', 30, .35); }
    } else if (z.ph === 'rest') { if (z.ft > .12) { if (z.k >= z.n) { z.ph = 'out'; z.ft = 0; z.tx = z.x + (z.x - 50) * 3; z.ty = z.y + (z.y - 50) * 3; this.aimEnd(z); } else { z.ph = 'aim'; z.ft = 0; z.locked = false; } } }
    else if (z.ph === 'out') { const ca = Math.cos(z.an), sa = Math.sin(z.an); z.x += ca * z.sp * h; z.y += sa * z.sp * h; if (z.x < -20 || z.x > 120 || z.y < -20 || z.y > 120) dnEnd(z); }
    while (z.trail.length && t - z.trail[0].t > .42) z.trail.shift();
    if (z.ph !== 'in' && z.ph !== 'out' && (H.x - z.x) * (H.x - z.x) + (H.y - z.y) * (H.y - z.y) < (4 + hr * .55) * (4 + hr * .55)) return strike();
    for (let i = 1; i < z.trail.length; i++) { const p = z.trail[i - 1], q2 = z.trail[i]; if (segPointDist(p.x, p.y, q2.x, q2.y, H.x, H.y) < 1.4 + hr * .45) return strike(); }
    return false;
  },
  draw(c, z, a) {
    const t = dnT(z);
    c.globalAlpha = a;
    if (z.ph === 'aim' && z.ex != null) { // the line it will dash along: red while it follows you, white once locked
      const k = clamp(z.ft / z.lead, 0, 1);
      c.strokeStyle = z.locked ? `rgba(255,255,255,${(.55 + .4 * k).toFixed(3)})` : dnWarnLine(k); c.lineWidth = z.locked ? .7 : .45; c.setLineDash(z.locked ? [] : [1.6, 1.2]);
      c.beginPath(); c.moveTo(z.x, z.y); c.lineTo(z.ex, z.ey); c.stroke(); c.setLineDash([]);
      if (z.locked) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(z.ex, z.ey, 1.2, 0, TAU); c.fill(); }
    }
    c.lineCap = 'round';
    for (let i = 1; i < z.trail.length; i++) { const p = z.trail[i - 1], q2 = z.trail[i], k = 1 - (t - q2.t) / .42; c.strokeStyle = `rgba(255,${Math.round(110 + 80 * k)},${Math.round(150 + 40 * k)},${(.85 * k).toFixed(3)})`; c.lineWidth = 2.8 * k + .4; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q2.x, q2.y); c.stroke(); }
    c.lineCap = 'butt';
    if (z.ph === 'dash') for (let g = 1; g <= 3; g++) { c.globalAlpha = a * (.3 - g * .07); dnMoth(c, z.x - Math.cos(z.an) * g * 3.4, z.y - Math.sin(z.an) * g * 3.4, z.an, t, true); }
    c.globalAlpha = a; dnGlow(c, z.x, z.y, 24, .45); dnMoth(c, z.x, z.y, z.an, t, z.ph === 'dash');
  },
};

// ---- 7 · MERIDIAN SHADE (the Ash Meridian): a sun circles the arena and burns on the beat. Only the shadow of the
// standing stones is safe, and it turns as the sun moves; sometimes the sun leaps to the other side
function dnSunAng(z, t) {
  for (let i = 0; i < z.T.length; i++) {
    const s0 = z.T[i] + .08, mv = z.mv[i];
    if (t < s0) return z.ph[i];
    if (t < s0 + mv) return z.ph[i] + (z.ph[i + 1] - z.ph[i]) * ease((t - s0) / mv);
  }
  return z.ph[z.T.length];
}
function dnShadowed(S, P, rp, x, y, m) {
  if ((x - P.x) * (x - P.x) + (y - P.y) * (y - P.y) < rp * rp) return true; // under the stone itself
  const vx = P.x - S.x, vy = P.y - S.y, wx = x - S.x, wy = y - S.y;
  if (wx * vx + wy * vy < vx * vx + vy * vy) return false; // between the sun and the stone
  return Math.abs(vx * wy - vy * wx) / (Math.hypot(wx, wy) || 1) < rp - m;
}
DN.shade = {
  spawn(d) {
    const q = dnQ(d), beat = clamp(1.05 - q * .15, .88, 1.05), n = Math.round(6 + q * 2), np = q > .45 ? 2 : 1, P = []; // v42: was .44-.58 s a beat
    for (let i = 0; i < np; i++) { let p, k = 0; do { p = { x: rand(28, 72), y: rand(28, 72) }; k++; } while (k < 60 && (Math.hypot(p.x - H.x, p.y - H.y) < 12 || P.some((o) => Math.hypot(o.x - p.x, o.y - p.y) < 34))); P.push(p); }
    const ph = [rand(0, TAU)], T = [], mv = []; let dir = Math.random() < .5 ? 1 : -1, t = 1.35;
    for (let i = 0; i < n; i++) {
      T.push(t); const jump = q > .6 && i > 1 && i < n - 1 && Math.random() < .2;
      if (Math.random() < .25) dir = -dir;
      ph.push(ph[i] + (jump ? Math.PI : dir * rand(.35, .6))); mv.push(beat * (jump ? .6 : .38)); t += beat * (jump ? 1.5 : 1);
    }
    return newHaz('shade', T[n - 1] + .45, { P, ph, T, mv, beat, rp: 6.5, st: 'on' });
  },
  sun(z, t) { const f = dnSunAng(z, t); return { x: 50 + Math.cos(f) * 68, y: 50 + Math.sin(f) * 68, f }; },
  upd(z, h) {
    const t = z.t;
    for (let i = 0; i < z.T.length; i++) {
      const T = z.T[i];
      if (t >= T - z.beat * .5 && !z['w' + i]) { z['w' + i] = true; Snd.charge(Math.min(.5, z.beat * .5)); }
      if (t >= T && t < T + .1) {
        if (!z['b' + i]) { z['b' + i] = true; Snd.fx('fire-boom', .35, 1.15); G.shake = Math.max(G.shake, .4); G.flash = Math.max(G.flash, .08); }
        const S = this.sun(z, t), m = hitR() * .3;
        if (!z.P.some((P) => dnShadowed(S, P, z.rp, H.x, H.y, m))) return strike();
      }
    }
    return false;
  },
  shadow(c, S, P, rp) { // the stone's shadow, cast away from the sun to the far wall
    const dx = P.x - S.x, dy = P.y - S.y, d = Math.hypot(dx, dy), th = Math.atan2(dy, dx), al = Math.asin(Math.min(.99, rp / d)), tl0 = Math.sqrt(Math.max(0, d * d - rp * rp));
    c.beginPath();
    for (const sg of [1, -1]) { const ang = th + sg * al, tx = S.x + Math.cos(ang) * tl0, ty = S.y + Math.sin(ang) * tl0; if (sg > 0) { c.moveTo(tx, ty); c.lineTo(tx + Math.cos(ang) * 220, ty + Math.sin(ang) * 220); } else { c.lineTo(tx + Math.cos(ang) * 220, ty + Math.sin(ang) * 220); c.lineTo(tx, ty); } }
    c.closePath(); c.fill(); c.beginPath(); c.arc(P.x, P.y, rp, 0, TAU); c.fill();
  },
  draw(c, z, a) {
    const t = dnT(z), S = this.sun(z, t), k0 = clamp(t / .5, 0, 1);
    let flare = 0, burn = 0;
    for (const T of z.T) { if (t >= T - z.beat * .5 && t < T) flare = Math.max(flare, (t - (T - z.beat * .5)) / (z.beat * .5)); if (t >= T && t < T + .3) burn = Math.max(burn, 1 - (t - T) / .3); }
    if (z.T.length && t < z.T[0]) flare = Math.max(flare, clamp((t - .35) / (z.T[0] - .35), 0, 1));
    c.globalAlpha = a;
    // sunlight over everything, warmer as the burn comes, white-hot in the burn
    const g = c.createRadialGradient(S.x, S.y, 20, S.x, S.y, 170); g.addColorStop(0, `rgba(255,190,120,${(.1 + .2 * flare) * k0})`); g.addColorStop(1, `rgba(255,120,90,${(.04 + .12 * flare) * k0})`);
    c.fillStyle = g; c.fillRect(0, 0, 100, 100);
    if (burn > 0) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,${Math.round(150 + 90 * burn)},${Math.round(170 + 60 * burn)},${(.55 * burn).toFixed(3)})`; c.fillRect(0, 0, 100, 100); c.globalCompositeOperation = 'source-over'; }
    c.save(); c.globalCompositeOperation = 'lighter'; c.translate(S.x, S.y); // rays from the sun
    for (let i = 0; i < 9; i++) { const an = S.f + Math.PI + (i - 4) * .09 + Math.sin(t * 1.3 + i) * .02; c.rotate(0); c.fillStyle = `rgba(255,200,150,${((.05 + .08 * flare) * k0).toFixed(3)})`; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(an - .012) * 200, Math.sin(an - .012) * 200); c.lineTo(Math.cos(an + .012) * 200, Math.sin(an + .012) * 200); c.closePath(); c.fill(); }
    c.restore();
    c.fillStyle = `rgba(16,8,30,${((.36 + .2 * burn) * k0).toFixed(3)})`; for (const P of z.P) this.shadow(c, S, P, z.rp);
    for (const P of z.P) { // the standing stone, seen from above: a carved octagon with the sun's mark
      c.save(); c.translate(P.x, P.y); const r = z.rp * k0;
      c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(.6, .8, r * 1.02, 0, TAU); c.fill();
      const sg = c.createLinearGradient(-r, -r, r, r); sg.addColorStop(0, '#8a8174'); sg.addColorStop(.5, '#5e564c'); sg.addColorStop(1, '#2e2924'); c.fillStyle = sg;
      c.beginPath(); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + Math.PI / 8; c.lineTo(Math.cos(an) * r, Math.sin(an) * r); } c.closePath(); c.fill();
      c.strokeStyle = '#1e1a16'; c.lineWidth = .4; c.stroke();
      c.strokeStyle = `rgba(255,170,90,${(.4 + .5 * flare).toFixed(3)})`; c.lineWidth = .35; c.beginPath(); c.arc(0, 0, r * .38, 0, TAU); c.stroke();
      for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; c.beginPath(); c.moveTo(Math.cos(an) * r * .5, Math.sin(an) * r * .5); c.lineTo(Math.cos(an) * r * .72, Math.sin(an) * r * .72); c.stroke(); }
      c.restore();
    }
    dnGlow(c, S.x - Math.cos(S.f) * 18, S.y - Math.sin(S.f) * 18, 60 + 30 * flare, (.5 + .5 * flare) * k0, '255,170,90'); // the sun, just past the wall
  },
};

// ---- 8 · REAPER'S WALTZ (the Lacquered Gate): masks at the walls throw scythes that loop out and back like
// boomerangs, often two at once, one each way. Their dotted loops are drawn first
DN.waltz = {
  spawn(d) {
    const q = dnQ(d), beat = dnBeat(d) + .12, n = Math.round(6 + q * 3), Tl = 1.6 - q * .3, lead = twarn(.8), T = [];
    let t = .2; for (let i = 0; i < n; i++) { T.push({ tw: t, t0: t + lead, pair: Math.random() < (q > .3 ? .55 + q * .3 : .4) }); t += beat; }
    return newHaz('waltz', 99, { T, Tl, lead, st: 'on' });
  },
  plan(T) { // a thrower on a wall away from the Soul, aimed near it
    let side, p, k = 0; do { side = Math.floor(Math.random() * 4); p = dnWall(side, rand(15, 85), -1.5); k++; } while (k < 30 && Math.hypot(p.x - H.x, p.y - H.y) < 34);
    const a = Math.atan2(H.y - p.y, H.x - p.x) + rand(-.1, .1); // the far end of the loop is where the Soul stands now
    Object.assign(T, { x: p.x, y: p.y, dx: Math.cos(a), dy: Math.sin(a), L: clamp(Math.hypot(H.x - p.x, H.y - p.y) + rand(-3, 4), 30, 96), Wd: rand(15, 24), sides: T.pair ? [1, -1] : [Math.random() < .5 ? 1 : -1] });
  },
  at(T, u, sd) { const f = Math.sin(Math.PI * u) * T.L, s = Math.sin(TAU * u) * T.Wd * sd; return { x: T.x + T.dx * f - T.dy * s, y: T.y + T.dy * f + T.dx * s }; },
  upd(z, h) {
    const t = z.t, hr = hitR(); let alive = false;
    for (const T of z.T) {
      if (t < T.tw) { alive = true; continue; }
      if (T.x == null) { this.plan(T); Snd.charge(z.lead * .6); }
      const u = (t - T.t0) / z.Tl; if (u < 1) alive = true;
      if (u < 0 || u > 1) continue;
      if (!T.thrown) { T.thrown = true; dnWhoosh(); }
      for (const sd of T.sides) { const p = this.at(T, u, sd); if ((H.x - p.x) * (H.x - p.x) + (H.y - p.y) * (H.y - p.y) < (3 + hr * .5) * (3 + hr * .5)) return strike(); }
    }
    if (!alive) dnEnd(z);
    return false;
  },
  scythe(c, x, y, rot, al) {
    c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha *= al;
    c.strokeStyle = '#3a1020'; c.lineWidth = .6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 4.2); c.stroke();
    c.fillStyle = `rgb(${DN_HOT})`; c.beginPath(); c.arc(0, 0, 4.2, -2.2, .5); c.arc(1.1, -.6, 3.2, .4, -2.0, true); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,240,248,.95)'; c.lineWidth = .4; c.beginPath(); c.arc(0, 0, 4.2, -2.2, .5); c.stroke();
    c.restore();
  },
  mask(c, x, y, an, al) {
    c.save(); c.translate(x, y); c.rotate(an + Math.PI / 2); c.globalAlpha *= al;
    c.fillStyle = '#f4ece0'; c.beginPath(); c.ellipse(0, 0, 3.2, 3.9, 0, 0, TAU); c.fill(); c.strokeStyle = '#2a1a12'; c.lineWidth = .3; c.stroke();
    c.fillStyle = '#1a0a0a'; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * .4, -.7); c.quadraticCurveTo(sd * 1.6, -1.8, sd * 2.2, -.5); c.quadraticCurveTo(sd * 1.4, -1, sd * .4, -.7); c.fill(); }
    c.strokeStyle = `rgb(${DN_HOT})`; c.lineWidth = .4; c.beginPath(); c.arc(0, 1.2, 1.3, .3, Math.PI - .3); c.stroke();
    c.restore();
  },
  draw(c, z, a) {
    const t = dnT(z);
    c.globalAlpha = a;
    for (const T of z.T) {
      if (T.x == null || t < T.tw) continue;
      const u = (t - T.t0) / z.Tl; if (u > 1.15) continue;
      const k = clamp((t - T.tw) / (T.t0 - T.tw), 0, 1), an = Math.atan2(T.dy, T.dx);
      if (u < 1) { c.fillStyle = dnWarnLine(u < 0 ? k : .3); for (const sd of T.sides) for (let i = 0; i <= 40; i++) { const v = i / 40; if (u > 0 && v < u) continue; const p = this.at(T, v, sd); c.beginPath(); c.arc(p.x, p.y, .45 + .25 * k, 0, TAU); c.fill(); } }
      this.mask(c, T.x, T.y, an, u < 1 ? k : clamp(1 - (u - 1) / .15, 0, 1));
      if (u < 0) { for (const sd of T.sides) this.scythe(c, T.x + T.dx * 3 - T.dy * sd * 2, T.y + T.dy * 3 + T.dx * sd * 2, t * 3 * sd, k); continue; }
      if (u > 1) continue;
      for (const sd of T.sides) {
        for (let g = 2; g >= 0; g--) { const p = this.at(T, Math.max(0, u - g * .025), sd); this.scythe(c, p.x, p.y, (t - g * .02) * 15 * sd, g ? .22 / g : 1); }
        const p = this.at(T, u, sd); dnGlow(c, p.x, p.y, 13, .4);
      }
    }
  },
};

// ---- 9 · TITHE WEB (the Grey Tithe): the arena is a web of cells. On every beat a set of them lights and burns:
// one colour of three in turn, a band sweeping across, rings closing in. Step into the cells that have just burned.
// At the end the weaver rolls across one row
const DN_HEX = (() => {
  const s = 8.4, dx = Math.sqrt(3) * s, dy = 1.5 * s, cells = [];
  for (let r = -1; r <= 9; r++) for (let cc = -1; cc <= 8; cc++) {
    const x = cc * dx + (r & 1) * dx / 2 - 1.2, y = r * dy - .8;
    if (x < -dx * .6 || x > 100 + dx * .6 || y < -dy * .7 || y > 100 + dy * .7) continue;
    const q = cc - ((r - (r & 1)) >> 1); cells.push({ x, y, q, r, col: (((q - r) % 3) + 3) % 3 });
  }
  return { s, ap: s * Math.sqrt(3) / 2, dx, cells };
})();
const dnHexD = (a, b) => Math.max(Math.abs(a.q - b.q), Math.abs(a.r - b.r), Math.abs(a.q + a.r - b.q - b.r));
const dnInHex = (c0, x, y, m) => { const dx = Math.abs(x - c0.x), dy = Math.abs(y - c0.y), ap = DN_HEX.ap + m; return dx <= ap && dx * .5 + dy * .866 <= ap; };
const dnCellAt = (x, y) => DN_HEX.cells.reduce((b, c0) => ((c0.x - x) ** 2 + (c0.y - y) ** 2 < (b.x - x) ** 2 + (b.y - y) ** 2 ? c0 : b), DN_HEX.cells[0]);
function dnHexPath(c, x, y, s) { c.beginPath(); for (let i = 0; i < 6; i++) { const an = -Math.PI / 2 + i * Math.PI / 3; c.lineTo(x + Math.cos(an) * s, y + Math.sin(an) * s); } c.closePath(); }
DN.web = {
  spawn(d) {
    const q = dnQ(d), beat = clamp(.9 - (q - .66) * .45, .7, .9), plan = []; // v54: .9 s at the first foe (q .66) down to .7 s in late chapter 10 (q 1.1) (v53 .9 .. 1, v52 1 .. 1.1 s, v50-51 1.2 .. 1.3 s, v49 .85 .. .95, before .48 .. .62)
    const add = (type, n) => { for (let i = 0; i < n; i++) plan.push({ type, i }); };
    add('color', 15); // v51: only the colours, one of three in turn, as long as the whole attack was (no band, rings or spider)
    let t = .75; for (const b of plan) { b.t = t; t += beat; }
    return newHaz('web', 99, { plan, beat, wd: beat * .9, c0: Math.floor(Math.random() * 3), st: 'on' });
  },
  pick(z, b, idx) { // which cells: chosen when the warning appears, around where the Soul is then
    const C = DN_HEX.cells;
    if (b.type === 'color') { const n = z.plan.slice(0, idx).filter((o) => o.type === 'color').length; b.cells = C.filter((c0) => c0.col === (z.c0 + n) % 3); }
    else if (b.type === 'band') { if (b.i === 0) z.bandDir = H.x > 50 ? 1 : -1; const x0 = z.bandDir > 0 ? 2 + b.i * DN_HEX.dx : 98 - b.i * DN_HEX.dx; b.cells = C.filter((c0) => Math.abs(c0.x - (x0 + z.bandDir * DN_HEX.dx * .5)) < DN_HEX.dx * .95); }
    else if (b.type === 'ring') { if (b.i === 0) z.ringC = dnCellAt(H.x, H.y); const k = 3 - b.i; b.cells = C.filter((c0) => dnHexD(c0, z.ringC) === k); }
    else { b.y = clamp(H.y + rand(-6, 6), 12, 88); b.dir = H.x > 50 ? 1 : -1; }
  },
  upd(z, h) {
    const t = z.t, m = hitR() * .35;
    if (t > z.plan[z.plan.length - 1].t + .4) { dnEnd(z); return false; } // the last colour has burned
    z.plan.forEach((b, i) => {
      if (!b.picked && t >= b.t - (b.type === 'spider' ? 1.2 : z.wd)) { b.picked = true; this.pick(z, b, i); if (b.type === 'spider') Snd.charge(.7); }
    });
    for (const b of z.plan) {
      if (b.type === 'spider') {
        if (t < b.t) continue; const x = b.dir > 0 ? -12 + (t - b.t) * 55 : 112 - (t - b.t) * 55;
        if (!b.go) { b.go = true; Snd.fx('hit-crush', .3, .8); }
        if ((H.x - x) ** 2 + (H.y - b.y) ** 2 < (7.5 + hitR() * .5) ** 2) return strike();
        if (x > 125 || x < -25) dnEnd(z);
        continue;
      }
      if (t >= b.t && !b.fired) { b.fired = true; Snd.fx('hit-crush', .2, 1.5 + (b.i || 0) * .06); G.shake = Math.max(G.shake, .25); }
      if (t >= b.t && t < b.t + .16 && b.cells && b.cells.some((c0) => dnInHex(c0, H.x, H.y, m))) return strike();
    }
    return false;
  },
  draw(c, z, a) {
    const t = dnT(z), s = DN_HEX.s, k0 = clamp(t / .5, 0, 1);
    c.globalAlpha = a;
    c.strokeStyle = `rgba(255,120,175,${(.09 * k0).toFixed(3)})`; c.lineWidth = .3; // the web over the whole arena
    for (const c0 of DN_HEX.cells) dnHexPath(c, c0.x, c0.y, s), c.stroke();
    for (const b of z.plan) {
      if (!b.picked) continue;
      if (b.type === 'spider') {
        const k = clamp((t - (b.t - 1.2)) / 1.2, 0, 1);
        if (t < b.t) { c.fillStyle = dnWarnFill(k); c.fillRect(0, b.y - 9, 100, 18); c.strokeStyle = dnWarnLine(k); c.lineWidth = .4; c.strokeRect(-1, b.y - 9, 102, 18); }
        const x = t < b.t ? (b.dir > 0 ? -12 + k * 6 : 112 - k * 6) : b.dir > 0 ? -12 + (t - b.t) * 55 : 112 - (t - b.t) * 55;
        this.spider(c, x, b.y, t, b.dir);
        continue;
      }
      const wk = clamp((t - (b.t - z.wd)) / z.wd, 0, 1), f = t - b.t;
      if (f > .3) continue;
      for (const c0 of b.cells) {
        if (f < 0) { dnHexPath(c, c0.x, c0.y, s * .96); c.fillStyle = dnWarnFill(wk); c.fill(); c.strokeStyle = dnWarnLine(wk); c.lineWidth = .35; c.stroke(); }
        else {
          const sc = f < .16 ? 1 + .06 * Math.sin(f / .16 * Math.PI) : 1 - (f - .16) / .14;
          dnHexPath(c, c0.x, c0.y, s * .97 * Math.max(0, sc)); c.fillStyle = `rgb(${DN_HOT})`; c.fill();
          c.strokeStyle = `rgba(255,235,245,${(.8 * Math.max(0, sc)).toFixed(3)})`; c.lineWidth = .3; c.beginPath();
          for (let i = 0; i < 6; i++) { const an = -Math.PI / 2 + i * Math.PI / 3; c.moveTo(c0.x, c0.y); c.lineTo(c0.x + Math.cos(an) * s * sc, c0.y + Math.sin(an) * s * sc); }
          c.stroke(); dnHexPath(c, c0.x, c0.y, s * .5 * Math.max(0, sc)); c.stroke();
        }
      }
    }
  },
  spider(c, x, y, t, dir) {
    dnGlow(c, x, y, 30, .5);
    c.strokeStyle = '#5a0a2a'; c.lineWidth = .7;
    for (let i = 0; i < 8; i++) { const sd = i < 4 ? -1 : 1, j = i % 4, ph = Math.sin(t * 18 + j * 1.6) * .35, an = sd * (.5 + j * .5) + ph; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * 8 * dir, y + Math.sin(an) * 8 - 2); c.lineTo(x + Math.cos(an) * 12 * dir, y + Math.sin(an) * 9 + 3); c.stroke(); }
    dnSpiky(c, x, y, 6.2, t * 6 * dir, `rgb(${DN_HOT})`, 12);
    c.fillStyle = '#fff'; for (const [ex, ey] of [[1.6, -1.6], [2.8, -.6], [1.6, .4], [3.2, -2.4], [3.6, .6], [.6, -2.6]]) { c.beginPath(); c.arc(x + ex * dir, y + ey, .45, 0, TAU); c.fill(); }
  },
};

// ---- 10 · THE MARGIN (the Abbey of Errata): the page's edges close in as a burning frame with a toothed rim. Stay in
// the text block: it turns, shifts and shrinks on every beat, and its next place is outlined in white
function dnWin(z, t) {
  if (t < z.T0) return z.S[0];
  const i = Math.floor((t - z.T0) / z.beat); if (i >= z.S.length - 1) return z.S[z.S.length - 1];
  const k = ease(Math.min(1, (t - z.T0 - i * z.beat) / .22)), p = z.S[i], q = z.S[i + 1];
  return { cx: p.cx + (q.cx - p.cx) * k, cy: p.cy + (q.cy - p.cy) * k, a: p.a + (q.a - p.a) * k, w: p.w + (q.w - p.w) * k, h: p.h + (q.h - p.h) * k };
}
function dnWinPath(c, Wn, teeth, grow = 1) { // the window, with teeth pointing in
  const ca = Math.cos(Wn.a), sa = Math.sin(Wn.a), hw = Wn.w / 2 * grow, hh = Wn.h / 2 * grow;
  const P = (x, y) => [Wn.cx + x * ca - y * sa, Wn.cy + x * sa + y * ca], edge = (x0, y0, x1, y1, nx, ny) => {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / 3.2));
    for (let i = 0; i < n; i++) { const u = i / n, v = (i + .5) / n; const a0 = P(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u); c.lineTo(a0[0], a0[1]); if (teeth) { const a1 = P(x0 + (x1 - x0) * v + nx * teeth, y0 + (y1 - y0) * v + ny * teeth); c.lineTo(a1[0], a1[1]); } }
  };
  const s = P(-hw, -hh); c.moveTo(s[0], s[1]);
  edge(-hw, -hh, hw, -hh, 0, 1); edge(hw, -hh, hw, hh, -1, 0); edge(hw, hh, -hw, hh, 0, -1); edge(-hw, hh, -hw, -hh, 1, 0); c.closePath();
}
DN.margin = {
  spawn(d) {
    const q = dnQ(d), beat = dnBeat(d) + .22, n = Math.round(6 + q * 3), warn = twarn(1.1), S = [{ cx: 50, cy: 50, w: 76, h: 66, a: 0 }];
    let dir = Math.random() < .5 ? 1 : -1;
    for (let i = 0; i < n; i++) { const p = S[i]; if (Math.random() < .3) dir = -dir; S.push({ cx: clamp(p.cx + rand(-18, 18), 30, 70), cy: clamp(p.cy + rand(-17, 17), 30, 70), a: p.a + dir * rand(.3, .56), w: Math.max(30, p.w * rand(.82, .9)), h: Math.max(26, p.h * rand(.82, .9)) }); }
    const T0 = warn + .3, end = T0 + n * beat + .1;
    return newHaz('margin', end + .3, { S, warn, T0, beat, end, st: 'on' });
  },
  upd(z, h) {
    const t = z.t;
    if (!z.lit && t >= z.warn) { z.lit = true; Snd.fx('fire-boom', .35, 1.3); G.shake = Math.max(G.shake, .5); }
    if (t >= z.T0) { const i = Math.floor((t - z.T0) / z.beat); if (i !== z.si && i < z.S.length - 1) { z.si = i; Snd.fx('hit-crush', .2, 1.2 + i * .05); G.shake = Math.max(G.shake, .25); } }
    if (t < z.warn || t > z.end) return false;
    const Wn = dnWin(z, t), dx = H.x - Wn.cx, dy = H.y - Wn.cy, ca = Math.cos(-Wn.a), sa = Math.sin(-Wn.a), lx = dx * ca - dy * sa, ly = dx * sa + dy * ca, m = .8 + hitR() * .45;
    if (Math.abs(lx) > Wn.w / 2 - m || Math.abs(ly) > Wn.h / 2 - m) return strike();
    return false;
  },
  draw(c, z, a) {
    const t = dnT(z), Wn = dnWin(z, t), k = clamp(t / z.warn, 0, 1), live = t >= z.warn, out = t > z.end ? clamp((t - z.end) / .25, 0, 1) : 0, pu = dnPulse(t - z.T0, z.beat);
    const grow = 1 + 1.4 * ease(out) + (live ? 0 : (1 - k) * .5);
    c.globalAlpha = a * (1 - out * .9);
    c.beginPath(); c.rect(-5, -5, 110, 110); dnWinPath(c, Wn, live ? 1.6 + .6 * pu : 0, grow);
    c.fillStyle = live ? `rgb(${DN_HOT})` : dnWarnFill(k); c.fill('evenodd');
    if (live) { // moving stripes on the burning frame
      c.save(); c.beginPath(); c.rect(-5, -5, 110, 110); dnWinPath(c, Wn, 0, grow); c.clip('evenodd');
      c.strokeStyle = 'rgba(255,150,195,.5)'; c.lineWidth = 2; for (let x = -110 + ((t * 18) % 8); x < 110; x += 8) { c.beginPath(); c.moveTo(x, -5); c.lineTo(x + 110, 105); c.stroke(); }
      c.restore();
    }
    c.beginPath(); dnWinPath(c, Wn, live ? 1.6 + .6 * pu : 0, grow); c.strokeStyle = live ? 'rgba(255,240,248,.95)' : dnWarnLine(k); c.lineWidth = live ? .5 : .45; c.setLineDash(live ? [] : [1.4, 1.2]); c.stroke(); c.setLineDash([]);
    if (live && t < z.end - .05) { // the next place, in white, before the beat
      const i = t < z.T0 ? 0 : Math.floor((t - z.T0) / z.beat) + 1, nt = z.T0 + i * z.beat;
      if (i + 1 < z.S.length && t > nt - z.beat * .62 && t < nt) { c.beginPath(); dnWinPath(c, z.S[i + 1], 0); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = .4; c.setLineDash([1.3, 1.1]); c.stroke(); c.setLineDash([]); }
    }
  },
};

// ---------------------------------------------------------------- wiring: attacks, names, who knows them
const DN_NAME = { vow: 'Kneeling Vow', eels: 'Eel Chains', arms: 'Orrery Arms', bells: 'Vigil Bells', weight: 'Weight of Debt', moth: 'Moth to the Flame', shade: 'Meridian Shade', waltz: 'Reaper’s Waltz', web: 'Tithe Web', margin: 'The Margin' };
const DN_DESC = {
  vow: 'Your soul <b class="g">kneels</b> in the middle and takes up a shield. <b>Push toward a spear</b> to face it. Gold spears swing round and strike from the other side.',
  eels: 'Chains of spiked beads burst from the walls along a <b class="r">dotted path</b> and whip across the arena. Leave the path before the head comes.',
  arms: 'Chevron arms turn round a burning core, <b>one step per beat</b>. The white outline shows where they stand next: move with them.',
  bells: 'Bells toll on the beat and each toll is a <b class="r">ring with a gap</b>. The gap is marked in white before it rings: be there.',
  weight: 'Your soul turns <b class="r">heavy</b> and falls. <b>Flick up to jump</b> the bones. When the floor swells, run from it.',
  moth: 'A great moth locks on with a white line and <b class="r">dashes on the beat</b>. Its burning dust stays in the air for a moment.',
  shade: 'A sun circles the arena and <b class="r">burns on the beat</b>. Only the shadow of the standing stones is safe, and it turns with the sun.',
  waltz: 'Masks throw scythes that <b class="r">loop out and back</b>, often two at once, one each way. Their dotted loops are drawn first.',
  web: 'Cells of the web <b class="r">burn on the beat</b>, one colour of three in turn. Step into the cells that just burned.',
  margin: 'The page burns in from the edges. <b>Stay inside the frame</b>: it turns, shifts and shrinks on every beat. Its next place is outlined in white.',
};
Object.assign(ALL, DN);
for (const id in DN) {
  PAT[id] = { rite: true, king: true, dance: true, make(d) { let z = null; return { dur: 1, start() { z = DN[id].spawn(d); this.dur = z.life + .02; }, upd(q) { if (z) (q || this).dur = z.life + .02; } }; } };
  PAT_NAME[id] = DN_NAME[id]; PAT_DESC[id] = DN_DESC[id];
}
// each chapter's foes bring its dance; later foes keep the newest and sometimes an older one; kings know every dance
// up to their own chapter, and the last king knows all
(() => {
  const seeded = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
  WORLDS.forEach((W0, a) => {
    if (a >= DN_OF.length) return;
    const rnd = seeded(a * 7919 + 13);
    for (const id in BOSSES) {
      const B = BOSSES[id]; if (B.area !== a || B.secret || !B.pool) continue;
      if (B.king != null) B.pool = B.pool.concat(a === DN_OF.length - 1 ? DN_OF : DN_OF.slice(0, a + 1));
      else { const add = [DN_OF[a]]; if (a > 0 && rnd() < .55) add.push(DN_OF[Math.floor(rnd() * a)]); B.pool = [...new Set(B.pool.concat(add))]; }
    }
  });
})();
// while the Soul has changed its shape, no obstacle may join in
{ const _hazSpawnD = hazSpawn; hazSpawn = function (...a) { if (R && dnSoulMode()) return; return _hazSpawnD.apply(this, a); }; }
// the last king tests everything: it draws its attacks like a deck, each one once before any comes again,
// and its obstacles come less often so the attacks have room
{
  const _startLevelD = startLevel;
  startLevel = function (cfg) {
    _startLevelD(cfg);
    const B = R && R.boss && R.boss.def;
    if (B && B.king === KING_ATK.length - 1 && !(cfg && (cfg.champ || cfg.secret))) { R.deck = new Set(); if (R.hazIv) R.hazIv *= 1.7; }
  };
  const _chooseD = choosePattern;
  choosePattern = function (mode, rng) {
    if (!R || !R.deck) return _chooseD(mode, rng);
    const ok = (k) => PAT[k] && (mode === 'shot' ? !PAT[k].laser && k !== 'minions' && k !== 'mobs' : mode === 'nolaser' ? !PAT[k].laser : mode === 'laser' ? PAT[k].laser : true);
    let fresh = R.pool.filter((k) => ok(k) && !R.deck.has(k));
    if (!fresh.length) { for (const k of [...R.deck]) if (ok(k)) R.deck.delete(k); fresh = R.pool.filter((k) => ok(k) && !R.deck.has(k)); }
    const dn = fresh.filter((k) => DN[k]); if (dn.length && R.deck.size % 3 === 1) fresh = dn; // every third card is one of the dances
    const keep = R.pool; if (fresh.length) R.pool = fresh;
    try { const k = _chooseD(mode, rng); R.deck.add(k); return k; } finally { R.pool = keep; }
  };
}

if (typeof LANG !== 'undefined' && LANG === 'de') {
  Object.assign(DN_NAME, { vow: 'Kniender Schwur', eels: 'Aalketten', arms: 'Planetenarme', bells: 'Wachglocken', weight: 'Last der Schuld', moth: 'Motte ins Licht', shade: 'Mittagsschatten', waltz: 'Walzer des Schnitters', web: 'Zehntnetz', margin: 'Der Rand' });
  Object.assign(DN_DESC, {
    vow: 'Deine Seele <b class="g">kniet</b> in der Mitte und hebt einen Schild. <b>Drück in Richtung eines Speers</b>, um ihm den Schild zuzuwenden. Goldene Speere schwenken herum und treffen von der anderen Seite.',
    eels: 'Ketten aus Stachelperlen brechen entlang einer <b class="r">gepunkteten Bahn</b> aus den Wänden und peitschen durch die Arena. Verlass die Bahn, bevor der Kopf kommt.',
    arms: 'Winkelarme drehen sich um einen glühenden Kern, <b>ein Schritt pro Takt</b>. Der weiße Umriss zeigt, wo sie als Nächstes stehen: geh mit ihnen.',
    bells: 'Glocken schlagen im Takt, und jeder Schlag ist ein <b class="r">Ring mit einer Lücke</b>. Die Lücke ist vorher weiß markiert: sei dort.',
    weight: 'Deine Seele wird <b class="r">schwer</b> und fällt. <b>Wisch nach oben, um zu springen</b>. Wenn der Boden anschwillt, lauf davon.',
    moth: 'Eine riesige Motte zielt mit einer weißen Linie und <b class="r">stürzt im Takt</b> auf dich zu. Ihr glühender Staub bleibt kurz in der Luft.',
    shade: 'Eine Sonne kreist um die Arena und <b class="r">brennt im Takt</b>. Nur der Schatten der Steine ist sicher, und er dreht sich mit der Sonne.',
    waltz: 'Masken werfen Sensen, die <b class="r">hinaus und zurück</b> fliegen, oft zwei zugleich in beide Richtungen. Ihre gepunkteten Schleifen erscheinen zuerst.',
    web: 'Zellen des Netzes <b class="r">brennen im Takt</b>, eine von drei Farben nach der anderen. Tritt in die Zellen, die gerade gebrannt haben.',
    margin: 'Die Seite brennt von den Rändern her. <b>Bleib im Rahmen</b>: Er dreht, verschiebt und verkleinert sich in jedem Takt. Sein nächster Platz ist weiß umrissen.',
  });
  for (const id in DN) { PAT_NAME[id] = DN_NAME[id]; PAT_DESC[id] = DN_DESC[id]; }
  Object.assign(DE, {
    'Push toward a spear to face it with your shield.': 'Drück in Richtung eines Speers, um ihn mit dem Schild abzufangen.',
    'Your soul is heavy. Flick up to jump.': 'Deine Seele ist schwer. Wisch nach oben, um zu springen.',
  });
}
