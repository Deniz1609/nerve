'use strict';
// =====================================================================
// SILENT PRAYER - v40: the crucible
//  - the tell: before every attack the foe's eyes burn red, it shudders, and a sound of its own warns you
//  - attacks that left much of the arena empty fill it more (PAT_DENSE)
//  - three minions that fight inside the arena: the Ash Hound, the Bone Archer and the Grave Knight
//  - the map: no bonfires on the road (trials take their places), a bonfire button at the bottom that opens the shrine,
//    and a foe stays dead once beaten
//  - Practice: every attack, minion and obstacle on its own, over and over, at any chapter's strength
//  - the golden healing flask and the thumb on the pause square
// =====================================================================

// ---------------------------------------------------------------- the tell
// where each foe's eyes are, as fractions of its picture (marked by hand from contact sheets of all 125)
const BOSS_EYES = {"b/01-1":[[0.72,0.44]],"b/01-2":[[0.405,0.55],[0.435,0.545]],"b/01-3":[[0.85,0.56]],"b/01-4":[[0.32,0.16]],"b/01-5":[[0.505,0.46],[0.56,0.46]],"b/01-m":[[0.39,0.09]],"b/01-s":[[0.46,0.15],[0.54,0.15]],"b/01-x1":[[0.404,0.228],[0.453,0.228]],"b/01-x2":[[0.482,0.701],[0.52,0.701]],"b/01-x3":[[0.161,0.498],[0.227,0.498]],"b/01-x4":[[0.5,0.2]],"b/01-x5":[[0.551,0.048]],"b/02-1":[[0.68,0.15]],"b/02-2":[[0.4,0.37],[0.565,0.357]],"b/02-3":[[0.86,0.1]],"b/02-4":[[0.79,0.05]],"b/02-5":[[0.465,0.185],[0.53,0.185]],"b/02-m":[[0.343,0.47]],"b/02-s":[[0.42,0.36],[0.62,0.36]],"b/02-x1":[[0.428,0.309],[0.565,0.309]],"b/02-x2":[[0.478,0.172],[0.52,0.172]],"b/02-x3":[[0.564,0.191]],"b/02-x4":[[0.568,0.121]],"b/02-x5":[[0.41,0.383],[0.573,0.383]],"b/03-1":[[0.4,0.65],[0.55,0.65]],"b/03-2":[[0.45,0.15],[0.55,0.15]],"b/03-3":[[0.78,0.34]],"b/03-4":[[0.545,0.32]],"b/03-5":[[0.41,0.12]],"b/03-m":[[0.31,0.31],[0.415,0.31]],"b/03-s":[[0.8,0.5]],"b/03-x1":[[0.575,0.135]],"b/03-x2":[[0.56,0.28],[0.63,0.277]],"b/03-x3":[[0.462,0.616],[0.538,0.616]],"b/03-x4":[[0.439,0.163]],"b/03-x5":[[0.501,0.451]],"b/04-1":[[0.85,0.45]],"b/04-2":[[0.59,0.307],[0.685,0.307]],"b/04-3":[[0.47,0.2],[0.53,0.2]],"b/04-4":[[0.47,0.12],[0.53,0.12]],"b/04-5":[[0.45,0.33],[0.52,0.33]],"b/04-m":[[0.28,0.16]],"b/04-s":[[0.15,0.5]],"b/04-x1":[[0.467,0.307],[0.535,0.307]],"b/04-x2":[[0.373,0.21]],"b/04-x3":[[0.52,0.312],[0.565,0.312]],"b/04-x4":[[0.448,0.131],[0.714,0.112]],"b/04-x5":[[0.486,0.191]],"b/05-1":[[0.58,0.52],[0.68,0.5]],"b/05-2":[[0.2,0.57]],"b/05-3":[[0.68,0.52],[0.78,0.5]],"b/05-4":[[0.5,0.18]],"b/05-5":[[0.53,0.36]],"b/05-m":[[0.12,0.11]],"b/05-s":[[0.535,0.36],[0.83,0.33]],"b/05-x1":[[0.335,0.565],[0.395,0.565]],"b/05-x2":[[0.45,0.165]],"b/05-x3":[[0.499,0.189]],"b/05-x4":[[0.458,0.404]],"b/05-x5":[[0.655,0.34]],"b/06-1":[[0.272,0.69],[0.37,0.69]],"b/06-2":[[0.56,0.06]],"b/06-3":[[0.8,0.18]],"b/06-4":[[0.56,0.14]],"b/06-5":[[0.46,0.27]],"b/06-m":[[0.603,0.614]],"b/06-s":[[0.5,0.53]],"b/06-x1":[[0.3,0.112]],"b/06-x2":[[0.41,0.11],[0.705,0.11]],"b/06-x3":[[0.53,0.111]],"b/06-x4":[[0.498,0.23]],"b/06-x5":[[0.488,0.073]],"b/07-1":[[0.5,0.3]],"b/07-2":[[0.12,0.54]],"b/07-3":[[0.7,0.12]],"b/07-4":[[0.12,0.48]],"b/07-5":[[0.522,0.138]],"b/07-m":[[0.15,0.3]],"b/07-s":[[0.677,0.307]],"b/07-x1":[[0.442,0.28]],"b/07-x2":[[0.639,0.325]],"b/07-x3":[[0.547,0.148]],"b/07-x4":[[0.44,0.52],[0.565,0.52]],"b/07-x5":[[0.5,0.307]],"b/08-1":[[0.62,0.49]],"b/08-2":[[0.543,0.613],[0.713,0.589]],"b/08-3":[[0.74,0.62]],"b/08-4":[[0.38,0.14]],"b/08-5":[[0.43,0.23],[0.57,0.23]],"b/08-m":[[0.73,0.58]],"b/08-s":[[0.47,0.12],[0.53,0.12]],"b/08-x1":[[0.481,0.18]],"b/08-x2":[[0.454,0.212]],"b/08-x3":[[0.593,0.248]],"b/08-x4":[[0.46,0.262],[0.503,0.262]],"b/08-x5":[[0.476,0.208],[0.524,0.208]],"b/09-1":[[0.63,0.264],[0.71,0.264]],"b/09-2":[[0.72,0.15]],"b/09-3":[[0.638,0.474]],"b/09-4":[[0.53,0.1]],"b/09-5":[[0.48,0.62],[0.56,0.62]],"b/09-m":[[0.2,0.63],[0.3,0.63]],"b/09-s":[[0.62,0.13]],"b/09-x1":[[0.476,0.158]],"b/09-x2":[[0.2,0.48],[0.36,0.48]],"b/09-x3":[[0.517,0.213]],"b/09-x4":[[0.516,0.152]],"b/09-x5":[[0.163,0.281],[0.279,0.281]],"b/10-1":[[0.738,0.593]],"b/10-2":[[0.405,0.634],[0.613,0.634]],"b/10-3":[[0.645,0.63],[0.695,0.63]],"b/10-4":[[0.5,0.3]],"b/10-5":[[0.493,0.125],[0.545,0.125]],"b/10-m":[[0.12,0.48]],"b/10-s":[[0.32,0.4],[0.66,0.4]],"b/10-x1":[[0.623,0.129]],"b/10-x2":[[0.36,0.075]],"b/10-x3":[[0.478,0.162]],"b/10-x4":[[0.227,0.341]],"b/10-x5":[[0.511,0.135]],"bishop":[[0.614,0.33]],"chorus":[[0.48,0.77]],"curtain":[[0.45,0.36]],"cushion":[[0.43,0.42],[0.57,0.42]],"pear":[[0.46,0.677],[0.513,0.675]]};
function tellK() { if (!R || !(R.tellT > 0)) return 0; const e = .62 - R.tellT; return clamp(e / .1, 0, 1) * clamp(R.tellT / .22, 0, 1); }
function bossEyes(c, id, w, h, size) {
  if (!G.showArena || !R || !R.boss || R.boss.id !== id) return;
  const k = tellK(); if (k <= 0) return;
  const B = BOSSES[id], pts = BOSS_EYES[B && B.img] || [[.47, .3], [.53, .3]];
  const r = size * .2, fl = 1 + Math.sin(G.time * 40) * .08;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const [ex, ey] of pts) {
    const x = -w / 2 + ex * w, y = -h + ey * h;
    const g = c.createRadialGradient(x, y, 0, x, y, r * fl); g.addColorStop(0, `rgba(255,70,40,${(.95 * k).toFixed(3)})`); g.addColorStop(.25, `rgba(220,20,10,${(.6 * k).toFixed(3)})`); g.addColorStop(1, 'rgba(160,0,0,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r * fl, 0, TAU); c.fill();
    c.fillStyle = `rgba(255,140,110,${(.55 * k).toFixed(3)})`; c.beginPath(); c.ellipse(x, y, r * 1.5 * fl, r * .07, 0, 0, TAU); c.fill(); // the flare across it
    c.fillStyle = `rgba(255,236,220,${k.toFixed(3)})`; c.beginPath(); c.arc(x, y, r * .13, 0, TAU); c.fill(); // the white-hot point
  }
  c.restore();
}
let TELL_NOISE = null;
function tellSound() {
  if (!settings.sound) return; const ac = Snd.ctx; if (!ac) return;
  const v = .5 * volOf('sfxVol'); if (v <= 0) return;
  const t = ac.currentTime + .005, out = ac.createGain(); out.gain.value = v; out.connect(ac.destination);
  // a low growl swelling out of the foe's chest: two detuned saws through a closing filter
  for (const f of [58, 61.5]) {
    const o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.3, t); o.frequency.exponentialRampToValueAtTime(f, t + .42);
    lp.type = 'lowpass'; lp.Q.value = 3; lp.frequency.setValueAtTime(220, t); lp.frequency.linearRampToValueAtTime(820, t + .16); lp.frequency.exponentialRampToValueAtTime(160, t + .58);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.34, t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + .62);
    o.connect(lp); lp.connect(g); g.connect(out); o.start(t); o.stop(t + .66);
  }
  // a cold metal ring over it
  for (const [f, a, d] of [[932, .07, .55], [1311, .05, .45], [2087, .03, .35], [3020, .015, .25]]) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, t + .03); g.gain.exponentialRampToValueAtTime(a, t + .04); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(out); o.start(t + .03); o.stop(t + d + .05);
  }
  // and a breath drawn in, rising
  if (!TELL_NOISE) { TELL_NOISE = ac.createBuffer(1, Math.round(ac.sampleRate * .5), ac.sampleRate); const d = TELL_NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const n = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = TELL_NOISE;
  bp.type = 'bandpass'; bp.Q.value = 2.2; bp.frequency.setValueAtTime(420, t); bp.frequency.exponentialRampToValueAtTime(2600, t + .38);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .26); g.gain.exponentialRampToValueAtTime(.0001, t + .46);
  n.connect(bp); bp.connect(g); g.connect(out); n.start(t); n.stop(t + .5);
}
function bossTell() {
  if (!R || !R.boss || !G.showArena || R.critter) return;
  if (R.lastTell != null && R.t - R.lastTell < .35) return;
  R.lastTell = R.t; R.tellT = .62; R.boss.shakeT = Math.max(R.boss.shakeT || 0, .5);
  try { tellSound(); } catch (e) { /* no sound is no reason to stop */ }
}
{ const _announceC = announce; announce = function (txt) { _announceC(txt); if (txt) bossTell(); }; }

