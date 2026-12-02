'use strict';
// =====================================================================
// SILENT PRAYER v69 - revise: the user's list of changes to the attacks (most of the new attacks' own changes are in
// legion_a.js / legion_b.js, where they are defined).
//  - the Bone Archer is gone
//  - the Molten Labyrinth's look (lava, basalt walls, the haven), Spreading Rot drawn as rot, Warp and Weft as woven silk
//  - rings (Kiln Rings and the like) show their whole sweep and their gap far more clearly
//  - a small "Good" / "Great" / "Perfect" by the Soul when something passes close by
//  - sweeping beams of the kings (Spindle Sweep, the great horn of Requiem Horns) show which way they will turn
//  - Vigil Bells: the bells take turns, so every bell tolls
//  - Moth to the Flame and the Ash Hounds hunt as a pair: the second one cuts off the way out of the first one's line
//  - Grave Horns faster, Quarry Hand reads where you are going, Debt Scales and Falling Weights faster, Floodgates
//    longer, Masquerade faster and aimed ahead of you, Redaction a little slower and drawn anew
//  - Wisp Circle and Falling Weights no longer linger after their last strike
// =====================================================================

// ---------------------------------------------------------------- the Bone Archer is gone
delete MOBS.archer;
MOB_KINDS.forEach((l) => { const i = l.indexOf('archer'); if (i >= 0) l.splice(i, 1); if (l.length < 2) l.unshift(l.includes('orb') ? 'purse' : 'orb'); });

// ---------------------------------------------------------------- zones that draw over the others (the maze walls over the lava)
{ const _dz = lgDrawZones;
  lgDrawZones = function (c) {
    if (!W.lg.some((e) => e.top)) return _dz(c);
    const keep = W.lg; W.lg = keep.filter((e) => !e.top).concat(keep.filter((e) => e.top));
    try { _dz(c); } finally { W.lg = keep; }
  }; }
const fr1 = (v) => ((v % 1) + 1) % 1;

