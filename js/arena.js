'use strict';
// =====================================================================
// HEART SOULS - the arena's set pieces (v16): painted obstacles and minions.
// One rule for every one of them: its exact danger area is shown first (a red mark that fills as the strike
// comes), it only hurts in the short moment it strikes, and there is always a place to stand.
// They live in W.haz like the older obstacles, so they never pile up with each other.
// =====================================================================

// ---------------------------------------------------------------- who appears where
// each chapter has its own minions and its own missiles
const MOB_KINDS = [['rope', 'worm'], ['worm', 'bell'], ['orb', 'bell'], ['hood', 'ink'], ['purse', 'hand'],
  ['hood', 'rope'], ['hand', 'orb'], ['bell', 'ink'], ['purse', 'worm'], ['ink', 'hood', 'hand']];
const PJ_KIND = ['knot', 'jade', 'sun', 'moth', 'plumb', 'jade', 'sun', 'swallow', 'plumb', 'quill'];
const MOBS = {
  rope: { name: 'Knot Hangman', side: true, desc: 'Throws a noose <b class="r">where you stand</b>. Leave the ring before it snaps shut.' },
  worm: { name: 'Banded Worm', side: true, desc: 'Bursts out of <b class="r">every wall</b> through where you stand, lane after lane, and stays in it a moment. It ends with <b class="r">two lanes crossing on you</b>.' },
  bell: { name: 'Bell Hermit', side: true, desc: 'Rings a wave across the arena. <b>Stand in the gap</b> the light shows.' },
  orb: { name: 'Orrery Mite', side: false, desc: 'Digs out of the floor and fires <b class="r">rings of sparks</b>. Stand between the rays.' },
  ink: { name: 'Inkling', side: false, desc: 'Dashes along a <b class="r">marked lane</b>, again and again.' },
  hood: { name: 'Wake Mourner', side: false, desc: 'Breathes <b class="r">violet fire</b> in a marked cone.' },
  hand: { name: 'Quarry Hand', side: false, desc: 'Its shadow follows you, <b class="r">turns red</b>, then the fist falls.' },
  purse: { name: 'Purse Strider', side: false, desc: 'Tosses <b class="r">heavy coins</b> on marked spots.' },
};
const mobsFor = (w) => MOB_KINDS[(w - 1) % MOB_KINDS.length];
const pjFor = (w) => PJ_KIND[(w - 1) % PJ_KIND.length];

// the obstacles: the older ones are retired, the Walls stay
Object.keys(HAZARDS).forEach((k) => { if (k !== 'gates') delete HAZARDS[k]; });
Object.assign(HAZARDS, {
  barrage: { name: 'Barrage', from: 0, desc: 'Missiles fly in <b class="r">marked lanes</b>, wave after wave. One lane always stays open.' },
  weights: { name: 'Falling Weights', from: 2, desc: 'Iron weights crash down on <b class="r">marked squares</b>. Step to an unmarked one.' },
  gates: Object.assign(HAZARDS.gates, { from: 6 }),
  spikes: { name: 'Spike Rams', from: 13, desc: 'The arena splits into lanes. A lane <b class="r">glows red</b>, then a spiked ram bursts across it. Each ram aims at the lane you stand in: step into another.' },
});
const HAZ_ICON = { gates: 'wall', barrage: 'i-barrage', weights: 'i-weight', spikes: 'i-spikes' };

// ---------------------------------------------------------------- shared helpers
const twarn = (k = 1) => clamp(k, 1, 1.5) * stats.warnMul * (R.debuff === 'quick' ? .85 : 1);
const hitR = () => HIT_R * stats.hitMul;
function strike() { hurt(); return G.phase !== 'play'; }
function sheet(c, src, n, f, cx, cy, h, o = {}) { // one frame of a sprite strip, centred (or anchored) at cx, cy
  const im = artImg(src); if (!imgOk(im)) return false;
  const fw = im.naturalWidth / n, fh = im.naturalHeight, w = (o.w || h * fw / fh);
  c.save(); c.translate(cx, cy); if (o.rot) c.rotate(o.rot); if (o.flip) c.scale(-1, 1); if (o.a != null) c.globalAlpha *= clamp(o.a, 0, 1);
  c.drawImage(im, Math.min(n - 1, Math.max(0, f | 0)) * fw, 0, fw, fh, -w * (o.ax != null ? o.ax : .5), -h * (o.ay != null ? o.ay : .5), w, h);
  c.restore(); return true;
}
// the warning mark: dark red, filling as the strike comes; white-hot when it lands
function teleFill(c, k, hot) { c.fillStyle = hot ? 'rgba(255,220,190,.55)' : `rgba(170,24,18,${(.1 + .3 * k).toFixed(3)})`; }
function teleLine(c, k, hot) { c.strokeStyle = hot ? '#fff1dc' : `rgba(255,${Math.round(110 - 60 * k)},${Math.round(80 - 50 * k)},${(.45 + .5 * k).toFixed(3)})`; c.lineWidth = .55; }
const sideRoom = () => Math.max(6, box.x / box.u - 1.2);
function newHaz(kind, life, o) { const z = Object.assign({ kind, st: 'warn', t: 0, warn: .01, life }, o); W.haz.push(z); return z; }

