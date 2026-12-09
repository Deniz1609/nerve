'use strict';
// =====================================================================
// SILENT SOULS v78 - tempest, part four: the new attacks of chapters 9-10 (engine in tempest.js); tpAssign() at the end.
// =====================================================================

// ================================================================ chapter 9: the Grey Tithe (silk, gold, bone, verd and rust: a loom, a harvest, the tithe barn)
// sticky threads may be straight lines too: Z.slow({ k: 'seg', x1, y1, x2, y2, w }, f, o)
{ const _isT = tpInShape; tpInShape = function (s, x, y, m) { return s.k === 'seg' ? segPointDist(s.x1, s.y1, s.x2, s.y2, x, y) < s.w / 2 + m : _isT(s, x, y, m); }; }
{ const _slT = TPD.slow;
  TPD.slow = (c, e, g, T, k, tt, hot) => { const s = e.s; if (s.k !== 'seg') return _slT(c, e, g, T, k, tt, hot);
    const al = hot ? 1 : .3 + .7 * k, L = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
    c.strokeStyle = `rgba(236,230,214,${(.13 * al).toFixed(3)})`; c.lineWidth = s.w; c.beginPath(); c.moveTo(s.x1, s.y1); c.lineTo(s.x2, s.y2); c.stroke();
    c.strokeStyle = `rgba(246,242,230,${(.6 * al).toFixed(3)})`; c.lineWidth = .3; c.stroke();
    c.fillStyle = `rgba(250,252,255,${(.65 * al).toFixed(3)})`; c.beginPath();
    for (let d = 2 + e.seed % 3; d < L; d += 4.2) { const f = d / L, x = lerp(s.x1, s.x2, f), y = lerp(s.y1, s.y2, f); c.moveTo(x + .34, y); c.arc(x, y, .34, 0, TAU); }
    c.fill(); }; }
// a field of cells that each burn on their own: e.cells = [{ x, y, s, d }] (centre, size, delay after the warning), each for e.cell
// seconds; e.shape 'x' (a cross-stitch: only its two diagonals, e.sw wide) or 'sq' (the whole square); e.draw(c, e, tt, T) paints it all
TP_KINDS.add('cells');
{ const _hT = LG.hits;
  LG.hits = function (e, tt, x, y, r) { if (e.k !== 'cells') return _hT(e, tt, x, y, r);
    const u = tt - e.warn, rr = r * .5; if (u < 0) return false;
    for (const p of e.cells) { if (u < p.d || u >= p.d + e.cell) continue; const dx = x - p.x, dy = y - p.y;
      if (e.shape === 'x') { const s = p.s / 2 - .5, m = e.sw / 2 + rr; if (Math.abs(dx) > s + m || Math.abs(dy) > s + m) continue;
        if (segPointDist(p.x - s, p.y - s, p.x + s, p.y + s, x, y) < m || segPointDist(p.x - s, p.y + s, p.x + s, p.y - s, x, y) < m) return true; }
      else if (Math.abs(dx) < p.s / 2 + rr && Math.abs(dy) < p.s / 2 + rr) return true; }
    return false; }; }
TPD.cells = (c, e, g, T, k, tt) => { c.save(); try { e.draw(c, e, tt, T); } finally { c.restore(); } };
// a furrow behind a plough: e.pts = [{ x, y, t }] (t = when the plough passes it, on the zone's clock); each point burns from lag to lag + life after
TP_KINDS.add('furrow');
{ const _hT = LG.hits; LG.hits = function (e, tt, x, y, r) { return e.k === 'furrow' ? tpTrailHit(e, tt, x, y, r * .5) : _hT(e, tt, x, y, r); }; }
TPD.furrow = (c, e, g, T, k, tt) => { const P = e.pts; if (P.length < 2) return;
  const st = (p) => { const a = tt - p.t; return a < -1.6 ? -1 : a < e.lag ? 0 : a < e.lag + e.life ? 1 : 2; };
  for (const pass of [2, 0, 1]) { c.beginPath(); let open = false, any = false;
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (st(a) !== pass || st(b) !== pass) { open = false; continue; } if (!open) { c.moveTo(a.x, a.y); open = true; } c.lineTo(b.x, b.y); any = true; }
    if (!any) continue;
    if (pass === 2) { c.strokeStyle = 'rgba(52,36,24,.55)'; c.lineWidth = e.w * .9; c.stroke(); c.strokeStyle = 'rgba(130,96,62,.35)'; c.lineWidth = .3; c.stroke(); }
    else if (pass === 0) { c.strokeStyle = tpEdgeC(.6, .6); c.lineWidth = .4; c.setLineDash([1.2, 1.4]); c.lineDashOffset = -G.time * 8; c.stroke(); c.setLineDash([]); }
    else { c.strokeStyle = lgA(T.g, .25); c.lineWidth = e.w * 2.2; c.stroke(); c.strokeStyle = T.mid; c.lineWidth = e.w; c.stroke(); c.strokeStyle = T.hot; c.lineWidth = e.w * .35; c.stroke(); } } };
// a harmless prop that does one thing later: fn runs `delay` seconds from now
const tpLater = (delay, fn) => Z.deco(.06 + Math.max(delay, twarn(1)), () => { }, { warn: Math.max(delay, twarn(1)), boom: fn });

// ---------------------------------------------------------------- the chapter's shots and looks
const TP_WN = 5; // links in a silkworm (they are drawn at the size they hit with)
Object.assign(TPSH, {
  bee: (c, r, T, dir, b) => { c.rotate(dir); const f = Math.sin(G.time * 44 + ((b && b.ph) || 0)) * .5 + .5; c.fillStyle = 'rgba(235,245,255,.75)';
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(-r * .1, s * r * (.55 + .25 * f), r * .55, r * .3, s * .5, 0, TAU); c.fill(); }
    c.fillStyle = '#ffc23d'; c.beginPath(); c.ellipse(0, 0, r * 1.05, r * .62, 0, 0, TAU); c.fill(); c.fillStyle = '#2a1c08';
    for (const x of [-.45, .05]) c.fillRect(x * r - r * .12, -r * .55, r * .24, r * 1.1); c.beginPath(); c.arc(r * .95, 0, r * .32, 0, TAU); c.fill(); },
  tuft: (c, r, T, dir, b) => { c.rotate(b.t * 4 + (b.ph || 0)); c.fillStyle = T.mid; c.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, x = Math.cos(a) * r * .5, y = Math.sin(a) * r * .5; c.moveTo(x + r * .55, y); c.arc(x, y, r * .55, 0, TAU); } c.fill();
    c.fillStyle = T.hot; c.beginPath(); c.arc(0, 0, r * .45, 0, TAU); c.fill(); },
});
function tpSheep(c, r, blk, u, a) { c.rotate(-a); if (Math.cos(a) < 0) c.scale(-1, 1); const b = Math.sin(u * 18) * r * .1;
  c.strokeStyle = '#2a2420'; c.lineWidth = r * .16; c.lineCap = 'round';
  for (const [x, ph] of [[-.5, 0], [-.2, 1.6], [.3, 3.1], [.55, 4.7]]) { const s = Math.sin(u * 18 + ph) * r * .18; c.beginPath(); c.moveTo(x * r, r * .2); c.lineTo(x * r + s, r * .78); c.stroke(); }
  c.fillStyle = blk ? '#25212a' : '#f3efe6'; c.beginPath(); for (let i = 0; i < 7; i++) { const aa = i / 7 * TAU, x = Math.cos(aa) * r * .52, y = -r * .12 + b + Math.sin(aa) * r * .3; c.moveTo(x + r * .38, y); c.arc(x, y, r * .38, 0, TAU); } c.fill();
  c.fillStyle = blk ? '#0c0a0e' : '#2c2622'; c.beginPath(); c.ellipse(r * .8, -r * .3 + b, r * .3, r * .24, .3, 0, TAU); c.fill();
  c.fillStyle = blk ? '#ff3b3b' : '#f3efe6'; c.beginPath(); c.arc(r * .88, -r * .36 + b, r * .065, 0, TAU); c.fill(); }
Object.assign(TPLK, {
  sheep: (c, r, T, link, u, a) => tpSheep(c, r, false, u, a),
  blacksheep: (c, r, T, link, u, a) => tpSheep(c, r, true, u, a),
  // an ox seen from above, the plough behind it striking sparks
  ox: (c, r, T, link, u) => { const b = Math.sin(u * 14) * r * .06;
    c.strokeStyle = '#3a2a1c'; c.lineWidth = r * .14; c.beginPath(); c.moveTo(-r * .9, 0); c.lineTo(-r * 1.8, 0); c.stroke();
    c.fillStyle = '#5a5048'; c.beginPath(); c.moveTo(-r * 1.6, -r * .45); c.lineTo(-r * 2.3, 0); c.lineTo(-r * 1.6, r * .45); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(245,225,195,.6)'; c.lineWidth = r * .08; c.fillStyle = '#8a5632'; c.beginPath(); c.ellipse(0, b, r * 1.05, r * .62, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#6a3e22'; c.beginPath(); c.ellipse(-r * .2, b, r * .6, r * .4, 0, 0, TAU); c.fill();
    c.fillStyle = '#74462a'; c.beginPath(); c.ellipse(r * 1.05, b, r * .38, r * .32, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = '#e8dcc0'; c.lineWidth = r * .12; c.beginPath(); c.moveTo(r * 1, -r * .3 + b); c.quadraticCurveTo(r * 1.1, -r * .75 + b, r * 1.45, -r * .7 + b); c.moveTo(r * 1, r * .3 + b); c.quadraticCurveTo(r * 1.1, r * .75 + b, r * 1.45, r * .7 + b); c.stroke();
    c.fillStyle = T.hot; c.beginPath(); c.arc(-r * 2.1, 0, r * .25 + .1 * Math.sin(G.time * 30), 0, TAU); c.fill(); },
  worm: (c, r, T, link, u) => { const rr = link ? r / (1 - link / (TP_WN + 2) * .5) : r, sq = 1 + .12 * Math.sin(u * 16 - link * 1.3);
    c.fillStyle = '#efe8d8'; c.beginPath(); c.ellipse(0, 0, rr * 1.05 * sq, rr * .95, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(160,140,110,.7)'; c.lineWidth = .22; c.beginPath(); c.arc(0, 0, rr * .8, -1.2, 1.2); c.stroke();
    if (!link) { c.fillStyle = '#2a2420'; c.beginPath(); c.arc(rr * .55, -rr * .35, rr * .14, 0, TAU); c.arc(rr * .55, rr * .35, rr * .14, 0, TAU); c.fill(); } },
  shuttle: (c, r, T) => { c.fillStyle = '#8a5a30'; c.beginPath(); c.moveTo(r * 1.8, 0); c.quadraticCurveTo(0, -r * .9, -r * 1.8, 0); c.quadraticCurveTo(0, r * .9, r * 1.8, 0); c.fill();
    c.strokeStyle = '#3a2410'; c.lineWidth = .25; c.stroke(); c.fillStyle = '#efe6d2'; c.fillRect(-r * .6, -r * .28, r * 1.2, r * .56); c.strokeStyle = T.mid; c.lineWidth = .2;
    c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(i * r * .22, -r * .28); c.lineTo(i * r * .22, r * .28); } c.stroke(); },
});
// ---------------------------------------------------------------- props (they only draw)
function tpBasket(c, r) { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(.6, .9, r, r * .55, 0, 0, TAU); c.fill();
  c.fillStyle = '#7a5a30'; c.beginPath(); c.ellipse(0, 0, r, r * .55, 0, 0, TAU); c.fill(); c.strokeStyle = '#4a3418'; c.lineWidth = .3; c.stroke();
  c.strokeStyle = 'rgba(200,160,90,.55)'; c.lineWidth = .22; c.beginPath(); for (let i = 1; i < 5; i++) { c.moveTo(r * i / 5, 0); c.ellipse(0, 0, r * i / 5, r * .55 * i / 5, 0, 0, TAU); } c.stroke();
  c.fillStyle = '#e8c060'; c.beginPath(); for (let i = 0; i < 9; i++) { const a = i * 2.4, rr = (i % 4) * r * .14, x = Math.cos(a) * rr * 1.5, y = Math.sin(a) * rr * .8; c.moveTo(x + .45, y); c.arc(x, y, .45, 0, TAU); } c.fill(); }
function tpVane(c, x, y, a) { c.save(); c.translate(x, y); c.fillStyle = 'rgba(10,8,6,.6)'; c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,220,150,.5)'; c.lineWidth = .3; c.stroke();
  c.fillStyle = 'rgba(255,220,150,.7)'; for (let i = 0; i < 4; i++) { const b = i * Math.PI / 2; c.fillRect(Math.cos(b) * 4.2 - .2, Math.sin(b) * 4.2 - .2, .4, .4); }
  c.rotate(a); c.fillStyle = '#ffd890'; c.beginPath(); c.moveTo(4, 0); c.lineTo(1.6, -1.4); c.lineTo(1.6, -.4); c.lineTo(-3, -.4); c.lineTo(-4, -1.6); c.lineTo(-3.4, 0); c.lineTo(-4, 1.6); c.lineTo(-3, .4); c.lineTo(1.6, .4); c.lineTo(1.6, 1.4); c.closePath(); c.fill();
  c.restore(); }
function tpRoller(c, y, sp, k) { c.globalAlpha *= .3 + .5 * k; const g = c.createLinearGradient(0, y, 0, 102); g.addColorStop(0, '#5a3a22'); g.addColorStop(.45, '#c08850'); g.addColorStop(1, '#3a2414');
  c.fillStyle = g; c.fillRect(-2, y + 1.2, 104, 101 - y); c.strokeStyle = 'rgba(40,24,12,.7)'; c.lineWidth = .4; c.beginPath(); for (let x = -(sp % 6); x < 106; x += 6) { c.moveTo(x, y + 1.2); c.lineTo(x - 2, 101); } c.stroke();
  c.strokeStyle = `rgba(255,150,70,${(.5 + .3 * Math.sin(G.time * 9)).toFixed(3)})`; c.lineWidth = .6; c.beginPath(); c.moveTo(-2, y + 1.2); c.lineTo(102, y + 1.2); c.stroke(); }
function tpNeedle(c, x, y) { c.save(); c.translate(x, y); c.rotate(-.8); c.fillStyle = '#e8eef4'; c.beginPath(); c.moveTo(4, 0); c.lineTo(-3, -.35); c.lineTo(-3, .35); c.closePath(); c.fill(); c.strokeStyle = '#ff5a8a'; c.lineWidth = .25; c.beginPath(); c.moveTo(-2.6, 0); c.quadraticCurveTo(-5, 2, -7, 1); c.stroke(); c.restore(); }
function tpDrawStitches(c, e, tt) { const u0 = tt - e.warn, hw = e.cs / 2 - .5, X = (p) => { c.moveTo(p.x - hw, p.y - hw); c.lineTo(p.x + hw, p.y + hw); c.moveTo(p.x - hw, p.y + hw); c.lineTo(p.x + hw, p.y - hw); };
  c.strokeStyle = 'rgba(120,80,50,.45)'; c.lineWidth = 1.1; c.beginPath(); c.arc(e.cx, e.cy, e.hoop, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(210,160,110,.3)'; c.lineWidth = .3; c.beginPath(); c.arc(e.cx, e.cy, e.hoop - .9, 0, TAU); c.stroke();
  c.beginPath(); for (const p of e.cells) if (u0 < p.d && u0 > p.d - 1) c.rect(p.x - e.cs / 2, p.y - e.cs / 2, e.cs, e.cs); c.fillStyle = 'rgba(160,20,60,.16)'; c.fill();
  c.beginPath(); for (const p of e.cells) if (u0 < p.d) c.rect(p.x - e.cs / 2 + .4, p.y - e.cs / 2 + .4, e.cs - .8, e.cs - .8); c.strokeStyle = 'rgba(255,120,160,.22)'; c.lineWidth = .25; c.stroke();
  c.beginPath(); for (const p of e.cells) if (u0 < p.d) X(p); c.strokeStyle = `rgba(255,130,165,${(.3 + .45 * clamp(tt / e.warn, 0, 1)).toFixed(3)})`; c.lineWidth = .35; c.setLineDash([.9, .8]); c.lineDashOffset = -G.time * 4; c.stroke(); c.setLineDash([]);
  c.beginPath(); for (const p of e.cells) if (u0 >= p.d && u0 < p.d + e.cell) { c.rect(p.x - e.cs / 2 + .25, p.y - e.cs / 2 + .25, e.cs - .5, e.cs - .5); } c.fillStyle = 'rgba(255,70,130,.42)'; c.fill(); c.strokeStyle = 'rgba(255,170,200,.55)'; c.lineWidth = .3; c.stroke(); // a burning square, filled with its stitch
  c.beginPath(); for (const p of e.cells) if (u0 >= p.d && u0 < p.d + e.cell) X(p); c.strokeStyle = 'rgba(255,90,140,.3)'; c.lineWidth = e.sw * 2.2; c.stroke(); c.strokeStyle = '#ff5a8a'; c.lineWidth = e.sw; c.stroke(); c.strokeStyle = '#fff0f4'; c.lineWidth = e.sw * .32; c.stroke();
  c.beginPath(); for (const p of e.cells) if (u0 >= p.d + e.cell) X(p); c.strokeStyle = 'rgba(255,150,180,.16)'; c.lineWidth = .3; c.stroke();
  if (u0 >= 0 && u0 < 7 * e.dr) { const j = Math.floor(u0 / e.dr), f = (u0 % e.dr) / e.dr; tpNeedle(c, e.cx + (f * 7 - 3.5) * e.cs, e.cy + (j - 3) * e.cs); } }
function tpPole(c, x, y, tt) { c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(.8, 1, 3.6, 0, TAU); c.fill();
  c.fillStyle = '#8a5a30'; c.beginPath(); c.arc(0, 0, 2.7, 0, TAU); c.fill(); c.rotate(tt * .5); const fl = ['#ff5aa0', '#ffc23d', '#45dba6', '#7fd0ff'];
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.fillStyle = fl[i % 4]; c.beginPath(); c.arc(Math.cos(a) * 3.1, Math.sin(a) * 3.1, .95, 0, TAU); c.fill(); }
  c.fillStyle = '#fff4d0'; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); }
function tpSack(c, x, y, n) { c.save(); c.translate(x, y); c.scale(1.25, 1.25); c.fillStyle = '#c8a870'; c.beginPath(); c.moveTo(-2.1, 1.6); c.quadraticCurveTo(-2.6, -1.2, -1, -1.6); c.lineTo(1, -1.6); c.quadraticCurveTo(2.6, -1.2, 2.1, 1.6); c.closePath(); c.fill();
  c.strokeStyle = '#6a5030'; c.lineWidth = .2; c.stroke(); c.fillStyle = '#6a5030'; c.fillRect(-.9, -2.1, 1.8, .6);
  c.fillStyle = '#2a1c0c'; c.font = 'bold 2.5px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 0, .25); c.restore(); }
function tpScales(c, tilt, inPan) { const cx = 50, cy = 6.5, L = 26, ca = Math.cos(tilt), sa = Math.sin(tilt), off = [[-2.6, 0], [2.6, 0], [0, -3.6], [0, -7.2]];
  c.fillStyle = '#5a4020'; c.fillRect(cx - .8, -2, 1.6, cy + 2);
  c.strokeStyle = '#d8b060'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx - ca * L, cy - sa * L); c.lineTo(cx + ca * L, cy + sa * L); c.stroke(); c.fillStyle = '#ffd890'; c.beginPath(); c.arc(cx, cy, 1.1, 0, TAU); c.fill();
  for (const s of [0, 1]) { const sg = s ? 1 : -1, ex = cx + sg * ca * L, ey = cy + sg * sa * L, py = ey + 7;
    c.strokeStyle = 'rgba(216,176,96,.8)'; c.lineWidth = .25; c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex - 5, py); c.moveTo(ex, ey); c.lineTo(ex + 5, py); c.stroke();
    inPan[s].forEach((k, j) => { const o = off[Math.min(j, 3)]; tpSack(c, ex + o[0], lerp(py - 24, py - 2.4 + o[1], ease(k.f)), k.wt); });
    c.fillStyle = '#b08840'; c.beginPath(); c.ellipse(ex, py, 6.4, 1.6, 0, 0, Math.PI); c.fill(); c.strokeStyle = '#ffd890'; c.lineWidth = .25; c.beginPath(); c.ellipse(ex, py, 6.4, 1.6, 0, 0, TAU); c.stroke(); } }
