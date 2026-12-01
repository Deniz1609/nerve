'use strict';
// =====================================================================
// SILENT PRAYER v36 - omens: ten attacks any foe may know.
// Each one shows exactly where it will strike before it does, hurts only where it is drawn, finishes on its own,
// and grows with the fight's difficulty (d 2.5 at the first foe, ~8 at the last king).
//  flags    Penitent Flagstones  the floor is a grid; marked stones erupt in pillars of fire, pattern after pattern
//  echo     Pursuing Shade       your own shade walks your path a breath behind you, dripping ink
//  mill     Millstone            toothed millstones roll in straight lines and bounce; their next path is drawn
//  faults   Fault Lines          cracks race across the floor, then magma bursts out of them
//  hymn     Funeral Hymn         notes ride a staff across the arena in chords; stand in a free line or space
//  mirrors  Mirror Hall          a beam bounces between mirrors; its path is traced before it burns
//  graves   Toppling Graves      tombstones burst from the floor, then fall over the way their shadow shows
//  wisps    Wisp Circle          wisps circle you and dash through where you stand, one by one, then all at once
//  brambles Bramble Growth       thorned vines grow across the arena along the paths their shoots mark
//  axe      Headsman’s Axe       two axes swing at once in two of three bands (v42: no chop at the end)
// =====================================================================
const OMEN = {};
const OMEN_NAME = { flags: 'Penitent Flagstones', echo: 'Pursuing Shade', mill: 'Millstone', faults: 'Fault Lines', hymn: 'Funeral Hymn',
  mirrors: 'Mirror Hall', graves: 'Toppling Graves', wisps: 'Wisp Circle', brambles: 'Bramble Growth', axe: 'Headsman’s Axe' };
const OMEN_DESC = {
  flags: 'The floor turns to flagstones. The marked stones <b class="r">erupt in fire</b> on the beat; step onto a dark one.',
  echo: 'Your own shade rises and <b class="r">walks your path</b> a breath behind you. Keep moving, and never turn back into it.',
  mill: 'Toothed millstones <b class="r">roll and bounce</b> off the walls. The line ahead of each shows where it goes next.',
  faults: 'Cracks race across the floor; when they are complete, <b class="r">magma bursts</b> out of them. Step off the crack.',
  hymn: 'Notes ride a staff across the arena in chords. <b>Stand in a line or space</b> the chord leaves free.',
  mirrors: 'A beam bounces between mirrors. Its path is <b>traced first</b>, then it burns. Step off the line.',
  graves: 'Tombstones <b class="r">burst from the floor</b>, then fall over the way their shadow points.',
  wisps: 'Wisps circle you, then <b class="r">dash through where you stand</b>, one by one. At the end they all come at once.',
  brambles: 'Shoots mark the paths of thorned vines; then the vines <b class="r">burst along them</b> and stay a moment.',
  axe: 'Two great axes swing through the arena at once, each in a <b>marked band</b>. Stand in the band that stays dark.',
};
const omClock = (o) => { if (typeof keepClock === 'function') keepClock(o, 'draw'); };
const omHit = (inside) => (inside && H.inv <= 0 ? strike() : false);
const ease3 = (k) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
const omRnd = () => Math.random();
// a glowing stroke: a wide soft line in a colour, a narrow bright core over it
function omGlowLine(c, pts, w, col, core, a = 1) {
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round'; c.lineCap = 'round';
  c.globalAlpha = a * .45; c.strokeStyle = col; c.lineWidth = w * 2.4; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
  c.globalAlpha = a; c.strokeStyle = core; c.lineWidth = w; c.stroke(); c.restore();
}
const polyDist = (pts, x, y) => { let m = 1e9; for (let i = 1; i < pts.length; i++) m = Math.min(m, segPointDist(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], x, y)); return m; };

// ================================================================ 1 · PENITENT FLAGSTONES
// The floor becomes a grid of stones (4×4, 5×5 later). Each beat a pattern of them glows, a sigil burns into them,
// and they erupt in fire as the next pattern begins to glow. Every pattern leaves stones next to each safe one safe
// in the next, so there is always one step to take.
OMEN.flags = {
  pats(N) {
    const P = {}, all = [], mid = (N - 1) / 2;
    const def = (k, f) => { P[k] = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) P[k].push(!!f(i, j)); };
    def('chkA', (i, j) => (i + j) % 2 === 0); def('chkB', (i, j) => (i + j) % 2 === 1);
    def('ring', (i, j) => i === 0 || j === 0 || i === N - 1 || j === N - 1); def('core', (i, j) => !(i === 0 || j === 0 || i === N - 1 || j === N - 1));
    def('rowA', (i) => i % 2 === 0); def('rowB', (i) => i % 2 === 1); def('colA', (i, j) => j % 2 === 0); def('colB', (i, j) => j % 2 === 1);
    def('diag', (i, j) => Math.abs(i - j) <= (N > 4 ? 1 : 0) || i + j === N - 1);
    return { P, all, mid };
  },
  spawn(d) {
    const N = d < 4.6 ? 4 : 5, warn = twarn(N > 4 ? .95 : 1.05), n = d < 3.4 ? 5 : d < 5 ? 6 : 8;
    const seqs = N > 4 ? [['chkA', 'chkB', 'ring', 'core', 'rowA', 'rowB', 'chkA', 'chkB'], ['core', 'ring', 'colA', 'colB', 'chkB', 'chkA', 'rowB', 'rowA']]
      : [['chkA', 'chkB', 'ring', 'core', 'rowA', 'rowB', 'chkB', 'chkA'], ['ring', 'core', 'colB', 'colA', 'chkA', 'chkB', 'ring', 'core']];
    const seq = pick(seqs).slice(0, n), sp = warn * .92 + .14, beats = seq.map((p, i) => ({ p, t0: .4 + i * sp })); // v41: +.14 s to step across
    if (d >= 5.2) beats.push({ p: 'aim', t0: .4 + n * sp }); // last: the stones of your own row and column
    return newHaz('flags', beats[beats.length - 1].t0 + warn + .7, { N, warnT: warn, beats, pats: this.pats(N).P });
  },
  cells(z, b) {
    if (b.cells) return b.cells;
    if (b.p === 'aim') { const s = 100 / z.N, ci = clamp(Math.floor(H.y / s), 0, z.N - 1), cj = clamp(Math.floor(H.x / s), 0, z.N - 1); b.cells = []; for (let i = 0; i < z.N; i++) for (let j = 0; j < z.N; j++) b.cells.push(i === ci || j === cj); }
    else b.cells = z.pats[b.p];
    return b.cells;
  },
  upd(z) {
    const s = 100 / z.N, hr = hitR();
    for (const b of z.beats) {
      if (z.t < b.t0) continue;
      const cells = this.cells(z, b), k = z.t - b.t0 - z.warnT;
      if (k >= 0 && !b.fired) { b.fired = true; Snd.fx('fire-boom', .42, 1.15); G.shake = Math.max(G.shake, .4); }
      if (k < .04 || k > .36) continue;
      const i = Math.floor(H.y / s), j = Math.floor(H.x / s);
      for (let ii = Math.max(0, i - 1); ii <= Math.min(z.N - 1, i + 1); ii++) for (let jj = Math.max(0, j - 1); jj <= Math.min(z.N - 1, j + 1); jj++) {
        if (!cells[ii * z.N + jj]) continue;
        const x0 = jj * s + .3, y0 = ii * s + .3, x1 = (jj + 1) * s - .3, y1 = (ii + 1) * s - .3; // the pillar fills its stone up to the joint
        if (H.x > x0 - hr * .6 && H.x < x1 + hr * .6 && H.y > y0 - hr * .6 && H.y < y1 + hr * .6) { if (omHit(true)) return true; }
      }
    }
    return false;
  },
  draw(c, z, a) {
    const N = z.N, s = 100 / N, ent = clamp(z.t / .35, 0, 1), t = G.time;
    c.save(); c.globalAlpha = a;
    // the flagstones: worn joints, a little relief on each stone
    c.globalAlpha = a * ent * .9;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x0 = j * s, y0 = i * s, g = c.createLinearGradient(x0, y0, x0 + s, y0 + s);
      g.addColorStop(0, 'rgba(120,104,84,.13)'); g.addColorStop(1, 'rgba(0,0,0,.22)'); c.fillStyle = g; c.fillRect(x0 + .5, y0 + .5, s - 1, s - 1);
      c.strokeStyle = 'rgba(12,9,7,.85)'; c.lineWidth = .9; c.strokeRect(x0 + .45, y0 + .45, s - .9, s - .9);
      c.strokeStyle = 'rgba(200,180,140,.1)'; c.lineWidth = .3; c.beginPath(); c.moveTo(x0 + 1.2, y0 + s - 1.2); c.lineTo(x0 + 1.2, y0 + 1.2); c.lineTo(x0 + s - 1.2, y0 + 1.2); c.stroke();
    }
    c.globalAlpha = a;
    for (const b of z.beats) {
      if (z.t < b.t0) continue;
      const k = (z.t - b.t0) / z.warnT, f = z.t - b.t0 - z.warnT; if (f > .9) continue;
      const cells = this.cells(z, b);
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        if (!cells[i * N + j]) continue;
        const x0 = j * s, y0 = i * s, cx = x0 + s / 2, cy = y0 + s / 2;
        if (f < 0) { // it heats: red seeps in from the joints, a sigil burns itself into the stone
          const q = clamp(k, 0, 1);
          teleFill(c, q); c.fillRect(x0 + 1, y0 + 1, s - 2, s - 2);
          const g = c.createRadialGradient(cx, cy, s * .1, cx, cy, s * .7); g.addColorStop(0, 'rgba(255,90,40,0)'); g.addColorStop(1, `rgba(255,90,40,${(.12 + .3 * q).toFixed(3)})`); c.fillStyle = g; c.fillRect(x0 + 1, y0 + 1, s - 2, s - 2);
          c.strokeStyle = `rgba(255,${Math.round(150 + 80 * q)},${Math.round(90 + 60 * q)},${(.35 + .55 * q).toFixed(3)})`; c.lineWidth = .5;
          const r = s * .27; c.beginPath(); c.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * q); c.stroke();
          if (q > .35) { const l = (q - .35) / .65 * r * .8; c.beginPath(); c.moveTo(cx, cy - l); c.lineTo(cx, cy + l); c.moveTo(cx - l * .7, cy); c.lineTo(cx + l * .7, cy); c.stroke(); }
          teleLine(c, q); c.strokeRect(x0 + 1, y0 + 1, s - 2, s - 2);
        } else if (f < .4) { // the pillar of fire
          const hot = 1 - clamp((f - .05) / .35, 0, 1) * .5, fl = .88 + .12 * Math.sin(t * 40 + i * 3 + j);
          c.save(); c.globalCompositeOperation = 'lighter';
          c.drawImage(glowSprite('255,140,50', .55 * hot), cx - s * .9, cy - s * .9, s * 1.8, s * 1.8);
          const g = c.createLinearGradient(0, y0, 0, y0 + s); g.addColorStop(0, `rgba(255,240,200,${(.9 * hot).toFixed(3)})`); g.addColorStop(.6, `rgba(255,150,60,${(.85 * hot).toFixed(3)})`); g.addColorStop(1, `rgba(200,40,10,${(.7 * hot).toFixed(3)})`);
          c.fillStyle = g; c.fillRect(x0 + .3, y0 + .3, s - .6, s - .6);
          c.fillStyle = `rgba(255,250,235,${(.8 * hot).toFixed(3)})`; // tongues of flame licking up out of the stone
          for (let q = 0; q < 5; q++) { const fx = x0 + s * (.15 + q * .175), h = s * (.35 + .25 * Math.sin(t * 22 + q * 2.1 + j)) * fl; c.beginPath(); c.moveTo(fx - s * .06, y0 + s * .75); c.quadraticCurveTo(fx, y0 + s * .75 - h * 1.4, fx + s * .06, y0 + s * .75); c.fill(); }
          c.restore();
        } else { // scorched, smoking
          const q = clamp((f - .4) / .5, 0, 1); c.fillStyle = `rgba(10,6,4,${(.45 * (1 - q)).toFixed(3)})`; c.fillRect(x0 + 1, y0 + 1, s - 2, s - 2);
          c.fillStyle = `rgba(120,110,100,${(.25 * (1 - q)).toFixed(3)})`; for (let w = 0; w < 3; w++) { c.beginPath(); c.arc(cx + Math.sin(w * 2 + t) * s * .2, cy - q * s * .5 - w * 2, 1.4 + q * 2, 0, TAU); c.fill(); }
        }
      }
    }
    c.restore();
  },
};

