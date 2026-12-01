'use strict';
// =====================================================================
// HEART SOULS - the kings' relics (v32). Every chapter's final boss brings one obstacle no other foe has.
// Built on the Undertale study: one readable rule per obstacle, beats you can count, the warning always
// first, a build-up inside the obstacle and a last flourish, and the heart's movement itself changed
// (bound to threads, pulled by a black sun) instead of only more bullets.
// =====================================================================
const RELIC = {};
const RELIC_OF = ['threads', 'sluice', 'orrery', 'vigil', 'scales', 'lamp', 'blacksun', 'masque', 'loom', 'redact'];
const relQ = (d) => clamp((d - 3.2) / 3.4, 0, 1.3); // 0 at the first king, ~1 at the last, more on a new journey
const relK = () => Math.min(R.speedK || 1, 1.6);
const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
function hold(z, fn) { R.bend = fn; R.bendZ = z; } // the obstacle takes hold of the heart's movement (see heartRule in game.js)
function letGo(z) { if (R.bendZ === z) { R.bend = null; R.bendZ = null; } }
function arrowHead(c, x, y, ang, s) { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(s, 0); c.lineTo(-s * .6, -s * .7); c.lineTo(-s * .6, s * .7); c.closePath(); c.fill(); c.restore(); }

// ================================================================ 1 · OATH THREADS (the Knotted Pass)
// the heart is bound to silk threads (it slides freely along them, a swipe hops to the next); knots run along
// the threads that glow, one of them always yours, and the last wave leaves a single thread free
RELIC.threads = {
  spawn(d) {
    const q = relQ(d), nT = d < 4.4 ? 3 : 4, gap = 100 / (nT + 1), ys = [];
    for (let i = 1; i <= nT; i++) ys.push(i * gap);
    const warn = twarn(.95), beat = clamp(1.05 - q * .35, .64, 1.05), sp = Math.min((62 + 8 * d) * relK(), 126), n = Math.round(5 + q * 4), waves = [];
    for (let i = 0; i < n; i++) waves.push({ t0: 1.1 + i * beat, side: i % 2, last: i === n - 1, ks: null, i });
    Snd.fx('bowshot', .4, .6);
    return newHaz('threads', 1.1 + (n - 1) * beat + warn + 112 / sp + .15, { ys, gap, warnT: warn, sp, waves, q, ry: null, sy: null });
  },
  near(z, y) { let b = z.ys[0]; for (const v of z.ys) if (Math.abs(v - y) < Math.abs(b - y)) b = v; return b; },
  aim(z, w) {
    const nT = z.ys.length, cur = z.ys.indexOf(this.near(z, H.y));
    const nb = w.last ? nT - 1 : w.i < 2 ? 1 : z.q < .4 ? 1 + (Math.random() < .5 ? 1 : 0) : Math.min(nT - 1, 2);
    const others = z.ys.map((_, j) => j).filter((j) => j !== cur).sort(() => Math.random() - .5);
    w.lanes = [cur, ...others.slice(0, nb - 1)];
    const dbl = !w.last && z.q > .45 && w.i % 2 === 1, dir = w.side ? -1 : 1;
    w.ks = [];
    for (const j of w.lanes) { const lead = rand(0, 7); for (let m = 0; m < (dbl ? 2 : 1); m++) w.ks.push({ y: z.ys[j], x: w.side ? 104 + lead + m * 26 : -4 - lead - m * 26, v: dir * z.sp, rot: rand(0, TAU) }); }
    Snd.charge(z.warnT * .8);
  },
  upd(z, h) {
    if (z.t >= .5 && z.t < z.life - .35) {
      if (z.ry == null) { z.ry = z.sy = H.y; z.bound = false; }
      hold(z, () => {
        z.ry = clamp(z.ry + (H.y - z.sy), 1.5, 98.5); // the thumb's own movement, kept unsnapped so a slow swipe still hops
        const s = this.near(z, z.ry);
        if (!z.bound) { z.bound = true; Snd.fx('parry', .3, 1.5); burstParts(H.x, s, 6, '#efe2cf', 16, .3); }
        else if (s !== z.sy) Snd.fx('click', .22, 1.7);
        z.sy = s; H.y = s; z.ry = clamp(z.ry, s - z.gap * .62, s + z.gap * .62);
      });
    } else if (z.ry != null) letGo(z);
    const hr = hitR();
    for (const w of z.waves) {
      if (z.t < w.t0) continue;
      if (!w.ks) this.aim(z, w);
      if (z.t - w.t0 < z.warnT) continue;
      if (!w.go) { w.go = true; Snd.fx('hit-slash', .4, .7); }
      for (const k of w.ks) { k.x += k.v * h; k.rot += k.v * h * .22; if (Math.abs(H.y - k.y) < 2.6 && Math.abs(H.x - k.x) < 3 + hr * .5) { if (strike()) return true; } }
    }
    return false;
  },
  knot(c, x, y, rot, s) { // a tight rope knot with frayed tails
    c.save(); c.translate(x, y);
    c.strokeStyle = '#d8c3a5'; c.lineWidth = .35; c.beginPath(); for (const t of [-1, 1]) { c.moveTo(t * s * .7, 0); c.quadraticCurveTo(t * s * 1.5, t * s * .5, t * s * 2.1, Math.sin(rot) * s * .6); } c.stroke();
    c.rotate(rot); c.fillStyle = '#7a2418'; c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fill();
    c.strokeStyle = '#d9714f'; c.lineWidth = .5; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, 0, s * .95, s * .42, i * Math.PI / 3, 0, TAU); c.stroke(); }
    c.strokeStyle = 'rgba(40,8,4,.7)'; c.lineWidth = .3; c.beginPath(); c.arc(0, 0, s, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(255,220,190,.5)'; c.beginPath(); c.arc(-s * .35, -s * .35, s * .25, 0, TAU); c.fill();
    c.restore();
  },
  draw(c, z, a) {
    const intro = clamp(z.t / .5, 0, 1), outro = clamp((z.life - z.t) / .35, 0, 1), vis = a * Math.min(1, outro);
    const hot = {};
    for (const w of z.waves) if (w.ks && z.t - w.t0 < z.warnT + 1.6) for (const j of w.lanes) hot[j] = Math.max(hot[j] || 0, clamp((z.t - w.t0) / z.warnT, 0, 1));
    c.save(); c.globalAlpha = vis; c.lineCap = 'round';
    z.ys.forEach((y, j) => {
      const hk = hot[j] || 0, xm = 100 * intro;
      c.strokeStyle = `rgba(255,${Math.round(225 - 120 * hk)},${Math.round(200 - 140 * hk)},${(.12 + .2 * hk).toFixed(3)})`; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(0, y); c.lineTo(xm, y); c.stroke();
      c.strokeStyle = `rgb(${Math.round(236 + 19 * hk)},${Math.round(224 - 130 * hk)},${Math.round(206 - 150 * hk)})`; c.lineWidth = .55 + hk * .3;
      c.beginPath();
      for (let x = 0; x <= xm + .1; x += 4) { const sg = Math.sin(x / 100 * Math.PI), yy = y + sg * .9 + Math.sin(G.time * 42 + x * .7) * hk * .45 * sg; x ? c.lineTo(x, yy) : c.moveTo(x, yy); }
      c.stroke();
      for (const px of [1.6, 98.4]) { c.fillStyle = '#2a2420'; c.beginPath(); c.arc(px, y, 1.5, 0, TAU); c.fill(); c.fillStyle = '#8f8478'; c.beginPath(); c.arc(px - .4, y - .4, .55, 0, TAU); c.fill(); }
    });
    for (const w of z.waves) {
      if (!w.ks) continue;
      const k = (z.t - w.t0) / z.warnT;
      if (k < 1) { // the threads that will carry knots glow from the side the knots come from, and the knots tighten at the peg
        for (const j of w.lanes) {
          const y = z.ys[j], g = c.createLinearGradient(w.side ? 100 : 0, 0, w.side ? 30 : 70, 0);
          g.addColorStop(0, `rgba(255,80,50,${(.25 + .5 * k).toFixed(3)})`); g.addColorStop(1, 'rgba(255,80,50,0)');
          c.fillStyle = g; c.fillRect(0, y - 2.2, 100, 4.4);
          c.fillStyle = '#ffb090'; arrowHead(c, w.side ? 94 - 4 * k : 6 + 4 * k, y - 4.2, w.side ? Math.PI : 0, 1.6);
        }
        for (const kn of w.ks) if (Math.abs(kn.x - (w.side ? 104 : -4)) < 8) this.knot(c, w.side ? 98.4 - 1.2 * k : 1.6 + 1.2 * k, kn.y, G.time * 6, 1.1 + 1.3 * k);
        continue;
      }
      for (const kn of w.ks) if (kn.x > -8 && kn.x < 108) this.knot(c, kn.x, kn.y, kn.rot, 2.5);
    }
    if (z.bound && z.t < z.life - .35) { c.strokeStyle = 'rgba(239,226,207,.75)'; c.lineWidth = .4; c.beginPath(); c.ellipse(H.x, z.sy, 3.4, 1.5, 0, 0, TAU); c.stroke(); }
    c.restore();
  },
};

