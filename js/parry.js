'use strict';
// =====================================================================
// SILENT PRAYER v56-v60 - the user's list of 1.12 (the file kept its name from the parry, which v60 removed):
//  - removed: Phantom Blades, The Pack, Pursuing Shade, Toppling Graves, the Inkling, the Wake Mourner, Moth Vigil
//  - Bone Archer: painted in detail, aims where you are going and locks later
//  - Knot Hangman: ends with four ropes thrown at once in a fan (v63: the Gallows, waves of six-rope fans, the last one swings)
//  - Purse Strider throws more coins; Quarry Hand tracks closely and only stops at the last moment
//  - Barrage: the open lane of each wave is one lane from the last open lane of the same direction
//  - Spike Rams: the rolling cascade leaves time to step through; a double ram never closes the last way out
//  - Walls run 10 s longer; The Orrery reworked; Penitent Flagstones burn with real fire; Masquerade painted anew
//  - v58: the Ash Hound repainted; v60: hound, knight and moth attack in fast chains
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

// ---------------------------------------------------------------- the frame: the Walls are made longer as they appear
{ const _updateW = update;
  update = function (h) {
    _updateW(h);
    if (!R || G.phase !== 'play') return;
    for (const z of W.haz) if (z.kind === 'gates' && !z.v56) wallsLonger(z);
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

// ---------------------------------------------------------------- Knot Hangman: the Gallows (v63)
// The finale is a run of rope fans, one right after another: six ropes each, the middle one thrown at you, so every
// wave makes you move. The next fan is warned the moment the last one snaps. The last fan swings after it snaps,
// half a gap to one side (the swing is marked by a wedge and an arrow), so you have to move with its gap.
{ const _rs = MOB.rope.spawn, _ru = MOB.rope.upd, _rd = MOB.rope.draw, _rside = MOB.rope.side;
  const GW = { N: 6, SPR: .26, TAUT: .34, SWING: .55, L: 170 };
  MOB.rope.spawn = function (d) {
    _rs.call(this, d); const z = W.haz[W.haz.length - 1]; if (!z || z.kind !== 'rope') return;
    z.tf = .6 + (z.n - 1) * z.gapT + z.warnT + .4; z.fw = twarn(1); z.nw = d < 4.6 ? 3 : 4;
    z.life = z.tf + z.nw * z.fw + GW.SWING + .6; z.waves = [];
  };
  const wave = (z, last) => { // a fan aimed at the Soul, one rope right on it
    const hx = sideX(z.side), hy = z.y - 4, aim = Math.atan2(H.y - hy, H.x - hx), s = randi(2, 3);
    z.waves.push({ t0: z.t, ang: Array.from({ length: GW.N }, (_, k) => aim + (k - s) * GW.SPR), sw: last ? (Math.random() < .5 ? -1 : 1) * GW.SPR * .5 : 0, snap: false });
    Snd.fx('fog', .3, 1.1 + z.waves.length * .08); Snd.charge(z.fw);
  };
  const swingOf = (z, w) => { const f = z.t - w.t0 - z.fw; return w.sw ? w.sw * ease3(clamp(f / GW.SWING, 0, 1)) : 0; };
  MOB.rope.upd = function (z, h) {
    if (_ru.call(this, z, h)) return true;
    if (z.tf == null || z.t < z.tf || !z.waves) return false;
    if (z.waves.length < z.nw && z.t >= z.tf + z.waves.length * z.fw) wave(z, z.waves.length === z.nw - 1);
    const hx = sideX(z.side), hy = z.y - 4, hr = hitR();
    for (const w of z.waves) {
      const f = z.t - w.t0 - z.fw; if (f < 0) continue;
      if (!w.snap) { w.snap = true; Snd.crack(); Snd.fx('hit-slash2', .5, .7); G.shake = Math.max(G.shake, .45); }
      if (f < (w.sw ? GW.SWING + .1 : GW.TAUT)) { const o = swingOf(z, w);
        for (const an of w.ang) if (segPointDist(hx, hy, hx + Math.cos(an + o) * GW.L, hy + Math.sin(an + o) * GW.L, H.x, H.y) < 2.2 + hr * .4) { if (strike()) return true; } }
    }
    return false;
  };
  MOB.rope.draw = function (c, z, a) {
    _rd.call(this, c, z, a);
    if (!z.waves) return;
    const hx = sideX(z.side), hy = z.y - 4;
    for (const w of z.waves) {
      const e = z.t - w.t0, k = clamp(e / z.fw, 0, 1), f = e - z.fw, end = w.sw ? GW.SWING + .1 : GW.TAUT;
      if (f > end + .25) continue;
      c.save(); c.globalAlpha = a * (f > end ? 1 - (f - end) / .25 : 1);
      if (f < 0 && w.sw) { // the swing to come: a faint wedge from each rope toward where it will end, and an arrow
        c.save(); c.translate(hx, hy); teleFill(c, k * .6);
        for (const an of w.ang) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, GW.L, Math.min(an, an + w.sw), Math.max(an, an + w.sw)); c.closePath(); c.fill(); }
        const mid = w.ang[Math.floor(GW.N / 2)] + w.sw * .5, r0 = 34; c.strokeStyle = `rgba(255,236,200,${(.5 + .5 * k).toFixed(2)})`; c.lineWidth = .9;
        c.beginPath(); c.arc(0, 0, r0, mid - w.sw * .6, mid + w.sw * .6, w.sw < 0); c.stroke();
        const ta = mid + w.sw * .6, tx = Math.cos(ta) * r0, ty = Math.sin(ta) * r0, dir = ta + Math.sign(w.sw) * Math.PI / 2;
        c.beginPath(); c.moveTo(tx + Math.cos(dir) * 2.6, ty + Math.sin(dir) * 2.6); c.lineTo(tx + Math.cos(dir + 2.5) * 2.2, ty + Math.sin(dir + 2.5) * 2.2); c.lineTo(tx + Math.cos(dir - 2.5) * 2.2, ty + Math.sin(dir - 2.5) * 2.2); c.closePath(); c.fillStyle = c.strokeStyle; c.fill();
        c.restore();
      }
      const o = f >= 0 ? swingOf(z, w) : 0;
      for (const an of w.ang) {
        c.save(); c.translate(hx, hy); c.rotate(an + o);
        if (f < 0) { teleFill(c, k); c.fillRect(0, -2.6, GW.L, 5.2); teleLine(c, k); c.beginPath(); c.moveTo(0, -2.6); c.lineTo(GW.L, -2.6); c.moveTo(0, 2.6); c.lineTo(GW.L, 2.6); c.stroke();
          const sag = 9 * (1 - k * .8); c.strokeStyle = '#7a3020'; c.lineWidth = .9; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(40 * (.4 + k * .6), sag, 70 * (.4 + k * .6), 0); c.stroke(); // the rope flies out, slack
          c.strokeStyle = '#b05a3a'; c.lineWidth = .35; c.setLineDash([1.2, 1]); c.stroke(); c.setLineDash([]);
        } else { if (f < end) { teleFill(c, 1, true); c.fillRect(0, -2.6, GW.L, 5.2); }
          c.strokeStyle = '#8a3a24'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, 0); c.lineTo(GW.L, 0); c.stroke(); c.strokeStyle = '#e0a070'; c.lineWidth = .35; c.setLineDash([1.4, 1]); c.stroke(); c.setLineDash([]); }
        c.restore();
      }
      c.restore();
    }
  };
  MOB.rope.side = function (c, z, a) {
    const w = z.waves && z.waves[z.waves.length - 1];
    if (w && z.t - w.t0 < z.fw + .4) { const h = Math.min(sideRoom() * 1.15, 30), f = z.t - w.t0 > z.fw - .25 ? 3 : 2; sheet(c, 'mob/rope', 4, f, sideX(z.side), z.y + h * .45, h, { ay: 1, flip: z.side === 1, a }); return; }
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
  MOBS.rope.desc += de ? ' Zuletzt wirft er <b class="r">Fächer aus sechs Seilen</b>, einen nach dem anderen, das mittlere auf dich: Weich jedes Mal in eine Lücke aus. Der letzte Fächer <b class="r">schwingt</b> zur Seite: Geh mit seiner Lücke mit.' : ' Last, he throws <b class="r">fans of six ropes</b>, one after another, the middle one at you: step into a gap each time. The last fan <b class="r">swings</b> to one side: move with its gap.';
  MOBS.hand.desc += de ? ' Er folgt dir auch noch rot; in dem Moment, in dem er <b>stehen bleibt</b>, weich aus.' : ' It follows you even while red; the moment it <b>stops</b>, step away.';
  MOBS.hound.desc = de ? '<b>Zwei</b> Hunde steigen aus der Asche und <b class="r">springen dich</b> abwechselnd an, wieder und wieder, kaum eine Pause dazwischen. Jeder Sprung zeigt zuerst seine Linie: Geh von ihr.' : '<b>Two</b> hounds rise from the ash and <b class="r">lunge at you</b> in turn, again and again, hardly a breath between. Each lunge shows its line first: step off it.';
  MOBS.knight.desc = de ? '<b>Zwei</b> Ritter gehen auf dich zu und wechseln sich ab: Jeder <b class="r">schlägt drei Mal hintereinander</b>, jeder Hieb neu gezielt. Jeder Bogen ist zuerst markiert: Geh hinter ihn oder außer Reichweite.' : '<b>Two</b> knights walk at you and take turns: each <b class="r">cuts three times in a row</b>, each cut aimed anew. Every arc is marked first: get behind it or out of reach.';
  DN_DESC.moth = de ? '<b>Zwei</b> riesige Motten zielen mit weißen Linien und <b class="r">stürzen</b> abwechselnd auf dich zu, wieder und wieder in schnellem Takt. Ihr glühender Staub bleibt kurz in der Luft.' : '<b>Two</b> great moths lock on with white lines and <b class="r">dash</b> at you in turn, again and again in a quick rhythm. Their burning dust stays in the air for a moment.';
  PAT_DESC.moth = DN_DESC.moth;

  const orr = de ? 'Planeten kreisen um die Sonne. Ein roter Strahl zeigt, wo der nächste Planet ankommt und <b class="r">feuert</b>. Zuletzt fliegen die Planeten aus der Bahn, und die Sonne sendet einen Ring: Schlüpf durch eine Lücke.'
    : 'Planets circle the sun. A red ray shows where the next planet arrives and <b class="r">fires</b>. Last, the planets fly off their orbits and the sun sends out a ring: slip through a gap.';
  RELIC_DESC.orrery = orr; if (HAZARDS.orrery) HAZARDS.orrery.desc = orr;
}