function tpSym(c, sym, r, col) { c.fillStyle = col; c.beginPath(); if (sym === 0) c.arc(0, 0, r, 0, TAU); else if (sym === 1) { c.moveTo(0, -r * 1.1); c.lineTo(r, r * .8); c.lineTo(-r, r * .8); c.closePath(); } else c.rect(-r * .85, -r * .85, r * 1.7, r * 1.7); c.fill(); }
function tpVat(c, x, y, col, sym, tt) { c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(.7, .9, 5.4, 0, TAU); c.fill();
  c.fillStyle = '#6a4424'; c.beginPath(); c.arc(0, 0, 5.2, 0, TAU); c.fill(); c.strokeStyle = '#3a2410'; c.lineWidth = .5; c.stroke(); c.strokeStyle = '#a07040'; c.lineWidth = .3; c.beginPath(); c.arc(0, 0, 4.6, 0, TAU); c.stroke();
  c.fillStyle = col; c.beginPath(); c.arc(0, 0, 4, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(-1.2 + .4 * Math.sin(tt * 2 + x), -1.2, 1.1, 0, TAU); c.fill();
  tpSym(c, sym, 1.5, 'rgba(255,250,235,.85)'); c.restore(); }
function tpSower(c, x, y, tt) { c.save(); c.translate(x, y); const sw = Math.sin(tt * 8.7);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(.6, 2.8, 3.4, 1.2, 0, 0, TAU); c.fill();
  c.fillStyle = '#4a3a2a'; c.beginPath(); c.moveTo(-2.6, 3); c.lineTo(0, -3.2); c.lineTo(2.6, 3); c.closePath(); c.fill(); c.fillStyle = '#2a2018'; c.beginPath(); c.arc(0, -3.1, 1.5, 0, TAU); c.fill();
  c.strokeStyle = '#d8c8a8'; c.lineWidth = .7; c.lineCap = 'round'; c.beginPath(); c.moveTo(.6, -1); c.lineTo(.6 + 3 * Math.cos(sw * 1.2 - .3), -1 + 3 * Math.sin(sw * 1.2 - .3)); c.stroke();
  c.fillStyle = '#c8a870'; c.beginPath(); c.ellipse(-1.6, .6, 1.4, 1.8, 0, 0, TAU); c.fill(); c.restore(); }
function tpCocoon(c, x, y, k, tt) { c.save(); c.translate(x, y); c.rotate(.5); const r = .8 + 2 * k, sh = k >= 1 ? Math.sin(tt * 40) * .25 : 0;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(.5, .7, r * 1.3, r * .9, 0, 0, TAU); c.fill();
  c.fillStyle = '#f4efe2'; c.beginPath(); c.ellipse(sh, 0, r * 1.3, r * .85, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(190,175,150,.8)'; c.lineWidth = .18;
  c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(sh + i * r * .4, -r * .8); c.quadraticCurveTo(sh + i * r * .4 + r * .3, 0, sh + i * r * .4, r * .8); } c.stroke(); c.restore(); }
function tpFence(c, x, tt) { c.fillStyle = '#6a4a2a'; for (let y = 6; y < 96; y += 9) c.fillRect(x - .7, y, 1.4, 6); c.fillStyle = '#8a6438'; c.fillRect(x - .4, 4, .8, 92); c.fillRect(x - 1.6, 4, .8, 92); }
function tpFigure(c, x, y, a, col, L) { c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(.5, .8, 3, 2.4, 0, 0, TAU); c.fill();
  c.fillStyle = col; c.beginPath(); c.arc(0, 0, 2.6, 0, TAU); c.fill(); c.fillStyle = '#2a2018'; c.beginPath(); c.arc(0, 0, 1.5, 0, TAU); c.fill();
  c.strokeStyle = '#8a6438'; c.lineWidth = .7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * L * .55, Math.sin(a) * L * .55); c.stroke();
  c.strokeStyle = '#c8a050'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(Math.cos(a) * L * .58, Math.sin(a) * L * .58); c.lineTo(Math.cos(a) * L, Math.sin(a) * L); c.stroke(); c.restore(); }
function tpSpinner(c, x, y, tt, col) { c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(.6, .8, 3.4, 0, TAU); c.fill();
  c.fillStyle = col; c.beginPath(); c.arc(0, 0, 3.1, 0, TAU); c.fill(); c.fillStyle = '#1a1612'; c.beginPath(); c.arc(0, 0, 1.8, 0, TAU); c.fill();
  c.rotate(tt * 9); c.strokeStyle = '#e8d8a0'; c.lineWidth = .35; c.beginPath(); c.arc(0, 0, 2.4, 0, 4.4); c.stroke(); c.restore(); }

// ---------------------------------------------------------------- the attacks
tpDef({ id: 'winnow', ch: 9, th: 'gold', ic: 'shot', sh: 'seed', n: ['Winnowing Wind', 'Der Worfelwind'],
  ds: ['A winnowing basket tosses the harvest into a <b>wind that changes sides</b>; the vane turns a moment before. Heavy <b>grain falls</b> in arcs toward you, light <b>chaff drifts</b> across with the wind, and the <b>wind pushes you</b> too: lean against it.',
    'Eine Worfelschwinge wirft die Ernte in einen <b>Wind, der die Seite wechselt</b>; die Fahne dreht sich kurz vorher. Schweres <b>Korn fällt</b> in Bögen auf dich zu, leichte <b>Spreu treibt</b> mit dem Wind quer herüber, und der <b>Wind schiebt auch dich</b>: stemm dich dagegen.'],
  make(T, d, q) { const w = twarn(1), nP = 4, P = 2.1 - q * .1, vw = 12 + q * 4, dtT = .58 - q * .05, ph = rand(0, TAU), end = w + nP * P, dirs = [];
    let s = H.x < 50 ? -1 : 1; for (let i = 0; i < nP; i++) { dirs.push(s); s = -s; }
    const bx = (t) => 50 + 32 * Math.sin(.75 * t + ph), dirAt = (t) => dirs[clamp(Math.floor((t - w) / P), 0, nP - 1)];
    for (let i = 0; i < nP; i++) T.at(i * P, () => Z.wind(dirs[i] * vw, 0, { th: 'gold', warn: w, on: P + .02 }));
    const n = Math.floor((end - w * .6 - 1.5) / dtT), g = 13 + q * 2, vy0 = -8, vmax = 21 + q * 2, t1 = (vmax - vy0) / g, d1 = vy0 * t1 + .5 * g * t1 * t1;
    const fall = (b, h, K) => { if (b._f) return; b.vy = Math.min(vmax, b.vy + g * h * K); if (b.y > 106) b._f = true; }; // grain falls no faster than vmax
    T.every(w * .6, n, dtT, (i) => { const t0 = w * .6 + i * dtT, x0 = bx(t0), y0 = 7;
      if (i % 2 === 0) { const L = lgLead(.55), D = Math.max(L.y, 24) - y0, tau = D <= d1 ? (-vy0 + Math.sqrt(vy0 * vy0 + 2 * g * D)) / g : t1 + (D - d1) / vmax; // grain: three heavy seeds that fall on where you are going
        for (const o of [-8, 0, 8]) { const tx = clamp(L.x + o + rand(-1, 1), 3, 97); S(x0 + o * .15, y0, (tx - x0) / tau, vy0, 1.1, { th: 'gold', sh: 'seed', lgb: fall }); }
        lgS('swap'); }
      else for (let j = 0; j < 5; j++) S(x0 + rand(-3, 3), y0 + rand(0, 3), dirAt(t0 + .2) * (6 + j * 2), rand(-1, 3), 1.3, { th: 'bone', sh: 'leaf', ph: j, lgb: (b, h) => { // chaff: it goes with the wind, and the last gust blows it all away
        if (b._f) return; if (b.x < -4 || b.x > 104 || b.y > 104) { b._f = true; return; } const tt = t0 + b.t, want = dirAt(tt) * (10 + (b.ph || 0) * 1.6) * (tt > end - .3 ? 2 : 1); b.vx += (want - b.vx) * Math.min(1, h * 1.6); b.vy = Math.min(b.vy + h * 3.5, 7); } }); });
    T.at(0, () => Z.deco(end + .4, (c, e, tt) => { c.save(); c.translate(bx(tt), 5.5); c.rotate(Math.sin(tt * TAU / (dtT * 2)) * .14); tpBasket(c, 7); c.restore();
      const i = clamp(Math.floor((tt - w) / P), 0, nP - 1), nx = Math.min(nP - 1, i + 1), f = nx > i ? clamp((tt - (w + (i + 1) * P - .95)) / .5, 0, 1) : 0, A = (k) => (dirs[k] > 0 ? 0 : Math.PI);
      tpVane(c, 92, 9, tt < w ? lerp(-Math.PI / 2, A(0), ease(clamp(tt / (w * .7), 0, 1))) : lerp(A(i), A(nx), ease(f))); }, { th: 'gold' })); // the vane turns before the wind does
    T.hold(end + .5); } });

tpDef({ id: 'heddle', ch: 9, th: 'silk', ic: 'band', n: ['The Heddle', 'Der Webschaft'],
  ds: ['You ride the <b>warp threads</b> of a loom: flick up or down to hop to the next thread. The heddle lifts <b>every other thread</b>, and the lifted ones burn; hop to a lowered one. A <b>shuttle</b> races along one of the lowered threads: not that one.',
    'Du fährst auf den <b>Kettfäden</b> eines Webstuhls: wisch nach oben oder unten, um auf den nächsten Faden zu springen. Der Webschaft hebt <b>jeden zweiten Faden</b>, und die gehobenen brennen; spring auf einen gesenkten. Ein <b>Schiffchen</b> saust über einen der gesenkten Fäden: nicht diesen.'],
  make(T, d, q) { const ys = [16, 30, 44, 58, 72, 86], w = twarn(1), Pb = 1.2 - q * .1, nB = 7 + Math.round(q), on = .42, sv = 80 + q * 12, t1 = w + .65, dur = t1 + (nB - 1) * Pb + w + on + .1, par0 = randi(0, 1); let rl = null;
    T.at(0, () => { rl = Z.rails(ys, { th: 'silk', warn: w, on: dur - w }); });
    for (let b = 0; b < nB; b++) T.at(t1 + b * Pb - .55, () => {
      const me = rl && rl.idx != null ? rl.idx : ys.reduce((m, y, i) => (Math.abs(y - H.y) < Math.abs(ys[m] - H.y) ? i : m), 0), par = (par0 + b) % 2;
      for (let i = 0; i < ys.length; i++) if (i % 2 === par) Z.row(ys[i], 3.6, { th: 'silk', warn: w + .55, on, snd: i < 2 ? 'crack' : 'none' });
      let sh = -1; if (me % 2 !== par) sh = me; else { const c2 = [me - 1, me + 1].filter((j) => j >= 0 && j < ys.length); if (c2.length === 2) sh = lgPick(c2); }
      if (sh >= 0) { const L2R = Math.random() < .5, dS = 112 / sv, y = ys[sh]; Z.body(lgLine(L2R ? -6 : 106, y, L2R ? 106 : -6, y, dS), 2.4, { th: 'silk', look: 'shuttle', warn: w, on: dS, snd: 'none' }); } });
    T.hold(dur + .2); } });

tpDef({ id: 'orbweaver', ch: 9, th: 'silk', ic: 'body', look: 'spider', n: ['The Orb Weaver', 'Die Radnetzspinne'],
  ds: ['A great spider spins its web over the box: first the <b>spokes</b>, one by one, then the <b>spiral</b>, round and round from the outside in. Spun silk stays <b>sticky</b> and slows you. At last the spider <b>dashes out along a spoke</b> toward you.',
    'Eine große Spinne spannt ihr Netz über die Kiste: erst die <b>Speichen</b>, eine nach der anderen, dann die <b>Spirale</b>, Runde um Runde von außen nach innen. Gesponnene Seide bleibt <b>klebrig</b> und bremst dich. Zuletzt <b>rennt die Spinne eine Speiche entlang</b> auf dich zu.'],
  make(T, d, q) { const w = twarn(1), C = { x: 50 + rand(-9, 9), y: 50 + rand(-9, 9) }, nS = 8, a0 = rand(0, TAU), dS = .3 - q * .03, order = [0, 4, 2, 6, 1, 5, 3, 7], ang = (i) => a0 + i * TAU / nS;
    const tSp = w + nS * dS - .2 - w, run = 2.3 - q * .2, tD = tSp + w + run * .6, nD = 3 + (q > .6 ? 1 : 0), dD = .95 - q * .08, go = .42, back = .5, end = tD + (nD - 1) * dD + w + go + back + .1, dash = [];
    order.forEach((i, j) => T.at(j * dS, () => { const a = ang(i), L = tpRay(C.x, C.y, a, -4), x2 = C.x + Math.cos(a) * L, y2 = C.y + Math.sin(a) * L, t0 = j * dS;
      Z.seg(C.x, C.y, x2, y2, 2.2, { th: 'silk', warn: w, on: .3, bang: false, snd: j % 2 ? 'none' : 'zap',
        boom: () => Z.slow({ k: 'seg', x1: C.x, y1: C.y, x2, y2, w: 2.8 }, .5, { th: 'silk', warn: w, on: Math.max(.5, end - t0 - 2 * w) }) }); }));
    const sp = []; for (let i = 0; i <= 96; i++) { const f = i / 96, r = lerp(46, 9, f), a = a0 + .3 + f * 3.2 * TAU; sp.push([C.x + Math.cos(a) * r, C.y + Math.sin(a) * r]); }
    T.at(tSp, () => Z.poly(sp, 1.8, { th: 'silk', warn: w, on: run + .45, run, snd: 'spin', bang: false }));
    for (let k = 0; k < nD; k++) T.at(tD + k * dD, () => { const aS = Math.atan2(H.y - C.y, H.x - C.x); let bi = 0, bd = 9; // out along the spoke nearest to you, and back
      for (let i = 0; i < nS; i++) { const df = Math.abs(((ang(i) - aS) % TAU + TAU * 1.5) % TAU - Math.PI); if (df < bd) { bd = df; bi = i; } }
      const a = ang(bi), L = Math.min(56, tpRay(C.x, C.y, a, 2)); dash.push([tD + k * dD + w, tD + k * dD + w + go + back]);
      Z.body((u) => { const f = u < go ? ease(u / go) : 1 - ease(clamp((u - go) / back, 0, 1)); return { x: C.x + Math.cos(a) * L * f, y: C.y + Math.sin(a) * L * f, a: u < go ? a : a + Math.PI }; }, 3.4, { th: 'silk', look: 'spider', warn: w, on: go + back, snd: 'none' });
      lgS('chirp'); });
    T.at(0, () => Z.deco(end + .2, (c, e, tt) => { if (dash.some(([a, b]) => tt >= a - .05 && tt < b + .05)) return; c.save(); c.translate(C.x, C.y); TPLK.spider(c, 3.4, LGT.silk, 0, tt, 0); c.restore(); }, { th: 'silk' })); // the spider waits at the hub
    T.hold(end + .2); } });

tpDef({ id: 'clothbeam', ch: 9, th: 'rust', ic: 'band', n: ['The Cloth Beam', 'Der Warenbaum'],
  ds: ['The whole floor is <b>cloth on its way to the beam</b>: it carries you down toward a <b>hot roller</b>. Walk against it, up through the gaps in the rows of <b>embroidery</b> that ride down with the cloth; if you let the cloth carry you, they sit still beside you.',
    'Der ganze Boden ist <b>Tuch auf dem Weg zum Warenbaum</b>: es trägt dich nach unten zu einer <b>heißen Walze</b>. Lauf dagegen an, hinauf durch die Lücken in den Reihen der <b>Stickerei</b>, die mit dem Tuch herabfahren; lässt du dich tragen, stehen sie still neben dir.'],
  make(T, d, q) { const w = twarn(1), vb = 10 + q * 3, on = 8.4 + q * .6, dtR = 1.3 - q * .1, end = w + on, nR = Math.floor((on - w - .3) / dtR) + 1; let gx = H.x < 50 ? rand(62, 82) : rand(18, 38);
    T.at(0, () => { Z.belt(-2, -2, 104, 104, 0, vb, { th: 'rust', warn: w, on }); Z.band(-2, 91, 104, 11, { th: 'rust', warn: w, on, snd: 'rumble' });
      Z.deco(end + .3, (c, e, tt) => tpRoller(c, 91, Math.max(0, tt - w) * vb, clamp(tt / w, 0, 1)), { th: 'rust' }); });
    for (let i = 0; i < nR; i++) { const t0 = w + i * dtR; // every row rides down with the cloth from the moment it is cut, one dtR after the last
      T.at(t0, () => { if (i) gx = clamp(gx + (gx < 30 ? 1 : gx > 70 ? -1 : lgSgn()) * rand(18, 30), 14, 86); const gw = 15 - q * 1.5, y0 = -7, th = ['rust', 'gold', 'rose'][i % 3], life = Math.min(end - t0, (96 - y0) / vb) - w;
        if (life < .3) return;
        for (const [x1, x2] of [[-2, gx - gw / 2], [gx + gw / 2, 102]]) { const e = Z.band(x1, y0, x2 - x1, 4.2, { th, warn: w, on: life, snd: 'none' }); e.mv = (tt) => ({ y: y0 + vb * tt }); } }); }
    T.hold(end + .3); } });

// string figures between two hands: each strand is a list of [u, v] (u 0..1 from hand to hand, v -1..1 from the top string to the bottom one)
const TP_CRADLE = [
  [[[0, -1], [1, -1]], [[0, 1], [1, 1]], [[0, -1], [1, 1]], [[0, 1], [1, -1]]],
  [[[0, -1], [1, -1]], [[0, 1], [1, 1]], [[0, 0], [1 / 6, -1], [2 / 6, 0], [3 / 6, -1], [4 / 6, 0], [5 / 6, -1], [1, 0]], [[0, 0], [1 / 6, 1], [2 / 6, 0], [3 / 6, 1], [4 / 6, 0], [5 / 6, 1], [1, 0]]],
  [[[0, -1], [.5, .55], [1, -1]], [[0, 1], [.5, -.55], [1, 1]], [[0, 0], [1, 0]]],
  [[[0, -.2], [.25, -1], [.5, -.2], [.75, -1], [1, -.2]], [[0, .2], [.25, 1], [.5, .2], [.75, 1], [1, .2]]],
  [[[0, -1], [1 / 3, 1], [2 / 3, -1], [1, 1]], [[0, 1], [1 / 3, -1], [2 / 3, 1], [1, -1]]],
];
tpDef({ id: 'catscradle', ch: 9, th: 'rose', ic: 'beam', n: ['Cat\'s Cradle', 'Fadenspiel'],
  ds: ['Two hands play cat\'s cradle across the whole box. Each new <b>string figure</b> is shown before it is pulled <b>taut and burning</b>: a cradle, a ladder of diamonds, a manger, two crowns, a soldier\'s bed. Find a gap in each figure before it tightens.',
    'Zwei Hände spielen Fadenspiel über die ganze Kiste. Jede neue <b>Fadenfigur</b> ist zu sehen, bevor sie <b>straff gezogen wird und brennt</b>: eine Wiege, eine Leiter aus Rauten, eine Krippe, zwei Kronen, ein Soldatenbett. Finde in jeder Figur eine Lücke, bevor sie sich spannt.'],
  make(T, d, q) { const w = twarn(1), nP = 8 + Math.round(q), Pp = 1.08 - q * .08, on = .4, poses = []; let last = -1;
    for (let k = 0; k < nP; k++) { let f; do f = randi(0, TP_CRADLE.length - 1); while (f === last); last = f; poses.push({ f, yc: 50 + rand(-5, 5), hh: rand(44, 51), mu: Math.random() < .5, mv: Math.random() < .5 }); }
    const pts = (p, s) => s.map(([u, v]) => [lerp(-3, 103, p.mu ? 1 - u : u), p.yc + (p.mv ? -v : v) * p.hh]), end = (nP - 1) * Pp + w + on;
    const near = (p, L) => { let m = 1e9; for (const s of TP_CRADLE[p.f]) { const P = pts(p, s); for (let i = 1; i < P.length; i++) m = Math.min(m, segPointDist(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], L.x, L.y)); } return m; };
    poses.forEach((p, k) => T.at(k * Pp, () => { const L = lgLead(.35); let best = null, bd = 1e9; // a strand runs through where you are going
      for (let n = 0; n < 8; n++) { const c2 = { f: p.f, yc: 50 + rand(-7, 7), hh: rand(44, 51), mu: Math.random() < .5, mv: Math.random() < .5 }, dd = near(c2, L); if (dd < bd) { bd = dd; best = c2; } }
      Object.assign(p, best); TP_CRADLE[p.f].forEach((s, j) => Z.poly(pts(p, s), 1.8, { th: 'rose', warn: w, on, bang: false, snd: j ? 'none' : 'zap' })); }));
    T.at(0, () => Z.deco(end + .3, (c, e, tt) => { const k = clamp(Math.floor(tt / Pp), 0, nP - 1), p = poses[k], p0 = poses[Math.max(0, k - 1)], f = clamp((tt - k * Pp) / .35, 0, 1), y = lerp(p0.yc, p.yc, ease(f)), hh = lerp(p0.hh, p.hh, ease(f)); // the hands hold the next figure
      c.fillStyle = 'rgba(240,216,200,.85)'; c.strokeStyle = 'rgba(255,200,225,.6)'; c.lineWidth = .3;
      for (const x of [1.2, 98.8]) for (const v of [-1, 0, 1]) { const yy = clamp(y + v * hh, 2, 98); c.beginPath(); c.ellipse(x, yy, 1.3, 1.9, 0, 0, TAU); c.fill(); c.stroke(); } }, { th: 'rose' }));
    T.hold(end + .3); } });

const TP_XS = [
  ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
  ['.X.X.X.', 'XXXXXXX', '.XX.XX.', 'XX...XX', '.XX.XX.', 'XXXXXXX', '.X.X.X.'],
  ['...X...', '..XXX..', 'XXXXXXX', '.XX.XX.', '.XXXXX.', 'XX...XX', 'X.....X'],
  ['...X...', '..XXX..', '.XX.XX.', 'XX...XX', '.XX.XX.', '..XXX..', '...X...'],
  ['..XXX..', '..X.X..', 'XXX.XXX', 'X.....X', 'XXX.XXX', '..X.X..', '..XXX..'],
];
tpDef({ id: 'crossstitch', ch: 9, th: 'rose', ic: 'band', n: ['Cross-Stitch', 'Kreuzstich'],
  ds: ['A needle stitches a <b>picture right where you stand</b>, row by row from the top: a heart, a flower, a star. Every stitch is shown before it is sewn. Get out of the picture, or into one of its <b>empty squares</b>.',
    'Eine Nadel stickt <b>ein Bild genau dort, wo du stehst</b>, Reihe für Reihe von oben: ein Herz, eine Blume, einen Stern. Jeder Stich ist zu sehen, bevor er gesetzt wird. Raus aus dem Bild, oder in eines seiner <b>leeren Kästchen</b>.'],
  make(T, d, q) { const w = twarn(1), cs = 6.4, dr = .15 - q * .02, life = 1.5, nM = 4 + (q > .7 ? 1 : 0), dm = 2.05 - q * .15; let last = -1;
    for (let m = 0; m < nM; m++) T.at(m * dm, () => { let f; do f = randi(0, TP_XS.length - 1); while (f === last); last = f;
      const L = lgLead(.3), cells = [], full = []; TP_XS[f].forEach((row, j) => { for (let i = 0; i < 7; i++) if (row[i] === 'X' && Math.abs(i - 3) + Math.abs(j - 3) <= 2) full.push([i, j]); });
      const [fi, fj] = lgPick(full), cx = clamp(L.x - (fi - 3) * cs, 24, 76), cy = clamp(L.y - (fj - 3) * cs, 24, 76); // a stitched square, not a hole, lands on you
      TP_XS[f].forEach((row, j) => { for (let i = 0; i < 7; i++) if (row[i] === 'X') cells.push({ x: cx + (i - 3) * cs, y: cy + (j - 3) * cs, s: cs, d: j * dr }); });
      lgZ('cells', { th: 'rose', shape: 'sq', sw: 1.7, cells, cell: life, cs, dr, cx, cy, hoop: cs * 5, warn: w, on: 6 * dr + life, snd: 'none', draw: tpDrawStitches, every: [dr, (e, u) => { if (u < 6.5 * dr) lgS('tick'); }] }); });
    T.hold((nM - 1) * dm + w + 6 * dr + life + .2); } });