// ================================================================ OBSTACLES
const SET = {};
// ---- Barrage: waves of the chapter's missiles in lanes; one lane (two early on) stays open, never far from the last one
SET.barrage = {
  spawn(d) {
    const n = d < 3 ? 5 : d < 5 ? 6 : 7, warn = twarn(.95), sp = Math.min((100 + d * 8) * (R.speedK || 1), 240), step = Math.max(warn * .7, 110 / sp), L = 7, waves = []; // v48: quicker still, waves .7 s apart (one wave in the air at a time) // v42: a wave is gone before the next fires (two waves in the air could close every way out)
    let gap = clamp(Math.round(H.y / (100 / L) - .5), 0, L - 1), dir = Math.random() < .5 ? 0 : 1;
    for (let i = 0; i < n; i++) {
      if (i) gap = clamp(gap + pick([-2, -1, 1, 2]), 0, L - 1);
      const vert = d >= 3.4 && i % 2 === 1, g2 = d < 2.8 ? clamp(gap + (gap === L - 1 ? -1 : 1), 0, L - 1) : -1;
      waves.push({ t0: i * step, vert, dir: (dir + i) % 2, gap, g2, shot: false, pj: [] });
    }
    newHaz('barrage', n * step + warn + 100 / sp + .5, { waves, warnT: warn, sp, L, img: 'pj/' + pjFor(run.world) });
    Snd.fx('bowshot', .45, .8);
  },
  upd(z, h) {
    const hr = hitR(), lw = 100 / z.L;
    for (const w of z.waves) {
      const k = z.t - w.t0; if (k < 0) continue;
      if (!w.shot && k >= z.warnT) {
        w.shot = true; Snd.fx('bowshot', .55, rand(.9, 1.15));
        for (let i = 0; i < z.L; i++) if (i !== w.gap && i !== w.g2) w.pj.push({ lane: (i + .5) * lw, p: -8 - Math.abs(i - w.gap) * 1.2 });
      }
      for (const p of w.pj) {
        p.p += z.sp * h;
        const along = w.dir ? 100 - p.p : p.p, ax = w.vert ? p.lane : along, ay = w.vert ? along : p.lane;
        if (Math.abs((w.vert ? H.x : H.y) - p.lane) < 2.4 + hr * .45 && Math.abs((w.vert ? H.y : H.x) - (w.vert ? ay : ax)) < 3.4 + hr * .3) { if (strike()) return true; }
      }
    }
    return false;
  },
  draw(c, z, a) {
    const lw = 100 / z.L;
    for (const w of z.waves) {
      const k = (z.t - w.t0) / z.warnT; if (k < 0) continue;
      if (!w.shot) { // the lanes light up from the side they will come from
        for (let i = 0; i < z.L; i++) {
          if (i === w.gap || i === w.g2) continue;
          const q = (i + .5) * lw, fl = .6 + .4 * Math.sin(G.time * 20 + i);
          c.save(); c.globalAlpha = a * (.25 + .6 * k) * fl;
          const g = w.vert ? c.createLinearGradient(0, w.dir ? 100 : 0, 0, w.dir ? 0 : 100) : c.createLinearGradient(w.dir ? 100 : 0, 0, w.dir ? 0 : 100, 0);
          g.addColorStop(0, 'rgba(255,90,60,.55)'); g.addColorStop(1, 'rgba(255,90,60,0)');
          c.fillStyle = g; if (w.vert) c.fillRect(q - 2, 0, 4, 100); else c.fillRect(0, q - 2, 100, 4);
          c.restore();
          const e = w.dir ? 95 : 5; bangMark(c, w.vert ? q : e, w.vert ? e : q, k, a); // v41: a red "!" where each missile comes in
        }
        continue;
      }
      for (const p of w.pj) {
        const along = w.dir ? 100 - p.p : p.p, x = w.vert ? p.lane : along, y = w.vert ? along : p.lane;
        if (along < -12 || along > 112) continue;
        const rot = w.vert ? (w.dir ? -Math.PI / 2 : Math.PI / 2) : (w.dir ? Math.PI : 0);
        sheet(c, z.img, 1, 0, x, y, 6.2, { w: 11.5, rot, ax: .72, a });
      }
    }
  },
};
// ---- Falling Weights: a checkerboard of iron, then the other half; a free square is always next to you
SET.weights = {
  spawn(d) {
    const n = d < 3 ? 3 : d < 4.6 ? 4 : 5, warn = twarn(1), step = warn + .34, waves = []; // one wave lands before the next is marked
    let p = Math.random() < .5 ? 0 : 1;
    for (let i = 0; i < n; i++) {
      const cells = [];
      for (let cx = 0; cx < 4; cx++) for (let cy = 0; cy < 4; cy++) if ((cx + cy) % 2 === p) cells.push({ cx, cy, hit: false, dl: (cx + cy * .5) * .05 });
      waves.push({ t0: i * step, cells }); p = 1 - p;
    }
    newHaz('weights', (n - 1) * step + warn + .35 + 1.1, { waves, warnT: warn });
  },
  upd(z) {
    const hr = hitR();
    for (const w of z.waves) for (const ce of w.cells) {
      const k = z.t - w.t0 - ce.dl - z.warnT; if (k < 0) continue;
      if (!ce.hit) { ce.hit = true; Snd.fx('hit-crush', .32, rand(.75, .9)); G.shake = Math.max(G.shake, .35); burstParts(ce.cx * 25 + 12.5, ce.cy * 25 + 20, 6, '#6a5a48', 22, .4); }
      if (k < .2 && Math.abs(H.x - (ce.cx * 25 + 12.5)) <= 12.5 + hr * .15 && Math.abs(H.y - (ce.cy * 25 + 12.5)) <= 12.5 + hr * .15) { if (strike()) return true; }
    }
    return false;
  },
  draw(c, z, a) {
    for (const w of z.waves) for (const ce of w.cells) {
      const k = (z.t - w.t0 - ce.dl) / z.warnT; if (k < 0 || k > 1 + 1.1 / z.warnT) continue;
      const x = ce.cx * 25 + 12.5, y = ce.cy * 25 + 12.5, land = k >= 1, after = (k - 1) * z.warnT;
      c.save(); c.globalAlpha = a * (land ? clamp(1 - (after - .5) / .4, 0, 1) : 1);
      if (!land) { teleFill(c, k); c.fillRect(x - 12.5, y - 12.5, 25, 25); teleLine(c, k); c.strokeRect(x - 11.8, y - 11.8, 23.6, 23.6);
        const sh = .3 + .7 * k; c.fillStyle = `rgba(0,0,0,${(.25 + .35 * k).toFixed(3)})`; c.beginPath(); c.ellipse(x, y + 4, 10 * sh, 5 * sh, 0, 0, TAU); c.fill(); }
      else if (after < .2) { teleFill(c, 1, true); c.fillRect(x - 12.5, y - 12.5, 25, 25); }
      // the weight: hanging high while the mark fills, then dropped onto its square
      const drop = land ? (after < .5 ? 0 : clamp((after - .5) / .45, 0, 1) * -40) : -38 + 30 * k * k * k, f = land && after < .5 ? 2 : 1;
      const sc = 25 / 156, fy = f === 2 ? 214 : 129;
      c.globalAlpha *= land ? 1 : clamp((k - .45) * 2.6, 0, 1);
      sheet(c, 'hz/weight', 4, f, x, y + 6 + drop - (fy - 130) * sc * 0, 260 * sc, { w: 25, ay: fy / 260 });
      c.restore();
    }
  },
};
// ---- Spike Rams (v28): the arena is five lanes. A lane glows red, then an armoured ram bursts across it from the wall
// and draws back. Each ram aims at the lane you are in when its warning begins, so you keep weaving between lanes.
// Later: some volleys strike two lanes at once (never neighbours), and some cascade lane after lane like a wave.
SET.spikes = {
  LANES: 5, SH: .13, HOLD: .26, BACK: .32,
  spawn(d) {
    const vert = d >= 2.6 && Math.random() < .5, warn = twarn(1), beat = clamp(.98 - (d - 2) * .06, .66, .98);
    const cascade = d >= 3.6 && Math.random() < .25, rams = [];
    if (cascade) { // a wave rolling from the far side of the field towards you: step back through it once it has passed
      const q = vert ? H.x : H.y, down = q > 50, side = Math.random() < .5 ? 0 : 1;
      for (let i = 0; i < 5; i++) rams.push({ t0: .5 + i * beat * .6, lane: down ? i : 4 - i, side });
      for (let i = 0; i < 1; i++) rams.push({ t0: .5 + 5 * beat * .5 + beat * (1 + i), lane: null, side: i % 2 }); // then two aimed ones
    } else {
      const n = d < 3 ? 4 : d < 4.6 ? 5 : 6;
      for (let i = 0; i < n; i++) rams.push({ t0: .5 + i * beat, lane: null, side: i % 2, dbl: d >= 4.6 && i % 4 === 3 });
    }
    const last = Math.max(...rams.map((r) => r.t0));
    newHaz('spikes', last + warn + this.SH + this.HOLD + this.BACK + .2, { rams, warnT: warn, vert });
    Snd.rumble(.5);
  },
  laneOf(z) { return clamp(Math.floor((z.vert ? H.x : H.y) / 20), 0, 4); },
  upd(z) {
    const S = SET.spikes, hr = hitR(), along = z.vert ? H.y : H.x, across = z.vert ? H.x : H.y;
    for (const r of z.rams) {
      if (z.t < r.t0) continue;
      if (r.lane == null) { // aim now, at the start of its warning
        r.lane = S.laneOf(z);
        if (r.dbl) { const opts = [0, 1, 2, 3, 4].filter((l) => Math.abs(l - r.lane) >= 2); r.lane2 = pick(opts); }
      }
      const k = z.t - r.t0 - z.warnT; if (k < 0) continue;
      if (!r.fired) { r.fired = true; Snd.fx('hit-sword', .55, .62); G.shake = Math.max(G.shake, .35); }
      if (k > S.SH + S.HOLD) continue;
      const tip = clamp(k / S.SH, 0, 1) * 100, reach = r.side ? 100 - along : along;
      for (const l of [r.lane, r.lane2]) { if (l == null) continue;
        if (across > l * 20 - hr * .3 && across < l * 20 + 20 + hr * .3 && reach < tip + hr * .3) { if (strike()) return true; } }
    }
    return false;
  },
  draw(c, z, a) {
    const S = SET.spikes, ent = clamp(z.t / .35, 0, 1), leave = z.outK || 0;
    c.save(); c.globalAlpha = a;
    if (z.vert) c.transform(0, 1, 1, 0, 0, 0); // lanes become columns, rams come from above and below
    // the ram housings along both walls, sliding in at the start and out at the end
    const hous = (1 - ent) + leave;
    for (const side of [0, 1]) { c.save(); if (side) { c.translate(100, 0); c.scale(-1, 1); }
      c.fillStyle = 'rgba(24,18,14,.92)'; c.fillRect(-4 - hous * 6, 0, 4.2, 100);
      c.fillStyle = 'rgba(150,120,90,.5)'; for (let l = 0; l < 5; l++) c.fillRect(-1 - hous * 6, l * 20 + 7, 1.2, 6);
      c.restore(); }
    for (const pass of [0, 1]) for (const r of z.rams) { // warnings first, rams on top
      if (z.t < r.t0 || r.lane == null) continue;
      const k = z.t - r.t0 - z.warnT, wk = clamp((z.t - r.t0) / z.warnT, 0, 1);
      if (k > S.SH + S.HOLD + S.BACK || (k < 0) !== (pass === 0)) continue;
      for (const l of [r.lane, r.lane2]) { if (l == null) continue;
        const y0 = l * 20;
        c.save(); if (r.side) { c.translate(100, 0); c.scale(-1, 1); }
        if (k < 0) { // the lane warms up: a red glow growing from the wall it will come from
          teleFill(c, wk, false); c.fillRect(0, y0 + .6, 100, 18.8);
          const g = c.createLinearGradient(0, 0, 100, 0); g.addColorStop(0, `rgba(255,70,40,${(.18 + .4 * wk).toFixed(3)})`); g.addColorStop(wk, 'rgba(255,70,40,.06)'); g.addColorStop(1, 'rgba(255,70,40,0)');
          c.fillStyle = g; c.fillRect(0, y0 + .6, 100, 18.8);
          teleLine(c, wk); c.beginPath(); c.moveTo(0, y0 + .6); c.lineTo(100, y0 + .6); c.moveTo(0, y0 + 19.4); c.lineTo(100, y0 + 19.4); c.stroke();
          // chevrons pointing the way the ram will go
          c.fillStyle = `rgba(255,190,150,${(.25 + .5 * wk).toFixed(3)})`;
          for (let x = 8; x < 100; x += 16) { const xx = x + ((z.t * 30) % 16) * wk; if (xx > 96) continue; c.beginPath(); c.moveTo(xx, y0 + 7); c.lineTo(xx + 3.2, y0 + 10); c.lineTo(xx, y0 + 13); c.fill(); }
        } else { // the ram: an iron shaft and a spiked head, out across the whole lane and back
          const ext = k < S.SH ? k / S.SH : k < S.SH + S.HOLD ? 1 : 1 - (k - S.SH - S.HOLD) / S.BACK, tip = ext * 98, hot = k < S.SH + S.HOLD;
          if (hot) { const fl = 1 - clamp((k - S.SH) / S.HOLD, 0, 1) * .6; c.fillStyle = `rgba(255,226,196,${(.5 * fl).toFixed(3)})`; c.fillRect(0, y0 + .6, Math.max(0, tip), 18.8);
            c.strokeStyle = `rgba(255,240,220,${(.8 * fl).toFixed(3)})`; c.lineWidth = .5; c.beginPath(); c.moveTo(0, y0 + .6); c.lineTo(tip, y0 + .6); c.moveTo(0, y0 + 19.4); c.lineTo(tip, y0 + 19.4); c.stroke(); }
          const sg = c.createLinearGradient(0, y0 + 5.5, 0, y0 + 14.5); sg.addColorStop(0, '#d8c8ac'); sg.addColorStop(.3, '#8f7d66'); sg.addColorStop(.7, '#4a3c30'); sg.addColorStop(1, '#1e1610');
          c.fillStyle = sg; c.fillRect(-2, y0 + 5.5, Math.max(0, tip - 3), 9);
          c.fillStyle = 'rgba(30,20,14,.8)'; for (let x = 4; x < tip - 6; x += 10) c.fillRect(x, y0 + 5.5, 1.4, 9); // bands
          c.fillStyle = 'rgba(255,236,200,.7)'; for (let x = 8; x < tip - 6; x += 10) { c.beginPath(); c.arc(x, y0 + 7.4, .7, 0, TAU); c.arc(x, y0 + 12.6, .7, 0, TAU); c.fill(); } // rivets
          if (!sheet(c, 'hz/spikes', 4, hot ? 2 : 3, tip - 5, y0 + 10, 21, { w: 6.2, ax: 0 })) {
            c.fillStyle = '#b8a890'; c.beginPath(); c.moveTo(tip - 6, y0 + 2); c.lineTo(tip, y0 + 10); c.lineTo(tip - 6, y0 + 18); c.fill(); }
          if (k < S.SH + .08) { c.fillStyle = 'rgba(255,230,200,.5)'; c.fillRect(tip - 2, y0 + 2, 3, 16); } // the spark at the head
        }
        c.restore(); }
    }
    c.restore();
  },
};