// ---- the Ash Hound, repainted (v58): a starved grave-dog of the old games. Hide stretched over bone, the ribs open to the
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

// ================================================================ v60: the hound, the knight and the moth attack in fast chains
// (the parry, its lesson and the homing are gone). Each strike is still marked before it comes, so every one can be
// dodged, but they come one after another with hardly a breath between them.
// ---- the Ash Hound: lands, turns and lunges again at once, six to eight times
MOB.hound.spawn = function (d) {
  const p = farPoint(36, 12), n = d < 4.6 ? 8 : 10, w0 = twarn(.72), wN = clamp(.52 - (d - 4) * .03, .44, .52); // v61: faster (was 6/8 lunges, .5-.62 s)
  newHaz('hound', .7 + w0 + .25 + (n - 1) * (wN + .25) + .7, { x: p.x, y: p.y, ang: Math.atan2(H.y - p.y, H.x - p.x), n, i: 0, ph: 'rise', t1: 0, warnT: w0, wN, sx: p.x, sy: p.y, tx: p.x, ty: p.y, orb: 1 });
  Snd.rumble(.5); Snd.fx('roar', .25, 1.6);
};
function houndAim(z) {
  const a2 = Math.atan2(H.y - z.y, H.x - z.x), L = Math.min(70, Math.hypot(H.x - z.x, H.y - z.y) + 22);
  z.sx = z.x; z.sy = z.y; z.tx = clamp(z.x + Math.cos(a2) * L, 5, 95); z.ty = clamp(z.y + Math.sin(a2) * L, 5, 95); z.ang = a2; z.ph = 'aim'; z.t1 = z.t; Snd.fx('roar', .22, 1.9 + z.i * .04);
}
MOB.hound.upd = function (z, h) {
  const e = z.t - z.t1, hr = hitR();
  if (z.ph === 'rise') { if (z.t >= (z.rise || .7)) houndAim(z); return false; }
  if (z.ph === 'aim') {
    if (e < z.warnT * (z.i ? .25 : .45)) { /* the quick lunges lock sooner, so the short warning still leaves time to step off */ const a2 = Math.atan2(H.y - z.sy, H.x - z.sx), L = Math.min(70, Math.hypot(H.x - z.sx, H.y - z.sy) + 22); z.tx = clamp(z.sx + Math.cos(a2) * L, 5, 95); z.ty = clamp(z.sy + Math.sin(a2) * L, 5, 95); z.ang = a2; }
    if (e >= z.warnT) { z.ph = 'dash'; z.t1 = z.t; Snd.fx('hit-slash2', .45, .85 + z.i * .03); G.shake = Math.max(G.shake, .25); }
    return false;
  }
  if (z.ph === 'dash') {
    const k = ease3(clamp(e / .17, 0, 1)), px = z.x, py = z.y; z.x = lerp(z.sx, z.tx, k); z.y = lerp(z.sy, z.ty, k);
    if (segPointDist(px, py, z.x, z.y, H.x, H.y) < 5 + hr * .4 && strike()) return true;
    if (e >= .17) { z.ph = 'rest'; z.t1 = z.t; burstParts(z.x, z.y, 7, '#5a4e46', 18, .35); }
    return false;
  }
  if (z.ph === 'rest' && e >= .06) { z.i++; if (z.i >= z.n) { z.ph = 'gone'; z.t1 = z.t; } else { z.warnT = z.wN; houndAim(z); } }
  return false;
};
// ---- the Grave Knight: closes in, then cuts in combos of three, each cut aimed anew and a step closer
MOB.knight.spawn = function (d) {
  const p = farPoint(34, 14), nC = d < 4.6 ? 3 : 4, w0 = twarn(.72), wN = clamp(.5 - (d - 4) * .02, .44, .5); // v61: faster (was 2/3 combos, .52-.58 s)
  newHaz('knight', .6 + nC * (1.05 + w0 + .2 + .2 + 2 * (wN + .2 + .2)) + .6, { x: p.x, y: p.y, n: nC, i: 0, c: 0, ph: 'rise', t1: 0, w0, wN, warnT: w0, face: Math.atan2(H.y - p.y, H.x - p.x), sp: 40 + d * 3 });
  Snd.fx('door', .35, .6);
};
{ const _ku = MOB.knight.upd;
  MOB.knight.upd = function (z, h) {
    const e = z.t - z.t1;
    if (z.ph === 'recover' && e >= .12) { // the next cut of the combo, or back to walking
      if (z.c < 2) { z.c++; z.lock = Math.atan2(H.y - (z.y - 3), H.x - z.x); z.warnT = z.wN; const dd = Math.hypot(H.x - z.x, H.y - z.y + 3);
        if (dd > 12) { z.x = clamp(z.x + (H.x - z.x) / dd * 4, 8, 92); z.y = clamp(z.y + (H.y - z.y + 3) / dd * 4, 10, 92); }
        z.ph = 'wind'; z.t1 = z.t; Snd.charge(z.warnT); return false; }
      z.c = 0; z.warnT = z.w0; z.i++; if (z.i >= z.n) { z.ph = 'gone'; z.t1 = z.t; } else { z.ph = 'walk'; z.t1 = z.t; } return false;
    }
    if (z.ph === 'recover') return false; // the original would count a whole swing here
    return _ku.call(this, z, h);
  }; }