// ---------------------------------------------------------------- attacks that left the arena too empty
// measured (v40): with a player who hardly moves, these hit least often. More of them, closer together.
const PAT_DENSE = { bounce: 1.2, margin: 1.25, weight: 1.1, pears: 1.15, mill: 1.15, burst: 1.1, chorus: 1.1, ramcharge: 1.1 }; // v42: more of them, not faster
{ const _startPatternC = startPattern;
  startPattern = function (tr, type, side) { const k = PAT_DENSE[type]; if (!k || !R) return _startPatternC(tr, type, side); const d0 = R.d; R.d = d0 * k; try { return _startPatternC(tr, type, side); } finally { R.d = d0; } }; }

// ---------------------------------------------------------------- three minions inside the arena
const C_INK = '#120c09';
function cShadow(c, x, y, rx, ry, a = .45) { c.fillStyle = `rgba(0,0,0,${a})`; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
function cEye(c, x, y, r, k = 1) {
  c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(glowSprite('255,60,30', .8 * k), x - r * 3, y - r * 3, r * 6, r * 6); c.restore();
  c.fillStyle = '#ffd2a0'; c.beginPath(); c.arc(x, y, r * .55, 0, TAU); c.fill();
}
// ---- the Ash Hound: rises from the ash, circles you, crouches, and lunges along a marked line
function drawHound(c, x, y, ang, t, pose, a) { // pose: 0 walk, 1 crouch, 2 leap; drawn facing +x, about 21 units long
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(1.6, 1.6);
  cShadow(c, 0, 3.2, 7.5, 1.8);
  const flip = Math.cos(ang) < 0; c.rotate(flip ? ang + Math.PI : ang); if (flip) c.scale(-1, 1);
  const sq = pose === 1 ? .82 : 1, st = pose === 2 ? 1.25 : 1; c.scale(st, sq);
  const gait = pose === 0 ? Math.sin(t * 14) : pose === 2 ? 1 : 0;
  const leg = (bx, by, ph, back) => { const s = Math.sin(t * 14 + ph) * (pose === 0 ? 1 : 0), ext = pose === 2 ? (back ? -1 : 1) * 1.6 : 0;
    const lp = () => { c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + s * 1.4 + ext * .5, by + 2.4); c.lineTo(bx + s * 1.9 + ext, by + 4.2 - Math.max(0, -s) * .6); };
    c.strokeStyle = back ? '#2a201b' : '#4a3d35'; c.lineWidth = 1.5; c.lineCap = 'round'; c.lineJoin = 'round'; lp(); c.stroke(); c.strokeStyle = 'rgba(190,170,150,.35)'; c.lineWidth = .35; lp(); c.stroke();
    c.strokeStyle = '#3a2a22'; c.lineWidth = .5; c.beginPath(); c.moveTo(bx + s * 1.9 + ext - .6, by + 4.2); c.lineTo(bx + s * 1.9 + ext + .9, by + 4.3); c.stroke(); };
  leg(-3.6, .6, 1.4, true); leg(3, .8, 4.2, false); // far legs
  // the tail: a burnt brush, its tip still smouldering
  c.strokeStyle = '#1e1511'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-5, -1); c.quadraticCurveTo(-8, -3 + gait * .6, -9.5, -1.4 + gait); c.stroke();
  c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(glowSprite('255,120,40', .7), -11.2, -3.2 + gait, 3.6, 3.6); c.restore();
  // the body: lean, ribs showing, ash-grey over charcoal
  const bg = c.createLinearGradient(0, -4, 0, 2.6); bg.addColorStop(0, '#5a4e46'); bg.addColorStop(.45, '#2c221d'); bg.addColorStop(1, '#130d0a');
  c.fillStyle = bg; c.beginPath(); c.moveTo(-5.4, -1.2); c.quadraticCurveTo(-4.5, -3.6, -.8, -3.2); c.quadraticCurveTo(2.6, -4.3, 4.4, -2.6); c.quadraticCurveTo(5.4, .2, 3.8, 1.6); c.quadraticCurveTo(0, 2.4, -3.8, 1.4); c.quadraticCurveTo(-5.8, .6, -5.4, -1.2); c.fill();
  c.strokeStyle = C_INK; c.lineWidth = .35; c.stroke();
  c.strokeStyle = 'rgba(210,195,175,.5)'; c.lineWidth = .3; c.beginPath(); c.moveTo(-4.8, -1.8); c.quadraticCurveTo(-4.2, -3.4, -.8, -3.05); c.quadraticCurveTo(2.4, -4.1, 4.1, -2.6); c.stroke(); // light along the spine
  c.strokeStyle = 'rgba(160,140,120,.45)'; c.lineWidth = .25; for (let i = 0; i < 4; i++) { const rx = -1.6 + i * 1.05; c.beginPath(); c.moveTo(rx, -2.6); c.quadraticCurveTo(rx + .5, -.6, rx + .1, 1.2); c.stroke(); } // ribs
  // ember cracks along the flank
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,${120 + Math.round(40 * Math.sin(t * 7))},40,.85)`; c.lineWidth = .3;
  c.beginPath(); c.moveTo(-4.2, -.4); c.lineTo(-2.8, .2); c.lineTo(-1.9, -.6); c.moveTo(1.2, .6); c.lineTo(2.4, -.2); c.lineTo(3.1, .5); c.stroke(); c.restore();
  // the mane: a ridge of black spikes from the shoulders up the neck
  c.fillStyle = '#100a08'; for (let i = 0; i < 6; i++) { const mx = 1 + i * .8, my = -3.4 - Math.sin(i * .9) * .3; c.beginPath(); c.moveTo(mx - .5, my + .5); c.lineTo(mx + .2 + Math.sin(t * 9 + i) * .15, my - 1.6 - (i % 2) * .5); c.lineTo(mx + .6, my + .4); c.fill(); }
  leg(-3, 1, 0, true); leg(3.6, 1.1, 2.8, false); // near legs
  // the head: a long wedge, ears laid back, jaw opening on the leap
  const jaw = pose === 2 ? .9 : pose === 1 ? .35 : .1;
  c.save(); c.translate(5.2, -2.6); c.rotate(pose === 1 ? .25 : pose === 2 ? -.12 : Math.sin(t * 7) * .05);
  c.fillStyle = '#251b16'; c.beginPath(); c.moveTo(-1.2, -1.1); c.lineTo(-.2, -3.2); c.lineTo(.5, -1.2); c.fill(); // ear
  const hg = c.createLinearGradient(0, -1.6, 0, 1); hg.addColorStop(0, '#4c4038'); hg.addColorStop(1, '#17100c'); c.fillStyle = hg;
  c.beginPath(); c.moveTo(-1.6, -1.2); c.quadraticCurveTo(.4, -1.9, 3.8, -.5); c.lineTo(3.9, .1); c.lineTo(.6, .3); c.quadraticCurveTo(-1, .9, -1.6, -1.2); c.fill(); c.strokeStyle = C_INK; c.lineWidth = .3; c.stroke();
  c.save(); c.rotate(jaw * .45); c.fillStyle = '#1c1310'; c.beginPath(); c.moveTo(-.6, .2); c.lineTo(3.4, .2); c.lineTo(3.1, .9); c.lineTo(-.4, .9); c.fill();
  c.fillStyle = '#e8dcc4'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(.6 + i * .7, .2); c.lineTo(.9 + i * .7, -.2); c.lineTo(1.2 + i * .7, .2); c.fill(); } c.restore();
  if (jaw > .3) { c.fillStyle = '#e8dcc4'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(.7 + i * .7, -.1); c.lineTo(1 + i * .7, .35); c.lineTo(1.3 + i * .7, -.1); c.fill(); } c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(glowSprite('255,90,30', .6), 1, -1.2, 3, 3); c.restore(); }
  cEye(c, 1.2, -1, .45);
  c.restore();
  c.restore();
}
MOB.hound = {
  spawn(d) {
    const p = farPoint(36, 12), n = d < 4.6 ? 4 : 5, warn = twarn(.72);
    newHaz('hound', .7 + n * (.45 + warn + .24 + .15) + .4, { x: p.x, y: p.y, ang: Math.atan2(H.y - p.y, H.x - p.x), n, i: 0, ph: 'rise', t1: 0, warnT: warn, sx: p.x, sy: p.y, tx: p.x, ty: p.y, orb: pick([-1, 1]) });
    Snd.rumble(.5); Snd.fx('roar', .25, 1.6);
  },
  upd(z, h) {
    const e = z.t - z.t1, hr = hitR();
    if (z.ph === 'rise') { if (z.t >= .7) { z.ph = 'stalk'; z.t1 = z.t; } return false; }
    if (z.ph === 'stalk') { // circle at a distance, closing in a little
      const dx = z.x - H.x, dy = z.y - H.y, dd = Math.hypot(dx, dy) || 1, want = 27, an = Math.atan2(dy, dx) + z.orb * h * 1.6;
      const rr = dd + (want - dd) * Math.min(1, h * 3), nx = clamp(H.x + Math.cos(an) * rr, 6, 94), ny = clamp(H.y + Math.sin(an) * rr, 6, 94);
      z.ang = Math.atan2(H.y - ny, H.x - nx); z.x = nx; z.y = ny;
      if (e >= .45) { const a2 = Math.atan2(H.y - z.y, H.x - z.x), L = Math.min(64, Math.hypot(H.x - z.x, H.y - z.y) + 20);
        z.sx = z.x; z.sy = z.y; z.tx = clamp(z.x + Math.cos(a2) * L, 5, 95); z.ty = clamp(z.y + Math.sin(a2) * L, 5, 95); z.ang = a2; z.ph = 'aim'; z.t1 = z.t; Snd.fx('roar', .3, 1.9); }
      return false;
    }
    if (z.ph === 'aim') { if (e < z.warnT * .4) { const a2 = Math.atan2(H.y - z.sy, H.x - z.sx), L = Math.min(64, Math.hypot(H.x - z.sx, H.y - z.sy) + 20); z.tx = clamp(z.sx + Math.cos(a2) * L, 5, 95); z.ty = clamp(z.sy + Math.sin(a2) * L, 5, 95); z.ang = a2; } // v41: it tracks you, then locks
      if (e >= z.warnT) { z.ph = 'dash'; z.t1 = z.t; Snd.fx('hit-slash2', .5, .8); G.shake = Math.max(G.shake, .3); } return false; }
    if (z.ph === 'dash') {
      const k = ease3(clamp(e / .24, 0, 1)), px = z.x, py = z.y; z.x = lerp(z.sx, z.tx, k); z.y = lerp(z.sy, z.ty, k);
      if (segPointDist(px, py, z.x, z.y, H.x, H.y) < 5 + hr * .4 && strike()) return true;
      if (e >= .24) { z.ph = 'rest'; z.t1 = z.t; burstParts(z.x, z.y, 8, '#5a4e46', 18, .4); }
      return false;
    }
    if (z.ph === 'rest' && e >= .15) { z.i++; if (z.i >= z.n) { z.ph = 'gone'; z.t1 = z.t; } else { z.ph = 'stalk'; z.t1 = z.t; z.orb = -z.orb; } }
    return false;
  },
  draw(c, z, a) {
    const e = z.t - z.t1;
    if (z.ph === 'aim') { const k = clamp(e / z.warnT, 0, 1), L = Math.hypot(z.tx - z.sx, z.ty - z.sy);
      c.save(); c.translate(z.sx, z.sy); c.rotate(z.ang); teleFill(c, k); c.beginPath(); c.roundRect(-5, -5.4, L + 10, 10.8, 5.4); c.fill(); teleLine(c, k); c.stroke();
      c.fillStyle = `rgba(255,120,90,${(.25 + .5 * k).toFixed(3)})`; for (let i = 1; i < 5; i++) { const q = (i / 5 + G.time * .8) % 1; c.beginPath(); c.moveTo(L * q + 2, -2); c.lineTo(L * q + 4, 0); c.lineTo(L * q + 2, 2); c.fill(); } c.restore(); }
    if (z.ph === 'dash') { c.save(); c.translate(z.sx, z.sy); c.rotate(z.ang); teleFill(c, 1, true); c.beginPath(); c.roundRect(-5, -5.4, Math.hypot(z.x - z.sx, z.y - z.sy) + 10, 10.8, 5.4); c.fill(); c.restore(); }
    const rise = clamp(z.t / .7, 0, 1), gone = z.ph === 'gone' ? clamp(1 - e / .4, 0, 1) : 1;
    if (rise < 1) { c.fillStyle = `rgba(30,22,18,${(.6 * (1 - rise * .5)).toFixed(3)})`; c.beginPath(); c.ellipse(z.x, z.y + 3, 8 * rise + 2, 2.4, 0, 0, TAU); c.fill(); }
    drawHound(c, z.x, z.y + (1 - rise) * 4, z.ang, G.time, z.ph === 'aim' ? 1 : z.ph === 'dash' ? 2 : 0, a * rise * gone);
  },
};
// ---- the Bone Archer: climbs out of a grave, aims at you, and looses a quick string of arrows along one line
function drawArcher(c, x, y, ang, draw, t, a) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(1.5, 1.5);
  cShadow(c, 0, 5.2, 4.6, 1.3);
  const right = Math.cos(ang) >= 0; if (!right) c.scale(-1, 1);
  const aa = right ? ang : Math.PI - ang;
  // the cloak: tattered, dark green-grey, its hem ragged
  const cg = c.createLinearGradient(0, -6, 0, 5); cg.addColorStop(0, '#3a3a30'); cg.addColorStop(1, '#14130f'); c.fillStyle = cg;
  c.beginPath(); c.moveTo(-1.8, -4.6); c.quadraticCurveTo(-3.6, 0, -3.4, 4.8);
  for (let i = 0; i < 6; i++) c.lineTo(-3.4 + i * 1.3 + .65, 5 + ((i * 7) % 3) * .5 + Math.sin(t * 3 + i) * .25), c.lineTo(-3.4 + (i + 1) * 1.3, 4.6);
  c.quadraticCurveTo(2.6, 0, 1.6, -4.6); c.closePath(); c.fill(); c.strokeStyle = C_INK; c.lineWidth = .3; c.stroke();
  // the quiver on the back, arrows standing up
  c.fillStyle = '#4a3020'; c.fillRect(-3, -4.2, 1.2, 3.6); c.strokeStyle = '#c8b898'; c.lineWidth = .25; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-2.7 + i * .35, -4.2); c.lineTo(-2.9 + i * .35, -5.6); c.stroke(); }
  // the ribs under the open cloak
  c.strokeStyle = '#d8ccb0'; c.lineWidth = .35; c.beginPath(); c.moveTo(0, -3.4); c.lineTo(0, .6); c.stroke();
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, -3 + i * .9); c.quadraticCurveTo(1.2, -2.6 + i * .9, 1.4, -2 + i * .9); c.moveTo(0, -3 + i * .9); c.quadraticCurveTo(-1.1, -2.6 + i * .9, -1.2, -2 + i * .9); c.stroke(); }
  // the hood and the skull in its shadow
  c.fillStyle = '#23231c'; c.beginPath(); c.moveTo(-2.1, -4); c.quadraticCurveTo(-2.2, -7.6, .2, -8.2); c.quadraticCurveTo(2.4, -7.6, 2.3, -4.2); c.quadraticCurveTo(.2, -3.4, -2.1, -4); c.fill(); c.stroke();
  c.fillStyle = '#cfc2a4'; c.beginPath(); c.ellipse(.5, -5.7, 1.25, 1.45, 0, 0, TAU); c.fill(); c.fillStyle = '#0b0807'; c.beginPath(); c.ellipse(.9, -5.8, .35, .4, 0, 0, TAU); c.fill(); c.fillRect(.2, -4.7, 1.2, .25);
  cEye(c, .95, -5.8, .3, .8 + .2 * Math.sin(t * 6));
  // the bow arm, turned to the aim; the string drawn back as it aims
  c.save(); c.translate(.6, -2.4); c.rotate(aa);
  c.strokeStyle = '#d8ccb0'; c.lineWidth = .45; c.beginPath(); c.moveTo(0, 0); c.lineTo(4, 0); c.stroke(); // arm bones
  c.strokeStyle = '#5a3a1e'; c.lineWidth = .7; c.beginPath(); c.moveTo(4.6, -4.4); c.quadraticCurveTo(6.6, 0, 4.6, 4.4); c.stroke(); // the bow
  c.strokeStyle = '#3a2614'; c.lineWidth = .25; c.beginPath(); c.moveTo(4.6, -4.4); c.quadraticCurveTo(5.4, 0, 4.6, 4.4); c.stroke();
  const pull = 4.6 - draw * 3.4; c.strokeStyle = '#e8e0cc'; c.lineWidth = .15; c.beginPath(); c.moveTo(4.6, -4.4); c.lineTo(pull, 0); c.lineTo(4.6, 4.4); c.stroke();
  if (draw > .05) { c.strokeStyle = '#c8b898'; c.lineWidth = .3; c.beginPath(); c.moveTo(pull, 0); c.lineTo(pull + 5.6, 0); c.stroke(); c.fillStyle = '#8a8a90'; c.beginPath(); c.moveTo(pull + 5.6, -.5); c.lineTo(pull + 6.8, 0); c.lineTo(pull + 5.6, .5); c.fill();
    c.fillStyle = '#7a2a20'; c.beginPath(); c.moveTo(pull, 0); c.lineTo(pull + .8, -.6); c.lineTo(pull + .8, .6); c.fill(); }
  c.strokeStyle = '#d8ccb0'; c.lineWidth = .4; c.beginPath(); c.moveTo(-.4, .3); c.lineTo(pull, 0); c.stroke(); // the drawing arm
  c.restore();
  c.restore();
}
MOB.archer = {
  spawn(d) {
    const p = farPoint(30, 12), n = d < 4.6 ? 4 : 5, per = d < 5 ? 4 : 5, aim = twarn(.85);
    newHaz('archer', n * (.5 + aim + per * .13 + .45) + .4, { x: p.x, y: p.y, n, i: 0, per, k: 0, ph: 'rise', t1: 0, aimT: aim, ang: Math.atan2(H.y - p.y, H.x - p.x), sp: 72 + d * 5 });
    Snd.fx('fog', .3, 1.3);
  },
  upd(z, h) {
    const e = z.t - z.t1;
    if (z.ph === 'rise') { if (e >= .35) { z.ph = 'aim'; z.t1 = z.t; Snd.fx('bowshot', .25, .6); } return false; }
    if (z.ph === 'aim') { if (e < z.aimT * .45) { const want = Math.atan2(H.y - z.y, H.x - z.x); let da = Math.atan2(Math.sin(want - z.ang), Math.cos(want - z.ang)); z.ang += da * Math.min(1, h * 10); }
      if (e >= z.aimT) { z.ph = 'fire'; z.t1 = z.t; z.k = 0; } return false; }
    if (z.ph === 'fire') {
      while (z.k < z.per && e >= z.k * .13) { const sp = z.ang + (z.k % 2 ? 1 : -1) * .075 * Math.ceil(z.k / 2); shot(z.x + Math.cos(z.ang) * 9, z.y - 3.6 + Math.sin(z.ang) * 9, Math.cos(sp) * z.sp, Math.sin(sp) * z.sp, 1.25, { shape: 'shard' }); z.k++; Snd.fx('arrow', .4, 1 + z.k * .05); }
      if (z.k >= z.per && e >= z.per * .13 + .12) { z.ph = 'vanish'; z.t1 = z.t; } return false;
    }
    if (z.ph === 'vanish' && e >= .25) { z.i++; if (z.i >= z.n) { z.ph = 'gone'; z.t1 = z.t; return false; } const p = farPoint(30, 12); z.x = p.x; z.y = p.y; z.ph = 'rise'; z.t1 = z.t; burstParts(z.x, z.y, 10, '#d8ccb0', 16, .45); }
    return false;
  },
  draw(c, z, a) {
    const e = z.t - z.t1;
    if (z.ph === 'aim') { const k = clamp(e / z.aimT, 0, 1), locked = e >= z.aimT * .45, L = 150;
      c.save(); c.translate(z.x + Math.cos(z.ang) * 9, z.y - 3.6 + Math.sin(z.ang) * 9); c.rotate(z.ang);
      if (locked) { teleFill(c, k); c.fillRect(0, -2.6, L, 5.2); teleLine(c, k); c.strokeRect(0, -2.6, L, 5.2); }
      else { c.strokeStyle = 'rgba(255,90,70,.35)'; c.lineWidth = .4; c.setLineDash([2, 2]); c.beginPath(); c.moveTo(0, 0); c.lineTo(L, 0); c.stroke(); c.setLineDash([]); }
      c.restore(); }
    const rise = z.ph === 'rise' ? clamp(e / .5, 0, 1) : 1, fade = z.ph === 'vanish' || z.ph === 'gone' ? clamp(1 - e / .35, 0, 1) : 1;
    if (z.ph === 'rise') { c.fillStyle = 'rgba(40,30,22,.7)'; c.beginPath(); c.ellipse(z.x, z.y + 5, 5, 1.6, 0, 0, TAU); c.fill(); } // the grave it climbs out of
    const draw = z.ph === 'aim' ? clamp((e / z.aimT) * 1.2, 0, 1) : z.ph === 'fire' ? .6 + .4 * Math.sin(e * 48) : 0;
    c.save(); if (rise < 1) { c.beginPath(); c.rect(z.x - 15, z.y - 30, 30, 38); c.clip(); }
    drawArcher(c, z.x, z.y + (1 - rise) * 18, z.ang, draw, G.time, a * fade); c.restore();
  },
};
// ---- the Grave Knight: walks at you in black plate, raises its greatsword, and sweeps a marked arc
function drawKnight(c, x, y, face, swing, raise, t, a) { // swing: -1..1 through the sweep, raise 0..1
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(1.5, 1.5);
  cShadow(c, 0, 6, 5.4, 1.5);
  const right = Math.cos(face) >= 0; if (!right) c.scale(-1, 1);
  const fa = right ? face : Math.PI - face, step = Math.sin(t * 6) * .5;
  // the cape, torn and dark red, stirring
  c.fillStyle = '#3a0f0c'; c.beginPath(); c.moveTo(-2.2, -5); c.quadraticCurveTo(-4.8, 0, -4.4 + Math.sin(t * 2) * .4, 5.6);
  for (let i = 0; i < 5; i++) c.lineTo(-4.4 + i * 1.1 + .55, 6.3 + (i % 2) * .7), c.lineTo(-4.4 + (i + 1) * 1.1, 5.6); c.lineTo(-.6, -4.6); c.fill();
  // legs in greaves
  for (const [lx, s] of [[-1.1, step], [1, -step]]) { const g = c.createLinearGradient(lx - 1, 0, lx + 1, 0); g.addColorStop(0, '#5a5c62'); g.addColorStop(1, '#1c1d21'); c.fillStyle = g; c.beginPath(); c.roundRect(lx - .8 + s * .3, 1.5, 1.6, 4.4, .5); c.fill(); c.fillStyle = '#2a2b30'; c.fillRect(lx - 1 + s * .4, 5.3, 2.1, .9); }
  // the breastplate, ridged, with a dent and a rust stain
  const bg = c.createLinearGradient(-2.6, -5, 2.6, 2); bg.addColorStop(0, '#8a8c94'); bg.addColorStop(.4, '#45474e'); bg.addColorStop(1, '#16171a'); c.fillStyle = bg;
  c.beginPath(); c.moveTo(-2.6, -4.6); c.lineTo(2.6, -4.6); c.lineTo(2.2, 1.8); c.quadraticCurveTo(0, 2.6, -2.2, 1.8); c.closePath(); c.fill(); c.strokeStyle = C_INK; c.lineWidth = .3; c.stroke();
  c.strokeStyle = 'rgba(220,225,235,.35)'; c.lineWidth = .25; c.beginPath(); c.moveTo(0, -4.4); c.lineTo(0, 1.9); c.stroke();
  c.fillStyle = 'rgba(120,50,20,.45)'; c.beginPath(); c.ellipse(1.2, -.4, .7, 1.1, .4, 0, TAU); c.fill();
  // pauldrons
  for (const px of [-2.7, 2.7]) { const g = c.createRadialGradient(px - .3, -4.9, .2, px, -4.5, 1.8); g.addColorStop(0, '#9a9ca4'); g.addColorStop(1, '#202126'); c.fillStyle = g; c.beginPath(); c.ellipse(px, -4.4, 1.6, 1.1, 0, Math.PI, 0); c.fill(); c.stroke(); }
  // the helm: a bucket with a burning slit and a broken plume
  const hg = c.createLinearGradient(-1.6, -9, 1.6, -5); hg.addColorStop(0, '#7a7c84'); hg.addColorStop(1, '#1a1b1f'); c.fillStyle = hg;
  c.beginPath(); c.roundRect(-1.6, -9, 3.2, 4, [1.4, 1.4, .4, .4]); c.fill(); c.stroke();
  c.fillStyle = '#060404'; c.fillRect(-1.3, -7.6, 2.8, .45);
  c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(glowSprite('255,60,30', .75), -1.6, -8.9, 3.6, 3.2); c.restore();
  c.fillStyle = '#5a1410'; c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(-1.8, -10.6, -3.2, -9.6 + Math.sin(t * 3) * .3); c.quadraticCurveTo(-1.6, -9.9, 0, -8.6); c.fill();
  // the greatsword in both hands: raised over the shoulder, then swept through the arc
  c.save(); c.translate(1.6, -3); c.rotate(fa + (raise > 0 ? -1.9 * raise : 0) + swing * 1.1);
  c.strokeStyle = '#2a2b30'; c.lineWidth = .9; c.beginPath(); c.moveTo(-.6, 0); c.lineTo(1.2, 0); c.stroke(); // hands and grip
  c.fillStyle = '#6a5030'; c.fillRect(1.2, -1.4, .5, 2.8); // the guard
  const sg = c.createLinearGradient(0, -.6, 0, .6); sg.addColorStop(0, '#e8ecf4'); sg.addColorStop(.5, '#8a8e98'); sg.addColorStop(1, '#3a3c42');
  c.fillStyle = sg; c.beginPath(); c.moveTo(1.7, -.6); c.lineTo(11.5, -.4); c.lineTo(12.6, 0); c.lineTo(11.5, .4); c.lineTo(1.7, .6); c.fill(); c.strokeStyle = C_INK; c.lineWidth = .2; c.stroke();
  c.strokeStyle = 'rgba(60,62,70,.8)'; c.lineWidth = .15; c.beginPath(); c.moveTo(2, 0); c.lineTo(10.6, 0); c.stroke(); // the fuller
  c.restore();
  c.restore();
}
MOB.knight = {
  R: 28, HALF: 1.05,
  spawn(d) {
    const p = farPoint(34, 14), n = d < 4.6 ? 4 : 5;
    newHaz('knight', .6 + n * (1.5 + twarn(.72) + .2 + .4) + .4, { x: p.x, y: p.y, n, i: 0, ph: 'rise', t1: 0, warnT: twarn(.72), face: Math.atan2(H.y - p.y, H.x - p.x), sp: 22 + d * 2.4 });
    Snd.fx('door', .35, .6);
  },
  upd(z, h) {
    const e = z.t - z.t1, hr = hitR();
    if (z.ph === 'rise') { if (e >= .6) { z.ph = 'walk'; z.t1 = z.t; } return false; }
    if (z.ph === 'walk') {
      const dx = H.x - z.x, dy = H.y - z.y, dd = Math.hypot(dx, dy) || 1; z.face = Math.atan2(dy, dx);
      if (dd > 17) { z.x = clamp(z.x + dx / dd * z.sp * h, 8, 92); z.y = clamp(z.y + dy / dd * z.sp * h, 10, 92); if (Math.floor(z.t * 3) !== z.stepN) { z.stepN = Math.floor(z.t * 3); Snd.fx('block', .12, .45); } }
      if (dd < 21 || e >= 1) { z.ph = 'wind'; z.t1 = z.t; z.lock = z.face; Snd.charge(z.warnT); }
      return false;
    }
    if (z.ph === 'wind') { if (e >= z.warnT) { z.ph = 'swing'; z.t1 = z.t; Snd.fx('hit-sword', .6, .7); G.shake = Math.max(G.shake, .45); } return false; }
    if (z.ph === 'swing') {
      if (e < .2) { const dx = H.x - z.x, dy = H.y - (z.y - 3), dd = Math.hypot(dx, dy), da = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - z.lock), Math.cos(Math.atan2(dy, dx) - z.lock)));
        if (dd < this.R + hr * .3 && da < this.HALF && strike()) return true; }
      if (e >= .2) { z.ph = 'recover'; z.t1 = z.t; } return false;
    }
    if (z.ph === 'recover' && e >= .25) { z.i++; if (z.i >= z.n) { z.ph = 'gone'; z.t1 = z.t; } else { z.ph = 'walk'; z.t1 = z.t; } }
    return false;
  },
  draw(c, z, a) {
    const e = z.t - z.t1, cy = z.y - 3;
    if (z.ph === 'wind' || (z.ph === 'swing' && e < .2)) { const hot = z.ph === 'swing', k = hot ? 1 : clamp(e / z.warnT, 0, 1);
      c.save(); teleFill(c, k, hot); c.beginPath(); c.moveTo(z.x, cy); c.arc(z.x, cy, this.R, z.lock - this.HALF, z.lock + this.HALF); c.closePath(); c.fill();
      if (!hot) { teleLine(c, k); c.stroke(); c.fillStyle = `rgba(255,90,60,${(.3 * k).toFixed(3)})`; c.beginPath(); c.moveTo(z.x, cy); c.arc(z.x, cy, this.R * k, z.lock - this.HALF, z.lock + this.HALF); c.closePath(); c.fill(); }
      else { c.strokeStyle = 'rgba(255,250,235,.85)'; c.lineWidth = 1.4; c.beginPath(); c.arc(z.x, cy, this.R * .9, z.lock - this.HALF, z.lock - this.HALF + 2 * this.HALF * clamp(e / .12, 0, 1)); c.stroke(); }
      c.restore(); }
    const rise = z.ph === 'rise' ? clamp(e / .6, 0, 1) : 1, fade = z.ph === 'gone' ? clamp(1 - e / .4, 0, 1) : 1;
    const raise = z.ph === 'wind' ? clamp(e / z.warnT * 1.4, 0, 1) : 0, swing = z.ph === 'swing' ? clamp(e / .14, 0, 1) * 2 - 1 : z.ph === 'recover' ? 1 : 0;
    const face = z.ph === 'wind' || z.ph === 'swing' || z.ph === 'recover' ? z.lock : z.face;
    if (rise < 1) { c.fillStyle = 'rgba(30,24,20,.7)'; c.beginPath(); c.ellipse(z.x, z.y + 6, 6, 1.8, 0, 0, TAU); c.fill(); }
    c.save(); if (rise < 1) { c.beginPath(); c.rect(z.x - 22, z.y - 34, 44, 43.2); c.clip(); }
    drawKnight(c, z.x, z.y + (1 - rise) * 22, face, swing, raise, G.time, a * fade); c.restore();
  },
};
Object.assign(ALL, { hound: MOB.hound, archer: MOB.archer, knight: MOB.knight });
Object.assign(MOBS, {
  hound: { name: 'Ash Hound', side: false, desc: 'Rises from the ash, circles you, then <b class="r">lunges along a marked line</b>. Step off the line.' },
  archer: { name: 'Bone Archer', side: false, desc: 'Aims at you; when the line turns red it is locked and <b class="r">a string of arrows</b> follows it.' },
  knight: { name: 'Grave Knight', side: false, desc: 'Walks at you, raises its sword and <b class="r">sweeps a marked arc</b>. Get behind it or out of reach.' },
});
[['hound', [0, 3, 6, 9]], ['archer', [1, 4, 7]], ['knight', [2, 5, 8, 9]]].forEach(([k, chs]) => chs.forEach((i) => { if (MOB_KINDS[i] && !MOB_KINDS[i].includes(k)) MOB_KINDS[i].push(k); }));

// ---------------------------------------------------------------- the map: trials instead of bonfires, the shrine button, foes stay dead
function fireToTrial(m) {
  let n = 0; if (!m || !m.nodes) return 0;
  for (const q of m.nodes) if (q.type === 'fire') { q.type = 'vault'; q.game = pick(Object.keys(CATCH_GAMES)); q.rar = clamp(Math.round(1 + (run ? run.world : 1) * .35 + rand(-.6, .8)), 1, 5); q.road = true; delete q.fk; n++; }
  return n;
}
respawnFoes = function () { if (run) run.since = []; }; // v40: a foe you have beaten stays dead
{ const _markVisitedC = markVisited; markVisited = function (id) { const r = _markVisitedC(id); if (run) run.lastFire = run.at; return r; }; } // you rise where you last stood
{ const _showMapC = showMap;
  showMap = function (...a) {
    if (PRC.active) { practiceEnd(); return; } // a flight from practice goes back to the list
    if (run && run.map && !run.rush) { fireToTrial(run.map); run.lastFire = run.at; }
    const r = _showMapC.apply(this, a);
    if (!run || run.rush || !mapView.active) return r;
    if (fireToTrial(run.map)) saveRun();
    const w = $('.map-wrap'); if (w && !w.querySelector('.map-fire')) w.insertAdjacentHTML('beforeend', `<button class="map-fire" data-a="shrine" aria-label="${tl('Bonfire')}"><span class="mf-glow"></span><img src="art/ui/bonfire-still.webp" alt="" draggable="false"><b>${tl('Bonfire')}</b></button>`);
    return r;
  }; }
Object.assign(A, { shrine: () => { if (!run || mapView.anim || fireFx.active) return; Snd.select(); openFire(run.at); mapView.sel = null; } });

// ---------------------------------------------------------------- the shrine never shows a black screen
{ const _openFireC = openFire;
  openFire = function (...a) {
    const r = _openFireC.apply(this, a);
    const v = $('#fireov .bf-vid'); if (v) { v.poster = 'art/bonfire.webp'; if (v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } }
    return r;
  }; }
document.addEventListener('pointerdown', () => { const v = $('#fireov .bf-vid'); if (v && v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } }, true);

// ---------------------------------------------------------------- the golden healing flask
// painted on a canvas once: a glass gourd full of liquid gold, crackled like resin, with sparks flying off it
let GOLD_FLASK = null, GOLD_FLASK_URL = '';
function goldFlask() {
  if (GOLD_FLASK) return GOLD_FLASK;
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), rnd = mulberry(77);
  c.translate(S / 2, S / 2);
  // a pale splash behind it
  c.save(); c.globalAlpha = .35; c.strokeStyle = '#fff6e6'; c.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const an = -2.6 + i * .22 + rnd() * .1, r0 = 62 + rnd() * 10; c.lineWidth = 2 + rnd() * 4; c.beginPath(); c.arc(8, 6, r0 + i * 3, an, an + .5 + rnd() * .4); c.stroke(); }
  c.restore();
  c.fillStyle = 'rgba(60,40,20,.28)'; c.beginPath(); c.ellipse(10, 104, 70, 12, 0, 0, TAU); c.fill(); // its shadow
  c.rotate(.42);
  const body = new Path2D(); body.ellipse(0, 38, 62, 66, 0, 0, TAU);
  const top = new Path2D(); top.ellipse(0, -46, 34, 34, 0, 0, TAU);
  const waist = new Path2D(); waist.moveTo(-24, -26); waist.quadraticCurveTo(-14, -10, -40, 0); waist.lineTo(40, 0); waist.quadraticCurveTo(14, -10, 24, -26); waist.closePath();
  const neck = new Path2D(); neck.moveTo(-26, -66); neck.lineTo(-22, -96); neck.quadraticCurveTo(0, -104, 22, -96); neck.lineTo(26, -66); neck.closePath();
  const all = new Path2D(); all.addPath(body); all.addPath(top); all.addPath(waist); all.addPath(neck);
  c.save(); c.shadowColor = 'rgba(255,150,30,.9)'; c.shadowBlur = 26; c.fillStyle = '#c47a12'; c.fill(all); c.restore();
  c.save(); c.clip(all);
  let g = c.createRadialGradient(-10, 30, 6, 0, 20, 130); g.addColorStop(0, '#fff6c8'); g.addColorStop(.25, '#ffd65a'); g.addColorStop(.55, '#e89a18'); g.addColorStop(.85, '#9a5208'); g.addColorStop(1, '#5a2c04');
  c.fillStyle = g; c.fillRect(-140, -140, 280, 280);
  // the burning heart of it, low in the bowl
  c.globalCompositeOperation = 'lighter';
  g = c.createRadialGradient(4, 58, 2, 4, 58, 52); g.addColorStop(0, 'rgba(255,250,220,.95)'); g.addColorStop(.4, 'rgba(255,170,40,.55)'); g.addColorStop(1, 'rgba(255,120,20,0)'); c.fillStyle = g; c.fillRect(-80, 0, 160, 120);
  g = c.createRadialGradient(-4, -48, 2, -4, -48, 30); g.addColorStop(0, 'rgba(255,240,190,.7)'); g.addColorStop(1, 'rgba(255,190,60,0)'); c.fillStyle = g; c.fillRect(-50, -90, 100, 90);
  c.globalCompositeOperation = 'source-over';
  // crackle: the facets of hardened gold, light edges and dark seams
  for (let i = 0; i < 70; i++) { const x = (rnd() - .5) * 130, y = -100 + rnd() * 210, r = 5 + rnd() * 12, n = 4 + Math.floor(rnd() * 3), a0 = rnd() * TAU;
    c.beginPath(); for (let k = 0; k <= n; k++) { const an = a0 + k / n * TAU, rr = r * (.7 + rnd() * .5); k ? c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr) : c.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
    c.strokeStyle = rnd() < .55 ? `rgba(255,246,200,${(.25 + rnd() * .35).toFixed(2)})` : `rgba(110,50,0,${(.25 + rnd() * .3).toFixed(2)})`; c.lineWidth = .8 + rnd() * 1.2; c.stroke(); }
  // the glass catching the light
  c.globalCompositeOperation = 'lighter';
  for (const [x, y, rx, ry, a] of [[-30, 10, 10, 34, .55], [-14, -56, 6, 16, .6], [34, 58, 6, 14, .25]]) { g = c.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry)); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, -.3, 0, TAU); c.fill(); }
  c.globalCompositeOperation = 'source-over';
  // a dark rim around the edge, so it reads as a solid thing
  c.lineWidth = 10; c.strokeStyle = 'rgba(90,40,0,.35)'; c.stroke(all);
  c.restore();
  c.lineWidth = 2.2; c.strokeStyle = '#7a4006'; c.stroke(all);
  c.fillStyle = '#5a2c04'; c.beginPath(); c.ellipse(0, -97, 21, 6, 0, 0, TAU); c.fill(); c.strokeStyle = '#ffd879'; c.lineWidth = 2; c.stroke(); // the mouth
  c.rotate(-.42);
  // sparks of gold flying off
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) { const an = rnd() * TAU, d = 78 + rnd() * 42, x = Math.cos(an) * d * 1.05 + 8, y = Math.sin(an) * d * .95, r = .8 + rnd() * 2.6;
    g = c.createRadialGradient(x, y, 0, x, y, r * 2.4); g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(.4, 'rgba(255,190,60,.6)'); g.addColorStop(1, 'rgba(255,150,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.4, 0, TAU); c.fill(); }
  GOLD_FLASK = cv; try { GOLD_FLASK_URL = cv.toDataURL('image/png'); } catch (e) { GOLD_FLASK_URL = 'art/w/flask.webp'; }
  return cv;
}
drawFlaskPickup = function (c, s, k) {
  const bob = Math.sin(G.time * 3 + s.x) * .8, pulse = 1 + Math.sin(G.time * 6) * .05, im = goldFlask();
  c.save(); c.translate(s.x, s.y + bob); c.scale(k * pulse, k * pulse);
  c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(glowSprite('255,190,70', .55), -10, -10, 20, 20); c.restore();
  c.strokeStyle = 'rgba(255,210,120,.6)'; c.lineWidth = .3; c.beginPath(); c.arc(0, 0, 6.4 + Math.sin(G.time * 6) * .3, 0, TAU); c.stroke();
  c.drawImage(im, -8, -8, 16, 16);
  c.restore();
};
{ const _hubHTMLC = hubHTML; hubHTML = function (...a) { goldFlask(); return _hubHTMLC.apply(this, a).replace('src="art/w/flask.webp"', `src="${GOLD_FLASK_URL}"`); }; }

// ---------------------------------------------------------------- the thumb on the pause square (the user's own picture)
function drawThumbSprite(c, x, y, s, t) {
  const im = artImg('ui/thumb'); if (!imgOk(im)) { drawPointHand(c, x, y, s, t); return; }
  const fw = im.naturalWidth / 4, fh = im.naturalHeight, f = Math.floor(t * 7) % 4, h = s * 3.9, w = h * fw / fh, tap = Math.max(0, Math.sin(t * 3.2)) ** 3 * s * .15;
  c.save(); c.imageSmoothingEnabled = false; c.drawImage(im, f * fw, 0, fw, fh, x - w / 2, y - h * .66 - tap, w, h); c.restore();
}

// ---------------------------------------------------------------- Practice: every attack on its own, over and over
// v78: back on the title, with the attacks listed under the chapter where each is first met. Get through an attack
// once without a hit and it earns its star. Every chapter fights at the same strength, so the only choice is a foe's
// strength or a king's (kings throw more of each attack, and faster). The stars are kept apart from every character;
// the character itself keeps nothing and loses nothing.
const PRC = { active: false, king: false, tab: 0, snap: null, owned: false, tag: null };
const PRC_KEY = 'nerve.practice';
const PRC_REC = (() => { let o = null; try { o = JSON.parse(localStorage.getItem(PRC_KEY)); } catch (e) { o = null; }
  o = o && typeof o === 'object' ? o : {}; o.star = o.star || {}; o.run = o.run || {}; return o; })();
function prcSave() { try { localStorage.setItem(PRC_KEY, JSON.stringify(PRC_REC)); } catch (e) { } } // a private window keeps them until it closes
const PRC_STAR = '<svg class="prc-star" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.4l2.6 5.5 6 .8-4.4 4.1 1.1 5.9L10 14.8l-5.3 2.9 1.1-5.9L1.4 7.7l6-.8z" fill="currentColor"/></svg>';
let PRC_HOME = null;
function prcHome() { // each attack's chapter: the first chapter whose foes know it (the secret foes do not count)
  if (PRC_HOME) return PRC_HOME;
  const home = {};
  WORLDS.forEach((wo, i) => {
    const ids = new Set(), walk = (v, dp) => { if (v == null || dp > 3) return; if (typeof v === 'string') { if (BOSSES[v]) ids.add(v); }
      else if (Array.isArray(v)) v.forEach((x) => walk(x, dp + 1)); else if (typeof v === 'object') Object.values(v).forEach((x) => walk(x, dp + 1)); };
    for (const k of ['main', 'stops', 'sides', 'bosses', 'final', 'champ', 'extra']) walk(wo[k], 0);
    for (const k of ids) { const b = BOSSES[k]; if (b.secret) continue; for (const p of b.pool || []) if (PAT[p] && p !== 'mobs' && home[p] == null) home[p] = i + 1; }
  });
  return (PRC_HOME = home);
}
function prcHere() { // the chapter the last character is in
  let r = run; if (!r) { const li = lastSlot(); r = li != null ? loadSlot(li) : null; }
  return clamp(Math.round((r && r.world) || 1), 1, FINAL_WORLD);
}
function practiceItems() { // one list per chapter, then the minions and the obstacles
  const home = prcHome(), by = (a, b) => a[2].localeCompare(b[2]);
  const ch = Array.from({ length: FINAL_WORLD }, (_, i) => [tl('Chapter {0}', i + 1), []]);
  for (const t of Object.keys(PAT)) if (home[t]) ch[home[t] - 1][1].push(['pat', t, tl(PAT_NAME[t] || t)]);
  ch.forEach((c) => c[1].sort(by));
  const mobs = Object.keys(MOBS).map((m) => ['mob', m, tl(MOBS[m].name)]).sort(by);
  const haz = Object.keys(HAZARDS).map((h) => ['haz', h, tl(HAZARDS[h].name)]).sort(by);
  return [...ch, [tl('Minions'), mobs], [tl('Obstacles'), haz]];
}
function prcRunList(id) {
  const it = practiceItems(), N = FINAL_WORLD, t = +id;
  return id === 'all' ? it.flatMap(([, l]) => l) : t <= N ? it[t - 1][1] : it.slice(N).flatMap(([, l]) => l);
}
function prcRunName(id) { const t = +id; return id === 'all' ? tl('All attacks') : t <= FINAL_WORLD ? tl('Chapter {0}', t) + ' · ' + tl('The whole chapter') : tl('Minions and obstacles'); }
const prcHas = (it) => !!PRC_REC.star[it[0] + ':' + it[1]];
function showPractice() {
  PRC.active = false; closeModal(); leaveArena(); R = null;
  if (!PRC.tab) PRC.tab = prcHere();
  const N = FINAL_WORLD, items = practiceItems(), tab = clamp(PRC.tab, 1, N + 1), isCh = tab <= N;
  const lists = [...items.slice(0, N).map((c) => c[1]), items.slice(N).flatMap((c) => c[1])], cnt = (l) => l.filter(prcHas).length;
  const atk = lists.slice(0, N).flat(), pc = (a, b) => (b ? Math.round(a / b * 100) : 0);
  const tabs = lists.map((l, i) => { const s = cnt(l), full = l.length > 0 && s === l.length;
    return `<button class="prc-tab${i + 1 === tab ? ' on' : ''}${full ? ' full' : ''}" data-a="prtab" data-k="${i + 1}" aria-label="${i < N ? tl('Chapter {0}', i + 1) : tl('Minions and obstacles')}">${i < N ? i + 1 : '+'}<i><b style="width:${pc(s, l.length)}%"></b></i></button>`; }).join('');
  const L = lists[tab - 1], s = cnt(L);
  const card = (it) => `<button class="prc-item${prcHas(it) ? ' got' : ''}" data-a="prgo" data-k="${it[0]}:${it[1]}"><canvas class="prc-ico" width="64" height="64" data-ico="${it[0]}:${it[1]}"></canvas><span>${it[2]}</span>${prcHas(it) ? PRC_STAR : ''}</button>`;
  const best = (k) => { const b = PRC_REC.run[k]; return b == null ? '' : `<em>${b === 0 ? tl('Best: flawless') : b === 1 ? tl('Best: 1 hit') : tl('Best: {0} hits', b)}</em>`; };
  const secs = isCh ? `<div class="prc-list">${L.map(card).join('')}</div>`
    : items.slice(N).map(([h, l]) => `<h3 class="prc-h">${h} <small>${l.length}</small></h3><div class="prc-list">${l.map(card).join('')}</div>`).join('');
  show(`<div class="screen prc-scr"><div class="sec-h prc-top"><span class="riso">${tl('Practice')}</span><span class="prc-tot" data-tip="prcstar">${PRC_STAR}${cnt(atk)} / ${atk.length}</span></div>
    <p class="st-note">${tl('Pick an attack: it comes again and again. Get through it once without a hit and it earns its star. Your character keeps nothing and loses nothing.')}</p>
    <div class="prc-tabs">${tabs}</div>
    <div class="prc-head"><h3>${isCh ? `${tl('Chapter {0}', tab)} · ${WORLDS[tab - 1].name}` : tl('Minions and obstacles')}</h3>
      <div class="prc-prog" data-tip="prcstar">${PRC_STAR}<span>${s} / ${L.length}</span><span class="bar"><b style="width:${pc(s, L.length)}%"></b></span></div></div>
    <button class="prc-king${PRC.king ? ' on' : ''}" data-a="prking" data-tip="prcking" role="switch" aria-checked="${PRC.king}"><span><b>${tl("King's strength")}</b><small>${tl('Every attack as a king throws it: more of it, and faster.')}</small></span><i></i></button>
    <button class="prc-item prc-all" data-a="prgo" data-k="run:${tab}"><span><b>${isCh ? tl('The whole chapter') : tl('All of them')}</b><small>${tl('All {0}, one after another, like one long fight.', L.length)}</small>${best(String(tab))}</span>${svg('rest', 1.2)}</button>
    ${secs}
    <button class="prc-item prc-all" data-a="prgo" data-k="run:all"><span><b>${tl('All attacks')}</b><small>${tl('Every attack, minion and obstacle in the game, one after another, like one long fight.')}</small>${best('all')}</span>${svg('rest', 1.2)}</button>
    <div class="grow"></div><button class="btn ghost" data-a="title">${tl('Back')}</button></div>`);
  prcIcons();
}
function prcIcons() { // the attacks painted from their own shapes, the older ones and the minions from their pictures
  for (const cv of document.querySelectorAll('.prc-scr canvas.prc-ico')) {
    const [k, id] = cv.dataset.ico.split(':'), c = cv.getContext('2d');
    if (k === 'pat' && PAT[id] && PAT[id].lg && typeof lgIcon === 'function') { lgIcon(c, id, 64); continue; }
    if (k === 'pat' && typeof OMEN !== 'undefined' && OMEN[id] && typeof omIcon === 'function') { omIcon(c, id, 64); continue; }
    const src = k === 'pat' ? `art/pat/${id}.webp` : k === 'mob' ? `art/hz/i-${id}.webp` : `art/hz/${(typeof HAZ_ICON !== 'undefined' && HAZ_ICON[id]) || 'r-' + id}.webp`;
    const im = new Image(); im.onload = () => c.drawImage(im, 0, 0, 64, 64); im.onerror = () => prcGlyph(c, id); im.src = src;
  }
}
function prcGlyph(c, id) { // for the few with no picture: a split sky gets its bolt, the checkmate its board
  c.save(); c.scale(.64, .64); const g = c.createRadialGradient(50, 50, 4, 50, 50, 50); g.addColorStop(0, 'rgba(232,180,90,.32)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 100, 100);
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (id === 'hinge') { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#3a2c1c' : '#c8a860'; c.fillRect(22 + i * 14, 22 + j * 14, 14, 14); } c.strokeStyle = '#f3d27a'; c.lineWidth = 2.5; c.strokeRect(22, 22, 56, 56); }
  else if (id === 'storm') { c.fillStyle = '#ffe27a'; c.strokeStyle = '#7a5a1a'; c.lineWidth = 2; c.beginPath(); c.moveTo(56, 10); c.lineTo(30, 54); c.lineTo(47, 54); c.lineTo(38, 90); c.lineTo(70, 42); c.lineTo(52, 42); c.closePath(); c.fill(); c.stroke(); }
  else { c.strokeStyle = '#e0b458'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(50, 50, 14 + i * 12, i * 1.9, i * 1.9 + 4.2); c.stroke(); } }
  c.restore();
}
function practiceStart(key) {
  const [kind, id] = key.split(':');
  if (!run) { const li = lastSlot(); if (li == null) return deny(tl('Make a character first: practice uses your gear.')); run = loadSlot(li); PRC.owned = true; } else PRC.owned = false;
  PRC.snap = JSON.stringify(run); PRC.active = true;
  const w = prcHere(), kk = PRC.king ? 5 : 2; run.world = w; refreshStats(); run.hp = stats.maxHP; // a king's strength: levelD gives kings more from 5 on
  const cfg = Object.assign({ mode: 'boss', boss: WORLDS[w - 1].bosses[0], k: kk, hp: 9e6, d: levelD(w, kk), dmg: 1, debuff: null, node: null, practice: true }, fightExtras(w, kk));
  cfg.haz = [];
  startLevel(cfg);
  document.querySelectorAll('.dream,.dveil').forEach((e) => e.remove()); if (typeof dreamWakeEnd === 'function') dreamWakeEnd();
  G.phase = 'ready'; G.say = null;
  R.practice = { kind, id, n: 0, hits: 0, wait: .6, cur: null }; R.pool = []; R.haz = []; R.mobs = kind === 'mob' ? [id] : []; R.side = null; R.spells = []; R.swordT = 1e9;
  if (kind === 'run') { R.practice.all = prcRunList(id); R.practice.i = 0; R.practice.runKey = id; R.mobs = []; } // every item once, in the list's order
  const name = kind === 'run' ? prcRunName(id) : kind === 'pat' ? tl(PAT_NAME[id] || id) : kind === 'mob' ? tl(MOBS[id].name) : tl(HAZARDS[id].name);
  PRC.tag = document.createElement('div'); PRC.tag.className = 'prtag';
  PRC.tag.innerHTML = `<div><small>${tl('PRACTICE')}${PRC.king ? ' · ' + tl("KING'S STRENGTH") : ''}</small><b>${name}</b><span class="prt-n"></span></div>${kind === 'run' ? `<span class="prt-nav"><button class="btn ghost small prt-arr" data-a="prprev" aria-label="${tl('Previous attack')}">${PRT_ARR(-1)}</button><button class="btn ghost small prt-arr" data-a="prnext" aria-label="${tl('Next attack')}">${PRT_ARR(1)}</button></span>` : ''}<button class="btn ghost small" data-a="prend">${tl('End')}</button>`;
  app.appendChild(PRC.tag);
}
function practiceFire(Q) {
  if (Q.all) { // the run through a list: the next item, or the end
    if (Q.i >= Q.all.length) {
      Q.done = true; Snd.victory && Snd.victory(); announce(Q.hits ? tl('All {0} done', Q.all.length) : tl('Flawless'));
      if (!Q.jumped) { const b = PRC_REC.run[Q.runKey]; if (b == null || Q.hits < b) { PRC_REC.run[Q.runKey] = Q.hits; prcSave(); } } // a run you skipped through sets no record
      return;
    }
    Q.queued = false; const it = Q.all[Q.i++]; Q.kind = it[0]; Q.id = it[1]; R.mobs = Q.kind === 'mob' ? [Q.id] : [];
    const b = PRC.tag && PRC.tag.querySelector('b'); if (b) b.textContent = it[2];
  }
  Q.n++; Q.cur = { key: Q.kind + ':' + Q.id, hits: 0, t: 0 };
  if (Q.kind === 'pat') { R.n++; R.lastType = Q.id; announce(tl(PAT_NAME[Q.id] || Q.id)); R.main.pre = { type: Q.id, t: 0, dur: .45 }; }
  else if (Q.kind === 'mob') { R.mobs = [Q.id]; R.lastMob = null; R.main.pre = { type: 'mobs', t: 0, dur: .3 }; }
  else { const keep = R.haz; R.haz = [Q.id]; R.lastHaz = null; R.wantGates = false; try { if (Q.id === 'gates' && SET.gates) SET.gates.spawn(R.d); else hazSpawn(); } finally { R.haz = keep; } announce(tl(HAZARDS[Q.id].name)); }
}
function prcRound(Q) { // an attack has run its course: a clean run is flawless, and the first clean one earns the star
  const c = Q.cur; Q.cur = null; if (!c || c.hits) return;
  if (PRC_REC.star[c.key]) { pop(H.x, H.y - 8, tl('FLAWLESS'), '#f3d27a', true); Snd.blip && Snd.blip(); return; }
  PRC_REC.star[c.key] = 1; prcSave();
  pop(H.x, H.y - 8, tl('STAR EARNED'), '#ffe7a0', true); Snd.levelup && Snd.levelup(); buzz(30);
  burstParts(H.x, H.y, 26, '#f3d27a', 46, .7, 1.2);
}
// v68: in a run through a list, skip ahead or go back one attack. What is on the field stops at once
const PRT_ARR = (dir) => `<svg viewBox="0 0 20 20" width="16" height="16"><path d="${dir < 0 ? 'M12.5 4.5L7 10l5.5 5.5' : 'M7.5 4.5L13 10l-5.5 5.5'}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function practiceClear() {
  popAllBullets(); W.haz.length = 0; if (W.lg) W.lg.length = 0;
  R.main.p = null; R.main.pre = null; if (R.side) R.side.p = null;
  W.lasers.length = 0; W.threads.length = 0; W.bolts.length = 0; W.minions.length = 0;
  for (const g of W.garg) if (!g.dead) { g.dead = true; g.deadT = g.t; }
  R.bend = null; R.bendZ = null; R.vise = null; R.halt = false; R.stand = null; G.atk = null;
}
function practiceJump(dir) {
  const Q = R && R.practice; if (!PRC.active || !Q || !Q.all) return;
  const N = Q.all.length, cur = Q.done ? N : Q.queued ? Q.i : Q.i - 1; // the item on show now
  const to = clamp(cur + dir, 0, N - 1); if (to === cur && !Q.done) return;
  practiceClear(); Q.done = false; Q.i = to; Q.cur = null; Q.jumped = true;
  if (G.phase === 'play') { Q.wait = .9; practiceFire(Q); }
  else { Q.queued = true; const b = PRC.tag && PRC.tag.querySelector('b'); if (b) b.textContent = Q.all[to][2]; } // fires once the fight runs
}
function practiceEnd() {
  PRC.active = false; if (PRC.tag) { PRC.tag.remove(); PRC.tag = null; }
  leaveArena(); R = null;
  run = PRC.owned ? null : (PRC.snap ? JSON.parse(PRC.snap) : run); PRC.snap = null; if (run) refreshStats();
  showPractice();
}
{ const _updateC = update;
  update = function (h) {
    _updateC(h);
    if (R && R.tellT > 0) R.tellT -= h;
    if (!PRC.active || !R || !R.practice) return;
    const Q = R.practice;
    if (G.phase === 'play') {
      R.main.gap = 99; R.hazT = 99; R.swordT = 1e9; if (R.side) R.side.gap = 99; run.hp = stats.maxHP;
      const inBox = W.bullets.some((b) => b.x > -3 && b.x < 103 && b.y > -3 && b.y < 103);
      const busy = attacksLive() || R.main.p || R.main.pre || W.haz.length || inBox;
      if (Q.cur && (Q.cur.t += h) > .4 && !busy) prcRound(Q);
      if (busy) Q.wait = .9;
      else if (!Q.done && (Q.wait -= h) <= 0) { Q.wait = .9; practiceFire(Q); }
    }
    const el = PRC.tag && PRC.tag.querySelector('.prt-n'), star = !Q.all && PRC_REC.star[Q.kind + ':' + Q.id] ? ' ✦' : '',
      txt = !Q.all ? tl('Run {0} · hits {1}', Q.n, Q.hits) + star : Q.done ? tl('All {0} done · hits {1}', Q.all.length, Q.hits) : tl('Attack {0} of {1} · hits {2}', Q.i + (Q.queued ? 1 : 0), Q.all.length, Q.hits);
    if (el && el.textContent !== txt) el.textContent = txt;
  }; }
{ const _hurtC = hurt;
  hurt = function (...a) {
    if (!(PRC.active && R && R.practice)) return _hurtC.apply(this, a);
    if (H.inv > 0 || G.phase !== 'play') return false;
    R.practice.hits++; if (R.practice.cur) R.practice.cur.hits++;
    H.inv = .9; Snd.fx('hurt1', .45); buzz(25); G.flash = Math.max(G.flash || 0, .25); pop(H.x, H.y - 6, tl('HIT'), '#ff6a5a', true);
    return false;
  }; }
{ const _saveRunC = saveRun; saveRun = function (...a) { if (PRC.active) return; return _saveRunC.apply(this, a); }; }
{ const _showTitleC = showTitle;
  showTitle = function (...a) {
    if (PRC.active) { PRC.active = false; if (PRC.tag) { PRC.tag.remove(); PRC.tag = null; } }
    const r = _showTitleC.apply(this, a);
    prcPlate();
    return r;
  }; }