// ================================================================ MINIONS
const MOB = {};
// a side minion stands just outside the arena wall, like the gargoyles
const sideX = (side) => side ? 100 + sideRoom() * .5 : -sideRoom() * .5;
// ---- the hangman throws a noose where you stand; leave the ring before it snaps
MOB.rope = {
  spawn(d) {
    // v39: more nooses, closer together, and every second one is thrown where you are heading, not where you stand
    const n = d < 4.6 ? 6 : d < 5.6 ? 7 : 8, warn = twarn(.85), gapT = warn * .5, side = H.x < 50 ? 1 : 0;
    newHaz('rope', .6 + (n - 1) * gapT + warn + .6, { n, k: 0, gapT, warnT: warn, side, y: clamp(H.y, 22, 78), loops: [], vx: 0, vy: 0, lx: H.x, ly: H.y, lt: 0 });
    Snd.fx('fog', .3, 1.4);
  },
  upd(z) {
    const hr = hitR();
    const dt = z.t - z.lt; if (dt > 1e-4) { const q = Math.min(1, dt / .18); z.vx += ((H.x - z.lx) / dt - z.vx) * q; z.vy += ((H.y - z.ly) / dt - z.vy) * q; } z.lx = H.x; z.ly = H.y; z.lt = z.t;
    while (z.k < z.n && z.t >= .6 + z.k * z.gapT) { const lead = z.k % 2 ? .42 : 0; z.k++;
      z.loops.push({ x: clamp(H.x + z.vx * lead * z.warnT, 10, 90), y: clamp(H.y + z.vy * lead * z.warnT, 10, 90), t0: z.t, snap: false }); Snd.sword(); }
    for (const l of z.loops) { const k = z.t - l.t0 - z.warnT; if (k < 0) continue;
      if (!l.snap) { l.snap = true; Snd.crack(); }
      const rr = 8.5 * (1 - Math.min(1, k / .14) * .55); // the ring pulls shut: whatever is inside it when it closes is caught
      if (k < .14 && Math.hypot(H.x - l.x, H.y - l.y) < rr + hr * .3) { if (strike()) return true; } }
    return false;
  },
  draw(c, z, a) {
    const X = sideX(z.side);
    for (const l of z.loops) {
      const k = (z.t - l.t0) / z.warnT, after = z.t - l.t0 - z.warnT; if (after > .45) continue;
      c.save(); c.globalAlpha = a * (after > .2 ? 1 - (after - .2) / .25 : 1);
      const rr = after >= 0 ? 8.5 * (1 - Math.min(1, after / .14) * .55) : 8.5 + 5 * (1 - k);
      if (after < 0) { teleFill(c, k); c.beginPath(); c.arc(l.x, l.y, 8.5, 0, TAU); c.fill(); teleLine(c, k); c.stroke(); }
      else if (after < .14) { teleFill(c, 1, true); c.beginPath(); c.arc(l.x, l.y, rr, 0, TAU); c.fill(); }
      c.strokeStyle = '#7a3020'; c.lineWidth = 1.3; c.beginPath(); c.arc(l.x, l.y, rr, 0, TAU); c.stroke(); // the noose
      c.strokeStyle = '#b05a3a'; c.lineWidth = .5; c.setLineDash([1.2, 1]); c.beginPath(); c.arc(l.x, l.y, rr, 0, TAU); c.stroke(); c.setLineDash([]);
      c.strokeStyle = 'rgba(150,70,45,.8)'; c.lineWidth = .8; c.beginPath(); c.moveTo(X, z.y - 4); c.quadraticCurveTo((X + l.x) / 2, Math.min(z.y, l.y) - 14 * (1 - Math.max(0, k - .5)), l.x + (l.x > X ? -rr : rr), l.y); c.stroke();
      c.restore();
    }
  },
  side(c, z, a) {
    const busy = z.loops.some((l) => z.t - l.t0 < z.warnT + .3), throwing = z.loops.some((l) => { const q = z.t - l.t0 - z.warnT; return q >= -.25 && q < .3; });
    const f = z.t < .45 ? 0 : throwing ? 3 : busy ? 2 : 1, h = Math.min(sideRoom() * 1.15, 30);
    sheet(c, 'mob/rope', 4, f, sideX(z.side), z.y + h * .45, h, { ay: 1, flip: z.side === 1, a: a * clamp(z.t / .3, 0, 1) });
  },
};
// v40: the Banded Worm, painted: a ringed body of pale and raw bands, wet light along its back, bristles at every
// ring, and a round mouth of hooked teeth around a red throat. (ox, oy) is where it leaves the wall, ang its heading.
function drawWorm(c, ox, oy, ang, len, t, a, open) {
  c.save(); c.globalAlpha *= a; c.translate(ox, oy); c.rotate(ang);
  const R0 = 5, seg = 2.6, n = Math.max(1, Math.ceil(len / seg)), wob = (x) => Math.sin(x * .35 - t * 9) * .55 * Math.min(1, x / 12);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(0, -R0 + 1.6, len, R0 * 2, R0); c.fill(); // its shadow on the floor
  for (let i = n; i >= 0; i--) { // from the tail at the wall to the head
    const x = Math.min(len - R0 * .4, i * seg), y = wob(x), r = R0 * (.84 + .16 * Math.sin(i * 1.3 + t * 6) * .3) * (i === 0 ? .95 : 1), band = i % 3 === 0;
    const g = c.createLinearGradient(0, y - r, 0, y + r);
    if (band) { g.addColorStop(0, '#f2dcc0'); g.addColorStop(.45, '#c49a78'); g.addColorStop(1, '#5a3426'); } else { g.addColorStop(0, '#c46a58'); g.addColorStop(.45, '#7a3428'); g.addColorStop(1, '#2a100c'); }
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, seg * .9, r, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(30,10,6,.75)'; c.lineWidth = .35; c.beginPath(); c.ellipse(x - seg * .55, y, seg * .3, r * .96, 0, -Math.PI / 2, Math.PI / 2); c.stroke(); // the crease between rings
    c.strokeStyle = 'rgba(255,236,220,.45)'; c.lineWidth = .3; c.beginPath(); c.moveTo(x - seg * .5, y - r * .62); c.quadraticCurveTo(x, y - r * .82, x + seg * .5, y - r * .62); c.stroke(); // wet light
    if (i % 2 === 0) { c.strokeStyle = 'rgba(40,16,10,.8)'; c.lineWidth = .22; const bs = Math.sin(t * 14 + i) * .5;
      c.beginPath(); c.moveTo(x, y - r); c.lineTo(x - .9 + bs, y - r - 1.3); c.moveTo(x, y + r); c.lineTo(x - .9 - bs, y + r + 1.3); c.stroke(); } // bristles
  }
  // the head: a thick collar, then the round mouth facing forward
  const hx = len - R0 * .4, hy = wob(hx), gape = open ? 1 : .55;
  const cg = c.createRadialGradient(hx - 1, hy - 1.6, .5, hx, hy, R0 * 1.25); cg.addColorStop(0, '#e8b8a0'); cg.addColorStop(.5, '#9a4a38'); cg.addColorStop(1, '#3a120c');
  c.fillStyle = cg; c.beginPath(); c.ellipse(hx, hy, R0 * .9, R0 * 1.18, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(30,8,4,.9)'; c.lineWidth = .4; c.stroke();
  c.save(); c.translate(hx + R0 * .55, hy); c.scale(.42, 1);
  const mr = R0 * .95 * gape;
  c.fillStyle = '#2a0604'; c.beginPath(); c.arc(0, 0, mr, 0, TAU); c.fill();
  const tg = c.createRadialGradient(0, 0, 0, 0, 0, mr); tg.addColorStop(0, '#0a0000'); tg.addColorStop(.55, '#6a0e08'); tg.addColorStop(1, '#c43a24'); c.fillStyle = tg; c.beginPath(); c.arc(0, 0, mr * .92, 0, TAU); c.fill();
  for (const [rr, cnt, tl2] of [[mr * .9, 14, .32], [mr * .58, 10, .26]]) for (let q = 0; q < cnt; q++) { const an = q / cnt * TAU + t * .6, cx = Math.cos(an) * rr, cy = Math.sin(an) * rr;
    c.fillStyle = '#f4ead4'; c.beginPath(); c.moveTo(cx + Math.cos(an + 1.57) * .45, cy + Math.sin(an + 1.57) * .45); c.lineTo(cx - Math.cos(an) * rr * tl2, cy - Math.sin(an) * rr * tl2); c.lineTo(cx - Math.cos(an + 1.57) * .45, cy - Math.sin(an + 1.57) * .45); c.fill(); }
  c.restore();
  // feelers trembling around the mouth
  c.strokeStyle = 'rgba(220,150,120,.85)'; c.lineWidth = .3;
  for (const sgn of [-1, 1]) { c.beginPath(); c.moveTo(hx + R0 * .3, hy + sgn * R0 * .95); c.quadraticCurveTo(hx + R0 * 1.3, hy + sgn * (R0 * 1.4 + Math.sin(t * 11) * .6), hx + R0 * 1.8, hy + sgn * (R0 * .9 + Math.sin(t * 13 + 1) * .8)); c.stroke(); }
  c.restore();
}
// ---- the worm lunges out of the walls through where you stand (v39: reworked, it was far too easy)
// It strikes from all four walls now, across the whole arena (no safe far end), each lane marked while the last one
// is still warning, its body stays in the lane for a moment, and it ends with two lanes at once crossing on you.
MOB.worm = {
  spawn(d) {
    const n = d < 4.6 ? 5 : d < 5.6 ? 6 : 7, warn = twarn(.82), beat = warn * .62, ls = [];
    let side = H.x < 50 ? 0 : 1;
    for (let i = 0; i < n; i++) {
      const ax = d < 4 ? (i % 3 === 2 ? 'v' : 'h') : (i % 2 ? 'v' : 'h');
      ls.push({ ax, side, t0: .4 + i * beat, pos: null, hit: false }); side = 1 - side;
    }
    const tf = .4 + n * beat + .15; // the finale: a row and a column at once, crossing where you stand
    ls.push({ ax: 'h', side: H.x < 50 ? 1 : 0, t0: tf, pos: null, hit: false, twin: true }, { ax: 'v', side: H.y < 50 ? 1 : 0, t0: tf, pos: null, hit: false, twin: true });
    newHaz('worm', tf + warn + 1.05, { ls, warnT: warn });
  },
  HOLD: .55, // how long the body stays in its lane after the lunge
  upd(z) {
    const hr = hitR();
    for (const l of z.ls) {
      const k = z.t - l.t0; if (k < 0) continue;
      if (l.pos == null) { l.pos = clamp(l.ax === 'h' ? H.y : H.x, 7, 93); if (!l.twin || l.ax === 'h') Snd.squish(); }
      const s = k - z.warnT; if (s < 0) continue;
      if (!l.hit) { l.hit = true; Snd.fx('hit-axe', .5, .65); G.shake = Math.max(G.shake, .45); }
      const reach = 104 * clamp(s / .1, 0, 1), across = l.ax === 'h' ? H.y : H.x, along = l.ax === 'h' ? H.x : H.y;
      if (s < this.HOLD && Math.abs(across - l.pos) < 5.2 + hr * .4 && (l.side ? 100 - along : along) < reach + hr * .3) { if (strike()) return true; }
    }
    return false;
  },
  draw(c, z, a) {
    for (const l of z.ls) {
      if (l.pos == null) continue;
      const k = (z.t - l.t0) / z.warnT, s = z.t - l.t0 - z.warnT; if (s > .85) continue;
      c.save(); c.globalAlpha = a;
      const lane = (x0, x1) => (l.ax === 'h' ? c.rect(l.side ? 100 - x1 : x0, l.pos - 5.5, x1 - x0, 11) : c.rect(l.pos - 5.5, l.side ? 100 - x1 : x0, 11, x1 - x0));
      if (s < 0) { teleFill(c, k); c.beginPath(); lane(0, 100); c.fill(); teleLine(c, k); c.stroke();
        // the wall it will burst from sheds a little dust
        const wx = l.ax === 'h' ? (l.side ? 99 : 1) : l.pos, wy = l.ax === 'h' ? l.pos : (l.side ? 99 : 1);
        c.fillStyle = `rgba(200,170,120,${(.25 + .4 * k).toFixed(3)})`; for (let i = 0; i < 4; i++) { const j = Math.sin(G.time * 31 + i * 2.1 + l.pos) * 4; c.fillRect(wx + (l.ax === 'h' ? 0 : j) - .4, wy + (l.ax === 'h' ? j : 0) - .4, .8, .8); }
      } else if (s < this.HOLD) { teleFill(c, 1, true); c.beginPath(); lane(0, 104 * clamp(s / .1, 0, 1)); c.fill(); }
      // v40: the worm itself, painted segment by segment (the old stretched picture looked wrong)
      const out = s < 0 ? (k > .35 ? 1.5 + 2.5 * (k - .35) / .65 : 0) : s < this.HOLD ? 104 * clamp(s / .1, 0, 1) : 104 * clamp(1 - (s - this.HOLD) / .3, 0, 1);
      if (out > .4) { const al = clamp(k * 3, 0, 1) * (s > .75 ? 1 - (s - .75) / .1 : 1);
        const ox = l.ax === 'h' ? (l.side ? 100 : 0) : l.pos, oy = l.ax === 'h' ? l.pos : (l.side ? 100 : 0), ang = l.ax === 'h' ? (l.side ? Math.PI : 0) : (l.side ? -Math.PI / 2 : Math.PI / 2);
        drawWorm(c, ox, oy, ang, out, G.time + l.pos, al, s >= 0 && s < this.HOLD); }
      c.restore();
    }
  },
  side() {},

};
// ---- the bell hermit rings waves across the arena; each has one gap, shown before it rings
MOB.bell = {
  spawn(d) {
    const n = d < 3.4 ? 2 : 3, warn = twarn(1.1), side = H.x < 50 ? 1 : 0, by = rand(28, 72), sp = 44 + d * 3;
    const X = side ? 100 : 0, base = side ? Math.PI : 0, rs = [];
    const toP = Math.atan2(H.y - by, H.x - X); let rel = clamp(Math.atan2(Math.sin(toP - base), Math.cos(toP - base)) + pick([-1, 1]) * rand(.38, .6), -1.1, 1.1);
    for (let i = 0; i < n; i++) { if (i) { const st = pick([-1, 1]) * rand(.32, .55); rel = Math.abs(rel + st) > 1.1 ? rel - st : rel + st; } rs.push({ t0: .4 + i * (warn + .55), ang: base + rel, rung: false }); }
    newHaz('bell', rs[n - 1].t0 + warn + 160 / sp, { rs, warnT: warn, side, by, X, sp, gw: 10 });
  },
  upd(z) {
    const hr = hitR(), dx = H.x - z.X, dy = H.y - z.by, dist = Math.hypot(dx, dy), aa = Math.atan2(dy, dx);
    for (const r of z.rs) {
      const s = z.t - r.t0 - z.warnT; if (s < 0) continue;
      if (!r.rung) { r.rung = true; Snd.fx('block', .7, .5); Snd.fx('block', .4, .75); G.shake = Math.max(G.shake, .25); }
      const R0 = s * z.sp; if (R0 > 150) continue;
      const da = Math.atan2(Math.sin(aa - r.ang), Math.cos(aa - r.ang)), lat = Math.abs(dist * Math.sin(da)), inGap = Math.cos(da) > 0 && lat < z.gw - hr * .4;
      if (Math.abs(dist - R0) < 1.7 + hr * .5 && !inGap) { if (strike()) return true; }
    }
    return false;
  },
  draw(c, z, a) {
    for (const r of z.rs) {
      const k = (z.t - r.t0) / z.warnT, s = z.t - r.t0 - z.warnT; if (k < 0) continue;
      c.save(); c.globalAlpha = a;
      if (s < .1 || s * z.sp < 150) { // the gap: a lane of light from the bell, brightest before it rings
        const ga = s < 0 ? .25 + .45 * k : Math.max(0, .55 - s * .5);
        c.translate(z.X, z.by); c.rotate(r.ang);
        const g = c.createLinearGradient(0, 0, 150, 0); g.addColorStop(0, `rgba(255,236,170,${ga.toFixed(3)})`); g.addColorStop(1, 'rgba(255,236,170,0)');
        c.fillStyle = g; c.fillRect(0, -z.gw, 150, z.gw * 2); c.setTransform(c.getTransform()); c.rotate(-r.ang); c.translate(-z.X, -z.by);
      }
      if (s >= 0) { const R0 = s * z.sp, gapA = Math.asin(Math.min(1, z.gw / Math.max(R0, 1)));
        for (const [w, col] of [[2.4, 'rgba(255,210,120,.28)'], [.8, '#ffe8b0']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(z.X, z.by, R0, r.ang + gapA, r.ang + TAU - gapA); c.stroke(); }
        c.strokeStyle = 'rgba(255,230,160,.35)'; c.lineWidth = .4; c.beginPath(); c.arc(z.X, z.by, Math.max(0, R0 - 3), r.ang + gapA, r.ang + TAU - gapA); c.stroke(); }
      c.restore();
    }
  },
  side(c, z, a) {
    const ringing = z.rs.some((r) => { const s = z.t - r.t0 - z.warnT; return s >= 0 && s < .45; }), warning = z.rs.some((r) => { const k = (z.t - r.t0) / z.warnT; return k >= 0 && k < 1; });
    const f = ringing ? 3 : warning ? (Math.floor(G.time * 10) % 2 ? 1 : 2) : 0, h = Math.min(sideRoom() * 1.1, 26);
    sheet(c, 'mob/bell', 4, f, sideX(z.side), z.by, h, { flip: z.side === 0, a: a * clamp(z.t / .3, 0, 1) });
  },
};
// ---- the orrery mite digs out of the floor and fires two rings of sparks
MOB.orb = {
  spawn(d) {
    const p = farPoint(26, 16), warn = twarn(.9), n = d < 3.4 ? 3 : 4;
    newHaz('orb', .9 + n * (warn + .25) + .6, { x: p.x, y: p.y, n, k: 0, warnT: warn, sp: 30 + d * 3, cnt: d < 3 ? 10 : d < 4.6 ? 12 : 14 });
    Snd.rumble(.6);
  },
  upd(z) {
    const T0 = .9 + z.k * (z.warnT + .25), T = T0 + z.warnT;
    if (z.k < z.n && z.t >= T0 && z.offK !== z.k) { z.offK = z.k; z.off = z.k % 2 === 0 ? Math.atan2(H.y - z.y, H.x - z.x) : (z.off || 0) + Math.PI / z.cnt; }
    if (z.k < z.n && z.t >= T) {
      z.k++; Snd.fireball(); G.shake = Math.max(G.shake, .2);
      const off = z.off || 0;
      for (let i = 0; i < z.cnt; i++) { const an = off + i / z.cnt * TAU; shot(z.x + Math.cos(an) * 4, z.y + Math.sin(an) * 4, Math.cos(an) * z.sp, Math.sin(an) * z.sp, 1.9, { shape: 'fire' }); }
    }
    return false;
  },
  draw(c, z, a) {
    const dig = z.t < .9, k = z.t / .9;
    c.save(); c.globalAlpha = a;
    if (dig) { c.strokeStyle = `rgba(30,22,16,${(.5 + .4 * k).toFixed(3)})`; c.lineWidth = .7; c.beginPath(); for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + .3; c.moveTo(z.x, z.y); c.lineTo(z.x + Math.cos(an) * 6 * k, z.y + Math.sin(an) * 6 * k); } c.stroke(); }
    else {
      const ph = (z.t - .9) % (z.warnT + .25), pre = z.k < z.n && ph < z.warnT;
      if (pre) { const q = ph / z.warnT, off = z.off || 0; // where the sparks will fly
        c.strokeStyle = `rgba(255,120,60,${(.15 + .35 * q).toFixed(3)})`; c.lineWidth = .5; c.setLineDash([1.5, 1.5]);
        for (let i = 0; i < z.cnt; i++) { const an = off + i / z.cnt * TAU; c.beginPath(); c.moveTo(z.x + Math.cos(an) * 5, z.y + Math.sin(an) * 5); c.lineTo(z.x + Math.cos(an) * (5 + 22 * q), z.y + Math.sin(an) * (5 + 22 * q)); c.stroke(); }
        c.setLineDash([]); }
      const f = z.t < 1.3 ? 0 : 1 + Math.floor(G.time * (pre ? 9 : 4)) % 3, bur = z.k >= z.n && ph > z.warnT ? clamp(1 - (ph - z.warnT) / .5, 0, 1) : 1;
      sheet(c, 'mob/orb', 4, f, z.x, z.y + 2, 14, { ay: .6, a: bur });
    }
    c.restore();
  },
};
// ---- the inkling dashes along a marked lane, from one side, then the other
MOB.ink = {
  spawn(d) {
    const n = d < 3 ? 4 : 5, warn = twarn(.95), beat = warn * .75 + .3, ds = [], s0 = Math.random() < .5 ? 0 : 1;
    for (let i = 0; i < n; i++) ds.push({ side: (s0 + i) % 2, t0: .2 + i * beat, y: null, hit: false });
    newHaz('ink', ds[n - 1].t0 + warn + 1.2, { ds, warnT: warn, sp: 120 + d * 6 });
  },
  upd(z) {
    const hr = hitR();
    for (const q of z.ds) {
      const k = z.t - q.t0; if (k < 0) continue;
      if (q.y == null) { q.y = clamp(H.y, 7, 93); Snd.squish(); }
      const s = k - z.warnT; if (s < 0) continue;
      if (!q.hit) { q.hit = true; Snd.whoosh ? Snd.whoosh() : Snd.sword(); }
      const bx = q.side ? 104 - s * z.sp : -4 + s * z.sp;
      if (bx > -8 && bx < 108 && Math.abs(H.y - q.y) < 4.4 + hr * .4 && Math.abs(H.x - bx) < 5 + hr * .3) { if (strike()) return true; }
    }
    return false;
  },
  draw(c, z, a) {
    for (const q of z.ds) {
      if (q.y == null) continue;
      const k = (z.t - q.t0) / z.warnT, s = z.t - q.t0 - z.warnT, bx = q.side ? 104 - s * z.sp : -4 + s * z.sp;
      if (s > 1.1) continue;
      c.save(); c.globalAlpha = a;
      if (s < 0) { teleFill(c, k); c.fillRect(0, q.y - 4.5, 100, 9); teleLine(c, k); c.strokeRect(0, q.y - 4.5, 100, 9);
        sheet(c, 'mob/ink', 4, Math.floor(G.time * 5) % 2 ? 1 : 2, q.side ? 96 : 4, q.y, 11, { flip: q.side === 1, a: clamp(k * 3, 0, 1) }); }
      else { c.fillStyle = 'rgba(8,6,10,.35)'; for (let i = 0; i < 6; i++) { const px = q.side ? 100 - i * 17 : i * 17; if (q.side ? px > bx : px < bx) { c.beginPath(); c.arc(px, q.y + Math.sin(i * 3) * 2, 1.2, 0, TAU); c.fill(); } }
        if (bx > -10 && bx < 110) sheet(c, 'mob/ink', 4, 3, bx, q.y, 11, { flip: q.side === 1 }); }
      c.restore();
    }
  },
};
// ---- the mourner rises from a puddle and breathes violet fire in a marked cone
MOB.hood = {
  spawn(d) {
    const p = farPoint(30, 14), warn = twarn(.85), n = d < 3.4 ? 3 : 4;
    newHaz('hood', .6 + n * (warn + .75) + .3, { x: p.x, y: p.y, n, warnT: warn, br: [], k: 0, half: .44, len: 70 });
    Snd.fx('dark-cast', .4, 1.3);
  },
  upd(z) {
    const hr = hitR();
    while (z.k < z.n && z.t >= .6 + z.k * (z.warnT + .75)) { z.k++; z.br.push({ t0: z.t, ang: Math.atan2(H.y - z.y, H.x - z.x), lit: false }); }
    for (const b of z.br) { const s = z.t - b.t0 - z.warnT; if (s < 0 || s > .55) continue;
      if (!b.lit) { b.lit = true; Snd.fx('fire-boom', .5, 1.25); }
      const dx = H.x - z.x, dy = H.y - z.y, dist = Math.hypot(dx, dy), da = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - b.ang), Math.cos(Math.atan2(dy, dx) - b.ang)));
      if (dist < z.len * Math.min(1, s / .18) + hr * .3 && dist * Math.sin(Math.min(da, Math.PI / 2)) < dist * Math.sin(z.half) + hr * .3 && da < Math.PI / 2) { if (strike()) return true; } }
    return false;
  },
  draw(c, z, a) {
    c.save(); c.globalAlpha = a;
    for (const b of z.br) {
      const k = (z.t - b.t0) / z.warnT, s = z.t - b.t0 - z.warnT; if (s > .7) continue;
      const L = s < 0 ? z.len : z.len * Math.min(1, s / .18);
      c.beginPath(); c.moveTo(z.x, z.y); c.arc(z.x, z.y, L, b.ang - z.half, b.ang + z.half); c.closePath();
      if (s < 0) { teleFill(c, k); c.fill(); teleLine(c, k); c.stroke(); }
      else { const g = c.createRadialGradient(z.x, z.y, 2, z.x, z.y, L); g.addColorStop(0, 'rgba(240,210,255,.9)'); g.addColorStop(.4, 'rgba(176,96,255,.75)'); g.addColorStop(1, 'rgba(90,30,160,.15)');
        c.globalAlpha = a * (s > .55 ? 1 - (s - .55) / .15 : 1); c.fillStyle = g; c.fill(); c.globalAlpha = a;
        if (Math.random() < .7) W.parts.push({ x: z.x + Math.cos(b.ang + rand(-z.half, z.half)) * rand(5, L), y: z.y + Math.sin(b.ang + rand(-z.half, z.half)) * rand(5, L), vx: rand(-8, 8), vy: rand(-14, -4), t: 0, life: .5, col: pick(['#c890ff', '#f0d8ff', '#8a40e0']), sz: rand(.6, 1.3) }); }
    }
    const breathing = z.br.some((b) => { const s = z.t - b.t0 - z.warnT; return s >= -.15 && s < .6; });
    const f = z.t < .5 ? 0 : breathing ? 3 : Math.floor(G.time * 3) % 2 ? 1 : 2, face = z.br.length ? Math.cos(z.br[z.br.length - 1].ang) < 0 : H.x < z.x;
    sheet(c, 'mob/hood', 4, f, z.x, z.y + 3, 16, { ay: .75, flip: face, a: z.t < .5 ? z.t / .5 : 1 });
    c.restore();
  },
};
// ---- the quarry hand: its shadow trails you, turns red and stops, then the fist falls
MOB.hand = {
  spawn(d) {
    const n = d < 3 ? 4 : 5, track = .7, lock = clamp(.55 - (d - 2) * .035, .4, .55);
    newHaz('hand', .5 + n * (track + lock + .5) + .2, { n, i: 0, track, lock, x: clamp(H.x, 10, 90), y: clamp(H.y, 10, 90), t1: .5, ph: 'track', r: 8.5 });
    Snd.fx('hit-crush2', .35, .7);
  },
  upd(z, h) {
    const hr = hitR(), e = z.t - z.t1;
    if (z.i >= z.n) return false;
    if (z.ph === 'track') { const dx = H.x - z.x, dy = H.y - z.y, dd = Math.hypot(dx, dy), mv = Math.min(dd, 34 * h); if (dd > .01) { z.x = clamp(z.x + dx / dd * mv, 9, 91); z.y = clamp(z.y + dy / dd * mv, 9, 91); }
      if (e >= z.track) { z.ph = 'lock'; z.t1 = z.t; Snd.charge(z.lock); } }
    else if (z.ph === 'lock' && e >= z.lock) { z.ph = 'slam'; z.t1 = z.t; Snd.fx('hit-crush2', .75, .9); G.shake = Math.max(G.shake, .55); burstParts(z.x, z.y, 12, '#6a5a48', 26, .5, 1.2); }
    else if (z.ph === 'slam') { if (e < .18 && Math.hypot(H.x - z.x, H.y - z.y) < z.r + hr * .3) { if (strike()) return true; } if (e >= .5) { z.i++; z.ph = 'track'; z.t1 = z.t; } }
    return false;
  },
  draw(c, z, a) {
    if (z.t < .5 && z.i === 0) { sheet(c, 'mob/hand', 4, 0, z.x, z.y + 4, 15, { ay: .8, a: a * z.t / .5 }); return; }
    if (z.i >= z.n) { sheet(c, 'mob/hand', 4, 3, z.x, z.y + 4, 15, { ay: .8, a: a * .6 }); return; }
    const e = z.t - z.t1, slam = z.ph === 'slam', lock = z.ph === 'lock', k = lock ? e / z.lock : 0;
    c.save(); c.globalAlpha = a;
    c.fillStyle = lock ? `rgba(170,24,18,${(.3 + .35 * k).toFixed(3)})` : slam && e < .18 ? 'rgba(255,220,190,.55)' : 'rgba(0,0,0,.35)';
    c.beginPath(); c.arc(z.x, z.y, z.r, 0, TAU); c.fill(); if (lock) { teleLine(c, k); c.stroke(); }
    const lift = slam ? 0 : lock ? 14 + 4 * k : 14;
    sheet(c, 'mob/hand', 4, slam ? 3 : lock ? 2 : 1, z.x, z.y + 4 - lift, 15, { ay: .8 });
    c.restore();
  },
};
// ---- the purse strider tosses heavy coins onto marked spots (one where you stand)
MOB.purse = {
  spawn(d) {
    const p = farPoint(30, 16), warn = twarn(1), n = d < 3.4 ? 3 : 4, per = d < 4.6 ? 4 : 5;
    newHaz('purse', .6 + n * (warn + .45) + .6, { x: p.x, y: p.y, n, per, k: 0, warnT: warn, coins: [] });
    Snd.fx('fog', .25, 1.6);
  },
  upd(z) {
    const hr = hitR();
    while (z.k < z.n && z.t >= .6 + z.k * (z.warnT + .45)) {
      z.k++; Snd.coin(2);
      const tg = [{ x: clamp(H.x, 7, 93), y: clamp(H.y, 7, 93) }];
      for (let i = 1; i < z.per; i++) { let p = farPoint(16, 8), g = 0; while (g++ < 20 && tg.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 16)) p = farPoint(16, 8); tg.push(p); }
      for (const q of tg) z.coins.push({ x: q.x, y: q.y, t0: z.t, hit: false });
    }
    for (const q of z.coins) { const s = z.t - q.t0 - z.warnT; if (s < 0) continue;
      if (!q.hit) { q.hit = true; Snd.fx('hit-crush', .35, 1.3); Snd.coin(5); burstParts(q.x, q.y, 8, '#b8a070', 24, .4); }
      if (s < .18 && Math.hypot(H.x - q.x, H.y - q.y) < 6 + hr * .3) { if (strike()) return true; } }
    return false;
  },
  draw(c, z, a) {
    c.save(); c.globalAlpha = a;
    for (const q of z.coins) {
      const k = (z.t - q.t0) / z.warnT, s = z.t - q.t0 - z.warnT; if (s > .9) continue;
      if (s < 0) { teleFill(c, k); c.beginPath(); c.arc(q.x, q.y, 6, 0, TAU); c.fill(); teleLine(c, k); c.stroke(); }
      else if (s < .18) { teleFill(c, 1, true); c.beginPath(); c.arc(q.x, q.y, 6, 0, TAU); c.fill(); }
      const f = Math.min(1, k), cx = lerp(z.x, q.x, f), cy = lerp(z.y - 8, q.y, f) - Math.sin(Math.PI * f) * 22, rr = s < 0 ? 2.6 + Math.sin(Math.PI * f) * 1.2 : 2.8;
      c.globalAlpha = a * (s > .6 ? 1 - (s - .6) / .3 : 1);
      c.fillStyle = '#9a8f78'; c.strokeStyle = '#3a3226'; c.lineWidth = .4; c.beginPath(); c.ellipse(cx, cy, rr, rr * (s < 0 ? .8 : .55), 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#2a2218'; c.fillRect(cx - rr * .28, cy - rr * .2, rr * .56, rr * .4); c.globalAlpha = a;
    }
    const tossing = z.coins.some((q) => z.t - q.t0 < .3), f = z.t < .55 ? 0 : tossing ? 3 : z.k < z.n && ((z.t - .6) % (z.warnT + .45)) > z.warnT ? 2 : 1;
    sheet(c, 'mob/purse', 4, f, z.x, z.y + 4, 16, { ay: .8, flip: H.x < z.x, a: z.t < .5 ? z.t / .5 : 1 });
    c.restore();
  },
};