// ---- Moth to the Flame: more dashes, faster, and the next aim comes sooner
{ const _ms = DN.moth.spawn, _mu = DN.moth.upd;
  DN.moth.spawn = function (d) { const z = _ms.call(this, d), q = dnQ(d); z.n = Math.round(8 + q * 3); z.sp = 230 + q * 70; z.leadN = clamp(.64 - q * .08, .55, .64); /* v61: faster */ return z; };
  DN.moth.upd = function (z, h) {
    if (z.k >= 1 && z.leadN) z.lead = z.leadN;
    if (!(z.k >= 1 && z.ph === 'aim' && z.ft >= z.lead * .3)) { if (z.ph !== 'aim') z.lk = null; return _mu.call(this, z, h); }
    // v61: the quick dives fix their aim at 30 % of the wind-up (the dance's own rule is 62 %), so the white line comes early enough to step off
    if (!z.lk) { z.lk = { x: H.x, y: H.y }; z.locked = true; Snd.fx('parry', .3, 1.2); }
    const hx = H.x, hy = H.y; H.x = z.lk.x; H.y = z.lk.y;
    try { return _mu.call(this, z, h); } finally { H.x = hx; H.y = hy; }
  }; }

// ================================================================ v61: spells without mana, and half their damage
// There is no FP any more. Now and then (every 24-38 s, the first after 14-24 s) one of your equipped spells
// appears in the arena as a sigil; touch it to cast. Damage spells (and their burning) do half of what they did.
for (const id in SPELLS) { const S = SPELLS[id];
  if (S.kind === 'dmg' || S.kind === 'purge') S.pow *= .5;
  if (S.pct) S.pct *= .5; if (S.burnPct) S.burnPct *= .5; }
/* v62: the timer is gone; spells charge from your hits (see the v62 block below) */
{ const st = document.createElement('style'); st.textContent = '#hFP{display:none!important}.spchip.nofp{opacity:1}'; document.head.appendChild(st); }

// ================================================================ v62: spells charge from your hits
// Every weapon hit on the foe fills a bar under the arena, one per equipped spell (up to four). How many hits a spell
// needs follows its rarity and its damage (spellNeed). A full bar puts the spell's sigil in the arena, and the sigil
// stays until you touch it; then the bar starts again from empty. A Grey Buckler block counts as a hit, Kindle adds half.
function spellNeed(id) {
  const S = SPELLS[id]; if (!S) return 5;
  let n = 2 + S.r;
  if (S.kind === 'dmg' || S.kind === 'purge') n += Math.round(S.pow * (S.n || 1) / 50);
  else if (S.kind === 'pct') n += 3;
  return clamp(n, 3, 11);
}
const spOut = (id) => W.swords.some((s) => s.kind === 'spell' && s.spell === id);
function spellCharge(k) {
  if (!R || !R.spells || G.phase !== 'play') return;
  for (const sl of R.spells) {
    if (sl.ready) continue;
    sl.need = sl.need || spellNeed(sl.id); sl.ch = Math.min(sl.need, (sl.ch || 0) + k);
    if (sl.ch >= sl.need - 1e-6) { sl.ready = true; Snd.fx('parry', .3, 1.7); }
  }
}
{ const _slC = startLevel; startLevel = function (cfg) { _slC(cfg); if (R && R.spells) for (const sl of R.spells) { sl.ch = 0; sl.need = spellNeed(sl.id); sl.ready = false; sl.cd = 1e9; } }; }
{ const _lhC = landHit; landHit = function (f) { _lhC(f); if (f.kind === 'sword' && R && R.boss) spellCharge(1); }; }
{ const _csC = castSpell; castSpell = function (sw) { const sl = R && R.spells && R.spells.find((q) => q.id === sw.spell); if (sl) { sl.ready = false; sl.ch = 0; } return _csC(sw); }; }
{ const _uC = update;
  update = function (h) {
    if (R && R.spells && R.spells.length && G.phase === 'play') {
      R.fp = 1e9;
      for (const sl of R.spells) sl.cd = sl.ready && !spOut(sl.id) ? 0 : 1e9; // the game's own loop puts the sigil down when cd is 0
      for (const s of W.swords) if (s.kind === 'spell') { s.life = 1e9; // a charged sigil waits for you
        if (!s.told) { s.told = true; pop(s.x, s.y - 7, tl('SPELL READY'), SCHOOL[SPELLS[s.spell].school].col); } }
    }
    _uC(h);
  }; }
