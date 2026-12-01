'use strict';
// =====================================================================
// SILENT PRAYER - the kings' gifts (v33). Every chapter's king brings a new attack in the style of the Grave Horns
// (something appears at the wall, its lane fills red, then a white-hot beam): from then on the foes of later chapters
// use it too, and the last king uses every attack in the game. Every king also rises into a second phase with its
// own cutscene. Also here: a faster tempo, the prologue, and the name Silent Prayer.
// =====================================================================
const KING_ATK = ['brands', 'pikes', 'starlines', 'rose', 'maws', 'eyes', 'dial', 'masks', 'spindles', 'requiem'];
const REMOVED_PAT = ['walls', 'vise'];
const KB = {};
const kbQ = (d) => clamp((d - 3.2) / 3.4, 0, 1.3);
const kbBeat = (d) => clamp(.5 - (d - 3) * .04, .34, .5); // v43 (v41 .27, v42 .44)
function kbEdge(px, py, a) { // where the line through a point enters the box, walking back along its direction
  const dx = Math.cos(a), dy = Math.sin(a); let t = 1e9;
  if (dx > 1e-6) t = Math.min(t, px / dx); else if (dx < -1e-6) t = Math.min(t, (px - 100) / dx);
  if (dy > 1e-6) t = Math.min(t, py / dy); else if (dy < -1e-6) t = Math.min(t, (py - 100) / dy);
  return { x: px - dx * t, y: py - dy * t };
}
function kbLane(px, py, a, w, o) { const e = kbEdge(px, py, a); return Object.assign({ x: e.x, y: e.y, a, w, len: 150 }, o); }
function kbAng(b, t) { return b.a + (b.sw && t > b.tf ? b.sw * (Math.min(t, b.te) - b.tf) : 0); }
function kbOn(b, t) { if (t < b.tf + .04 || t > b.te) return false; if (!b.pul) return true; const P = (b.te - b.tf) / b.pul; return ((t - b.tf) % P) < P * .5; }
const kbT = (z) => (z.st === 'out' ? z.life + z.t : z.t); // time keeps running through the fade-out
function kbSpawn(id, vol, end, extra) { return newHaz(id, end + .08, Object.assign({ vol, beams: [] }, extra || {})); }
function kbUpd(z, h) {
  for (const v of z.vol) if (!v.done && z.t >= v.t0) { v.done = true; const bs = v.mk(z, v) || []; for (const b of bs) z.beams.push(b); if (bs.length && !v.quiet) Snd.charge(Math.max(.2, bs[0].tf - z.t) * .7); }
  const hr = beamR();
  for (const b of z.beams) {
    if (b.track && z.t < b.lock) { const ta = Math.atan2(H.y - b.y, H.x - b.x); let df = ta - b.a; while (df > Math.PI) df -= TAU; while (df < -Math.PI) df += TAU; b.a += df * Math.min(1, h * b.track); }
    if (!b.fired && z.t >= b.tf) { b.fired = true; Snd.zap(); G.shake = Math.max(G.shake, b.big ? .9 : .35); if (b.big) Snd.fx('fire-boom', .5, .8); }
    if (!kbOn(b, z.t)) continue;
    const a = kbAng(b, z.t), dx = Math.cos(a), dy = Math.sin(a), px = H.x - b.x, py = H.y - b.y, along = px * dx + py * dy;
    if (along < -1 || along > b.len + 1) continue;
    if (Math.abs(-px * dy + py * dx) < b.w / 2 + hr) { if (strike()) return true; }
  }
  if (z.core && z.t > z.core[0] && z.t < z.core[1] && Math.hypot(H.x - 50, H.y - 50) < 5 + hitR() * .4) { if (strike()) return true; }
  return false;
}
// the lanes: red while they warn (a sweeping beam shows the whole arc it will cover), then a white-hot beam in the king's colour
function kbBeams(c, z, a) {
  const t = kbT(z);
  for (const b of z.beams) {
    if (t > b.te + .3) continue;
    const k = clamp((t - b.t0) / (b.tf - b.t0), 0, 1), f = t - b.tf, an = kbAng(b, t);
    c.save(); c.globalAlpha = a; c.translate(b.x, b.y);
    if (f < 0) {
      if (b.sw) { const a1 = b.a + b.sw * (b.te - b.tf); c.fillStyle = `rgba(255,80,50,${(.05 + .1 * k).toFixed(3)})`; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, b.len, Math.min(b.a, a1) - .06, Math.max(b.a, a1) + .06); c.closePath(); c.fill(); }
      c.rotate(an); teleFill(c, k); c.fillRect(0, -b.w / 2, b.len, b.w); teleLine(c, k);
      c.beginPath(); c.moveTo(0, -b.w / 2); c.lineTo(b.len, -b.w / 2); c.moveTo(0, b.w / 2); c.lineTo(b.len, b.w / 2); c.stroke();
      if (b.track && t >= b.lock) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .35; c.strokeRect(0, -b.w / 2, b.len, b.w); }
      c.fillStyle = `rgba(${b.col},${(.35 + .5 * k).toFixed(3)})`;
      for (let i = 0; i < 5; i++) { const qq = (G.time * 1.7 + i / 5) % 1, px = 4 + (1 - qq) * Math.min(b.len, 70) * (1 - k * .5), py = Math.sin(i * 7 + G.time * 3) * b.w * .3; c.fillRect(px, py - .3, 1.8, .6); }
    } else {
      c.rotate(an);
      const dur = b.te - b.tf, grow = clamp(f / .05, 0, 1), fade = f > dur ? clamp(1 - (f - dur) / .3, 0, 1) : 1, on = f > dur || kbOn(b, t) ? 1 : .22;
      const hw = b.w / 2 * grow * (f > dur ? fade : 1) * on * (.94 + .06 * Math.sin(G.time * 60));
      c.globalCompositeOperation = 'lighter';
      c.fillStyle = `rgba(${b.col},${(.32 * fade).toFixed(3)})`; c.fillRect(0, -hw * 1.45, b.len, hw * 2.9);
      c.fillStyle = `rgba(255,246,230,${(.9 * fade).toFixed(3)})`; c.fillRect(0, -hw, b.len, hw * 2);
      c.fillStyle = `rgba(255,255,255,${fade.toFixed(3)})`; c.fillRect(0, -hw * .35, b.len, hw * .7);
      c.globalCompositeOperation = 'source-over';
    }
    c.restore();
  }
}
// the emitters: each attack draws its own at the lane's start, facing along the lane (+x), sliding in from the wall
function kbEmit(c, z, a, em) {
  const t = kbT(z);
  for (const b of z.beams) {
    if (t > b.te + .4 || b.noEm) continue;
    const st = { k: clamp((t - b.t0) / (b.tf - b.t0), 0, 1), inK: clamp((t - b.t0) / .28, 0, 1), outK: t > b.te ? clamp((t - b.te) / .35, 0, 1) : 0, fire: t >= b.tf && t <= b.te, t };
    c.save(); c.globalAlpha = a * (1 - st.outK); c.translate(b.x, b.y); c.rotate(kbAng(b, t)); em(c, b, st); c.restore();
  }
}
function kbDef(id, o) { KB[id] = Object.assign({ upd: kbUpd, draw(c, z, a) { kbBeams(c, z, a); if (this.em) kbEmit(c, z, a, this.em.bind(this)); if (this.extra) this.extra(c, z, a); } }, o); }
const kbSlide = (st, S) => -S * .7 + st.inK * S * 1.05 - st.outK * S; // how far the emitter has come out of the wall