// ================================================================ 2 · FLOODGATES (the Verdigris Weir)
// a copper gate over every lane; all but one pour. Each beat the next lane's gate shuts (its water falls away
// from the top) and then the old dry lane floods: the dry lane walks across, and its timing runs down the lane
RELIC.sluice = {
  spawn(d) {
    const q = relQ(d), L = 5, lw = 20, vf = Math.min((120 + 10 * d) * relK(), 185), warn = twarn(.95), beat = clamp(.9 - q * .3, .58, .9), lead = clamp(.55 - q * .12, .4, .55);
    const n = Math.round(8 + q * 4), dry0 = clamp(Math.floor(H.x / lw), 0, L - 1), T0 = .4 + warn, ev = [];
    for (let i = 0; i < L; i++) if (i !== dry0) ev.push({ t: T0, lane: i, open: true });
    let dry = dry0, dir = dry0 < 2 ? 1 : dry0 > 2 ? -1 : (Math.random() < .5 ? 1 : -1);
    for (let i = 0; i < n; i++) {
      if (q > .5 && Math.random() < .3) dir = -dir; // later the dry lane turns back without warning beyond the gates themselves
      let nx = dry + dir; if (nx < 0 || nx >= L) { dir = -dir; nx = dry + dir; }
      const Ti = T0 + (i + 1) * beat;
      ev.push({ t: Ti - lead, lane: nx, open: false }, { t: Ti, lane: dry, open: true }); dry = nx;
    }
    const endT = T0 + (n + 1) * beat;
    for (let i = 0; i < L; i++) ev.push({ t: endT, lane: i, open: false });
    ev.sort((p, r) => p.t - r.t);
    const lanes = []; for (let i = 0; i < L; i++) lanes.push({ open: false, segs: [], spin: 0 });
    Snd.fx('door', .35, .6);
    return newHaz('sluice', endT + 104 / vf + .5, { L, lw, vf, warnT: warn, ev, ei: 0, lanes, endT });
  },
  upd(z, h) {
    while (z.ei < z.ev.length && z.t >= z.ev[z.ei].t) {
      const e = z.ev[z.ei++], ln = z.lanes[e.lane];
      if (e.open && !ln.open) { ln.open = true; ln.segs.push({ y0: 0, y1: 0, cut: false }); Snd.fx('fog', .28, .7); }
      else if (!e.open && ln.open) { ln.open = false; const s = ln.segs[ln.segs.length - 1]; if (s) s.cut = true; Snd.fx('door', .2, 1.6); }
    }
    const hr = hitR();
    for (let i = 0; i < z.L; i++) {
      const ln = z.lanes[i], cx = (i + .5) * z.lw;
      for (let j = ln.segs.length - 1; j >= 0; j--) {
        const s = ln.segs[j]; s.y1 = Math.min(104, s.y1 + z.vf * h); if (s.cut) s.y0 += z.vf * h;
        if (s.y0 >= 104) { ln.segs.splice(j, 1); continue; }
        if (s.y1 >= 100 && !s.splash) { s.splash = true; G.shake = Math.max(G.shake, .12); }
        if (Math.abs(H.x - cx) < z.lw * .42 + hr * .35 && H.y > s.y0 - 1 && H.y < s.y1 + 1) { if (strike()) return true; }
      }
    }
    return false;
  },
  draw(c, z, a) {
    c.save(); c.globalAlpha = a;
    const hw = z.lw * .43;
    for (let i = 0; i < z.L; i++) {
      const ln = z.lanes[i], cx = (i + .5) * z.lw;
      // what comes next for this gate: an opening is warned in red down the whole lane, with drips; a closing flashes the wheel
      let nextOpen = null, nextClose = null;
      for (let e = z.ei; e < z.ev.length; e++) { const v = z.ev[e]; if (v.lane !== i) continue; if (v.open && nextOpen == null && !ln.open) nextOpen = v.t; if (!v.open && nextClose == null && ln.open) nextClose = v.t; if (nextOpen != null || nextClose != null) break; }
      if (nextOpen != null && nextOpen - z.t < z.warnT) {
        const k = 1 - (nextOpen - z.t) / z.warnT;
        teleFill(c, k * .8); c.fillRect(cx - hw, 0, hw * 2, 100); teleLine(c, k); c.beginPath(); c.moveTo(cx - hw, 0); c.lineTo(cx - hw, 100); c.moveTo(cx + hw, 0); c.lineTo(cx + hw, 100); c.stroke();
        c.fillStyle = 'rgba(150,235,210,.85)';
        for (let m = 0; m < 3; m++) { const f = (z.t * 1.8 + m / 3) % 1; c.beginPath(); c.ellipse(cx + (m - 1) * 4, 6 + f * 30 * k, .5, .9, 0, 0, TAU); c.fill(); }
      }
      for (const s of ln.segs) {
        const y0 = Math.max(0, s.y0), y1 = Math.min(100, s.y1); if (y1 <= y0) continue;
        const g = c.createLinearGradient(cx - hw, 0, cx + hw, 0);
        g.addColorStop(0, 'rgba(20,90,74,.92)'); g.addColorStop(.35, 'rgba(84,196,168,.9)'); g.addColorStop(.55, 'rgba(150,236,212,.92)'); g.addColorStop(1, 'rgba(24,104,86,.92)');
        c.fillStyle = g; c.fillRect(cx - hw, y0, hw * 2, y1 - y0);
        c.save(); c.beginPath(); c.rect(cx - hw, y0, hw * 2, y1 - y0); c.clip();
        c.strokeStyle = 'rgba(225,255,245,.55)'; c.lineWidth = .35;
        for (let m = 0; m < 6; m++) { const x = cx - hw + (m + .5) * hw * 2 / 6 + Math.sin(m * 3.1) * .8, off = (z.t * z.vf * (.8 + m * .07) + m * 17) % 24; c.beginPath(); for (let y = y0 - 24 + off; y < y1; y += 24) { c.moveTo(x, y); c.lineTo(x, y + 9); } c.stroke(); }
        c.restore();
        c.fillStyle = 'rgba(235,255,250,.9)'; // the foaming front and, once cut, the ragged tail
        if (s.y1 < 100) { c.beginPath(); c.ellipse(cx, y1, hw * 1.02, 2.2, 0, 0, Math.PI); c.fill(); }
        if (s.cut && s.y0 > 0) { c.beginPath(); for (let m = 0; m <= 6; m++) { const x = cx - hw + m * hw / 3; c.lineTo(x, y0 + Math.sin(m * 2.3 + z.t * 30) * 1.2); } c.lineTo(cx + hw, y0 + 2); c.lineTo(cx - hw, y0 + 2); c.fill(); }
        if (s.y1 >= 100 && s.y0 < 96) { // the splash where it hits the floor
          c.fillStyle = 'rgba(215,250,240,.8)'; c.beginPath(); c.ellipse(cx, 99, hw * 1.25, 2.6 + Math.sin(z.t * 24 + i) * .5, 0, 0, TAU); c.fill();
          for (let m = 0; m < 5; m++) { const f = (z.t * 2.4 + m * .21 + i * .37) % 1, sx = cx + (m - 2) * hw * .5 + (m - 2) * f * 4; c.beginPath(); c.arc(sx, 98 - Math.sin(f * Math.PI) * 6, .55, 0, TAU); c.fill(); }
        }
      }
      // the copper gate: verdigris housing, a dark slot, a wheel that turns while the gate moves
      const turning = (nextOpen != null && nextOpen - z.t < z.warnT) || (nextClose != null && nextClose - z.t < .35);
      ln.spin += (turning ? 9 : 0) * (1 / 60);
      c.fillStyle = '#2f5d50'; c.fillRect(cx - 9.2, 0, 18.4, 5.6);
      c.fillStyle = '#1c3a32'; c.fillRect(cx - 9.2, 4.6, 18.4, 1);
      c.fillStyle = ln.open ? '#5fcfb0' : '#0e1c18'; c.fillRect(cx - hw, 3.2, hw * 2, 1.4);
      c.fillStyle = '#6fa892'; for (const rx of [-8, -3, 3, 8]) { c.beginPath(); c.arc(cx + rx, 1.4, .38, 0, TAU); c.fill(); }
      const flash = nextClose != null && nextClose - z.t < .35;
      c.strokeStyle = flash ? '#eafff6' : '#a8c9b8'; c.lineWidth = .45; c.beginPath(); c.arc(cx, 1.9, 1.5, 0, TAU); c.stroke();
      c.beginPath(); for (let m = 0; m < 3; m++) { const an = ln.spin + m * Math.PI / 3; c.moveTo(cx - Math.cos(an) * 1.5, 1.9 - Math.sin(an) * 1.5); c.lineTo(cx + Math.cos(an) * 1.5, 1.9 + Math.sin(an) * 1.5); } c.stroke();
    }
    c.restore();
  },
};

// ================================================================ 3 · THE ORRERY (the Starless Orrery)
// planets circle a dying sun on three brass rings; stand between the orbits. A ring that glows white is about
// to turn back. At the end they stop dead and the sun fires along the line that glows (a cross, later)
RELIC.orrery = {
  spawn(d) {
    const q = relQ(d), sp = (1.25 + q * .45) * Math.min(relK(), 1.35), W0 = twarn(1.15), T1 = 3.4 + q * 1.2;
    const rings = [{ r: 17, n: 1 + (q > .5 ? 1 : 0), pr: 3.2, w: 1.05 * sp, col: '158,200,255' }, { r: 30, n: 2 + (q > .75 ? 1 : 0), pr: 4, w: -.72 * sp, col: '217,137,74' }, { r: 43, n: 3, pr: 4.6, w: .5 * sp, col: '232,213,144' }];
    rings.forEach((g) => { g.a = rand(0, TAU); g.flips = []; });
    rings[1].flips.push(W0 + T1 * .45); if (q > .5) rings[2].flips.push(W0 + T1 * .7); if (q > .9) rings[0].flips.push(W0 + T1 * .85);
    const tA = W0 + T1, bw = twarn(1.05), cross = q > .55;
    Snd.fx('levelup', .25, .5);
    return newHaz('orrery', tA + .4 + bw + .5 + .15, { rings, W0, tA, bw, cross, th: 0, fired: false });
  },
  plan(z, g, j) { const an = g.a + j * TAU / g.n; return { x: 50 + Math.cos(an) * g.r, y: 50 + Math.sin(an) * g.r }; },
  upd(z, h) {
    const go = z.t < z.tA ? 1 : clamp(1 - (z.t - z.tA) / .4, 0, 1), hr = hitR(); // the rings slow to a stop
    for (const g of z.rings) {
      for (const f of g.flips) if (!g['f' + f] && z.t >= f) { g['f' + f] = true; g.w = -g.w; Snd.fx('parry', .3, .7); }
      g.a += g.w * h * (z.t < z.W0 ? .25 : go);
    }
    if (z.t >= z.tA + .4 && z.aim == null) { z.aim = Math.atan2(H.y - 50, H.x - 50); Snd.charge(z.bw); }
    if (z.t < z.W0) return false;
    if (Math.hypot(H.x - 50, H.y - 50) < 6 + hr * .4) { if (strike()) return true; }
    for (const g of z.rings) for (let j = 0; j < g.n; j++) { const p = this.plan(z, g, j); if (Math.hypot(H.x - p.x, H.y - p.y) < g.pr + hr * .55) { if (strike()) return true; } }
    const f = z.t - z.tA - .4 - z.bw;
    if (z.aim != null && f >= 0) {
      if (!z.fired) { z.fired = true; Snd.zap(); Snd.fx('fire-boom', .4, 1.2); G.shake = Math.max(G.shake, .5); }
      if (f > .05 && f < .5) for (const an of z.cross ? [z.aim, z.aim + Math.PI / 2] : [z.aim]) { if (Math.abs(-(H.x - 50) * Math.sin(an) + (H.y - 50) * Math.cos(an)) < 5 + hr * .4) { if (strike()) return true; } }
    }
    return false;
  },
  draw(c, z, a) {
    const intro = clamp(z.t / z.W0, 0, 1), live = z.t >= z.W0;
    c.save(); c.globalAlpha = a;
    // the brass frame: an outer meridian with ticks, the three orbits, the arms that hold the planets
    c.strokeStyle = 'rgba(200,168,96,.32)'; c.lineWidth = .4; c.beginPath(); c.arc(50, 50, 48.5, 0, TAU * intro); c.stroke();
    c.beginPath(); for (let i = 0; i < 24 * intro; i++) { const an = i * TAU / 24, r0 = i % 2 ? 47.3 : 46.2; c.moveTo(50 + Math.cos(an) * r0, 50 + Math.sin(an) * r0); c.lineTo(50 + Math.cos(an) * 48.5, 50 + Math.sin(an) * 48.5); } c.stroke();
    for (const g of z.rings) {
      const nf = g.flips.find((f) => z.t < f && f - z.t < .8), wk = nf ? 1 - (nf - z.t) / .8 : 0;
      c.strokeStyle = wk ? `rgba(255,255,255,${(.35 + .5 * wk).toFixed(3)})` : `rgba(${g.col},.3)`; c.lineWidth = wk ? .7 : .45;
      c.setLineDash([1.6, 1.2]); c.beginPath(); c.arc(50, 50, g.r, 0, TAU * intro); c.stroke(); c.setLineDash([]);
      if (wk) { c.fillStyle = `rgba(255,255,255,${(.5 + .5 * wk).toFixed(3)})`; for (let m = 0; m < 6; m++) { const an = m * TAU / 6 + G.time; arrowHead(c, 50 + Math.cos(an) * g.r, 50 + Math.sin(an) * g.r, an + (g.w > 0 ? -1 : 1) * Math.PI / 2, 1.3); } }
      for (let j = 0; j < g.n; j++) {
        const p = this.plan(z, g, j), al = live ? 1 : intro * .55;
        c.globalAlpha = a * al * .35; c.strokeStyle = '#c8a860'; c.lineWidth = .3; c.beginPath(); c.moveTo(50, 50); c.lineTo(p.x, p.y); c.stroke();
        c.globalAlpha = a * al;
        c.drawImage(glowSprite(g.col, .35), p.x - g.pr * 2.2, p.y - g.pr * 2.2, g.pr * 4.4, g.pr * 4.4);
        const lx = p.x + (50 - p.x) / g.r * g.pr * .45, ly = p.y + (50 - p.y) / g.r * g.pr * .45, sg = c.createRadialGradient(lx, ly, g.pr * .1, p.x, p.y, g.pr);
        sg.addColorStop(0, '#ffffff'); sg.addColorStop(.35, `rgb(${g.col})`); sg.addColorStop(1, 'rgb(20,16,30)');
        c.fillStyle = sg; c.beginPath(); c.arc(p.x, p.y, g.pr, 0, TAU); c.fill();
        c.strokeStyle = `rgba(${g.col},.55)`; c.lineWidth = .25; c.beginPath(); c.ellipse(p.x, p.y, g.pr * 1.35, g.pr * .38, -.4, 0, TAU); c.stroke();
        c.globalAlpha = a;
      }
    }
    // the sun: a dim, spiked core (it hurts) inside a warm glow
    const pulse = .9 + .1 * Math.sin(G.time * 5);
    c.drawImage(glowSprite('255,190,110', .55), 50 - 14, 50 - 14, 28, 28);
    c.fillStyle = '#ffcf7a'; c.beginPath(); for (let i = 0; i < 16; i++) { const an = i * TAU / 16 + G.time * .6, r = (i % 2 ? 6.2 : 7.6) * pulse; c.lineTo(50 + Math.cos(an) * r, 50 + Math.sin(an) * r); } c.closePath(); c.fill();
    const cg = c.createRadialGradient(50, 50, 0, 50, 50, 5.6); cg.addColorStop(0, '#fffbe8'); cg.addColorStop(.6, '#ffb24a'); cg.addColorStop(1, '#a0401c');
    c.fillStyle = cg; c.beginPath(); c.arc(50, 50, 5.6, 0, TAU); c.fill();
    // the alignment: the line(s) through the sun fill red, then the sun fires both ways
    if (z.aim != null) {
      const k = clamp((z.t - z.tA - .4) / z.bw, 0, 1), f = z.t - z.tA - .4 - z.bw;
      for (const an of z.cross ? [z.aim, z.aim + Math.PI / 2] : [z.aim]) {
        c.save(); c.translate(50, 50); c.rotate(an);
        if (f < 0) { teleFill(c, k); c.fillRect(-80, -5, 160, 10); teleLine(c, k); c.beginPath(); c.moveTo(-80, -5); c.lineTo(80, -5); c.moveTo(-80, 5); c.lineTo(80, 5); c.stroke(); }
        else if (f < .8) {
          const grow = clamp(f / .05, 0, 1), fade = f > .5 ? clamp(1 - (f - .5) / .3, 0, 1) : 1, w = 5 * grow * fade;
          c.globalCompositeOperation = 'lighter';
          c.fillStyle = `rgba(255,190,110,${(.3 * fade).toFixed(3)})`; c.fillRect(-80, -w * 1.4, 160, w * 2.8);
          c.fillStyle = `rgba(255,244,220,${(.9 * fade).toFixed(3)})`; c.fillRect(-80, -w, 160, w * 2);
          c.fillStyle = `rgba(255,255,255,${fade.toFixed(3)})`; c.fillRect(-80, -w * .35, 160, w * .7);
        }
        c.restore();
      }
    }
    c.restore();
  },
};