// ---------------------------------------------------------------- the Molten Labyrinth: lava, basalt, the haven
function lgLavaWarn(c, e, g, k) {
  const { x, y, w, h } = g, [fx, fy] = e.flow || [0, 0], t = G.time;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = `rgba(70,10,2,${(.14 + .32 * k).toFixed(3)})`; c.fillRect(x, y, w, h);
  // heat haze rising
  c.strokeStyle = `rgba(255,120,40,${(.08 + .14 * k).toFixed(3)})`; c.lineWidth = .3;
  for (let i = 0; i < 4; i++) { const px = x + w * (i + .5) / 4, off = fr1(t * .7 + i * .29 + e.seed) * h; c.beginPath(); for (let s = 0; s <= 6; s++) { const yy = y + h - fr1((off + s * 2.2) / h) * h; const xx = px + Math.sin(yy * .6 + t * 4 + i) * .9; if (s) c.lineTo(xx, yy); else c.moveTo(xx, yy); } c.stroke(); }
  if (fx || fy) { // the lava's lip creeps in from the side it comes from
    const dd = Math.max(.04, k * k * .5), x0 = fx < 0 ? x + w * (1 - dd) : x, y0 = fy < 0 ? y + h * (1 - dd) : y, ww = fx ? w * dd : w, hh = fy ? h * dd : h;
    const ex = fx > 0 ? x0 + ww : fx < 0 ? x0 : null, ey = fy > 0 ? y0 + hh : fy < 0 ? y0 : null;
    const gr = c.createLinearGradient(fx > 0 ? x : fx < 0 ? x + w : x, fy > 0 ? y : fy < 0 ? y + h : y, ex != null ? ex : x, ey != null ? ey : y);
    gr.addColorStop(0, `rgba(255,150,40,${(.55 + .35 * k).toFixed(3)})`); gr.addColorStop(1, `rgba(200,50,10,${(.25 + .3 * k).toFixed(3)})`);
    c.fillStyle = gr; c.fillRect(x0, y0, ww, hh);
    c.strokeStyle = `rgba(255,230,150,${(.5 + .45 * k).toFixed(3)})`; c.lineWidth = .5; c.beginPath();
    for (let s = 0; s <= 10; s++) { const u = s / 10, wob = Math.sin(u * 9 + t * 6 + e.seed) * .8;
      const px = ex != null ? ex + wob * Math.sign(fx) : x + u * w, py = ey != null ? ey + wob * Math.sign(fy) : y + u * h; if (s) c.lineTo(px, py); else c.moveTo(px, py); }
    c.stroke();
    // chevrons: the way it flows
    c.strokeStyle = `rgba(255,170,90,${(.35 + .45 * k).toFixed(3)})`; c.lineWidth = .45;
    for (let j = 0; j < 3; j++) { const u = fr1(j / 3 + t * .9), px = x + w / 2 + fx * (u - .5) * w * .8, py = y + h / 2 + fy * (u - .5) * h * .8;
      c.save(); c.translate(px, py); c.rotate(Math.atan2(fy, fx)); c.beginPath(); c.moveTo(-1.2, -2); c.lineTo(.8, 0); c.lineTo(-1.2, 2); c.stroke(); c.restore(); }
  } else { // the spring: a glowing crack opening in the middle
    const cx = x + w / 2, cy = y + h / 2, r = 2 + 8 * k; c.drawImage(glowSprite('255,120,40', .5 * k + .1), cx - r * 2, cy - r * 2, r * 4, r * 4);
    c.strokeStyle = `rgba(255,210,120,${(.4 + .5 * k).toFixed(3)})`; c.lineWidth = .45; c.beginPath();
    for (let i = 0; i < 5; i++) { const a = e.seed + i * 1.26; c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * r * .6, cy + Math.sin(a) * r * .6); c.lineTo(cx + Math.cos(a + .35) * r, cy + Math.sin(a + .35) * r); } c.stroke();
  }
  c.restore();
  c.strokeStyle = `rgba(255,${Math.round(120 - 60 * k)},60,${(.3 + .4 * k).toFixed(3)})`; c.lineWidth = .3; c.setLineDash([1.4, 1.2]); c.lineDashOffset = -t * 6; c.strokeRect(x + .3, y + .3, w - .6, h - .6); c.setLineDash([]);
}
function lgLavaHot(c, e, g, u) {
  const { x, y, w, h } = g, [fx, fy] = e.flow || [0, 0], t = G.time, ax = fx || fy ? fx : 0, ay = fx || fy ? fy : 1, sd = e.seed;
  c.save(); c.beginPath(); c.rect(x - .15, y - .15, w + .3, h + .3); c.clip();
  const gr = c.createLinearGradient(x + w / 2 - ax * w / 2, y + h / 2 - ay * h / 2, x + w / 2 + ax * w / 2, y + h / 2 + ay * h / 2);
  gr.addColorStop(0, '#ffa63a'); gr.addColorStop(.45, '#ec5612'); gr.addColorStop(1, '#a8240a');
  c.fillStyle = gr; c.fillRect(x, y, w, h);
  // dark crust plates drifting with the flow
  for (let i = 0; i < 6; i++) { const ph = fr1(sd * .13 + i * .37 + t * .16), bx = fr1(sd * .07 + i * .61), by = fr1(sd * .03 + i * .29);
    const px = x + fr1(bx + ax * ph) * w, py = y + fr1(by + ay * ph) * h, r = 1.6 + fr1(i * .7 + sd) * 2.4;
    c.fillStyle = 'rgba(52,12,4,.62)'; c.beginPath();
    for (let v = 0; v < 6; v++) { const a = v / 6 * TAU + i, rr = r * (.7 + .3 * Math.sin(v * 2.3 + i * 5)); if (v) c.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); else c.moveTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); }
    c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,190,90,.5)'; c.lineWidth = .2; c.stroke(); }
  // bright veins across the flow, carried along it
  c.lineWidth = .4;
  for (let i = 0; i < 4; i++) { const off = fr1(i / 4 + t * .4 + sd * .01); c.strokeStyle = `rgba(255,236,150,${(.55 + .3 * Math.sin(t * 7 + i)).toFixed(3)})`; c.beginPath();
    for (let s = 0; s <= 8; s++) { const v = s / 8, along = off + Math.sin(v * 7 + i * 3 + t * 2) * .04;
      const px = ay ? x + v * w : x + along * w, py = ay ? y + (ay > 0 ? along : 1 - along) * h : y + v * h; const qx = ax < 0 ? x + (1 - along) * w : px; if (s) c.lineTo(ax ? qx : px, py); else c.moveTo(ax ? qx : px, py); }
    c.stroke(); }
  // bubbles swell and burst
  for (let i = 0; i < 3; i++) { const L = 1.15, tt = t + i * .41 + sd, cyc = Math.floor(tt / L), ph = (tt % L) / L, bx = x + 2 + fr1(Math.sin(cyc * 12.9 + i * 7.1 + sd) * 43758) * (w - 4), by = y + 2 + fr1(Math.sin(cyc * 78.2 + i * 3.7 + sd) * 24634) * (h - 4);
    const r = .5 + 1.5 * ph, al = ph < .85 ? .75 : (1 - ph) / .15 * .75; c.fillStyle = `rgba(255,230,160,${(al * .55).toFixed(3)})`; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fill();
    c.strokeStyle = `rgba(120,24,6,${al.toFixed(3)})`; c.lineWidth = .25; c.stroke(); }
  c.restore();
  if (u < .16) { c.fillStyle = `rgba(255,244,210,${((1 - u / .16) * .7).toFixed(3)})`; c.fillRect(x, y, w, h); }
}
function lgBasaltWarn(c, e, g, k) {
  const a = Math.atan2(g.y2 - g.y1, g.x2 - g.x1), L = Math.hypot(g.x2 - g.x1, g.y2 - g.y1), w = g.w * (.3 + .7 * k);
  c.save(); c.translate(g.x1, g.y1); c.rotate(a);
  c.fillStyle = `rgba(20,12,9,${(.25 + .55 * k).toFixed(3)})`; c.fillRect(-w / 2, -w / 2, L + w, w);
  c.strokeStyle = `rgba(255,${Math.round(150 - 70 * k)},70,${(.45 + .45 * k).toFixed(3)})`; c.lineWidth = .35; c.setLineDash([1.4, 1]); c.lineDashOffset = -G.time * 8;
  c.strokeRect(-g.w / 2, -g.w / 2, L + g.w, g.w); c.setLineDash([]);
  c.restore();
}
function lgBasaltHot(c, e, g, u) {
  const a = Math.atan2(g.y2 - g.y1, g.x2 - g.x1), L = Math.hypot(g.x2 - g.x1, g.y2 - g.y1), w = g.w, t = G.time, sd = e.seed;
  c.save(); c.translate(g.x1, g.y1); c.rotate(a);
  c.fillStyle = 'rgba(255,110,30,.22)'; c.fillRect(-w * 1.1, -w * 1.1, L + w * 2.2, w * 2.2); // the heat round it
  c.fillStyle = '#1c120d'; c.fillRect(-w / 2, -w / 2, L + w, w);
  c.fillStyle = '#3a281e'; c.fillRect(-w / 2, -w / 2, L + w, w * .32); // the lit top face
  c.fillStyle = '#0c0705'; c.fillRect(-w / 2, w * .3, L + w, w * .2);
  // joints between blocks
  c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = .25; c.beginPath(); for (let s = 4 + fr1(sd) * 3; s < L; s += 6 + fr1(s * .37 + sd) * 3) { c.moveTo(s, -w / 2); c.lineTo(s + .4, w / 2); } c.stroke();
  // a molten seam and its cracks
  const fl = .7 + .3 * Math.sin(t * 9 + sd);
  c.strokeStyle = `rgba(255,140,40,${(.75 * fl).toFixed(3)})`; c.lineWidth = .32; c.beginPath(); c.moveTo(-w / 2 + .3, .1);
  for (let s = 0; s <= L + w; s += 1.6) c.lineTo(-w / 2 + s, .1 + Math.sin(s * 1.9 + sd) * .25); c.stroke();
  c.strokeStyle = `rgba(255,200,110,${(.55 * fl).toFixed(3)})`; c.lineWidth = .2; c.beginPath();
  for (let s = 3 + fr1(sd * 3) * 4; s < L; s += 7 + fr1(s + sd) * 4) { c.moveTo(s, .1); c.lineTo(s + .8, -w * .35); c.lineTo(s + 1.5, -w * .2); } c.stroke();
  c.restore();
  if (u < .14) { c.save(); c.translate(g.x1, g.y1); c.rotate(a); c.fillStyle = `rgba(255,220,170,${((1 - u / .14) * .7).toFixed(3)})`; c.fillRect(-w / 2, -w / 2, L + w, w); c.restore(); }
}
function lgHaven(c, e, g) { // the one cool cell: a pale ring of light that turns
  const t = G.time, r = e.r || 6, fade = clamp(e.t / .3, 0, 1);
  c.save(); c.globalAlpha *= fade; c.translate(g.x, g.y);
  c.drawImage(glowSprite('230,245,255', .35 + .1 * Math.sin(t * 3)), -r * 2.4, -r * 2.4, r * 4.8, r * 4.8);
  c.rotate(t * .8);
  c.strokeStyle = 'rgba(235,248,255,.85)'; c.lineWidth = .5; c.setLineDash([2.2, 1.2]); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.setLineDash([]);
  c.strokeStyle = 'rgba(200,230,255,.55)'; c.lineWidth = .3; c.beginPath(); c.arc(0, 0, r * .62, 0, TAU); c.stroke();
  for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(r * .7, 0); c.lineTo(r * 1.25, 0); c.stroke(); }
  c.rotate(-t * 1.6); c.fillStyle = 'rgba(245,252,255,.9)'; c.beginPath(); c.moveTo(0, -r * .32); c.lineTo(r * .22, 0); c.lineTo(0, r * .32); c.lineTo(-r * .22, 0); c.closePath(); c.fill();
  c.restore();
}

