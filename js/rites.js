'use strict';
// =====================================================================
// HEART SOULS v31 - rites: attacks built after the classic bullet-box duels.
// What they teach (studied from a full no-hit run of every boss):
//  - an attack is a short choreography on a beat, not a spray; each beat is shown before it lands
//  - the box itself takes part: it closes into a corridor, walls sweep through, beams cross it
//  - some attacks change the rule instead of the speed: pale curtains punish moving, burning ones punish standing still
//  - every foe ends its run of attacks harder than it began (see the ramp at the end of this file)
// All of them live in W.haz like the obstacles, so the one-attack-at-a-time rule and attacksLive() cover them.
// =====================================================================

// ---------------------------------------------------------------- ancient stone, painted once into a texture
// a tall strip of weathered masonry: big worn blocks, crumbling joints, cracks, lichen, a few worn carvings
const ANCIENT = (() => {
  let cvs = null;
  return () => {
    if (cvs) return cvs;
    cvs = document.createElement('canvas'); cvs.width = 96; cvs.height = 2048;
    const c = cvs.getContext('2d'), rnd = mulberry(90210), r = (a, b) => a + rnd() * (b - a), W = 96, H = 2048;
    c.fillStyle = '#3b342c'; c.fillRect(0, 0, W, H);
    let y = 0, row = 0;
    while (y < H) {
      const h = Math.round(r(58, 112)), split = rnd() < .55 ? Math.round(r(28, 68)) : null;
      const blocks = split ? [[0, split], [split, W]] : [[0, W]];
      for (const [x0, x1] of blocks) {
        const v = r(-14, 12), base = [72 + v, 64 + v, 54 + v * .9];
        c.fillStyle = `rgb(${base.map((q) => Math.round(q)).join(',')})`; c.fillRect(x0, y, x1 - x0, h);
        for (let i = 0; i < 70; i++) { // grain and pitting
          const px = r(x0, x1), py = r(y, y + h), s = r(1, 4), d = rnd() < .5;
          c.fillStyle = d ? `rgba(20,16,12,${r(.08, .3).toFixed(2)})` : `rgba(190,172,140,${r(.05, .16).toFixed(2)})`; c.fillRect(px, py, s, s * r(.5, 1.4));
        }
        const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(210,190,150,.16)'); g.addColorStop(.3, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.32)');
        c.fillStyle = g; c.fillRect(x0, y, x1 - x0, h); // worn top, dark foot
        c.fillStyle = 'rgba(225,205,165,.22)'; c.fillRect(x0 + 2, y + 2, x1 - x0 - 4, 2); // the lip of the block
        if (rnd() < .45) { // a crack
          c.strokeStyle = 'rgba(14,10,8,.75)'; c.lineWidth = r(1, 2.2); c.beginPath(); let cx = r(x0 + 6, x1 - 6), cy = y + r(4, 14); c.moveTo(cx, cy);
          for (let k = 0; k < 5; k++) { cx = clamp(cx + r(-10, 10), x0 + 2, x1 - 2); cy += r(6, h / 4); c.lineTo(cx, Math.min(cy, y + h - 3)); } c.stroke();
        }
        if (rnd() < .22 && x1 - x0 > 40) { // a carving worn almost flat
          const cx = (x0 + x1) / 2, cy = y + h / 2, rr = Math.min(h, x1 - x0) * .22;
          const rune = (ox, oy) => { c.beginPath(); c.moveTo(cx + ox, cy - rr * 1.4 + oy); c.lineTo(cx + ox, cy + rr * 1.4 + oy); // a worn rune: a stave with branches
            if (rnd() < .5) { c.moveTo(cx + ox, cy - rr * .2 + oy); c.lineTo(cx - rr * .8 + ox, cy - rr * 1 + oy); c.moveTo(cx + ox, cy - rr * .2 + oy); c.lineTo(cx + rr * .8 + ox, cy - rr * 1 + oy); }
            else { c.moveTo(cx + ox, cy - rr * 1.4 + oy); c.lineTo(cx + rr * .8 + ox, cy - rr * .6 + oy); c.lineTo(cx + ox, cy + oy); } c.stroke(); };
          c.strokeStyle = 'rgba(22,16,12,.6)'; c.lineWidth = 2.2; rune(0, 0);
        }
        if (rnd() < .5) { // lichen and moss creeping from the joints
          const n = 3 + Math.floor(rnd() * 5);
          for (let k = 0; k < n; k++) { const mx = r(x0, x1), my = rnd() < .6 ? y + h - r(0, 10) : y + r(0, h), mr = r(3, 9);
            c.fillStyle = rnd() < .5 ? `rgba(78,92,52,${r(.3, .55).toFixed(2)})` : `rgba(120,128,84,${r(.2, .4).toFixed(2)})`; c.beginPath(); c.ellipse(mx, my, mr, mr * r(.4, .8), r(0, 3), 0, TAU); c.fill(); }
        }
        if (x0 > 0) { c.fillStyle = 'rgba(16,12,9,.9)'; c.fillRect(x0 - 1.5, y, 3, h); } // vertical joint
      }
      c.fillStyle = 'rgba(16,12,9,.92)'; c.fillRect(0, y + h - 2, W, 3.5); // bed joint
      for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(16,12,9,.8)'; c.beginPath(); c.arc(r(0, W), y + h - 1, r(2, 5), 0, TAU); c.fill(); } // chipped corners
      y += h; row++;
    }
    for (let i = 0; i < 9; i++) { // creeping vines down the old stone
      let vx = r(8, W - 8), vy = r(0, H - 300); const len = r(120, 320); c.strokeStyle = `rgba(52,66,36,${r(.55, .8).toFixed(2)})`; c.lineWidth = r(1.6, 2.6); c.beginPath(); c.moveTo(vx, vy);
      for (let q = 0; q < len; q += 12) { vx = clamp(vx + r(-5, 5), 3, W - 3); vy += 12; c.lineTo(vx, vy); } c.stroke();
      for (let q = 0; q < len / 20; q++) { c.fillStyle = `rgba(${Math.round(r(60, 96))},${Math.round(r(86, 118))},${Math.round(r(44, 64))},.8)`; c.beginPath(); c.ellipse(vx + r(-6, 6), vy - r(0, len), r(2, 4), r(1.2, 2.2), r(0, 3), 0, TAU); c.fill(); }
    }
    const sg = c.createLinearGradient(0, 0, W, 0); // round the column: light from the left, deep shade on the right
    sg.addColorStop(0, 'rgba(0,0,0,.45)'); sg.addColorStop(.12, 'rgba(255,230,190,.08)'); sg.addColorStop(.45, 'rgba(0,0,0,0)'); sg.addColorStop(.8, 'rgba(0,0,0,.3)'); sg.addColorStop(1, 'rgba(0,0,0,.62)');
    c.fillStyle = sg; c.fillRect(0, 0, W, H);
    return cvs;
  };
})();
// a jagged broken end, the same for a given wall every frame
function jagOf(seed, n = 7) { const rr = mulberry(seed >>> 0), out = []; for (let i = 0; i <= n; i++) out.push(rr() * .95); return out; }
// draw a piece of ancient wall: x0..x1 across, y0..y1 along; 'broken' says which end is the crumbled one (-1 top, 1 bottom, 0 none)
function ancientPiece(c, x0, x1, y0, y1, broken, seed, al = 1) {
  if (y1 - y0 < .25 || x1 - x0 < .25) return;
  const tex = ANCIENT(), k = tex.width / (x1 - x0), jag = jagOf(seed), n = jag.length - 1, off = (seed % 97) / 97 * (tex.height - 130 * k * .5);
  c.save(); c.globalAlpha *= al;
  // weathered sides: the outline is nicked here and there (only ever inward, so it never looks bigger than it hurts)
  const nk = mulberry(seed * 3 + 1), step = 4.5, side = (xa, dir, ya, yb) => { const pts = []; const n2 = Math.max(1, Math.ceil(Math.abs(yb - ya) / step));
    for (let i = 0; i <= n2; i++) { const yy = ya + (yb - ya) * i / n2, q = nk(); pts.push([xa + dir * (q < .3 ? q * 1.4 : 0), yy]); } return pts; };
  c.beginPath();
  if (broken < 0) { c.moveTo(x0, y1); for (const [px, py] of side(x1, -1, y1, y0 + 1)) c.lineTo(px, py); for (let i = n; i >= 0; i--) c.lineTo(x0 + (x1 - x0) * i / n, y0 + jag[i]); for (const [px, py] of side(x0, 1, y0 + 1, y1)) c.lineTo(px, py); }
  else if (broken > 0) { c.moveTo(x0, y0); for (const [px, py] of side(x1, -1, y0, y1 - 1)) c.lineTo(px, py); for (let i = n; i >= 0; i--) c.lineTo(x0 + (x1 - x0) * i / n, y1 - jag[i]); for (const [px, py] of side(x0, 1, y1 - 1, y0)) c.lineTo(px, py); }
  else c.rect(x0, y0, x1 - x0, y1 - y0);
  c.closePath(); c.save(); c.clip();
  // the texture is anchored at the broken end, so the stones travel with the wall
  const len = (y1 - y0) * k, sy = clamp(off, 0, tex.height - Math.min(len, tex.height));
  if (len <= tex.height) c.drawImage(tex, 0, sy, tex.width, len, x0, y0, x1 - x0, y1 - y0);
  else { c.fillStyle = '#3b342c'; c.fillRect(x0, y0, x1 - x0, y1 - y0); }
  c.restore();
  if (broken) { // the crumbled end: a pale fresh break and a few loose chips
    const ey = broken < 0 ? y0 : y1, s = broken < 0 ? 1 : -1;
    c.strokeStyle = 'rgba(214,190,150,.75)'; c.lineWidth = .45; c.beginPath();
    for (let i = 0; i <= n; i++) { const px = x0 + (x1 - x0) * i / n, py = ey + s * jag[i]; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
    c.fillStyle = 'rgba(30,24,18,.9)'; const rr = mulberry(seed + 7);
    for (let i = 0; i < 3; i++) { const px = x0 + (x1 - x0) * (.15 + rr() * .7); c.fillRect(px, ey + s * (1.1 + rr() * 1.2) - .3, .7 + rr() * .5, .6); }
  }
  c.restore();
}

// ---------------------------------------------------------------- the Walls (flappy obstacle) in ancient stone
// replaces the tiled gothic column: weathered masonry broken off at the gap, a warm glow marking the way through
drawGateCol = function (c, X, g, gh, th, al) {
  const top = g - gh / 2, bot = g + gh / 2, seed = Math.floor(g * 977) + 13;
  c.save(); c.globalAlpha = al;
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(X + th / 2, -2, 1.6, top + 2); c.fillRect(X + th / 2, bot, 1.6, 104 - bot); // its shadow on the floor
  ancientPiece(c, X - th / 2, X + th / 2, -2, top, 1, seed, 1);
  ancientPiece(c, X - th / 2, X + th / 2, bot, 102, -1, seed + 101, 1);
  // the gap glows faintly, so the way through reads at a glance
  const gg = c.createLinearGradient(0, top, 0, bot); gg.addColorStop(0, 'rgba(255,170,90,.24)'); gg.addColorStop(.25, 'rgba(255,170,90,0)'); gg.addColorStop(.75, 'rgba(255,170,90,0)'); gg.addColorStop(1, 'rgba(255,170,90,.24)');
  c.fillStyle = gg; c.fillRect(X - th / 2, top, th, gh);
  c.restore(); c.globalAlpha = 1;
};

// ================================================================ the rites
const RITE = {};
const RITE_NAME = { skulls: 'Grave Horns', javelins: 'Hunting Spears', pale: 'Pale Procession', vise: 'The Vise' };
const RITE_DESC = {
  skulls: 'Horned skulls rise at the edge and breathe a beam across the arena. Leave the marked lane before it fires.',
  javelins: 'Spears fly at you one after another, faster and faster, and at the end from every side at once. Step between their lines.',
  pale: 'Curtains sweep through. <b>Pale</b> ones hurt you if you <b>move</b> inside them; <b>burning</b> ones hurt you if you <b>stand still</b>.',
  vise: 'The arena closes into a corridor and stone falls into it, left and right. Switch sides between the stones.',
};
const ruleWord = { still: 'STILL', move: 'MOVE' };
const beamR = () => hitR() * .35;

// ---- GRAVE HORNS: skulls charge and breathe beams across the box, on a beat; each one aims at where you stand
function skullImg() { // a horned skull drawn once
  if (skullImg.c) return skullImg.c;
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const c = cv.getContext('2d');
  c.translate(64, 64);
  const horn = (s) => { c.save(); c.scale(s, 1); const g = c.createLinearGradient(14, -10, 58, -50); g.addColorStop(0, '#cfc3a8'); g.addColorStop(1, '#5a4c3a');
    c.fillStyle = g; c.beginPath(); c.moveTo(14, -18); c.bezierCurveTo(40, -24, 52, -40, 50, -60); c.bezierCurveTo(44, -44, 34, -30, 18, -6); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(40,30,20,.6)'; c.lineWidth = 1.4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(22 + i * 7, -14 - i * 6); c.lineTo(28 + i * 6, -22 - i * 7); c.stroke(); } c.restore(); };
  horn(1); horn(-1);
  const g = c.createRadialGradient(-8, -14, 4, 0, 0, 40); g.addColorStop(0, '#f2ead6'); g.addColorStop(.6, '#c6b898'); g.addColorStop(1, '#6a5c48');
  c.fillStyle = g; c.beginPath(); c.moveTo(0, -36); c.bezierCurveTo(30, -36, 34, -6, 26, 10); c.lineTo(18, 30); c.lineTo(-18, 30); c.lineTo(-26, 10); c.bezierCurveTo(-34, -6, -30, -36, 0, -36); c.fill();
  c.strokeStyle = 'rgba(50,38,26,.7)'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#140c08'; // sockets and nose
  for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 12, -6, 8.5, 10, s * .35, 0, TAU); c.fill(); }
  c.beginPath(); c.moveTo(0, 6); c.lineTo(-4, 15); c.lineTo(4, 15); c.closePath(); c.fill();
  c.fillStyle = '#e6dcc2'; for (let i = -3; i <= 3; i++) c.fillRect(i * 4.6 - 1.8, 22, 3.6, 7); // teeth
  c.strokeStyle = 'rgba(30,20,12,.8)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-14, -30); c.lineTo(-6, -20); c.lineTo(-9, -12); c.stroke(); // a crack
  skullImg.c = cv; return cv;
}
RITE.skulls = {
  spawn(d) {
    const warn = twarn(.95), beat = warn + clamp(.44 - (d - 2) * .05, .18, .44), w = 16, seq = d < 2.8 ? ['one', 'one', 'cross', 'one', 'one'] : d < 3.8 ? ['one', 'one', 'cross', 'pair', 'one', 'cross'] : d < 4.8 ? ['one', 'cross', 'pair', 'one', 'trio', 'cross', 'pair'] : ['one', 'cross', 'pair', 'trio', 'one', 'trio', 'cross', 'pair'];
    const vol = seq.map((type, i) => ({ type, t0: .35 + i * beat, beams: null }));
    return newHaz('skulls', vol[vol.length - 1].t0 + warn + .5, { vol, warnT: warn, w, axis: Math.random() < .5 ? 'h' : 'v' });
  },
  aim(z, v) { // lanes chosen when the warning begins: one always through you; the second axis alternates
    const P = { h: clamp(H.y, z.w / 2, 100 - z.w / 2), v: clamp(H.x, z.w / 2, 100 - z.w / 2) }, other = (a) => a === 'h' ? 'v' : 'h', bs = [];
    const add = (ax, c) => bs.push({ ax, c, side: Math.random() < .5 ? 0 : 1 });
    z.axis = other(z.axis);
    if (v.type === 'one') add(z.axis, P[z.axis]);
    else if (v.type === 'cross') { add('h', P.h); add('v', P.v); }
    else { // a pair: one on you, one beside it with a lane of air between; a trio adds a crossing beam
      const ax = z.axis, c0 = P[ax], dir = c0 < 50 ? 1 : -1, c1 = clamp(c0 + dir * (z.w + rand(10, 20)), z.w / 2, 100 - z.w / 2);
      add(ax, c0); if (Math.abs(c1 - c0) >= z.w) add(ax, c1);
      if (v.type === 'trio') add(other(ax), P[other(ax)]);
    }
    v.beams = bs; Snd.charge(z.warnT);
  },
  upd(z) {
    const hr = beamR();
    for (const v of z.vol) {
      if (z.t < v.t0) continue;
      if (!v.beams) this.aim(z, v);
      const k = z.t - v.t0 - z.warnT; if (k < 0) continue;
      if (!v.fired) { v.fired = true; Snd.zap(); Snd.fx('fire-boom', .35, 1.5); G.shake = Math.max(G.shake, .5); }
      if (k > .06 && k < .42) for (const b of v.beams) { if (Math.abs((b.ax === 'h' ? H.y : H.x) - b.c) < z.w / 2 + hr) { if (strike()) return true; } }
    }
    return false;
  },
  draw(c, z, a) {
    const img = skullImg(), S = 17;
    for (const v of z.vol) {
      if (!v.beams) continue;
      const k = (z.t - v.t0) / z.warnT, f = z.t - v.t0 - z.warnT; if (f > .8) continue;
      for (const b of v.beams) {
        c.save(); c.globalAlpha = a;
        if (b.ax === 'v') c.transform(0, 1, 1, 0, 0, 0); // a vertical lane is drawn as a horizontal one with x and y swapped
        if (b.side) { c.translate(100, 0); c.scale(-1, 1); }
        const y0 = b.c - z.w / 2;
        if (f < 0) { // the lane fills red, sparks drawn toward the skull's jaw
          teleFill(c, Math.min(1, k)); c.fillRect(0, y0, 100, z.w); teleLine(c, Math.min(1, k)); c.beginPath(); c.moveTo(0, y0); c.lineTo(100, y0); c.moveTo(0, y0 + z.w); c.lineTo(100, y0 + z.w); c.stroke();
          c.fillStyle = `rgba(255,220,170,${(.3 + .5 * k).toFixed(3)})`;
          for (let i = 0; i < 5; i++) { const q = ((G.time * 1.6 + i / 5) % 1), px = 6 + (1 - q) * 60 * (1 - k * .5), py = b.c + Math.sin(i * 7 + G.time * 3) * z.w * .3; c.fillRect(px, py - .3, 1.8, .6); }
        } else { // the beam: a white-hot core in a wide glow, then it thins and dies
          const grow = clamp(f / .06, 0, 1), fade = f > .42 ? clamp(1 - (f - .42) / .35, 0, 1) : 1, hw = z.w / 2 * grow * (f > .42 ? fade : 1) * (.94 + .06 * Math.sin(G.time * 60));
          c.globalCompositeOperation = 'lighter';
          c.fillStyle = `rgba(255,200,130,${(.28 * fade).toFixed(3)})`; c.fillRect(0, b.c - hw * 1.35, 100, hw * 2.7);
          c.fillStyle = `rgba(255,244,226,${(.9 * fade).toFixed(3)})`; c.fillRect(0, b.c - hw, 100, hw * 2);
          c.fillStyle = `rgba(255,255,255,${fade.toFixed(3)})`; c.fillRect(0, b.c - hw * .35, 100, hw * .7);
          c.globalCompositeOperation = 'source-over';
        }
        // the skull: spins in from beyond the wall, its jaw drops as it fires, then it sinks away
        const inK = clamp(k / .35, 0, 1), outK = f > .45 ? clamp((f - .45) / .35, 0, 1) : 0, sx = -S * .6 + inK * S * 1.12 - outK * S * 1.1, rot = (1 - inK) * -2.4;
        c.save(); c.translate(sx, b.c); c.rotate(-Math.PI / 2 + rot); c.globalAlpha = a * (1 - outK);
        if (f >= -.12 && f < .5) { c.drawImage(glowSprite('255,190,120', .6), -S, -S * .6, S * 2, S * 2); }
        c.drawImage(img, -S / 2, -S / 2, S, S);
        const eye = clamp(k, 0, 1); c.fillStyle = `rgba(255,${Math.round(120 + 100 * eye)},80,${(.35 + .6 * eye).toFixed(3)})`;
        for (const s of [-1, 1]) { c.beginPath(); c.arc(s * S * .094, -S * .05, S * .045 * (.6 + .4 * eye), 0, TAU); c.fill(); }
        c.restore();
        c.restore();
      }
    }
  },
};