// ---- 1 · OATH BRANDS (the Knotted Pass): branding irons thrust in from the walls; the lanes cross diagonally through you
kbDef('brands', {
  spawn(d) {
    const q = kbQ(d), beat = kbBeat(d) + .1, warn = twarn(.9), n = Math.round(6 + q * 4), fd = .3, seq = ['/', '\\', '/', 'X', '\\', '/', 'X', '\\', 'X', '/', 'X'], vol = [];
    for (let i = 0; i < n; i++) vol.push({ t0: .15 + i * beat, mk: (z) => {
      const s = i === n - 1 ? 'X' : seq[i % seq.length], o = [], add = (a) => o.push(kbLane(H.x, H.y, a, 12, { t0: z.t, tf: z.t + warn, te: z.t + warn + fd, col: '255,140,60' }));
      if (s !== '\\') add(Math.random() < .5 ? -Math.PI / 4 : Math.PI * .75);
      if (s !== '/') add(Math.random() < .5 ? Math.PI / 4 : -Math.PI * .75);
      return o;
    } });
    return kbSpawn('brands', vol, .15 + (n - 1) * beat + warn + fd);
  },
  em(c, b, st) {
    const x = kbSlide(st, 10), heat = st.fire ? 1 : st.k;
    c.fillStyle = '#2a2420'; c.fillRect(x - 22, -.9, 22, 1.8); c.fillStyle = '#5a5048'; c.fillRect(x - 22, -.9, 22, .45);
    c.fillStyle = '#3a2a20'; c.fillRect(x - 14, -1.6, 4, 3.2);
    c.drawImage(glowSprite('255,120,40', .25 + .5 * heat), x - 7, -7, 14, 14);
    const g = c.createRadialGradient(x + 1, 0, .3, x + 1, 0, 4); g.addColorStop(0, `rgb(255,${Math.round(150 + 100 * heat)},${Math.round(60 + 120 * heat)})`); g.addColorStop(1, `rgb(${Math.round(90 + 140 * heat)},${Math.round(30 + 40 * heat)},20)`);
    c.fillStyle = g; c.beginPath(); c.arc(x + 1, 0, 3.6, 0, TAU); c.fill();
    c.strokeStyle = `rgba(40,10,4,${(.9 - .5 * heat).toFixed(3)})`; c.lineWidth = .45; c.beginPath(); c.ellipse(x + .2, 0, 1.6, 1, .6, 0, TAU); c.ellipse(x + 1.8, 0, 1.6, 1, -.6, 0, TAU); c.stroke();
  },
});

// ---- 2 · WEIR PIKES (the Verdigris Weir): drowned pike skulls on the walls spit water in pulses; slip through between pulses
kbDef('pikes', {
  spawn(d) {
    const q = kbQ(d), beat = kbBeat(d) + .62, warn = twarn(.9), n = Math.round(4 + q * 2), fd = .72, vol = []; // v56: much slower (was + .24, 5-8 volleys) // v44: +.1 s per pulse (1 s warnings stacked too many lanes)
    let ax = Math.random() < .5 ? 'h' : 'v';
    for (let i = 0; i < n; i++) vol.push({ t0: .15 + i * beat, mk: (z) => {
      ax = ax === 'h' ? 'v' : 'h'; const P = ax === 'h' ? H.y : H.x, o = [], side = Math.random() < .5;
      const lane = (c0) => { const a = ax === 'h' ? (side ? Math.PI : 0) : (side ? -Math.PI / 2 : Math.PI / 2), px = ax === 'h' ? 50 : c0, py = ax === 'h' ? c0 : 50; o.push(kbLane(px, py, a, 13, { t0: z.t, tf: z.t + warn, te: z.t + warn + fd, pul: 2, col: '90,230,190' })); };
      const c0 = clamp(P, 7, 93); lane(c0);
      if (i % 2 || q > .5) { const dir = c0 < 50 ? 1 : -1, c1 = c0 + dir * rand(24, 32); if (c1 > 6 && c1 < 94) lane(c1); }
      return o;
    } });
    return kbSpawn('pikes', vol, .15 + (n - 1) * beat + warn + fd);
  },
  em(c, b, st) {
    const x = kbSlide(st, 12), jaw = st.fire ? .5 + .2 * Math.sin(st.t * 40) : st.k * .15;
    c.fillStyle = '#c8d8c8'; c.beginPath(); c.moveTo(x - 9, -3); c.quadraticCurveTo(x - 2, -3.6, x + 3, -1.2); c.lineTo(x + 3, -.2); c.lineTo(x - 9, -.2); c.fill();
    c.save(); c.translate(x - 7, .2); c.rotate(jaw); c.fillStyle = '#a8bcb0'; c.beginPath(); c.moveTo(-2, 0); c.lineTo(10, 0); c.quadraticCurveTo(4, 2.6, -2, 2.4); c.fill();
    c.fillStyle = '#f4f8f0'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(1 + i * 2.2, 0); c.lineTo(2 + i * 2.2, -1); c.lineTo(3 + i * 2.2, 0); c.fill(); } c.restore();
    c.fillStyle = '#f4f8f0'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x - 6 + i * 2.2, -.2); c.lineTo(x - 5 + i * 2.2, .9); c.lineTo(x - 4 + i * 2.2, -.2); c.fill(); }
    c.fillStyle = `rgba(90,255,200,${(.4 + .6 * st.k).toFixed(3)})`; c.beginPath(); c.arc(x - 5, -1.9, .8, 0, TAU); c.fill();
    c.strokeStyle = '#6a8a7a'; c.lineWidth = .3; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(x - 10 - i * 1.6, -2.4); c.lineTo(x - 11 - i * 1.6, 1.8); } c.stroke();
  },
});

// ---- 3 · STARLINES (the Starless Orrery): stars prick the dark and a constellation burns between them; one line through you
kbDef('starlines', {
  spawn(d) {
    const q = kbQ(d), beat = kbBeat(d) + .2, warn = twarn(1), n = Math.round(5 + q * 2), fd = .34, vol = [];
    const reach = (px, py, a) => { const dx = Math.cos(a), dy = Math.sin(a); let t = 1e9; if (dx > 1e-6) t = Math.min(t, (94 - px) / dx); else if (dx < -1e-6) t = Math.min(t, (6 - px) / dx); if (dy > 1e-6) t = Math.min(t, (94 - py) / dy); else if (dy < -1e-6) t = Math.min(t, (6 - py) / dy); return t; };
    for (let i = 0; i < n; i++) vol.push({ t0: .15 + i * beat, mk: (z) => {
      const P = { x: clamp(H.x, 6, 94), y: clamp(H.y, 6, 94) }; let A = null, B = null;
      for (let g = 0; g < 14 && !A; g++) { const th = rand(0, TAU), fa = Math.min(reach(P.x, P.y, th), rand(16, 40)), fb = Math.min(reach(P.x, P.y, th + Math.PI), rand(16, 40)); if (fa > 7 && fb > 7) { A = { x: P.x + Math.cos(th) * fa, y: P.y + Math.sin(th) * fa }; B = { x: P.x - Math.cos(th) * fb, y: P.y - Math.sin(th) * fb }; } }
      if (!A) return [];
      const pts = [A, B], extra = 1 + (q > .5 ? 1 : 0);
      for (let e = 0; e < extra; e++) { const L = pts[pts.length - 1]; for (let g = 0; g < 10; g++) { const th = rand(0, TAU), r = Math.min(reach(L.x, L.y, th), rand(20, 36)); if (r > 14) { pts.push({ x: L.x + Math.cos(th) * r, y: L.y + Math.sin(th) * r }); break; } } }
      const o = [];
      for (let s = 0; s + 1 < pts.length; s++) { const p0 = pts[s], p1 = pts[s + 1]; o.push({ x: p0.x, y: p0.y, a: Math.atan2(p1.y - p0.y, p1.x - p0.x), len: Math.hypot(p1.x - p0.x, p1.y - p0.y), w: 6, t0: z.t + s * .05, tf: z.t + warn + s * .07, te: z.t + warn + s * .07 + fd, col: '150,190,255', star: true }); }
      return o;
    } });
    return kbSpawn('starlines', vol, .15 + (n - 1) * beat + warn + .2 + fd);
  },
  em(c, b, st) {
    for (const x of [0, b.len]) {
      const s = 1.4 + 1.8 * st.inK + (st.fire ? .8 : 0), r = st.t * 2 + x;
      c.drawImage(glowSprite('170,200,255', .55), x - s * 2.6, -s * 2.6, s * 5.2, s * 5.2);
      c.fillStyle = '#f4f8ff'; c.beginPath();
      for (let i = 0; i < 8; i++) { const an = r + i * Math.PI / 4, rr = i % 2 ? s * .32 : s; c.lineTo(x + Math.cos(an) * rr, Math.sin(an) * rr); }
      c.closePath(); c.fill();
    }
  },
});