tpDef({ id: 'maypole', ch: 9, th: 'verd', ic: 'body', look: 'dancer', n: ['The Maypole', 'Der Maibaum'],
  ds: ['Six dancers circle the maypole, three each way, each holding a ribbon. The ribbons that pass <b>over</b> burn, the ones beneath are harmless, and every few steps <b>they trade places</b> (the next ones are shown first). Keep to a gap between the burning ribbons. The ribbons <b>wind in</b>, then <b>unwind</b>.',
    'Sechs Tänzer umkreisen den Maibaum, drei in jede Richtung, jeder mit einem Band. Die Bänder, die <b>oben</b> laufen, brennen, die darunter sind harmlos, und alle paar Schritte <b>tauschen sie</b> (die nächsten sind vorher zu sehen). Bleib in einer Lücke zwischen den brennenden Bändern. Die Bänder <b>wickeln sich ein</b>, dann <b>wieder ab</b>.'],
  make(T, d, q) { const w = twarn(1), C = { x: 50, y: 50 }, om = .55 + q * .1, Ps = 1.75 - q * .1, nW = 5, on = nW * Ps, a0 = rand(0, TAU), R0 = 62, R1 = 24, cols = ['verd', 'rose', 'gold', 'frost', 'amber', 'void'];
    const Rad = (u) => { const f = clamp(u / on, 0, 1); return f < .5 ? lerp(R0, R1, ease(f / .5)) : lerp(R1, R0, ease((f - .5) / .5)); };
    const pos = (i, u) => { u = Math.max(0, u); const s = i % 2 ? -1 : 1, a = a0 + i * TAU / 6 + s * om * u, r = Rad(u); return { x: C.x + Math.cos(a) * r, y: C.y + Math.sin(a) * r, a: a + s * Math.PI / 2 }; };
    T.at(0, () => { for (let i = 0; i < 6; i++) Z.body((u) => pos(i, u), 2.4, { th: cols[i], look: 'dancer', warn: w, on, snd: 'none' });
      Z.deco(w + on + .3, (c, e, tt) => { const u = tt - w, kw = u < 0 ? -1 : Math.floor(u / Ps); c.lineWidth = .7; c.setLineDash([1.2, 1]); // the ribbons beneath: harmless, dashed
        for (let i = 0; i < 6; i++) { if (kw >= 0 && kw < nW && i % 2 === kw % 2) continue; const p = pos(i, u); c.strokeStyle = lgA(LGT[cols[i]].g, .3); c.beginPath(); c.moveTo(C.x, C.y); c.lineTo(p.x, p.y); c.stroke(); }
        c.setLineDash([]); tpPole(c, C.x, C.y, tt); }, { th: 'verd' }); });
    for (let k = 0; k < nW; k++) T.at(k * Ps, () => { for (let i = k % 2; i < 6; i += 2) { const e = Z.seg(C.x, C.y, C.x, C.y, 1.6, { th: cols[i], warn: w, on: Ps + .04, bang: false, snd: i === k % 2 ? 'swap' : 'none' });
      e.mv = (tt) => { const p = pos(i, k * Ps + tt - w); return { x2: p.x, y2: p.y }; }; Object.assign(e, e.mv(0)); } });
    T.hold(w + on + .3); } });

tpDef({ id: 'titheweigh', ch: 9, th: 'gold', ic: 'band', n: ['The Tithe Scales', 'Die Zehntwaage'],
  ds: ['Numbered sacks drop into the two pans of the tithe scales. When the last one lands, the scales <b>tip</b>, and <b>the heavy side of the box burns</b>: add up the numbers and be on the light side early. The light pan flings its <b>coins</b> after you.',
    'Nummerierte Säcke fallen in die beiden Schalen der Zehntwaage. Landet der letzte, <b>kippt</b> die Waage, und <b>die schwere Seite der Kiste brennt</b>: zähl die Zahlen zusammen und sei früh auf der leichten Seite. Die leichte Schale schleudert dir ihre <b>Münzen</b> nach.'],
  make(T, d, q) { const w = twarn(1), nR = 4, nS = 4, dS = .3 - q * .02, per = nS * dS + w + .3, on = .45, rounds = [];
    for (let r = 0; r < nR; r++) { const sacks = []; let L = 0, Rt = 0;
      for (let s = 0; s < nS; s++) { const side = s < 2 ? (s + r) % 2 : randi(0, 1), wt = randi(1, 5); sacks.push({ side, wt }); if (side) Rt += wt; else L += wt; }
      if (L === Rt) { const z = sacks[nS - 1]; z.wt += z.wt < 5 ? 1 : -1; } L = 0; Rt = 0; for (const z of sacks) { if (z.side) Rt += z.wt; else L += z.wt; }
      rounds.push({ t0: r * per, sacks, heavy: L > Rt ? 0 : 1 }); }
    rounds.forEach((R0) => { const tl = R0.t0 + (nS - 1) * dS;
      T.at(tl, () => Z.band(R0.heavy ? 50 : -2, -2, 52, 104, { th: 'gold', warn: w, on, snd: 'impact', boom: () => { const lx = R0.heavy ? 26 : 74, L2 = lgLead(.4);
        for (const o of [-12, -6, 0, 6, 12]) { const tx = clamp(L2.x + o, R0.heavy ? 3 : 53, R0.heavy ? 47 : 97), ty = clamp(L2.y + rand(-6, 6), 30, 94), g = 14, vy0 = -6, tau = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * g * (ty - 8))) / g;
          S(lx, 8, (tx - lx) / tau, vy0, 1.15, { th: 'gold', sh: 'coin', ay: g }); } lgS('coin'); } })); });
    T.at(0, () => Z.deco(nR * per + .3, (c, e, tt) => { const r = clamp(Math.floor(tt / per), 0, nR - 1), R0 = rounds[r], u = tt - R0.t0, tl = (nS - 1) * dS, inPan = [[], []]; let L = 0, Rt = 0;
      R0.sacks.forEach((s, j) => { const td = j * dS; if (u < td - .25) return; const f = clamp((u - td + .25) / .25, 0, 1); inPan[s.side].push({ wt: s.wt, f }); if (f >= 1) { if (s.side) Rt += s.wt; else L += s.wt; } });
      const lean = clamp((Rt - L) * .025, -.1, .1), tilt = u < tl + .05 ? lean : lerp(lean, R0.heavy ? .36 : -.36, ease(clamp((u - tl - .05) / .4, 0, 1)));
      tpScales(c, tilt, inPan); }, { th: 'gold' }));
    T.hold(nR * per + .4); } });

tpDef({ id: 'dyevats', ch: 9, th: 'verd', ic: 'disc', n: ['The Dye Vats', 'Die Färberbottiche'],
  ds: ['Six dye vats drift about, two of each colour (and each colour has its own sign). The dyer <b>calls a colour</b>, and a moment later <b>those vats boil over</b>, leaving sticky dye behind. Later two colours are called at once.',
    'Sechs Färberbottiche treiben umher, je zwei von jeder Farbe (und jede Farbe hat ihr eigenes Zeichen). Der Färber <b>ruft eine Farbe</b>, und kurz darauf <b>kochen diese Bottiche über</b> und hinterlassen klebrige Farbe. Später werden zwei Farben zugleich gerufen.'],
  make(T, d, q) { const w = twarn(1), dur = 8.4 + q * .4, dc = .82 - q * .07, rr = 11.5, cols = [['blood', '#c0283a'], ['amber', '#e8b020'], ['frost', '#3a6ad8']], V = [];
    for (let i = 0; i < 6; i++) V.push({ c: i % 3, fx: rand(.32, .5) * lgSgn(), fy: rand(.28, .46) * lgSgn(), px: rand(0, TAU), py: rand(0, TAU) });
    const at = (v, t) => ({ x: 50 + 36 * Math.sin(v.fx * t + v.px), y: 52 + 32 * Math.sin(v.fy * t + v.py) }), nC = Math.floor((dur - w - .5) / dc), calls = []; let lc = -1;
    for (let k = 0; k < nC; k++) { let c1; do c1 = randi(0, 2); while (c1 === lc); lc = c1; calls.push(q > .45 && k > nC / 2 && k % 3 === 2 ? [c1, (c1 + 1 + randi(0, 1)) % 3] : [c1]); }
    calls.forEach((cs, k) => T.at(.3 + k * dc, () => { const t0 = .3 + k * dc;
      for (const v of V) if (cs.includes(v.c)) { const e = Z.disc(0, 0, rr, { th: cols[v.c][0], warn: w, on: .4, snd: 'none', boom: () => { const p = at(v, t0 + w); Z.slow({ k: 'disc', x: p.x, y: p.y, r: 7 }, .55, { th: cols[v.c][0], look: 'dye', warn: w, on: 1.2 }); } });
        e.mv = (tt) => at(v, t0 + tt); Object.assign(e, e.mv(0)); }
      lgS('note', 2 + cs[0]); }));
    T.at(0, () => Z.deco(dur + .3, (c, e, tt) => { for (const v of V) { const p = at(v, tt); tpVat(c, p.x, p.y, cols[v.c][1], v.c, tt); }
      const k = clamp(Math.floor((tt - .3) / dc), -1, nC - 1); if (k < 0) return; const cs = calls[k], al = clamp(1 - (tt - .3 - k * dc) / (dc * 1.4), .35, 1); // the dyer's call: a swatch of each colour called, with its sign
      cs.forEach((ci, j) => { const x = 50 + (j - (cs.length - 1) / 2) * 11; c.save(); c.translate(x, 6); c.globalAlpha *= al; c.fillStyle = 'rgba(10,8,6,.7)'; c.fillRect(-5, -3.6, 10, 7.2); c.fillStyle = cols[ci][1]; c.fillRect(-4.2, -2.8, 8.4, 5.6); tpSym(c, ci, 1.6, '#fff6e6'); c.restore(); }); }, { th: 'verd' }));
    T.hold(dur + .3); } });

tpDef({ id: 'sower', ch: 9, th: 'verd', ic: 'shot', sh: 'seed', n: ['The Sower', 'Der Sämann'],
  ds: ['The sower walks along the top and casts seed in <b>broad arcs</b> across your path. Each seed lands on a marked spot and <b>sprouts</b> a moment later; every third handful grows <b>thorns that stay</b>. Step off the line of the cast.',
    'Der Sämann geht oben entlang und wirft Saat in <b>weiten Bögen</b> über deinen Weg. Jedes Korn landet auf einer markierten Stelle und <b>keimt</b> kurz darauf; jede dritte Handvoll treibt <b>Dornen, die bleiben</b>. Tritt aus der Linie des Wurfs.'],
  make(T, d, q) { const w = twarn(1), dtC = .72 - q * .06, nC = 12 + Math.round(q * 2), tl = .5, ph = rand(0, TAU), sx = (t) => 50 + 38 * Math.sin(.6 * t + ph), end = (nC - 1) * dtC + Math.max(w, tl + .55) + 1.8;
    T.every(0, nC, dtC, (i) => { const t0 = i * dtC, x0 = sx(t0), y0 = 6, L = lgLead(.45), thorny = i % 3 === 2, a = Math.atan2(L.y - y0, L.x - x0) + Math.PI / 2, wn = Math.max(w, tl + .55), th = thorny ? 'rust' : 'verd', P = [];
      for (let j = 0; j < 5; j++) { const o = (j - 2) * 9 + rand(-1.2, 1.2), px = clamp(L.x + Math.cos(a) * o + rand(-1.5, 1.5), 4, 96), py = clamp(L.y + Math.sin(a) * o + rand(-1.5, 1.5), 12, 96); P.push([px, py]);
        Z.disc(px, py, 4.2, { th, warn: wn, on: thorny ? 1.7 : .32, snd: j ? 'none' : 'squish' }); }
      Z.deco(wn, (c, e, tt) => { const f = clamp(tt / tl, 0, 1), k = f * (2 - f); P.forEach(([px, py], j) => { c.save(); c.translate(lerp(x0, px, k), lerp(y0, py, k) - Math.sin(Math.PI * f) * 4); TPSH.seed(c, 1, LGT[th], Math.atan2(py - y0, px - x0) + (1 - f) * j * 2); c.restore(); }); }, { th }); // the seed flies to its mark; only the sprout hurts
      lgS('swap'); });
    T.at(0, () => Z.deco(end, (c, e, tt) => tpSower(c, sx(tt), 4.5, tt), { th: 'verd' }));
    T.hold(end); } });

tpDef({ id: 'plough', ch: 9, th: 'rust', ic: 'body', look: 'ox', n: ['The Plough', 'Der Pflug'],
  ds: ['An ox drags a plough across the field, row after row, and the <b>fresh furrow burns</b> behind it for a moment. Its whole way is shown ahead. Cross its row behind the burning furrow, never in front of the ox. At each turn it kicks up clods.',
    'Ein Ochse zieht einen Pflug übers Feld, Reihe um Reihe, und die <b>frische Furche brennt</b> kurz hinter ihm. Sein ganzer Weg ist vorher zu sehen. Kreuz seine Reihe hinter der brennenden Furche, nie vor dem Ochsen. An jeder Wende wirft er Erdklumpen auf.'],
  make(T, d, q) { const w = twarn(1), v = 62 + q * 8, life = 1.1 - q * .1, base = 8 + (((H.y - 8) % 22) + 22) % 22, rows = [0, 1, 2, 3].map((k) => base + k * 22), P = [], turns = []; let dir = Math.random() < .5 ? 1 : -1, len = 0; // one row runs right through you
    if (H.y < 50) rows.reverse();
    const push = (x, y) => { const l = P[P.length - 1]; if (l) len += Math.hypot(x - l[0], y - l[1]); P.push([x, y]); };
    rows.forEach((y, k) => { const xa = dir > 0 ? -8 : 108, xb = dir > 0 ? 108 : -8; if (!k) push(xa, y); push(xb, y);
      if (k < rows.length - 1) { turns.push({ t: w + len / v, x: dir > 0 ? 97 : 3, y, dir }); const y2 = rows[k + 1], cy = (y + y2) / 2, rad = Math.abs(y2 - y) / 2, sg = Math.sign(y2 - y);
        for (let j = 1; j < 10; j++) { const th = j / 10 * Math.PI; push(xb + dir * Math.sin(th) * rad, cy - sg * Math.cos(th) * rad); } push(xb, y2); }
      dir = -dir; });
    const path = tpAlong(P, v), dur = path.dur, fp = []; for (let s = 0; s <= dur * v; s += 1.4) { const p = path(s / v); fp.push({ x: p.x, y: p.y, t: w + s / v }); }
    T.at(0, () => { lgZ('furrow', { th: 'rust', pts: fp, lag: .1, life, w: 2.8, warn: w, on: dur + .1 + life, snd: 'none' }); // the furrow first, so the ox is drawn over it
      Z.body((u) => { const p = path(u), p2 = path(u + .05); return { x: p.x, y: p.y, a: Math.atan2(p2.y - p.y, p2.x - p.x) }; }, 3.4, { th: 'rust', look: 'ox', warn: w, on: dur, snd: 'rumble' }); });
    for (const tn of turns) T.at(tn.t - .55, () => { const a0 = lgAim(tn.x, tn.y, .2); // clods off the turn, the middle one aimed at you
      for (let j = -2; j <= 2; j++) { const a = a0 + j * .2; S(tn.x, tn.y, Math.cos(a) * .4, Math.sin(a) * .4, 1.3, { th: 'rust', sh: 'coal', lgb: B_.launch(.5, 26 + q * 4) }); } lgS('impact'); });
    T.hold(w + dur + life + .3); } });

tpDef({ id: 'silkworms', ch: 9, th: 'silk', ic: 'body', look: 'worm', n: ['Silkworms', 'Seidenraupen'],
  ds: ['Silkworms crawl in from the walls and stop around you to <b>spin cocoons</b>. Each cocoon <b>bursts into a ring of moths</b> that flutter outward; the moths gather round it first. Find the gaps between the rings.',
    'Seidenraupen kriechen von den Wänden herein und halten rund um dich an, um sich <b>einzuspinnen</b>. Jeder Kokon <b>platzt zu einem Ring aus Motten</b>, die nach außen flattern; vorher sammeln sie sich um ihn. Finde die Lücken zwischen den Ringen.'],
  make(T, d, q) { const w = twarn(1), nW = 3, per = 2.6 - q * .2, nV = 3, crawl = 1.9, sp = 20 + q * 4, gath = .85;
    for (let v = 0; v < nV; v++) T.at(v * per, () => { const L = lgLead(.4), sides = [0, 1, 2, 3].sort(() => Math.random() - .5).slice(0, nW), a0 = rand(0, TAU);
      sides.forEach((s, j) => { const ga = a0 + j * TAU / nW, R2 = rand(17, 23), ex = clamp(L.x + Math.cos(ga) * R2, 10, 90), ey = clamp(L.y + Math.sin(ga) * R2, 10, 90), st = tpWallOut(s, s % 2 ? clamp(ey + rand(-15, 15), 10, 90) : clamp(ex + rand(-15, 15), 10, 90), 2);
        const dx = ex - st.x, dy = ey - st.y, D = Math.hypot(dx, dy) || 1, nx = -dy / D, ny = dx / D, wig = rand(2.5, 4), ph = rand(0, TAU);
        Z.body((u) => { const f = clamp(u / crawl, 0, 1), o = Math.sin(f * 9 + ph) * wig * Math.sin(Math.PI * f); return { x: st.x + dx * f + nx * o, y: st.y + dy * f + ny * o }; }, 2.1, { th: 'silk', look: 'worm', n: TP_WN, lag: .09, warn: w, on: crawl, snd: j ? 'none' : 'squish' });
        Z.deco(w + crawl + .3 + gath + .05, (c, e, tt) => { const u = tt - w - crawl; if (u >= 0) tpCocoon(c, ex, ey, clamp(u / .3, 0, 1), tt); }, { th: 'silk' });
        tpLater(w + crawl + .3, () => { const off = rand(0, TAU); for (let i = 0; i < 8; i++) { const a = off + i / 8 * TAU; // the moths gather round the cocoon, then flutter out
          S(ex + Math.cos(a) * 2.6, ey + Math.sin(a) * 2.6, Math.cos(a) * .3, Math.sin(a) * .3, 1.2, { th: 'silk', sh: 'moth', ph: i, lgb: (b) => { if (b.t < gath) return; if (b._ma == null) b._ma = Math.atan2(b.vy, b.vx); const aa = b._ma + .4 * Math.sin((b.t - gath) * 8 + b.ph); b.vx = Math.cos(aa) * sp; b.vy = Math.sin(aa) * sp; } }); }
          if (j === 0) lgS('chirp'); }); }); });
    T.hold((nV - 1) * per + w + crawl + .3 + gath + 1.2); } });