// ================================================================ 2 · PURSUING SHADE
// A pool of ink opens where you stand; a breath later your own shade climbs out of it and walks exactly where you
// walked, the delay shrinking as it goes. From d 4 it drips ink that bubbles, then burns a moment, on your old path.
OMEN.echo = {
  spawn(d) {
    const dur = d < 4 ? 6.2 : d < 6 ? 7.4 : 8.6, n = d < 5.4 ? 1 : 2;
    return newHaz('echo', dur, { path: [{ t: 0, x: H.x, y: H.y }], D0: clamp(1.9 - (d - 2) * .08, 1.35, 1.9), D1: clamp(1.15 - (d - 2) * .06, .78, 1.15), n, drips: [], dripIv: d >= 4 ? clamp(1 - (d - 4) * .08, .65, 1) : 0, dripT: 1.4, x0: H.x, y0: H.y });
  },
  delay(z, i) { const k = clamp(z.t / z.life, 0, 1); return lerp(z.D0, z.D1, k) + i * 1.05; },
  pos(z, i) {
    const tt = z.t - this.delay(z, i); if (tt < 0) return null;
    const P = z.path; let lo = 0, hi = P.length - 1; if (tt <= P[0].t) return P[0];
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m].t <= tt) lo = m; else hi = m; }
    const A = P[lo], B = P[hi], q = B.t > A.t ? clamp((tt - A.t) / (B.t - A.t), 0, 1) : 0; return { x: lerp(A.x, B.x, q), y: lerp(A.y, B.y, q) };
  },
  upd(z, h) {
    const L = z.path[z.path.length - 1]; if (z.t - L.t > .03 || Math.hypot(H.x - L.x, H.y - L.y) > .4) z.path.push({ t: z.t, x: H.x, y: H.y });
    if (z.path.length > 900) z.path.splice(0, 200);
    const hr = hitR();
    for (let i = 0; i < z.n; i++) { const p = this.pos(z, i); if (!p) continue; if (z.t > z.life - .35) continue; // it sinks back at the end
      if (Math.hypot(p.x - H.x, p.y - H.y) < 2.3 + hr * .55 && omHit(true)) return true;
      if (z.dripIv && i === 0) { z.dripT -= h; if (z.dripT <= 0) { z.dripT = z.dripIv; z.drips.push({ x: p.x, y: p.y, t0: z.t }); Snd.squish(); } } }
    for (const q of z.drips) { const k = z.t - q.t0; if (k > .6 && k < 1.3 && Math.hypot(q.x - H.x, q.y - H.y) < 3.2 + hr * .4 && omHit(true)) return true; }
    return false;
  },
  draw(c, z, a) {
    const t = G.time;
    c.save(); c.globalAlpha = a;
    // the pool it rises from
    const pk = clamp(z.t / z.D0, 0, 1), pf = z.t > z.D0 ? clamp(1 - (z.t - z.D0) / .6, 0, 1) : 1;
    if (pf > 0) { c.fillStyle = `rgba(8,4,10,${(.75 * pf).toFixed(3)})`; c.beginPath(); c.ellipse(z.x0, z.y0, 3 + 4 * pk, (3 + 4 * pk) * .55, 0, 0, TAU); c.fill(); teleLine(c, pk); c.lineWidth = .4; c.beginPath(); c.ellipse(z.x0, z.y0, 3 + 4 * pk, (3 + 4 * pk) * .55, 0, 0, TAU); c.stroke(); }
    // ink drips on your old path: they bubble, then burn violet for a moment
    for (const q of z.drips) { const k = z.t - q.t0; if (k > 1.6) continue;
      if (k < .6) { c.fillStyle = `rgba(40,10,50,${(.3 + .5 * k / .6).toFixed(3)})`; c.beginPath(); c.arc(q.x, q.y, 1.5 + 1.7 * k / .6, 0, TAU); c.fill(); teleLine(c, k / .6); c.beginPath(); c.arc(q.x, q.y, 3.2, 0, TAU); c.stroke(); }
      else if (k < 1.3) { c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(glowSprite('170,60,220', .5), q.x - 6, q.y - 6, 12, 12); c.restore(); c.fillStyle = '#1a0820'; c.beginPath(); c.arc(q.x, q.y, 3.2, 0, TAU); c.fill(); c.strokeStyle = '#c070ff'; c.lineWidth = .45; c.stroke(); }
      else { c.fillStyle = `rgba(30,10,40,${(.5 * (1.6 - k) / .3).toFixed(3)})`; c.beginPath(); c.arc(q.x, q.y, 3, 0, TAU); c.fill(); } }
    for (let i = 0; i < z.n; i++) {
      const p = this.pos(z, i); if (!p) continue;
      // the footsteps it is about to take: your own trail, darkening toward it
      const D = this.delay(z, i), P = z.path; c.fillStyle = 'rgba(30,8,40,.55)';
      for (let m = P.length - 1, last = null; m >= 0; m--) { const q = P[m]; if (q.t < z.t - D) break; if (last && Math.hypot(q.x - last.x, q.y - last.y) < 3.2) continue; last = q; const age = (z.t - q.t) / D; c.globalAlpha = a * (.15 + .5 * age); c.beginPath(); c.ellipse(q.x, q.y + 1.2, .9, .55, 0, 0, TAU); c.fill(); }
      c.globalAlpha = a * (z.t > z.life - .35 ? clamp((z.life - z.t) / .35, 0, 1) : clamp((z.t - D) / .3, 0, 1));
      // the shade: your own soul, black, with burning eyes, smoke curling off it
      const hh = 13.8, sil = typeof ggSilhouette === 'function' ? ggSilhouette(settings.skin, Math.floor(t * 5) % 4) : null;
      c.save(); c.globalCompositeOperation = 'source-over';
      c.drawImage(glowSprite('120,40,170', .45), p.x - 7, p.y - 9, 14, 16);
      if (sil) { const w = hh * sil.width / sil.height; c.drawImage(sil, p.x - w / 2, p.y - hh * .55, w, hh); }
      else { c.fillStyle = '#05030a'; c.beginPath(); c.arc(p.x, p.y - 4.6, 2.6, 0, TAU); c.fill(); c.fillRect(p.x - 1.6, p.y - 2.4, 3.2, 7); }
      c.fillStyle = '#ff3a4a'; c.fillRect(p.x - 1.15, p.y - 5.4, .7, .7); c.fillRect(p.x + .45, p.y - 5.4, .7, .7);
      c.fillStyle = 'rgba(40,20,60,.35)'; for (let w = 0; w < 4; w++) { const q = (t * .9 + w / 4) % 1; c.beginPath(); c.arc(p.x + Math.sin(w * 2.3 + t * 2) * 2, p.y - 6 - q * 6, .8 + q * 1.6, 0, TAU); c.fill(); }
      c.restore();
    }
    c.restore();
  },
};