// ---- HUNTING SPEARS: one spear after another from the edges, aimed at you, the beat quickening; then a ring at once
RITE.javelins = {
  spawn(d) {
    const n = Math.min(16, 8 + Math.round((d - 2) * 2)), ww = clamp(.78 - (d - 2) * .03, .62, .78), sp = Math.min((74 + 5 * d) * (R.speedK || 1), 108);
    let t = .35, iv = clamp(.72 - (d - 2) * .025, .56, .72); const sps = [];
    for (let i = 0; i < n; i++) { sps.push({ t0: t, ww }); t += iv; iv = Math.max(.44, iv * .95); }
    const m = d < 3 ? 3 : d < 4.5 ? 5 : 7, tf = t + .55; // the finale: a ring of spears, all aimed where you stand, each from its own side
    const rot = rand(0, TAU); for (let i = 0; i < m; i++) sps.push({ t0: tf, ww: ww + .45, ring: rot + i / m * TAU });
    return newHaz('javelins', tf + ww + .45 + 1.4, { sps, sp, len: 9 });
  },
  upd(z, h) {
    const hr = hitR();
    for (const s of z.sps) {
      if (z.t < s.t0) continue;
      if (s.x0 == null) { // appears at the edge, pointing at you
        if (s.ring != null) { // a ring around you, evenly spaced, pulled in to the box's rim where it would fall outside
          const cx = Math.cos(s.ring), cy = Math.sin(s.ring); let k = 34;
          if (cx) k = Math.min(k, ((cx > 0 ? 96 : 4) - H.x) / cx); if (cy) k = Math.min(k, ((cy > 0 ? 96 : 4) - H.y) / cy);
          k = Math.max(k, 8); s.x0 = clamp(H.x + cx * k, 3, 97); s.y0 = clamp(H.y + cy * k, 3, 97); }
        else { const e = edgePoint(4); s.x0 = clamp(e.mx, 4, 96); s.y0 = clamp(e.my, 4, 96); }
        s.x = s.x0; s.y = s.y0; Snd.fx('bowshot', .25, 1.6);
      }
      const k = z.t - s.t0;
      if (k < s.ww * .62) s.a = Math.atan2(H.y - s.y0, H.x - s.x0); // it tracks you, then locks
      if (k >= s.ww && !s.go) { s.go = true; Snd.fx('hit-sword', .3, 1.7); }
      if (s.go) { s.x += Math.cos(s.a) * z.sp * h; s.y += Math.sin(s.a) * z.sp * h;
        const tx = s.x, ty = s.y, bx = s.x - Math.cos(s.a) * z.len, by = s.y - Math.sin(s.a) * z.len;
        if (!s.gone && segPointDist(bx, by, tx, ty, H.x, H.y) < .9 + hr * .6) { if (strike()) return true; }
        if (s.x < -30 || s.x > 130 || s.y < -30 || s.y > 130) s.gone = true; }
    }
    return false;
  },
  draw(c, z, a) {
    for (const s of z.sps) {
      if (s.x0 == null || s.gone) continue;
      const k = (z.t - s.t0) / s.ww;
      c.save(); c.globalAlpha = a;
      if (!s.go) { // its line: faint while it tracks, red and solid once locked
        const lock = k >= .62, q = lock ? (k - .62) / .38 : k / .62;
        c.strokeStyle = lock ? `rgba(255,90,60,${(.35 + .5 * q).toFixed(3)})` : `rgba(255,190,150,${(.12 + .15 * q).toFixed(3)})`; c.lineWidth = lock ? .7 : .4;
        if (!lock) c.setLineDash([1.6, 1.6]);
        c.beginPath(); c.moveTo(s.x0, s.y0); c.lineTo(s.x0 + Math.cos(s.a) * 150, s.y0 + Math.sin(s.a) * 150); c.stroke(); c.setLineDash([]);
      } else { c.strokeStyle = 'rgba(255,200,140,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(s.x - Math.cos(s.a) * 22, s.y - Math.sin(s.a) * 22); c.lineTo(s.x, s.y); c.stroke(); }
      // the spear: dark shaft, leaf blade, a red tassel
      const x = s.go ? s.x : s.x0 + Math.cos(s.a) * Math.min(1, k * 3) * 6, y = s.go ? s.y : s.y0 + Math.sin(s.a) * Math.min(1, k * 3) * 6;
      c.translate(x, y); c.rotate(s.a);
      c.drawImage(glowSprite('255,200,140', .35), -z.len, -2.6, z.len + 3, 5.2);
      c.fillStyle = '#6a5038'; c.fillRect(-z.len, -.5, z.len - 2, 1);
      c.fillStyle = '#f0ead8'; c.beginPath(); c.moveTo(2.4, 0); c.quadraticCurveTo(-.4, -1.7, -3, -.7); c.lineTo(-3, .7); c.quadraticCurveTo(-.4, 1.7, 2.4, 0); c.fill();
      c.fillStyle = '#b8a888'; c.fillRect(-3.4, -.25, 5.2, .5);
      c.fillStyle = '#a02a20'; c.fillRect(-3.8, -1.1, .8, 2.2);
      c.restore();
    }
  },
};

// ---- PALE PROCESSION: curtains sweep across; pale ones punish moving, burning ones punish standing still
RITE.pale = {
  spawn(d) {
    const seqs = d < 3 ? ['still', 'still', 'move', 'still', 'move'] : d < 4.2 ? ['still', 'move', 'still', 'still', 'move', 'move', 'still'] : ['still', 'move', 'move', 'still', 'move', 'still', 'still', 'move', 'still'];
    const sp = Math.min((36 + 3 * d) * (R.speedK || 1), 64), th = 7, gapT = clamp(.95 - (d - 2) * .07, .55, .95), dir = Math.random() < .5 ? 0 : 1, vert = d >= 3.6 && Math.random() < .5;
    const cs = seqs.map((rule, i) => ({ rule, t0: 1 + i * gapT }));
    return newHaz('pale', cs[cs.length - 1].t0 + (100 + th * 2) / sp + .3, { cs, sp, th, dir, vert, hist: [] });
  },
  // moving = the heart really travelled in the last moment: enough path AND enough spread, so a wiggle counts as moving
  // (a back-and-forth can end where it began) while the tiny tremble of a resting thumb counts as still
  moving(z) { const hs = z.hist; if (hs.length < 2) return false; let path = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < hs.length; i++) { const p = hs[i]; if (i) path += Math.hypot(p.x - hs[i - 1].x, p.y - hs[i - 1].y); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    return path > 1.5 && Math.hypot(x1 - x0, y1 - y0) > .9; },
  pos(z, cu) { const p = (z.t - cu.t0) * z.sp - z.th; return z.dir ? 100 - p : p; },
  upd(z) {
    z.hist.push({ t: z.t, x: H.x, y: H.y }); while (z.hist.length > 2 && z.t - z.hist[0].t > .12) z.hist.shift();
    const hr = hitR(), mv = this.moving(z), along = z.vert ? H.y : H.x;
    for (const cu of z.cs) {
      if (z.t < cu.t0) continue;
      const p = this.pos(z, cu); if (p < -20 || p > 120) continue;
      if (!cu.snd) { cu.snd = true; Snd.fx(cu.rule === 'still' ? 'fog' : 'fire-cast', .35, cu.rule === 'still' ? 1.4 : 1.2); }
      if (Math.abs(along - p) < z.th / 2 + hr * .3 && (cu.rule === 'still' ? mv : !mv)) { if (strike()) return true; }
    }
    return false;
  },
  draw(c, z, a) {
    c.save(); c.globalAlpha = a;
    if (z.vert) c.transform(0, 1, 1, 0, 0, 0);
    // before the first one, the side they come from glows and tells the rule of the first curtain
    const pre = clamp(z.t / 1, 0, 1);
    if (z.t < z.cs[0].t0) { const ex = z.dir ? 100 : 0, s = z.dir ? -1 : 1, g = c.createLinearGradient(ex, 0, ex + s * 22, 0);
      g.addColorStop(0, `rgba(190,215,255,${(.35 * pre).toFixed(3)})`); g.addColorStop(1, 'rgba(190,215,255,0)'); c.fillStyle = g; c.fillRect(Math.min(ex, ex + s * 22), 0, 22, 100); }
    for (const cu of z.cs) {
      if (z.t < cu.t0 - .5) continue;
      const p = z.t < cu.t0 ? (z.dir ? 100 + z.th : -z.th) : this.pos(z, cu); if (p < -20 || p > 120) continue;
      const still = cu.rule === 'still', w = z.th, x0 = p - w / 2;
      const g = c.createLinearGradient(x0, 0, x0 + w, 0);
      if (still) { g.addColorStop(0, 'rgba(150,190,255,0)'); g.addColorStop(.5, 'rgba(200,225,255,.62)'); g.addColorStop(1, 'rgba(150,190,255,0)'); }
      else { g.addColorStop(0, 'rgba(255,110,40,0)'); g.addColorStop(.5, 'rgba(255,170,80,.72)'); g.addColorStop(1, 'rgba(255,110,40,0)'); }
      c.fillStyle = g; c.fillRect(x0, -2, w, 104);
      c.strokeStyle = still ? 'rgba(230,240,255,.85)' : 'rgba(255,220,160,.9)'; c.lineWidth = .35; // wavering threads in the curtain
      for (let i = 0; i < 3; i++) { c.beginPath(); for (let y = -2; y <= 102; y += 4) { const xx = p + (i - 1) * 1.6 + Math.sin(y * .25 + G.time * (still ? 2 : 7) + i * 2) * .7; y === -2 ? c.moveTo(xx, y) : c.lineTo(xx, y); } c.stroke(); }
      if (!still && Math.random() < .35) W.parts.push(z.vert ? { x: rand(0, 100), y: p, vx: rand(-6, 6), vy: rand(-10, 10), t: 0, life: .4, col: pick(['#ffb050', '#ff7a2a']), sz: rand(.5, 1) } : { x: p, y: rand(0, 100), vx: rand(-10, 10), vy: rand(-12, -3), t: 0, life: .4, col: pick(['#ffb050', '#ff7a2a']), sz: rand(.5, 1) });
      // the rule, written down the curtain in big letters
      c.save(); c.translate(p, 50); if (z.vert) { c.transform(0, 1, 1, 0, 0, 0); }
      c.fillStyle = still ? '#eef4ff' : '#fff0d0'; c.font = 'bold 4.4px Cinzel, Trajan Pro, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.9)'; c.shadowBlur = 3;
      const word = tl(ruleWord[cu.rule]); if (z.vert) c.fillText(word, 0, 0); else for (let i = 0; i < word.length; i++) c.fillText(word[i], 0, (i - (word.length - 1) / 2) * 5);
      c.restore();
    }
    c.restore();
  },
};

// ---- THE VISE: the box closes into a corridor; stone slabs fall into it on one side or the other
RITE.vise = {
  CLOSE: .9, OPEN: .6,
  spawn(d) {
    const cw = clamp(46 - (d - 2) * 3, 34, 46), cx = clamp(H.x, cw / 2 + 4, 100 - cw / 2 - 4), n = Math.min(14, 8 + Math.round((d - 2) * 1.8)), beat = clamp(.76 - (d - 2) * .04, .56, .76);
    const sp = Math.min((58 + 5 * d) * (R.speedK || 1), 96), warn = clamp(twarn(.78), .6, .8), slabs = []; let side = H.x < cx ? 1 : 0, same = 0;
    for (let i = 0; i < n; i++) {
      if (i && (same >= 1 || Math.random() < .7)) { side = 1 - side; same = 0; } else if (i) same++;
      slabs.push({ side, t0: this.CLOSE + .3 + i * beat, up: false }); // all from above: two directions at once could close both halves at your row
    }
    const last = slabs[slabs.length - 1].t0 + warn + (100 + 8) / sp;
    return newHaz('vise', last + this.OPEN + .1, { cx, cw, slabs, sp, warnT: warn, sh: 7, endT: last, bounds: null });
  },
  wallK(z) { return z.t < this.CLOSE ? Math.sin(Math.PI / 2 * z.t / this.CLOSE) : z.t > z.endT ? clamp(1 - (z.t - z.endT) / this.OPEN, 0, 1) : 1; },
  upd(z) {
    const k = this.wallK(z), l = lerp(0, z.cx - z.cw / 2, k), r = lerp(100, z.cx + z.cw / 2, k);
    if (!z.shut && z.t >= this.CLOSE * .8) { z.shut = true; Snd.fx('hit-crush2', .6, .7); G.shake = Math.max(G.shake, .5); }
    R.vise = { l: l + 1.6, r: r - 1.6, t: 1.5, b: 98.5 };
    for (const s of W.swords) s.x = clamp(s.x, R.vise.l + 2, R.vise.r - 2); // a weapon lying in the way is pushed along by the walls
    H.x = clamp(H.x, R.vise.l, R.vise.r); // the walls push you along as they close
    const hr = hitR(), half = z.cw / 2;
    for (const s of z.slabs) {
      const e = z.t - s.t0 - z.warnT; if (e < 0) continue;
      if (!s.snd) { s.snd = true; Snd.fx('hit-crush', .3, 1.1); }
      const head = e * z.sp - z.sh, yTop = s.up ? 100 - head - z.sh : head; if (head > 110) continue;
      const x0 = s.side ? z.cx : z.cx - half, x1 = s.side ? z.cx + half : z.cx;
      if (H.x > x0 - hr * .35 && H.x < x1 + hr * .35 && H.y > yTop - hr * .35 && H.y < yTop + z.sh + hr * .35) { if (strike()) return true; }
    }
    return false;
  },
  draw(c, z, a) {
    const k = this.wallK(z), l = lerp(0, z.cx - z.cw / 2, k), r = lerp(100, z.cx + z.cw / 2, k), half = z.cw / 2;
    c.save(); c.globalAlpha = a;
    // the closing walls: ancient stone with a dark inner shadow
    if (l > .3) { ancientPiece(c, -2, l, -2, 102, 0, 7771, 1); const g = c.createLinearGradient(l, 0, l + 4, 0); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(l, 0, 4, 100); c.fillStyle = 'rgba(220,190,140,.55)'; c.fillRect(l - .5, 0, .5, 100); }
    if (r < 99.7) { ancientPiece(c, r, 102, -2, 102, 0, 4447, 1); const g = c.createLinearGradient(r, 0, r - 4, 0); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(r - 4, 0, 4, 100); c.fillStyle = 'rgba(220,190,140,.55)'; c.fillRect(r, 0, .5, 100); }
    for (const s of z.slabs) {
      const w0 = z.t - s.t0; if (w0 < 0) continue;
      const e = w0 - z.warnT, x0 = s.side ? z.cx : z.cx - half;
      if (e < 0) { // the half it will fall into glows from the edge it comes from
        const q = w0 / z.warnT, y = s.up ? 100 : 0, g = c.createLinearGradient(0, y, 0, s.up ? 100 - 34 : 34);
        g.addColorStop(0, `rgba(220,50,40,${(.25 + .45 * q).toFixed(3)})`); g.addColorStop(1, 'rgba(220,50,40,0)'); c.fillStyle = g; c.fillRect(x0, s.up ? 66 : 0, half, 34);
        teleLine(c, q); c.beginPath(); c.moveTo(x0 + .5, y); c.lineTo(x0 + half - .5, y); c.stroke();
        continue;
      }
      const head = e * z.sp - z.sh, yTop = s.up ? 100 - head - z.sh : head; if (head > 110) continue;
      c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x0 + .8, yTop + .8, half, z.sh);
      ancientPiece(c, x0 + .3, x0 + half - .3, yTop, yTop + z.sh, 0, 300 + s.t0 * 100 | 0, 1);
      c.fillStyle = 'rgba(255,170,90,.75)'; c.fillRect(x0 + .3, s.up ? yTop : yTop + z.sh - .5, half - .6, .5); // the leading edge
    }
    c.restore();
  },
};