tpDef({ id: 'countsheep', ch: 9, th: 'bone', ic: 'body', look: 'sheep', n: ['Counting Sheep', 'Schäfchen zählen'],
  ds: ['Sheep leap over the fence one after another and <b>land where you are going</b>; every landing is marked. Count them: <b>the tenth is the black sheep</b>, and it charges straight across along a marked lane.',
    'Schafe springen eins nach dem anderen über den Zaun und <b>landen, wo du hinwillst</b>; jede Landung ist markiert. Zähl mit: <b>das zehnte ist das schwarze Schaf</b>, und es stürmt auf einer markierten Bahn quer herüber.'],
  make(T, d, q) { const w = twarn(1), dt = .44 - q * .04, nCnt = 2, per = 9 * dt + 1.6, land = [], dS = .85;
    for (let c2 = 0; c2 < nCnt; c2++) { const tc = c2 * per, fx = c2 % 2 ? 106 : -6;
      for (let i = 0; i < 9; i++) T.at(tc + i * dt, () => { const L = lgLead(.5), lx = clamp(L.x + rand(-4, 4), 6, 94), ly = clamp(L.y + rand(-4, 4), 6, 94);
        land.push({ t: tc + i * dt, c: c2, x0: fx, y0: clamp(ly + rand(-20, 20), 8, 92), x1: lx, y1: ly }); Z.disc(lx, ly, 5.2, { th: 'bone', warn: w, on: .3, snd: 'impact' }); });
      T.at(tc + 9 * dt + .1, () => { const y = clamp(lgLead(.3).y, 8, 92), L2R = Math.random() < .5;
        Z.body(lgLine(L2R ? -8 : 108, y, L2R ? 108 : -8, y, dS), 4.4, { th: 'void', look: 'blacksheep', warn: w, on: dS, snd: 'rumble' }); land.push({ t: tc + 9 * dt + .1, c: c2, blk: true }); }); }
    T.at(0, () => Z.deco((nCnt - 1) * per + 9 * dt + .1 + w + dS + .3, (c, e, tt) => { const c2 = clamp(Math.floor(tt / per), 0, nCnt - 1); tpFence(c, c2 % 2 ? 96 : 4, tt); let n = 0;
      const ga = c.globalAlpha; for (const s of land) { if (s.c === c2 && tt >= s.t + w) n++; if (s.blk) continue; const f = (tt - s.t) / w; if (f < 0 || f > 1.9) continue;
        let x, y, sh; if (f <= 1) { x = lerp(s.x0, s.x1, f); y = lerp(s.y0, s.y1, f) - Math.sin(Math.PI * f) * 12; sh = lerp(s.y0, s.y1, f); } else { const dx = s.x0 < 50 ? 1 : -1; x = s.x1 + dx * (f - 1) * w * 60; y = s.y1; sh = y; c.globalAlpha = ga * clamp(1 - (f - 1) / .9, 0, 1); }
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, sh + 2.4, 3.4, 1.2, 0, 0, TAU); c.fill(); c.save(); c.translate(x, y); if (s.x0 > 50) c.scale(-1, 1); tpSheep(c, 3.6, false, tt * (f <= 1 ? .3 : 1), 0); c.restore(); c.globalAlpha = ga; }
      if (n > 0) { c.fillStyle = 'rgba(10,8,6,.6)'; c.beginPath(); c.arc(50, 6.5, 4.4, 0, TAU); c.fill(); c.fillStyle = n >= 10 ? '#ff5a5a' : '#f4ecdc'; c.font = 'bold 5px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 50, 6.8); } }, { th: 'bone' }));
    T.hold((nCnt - 1) * per + 9 * dt + .1 + w + dS + .3); } });

tpDef({ id: 'waggle', ch: 9, th: 'amber', ic: 'shot', sh: 'bee', n: ['The Waggle Dance', 'Der Schwänzeltanz'],
  ds: ['A bee dances in the box: the straight <b>waggle run points the way</b> the swarm will fly. A moment later a <b>stream of bees</b> pours along that line, right through where you were. Get off the line the dance shows.',
    'Eine Biene tanzt in der Kiste: der gerade <b>Schwänzellauf zeigt die Richtung</b>, in die der Schwarm fliegen wird. Kurz darauf strömt ein <b>Bienenstrom</b> diese Linie entlang, genau durch deinen Platz. Raus aus der Linie, die der Tanz zeigt.'],
  make(T, d, q) { const w = twarn(1), nD = 5 + Math.round(q), Pd = 1.75 - q * .15, vs = 92 + q * 10, Ls = 34, wd = 7.5, dances = [];
    const wag = (f) => { const cy = f * 2, j = Math.floor(cy), g = cy - j; if (g < .4) { const h = g / .4; return [-4 + 8 * h, Math.sin(h * 40) * 1.1]; } const th = (g - .4) / .6 * Math.PI; return [4 * Math.cos(th), (j % 2 ? 1 : -1) * 4 * Math.sin(th)]; };
    for (let k = 0; k < nD; k++) T.at(k * Pd, () => { const L = lgLead(.4); let D = null;
      for (let n = 0; n < 30 && !D; n++) { const p = { x: rand(18, 82), y: rand(18, 82) }, dd = Math.hypot(p.x - L.x, p.y - L.y); if (dd > 22 && dd < 48) D = p; } if (!D) D = { x: L.x < 50 ? 75 : 25, y: L.y < 50 ? 75 : 25 };
      const a = Math.atan2(L.y - D.y, L.x - D.x), ca = Math.cos(a), sa = Math.sin(a), back = tpRay(D.x, D.y, a + Math.PI, -6), E = { x: D.x - ca * back, y: D.y - sa * back }, Lt = back + tpRay(D.x, D.y, a, -6);
      const e = Z.seg(E.x, E.y, E.x, E.y, wd, { th: 'amber', warn: w, on: (Lt + Ls) / vs, bang: false, snd: 'none', boom: () => lgS('rumble', .5) });
      e.mv = (tt) => { const u = Math.max(0, tt - w), s1 = Math.min(Lt, u * vs), s0 = clamp(u * vs - Ls, 0, Lt); return { x1: E.x + ca * s0, y1: E.y + sa * s0, x2: E.x + ca * s1, y2: E.y + sa * s1 }; };
      e.wgeo = { x1: E.x, y1: E.y, x2: E.x + ca * Lt, y2: E.y + sa * Lt }; dances.push({ t: k * Pd, D, a, e }); lgS('chirp'); });
    const end = (nD - 1) * Pd + w + 150 / vs + .3;
    T.at(0, () => Z.deco(end, (c, e, tt) => { for (const s of dances) { const u = tt - s.t;
      if (u >= 0 && u < w) { const f = u / w, p = wag(f), p2 = wag(Math.min(1, f + .01)), ca = Math.cos(s.a), sa = Math.sin(s.a), x = s.D.x + p[0] * ca - p[1] * sa, y = s.D.y + p[0] * sa + p[1] * ca; // the dance
        c.strokeStyle = 'rgba(255,200,90,.35)'; c.lineWidth = .3; c.beginPath(); c.ellipse(s.D.x, s.D.y, 5.5, 4.6, s.a, 0, TAU); c.stroke();
        c.save(); c.translate(x, y); TPSH.bee(c, 2.2, LGT.amber, s.a + Math.atan2(p2[1] - p[1], p2[0] - p[0]), { ph: 1 }); c.restore(); }
      else if (u >= w && s.e.t < s.e.warn + s.e.on) { const g = LG.geo(s.e, s.e.t), L = Math.hypot(g.x2 - g.x1, g.y2 - g.y1), ca = Math.cos(s.a), sa = Math.sin(s.a); // the swarm along its stream
        for (let i = 0; i < 16; i++) { const f = ((i * .618 + tt * .9) % 1), o = Math.sin(i * 2.7 + tt * 9) * wd * .38; c.save(); c.translate(g.x1 + ca * L * f - sa * o, g.y1 + sa * L * f + ca * o); TPSH.bee(c, 1.15, LGT.amber, s.a + Math.sin(tt * 20 + i) * .4, { ph: i }); c.restore(); } } } }, { th: 'amber' }));
    T.hold(end); } });

tpDef({ id: 'stubble', ch: 9, th: 'ember', ic: 'band', n: ['Stubble Burning', 'Stoppelfeuer'],
  ds: ['After the harvest the stubble is burned. Fire is set at the edge and <b>spreads from square to square</b>, and each square glows before it catches. Only the <b>bare earth</b> does not burn: get onto it before the fire reaches you, and wait there while it passes.',
    'Nach der Ernte werden die Stoppeln abgebrannt. Am Rand wird Feuer gelegt, das sich <b>von Feld zu Feld ausbreitet</b>, und jedes Feld glüht, bevor es Feuer fängt. Nur die <b>nackte Erde</b> brennt nicht: stell dich darauf, bevor das Feuer dich erreicht, und warte dort, bis es vorbei ist.'],
  make(T, d, q) { const w = twarn(1), N = 10, cs = 10, spread = 1.7, life = .62 - q * .04, nW = 3, per = w + spread + life + .1;
    for (let k = 0; k < nW; k++) T.at(k * per, () => { const bare = new Set(), put = (i, j) => { if (i >= 0 && i < N && j >= 0 && j < N) bare.add(j * N + i); };
      for (let m = 0; m < 3; m++) { const i = randi(0, N - 2), j = randi(0, N - 2); put(i, j); put(i + 1, j); put(i, j + 1); put(i + 1, j + 1); } // patches of bare earth
      { const hz = Math.random() < .5, n = randi(4, 6), i = randi(0, N - (hz ? n : 1)), j = randi(0, N - (hz ? 1 : n)); for (let m = 0; m < n; m++) put(hz ? i + m : i, hz ? j : j + m); } // a ploughed strip
      for (let m = 0; m < 3; m++) put(randi(0, N - 1), randi(0, N - 1));
      const ign = [], far = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (bare.has(j * N + i) || (i > 0 && i < N - 1 && j > 0 && j < N - 1)) continue; const x = (i + .5) * cs, y = (j + .5) * cs; if (Math.hypot(x - H.x, y - H.y) > 38) far.push([i, j]); }
      if (!far.length) far.push([H.x < 50 ? N - 1 : 0, H.y < 50 ? N - 1 : 0]);
      ign.push(lgPick(far)); if (k > 0) { const a = ign[0], b = far.filter(([i, j]) => Math.abs(i - a[0]) + Math.abs(j - a[1]) > 9); if (b.length) ign.push(lgPick(b)); }
      const dist = new Array(N * N).fill(-1), qu = []; for (const [i, j] of ign) { bare.delete(j * N + i); dist[j * N + i] = 0; qu.push(j * N + i); }
      for (let h = 0; h < qu.length; h++) { const id = qu[h], i = id % N, j = (id - i) / N; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj, n = b * N + a; if (a < 0 || a >= N || b < 0 || b >= N || bare.has(n) || dist[n] >= 0) continue; dist[n] = dist[id] + 1; qu.push(n); } }
      const mx = Math.max(1, ...dist), ds = Math.min(.17 - q * .02, spread / mx), cells = [], bareL = [];
      for (let n = 0; n < N * N; n++) { const i = n % N, j = (n - i) / N, x = (i + .5) * cs, y = (j + .5) * cs; if (bare.has(n)) bareL.push({ x, y }); else if (dist[n] >= 0) cells.push({ x, y, s: cs, d: dist[n] * ds }); }
      lgZ('cells', { th: 'ember', shape: 'sq', cells, cell: life, cs, bare: bareL, ign: ign.map(([i, j]) => ({ x: (i + .5) * cs, y: (j + .5) * cs })), warn: w, on: mx * ds + life, snd: 'fireball', draw: tpDrawField, every: [.3, () => lgS('flame')] }); });
    T.hold(nW * per + .2); } });
function tpDrawField(c, e, tt) { const u0 = tt - e.warn, s = e.cs, h = s / 2, k0 = clamp(tt / .3, 0, 1) * (u0 > e.on ? clamp(1 - (u0 - e.on) / .3, 0, 1) : 1);
  c.globalAlpha *= k0; c.fillStyle = 'rgba(150,128,70,.24)'; c.fillRect(0, 0, 100, 100);
  c.strokeStyle = 'rgba(214,190,116,.28)'; c.lineWidth = .25; c.beginPath(); for (let y = 2.5; y < 100; y += 4.5) for (let x = (y * 7) % 5; x < 100; x += 5) { c.moveTo(x, y); c.lineTo(x + .5, y - 1.3); } c.stroke();
  c.fillStyle = 'rgba(58,40,26,.9)'; for (const b of e.bare) c.fillRect(b.x - h, b.y - h, s, s);
  c.strokeStyle = 'rgba(120,88,56,.6)'; c.lineWidth = .3; c.beginPath(); for (const b of e.bare) for (let i = 1; i < 4; i++) { c.moveTo(b.x - h + .6, b.y - h + i * s / 4); c.lineTo(b.x + h - .6, b.y - h + i * s / 4); } c.stroke();
  const warm = [], fire = []; c.fillStyle = 'rgba(46,42,40,.78)';
  for (const p of e.cells) { const u = u0 - p.d; if (u >= e.cell) c.fillRect(p.x - h, p.y - h, s, s); else if (u >= 0) fire.push(p); else if (tt > e.warn + p.d - 1) warm.push(p); }
  for (const p of warm) { const k = clamp(1 - (e.warn + p.d - tt), 0, 1); c.fillStyle = `rgba(255,${Math.round(150 - 70 * k)},40,${(.12 + .32 * k).toFixed(3)})`; c.fillRect(p.x - h, p.y - h, s, s); }
  c.strokeStyle = 'rgba(255,175,95,.75)'; c.lineWidth = .35; c.setLineDash([1, .9]); c.lineDashOffset = -G.time * 6; c.beginPath(); for (const p of warm) if (tt > e.warn + p.d - .55) c.rect(p.x - h + .5, p.y - h + .5, s - 1, s - 1); c.stroke(); c.setLineDash([]);
  for (const p of fire) { const fl = .8 + .2 * Math.sin(G.time * 31 + p.x * 3 + p.y); c.fillStyle = `rgba(255,${Math.round(110 + 60 * fl)},40,${(.78 * fl).toFixed(3)})`; c.fillRect(p.x - h, p.y - h, s, s);
    c.fillStyle = 'rgba(255,240,190,.8)'; c.beginPath(); c.moveTo(p.x - s * .3, p.y + s * .35); c.quadraticCurveTo(p.x - s * .1, p.y - s * (.1 + .3 * fl), p.x, p.y - s * .42 * fl); c.quadraticCurveTo(p.x + s * .15, p.y - s * .1, p.x + s * .3, p.y + s * .35); c.closePath(); c.fill(); }
  if (u0 < 0) for (const p of e.ign) { c.strokeStyle = `rgba(255,200,120,${(.5 + .4 * Math.sin(G.time * 12)).toFixed(3)})`; c.lineWidth = .6; c.beginPath(); c.arc(p.x, p.y, 3 + 2 * (1 - tt / e.warn), 0, TAU); c.stroke(); c.drawImage(glowSprite('255,150,60', .7), p.x - 4, p.y - 4, 8, 8); } }

tpDef({ id: 'spinwheel', ch: 9, th: 'silk', ic: 'shot', sh: 'tuft', n: ['The Spinning Wheel', 'Das Spinnrad'],
  ds: ['A spinning wheel flings <b>tufts of wool</b> off its rim in curving arms. Again and again it <b>slows, stops and spins the other way</b>; while it turns about, the arms fly straight out. Don\'t touch the wheel.',
    'Ein Spinnrad schleudert <b>Wollflocken</b> in geschwungenen Armen von seinem Rand. Immer wieder <b>wird es langsamer, hält an und dreht sich andersherum</b>; während es umkehrt, fliegen die Arme gerade nach außen. Berühr das Rad nicht.'],
  make(T, d, q) { const w = twarn(1), Om = 2.1 + q * .3, Pr = 2.8 - q * .2, dur = 8.1 + q * .4, m = 3, de = .12 - q * .01, sp = 18 + q * 3, R0 = 9; let C = null;
    for (let i = 0; i < 30 && !C; i++) { const p = { x: rand(30, 70), y: rand(30, 70) }; if (Math.hypot(p.x - H.x, p.y - H.y) > 22) C = p; } if (!C) C = { x: 50, y: 50 };
    const spin = (t) => Om * Pr / Math.PI * Math.sin(Math.PI * Math.max(0, t - w) / Pr), om = (t) => (t < w ? 0 : Om * Math.cos(Math.PI * (t - w) / Pr));
    T.at(0, () => { Z.disc(C.x, C.y, R0 + 2, { th: 'silk', warn: w, on: dur, snd: 'spin' }); // the rim where the tufts are born burns too: no standing right where they appear
      Z.deco(w + dur + .3, (c, e, tt) => { c.save(); c.translate(C.x, C.y); c.strokeStyle = '#7a5030'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, R0, 0, TAU); c.stroke(); c.save(); c.rotate(spin(tt)); c.strokeStyle = '#a07040'; c.lineWidth = .5; c.beginPath();
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.moveTo(0, 0); c.lineTo(Math.cos(a) * (R0 - .6), Math.sin(a) * (R0 - .6)); } c.stroke(); c.fillStyle = '#e8dcc0'; c.beginPath(); c.arc(R0 - .2, 0, .9, 0, TAU); c.fill(); c.restore();
        const o = om(tt), k = Math.abs(o) / Om, sg = o >= 0 ? 1 : -1, ro = R0 + 3.2; c.strokeStyle = `rgba(240,225,190,${(.2 + .6 * k).toFixed(3)})`; c.lineWidth = .5; // which way it turns, fading as it slows
        for (const b of [0, Math.PI]) { const a0 = b - .7 * sg, a1 = b + .7 * sg; c.beginPath(); c.arc(0, 0, ro, Math.min(a0, a1), Math.max(a0, a1)); c.stroke(); const tx = Math.cos(a1) * ro, ty = Math.sin(a1) * ro, da = a1 + sg * Math.PI / 2;
          c.fillStyle = c.strokeStyle; c.beginPath(); c.moveTo(tx + Math.cos(da) * 1.3, ty + Math.sin(da) * 1.3); c.lineTo(tx + Math.cos(da + 2.4) * 1.1, ty + Math.sin(da + 2.4) * 1.1); c.lineTo(tx + Math.cos(da - 2.4) * 1.1, ty + Math.sin(da - 2.4) * 1.1); c.closePath(); c.fill(); }
        c.restore(); }, { th: 'silk' }); });
    const n = Math.floor((dur - .3) / de);
    T.every(w + .1, n, de, (i) => { const t = w + .1 + i * de, s0 = spin(t), o = om(t), sg = o >= 0 ? 1 : -1, tk = Math.abs(o) / Om;
      for (let j = 0; j < m; j++) { const th = s0 + j * TAU / m, a = th + sg * (Math.PI / 2 - .55) * tk; S(C.x + Math.cos(th) * R0, C.y + Math.sin(th) * R0, Math.cos(a) * sp, Math.sin(a) * sp, 1.15, { th: 'silk', sh: 'tuft', ph: i }); }
      if (i % 3 === 0) lgS('tick'); });
    T.hold(w + dur + .3); } });

tpDef({ id: 'fates', ch: 9, th: 'gold', ic: 'beam', n: ['The Spinners of Fate', 'Die Schicksalsspinnerinnen'],
  ds: ['Three spinners at the wall: one <b>draws a thread</b> out toward you, one <b>measures</b> it, one <b>cuts</b> it. The cut end <b>whips round</b> toward your side of the thread; its sweep is shown as soon as the shears close. Get clear of the whip.',
    'Drei Spinnerinnen an der Wand: eine <b>zieht einen Faden</b> auf dich zu, eine <b>misst</b> ihn, eine <b>schneidet</b> ihn. Das abgeschnittene Ende <b>peitscht herum</b>, zu deiner Seite des Fadens; sein Schwung ist zu sehen, sobald die Schere zuschnappt. Bring dich vor der Peitsche in Sicherheit.'],
  make(T, d, q) { const w = twarn(1), nR = 3, per = 2.85 - q * .2, vt = 105 + q * 15, RD = []; let side = tpFarWall();
    for (let r = 0; r < nR; r++) T.at(r * per, () => { if (r) side = (side + lgPick([1, 3])) % 4;
      const P = lgWall(side, side % 2 ? clamp(H.y + rand(-25, 25), 15, 85) : clamp(H.x + rand(-25, 25), 15, 85), 2), a = lgAim(P.x, P.y, .25), ca = Math.cos(a), sa = Math.sin(a), Lt = tpRay(P.x, P.y, a, -3), tg = Lt / vt;
      const pr = clamp((H.x - P.x) * ca + (H.y - P.y) * sa, 0, Lt), sm = clamp(Math.max(pr + 7, Lt - 38), 24, Lt - 16), M = { x: P.x + ca * sm, y: P.y + sa * sm }, Lw = Lt - sm, tCut = w + tg + .35;
      const sg = ((H.x - P.x) * -sa + (H.y - P.y) * ca) >= 0 ? 1 : -1; RD.push({ t: r * per, P, M, a, Lt, tg, tCut, sg });
      const th = Z.seg(P.x, P.y, P.x, P.y, 1.8, { th: 'gold', warn: w, on: tg + .35 + w, snd: 'zap', ox: P.x, oy: P.y });
      th.mv = (tt) => { const s = clamp((tt - w) * vt, 0, Lt); return { x2: P.x + ca * s, y2: P.y + sa * s }; }; th.wgeo = { x2: P.x + ca * Lt, y2: P.y + sa * Lt };
      tpLater(tCut, () => { lgS('sword'); Z.wsweep(M.x, M.y, a, a + sg * 3.05, .14, Lw, { th: 'gold', warn: w, on: .5, snd: 'crack' }); Z.seg(P.x, P.y, M.x, M.y, 1.8, { th: 'gold', warn: w, on: .75, bang: false, snd: 'none' }); }); });
    const end = (nR - 1) * per + w + 1.2 + .35 + w + .9;
    T.at(0, () => Z.deco(end, (c, e, tt) => { for (const s of RD) { const u = tt - s.t; if (u < 0 || u > s.tCut + w + .8) continue; const ca = Math.cos(s.a), sa = Math.sin(s.a), nx = -sa, ny = ca;
      tpSpinner(c, s.P.x - nx * 6, s.P.y - ny * 6, tt, '#5a4a6a'); tpSpinner(c, s.P.x, s.P.y, tt, '#6a5a3a'); tpSpinner(c, s.P.x + nx * 6, s.P.y + ny * 6, tt, '#4a3a2a'); // the three at the wall
      if (u > w + s.tg) { c.strokeStyle = 'rgba(255,230,160,.85)'; c.lineWidth = .35; c.beginPath(); for (let i = -2; i <= 2; i++) { const px = s.M.x + ca * i * 2, py = s.M.y + sa * i * 2, L = i ? 1.1 : 2.2; c.moveTo(px - nx * L, py - ny * L); c.lineTo(px + nx * L, py + ny * L); } c.stroke(); } // the measure
      if (u > s.tCut - .25 && u < s.tCut + .5) { const k = clamp((u - s.tCut + .25) / .25, 0, 1), op = .7 * (1 - k); c.save(); c.translate(s.M.x, s.M.y); c.rotate(s.a); c.strokeStyle = '#e8eef4'; c.lineWidth = .6; // the shears close
        for (const sgn of [-1, 1]) { c.beginPath(); c.moveTo(-5, sgn * op * 3); c.lineTo(3.5, -sgn * op * .6); c.stroke(); } c.fillStyle = '#c8a050'; c.beginPath(); c.arc(-5, -op * 3, .9, 0, TAU); c.arc(-5, op * 3, .9, 0, TAU); c.fill(); c.restore(); } } }, { th: 'gold' }));
    T.hold(end); } });