// ================================================================ 3 · MILLSTONE
// A toothed millstone rolls in from a wall (its entry flashes red and its first run is drawn), then runs straight and
// bounces off the walls. The run ahead of it, to the next wall and one bounce beyond, is always drawn on the floor.
OMEN.mill = {
  R: 6.6,
  spawn(d) {
    const n = d < 3.6 ? 2 : 3, sp = Math.min((34 + 5 * d) * (R.speedK || 1), 78), dur = d < 3.6 ? 5.6 : d < 5.5 ? 6.6 : 7.4, ss = [];
    for (let i = 0; i < n; i++) {
      const side = randi(0, 3), q = rand(22, 78), e = [[q, -8], [108, q], [q, 108], [-8, q]][side];
      const tx = clamp(H.x + rand(-14, 14), 12, 88), ty = clamp(H.y + rand(-14, 14), 12, 88), ang = Math.atan2(ty - e[1], tx - e[0]);
      ss.push({ x: e[0], y: e[1], vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, t0: .2 + i * 1.15, warn: twarn(1.15), rot: rand(0, TAU), on: false, in: false });
    }
    return newHaz('mill', dur, { ss, sp });
  },
  path(s, len = 170) { // where it will roll: to the next wall and on after the bounce
    const r = this.R, pts = [[s.x, s.y]]; let x = s.x, y = s.y, vx = s.vx, vy = s.vy, left = len, inside = s.in, bounces = 0;
    for (let b = 0; b < 8 && left > 0 && bounces < 2; b++) {
      let tt = 1e9;
      if (inside || (x > r && x < 100 - r && y > r && y < 100 - r)) { inside = true;
        if (vx > 0) tt = Math.min(tt, (100 - r - x) / vx); if (vx < 0) tt = Math.min(tt, (r - x) / vx);
        if (vy > 0) tt = Math.min(tt, (100 - r - y) / vy); if (vy < 0) tt = Math.min(tt, (r - y) / vy);
      } else tt = 12 / Math.hypot(vx, vy);
      const sp = Math.hypot(vx, vy), step = Math.min(tt, left / sp); x += vx * step; y += vy * step; left -= sp * step; pts.push([x, y]);
      if (inside && step === tt) { bounces++; if (x <= r + .01 || x >= 100 - r - .01) vx = -vx; if (y <= r + .01 || y >= 100 - r - .01) vy = -vy; }
    }
    return pts;
  },
  upd(z, h) {
    const r = this.R, hr = hitR();
    for (const s of z.ss) {
      if (z.t < s.t0 + s.warn) continue;
      if (!s.on) { s.on = true; Snd.rumble(.6); }
      if (z.t > z.life - .45) { s.x += s.vx * h; s.y += s.vy * h; continue; } // at the end it rolls out through the wall
      s.x += s.vx * h; s.y += s.vy * h; s.rot += Math.hypot(s.vx, s.vy) * h / r;
      if (!s.in && s.x > r && s.x < 100 - r && s.y > r && s.y < 100 - r) s.in = true;
      if (s.in) { let hit = false;
        if (s.x < r) { s.x = r; s.vx = Math.abs(s.vx); hit = true; } else if (s.x > 100 - r) { s.x = 100 - r; s.vx = -Math.abs(s.vx); hit = true; }
        if (s.y < r) { s.y = r; s.vy = Math.abs(s.vy); hit = true; } else if (s.y > 100 - r) { s.y = 100 - r; s.vy = -Math.abs(s.vy); hit = true; }
        if (hit) { Snd.fx('hit-hammer', .3, 1.4); G.shake = Math.max(G.shake, .3); burstParts(s.x - Math.sign(s.vx) * r * .7, s.y - Math.sign(s.vy) * r * .7, 7, '#ffd9a0', 26, .35); } }
      if (Math.hypot(s.x - H.x, s.y - H.y) < r + hr * .45 && omHit(true)) return true;
    }
    return false;
  },
  draw(c, z, a) {
    const r = this.R, t = G.time;
    c.save(); c.globalAlpha = a;
    for (const s of z.ss) {
      if (z.t < s.t0) continue;
      const k = clamp((z.t - s.t0) / s.warn, 0, 1);
      // the run ahead of it, dashed, red near the stone and fading after the bounce
      const P = this.path(s, s.on ? 150 : 120);
      c.save(); c.setLineDash([2.2, 1.8]); c.lineDashOffset = -t * 18;
      for (let i = 1; i < P.length; i++) { const q = i === 1 ? 1 : .45; c.strokeStyle = `rgba(255,120,80,${((s.on ? .5 : .25 + .45 * k) * q).toFixed(3)})`; c.lineWidth = i === 1 ? .7 : .45; c.beginPath(); c.moveTo(P[i - 1][0], P[i - 1][1]); c.lineTo(P[i][0], P[i][1]); c.stroke(); }
      c.restore();
      if (!s.on) { // its entry on the wall: a widening red notch
        const ex = clamp(s.x, 0, 100), ey = clamp(s.y, 0, 100); teleFill(c, k); c.beginPath(); c.arc(ex, ey, r * (.6 + .5 * k), 0, TAU); c.fill(); teleLine(c, k); c.stroke();
        countArc(c, ex, ey, r * 1.35, k, a); continue; }
      // the stone: a dark disc, furrows cut from the eye to the rim, iron teeth around it, sparks where it grinds
      c.save(); c.translate(s.x, s.y);
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(1, 1.4, r, r * .92, 0, 0, TAU); c.fill();
      c.rotate(s.rot);
      c.fillStyle = '#6e6a62'; c.beginPath(); for (let i = 0; i < 24; i++) { const an = i / 24 * TAU, rr = i % 2 ? r : r + .75; c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } c.closePath(); c.fill(); c.strokeStyle = '#1a1816'; c.lineWidth = .35; c.stroke();
      const g = c.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r * .95); g.addColorStop(0, '#a8a296'); g.addColorStop(.6, '#6a655c'); g.addColorStop(1, '#3a3630'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * .9, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(20,18,16,.6)'; c.lineWidth = .3; for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; c.beginPath(); c.moveTo(Math.cos(an) * r * .3, Math.sin(an) * r * .3); c.lineTo(Math.cos(an + .35) * r * .88, Math.sin(an + .35) * r * .88); c.stroke(); }
      c.strokeStyle = 'rgba(230,220,200,.18)'; c.beginPath(); c.arc(0, 0, r * .6, 0, TAU); c.stroke();
      c.fillStyle = '#1a1612'; c.beginPath(); c.arc(0, 0, r * .22, 0, TAU); c.fill(); c.strokeStyle = '#8a7a60'; c.lineWidth = .4; c.stroke();
      c.restore();
      c.save(); c.globalCompositeOperation = 'lighter'; const sp = Math.hypot(s.vx, s.vy), bx = s.x - s.vx / sp * r * .8, by = s.y - s.vy / sp * r * .8;
      c.fillStyle = 'rgba(255,200,120,.6)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(bx + Math.sin(t * 40 + i * 2) * 1.2, by + Math.cos(t * 37 + i) * 1.2, .35, 0, TAU); c.fill(); } c.restore();
    }
    c.restore();
  },
};

// ================================================================ 4 · FAULT LINES
// A crack starts at a wall and races across the floor toward where you stand (it wanders a little, and from d 4.2
// it forks once). When it has crossed the floor, magma bursts out along its whole length for a moment.
OMEN.faults = {
  spawn(d) {
    const warn = twarn(1.1), beat = warn * .64 + .22, n = d < 3.4 ? 5 : d < 5 ? 6 : 7, vol = [];
    for (let i = 0; i < n; i++) vol.push({ t0: .35 + i * beat, m: d >= 4.4 && i % 2 === 1 ? 2 : 1, fork: d >= 4.2 && i % 2 === 1 });
    return newHaz('faults', vol[n - 1].t0 + warn + .9, { vol, warnT: warn });
  },
  crack(x0, y0, ang) { // a jagged line across the floor: short legs that wander around the heading
    const pts = [[x0, y0]]; let x = x0, y = y0, a = ang;
    for (let i = 0; i < 40; i++) { a = ang + rand(-.42, .42); const L = rand(5, 8.5); x += Math.cos(a) * L; y += Math.sin(a) * L; pts.push([x, y]); if (x < -4 || x > 104 || y < -4 || y > 104) break; }
    return pts;
  },
  aim(z, v) {
    v.lines = [];
    for (let m = 0; m < v.m; m++) {
      const e = edgePoint(0), tx = m ? clamp(H.x + rand(-20, 20), 8, 92) : H.x, ty = m ? clamp(H.y + rand(-20, 20), 8, 92) : H.y;
      const ang = Math.atan2(ty - e.my, tx - e.mx), pts = this.crack(e.mx, e.my, ang); v.lines.push(pts);
      if (v.fork) { const at = Math.floor(pts.length * .45), p = pts[at]; v.lines.push(this.crack(p[0], p[1], ang + (Math.random() < .5 ? .9 : -.9)).slice(0, 7)); }
    }
    v.len = v.lines.map((pts) => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; });
    Snd.fx('hit-crush', .3, 1.5);
  },
  upd(z) {
    const hr = hitR();
    for (const v of z.vol) {
      if (z.t < v.t0) continue;
      if (!v.lines) this.aim(z, v);
      const k = z.t - v.t0 - z.warnT;
      if (k >= 0 && !v.fired) { v.fired = true; Snd.fx('fire-boom', .5, .8); G.shake = Math.max(G.shake, .55); }
      if (k > .04 && k < .36) for (const pts of v.lines) if (polyDist(pts, H.x, H.y) < 2.4 + hr * .45 && omHit(true)) return true;
    }
    return false;
  },
  draw(c, z, a) {
    const t = G.time;
    c.save(); c.globalAlpha = a; c.lineJoin = 'round'; c.lineCap = 'round';
    for (const v of z.vol) {
      if (!v.lines) continue;
      const k = clamp((z.t - v.t0) / z.warnT, 0, 1), f = z.t - v.t0 - z.warnT; if (f > 1) continue;
      v.lines.forEach((pts, li) => {
        const L = v.len[li], show = f < 0 ? ease3(k / .8) * L : L; // the crack races ahead, done a little before it bursts
        const part = [pts[0]]; let acc = 0;
        for (let i = 1; i < pts.length && acc < show; i++) { const sl = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + sl <= show) part.push(pts[i]); else { const q = (show - acc) / sl; part.push([lerp(pts[i - 1][0], pts[i][0], q), lerp(pts[i - 1][1], pts[i][1], q)]); } acc += sl; }
        if (f < 0) { // the opening crack: a dark split with heat glowing in its depth, and the band that will burn
          c.strokeStyle = `rgba(170,24,18,${(.08 + .22 * k).toFixed(3)})`; c.lineWidth = 4.8; c.beginPath(); part.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
          c.strokeStyle = '#0c0806'; c.lineWidth = 1.1; c.stroke();
          omGlowLine(c, part, .35, 'rgba(255,90,30,1)', `rgba(255,${Math.round(150 + 90 * k)},90,1)`, .4 + .5 * k);
          const tip = part[part.length - 1]; if (k < .8) { c.fillStyle = 'rgba(255,220,170,.8)'; c.beginPath(); c.arc(tip[0], tip[1], .7, 0, TAU); c.fill(); }
        } else { // magma bursts out along it, then the crack cools to a dull red seam
          const hot = f < .4 ? 1 - f / .4 * .4 : clamp(1 - (f - .4) / .6, 0, 1) * .6;
          omGlowLine(c, pts, f < .4 ? 3.6 : 1.4, 'rgba(255,110,30,1)', f < .4 ? 'rgba(255,244,210,1)' : 'rgba(255,140,60,1)', hot);
          if (f < .4) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,190,110,.75)';
            for (let i = 1; i < pts.length; i += 2) { const p = pts[i], up = ((t * 2.4 + i * .37) % 1); c.beginPath(); c.arc(p[0] + Math.sin(i * 3.1) * 1.4, p[1] - up * 7, .45 * (1 - up) + .15, 0, TAU); c.fill(); } c.restore(); }
        }
      });
    }
    c.restore();
  },
};