// ---------------------------------------------------------------- Spreading Rot drawn as rot; Warp and Weft as woven silk
function lgRotWarn(c, e, g, k) {
  const { x, y, w, h } = g, [fx, fy] = e.flow || [0, 0], t = G.time, sd = e.seed;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = `rgba(30,50,10,${(.12 + .3 * k).toFixed(3)})`; c.fillRect(x, y, w, h);
  // threads of mould reach in from the rot's side and spots open as it comes
  const ox = fx > 0 ? x : fx < 0 ? x + w : x + w / 2, oy = fy > 0 ? y : fy < 0 ? y + h : y + h / 2;
  c.strokeStyle = `rgba(150,190,60,${(.25 + .5 * k).toFixed(3)})`; c.lineWidth = .3; c.beginPath();
  for (let i = 0; i < 7; i++) { const a = Math.atan2(fy || .001, fx || .001) + (i - 3) * .32 + Math.sin(sd + i) * .1, L = (6 + fr1(i * .37 + sd) * 10) * k * 1.4; let px = ox + (fx ? 0 : (i - 3) * 2.6), py = oy + (fy ? 0 : (i - 3) * 2.6); c.moveTo(px, py);
    for (let s = 1; s <= 5; s++) { px += Math.cos(a + Math.sin(s * 1.7 + i) * .5) * L / 5; py += Math.sin(a + Math.sin(s * 1.7 + i) * .5) * L / 5; c.lineTo(px, py); } }
  c.stroke();
  const nS = Math.floor(9 * k); for (let i = 0; i < nS; i++) { const px = x + fr1(sd * .7 + i * .618) * w, py = y + fr1(sd * .3 + i * .382) * h; c.fillStyle = `rgba(120,160,40,${(.3 + .4 * k).toFixed(3)})`; c.beginPath(); c.arc(px, py, .5 + fr1(i * .53) * 1.2 * k, 0, TAU); c.fill(); }
  c.restore();
  c.strokeStyle = `rgba(190,220,90,${(.3 + .45 * k).toFixed(3)})`; c.lineWidth = .3; c.setLineDash([1.2, 1.2]); c.lineDashOffset = -t * 5; c.strokeRect(x + .3, y + .3, w - .6, h - .6); c.setLineDash([]);
}
function lgRotHot(c, e, g, u) {
  const { x, y, w, h } = g, t = G.time, sd = e.seed, pulse = .85 + .15 * Math.sin(t * 8 + sd);
  c.save(); c.beginPath(); c.rect(x - .1, y - .1, w + .2, h + .2); c.clip();
  const gr = c.createRadialGradient(x + w / 2, y + h / 2, 1, x + w / 2, y + h / 2, w * .75); gr.addColorStop(0, '#7aa82a'); gr.addColorStop(.55, '#3e6a16'); gr.addColorStop(1, '#1c3608');
  c.fillStyle = gr; c.fillRect(x, y, w, h);
  for (let i = 0; i < 7; i++) { const px = x + fr1(sd * .11 + i * .618) * w, py = y + fr1(sd * .47 + i * .382) * h, r = 1.2 + fr1(i * .71 + sd) * 2.6; // dark pits with pale rims
    c.fillStyle = 'rgba(16,26,4,.7)'; c.beginPath(); c.ellipse(px, py, r, r * .8, i, 0, TAU); c.fill(); c.strokeStyle = 'rgba(200,220,110,.45)'; c.lineWidth = .2; c.stroke(); }
  for (let i = 0; i < 12; i++) { const px = x + fr1(sd * .23 + i * .754) * w, py = y + fr1(sd * .19 + i * .277) * h, r = (.35 + fr1(i * .9) * .7) * pulse; // spores
    c.fillStyle = `rgba(214,236,120,${(.55 + .3 * Math.sin(t * 6 + i)).toFixed(3)})`; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(160,200,70,.4)'; c.lineWidth = .25; c.beginPath(); // veins of mould
  for (let i = 0; i < 4; i++) { let px = x + fr1(sd + i * .3) * w, py = y; c.moveTo(px, py); for (let s = 1; s <= 6; s++) { px += Math.sin(s * 2.1 + i + sd) * 2.4; py += h / 6; c.lineTo(px, py); } }
  c.stroke();
  // spores drift up off it
  for (let i = 0; i < 4; i++) { const ph = fr1(t * .8 + i * .25 + sd), px = x + fr1(i * .37 + sd) * w + Math.sin(t * 3 + i) * 1.2, py = y + h - ph * h; c.fillStyle = `rgba(220,240,140,${((1 - ph) * .6).toFixed(3)})`; c.beginPath(); c.arc(px, py, .35, 0, TAU); c.fill(); }
  c.restore();
  c.strokeStyle = 'rgba(190,220,90,.55)'; c.lineWidth = .3; c.strokeRect(x, y, w, h);
  if (u < .14) { c.fillStyle = `rgba(230,255,190,${((1 - u / .14) * .6).toFixed(3)})`; c.fillRect(x, y, w, h); }
}
function lgWeaveHot(c, e, g, u) {
  const { x, y, w, h } = g, long = w >= h, L = long ? w : h, Wd = long ? h : w, t = G.time, sd = e.seed;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.translate(long ? x : x + w, long ? y : y); if (!long) c.rotate(Math.PI / 2); // draw along +x, width along +y
  c.fillStyle = 'rgba(56,46,32,.92)'; c.fillRect(0, 0, L, Wd);
  // the warp: fine threads along the band, lit in the middle
  const n = Math.max(6, Math.round(Wd / 1.05));
  for (let i = 0; i < n; i++) { const v = (i + .5) / n, yy = v * Wd, lit = 1 - Math.abs(v - .5) * 1.6; c.strokeStyle = i % 2 ? `rgba(232,214,176,${(.45 + .45 * lit).toFixed(3)})` : `rgba(196,170,120,${(.35 + .4 * lit).toFixed(3)})`; c.lineWidth = Wd / n * .55; c.beginPath(); c.moveTo(0, yy); c.lineTo(L, yy + Math.sin(i + sd) * .15); c.stroke(); }
  // the weft: short crossing strokes, over and under in a twill
  const st = 2.1;
  for (let s = 0, col = 0; s < L; s += st, col++) for (let i = 0; i < n; i += 2) { if ((Math.floor(i / 2) + col) % 3 === 0) continue; const yy = (i + .5 + ((col % 2))) / n * Wd; c.fillStyle = (col + i) % 4 ? 'rgba(255,246,222,.75)' : 'rgba(170,140,90,.8)'; c.fillRect(s, yy - Wd / n * .45, st * .62, Wd / n * .9); }
  // a shuttle glint running along
  const gx = fr1(t * .9 + sd) * (L + 20) - 10; c.drawImage(glowSprite('255,248,225', .55), gx - 6, Wd / 2 - 6, 12, 12);
  c.fillStyle = '#fff8e8'; c.beginPath(); c.ellipse(gx, Wd / 2, 2.4, .7, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(255,248,230,.9)'; c.lineWidth = .35; c.beginPath(); c.moveTo(0, .2); c.lineTo(L, .2); c.moveTo(0, Wd - .2); c.lineTo(L, Wd - .2); c.stroke();
  c.restore();
  if (u < .14) { c.fillStyle = `rgba(255,250,235,${((1 - u / .14) * .7).toFixed(3)})`; c.fillRect(x, y, w, h); }
}
function lgWeaveWarn(c, e, g, k) {
  const { x, y, w, h } = g, long = w >= h, t = G.time;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = `rgba(120,20,24,${(.1 + .22 * k).toFixed(3)})`; c.fillRect(x, y, w, h);
  c.strokeStyle = `rgba(230,214,176,${(.15 + .45 * k).toFixed(3)})`; c.lineWidth = .25;
  const n = 6; for (let i = 0; i < n; i++) { const v = (i + .5) / n; c.setLineDash([2, 1.4]); c.lineDashOffset = (i % 2 ? 1 : -1) * t * 8; c.beginPath(); if (long) { c.moveTo(x, y + v * h); c.lineTo(x + w * Math.min(1, k * 1.3), y + v * h); } else { c.moveTo(x + v * w, y); c.lineTo(x + v * w, y + h * Math.min(1, k * 1.3)); } c.stroke(); }
  c.setLineDash([]); c.restore();
  c.strokeStyle = `rgba(255,${Math.round(120 - 60 * k)},90,${(.5 + .45 * k).toFixed(3)})`; c.lineWidth = .4; c.setLineDash([1.6, 1.2]); c.lineDashOffset = -t * 9; c.strokeRect(x, y, w, h); c.setLineDash([]);
}

// ---------------------------------------------------------------- the looks, wired into the zone drawing
{ const _w = lgWarn, _h = lgHot, _s = lgDrawSrc;
  lgWarn = function (c, e, g, T, k, tt) {
    if (e.look === 'lava') return lgLavaWarn(c, e, g, k);
    if (e.look === 'basalt') return lgBasaltWarn(c, e, g, k);
    if (e.look === 'rot') return lgRotWarn(c, e, g, k);
    if (e.look === 'weave') return lgWeaveWarn(c, e, g, k);
    _w(c, e, g, T, k, tt);
    if (g.k === 'ring') lgRingGuide(c, e, g, T, k);
  };
  lgHot = function (c, e, g, T, fl, u) {
    if (e.look === 'lava') return lgLavaHot(c, e, g, u);
    if (e.look === 'basalt') return lgBasaltHot(c, e, g, u);
    if (e.look === 'rot') return lgRotHot(c, e, g, u);
    if (e.look === 'weave') return lgWeaveHot(c, e, g, u);
    _h(c, e, g, T, fl, u);
  };
  lgDrawSrc = function (c, e, g, T, k, tt) { if (e.safe) return lgHaven(c, e, g); _s(c, e, g, T, k, tt); }; }

// ---------------------------------------------------------------- rings: what they will sweep and where the way through is
// While a ring warns, a ghost of it runs out over its whole sweep again and again, its open gap is a bright lane with a
// dashed middle line and chevrons the way the ring travels, and the posts of the gap stand out.
function lgRingGuide(c, e, g, T, k) {
  const r0 = e.r0, r1 = e.r1, dir = Math.sign(r1 - r0) || 1, lo = Math.max(.5, Math.min(r0, r1)), hi = Math.min(140, Math.max(r0, r1)), t = G.time;
  const gs = (e.gaps || []).map(([a, w]) => [a - w / 2, a + w / 2]).sort((m, n) => m[0] - n[0]), arcs = [];
  if (!gs.length) arcs.push([0, TAU]); else for (let i = 0; i < gs.length; i++) arcs.push([gs[i][1], i + 1 < gs.length ? gs[i + 1][0] : gs[0][0] + TAU]);
  c.save();
  // the ghost ring, twice, running over the sweep
  for (let j = 0; j < 2; j++) { const f = fr1(t * .75 + j * .5 + e.seed), rr = dir > 0 ? lo + (hi - lo) * f : hi - (hi - lo) * f, al = (.14 + .3 * k) * Math.sin(f * Math.PI);
    c.strokeStyle = `rgba(255,120,80,${al.toFixed(3)})`; c.lineWidth = Math.max(.6, g.tk * .55); for (const [a0, a1] of arcs) { c.beginPath(); c.arc(g.x, g.y, Math.max(.3, rr), a0, a1); c.stroke(); } }
  // the far edge of its sweep (a closing ring: where it ends)
  c.strokeStyle = `rgba(255,150,110,${(.25 + .35 * k).toFixed(3)})`; c.lineWidth = .3; c.setLineDash([.8, 1.4]); c.beginPath(); c.arc(g.x, g.y, dir > 0 ? Math.min(hi, 140) : lo, 0, TAU); c.stroke(); c.setLineDash([]);
  // the way through
  for (const [a, w] of e.gaps || []) {
    const ra = Math.max(1.5, lo), rb = Math.min(hi, 72);
    c.fillStyle = `rgba(255,248,225,${(.1 + .16 * k).toFixed(3)})`; c.beginPath(); c.moveTo(g.x + Math.cos(a - w / 2) * ra, g.y + Math.sin(a - w / 2) * ra); c.arc(g.x, g.y, rb, a - w / 2, a + w / 2); c.arc(g.x, g.y, ra, a + w / 2, a - w / 2, true); c.closePath(); c.fill();
    c.strokeStyle = `rgba(255,252,236,${(.55 + .4 * k).toFixed(3)})`; c.lineWidth = .8;
    for (const s of [-1, 1]) { const aa = a + s * w / 2; c.beginPath(); c.moveTo(g.x + Math.cos(aa) * ra, g.y + Math.sin(aa) * ra); c.lineTo(g.x + Math.cos(aa) * rb, g.y + Math.sin(aa) * rb); c.stroke(); }
    c.lineWidth = .35; c.setLineDash([1.2, 1.2]); c.lineDashOffset = -t * 6 * dir; c.beginPath(); c.moveTo(g.x + Math.cos(a) * ra, g.y + Math.sin(a) * ra); c.lineTo(g.x + Math.cos(a) * rb, g.y + Math.sin(a) * rb); c.stroke(); c.setLineDash([]);
    for (let j = 0; j < 4; j++) { const f = fr1(j / 4 + t * .8 * dir), rr = ra + (rb - ra) * f; c.save(); c.translate(g.x + Math.cos(a) * rr, g.y + Math.sin(a) * rr); c.rotate(a + (dir > 0 ? 0 : Math.PI));
      c.strokeStyle = `rgba(255,252,236,${((.35 + .5 * k) * Math.sin(f * Math.PI)).toFixed(3)})`; c.lineWidth = .5; c.beginPath(); c.moveTo(-1, -1.6); c.lineTo(.7, 0); c.lineTo(-1, 1.6); c.stroke(); c.restore(); }
  }
  c.restore();
}
// rings that burn: the gap's posts stand out while it passes
{ const _gm = lgGapMark; lgGapMark = function (c, x, y, gp, ra, rb, k) { _gm(c, x, y, gp, ra, rb, k); const [a, w] = gp; c.strokeStyle = `rgba(255,255,255,${(.5 * k).toFixed(3)})`; c.lineWidth = .9;
    for (const s of [-1, 1]) { const aa = a + s * w / 2; c.beginPath(); c.moveTo(x + Math.cos(aa) * ra, y + Math.sin(aa) * ra); c.lineTo(x + Math.cos(aa) * rb, y + Math.sin(aa) * rb); c.stroke(); } }; }

// the maze's own icon in the foe's info sheet
{ const _ic = lgIcon;
  lgIcon = function (c, id, S2) {
    if (id !== 'maze') return _ic(c, id, S2);
    c.save(); c.scale(S2 / 100, S2 / 100);
    const bg = c.createRadialGradient(50, 50, 4, 50, 50, 60); bg.addColorStop(0, 'rgba(255,130,50,.3)'); bg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = bg; c.fillRect(0, 0, 100, 100);
    const lava = [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1]]; for (const [i, j] of lava) { const gr = c.createLinearGradient(14 + i * 18, 14 + j * 18, 32 + i * 18, 32 + j * 18); gr.addColorStop(0, '#ffa63a'); gr.addColorStop(1, '#b8280a'); c.fillStyle = gr; c.fillRect(14 + i * 18, 14 + j * 18, 18, 18); }
    c.strokeStyle = '#2a1a12'; c.lineWidth = 5; c.lineCap = 'square'; c.beginPath();
    for (const [x1, y1, x2, y2] of [[14, 14, 86, 14], [86, 14, 86, 86], [86, 86, 14, 86], [14, 86, 14, 14], [32, 32, 68, 32], [32, 32, 32, 68], [50, 50, 86, 50], [50, 68, 68, 68], [68, 50, 68, 68]]) { c.moveTo(x1, y1); c.lineTo(x2, y2); }
    c.stroke(); c.strokeStyle = 'rgba(255,140,40,.8)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = 'rgba(235,248,255,.9)'; c.beginPath(); c.arc(77, 77, 4, 0, TAU); c.fill();
    c.restore();
  }; }

// ---------------------------------------------------------------- Good / Great / Perfect
// When a shot, a strike zone or a beam passes close by without touching the Soul, a small word shows by it: the closer,
// the better. Once per thing that passed, and not when that pass hurt you.
const NM = { set: new Set(), hurtT: -9, lastT: -9, pend: 0, pendT: 0 };
const NM_GAP = [.8, 2, 3.8]; // perfect, great, good: how far outside the hit it passed
const nmLvl = (gap) => (gap < NM_GAP[0] ? 3 : gap < NM_GAP[1] ? 2 : gap < NM_GAP[2] ? 1 : 0);
function nmNote(o, lvl) { if (lvl > (o.nmL || 0)) { o.nmL = lvl; o.nmT = R.t; NM.set.add(o); } }
function nmAward(o) { NM.set.delete(o); if (NM.hurtT > R.t) NM.hurtT = -9; if (!o.nmL || NM.hurtT >= o.nmT - .05 || R.t - NM.hurtT < .45) return; if (o.nmL > NM.pend) { NM.pend = o.nmL; NM.pendT = R.t; } }
function nmShow() {
  if (!NM.pend) return; if (NM.lastT > R.t) NM.lastT = -9; if (R.t - NM.lastT < .32) { if (R.t - NM.pendT > .5) NM.pend = 0; return; }
  const L = NM.pend; NM.pend = 0; NM.lastT = R.t;
  pop(H.x, H.y - 6.5, tl(['', 'Good', 'Great', 'Perfect'][L]), ['', '#d9d2bf', '#f2c55c', '#a8ecff'][L], false);
}
{ const _hN = hurt; hurt = function (...a) { if (H.inv <= 0 && R && G.phase === 'play') NM.hurtT = R.t; return _hN.apply(this, a); }; }
{ const _ssN = simStep;
  simStep = function (h) {
    _ssN(h);
    if (!R || G.phase !== 'play') { NM.set.clear(); return; }
    const hr = HIT_R * stats.hitMul, live = new Set();
    // shots
    for (const b of W.bullets) { live.add(b); if (b.fade || b.x < -2 || b.x > 102 || b.y < -2 || b.y > 102) continue; const gap = shotDist(b) - hr; if (gap >= 0) nmNote(b, nmLvl(gap)); }
    // the new attacks' strike zones (not the ones that stay out for long: walls, floods, the maze)
    for (const e of W.lg) { live.add(e); if (e.k === 'src' || e.nmOff || e.on > 2.6) continue;
      if (LG.hot(e, e.t)) { if (!LG.hits(e, e.t, H.x, H.y, hr)) { for (let L = 3; L >= 1; L--) if (LG.hits(e, e.t, H.x, H.y, hr + 2 * NM_GAP[3 - L])) { nmNote(e, L); break; } } }
      else if (e.t >= e.warn + e.on && NM.set.has(e)) nmAward(e); }
    // the kings' beams and the Grave Horns
    for (const z of W.haz) {
      if (KB[z.kind] && z.beams) for (const b of z.beams) { live.add(b); if (z.t >= b.te) { if (NM.set.has(b)) nmAward(b); continue; } if (!kbOn(b, z.t)) continue;
        const a = kbAng(b, z.t), dx = Math.cos(a), dy = Math.sin(a), px = H.x - b.x, py = H.y - b.y, along = px * dx + py * dy; if (along < -1 || along > b.len + 1) continue;
        const gap = Math.abs(-px * dy + py * dx) - b.w / 2 - beamR(); if (gap >= 0) nmNote(b, nmLvl(gap)); }
      if (z.kind === 'skulls' && z.vol) for (const v of z.vol) if (v.beams) for (const b of v.beams) { live.add(b); const k = z.t - v.t0 - z.warnT; if (k > .42) { if (NM.set.has(b)) nmAward(b); continue; } if (k < .06) continue;
        const gap = Math.abs((b.ax === 'h' ? H.y : H.x) - b.c) - z.w / 2 - beamR(); if (gap >= 0) nmNote(b, nmLvl(gap)); }
    }
    // shots that moved on, and anything that is gone
    for (const o of NM.set) { if (!live.has(o)) { nmAward(o); continue; } if (o.vx != null && o.r != null && shotDist(o) - hr > NM_GAP[2] + 2) nmAward(o); }
    nmShow();
  }; }
{ const _slN = startLevel; startLevel = function (cfg) { NM.set.clear(); NM.pend = 0; NM.lastT = NM.hurtT = -9; return _slN(cfg); }; }

// ---------------------------------------------------------------- sweeping beams of the kings: which way they turn
// Spindle Sweep's threads and the great horn of Requiem Horns turn while they burn. While they warn: the whole fan they
// will cover in red, the line where they will stop, a ghost beam running the sweep, and curved arrows the way it turns.
{ const _kbB = kbBeams;
  kbBeams = function (c, z, a) {
    _kbB(c, z, a);
    const t = kbT(z);
    for (const b of z.beams) {
      if (!b.sw || t >= b.tf) continue;
      const k = clamp((t - b.t0) / (b.tf - b.t0), 0, 1), a0 = b.a, a1 = b.a + b.sw * (b.te - b.tf), lo = Math.min(a0, a1), hi = Math.max(a0, a1), s = Math.sign(a1 - a0), L = Math.min(b.len, 140);
      c.save(); c.globalAlpha = a; c.translate(b.x, b.y);
      c.fillStyle = `rgba(255,70,40,${(.06 + .12 * k).toFixed(3)})`; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, L, lo - .04, hi + .04); c.closePath(); c.fill();
      c.strokeStyle = `rgba(255,120,90,${(.45 + .4 * k).toFixed(3)})`; c.lineWidth = .45; c.setLineDash([1.4, 1.1]); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a1) * L, Math.sin(a1) * L); c.stroke(); c.setLineDash([]);
      const ga = a0 + (a1 - a0) * fr1(t * .9); c.strokeStyle = `rgba(255,220,200,${(.25 + .35 * k).toFixed(3)})`; c.lineWidth = Math.max(.6, b.w * .25); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ga) * L, Math.sin(ga) * L); c.stroke();
      for (const rr of [24, 46, 70]) { if (rr > L - 4) continue; c.strokeStyle = `rgba(255,236,220,${(.4 + .5 * k).toFixed(3)})`; c.lineWidth = .55; c.beginPath(); c.arc(0, 0, rr, lo + .06, hi - .06); c.stroke();
        const ea = a1 - s * .06, hx = Math.cos(ea) * rr, hy = Math.sin(ea) * rr, ta = ea + s * Math.PI / 2; c.fillStyle = c.strokeStyle; c.beginPath(); c.moveTo(hx + Math.cos(ta) * 2.2, hy + Math.sin(ta) * 2.2); c.lineTo(hx + Math.cos(ta + 2.5) * 1.8, hy + Math.sin(ta + 2.5) * 1.8); c.lineTo(hx + Math.cos(ta - 2.5) * 1.8, hy + Math.sin(ta - 2.5) * 1.8); c.closePath(); c.fill(); }
      c.restore();
    }
  }; }