// ---- 4 · ROSE WINDOWS (the Violet Wake): stained windows open in the chapel walls and light falls through in slanted shafts
kbDef('rose', {
  spawn(d) {
    const q = kbQ(d), beat = kbBeat(d) + .16, warn = twarn(.95), n = Math.round(5 + q * 3), fd = .32, sp = 24, vol = [];
    for (let i = 0; i < n; i++) vol.push({ t0: .15 + i * beat, mk: (z) => {
      const a = Math.PI / 2 + (i % 2 ? .38 : -.38) * (Math.random() < .5 ? 1 : -1) * (i % 3 === 2 ? 0 : 1), nx = -Math.sin(a), ny = Math.cos(a), o = [];
      const ks = i === n - 1 ? [-4, -3, -2, -1, 0, 1, 2, 3, 4] : i % 2 ? [0, 2, -2, 4, -4] : [0, 3, -3];
      for (const k of ks) { const px = H.x + nx * k * sp, py = H.y + ny * k * sp; if (px < 1 || px > 99 || py < 1 || py > 99) continue; o.push(kbLane(px, py, a, 12, { t0: z.t, tf: z.t + warn, te: z.t + warn + fd, col: pick(['190,140,255', '255,140,190', '255,200,120', '140,170,255']) })); }
      return o;
    } });
    return kbSpawn('rose', vol, .15 + (n - 1) * beat + warn + fd);
  },
  em(c, b, st) {
    const x = kbSlide(st, 7) * .6, r = 4.6, glow = st.fire ? 1 : st.k;
    c.drawImage(glowSprite(b.col, .3 + .4 * glow), x - 9, -9, 18, 18);
    c.fillStyle = '#2a2030'; c.beginPath(); c.arc(x, 0, r + .7, 0, TAU); c.fill();
    const cols = ['#8a5ad0', '#d05a8a', '#e0a040', '#5a7ad0'];
    for (let i = 0; i < 8; i++) { c.fillStyle = cols[i % 4]; c.globalAlpha *= 1; c.beginPath(); c.moveTo(x, 0); c.arc(x, 0, r, i * Math.PI / 4 + .06, (i + 1) * Math.PI / 4 - .06); c.closePath(); c.fill(); }
    c.fillStyle = `rgba(255,250,235,${(.25 + .7 * glow).toFixed(3)})`; c.beginPath(); c.arc(x, 0, 1.4, 0, TAU); c.fill();
    c.strokeStyle = '#1a1418'; c.lineWidth = .35; c.beginPath(); c.arc(x, 0, r, 0, TAU); c.arc(x, 0, r * .45, 0, TAU); c.stroke();
  },
});

// ---- 5 · GILDED MAWS (the Debt Quarry): lion heads on all four walls fire in turn around the clock, each at where you are
kbDef('maws', {
  spawn(d) {
    const q = kbQ(d), beat = kbBeat(d) + .04, warn = twarn(.85), n = Math.round(8 + q * 4), fd = .26, vol = [], order = ['t', 'r', 'b', 'l'];
    const rev = Math.random() < .5;
    for (let i = 0; i < n; i++) vol.push({ t0: .15 + i * beat, quiet: i % 2 === 1, mk: (z) => {
      const cyc = Math.floor(i / 4), s = order[(rev !== (cyc % 2 === 1) ? 4 - (i % 4) : i % 4) % 4], o = [];
      const lane = (s) => o.push(s === 't' ? kbLane(clamp(H.x, 7, 93), 50, Math.PI / 2, 13, {}) : s === 'b' ? kbLane(clamp(H.x, 7, 93), 50, -Math.PI / 2, 13, {}) : s === 'l' ? kbLane(50, clamp(H.y, 7, 93), 0, 13, {}) : kbLane(50, clamp(H.y, 7, 93), Math.PI, 13, {}));
      if (i === n - 1) { lane('t'); lane('l'); } else lane(s);
      for (const b of o) Object.assign(b, { t0: z.t, tf: z.t + warn, te: z.t + warn + fd, col: '255,200,80' });
      return o;
    } });
    return kbSpawn('maws', vol, .15 + (n - 1) * beat + warn + fd);
  },
  em(c, b, st) {
    const x = kbSlide(st, 10) * .8, open = st.fire ? 1 : st.k * .3;
    c.fillStyle = '#7a5410'; c.beginPath(); for (let i = 0; i < 14; i++) { const an = i * TAU / 14, r = i % 2 ? 4.4 : 5.6; c.lineTo(x - 1 + Math.cos(an) * r, Math.sin(an) * r); } c.fill();
    const g = c.createRadialGradient(x - .4, -1, .4, x, 0, 4); g.addColorStop(0, '#fff0b0'); g.addColorStop(.5, '#e0b040'); g.addColorStop(1, '#8a6010');
    c.fillStyle = g; c.beginPath(); c.arc(x, 0, 3.8, 0, TAU); c.fill();
    c.fillStyle = '#2a1404'; c.beginPath(); c.ellipse(x + 2.2, 0, .9 + open * .8, .7 + open * 1.4, 0, 0, TAU); c.fill();
    c.fillStyle = `rgba(255,${Math.round(120 + 120 * st.k)},60,${(.5 + .5 * st.k).toFixed(3)})`; for (const s of [-1, 1]) { c.beginPath(); c.arc(x - .4, s * 1.6, .55, 0, TAU); c.fill(); }
    c.strokeStyle = '#5a3a08'; c.lineWidth = .3; c.beginPath(); c.arc(x, 0, 3.8, 0, TAU); c.stroke();
  },
});

// ---- 6 · WIDOW'S EYES (the Widow's Beacon): lanterns with an eye inside follow you, lock with a white flash, then fire
kbDef('eyes', {
  spawn(d) {
    const q = kbQ(d), beat = kbBeat(d) + .3, warn = twarn(1.15), n = Math.round(4 + q * 3), fd = .34, vol = [];
    for (let i = 0; i < n; i++) vol.push({ t0: .15 + i * beat, mk: (z) => {
      const o = [], m = q > .5 && i % 2 ? 2 : 1, used = [];
      for (let j = 0; j < m; j++) {
        let p = null; for (let g = 0; g < 12; g++) { const s = pick(['t', 'b', 'l', 'r']), u = rand(10, 90), c0 = s === 't' ? { x: u, y: 0 } : s === 'b' ? { x: u, y: 100 } : s === 'l' ? { x: 0, y: u } : { x: 100, y: u }; if (Math.hypot(c0.x - H.x, c0.y - H.y) > 35 && used.every((v) => Math.hypot(v.x - c0.x, v.y - c0.y) > 40)) { p = c0; break; } }
        if (!p) continue; used.push(p);
        o.push({ x: p.x, y: p.y, a: Math.atan2(H.y - p.y, H.x - p.x), w: 9, len: 150, t0: z.t, tf: z.t + warn, te: z.t + warn + fd, lock: z.t + warn - .3, track: 3.2, col: '120,255,170' });
      }
      return o;
    } });
    return kbSpawn('eyes', vol, .15 + (n - 1) * beat + warn + fd);
  },
  em(c, b, st) {
    const x = kbSlide(st, 8) * .7 + 1.5, locked = st.t >= b.lock;
    c.drawImage(glowSprite('120,255,170', .35 + .4 * st.k), x - 8, -8, 16, 16);
    c.fillStyle = '#4a3a20'; c.fillRect(x - 3.4, -3.4, 6.8, 6.8); c.fillStyle = 'rgba(150,255,190,.85)'; c.fillRect(x - 2.6, -2.6, 5.2, 5.2);
    c.fillStyle = '#f6fff8'; c.beginPath(); c.ellipse(x, 0, 2.2, 1.4, 0, 0, TAU); c.fill();
    c.fillStyle = locked ? '#ffffff' : '#1a8a4a'; c.beginPath(); c.arc(x + .7, 0, .9, 0, TAU); c.fill(); c.fillStyle = '#04140a'; c.beginPath(); c.arc(x + .9, 0, .4, 0, TAU); c.fill();
    c.strokeStyle = '#c8a050'; c.lineWidth = .35; c.strokeRect(x - 3.4, -3.4, 6.8, 6.8);
  },
});