function prcPlate() { // the Practice plate at the end of the title's menu
  const g = document.querySelector('.ds-grid'); if (!g || g.querySelector('[data-a="practice"]')) return;
  g.insertAdjacentHTML('beforeend', `<button class="plate" data-a="practice" style="--i:${g.children.length + 1}"><span class="pl-ico">${PRACTICE_ICON}</span><span class="pl-sep"></span><span class="pl-lbl">${tl('Practice')}</span></button>`);
  g.classList.toggle('odd', g.children.length % 2 === 1);
}
// a straw dummy on a post, a target painted on its chest, an arrow stuck in it
const PRACTICE_ICON = `<svg viewBox="0 0 48 48"><defs><linearGradient id="prW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a2a"/><stop offset="1" stop-color="#3a2210"/></linearGradient><radialGradient id="prS" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#f0d890"/><stop offset=".6" stop-color="#b8903a"/><stop offset="1" stop-color="#5a4010"/></radialGradient></defs>
  <rect x="22.4" y="20" width="3.2" height="25" fill="url(#prW)" stroke="#1a0e06" stroke-width=".8"/><rect x="15" y="44" width="18" height="2.4" rx="1" fill="#3a2210"/>
  <rect x="9" y="17.5" width="30" height="3.4" rx="1.4" fill="url(#prW)" stroke="#1a0e06" stroke-width=".8"/>
  <path d="M9 19.2l-3.4 2.6M9 19.2l-3.6-.6M39 19.2l3.4 2.6M39 19.2l3.6-.6" stroke="#d8b860" stroke-width="1.1" stroke-linecap="round"/>
  <ellipse cx="24" cy="29" rx="9" ry="10.5" fill="url(#prS)" stroke="#2a1a08" stroke-width=".9"/>
  <path d="M17 24l3 1M16.5 30l3-.4M29 23.5l2.6-1M30 31l2.8.6M19 36.5l2-1.6M28 36l2.2 1.4" stroke="#7a5a1a" stroke-width=".7"/>
  <circle cx="24" cy="29" r="5.6" fill="none" stroke="#9a1e14" stroke-width="1.6"/><circle cx="24" cy="29" r="2.4" fill="#c42a1a"/>
  <circle cx="24" cy="9.6" r="6" fill="url(#prS)" stroke="#2a1a08" stroke-width=".9"/><path d="M19 7.6c3-2.4 7-2.4 10 0" stroke="#7a5a1a" stroke-width=".7" fill="none"/>
  <path d="M33 22l-8.4 6.4" stroke="#e8dcc0" stroke-width="1.1"/><path d="M33 22l3.2-1.2-1 3z" fill="#8a1a10"/><path d="M34.4 20.8l2.6-2.2M35.2 21.8l2.8-1.4" stroke="#c84030" stroke-width=".9"/></svg>`;