// ---------------------------------------------------------------- Vigil Bells: the bells take turns, so every one of them tolls
{ const _bsV = DN.bells.spawn;
  DN.bells.spawn = function (d) {
    const z = _bsV.call(this, d); if (!z || !z.T || !z.bs) return z;
    const nb = z.bs.length, order = dnShuffle([...Array(nb).keys()]); let g = -1;
    for (const T of z.T) { if (T.grp === 0) g++; T.b = order[g % nb]; }
    return z;
  }; }

// ---------------------------------------------------------------- the pairs hunt together
// Where the other one of the pair is about to strike (or striking) along a line, the Soul will step off that line to
// the side it stands on, so the second one aims there, cutting off that way out. Without a line to read, it aims a
// little ahead of where the Soul is going. Each one's own line is still shown, locked, before it strikes.
function pairLine(o) {
  if (!o || o.st === 'out' || o.t >= o.life) return null;
  if (o.kind === 'moth' && (o.ph === 'dash' || (o.ph === 'aim' && o.locked)) && o.ex != null) return [o.ph === 'dash' ? o.sx : o.x, o.ph === 'dash' ? o.sy : o.y, o.ex, o.ey];
  if (o.kind === 'hound' && (o.ph === 'dash' || o.ph === 'aim')) return [o.sx, o.sy, o.tx, o.ty];
  return null;
}
function trapPoint(z, lead = .22) {
  const L = pairLine(z.pair), vx = clamp(H.vx || 0, -70, 70), vy = clamp(H.vy || 0, -70, 70);
  let tx = H.x + vx * lead, ty = H.y + vy * lead;
  if (L) { const [x0, y0, x1, y1] = L, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, sd = (H.x - x0) * nx + (H.y - y0) * ny;
    let s = Math.sign(sd) || (Math.random() < .5 ? 1 : -1); const room = (q) => { const px = H.x + nx * q * 13, py = H.y + ny * q * 13; return px > 6 && px < 94 && py > 6 && py < 94; };
    if (!room(s) && room(-s)) s = -s;
    if (Math.abs(sd) < 16) { tx = H.x + nx * s * 12; ty = H.y + ny * s * 12; } }
  return { x: clamp(tx, 6, 94), y: clamp(ty, 6, 94) };
}
// moths: the quick dives lock their aim on a point; it is now the way out of the other moth's line. They take a little
// longer to aim (.78 s), so the locked line can still be read and dodged.
{ const _muP = DN.moth.upd, _msP = DN.moth.spawn;
  DN.moth.spawn = function (d) { const a = _msP.call(this, d); for (const z of W.haz) if (z.kind === 'moth' && z.t < .01) { z.leadN = .78; if (z.second) z.delay = (z.leadN + .3) / 2; } return a; };
  DN.moth.upd = function (z, h) {
    const had = !!z.lk, r = _muP.call(this, z, h);
    if (!had && z.lk && z.t < z.life) { const P = trapPoint(z, 0); z.lk = { x: P.x, y: P.y }; }
    return r;
  }; }