// ================================================================ 5 · FUNERAL HYMN
// A staff of seven lines fills the arena. Chords arrive from one side: their notes show first as hollow heads at the
// edge, then slide across on their lines (and, later, in the spaces between). A chord always leaves at least two
// neighbouring places free, and you see the free ones before it starts to move.
OMEN.hymn = {
  L: 7,
  spawn(d) {
    const warn = twarn(1), sp = Math.min((80 + 9 * d) * (R.speedK || 1), 200), n = d < 3.4 ? 7 : d < 5 ? 8 : 10, beat = clamp(.85 - (d - 2) * .06, .5, .85), ch = []; // v48: quicker still
    const G2 = 100 / (this.L + 1), slots = []; for (let i = 0; i < this.L; i++) { slots.push((i + 1) * G2); if (d >= 3.6 && i < this.L - 1) slots.push((i + 1.5) * G2); }
    if (d >= 3.6) { slots.unshift(G2 * .5); slots.push(100 - G2 * .5); } // v48: the spaces above and below the staff too (the walls were always safe)
    let free = Math.floor(slots.length / 2);
    for (let i = 0; i < n; i++) {
      free = clamp(free + randi(-2, 2), 0, slots.length - 2); // the free places wander, but never far from the last ones
      const notes = []; slots.forEach((y, si) => { if (si < free || si > free + 1) if (Math.random() < (d < 3 ? .7 : .85)) notes.push({ y, sp: Math.abs((y / G2) % 1 - .5) < .01, edge: si === 0 || si === slots.length - 1 }); });
      if (!notes.length) notes.push({ y: slots[(free + 3) % slots.length] });
      ch.push({ t0: .4 + i * beat, dir: d >= 4.4 && i % 2 ? -1 : 1, notes, x: null });
    }
    return newHaz('hymn', ch[n - 1].t0 + warn + 120 / sp + .3, { ch, sp, warnT: warn, G2 });
  },
  upd(z, h) {
    const hr = hitR();
    for (const q of z.ch) {
      if (z.t < q.t0) continue;
      if (q.x == null) { q.x = q.dir > 0 ? 104 : -4; }
      const k = z.t - q.t0 - z.warnT; if (k < 0) continue;
      if (!q.go) { q.go = true; q.notes.forEach((n, i) => setTimeout(() => Snd.note(Math.round(n.y / 7) + i), i * 18)); }
      q.x -= q.dir * z.sp * h;
      if (Math.abs(q.x - H.x) < 4) for (const n of q.notes) { const dy = n.edge ? (n.y < 50 ? Math.max(0, H.y - n.y) : Math.max(0, n.y - H.y)) : n.y - H.y; if (Math.hypot(q.x - H.x, dy) < 2.5 + hr * .5 && omHit(true)) return true; }
    }
    return false;
  },
  draw(c, z, a) {
    const L = this.L, G2 = z.G2, ent = clamp(z.t / .4, 0, 1);
    c.save(); c.globalAlpha = a * ent;
    // the staff, drawn in old ink, with a bar line at each side and a clef at the left
    c.strokeStyle = 'rgba(232,220,196,.32)'; c.lineWidth = .32;
    for (let i = 1; i <= L; i++) { c.beginPath(); c.moveTo(0, i * G2); c.lineTo(100, i * G2); c.stroke(); }
    c.lineWidth = .5; c.beginPath(); c.moveTo(1, G2); c.lineTo(1, L * G2); c.moveTo(99, G2); c.lineTo(99, L * G2); c.stroke();
    c.font = `${G2 * 3.2}px serif`; c.fillStyle = 'rgba(232,220,196,.18)'; c.textBaseline = 'middle'; c.fillText('\u{1D11E}', 2.5, 50);
    c.globalAlpha = a;
    for (const q of z.ch) {
      if (z.t < q.t0 || q.x == null) continue;
      const k = clamp((z.t - q.t0) / z.warnT, 0, 1);
      if (!q.go) { // the coming chord: hollow heads at the edge, the free places glowing faintly
        for (const n of q.notes) { const ex = q.dir > 0 ? 96 : 4; teleLine(c, k); c.beginPath(); c.ellipse(ex, n.y, 2.4, 1.8, -.4, 0, TAU); c.stroke();
          teleFill(c, k); c.fillRect(q.dir > 0 ? 100 - 30 * k : 0, n.y - 1.2, 30 * k, 2.4); }
        continue; }
      if (q.x < -10 || q.x > 110) continue;
      // the bar line that carries the chord, then the notes: heads, stems and a beam
      c.strokeStyle = 'rgba(255,220,180,.35)'; c.lineWidth = .4; c.beginPath(); c.moveTo(q.x + 4 * q.dir, G2 * .6); c.lineTo(q.x + 4 * q.dir, G2 * (L + .4)); c.stroke();
      const ys = q.notes.map((n) => n.y), top = Math.min(...ys), bot = Math.max(...ys);
      c.strokeStyle = '#efe4cc'; c.lineWidth = .45; c.beginPath(); c.moveTo(q.x + 2.1, bot); c.lineTo(q.x + 2.1, top - 9); c.stroke();
      c.fillStyle = '#efe4cc'; c.fillRect(q.x + 2.1, top - 9, 5, 1.1);
      for (const n of q.notes) {
        c.save(); c.translate(q.x, n.y); c.rotate(-.4);
        c.drawImage(glowSprite(n.sp ? '255,90,70' : '255,220,170', .35), -5, -5, 10, 10);
        c.fillStyle = n.sp ? '#c8302a' : '#14100c'; c.beginPath(); c.ellipse(0, 0, 2.5, 1.85, 0, 0, TAU); c.fill();
        c.strokeStyle = n.sp ? '#ffb0a0' : '#efe4cc'; c.lineWidth = .45; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-.8, -.5, .8, .45, 0, 0, TAU); c.fill();
        c.restore();
      }
    }
    c.restore();
  },
};

// ================================================================ 6 · MIRROR HALL
// Mirrors stand in the arena. Each volley one of them turns so that a beam from a wall bounces off it straight
// through where you stand, then on to the next mirror or the wall. The path is traced first, then it burns.
OMEN.mirrors = {
  HL: 6.5,
  spawn(d) {
    const m = d < 4.6 ? 4 : 5, ms = [];
    for (let tries = 0; ms.length < m && tries < 200; tries++) {
      const x = rand(16, 84), y = rand(16, 84);
      if (Math.hypot(x - H.x, y - H.y) < 16 || ms.some((q) => Math.hypot(q.x - x, q.y - y) < 24)) continue;
      ms.push({ x, y, th: rand(0, Math.PI), th0: 0, t1: -9 });
    }
    for (const q of ms) q.th0 = q.th;
    // v39: the volleys overlap (the next path is traced while the last one still burns) and later ones come in pairs
    const warn = twarn(1.05), n = d < 4.6 ? 6 : 7, vol = [];
    for (let i = 0; i < n; i++) { const t0 = .6 + i * warn * .72; vol.push({ t0 }); if (d >= 4.3 && i % 2 === 1) vol.push({ t0, twin: true }); }
    return newHaz('mirrors', vol[vol.length - 1].t0 + warn + .8, { ms, vol, warnT: warn });
  },
  trace(z, sx, sy, ux, uy) { // follow the ray: reflect off mirror segments, end at the wall
    const pts = [[sx, sy]]; let x = sx, y = sy, last = null;
    for (let b = 0; b < 6; b++) {
      let best = null, bt = 1e9;
      for (const q of z.ms) { if (q === last) continue;
        const ex = Math.cos(q.th) * this.HL, ey = Math.sin(q.th) * this.HL, ax = q.x - ex, ay = q.y - ey, bx = q.x + ex, by = q.y + ey;
        const den = ux * (by - ay) - uy * (bx - ax); if (Math.abs(den) < 1e-6) continue;
        const tt = ((ax - x) * (by - ay) - (ay - y) * (bx - ax)) / den, s = ((ax - x) * uy - (ay - y) * ux) / den;
        if (tt > .01 && s >= 0 && s <= 1 && tt < bt) { bt = tt; best = q; } }
      let tw = 1e9; if (ux > 0) tw = Math.min(tw, (100 - x) / ux); if (ux < 0) tw = Math.min(tw, -x / ux); if (uy > 0) tw = Math.min(tw, (100 - y) / uy); if (uy < 0) tw = Math.min(tw, -y / uy);
      if (!best || bt > tw) { pts.push([x + ux * tw, y + uy * tw]); break; }
      x += ux * bt; y += uy * bt; pts.push([x, y]); last = best;
      const nx = -Math.sin(best.th), ny = Math.cos(best.th), dd = ux * nx + uy * ny; ux -= 2 * dd * nx; uy -= 2 * dd * ny;
    }
    return pts;
  },
  aim(z, v) {
    const busy = new Set(z.vol.filter((o) => o !== v && o.M && z.t < o.t0 + z.warnT + .45).map((o) => o.M)); // a mirror still in use keeps its angle
    let cand = z.ms.filter((q) => !busy.has(q) && Math.hypot(q.x - H.x, q.y - H.y) > 10); if (!cand.length) cand = z.ms.filter((q) => !busy.has(q));
    const M = pick(cand.length ? cand : z.ms);
    const S = pick([[rand(10, 90), 0], [100, rand(10, 90)], [rand(10, 90), 100], [0, rand(10, 90)]]);
    let ux = M.x - S[0], uy = M.y - S[1], l = Math.hypot(ux, uy); ux /= l; uy /= l;
    let vx = H.x - M.x, vy = H.y - M.y; l = Math.hypot(vx, vy) || 1; vx /= l; vy /= l;
    const nx = vx - ux, ny = vy - uy; l = Math.hypot(nx, ny);
    M.th0 = this.mth(M, z.t); M.t1 = z.t; if (l > 1e-3) M.th = Math.atan2(ny, nx) + Math.PI / 2; // the mirror turns so the beam bounces through you
    v.src = S; v.M = M; v.u = [ux, uy]; v.pts = null; Snd.fx('open', .25, 1.6);
  },
  mth(q, t) { const k = ease3((t - q.t1) / .35); let dth = (q.th - q.th0) % Math.PI; if (dth > Math.PI / 2) dth -= Math.PI; if (dth < -Math.PI / 2) dth += Math.PI; return q.th0 + dth * k; },
  path(z, v) { // the path follows the mirrors as they finish turning, then holds
    if (!v.pts || z.t - v.M.t1 < .4) { const keep = z.ms.map((q) => q.th); z.ms.forEach((q) => { q.th = this.mth(q, Math.max(z.t, q.t1 + .36)); }); v.pts = this.trace(z, v.src[0], v.src[1], v.u[0], v.u[1]); z.ms.forEach((q, i) => { q.th = keep[i]; }); }
    return v.pts;
  },
  upd(z) {
    const hr = hitR();
    for (const v of z.vol) {
      if (z.t < v.t0) continue;
      if (!v.src) this.aim(z, v);
      const pts = this.path(z, v), k = z.t - v.t0 - z.warnT;
      if (k >= 0 && !v.fired) { v.fired = true; Snd.zap(); G.shake = Math.max(G.shake, .4); }
      if (k > .04 && k < .36 && polyDist(pts, H.x, H.y) < 1.5 + hr * .5 && omHit(true)) return true;
    }
    return false;
  },
  draw(c, z, a) {
    const t = G.time, ent = clamp(z.t / .5, 0, 1);
    c.save(); c.globalAlpha = a;
    for (const v of z.vol) {
      if (!v.src) continue;
      const P = this.path(z, v), k = clamp((z.t - v.t0) / z.warnT, 0, 1), f = z.t - v.t0 - z.warnT; if (f > .7) continue;
      if (f < 0) { // the trace: a spark runs the path, then the whole of it glows red
        const q = clamp((k - .3) / .45, 0, 1), seg = []; let L = 0; for (let i = 1; i < P.length; i++) { const sl = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(sl); L += sl; }
        const show = L * q, part = [P[0]]; let acc = 0;
        for (let i = 1; i < P.length && acc < show; i++) { const sl = seg[i - 1]; if (acc + sl <= show) part.push(P[i]); else { const p = (show - acc) / sl; part.push([lerp(P[i - 1][0], P[i][0], p), lerp(P[i - 1][1], P[i][1], p)]); } acc += sl; }
        if (part.length > 1) { c.strokeStyle = `rgba(170,24,18,${(.1 + .25 * k).toFixed(3)})`; c.lineWidth = 3.6; c.lineJoin = 'round'; c.beginPath(); part.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
          teleLine(c, k); c.setLineDash([1.6, 1.2]); c.stroke(); c.setLineDash([]);
          const tip = part[part.length - 1]; if (q < 1) { c.fillStyle = '#fff1dc'; c.beginPath(); c.arc(tip[0], tip[1], .9, 0, TAU); c.fill(); } }
        countArc(c, v.src[0], v.src[1], 3.2, k, a);
      } else { // the beam, white at its heart, flaring where it bounces
        const fade = f < .36 ? 1 : clamp(1 - (f - .36) / .34, 0, 1);
        omGlowLine(c, P, 2.2 * (f < .06 ? f / .06 : 1), 'rgba(255,210,140,1)', 'rgba(255,252,240,1)', fade);
        c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 1; i < P.length - 1; i++) c.drawImage(glowSprite('255,230,180', .7 * fade), P[i][0] - 5, P[i][1] - 5, 10, 10); c.restore();
      }
    }
    // the mirrors: silvered glass in a gilt frame, turning to their next angle
    for (const q of z.ms) {
      const th = this.mth(q, z.t); c.save(); c.translate(q.x, q.y); c.rotate(th); c.globalAlpha = a * ent;
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-this.HL + .6, -.2, this.HL * 2, 2.2);
      c.fillStyle = '#6a4a1c'; c.fillRect(-this.HL - .7, -1.3, this.HL * 2 + 1.4, 2.6);
      const g = c.createLinearGradient(0, -1, 0, 1); g.addColorStop(0, '#f4fbff'); g.addColorStop(.45, '#9fb4c8'); g.addColorStop(1, '#4a5a6a'); c.fillStyle = g; c.fillRect(-this.HL, -.8, this.HL * 2, 1.6);
      c.strokeStyle = '#e8c870'; c.lineWidth = .3; c.strokeRect(-this.HL - .7, -1.3, this.HL * 2 + 1.4, 2.6);
      c.fillStyle = 'rgba(255,255,255,.7)'; const sh = ((t * .5 + q.x * .03) % 1) * this.HL * 2 - this.HL; c.fillRect(sh, -.7, 1.2, 1.4);
      c.fillStyle = '#e8c870'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * (this.HL + .7), 0, .7, 0, TAU); c.fill(); }
      c.restore();
    }
    c.restore();
  },
};