// ================================================================ 4 · MOTH VIGIL (the Violet Wake)
// a hooded bearer walks a path you can read from the start (it bends through where you stood), its lantern
// ringed by moths; wax drips burn where they land; at the path's end the lantern flares and the moths scatter
RELIC.vigil = {
  spawn(d) {
    const q = relQ(d), sp = Math.min((28 + 3.6 * d) * relK(), 52), warn = twarn(1.15), ws = [], nW = q > .2 ? 2 : 1;
    const msp = Math.min((32 + 4 * d) * relK(), 60), dripIv = clamp(.4 - q * .1, .28, .4);
    let tEnd = 0;
    for (let i = 0; i < nW; i++) {
      const E = i === 0 ? pick([{ x: -6, y: rand(15, 85) }, { x: 106, y: rand(15, 85) }, { x: rand(15, 85), y: -6 }]) : { x: 100 - ws[0].pts[0].x, y: 100 - ws[0].pts[0].y };
      const P = i === 0 ? { x: clamp(H.x, 18, 82), y: clamp(H.y, 18, 82) } : { x: 100 - ws[0].pts[1].x, y: 100 - ws[0].pts[1].y };
      const Q = { x: 50 + rand(-10, 10) + (i ? 14 : 0), y: 50 + rand(-10, 10) };
      const pts = [E, P, Q], segL = [Math.hypot(P.x - E.x, P.y - E.y), Math.hypot(Q.x - P.x, Q.y - P.y)], len = segL[0] + segL[1];
      const t0 = warn + i * 1.4, t1 = t0 + len / sp;
      ws.push({ pts, segL, len, t0, t1, x: E.x, y: E.y, burst: null, dripT: 0, flare: .8, nM: 12 + Math.round(q * 8) });
      tEnd = Math.max(tEnd, t1 + .8 + 75 / msp);
    }
    Snd.fx('dark-cast', .3, .8);
    return newHaz('vigil', tEnd + .1, { ws, sp, msp, dripIv, warnT: warn, drips: [], q });
  },
  at(w, s) { const k = clamp(s, 0, w.len); const [E, P, Q] = w.pts; if (k <= w.segL[0]) { const f = k / w.segL[0]; return { x: lerp(E.x, P.x, f), y: lerp(E.y, P.y, f) }; } const f = (k - w.segL[0]) / (w.segL[1] || 1); return { x: lerp(P.x, Q.x, f), y: lerp(P.y, Q.y, f) }; },
  upd(z, h) {
    const hr = hitR();
    for (const w of z.ws) {
      if (z.t < w.t0) continue;
      const p = this.at(w, (z.t - w.t0) * z.sp); w.x = p.x; w.y = p.y;
      if (z.t < w.t1) {
        w.dripT -= h; if (w.dripT <= 0 && w.x > 3 && w.x < 97 && w.y > 3 && w.y < 97) { w.dripT = z.dripIv; z.drips.push({ x: w.x + rand(-2.5, 2.5), y: w.y + rand(-2.5, 2.5), t0: z.t }); }
      } else if (!w.burst && z.t >= w.t1 + w.flare) { // the lantern bursts: moths fly out in a ring with two wide gaps
        w.burst = []; const n = w.nM, a0 = rand(0, TAU), g1 = Math.floor(rand(0, n)), g2 = (g1 + Math.floor(n / 2)) % n;
        for (let i = 0; i < n; i++) if (i !== g1 && i !== (g1 + 1) % n && i !== g2 && i !== (g2 + 1) % n) { const an = a0 + i * TAU / n; w.burst.push({ x: w.x, y: w.y, vx: Math.cos(an) * z.msp, vy: Math.sin(an) * z.msp, ph: rand(0, 6) }); }
        Snd.fx('fire-boom', .35, 1.4); G.shake = Math.max(G.shake, .35);
      }
      if (!w.burst && Math.hypot(H.x - w.x, H.y - w.y) < 9 + hr * .4) { if (strike()) return true; }
      if (w.burst) for (const m of w.burst) { m.x += m.vx * h; m.y += m.vy * h; if (Math.hypot(H.x - m.x, H.y - m.y) < 1.6 + hr * .5) { if (strike()) return true; } }
    }
    for (const dp of z.drips) { const s = z.t - dp.t0 - .5; if (s > 0 && s < 1.1 && Math.hypot(H.x - dp.x, H.y - dp.y) < 3 + hr * .45) { if (strike()) return true; } }
    return false;
  },
  moth(c, x, y, ang, ph, s) {
    const fl = Math.abs(Math.sin(G.time * 26 + ph));
    c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = '#d9c8ff'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(-s * .1, sd * s * .55 * fl, s * .55, s * .45 * fl + .05, sd * .5, 0, TAU); c.fill(); }
    c.fillStyle = '#3a2850'; c.beginPath(); c.ellipse(0, 0, s * .5, s * .16, 0, 0, TAU); c.fill();
    c.restore();
  },
  draw(c, z, a) {
    c.save(); c.globalAlpha = a;
    for (const w of z.ws) { // the path: dotted violet with footprints, drawn from the start
      const k = clamp((z.t - (w.t0 - z.warnT)) / .5, 0, 1); if (k <= 0 || z.t > w.t1) continue;
      c.globalAlpha = a * k * .95; c.strokeStyle = '#c8a4ff'; c.lineWidth = .65; c.setLineDash([1.4, 1.4]);
      c.beginPath(); const done = Math.max(0, (z.t - w.t0) * z.sp), s0 = this.at(w, done); c.moveTo(s0.x, s0.y);
      if (done < w.segL[0]) c.lineTo(w.pts[1].x, w.pts[1].y); c.lineTo(w.pts[2].x, w.pts[2].y); c.stroke(); c.setLineDash([]);
      c.fillStyle = 'rgba(200,165,255,.75)';
      for (let s = done + 6; s < w.len; s += 9) { const p = this.at(w, s), p2 = this.at(w, s + 1), an = Math.atan2(p2.y - p.y, p2.x - p.x), sd = (Math.floor(s / 9) % 2 ? 1 : -1) * .9; c.beginPath(); c.ellipse(p.x - Math.sin(an) * sd, p.y + Math.cos(an) * sd, .7, .4, an, 0, TAU); c.fill(); }
      const Q = w.pts[2]; c.strokeStyle = 'rgba(255,120,200,.6)'; c.lineWidth = .4; c.beginPath(); c.arc(Q.x, Q.y, 2.5, 0, TAU); c.stroke();
      c.globalAlpha = a;
    }
    for (const dp of z.drips) { // wax: a falling drop (its shadow grows), then a burning violet pool, then it cools grey
      const s = z.t - dp.t0 - .5; if (s > 1.5) continue;
      if (s < 0) { const k = 1 + s / .5; teleFill(c, k); c.beginPath(); c.arc(dp.x, dp.y, 3, 0, TAU); c.fill(); c.fillStyle = '#e8d8ff'; c.beginPath(); c.ellipse(dp.x, dp.y - (1 - k) * 8, .6, 1, 0, 0, TAU); c.fill(); }
      else if (s < 1.1) { c.drawImage(glowSprite('200,120,255', .5), dp.x - 5, dp.y - 5, 10, 10); c.fillStyle = '#c79cff'; c.beginPath(); for (let i = 0; i < 9; i++) { const an = i * TAU / 9, r = 3 * (.8 + .25 * Math.sin(i * 2.7 + dp.x)); c.lineTo(dp.x + Math.cos(an) * r, dp.y + Math.sin(an) * r); } c.fill(); c.fillStyle = '#fff0ff'; c.beginPath(); c.arc(dp.x - .6, dp.y - .6, .7, 0, TAU); c.fill(); }
      else { c.globalAlpha = a * (1 - (s - 1.1) / .4); c.fillStyle = '#6a6070'; c.beginPath(); c.arc(dp.x, dp.y, 2.6, 0, TAU); c.fill(); c.globalAlpha = a; }
    }
    for (const w of z.ws) {
      if (z.t < w.t0 - z.warnT * .6) continue;
      const fadeIn = clamp((z.t - (w.t0 - z.warnT * .6)) / (z.warnT * .6), 0, 1), still = z.t >= w.t1;
      if (!w.burst) {
        const fk = still ? clamp((z.t - w.t1) / w.flare, 0, 1) : 0, r = 9 * (1 - fk * .35);
        c.globalAlpha = a * fadeIn;
        c.drawImage(glowSprite('190,140,255', .45 + fk * .4), w.x - 14, w.y - 14, 28, 28);
        c.strokeStyle = `rgba(200,160,255,${(.35 + fk * .4).toFixed(3)})`; c.lineWidth = .35; c.setLineDash([.8, .8]); c.beginPath(); c.arc(w.x, w.y, 9, 0, TAU); c.stroke(); c.setLineDash([]);
        if (fk > 0) { teleLine(c, fk); const nM = w.nM; for (let i = 0; i < nM; i++) { const an = i * TAU / nM; c.globalAlpha = a * fk * .5; c.beginPath(); c.moveTo(w.x + Math.cos(an) * 10, w.y + Math.sin(an) * 10); c.lineTo(w.x + Math.cos(an) * (10 + 8 * fk), w.y + Math.sin(an) * (10 + 8 * fk)); c.stroke(); } c.globalAlpha = a * fadeIn; }
        // the bearer: a hooded shape behind the lantern
        const dir = still ? 0 : Math.atan2(w.pts[1].y - w.pts[0].y, w.pts[1].x - w.pts[0].x);
        c.fillStyle = '#2a1838'; c.beginPath(); c.moveTo(w.x - 3.6, w.y + 4.4); c.quadraticCurveTo(w.x - 3, w.y - 4, w.x, w.y - 5.4); c.quadraticCurveTo(w.x + 3, w.y - 4, w.x + 3.6, w.y + 4.4); c.closePath(); c.fill();
        c.fillStyle = '#120a18'; c.beginPath(); c.ellipse(w.x, w.y - 3.2, 1.5, 1.8, 0, 0, TAU); c.fill();
        const lx = w.x + Math.cos(dir) * 2.2, ly = w.y + .6 + Math.sin(dir) * 1.2 + Math.sin(G.time * 5) * .3;
        c.strokeStyle = '#6a5a40'; c.lineWidth = .3; c.beginPath(); c.moveTo(w.x, w.y); c.lineTo(lx, ly - 1.4); c.stroke();
        c.fillStyle = '#4a3a24'; c.fillRect(lx - .9, ly - 1.4, 1.8, .4); c.fillStyle = `rgba(230,200,255,${(.8 + .2 * Math.sin(G.time * 13)).toFixed(3)})`; c.fillRect(lx - .7, ly - 1, 1.4, 1.8);
        for (let i = 0; i < 11; i++) { const an = G.time * (1.6 + (i % 3) * .5) * (i % 2 ? 1 : -1) + i * 1.9, rr = r * (.45 + .5 * ((i * .37) % 1)); this.moth(c, w.x + Math.cos(an) * rr, w.y + Math.sin(an) * rr, an + Math.PI / 2 * (i % 2 ? 1 : -1), i, 1.5); }
        c.globalAlpha = a;
      } else for (const m of w.burst) this.moth(c, m.x, m.y, Math.atan2(m.vy, m.vx), m.ph, 1.9);
    }
    c.restore();
  },
};