// hounds: the line it will lunge along follows the trap point instead of the Soul while it still turns
{ const _huP = MOB.hound.upd;
  MOB.hound.upd = function (z, h) {
    const r = _huP.call(this, z, h); if (r) return r;
    if (z.ph === 'aim' && z.t - z.t1 < z.warnT * (z.i ? .25 : .45)) { const P = trapPoint(z), a2 = Math.atan2(P.y - z.sy, P.x - z.sx), L = Math.min(70, Math.hypot(P.x - z.sx, P.y - z.sy) + 22);
      z.tx = clamp(z.sx + Math.cos(a2) * L, 5, 95); z.ty = clamp(z.sy + Math.sin(a2) * L, 5, 95); z.ang = a2; }
    return r;
  }; }

// ---------------------------------------------------------------- Grave Horns: the next skulls rise while the last ones still charge
{ const _skS = RITE.skulls.spawn;
  RITE.skulls.spawn = function (d) {
    const z = _skS.call(this, d); if (!z || !z.vol) return z;
    const beat = z.warnT * .66 + .1; z.vol.forEach((v, i) => { v.t0 = .35 + i * beat; }); z.life = z.vol[z.vol.length - 1].t0 + z.warnT + .48;
    return z;
  }; }

// ---------------------------------------------------------------- Quarry Hand: it hunts where you are going
// While it tracks, and while it still follows before it fixes, it heads for where the Soul will be when the fist falls
// if it keeps its course (at most 22 ahead). Once it is fixed (red), it no longer moves, as before.
{ const _hdP = MOB.hand.upd;
  MOB.hand.upd = function (z, h) {
    if (z.ph !== 'track' && z.ph !== 'lock') return _hdP.call(this, z, h);
    const left = z.ph === 'track' ? (z.track - (z.t - z.t1)) + z.lock : z.lock - (z.t - z.t1), Lh = clamp(left, .35, .8);
    let ox = (H.vx || 0) * Lh, oy = (H.vy || 0) * Lh; const m = Math.hypot(ox, oy); if (m > 22) { ox *= 22 / m; oy *= 22 / m; }
    const vx = H.vx, vy = H.vy; H.vx = ox / .12; H.vy = oy / .12;
    try { return _hdP.call(this, z, h); } finally { H.vx = vx; H.vy = vy; }
  }; }