// ================================================================ 7 · TOPPLING GRAVES
// A crack opens in the floor, a tombstone bursts out of it, its shadow shows where it will fall, and it falls.
// The first stone of every volley rises beside you and falls toward you.
OMEN.graves = {
  LEN: 24, HW: 4.6,
  spawn(d) {
    const wr = twarn(.85), wf = twarn(1), n = d < 3.4 ? 5 : 6, m = d < 3.6 ? 2 : 3, beat = (wr + wf) * .62 + .1, vol = [];
    for (let i = 0; i < n; i++) vol.push({ t0: .35 + i * beat, m, st: null });
    return newHaz('graves', vol[n - 1].t0 + wr + .12 + wf + 1.1, { vol, wr, wf });
  },
  aim(z, v) {
    v.st = [];
    for (let i = 0; i < v.m; i++) {
      let px, py, ang;
      if (i === 0) { const r0 = rand(0, TAU); px = clamp(H.x + Math.cos(r0) * 15, 8, 92); py = clamp(H.y + Math.sin(r0) * 15, 8, 92); ang = Math.atan2(H.y - py, H.x - px); }
      else { let tries = 0; do { px = rand(10, 90); py = rand(10, 90); tries++; } while (tries < 30 && (Math.hypot(px - H.x, py - H.y) < 12 || v.st.some((s) => Math.hypot(s.x - px, s.y - py) < 16))); ang = rand(0, TAU); }
      v.st.push({ x: px, y: py, ang });
    }
    Snd.fx('hit-crush', .25, 1.3);
  },
  upd(z) {
    const hr = hitR(), L = this.LEN, W2 = this.HW;
    for (const v of z.vol) {
      if (z.t < v.t0) continue;
      if (!v.st) this.aim(z, v);
      const k = z.t - v.t0;
      if (k >= z.wr && !v.rose) { v.rose = true; Snd.fx('hit-crush2', .5, 1.1); G.shake = Math.max(G.shake, .35); for (const s of v.st) burstParts(s.x, s.y, 8, '#8a7a60', 22, .45); }
      const kf = k - z.wr - .12 - z.wf;
      if (kf >= 0 && !v.fell) { v.fell = true; Snd.fx('hit-hammer', .6, .7); G.shake = Math.max(G.shake, .6); }
      for (const s of v.st) {
        if (k >= z.wr && k < z.wr + .16 && Math.hypot(H.x - s.x, H.y - s.y) < 4.2 + hr * .4 && omHit(true)) return true;
        if (kf > .02 && kf < .24) { const dx = H.x - s.x, dy = H.y - s.y, al = dx * Math.cos(s.ang) + dy * Math.sin(s.ang), ac = -dx * Math.sin(s.ang) + dy * Math.cos(s.ang), reach = L * ease3(kf / .16);
          if (al > -2 - hr * .3 && al < reach + hr * .4 && Math.abs(ac) < W2 + hr * .45 && omHit(true)) return true; }
      }
    }
    return false;
  },
  slab(c, len, w) { // a fallen tombstone, its face up: worn stone, an engraved cross and lines, moss at its foot
    const g = c.createLinearGradient(0, -w, 0, w); g.addColorStop(0, '#a49c8c'); g.addColorStop(.5, '#7a7366'); g.addColorStop(1, '#4a453c');
    c.fillStyle = g; c.beginPath(); c.moveTo(0, -w); c.lineTo(Math.max(0, len - w), -w); c.arc(Math.max(0, len - w), 0, w, -Math.PI / 2, Math.PI / 2); c.lineTo(0, w); c.closePath(); c.fill();
    c.strokeStyle = '#1e1a16'; c.lineWidth = .4; c.stroke();
    c.strokeStyle = 'rgba(30,24,18,.75)'; c.lineWidth = .55; c.beginPath(); c.moveTo(len * .72, -w * .55); c.lineTo(len * .72, w * .55); c.moveTo(len * .62, 0); c.lineTo(len * .82, 0); c.stroke();
    c.lineWidth = .3; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(len * .2, -w * .45 + i * w * .45); c.lineTo(len * .48, -w * .45 + i * w * .45); } c.stroke();
    c.fillStyle = 'rgba(80,100,60,.6)'; c.beginPath(); c.ellipse(1.2, w * .4, 2, 1.2, 0, 0, TAU); c.fill();
  },
  draw(c, z, a) {
    const L = this.LEN, W2 = this.HW, t = G.time;
    c.save(); c.globalAlpha = a;
    for (const v of z.vol) {
      if (!v.st) continue;
      const k = z.t - v.t0, kf = k - z.wr - .12 - z.wf; if (kf > 1) continue;
      for (const s of v.st) {
        c.save(); c.translate(s.x, s.y);
        if (k < z.wr) { // the floor cracks where it will burst out
          const q = k / z.wr; teleFill(c, q); c.beginPath(); c.arc(0, 0, 4.2, 0, TAU); c.fill(); teleLine(c, q); c.stroke();
          c.strokeStyle = 'rgba(20,14,10,.9)'; c.lineWidth = .4; c.beginPath(); for (let i = 0; i < 6; i++) { const an = i * 1.05 + s.ang; c.moveTo(0, 0); c.lineTo(Math.cos(an) * 4.2 * q, Math.sin(an) * 4.2 * q); } c.stroke();
        } else if (kf < 0) { // it stands; its shadow grows over the ground it will fall on
          const q = clamp((k - z.wr - .12) / z.wf, 0, 1);
          c.save(); c.rotate(s.ang); teleFill(c, q); c.fillRect(-1.5, -W2, L + 1.5, W2 * 2); hatch(c, -1.5, -W2, L + 1.5, W2 * 2, .25 + .4 * q); teleLine(c, q); c.strokeRect(-1.5, -W2, L + 1.5, W2 * 2);
          c.fillStyle = `rgba(255,190,150,${(.3 + .5 * q).toFixed(3)})`; for (let x = 6; x < L; x += 7) { c.beginPath(); c.moveTo(x, -1.6); c.lineTo(x + 2.2, 0); c.lineTo(x, 1.6); c.fill(); } c.restore();
          const rise = clamp((k - z.wr) / .14, 0, 1), sway = Math.sin(t * 9) * .05 * q;
          c.rotate(sway); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(.8, .6, 4.6, 1.6, 0, 0, TAU); c.fill();
          const hgt = 11 * rise, g = c.createLinearGradient(-4, 0, 4, 0); g.addColorStop(0, '#b0a898'); g.addColorStop(.6, '#7e776a'); g.addColorStop(1, '#4a453c');
          c.fillStyle = g; c.beginPath(); c.moveTo(-3.6, 0); c.lineTo(-3.6, Math.min(0, -hgt + 3.6)); c.arc(0, Math.min(0, -hgt + 3.6), 3.6, Math.PI, 0); c.lineTo(3.6, 0); c.closePath(); c.fill(); c.strokeStyle = '#1e1a16'; c.lineWidth = .35; c.stroke();
          if (rise > .6) { c.strokeStyle = 'rgba(30,24,18,.8)'; c.lineWidth = .55; c.beginPath(); c.moveTo(0, -hgt + 2.4); c.lineTo(0, -hgt + 7); c.moveTo(-1.6, -hgt + 4); c.lineTo(1.6, -hgt + 4); c.stroke(); }
        } else { // it falls, then lies there, cracking apart into dust
          c.rotate(s.ang); const reach = ease3(kf / .16), out = clamp((kf - .45) / .55, 0, 1);
          c.globalAlpha = a * (1 - out);
          if (kf < .24) { c.fillStyle = 'rgba(255,220,190,.3)'; c.fillRect(-1.5, -W2, L * reach + 1.5, W2 * 2); }
          this.slab(c, Math.max(4, L * reach), W2 * .92);
          if (kf > .16) { c.fillStyle = `rgba(150,140,120,${(.45 * (1 - out)).toFixed(3)})`; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(L * (i / 6) + 2, (i % 2 ? -1 : 1) * (W2 + out * 3), 1 + out * 2.4, 0, TAU); c.fill(); } }
        }
        c.restore();
      }
    }
    c.restore();
  },
};