// ================================================================ 5 · DEBT SCALES (the Debt Quarry)
// coins drop one by one into two pans; the beam tilts as they land, so the heavier side is readable at a glance.
// Then the heavier pan crashes down over its half. Last: the beam cracks and both pans fall, one after the other
RELIC.scales = {
  spawn(d) {
    const q = relQ(d), n = Math.min(9, Math.round(6 + q * 3)), fill = clamp(.5 - q * .14, .36, .5), hl = clamp(twarn(.6), .42, .62), rounds = []; // v56: much faster (fill was .7-1.05 s, 4-6 rounds)
    let t = 1;
    for (let i = 0; i < n; i++) {
      const last = i === n - 1, coins = [];
      if (!last) {
        const heavy = Math.random() < .5 ? 0 : 1, dif = q > .55 && i % 2 ? 1 : 2, lo = Math.round(rand(1, 3 + q * 2)), hiN = lo + dif;
        const list = []; for (let m = 0; m < lo; m++) list.push(1 - heavy); for (let m = 0; m < hiN; m++) list.push(heavy);
        list.sort(() => Math.random() - .5);
        if (q > .4 && i % 2 === 1) { const idx = list.lastIndexOf(heavy); list.splice(idx, 1); list.push(heavy); } // tension: it stays level until the last coin
        list.forEach((s, m) => coins.push({ s, t: t + (m + .5) * fill / list.length }));
        rounds.push({ coins, heavy, tip: t + fill + hl, last: false }); t += fill + hl + .5 + .08; // v56: the next round starts as the pan swings back up
      } else {
        for (let m = 0; m < 8; m++) coins.push({ s: m % 2, t: t + (m + .5) * fill / 8 });
        const first = Math.random() < .5 ? 0 : 1;
        rounds.push({ coins, heavy: first, tip: t + fill + hl, last: true, tip2: t + fill + hl + .5 + hl }); t += fill + hl * 2 + 1.4;
      }
    }
    Snd.fx('chest', .3, .7);
    return newHaz('scales', t + .05, { rounds, hl, pans: [0, 0], q });
  },
  // where each pan hangs (0 = resting), from what has landed and what has crashed
  state(z) {
    const cnt = [0, 0]; let drop = [0, 0], crack = 0, cur = null;
    for (const r of z.rounds) {
      if (z.t < r.coins[0].t) break;
      cur = r; cnt[0] = cnt[1] = 0; for (const cn of r.coins) if (z.t >= cn.t + .28) cnt[cn.s]++;
      const fall = (tt) => { const e = z.t - tt; return e < 0 ? 0 : e < .16 ? (e / .16) ** 2 : e < .5 ? 1 : clamp(1 - (e - .5) / .45, 0, 1); };
      drop = [0, 0];
      if (!r.last) drop[r.heavy] = fall(r.tip); else { drop[r.heavy] = fall(r.tip); drop[1 - r.heavy] = fall(r.tip2); crack = clamp((z.t - (r.tip - z.hl)) / z.hl, 0, 1); }
      if (z.t > (r.last ? r.tip2 : r.tip) + .95) { cnt[0] = cnt[1] = 0; }
    }
    return { cnt, drop, crack, cur };
  },
  upd(z) {
    const hr = hitR();
    for (const r of z.rounds) {
      for (const cn of r.coins) if (!cn.land && z.t >= cn.t + .28) { cn.land = true; Snd.coin(cn.s * 3 + 1); }
      for (const [tt, side, key] of [[r.tip, r.heavy, 'h1'], [r.tip2, 1 - r.heavy, 'h2']]) {
        if (tt == null) continue;
        const e = z.t - tt;
        if (e >= .16 && !r[key]) { r[key] = true; Snd.fx('hit-crush2', .55, .8); G.shake = Math.max(G.shake, .7); burstParts(side ? 75 : 25, 94, 12, '#c8a040', 30, .5); }
        if (e >= .06 && e < .42 && H.y > 7 && (side ? H.x > 47 - hr * .3 : H.x < 53 + hr * .3)) { if (strike()) return true; }
      }
    }
    return false;
  },
  draw(c, z, a) {
    const S = this.state(z), intro = clamp(z.t / .6, 0, 1);
    c.save(); c.globalAlpha = a * intro;
    const tilt = clamp((S.cnt[1] - S.cnt[0]) * .07, -.3, .3) * (S.drop[0] || S.drop[1] ? 0 : 1);
    for (let s = 0; s < 2; s++) { // the warning: the heavier half fills red during the hold, the pan's shadow grows on the floor
      const r = S.cur; if (!r) break;
      for (const [tt, side] of [[r.tip, r.heavy], [r.tip2, 1 - r.heavy]]) {
        if (tt == null || side !== s) continue;
        const k = 1 - (tt - z.t) / z.hl; if (k < 0 || k > 1) continue;
        teleFill(c, k); c.fillRect(s ? 47 : 0, 7, 53, 93); teleLine(c, k); c.strokeRect(s ? 47.3 : .3, 7.3, 52.4, 92.4);
        c.fillStyle = `rgba(0,0,0,${(.2 + .3 * k).toFixed(3)})`; c.beginPath(); c.ellipse(s ? 76 : 24, 95, 21 * (.4 + .6 * k), 3 * (.4 + .6 * k), 0, 0, TAU); c.fill();
      }
      for (const [tt, side] of [[r.tip, r.heavy], [r.tip2, 1 - r.heavy]]) { const e = z.t - tt; if (tt != null && side === s && e >= .06 && e < .42) { teleFill(c, 1, true); c.globalAlpha = a * (1 - (e - .06) / .36); c.fillRect(s ? 47 : 0, 7, 53, 93); c.globalAlpha = a * intro; } }
    }
    // the beam and its pivot
    c.save(); c.translate(50, 4.2); c.rotate(tilt);
    c.fillStyle = '#3a2c1c'; c.fillRect(-30, -1.1, 60, 2.2); c.fillStyle = '#c8a040'; c.fillRect(-30, -1.1, 60, .5);
    if (S.crack) { c.strokeStyle = `rgba(255,230,180,${S.crack.toFixed(3)})`; c.lineWidth = .4; c.beginPath(); c.moveTo(-1, -1.1); c.lineTo(.8, 0); c.lineTo(-.6, 1.1); c.stroke(); }
    c.restore();
    c.fillStyle = '#c8a040'; c.beginPath(); c.moveTo(50, 2); c.lineTo(52.4, 7); c.lineTo(47.6, 7); c.fill(); c.fillStyle = '#3a2c1c'; c.beginPath(); c.arc(50, 3.6, 1.1, 0, TAU); c.fill();
    for (let s = 0; s < 2; s++) { // the pans: chains, a wide bronze dish, the coins it holds
      const ex = 50 + (s ? 1 : -1) * 30 * Math.cos(tilt), ey = 4.2 + (s ? 1 : -1) * 30 * Math.sin(tilt), cx = s ? 75 : 25, py = 15 + (ey - 4.2) * .6 + S.drop[s] * 78;
      c.strokeStyle = '#8a7a5a'; c.lineWidth = .35; c.setLineDash([.9, .5]); c.beginPath(); c.moveTo(ex, ey); c.lineTo(cx - 22, py); c.moveTo(ex, ey); c.lineTo(cx + 22, py); c.stroke(); c.setLineDash([]);
      if (S.drop[s] > .05 && S.drop[s] < 1) { c.fillStyle = 'rgba(255,220,160,.25)'; c.fillRect(cx - 24, py - 20, 48, 20); }
      const g = c.createLinearGradient(0, py - 1, 0, py + 3.6); g.addColorStop(0, '#e8c070'); g.addColorStop(1, '#5a3a18');
      c.fillStyle = g; c.beginPath(); c.moveTo(cx - 24, py); c.quadraticCurveTo(cx, py + 7, cx + 24, py); c.closePath(); c.fill();
      c.strokeStyle = '#2a1a0a'; c.lineWidth = .3; c.stroke();
      const n = S.cnt[s];
      for (let m = 0; m < n; m++) { const col = m % 4, row = Math.floor(m / 4), x = cx - 6 + col * 4 + (row % 2) * 2, y = py - .6 - row * 1.3; c.fillStyle = '#ffd25a'; c.beginPath(); c.ellipse(x, y, 1.8, .75, 0, 0, TAU); c.fill(); c.strokeStyle = '#8a5a10'; c.lineWidth = .2; c.stroke(); }
    }
    for (const r of z.rounds) for (const cn of r.coins) { // falling coins, spinning
      const e = z.t - cn.t; if (e < 0 || e >= .28) continue;
      const cx = cn.s ? 75 : 25, x = cx + Math.sin(cn.t * 37) * 5, y = -2 + (e / .28) ** 2 * 16, sq = Math.abs(Math.cos(z.t * 18 + cn.t * 9));
      c.fillStyle = '#ffd25a'; c.beginPath(); c.ellipse(x, y, 1.8 * sq + .2, 1.8, 0, 0, TAU); c.fill(); c.strokeStyle = '#8a5a10'; c.lineWidth = .2; c.stroke();
    }
    c.restore();
  },
};