// ---------------------------------------------------------------- Debt Scales: faster rounds
{ const _scS = RELIC.scales.spawn;
  RELIC.scales.spawn = function (d) {
    const z = _scS.call(this, d); if (!z || !z.rounds) return z;
    const K = .74, f = (t) => (t == null ? t : 1 + (t - 1) * K);
    for (const r of z.rounds) { for (const cn of r.coins) cn.t = f(cn.t); r.tip = f(r.tip); if (r.tip2 != null) r.tip2 = f(r.tip2); }
    z.hl *= .85; z.life = f(z.life);
    return z;
  }; }

// ---------------------------------------------------------------- Falling Weights: the waves come much quicker, and it ends with the last one
SET.weights.spawn = function (d) {
  const n = 7, warn = twarn(1), step = .9, waves = [];
  let p = Math.random() < .5 ? 0 : 1;
  for (let i = 0; i < n; i++) {
    const cells = [];
    for (let cx = 0; cx < 4; cx++) for (let cy = 0; cy < 4; cy++) if ((cx + cy) % 2 === p) cells.push({ cx, cy, hit: false, dl: (cx + cy * .5) * .05 });
    waves.push({ t0: i * step, cells }); p = 1 - p;
  }
  newHaz('weights', (n - 1) * step + warn + .25 + .2 + .35, { waves, warnT: warn });
};