tpDef({ id: 'threshing', ch: 9, th: 'gold', ic: 'disc', n: ['The Threshing Floor', 'Die Dreschtenne'],
  ds: ['Two threshers take turns stepping up beside you and <b>swinging their flails</b>: each swing sweeps a wide arc and <b>slams down</b> at its end, knocking grain loose in a ring. Step out of the arc, and away from the slam.',
    'Zwei Drescher treten abwechselnd neben dich und <b>schwingen ihre Flegel</b>: jeder Schwung fegt einen weiten Bogen und <b>schlägt</b> an seinem Ende <b>auf</b>, sodass Körner im Ring auffliegen. Raus aus dem Bogen, und weg vom Aufschlag.'],
  make(T, d, q) { const w = twarn(1), nS = 9 + Math.round(q), dS = .9 - q * .06, Lf = 20, span = .38, swing = .32, sp = 22 + q * 4, men = [Object.assign({ a0: 0, a1: 0, t: -9, px: 0, py: 0 }, tpFar(25, 10)), Object.assign({ a0: 0, a1: 0, t: -9, px: 0, py: 0 }, tpFar(25, 10))];
    for (let k = 0; k < nS; k++) T.at(k * dS, () => { const m = men[k % 2], L = lgLead(.4); let P = null; // a thresher steps up beside you
      for (let n = 0; n < 24 && !P; n++) { const a = rand(0, TAU), r = rand(14, 19), p = { x: L.x + Math.cos(a) * r, y: L.y + Math.sin(a) * r }; if (p.x > 6 && p.x < 94 && p.y > 6 && p.y < 94) P = p; } if (!P) P = { x: clamp(L.x + (L.x < 50 ? 16 : -16), 6, 94), y: L.y };
      const b = Math.atan2(L.y - P.y, L.x - P.x), sg = lgSgn(), a0 = b - sg * .98, a1 = b + sg * .98, ex = P.x + Math.cos(a1) * Lf, ey = P.y + Math.sin(a1) * Lf;
      Object.assign(m, { px: m.x, py: m.y, x: P.x, y: P.y, a0, a1, t: k * dS });
      Z.wsweep(P.x, P.y, a0, a1, span, Lf, { th: 'gold', warn: w, on: swing, snd: 'sword' });
      Z.disc(ex, ey, 5.5, { th: 'gold', warn: w + swing, on: .25, snd: 'impact', boom: () => tpBurst(ex, ey, 6, 2.2, .42, sp, { th: 'gold', sh: 'seed' }) }); });
    const end = (nS - 1) * dS + w + swing + .25 + 1;
    T.at(0, () => Z.deco(end, (c, e, tt) => { for (const m of men) { if (m.t < -1) continue; const u = tt - m.t, f = clamp(u / .4, 0, 1), x = lerp(m.px, m.x, ease(f)), y = lerp(m.py, m.y, ease(f));
      const a = u < w ? m.a0 - Math.sign(m.a1 - m.a0) * .5 * clamp((u - .3) / (w - .3), 0, 1) : lerp(m.a0, m.a1, clamp((u - w) / swing, 0, 1)); tpFigure(c, x, y, a, '#6a5038', Lf); } }, { th: 'gold' }));
    T.hold(end); } });

// ================================================================ chapter 10: the Scriptorium (ink, gold, bone and amber: a press, a choir, a library)
// a field of light spots that move together: e.spots(tt) -> [{ x, y, r }], all hot at once; e.draw(c, e, tt, T, hot, k) paints them
TP_KINDS.add('spots');
{ const _hT = LG.hits;
  LG.hits = function (e, tt, x, y, r) { if (e.k !== 'spots') return _hT(e, tt, x, y, r); if (!tpHot(e, tt)) return false; const rr = r * .5;
    const C = e._sc || (e._sc = new Map()); let L = C.get(tt); if (!L) { if (C.size > 8) C.clear(); L = e.spots(tt); C.set(tt, L); } // the same few moments are asked about many times over
    for (const s of L) { const dx = x - s.x, m = s.r + rr; if (dx > m || dx < -m) continue; const dy = y - s.y; if (dx * dx + dy * dy < m * m) return true; }
    return false; }; }
TPD.spots = (c, e, g, T, k, tt, hot) => { c.save(); try { if (hot && tt > e.warn + e.on) c.globalAlpha *= clamp(1 - (tt - e.warn - e.on) / LG.FADE, 0, 1); e.draw(c, e, tt, T, hot, k); } finally { c.restore(); } };
// a row of books stood on end: e.pts = [{ x, y, t }] (t = when the fall reaches it, on the zone's clock); each book burns while it falls (lag .. lag + life after t)
TP_KINDS.add('domino');
{ const _hT = LG.hits; LG.hits = function (e, tt, x, y, r) { return e.k === 'domino' ? tpTrailHit(e, tt, x, y, r * .5) : _hT(e, tt, x, y, r); }; }
const TP_BOOKC = ['#8a2a22', '#2a4a7a', '#2f6a40', '#7a5a22', '#5a2a6a', '#22585a'];
TPD.domino = (c, e, g, T, k, tt) => { const P = e.pts, n = P.length, hw = e.w / 2;
  if (tt < e.warn + .1) { const p = P[0], f = (G.time * 2) % 1; c.strokeStyle = `rgba(255,236,220,${(.7 * (1 - f)).toFixed(3)})`; c.lineWidth = .4; c.beginPath(); c.arc(p.x, p.y, 2 + 5 * f, 0, TAU); c.stroke(); } // the finger that tips the first book
  for (let i = 0, b = 0; i < n; i += e.step, b++) { const p = P[i], q = P[Math.min(n - 1, i + 1)], o = P[Math.max(0, i - 1)], u = tt - p.t, f = clamp((u - e.lag) / e.life, 0, 1), L = .9 + 2.6 * f;
    c.save(); c.translate(p.x, p.y); c.rotate(Math.atan2(q.y - o.y, q.x - o.x));
    c.fillStyle = TP_BOOKC[b % TP_BOOKC.length]; c.fillRect(-.45, -hw, L, hw * 2);
    if (u >= e.lag && u < e.lag + e.life) { c.fillStyle = lgA(T.g, .5); c.fillRect(-.85, -hw - .4, L + .8, hw * 2 + .8); c.fillStyle = T.hot; c.fillRect(L - 1, -hw, .55, hw * 2); }
    else if (u >= e.lag + e.life) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-.45, -hw, L, hw * 2); }
    else { c.fillStyle = 'rgba(255,240,215,.55)'; c.fillRect(-.45, -hw, .3, hw * 2); }
    c.restore(); } };
// the snail's slime: a glossy streak (Z.slow with look 'slime' and a straight shape)
{ const _slT = TPD.slow;
  TPD.slow = (c, e, g, T, k, tt, hot) => { const s = e.s; if (e.look !== 'slime' || s.k !== 'seg') return _slT(c, e, g, T, k, tt, hot);
    const al = hot ? 1 : .2 + .5 * k; c.save(); c.lineCap = 'round'; c.strokeStyle = `rgba(150,220,160,${(.22 * al).toFixed(3)})`; c.lineWidth = s.w; c.beginPath(); c.moveTo(s.x1, s.y1); c.lineTo(s.x2, s.y2); c.stroke();
    c.strokeStyle = `rgba(225,255,230,${(.4 * al).toFixed(3)})`; c.lineWidth = .35; c.stroke(); c.restore(); }; }

// ---------------------------------------------------------------- the chapter's shots and looks
Object.assign(TPSH, {
  // a lead letter: a dark block with its letter cut backwards
  type: (c, r, T, dir, b) => { c.fillStyle = '#3a3634'; c.fillRect(-r, -r, r * 2, r * 2); c.strokeStyle = T.mid; c.lineWidth = r * .16; c.strokeRect(-r, -r, r * 2, r * 2);
    c.scale(-1, 1); c.fillStyle = T.hot; c.font = `bold ${(r * 1.7).toFixed(2)}px Georgia,serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.ch || 'A', 0, r * .12); },
  // a square chant note
  neume: (c, r, T) => { c.fillStyle = T.mid; c.fillRect(-r * .9, -r * .8, r * 1.8, r * 1.6); c.fillStyle = T.hot; c.fillRect(-r * .5, -r * .42, r, r * .84); },
  // a written letter, mirrored when its line runs right to left (b.mir); b.typo is the red stray one
  letter: (c, r, T, dir, b) => { if (b.mir) c.scale(-1, 1); c.fillStyle = b.typo ? '#ff4058' : T.hot; c.font = `bold ${(r * 2.5).toFixed(2)}px Georgia,serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.ch || 'A', 0, r * .12); },
  // a loose page that turns over as it flutters, and its torn halves
  page: (c, r, T, dir, b) => { const ph = b.ph || 0, f = Math.cos(b.t * 5.5 + ph); c.rotate(Math.sin(b.t * 2.2 + ph) * .5); c.scale(Math.max(.18, Math.abs(f)), 1);
    c.fillStyle = f > 0 ? '#f2e8d2' : '#d6caae'; c.fillRect(-r * .8, -r, r * 1.6, r * 2); c.strokeStyle = T.mid; c.lineWidth = .25; c.strokeRect(-r * .8, -r, r * 1.6, r * 2);
    c.strokeStyle = 'rgba(90,60,40,.55)'; c.lineWidth = .18; c.beginPath(); for (let i = 0; i < 5; i++) { const y = -r * .62 + i * r * .31; c.moveTo(-r * .55, y); c.lineTo(r * (i === 4 ? .1 : .55), y); } c.stroke(); },
  half: (c, r, T, dir, b) => { c.rotate(b.t * 4 * (b.ph > 0 ? 1 : -1)); c.fillStyle = '#efe4cc'; c.beginPath(); c.moveTo(-r, -r * .9); c.lineTo(r * .3, -r * .9);
    for (let i = 0; i <= 6; i++) c.lineTo(r * (i % 2 ? .55 : .2), -r * .9 + i * r * .3);
    c.lineTo(-r, r * .9); c.closePath(); c.fill(); c.strokeStyle = T.mid; c.lineWidth = .22; c.stroke(); },
});
Object.assign(TPLK, {
  // a thurible: a pierced brass pot with live coals inside
  censer: (c, r, T, link, u) => { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(.5, .7, r * 1.05, 0, TAU); c.fill();
    c.fillStyle = '#b8862e'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = '#ffe08a'; c.lineWidth = r * .1; c.stroke();
    c.fillStyle = '#4a2e0c'; c.beginPath(); c.arc(0, 0, r * .62, 0, TAU); c.fill(); c.fillStyle = `rgba(255,${130 + Math.round(60 * Math.sin(G.time * 13))},40,.95)`; c.beginPath();
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + u, x = Math.cos(a) * r * .38, y = Math.sin(a) * r * .38; c.moveTo(x + r * .13, y); c.arc(x, y, r * .13, 0, TAU); }
    c.fill(); c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(0, 0, r * .2, 0, TAU); c.fill(); },
  // a knight on horseback, seen from the side as a scribe would draw him in the margin
  knight: (c, r, T, link, u, a) => { c.rotate(-a); if (Math.cos(a) < -.01) c.scale(-1, 1); const b = Math.abs(Math.sin(u * 9)) * r * .16;
    c.strokeStyle = '#3a2a1c'; c.lineWidth = r * .15; c.lineCap = 'round'; c.beginPath();
    for (const [x, ph] of [[-.55, 0], [-.3, 1.6], [.35, 3.1], [.6, 4.7]]) { const s = Math.sin(u * 9 + ph) * r * .28; c.moveTo(x * r, r * .1 - b); c.lineTo(x * r + s, r * .78); }
    c.stroke(); c.fillStyle = '#ece0c4'; c.strokeStyle = '#4a3420'; c.lineWidth = r * .07; c.beginPath(); c.ellipse(0, -b, r * .78, r * .36, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(r * .5, -r * .18 - b); c.lineTo(r * .95, -r * .78 - b); c.lineTo(r * 1.28, -r * .62 - b); c.lineTo(r * .8, -r * .05 - b); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#c0392b'; c.fillRect(-r * .45, -r * .42 - b, r * .72, r * .18);
    c.fillStyle = '#9aa4b0'; c.beginPath(); c.arc(-r * .05, -r * .74 - b, r * .26, 0, TAU); c.fill(); c.fillStyle = '#c8d0d8'; c.beginPath(); c.arc(-r * .05, -r * 1.08 - b, r * .17, 0, TAU); c.fill();
    c.strokeStyle = '#8a5a30'; c.lineWidth = r * .1; c.beginPath(); c.moveTo(-r * .35, -r * .82 - b); c.lineTo(r * 1.75, -r * .55 - b); c.stroke();
    c.fillStyle = T.hot; c.beginPath(); c.moveTo(r * 1.95, -r * .52 - b); c.lineTo(r * 1.6, -r * .7 - b); c.lineTo(r * 1.6, -r * .4 - b); c.closePath(); c.fill(); },
  // a snail with its spiral shell
  snail: (c, r, T, link, u, a) => { c.rotate(-a); if (Math.cos(a) < -.01) c.scale(-1, 1); const s = 1 + .06 * Math.sin(u * 3);
    c.fillStyle = '#b8c4a0'; c.beginPath(); c.ellipse(r * .1, r * .45, r * 1.05 * s, r * .3, 0, 0, TAU); c.fill();
    c.strokeStyle = '#b8c4a0'; c.lineWidth = r * .1; c.beginPath(); c.moveTo(r * .9, r * .3); c.lineTo(r * 1.15, -r * .3); c.moveTo(r * .8, r * .3); c.lineTo(r * .85, -r * .35); c.stroke();
    c.fillStyle = '#2a2420'; c.beginPath(); c.arc(r * 1.15, -r * .32, r * .09, 0, TAU); c.arc(r * .85, -r * .37, r * .09, 0, TAU); c.fill();
    c.fillStyle = '#a0662a'; c.beginPath(); c.arc(-r * .1, -r * .05, r * .62, 0, TAU); c.fill(); c.strokeStyle = '#f0c070'; c.lineWidth = r * .09; c.beginPath();
    for (let i = 0; i <= 24; i++) { const f = i / 24, rr = r * .55 * (1 - f * .85), aa = f * 2.4 * TAU, x = -r * .1 + Math.cos(aa) * rr, y = -r * .05 + Math.sin(aa) * rr; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
    c.stroke(); },
  // the burning point under a reading stone
  focus: (c, r) => { const fl = 1 + .15 * Math.sin(G.time * 40); c.fillStyle = 'rgba(255,240,180,.35)'; c.beginPath(); c.arc(0, 0, r * 1.5 * fl, 0, TAU); c.fill();
    c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(0, 0, r * .75, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,200,90,.8)'; c.lineWidth = .3; c.beginPath();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + G.time * 3; c.moveTo(Math.cos(a) * r * .9, Math.sin(a) * r * .9); c.lineTo(Math.cos(a) * r * 1.6 * fl, Math.sin(a) * r * 1.6 * fl); }
    c.stroke(); },
  // a library trolley piled with books, from above
  trolley: (c, r) => { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-r * .95 + .5, -r * .7 + .7, r * 1.9, r * 1.4);
    c.fillStyle = '#6a4424'; c.fillRect(-r * .95, -r * .7, r * 1.9, r * 1.4); c.strokeStyle = '#d8b070'; c.lineWidth = .3; c.strokeRect(-r * .95, -r * .7, r * 1.9, r * 1.4);
    for (let i = 0; i < 7; i++) { c.fillStyle = TP_BOOKC[i % TP_BOOKC.length]; c.fillRect(-r * .82 + i * r * .24, -r * .55, r * .2, r * 1.1); }
    c.fillStyle = '#222'; c.beginPath(); for (const [x, y] of [[-.8, -.75], [.8, -.75], [-.8, .75], [.8, .75]]) { c.moveTo(x * r + r * .14, y * r); c.arc(x * r, y * r, r * .14, 0, TAU); }
    c.fill(); },
});

// ---------------------------------------------------------------- props (they only draw) and helpers
// a smooth line through the points {x, y} (Catmull-Rom), as corner points kept inside the box
function tpCatmull(P) { const C = [P[0]].concat(P, [P[P.length - 1]]), out = [];
  for (let i = 1; i < C.length - 2; i++) for (let s = 0; s < 1; s += .04) { const p0 = C[i - 1], p1 = C[i], p2 = C[i + 1], p3 = C[i + 2], s2 = s * s, s3 = s2 * s;
    const f = (k) => .5 * (2 * p1[k] + (p2[k] - p0[k]) * s + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * s2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * s3); out.push([clamp(f('x'), 1, 99), clamp(f('y'), 1, 99)]); }
  const L = P[P.length - 1]; out.push([clamp(L.x, 1, 99), clamp(L.y, 1, 99)]); return out; }
// folding the page: its halves (side < 0, side > 0), the crease, a point's mirror image, its side, and where it is on its way over (p 0..1)
const TP_HALF = { x: [[[0, 0], [50, 0], [50, 100], [0, 100]], [[100, 0], [50, 0], [50, 100], [100, 100]]], y: [[[0, 0], [100, 0], [100, 50], [0, 50]], [[0, 100], [100, 100], [100, 50], [0, 50]]],
  d: [[[0, 0], [0, 100], [100, 100]], [[0, 0], [100, 0], [100, 100]]], a: [[[0, 0], [100, 0], [0, 100]], [[100, 100], [100, 0], [0, 100]]] };
const TP_CREASE = { x: [50, 0, 50, 100], y: [0, 50, 100, 50], d: [0, 0, 100, 100], a: [100, 0, 0, 100] };
const tpFoldM = (ax, x, y) => (ax === 'x' ? [100 - x, y] : ax === 'y' ? [x, 100 - y] : ax === 'd' ? [y, x] : [100 - y, 100 - x]);
const tpFoldS = (ax, x, y) => (ax === 'x' ? x - 50 : ax === 'y' ? y - 50 : ax === 'd' ? (x - y) * .7071 : (x + y - 100) * .7071);
const tpFoldP = (ax, x, y, p) => { const m = tpFoldM(ax, x, y), fx = (x + m[0]) / 2, fy = (y + m[1]) / 2, k = Math.cos(Math.PI * p); return [fx + (x - fx) * k, fy + (y - fy) * k]; };
function tpBlot(c, x, y, r, sd) { c.beginPath();
  for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU, rr = r * (.86 + .1 * Math.sin(a * 3 + sd) + .07 * Math.sin(a * 7 + sd * 2)), px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; if (i) c.lineTo(px, py); else c.moveTo(px, py); }
  c.closePath(); for (let j = 0; j < 4; j++) { const a = sd * 3 + j * 1.9, d2 = r * (1.18 + .2 * j), px = x + Math.cos(a) * d2, py = y + Math.sin(a) * d2, pr = r * (.16 - .025 * j); c.moveTo(px + pr, py); c.arc(px, py, pr, 0, TAU); }
  c.fill(); }
// a word circled in ink: the outline of a capsule round the stretch from x0, y0 to x1, y1
function tpCapsule(c, x0, y0, x1, y1, r) { const a = Math.atan2(y1 - y0, x1 - x0); c.beginPath(); c.arc(x1, y1, r, a - Math.PI / 2, a + Math.PI / 2); c.arc(x0, y0, r, a + Math.PI / 2, a + Math.PI * 1.5); c.closePath(); }
// a wheel of candles hanging overhead (turned by a)
function tpCandleWheel(c, x, y, a, nC, Rw, tt) { c.save(); c.translate(x, y);
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2.2; c.beginPath(); c.arc(.8, 1.2, Rw, 0, TAU); c.stroke();
  c.strokeStyle = '#4a3420'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, Rw, 0, TAU); c.stroke(); c.strokeStyle = '#d8a850'; c.lineWidth = .4; c.stroke();
  c.strokeStyle = 'rgba(216,168,80,.6)'; c.lineWidth = .35; c.beginPath(); for (let i = 0; i < 4; i++) { const b = a + i * Math.PI / 4; c.moveTo(Math.cos(b) * Rw, Math.sin(b) * Rw); c.lineTo(-Math.cos(b) * Rw, -Math.sin(b) * Rw); }
  c.stroke(); c.fillStyle = '#d8a850'; c.beginPath(); c.arc(0, 0, 1.8, 0, TAU); c.fill();
  for (let i = 0; i < nC; i++) { const b = a + i * TAU / nC, px = Math.cos(b) * Rw, py = Math.sin(b) * Rw, fl = 1 + .25 * Math.sin(tt * 17 + i * 2);
    c.fillStyle = '#f4ecd8'; c.beginPath(); c.arc(px, py, 1.1, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,190,90,.35)'; c.beginPath(); c.arc(px, py, 2.2 * fl, 0, TAU); c.fill();
    c.fillStyle = '#fff2c0'; c.beginPath(); c.arc(px, py, .6 * fl, 0, TAU); c.fill(); }
  c.restore(); }
// a drawing compass: the needle at x0, y0, the pencil at x1, y1
function tpCompass(c, x0, y0, x1, y1) { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, hx = mx + nx * 6 - 2, hy = my + ny * 6 - 8;
  c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0 + .8, y0 + 1); c.lineTo(hx + .8, hy + 1); c.lineTo(x1 + .8, y1 + 1); c.stroke();
  c.strokeStyle = '#c8ccd4'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, y0); c.lineTo(hx, hy); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = '#6a7080'; c.lineWidth = .3; c.stroke();
  c.fillStyle = '#ffd890'; c.beginPath(); c.arc(hx, hy, 1.4, 0, TAU); c.fill(); c.fillStyle = '#e8eef4'; c.beginPath(); c.arc(x0, y0, .5, 0, TAU); c.fill(); c.fillStyle = '#ffc23d'; c.beginPath(); c.arc(x1, y1, .8, 0, TAU); c.fill(); }
// a reading stone hovering above its burning point px, py, with the cone of light under it
function tpLens(c, px, py) { const lx = px + 7, ly = py - 10;
  c.fillStyle = 'rgba(255,230,160,.08)'; c.beginPath(); c.moveTo(lx - 5.5, ly); c.lineTo(px, py); c.lineTo(lx + 5.5, ly); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(lx + 1, ly + 1.4, 6.2, 0, TAU); c.fill();
  c.fillStyle = 'rgba(200,230,255,.18)'; c.beginPath(); c.arc(lx, ly, 6, 0, TAU); c.fill(); c.strokeStyle = '#c8a050'; c.lineWidth = .8; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .35; c.beginPath(); c.arc(lx - 1.2, ly - 1.4, 3.6, 3.6, 4.6); c.stroke(); }