// ---- 7 · MERIDIAN DIAL (the Ash Meridian): a sundial burns in the middle and fires its hour rays, one always at you
kbDef('dial', {
  spawn(d) {
    const q = kbQ(d), beat = kbBeat(d) + .14, warn = twarn(.9), n = Math.round(6 + q * 3), fd = .3, vol = [];
    for (let i = 0; i < n; i++) vol.push({ t0: .35 + i * beat, mk: (z) => {
      const m = i >= n - 2 ? 6 : q > .5 ? 4 : 3, a0 = Math.atan2(H.y - 50, H.x - 50), o = [];
      for (let j = 0; j < m; j++) o.push({ x: 50, y: 50, a: a0 + j * TAU / m, w: 8, len: 75, t0: z.t, tf: z.t + warn, te: z.t + warn + fd, col: '255,150,60', noEm: true });
      z.hand = a0; return o;
    } });
    return kbSpawn('dial', vol, .35 + (n - 1) * beat + warn + fd, { core: [.35, .35 + (n - 1) * beat + warn + fd], hand: 0 });
  },
  extra(c, z, a) {
    const t = kbT(z), k = clamp(t / .35, 0, 1) * (t > z.life ? clamp(1 - (t - z.life) / .3, 0, 1) : 1);
    c.save(); c.globalAlpha = a * k;
    c.drawImage(glowSprite('255,140,50', .5), 50 - 12, 50 - 12, 24, 24);
    c.fillStyle = '#3a2410'; c.beginPath(); c.arc(50, 50, 6.4, 0, TAU); c.fill();
    c.fillStyle = '#c8903a'; c.beginPath(); c.arc(50, 50, 5.4, 0, TAU); c.fill();
    c.strokeStyle = '#3a2410'; c.lineWidth = .3; c.beginPath(); for (let i = 0; i < 12; i++) { const an = i * TAU / 12; c.moveTo(50 + Math.cos(an) * 4.2, 50 + Math.sin(an) * 4.2); c.lineTo(50 + Math.cos(an) * 5.3, 50 + Math.sin(an) * 5.3); } c.stroke();
    c.strokeStyle = '#fff0c8'; c.lineWidth = .7; c.beginPath(); c.moveTo(50, 50); c.lineTo(50 + Math.cos(z.hand) * 4.6, 50 + Math.sin(z.hand) * 4.6); c.stroke();
    c.fillStyle = '#ffd890'; c.beginPath(); c.arc(50, 50, 1, 0, TAU); c.fill();
    c.restore();
  },
});

// ---- 8 · MASK CHOIR (the Lacquered Gate): masks on the walls sing one after another, each a beam at you; then they move
kbDef('masks', {
  spawn(d) {
    const q = kbQ(d), m = q > .6 ? 4 : 3, rounds = 2 + (q > .4 ? 1 : 0), beat = kbBeat(d) + .04, warn = twarn(.85), fd = .28, gapR = .5, vol = [], pos = [];
    const edge = () => { const s = pick(['t', 'b', 'l', 'r']), u = rand(10, 90); return s === 't' ? { x: u, y: 1 } : s === 'b' ? { x: u, y: 99 } : s === 'l' ? { x: 1, y: u } : { x: 99, y: u }; };
    let t = .4;
    for (let r = 0; r < rounds; r++) {
      const ps = []; for (let j = 0; j < m; j++) { let p = edge(), g = 0; while (g++ < 20 && ps.some((v) => Math.hypot(v.x - p.x, v.y - p.y) < 30)) p = edge(); ps.push(p); }
      pos.push({ t: t - .4, ps });
      for (let j = 0; j < m; j++) { const P = ps[j]; vol.push({ t0: t + j * beat, mk: (z) => [{ x: P.x, y: P.y, a: Math.atan2(H.y - P.y, H.x - P.x), w: 8, len: 150, t0: z.t, tf: z.t + warn, te: z.t + warn + fd, col: '255,90,110', noEm: true }] }); }
      t += m * beat + gapR;
    }
    const end = t - gapR - beat + warn + fd;
    return kbSpawn('masks', vol, end, { pos });
  },
  extra(c, z, a) {
    const t = kbT(z); let cur = null, prev = null;
    for (const p of z.pos) if (t >= p.t) { prev = cur; cur = p; }
    if (!cur) return;
    const k = ease(clamp((t - cur.t) / .35, 0, 1)), out = t > z.life ? clamp(1 - (t - z.life) / .3, 0, 1) : 1;
    cur.ps.forEach((P, j) => {
      const Q = prev ? prev.ps[j] : { x: 50, y: 50 }, x = prev ? lerp(Q.x, P.x, k) : P.x, y = prev ? lerp(Q.y, P.y, k) : P.y, al = prev ? 1 : k;
      const sing = z.beams.some((b) => b.x === P.x && b.y === P.y && t >= b.t0 && t <= b.te);
      c.save(); c.globalAlpha = a * al * out; c.translate(x, y);
      if (sing) c.drawImage(glowSprite('255,90,110', .5), -8, -8, 16, 16);
      c.fillStyle = '#f4ece0'; c.beginPath(); c.ellipse(0, 0, 3.4, 4.1, 0, 0, TAU); c.fill(); c.strokeStyle = '#c8a040'; c.lineWidth = .35; c.stroke();
      c.fillStyle = '#1a0a0a'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 1.3, -.9, .7, .45, s * .3, 0, TAU); c.fill(); }
      c.fillStyle = '#9a1020'; c.beginPath(); c.ellipse(0, 1.8, sing ? .9 : 1.1, sing ? 1.2 : .3, 0, 0, TAU); c.fill();
      c.strokeStyle = '#b01a24'; c.lineWidth = .3; c.beginPath(); c.moveTo(-2.6, 1.2); c.quadraticCurveTo(-3.6, 2.8, -2.2, 3.6); c.moveTo(2.6, 1.2); c.quadraticCurveTo(3.6, 2.8, 2.2, 3.6); c.stroke();
      c.restore();
    });
  },
});