function spellRowHTML() {
  perkrowEl.dataset.n = R.spells.length;
  return R.spells.map((sl) => { const S = SPELLS[sl.id], need = sl.need || spellNeed(sl.id), k = sl.ready ? 1 : clamp((sl.ch || 0) / need, 0, 1);
    return `<span class="spbar${sl.ready ? ' rdy' : ''}${S.name.length > 16 || /\S{15}/.test(S.name) ? ' lng' : ''}" style="--c:${SCHOOL[S.school].col};--k:${k.toFixed(3)};--n:${need}"><i></i><b>${S.name}</b></span>`; }).join('');
}
{ const st = document.createElement('style');
  st.textContent = `#perkrow{left:8px;right:8px;gap:5px;align-items:stretch}
.spbar{position:relative;flex:0 1 auto;min-width:96px;max-width:calc((100% - 5px) / 2);height:22px;box-sizing:border-box;padding:0 9px;display:flex;align-items:center;justify-content:center;overflow:hidden;
  border:1px solid color-mix(in srgb,var(--c) 42%,transparent);background:rgba(0,0,0,.6);font:600 10px var(--serif);letter-spacing:.06em;color:color-mix(in srgb,var(--c) 75%,#fff)}
.spbar i{position:absolute;inset:0;transform-origin:0 50%;transform:scaleX(var(--k));background:linear-gradient(180deg,color-mix(in srgb,var(--c) 72%,transparent),color-mix(in srgb,var(--c) 34%,transparent))}
.spbar::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0,transparent calc(100% / var(--n) - 1px),rgba(0,0,0,.55) calc(100% / var(--n) - 1px),rgba(0,0,0,.55) calc(100% / var(--n)));z-index:1}
.spbar::after{content:'';position:absolute;left:0;right:0;bottom:0;height:2px;transform-origin:0 50%;transform:scaleX(var(--k));background:var(--c);box-shadow:0 0 6px var(--c);z-index:1}
.spbar b{position:relative;z-index:2;font-weight:600;text-transform:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 2px #000,0 0 3px #000}
.spbar.rdy{border-color:var(--c);color:#fff;animation:spRdy 1s ease-in-out infinite}
.spbar.rdy::before{display:none}
@keyframes spRdy{50%{box-shadow:0 0 12px color-mix(in srgb,var(--c) 75%,transparent),inset 0 0 8px color-mix(in srgb,var(--c) 60%,transparent)}}
#perkrow[data-n="3"] .spbar,#perkrow[data-n="4"] .spbar{flex:1 1 0;min-width:0;max-width:calc((100% - 15px) / 3);padding:0 4px;font-size:8.5px;letter-spacing:.02em}
#perkrow[data-n="3"] .spbar b,#perkrow[data-n="4"] .spbar b{white-space:normal;line-height:1.08;text-align:center;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;font-size:8px;letter-spacing:0}
#perkrow[data-n="3"] .spbar.lng b,#perkrow[data-n="4"] .spbar.lng b{font-size:6.8px;overflow-wrap:anywhere}`;
  document.head.appendChild(st); }

// ================================================================ v63: the dog-like foes come in pairs
// Two Ash Hounds, two Grave Knights, two moths. They take turns: the second hound and the second moth start half a
// beat later, so their strikes alternate; a knight never raises its sword while the other one is cutting.
{ const _hs = MOB.hound.spawn;
  MOB.hound.spawn = function (d) {
    const i0 = W.haz.length; _hs.call(this, d); const a = W.haz[i0]; if (!a || a.kind !== 'hound') return;
    a.n = d < 4.6 ? 6 : 7; const off = (a.wN + .23) / 2, cyc = a.wN + .25;
    const p = farPoint(36, 12), b = newHaz('hound', 0, Object.assign({}, a, { x: p.x, y: p.y, sx: p.x, sy: p.y, tx: p.x, ty: p.y, ang: Math.atan2(H.y - p.y, H.x - p.x), rise: .7 + off, t: 0 }));
    a.life = .7 + a.warnT + .25 + (a.n - 1) * cyc + .7; b.life = a.life + off; a.pair = b; b.pair = a;
  }; }
{ const _ks = MOB.knight.spawn, _ku2 = MOB.knight.upd, busy = (q) => q && W.haz.includes(q) && (q.ph === 'wind' || q.ph === 'swing' || q.ph === 'recover');
  MOB.knight.spawn = function (d) {
    const i0 = W.haz.length; _ks.call(this, d); const a = W.haz[i0]; if (!a || a.kind !== 'knight') return;
    a.n = d < 4.6 ? 1 : 2; const p = farPoint(34, 14), b = newHaz('knight', 0, Object.assign({}, a, { x: p.x, y: p.y, face: Math.atan2(H.y - p.y, H.x - p.x), t: 0 }));
    a.life = b.life = 99; a.pair = b; b.pair = a;
  };
  MOB.knight.upd = function (z, h) {
    if (z.ph === 'gone') { if (!z.goneT) { z.goneT = 1; z.life = Math.min(z.life, z.t + .6); } return false; }
    if (z.ph === 'walk' && busy(z.pair)) { // wait for the other knight's combo, still closing in
      const dx = H.x - z.x, dy = H.y - z.y, dd = Math.hypot(dx, dy) || 1; z.face = Math.atan2(dy, dx);
      if (dd > 24) { z.x = clamp(z.x + dx / dd * z.sp * .6 * h, 8, 92); z.y = clamp(z.y + dy / dd * z.sp * .6 * h, 10, 92); }
      return false;
    }
    return _ku2.call(this, z, h);
  }; }
{ const _ms2 = DN.moth.spawn, _mu2 = DN.moth.upd;
  DN.moth.spawn = function (d) {
    const a = _ms2.call(this, d); let b = _ms2.call(this, d), k = 0;
    while (k++ < 8 && Math.hypot(b.x0 - a.x0, b.y0 - a.y0) < 50) { W.haz.splice(W.haz.indexOf(b), 1); b = _ms2.call(this, d); } // from another wall
    a.n = b.n = Math.round(a.n * .7); b.ph = 'wait'; b.delay = (a.leadN + .3) / 2; a.pair = b; b.pair = a; b.second = true;
    return a;
  };
  DN.moth.upd = function (z, h) {
    if (z.ph === 'wait') { z.ft += h; if (z.ft >= z.delay) { z.ph = 'in'; z.ft = 0; } return false; }
    const r = _mu2.call(this, z, h);
    const o = z.pair; if (!z.second && o && W.haz.includes(o) && o.life > o.t + .06) z.life = Math.max(z.life, z.t + .1); // the attack lasts until both moths are gone
    return r;
  }; }