Object.assign(A, {
  practice: () => { Snd.select(); showPractice(); },
  prtab: (el) => { PRC.tab = +el.dataset.k || 1; Snd.select(); prcKeep(); },
  prking: () => { PRC.king = !PRC.king; Snd.select(); prcKeep(); },
  prgo: (el) => { Snd.select(); practiceStart(el.dataset.k); },
  prend: () => { Snd.select(); practiceEnd(); },
  prprev: () => { Snd.select(); practiceJump(-1); },
  prnext: () => { Snd.select(); practiceJump(1); },
});
function prcKeep() { const s0 = scr.querySelector('.screen'), y = scr.scrollTop, y2 = s0 ? s0.scrollTop : 0; showPractice(); scr.scrollTop = y; const s1 = scr.querySelector('.screen'); if (s1) s1.scrollTop = y2; }
prcPlate(); // the first title is up before this file runs

// ---------------------------------------------------------------- the look
{ const st = document.createElement('style'); st.textContent = `
.map-fire{position:absolute;left:50%;bottom:calc(var(--sb) + 24px);z-index:3;transform:translateX(-50%);width:76px;height:76px;padding:0;border:1px solid rgba(217,171,76,.55);border-radius:50%;
  background:radial-gradient(circle at 50% 60%,#2a1608,#0a0604 70%);box-shadow:0 6px 20px rgba(0,0,0,.8),0 0 18px rgba(232,121,43,.35);display:grid;place-items:center;overflow:visible}
.map-fire img{width:68px;height:68px;border-radius:50%;object-fit:cover;object-position:50% 62%;position:relative;z-index:1;-webkit-mask-image:radial-gradient(circle,#000 58%,transparent 72%);mask-image:radial-gradient(circle,#000 58%,transparent 72%)}
.map-fire b{position:absolute;bottom:-16px;left:50%;transform:translateX(-50%);font:600 10px var(--serif);letter-spacing:.2em;text-transform:uppercase;color:#e9cf86;text-shadow:0 1px 3px #000;white-space:nowrap}
.map-fire .mf-glow{position:absolute;inset:-6px;border-radius:50%;background:radial-gradient(circle,rgba(255,150,50,.35),rgba(255,120,30,0) 65%);animation:mfGlow 1.6s ease-in-out infinite}
@keyframes mfGlow{50%{opacity:.45;transform:scale(1.08)}}
.map-fire:active{transform:translateX(-50%) scale(.94)}
.map-scr .nodepanel{bottom:calc(var(--sb) + 122px)}
.prc-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.prc-tot{display:flex;align-items:center;gap:5px;font:600 14px var(--serif);letter-spacing:.04em;color:#f3d27a}
.prc-star{width:14px;height:14px;flex-shrink:0;color:#f3d27a}
.prc-tabs{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:4px;margin-top:2px}
.prc-tab{position:relative;min-height:40px;padding:0 0 4px;background:linear-gradient(180deg,#1b150f,#0d0a07);border:1px solid rgba(200,160,90,.25);color:#cdbf9f;font:600 15px var(--serif)}
.prc-tab.on{border-color:#e0b458;color:#fff3cf;background:linear-gradient(180deg,#3d2c15,#1a1208);box-shadow:inset 0 0 12px rgba(224,180,88,.3)}
.prc-tab.full{color:#f3d27a}
.prc-tab.full::after{content:'';position:absolute;right:3px;top:3px;width:5px;height:5px;border-radius:50%;background:#f3d27a}
.prc-tab i{position:absolute;left:4px;right:4px;bottom:4px;height:2px;background:rgba(255,255,255,.1);overflow:hidden}
.prc-tab i b{display:block;height:100%;background:#d9ab4c}
.prc-head{display:flex;flex-direction:column;gap:5px;margin-top:8px}
.prc-head h3{margin:0;font:600 15px var(--serif);letter-spacing:.05em;color:#e9cf86}
.prc-prog{display:flex;align-items:center;gap:7px;font:600 12px var(--body);color:#d8ccb0}
.prc-prog .bar{flex:1;height:5px;background:rgba(255,255,255,.08);overflow:hidden}
.prc-prog .bar b{display:block;height:100%;background:linear-gradient(90deg,#9a6e24,#f3d27a)}
.prc-king{display:flex;align-items:center;gap:10px;width:100%;margin-top:6px;padding:9px 10px;background:linear-gradient(180deg,#17120e,#0d0a07);border:1px solid rgba(200,160,90,.22);color:#e6dccb;text-align:left}
.prc-king span{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}
.prc-king b{font:600 13px var(--serif);letter-spacing:.06em;color:#e9cf86}
.prc-king small{font:400 11.5px/1.3 var(--body);color:#b3a68c}
.prc-king i{position:relative;flex:0 0 auto;width:38px;height:22px;border-radius:11px;background:#2a221a;border:1px solid rgba(200,160,90,.35);transition:background .15s}
.prc-king i::after{content:'';position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:#8a7a60;transition:transform .15s,background .15s}
.prc-king.on{border-color:rgba(224,180,88,.6)}
.prc-king.on i{background:#6a4a18}
.prc-king.on i::after{transform:translateX(16px);background:#f3d27a}
.prc-h{margin:10px 0 0;font:600 12px var(--serif);letter-spacing:.24em;text-transform:uppercase;color:#c8a860}
.prc-h small{color:#7a6a50;letter-spacing:.1em}
.prc-list{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.prc-item{display:flex;align-items:center;gap:8px;min-height:48px;padding:7px 8px;background:linear-gradient(180deg,#17120e,#0d0a07);border:1px solid rgba(200,160,90,.22);color:#e6dccb;font:500 13px/1.25 var(--body);text-align:left}
.prc-item>span{flex:1;min-width:0}
.prc-item svg{width:15px;height:15px;color:#c8a860;flex-shrink:0}
.prc-item svg.prc-star{color:#f3d27a}
.prc-item.got{border-color:rgba(243,210,122,.5);background:linear-gradient(180deg,#221a0f,#110c07)}
.prc-item:active{border-color:#d9ab4c}
.prc-ico{width:32px;height:32px;flex-shrink:0;border-radius:6px;background:radial-gradient(circle,#2a221c,#0e0a08)}
.prc-all{margin-top:8px;padding:12px;border-color:rgba(217,171,76,.55)}
.prc-all span{display:flex;flex-direction:column;gap:3px}
.prc-all b{font:600 15px var(--serif);letter-spacing:.06em;color:#e9cf86}
.prc-all small{font:400 12px var(--body);color:#b3a68c;line-height:1.35}
.prc-all em{font:600 12px var(--body);font-style:normal;color:#f3d27a}
.prtag{position:absolute;left:8px;right:8px;top:calc(var(--st) + 6px);z-index:25;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px 6px 12px;background:rgba(8,6,4,.82);border:1px solid rgba(217,171,76,.4);pointer-events:auto}
.prtag div{display:flex;flex-direction:column;min-width:0}
.prtag small{font:600 9px var(--serif);letter-spacing:.22em;color:#a99878}
.prtag b{font:600 14px var(--serif);color:#e9cf86;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.prtag .prt-n{font:500 12px var(--body);color:#d8ccb0}
.prtag .btn{flex:0 0 auto;min-height:34px;padding:0 14px}
.prtag div{flex:1 1 auto}
.prtag .prt-nav{display:flex;gap:4px;flex:0 0 auto}
.prtag .btn.prt-arr{width:36px;padding:0;display:grid;place-items:center;color:#e9cf86}
#fireov .bf-vid{background:#000 url(art/bonfire.webp) center/cover no-repeat}
@media (min-width:700px){html.pc #fireov .fire-panel{left:50%;right:auto;width:min(620px,100%);transform:translateX(-50%)}html.pc #fireov .fire-panel.hub{inset:0 auto 0 50%}}
`; document.head.appendChild(st); }