// ================================================================ 6 · THE WIDOW'S LAMP (the Widow's Beacon)
// a lamp at the edge sweeps its beam across the arena. Light fills the ring around your heart; a full ring
// strikes. Step out of the beam, or hide in the shadow a standing stone throws. The lamp moves to another wall
RELIC.lamp = {
  spawn(d) {
    const q = relQ(d), warn = twarn(1.15), seg = clamp(3 - q * .5, 2.4, 3), sides = q > .25 ? ['t', pick(['l', 'r']), 'b'] : ['t', pick(['l', 'r'])];
    const half = (20 + q * 3) * Math.PI / 180, om = (.85 + q * .45) * Math.min(relK(), 1.3), tLit = clamp(.42 - q * .1, .3, .42), stones = [], nSt = q > .6 ? 3 : 4;
    let g = 0; while (stones.length < nSt && g++ < 400) { const p = { x: rand(18, 82), y: rand(26, 74), r: 5.4 }; if (stones.every((s) => Math.hypot(s.x - p.x, s.y - p.y) > 25) && Math.hypot(p.x - H.x, p.y - H.y) > 9) stones.push(p); }
    const segs = sides.map((s, i) => ({ side: s, t0: warn + i * (seg + .4), t1: warn + i * (seg + .4) + seg, ph: Math.random() < .5 ? -1 : 1 }));
    Snd.fx('kindle', .3, 1.2);
    return newHaz('lamp', segs[segs.length - 1].t1 + .15, { warnT: warn, segs, stones, half, om, tLit, m: 0 });
  },
  src(side) { return side === 't' ? { x: 50, y: -3, b: Math.PI / 2 } : side === 'b' ? { x: 50, y: 103, b: -Math.PI / 2 } : side === 'l' ? { x: -3, y: 50, b: 0 } : { x: 103, y: 50, b: Math.PI }; },
  seg(z) { return z.segs.find((s) => z.t >= s.t0 - .8 && z.t < s.t1); },
  ang(z, s) { return this.src(s.side).b + s.ph * Math.sin(-Math.PI / 2 + z.om * Math.max(0, z.t - s.t0)); }, // starts at one end of its sweep
  lit(z, s, x, y) {
    const L = this.src(s.side), v = Math.atan2(y - L.y, x - L.x); let df = v - this.ang(z, s);
    while (df > Math.PI) df -= TAU; while (df < -Math.PI) df += TAU;
    if (Math.abs(df) > z.half) return false;
    const px = x - L.x, py = y - L.y, pl = px * px + py * py;
    for (const st of z.stones) { const sx = st.x - L.x, sy = st.y - L.y, u = (sx * px + sy * py) / pl; if (u > 0 && u < 1 && Math.abs(sx * py - sy * px) / Math.sqrt(pl) < st.r) return false; }
    return true;
  },
  upd(z, h) {
    const s = this.seg(z), on = s && z.t >= s.t0 + .45;
    const lit = on && this.lit(z, s, H.x, H.y);
    if (lit) { const m0 = z.m; z.m += h / z.tLit; if (m0 < .5 && z.m >= .5) Snd.zapcharge(); }
    else z.m = Math.max(0, z.m - h / (on ? .8 : .45));
    z.isLit = lit;
    if (z.m >= 1) { z.m = 0; Snd.fx('fire-boom', .4, 1.6); if (strike()) return true; }
    return false;
  },
  draw(c, z, a) {
    c.save(); c.globalAlpha = a;
    const s = this.seg(z), intro = clamp(z.t / .6, 0, 1);
    if (s) {
      const L = this.src(s.side), an = this.ang(z, s), k = clamp((z.t - s.t0) / .45, 0, 1), off = z.t > s.t1 - .25 ? clamp((s.t1 - z.t) / .25, 0, 1) : 1;
      if (z.t >= s.t0) { // the beam: the cone, minus the shadow behind every stone
        c.save(); c.beginPath(); c.moveTo(L.x, L.y); c.arc(L.x, L.y, 170, an - z.half, an + z.half); c.closePath(); c.clip();
        c.beginPath(); c.moveTo(L.x, L.y); c.arc(L.x, L.y, 170, an - z.half, an + z.half); c.closePath();
        for (const st of z.stones) {
          const dx = st.x - L.x, dy = st.y - L.y, dl = Math.hypot(dx, dy), nx = -dy / dl * st.r, ny = dx / dl * st.r, fx = dx / dl * 200, fy = dy / dl * 200;
          c.moveTo(st.x + nx, st.y + ny); c.lineTo(st.x + nx + fx + nx * 4, st.y + ny + fy + ny * 4); c.lineTo(st.x - nx + fx - nx * 4, st.y - ny + fy - ny * 4); c.lineTo(st.x - nx, st.y - ny); c.closePath();
        }
        const g = c.createRadialGradient(L.x, L.y, 2, L.x, L.y, 150);
        g.addColorStop(0, `rgba(225,255,230,${(.5 * k * off).toFixed(3)})`); g.addColorStop(.5, `rgba(160,255,200,${(.26 * k * off).toFixed(3)})`); g.addColorStop(1, 'rgba(120,255,180,0)');
        c.fillStyle = g; c.globalCompositeOperation = 'lighter'; c.fill('evenodd'); c.restore();
        c.strokeStyle = `rgba(200,255,220,${(.35 * k * off).toFixed(3)})`; c.lineWidth = .4;
        c.beginPath(); for (const e of [-1, 1]) { c.moveTo(L.x, L.y); c.lineTo(L.x + Math.cos(an + e * z.half) * 150, L.y + Math.sin(an + e * z.half) * 150); } c.stroke();
      }
      // the lamp: a brass lantern set into the wall, its green flame; it shuts while it moves to the next wall
      const lx = clamp(L.x, 2.4, 97.6), ly = clamp(L.y, 2.4, 97.6), wake = z.t < s.t0 ? clamp(1 - (s.t0 - z.t) / .8, 0, 1) : off;
      c.drawImage(glowSprite('150,255,190', .55 * wake), lx - 9, ly - 9, 18, 18);
      c.save(); c.translate(lx, ly); c.rotate(this.src(s.side).b - Math.PI / 2);
      c.fillStyle = '#5a4a2a'; c.fillRect(-3.4, -2.6, 6.8, 1.2); c.fillStyle = '#c8a050'; c.fillRect(-3, -1.6, 6, .5);
      c.fillStyle = `rgba(150,255,190,${(.35 + .6 * wake).toFixed(3)})`; c.beginPath(); c.ellipse(0, .4, 2.4, 2, 0, 0, TAU); c.fill();
      c.fillStyle = '#efffe8'; c.beginPath(); c.ellipse(0, .6 + Math.sin(G.time * 17) * .2, .7, 1.1, 0, 0, TAU); c.fill();
      c.restore();
    }
    for (const st of z.stones) { // standing stones, mossy, a widow's mark cut in each
      c.globalAlpha = a * intro;
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(st.x + .8, st.y + 1, st.r, st.r * .9, 0, 0, TAU); c.fill();
      const g = c.createRadialGradient(st.x - 1.6, st.y - 1.8, .5, st.x, st.y, st.r); g.addColorStop(0, '#a8a8a0'); g.addColorStop(1, '#3a3c38');
      c.fillStyle = g; c.beginPath(); for (let i = 0; i < 10; i++) { const an = i * TAU / 10, r = st.r * (.9 + .1 * Math.sin(i * 2.3 + st.x)); c.lineTo(st.x + Math.cos(an) * r, st.y + Math.sin(an) * r); } c.closePath(); c.fill();
      c.fillStyle = 'rgba(90,130,70,.55)'; c.beginPath(); c.ellipse(st.x + 1.4, st.y + 2, 2.2, 1.2, .4, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(30,30,28,.8)'; c.lineWidth = .35; c.beginPath(); c.moveTo(st.x, st.y - 2); c.lineTo(st.x, st.y + 1.6); c.moveTo(st.x - 1.2, st.y - .8); c.lineTo(st.x + 1.2, st.y - .8); c.stroke();
    }
    c.globalAlpha = a;
    if (z.m > .02 || z.isLit) { // the ring around the heart fills while you stand in the light
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .7; c.beginPath(); c.arc(H.x, H.y, 4.2, 0, TAU); c.stroke();
      c.strokeStyle = z.m > .66 ? '#ff7a5a' : '#c8ffd8'; c.beginPath(); c.arc(H.x, H.y, 4.2, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(z.m, 0, 1)); c.stroke();
    }
    c.restore();
  },
};

// ================================================================ 7 · THE BLACK SUN (the Ash Meridian)
// a black sun opens in the middle and draws the heart in; it spins out arms of cinders, turning the other way
// with each breath. Between breaths it inhales hard. Last it gulps, then flares a ring with three gaps
RELIC.blacksun = {
  spawn(d) {
    const q = relQ(d), warn = twarn(1.1), arms = q < .35 ? 3 : q < .8 ? 4 : 5, csp = Math.min((30 + 4 * d) * relK(), 60), rate = 4.5 + q * 1.5, bd = clamp(1.7 - q * .2, 1.4, 1.7), gap = .55, nb = q > .45 ? 4 : 3, om = 1.05 + q * .45;
    const bursts = []; for (let i = 0; i < nb; i++) bursts.push({ t0: warn + i * (bd + gap), dir: i % 2 ? -1 : 1, a0: rand(0, TAU), acc: 0 });
    const tF = warn + nb * (bd + gap), nR = 22 + Math.round(q * 8), ring = [], wide = q < .5, gs = [];
    const g0 = Math.floor(rand(0, nR)); for (let i = 0; i < 3; i++) gs.push((g0 + Math.round(i * nR / 3)) % nR);
    for (let i = 0; i < nR; i++) if (!gs.some((g) => i === g || (wide && i === (g + 1) % nR))) ring.push(i * TAU / nR);
    Snd.fx('dark-cast', .4, .5);
    return newHaz('blacksun', tF + 1 + 75 / csp + .1, { warnT: warn, arms, csp, rate, bd, om, bursts, tF, ring, P0: 2.5 + q * 1.5, P1: 10 + q * 4, P2: 15 + q * 4, cin: [], flared: false });
  },
  pull(z) {
    if (z.t < .5 || z.t >= z.tF + 1) return 0;
    if (z.t >= z.tF) return z.P2;
    for (const b of z.bursts) if (z.t >= b.t0 && z.t < b.t0 + z.bd) return z.P0;
    return z.t > z.warnT ? z.P1 : z.P0;
  },
  upd(z, h) {
    if (z.t < z.tF + 1) hold(z, (dt) => { const p = this.pull(z), dx = 50 - H.x, dy = 50 - H.y, dd = Math.hypot(dx, dy); if (p && dd > 2) { H.x += dx / dd * p * dt; H.y += dy / dd * p * dt; } });
    else letGo(z);
    for (const b of z.bursts) {
      if (z.t < b.t0 || z.t >= b.t0 + z.bd) continue;
      b.acc += h * z.rate;
      while (b.acc >= 1) {
        b.acc -= 1; const th = b.a0 + b.dir * z.om * (z.t - b.t0);
        for (let k = 0; k < z.arms; k++) { const an = th + k * TAU / z.arms; z.cin.push({ x: 50 + Math.cos(an) * 7, y: 50 + Math.sin(an) * 7, vx: Math.cos(an) * z.csp, vy: Math.sin(an) * z.csp }); }
        if (Math.random() < .5) Snd.fx('fire-cast', .12, rand(1.3, 1.6));
      }
    }
    if (!z.flared && z.t >= z.tF + 1) { z.flared = true; const fsp = z.csp * 1.15; for (const an of z.ring) z.cin.push({ x: 50 + Math.cos(an) * 7, y: 50 + Math.sin(an) * 7, vx: Math.cos(an) * fsp, vy: Math.sin(an) * fsp, big: true }); Snd.fx('fire-boom', .55, .8); G.shake = Math.max(G.shake, .6); }
    const hr = hitR();
    for (let i = z.cin.length - 1; i >= 0; i--) { const p = z.cin[i]; p.x += p.vx * h; p.y += p.vy * h; if (p.x < -8 || p.x > 108 || p.y < -8 || p.y > 108) { z.cin.splice(i, 1); continue; } if (Math.hypot(H.x - p.x, H.y - p.y) < (p.big ? 1.9 : 1.5) + hr * .5) { if (strike()) return true; } }
    if (z.t > .5 && z.t < z.tF + 1.2 && Math.hypot(H.x - 50, H.y - 50) < 7 + hr * .4) { if (strike()) return true; }
    return false;
  },
  draw(c, z, a) {
    c.save(); c.globalAlpha = a;
    const grow = clamp(z.t / .5, 0, 1) * (z.t > z.tF + 1.2 ? clamp(1 - (z.t - z.tF - 1.2) / .5, 0, 1) : 1), p = this.pull(z), gulp = z.t >= z.tF && z.t < z.tF + 1 ? (z.t - z.tF) : 0;
    if (p > 3) { // the pull: ash streaming inward
      c.strokeStyle = `rgba(255,150,90,${(.12 + p * .018).toFixed(3)})`; c.lineWidth = .35; c.beginPath();
      for (let i = 0; i < 18; i++) { const an = i * TAU / 18 + i * .37, f = (G.time * (.5 + p * .05) + i * .37) % 1, r = 52 - f * 40; c.moveTo(50 + Math.cos(an) * r, 50 + Math.sin(an) * r); c.lineTo(50 + Math.cos(an) * (r - 3 - p * .2), 50 + Math.sin(an) * (r - 3 - p * .2)); }
      c.stroke();
    }
    for (const b of z.bursts) { // before each breath: where the arms will start, and which way they will turn
      const k = 1 - (b.t0 - z.t) / .6; if (k < 0 || k > 1) continue;
      teleLine(c, k); c.beginPath();
      for (let i = 0; i < z.arms; i++) { const an = b.a0 + i * TAU / z.arms; c.moveTo(50 + Math.cos(an) * 8, 50 + Math.sin(an) * 8); c.lineTo(50 + Math.cos(an) * (8 + 34 * k), 50 + Math.sin(an) * (8 + 34 * k)); }
      c.stroke(); c.fillStyle = `rgba(255,140,90,${k.toFixed(3)})`;
      for (let i = 0; i < z.arms; i++) { const an = b.a0 + i * TAU / z.arms + b.dir * .35; arrowHead(c, 50 + Math.cos(an) * 14, 50 + Math.sin(an) * 14, an + b.dir * Math.PI / 2, 1.3); }
    }
    if (gulp > .55) { const k = (gulp - .55) / .45; teleLine(c, k); c.globalAlpha = a * .6; c.beginPath(); for (const an of z.ring) { c.moveTo(50 + Math.cos(an) * 9, 50 + Math.sin(an) * 9); c.lineTo(50 + Math.cos(an) * (9 + 30 * k), 50 + Math.sin(an) * (9 + 30 * k)); } c.stroke(); c.globalAlpha = a; }
    for (const q of z.cin) { // cinders: an ember with a short trail
      const v = Math.hypot(q.vx, q.vy) || 1, tx = q.vx / v, ty = q.vy / v, r = q.big ? 1.9 : 1.5;
      c.drawImage(glowSprite('255,120,40', .6), q.x - r * 2.6, q.y - r * 2.6, r * 5.2, r * 5.2);
      c.strokeStyle = 'rgba(255,120,50,.55)'; c.lineWidth = r * .9; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - tx * r * 3, q.y - ty * r * 3); c.stroke();
      c.fillStyle = '#fff0c8'; c.beginPath(); c.arc(q.x, q.y, r * .75, 0, TAU); c.fill();
    }
    // the sun itself: a black disc in a ragged corona that shrinks while it breathes in
    const R0 = 7 * grow, sq = gulp ? 1 - .3 * Math.min(1, gulp / .9) : 1;
    c.drawImage(glowSprite('255,80,20', .55), 50 - 18 * grow, 50 - 18 * grow, 36 * grow, 36 * grow);
    c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,110,40,.7)';
    c.beginPath(); for (let i = 0; i < 20; i++) { const an = i * TAU / 20 + G.time * .4, l = (2.4 + 1.6 * Math.sin(G.time * 9 + i * 2.1)) * sq * grow; c.moveTo(50 + Math.cos(an - .14) * R0, 50 + Math.sin(an - .14) * R0); c.lineTo(50 + Math.cos(an) * (R0 + l), 50 + Math.sin(an) * (R0 + l)); c.lineTo(50 + Math.cos(an + .14) * R0, 50 + Math.sin(an + .14) * R0); } c.fill();
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#060204'; c.beginPath(); c.arc(50, 50, R0, 0, TAU); c.fill();
    c.strokeStyle = '#ff5a1e'; c.lineWidth = .6; c.stroke();
    c.restore();
  },
};