// ================================================================ wiring into the arena
const ALL = Object.assign({}, SET, MOB);
const _hazSpawn = hazSpawn;
hazSpawn = function () {
  const busy = (k) => W.haz.some((z) => z.kind === k && z.st !== 'out');
  const quiet = attacksLive() === 0 && !W.bullets.length && !R.main.p;
  if (R.wantGates) { if (quiet) { R.wantGates = false; SET.gates ? SET.gates.spawn(R.d) : (() => { const keep = R.haz; R.haz = ['gates']; try { _hazSpawn(); } finally { R.haz = keep; } })(); } else R.hazT = .3; return; }
  let opts = R.haz.filter((k) => HAZARDS[k] && !busy(k)); if (!opts.length) { R.hazT = .5; return; }
  if (opts.length > 1) opts = opts.filter((k) => k !== R.lastHaz); // never the same obstacle twice in a row
  const kind = pick(opts); R.lastHaz = kind;
  if (kind === 'gates' && !quiet) { R.wantGates = true; R.hazT = .3; return; } // the walls only come to an empty field: the attacks running now finish, nothing new starts
  if (SET[kind]) SET[kind].spawn(R.d); else { const keep = R.haz; R.haz = [kind]; try { _hazSpawn(); } finally { R.haz = keep; } }
};
const _hazUpdate = hazUpdate;
hazUpdate = function (h, K) {
  _hazUpdate(h, K);
  if (G.phase !== 'play') return;
  if (R.p2wait != null && !R.p2 && ((attacksLive() === 0 && !W.bullets.length) || R.t - R.p2wait > 8)) { R.p2wait = null; R.main.p = null; R.main.pre = null; phaseTwo(); return; }
  for (const z of W.haz) if (ALL[z.kind] && z.st === 'on' && ALL[z.kind].upd(z, h)) return;
};
const _drawHaz = drawHaz;
drawHaz = function (c) {
  _drawHaz(c);
  for (const z of W.haz) if (ALL[z.kind]) { const a = z.st === 'out' ? clamp(1 - z.t / .4, 0, 1) : 1; c.save(); ALL[z.kind].draw(c, z, a); c.restore(); }
};
// the side minions are drawn with the gargoyles, outside the clipped arena
const _drawGarg = drawGargoyles;
drawGargoyles = function (c) {
  _drawGarg(c);
  for (const z of W.haz) if (MOB[z.kind] && MOB[z.kind].side) { const a = z.st === 'out' ? clamp(1 - z.t / .4, 0, 1) : 1; c.save(); MOB[z.kind].side(c, z, a); c.restore(); }
};
// minions are one of the foe's attacks: they come one at a time, and only when no obstacle is on the field
PAT.mobs = { make(d) {
  let z = null;
  return { dur: 1, start() {
    if (hazLive() || !R.mobs || !R.mobs.length) return;
    const kind = pick(R.mobs.filter((k) => k !== R.lastMob)) || R.mobs[0]; R.lastMob = kind;
    MOB[kind].spawn(d); z = W.haz[W.haz.length - 1]; this.dur = z ? z.life + .3 : 1; if (MOBS[kind]) announce(MOBS[kind].name);
  }, upd() {} };
} };
const _startLevel = startLevel;
startLevel = function (cfg) {
  resize(); // measure the screen afresh: the foe's bar always sits between the foe and the box
  _startLevel(cfg);
  if (R && R.boss && !R.critter) { R.mobs = mobsFor(run.world).slice(); if (!R.pool.includes('mobs')) R.pool = R.pool.concat('mobs', 'mobs'); /* twice: minions are a common attack */ R.hazT = Math.min(R.hazT || 9, 5); }
};