// ================================================================ 8 · WISP CIRCLE
// Wisps gather in a ring around you and follow you. One by one each flares, aims a line at you (it follows you,
// then locks), and dashes through. At the end they all flare together and rush the middle of their ring.
OMEN.wisps = {
  RO: 25,
  spawn(d) {
    const n = d < 3.6 ? 4 : d < 5.2 ? 5 : 6, beat = clamp(1.02 - (d - 2) * .06, .62, 1.02), lock = twarn(.9), sp = Math.min((105 + 10 * d) * (R.speedK || 1), 175), ws = [];
    for (let i = 0; i < n; i++) ws.push({ i, an: i / n * TAU, st: 'orbit', t0: 0, x: 0, y: 0, back: 0 });
    const dashes = []; let tt = 1.1; for (let i = 0; i < n + Math.floor(n / 2); i++) { dashes.push({ w: (i * 2 + Math.floor(i / n)) % n, t: tt }); tt += beat; }
    const fin = d >= 3.4 ? tt + .3 : null;
    return newHaz('wisps', (fin || tt) + lock + 1.2, { ws, dashes, lock, sp, cx: H.x, cy: H.y, spin: .75, fin, n });
  },
  orbitPos(z, w) { const an = w.an + z.t * z.spin; return [z.cx + Math.cos(an) * this.RO, z.cy + Math.sin(an) * this.RO * .9]; },
  upd(z, h) {
    const hr = hitR(), f = Math.min(1, h * 1.4); z.cx += (H.x - z.cx) * f; z.cy += (H.y - z.cy) * f;
    for (const q of z.dashes) { if (q.go || z.t < q.t) continue; const w = z.ws[q.w]; if (w.st !== 'orbit' || w.back > z.t) { q.t += .15; continue; } q.go = true; w.st = 'aim'; w.t0 = z.t; Snd.zapcharge(); }
    if (z.fin && z.t >= z.fin && !z.finGo) { z.finGo = true; z.fx = H.x; z.fy = H.y; for (const w of z.ws) if (w.st === 'orbit' && w.back <= z.t) { w.st = 'aim'; w.t0 = z.t; w.fin = true; } Snd.charge(z.lock); }
    for (const w of z.ws) {
      if (w.st === 'orbit') { [w.x, w.y] = this.orbitPos(z, w); }
      else if (w.st === 'aim') { // it follows you while it aims, then holds still where it locked
        const tx = w.fin ? z.fx : H.x, ty = w.fin ? z.fy : H.y;
        if (z.t - w.t0 < z.lock * .7) { [w.x, w.y] = this.orbitPos(z, w); w.a = Math.atan2(ty - w.y, tx - w.x); }
        if (z.t - w.t0 >= z.lock) { w.st = 'dash'; w.dl = 0; Snd.fx('bowshot', .3, 1.3); }
      } else if (w.st === 'dash') {
        w.x += Math.cos(w.a) * z.sp * h; w.y += Math.sin(w.a) * z.sp * h; w.dl += z.sp * h;
        if (w.dl > this.RO * 2.2 || w.x < -6 || w.x > 106 || w.y < -6 || w.y > 106) { w.st = 'orbit'; w.back = z.t + .9; w.fin = false; }
      }
      const live = clamp(z.t / .7, 0, 1) > .5 && w.back <= z.t;
      if (live && z.t < z.life - .3 && Math.hypot(w.x - H.x, w.y - H.y) < 2.1 + hr * .5 && omHit(true)) return true;
    }
    return false;
  },
  draw(c, z, a) {
    const t = G.time;
    c.save(); c.globalAlpha = a;
    c.strokeStyle = 'rgba(150,200,255,.16)'; c.lineWidth = .3; c.setLineDash([1, 2]); c.beginPath(); c.ellipse(z.cx, z.cy, this.RO, this.RO * .9, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    if (z.finGo) { const q = clamp((z.t - z.fin) / z.lock, 0, 1); if (q < 1) { teleFill(c, q); c.beginPath(); c.arc(z.fx, z.fy, 6, 0, TAU); c.fill(); teleLine(c, q); c.stroke(); } }
    for (const w of z.ws) {
      const back = w.back > z.t ? 0 : w.back > z.t - .4 ? (z.t - w.back) / .4 : 1, al = clamp(z.t / .7, 0, 1) * (w.back > 0 ? back : 1); if (al <= 0) continue;
      if (w.st === 'aim' && w.a != null) { const q = clamp((z.t - w.t0) / z.lock, 0, 1), lock = q >= .7 || w.fin;
        c.strokeStyle = lock ? `rgba(255,110,80,${(.4 + .5 * q).toFixed(3)})` : `rgba(170,210,255,${(.2 + .3 * q).toFixed(3)})`; c.lineWidth = lock ? .7 : .4; if (!lock) c.setLineDash([1.4, 1.4]);
        c.beginPath(); c.moveTo(w.x, w.y); c.lineTo(w.x + Math.cos(w.a) * this.RO * 2.2, w.y + Math.sin(w.a) * this.RO * 2.2); c.stroke(); c.setLineDash([]); }
      if (w.st === 'dash') { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 1; i <= 4; i++) { c.fillStyle = `rgba(150,200,255,${(.22 / i).toFixed(3)})`; c.beginPath(); c.arc(w.x - Math.cos(w.a) * i * 2.2, w.y - Math.sin(w.a) * i * 2.2, Math.max(.4, 2 - i * .3), 0, TAU); c.fill(); } c.restore(); }
      // the wisp: a pale blue flame, a white core, two dark eyes
      const fl = Math.sin(t * 17 + w.i * 2), hot = w.st !== 'orbit' ? 1.25 : 1;
      c.save(); c.translate(w.x, w.y); c.globalAlpha = a * al;
      c.drawImage(glowSprite('140,190,255', .5 * hot), -6, -6, 12, 12);
      c.fillStyle = '#9fc8ff'; c.beginPath(); c.moveTo(0, -4.2 - fl * .5); c.quadraticCurveTo(2.5, -1.2, 1.9, 1); c.arc(0, 1, 1.9, 0, Math.PI); c.quadraticCurveTo(-2.5, -1.2, 0, -4.2 - fl * .5); c.fill();
      c.fillStyle = '#f2f8ff'; c.beginPath(); c.ellipse(0, .7, 1.05, 1.3, 0, 0, TAU); c.fill();
      c.fillStyle = '#16243a'; c.fillRect(-.75, .2, .45, .55); c.fillRect(.3, .2, .45, .55);
      c.restore();
    }
    c.restore();
  },
};

// ================================================================ 9 · BRAMBLE GROWTH
// Shoots sprout along a curving path from wall to wall; then the vine bursts along it, thorns and all, stands for a
// moment and withers. One vine of every wave grows through where you stand.
OMEN.brambles = {
  spawn(d) {
    const warn = twarn(1.1), m = d < 4 ? 3 : 4, n = d < 5 ? 5 : 6, stand = .95, beat = warn * .62 + .5, wv = [];
    for (let i = 0; i < n; i++) wv.push({ t0: .35 + i * beat, m });
    return newHaz('brambles', wv[n - 1].t0 + warn + stand + .75, { wv, warnT: warn, stand });
  },
  curve(A, B, C) { const pts = []; for (let i = 0; i <= 26; i++) { const t = i / 26, u = 1 - t; pts.push([u * u * A[0] + 2 * u * t * C[0] + t * t * B[0], u * u * A[1] + 2 * u * t * C[1] + t * t * B[1]]); } return pts; },
  aim(z, v) {
    v.vines = [];
    for (let i = 0; i < v.m; i++) {
      const hor = Math.random() < .5, q1 = rand(5, 95), q2 = rand(5, 95), A = hor ? [-2, q1] : [q1, -2], B = hor ? [102, q2] : [q2, 102];
      const P = i === 0 ? [H.x, H.y] : [rand(20, 80), rand(20, 80)], C = [2 * P[0] - (A[0] + B[0]) / 2, 2 * P[1] - (A[1] + B[1]) / 2];
      v.vines.push(Math.random() < .5 ? this.curve(A, B, C) : this.curve(B, A, C));
    }
    Snd.fx('fog', .25, 1.6);
  },
  grown(pts, k) { const n = Math.max(1, Math.floor((pts.length - 1) * clamp(k, 0, 1))); return pts.slice(0, n + 1); },
  upd(z) {
    const hr = hitR();
    for (const v of z.wv) {
      if (z.t < v.t0) continue;
      if (!v.vines) this.aim(z, v);
      const k = z.t - v.t0 - z.warnT;
      if (k >= 0 && !v.fired) { v.fired = true; Snd.fx('hit-slash2', .45, .8); G.shake = Math.max(G.shake, .35); }
      if (k > .02 && k < z.stand) for (const pts of v.vines) if (polyDist(this.grown(pts, k / .18), H.x, H.y) < 1.7 + hr * .45 && omHit(true)) return true;
    }
    return false;
  },
  vine(c, pts, wither, a) { // the vine: dark stem, a lighter ridge, thorns on alternate sides, leaves and a red bloom or two
    const col = wither > 0 ? `rgb(${Math.round(lerp(46, 92, wither))},${Math.round(lerp(78, 62, wither))},${Math.round(lerp(34, 38, wither))})` : '#2e4e22';
    c.save(); c.globalAlpha = a; c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3.4 * (1 - wither * .4); c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0] + .6, p[1] + .8) : c.moveTo(p[0] + .6, p[1] + .8))); c.stroke();
    c.strokeStyle = col; c.lineWidth = 2.6 * (1 - wither * .4); c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
    c.strokeStyle = wither > 0 ? 'rgba(160,130,80,.5)' : 'rgba(120,170,80,.55)'; c.lineWidth = .6; c.stroke();
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i], q = pts[i - 1], an = Math.atan2(p[1] - q[1], p[0] - q[0]), sd = i % 2 ? 1 : -1, nx = -Math.sin(an) * sd, ny = Math.cos(an) * sd;
      c.fillStyle = wither > 0 ? '#5a4a2a' : '#c8c0a0'; c.beginPath(); c.moveTo(p[0] + nx * 1.1, p[1] + ny * 1.1); c.lineTo(p[0] + nx * 2.8 + Math.cos(an) * .9, p[1] + ny * 2.8 + Math.sin(an) * .9); c.lineTo(p[0] + nx * 1.1 + Math.cos(an) * 1.4, p[1] + ny * 1.1 + Math.sin(an) * 1.4); c.fill();
      if (i % 4 === 2) { c.fillStyle = wither > 0 ? 'rgba(110,90,50,.8)' : '#4a7a32'; c.beginPath(); c.ellipse(p[0] - nx * 2.4, p[1] - ny * 2.4, 1.9, .9, an + sd * .7, 0, TAU); c.fill(); }
      if (i % 9 === 5 && !wither) { c.fillStyle = '#b01a24'; c.beginPath(); c.arc(p[0] - nx * 1.2, p[1] - ny * 1.2, .95, 0, TAU); c.fill(); c.fillStyle = '#ff6a6a'; c.beginPath(); c.arc(p[0] - nx * 1.4, p[1] - ny * 1.4, .35, 0, TAU); c.fill(); }
    }
    c.restore();
  },
  draw(c, z, a) {
    c.save(); c.globalAlpha = a;
    for (const v of z.wv) {
      if (!v.vines) continue;
      const k = clamp((z.t - v.t0) / z.warnT, 0, 1), f = z.t - v.t0 - z.warnT; if (f > z.stand + .7) continue;
      for (const pts of v.vines) {
        if (f < 0) { // the path: a faint red band, and shoots springing up along it from the wall onward
          c.strokeStyle = `rgba(170,24,18,${(.08 + .24 * k).toFixed(3)})`; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
          teleLine(c, k); c.lineWidth = .35; c.setLineDash([1.2, 1.6]); c.stroke(); c.setLineDash([]);
          const upto = Math.floor(pts.length * ease3(k / .85));
          for (let i = 1; i < upto; i += 2) { const p = pts[i], g = clamp((k * pts.length - i) / 6, 0, 1); c.strokeStyle = '#4a7a32'; c.lineWidth = .45; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + Math.sin(i) * 1.2 * g, p[1] - 2.2 * g); c.stroke(); c.fillStyle = '#6a9a40'; c.beginPath(); c.ellipse(p[0] + Math.sin(i) * 1.2 * g, p[1] - 2.2 * g, .7 * g + .01, .4 * g + .01, .6, 0, TAU); c.fill(); }
        } else {
          const gr = this.grown(pts, f / .18), wither = f > z.stand ? clamp((f - z.stand) / .7, 0, 1) : 0;
          if (f < .2) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,220,180,.35)'; c.lineWidth = 5; c.beginPath(); gr.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.restore(); }
          this.vine(c, gr, wither, 1 - wither * .9);
        }
      }
    }
    c.restore();
  },
};