// ================================================================ v64
// ---- Kneeling Vow: one spear at a time. The next spear only flies once the last one has struck, but they come
// quicker and faster, so it is still a test of reflexes. The marks are richer: every spear shows where on your shield
// it will land (a bracket on the ring), and a spear that goes round you shows its whole path with running chevrons,
// a ghost of the spear where it turns in, and the side it will strike from.
DN.vow.spawn = function (d) {
  const q = dnQ(d), n = Math.round(10 + q * 6), sp = 84 + q * 34, dirs = q > .45 ? 8 : 4, sps = [];
  let t = 1.15, last = -1, end = 0, prevEnd = 0;
  for (let i = 0; i < n; i++) {
    let k; do k = Math.floor(Math.random() * dirs); while (k === last && Math.random() < .8); last = k;
    const s = { a: k / dirs * TAU - Math.PI / 2, gold: i > 1 && i < n - 1 && Math.random() < .16 + q * .22, lead: twarn(.62), st: 0, turn: Math.random() < .5 ? 1 : -1 };
    s.sp = sp * (s.gold ? .92 : 1);
    s.t0 = Math.max(t, prevEnd + .14); // only once the last spear has struck
    prevEnd = s.t0 + vowFlight(s); end = Math.max(end, prevEnd); t = s.t0;
    sps.push(s);
  }
  popAllBullets();
  for (const o of W.haz) if (RELIC[o.kind] && o.st !== 'out') { o.st = 'out'; o.t = 0; }
  const z = newHaz('vow', end + .4, { sps, beat: .5, sa: -Math.PI / 2, sx: 0, sy: -6, gx: H.x, gy: H.y, hx: H.x, hy: H.y, st: 'on' });
  hold(z, (h) => vowBend(z, h));
  Snd.fx('kindle', .35, 1.4);
  return z;
};
/* v65: the v64 extra marks (brackets, chevrons, ghost spear) were taken out again at the user's request */
DN_DESC.vow = (typeof LANG !== 'undefined' && LANG === 'de') ? 'Deine Seele <b class="g">kniet</b> in der Mitte und hebt einen Schild. <b>Drück in Richtung eines Speers</b>, um ihn abzuwehren. Die Speere kommen <b class="r">einer nach dem anderen</b>, schnell. Goldene Speere schwingen herum und treffen von der anderen Seite.'
  : 'Your soul <b class="g">kneels</b> in the middle and takes up a shield. <b>Push toward a spear</b> to face it. Spears come <b class="r">one after another</b>, fast. Gold spears swing round and strike from the other side.';
if (typeof PAT_DESC !== 'undefined') PAT_DESC.vow = DN_DESC.vow;

// ---- no glowing slash and ring over the foe when you strike it
wgSlash = function () {};

// ---- the Grave Knight is gone
delete MOBS.knight;
MOB_KINDS.forEach((l) => { const i = l.indexOf('knight'); if (i >= 0) l.splice(i, 1); if (l.length < 2) l.unshift(l.includes('orb') ? 'purse' : 'orb'); });
{ const _slK = startLevel; startLevel = function (cfg) { _slK(cfg); if (R && R.mobs) R.mobs = R.mobs.filter((k) => k !== 'knight'); }; }

// ---- the Orrery Mite comes with a second one; they fire in turns
{ const _os = MOB.orb.spawn;
  MOB.orb.spawn = function (d) {
    const i0 = W.haz.length; _os.call(this, d); const a = W.haz[i0]; if (!a || a.kind !== 'orb') return;
    a.cnt = Math.max(9, a.cnt - 3);
    let p = farPoint(26, 16), g = 0; while (g++ < 20 && Math.hypot(p.x - a.x, p.y - a.y) < 34) p = farPoint(26, 16);
    const half = (a.warnT + .25) / 2;
    const b = newHaz('orb', 0, Object.assign({}, a, { x: p.x, y: p.y, k: 0, offK: undefined, off: 0 }));
    b.st = 'on'; b.t = -half; b.life = a.life; a.pair = b; b.pair = a; // it digs out half a volley later
  };
  const _ou = MOB.orb.upd, _odr = MOB.orb.draw;
  MOB.orb.upd = function (z, h) { return z.t < 0 ? false : _ou.call(this, z, h); };
  MOB.orb.draw = function (c, z, a) { if (z.t >= 0) _odr.call(this, c, z, a); }; }

// ---- curving shots: b.curl turns a shot's flight (rad/s) until b.curlEnd
{ const _uCurl = update;
  update = function (h) {
    if (R && G.phase === 'play' && !(R.slowT > 0)) for (const b of W.bullets) if (b.curl && b.t < b.curlEnd) {
      const c = Math.cos(b.curl * h * (R.speedK || 1)), s = Math.sin(b.curl * h * (R.speedK || 1)), vx = b.vx; b.vx = vx * c - b.vy * s; b.vy = vx * s + b.vy * c; }
    _uCurl(h);
  }; }