// ================================================================ 8 · MASQUERADE (the Lacquered Gate)
// masked dancers step around inlaid circles, one step on every beat (the glowing stud is the next one). Each
// mask laughs while it dances one way and weeps the other way: when a face changes, that dancer turns on the
// next beat. Last, the music stops and the masks fly at you, one after another
RELIC.masque = {
  spawn(d) {
    const q = relQ(d), m = Math.min(5, 3 + Math.round(q * 2)), beat = clamp(.4 - q * .1, .3, .4), warn = twarn(1.15), nb = Math.round(14 + q * 5), mfs = Math.min((125 + 8 * d) * relK(), 195), fw = twarn(.85); // v56: much faster (beat was .4-.6, masks 85+6d)
    const spots = [[26, 26], [74, 26], [26, 74], [74, 74], [50, 50]].slice(0, m === 5 ? 5 : 4).sort(() => Math.random() - .5).slice(0, m);
    const ds = spots.map(([cx, cy], i) => ({ cx, cy, r: 13, a0: Math.floor(rand(0, 8)) * Math.PI / 4, d0: i % 2 ? 1 : -1, tn: 3 + (i % 2), p: 0, pp: 0, s: -1, col: ['#9e1a24', '#7a1430', '#b0302a', '#8a1a40', '#6a1020'][i] }));
    const tF = warn + nb * beat;
    Snd.fx('open', .3, .7);
    return newHaz('masque', tF + .4 + m * .55 + fw + 130 / mfs + .05, { ds, beat, warnT: warn, nb, tF, mfs, fw, ls: -1 });
  },
  dirOf(d, s) { return d.d0 * (Math.floor(s / d.tn) % 2 ? -1 : 1); }, // each dancer turns every 3 or 4 beats
  pos(z, d) {
    let idx = 0;
    if (z.t >= z.warnT) { const f = (z.t - z.warnT) / z.beat - d.s, k = d.s >= z.nb ? 1 : ease(clamp(f / .28, 0, 1)); idx = lerp(d.pp, d.p, k); }
    const an = d.a0 + idx * Math.PI / 4; return { x: d.cx + Math.cos(an) * d.r, y: d.cy + Math.sin(an) * d.r, an };
  },
  upd(z, h) {
    const hr = hitR(), sNow = Math.min(z.nb, Math.floor((z.t - z.warnT) / z.beat));
    if (z.t >= z.warnT && sNow > z.ls) { z.ls = sNow; if (sNow < z.nb) Snd.fx('click', .35, sNow % 2 ? 1.25 : 1.6); }
    z.ms = z.ms || [];
    for (let i = 0; i < z.ds.length; i++) {
      const d = z.ds[i];
      if (z.t >= z.warnT) while (d.s < sNow && d.s < z.nb - 1) { d.s++; d.pp = d.p; d.p += this.dirOf(d, d.s); }
      if (z.t >= z.warnT && sNow >= z.nb && d.s < z.nb) { d.s = z.nb; d.pp = d.p; }
      const p = this.pos(z, d), ta = z.tF + .4 + i * .55;
      if (z.t >= ta && !d.aim) { d.aim = { x: p.x, y: p.y, an: Math.atan2(H.y - p.y, H.x - p.x) }; Snd.charge(z.fw * .7); }
      if (d.aim && z.t >= ta + z.fw && !d.fly) { d.fly = true; Snd.fx('hit-slash2', .4, 1.3); }
      if (!d.fly && z.t >= z.warnT && Math.hypot(H.x - p.x, H.y - p.y) < 4.4 + hr * .5) { if (strike()) return true; }
      if (d.fly) { const e = (z.t - ta - z.fw) * z.mfs, mx = d.aim.x + Math.cos(d.aim.an) * e, my = d.aim.y + Math.sin(d.aim.an) * e; if (Math.hypot(H.x - mx, H.y - my) < 2.4 + hr * .5) { if (strike()) return true; } }
    }
    return false;
  },
  mask(c, x, y, face, s, rot) {
    c.save(); c.translate(x, y); if (rot) c.rotate(rot);
    c.fillStyle = '#f4ece0'; c.beginPath(); c.ellipse(0, 0, 1.7 * s, 2.05 * s, 0, 0, TAU); c.fill();
    c.strokeStyle = '#c8a040'; c.lineWidth = .3; c.stroke();
    c.strokeStyle = '#1a0a0a'; c.lineWidth = .32; c.beginPath();
    for (const e of [-1, 1]) { if (face > 0) c.arc(e * .7 * s, -.35 * s, .42 * s, Math.PI * 1.1, Math.PI * 1.9); else c.arc(e * .7 * s, -.65 * s, .42 * s, Math.PI * .1, Math.PI * .9); }
    c.stroke();
    c.strokeStyle = '#b01a24'; c.lineWidth = .38; c.beginPath();
    if (face > 0) c.arc(0, .35 * s, .8 * s, Math.PI * .15, Math.PI * .85); else c.arc(0, 1.3 * s, .7 * s, Math.PI * 1.2, Math.PI * 1.8);
    c.stroke();
    if (face < 0) { c.fillStyle = '#2a2a4a'; for (const e of [-1, 1]) { c.beginPath(); c.ellipse(e * .75 * s, .3 * s, .18 * s, .5 * s, 0, 0, TAU); c.fill(); } }
    c.restore();
  },
  draw(c, z, a) {
    c.save(); c.globalAlpha = a;
    const intro = clamp(z.t / z.warnT, 0, 1), sNow = Math.floor((z.t - z.warnT) / z.beat), inBeat = (z.t - z.warnT) / z.beat - sNow;
    for (const d of z.ds) { // the inlaid circle with its eight studs; the next stud glows
      c.strokeStyle = 'rgba(214,170,80,.38)'; c.lineWidth = .4; c.beginPath(); c.arc(d.cx, d.cy, d.r, 0, TAU * intro); c.stroke();
      const nxt = z.t < z.warnT ? d.p + this.dirOf(d, 0) : d.s + 1 < z.nb ? d.p + this.dirOf(d, d.s + 1) : null;
      for (let i = 0; i < 8; i++) {
        const an = d.a0 + i * Math.PI / 4, x = d.cx + Math.cos(an) * d.r, y = d.cy + Math.sin(an) * d.r, hot = nxt != null && ((nxt % 8) + 8) % 8 === i && (z.t < z.warnT || inBeat > .3);
        c.fillStyle = hot ? '#ff8a5a' : 'rgba(214,170,80,.55)';
        c.beginPath(); c.moveTo(x, y - (hot ? 1.5 : .9)); c.lineTo(x + (hot ? 1.1 : .7), y); c.lineTo(x, y + (hot ? 1.5 : .9)); c.lineTo(x - (hot ? 1.1 : .7), y); c.fill();
        if (hot) { c.drawImage(glowSprite('255,140,90', .5), x - 4, y - 4, 8, 8); }
      }
    }
    for (let i = 0; i < z.ds.length; i++) {
      const d = z.ds[i], p = this.pos(z, d), ta = z.tF + .4 + i * .55;
      const fade = d.fly ? clamp(1 - (z.t - ta - z.fw) / .3, 0, 1) : 1;
      const face = this.dirOf(d, Math.max(0, Math.min(z.nb - 1, (z.t < z.warnT ? 0 : d.s + (inBeat > .5 ? 1 : 0))))) * d.d0 > 0 ? 1 : -1;
      if (fade > 0) {
        c.globalAlpha = a * intro * fade;
        const tang = p.an + (this.dirOf(d, Math.max(0, d.s)) > 0 ? Math.PI / 2 : -Math.PI / 2), sway = Math.sin(G.time * 6 + i) * .4;
        c.strokeStyle = '#d6aa50'; c.lineWidth = .5; c.beginPath(); c.moveTo(p.x, p.y + .5); c.quadraticCurveTo(p.x - Math.cos(tang) * 4, p.y - Math.sin(tang) * 4 + sway, p.x - Math.cos(tang) * 7, p.y - Math.sin(tang) * 7 + 1.5); c.stroke();
        const g = c.createLinearGradient(p.x - 4, 0, p.x + 4, 0); g.addColorStop(0, '#3a0408'); g.addColorStop(.45, d.col); g.addColorStop(.6, '#e0606a'); g.addColorStop(1, '#3a0408');
        c.fillStyle = g; c.beginPath(); c.moveTo(p.x - 4.3, p.y + 4.4); c.quadraticCurveTo(p.x - 2, p.y - .2, p.x - .9, p.y - 1.4); c.lineTo(p.x + .9, p.y - 1.4); c.quadraticCurveTo(p.x + 2, p.y - .2, p.x + 4.3, p.y + 4.4); c.quadraticCurveTo(p.x, p.y + 5.4 + sway * .5, p.x - 4.3, p.y + 4.4); c.fill();
        c.fillStyle = '#d6aa50'; c.fillRect(p.x - 1.6, p.y + .4, 3.2, .45);
        if (!d.fly) this.mask(c, p.x, p.y - 2.6, face, 1, 0);
        c.globalAlpha = a;
      }
      if (d.aim && !d.fly) { const k = clamp((z.t - ta) / z.fw, 0, 1); teleFill(c, k); c.save(); c.translate(d.aim.x, d.aim.y); c.rotate(d.aim.an); c.fillRect(0, -2.4, 150, 4.8); teleLine(c, k); c.beginPath(); c.moveTo(0, -2.4); c.lineTo(150, -2.4); c.moveTo(0, 2.4); c.lineTo(150, 2.4); c.stroke(); c.restore(); }
      if (d.fly) { const e = (z.t - ta - z.fw) * z.mfs; if (e < 160) { const mx = d.aim.x + Math.cos(d.aim.an) * e, my = d.aim.y + Math.sin(d.aim.an) * e; c.drawImage(glowSprite('255,90,80', .45), mx - 6, my - 6, 12, 12); this.mask(c, mx, my, -1, 1.15, z.t * 14); } }
    }
    c.restore();
  },
};