// ================================================================ 10 · HEADSMAN'S AXE
// A great axe hangs from above the arena. Each swing cuts a curved band (high, middle or low) from one side to the
// other: the band glows first, with arrows the way it will swing. Last, from d 3.6, it chops straight down a column.
OMEN.axe = {
  PX: 50, PY: -48, BANDS: [[54, 80], [82, 108], [110, 136]], A0: Math.PI / 2 - 1.08, A1: Math.PI / 2 + 1.08, SW: .34, // v57: the swing takes .34 s (was .55)
  spawn(d) {
    const warn = twarn(1.05), n = d < 3.4 ? 4 : d < 5 ? 5 : 6, step = warn * .42 + this.SW + .32, sw = []; // v57: faster (step was warn * .6 + SW + .55)
    let free = randi(0, 2);
    for (let i = 0; i < n; i++) { if (i) free = (free + 1 + randi(0, 1)) % 3; const dir = i % 2 ? -1 : 1; // v42: two axes at once; the free band moves each time
      for (let b = 0, m = 0; b < 3; b++) if (b !== free) { sw.push({ t0: .45 + i * step, band: b, dir: m ? -dir : dir }); m++; } }
    const chop = null; // v42: no falling chop at the end
    return newHaz('axe', (chop ? chop.t0 : sw[sw.length - 1].t0) + warn + this.SW + 1, { sw, chop, warnT: warn });
  },
  ang(s, k) { const q = clamp(k / this.SW, 0, 1), e = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; return s.dir > 0 ? lerp(this.A0, this.A1, e) : lerp(this.A1, this.A0, e); },
  upd(z) {
    const hr = hitR(), dx = H.x - this.PX, dy = H.y - this.PY, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
    for (const s of z.sw) {
      const k = z.t - s.t0 - z.warnT; if (k < 0) continue;
      if (!s.go) { s.go = true; Snd.fx('hit-slash', .55, .62); Snd.fx('fog', .3, .6); }
      if (k > this.SW) continue;
      const B = this.BANDS[s.band], a1 = this.ang(s, k), half = (3.8 + hr * .5) / r;
      if (r > B[0] - hr * .45 && r < B[1] + hr * .45 && Math.abs(th - a1) < half && omHit(true)) return true;
    }
    const C = z.chop;
    if (C && z.t >= C.t0) {
      if (C.x == null) { C.x = clamp(H.x, 8, 92); Snd.charge(z.warnT); }
      const k = z.t - C.t0 - z.warnT;
      if (k >= 0 && !C.go) { C.go = true; Snd.fx('hit-hammer', .8, .55); G.shake = Math.max(G.shake, 1); }
      const y = ease3(k / .18) * 108;
      if (k > 0 && k < .32 && Math.abs(H.x - C.x) < 6 + hr * .45 && H.y < y + hr && omHit(true)) return true;
    }
    return false;
  },
  head(c, len, thick) { // the axe head side-on: a broad crescent blade with a bright edge, notched, on an iron socket
    const g = c.createLinearGradient(0, -thick, 0, thick); g.addColorStop(0, '#d8dde2'); g.addColorStop(.5, '#8a9098'); g.addColorStop(1, '#3a3e44');
    c.fillStyle = g; c.beginPath(); c.moveTo(-len * .5, -thick * .55); c.quadraticCurveTo(0, -thick * 1.25, len * .5, -thick * .55); c.lineTo(len * .42, thick * .35); c.quadraticCurveTo(0, thick * .05, -len * .42, thick * .35); c.closePath(); c.fill();
    c.strokeStyle = '#14161a'; c.lineWidth = .4; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = .45; c.beginPath(); c.moveTo(-len * .48, -thick * .58); c.quadraticCurveTo(0, -thick * 1.22, len * .48, -thick * .58); c.stroke();
    c.fillStyle = '#14161a'; for (const nx of [-.22, .08, .3]) { c.beginPath(); c.moveTo(len * nx, -thick * .92); c.lineTo(len * nx + .9, -thick * .7); c.lineTo(len * nx - .5, -thick * .72); c.fill(); }
    c.fillStyle = '#3a3026'; c.fillRect(-2.2, -thick * .2, 4.4, thick * .9); c.strokeRect(-2.2, -thick * .2, 4.4, thick * .9);
  },
  draw(c, z, a) {
    const PX = this.PX, PY = this.PY;
    c.save(); c.globalAlpha = a;
    for (const s of z.sw) {
      if (z.t < s.t0) continue;
      const k = clamp((z.t - s.t0) / z.warnT, 0, 1), f = z.t - s.t0 - z.warnT; if (f > this.SW + .45) continue;
      const B = this.BANDS[s.band], rm = (B[0] + B[1]) / 2;
      if (f < 0) { // its band: a curved strip across the arena, with arrows the way it will swing
        teleFill(c, k); c.beginPath(); c.arc(PX, PY, B[1], this.A0, this.A1); c.arc(PX, PY, B[0], this.A1, this.A0, true); c.closePath(); c.fill();
        teleLine(c, k); c.stroke();
        c.fillStyle = `rgba(255,190,150,${(.3 + .5 * k).toFixed(3)})`;
        for (let i = 0; i < 7; i++) { const an = lerp(this.A0, this.A1, (i + .5) / 7 + (((G.time * 1.4) % 1) / 7) * s.dir * k), x = PX + Math.cos(an) * rm, y = PY + Math.sin(an) * rm;
          c.save(); c.translate(x, y); c.rotate(an + s.dir * Math.PI / 2); c.beginPath(); c.moveTo(1.8, 0); c.lineTo(-1, -1.4); c.lineTo(-1, 1.4); c.fill(); c.restore(); }
      }
      const an = f < 0 ? (s.dir > 0 ? this.A0 - .25 * (1 - k) : this.A1 + .25 * (1 - k)) : this.ang(s, Math.min(f, this.SW));
      if (f >= 0 && f <= this.SW) { // the smear of its swing
        const a0 = s.dir > 0 ? this.A0 : this.A1; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,230,200,.16)';
        c.beginPath(); c.arc(PX, PY, B[1], Math.min(a0, an), Math.max(a0, an)); c.arc(PX, PY, B[0], Math.max(a0, an), Math.min(a0, an), true); c.closePath(); c.fill(); c.restore(); }
      // the axe: a long haft with iron rings from above, the head across the band
      c.save(); c.translate(PX, PY); c.rotate(an - Math.PI / 2); c.globalAlpha = a * (f > this.SW ? clamp(1 - (f - this.SW) / .45, 0, 1) : 1);
      c.fillStyle = '#4a3424'; c.fillRect(-.9, 0, 1.8, B[0] + 2); c.fillStyle = '#7a7470'; for (let y = 20; y < B[0]; y += 14) c.fillRect(-1.1, y, 2.2, 1);
      c.translate(0, rm); c.rotate(s.dir > 0 ? -Math.PI / 2 : Math.PI / 2); this.head(c, B[1] - B[0] + 2, 4.2);
      c.restore();
    }
    const C = z.chop;
    if (C && C.x != null) {
      const k = clamp((z.t - C.t0) / z.warnT, 0, 1), f = z.t - C.t0 - z.warnT;
      if (f < 0) { teleFill(c, k); c.fillRect(C.x - 6, 0, 12, 100); hatch(c, C.x - 6, 0, 12, 100, .3 + .4 * k); teleLine(c, k); c.strokeRect(C.x - 6, 0, 12, 100); }
      else if (f < 1) { const y = ease3(f / .18) * 108, out = clamp((f - .5) / .5, 0, 1);
        c.save(); c.globalAlpha = a * (1 - out); if (f < .32) { c.fillStyle = 'rgba(255,220,190,.35)'; c.fillRect(C.x - 6, 0, 12, y); }
        c.translate(C.x, Math.min(y, 100) - 8); c.rotate(Math.PI); this.head(c, 13, 4.4); c.fillStyle = '#4a3424'; c.fillRect(-.9, 6, 1.8, 104); c.restore(); }
    }
    c.restore();
  },
};