// ---- Bone Archer: her arrows bend. A fan of curving arrows sweeps in from both sides and meets where you are
// heading; the paths are drawn while she aims (red while she follows you, white once she has locked)
const ARC_OFF = [0, .34, -.34, .62, -.62, .86, -.86];
function archerPlan(z) { // each arrow: its heading and how fast it turns so that all of them meet at distance D
  const per = Math.min(ARC_OFF.length, z.per + 1), D = z.D || 50, out = [];
  for (let i = 0; i < per; i++) { const th = ARC_OFF[i], L = th ? D * th / Math.sin(th) : D; out.push({ a: z.ang + th, curl: th ? -2 * th * z.sp / L : 0, T: L / z.sp }); }
  return out;
}
{ const _au = MOB.archer.upd, _adr = MOB.archer.draw;
  MOB.archer.upd = function (z, h) {
    const e = z.t - z.t1;
    if (z.ph === 'aim' && e < z.aimT * .66) { const ox = z.x + Math.cos(z.ang) * 9, oy = z.y - 3.6 + Math.sin(z.ang) * 9, T = clamp(Math.hypot(H.x - ox, H.y - oy) / z.sp, .1, .6);
      z.D = clamp(Math.hypot(H.x + H.vx * T - ox, H.y + H.vy * T - oy), 24, 85); }
    if (z.ph === 'gone' && !z.goneL) { z.goneL = true; z.life = Math.min(z.life, z.t + .5); }
    if (z.ph !== 'fire') return _au.call(this, z, h);
    if (!z.fired) { z.fired = true; const ox = z.x + Math.cos(z.ang) * 9, oy = z.y - 3.6 + Math.sin(z.ang) * 9;
      for (const p of archerPlan(z)) shot(ox, oy, Math.cos(p.a) * z.sp, Math.sin(p.a) * z.sp, 1.25, { shape: 'shard', curl: p.curl, curlEnd: p.T * 1.15 });
      Snd.fx('bowshot', .5, 1); }
    if (e >= .3) { z.fired = false; z.ph = 'vanish'; z.t1 = z.t; }
    return false;
  };
  MOB.archer.draw = function (c, z, a) {
    _adr.call(this, c, z, a);
    if (z.ph !== 'aim' || !z.D) return;
    const e = z.t - z.t1, k = clamp(e / z.aimT, 0, 1), locked = e >= z.aimT * .66, ox = z.x + Math.cos(z.ang) * 9, oy = z.y - 3.6 + Math.sin(z.ang) * 9;
    c.save(); c.globalAlpha = a * (.25 + .6 * k); c.strokeStyle = locked ? '#fff4e6' : '#ff6a4a'; c.lineWidth = locked ? .55 : .4; c.setLineDash(locked ? [1.8, 1] : [1.1, 1.4]);
    for (const p of archerPlan(z)) { let x = ox, y = oy, an = p.a; const st = p.T * 1.15 / 14; c.beginPath(); c.moveTo(x, y);
      for (let i = 0; i < 18; i++) { const tt = i * st; if (tt < p.T * 1.15) an += p.curl * st; x += Math.cos(an) * z.sp * st; y += Math.sin(an) * z.sp * st; c.lineTo(x, y); } c.stroke(); }
    c.setLineDash([]); c.restore();
  }; }
{ const _as2 = MOB.archer.spawn; MOB.archer.spawn = function (d) { _as2.call(this, d); const z = W.haz[W.haz.length - 1]; if (z && z.kind === 'archer') { z.per = Math.max(z.per, d < 4.6 ? 5 : 6); z.life += 1; } }; }

