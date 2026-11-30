'use strict';
// =====================================================================
// SILENT PRAYER v36 - gilding: the items and spells that were drawn plainly, drawn with care.
// The painted pictures (weapons, the first spells) set the standard: an object on its own, lit from the upper left,
// worn, with a little glow where it is magic. The Forge's spells are built on those paintings (the painted sword
// coated in light, fire, lightning or gloom; the painted hands for Slow Mending), the rest is painted on canvas:
// a glass tear, cut gems, live coals, sealed jars of resin, a pouch of bone ash, and every catalyst.
// No canvas filters (older iPhones ignore them): shading is done with gradients, shadows and compositing.
// =====================================================================
const GG_BLADE = [[.017, .953], [.991, .004]]; // the painted longsword: pommel and tip, as fractions of its picture
function ggRnd(seed) { let h = 2166136261; for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
// paint again once a picture it needs has arrived
function ggNeed(c, src, key) {
  const im = artImg(src); if (imgOk(im)) return im;
  const cv = c.canvas; im.addEventListener('load', () => { if (cv.isConnected) paintItem(cv, (cc, S) => fgDraw(cc, key, S)); }, { once: true });
  return null;
}
const ggStar = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * .22, y - r * .22); c.lineTo(x + r, y); c.lineTo(x + r * .22, y + r * .22); c.lineTo(x, y + r); c.lineTo(x - r * .22, y + r * .22); c.lineTo(x - r, y); c.lineTo(x - r * .22, y - r * .22); c.closePath(); c.fill(); };
function ggFlame(c, x, y, h, w, a = 1) { // one tongue of fire, pointing up
  const g = c.createLinearGradient(x, y, x, y - h); g.addColorStop(0, `rgba(255,90,20,${.9 * a})`); g.addColorStop(.45, `rgba(255,170,60,${.85 * a})`); g.addColorStop(1, 'rgba(255,240,190,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w * 1.1, y - h * .45, x - w * .2, y - h * .55, x + w * .15, y - h); c.bezierCurveTo(x + w * .3, y - h * .6, x + w * 1.15, y - h * .4, x + w, y); c.closePath(); c.fill();
  c.fillStyle = `rgba(255,246,214,${.8 * a})`; c.beginPath(); c.ellipse(x, y - h * .22, w * .38, h * .2, 0, 0, TAU); c.fill();
}

// ---------------------------------------------------------------- the Forge's spells
function ggSpell(c, id, key) {
  const edge = { lucentedge: 'lucid', pyreedge: 'fire', stormedge: 'bolt', gloomedge: 'dark' }[id];
  if (edge) {
    const im = ggNeed(c, 'w/longsword', key), h = 88, w = h * 231 / 256, x0 = 50 - w / 2, y0 = 6;
    const P = (t) => [x0 + w * lerp(GG_BLADE[0][0], GG_BLADE[1][0], t), y0 + h * lerp(GG_BLADE[0][1], GG_BLADE[1][1], t)], rnd = ggRnd(id);
    const col = { lucid: '150,200,255', fire: '255,130,40', bolt: '255,226,110', dark: '200,30,70' }[edge];
    // a halo along the blade behind it
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    const a0 = P(.36), a1 = P(.99); c.shadowColor = `rgba(${col},1)`; c.shadowBlur = 14; c.strokeStyle = `rgba(${col},.35)`; c.lineWidth = 9; c.beginPath(); c.moveTo(a0[0], a0[1]); c.lineTo(a1[0], a1[1]); c.stroke(); c.restore();
    if (edge === 'dark') { c.save(); for (let i = 0; i < 9; i++) { const p = P(.3 + i * .08), r = 9 + rnd() * 8, g = c.createRadialGradient(p[0], p[1], 1, p[0], p[1], r); g.addColorStop(0, 'rgba(60,0,20,.55)'); g.addColorStop(1, 'rgba(30,0,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(p[0] + (rnd() - .5) * 6, p[1] + (rnd() - .5) * 6, r, 0, TAU); c.fill(); } c.restore(); }
    if (im) c.drawImage(im, x0, y0, w, h);
    else { c.strokeStyle = '#c8ccd0'; c.lineWidth = 4; c.beginPath(); c.moveTo(...P(.3)); c.lineTo(...P(1)); c.stroke(); }
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
    if (edge === 'lucid') { // pale light runs along the edge, sparks of it hang in the air
      c.shadowColor = 'rgba(170,215,255,1)'; c.shadowBlur = 8; c.strokeStyle = 'rgba(220,240,255,.85)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(...P(.38)); c.lineTo(...P(.97)); c.stroke(); c.shadowBlur = 0;
      for (let i = 0; i < 7; i++) { const p = P(.4 + rnd() * .58); ggStar(c, p[0] + (rnd() - .5) * 16, p[1] + (rnd() - .5) * 16, 2 + rnd() * 3.2, `rgba(225,242,255,${.6 + rnd() * .4})`); }
    } else if (edge === 'fire') { // tongues of fire lick up from the blade, embers above
      for (let i = 0; i < 8; i++) { const p = P(.4 + i * .075); ggFlame(c, p[0] + (rnd() - .5) * 3, p[1] + 2, 9 + rnd() * 9, 2.6 + rnd() * 1.6, .9); }
      c.fillStyle = 'rgba(255,200,120,.9)'; for (let i = 0; i < 10; i++) { const p = P(.4 + rnd() * .6); c.beginPath(); c.arc(p[0] + (rnd() - .5) * 18, p[1] - 6 - rnd() * 14, .6 + rnd() * .9, 0, TAU); c.fill(); }
    } else if (edge === 'bolt') { // lightning crawls along it and forks off
      const bolt = (t0, t1, amp, wd, ccol) => { c.strokeStyle = ccol; c.lineWidth = wd; c.beginPath(); for (let i = 0; i <= 12; i++) { const p = P(lerp(t0, t1, i / 12)), o = i && i < 12 ? (rnd() - .5) * amp : 0; i ? c.lineTo(p[0] + o, p[1] + o * .6) : c.moveTo(p[0], p[1]); } c.stroke(); };
      c.shadowColor = 'rgba(255,230,120,1)'; c.shadowBlur = 10; bolt(.36, .99, 9, 1.4, 'rgba(255,250,220,.95)'); c.shadowBlur = 4; bolt(.5, .8, 14, .7, 'rgba(255,230,140,.8)'); bolt(.62, .95, 12, .6, 'rgba(255,230,140,.7)');
      for (let i = 0; i < 6; i++) { const p = P(.4 + rnd() * .58); ggStar(c, p[0] + (rnd() - .5) * 12, p[1] + (rnd() - .5) * 12, 1.6 + rnd() * 2, 'rgba(255,240,170,.9)'); }
    } else { // gloom: the edge burns crimson, dark motes rise
      c.shadowColor = 'rgba(255,40,90,1)'; c.shadowBlur = 10; c.strokeStyle = 'rgba(255,70,110,.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(...P(.38)); c.lineTo(...P(.97)); c.stroke(); c.shadowBlur = 0;
      c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(30,0,12,.75)'; for (let i = 0; i < 9; i++) { const p = P(.35 + rnd() * .6); c.beginPath(); c.arc(p[0] + (rnd() - .5) * 14, p[1] - rnd() * 12, .8 + rnd() * 1.4, 0, TAU); c.fill(); }
    }
    c.restore(); return;
  }
  if (id === 'slowmend') { // the painted praying hands, inside a slow golden dial: healing that comes with time
    const im = ggNeed(c, 'sp/mending', key);
    c.save(); c.translate(50, 52);
    const g = c.createRadialGradient(0, 0, 10, 0, 0, 48); g.addColorStop(0, 'rgba(255,217,138,.32)'); g.addColorStop(1, 'rgba(255,217,138,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 48, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(232,196,120,.85)'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 43, 0, TAU); c.stroke();
    c.lineWidth = 1; for (let i = 0; i < 12; i++) { const an = i / 12 * TAU - Math.PI / 2, r1 = i % 3 ? 39 : 36; c.beginPath(); c.moveTo(Math.cos(an) * r1, Math.sin(an) * r1); c.lineTo(Math.cos(an) * 43, Math.sin(an) * 43); c.stroke(); }
    c.save(); c.globalCompositeOperation = 'lighter'; c.shadowColor = 'rgba(255,220,140,1)'; c.shadowBlur = 8; c.strokeStyle = 'rgba(255,236,180,.95)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 46.5, -Math.PI / 2, -Math.PI / 2 + TAU * .68); c.stroke(); c.restore();
    if (im) c.drawImage(im, -33, -38, 66, 66 * 256 / 231 * .98); else { c.fillStyle = '#c84040'; c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.fill(); }
    c.restore(); return;
  }
  if (id === 'lasttear') { // one tear of glass, a soul's heart caught in it, a halo of gold behind
    c.save(); c.translate(50, 54);
    const halo = c.createRadialGradient(0, 4, 4, 0, 4, 44); halo.addColorStop(0, 'rgba(255,236,190,.5)'); halo.addColorStop(.5, 'rgba(255,214,140,.16)'); halo.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = halo; c.beginPath(); c.arc(0, 4, 44, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(240,210,140,.55)'; c.lineWidth = 1; c.beginPath(); c.arc(0, 6, 34, 0, TAU); c.stroke();
    const tear = () => { c.beginPath(); c.moveTo(0, -40); c.bezierCurveTo(6, -26, 22, -6, 22, 12); c.bezierCurveTo(22, 26, 12, 34, 0, 34); c.bezierCurveTo(-12, 34, -22, 26, -22, 12); c.bezierCurveTo(-22, -6, -6, -26, 0, -40); c.closePath(); };
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 8; c.shadowOffsetY = 3; tear(); const g = c.createRadialGradient(-6, 2, 3, 0, 14, 34); g.addColorStop(0, '#f4fcff'); g.addColorStop(.45, '#a8d4ee'); g.addColorStop(.85, '#3a6a92'); g.addColorStop(1, '#1e3a58'); c.fillStyle = g; c.fill(); c.shadowColor = 'transparent';
    c.save(); tear(); c.clip();
    c.fillStyle = 'rgba(10,30,60,.35)'; c.beginPath(); c.ellipse(-10, 24, 20, 12, .4, 0, TAU); c.fill(); // the refraction at its foot
    const hx = 0, hy = 14; c.fillStyle = 'rgba(200,30,50,.75)'; c.beginPath(); c.moveTo(hx, hy + 6); c.bezierCurveTo(hx - 9, hy, hx - 7, hy - 7, hx, hy - 3); c.bezierCurveTo(hx + 7, hy - 7, hx + 9, hy, hx, hy + 6); c.fill(); // the heart inside
    c.fillStyle = 'rgba(255,180,180,.6)'; c.beginPath(); c.ellipse(hx - 2.5, hy - 2.5, 1.6, 1, -.5, 0, TAU); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .9; tear(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(9, -6, 3.2, 8, .35, 0, TAU); c.fill(); c.beginPath(); c.arc(12, 6, 1.6, 0, TAU); c.fill();
    c.fillStyle = 'rgba(200,230,250,.8)'; for (const [x, y, r] of [[-30, 26, 2.6], [28, 30, 1.8], [-26, -14, 1.4]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    c.restore(); return;
  }
  drawSpell(c, id, 50, 50, 44, .6);
}

// ---------------------------------------------------------------- gems, coals, resins, ash
function ggGem(c, col) { // a cut stone seen from the side: crown, girdle, pavilion, light caught inside
  c.save(); c.translate(50, 52);
  const glow = c.createRadialGradient(0, 0, 4, 0, 0, 44); glow.addColorStop(0, hexA(col, .45)); glow.addColorStop(1, hexA(col, 0)); c.fillStyle = glow; c.beginPath(); c.arc(0, 0, 44, 0, TAU); c.fill();
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(2, 38, 22, 4.5, 0, 0, TAU); c.fill();
  const out = [[-30, -8], [-18, -24], [18, -24], [30, -8], [0, 36]];
  const f = (pts, k) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = shade(col, k); c.fill(); };
  f(out, -.35);
  // the pavilion: eight facets meeting at the culet, light from the upper left
  const gir = [-30, -21, -10, 0, 10, 21, 30], sh = [.05, -.12, .22, -.05, .3, -.28, -.45];
  for (let i = 0; i < gir.length - 1; i++) f([[gir[i], -8], [gir[i + 1], -8], [0, 36]], sh[i]);
  // the crown: a table and its bezel facets
  f([[-18, -24], [18, -24], [12, -13], [-12, -13]], .55); f([[-30, -8], [-18, -24], [-12, -13]], .3); f([[30, -8], [18, -24], [12, -13]], -.15);
  f([[-30, -8], [-12, -13], [0, -8]], .12); f([[30, -8], [12, -13], [0, -8]], -.25); f([[-12, -13], [12, -13], [0, -8]], .4);
  c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = .6; c.beginPath(); c.moveTo(-30, -8); c.lineTo(30, -8); for (let i = 0; i < gir.length; i++) { c.moveTo(gir[i], -8); c.lineTo(0, 36); } c.stroke();
  c.strokeStyle = 'rgba(8,5,4,.9)'; c.lineWidth = 1.2; c.beginPath(); out.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.stroke();
  c.save(); c.globalCompositeOperation = 'lighter'; const inner = c.createRadialGradient(-4, 4, 1, 0, 6, 22); inner.addColorStop(0, hexA(col, .55)); inner.addColorStop(1, hexA(col, 0)); c.fillStyle = inner; c.beginPath(); c.arc(0, 6, 22, 0, TAU); c.fill(); c.restore();
  ggStar(c, -9, -19, 7, 'rgba(255,255,255,.95)'); ggStar(c, 14, 4, 3.4, 'rgba(255,255,255,.7)');
  c.restore();
}
function ggCoal(c, col, key) { // a lump of black coal, a king's fire alive in its cracks
  const rnd = ggRnd(key); c.save(); c.translate(50, 54);
  const heat = c.createRadialGradient(0, 8, 4, 0, 8, 46); heat.addColorStop(0, hexA(col, .5)); heat.addColorStop(1, hexA(col, 0)); c.fillStyle = heat; c.beginPath(); c.arc(0, 8, 46, 0, TAU); c.fill();
  const pts = []; for (let i = 0; i < 14; i++) { const an = i / 14 * TAU, r = 28 + rnd() * 9 - (Math.sin(an) < -.5 ? 4 : 0); pts.push([Math.cos(an) * r * 1.1, Math.sin(an) * r * .86]); }
  const lump = () => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
  lump(); const g = c.createLinearGradient(-26, -26, 22, 28); g.addColorStop(0, '#5a5048'); g.addColorStop(.45, '#24201c'); g.addColorStop(1, '#080605'); c.fillStyle = g; c.fill();
  c.save(); lump(); c.clip();
  for (let i = 0; i < 70; i++) { c.fillStyle = rnd() < .5 ? `rgba(0,0,0,${(.2 + rnd() * .4).toFixed(2)})` : `rgba(160,150,140,${(.06 + rnd() * .12).toFixed(2)})`; c.fillRect(-34 + rnd() * 68, -30 + rnd() * 58, 1 + rnd() * 2.6, 1 + rnd() * 1.6); }
  c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
  const vein = (x, y, n) => { c.beginPath(); c.moveTo(x, y); for (let i = 0; i < n; i++) { x += (rnd() - .5) * 16; y += 4 + rnd() * 6; c.lineTo(x, y); } };
  c.shadowColor = col; c.shadowBlur = 8; c.strokeStyle = hexA(col, .95); c.lineWidth = 2.2; vein(-12, -14, 6); c.stroke(); vein(8, -18, 5); c.stroke(); vein(-2, -2, 4); c.stroke();
  c.shadowBlur = 0; c.strokeStyle = 'rgba(255,246,210,.85)'; c.lineWidth = .8; vein(-12, -14, 6); c.stroke();
  c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.ellipse(-12, -16, 14, 6, -.4, 0, TAU); c.fill();
  c.restore();
  c.strokeStyle = 'rgba(6,4,3,.95)'; c.lineWidth = 1.2; lump(); c.stroke();
  c.fillStyle = hexA(col, .9); for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-20 + rnd() * 40, -32 - rnd() * 16, .8 + rnd() * 1.2, 0, TAU); c.fill(); }
  c.restore();
}
function ggResin(c, col, key) { // a clay jar stopped with cork and red wax, a cord round its neck, the resin oozing down its side
  const rnd = ggRnd(key); c.save(); c.translate(50, 52);
  const glow = c.createRadialGradient(0, 6, 4, 0, 6, 46); glow.addColorStop(0, hexA(col, .3)); glow.addColorStop(1, hexA(col, 0)); c.fillStyle = glow; c.beginPath(); c.arc(0, 6, 46, 0, TAU); c.fill();
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(3, 40, 26, 5, 0, 0, TAU); c.fill();
  const jar = () => { c.beginPath(); c.moveTo(-10, -26); c.lineTo(10, -26); c.quadraticCurveTo(11, -18, 20, -12); c.quadraticCurveTo(32, -2, 29, 16); c.quadraticCurveTo(26, 38, 0, 39); c.quadraticCurveTo(-26, 38, -29, 16); c.quadraticCurveTo(-32, -2, -20, -12); c.quadraticCurveTo(-11, -18, -10, -26); c.closePath(); };
  jar(); const g = c.createLinearGradient(-30, 0, 30, 0); g.addColorStop(0, '#4a3020'); g.addColorStop(.32, '#a8805a'); g.addColorStop(.55, '#8a6444'); g.addColorStop(1, '#2a1a10'); c.fillStyle = g; c.fill();
  c.save(); jar(); c.clip();
  for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(${rnd() < .5 ? '30,20,12' : '220,190,150'},${(.06 + rnd() * .12).toFixed(2)})`; c.fillRect(-30 + rnd() * 60, -20 + rnd() * 58, 1 + rnd() * 2, .8 + rnd()); }
  c.strokeStyle = 'rgba(40,24,14,.45)'; c.lineWidth = .8; for (const y of [2, 8, 30]) { c.beginPath(); c.moveTo(-30, y); c.quadraticCurveTo(0, y + 3, 30, y); c.stroke(); }
  // a parchment label with the resin's mark
  c.fillStyle = '#d8c8a0'; c.beginPath(); c.moveTo(-14, 10); c.lineTo(14, 10); c.lineTo(13, 26); c.lineTo(-13, 26); c.closePath(); c.fill(); c.strokeStyle = 'rgba(60,40,20,.6)'; c.lineWidth = .6; c.stroke();
  c.fillStyle = col; c.beginPath(); c.moveTo(0, 12.5); c.bezierCurveTo(5, 16, 5, 22, 0, 24); c.bezierCurveTo(-5, 22, -5, 16, 0, 12.5); c.fill();
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-16, -4, 4, 13, .25, 0, TAU); c.fill();
  c.restore();
  c.strokeStyle = 'rgba(8,5,3,.9)'; c.lineWidth = 1.1; jar(); c.stroke();
  // the drip of resin from the lip down the shoulder
  c.save(); c.shadowColor = col; c.shadowBlur = 4; c.fillStyle = col; c.beginPath(); c.moveTo(6, -26); c.quadraticCurveTo(12, -20, 15, -12); c.quadraticCurveTo(17, -4, 16, 2); c.arc(14.6, 2, 1.8, 0, Math.PI); c.quadraticCurveTo(13, -6, 10, -14); c.quadraticCurveTo(7, -20, 3, -26); c.closePath(); c.fill(); c.restore();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(13.5, -8, .9, 3, -.3, 0, TAU); c.fill();
  // cord, cork and seal
  c.strokeStyle = '#8a6a40'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-12, -21); c.quadraticCurveTo(0, -18, 12, -21); c.stroke(); c.strokeStyle = 'rgba(60,40,20,.8)'; c.lineWidth = .6; for (let x = -10; x <= 10; x += 3) { c.beginPath(); c.moveTo(x, -22); c.lineTo(x + 1.6, -19.5); c.stroke(); }
  c.fillStyle = '#b08858'; c.fillRect(-8, -34, 16, 9); c.strokeStyle = 'rgba(8,5,3,.9)'; c.lineWidth = .8; c.strokeRect(-8, -34, 16, 9);
  c.fillStyle = '#9a1c1c'; c.beginPath(); c.ellipse(0, -34, 10, 4.5, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(7, -31, 3, 4, .3, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,170,160,.45)'; c.beginPath(); c.ellipse(-3, -35.5, 4, 1.4, 0, 0, TAU); c.fill();
  c.restore();
}
function ggAsh(c) { // a cloth pouch tied with a leather thong, grey ash and a sliver of bone spilling from its mouth
  const rnd = ggRnd('ash'); c.save(); c.translate(50, 54);
  const glow = c.createRadialGradient(0, 0, 4, 0, 0, 44); glow.addColorStop(0, 'rgba(255,220,170,.25)'); glow.addColorStop(1, 'rgba(255,220,170,0)'); c.fillStyle = glow; c.beginPath(); c.arc(0, 0, 44, 0, TAU); c.fill();
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(4, 34, 30, 5, 0, 0, TAU); c.fill();
  const sack = () => { c.beginPath(); c.moveTo(-8, -20); c.quadraticCurveTo(-34, -6, -28, 18); c.quadraticCurveTo(-22, 34, 0, 34); c.quadraticCurveTo(22, 34, 28, 18); c.quadraticCurveTo(34, -6, 8, -20); c.closePath(); };
  sack(); const g = c.createLinearGradient(-28, -18, 26, 32); g.addColorStop(0, '#d8caa8'); g.addColorStop(.5, '#a8987a'); g.addColorStop(1, '#5a4c38'); c.fillStyle = g; c.fill();
  c.save(); sack(); c.clip();
  c.strokeStyle = 'rgba(60,46,30,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-16, -10); c.quadraticCurveTo(-10, 8, -14, 30); c.moveTo(10, -12); c.quadraticCurveTo(16, 8, 12, 30); c.moveTo(-4, -14); c.quadraticCurveTo(0, 6, -2, 32); c.stroke();
  for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${rnd() < .5 ? '60,46,30' : '240,230,210'},${(.08 + rnd() * .12).toFixed(2)})`; c.fillRect(-28 + rnd() * 56, -18 + rnd() * 52, .8, .8); }
  c.setLineDash([2, 2]); c.strokeStyle = 'rgba(70,52,34,.6)'; c.lineWidth = .7; c.beginPath(); c.moveTo(-26, 16); c.quadraticCurveTo(0, 26, 26, 16); c.stroke(); c.setLineDash([]);
  c.restore();
  c.strokeStyle = 'rgba(8,5,3,.9)'; c.lineWidth = 1.1; sack(); c.stroke();
  c.fillStyle = '#c8b894'; c.beginPath(); c.moveTo(-8, -20); c.lineTo(-14, -32); c.lineTo(-2, -26); c.lineTo(4, -34); c.lineTo(8, -20); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = '#5a3418'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-10, -20); c.quadraticCurveTo(0, -16, 10, -20); c.stroke(); c.lineWidth = 1.6; c.beginPath(); c.moveTo(6, -19); c.quadraticCurveTo(14, -12, 12, -4); c.stroke();
  c.fillStyle = 'rgba(206,202,196,.95)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(16 + rnd() * 18, 28 + rnd() * 6, 1.2 + rnd() * 2.4, 0, TAU); c.fill(); }
  c.fillStyle = '#ece4d4'; c.save(); c.translate(26, 26); c.rotate(-.5); c.fillRect(-5, -1.2, 10, 2.4); c.beginPath(); c.arc(-5, 0, 1.8, 0, TAU); c.arc(5, 0, 1.8, 0, TAU); c.fill(); c.restore();
  c.restore();
}

// ---------------------------------------------------------------- catalysts
function ggCat(c, C, key) {
  const col = SCHOOL[C.school].col, hi = C.r >= 5, mid = C.r >= 3, rnd = ggRnd(key);
  const glow = (x, y, r, a) => { const g = c.createRadialGradient(x, y, .5, x, y, r); g.addColorStop(0, hexA(col, a)); g.addColorStop(1, hexA(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  c.save(); c.translate(50, 50);
  if (C.school === 'sorc') { // a staff: grained wood, iron bands, prongs gripping a stone that burns with pale light
    c.rotate(.62);
    const sg = c.createLinearGradient(-4, 0, 4, 0); sg.addColorStop(0, hi ? '#1e1824' : '#4a3020'); sg.addColorStop(.45, hi ? '#5a4e68' : '#9a7450'); sg.addColorStop(1, hi ? '#0e0a12' : '#2a1a10');
    c.fillStyle = sg; c.beginPath(); c.moveTo(-3, -18); c.lineTo(3, -18); c.lineTo(2.2, 46); c.lineTo(-2.2, 46); c.closePath(); c.fill(); c.strokeStyle = 'rgba(8,5,4,.9)'; c.lineWidth = .9; c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .5; for (let i = 0; i < 4; i++) { const x = -1.6 + i * 1.1; c.beginPath(); c.moveTo(x, -16); c.quadraticCurveTo(x + (rnd() - .5) * 1.4, 14, x * .7, 44); c.stroke(); }
    for (const y of [-14, 8, 30]) { const bg = c.createLinearGradient(0, y, 0, y + 3); bg.addColorStop(0, mid ? '#e8e0d0' : '#a89a80'); bg.addColorStop(1, mid ? '#6a6458' : '#4a4034'); c.fillStyle = bg; c.fillRect(-3.6, y, 7.2, 3); c.strokeRect(-3.6, y, 7.2, 3); }
    c.fillStyle = mid ? '#c8c0b0' : '#8a7a60'; c.beginPath(); c.moveTo(-2.6, 44); c.lineTo(0, 50); c.lineTo(2.6, 44); c.fill();
    glow(0, -30, 26, .55);
    c.strokeStyle = mid ? '#d8d0c0' : '#8a7a60'; c.lineWidth = 1.6; c.lineCap = 'round';
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 2.8, -17); c.bezierCurveTo(s * 10, -22, s * 9, -34, s * 3, -40); c.stroke(); }
    if (hi) { // the starless stone: a hole in the night with stars inside
      const og = c.createRadialGradient(-2, -32, 1, 0, -30, 10); og.addColorStop(0, '#2a2040'); og.addColorStop(1, '#030208'); c.fillStyle = og; c.beginPath(); c.arc(0, -30, 9.5, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = 1.2; c.stroke();
      for (let i = 0; i < 9; i++) ggStar(c, -6 + rnd() * 12, -36 + rnd() * 12, .8 + rnd() * 1.6, 'rgba(230,240,255,.95)');
    } else { // a cut crystal
      const pts = [[0, -44], [7.5, -33], [5, -20], [-5, -20], [-7.5, -33]], fc = (p, k) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fillStyle = shade(mid ? '#9fd2f0' : '#c8d8e8', k); c.fill(); };
      fc([[0, -44], [7.5, -33], [0, -30]], -.15); fc([[0, -44], [-7.5, -33], [0, -30]], .4); fc([[-7.5, -33], [0, -30], [-5, -20]], .15); fc([[7.5, -33], [0, -30], [5, -20]], -.35); fc([[0, -30], [5, -20], [-5, -20]], 0);
      c.strokeStyle = 'rgba(8,5,4,.85)'; c.lineWidth = .8; c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.stroke();
      ggStar(c, -2.5, -36, 3.4, 'rgba(255,255,255,.95)');
    }
  } else if (C.school === 'mir') { // a talisman: a cast medallion on a cord, a sun cut into it, a stone at its heart
    c.strokeStyle = '#6a5038'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-16, -46); c.quadraticCurveTo(0, -26, 16, -46); c.stroke();
    c.fillStyle = '#8a7a60'; c.fillRect(-3, -30, 6, 5);
    glow(0, 4, 40, .4);
    const metal = hi ? ['#fff4d0', '#d8a840', '#6a4810'] : mid ? ['#f0ece4', '#a8a49c', '#4a4640'] : ['#c8c4b8', '#8a867c', '#3a3832'];
    const mg = c.createRadialGradient(-8, -6, 2, 0, 4, 28); mg.addColorStop(0, metal[0]); mg.addColorStop(.55, metal[1]); mg.addColorStop(1, metal[2]);
    c.fillStyle = mg; c.beginPath(); c.arc(0, 4, 27, 0, TAU); c.fill(); c.strokeStyle = 'rgba(8,5,4,.9)'; c.lineWidth = 1; c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 4, 22, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .6; c.beginPath(); c.arc(0, 4, 23.2, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
    for (let i = 0; i < 16; i++) { const an = i / 16 * TAU, r0 = 10, r1 = i % 2 ? 16 : 20; c.strokeStyle = 'rgba(30,20,10,.6)'; c.lineWidth = i % 2 ? .9 : 1.5; c.beginPath(); c.moveTo(Math.cos(an) * r0, 4 + Math.sin(an) * r0); c.lineTo(Math.cos(an) * r1, 4 + Math.sin(an) * r1); c.stroke(); }
    const sgc = hi ? '#ffe9a0' : mid ? '#ffd98a' : '#e8d8b0', gg = c.createRadialGradient(-2, 2, 1, 0, 4, 8); gg.addColorStop(0, '#ffffff'); gg.addColorStop(.4, sgc); gg.addColorStop(1, shade(sgc, -.5)); c.fillStyle = gg; c.beginPath(); c.arc(0, 4, 7.5, 0, TAU); c.fill(); c.strokeStyle = 'rgba(8,5,4,.8)'; c.lineWidth = .8; c.stroke();
    ggStar(c, -2.4, 1.4, 3, 'rgba(255,255,255,.9)');
  } else if (C.school === 'pyro') { // an open palm keeping a fire: the hand drawn, the fire painted
    const im = ggNeed(c, 'sp/smallfire', key);
    const sk = c.createLinearGradient(-20, 0, 20, 34); sk.addColorStop(0, '#d8a888'); sk.addColorStop(.6, '#a06a4a'); sk.addColorStop(1, '#5a3420');
    c.fillStyle = sk; c.beginPath(); c.moveTo(-22, 14); c.quadraticCurveTo(-27, -2, -19, -5); c.lineTo(-14, 6); c.lineTo(-12, -8); c.quadraticCurveTo(-8, -11, -6, -7); c.lineTo(-5, 4); c.lineTo(-2, -9); c.quadraticCurveTo(2, -12, 4, -8); c.lineTo(4, 4); c.lineTo(7, -6); c.quadraticCurveTo(11, -9, 13, -5); c.lineTo(12, 7); c.lineTo(19, 0); c.quadraticCurveTo(24, 1, 21, 7); c.quadraticCurveTo(16, 20, 15, 34); c.lineTo(-15, 34); c.quadraticCurveTo(-18, 24, -22, 14); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(30,14,8,.85)'; c.lineWidth = 1; c.stroke();
    c.strokeStyle = 'rgba(60,30,20,.4)'; c.lineWidth = .7; c.beginPath(); c.moveTo(-12, 16); c.quadraticCurveTo(0, 22, 12, 14); c.moveTo(-8, 24); c.quadraticCurveTo(0, 27, 8, 23); c.stroke();
    const cuff = c.createLinearGradient(0, 33, 0, 46); cuff.addColorStop(0, '#5a3a24'); cuff.addColorStop(1, '#2a1a10'); c.fillStyle = cuff; c.fillRect(-16, 33, 32, 12); c.strokeRect(-16, 33, 32, 12);
    glow(0, -14, 32, .55);
    if (im) { const h = hi || mid ? 50 : 42; c.drawImage(im, -h * 219 / 256 / 2, -14 - h * .62, h * 219 / 256, h); } else { ggFlame(c, 0, 0, 34, 10); ggFlame(c, -5, 2, 22, 6); }
  } else { // a bell for hexes: bronze, banded, dark inside, on a wrapped iron handle
    c.fillStyle = '#2a2224'; c.fillRect(-2.4, -46, 4.8, 16); c.strokeStyle = 'rgba(8,5,4,.9)'; c.lineWidth = .8; c.strokeRect(-2.4, -46, 4.8, 16);
    c.strokeStyle = '#8a6a50'; c.lineWidth = 1; for (let y = -44; y < -31; y += 2.4) { c.beginPath(); c.moveTo(-2.4, y); c.lineTo(2.4, y + 1.4); c.stroke(); }
    glow(0, 8, 40, .45);
    const bell = () => { c.beginPath(); c.moveTo(-8, -30); c.quadraticCurveTo(-12, -24, -13, -8); c.quadraticCurveTo(-14, 10, -24, 20); c.lineTo(24, 20); c.quadraticCurveTo(14, 10, 13, -8); c.quadraticCurveTo(12, -24, 8, -30); c.closePath(); };
    bell(); const bg = c.createLinearGradient(-24, 0, 24, 0); bg.addColorStop(0, '#2a1820'); bg.addColorStop(.35, hi ? '#c08ab0' : '#8a6670'); bg.addColorStop(.6, hi ? '#8a5a7a' : '#5a3a44'); bg.addColorStop(1, '#140a10'); c.fillStyle = bg; c.fill(); c.strokeStyle = 'rgba(8,5,4,.9)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = hi ? '#e8c0d8' : '#a88890'; c.fillRect(-24, 17.5, 48, 3); c.fillRect(-13, -10, 26, 1.6);
    c.strokeStyle = hexA(col, .9); c.lineWidth = .9; c.beginPath(); c.ellipse(0, 2, 7, 3.4, 0, 0, TAU); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(0, 2, 1.8, 0, TAU); c.fill();
    c.fillStyle = '#0a0408'; c.beginPath(); c.ellipse(0, 20, 22, 4, 0, 0, Math.PI); c.fill();
    c.fillStyle = '#3a2a30'; c.beginPath(); c.arc(3, 26, 3.6, 0, TAU); c.fill(); c.strokeStyle = 'rgba(8,5,4,.9)'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(-7, -6, 2.2, 12, .1, 0, TAU); c.fill();
  }
  c.restore();
}

// ---------------------------------------------------------------- wiring: the old canvas painter now draws these
{ const _fgDrawG = fgDraw;
  fgDraw = function (c, key, S) {
    const k = key || '';
    const take = k.startsWith('sp:') || k.startsWith('g_') || k.startsWith('c_') || k.startsWith('r_') || k === 'ash' || k.startsWith('cat:');
    if (!take) return _fgDrawG(c, key, S);
    c.save(); c.scale(S / 100, S / 100); c.lineJoin = 'round';
    try {
      if (k.startsWith('sp:')) ggSpell(c, k.slice(3), key);
      else if (k.startsWith('g_')) ggGem(c, (FG_INF[k.slice(2)] || { col: '#cccccc' }).col);
      else if (k.startsWith('c_')) ggCoal(c, (FG_COAL[k.slice(2)] || { col: '#ff7a2a' }).col, key);
      else if (k.startsWith('r_')) ggResin(c, (FG_RESIN[k.slice(2)] || { col: '#ff7a2a' }).col, key);
      else if (k === 'ash') ggAsh(c);
      else ggCat(c, CATS[k.slice(4)], key);
    } finally { c.restore(); }
  };
}
// the Pursuing Shade: a black silhouette of your soul cut with a mask, not a canvas filter
const GG_SIL = {};
function ggSilhouette(skin, f) {
  const S = SKINS[skin] || SKINS.classic, im = artImg('soul/' + (S.soul || 'ember')); if (!imgOk(im)) return null;
  const k = (S.soul || 'ember') + f; if (GG_SIL[k]) return GG_SIL[k];
  const fw = im.naturalWidth / 4, cv = document.createElement('canvas'); cv.width = fw; cv.height = im.naturalHeight; const c = cv.getContext('2d');
  c.drawImage(im, f * fw, 0, fw, im.naturalHeight, 0, 0, fw, im.naturalHeight); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#05030a'; c.fillRect(0, 0, fw, im.naturalHeight);
  return (GG_SIL[k] = cv);
}