// ---- 9 · SPINDLE SWEEP (the Grey Tithe): spindles in the corners fire a thread of light that swings across where you stand
kbDef('spindles', {
  spawn(d) {
    const q = kbQ(d), beat = kbBeat(d) + .36, warn = twarn(1.05), n = Math.round(5 + q * 2), fd = .66, vol = [], C = [{ x: 1, y: 1 }, { x: 99, y: 1 }, { x: 99, y: 99 }, { x: 1, y: 99 }];
    for (let i = 0; i < n; i++) vol.push({ t0: .15 + i * beat, mk: (z) => {
      const far = [0, 1, 2, 3].filter((k) => Math.hypot(C[k].x - H.x, C[k].y - H.y) > 45), ci = far.length ? pick(far) : Math.floor(rand(0, 4)), cs = [ci], o = []; // v43: one thread at a time (two crossing threads could leave no way out)
      for (const k of cs) { const P = C[k], s = Math.random() < .5 ? 1 : -1, ah = Math.atan2(H.y - P.y, H.x - P.x), sw = .84; o.push({ x: P.x, y: P.y, a: ah + s * sw / 2, sw: -s * sw / fd, w: 6, len: 150, t0: z.t, tf: z.t + warn, te: z.t + warn + fd, col: '210,215,230' }); }
      return o;
    } });
    return kbSpawn('spindles', vol, .15 + (n - 1) * beat + warn + fd);
  },
  em(c, b, st) {
    const x = 3 + st.inK * 2, spin = st.t * (st.fire ? 30 : 6);
    c.fillStyle = '#6a6e74'; c.beginPath(); c.moveTo(x - 6, 0); c.lineTo(x, -1.8); c.lineTo(x + 6, 0); c.lineTo(x, 1.8); c.closePath(); c.fill();
    c.strokeStyle = '#d8dce4'; c.lineWidth = .3; c.beginPath(); for (let i = -3; i <= 3; i++) { const xx = x + i * 1.2 + (spin % 1.2); c.moveTo(xx, -1.6 + Math.abs(i) * .35); c.lineTo(xx - .4, 1.6 - Math.abs(i) * .35); } c.stroke();
    c.fillStyle = '#3a3c40'; c.beginPath(); c.arc(x, 0, .7, 0, TAU); c.fill();
  },
});

// ---- 10 · REQUIEM HORNS (the Abbey of Errata): a great horned skull sweeps half the arena; small horns answer on the beat
kbDef('requiem', {
  spawn(d) {
    const q = kbQ(d), beat = kbBeat(d), warnB = twarn(1.2), warn = twarn(.9), vol = [];
    const big = (t0) => vol.push({ t0, mk: (z) => { const s = H.x < 50 ? -1 : 1; return [{ x: 50, y: -1, a: Math.PI / 2, sw: s * -.9 / .85, w: 20, len: 150, t0: z.t, tf: z.t + warnB, te: z.t + warnB + .85, col: '255,230,190', big: true }]; } });
    const small = (t0, cross) => vol.push({ t0, mk: (z) => { const o = [], ax = Math.random() < .5; o.push(ax ? kbLane(50, clamp(H.y, 8, 92), Math.random() < .5 ? 0 : Math.PI, 14, {}) : kbLane(clamp(H.x, 8, 92), 50, Math.random() < .5 ? Math.PI / 2 : -Math.PI / 2, 14, {})); if (cross) o.push(!ax ? kbLane(50, clamp(H.y, 8, 92), Math.random() < .5 ? 0 : Math.PI, 14, {}) : kbLane(clamp(H.x, 8, 92), 50, Math.random() < .5 ? Math.PI / 2 : -Math.PI / 2, 14, {})); for (const b of o) Object.assign(b, { t0: z.t, tf: z.t + warn, te: z.t + warn + .32, col: '255,190,120' }); return o; } });
    let t = .2; big(t); t += warnB + .85 + .05;
    small(t, false); small(t + beat * 1.3, false); t += beat * 2.6;
    big(t); t += .7; small(t, true); t += warnB + .2;
    if (q > .55) { small(t, false); small(t + beat, true); t += beat * 2; big(t); t += warnB + .85; } else t += warn + .32;
    return kbSpawn('requiem', vol, t);
  },
  em(c, b, st) {
    const img = skullImg(), S = b.big ? 30 : 15, x = b.big ? -S * .3 + st.inK * S * .55 : kbSlide(st, S);
    c.save(); c.translate(x, 0); c.rotate(-Math.PI / 2 + (1 - st.inK) * -2.4);
    if (st.fire || st.k > .85) c.drawImage(glowSprite('255,200,140', .6), -S, -S * .6, S * 2, S * 2);
    c.drawImage(img, -S / 2, -S / 2, S, S);
    const eye = st.k; c.fillStyle = `rgba(255,${Math.round(120 + 100 * eye)},80,${(.35 + .6 * eye).toFixed(3)})`;
    for (const s of [-1, 1]) { c.beginPath(); c.arc(s * S * .094, -S * .05, S * .045 * (.6 + .4 * eye), 0, TAU); c.fill(); }
    c.restore();
  },
});

// ================================================================ wiring the kings' attacks
Object.assign(ALL, KB);
const KB_NAME = { brands: 'Oath Brands', pikes: 'Weir Pikes', starlines: 'Starlines', rose: 'Rose Windows', maws: 'Gilded Maws', eyes: 'Widow’s Eyes', dial: 'Meridian Dial', masks: 'Mask Choir', spindles: 'Spindle Sweep', requiem: 'Requiem Horns' };
const KB_DESC = {
  brands: 'Branding irons thrust in from the walls. Their lanes <b class="r">cross diagonally</b> through you.',
  pikes: 'Pike skulls spit water in <b>two pulses</b>. Leave the lane, or slip through between the pulses.',
  starlines: 'Stars appear and a <b class="r">constellation burns</b> between them. One line always runs through you.',
  rose: 'Stained windows cast <b class="r">slanted shafts</b> of light. Stand in the dark between them.',
  maws: 'Golden heads on all four walls fire <b>in turn, around the clock</b>, each at where you are. Keep moving.',
  eyes: 'Lantern eyes <b class="r">follow you</b>. When they flash white they are locked: step aside.',
  dial: 'A sundial burns in the middle and fires its <b class="r">hour rays</b>, one always at you. The dial itself burns.',
  masks: 'Masks on the walls sing <b>one after another</b>, each a beam at you. Then they move.',
  spindles: 'Spindles in the corners fire a thread of light that <b class="r">swings</b> across you. The red arc shows its path.',
  requiem: 'A great horned skull <b class="r">sweeps half the arena</b>. Run to the other half. Small horns answer on the beat.',
};
for (const id in KB) {
  PAT[id] = { rite: true, king: true, make(d) { let z = null; return { dur: 1, start() { z = KB[id].spawn(d); this.dur = z.life + .02; }, upd() {} }; } };
  PAT_NAME[id] = KB_NAME[id]; PAT_DESC[id] = KB_DESC[id];
}
// every obstacle, minion and rite keeps its clock through the fade-out, so nothing replays while it fades
// (v36: the minions and the first obstacles were missing: the Knot Hangman's nooses all came back as warnings)
// z.outK runs 0..1 over the fade for the draws that slide something away.
const keepClock = (o, fn) => { const dr = o[fn]; if (!dr || dr.kept) return; o[fn] = function (c, z, a) { if (z.st !== 'out') return dr.call(this, c, z, a); const t = z.t, s = z.st; z.outK = clamp(t / .4, 0, 1); z.t = z.life + t; z.st = 'on'; try { dr.call(this, c, z, a); } finally { z.t = t; z.st = s; } }; o[fn].kept = true; };
for (const id in ALL) { if (KB[id]) continue; keepClock(ALL[id], 'draw'); keepClock(ALL[id], 'side'); }