// a rabbit in the margin with its spear (wind 0..1 while it winds up), facing angle a
function tpRabbit(c, x, y, a, wind) { c.save(); c.translate(x, y); c.rotate(a);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(.4, .5, 2.4, 1.8, 0, 0, TAU); c.fill();
  c.fillStyle = '#f2ece0'; c.beginPath(); c.ellipse(-.4, 0, 2.1, 1.6, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(1.4, 0, 1.1, 0, TAU); c.fill();
  c.strokeStyle = '#f2ece0'; c.lineWidth = .7; c.lineCap = 'round'; c.beginPath(); c.moveTo(1.2, -.5); c.lineTo(-.6, -2.4); c.moveTo(1.2, .5); c.lineTo(-.6, 2.4); c.stroke();
  c.strokeStyle = 'rgba(255,150,170,.8)'; c.lineWidth = .3; c.beginPath(); c.moveTo(1, -.6); c.lineTo(-.3, -2); c.moveTo(1, .6); c.lineTo(-.3, 2); c.stroke();
  c.fillStyle = '#2a2018'; c.beginPath(); c.arc(1.9, -.4, .2, 0, TAU); c.fill();
  const sb = -wind * 1.6; c.strokeStyle = '#8a5a30'; c.lineWidth = .35; c.beginPath(); c.moveTo(-2 + sb, 1.2); c.lineTo(3.4 + sb, 1.2); c.stroke();
  c.fillStyle = '#d8dce4'; c.beginPath(); c.moveTo(4.2 + sb, 1.2); c.lineTo(3.3 + sb, .75); c.lineTo(3.3 + sb, 1.65); c.closePath(); c.fill(); c.restore(); }
// the rose window's light on the floor: m = { x, y, a, s } (where its centre falls, its turn and its size)
function tpRoseDraw(c, m, base, nSp, hot, k) { const glass = ['255,90,150', '90,150,255', '255,200,80'];
  for (let i = 0; i < nSp; i++) { const a0 = m.a + i * TAU / nSp; c.fillStyle = `rgba(${glass[i % 3]},${(hot ? .07 : .045 * k).toFixed(3)})`; c.beginPath(); c.moveTo(m.x, m.y); c.arc(m.x, m.y, 57 * m.s, a0, a0 + TAU / nSp); c.closePath(); c.fill(); }
  const path = (g) => { c.beginPath(); for (const b of base) { const a = m.a + b.a, rr = b.p * m.s, x = m.x + Math.cos(a) * rr, y = m.y + Math.sin(a) * rr; c.moveTo(x + b.r * g, y); c.arc(x, y, b.r * g, 0, TAU); } };
  if (hot) { path(1.7); c.fillStyle = 'rgba(255,170,60,.18)'; c.fill(); path(1); c.fillStyle = 'rgba(255,200,110,.95)'; c.fill(); path(.45); c.fillStyle = '#fff6dc'; c.fill(); }
  else { path(1); c.fillStyle = `rgba(255,160,60,${(.06 + .22 * k).toFixed(3)})`; c.fill(); c.strokeStyle = `rgba(255,205,130,${(.35 + .5 * k).toFixed(3)})`; c.lineWidth = .3; c.setLineDash([.6, .5]); c.stroke(); c.setLineDash([]); } }

// ---------------------------------------------------------------- the attacks
tpDef({ id: 'movabletype', ch: 10, th: 'ink', ic: 'shot', sh: 'type', n: ['Movable Type', 'Bewegliche Lettern'],
  ds: ['Your <b>reflection</b> stands on the facing page. The compositor sets a <b>line of lead letters</b> along the top of one page and lets it <b>fall</b>; only the <b>word space</b> lets you through. Steer yourself through the spaces on your page and your reflection through those on its page. When both pages fall at once, find the space that lines up for both of you.',
    'Dein <b>Spiegelbild</b> steht auf der gegenüberliegenden Seite. Der Setzer setzt oben auf einer Seite eine <b>Zeile aus Bleilettern</b> und lässt sie <b>fallen</b>; nur der <b>Wortabstand</b> lässt dich durch. Lenk dich durch die Lücken auf deiner Seite und dein Spiegelbild durch die auf seiner. Fallen beide Seiten zugleich, such die Lücke, die für euch beide passt.'],
  make(T, d, q) { const w = twarn(1), K = R.speedK || 1, nL = 7 + Math.round(q), dt = 1.1 - q * .08, vf = 20 + q * 3, sl = 6.25, fall = 104 / (vf * K), end = (nL - 1) * dt + w + fall + .2, side0 = H.x < 50 ? 1 : 0;
    const text = 'SILENTSOULSPRAYERVIGILPSALMMERCYERRATAGRACECODEX'; let ci = randi(0, text.length - 1);
    const slotOf = (pg) => { const x = (H.x < 50 ? 0 : 1) === pg ? H.x : 100 - H.x; return clamp(Math.floor((x - (pg ? 50 : 0)) / sl), 0, 7); };
    const away = (cur, wd) => { const c2 = []; for (let g = 0; g <= 8 - wd; g++) if ((cur < g || cur > g + wd - 1) && Math.abs(g + (wd - 1) / 2 - cur) < 4.1) c2.push(g); return lgPick(c2.length ? c2 : [cur > 3 ? 0 : 8 - wd]); }; // the space is never where you are
    const line = (pg, gaps) => { const x0 = pg ? 50 : 0;
      for (let s = 0; s < 8; s++) { if (gaps.includes(s)) continue; const x = x0 + sl * (s + .5), y = 3;
        if (Math.hypot(x - H.x, y - H.y) < 6 || Math.hypot(x - (100 - H.x), y - H.y) < 6) continue; // never on the Soul or its reflection
        S(x, y, 0, .3, 1.3, { th: 'ink', sh: 'type', ch: text[ci++ % text.length], lgb: B_.launch(w, vf) }); } };
    T.at(0, () => Z.ghost('x', { warn: w, on: end - w, th: 'ink' }));
    for (let i = 0; i < nL; i++) T.at(i * dt, () => {
      if (i % 3 === 2) { const g = away(slotOf(0), 3), A = [g, g + 1, g + 2], M = A.map((s) => 7 - s), near = (S1, S2) => S1.some((s) => S2.some((t) => Math.abs(s - t) < 2)); let dA = [], dB = []; // both pages: the space on the left is mirrored on the right, the narrower spaces are not
        for (let k = 0; k < 60; k++) { const h = randi(0, 6), h2 = randi(0, 6), a2 = [h, h + 1], b2 = [h2, h2 + 1]; if (near(a2, A) || near(b2, M)) continue;
          if (a2.some((s) => M.concat(b2).includes(7 - s)) || b2.some((s) => A.concat(a2).includes(7 - s))) continue; dA = a2; dB = b2; break; }
        line(0, A.concat(dA)); line(1, M.concat(dB)); lgS('card'); }
      else { const pg = (side0 + i) % 2, g = away(slotOf(pg), 2); line(pg, [g, g + 1]); lgS('tick'); } });
    T.at(0, () => Z.deco(end, (c) => { c.strokeStyle = 'rgba(255,225,200,.22)'; c.lineWidth = .6; c.beginPath(); c.moveTo(50, 0); c.lineTo(50, 100); c.stroke(); // the gutter between the pages, and the composing stick along the top
      c.fillStyle = 'rgba(40,26,18,.4)'; c.fillRect(-2, 0, 104, 5.6); c.strokeStyle = 'rgba(255,170,130,.4)'; c.lineWidth = .3; c.beginPath(); c.moveTo(-2, 5.6); c.lineTo(102, 5.6); c.stroke(); }, { th: 'ink' }));
    T.hold(end); } });

tpDef({ id: 'rosary', ch: 10, th: 'rose', ic: 'ring', sh: 'bead', n: ['The Rosary', 'Der Rosenkranz'],
  ds: ['A rosary lays itself <b>around you</b> and <b>draws tight</b> as it turns. The beads are strung in <b>tens</b>, each led by a <b>large bead</b>: only the <b>bare chain</b> between them lets you slip out. Get out in time, then stand in line with a stretch of chain: the string <b>snaps</b> and every bead flies outward.',
    'Ein Rosenkranz legt sich <b>um dich</b> und <b>zieht sich zu</b>, während er sich dreht. Die Perlen sind zu <b>zehnt</b> aufgefädelt, jede Zehnergruppe angeführt von einer <b>großen Perle</b>: nur die <b>blanke Kette</b> dazwischen lässt dich hinaus. Komm rechtzeitig raus und stell dich dann in Linie mit einem Kettenstück: die Schnur <b>reißt</b>, und alle Perlen fliegen nach außen.'],
  make(T, d, q) { const w = twarn(1), nC = 2, nD = 4, R0 = 38, rMin = 2.4, close = 2.7 - q * .2, spOut = 16 + q * 3, per = w + close + 1.05, sec = TAU / nD, dec = sec * .52, lead = .13;
    for (let k = 0; k < nC; k++) T.at(k * per, () => { const C = { x: clamp(H.x, 8, 92), y: clamp(H.y, 8, 92) }, a0 = rand(0, TAU), wv = (k % 2 ? -1 : 1) * (.42 + q * .14);
      const geo = (u) => { const f = clamp((u - w) / close, 0, 1); return { r: R0 - (R0 - rMin) * f * f, a: a0 + wv * u, f }; };
      const bead = (ang, big) => S(C.x + Math.cos(a0 + ang) * R0, C.y + Math.sin(a0 + ang) * R0, 0, 0, big ? 1.7 : 1.1, { th: big ? 'gold' : 'rose', sh: 'bead', lgb: (b, h, K) => { if (b._f) return; const g = geo(b.t + h), a = g.a + ang; // it moves by velocity, so whoever reads the shots sees the ring close
        if (g.f >= 1) { b._f = true; b.vx = Math.cos(a) * spOut; b.vy = Math.sin(a) * spOut; return; } b.vx = (C.x + Math.cos(a) * g.r - b.x) / (h * K); b.vy = (C.y + Math.sin(a) * g.r - b.y) / (h * K); } });
      for (let j = 0; j < nD; j++) { bead(j * sec, true); for (let i = 0; i < 10; i++) bead(j * sec + lead + dec * i / 9, false); }
      Z.deco(w + close, (c, e, tt) => { const g = geo(tt); c.lineWidth = .3; // the string through each ten, the chain between
        for (let j = 0; j < nD; j++) { const s0 = g.a + j * sec; c.strokeStyle = 'rgba(255,160,200,.5)'; c.beginPath(); c.arc(C.x, C.y, g.r, s0, s0 + lead + dec); c.stroke();
          c.strokeStyle = 'rgba(255,220,130,.6)'; c.setLineDash([.5, .7]); c.beginPath(); c.arc(C.x, C.y, g.r, s0 + lead + dec, s0 + sec); c.stroke(); c.setLineDash([]); }
        c.fillStyle = 'rgba(255,220,130,.6)'; c.beginPath(); c.arc(C.x, C.y, .7, 0, TAU); c.fill(); }, { th: 'rose' });
      lgS('chirp'); });
    for (let k = 0; k < nC; k++) T.at(k * per + w + close, () => { lgS('burst'); G.shake = Math.max(G.shake, .25); });
    T.hold((nC - 1) * per + w + close + 1.6); } });

tpDef({ id: 'inkblot', ch: 10, th: 'ink', ic: 'disc', n: ['The Inkblot', 'Der Tintenklecks'],
  ds: ['Ink <b>splashes onto one half</b> of the page, each blot marked first. Then the page <b>folds</b> along the marked crease and <b>presses the blots onto the other half</b>, mirrored, while the first ones print again. Stand where neither a blot nor its mirror image will land; the crease changes every time.',
    'Tinte <b>spritzt auf eine Hälfte</b> der Seite, jeder Klecks vorher markiert. Dann <b>faltet sich</b> die Seite entlang der markierten Falz und <b>drückt die Kleckse gespiegelt auf die andere Hälfte</b>, während die ersten noch einmal drucken. Stell dich dorthin, wo weder ein Klecks noch sein Spiegelbild landet; die Falz wechselt jedes Mal.'],
  make(T, d, q) { const w = twarn(1), nF = 3 + (q > .5 ? 1 : 0), per = 2 * w, nB = 4 + Math.round(q * 2), axes = ['x', 'y', 'd', 'a'].sort(() => Math.random() - .5), end = (nF - 1) * per + 2 * w + 1.3, F = [];
    for (let k = 0; k < nF; k++) T.at(k * per, () => { const ax = axes[k % 4], L = lgLead(.5), sL = tpFoldS(ax, L.x, L.y), s = Math.random() < .5 ? -1 : 1, B = [];
      if (Math.abs(sL) > 4) { const tg = sL * s > 0 ? [L.x, L.y] : tpFoldM(ax, L.x, L.y); B.push({ x: clamp(tg[0], 4, 96), y: clamp(tg[1], 4, 96), r: rand(6, 7.5) }); } // one blot on you, or on the spot that will print onto you
      for (let i = 0; i < 80 && B.length < nB; i++) { const x = rand(6, 94), y = rand(6, 94), r = rand(4.5, 7.5); if (tpFoldS(ax, x, y) * s < r * .7) continue; if (B.some((b) => Math.hypot(b.x - x, b.y - y) < b.r + r + 2.5)) continue; B.push({ x, y, r }); }
      F.push({ ax, s, B, t0: k * per, sd: rand(0, 9) });
      B.forEach((b, i) => Z.disc(b.x, b.y, b.r, { th: 'ink', warn: w, on: .3, snd: i ? 'none' : 'squish' })); lgS('swap'); });
    for (let k = 0; k < nF; k++) T.at(k * per + w, () => { const f = F[k]; if (!f) return;
      f.B.forEach((b, i) => { const m = tpFoldM(f.ax, b.x, b.y); Z.disc(m[0], m[1], b.r, { th: 'ink', warn: w, on: .35, snd: i ? 'none' : 'impact' }); Z.disc(b.x, b.y, b.r, { th: 'ink', warn: w, on: .35, snd: 'none' }); }); });
    T.at(0, () => Z.deco(end, (c, e, tt) => { for (const f of F) { const u = tt - f.t0; if (u < 0 || u > 2 * w + 1.3) continue; const fade = clamp((2 * w + 1.3 - u) / .5, 0, 1), cr = TP_CREASE[f.ax];
        if (u > w * .3 && u < 2 * w + .3) { c.strokeStyle = `rgba(255,220,190,${(.25 + .4 * clamp((u - w * .3) / w, 0, 1)).toFixed(3)})`; c.lineWidth = .45; c.setLineDash([1.6, 1.2]); c.lineDashOffset = -G.time * 5; c.beginPath(); c.moveTo(cr[0], cr[1]); c.lineTo(cr[2], cr[3]); c.stroke(); c.setLineDash([]); } // the crease
        if (u > w) { c.fillStyle = `rgba(14,8,10,${(.6 * fade).toFixed(3)})`; for (const b of f.B) tpBlot(c, b.x, b.y, b.r, f.sd + b.x); } // the stains: harmless once they have landed
        if (u > 2 * w) { c.fillStyle = `rgba(14,8,10,${(.5 * fade).toFixed(3)})`; for (const b of f.B) { const m = tpFoldM(f.ax, b.x, b.y); tpBlot(c, m[0], m[1], b.r, f.sd + b.x); } }
        if (u > w && u < 2 * w + .45) { const p = u < 2 * w ? ease((u - w) / w) : 1 - (u - 2 * w) / .45, P = TP_HALF[f.ax][f.s > 0 ? 1 : 0], fk = Math.abs(Math.cos(Math.PI * p)); // the folding half
          c.fillStyle = 'rgba(236,226,206,.1)'; c.strokeStyle = 'rgba(255,240,220,.4)'; c.lineWidth = .35; c.beginPath(); P.forEach(([x, y], i) => { const q2 = tpFoldP(f.ax, x, y, p); if (i) c.lineTo(q2[0], q2[1]); else c.moveTo(q2[0], q2[1]); }); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = `rgba(14,8,10,${(.45 * fk).toFixed(3)})`; for (const b of f.B) { const q2 = tpFoldP(f.ax, b.x, b.y, p); tpBlot(c, q2[0], q2[1], b.r * Math.max(.25, fk), f.sd + b.x); } } } }, { th: 'ink' }));
    T.hold(end); } });

tpDef({ id: 'thurible', ch: 10, th: 'bone', ic: 'ring', look: 'censer', n: ['The Thurible', 'Das Weihrauchfass'],
  ds: ['A censer <b>swings</b> on its long chain along the arc it shows first: keep out of its way. At each end of the swing it breathes out a <b>ring of incense</b> that spreads across the whole box; slip through one of the <b>gaps</b> in the smoke. The gaps of the next ring open a little to either side of the one you took.',
    'Ein Weihrauchfass <b>schwingt</b> an seiner langen Kette auf dem Bogen, den es vorher zeigt: geh ihm aus dem Weg. An jedem Ende des Schwungs stößt es einen <b>Weihrauchring</b> aus, der sich über die ganze Kiste ausbreitet; schlüpf durch eine der <b>Lücken</b> im Rauch. Die Lücken des nächsten Rings öffnen sich ein Stück links und rechts von der, die du genommen hast.'],
  make(T, d, q) { const w = twarn(1), half = 1.12 - q * .08, A = .74, L = 70, py = -12, nR = 5 + Math.round(q), sg = lgSgn(), dur = half * (nR + .2) + .3, end = w + half * (nR - .5) + 2.6;
    const pos = (u) => { const a = sg * A * Math.sin(Math.PI * u / half); return { x: 50 + L * Math.sin(a), y: py + L * Math.cos(a) }; };
    T.at(0, () => Z.body(pos, 3.6, { th: 'gold', look: 'censer', warn: w, on: dur, snd: 'none' }));
    let prev = null; // where the last ring's gaps were: each new ring opens two gaps either side of the one you are making for
    for (let k = 0; k < nR; k++) { const u = half * (k + .5); T.at(u, () => { const p = pos(u), L2 = lgLead(.6), gw = .62 - q * .05, dl = (g) => Math.hypot(g.x - L2.x, g.y - L2.y);
      const tg = prev ? prev.reduce((b, g) => (dl(g) < dl(b) ? g : b)) : L2, a = Math.atan2(tg.y - p.y, tg.x - p.x), d = Math.max(12, Math.hypot(tg.x - p.x, tg.y - p.y)), off = rand(.42, .72);
      const G = [a + off, a - off].map((b) => ({ a: b, x: p.x + Math.cos(b) * d, y: p.y + Math.sin(b) * d })), inb = G.filter((g) => g.x > 6 && g.x < 94 && g.y > 6 && g.y < 94); prev = inb.length ? inb : G;
      Z.ring(p.x, p.y, 3, 78, 2.6, { th: 'bone', warn: w, on: 2.5, gaps: G.map((g) => [g.a, gw]), snd: k % 2 ? 'none' : 'burst' }); }); }
    T.at(0, () => Z.deco(end, (c, e, tt) => { const u = clamp(tt - w, 0, dur), p = pos(u); c.strokeStyle = 'rgba(220,190,120,.55)'; c.lineWidth = .35; c.setLineDash([.7, .5]); c.beginPath(); c.moveTo(50, py); c.lineTo(p.x, p.y); c.stroke(); c.setLineDash([]); // the chain, and a wisp of smoke behind the censer
      c.fillStyle = 'rgba(235,230,220,.12)'; for (let i = 1; i < 7; i++) { const q2 = pos(Math.max(0, u - i * .09)); c.beginPath(); c.arc(q2.x + Math.sin(tt * 3 + i) * .6, q2.y - i * .5, 1.2 + i * .5, 0, TAU); c.fill(); } }, { th: 'bone' }));
    T.hold(end); } });

tpDef({ id: 'plainchant', ch: 10, th: 'ink', ic: 'shot', sh: 'neume', n: ['Plainchant', 'Der Choral'],
  ds: ['Two voices sing <b>a fifth apart</b>: two lines of square notes scroll in from the right, rising and falling together, with a <b>lane</b> between them. Where both voices <b>take a breath</b> the lines open; cross there, or the melody will catch you. The little guide notes at the right edge show where the voices come in.',
    'Zwei Stimmen singen <b>im Quintabstand</b>: zwei Reihen eckiger Noten ziehen von rechts herein, steigen und fallen gemeinsam, mit einer <b>Gasse</b> dazwischen. Wo beide Stimmen <b>Atem holen</b>, öffnen sich die Reihen; kreuze dort, sonst erwischt dich die Melodie. Die kleinen Weisernoten am rechten Rand zeigen, wo die Stimmen einsetzen.'],
  make(T, d, q) { const w = twarn(1), K = R.speedK || 1, v = 16 + q * 3, dx = 3.2, dtc = dx / (v * K), nCol = Math.round((4.4 + q * .6) / dtc), gap = 20, br = 13, bw = 5, ih = Math.max(0, Math.round((104 - H.x) / dx));
    let ph = 0, f1 = .08, f2 = .17, best = 1e9;
    const Y = (i, p = ph, a = f1, b = f2) => clamp(60 + 21 * Math.sin(a * i + p) + 8 * Math.sin(b * i + p * 2), 31, 89);
    for (let k = 0; k < 40; k++) { const p = rand(0, TAU), a = rand(.065, .095), b = rand(.14, .2), y = Y(ih, p, a, b), dd = Math.min(Math.abs(y - H.y), Math.abs(y - gap - H.y)); if (dd < best) { best = dd; ph = p; f1 = a; f2 = b; } } // a voice comes in right where you stand
    const bo = ((Math.floor(br / 2) - ih) % br + br) % br, breath = (i) => (i + bo) % br >= br - bw, end = w + nCol * dtc + 108 / (v * K);
    T.every(w, nCol, dtc, (i) => { if (breath(i)) return; const y = Y(i); S(104, y, -v, 0, 1.45, { th: 'ink', sh: 'neume' }); S(104, y - gap, -v, 0, 1.45, { th: 'ink', sh: 'neume' }); if ((i + bo) % br === 0) lgS('note'); });
    T.at(0, () => Z.deco(end, (c, e, tt) => { c.strokeStyle = 'rgba(255,90,58,.2)'; c.lineWidth = .35; c.beginPath(); for (const y of [22, 40, 58, 76]) { c.moveTo(0, y); c.lineTo(100, y); } c.stroke(); // the four-line staff, and the guide notes where the voices come in
      if (tt < w + .25) { const k = clamp(tt / w, 0, 1), y = Y(0); c.strokeStyle = `rgba(255,236,220,${(.4 + .5 * k).toFixed(3)})`; c.lineWidth = .55; for (const yy of [y, y - gap]) { c.beginPath(); c.moveTo(94.5, yy); c.lineTo(96, yy + 1.3); c.lineTo(97.6, yy - 1.6); c.lineTo(98.2, yy - 4); c.stroke(); } } }, { th: 'ink' }));
    T.hold(end); } });

tpDef({ id: 'antiphon', ch: 10, th: 'ink', ic: 'band', n: ['Antiphon', 'Der Wechselgesang'],
  ds: ['The cantor <b>sings a phrase</b>: pale numbered marks appear one after another wherever you are, and they do not hurt. Then the choir <b>answers</b>: the same marks strike in the same order, <b>twice as fast</b>. While the choir answers, the cantor may already be singing the next phrase.',
    'Der Kantor <b>singt eine Phrase</b>: blasse, nummerierte Zeichen erscheinen nacheinander, wo du gerade bist, und sie tun nichts. Dann <b>antwortet</b> der Chor: dieselben Zeichen schlagen in derselben Reihenfolge zu, <b>doppelt so schnell</b>. Während der Chor antwortet, singt der Kantor vielleicht schon die nächste Phrase.'],
  make(T, d, q) { const w = twarn(1), nR = 2 + (q > .6 ? 1 : 0), n = 5 + Math.round(q), dc = .42, dr = .23, per = n * dc + .25, calls = [], end = (nR - 1) * per + n * dc + (n - 1) * dr + w + .7;
    for (let r = 0; r < nR; r++) { const ph = [], tr = r * per + n * dc; calls.push(ph);
      for (let j = 0; j < n; j++) T.at(r * per + j * dc, () => { const L = lgLead(.25), kd = j % 3 === 2 ? (Math.random() < .5 ? 'row' : 'col') : 'disc'; ph.push({ kd, x: L.x, y: L.y, t: r * per + j * dc, te: tr + j * dr, j }); lgS('note'); });
      for (let j = 0; j < n; j++) T.at(tr + j * dr, () => { const s = ph[j]; if (!s) return; const o = { th: 'ink', warn: w, on: .28, snd: j % 2 ? 'none' : 'impact' };
        if (s.kd === 'row') Z.row(s.y, 9, o); else if (s.kd === 'col') Z.col(s.x, 9, o); else Z.disc(s.x, s.y, 7.5, o); }); }
    T.at(0, () => Z.deco(end, (c, e, tt) => { c.font = 'bold 3.6px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (const ph of calls) for (const s of ph) { const u = tt - s.t; if (u < 0 || tt > s.te + .15) continue; const a = Math.min(1, u / .15) * (tt > s.te ? 1 - (tt - s.te) / .15 : 1), pop = 1 + .6 * Math.max(0, 1 - u / .25); // the cantor's marks fade as the choir's warnings take over
        c.strokeStyle = `rgba(190,220,255,${(.65 * a).toFixed(3)})`; c.fillStyle = `rgba(190,220,255,${(.08 * a).toFixed(3)})`; c.lineWidth = .4 * pop; c.beginPath();
        if (s.kd === 'row') c.rect(-2, s.y - 4.5, 104, 9); else if (s.kd === 'col') c.rect(s.x - 4.5, -2, 9, 104); else c.arc(s.x, s.y, 7.5, 0, TAU);
        c.fill(); c.stroke(); c.fillStyle = `rgba(225,238,255,${(.95 * a).toFixed(3)})`; c.fillText(String(s.j + 1), s.kd === 'row' ? clamp(s.x, 6, 94) : s.x, s.kd === 'col' ? clamp(s.y, 6, 94) : s.y); } }, { th: 'ink' }));
    T.hold(end); } });