// ================================================================ 9 · TITHE LOOM (the Grey Tithe)
// two sets of warp threads hang from the loom beam; on every beat one set pulls taut (it cuts) and the other
// goes slack (harmless). The slack set tightens and reddens before it rises: step off it. A shuttle flies
// along the marked row now and then, and twice at the end
RELIC.loom = {
  spawn(d) {
    const q = relQ(d), S = q > .6 ? 11 : 12, beat = clamp(1.0 - q * .3, .64, 1.0), nb = Math.round(9 + q * 4), sh = Math.min((120 + 10 * d) * relK(), 185), T0 = twarn(1.1) + .3, rw = twarn(.85);
    const off = ((H.x + S / 2) % S + S) % S, rows = [];
    for (let s = 1; s < nb; s++) if (s % 3 === 1 || s >= nb - 2) rows.push({ s, t0: T0 + (s + .5) * beat - rw, two: s >= nb - 2, side: s % 2, ys: null });
    Snd.fx('door', .3, .5);
    return newHaz('loom', T0 + nb * beat + .1 + 116 / sh, { S, beat, nb, sh, T0, rw, off, rows, tw: Math.min(.42, beat * .55) });
  },
  xs(z, set) { const out = []; for (let x = (z.off + (set ? z.S / 2 : 0)) % z.S; x < 100; x += z.S) out.push(x); return out; },
  up(z) { if (z.t < z.T0) return -1; const s = Math.floor((z.t - z.T0) / z.beat); return s >= z.nb ? -1 : s % 2; }, // which set is taut now
  upd(z, h) {
    const hr = hitR(), u = this.up(z);
    const s = Math.floor((z.t - z.T0) / z.beat); if (z.t >= z.T0 && s !== z.ls && s < z.nb) { z.ls = s; Snd.fx('hit-slash', .22, 1.5); }
    if (u >= 0) for (const x of this.xs(z, u)) if (Math.abs(H.x - x) < 1.1 + hr * .45 && H.y > 3) { if (strike()) return true; }
    for (const r of z.rows) {
      if (z.t < r.t0) continue;
      if (!r.ys) { const y0 = clamp(H.y, 8, 92); r.ys = [y0]; if (r.two) r.ys.push(y0 < 50 ? clamp(y0 + rand(24, 40), 8, 92) : clamp(y0 - rand(24, 40), 8, 92)); Snd.charge(z.rw * .7); }
      const e = z.t - r.t0 - z.rw; if (e < 0) continue;
      if (!r.go) { r.go = true; Snd.fx('arrow', .4, .8); }
      const sx = r.side ? 108 - e * z.sh : -8 + e * z.sh;
      for (const y of r.ys) if (Math.abs(H.y - y) < 3.2 + hr * .5 && Math.abs(H.x - sx) < 7 + hr * .3) { if (strike()) return true; }
    }
    return false;
  },
  draw(c, z, a) {
    c.save(); c.globalAlpha = a;
    const u = this.up(z), s = Math.floor((z.t - z.T0) / z.beat), nextT = z.T0 + (Math.max(-1, s) + 1) * z.beat, k = clamp(1 - (nextT - z.t) / z.tw, 0, 1), nxt = s + 1 < z.nb ? (s + 1) % 2 : -1, intro = clamp(z.t / .5, 0, 1);
    for (let set = 0; set < 2; set++) {
      const taut = u === set, rising = !taut && nxt === set && k > 0;
      for (const x of this.xs(z, set)) {
        if (taut) {
          c.fillStyle = 'rgba(255,90,70,.2)'; c.fillRect(x - 1.9, 3, 3.8, 97 * intro);
          c.strokeStyle = '#eef2f6'; c.lineWidth = .55; c.beginPath(); c.moveTo(x, 3); c.lineTo(x, 3 + 92 * intro); c.stroke();
          c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = .2; c.beginPath(); const sh = (G.time * 80 + x * 7) % 100; c.moveTo(x, sh); c.lineTo(x, Math.min(97, sh + 6)); c.stroke();
        } else {
          const sag = (1 - (rising ? k : 0)) * 1.6;
          c.strokeStyle = rising ? `rgba(255,${Math.round(200 - 130 * k)},${Math.round(190 - 140 * k)},${(.35 + .5 * k).toFixed(3)})` : 'rgba(150,158,166,.35)'; c.lineWidth = rising ? .35 + .2 * k : .3;
          c.beginPath(); for (let y = 3; y <= 3 + 92 * intro; y += 4) { const xx = x + Math.sin((y - 3) / 92 * Math.PI) * sag * (set ? 1 : -1); y === 3 ? c.moveTo(xx, y) : c.lineTo(xx, y); } c.stroke();
          if (rising) { teleFill(c, k * .6); c.fillRect(x - 1.9, 3, 3.8, 94); }
        }
        // the loom weight that keeps each thread down: a grey stone ring
        const wy = 96.4 + (taut ? 0 : .6); c.fillStyle = '#6a6e72'; c.beginPath(); c.arc(x, wy, 1.1, 0, TAU); c.fill(); c.fillStyle = '#2a2c2e'; c.beginPath(); c.arc(x, wy, .35, 0, TAU); c.fill();
      }
    }
    c.fillStyle = '#4a3a2a'; c.fillRect(0, 0, 100, 3); c.fillStyle = '#8a7050'; c.fillRect(0, 2.4, 100, .6); // the beam
    for (const r of z.rows) {
      if (!r.ys) continue;
      const e = z.t - r.t0 - z.rw, k = clamp((z.t - r.t0) / z.rw, 0, 1);
      for (const y of r.ys) {
        if (e < 0) { teleFill(c, k); c.fillRect(0, y - 3.6, 100, 7.2); c.fillStyle = '#ffb090'; arrowHead(c, r.side ? 96 : 4, y, r.side ? Math.PI : 0, 1.6); continue; }
        const sx = r.side ? 108 - e * z.sh : -8 + e * z.sh; if (e > 1.6) continue;
        c.strokeStyle = `rgba(200,206,212,${clamp(.7 - e * .4, 0, .7).toFixed(3)})`; c.lineWidth = .35; c.beginPath(); c.moveTo(r.side ? 100 : 0, y); c.lineTo(clamp(sx, 0, 100), y); c.stroke(); // the weft it leaves
        if (sx < -10 || sx > 110) continue;
        c.save(); c.translate(sx, y); if (r.side) c.scale(-1, 1);
        c.fillStyle = '#6a4424'; c.beginPath(); c.moveTo(-7, 0); c.quadraticCurveTo(-3, -2, 0, -1.9); c.quadraticCurveTo(3, -2, 7, 0); c.quadraticCurveTo(3, 2, 0, 1.9); c.quadraticCurveTo(-3, 2, -7, 0); c.fill();
        c.fillStyle = '#c8ccd0'; c.beginPath(); c.moveTo(7, 0); c.lineTo(5, -.8); c.lineTo(5, .8); c.fill(); c.beginPath(); c.moveTo(-7, 0); c.lineTo(-5, -.8); c.lineTo(-5, .8); c.fill();
        c.fillStyle = '#2a1a0c'; c.fillRect(-2.6, -.8, 5.2, 1.6); c.fillStyle = '#d8dce0'; c.fillRect(-2.2, -.5, 4.4, 1);
        c.restore();
      }
    }
    c.restore();
  },
};