// ---------------------------------------------------------------- who knows which attack
// the stone slabs and the vise are gone; each king's attack joins the foes of every later chapter; the last king knows all
ALL_PATTERNS.splice(0, ALL_PATTERNS.length, ...ALL_PATTERNS.filter((k) => !REMOVED_PAT.includes(k)));
const EVERY_ATTACK = () => Object.keys(PAT).filter((k) => PAT_NAME[k] && !REMOVED_PAT.includes(k)); // every named attack there is
(() => {
  const seeded = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (const id in BOSSES) { const B = BOSSES[id]; if (B.pool) B.pool = B.pool.filter((k) => !REMOVED_PAT.includes(k)); }
  WORLDS.forEach((W, a) => {
    const known = KING_ATK.slice(0, a), rnd = seeded(a * 4099 + 7);
    for (const id in BOSSES) {
      const B = BOSSES[id]; if (B.area !== a || B.secret) continue;
      if (B.king != null) {
        B.pool = a === KING_ATK.length - 1 ? EVERY_ATTACK().concat(KING_ATK[a], KING_ATK[a]) : [...new Set(B.pool.concat(known))].concat(KING_ATK[a], KING_ATK[a]);
        B.phase2 = true;
      } else if (known.length) { // the newest king's attack always, sometimes an older one as well
        const add = [known[known.length - 1]]; if (known.length > 1 && rnd() < .6) add.push(known[Math.floor(rnd() * (known.length - 1))]);
        B.pool = [...new Set(B.pool.concat(add))];
      }
    }
  });
})();
// the last king also brings every obstacle there is, its own relic first
function withAll(cfg) { const b = BOSSES[cfg.boss]; if (b && b.king === KING_ATK.length - 1 && !cfg.champ && !cfg.secret) cfg.haz = ['redact'].concat(Object.keys(HAZARDS).filter((k) => k !== 'redact')); return cfg; }
const _levelCfgK = levelCfg; levelCfg = function (n) { return withAll(_levelCfgK(n)); };
if (typeof rushCfg === 'function') { const _rushCfgK = rushCfg; rushCfg = function () { return withAll(_rushCfgK()); }; }

// ---------------------------------------------------------------- the tempo: a dance, not a wait
const _fightExtrasK = fightExtras;
fightExtras = function (...a) { const o = _fightExtrasK(...a); o.rest = .08; /* v44: next attack right away */ o.spd = (o.spd || 1) * 1.06; return o; };
const _runTrackK = runTrack;
runTrack = function (tr, h, side) { const had = tr.pre; _runTrackK(tr, h, side); if (tr.pre && tr.pre !== had && tr.pre.dur > .3) tr.pre.dur = .25; }; // a short wind-up (v44: .4 -> .25)
const TEMPO = new Set(['rain', 'sleet', 'burst', 'bounce', 'sprinkler', 'spiral', 'arrows', 'phantom']);
const _startPatternK = startPattern;
startPattern = function (tr, type, side) {
  _startPatternK(tr, type, side);
  const p = tr.p; if (p && TEMPO.has(type) && !p.tempo) { p.tempo = true; const u = p.upd; p.upd = (q, h) => { q.t += h * .2; u(q, h * 1.2); }; } // the old volleys play 20 % quicker
};

// ================================================================ the second phase: every king rises again at half health
const P2 = [
  { c: '255,70,40', k: 'rope', t: 'The Oath Unbound' }, { c: '90,230,190', k: 'glass', t: 'The Weir Breaks' }, { c: '150,190,255', k: 'star', t: 'The Last Star Falls' },
  { c: '190,140,255', k: 'moth', t: 'The Wake Takes Wing' }, { c: '255,200,80', k: 'coin', t: 'The Debt Comes Due' }, { c: '120,255,170', k: 'ray', t: 'The Widow’s Light' },
  { c: '255,110,30', k: 'sun', t: 'Noon Turns Black' }, { c: '255,70,90', k: 'mask', t: 'The Mask Cracks' }, { c: '210,215,225', k: 'thread', t: 'The Tithe Is Taken' },
  { c: '240,225,190', k: 'page', t: 'The Final Erratum' }];