// ---------------------------------------------------------------- German
if (typeof LANG !== 'undefined' && LANG === 'de') {
  Object.assign(MOBS.hound, { name: 'Aschenhund', desc: 'Steigt aus der Asche, umkreist dich und <b class="r">springt eine markierte Linie entlang</b>. Geh von der Linie.' });
  Object.assign(MOBS.archer, { name: 'Knochenschütze', desc: 'Zielt auf dich; wird die Linie rot, steht sie fest und <b class="r">eine Reihe Pfeile</b> folgt ihr.' });
  Object.assign(MOBS.knight, { name: 'Grabritter', desc: 'Geht auf dich zu, hebt das Schwert und <b class="r">fegt einen markierten Bogen</b>. Geh hinter ihn oder außer Reichweite.' });
  Object.assign(DE, {
    'Practice': 'Übung', 'Minions': 'Schergen', 'Obstacles': 'Hindernisse', 'Minions and obstacles': 'Schergen und Hindernisse',
    'Pick an attack: it comes again and again. Get through it once without a hit and it earns its star. Your character keeps nothing and loses nothing.': 'Wähl einen Angriff: Er kommt wieder und wieder. Übersteh ihn einmal ohne Treffer, dann bekommt er seinen Stern. Deine Figur behält nichts und verliert nichts.',
    "King's strength": 'Stärke eines Königs', 'Every attack as a king throws it: more of it, and faster.': 'Jeder Angriff so, wie ein König ihn wirft: mehr davon und schneller.', "KING'S STRENGTH": 'STÄRKE EINES KÖNIGS',
    'The whole chapter': 'Das ganze Kapitel', 'All of them': 'Alle zusammen', 'All {0}, one after another, like one long fight.': 'Alle {0}, einer nach dem anderen, wie ein langer Kampf.',
    'Best: flawless': 'Bestwert: makellos', 'Best: 1 hit': 'Bestwert: 1 Treffer', 'Best: {0} hits': 'Bestwert: {0} Treffer',
    'FLAWLESS': 'MAKELLOS', 'STAR EARNED': 'STERN ERHALTEN',
    'Make a character first: practice uses your gear.': 'Erstelle zuerst eine Figur: Die Übung nutzt deine Ausrüstung.',
    'PRACTICE': 'ÜBUNG', 'Run {0} · hits {1}': 'Durchgang {0} · Treffer {1}', 'End': 'Beenden', 'HIT': 'TREFFER',
    'All attacks': 'Alle Angriffe', 'Every attack, minion and obstacle in the game, one after another, like one long fight.': 'Jeder Angriff, jeder Scherge und jedes Hindernis des Spiels, einer nach dem anderen, wie ein langer Kampf.',
    'Attack {0} of {1} · hits {2}': 'Angriff {0} von {1} · Treffer {2}', 'All {0} done · hits {1}': 'Alle {0} geschafft · Treffer {1}', 'All {0} done': 'Alle {0} geschafft', 'Flawless': 'Makellos', 'Previous attack': 'Voriger Angriff', 'Next attack': 'Nächster Angriff',
  });
}