// ---------------------------------------------------------------- Floodgates: a longer run of gates
RELIC.sluice.spawn = function (d) {
  const q = relQ(d), L = 5, lw = 20, vf = Math.min((120 + 10 * d) * relK(), 185), warn = twarn(.95), beat = clamp(.9 - q * .3, .58, .9), lead = clamp(.55 - q * .12, .4, .55);
  const n = Math.round(13 + q * 5), dry0 = clamp(Math.floor(H.x / lw), 0, L - 1), T0 = .4 + warn, ev = [];
  for (let i = 0; i < L; i++) if (i !== dry0) ev.push({ t: T0, lane: i, open: true });
  let dry = dry0, dir = dry0 < 2 ? 1 : dry0 > 2 ? -1 : (Math.random() < .5 ? 1 : -1);
  for (let i = 0; i < n; i++) {
    if (q > .5 && Math.random() < .3) dir = -dir;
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
};

// ---------------------------------------------------------------- Masquerade: a quicker dance, quicker masks, aimed ahead of you
{ const _mqS = RELIC.masque.spawn, _mqU = RELIC.masque.upd;
  RELIC.masque.spawn = function (d) {
    const z = _mqS.call(this, d); if (!z || !z.ds) return z;
    z.beat *= .85; z.tF = z.warnT + z.nb * z.beat; z.mfs *= 1.25; z.mi = .24;
    z.life = z.tF + .3 + z.ds.length * z.mi + z.fw + 130 / z.mfs + .05;
    return z;
  };
  RELIC.masque.upd = function (z, h) {
    const r = _mqU.call(this, z, h);
    for (const d of z.ds || []) if (d.aim && !d.aimP) { d.aimP = true; // it reads where you are heading: where you will be when it arrives, at most 20 ahead
      const dist = Math.hypot(H.x - d.aim.x, H.y - d.aim.y), Lh = clamp(z.fw * .45 + dist / z.mfs, .25, .6); let ox = (H.vx || 0) * Lh, oy = (H.vy || 0) * Lh; const m = Math.hypot(ox, oy); if (m > 20) { ox *= 20 / m; oy *= 20 / m; }
      d.aim.an = Math.atan2(clamp(H.y + oy, 4, 96) - d.aim.y, clamp(H.x + ox, 4, 96) - d.aim.x); }
    return r;
  }; }

// ---------------------------------------------------------------- Redaction: a little slower, and drawn as a real page
{ const _rdS = RELIC.redact.spawn;
  RELIC.redact.spawn = function (d) {
    const z = _rdS.call(this, d); if (!z || !z.ss) return z;
    const K = 1.2; for (const s of z.ss) s.t0 = .9 + (s.t0 - .9) * K; z.sp *= .82;
    const last = z.ss[z.ss.length - 1]; z.life = last.t0 + z.warnT + 100 / z.sp + .35 + .1;
    z.blots = []; for (let i = 0; i < 9; i++) z.blots.push({ x: rand(8, 92), y: rand(6, 94), r: rand(.6, 1.8), s: rand(0, 9) });
    return z;
  }; }
RELIC.redact.quill = function (c, x, y, ang, k) { // a goose quill with barbs, a split nib and a bead of ink
  c.save(); c.translate(x, y); c.rotate(ang);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(1, 1.4); c.quadraticCurveTo(-7, -2, -16, -6); c.stroke(); // its shadow
  const gr = c.createLinearGradient(0, 0, -16, -9); gr.addColorStop(0, '#f6f0e2'); gr.addColorStop(1, '#bfb29a');
  c.fillStyle = gr; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-5, -6.5, -17, -10.5); c.quadraticCurveTo(-11, -4.2, -3, -.6); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(120,104,80,.7)'; c.lineWidth = .18; c.beginPath();
  for (let i = 1; i < 12; i++) { const u = i / 12, px = -u * 15.5, py = -u * 9.2; c.moveTo(px, py); c.lineTo(px - 1.3, py - 2.2 + u * .6); c.moveTo(px, py); c.lineTo(px + .9, py + 1.1); } c.stroke();
  c.strokeStyle = '#7a6a50'; c.lineWidth = .32; c.beginPath(); c.moveTo(-.5, -.3); c.lineTo(-16.5, -10.1); c.stroke();
  c.fillStyle = '#2a1e14'; c.beginPath(); c.moveTo(1.6, .8); c.lineTo(-1.4, -.9); c.lineTo(-.8, .7); c.closePath(); c.fill();
  c.strokeStyle = '#d8c8a8'; c.lineWidth = .12; c.beginPath(); c.moveTo(1.4, .7); c.lineTo(-.6, -.2); c.stroke();
  c.fillStyle = '#0a0604'; c.beginPath(); c.arc(1.9, 1.1, .55 + .25 * Math.sin(G.time * 12), 0, TAU); c.fill();
  c.restore();
};
RELIC.redact.draw = function (c, z, a) {
  const t = G.time, intro = clamp(z.t / .7, 0, 1), out = clamp((z.life - z.t) / .4, 0, 1);
  c.save(); c.globalAlpha = a * intro * out;
  // the page: warm parchment, darker at the edges, fibres and old stains
  const pg = c.createRadialGradient(50, 50, 10, 50, 50, 75); pg.addColorStop(0, 'rgba(214,190,140,.12)'); pg.addColorStop(1, 'rgba(120,90,50,.2)'); c.fillStyle = pg; c.fillRect(0, 0, 100, 100);
  c.strokeStyle = 'rgba(214,190,140,.1)'; c.lineWidth = .2; c.beginPath(); for (let i = 0; i < 26; i++) { const y = (i * 37.7) % 100, x = (i * 61.3) % 100; c.moveTo(x, y); c.lineTo(x + 6 + (i % 5), y + 1.2 - (i % 3) * .8); } c.stroke();
  for (const b of z.blots || []) { c.fillStyle = 'rgba(150,110,60,.1)'; c.beginPath(); c.ellipse(b.x, b.y, b.r * 2.2, b.r * 1.6, b.s, 0, TAU); c.fill(); }
  // ruled lines, faint script, a red margin with an illuminated capital
  for (let r = 0; r < z.L; r++) {
    const yb = (r + .5) * z.rh + 2.4;
    c.strokeStyle = 'rgba(200,176,128,.26)'; c.lineWidth = .22; c.beginPath(); c.moveTo(7, yb + 1); c.lineTo(98, yb + 1); c.stroke();
    c.strokeStyle = 'rgba(224,206,168,.46)'; c.lineWidth = .3; c.beginPath();
    for (const [x, w, sd] of z.text[r]) { if (x < 8 || x > 100 * intro) continue; c.moveTo(x, yb); for (let u = 0; u <= w; u += .7) c.lineTo(x + u, yb - 1 - Math.abs(Math.sin(u * 2.9 + sd)) * 2 * (Math.sin(sd + u * .8) > .6 ? 1.7 : 1) + Math.sin(u * 7 + sd) * .2); }
    c.stroke();
  }
  c.strokeStyle = 'rgba(176,40,30,.5)'; c.lineWidth = .35; c.beginPath(); c.moveTo(5.2, 0); c.lineTo(5.2, 100); c.moveTo(6, 0); c.lineTo(6, 100); c.stroke();
  c.fillStyle = 'rgba(150,24,18,.55)'; c.fillRect(.8, 2.2, 3.6, 5); c.strokeStyle = 'rgba(220,180,90,.7)'; c.lineWidth = .25; c.strokeRect(.8, 2.2, 3.6, 5);
  c.fillStyle = 'rgba(240,210,140,.85)'; c.font = `700 4px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('R', 2.6, 4.9);
  c.globalAlpha = a * out;
  for (const s of z.ss) {
    if (!s.lines) continue;
    const k = clamp((z.t - s.t0) / z.warnT, 0, 1), e = z.t - s.t0 - z.warnT, reach = e * z.sp, dry = e - 100 / z.sp - .35;
    if (dry > .6) continue;
    for (const l of s.lines) {
      c.save(); if (l.ax === 'v') c.transform(0, 1, 1, 0, 0, 0);
      if (l.side) { c.translate(100, 0); c.scale(-1, 1); }
      const y = (l.i + .5) * z.rh, hw = z.rh * .4;
      if (e < 0) { // marked in red: a band, a wavy underline drawn as it comes, an editor's cross and a caret in the margin
        teleFill(c, k * .8); c.fillRect(0, y - hw, 100, hw * 2);
        c.strokeStyle = `rgba(200,30,24,${(.45 + .5 * k).toFixed(3)})`; c.lineWidth = .5; c.beginPath(); for (let x = 2; x <= 2 + 96 * k; x += 1.5) c.lineTo(x, y + hw - .6 + Math.sin(x * 1.3 + t * 3) * .45); c.stroke();
        c.lineWidth = .35; c.beginPath(); for (let x = 2; x <= 2 + 96 * k; x += 1.5) c.lineTo(x, y - hw + .6 + Math.sin(x * 1.1 - t * 3) * .35); c.stroke();
        c.lineWidth = .6; c.beginPath(); c.moveTo(.6, y - 1.8); c.lineTo(3.4, y + 1.8); c.moveTo(3.4, y - 1.8); c.lineTo(.6, y + 1.8); c.stroke();
        const cx2 = 6 + 90 * k; c.fillStyle = `rgba(200,30,24,${(.5 + .4 * k).toFixed(3)})`; c.beginPath(); c.moveTo(cx2, y + hw - 1.6); c.lineTo(cx2 + 1.4, y + hw + .6); c.lineTo(cx2 - 1.4, y + hw + .6); c.closePath(); c.fill();
      } else {
        const x1 = Math.min(100, reach), al = dry > 0 ? clamp(1 - dry / .6, 0, 1) : 1;
        c.globalAlpha = a * out * (dry > 0 ? .4 * al + .05 : 1);
        // the stroke of ink: ragged brush edges, a wet sheen down the middle, dry-brush streaks at its tail
        c.fillStyle = dry > 0 ? '#3a3028' : '#0b0705'; c.beginPath(); c.moveTo(0, y - hw);
        for (let x = 0; x <= x1; x += 1.5) c.lineTo(x, y - hw + Math.sin(x * .9 + l.i) * .45 + Math.sin(x * 3.1) * .18);
        c.lineTo(x1 + .8, y); c.lineTo(x1, y + hw); for (let x = x1; x >= 0; x -= 1.5) c.lineTo(x, y + hw + Math.sin(x * .7 + l.i * 2) * .55 + Math.sin(x * 2.7) * .2); c.closePath(); c.fill();
        if (dry <= 0) {
          c.strokeStyle = 'rgba(120,110,130,.35)'; c.lineWidth = .4; c.beginPath(); c.moveTo(Math.max(0, x1 - 30), y - hw * .35); c.lineTo(x1 - 1, y - hw * .35); c.stroke();
          c.strokeStyle = 'rgba(11,7,5,.6)'; c.lineWidth = .25; c.beginPath(); for (let m = 0; m < 5; m++) { const yy = y - hw + (m + .5) * hw * 2 / 5; c.moveTo(0, yy); c.lineTo(Math.max(0, x1 - 2 - m * 1.4), yy); } c.stroke();
          c.fillStyle = '#0b0705'; for (let m = 0; m < 5; m++) { const dx = ((l.i * 23 + m * 29) % 90) + 4; if (dx < x1) { const len = 1.1 + Math.min(2.2, e * 2.6) * (.6 + (m % 3) * .2); c.beginPath(); c.ellipse(dx, y + hw + len * .55, .45, len * .55, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(dx, y + hw + len + .2, .55, 0, TAU); c.fill(); } }
          if (e < .25) for (let m = 0; m < 6; m++) { const sx = (m * 17 + l.i * 9) % 100; if (sx > x1) continue; c.beginPath(); c.arc(sx + Math.sin(m) * 2, y + (m % 2 ? -1 : 1) * (hw + 1 + (m % 3)), .35 + (m % 2) * .3, 0, TAU); c.fill(); } // splatter
        }
        if (reach < 100) this.quill(c, x1, y, -.5, k);
        c.globalAlpha = a * out;
      }
      c.restore();
    }
    if (s.free && e < 0) { const [fr, fc] = s.free, x = (fc + .5) * z.rh, y = (fr + .5) * z.rh; c.strokeStyle = `rgba(255,240,210,${(.35 + .5 * k).toFixed(3)})`; c.lineWidth = .45; c.setLineDash([1.2, .8]); c.lineDashOffset = -t * 4; c.strokeRect(x - z.rh * .42, y - z.rh * .42, z.rh * .84, z.rh * .84); c.setLineDash([]); }
  }
  c.restore();
};

// ---------------------------------------------------------------- Oath Threads: evened out
// At chapter 10 strength the knives flew at 126 with only .72 s between waves; now at most 112 and .84 s apart, so a
// hop to the free thread always has room, while the waves still block two threads of four.
{ const _thS = RELIC.threads.spawn;
  RELIC.threads.spawn = function (d) {
    const z = _thS.call(this, d); if (!z || !z.waves) return z;
    z.sp = Math.min(z.sp, 112); const beat = Math.max(.84, z.waves.length > 1 ? z.waves[1].t0 - z.waves[0].t0 : .84);
    z.waves.forEach((w, i) => { w.t0 = 1.1 + i * beat; }); z.life = 1.1 + (z.waves.length - 1) * beat + z.warnT + 112 / z.sp + .15;
    return z;
  }; }

// ---------------------------------------------------------------- Wisp Circle: it ends as soon as the last dive is over
{ const _wiU = OMEN.wisps.upd;
  OMEN.wisps.upd = function (z, h) {
    const r = _wiU.call(this, z, h); if (r) return r;
    const done = z.fin ? z.finGo && !z.ws.some((w) => w.st === 'aim' || w.st === 'dash') : !z.dashes.some((q) => !q.go) && !z.ws.some((w) => w.st === 'aim' || w.st === 'dash');
    if (done && z.st !== 'out' && z.life > z.t + .25) z.life = z.t + .25;
    return r;
  }; }

// ---------------------------------------------------------------- no attack lingers after its last strike
// Each of these kept running for .6-1.4 s after the last moment it could hit (measured in Practice): the spare time
// after the last strike is cut to about a quarter of a second, worked out from each one's own timing.
const TAIL_CUT = { rope: .35, worm: .25, purse: .3, axe: .65, brambles: .45, hand: .2, sluice: .3, faults: .2, javelins: .25 };
{ const _nhT = newHaz;
  newHaz = function (kind, life, o) {
    let cut = TAIL_CUT[kind] || 0;
    if (kind === 'bell' && o && o.sp) cut = 50 / o.sp; // its wave ran 160 past the bell; the box is 100 across
    if (kind === 'barrage' && o && o.waves && o.waves.length > 1) cut = (o.waves[1].t0 - o.waves[0].t0) + .2; // a whole wave's time too many
    return _nhT(kind, life > 1 ? Math.max(life * .6, life - cut) : life, o);
  }; }
// the Ash Hounds: the pair is done when both have made their last lunge
{ const _huG = MOB.hound.upd;
  MOB.hound.upd = function (z, h) {
    const r = _huG.call(this, z, h);
    if (z.ph === 'gone') { const o = z.pair; if (!o || o.ph === 'gone' || o.t >= o.life) { z.life = Math.min(z.life, z.t + .3); if (o) o.life = Math.min(o.life, o.t + .3); } }
    return r;
  }; }
// a minion attack ends with its minions (it used to wait out the time it set when they appeared, plus .3 s)
{ const _mbM = PAT.mobs.make;
  PAT.mobs.make = function (...a) { const p = _mbM.apply(this, a), up = p.upd;
    p.upd = function (q, h) { if (up) up.call(this, q, h); if (q.t > .4 && !W.haz.some((z) => MOB[z.kind] && z.st !== 'out')) q.dur = Math.min(q.dur, q.t); };
    return p; }; }
// the Closing Iris kept its pattern open for over a second after its last eye had closed
{ const _irM = PAT.iris.make; PAT.iris.make = function (...a) { const p = _irM.apply(this, a); p.dur = Math.max(1, p.dur - 1); return p; }; }
// Masquerade's last masks were given time to fly 130 across; none has more than about 100 to go
{ const _mqS2 = RELIC.masque.spawn; RELIC.masque.spawn = function (d) { const z = _mqS2.call(this, d); if (z && z.mfs) z.life -= 25 / z.mfs; return z; }; }

// ---------------------------------------------------------------- German
if (typeof LANG !== 'undefined' && LANG === 'de') Object.assign(DE, { 'Good': 'Gut', 'Great': 'Stark', 'Perfect': 'Perfekt' });