// ================================================================ 10 · REDACTION (the Abbey of Errata)
// the arena becomes a page of six lines. Lines marked in red are struck through with ink, the quill racing
// along them; later whole columns of the page too, and at the very end every line and column but one
RELIC.redact = {
  spawn(d) {
    const q = relQ(d), L = 6, warn = twarn(1), beat = clamp(1.15 - q * .3, .8, 1.15), n = Math.round(5 + q * 3), sp = Math.min((190 + 15 * d) * relK(), 300), ss = [];
    for (let i = 0; i < n; i++) ss.push({ t0: .9 + i * beat, kind: i === n - 1 ? 'grid' : q > .35 && i % 2 === 1 ? 'cols' : 'rows', i, lines: null });
    const rr = mulberry((Math.random() * 1e9) | 0), text = [];
    for (let r = 0; r < L; r++) { const ws = []; let x = 5 + rr() * 4; while (x < 92) { const w = 4 + rr() * 9; if (x + w > 95) break; ws.push([x, w, rr() * 100]); x += w + 2 + rr() * 2; } text.push(ws); }
    Snd.fx('open', .35, 1.2);
    return newHaz('redact', .9 + (n - 1) * beat + warn + 100 / sp + .35 + .1, { L, rh: 100 / L, warnT: warn, sp, ss, text, q });
  },
  aim(z, s) {
    const r0 = clamp(Math.floor(H.y / z.rh), 0, z.L - 1), c0 = clamp(Math.floor(H.x / z.rh), 0, z.L - 1), all = [0, 1, 2, 3, 4, 5], ln = [];
    const some = (cur, k) => [cur, ...all.filter((i) => i !== cur).sort(() => Math.random() - .5).slice(0, k - 1)];
    const k = s.i < 2 ? 2 : z.q < .5 ? 3 : 4;
    if (s.kind === 'rows') for (const i of some(r0, k)) ln.push({ ax: 'h', i, side: Math.random() < .5 ? 0 : 1 });
    else if (s.kind === 'cols') for (const i of some(c0, k)) ln.push({ ax: 'v', i, side: Math.random() < .5 ? 0 : 1 });
    else {
      const near = (cur) => pick(all.filter((i) => i !== cur && Math.abs(i - cur) <= 2)), fr = near(r0), fc = near(c0);
      for (const i of all) { if (i !== fr) ln.push({ ax: 'h', i, side: i % 2 }); if (i !== fc) ln.push({ ax: 'v', i, side: (i + 1) % 2 }); }
      s.free = [fr, fc];
    }
    s.lines = ln; Snd.fx('hit-slash2', .25, 1.8);
  },
  upd(z) {
    const hr = hitR();
    for (const s of z.ss) {
      if (z.t < s.t0) continue;
      if (!s.lines) this.aim(z, s);
      const e = z.t - s.t0 - z.warnT; if (e < 0) continue;
      if (!s.go) { s.go = true; Snd.fx('hit-slash', .4, .9); }
      const reach = e * z.sp; if (e > 100 / z.sp + .35) continue;
      for (const l of s.lines) {
        const c0 = (l.i + .5) * z.rh, perp = l.ax === 'h' ? H.y : H.x, along = l.ax === 'h' ? H.x : H.y, from = l.side ? 100 - along : along;
        if (Math.abs(perp - c0) < z.rh * .4 + hr * .3 && from < reach + 1) { if (strike()) return true; }
      }
    }
    return false;
  },
  quill(c, x, y, ang) {
    c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = '#e8e0d0'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-6, -5, -15, -9); c.quadraticCurveTo(-8, -2, 0, 0); c.fill();
    c.strokeStyle = '#8a7a60'; c.lineWidth = .3; c.beginPath(); c.moveTo(0, 0); c.lineTo(-14, -8.4); c.stroke();
    c.fillStyle = '#1a1410'; c.beginPath(); c.moveTo(1.2, .6); c.lineTo(-.6, -.6); c.lineTo(-.2, .6); c.fill();
    c.restore();
  },
  draw(c, z, a) {
    c.save(); c.globalAlpha = a;
    const intro = clamp(z.t / .7, 0, 1), out = clamp((z.life - z.t) / .4, 0, 1);
    c.globalAlpha = a * intro * out; // the page: a parchment wash, ruled lines and faint script
    c.fillStyle = 'rgba(200,176,128,.08)'; c.fillRect(0, 0, 100, 100);
    for (let r = 0; r < z.L; r++) {
      const yb = (r + .5) * z.rh + 2.4;
      c.strokeStyle = 'rgba(200,176,128,.22)'; c.lineWidth = .25; c.beginPath(); c.moveTo(2, yb + 1); c.lineTo(98, yb + 1); c.stroke();
      c.strokeStyle = 'rgba(214,196,160,.45)'; c.lineWidth = .35; c.beginPath();
      for (const [x, w, sd] of z.text[r]) { if (x > 100 * intro) break; c.moveTo(x, yb); for (let u = 0; u <= w; u += .9) c.lineTo(x + u, yb - 1.2 - Math.abs(Math.sin(u * 2.6 + sd)) * 2.2 * (Math.sin(sd + u) > .7 ? 1.6 : 1)); }
      c.stroke();
    }
    c.strokeStyle = 'rgba(176,60,50,.35)'; c.lineWidth = .3; c.beginPath(); c.moveTo(4, 0); c.lineTo(4, 100); c.stroke(); // the margin rule
    c.globalAlpha = a;
    for (const s of z.ss) {
      if (!s.lines) continue;
      const k = clamp((z.t - s.t0) / z.warnT, 0, 1), e = z.t - s.t0 - z.warnT, reach = e * z.sp, dry = e - 100 / z.sp - .35;
      if (dry > .5) continue;
      for (const l of s.lines) {
        c.save(); if (l.ax === 'v') c.transform(0, 1, 1, 0, 0, 0); // a column is drawn as a line with x and y swapped
        if (l.side) { c.translate(100, 0); c.scale(-1, 1); }
        const y = (l.i + .5) * z.rh, hw = z.rh * .4;
        if (e < 0) { // marked: a red band, a wavering red underline, a cross in the margin
          teleFill(c, k * .8); c.fillRect(0, y - hw, 100, hw * 2);
          c.strokeStyle = `rgba(220,40,30,${(.4 + .5 * k).toFixed(3)})`; c.lineWidth = .45; c.beginPath(); for (let x = 2; x <= 2 + 96 * k; x += 2) c.lineTo(x, y + hw - .6 + Math.sin(x * 1.3) * .4); c.stroke();
          c.beginPath(); c.moveTo(.6, y - 1.6); c.lineTo(3.2, y + 1.6); c.moveTo(3.2, y - 1.6); c.lineTo(.6, y + 1.6); c.stroke();
        } else {
          const x1 = Math.min(100, reach), al = dry > 0 ? clamp(1 - dry / .5, 0, 1) : 1;
          c.globalAlpha = a * (dry > 0 ? .35 * al + .05 : 1);
          c.fillStyle = dry > 0 ? '#5a5048' : '#0c0806'; c.beginPath(); c.moveTo(0, y - hw);
          for (let x = 0; x <= x1; x += 3) c.lineTo(x, y - hw + Math.sin(x * .9 + l.i) * .5);
          c.lineTo(x1, y + hw); for (let x = x1; x >= 0; x -= 3) c.lineTo(x, y + hw + Math.sin(x * .7 + l.i * 2) * .6); c.closePath(); c.fill();
          if (dry <= 0) { c.fillStyle = '#0c0806'; for (let m = 0; m < 4; m++) { const dx = ((l.i * 23 + m * 29) % 90) + 4; if (dx < x1) { c.beginPath(); c.ellipse(dx, y + hw + 1 + (m % 2), .5, 1.1 + Math.min(1.5, e * 2), 0, 0, TAU); c.fill(); } } }
          if (reach < 100) this.quill(c, x1, y, -.5);
          c.globalAlpha = a;
        }
        c.restore();
      }
      if (s.free && e < 0) { const [fr, fc] = s.free, x = (fc + .5) * z.rh, y = (fr + .5) * z.rh; c.strokeStyle = `rgba(255,240,210,${(.3 + .5 * k).toFixed(3)})`; c.lineWidth = .4; c.strokeRect(x - z.rh * .42, y - z.rh * .42, z.rh * .84, z.rh * .84); }
    }
    c.restore();
  },
};

// ================================================================ wiring
Object.assign(ALL, RELIC); Object.assign(SET, RELIC);
const RELIC_NAME = { threads: 'Oath Threads', sluice: 'Floodgates', orrery: 'The Orrery', vigil: 'Moth Vigil', scales: 'Debt Scales', lamp: 'The Widow’s Lamp', blacksun: 'The Black Sun', masque: 'Masquerade', loom: 'Tithe Loom', redact: 'Redaction' };
const RELIC_DESC = {
  threads: 'Silk threads <b class="r">bind your heart</b>: it slides along one, a swipe up or down hops to the next. Knots run along the threads that glow.',
  sluice: 'Water pours from every gate but one. <b class="r">The dry lane moves</b>: its gate shuts first, then the old one floods.',
  orrery: 'Planets circle the sun on brass rings: stand <b>between the orbits</b>. A ring that glows white turns back. When they stop, the sun fires along the red line.',
  vigil: 'A bearer walks the <b class="r">marked path</b> with a swarm of moths. Its wax burns where it drips; at the end the moths scatter through two gaps.',
  scales: 'Coins fall into two pans. The <b class="r">heavier pan</b> crashes down over its half. Last, both fall, one after the other.',
  lamp: 'A lamp sweeps the arena. <b class="r">Light fills the ring</b> around your heart: step out of the beam or hide in a stone’s shadow.',
  blacksun: 'A black sun <b class="r">pulls you in</b> and spins out arms of cinders. Slip between them. It gulps, then flares a ring with three gaps.',
  masque: 'Dancers step on <b>every beat</b>; the glowing stud is the next step. When a mask changes face, its dancer turns. Then the masks fly at you.',
  loom: 'Two sets of threads <b class="r">pull taut in turn</b>: leave the threads that redden. A shuttle flies along the marked row.',
  redact: 'Lines marked red are <b class="r">struck out in ink</b>. Later whole columns too; at the end only one square stays clean.',
};
RELIC_OF.forEach((id) => { HAZARDS[id] = { name: RELIC_NAME[id], from: 999, relic: true, desc: RELIC_DESC[id] }; HAZ_ICON[id] = 'r-' + id; });
// only the kings bring them: nobody else gets one, not even on a new journey
const _fightExtrasRel = fightExtras;
fightExtras = function (...a) { const o = _fightExtrasRel(...a); o.haz = (o.haz || []).filter((k) => !RELIC[k]); return o; };
function withRelic(cfg) {
  const b = BOSSES[cfg.boss];
  if (b && b.king != null && !cfg.champ && !cfg.secret) cfg.haz = [RELIC_OF[b.king % RELIC_OF.length]].concat((cfg.haz || []).filter((k) => !RELIC[k]));
  return cfg;
}
const _levelCfgRel = levelCfg;
levelCfg = function (n) { return withRelic(_levelCfgRel(n)); };
if (typeof rushCfg === 'function') { const _rushCfgRel = rushCfg; rushCfg = function () { return withRelic(_rushCfgRel()); }; } // the boss rush meets every king with its relic
const _startLevelRel = startLevel;
startLevel = function (cfg) { _startLevelRel(cfg); if (R && R.haz) { R.own = R.haz.find((k) => RELIC[k]) || null; R.ownN = 0; R.bend = null; R.bendZ = null; } };
// the king's own obstacle opens its fight and comes back often, never twice in a row
const _hazSpawnRel = hazSpawn;
hazSpawn = function () {
  if (R.own && !R.wantGates && R.lastHaz !== R.own && !W.haz.some((z) => z.kind === R.own && z.st !== 'out') && (!R.ownN || Math.random() < .55)) {
    R.ownN++; R.lastHaz = R.own; RELIC[R.own].spawn(R.d); return;
  }
  _hazSpawnRel();
};
const _hazUpdRel = hazUpdate;
hazUpdate = function (h, K) {
  _hazUpdRel(h, K);
  if (R && R.bendZ && (R.bendZ.st !== 'on' || !W.haz.includes(R.bendZ))) { R.bend = null; R.bendZ = null; }
};

if (typeof LANG !== 'undefined' && LANG === 'de') {
  Object.assign(RELIC_NAME, { threads: 'Eidfäden', sluice: 'Schleusentore', orrery: 'Das Sternenuhrwerk', vigil: 'Mottenwache', scales: 'Schuldwaage', lamp: 'Die Lampe der Witwe', blacksun: 'Die schwarze Sonne', masque: 'Maskenball', loom: 'Zehntwebstuhl', redact: 'Schwärzung' });
  Object.assign(RELIC_DESC, {
    threads: 'Seidenfäden <b class="r">binden dein Herz</b>: es gleitet an einem entlang, ein Wisch nach oben oder unten springt zum nächsten. Knoten laufen über die Fäden, die glühen.',
    sluice: 'Aus jedem Tor bis auf eines strömt Wasser. <b class="r">Die trockene Bahn wandert</b>: ihr Tor schließt zuerst, dann flutet die alte.',
    orrery: 'Planeten kreisen auf Messingringen um die Sonne: stell dich <b>zwischen die Bahnen</b>. Ein weiß glühender Ring kehrt um. Stehen sie still, feuert die Sonne entlang der roten Linie.',
    vigil: 'Ein Träger geht den <b class="r">markierten Weg</b>, umschwärmt von Motten. Wo sein Wachs tropft, brennt es; am Ende stieben die Motten durch zwei Lücken davon.',
    scales: 'Münzen fallen in zwei Schalen. Die <b class="r">schwerere Schale</b> kracht über ihre Hälfte herab. Zuletzt fallen beide, eine nach der anderen.',
    lamp: 'Eine Lampe streift durch die Arena. <b class="r">Licht füllt den Ring</b> um dein Herz: tritt aus dem Strahl oder versteck dich im Schatten eines Steins.',
    blacksun: 'Eine schwarze Sonne <b class="r">zieht dich an</b> und schleudert Arme aus Glut. Schlüpf dazwischen. Sie schluckt, dann flammt ein Ring mit drei Lücken auf.',
    masque: 'Tänzer setzen auf <b>jeden Schlag</b> einen Schritt; der glühende Stein ist der nächste. Wechselt eine Maske das Gesicht, dreht ihr Tänzer um. Dann fliegen die Masken auf dich zu.',
    loom: 'Zwei Fadenreihen <b class="r">spannen sich abwechselnd</b>: verlass die Fäden, die sich röten. Ein Schiffchen fliegt die markierte Reihe entlang.',
    redact: 'Rot markierte Zeilen werden <b class="r">mit Tinte gestrichen</b>. Später auch ganze Spalten; am Ende bleibt nur ein Feld sauber.',
  });
  RELIC_OF.forEach((id) => Object.assign(HAZARDS[id], { name: RELIC_NAME[id], desc: RELIC_DESC[id] }));
}