// ---------------------------------------------------------------- v41: a red "!" for the shots of the archer and the spears
{ const _ad = MOB.archer.draw; MOB.archer.draw = function (c, z, a) { _ad.call(this, c, z, a);
    if (z.ph === 'aim') { const e = z.t - z.t1; if (e >= z.aimT * .45) bangMark(c, clamp(z.x + Math.cos(z.ang) * 15, 4.5, 95.5), clamp(z.y - 3.6 + Math.sin(z.ang) * 15, 4.5, 95.5), e / z.aimT, a); } }; }
{ const J = ALL.javelins, _jd = J.draw; J.draw = function (c, z, a) { _jd.call(this, c, z, a);
    for (const s of z.sps) { if (s.x0 == null || s.go || s.gone) continue; const k = (z.t - s.t0) / s.ww; if (k < .62) continue;
      bangMark(c, clamp(s.x0 + Math.cos(s.a) * 11, 4.5, 95.5), clamp(s.y0 + Math.sin(s.a) * 11, 4.5, 95.5), (k - .62) / .38, a, .8); } }; }

// ---------------------------------------------------------------- v43: the slow, dull attacks are gone
// (they let you stand around; what is left asks for quick hands). Foes that knew them keep the rest of their pool.
const DULL_PAT = ['minions', 'eclipse', 'shatter', 'sprinkler', 'coins', 'bounce', 'pears', 'ramcharge', 'organ', 'pages', 'silk', 'mill', 'beacon'];
REMOVED_PAT.push(...DULL_PAT);
ALL_PATTERNS.splice(0, ALL_PATTERNS.length, ...ALL_PATTERNS.filter((k) => !REMOVED_PAT.includes(k)));
(() => {
  const FILL = ['arrows', 'aimed', 'sleet', 'burst', 'phantom', 'spiral'];
  for (const id in BOSSES) {
    const B = BOSSES[id]; if (!B.pool || B.pool === ALL_PATTERNS) continue;
    B.pool = B.pool.filter((k) => !REMOVED_PAT.includes(k));
    const real = new Set(B.pool.filter((k) => k !== 'mobs' && k !== 'minions' && k !== 'lasers'));
    for (const k of FILL) { if (real.size >= 5) break; if (!real.has(k)) { real.add(k); B.pool.push(k); } }
  }
})();
{ const _cpX = choosePattern; choosePattern = function (...a) { // a removed attack can never come back in (the second phase adds the chapter's own)
    if (!R || !R.pool) return _cpX.apply(this, a);
    const keep = R.pool, ok = keep.filter((k) => !REMOVED_PAT.includes(k)); R.pool = ok.length ? ok : ['arrows'];
    try { return _cpX.apply(this, a); } finally { R.pool = keep; } }; }
{ const _piX = practiceItems; practiceItems = function () { return _piX().map(([n, l]) => [n, l.filter((it) => !(it[0] === 'pat' && REMOVED_PAT.includes(it[1])))]); }; }

// ---------------------------------------------------------------- v46: the Tithe Loom is gone (the Grey Tithe's king opens without a relic)
const REMOVED_HAZ = ['loom'];
for (const k of REMOVED_HAZ) delete HAZARDS[k];
{ const okHaz = (cfg) => { if (cfg && cfg.haz) cfg.haz = cfg.haz.filter((k) => HAZARDS[k]); return cfg; };
  const _levelCfgX = levelCfg; levelCfg = function (...a) { return okHaz(_levelCfgX.apply(this, a)); };
  if (typeof rushCfg === 'function') { const _rushCfgX = rushCfg; rushCfg = function (...a) { return okHaz(_rushCfgX.apply(this, a)); }; }
  const _startLevelX = startLevel; startLevel = function (cfg) { return _startLevelX(okHaz(cfg)); }; }