tpDef({ id: 'bookworms', ch: 10, th: 'ink', ic: 'body', look: 'worm', n: ['Bookworms', 'Bücherwürmer'],
  ds: ['The whole page is about to burn: only the <b>tunnels</b> that bookworms bore through it will be spared. Each worm\'s way is shown before it starts to dig. Slip into a tunnel <b>behind</b> a worm, never in front of its head. Each round the holes close and new worms dig.',
    'Gleich brennt die ganze Seite: nur die <b>Gänge</b>, die Bücherwürmer hindurchbohren, bleiben verschont. Der Weg jedes Wurms ist zu sehen, bevor er gräbt. Schlüpf <b>hinter</b> einem Wurm in einen Gang, nie vor seinen Kopf. Jede Runde schließen sich die Löcher und neue Würmer graben.'],
  make(T, d, q) { const w = twarn(1), nR = 3, nW = 3, crawl = 1.5 - q * .12, on = .45, per = w + crawl + .3 + on + .12;
    for (let r = 0; r < nR; r++) T.at(r * per, () => { const holes = [], P0 = { x: H.x, y: H.y };
      for (let k = 0; k < nW; k++) { let pts = null;
        for (let tr = 0; tr < 30 && !pts; tr++) { const s = randi(0, 3), st = tpWallOut(s, rand(12, 88), 1), a = tpIn(s) + rand(-.6, .6), Ln = rand(48, 78), amp = rand(3, 7), f = rand(.09, .16), ph = rand(0, TAU), P = [];
          for (let d2 = 0; d2 <= Ln; d2 += 2.2) { const o = Math.sin(d2 * f + ph) * amp * Math.min(1, d2 / 10); P.push({ x: clamp(st.x + Math.cos(a) * d2 - Math.sin(a) * o, 2, 98), y: clamp(st.y + Math.sin(a) * d2 + Math.cos(a) * o, 2, 98) }); }
          let dm = 1e9; for (const p of P) dm = Math.min(dm, Math.hypot(p.x - P0.x, p.y - P0.y));
          if (k === 0 ? dm > 9 && dm < 24 : dm > 8) pts = P; } // the first tunnel passes near you, none through you
        if (!pts) continue; const n = pts.length;
        pts.forEach((p, i) => holes.push({ k: 'disc', x: p.x, y: p.y, r: 3.5, t: w + crawl * i / (n - 1) }));
        Z.body((u) => { const fi = clamp(u / crawl, 0, 1) * (n - 1), i0 = Math.floor(fi), i1 = Math.min(n - 1, i0 + 1), fr = fi - i0; return { x: lerp(pts[i0].x, pts[i1].x, fr), y: lerp(pts[i0].y, pts[i1].y, fr) }; }, 2, { th: 'ink', look: 'worm', n: TP_WN, lag: .08, warn: w, on: crawl, snd: k ? 'none' : 'squish' }); }
      Z.inv((tt) => holes.filter((h) => h.t <= tt), { th: 'ink', warn: w + crawl + .3, on, snd: 'burst', notrack: true }); });
    T.hold(nR * per + .2); } });

tpDef({ id: 'marginalia', ch: 10, th: 'bone', ic: 'body', look: 'knight', n: ['Marginalia', 'Randzeichnungen'],
  ds: ['The margins come alive. A <b>knight</b> gallops round the frame of the page along the way it shows first, <b>rabbits</b> in the margins wind up and <b>throw spears</b> at you, and a <b>snail</b> creeps across the page, leaving <b>slime</b> that slows you down.',
    'Die Ränder erwachen. Ein <b>Ritter</b> galoppiert auf dem vorher gezeigten Weg um den Rahmen der Seite, <b>Hasen</b> am Rand holen aus und <b>werfen Speere</b> nach dir, und eine <b>Schnecke</b> kriecht über die Seite und hinterlässt <b>Schleim</b>, der dich bremst.'],
  make(T, d, q) { const w = twarn(1), ins = 12, vk = 72 + q * 10, dur = 8.2, nS = 12 + Math.round(q * 3), dS = (dur - 1.4) / nS, buns = [], k0 = randi(0, 3), cw = Math.random() < .5;
    const loop = [[ins, ins], [100 - ins, ins], [100 - ins, 100 - ins], [ins, 100 - ins]], pts = [];
    for (let i = 0; i <= 8; i++) pts.push(loop[cw ? (k0 + i) % 4 : (k0 - i + 8) % 4]);
    const kp = tpAlong(pts, vk);
    T.at(0, () => Z.body((u) => { const p = kp(u), p2 = kp(u + .04); return { x: p.x, y: p.y, a: Math.atan2(p2.y - p.y, p2.x - p.x) }; }, 3.4, { th: 'bone', look: 'knight', warn: w, on: Math.min(dur, kp.dur), snd: 'rumble' }));
    const sy = clamp(H.y + rand(-14, 14), 25, 75), L2R = Math.random() < .5, sv = (L2R ? 1 : -1) * 9.5, sp = (u) => ({ x: (L2R ? 4 : 96) + sv * u, y: sy + 5 * Math.sin(u * .9), a: L2R ? 0 : Math.PI }); // the snail crosses slowly
    T.at(0, () => Z.body(sp, 3, { th: 'verd', look: 'snail', warn: w, on: dur, snd: 'none' }));
    for (let i = 0; i < 9; i++) T.at(i * .85, () => { const a = sp(i * .85), b = sp(i * .85 + .9); Z.slow({ k: 'seg', x1: a.x, y1: a.y, x2: b.x, y2: b.y, w: 5 }, .5, { th: 'verd', look: 'slime', warn: w, on: Math.max(.5, dur - i * .85) }); }); // its slime, sticky from the moment it passes
    for (let s = 0; s < 4; s++) buns.push({ s, u: rand(22, 78), t: -9 });
    for (let i = 0; i < nS; i++) T.at(w + .4 + i * dS, () => { const bn = buns[(i * 3 + k0) % 4], p = lgWall(bn.s, bn.u, 3.5), L = lgLead(.5), a = Math.atan2(L.y - p.y, L.x - p.x); bn.t = w + .4 + i * dS; // the rabbits throw in turn
      S(p.x, p.y, Math.cos(a) * .4, Math.sin(a) * .4, 1.2, { th: 'bone', sh: 'needle', lgb: B_.launch(.7, 27 + q * 4) }); if (i % 2 === 0) lgS('swap'); });
    T.at(0, () => Z.deco(w + dur + .3, (c, e, tt) => { for (const bn of buns) { const p = lgWall(bn.s, bn.u, 3.5), u = tt - bn.t; tpRabbit(c, p.x, p.y, tpIn(bn.s), u >= 0 && u < .75 ? u / .75 : 0); } }, { th: 'bone' }));
    T.hold(w + dur + .4); } });

tpDef({ id: 'palimpsest', ch: 10, th: 'ink', ic: 'beam', n: ['Palimpsest', 'Palimpsest'],
  ds: ['The scribe writes on a scraped page, and the old ink <b>comes back</b>: every stroke leaves a faint brown trace and <b>strikes again two strokes later</b>, in the same place, warned again. Keep an eye on the traces as well as on the new strokes.',
    'Der Schreiber schreibt auf eine abgeschabte Seite, und die alte Tinte <b>kommt zurück</b>: jeder Strich hinterlässt eine blasse braune Spur und <b>schlägt zwei Striche später noch einmal zu</b>, an derselben Stelle und wieder angekündigt. Behalte die Spuren und die neuen Striche im Auge.'],
  make(T, d, q) { const w = twarn(1), N = 8 + Math.round(q * 2), dt = .72 - q * .06, Hs = [], end = (N + 1) * dt + w + .6;
    const strike = (s, th, snd) => { const o = { th, warn: w, on: .3, snd };
      if (s.k === 0) Z.seg(s.x - Math.cos(s.a) * 32, s.y - Math.sin(s.a) * 32, s.x + Math.cos(s.a) * 32, s.y + Math.sin(s.a) * 32, 4.2, Object.assign({ bang: false }, o));
      else if (s.k === 1) Z.disc(s.x, s.y, 7.5, o); else Z.band(s.x - 13, s.y - 4.5, 26, 9, o); };
    for (let k = 0; k < N + 2; k++) T.at(k * dt, () => { if (k < N) { const L = lgLead(.45), s = { k: k % 3, x: L.x, y: L.y, a: rand(0, Math.PI), t: k * dt }; Hs[k] = s; strike(s, 'ink', k % 2 ? 'none' : 'zap'); }
      const o = Hs[k - 2]; if (o) strike(o, 'rust', 'none'); }); // the stroke from two before comes back
    T.at(0, () => Z.deco(end, (c, e, tt) => { for (const s of Hs) { if (!s) continue; const a0 = s.t + w + .3, a1 = s.t + 2 * dt + w; if (tt < a0 || tt > a1) continue; // the scraped trace, from its first strike until it comes back
        const al = .24 + .1 * Math.sin(G.time * 5 + s.x); c.strokeStyle = `rgba(205,160,110,${al.toFixed(3)})`; c.fillStyle = `rgba(205,160,110,${(al * .3).toFixed(3)})`; c.lineWidth = .4; c.beginPath();
        if (s.k === 0) { c.lineWidth = 3.4; c.moveTo(s.x - Math.cos(s.a) * 32, s.y - Math.sin(s.a) * 32); c.lineTo(s.x + Math.cos(s.a) * 32, s.y + Math.sin(s.a) * 32); c.stroke(); }
        else { if (s.k === 1) c.arc(s.x, s.y, 7.5, 0, TAU); else c.rect(s.x - 13, s.y - 4.5, 26, 9); c.fill(); c.stroke(); } } }, { th: 'ink' }));
    T.hold(end); } });

tpDef({ id: 'runningtext', ch: 10, th: 'ink', ic: 'shot', sh: 'letter', n: ['The Turning Script', 'Die Furchenschrift'],
  ds: ['A paragraph written <b>as the ox ploughs</b> sweeps over the page: each line runs the other way from the one before. The lines sit too close to cross except through the <b>gaps between words</b>, but you can wait between two lines. Hop through the gaps line by line before the paragraph pins you to the edge, while a stray red <b>pilcrow</b> hunts you.',
    'Ein Absatz, geschrieben <b>wie der Ochse pflügt</b>, zieht über die Seite: jede Zeile läuft andersherum als die davor. Die Zeilen liegen zu dicht, um sie zu kreuzen, außer durch die <b>Lücken zwischen den Wörtern</b>, aber zwischen zwei Zeilen kannst du warten. Spring Zeile für Zeile durch die Lücken, bevor dich der Absatz an den Rand drückt, während dich ein verirrtes rotes <b>Absatzzeichen</b> jagt.'],
  make(T, d, q) { const w = twarn(1), nL = 4, gy = 8.6, vx = 9 + q * 2, vy = 15 + q * 2, P = 112, sp = 4.6, dn = H.y > 50 ? 1 : -1, t0 = w * .8, end = t0 + (100 + gy * nL + 10) / vy + .3;
    const txt = 'INPRINCIPIOERATVERBVMETVERBVMERATAPVDDEVMETDEVSERATVERBVM'; let ci = randi(0, 30);
    const lineY = (j, u) => (dn > 0 ? 6 + gy * (nL - 1 - j) : 94 - gy * (nL - 1 - j)) + dn * vy * Math.max(0, u - t0); // line 0 leads, nearest to you
    T.at(0, () => { for (let j = 0; j < nL; j++) { const dir = j % 2 ? -1 : 1, pat = [], off = rand(0, P);
        while (pat.length < 24) { const n = randi(3, 6); for (let i = 0; i < n && pat.length < 24; i++) pat.push(1); for (let i = 0; i < 3 && pat.length < 24; i++) pat.push(0); }
        pat.forEach((on, i) => { if (!on) return; const x0 = off + i * sp, xAt = (u) => ((x0 + dir * vx * u + 6) % P + P) % P - 6;
          S(xAt(0), lineY(j, 0), 0, 0, 1.25, { th: 'ink', sh: 'letter', ch: txt[ci++ % txt.length], mir: dir < 0, lgb: (b, h, K) => { if (b._f) return; const u = b.t + h, x = xAt(u), y = lineY(j, u);
            if ((dn > 0 && y > 108) || (dn < 0 && y < -8)) { b.x = 999; b.vx = b.vy = 0; b._f = true; return; } if (Math.abs(x - b.x) > 30) b.x = x - dir * vx * h; b.vx = (x - b.x) / (h * K); b.vy = (y - b.y) / (h * K); } }); }); }
      lgS('swap'); });
    T.at(t0 + 1.2, () => { const x = H.x < 50 ? 97 : 3, y = dn > 0 ? 97 : 3, a = Math.atan2(H.y - y, H.x - x); // the stray pilcrow comes from a far corner on your side
      S(x, y, Math.cos(a) * 9, Math.sin(a) * 9, 1.5, { th: 'blood', sh: 'letter', ch: '¶', typo: true, lgb: B_.home(1.5, 4.5) }); lgS('wrong'); });
    T.at(0, () => Z.deco(end, (c, e, tt) => { c.strokeStyle = 'rgba(255,200,170,.45)'; c.lineWidth = .4; // which way each line runs
      for (let j = 0; j < nL; j++) { const y = lineY(j, tt), dir = j % 2 ? -1 : 1, x = dir > 0 ? 97.5 : 2.5; if (y < 2 || y > 98) continue; c.beginPath(); c.moveTo(x - dir * 1.2, y - 1.4); c.lineTo(x, y); c.lineTo(x - dir * 1.2, y + 1.4); c.stroke(); } }, { th: 'ink' }));
    T.hold(end); } });

tpDef({ id: 'wordsearch', ch: 10, th: 'ink', ic: 'beam', n: ['Word Search', 'Buchstabensalat'],
  ds: ['The page is a <b>grid of letters</b>, and someone is finding words: each word is <b>circled</b> first, across, down or slanting, always through where you stand, and then it <b>burns</b>. Its letters then <b>tumble out</b> of the grid: they hop up and fall, so do not wait below.',
    'Die Seite ist ein <b>Gitter aus Buchstaben</b>, und jemand findet Wörter: jedes Wort wird erst <b>eingekreist</b>, waagrecht, senkrecht oder schräg, immer durch die Stelle, an der du stehst, und dann <b>brennt</b> es. Danach <b>purzeln</b> seine Buchstaben aus dem Gitter: sie hüpfen hoch und fallen, also wart nicht darunter.'],
  make(T, d, q) { const w = twarn(1), N = 9, cs = 100 / N, nWd = 10 + Math.round(q * 2), dt = .56 - q * .05, gone = new Set(), words = [], seed = randi(0, 999), end = (nWd - 1) * dt + w + .35 + 2.4, LET = 'ABCDEFGHIKLMNOPRSTVX';
    const ctr = (i) => (i + .5) * cs, letter = (i, j) => LET[(i * 7 + j * 13 + seed + ((i * j) % 5)) % LET.length], dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
    let gc = null, dirty = true; // the grid is drawn once into its own canvas, again only when letters fall out
    const grid = (c) => { if (!gc) { gc = document.createElement('canvas'); gc.width = gc.height = 400; }
      if (dirty) { dirty = false; const g = gc.getContext('2d'); g.clearRect(0, 0, 400, 400); g.font = 'bold 17px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(240,215,190,.26)';
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (!gone.has(i * N + j)) g.fillText(letter(i, j), ctr(i) * 4, ctr(j) * 4 + 1); }
      c.drawImage(gc, 0, 0, 100, 100); };
    for (let k = 0; k < nWd; k++) T.at(k * dt, () => { const L = lgLead(.45), ci = clamp(Math.floor(L.x / cs), 0, N - 1), cj = clamp(Math.floor(L.y / cs), 0, N - 1); let pk = null;
      for (let tr = 0; tr < 24 && !pk; tr++) { const [dx, dy] = lgPick(dirs), n = randi(3, 5), at = randi(0, n - 1), i0 = ci - dx * at, j0 = cj - dy * at, i1 = i0 + dx * (n - 1), j1 = j0 + dy * (n - 1);
        if (Math.min(i0, i1) >= 0 && Math.max(i0, i1) < N && Math.min(j0, j1) >= 0 && Math.max(j0, j1) < N) pk = { i0, j0, dx, dy, n, t: k * dt }; }
      if (!pk) return; words.push(pk); const { i0, j0, dx, dy, n } = pk;
      Z.seg(ctr(i0), ctr(j0), ctr(i0 + dx * (n - 1)), ctr(j0 + dy * (n - 1)), 7.6, { th: 'ink', warn: w, on: .34, bang: false, snd: k % 2 ? 'none' : 'zap', boom: () => { // burnt, and its letters tumble out
        for (let m = 0; m < n; m++) { const i = i0 + dx * m, j = j0 + dy * m; if (gone.has(i * N + j)) continue; gone.add(i * N + j); dirty = true;
          S(ctr(i), ctr(j), rand(-2.5, 2.5), -12, 1.25, { th: 'ink', sh: 'letter', ch: letter(i, j), lgb: (b, h, K) => { if (b._f) return; b.vy = Math.min(17, b.vy + 18 * h * K); if (b.y > 106) b._f = true; } }); } } }); });
    T.at(0, () => Z.deco(end, (c, e, tt) => { grid(c); c.lineWidth = .45; c.strokeStyle = 'rgba(255,110,80,.85)';
      for (const wd of words) { const u = tt - wd.t; if (u < 0 || u > w + .4) continue; const x0 = ctr(wd.i0), y0 = ctr(wd.j0), x1 = ctr(wd.i0 + wd.dx * (wd.n - 1)), y1 = ctr(wd.j0 + wd.dy * (wd.n - 1)), Lp = 2 * Math.hypot(x1 - x0, y1 - y0) + TAU * 4.6; // the pen circles the word
        c.setLineDash([Lp * clamp(u / (w * .6), 0, 1), Lp + 1]); tpCapsule(c, x0, y0, x1, y1, 4.6); c.stroke(); c.setLineDash([]); } }, { th: 'ink' }));
    T.hold(end); } });