const p2Of = () => { const B = R && R.boss; return B && B.def.king != null ? P2[B.def.king % P2.length] : null; };
// one piece of a king's aura, drawn in screen pixels around the foe
function p2Bit(c, th, x, y, s, an, i, t) {
  c.save(); c.translate(x, y);
  switch (th.k) {
    case 'rope': c.rotate(an + Math.sin(t * 3 + i) * .6); c.strokeStyle = '#b8402a'; c.lineWidth = s * .28; c.beginPath(); c.moveTo(-s * 1.6, 0); c.bezierCurveTo(-s * .5, -s * 1.2, s * .5, s * 1.2, s * 1.6, 0); c.stroke(); c.strokeStyle = '#e8a080'; c.lineWidth = s * .08; c.stroke(); break;
    case 'glass': c.rotate(t * 2 + i); c.fillStyle = 'rgba(140,240,210,.75)'; c.beginPath(); c.moveTo(0, -s); c.lineTo(s * .6, s * .7); c.lineTo(-s * .5, s * .4); c.closePath(); c.fill(); c.strokeStyle = '#eafff8'; c.lineWidth = s * .08; c.stroke(); break;
    case 'star': { c.fillStyle = '#eef4ff'; c.beginPath(); for (let k = 0; k < 8; k++) { const a = t * 2 + k * Math.PI / 4, r = k % 2 ? s * .3 : s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); break; }
    case 'moth': { const fl = Math.abs(Math.sin(t * 22 + i)); c.rotate(an + Math.PI / 2); c.fillStyle = '#d9c8ff'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * s * .5 * fl, 0, s * .55 * fl + .3, s * .45, sd * .5, 0, TAU); c.fill(); } c.fillStyle = '#3a2850'; c.fillRect(-s * .1, -s * .45, s * .2, s * .9); break; }
    case 'coin': { const sq = Math.abs(Math.cos(t * 6 + i)); c.fillStyle = '#ffd25a'; c.beginPath(); c.ellipse(0, 0, s * .8 * sq + .5, s * .8, 0, 0, TAU); c.fill(); c.strokeStyle = '#8a5a10'; c.lineWidth = s * .1; c.stroke(); break; }
    case 'ray': c.rotate(an); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(120,255,170,.16)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 9, -s * .9); c.lineTo(s * 9, s * .9); c.closePath(); c.fill(); break;
    case 'sun': c.rotate(an); c.fillStyle = 'rgba(255,120,40,.8)'; c.beginPath(); c.moveTo(-s * .3, 0); c.lineTo(s * (1.2 + .6 * Math.sin(t * 9 + i * 2)), 0); c.lineTo(-s * .3, s * .4); c.closePath(); c.fill(); break;
    case 'mask': c.rotate(Math.sin(t * 2 + i) * .3); c.fillStyle = '#f4ece0'; c.beginPath(); c.ellipse(0, 0, s * .7, s * .85, 0, 0, TAU); c.fill(); c.fillStyle = '#1a0a0a'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * s * .28, -s * .15, s * .14, s * .09, 0, 0, TAU); c.fill(); } c.strokeStyle = '#b01a24'; c.lineWidth = s * .1; c.beginPath(); c.arc(0, s * .25, s * .3, i % 2 ? .3 : Math.PI + .3, i % 2 ? Math.PI - .3 : TAU - .3); c.stroke(); break;
    case 'thread': c.strokeStyle = 'rgba(210,215,225,.7)'; c.lineWidth = s * .08; c.beginPath(); c.moveTo(0, -s * 6); c.lineTo(0, 0); c.stroke(); c.fillStyle = '#8a8e94'; c.beginPath(); c.moveTo(0, -s * .9); c.lineTo(s * .35, 0); c.lineTo(0, s * .9); c.lineTo(-s * .35, 0); c.closePath(); c.fill(); break;
    case 'page': c.rotate(t * 1.5 + i); c.scale(Math.cos(t * 4 + i), 1); c.fillStyle = '#e8dcc0'; c.fillRect(-s * .6, -s * .8, s * 1.2, s * 1.6); c.strokeStyle = 'rgba(60,40,20,.6)'; c.lineWidth = s * .06; c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo(-s * .4, -s * .45 + k * s * .3); c.lineTo(s * .4, -s * .45 + k * s * .3); } c.stroke(); break;
  }
  c.restore();
}
// the aura that stays for the rest of the fight (k: 1 normal; the cutscene drives it inward, then outward)
function p2Aura(c, th, x, y, S, rad, k, n) {
  const t = G.time;
  if (th.k === 'sun') { const g = c.createRadialGradient(x, y, S * .7, x, y, S * 1.5); g.addColorStop(0, 'rgba(5,2,4,.0)'); g.addColorStop(.7, `rgba(255,90,20,${(.25 * k).toFixed(3)})`); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.fillRect(x - S * 1.6, y - S * 1.6, S * 3.2, S * 3.2); }
  c.drawImage(glowSprite(th.c, .28 * Math.min(1, k)), x - S * 1.7, y - S * 1.7, S * 3.4, S * 3.4);
  for (let i = 0; i < n; i++) {
    const an = i * TAU / n + t * (th.k === 'ray' ? .25 : .6) * (i % 2 ? 1 : -1) * (th.k === 'ray' ? 1 : .8), r = S * rad * (.85 + .2 * Math.sin(t * 1.7 + i * 2.3));
    const px = th.k === 'thread' ? x + Math.cos(i * TAU / n) * S * 1.1 : x + Math.cos(an) * r, py = th.k === 'thread' ? y - S * .2 + Math.sin(t * 2 + i) * S * .15 : y + Math.sin(an) * r * (th.k === 'ray' ? 1 : .8);
    c.globalAlpha = Math.min(1, k); p2Bit(c, th, px, py, S * (th.k === 'ray' ? .12 : .09), an, i, t);
  }
  c.globalAlpha = 1;
}
const _drawBossAreaK = drawBossArea;
drawBossArea = function (c, dpr) {
  const th = p2Of(), C = G.p2c;
  if (th && R.p2 && G.phase !== 'bossdie') { c.save(); p2Aura(c, th, bossA.cx, bossA.cy, bossA.size, 1.25, 1, th.k === 'ray' ? 10 : 12); c.restore(); }
  if (th && C) { // the cutscene: the aura gathers into the foe, then bursts out
    const t = C.t, gather = clamp((t - .3) / 1.7, 0, 1), burst = clamp((t - 2) / .5, 0, 1);
    c.save(); p2Aura(c, th, bossA.cx, bossA.cy, bossA.size, t < 2 ? 2.6 - 1.9 * ease(gather) : .7 + 1.4 * ease(burst), t < 2 ? gather * 1.4 : 1.4 - .4 * burst, 18); c.restore();
  }
  _drawBossAreaK(c, dpr);
};
const _startLevelK = startLevel;
startLevel = function (cfg) { G.p2c = null; _startLevelK(cfg); }; // a cutscene never carries over into the next fight
function startP2Cine() {
  const B = R.boss;
  popAllBullets(); clearHaz(); W.lasers.length = 0; W.marks.length = 0; R.main.p = null; R.main.pre = null; if (R.side) R.side.p = null; R.bend = null; R.vise = null;
  G.phase = 'p2cine'; G.p2c = { t: 0, roar: false, title: false };
  Snd.dark(); Snd.rumble(2); buzz([30, 60, 30]); B.shakeT = 2.2;
}
const _phaseTwoK = phaseTwo;
phaseTwo = function () {
  if (p2Of() && !G.p2c && !R.p2) { startP2Cine(); return; }
  _phaseTwoK();
};
function endP2Cine() {
  G.p2c = null; G.phase = 'play';
  _phaseTwoK(); // the old rise: pool, banner, roar line
  const a = R.boss.def.king;
  R.d += .35; R.speedK *= 1.07; R.rest = Math.max(.12, R.rest * .6); R.hazIv *= .7; R.gapK *= .92; // the spike
  R.pool = R.pool.concat(KING_ATK[a % KING_ATK.length], KING_ATK[a % KING_ATK.length]);
  G.banner = null; R.hazT = Math.min(R.hazT, 2);
  regrab(); if (!ptr.down) pauseGame();
}
const _updateK = update;
update = function (rdt) {
  _updateK(rdt);
  const C = G.p2c; if (!C || G.phase !== 'p2cine') return;
  C.t += rdt; const B = R.boss;
  G.shake = Math.max(G.shake, C.t < 2 ? .15 + .5 * (C.t / 2) : 0);
  if (C.t < 2) { B.shakeT = .2; if (Math.floor(C.t * 6) !== Math.floor((C.t - rdt) * 6)) Snd.fx('hit-crush', .2, .5 + C.t * .3); }
  if (!C.roar && C.t >= 2) { C.roar = true; G.flash = Math.max(G.flash, 1); G.shake = 1.5; Snd.fx('dragon', .95); Snd.fx('fire-boom', .6, .6); buzz([90, 40, 200]); B.tintT = .6; for (let i = 0; i < 4; i++) bloodBurst(rand(-.3, .3), rand(-.3, .1), 1.6); }
  if (!C.title && C.t >= 2.3) { C.title = true; Snd.fx('kindle', .5, .7); }
  if (C.t >= 3.9) endP2Cine();
};
const _drawK = draw;
draw = function () {
  _drawK();
  const C = G.p2c; if (!C || G.phase !== 'p2cine') return;
  const th = p2Of(); if (!th) return;
  const c = ctx, dpr = view.dpr, t = C.t; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const v = clamp(t / .4, 0, 1) * (t > 3.5 ? clamp((3.9 - t) / .4, 0, 1) : 1); // a vignette, the colour of the king
  const g = c.createRadialGradient(bossA.cx, bossA.cy, bossA.size * .6, view.w / 2, view.h / 2, Math.max(view.w, view.h) * .75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(4,2,4,${(.72 * v).toFixed(3)})`); c.fillStyle = g; c.fillRect(0, 0, view.w, view.h);
  if (t >= 2 && t < 2.9) { const k = (t - 2) / .9; c.strokeStyle = `rgba(${th.c},${(1 - k).toFixed(3)})`; c.lineWidth = 6 * (1 - k) + 1; c.beginPath(); c.arc(bossA.cx, bossA.cy, bossA.size * (.6 + 3 * ease(k)), 0, TAU); c.stroke(); }
  if (t >= 2.25) { // the title: the phase's name, letter by letter, under a thin rule
    const k = clamp((t - 2.25) / .5, 0, 1), out = t > 3.5 ? clamp((3.9 - t) / .4, 0, 1) : 1, cy = box.y + box.s * .42, txt = tl(th.t).toUpperCase(), sub = tl('Second Phase').toUpperCase();
    c.save(); c.globalAlpha = out; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, cy - 34, view.w, 68);
    c.strokeStyle = `rgba(${th.c},.8)`; c.lineWidth = 1; const lw = view.w * .34 * ease(k); c.beginPath(); c.moveTo(view.w / 2 - lw, cy - 12); c.lineTo(view.w / 2 + lw, cy - 12); c.stroke();
    c.font = `600 11px ${SERIF}`; c.fillStyle = `rgba(${th.c},${k.toFixed(3)})`; c.fillText(sub.split('').join(' '), view.w / 2, cy - 22);
    const shown = txt.slice(0, Math.ceil(txt.length * clamp((t - 2.3) / .6, 0, 1)));
    c.font = `700 ${Math.min(26, view.w / (txt.length * .62))}px ${SERIF}`; c.lineWidth = 4; c.strokeStyle = '#050303'; c.strokeText(shown, view.w / 2, cy + 6);
    c.fillStyle = '#f4ead6'; c.fillText(shown, view.w / 2, cy + 6);
    c.restore();
  }
};

// ================================================================ Silent Prayer: the name, the prologue, the Soul
document.title = 'Silent Prayer';
const PROLOGUE = ['The people of Kenem have been silently praying for the one who shall Rise to bring Salvation to them.',
  'Mighty Soul, strike down the old lords and drink out of the ancient water to end the tyranny of the lost Kenem and create a Paradise.'];
const TAGLINE = 'Kenem prays in silence, so that its kings will not hear.';
LORE_INTRO.splice(2, 0, { h: 'Silent Prayer', p: 'The people learned to pray <b>without a sound</b>, so that their kings would not hear them. For four hundred years they have prayed in silence for someone to rise and end their <b class="r">endless suffering</b>.' });
// v34: like a prayer, the words surface one by one out of the dark, the line rests, then fades.
// v36: without the long black waits (the user: "very long black screens"). The first words come almost at once, the
// next line follows its fade straight away, and the dark lifts quickly onto the map. ~18 s instead of ~32 s.
// A tap shows the whole line at once; a second tap moves on. A faint hint says so.
function playPrologue(done) {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000;display:flex;align-items:center;justify-content:center;padding:0 30px;opacity:1;transition:opacity 1.4s ease;cursor:pointer';
  const p = document.createElement('p');
  p.style.cssText = 'max-width:520px;margin:0;text-align:center;font:italic 400 clamp(19px,5.4vw,26px)/1.55 "Cormorant Garamond","Palatino Linotype","Book Antiqua",Georgia,serif;color:#e8dcc4;text-shadow:0 0 18px rgba(255,200,140,.18)';
  const hint = document.createElement('small');
  hint.textContent = tl('Touch to continue');
  hint.style.cssText = 'position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom, 0px) + 28px);text-align:center;font:500 12px/1 Georgia,serif;letter-spacing:.24em;text-transform:uppercase;color:rgba(232,220,196,.32);opacity:0;transition:opacity 1.2s ease 1.6s';
  el.appendChild(p); el.appendChild(hint); document.body.appendChild(el);
  requestAnimationFrame(() => { hint.style.opacity = 1; });
  const WORD = 200, HOLD = 2200;
  let i = -1, timers = [], ended = false, shown = false, fading = false;
  const after = (ms, f) => timers.push(setTimeout(f, ms)), clear = () => { timers.forEach(clearTimeout); timers = []; };
  const finish = () => { if (ended) return; ended = true; clear(); p.style.transition = 'opacity .8s ease'; p.style.opacity = 0; hint.style.transition = 'opacity .4s ease'; hint.style.opacity = 0; el.style.opacity = 0; setTimeout(() => { el.remove(); if (done) done(); }, 1450); };
  const fadeOut = () => { clear(); fading = true; p.style.transition = 'opacity .8s ease'; p.style.opacity = 0; after(850, next); };
  const reveal = (sp, fast) => { sp.style.transition = fast ? 'opacity .35s ease,filter .35s ease' : 'opacity .8s ease,filter 1s ease'; sp.style.opacity = 1; sp.style.filter = 'blur(0)'; };
  const next = () => {
    clear(); i++; shown = false; fading = false;
    if (i >= PROLOGUE.length) { finish(); return; }
    p.style.transition = 'none'; p.style.opacity = 1;
    p.innerHTML = tl(PROLOGUE[i]).split(' ').map((w) => `<span style="opacity:0;filter:blur(3px)">${w}</span>`).join(' ');
    const spans = [...p.querySelectorAll('span')];
    after(i ? 200 : 350, () => {
      Snd.fx('kindle', .25, .6 + i * .15);
      spans.forEach((sp, k) => after(k * WORD, () => reveal(sp)));
      after(spans.length * WORD + 700, () => { shown = true; after(HOLD + i * 300, fadeOut); });
    });
  };
  el.addEventListener('click', () => {
    if (ended) return;
    if (fading) { next(); return; } // v41: a tap while the line fades moves on at once (it used to restart the fade, so taps kept it black)
    if (!shown) { clear(); p.querySelectorAll('span').forEach((sp) => reveal(sp, true)); shown = true; after(HOLD, fadeOut); } else fadeOut();
  });
  next();
}
if (typeof LANG !== 'undefined' && LANG === 'de') DE['Touch to continue'] = 'Berühren, um fortzufahren';
const _newRunK = newRun;
newRun = function (slot, cls) { _newRunK(slot, cls); playPrologue(); }; // the first look at the map comes out of the dark
const _showTitleK = showTitle;
showTitle = function (...a) {
  const r = _showTitleK(...a); patchLogo(); return r;
};
function patchLogo() {
  const lg = document.querySelector('.ds-logo');
  if (lg && !lg.dataset.sp) { lg.dataset.sp = 1; lg.innerHTML = '<h1 aria-label="Silent Prayer"><span>Silent Prayer</span></h1>'; } // v34: the title stands alone
}
patchLogo(); // the title may already be up when this file loads

if (typeof LANG !== 'undefined' && LANG === 'de') {
  Object.assign(KB_NAME, { brands: 'Eidbrandeisen', pikes: 'Wehrhechte', starlines: 'Sternlinien', rose: 'Rosenfenster', maws: 'Goldene Rachen', eyes: 'Witwenaugen', dial: 'Mittagsuhr', masks: 'Maskenchor', spindles: 'Spindelschwung', requiem: 'Requiemhörner' });
  Object.assign(KB_DESC, {
    brands: 'Brandeisen stoßen aus den Wänden. Ihre Bahnen <b class="r">kreuzen sich schräg</b> durch dich.',
    pikes: 'Hechtschädel speien Wasser in <b>zwei Stößen</b>. Verlass die Bahn oder schlüpf zwischen den Stößen hindurch.',
    starlines: 'Sterne erscheinen, und zwischen ihnen <b class="r">brennt ein Sternbild</b>. Eine Linie geht immer durch dich.',
    rose: 'Bunte Fenster werfen <b class="r">schräge Lichtschächte</b>. Bleib im Dunkel dazwischen.',
    maws: 'Goldene Köpfe an allen vier Wänden feuern <b>reihum, im Uhrzeigersinn</b>, jeder dorthin, wo du bist. Bleib in Bewegung.',
    eyes: 'Laternenaugen <b class="r">folgen dir</b>. Blitzen sie weiß, zielen sie fest: tritt zur Seite.',
    dial: 'In der Mitte brennt eine Sonnenuhr und feuert ihre <b class="r">Stundenstrahlen</b>, einer immer auf dich. Die Uhr selbst brennt.',
    masks: 'Masken an den Wänden singen <b>eine nach der anderen</b>, jede ein Strahl auf dich. Dann wandern sie.',
    spindles: 'Spindeln in den Ecken feuern einen Lichtfaden, der über dich <b class="r">hinwegschwingt</b>. Der rote Bogen zeigt seinen Weg.',
    requiem: 'Ein riesiger gehörnter Schädel <b class="r">fegt über die halbe Arena</b>. Lauf auf die andere Hälfte. Kleine Hörner antworten im Takt.',
  });
  for (const id in KB) { PAT_NAME[id] = KB_NAME[id]; PAT_DESC[id] = KB_DESC[id]; }
  Object.assign(DE, {
    'Second Phase': 'Zweite Phase', 'The Oath Unbound': 'Der entfesselte Eid', 'The Weir Breaks': 'Das Wehr bricht', 'The Last Star Falls': 'Der letzte Stern fällt',
    'The Wake Takes Wing': 'Die Totenwache erhebt sich', 'The Debt Comes Due': 'Die Schuld wird fällig', 'The Widow’s Light': 'Das Licht der Witwe', 'Noon Turns Black': 'Der Mittag wird schwarz',
    'The Mask Cracks': 'Die Maske bricht', 'The Tithe Is Taken': 'Der Zehnt wird eingetrieben', 'The Final Erratum': 'Das letzte Erratum',
    [PROLOGUE[0]]: 'Das Volk von Kenem betet schweigend um den Einen, der sich erheben und ihm Erlösung bringen wird.',
    [PROLOGUE[1]]: 'Mächtige Seele, strecke die alten Herren nieder und trinke aus dem uralten Wasser, um die Tyrannei des verlorenen Kenem zu beenden und ein Paradies zu erschaffen.',
    [TAGLINE]: 'Kenem betet schweigend, damit seine Könige es nicht hören.',
    'Silent Prayer': 'Stilles Gebet',
    'The people learned to pray <b>without a sound</b>, so that their kings would not hear them. For four hundred years they have prayed in silence for someone to rise and end their <b class="r">endless suffering</b>.': 'Das Volk lernte, <b>ohne einen Laut</b> zu beten, damit seine Könige es nicht hören. Seit vierhundert Jahren betet es schweigend, dass sich jemand erhebt und sein <b class="r">endloses Leid</b> beendet.',
  });
}