// ---- Purse Strider: more volleys, closer together (the next one is marked while the last still lands), one coin
// thrown at you and one where you are heading, and every coin bounces once to a second spot, marked from the start
MOB.purse.spawn = function (d) {
  const p = farPoint(30, 16), warn = twarn(1), n = d < 4.6 ? 6 : 7, per = d < 4.6 ? 7 : 8, gap = warn * .62;
  newHaz('purse', .6 + (n - 1) * gap + warn + .55 + .5, { x: p.x, y: p.y, n, per, k: 0, warnT: warn, gap, coins: [] });
  Snd.fx('fog', .25, 1.6);
};
MOB.purse.upd = function (z) {
  const hr = hitR(), BT = .55;
  while (z.k < z.n && z.t >= .6 + z.k * z.gap) {
    z.k++; Snd.coin(2);
    const tg = [{ x: clamp(H.x, 7, 93), y: clamp(H.y, 7, 93) }, { x: clamp(H.x + H.vx * .6, 7, 93), y: clamp(H.y + H.vy * .6, 7, 93) }];
    if (Math.hypot(tg[1].x - tg[0].x, tg[1].y - tg[0].y) < 10) tg.pop();
    while (tg.length < z.per) { let p = farPoint(14, 8), g = 0; while (g++ < 20 && tg.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 15)) p = farPoint(14, 8); tg.push(p); }
    for (const q of tg) { const ba = rand(0, TAU), bd = rand(15, 22); z.coins.push({ x: q.x, y: q.y, bx: clamp(q.x + Math.cos(ba) * bd, 7, 93), by: clamp(q.y + Math.sin(ba) * bd, 7, 93), t0: z.t, hit: false, hit2: false }); }
  }
  for (const q of z.coins) { const s = z.t - q.t0 - z.warnT; if (s < 0) continue;
    if (!q.hit) { q.hit = true; Snd.fx('hit-crush', .3, 1.3); Snd.coin(5); burstParts(q.x, q.y, 6, '#b8a070', 20, .35); }
    if (s < .18 && Math.hypot(H.x - q.x, H.y - q.y) < 6 + hr * .3) { if (strike()) return true; }
    const s2 = s - BT; if (s2 < 0) continue;
    if (!q.hit2) { q.hit2 = true; Snd.fx('hit-crush', .22, 1.6); burstParts(q.bx, q.by, 5, '#b8a070', 16, .3); }
    if (s2 < .16 && Math.hypot(H.x - q.bx, H.y - q.by) < 5 + hr * .3) { if (strike()) return true; } }
  return false;
};
MOB.purse.draw = function (c, z, a) {
  const BT = .55;
  c.save(); c.globalAlpha = a;
  for (const q of z.coins) {
    const k = (z.t - q.t0) / z.warnT, s = z.t - q.t0 - z.warnT, s2 = s - BT; if (s2 > .6) continue;
    if (s < 0) { teleFill(c, k); c.beginPath(); c.arc(q.x, q.y, 6, 0, TAU); c.fill(); teleLine(c, k); c.stroke(); }
    else if (s < .18) { teleFill(c, 1, true); c.beginPath(); c.arc(q.x, q.y, 6, 0, TAU); c.fill(); }
    if (s2 < 0) { // the bounce to come: a smaller ring and a dotted hop
      const k2 = clamp((z.t - q.t0) / (z.warnT + BT), 0, 1); teleFill(c, k2 * .8); c.beginPath(); c.arc(q.bx, q.by, 5, 0, TAU); c.fill(); teleLine(c, k2); c.setLineDash([1, 1]); c.stroke();
      c.strokeStyle = `rgba(220,190,130,${(.2 + .4 * k2).toFixed(3)})`; c.lineWidth = .35; c.beginPath(); c.moveTo(q.x, q.y); c.quadraticCurveTo((q.x + q.bx) / 2, Math.min(q.y, q.by) - 9, q.bx, q.by); c.stroke(); c.setLineDash([]); }
    else if (s2 < .16) { teleFill(c, 1, true); c.beginPath(); c.arc(q.bx, q.by, 5, 0, TAU); c.fill(); }
    let cx, cy, rr;
    if (s < 0) { const f = clamp(k, 0, 1); cx = lerp(z.x, q.x, f); cy = lerp(z.y - 8, q.y, f) - Math.sin(Math.PI * f) * 22; rr = 2.6 + Math.sin(Math.PI * f) * 1.2; }
    else if (s2 < 0) { const f = clamp(s / BT, 0, 1); cx = lerp(q.x, q.bx, f); cy = lerp(q.y, q.by, f) - Math.sin(Math.PI * f) * 9; rr = 2.7; }
    else { cx = q.bx; cy = q.by; rr = 2.8; c.globalAlpha = a * (s2 > .3 ? 1 - (s2 - .3) / .3 : 1); }
    c.fillStyle = '#9a8f78'; c.strokeStyle = '#3a3226'; c.lineWidth = .4; c.beginPath(); c.ellipse(cx, cy, rr, rr * (s2 >= 0 ? .55 : .8), 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#2a2218'; c.fillRect(cx - rr * .28, cy - rr * .2, rr * .56, rr * .4); c.globalAlpha = a;
  }
  const tossing = z.coins.some((q) => z.t - q.t0 < .3), f = z.t < .55 ? 0 : tossing ? 3 : 2;
  sheet(c, 'mob/purse', 4, f, z.x, z.y + 4, 16, { ay: .8, flip: H.x < z.x, a: z.t < .5 ? z.t / .5 : 1 });
  c.restore();
};

// ---- Quarry Hand: it hunts faster, hits a wider spot, comes more often, and every slam cracks the ground in a
// cross (or an X) out from where it lands; the cracks are marked while it hovers
MOB.hand.spawn = function (d) {
  const n = d < 4.6 ? 6 : 7, track = .42, lock = .7;
  newHaz('hand', .5 + n * (track + lock + .45) + .2, { n, i: 0, track, lock, fix: .4, x: clamp(H.x, 10, 90), y: clamp(H.y, 10, 90), t1: .5, ph: 'track', r: 9.5, rot: 0 });
  Snd.fx('hit-crush2', .35, .7);
};
{ const _hu = MOB.hand.upd, _hd2 = MOB.hand.draw, CR = 34;
  MOB.hand.upd = function (z, h) {
    if (z.ph === 'track' && z.t - z.t1 < h * 1.5) z.rot = z.i % 2 ? Math.PI / 4 : 0;
    if (z.ph === 'track' && z.i < z.n) { // a quicker hunt than before
      const tx = clamp(H.x + H.vx * .14, 9, 91), ty = clamp(H.y + H.vy * .14, 9, 91), dx = tx - z.x, dy = ty - z.y, dd = Math.hypot(dx, dy), mv = Math.min(dd, 40 * h); if (dd > .01) { z.x += dx / dd * mv; z.y += dy / dd * mv; } }
    const ph0 = z.ph, r = _hu.call(this, z, h); if (r) return true;
    if (z.ph === 'slam' || (ph0 === 'slam')) { const e = z.t - z.t1;
      if (z.ph === 'slam' && e > .04 && e < .26) { const hr = hitR();
        for (let j = 0; j < 4; j++) { const an = z.rot + j * Math.PI / 2, x0 = z.x + Math.cos(an) * z.r, y0 = z.y + Math.sin(an) * z.r;
          if (segPointDist(x0, y0, z.x + Math.cos(an) * CR, z.y + Math.sin(an) * CR, H.x, H.y) < 1.9 + hr * .4) { if (strike()) return true; } } } }
    if (z.ph === 'slam' && z.t - z.t1 >= .45 && z.i < z.n) { z.i++; z.ph = 'track'; z.t1 = z.t; } // a shorter rest after each slam
    return false;
  };
  MOB.hand.draw = function (c, z, a) {
    _hd2.call(this, c, z, a);
    if (z.i >= z.n) return;
    const e = z.t - z.t1;
    if (z.ph !== 'lock' && !(z.ph === 'slam' && e < .35)) return;
    c.save(); c.globalAlpha = a;
    for (let j = 0; j < 4; j++) { const an = z.rot + j * Math.PI / 2; c.save(); c.translate(z.x, z.y); c.rotate(an);
      if (z.ph === 'lock') { const k = clamp(e / z.lock, 0, 1); teleFill(c, k); c.fillRect(z.r, -1.9, CR - z.r, 3.8); teleLine(c, k); c.strokeRect(z.r, -1.9, CR - z.r, 3.8); }
      else { const k = clamp(e / .26, 0, 1); if (e < .26) { teleFill(c, 1, true); c.fillRect(z.r, -1.9, (CR - z.r) * Math.min(1, k * 2), 3.8); }
        c.strokeStyle = `rgba(40,30,22,${(.9 * (1 - clamp((e - .2) / .15, 0, 1))).toFixed(3)})`; c.lineWidth = .8; c.beginPath(); c.moveTo(z.r, 0);
        for (let s = 1; s <= 6; s++) c.lineTo(z.r + (CR - z.r) * s / 6 * Math.min(1, k * 2), (s % 2 ? 1 : -1) * .7); c.stroke(); }
      c.restore(); }
    c.restore();
  }; }
{ const de = typeof LANG !== 'undefined' && LANG === 'de';
  MOBS.archer.desc = de ? 'Erscheint, zielt und schießt einen <b class="r">Fächer gebogener Pfeile</b>, die sich dort treffen, wohin du läufst. Ihre Bahnen sind vorher eingezeichnet: Raus aus der Linse, bevor sie sich schließt.'
    : 'Appears, aims and looses a <b class="r">fan of bending arrows</b> that meet where you are heading. Their paths are drawn first: get out of the lens before it closes.';
  MOBS.purse.desc = de ? 'Wirft <b class="r">Münzsalven</b>, eine dicht nach der anderen, eine auf dich, eine dorthin, wohin du läufst. Jede Münze <b class="r">springt einmal</b> weiter auf den kleineren Kreis.'
    : 'Throws <b class="r">volleys of coins</b>, one close after another, one at you and one where you are heading. Every coin <b class="r">bounces once</b> onto the smaller ring.';
  MOBS.hand.desc = de ? 'Eine Hand jagt dich und <b class="r">schlägt zu</b>; der weiße Ring zeigt den Moment. Jeder Schlag reißt den Boden <b class="r">im Kreuz</b> auf: Bleib aus den markierten Rissen.'
    : 'A hand hunts you and <b class="r">slams down</b>; the white ring shows the moment. Every slam cracks the ground <b class="r">in a cross</b>: keep out of the marked cracks.';
}

// ---- v66 Arrow volleys: always reachable. The open lane was marked only .5 s before the arrows left the wall and
// could jump 32 units, so a Soul standing near that wall could not reach it. Now each lane is marked .9 s ahead, moves
// at most 20 units from the last one, and the second round comes from the same side as the first.
{ let lastDir = null, lastT = -9;
  PAT.arrows.make = function (d, den) {
    let acc = .2, gc = clamp(H.x + rand(-12, 12), 15, 85); const iv = 1.5 / (1 + .1 * (d - 1)) / den, sp = 34 + 3.4 * d, lane = Math.max(14, 20 - d), WARN = .9;
    const dir = R.t - lastT < 3 && lastDir != null ? lastDir : d < 2.4 ? 0 : randi(0, 3); lastDir = dir;
    if (dir >= 2) gc = clamp(H.y + rand(-12, 12), 15, 85);
    return { dur: 6, upd(p, dt) { lastT = R.t; acc += dt; while (acc >= iv) { acc -= iv; if (p.t > p.dur - 1.6) continue;
      gc = clamp(gc + rand(-20, 20), lane / 2 + 5, 100 - lane / 2 - 5); const g0 = gc;
      W.marks.push({ t: 0, dur: WARN, type: 'wallwarn', side: dir, x: g0, gap: lane });
      later(WARN, () => { Snd.arrows();
        for (let c = 3; c < 100; c += 5.2) { if (Math.abs(c - g0) < lane / 2 + 1.2) continue; const back = rand(0, 5);
          if (dir === 0) shot(c, -3 - back, 0, sp, 1.1, { shape: 'arrow' }); else if (dir === 1) shot(c, 103 + back, 0, -sp, 1.1, { shape: 'arrow' });
          else if (dir === 2) shot(-3 - back, c, sp, 0, 1.1, { shape: 'arrow' }); else shot(103 + back, c, -sp, 0, 1.1, { shape: 'arrow' }); } }); } } };
  }; }

// ---- v66 Ash sleet: the same fix. Each gap is marked .95 s ahead (was .65) and moves at most 18 from the last one (was 28)
PAT.sleet.make = function (d, den) {
  const dir = Math.random() < .5 ? 1 : -1, sp = 22 + 3 * d, ang = Math.PI / 2 - dir * .5, vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp, sl = vx / vy, WARN = .95;
  const iv = 1.4 / (1 + .1 * (d - 1)) / den, gap = Math.max(18, 25 - d * 1.2), step = 7, u0 = Math.min(0, -100 * sl), u1 = Math.max(100, 100 - 100 * sl); let acc = .15, g0 = null;
  return { dur: 6.2, upd(p, dt) { acc += dt; while (acc >= iv) { acc -= iv; if (p.t > p.dur - 1.6) continue;
    const up = H.x - H.y * sl; g0 = clamp((g0 == null ? up + rand(-14, 14) : g0 + rand(-18, 18)), u0 + gap * .6, u1 - gap * .6); const gg = g0;
    W.marks.push({ type: 'slant', u: gg, gap, sl, t: 0, dur: WARN });
    later(WARN, () => { for (let u = u0 - 6; u <= u1 + 6; u += step) { if (Math.abs(u - gg) < gap / 2) continue;
      const x0 = u - 4 * sl; if (x0 >= -40 && x0 <= 140) { shot(x0, -4, vx, vy, 1.5); continue; }
      const xe = dir > 0 ? -6 : 106, ye = (xe - u) / sl; later((ye + 4) / vy, () => shot(xe, ye, vx, vy, 1.5)); } }); } } };
};

// ---- the short attacks run twice: a second round (new rolls) starts as soon as the first has cleared the field.
// Measured in Practice (chapter 5): these took 5.3-6.4 s, against about 8.3 s for the middle of the rest.
const SHORT_PAT = ['arrows', 'cross', 'eels', 'spiral', 'maws', 'hinge', 'dial', 'brands', 'arms', 'rose', 'diag', 'starlines', 'eyes'];
for (const id of SHORT_PAT) { const P = PAT[id]; if (!P) continue; const _mk = P.make;
  P.make = function (d, k) {
    let sub = null, left = id === 'spiral' ? 3 : 2, wait = 0; // v69: the Ember spiral plays out three times
    const next = () => { sub = Object.assign({ type: id, t: 0 }, _mk.call(P, d, k)); left--; if (sub.start) sub.start(sub); };
    return { dur: 999, start() { next(); },
      upd(q, h) {
        if (sub) { sub.t += h; if (sub.upd) sub.upd(sub, h);
          if (sub.t >= sub.dur && (!R.sched.length || sub.t > sub.dur + 1.5)) sub = null; return; }
        const clear = !W.haz.some((z) => z.st !== 'out') && W.bullets.filter((b) => b.x > -3 && b.x < 103 && b.y > -3 && b.y < 103).length <= 3;
        if (left > 0) { wait += h; if ((clear && wait >= .3) || wait >= 1) { wait = 0; next(); } } // its own last shots may still be leaving
        else q.dur = q.t; // both rounds done: the attack is over
      } };
  }; }