// ---------------------------------------------------------------- wiring: attacks of their own, and who knows them
Object.assign(ALL, OMEN);
for (const id in OMEN) {
  omClock(OMEN[id]);
  PAT[id] = { rite: true, omen: true, make(d) { let z = null; return { dur: 1, start() { z = OMEN[id].spawn(d); this.dur = z.life + .02; }, upd() {} }; } };
  PAT_NAME[id] = OMEN_NAME[id]; PAT_DESC[id] = OMEN_DESC[id];
}
// every foe knows two of them (always the same two, from its name), a king three, the horrors and the last king all ten
(() => {
  const ids = Object.keys(OMEN);
  ALL_PATTERNS.push(...ids);
  for (const id in BOSSES) {
    const B = BOSSES[id]; if (!B.pool) continue;
    let seed = [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % 2147483646 + 1;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const n = B.secret || B.king === KING_ATK.length - 1 ? ids.length : B.king != null ? 3 : 2;
    B.pool = (B.pool === ALL_PATTERNS ? B.pool.slice() : B.pool).filter((k) => !OMEN[k]).concat(ids.slice().sort(() => rnd() - .5).slice(0, n));
  }
})();

// ---------------------------------------------------------------- icons for the Info sheet, painted on canvas
function omIcon(c, id, S) {
  c.save(); c.translate(S / 2, S / 2); c.scale(S / 24, S / 24); c.lineJoin = 'round'; c.lineCap = 'round';
  const glow = (rgb, r, a2) => { const g = c.createRadialGradient(0, 0, 1, 0, 0, r); g.addColorStop(0, `rgba(${rgb},${a2})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(-12, -12, 24, 24); };
  switch (id) {
    case 'flags': glow('255,120,40', 12, .35);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const hot = (i + j) % 2 === 0; c.fillStyle = hot ? '#ff8a3a' : '#3a3228'; c.fillRect(-9 + j * 6.2, -9 + i * 6.2, 5.6, 5.6); if (hot) { c.fillStyle = '#fff0c0'; c.beginPath(); c.moveTo(-8 + j * 6.2, -3.6 + i * 6.2); c.quadraticCurveTo(-6.2 + j * 6.2, -9 + i * 6.2, -4.4 + j * 6.2, -3.6 + i * 6.2); c.fill(); } }
      break;
    case 'echo': glow('150,60,220', 11, .35); c.fillStyle = '#06040a'; c.beginPath(); c.arc(0, -4.5, 3.6, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-3, -1.5); c.lineTo(3, -1.5); c.lineTo(2.4, 8); c.lineTo(-2.4, 8); c.closePath(); c.fill();
      c.fillStyle = '#ff3a4a'; c.fillRect(-1.6, -5.4, 1, 1); c.fillRect(.6, -5.4, 1, 1); c.fillStyle = 'rgba(60,20,80,.8)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(-8 + i * 2.2, 9 - i * 2.4, .9, .55, 0, 0, TAU); c.fill(); }
      break;
    case 'mill': { c.fillStyle = '#6e6a62'; c.beginPath(); for (let i = 0; i < 24; i++) { const an = i / 24 * TAU, rr = i % 2 ? 9 : 10.2; c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } c.closePath(); c.fill();
      const g = c.createRadialGradient(-3, -3, 1, 0, 0, 9); g.addColorStop(0, '#b0aa9e'); g.addColorStop(1, '#4a453c'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 8.2, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(20,18,16,.6)'; c.lineWidth = .5; for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; c.beginPath(); c.moveTo(Math.cos(an) * 2.6, Math.sin(an) * 2.6); c.lineTo(Math.cos(an + .35) * 8, Math.sin(an + .35) * 8); c.stroke(); }
      c.fillStyle = '#1a1612'; c.beginPath(); c.arc(0, 0, 2, 0, TAU); c.fill(); break; }
    case 'faults': c.fillStyle = '#2a2220'; c.fillRect(-11, -11, 22, 22); { const pts = [[-11, -6], [-6, -4], [-3, 1], [2, 0], [5, 5], [11, 8]];
      omGlowLine(c, pts, 1.2, 'rgba(255,100,30,1)', 'rgba(255,230,170,1)', 1); c.strokeStyle = '#0c0806'; c.lineWidth = .5; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); } break;
    case 'hymn': c.strokeStyle = 'rgba(232,220,196,.6)'; c.lineWidth = .4; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(-11, i * 3.6); c.lineTo(11, i * 3.6); c.stroke(); }
      c.fillStyle = '#efe4cc'; for (const [x, y] of [[-5, 3.6], [-5, -3.6], [4, 0], [4, 7.2]]) { c.save(); c.translate(x, y); c.rotate(-.4); c.beginPath(); c.ellipse(0, 0, 2.1, 1.5, 0, 0, TAU); c.fill(); c.restore(); }
      c.fillRect(-3.2, -11, .6, 14.6); c.fillRect(5.8, -7, .6, 14.2); c.fillRect(-3.2, -11, 9.6, 1.2); break;
    case 'mirrors': omGlowLine(c, [[-11, 9], [-2, -2], [10, 4]], 1.4, 'rgba(255,200,120,1)', 'rgba(255,250,235,1)', 1);
      c.save(); c.translate(-2, -2); c.rotate(-.35); c.fillStyle = '#6a4a1c'; c.fillRect(-6, -1.2, 12, 2.4); const g = c.createLinearGradient(0, -1, 0, 1); g.addColorStop(0, '#f4fbff'); g.addColorStop(1, '#4a5a6a'); c.fillStyle = g; c.fillRect(-5.3, -.8, 10.6, 1.6); c.restore(); break;
    case 'graves': { const g = c.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, '#b0a898'); g.addColorStop(1, '#4a453c'); c.fillStyle = g; c.beginPath(); c.moveTo(-6, 10); c.lineTo(-6, -4); c.arc(0, -4, 6, Math.PI, 0); c.lineTo(6, 10); c.closePath(); c.fill(); c.strokeStyle = '#1e1a16'; c.lineWidth = .5; c.stroke();
      c.strokeStyle = 'rgba(30,24,18,.85)'; c.lineWidth = .9; c.beginPath(); c.moveTo(0, -6); c.lineTo(0, 3); c.moveTo(-3, -2.5); c.lineTo(3, -2.5); c.stroke(); c.fillStyle = 'rgba(80,100,60,.8)'; c.beginPath(); c.ellipse(-4, 9.5, 3, 1.4, 0, 0, TAU); c.fill(); break; }
    case 'wisps': glow('140,190,255', 12, .45); c.fillStyle = '#9fc8ff'; c.beginPath(); c.moveTo(0, -10); c.quadraticCurveTo(6, -3, 4.6, 2.4); c.arc(0, 2.4, 4.6, 0, Math.PI); c.quadraticCurveTo(-6, -3, 0, -10); c.fill();
      c.fillStyle = '#f2f8ff'; c.beginPath(); c.ellipse(0, 1.6, 2.6, 3.2, 0, 0, TAU); c.fill(); c.fillStyle = '#16243a'; c.fillRect(-1.8, .5, 1.1, 1.3); c.fillRect(.7, .5, 1.1, 1.3); break;
    case 'brambles': OMEN.brambles.vine(c, [[-11, 8], [-7, 4], [-3, 3], [0, -1], [3, -4], [7, -5], [11, -9]], 0, 1); break;
    case 'axe': c.save(); c.rotate(-.6); c.fillStyle = '#4a3424'; c.fillRect(-.9, -2, 1.8, 14); c.translate(0, -4); c.rotate(Math.PI); OMEN.axe.head(c, 16, 6); c.restore(); break;
  }
  c.restore();
}
// the Info sheet shows a painted icon for each of them (they have no picture file)
const _prepInfoO = prepInfo;
prepInfo = function () {
  _prepInfoO();
  modal.querySelectorAll('img').forEach((im) => { const m = /art\/pat\/(\w+)\.webp/.exec(im.getAttribute('src') || ''); if (!m || !OMEN[m[1]]) return;
    const cv2 = document.createElement('canvas'); cv2.className = 'om-ico'; cv2.width = 72; cv2.height = 72; im.replaceWith(cv2); const c = cv2.getContext('2d'); omIcon(c, m[1], 72); });
};
{ const st = document.createElement('style'); st.textContent = '.ic-list canvas.om-ico{width:36px;height:36px;flex-shrink:0;border-radius:6px;background:radial-gradient(circle,#2a221c,#0e0a08);box-shadow:inset 0 0 0 1px rgba(200,160,90,.25)}'; document.head.appendChild(st); }

// ---------------------------------------------------------------- German
if (typeof LANG !== 'undefined' && LANG === 'de') {
  Object.assign(PAT_NAME, { flags: 'Büßerplatten', echo: 'Verfolgender Schatten', mill: 'Mühlstein', faults: 'Bruchlinien', hymn: 'Trauerhymne', mirrors: 'Spiegelsaal', graves: 'Stürzende Gräber', wisps: 'Irrlichterkreis', brambles: 'Dornenranken', axe: 'Henkersaxt' });
  Object.assign(PAT_DESC, {
    flags: 'Der Boden wird zu Steinplatten. Die markierten Platten <b class="r">brechen in Flammen aus</b>, im Takt; tritt auf eine dunkle.',
    echo: 'Dein eigener Schatten steigt auf und <b class="r">geht deinen Weg</b>, einen Atemzug hinter dir. Bleib in Bewegung und kehr nie in ihn um.',
    mill: 'Gezahnte Mühlsteine <b class="r">rollen und prallen</b> von den Wänden ab. Die Linie vor jedem zeigt, wohin er als Nächstes rollt.',
    faults: 'Risse jagen über den Boden; sobald sie ganz sind, <b class="r">bricht Magma</b> aus ihnen hervor. Tritt vom Riss herunter.',
    hymn: 'Noten ziehen in Akkorden auf Notenlinien durch die Arena. <b>Stell dich auf eine Linie oder in einen Zwischenraum</b>, den der Akkord frei lässt.',
    mirrors: 'Ein Strahl prallt zwischen Spiegeln hin und her. Sein Weg wird <b>zuerst nachgezeichnet</b>, dann brennt er. Tritt von der Linie.',
    graves: 'Grabsteine <b class="r">brechen aus dem Boden</b>, dann kippen sie in die Richtung, in die ihr Schatten zeigt.',
    wisps: 'Irrlichter kreisen um dich, dann <b class="r">stoßen sie durch die Stelle, an der du stehst</b>, eines nach dem anderen. Am Ende alle zugleich.',
    brambles: 'Triebe zeigen die Wege dorniger Ranken; dann <b class="r">brechen die Ranken</b> an ihnen entlang hervor und bleiben einen Moment.',
    axe: 'Zwei riesige Äxte schwingen zugleich durch die Arena, jede in einem <b>markierten Band</b>. Stell dich in das Band, das dunkel bleibt.' });
}