// ---------------------------------------------------------------- German
if (typeof LANG !== 'undefined' && LANG === 'de') {
  Object.assign(HAZARDS.barrage, { name: 'Sperrfeuer', desc: 'Geschosse fliegen in <b class="r">markierten Bahnen</b>, Welle um Welle. Eine Bahn bleibt immer frei.' });
  Object.assign(HAZARDS.weights, { name: 'Fallende Gewichte', desc: 'Eisengewichte krachen auf <b class="r">markierte Felder</b>. Tritt auf ein freies.' });
  Object.assign(HAZARDS.spikes, { name: 'Stachelrammen', desc: 'Die Arena teilt sich in Bahnen. Eine Bahn <b class="r">glüht rot</b>, dann schießt ein Stachelrammbock hindurch. Jeder zielt auf deine Bahn: wechsle in eine andere.' });
  Object.assign(MOBS.rope, { name: 'Knotenhenker', desc: 'Wirft eine Schlinge <b class="r">dorthin, wo du stehst</b>. Verlass den Ring, bevor er zuschnappt.' });
  Object.assign(MOBS.worm, { name: 'Bandwurm', desc: 'Bricht aus <b class="r">jeder Wand</b> durch deinen Platz, Bahn um Bahn, und bleibt einen Moment darin liegen. Zum Schluss <b class="r">kreuzen sich zwei Bahnen auf dir</b>.' });
  Object.assign(MOBS.bell, { name: 'Glockeneremit', desc: 'Läutet eine Welle durch die Arena. <b>Stell dich in die Lücke</b>, die das Licht zeigt.' });
  Object.assign(MOBS.orb, { name: 'Orreriemilbe', desc: 'Gräbt sich aus dem Boden und schießt <b class="r">Funkenringe</b>. Stell dich zwischen die Strahlen.' });
  Object.assign(MOBS.ink, { name: 'Tintling', desc: 'Rennt eine <b class="r">markierte Bahn</b> entlang, wieder und wieder.' });
  Object.assign(MOBS.hood, { name: 'Trauernder der Wache', desc: 'Speit <b class="r">violettes Feuer</b> in einem markierten Kegel.' });
  Object.assign(MOBS.hand, { name: 'Steinbruchhand', desc: 'Ihr Schatten folgt dir, <b class="r">wird rot</b>, dann fällt die Faust.' });
  Object.assign(MOBS.purse, { name: 'Beutelschreiter', desc: 'Wirft <b class="r">schwere Münzen</b> auf markierte Stellen.' });
  Object.assign(DE, { 'YOUR LOST SOULS': 'DEINE VERLORENEN SEELEN', '{0} souls lie where you fell.': '{0} Seelen liegen, wo du gefallen bist.', 'Defeat <b>{0}</b> to take them back. If you die before that, they are gone for good.': 'Besiege <b>{0}</b>, um sie zurückzuholen. Stirbst du vorher, sind sie für immer verloren.', 'Understood': 'Verstanden', 'You will start at the beginning of {0}. Its foes wait again.': 'Du beginnst am Anfang von {0}. Seine Feinde warten wieder.', 'Minions': 'Schergen', 'Smithing Stone': 'Schmiedestein', 'Exotic Smithing Stone': 'Exotischer Schmiedestein', 'FROM THE KING': 'VOM KÖNIG',
    'Highest': 'Höchste Stufe', 'You need more Smithing Stones.': 'Du brauchst mehr Schmiedesteine.',
    'The final step needs an <b>Exotic Smithing Stone</b>. Every chapter’s king carries one.': 'Die letzte Stufe braucht einen <b>Exotischen Schmiedestein</b>. Jeder König eines Kapitels trägt einen.',
    'You need an Exotic Smithing Stone. Every chapter’s king carries one.': 'Du brauchst einen Exotischen Schmiedestein. Jeder König eines Kapitels trägt einen.',
    'Ore cut from the old roads. The Smith reinforces a weapon with it, one step at a time.': 'Erz aus den alten Straßen. Der Schmied verstärkt damit eine Waffe, Stufe um Stufe.',
    'A stone the kings kept for themselves, warm to the touch. The Smith needs one for the final step of any weapon.': 'Ein Stein, den die Könige für sich behielten, warm in der Hand. Der Schmied braucht ihn für die letzte Stufe jeder Waffe.' });
}

// the screen's height changes when Safari shows or hides its bars, often without a resize event: measure again whenever it does
if (typeof ResizeObserver !== 'undefined') { let rq = 0; new ResizeObserver(() => { cancelAnimationFrame(rq); rq = requestAnimationFrame(() => window.dispatchEvent(new Event('resize'))); }).observe(app); }
if (window.visualViewport) window.visualViewport.addEventListener('resize', () => window.dispatchEvent(new Event('resize')));