// ---------------------------------------------------------------- wiring
Object.assign(ALL, RITE);
for (const id in RITE) {
  PAT[id] = { rite: true, make(d) {
    let z = null;
    return { dur: 1, start() { z = RITE[id].spawn(d); this.dur = z.life + .02; }, upd() {} };
  } };
  PAT_NAME[id] = RITE_NAME[id]; PAT_DESC[id] = RITE_DESC[id];
}
// the vise lets go of the box as soon as it is gone (death, a cleared field, the end of the fight)
const _hazUpdR = hazUpdate;
hazUpdate = function (h, K) {
  _hazUpdR(h, K);
  if (R && R.vise && !W.haz.some((z) => z.kind === 'vise' && z.st === 'on')) R.vise = null;
};
// a weapon or spell that turns up while the vise is closed appears inside the corridor
const _spawnSwordR = spawnSword;
spawnSword = function (kind, spell) {
  const n = W.swords.length, ok = _spawnSwordR(kind, spell);
  if (R && R.vise && W.swords.length > n) { const s = W.swords[W.swords.length - 1]; s.x = clamp(s.x, R.vise.l + 2, R.vise.r - 2); }
  return ok;
};
// a foe grows fiercer as the fight goes on: each attack it starts is a little harder than the one before
const _startPatternR = startPattern;
startPattern = function (tr, type, side) {
  const keep = R.d; R.d = keep * (1 + Math.min(R.n || 0, 8) * .015); // v42: a gentler climb (+12 % at most)
  try { _startPatternR(tr, type, side); } finally { R.d = keep; }
};

// ---------------------------------------------------------------- German
if (typeof LANG !== 'undefined' && LANG === 'de') {
  Object.assign(PAT_NAME, { skulls: 'Grabhörner', javelins: 'Jagdspeere', pale: 'Bleiche Prozession', vise: 'Der Schraubstock' });
  Object.assign(PAT_DESC, {
    skulls: 'Gehörnte Schädel steigen am Rand auf und speien einen Strahl quer durch die Arena. Verlass die markierte Bahn, bevor er feuert.',
    javelins: 'Speere fliegen auf dich zu, einer nach dem anderen, immer schneller, und am Ende von allen Seiten zugleich. Tritt zwischen ihre Linien.',
    pale: 'Vorhänge ziehen durch. <b>Bleiche</b> verletzen dich, wenn du dich in ihnen <b>bewegst</b>; <b>brennende</b>, wenn du <b>stillstehst</b>.',
    vise: 'Die Arena schließt sich zu einem Gang, und Stein fällt hinein, links und rechts. Wechsle die Seite zwischen den Steinen.' });
  Object.assign(DE, { STILL: 'STILL', MOVE: 'LAUF' });
}