tpDef({ id: 'candlewheel', ch: 10, th: 'amber', ic: 'disc', n: ['The Candle Wheel', 'Der Radleuchter'],
  ds: ['A great wheel of candles hangs overhead and <b>swings over to you</b>, turning as it goes. Its candles <b>drip hot wax</b> wherever they pass, and the hub lets fall a <b>big drop</b> each time it arrives; every drop is marked where it will land. At last the chain gives way and the <b>whole wheel crashes down</b>.',
    'Ein großes Kerzenrad hängt über dir und <b>schwingt zu dir herüber</b>, während es sich dreht. Seine Kerzen <b>tropfen heißes Wachs</b>, wo sie vorbeikommen, und die Nabe lässt bei jeder Ankunft einen <b>dicken Tropfen</b> fallen; jeder Tropfen ist markiert, wo er landet. Zuletzt reißt die Kette, und <b>das ganze Rad stürzt herab</b>.'],
  make(T, d, q) { const w = twarn(1), nS = 5, hs = 1.25 - q * .1, nC = 8, Rw = 15, dd = .2 - q * .03, segs = [], spin = .9 * lgSgn(), th0 = rand(0, TAU), tc = w + nS * hs, end = tc + w + 1.6;
    const start = { x: H.x < 50 ? 78 : 22, y: 30 }; // it comes in from the far side
    const ctr = (t) => { let s = null; for (const g of segs) if (g.t0 <= t) s = g; if (!s) return start; const k = clamp((t - s.t0) / hs, 0, 1), e = k * k * (3 - 2 * k); return { x: lerp(s.a.x, s.b.x, e), y: lerp(s.a.y, s.b.y, e) }; };
    const cand = (t, i) => { const c = ctr(t), a = th0 + spin * Math.min(t, tc) + i * TAU / nC; return { x: c.x + Math.cos(a) * Rw, y: c.y + Math.sin(a) * Rw }; };
    for (let k = 0; k < nS; k++) T.at(w + k * hs, () => { const a = ctr(w + k * hs), L = lgLead(.7), b = { x: clamp(L.x, 18, 82), y: clamp(L.y, 18, 82) }; segs.push({ t0: w + k * hs, a, b });
      Z.disc(b.x, b.y, 6, { th: 'amber', warn: hs, on: .32, snd: 'squish' }); }); // the hub's drop lands where the wheel is going
    const nD = Math.floor((nS * hs - .4) / dd);
    T.every(w + .2, nD, dd, (i) => { const p = cand(w + .2 + i * dd, (i * 3) % nC); Z.disc(p.x, p.y, 3.4, { th: 'amber', warn: w, on: .28, snd: 'none' }); });
    T.at(tc, () => { const p = ctr(tc); Z.ring(p.x, p.y, Rw, Rw, 4.6, { th: 'amber', warn: w, on: .4, snd: 'impact' }); lgS('rumble'); }); // the crash
    T.at(tc + w, () => { const p = ctr(tc); G.shake = Math.max(G.shake, .5); for (let i = 0; i < nC; i++) { const q2 = cand(tc, i), a = Math.atan2(q2.y - p.y, q2.x - p.x); S(q2.x, q2.y, Math.cos(a) * 18, Math.sin(a) * 18, 1.3, { th: 'amber', sh: 'coal' }); } });
    T.at(0, () => Z.deco(tc + w, (c, e, tt) => { const p = ctr(tt), cr = tt > tc ? (tt - tc) / w : 0; tpCandleWheel(c, p.x + Math.sin(tt * 60) * .5 * cr, p.y, th0 + spin * Math.min(tt, tc), nC, Rw, tt); }, { th: 'amber' }));
    T.hold(end); } });

tpDef({ id: 'toppling', ch: 10, th: 'ink', ic: 'band', n: ['Falling Folios', 'Fallende Folianten'],
  ds: ['Books stand on end in <b>long winding rows</b>, and a finger tips the first one: the fall <b>runs along the row</b>, and each book burns as it topples. The rows stand there first so you can see them. Cross a row where the books have <b>already fallen</b>, or well ahead of the fall.',
    'Bücher stehen hochkant in <b>langen, gewundenen Reihen</b>, und ein Finger kippt das erste: der Sturz <b>läuft die Reihe entlang</b>, und jedes Buch brennt, während es fällt. Die Reihen stehen vorher da, damit du sie siehst. Kreuze eine Reihe, wo die Bücher <b>schon gefallen</b> sind, oder weit vor dem Sturz.'],
  make(T, d, q) { const w = twarn(1), v = 44 + q * 8, life = .34, nR = 2, nCh = 3, per = 3.7 - q * .2;
    const chain = (thru) => { const s = randi(0, 3), a = tpWallOut(s, rand(15, 85), -2), b = tpWallOut((s + 2) % 4, rand(15, 85), -2), m = thru || { x: rand(25, 75), y: rand(25, 75) }; // a winding row from wall to wall
      return tpCatmull([a, { x: lerp(a.x, m.x, .5) + rand(-15, 15), y: lerp(a.y, m.y, .5) + rand(-15, 15) }, m, { x: lerp(m.x, b.x, .5) + rand(-15, 15), y: lerp(m.y, b.y, .5) + rand(-15, 15) }, b]); };
    for (let r = 0; r < nR; r++) for (let k = 0; k < nCh; k++) T.at(r * per + k * .5, () => { const path = tpAlong(chain(k === 0 ? lgLead(.5) : null), v), wn = w + .3, P = []; // the first row runs through you
      for (let s2 = 0; s2 <= path.dur * v; s2 += 1) { const p = path(s2 / v); P.push({ x: p.x, y: p.y, t: wn + s2 / v }); }
      lgZ('domino', { th: 'ink', pts: P, lag: 0, life, w: 4.4, step: 3, warn: wn, on: path.dur + life + .25, snd: 'none', boom: () => lgS('card') }); });
    T.hold((nR - 1) * per + (nCh - 1) * .5 + w + .3 + 150 / v + .4); } });

tpDef({ id: 'stacks', ch: 10, th: 'ink', ic: 'band', look: 'trolley', n: ['The Rolling Stacks', 'Die Rollregale'],
  ds: ['Rolling shelves fill the library and <b>crush whoever is between them</b>; only the open <b>aisle</b> and the <b>cross-aisle</b> along one side are safe. The next aisle shows dashed before it opens, and an aisle about to close <b>blinks</b>. Change aisles through the cross-aisle, but mind the <b>book trolley</b> that rolls along it.',
    'Rollregale füllen die Bibliothek und <b>zerquetschen jeden zwischen ihnen</b>; sicher sind nur der offene <b>Gang</b> und der <b>Quergang</b> an einer Seite. Der nächste Gang erscheint gestrichelt, bevor er sich öffnet, und ein Gang, der gleich schließt, <b>blinkt</b>. Wechsle über den Quergang die Gänge, aber pass auf den <b>Bücherwagen</b> auf, der ihn entlangrollt.'],
  make(T, d, q) { const w = twarn(1), sw = 14, left = H.x > 50, ax = left ? sw : -2, aw = 102 - sw, ah = 12, nA = 4, life = 3 - q * .2, step = 1.85 - q * .15, A = []; // the cross-aisle is on the side away from you
    let py = clamp(H.y, 8, 92); A.push({ y: py, t0: 0, t1: w + life });
    for (let i = 1; i < nA; i++) { let y = py; for (let k = 0; k < 30; k++) { y = rand(8, 92); if (Math.abs(y - py) >= 28) break; } A.push({ y, t0: w + i * step, t1: w + i * step + life }); py = y; }
    const smv = (tt) => { const out = []; for (const a of A) { if (tt < a.t0 - 1.1 || tt >= a.t1) continue; out.push({ k: 'band', x: ax, y: a.y - ah / 2, w: aw, h: ah, pre: tt < a.t0, die: tt > a.t1 - 1 ? tt - (a.t1 - 1) : 0 }); } return out; };
    const endI = A[nA - 1].t1 - .05, tx = left ? sw / 2 : 100 - sw / 2, vt = 66 + q * 10;
    T.at(0, () => Z.inv(smv, { th: 'ink', area: { k: 'band', x: ax, y: -2, w: aw, h: 104 }, warn: w, on: endI - w, snd: 'burst', notrack: true }));
    for (const [t0, dn] of [[.6, 1], [3, -1], [5.4, 1]]) { if (w + t0 + 112 / vt > endI) continue; T.at(t0, () => Z.body(lgLine(tx, dn > 0 ? -6 : 106, tx, dn > 0 ? 106 : -6, 112 / vt), 5.5, { th: 'ink', look: 'trolley', warn: w, on: 112 / vt, snd: 'rumble' })); }
    let img = null; const shelves = () => { const cv = document.createElement('canvas'); cv.width = 180; cv.height = 200; const g = cv.getContext('2d'); g.fillStyle = '#3a2414'; g.fillRect(0, 0, 180, 200); // the books on the shelves, drawn once
      for (let y = 0; y < 200; y += 12) { g.fillStyle = '#1a1008'; g.fillRect(0, y, 180, 1.6); for (let x = 0; x < 180; x += 3) { g.fillStyle = TP_BOOKC[(x * 7 + y * 3 + ((x * y) % 5)) % 6]; g.fillRect(x + .3, y + 2.2, 2.4, 8.4 + ((x * 13) % 3) - 1); } }
      return cv; };
    T.at(0, () => Z.deco(endI + .3, (c, e, tt) => { img = img || shelves(); const S0 = smv(tt).filter((s) => !s.pre); c.beginPath(); c.rect(ax, -2, aw, 104); for (const s of S0) c.rect(s.x, s.y, s.w, s.h);
      c.save(); c.clip('evenodd'); c.globalAlpha *= .5; c.drawImage(img, ax, -2, aw, 104); c.restore(); }, { th: 'ink' }));
    T.hold(endI + .3); } });

tpDef({ id: 'compass', ch: 10, th: 'gold', ic: 'beam', n: ['The Geometer\'s Compass', 'Der Zirkel des Geometers'],
  ds: ['A compass draws <b>circle after circle</b> across the page, each shown before the pencil leg sets off. Every circle passes <b>through where you are</b> and burns as it is drawn, and most are centred on the circle before, so they bloom into a flower. Step off the line before the pencil gets round to you.',
    'Ein Zirkel zieht <b>Kreis um Kreis</b> über die Seite, jeder wird gezeigt, bevor der Bleistiftschenkel losläuft. Jeder Kreis geht <b>durch die Stelle, an der du bist</b>, und brennt, während er gezogen wird, und die meisten haben ihre Mitte auf dem Kreis davor, sodass sie zu einer Blume aufblühen. Tritt von der Linie, bevor der Bleistift bei dir ankommt.'],
  make(T, d, q) { const w = twarn(1), Rc = 21, nC = 8 + Math.round(q * 2), dt = .8 - q * .07, run = 1.05 - q * .1, hold = .45, cs = [], end = (nC - 1) * dt + w + run + hold + .3; let prev = null;
    for (let k = 0; k < nC; k++) T.at(k * dt, () => { const L = lgLead(.5 + run * .5); let C = null;
      if (prev) { let bd = 1e9; for (let i = 0; i < 12; i++) { const a = prev.a0 + i * Math.PI / 6, cx = prev.x + Math.cos(a) * Rc, cy = prev.y + Math.sin(a) * Rc; if (cx < 4 || cx > 96 || cy < 4 || cy > 96) continue; // a centre on the last circle, if one puts the new circle through you
          const dd = Math.abs(Math.hypot(L.x - cx, L.y - cy) - Rc); if (dd < bd) { bd = dd; C = { x: cx, y: cy }; } }
        if (bd > 3) C = null; }
      for (let tr = 0; tr < 20 && !C; tr++) { const a = rand(0, TAU), cx = L.x + Math.cos(a) * Rc, cy = L.y + Math.sin(a) * Rc; if (cx > 12 && cx < 88 && cy > 12 && cy < 88) C = { x: cx, y: cy }; }
      if (!C) C = { x: clamp(L.x + Rc, 12, 88), y: L.y };
      const a0 = Math.atan2(L.y - C.y, L.x - C.x) + Math.PI + rand(-.5, .5), dir = lgSgn(), pts = []; // the pencil sets off on the far side from you
      for (let i = 0; i <= 64; i++) { const a = a0 + dir * i / 64 * TAU; pts.push([C.x + Math.cos(a) * Rc, C.y + Math.sin(a) * Rc]); }
      Z.poly(pts, 2.4, { th: 'gold', warn: w, on: run + hold, run, snd: k % 2 ? 'none' : 'zap' }); prev = { x: C.x, y: C.y, a0 }; cs.push({ x: C.x, y: C.y, a0, dir, t: k * dt + w }); });
    T.at(0, () => Z.deco(end, (c, e, tt) => { let s = null; for (const o of cs) if (tt >= o.t - .2 && tt < o.t + run + .1) s = o; if (!s) return;
      const f = clamp((tt - s.t) / run, 0, 1), a = s.a0 + s.dir * f * TAU; tpCompass(c, s.x, s.y, s.x + Math.cos(a) * Rc, s.y + Math.sin(a) * Rc); }, { th: 'gold' }));
    T.hold(end); } });

tpDef({ id: 'tornpages', ch: 10, th: 'bone', ic: 'shot', sh: 'page', n: ['Torn Pages', 'Zerrissene Seiten'],
  ds: ['Loose pages <b>flutter down</b> around you. A ring closes round each page before it <b>tears in two</b>, and the halves <b>fly apart sideways</b> along its line before they drift on down. Keep out of a page\'s way, and above all out of its line when it tears.',
    'Lose Seiten <b>flattern</b> um dich herum herab. Um jede Seite schließt sich ein Ring, bevor sie <b>in zwei Hälften reißt</b>, und die Hälften <b>fliegen seitwärts auseinander</b>, auf ihrer Höhe, bevor sie weiter hinabtreiben. Bleib einer Seite aus dem Weg und vor allem aus ihrer Linie, wenn sie reißt.'],
  make(T, d, q) { const w = twarn(1), K = R.speedK || 1, n = 13 + Math.round(q * 3), dtp = .42 - q * .04, vf = 10, sps = 17 + q * 3;
    for (let i = 0; i < n; i++) T.at(i * dtp, () => { const L = lgLead(.9), x = clamp(L.x + lgSgn() * rand(4, 26), 6, 94), ty = clamp(L.y + rand(-2, 2), 16, 94), y0 = Math.max(-3, ty - rand(20, 24)), ts = (ty - y0) / (vf * K), ph = rand(0, TAU);
      S(x, y0, 0, vf, 2.1, { th: 'bone', sh: 'page', ph, lgb: (b) => { if (b._sp) return; if (b.spT == null) b.spT = ts; b.vx = Math.sin(b.t * 2.2 + ph) * 4;
        if (b.t < ts) return; b._sp = 1; const x2 = b.x, y2 = b.y; // it tears: the halves fly apart along its line, slow down and drift on down
        for (const s of [-1, 1]) S(x2 + s * .8, y2, s * sps, -1, 1.5, { th: 'bone', sh: 'half', ph: s, lgb: (c2, h2) => { if (c2._f) return; c2.vx *= Math.exp(-1.1 * h2); c2.vy = Math.min(9, c2.vy + 9 * h2); if (c2.y > 106) c2._f = true; } });
        b.x = 999; b.vx = b.vy = 0; b._f = true; burstParts(x2, y2, 5, '#efe4cc', 16, .25); lgS('card'); } }); });
    T.hold((n - 1) * dtp + 3.4); } });

tpDef({ id: 'tracery', ch: 10, th: 'amber', ic: 'disc', n: ['The Rose Window', 'Die Fensterrose'],
  ds: ['Sunlight through a <b>rose window</b> throws a lattice of <b>burning light spots</b> onto the floor: spokes and rings with dark panes between them. Once it is lit the lattice <b>turns, swells and drifts</b>, so move with it and slip through the gaps in the tracery. Now and then the <b>spot where you stand</b> flares up as well.',
    'Sonnenlicht durch eine <b>Fensterrose</b> wirft ein Gitter aus <b>brennenden Lichtflecken</b> auf den Boden: Speichen und Ringe mit dunklen Feldern dazwischen. Sobald es leuchtet, <b>dreht, weitet und verschiebt</b> sich das Gitter, also beweg dich mit und schlüpf durch die Lücken im Maßwerk. Ab und zu flammt auch <b>die Stelle auf, an der du stehst</b>.'],
  make(T, d, q) { const w = twarn(1), on = 5.4 + q * .6, nSp = 10, C0 = { x: 50 + rand(-6, 6), y: 50 + rand(-6, 6) }, C1 = { x: clamp(C0.x + rand(-16, 16), 34, 66), y: clamp(C0.y + rand(-16, 16), 34, 66) }, wv = lgSgn() * (.3 + q * .08), ph = rand(0, TAU), base = [{ p: 0, a: 0, r: 3.6 }];
    for (let i = 0; i < nSp; i++) for (const p of [9, 18, 27, 36, 45, 54]) base.push({ p, a: i * TAU / nSp, r: 2.1 }); // the spokes
    for (const [p, m] of [[27, 1], [54, 3]]) for (let i = 0; i < nSp; i++) for (let j = 1; j <= m; j++) base.push({ p, a: (i + j / (m + 1)) * TAU / nSp, r: 2.1 }); // the rings
    const M = (tt) => { const u = Math.max(0, tt - w), k = clamp(u / on, 0, 1), e = k * k * (3 - 2 * k); return { x: lerp(C0.x, C1.x, e), y: lerp(C0.y, C1.y, e), a: ph + wv * u, s: 1 + .08 * Math.sin(u * 1.3) }; };
    const spots = (tt) => { const m = M(tt), out = []; for (const b of base) { const a = m.a + b.a, rr = b.p * m.s; out.push({ x: m.x + Math.cos(a) * rr, y: m.y + Math.sin(a) * rr, r: b.r }); } return out; };
    T.at(0, () => lgZ('spots', { th: 'amber', spots, warn: w, on, snd: 'none', boom: () => lgS('flame'), draw: (c, e, tt, T2, hot, k) => tpRoseDraw(c, M(tt), base, nSp, hot, k) }));
    const nF = Math.floor((on - .4) / 1.15);
    for (let i = 0; i < nF; i++) { const t0 = w * .5 + i * 1.15; T.at(t0, () => { const m = M(t0 + w), L = lgLead(.6), dx = L.x - m.x, dy = L.y - m.y, rr = Math.hypot(dx, dy) / m.s, ai = Math.atan2(dy, dx) - m.a; // the spot where you stand flares, and it moves with the lattice
      const e = Z.disc(L.x, L.y, 6.5, { th: 'amber', warn: w, on: .4, snd: 'impact' }); e.mv = (tt) => { const m2 = M(t0 + tt), a = m2.a + ai, r2 = rr * m2.s; return { x: m2.x + Math.cos(a) * r2, y: m2.y + Math.sin(a) * r2 }; }; }); }
    T.hold(w + on + .4); } });

tpDef({ id: 'readingstone', ch: 10, th: 'amber', ic: 'body', look: 'focus', n: ['The Reading Stone', 'Der Lesestein'],
  ds: ['A reading stone catches the sun and <b>focuses it into a burning point</b> that runs across the page along the way it shows first. Behind it the paper <b>scorches</b>: the fresh line burns for a moment before it cools to a harmless brown mark. Every run passes close to you.',
    'Ein Lesestein fängt die Sonne ein und <b>bündelt sie zu einem brennenden Punkt</b>, der auf dem vorher gezeigten Weg über die Seite läuft. Dahinter <b>versengt</b> das Papier: die frische Linie brennt kurz, bevor sie zu einer harmlosen braunen Spur abkühlt. Jeder Lauf führt dicht an dir vorbei.'],
  make(T, d, q) { const w = twarn(1), nP = 3, runT = 2.5 - q * .2, per = runT + .3, life = 1.3 - q * .1, runs = [], end = (nP - 1) * per + w + runT + life + .4;
    const route = () => { const L = lgLead(.8), s = randi(0, 3), a = tpWallOut(s, rand(10, 90), -1), b = tpWallOut((s + 1 + randi(0, 2)) % 4, rand(10, 90), -1); // from a wall, past you, to another wall
      return tpCatmull([a, { x: lerp(a.x, L.x, .55) + rand(-14, 14), y: lerp(a.y, L.y, .55) + rand(-14, 14) }, L, { x: lerp(L.x, b.x, .45) + rand(-14, 14), y: lerp(L.y, b.y, .45) + rand(-14, 14) }, b]); };
    for (let k = 0; k < nP; k++) T.at(k * per, () => { const pts = route(), Ln = tpAlong(pts, 1).dur, v = Ln / runT, path = tpAlong(pts, v), fp = [];
      for (let s2 = 0; s2 <= Ln; s2 += 1.2) { const p = path(s2 / v); fp.push({ x: p.x, y: p.y, t: w + s2 / v }); }
      lgZ('furrow', { th: 'amber', pts: fp, lag: .06, life, w: 2.6, warn: w, on: runT + life + .2, snd: 'none' }); // the scorch first, so the burning point is drawn over it
      Z.body((u) => path(u), 2.4, { th: 'amber', look: 'focus', warn: w, on: runT, snd: 'flame' }); runs.push({ path, t0: k * per + w }); });
    T.at(0, () => Z.deco(end, (c, e, tt) => { for (const r of runs) { const u = tt - r.t0; if (u < -.5 || u > runT + .2) continue; const p = r.path(clamp(u, 0, runT)); tpLens(c, p.x, p.y); } }, { th: 'amber' }));
    T.hold(end); } });

tpAssign();
