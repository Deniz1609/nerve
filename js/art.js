'use strict';
// =====================================================================
// HEART SOULS - art: bosses, critters, heart skins, overworld map (all drawn in code)
// Every boss draws centred on (0,0); `s` is roughly the head width in px.
// st = { t, hurt (0..1), blink, angry, attack (0..1), lx, ly (look dir -1..1) }
// =====================================================================
const INK = '#0a0712';
function E(c, x, y, rx, ry, fill, lw, rot = 0) {
  c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); }
}
function P(c, pts, fill, lw) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); }
}
function Ln(c, x1, y1, x2, y2, col, lw) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.stroke(); }

function eyePair(c, s, pts, r, st, o = {}) {
  const lw = s * .03;
  pts.forEach(([x, y], i) => {
    const side = i === 0 ? -1 : 1;
    if (st.hurt > 0) {
      c.lineWidth = lw * 1.5; c.strokeStyle = o.hurtCol || INK; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(x - side * r * .9, y - r * .75); c.lineTo(x + side * r * .65, y); c.lineTo(x - side * r * .9, y + r * .75); c.stroke();
      return;
    }
    if (st.blink) { Ln(c, x - r, y, x + r, y, o.hurtCol || INK, lw * 1.4); return; }
    E(c, x, y, r, r * (o.tall || 1), o.sclera || '#fff', o.noRim ? 0 : lw);
    const px = x + st.lx * r * .36, py = y + st.ly * r * .36;
    if (o.glow) { c.save(); c.shadowColor = o.glow; c.shadowBlur = r * 1.4; }
    if (o.slit) E(c, px, py, r * .22, r * .72, o.pcol || INK);
    else E(c, px, py, r * (o.pupil || .48), r * (o.pupil || .48), o.pcol || INK);
    if (o.glow) c.restore();
    E(c, px - r * .17, py - r * .2, r * .13, r * .13, 'rgba(255,255,255,.85)');
  });
  if (st.angry || st.attack > 0 || o.brows) {
    pts.forEach(([x, y], i) => { const side = i === 0 ? -1 : 1; Ln(c, x - side * r * 1.15, y - r * 1.55, x + side * r * .5, y - r * 1.02, o.brow || INK, lw * 1.9); });
  }
}
function mouthShape(c, x, y, w, st, o = {}) {
  const lw = Math.max(1, w * .09), inner = o.inner || '#3a1020';
  if (st.hurt > 0) {
    E(c, x, y + w * .1, w * .2, w * .25, inner, lw);
    E(c, x, y + w * .24, w * .11, w * .07, '#ff7a8a');
    return;
  }
  if (st.attack > 0 || o.open) {
    const h = w * (.45 + .25 * (st.attack || 0));
    c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x, y + h * 1.6, x + w / 2, y); c.closePath();
    c.fillStyle = inner; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
    for (let i = 0; i < 4; i++) { const tx = x - w * .36 + i * w * .24; P(c, [[tx - w * .07, y + w * .01], [tx + w * .07, y + w * .01], [tx, y + w * .16]], '#fff'); }
    return;
  }
  c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x, y + w * .34, x + w / 2, y);
  c.lineWidth = lw; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke();
  if (o.teeth) { P(c, [[x - w * .26, y + w * .05], [x - w * .14, y + w * .08], [x - w * .2, y - w * .1]], '#fff', lw * .5); P(c, [[x + w * .26, y + w * .05], [x + w * .14, y + w * .08], [x + w * .2, y - w * .1]], '#fff', lw * .5); }
  if (o.fangs) { P(c, [[x - w * .24, y + w * .08], [x - w * .12, y + w * .12], [x - w * .18, y + w * .3]], '#fff', lw * .5); P(c, [[x + w * .24, y + w * .08], [x + w * .12, y + w * .12], [x + w * .18, y + w * .3]], '#fff', lw * .5); }
}

const ART = {
  goblin(c, s, st, o) {
    const lw = s * .035, skin = o.skin || '#79c84a', dk = shade(skin, -.3);
    E(c, 0, s * .66, s * .56, s * .28, o.cloth || '#6b4a2a', lw);
    if (o.armor) for (const sx of [-1, 1]) { P(c, [[sx * s * .36, s * .42], [sx * s * .66, s * .26], [sx * s * .56, s * .5]], '#c9ccd6', lw); E(c, sx * s * .44, s * .54, s * .2, s * .13, '#8a8f9e', lw); }
    const wig = Math.sin(st.t * 3) * s * .025;
    for (const sx of [-1, 1]) {
      P(c, [[sx * s * .32, -s * .14], [sx * s * .92, -s * .36 + wig], [sx * s * .36, s * .14]], skin, lw);
      P(c, [[sx * s * .4, -s * .06], [sx * s * .76, -s * .28 + wig], [sx * s * .42, s * .07]], dk);
    }
    E(c, 0, 0, s * .42, s * .39, skin, lw);
    E(c, -s * .25, s * .13, s * .06, s * .04, 'rgba(255,110,110,.35)'); E(c, s * .25, s * .13, s * .06, s * .04, 'rgba(255,110,110,.35)');
    eyePair(c, s, [[-s * .155, -s * .07], [s * .155, -s * .07]], s * .1, st, { sclera: '#ffe46b' });
    E(c, 0, s * .08, s * .065, s * .1, dk, lw * .7);
    mouthShape(c, 0, s * .23, s * .3, st, { teeth: true });
    if (o.stache) P(c, [[-s * .2, s * .19], [-s * .02, s * .14], [s * .02, s * .14], [s * .2, s * .19], [s * .1, s * .22], [0, s * .18], [-s * .1, s * .22]], '#3a2a1a', lw * .6);
    if (o.scar) { Ln(c, s * .05, -s * .25, s * .25, s * .07, '#6a1a1a', lw * 1.2); Ln(c, s * .1, -s * .14, s * .18, -s * .18, '#6a1a1a', lw * .9); Ln(c, s * .15, -s * .05, s * .23, -s * .09, '#6a1a1a', lw * .9); }
    const hat = o.hat;
    if (hat === 'lamp') {
      c.beginPath(); c.ellipse(0, -s * .18, s * .44, s * .32, 0, Math.PI, TAU); c.closePath(); c.fillStyle = '#c9a23a'; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
      E(c, 0, -s * .18, s * .5, s * .06, '#9a7a2a', lw);
      c.save(); c.globalAlpha = .35 + .15 * Math.sin(st.t * 4); E(c, 0, -s * .36, s * .22, s * .2, '#fff6b0'); c.restore();
      E(c, 0, -s * .36, s * .09, s * .08, '#fff6b0', lw);
    } else if (hat === 'hood') {
      P(c, [[-s * .52, s * .34], [-s * .48, -s * .2], [0, -s * .66], [s * .48, -s * .2], [s * .52, s * .34], [s * .38, s * .12], [s * .34, -s * .18], [0, -s * .38], [-s * .34, -s * .18], [-s * .38, s * .12]], '#2a4a6a', lw);
      E(c, 0, -s * .52, s * .05, s * .05, '#a6ffef');
    } else if (hat === 'horns') {
      for (const sx of [-1, 1]) P(c, [[sx * s * .26, -s * .3], [sx * s * .62, -s * .72], [sx * s * .5, -s * .3]], '#efe6cf', lw);
      c.beginPath(); c.ellipse(0, -s * .16, s * .44, s * .32, 0, Math.PI, TAU); c.closePath(); c.fillStyle = '#7d828f'; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
      Ln(c, 0, -s * .46, 0, -s * .16, '#5a5f6b', lw);
    } else if (hat === 'hard') {
      c.beginPath(); c.ellipse(0, -s * .17, s * .42, s * .3, 0, Math.PI, TAU); c.closePath(); c.fillStyle = '#ff9a2a'; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
      E(c, 0, -s * .17, s * .52, s * .07, '#e07a12', lw);
    } else if (hat === 'crown') {
      P(c, [[-s * .34, -s * .22], [-s * .38, -s * .58], [-s * .18, -s * .38], [0, -s * .66], [s * .18, -s * .38], [s * .38, -s * .58], [s * .34, -s * .22]], '#ffc23d', lw);
      E(c, 0, -s * .36, s * .05, s * .05, '#ff4060'); E(c, -s * .2, -s * .3, s * .035, s * .035, '#4cc3ff'); E(c, s * .2, -s * .3, s * .035, s * .035, '#47f0bd');
    }
  },
  beast(c, s, st, o) {
    const lw = s * .035, fur = o.fur, lt = shade(fur, .4), dk = shade(fur, -.3);
    E(c, 0, s * .66, s * .56, s * .28, dk, lw);
    for (const sx of [-1, 1]) {
      if (o.ears === 'pointy') { P(c, [[sx * s * .1, -s * .3], [sx * s * .4, -s * .7], [sx * s * .42, -s * .12]], fur, lw); P(c, [[sx * s * .18, -s * .3], [sx * s * .37, -s * .58], [sx * s * .37, -s * .2]], '#f0a0b0'); }
      else if (o.ears === 'round') { E(c, sx * s * .32, -s * .32, s * .15, s * .15, fur, lw); E(c, sx * s * .32, -s * .32, s * .08, s * .08, dk); }
      else { P(c, [[sx * s * .18, -s * .3], [sx * s * .58, -s * .4 + Math.sin(st.t * 3) * s * .03], [sx * s * .46, -s * .04]], dk, lw); }
    }
    E(c, 0, 0, s * .43, s * .39, fur, lw);
    if (o.lava) { c.save(); c.shadowColor = '#ff7a2a'; c.shadowBlur = s * .1; const g = .7 + .3 * Math.sin(st.t * 3);
      c.globalAlpha = g; Ln(c, -s * .3, -s * .18, -s * .18, -s * .02, '#ff8a3d', lw); Ln(c, -s * .18, -s * .02, -s * .26, s * .1, '#ff8a3d', lw);
      Ln(c, s * .3, -s * .2, s * .22, -s * .02, '#ff8a3d', lw); Ln(c, 0, -s * .36, s * .05, -s * .24, '#ff8a3d', lw); c.restore(); }
    eyePair(c, s, [[-s * .17, -s * .1], [s * .17, -s * .1]], s * .085, st, { sclera: o.eye || '#fff', slit: o.slit, glow: o.lava ? '#ff7a2a' : null });
    if (o.snout === 'pig') {
      E(c, 0, s * .14, s * .18, s * .13, '#e89aa0', lw);
      E(c, -s * .06, s * .14, s * .03, s * .05, INK); E(c, s * .06, s * .14, s * .03, s * .05, INK);
      mouthShape(c, 0, s * .3, s * .24, st, {});
      if (o.tusks) for (const sx of [-1, 1]) P(c, [[sx * s * .13, s * .3], [sx * s * .2, s * .32], [sx * s * .24, s * .08]], '#fff8e8', lw * .7);
    } else if (o.snout === 'long') {
      E(c, 0, s * .17, s * .22, s * .17, lt, lw);
      E(c, 0, s * .08, s * .08, s * .055, INK);
      mouthShape(c, 0, s * .27, s * .22, st, { fangs: o.fangs });
    } else {
      E(c, 0, s * .15, s * .17, s * .12, lt, lw);
      P(c, [[-s * .06, s * .07], [s * .06, s * .07], [0, s * .13]], INK);
      mouthShape(c, 0, s * .22, s * .18, st, { fangs: o.fangs });
    }
    if (o.whiskers) for (const sx of [-1, 1]) { Ln(c, sx * s * .14, s * .15, sx * s * .44, s * .1, '#d8d0ff', lw * .5); Ln(c, sx * s * .14, s * .19, sx * s * .44, s * .22, '#d8d0ff', lw * .5); }
  },
  toad(c, s, st, o) {
    const lw = s * .035, sk = o.skin, dk = shade(sk, -.3), lt = shade(sk, .35);
    E(c, 0, s * .52, s * .62, s * .3, dk, lw);
    for (const sx of [-1, 1]) E(c, sx * s * .3, -s * .2, s * .17, s * .16, sk, lw);
    E(c, 0, s * .08, s * .58, s * .34, sk, lw);
    E(c, 0, s * .26, s * .4, s * .13, lt);
    for (const [x, y, r] of [[-s * .36, s * .02, .05], [s * .4, s * .1, .04], [s * .12, -s * .08, .035], [-s * .1, s * .12, .03]]) E(c, x, y, s * r, s * r, dk);
    eyePair(c, s, [[-s * .3, -s * .21], [s * .3, -s * .21]], s * .1, st, { sclera: '#ffe9a0', pupil: .55 });
    if (st.attack > 0 && st.hurt <= 0) { mouthShape(c, 0, s * .15, s * .62, st, {}); Ln(c, 0, s * .2, Math.sin(st.t * 6) * s * .1, s * .45, '#ff6a8a', lw * 2.2); }
    else mouthShape(c, 0, s * .15, s * .62, st, {});
  },
  bat(c, s, st, o) {
    const lw = s * .035, col = o.col, dk = shade(col, -.35), flap = Math.sin(st.t * 7) * s * .12;
    for (const sx of [-1, 1]) P(c, [[sx * s * .2, s * .05], [sx * s * .98, -s * .38 + flap], [sx * s * .86, s * .02 + flap * .5], [sx * s * .72, -s * .04 + flap * .5], [sx * s * .64, s * .24 + flap * .3], [sx * s * .46, s * .16], [sx * s * .3, s * .34]], dk, lw);
    for (const sx of [-1, 1]) P(c, [[sx * s * .08, -s * .18], [sx * s * .36, -s * .62], [sx * s * .32, -s * .06]], col, lw);
    E(c, 0, s * .1, s * .3, s * .38, col, lw);
    E(c, 0, -s * .02, s * .3, s * .27, col);
    eyePair(c, s, [[-s * .12, -s * .06], [s * .12, -s * .06]], s * .085, st, { sclera: '#ff6a3a', glow: '#ff6a3a' });
    E(c, 0, s * .06, s * .05, s * .035, '#f0a0a0');
    mouthShape(c, 0, s * .15, s * .18, st, { fangs: true });
  },
  crab(c, s, st, o) {
    const lw = s * .035, col = o.col, dk = shade(col, -.35), lt = shade(col, .3), pinch = Math.max(0, Math.sin(st.t * 4)) * s * .06;
    for (const sx of [-1, 1]) { for (let i = 0; i < 3; i++) Ln(c, sx * s * .3, s * (.25 + i * .1), sx * s * (.62 + i * .04), s * (.44 + i * .12), dk, lw * 1.2); }
    for (const sx of [-1, 1]) {
      Ln(c, sx * s * .36, s * .1, sx * s * .58, -s * .05, dk, lw * 2);
      E(c, sx * s * .64, -s * .14, s * .2, s * .16, col, lw);
      P(c, [[sx * s * .62, -s * .24 - pinch], [sx * s * .86, -s * .36 - pinch], [sx * s * .78, -s * .16]], lt, lw * .8);
    }
    for (const sx of [-1, 1]) Ln(c, sx * s * .12, -s * .04, sx * s * .17, -s * .34, dk, lw * 1.4);
    E(c, 0, s * .16, s * .5, s * .32, col, lw);
    for (const [x, y] of [[-s * .25, s * .05], [s * .2, s * .02], [0, s * .28], [s * .3, s * .22]]) E(c, x, y, s * .04, s * .04, lt);
    eyePair(c, s, [[-s * .17, -s * .38], [s * .17, -s * .38]], s * .085, st, {});
    mouthShape(c, 0, s * .22, s * .22, st, {});
  },
  owl(c, s, st, o) {
    const lw = s * .035, col = o.col, lt = shade(col, .45), dk = shade(col, -.3);
    for (const sx of [-1, 1]) P(c, [[sx * s * .2, -s * .3], [sx * s * .46, -s * .62], [sx * s * .44, -s * .18]], dk, lw);
    E(c, 0, s * .18, s * .5, s * .52, col, lw);
    E(c, 0, s * .4, s * .3, s * .26, lt);
    for (let i = 0; i < 3; i++) { const y = s * (.32 + i * .09); Ln(c, -s * .08, y, 0, y + s * .04, dk, lw * .7); Ln(c, s * .08, y, 0, y + s * .04, dk, lw * .7); }
    for (const sx of [-1, 1]) E(c, sx * s * .19, -s * .04, s * .19, s * .19, lt, lw * .7);
    eyePair(c, s, [[-s * .19, -s * .04], [s * .19, -s * .04]], s * .12, st, { sclera: '#ffb43a', pupil: .55 });
    if (st.attack > 0 && st.hurt <= 0) { P(c, [[-s * .06, s * .1], [s * .06, s * .1], [0, s * .17]], '#e8a83a', lw * .7); P(c, [[-s * .05, s * .21], [s * .05, s * .21], [0, s * .27]], '#e8a83a', lw * .7); }
    else P(c, [[-s * .06, s * .1], [s * .06, s * .1], [0, s * .24]], '#e8a83a', lw * .7);
  },
  wyvern(c, s, st, o) {
    const lw = s * .035, col = o.col, dk = shade(col, -.35), lt = shade(col, .35), flap = Math.sin(st.t * 3) * s * .08;
    for (const sx of [-1, 1]) P(c, [[sx * s * .3, s * .4], [sx * s * 1.0, -s * .4 + flap], [sx * s * .88, s * .1 + flap], [sx * s * .7, s * .02 + flap], [sx * s * .6, s * .4]], dk, lw);
    E(c, 0, s * .66, s * .5, s * .26, dk, lw);
    for (const sx of [-1, 1]) P(c, [[sx * s * .2, -s * .3], [sx * s * .55, -s * .74], [sx * s * .34, -s * .2]], '#e8dcc0', lw);
    P(c, [[-s * .38, -s * .2], [0, -s * .42], [s * .38, -s * .2], [s * .32, s * .2], [s * .15, s * .46], [-s * .15, s * .46], [-s * .32, s * .2]], col, lw);
    for (let i = 0; i < 3; i++) P(c, [[-s * .04, -s * (.38 - i * .1)], [s * .04, -s * (.38 - i * .1)], [0, -s * (.47 - i * .1)]], lt);
    eyePair(c, s, [[-s * .17, -s * .1], [s * .17, -s * .1]], s * .085, st, { sclera: '#ffd23d', slit: true });
    E(c, -s * .06, s * .3, s * .025, s * .04, INK); E(c, s * .06, s * .3, s * .025, s * .04, INK);
    mouthShape(c, 0, s * .37, s * .2, st, { fangs: true });
  },
  tree(c, s, st, o) {
    const lw = s * .035, bark = '#7a5a3a', dk = '#4a321e', sway = Math.sin(st.t * 1.5) * s * .03;
    for (const [a, l] of [[-2.4, .7], [-2.0, .8], [-1.57, .74], [-1.1, .8], [-.7, .7]]) {
      const x2 = Math.cos(a) * s * l + sway, y2 = Math.sin(a) * s * l - s * .1;
      Ln(c, 0, -s * .2, x2, y2, dk, lw * 2.4);
      E(c, x2, y2, s * .13, s * .11, '#3f8f4a', lw * .7); E(c, x2 + s * .08, y2 + s * .05, s * .09, s * .08, '#5fbf5a');
    }
    E(c, 0, s * .66, s * .58, s * .26, '#3f8f4a', lw);
    E(c, 0, s * .05, s * .46, s * .52, bark, lw);
    for (const x of [-.3, -.12, .2, .32]) Ln(c, s * x, -s * .32, s * (x + .03), s * .4, dk, lw * .6);
    for (const [x, y] of [[-.42, .1], [.44, -.1], [-.36, -.3], [.4, .3]]) P(c, [[s * x, s * y - s * .04], [s * x + Math.sign(x) * s * .12, s * y], [s * x, s * y + s * .04]], '#d8c8a0', lw * .5);
    E(c, -s * .24, s * .36, s * .12, s * .06, '#5fbf5a');
    eyePair(c, s, [[-s * .16, -s * .08], [s * .16, -s * .08]], s * .1, st, { sclera: '#1a120a', pcol: '#a6ff5a', glow: '#a6ff5a', hurtCol: '#a6ff5a', pupil: .4 });
    mouthShape(c, 0, s * .24, s * .3, st, { inner: '#1a120a', fangs: true, open: st.hurt <= 0 && st.attack <= 0 ? false : undefined });
  },
  maw(c, s, st, o) {
    const lw = s * .035, open = st.hurt > 0 ? .9 : .35 + .55 * (st.attack || 0) + Math.sin(st.t * 2) * .05;
    E(c, 0, s * .12, s * .62, s * .54, '#3a2622', lw);
    c.save(); c.shadowColor = '#ff6a1a'; c.shadowBlur = s * .12; c.globalAlpha = .7 + .3 * Math.sin(st.t * 2.4);
    for (const [x1, y1, x2, y2] of [[-.5, -.1, -.3, .05], [-.3, .05, -.38, .25], [.48, -.2, .32, -.04], [.32, -.04, .44, .2], [-.1, -.36, .06, -.22]]) Ln(c, s * x1, s * y1, s * x2, s * y2, '#ff8a3d', lw * 1.2);
    c.restore();
    const my = s * .22, mh = s * .32 * open;
    c.beginPath(); c.ellipse(0, my, s * .42, Math.max(s * .04, mh), 0, 0, TAU);
    const g = c.createRadialGradient(0, my, 2, 0, my, s * .42); g.addColorStop(0, '#ffd24a'); g.addColorStop(.5, '#ff5a1a'); g.addColorStop(1, '#8a1a0a');
    c.fillStyle = g; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
    for (let i = 0; i < 6; i++) { const tx = -s * .33 + i * s * .132; P(c, [[tx - s * .05, my - mh + s * .01], [tx + s * .05, my - mh + s * .01], [tx, my - mh + s * .12]], '#f0e6d0', lw * .5); }
    for (let i = 0; i < 5; i++) { const tx = -s * .27 + i * s * .135; P(c, [[tx - s * .05, my + mh - s * .01], [tx + s * .05, my + mh - s * .01], [tx, my + mh - s * .11]], '#f0e6d0', lw * .5); }
    eyePair(c, s, [[-s * .2, -s * .2], [s * .2, -s * .2]], s * .075, st, { sclera: '#ffd23d', brows: true, glow: '#ff9a3d' });
    for (let i = 0; i < 3; i++) { const dx = (i - 1) * s * .2, dy = ((st.t * .6 + i * .33) % 1) * s * .25; c.globalAlpha = 1 - dy / (s * .25); E(c, dx, s * .62 + dy, s * .035, s * .05, '#ff8a3d'); c.globalAlpha = 1; }
  },
  king(c, s, st, o) {
    const lw = s * .035;
    P(c, [[-s * .72, s * .9], [-s * .5, s * .36], [0, s * .28], [s * .5, s * .36], [s * .72, s * .9]], '#2a1a4a', lw);
    P(c, [[-s * .5, s * .36], [0, s * .28], [s * .5, s * .36], [s * .4, s * .5], [0, s * .44], [-s * .4, s * .5]], '#ffc23d', lw * .7);
    E(c, 0, 0, s * .34, s * .38, '#e8e0d0', lw);
    P(c, [[-s * .22, s * .18], [s * .22, s * .18], [s * .16, s * .38], [-s * .16, s * .38]], '#d8d0c0', lw);
    for (let i = -2; i <= 2; i++) Ln(c, i * s * .065, s * .2, i * s * .06, s * .36, INK, lw * .5);
    P(c, [[-s * .04, s * .06], [s * .04, s * .06], [0, s * .13]], '#2a1a30');
    eyePair(c, s, [[-s * .13, -s * .05], [s * .13, -s * .05]], s * .1, st, { sclera: '#1a0a2a', pcol: '#c07aff', glow: '#c07aff', hurtCol: '#c07aff', pupil: .38, noRim: true });
    P(c, [[-s * .32, -s * .22], [-s * .36, -s * .62], [-s * .17, -s * .4], [0, -s * .7], [s * .17, -s * .4], [s * .36, -s * .62], [s * .32, -s * .22]], '#ffc23d', lw);
    E(c, 0, -s * .38, s * .055, s * .055, '#a57cff'); E(c, -s * .22, -s * .32, s * .04, s * .04, '#ff4060'); E(c, s * .22, -s * .32, s * .04, s * .04, '#47f0bd');
  },
  jester(c, s, st, o) {
    const lw = s * .035, sw = Math.sin(st.t * 2.2) * s * .06;
    const cones = [[-1, '#a57cff'], [0, '#47f0bd'], [1, '#a57cff']];
    for (const [k, col] of cones) {
      const tx = k * s * .62 + sw * (k || 1), ty = -s * (k === 0 ? .86 : .62);
      P(c, [[k * s * .14 - s * .16, -s * .28], [tx, ty], [k * s * .14 + s * .16, -s * .28]], col, lw);
      E(c, tx, ty, s * .06, s * .06, '#ffc23d', lw * .7);
    }
    for (let i = 0; i < 9; i++) { const x = -s * .48 + i * s * .12; P(c, [[x, s * .42], [x + s * .06, s * .62], [x + s * .12, s * .42]], i % 2 ? '#f4ead5' : '#ff4060', lw * .6); }
    c.save(); E(c, 0, 0, s * .38, s * .42, '#f4ead5', lw); c.clip(); c.fillStyle = '#16121f'; c.fillRect(0, -s, s, s * 2); c.restore();
    E(c, 0, 0, s * .38, s * .42, null, lw);
    for (const [sx, col] of [[-1, '#16121f'], [1, '#f4ead5']]) P(c, [[sx * s * .15, -s * .2], [sx * s * .25, -s * .08], [sx * s * .15, s * .04], [sx * s * .05, -s * .08]], col, lw * .6);
    eyePair(c, s, [[-s * .15, -s * .08], [s * .15, -s * .08]], s * .06, st, { sclera: '#ff2d55', pcol: '#fff', glow: '#ff2d55', hurtCol: '#ff2d55', noRim: true });
    const open = st.hurt > 0 || st.attack > 0;
    c.beginPath(); c.moveTo(-s * .26, s * .14); c.quadraticCurveTo(0, s * (open ? .46 : .36), s * .26, s * .14); c.quadraticCurveTo(0, s * (open ? .3 : .22), -s * .26, s * .14);
    c.fillStyle = '#3a0a1a'; c.fill(); c.lineWidth = lw; c.strokeStyle = '#ff2d55'; c.stroke();
    for (let i = 0; i < 6; i++) { const x = -s * .2 + i * s * .08; Ln(c, x, s * .2 + Math.abs(x) * .3, x, s * .27, '#f4ead5', lw * .6); }
  },
};

// ---------- boss rendering with red hurt tint ----------
const _bcv = document.createElement('canvas'), _bx = _bcv.getContext('2d');
// hand-drawn boss art (transparent webp), loaded once at start
const BOSS_IMG = {};
// boss art loads on demand (85 pictures), the map preloads the bosses of the current area
function bossImg(id) {
  let im = BOSS_IMG[id];
  if (!im && BOSSES[id] && BOSSES[id].img) { im = new Image(); im.decoding = 'async'; im.src = `art/${BOSSES[id].img}.webp`; BOSS_IMG[id] = im; }
  return im;
}
// painted art (art/<src>.webp): items, spells, hazards; loads once, draws when ready
const ART_IMG = {};
function artImg(src) { let im = ART_IMG[src]; if (!im) { im = new Image(); im.decoding = 'async'; im.src = `art/${src}.webp`; ART_IMG[src] = im; } return im; }
const imgOk = (im) => !!(im && im.complete && im.naturalWidth);
// draw a picture fitted into a size x size box centred on (x, y); false while it is still loading
function drawArt(c, src, x, y, size, rot = 0) {
  const im = artImg(src); if (!imgOk(im)) return false;
  const k = size / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
  if (rot) { c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); } else c.drawImage(im, x - w / 2, y - h / 2, w, h);
  return true;
}
function drawBossImage(c, id, size, st) {
  const im = bossImg(id); if (!im || !im.complete || !im.naturalWidth) return;
  const k = size * 2.3 / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
  const breathe = st.frozen ? 0 : Math.sin(st.t * 2.2) * .025;
  let sx = 1 - breathe * .5, sy = 1 + breathe, rot = st.frozen ? 0 : Math.sin(st.t * 1.3) * .03;
  if (st.attack > 0) { sx *= 1.06; sy *= 1.06; }
  if (st.hurt > 0) { sx *= 1.1; sy *= .88; rot += Math.sin(st.t * 40) * .07; } // flinch: squash and shudder
  c.save(); c.translate(0, size * 1.15); c.rotate(rot); c.scale(sx, sy); c.drawImage(im, -w / 2, -h, w, h);
  if (typeof bossEyes === 'function') bossEyes(c, id, w, h, size); // v40 (crucible.js): the eyes burn red as an attack comes
  c.restore();
}
function renderBoss(c, id, cx, cy, size, st, dpr) {
  const def = BOSSES[id]; if (!def) return;
  const plain = !(st.tint > 0 || st.ice > 0 || st.burn > 0 || st.shock > 0);
  if (plain) { // nothing to tint: draw straight onto the screen (no extra canvas per frame)
    c.save(); c.translate(cx, cy); if (def.img) drawBossImage(c, id, size, st); else ART[def.art](c, size, st, def.o || {}); c.restore(); return;
  }
  const S = Math.ceil(size * 2.3), px = Math.ceil(S * dpr);
  if (_bcv.width !== px) { _bcv.width = px; _bcv.height = px; }
  _bx.setTransform(1, 0, 0, 1, 0, 0); _bx.clearRect(0, 0, px, px);
  _bx.setTransform(dpr, 0, 0, dpr, px / 2, px / 2);
  if (def.img) drawBossImage(_bx, id, size, st); else ART[def.art](_bx, size, st, def.o || {});
  const tints = [];
  if (st.tint > 0) tints.push(`rgba(255,36,60,${(st.tint * .7).toFixed(3)})`);
  if (st.ice > 0) tints.push(`rgba(150,215,255,${(.5 * st.ice).toFixed(3)})`);
  if (st.burn > 0) tints.push(`rgba(255,110,30,${(.22 + .12 * Math.sin(st.t * 20)).toFixed(3)})`);
  if (st.shock > 0 && Math.sin(st.t * 37) > .2) tints.push('rgba(200,240,255,.45)');
  if (tints.length) {
    _bx.setTransform(1, 0, 0, 1, 0, 0); _bx.globalCompositeOperation = 'source-atop';
    for (const t of tints) { _bx.fillStyle = t; _bx.fillRect(0, 0, px, px); }
    _bx.globalCompositeOperation = 'source-over';
  }
  c.drawImage(_bcv, cx - S / 2, cy - S / 2, S, S);
}
function bossPortrait(canvas, id, size = 66) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = size * dpr; canvas.height = size * dpr;
  const c = canvas.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height);
  renderBoss(c, id, canvas.width / 2, canvas.height / 2 + size * .05 * dpr, size * .52 * dpr, { t: 0, hurt: 0, blink: false, angry: false, attack: 0, lx: 0, ly: .3, tint: 0 }, 1);
}

// ---------- the prize of a trial: a black diamond (its colour shows only once it is won) ----------
function drawPrize(c, x, y, s, rar, t) {
  const im = artImg('ui/diamond'), f = spinFrame();
  c.save(); c.translate(x, y + Math.sin((t || 0) * 2.4) * s * .06);
  const g = c.createRadialGradient(0, 0, s * .2, 0, 0, s * 1.7); g.addColorStop(0, 'rgba(150,170,220,.22)'); g.addColorStop(1, 'rgba(150,170,220,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 1.7, 0, TAU); c.fill();
  if (imgOk(im)) { const d = s * 2.5; c.drawImage(im, (f % 4) * 128, Math.floor(f / 4) * 128, 128, 128, -d / 2, -d / 2, d, d); }
  else { c.fillStyle = '#16161c'; c.beginPath(); c.moveTo(-s, -.3 * s); c.lineTo(-.55 * s, -.8 * s); c.lineTo(.55 * s, -.8 * s); c.lineTo(s, -.3 * s); c.lineTo(0, s); c.closePath(); c.fill(); }
  c.restore();
}
// a die of old bone, drawn in three dimensions (the gambler's den on the map)
function drawDie(c, x, y, s, t) {
  // a bone die turning slowly in three dimensions (same pace as the crown and the diamonds)
  const a = performance.now() / SPIN_MS * TAU, tilt = .5, b = Math.sin((t || 0) * 2) * s * .04, h = s * .62;
  c.save(); c.translate(x, y + b); c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(0, h * 1.35, s * .9, s * .26, 0, 0, TAU); c.fill();
  const V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(([px, py, pz]) => {
    let X = px * Math.cos(a) + pz * Math.sin(a), Z = -px * Math.sin(a) + pz * Math.cos(a), Y = py;
    const Y2 = Y * Math.cos(tilt) - Z * Math.sin(tilt), Z2 = Y * Math.sin(tilt) + Z * Math.cos(tilt);
    return [X * h, Y2 * h, Z2];
  });
  const F = [[[0, 1, 2, 3], 1], [[5, 4, 7, 6], 6], [[4, 0, 3, 7], 3], [[1, 5, 6, 2], 4], [[4, 5, 1, 0], 2], [[3, 2, 6, 7], 5]];
  const PIPS = { 1: [[.5, .5]], 2: [[.28, .28], [.72, .72]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.28, .28], [.72, .28], [.28, .72], [.72, .72]], 5: [[.26, .26], [.74, .26], [.5, .5], [.26, .74], [.74, .74]], 6: [[.28, .24], [.72, .24], [.28, .5], [.72, .5], [.28, .76], [.72, .76]] };
  const vis = F.map(([q, n]) => { const P = q.map((i) => V[i]); const nz = (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[0][0]); return { P, n, nz, z: P.reduce((s2, p) => s2 + p[2], 0) }; })
    .filter((f) => f.nz < 0).sort((p, q) => q.z - p.z);
  for (const f of vis) {
    const [p0, p1, , p3] = f.P, lit = clamp(.55 + .45 * (-f.nz / (h * h * 4)), .35, 1);
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], vx = p3[0] - p0[0], vy = p3[1] - p0[1];
    const gr = c.createLinearGradient(p0[0], p0[1], p0[0] + ux + vx, p0[1] + uy + vy); gr.addColorStop(0, `rgb(${Math.round(242 * lit)},${Math.round(232 * lit)},${Math.round(204 * lit)})`); gr.addColorStop(1, `rgb(${Math.round(196 * lit)},${Math.round(176 * lit)},${Math.round(132 * lit)})`);
    c.beginPath(); f.P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = gr; c.fill(); c.strokeStyle = '#2a1e12'; c.lineWidth = s * .06; c.stroke();
    for (const [pu, pv] of PIPS[f.n]) { c.save(); c.transform(ux, uy, vx, vy, p0[0], p0[1]); c.fillStyle = f.n === 1 ? '#7a1010' : '#24160e'; c.beginPath(); c.arc(pu, pv, .1, 0, TAU); c.fill(); c.restore(); }
  }
  c.restore();
}
// a bonfire on the map: the burning sword of the bonfire screen, framed (dim and still while unlit)
const BF_VID = (() => {
  const v = document.createElement('video'); v.src = 'art/bonfire.mp4'; v.muted = true; v.loop = true; v.preload = 'auto'; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
  Object.assign(v.style, { position: 'fixed', left: '-2px', top: '-2px', width: '1px', height: '1px', opacity: '0', pointerEvents: 'none' });
  document.body.appendChild(v); return v;
})();
function drawBonfireIcon(c, x, y, r, lit, t) {
  const live = lit && BF_VID.readyState >= 2 && !BF_VID.paused, still = artImg('ui/bonfire-still');
  c.save();
  if (lit) { const g = c.createRadialGradient(x, y, r * .3, x, y, r * 2.2); g.addColorStop(0, 'rgba(255,140,50,.42)'); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.2, 0, TAU); c.fill(); }
  c.fillStyle = '#050302'; c.beginPath(); c.arc(x, y, r * 1.12, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.arc(x, y, r * 1.02, 0, TAU); c.clip();
  if (live) c.drawImage(BF_VID, 40, 300, 460, 460, x - r * 1.15, y - r * 1.15, r * 2.3, r * 2.3);
  else if (imgOk(still)) { c.globalAlpha = lit ? 1 : .55; c.drawImage(still, x - r * 1.15, y - r * 1.15, r * 2.3, r * 2.3); c.globalAlpha = 1; }
  if (!lit) { c.fillStyle = 'rgba(8,6,10,.6)'; c.fillRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4); }
  c.restore();
  const rim = c.createLinearGradient(x, y - r, x, y + r); rim.addColorStop(0, lit ? '#e0b060' : '#8a7a62'); rim.addColorStop(1, lit ? '#6a4418' : '#3a3228');
  c.strokeStyle = rim; c.lineWidth = Math.max(2, r * .14); c.beginPath(); c.arc(x, y, r * 1.06, 0, TAU); c.stroke();
  c.restore();
}
// ---------- critters (companions and wild animals) ----------
function drawCritter(c, id, x, y, r, t, mood) {
  const lw = r * .13, sad = mood === 'hurt';
  c.save(); c.translate(x, y);
  const eye = (ex, ey, er = r * .14) => { if (sad) { Ln(c, ex - er, ey, ex + er, ey, INK, lw); return; } E(c, ex, ey, er, er, INK); E(c, ex - er * .3, ey - er * .35, er * .35, er * .35, '#fff'); };
  if (id === 'sparrow') {
    const fl = Math.sin(t * 14) * .45;
    E(c, -r * .95, r * .05, r * .5, r * .26, '#4a9ad0', lw, -.4 - fl);
    E(c, r * .95, r * .05, r * .5, r * .26, '#4a9ad0', lw, .4 + fl);
    P(c, [[-r * .2, -r * .8], [0, -r * 1.25], [r * .2, -r * .8]], '#4a9ad0', lw * .6);
    E(c, 0, 0, r * .9, r * .9, '#7fd4ff', lw);
    E(c, 0, r * .35, r * .55, r * .42, '#e8f6ff');
    eye(-r * .3, -r * .18); eye(r * .3, -r * .18);
    P(c, [[-r * .15, r * .02], [r * .15, r * .02], [0, r * .3]], '#ffb43a', lw * .6);
  } else if (id === 'hedgehog') {
    for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; P(c, [[Math.cos(a - .2) * r * .8, Math.sin(a - .2) * r * .8], [Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35], [Math.cos(a + .2) * r * .8, Math.sin(a + .2) * r * .8]], '#6a4a2a', lw * .6); }
    E(c, 0, 0, r, r * .85, '#c98a5a', lw);
    E(c, 0, r * .25, r * .6, r * .45, '#f0dcc0');
    eye(-r * .26, r * .02); eye(r * .26, r * .02);
    E(c, 0, r * .3, r * .12, r * .09, INK);
  } else if (id === 'fox') {
    for (const sx of [-1, 1]) P(c, [[sx * r * .2, -r * .5], [sx * r * .85, -r * 1.15], [sx * r * .85, -r * .2]], '#ff8a3d', lw);
    P(c, [[-r * 1, -r * .4], [r * 1, -r * .4], [r * .3, r * .8], [-r * .3, r * .8]], '#ff8a3d', lw);
    P(c, [[-r * .9, -r * .2], [-r * .1, r * .2], [-r * .25, r * .75]], '#fff2e0'); P(c, [[r * .9, -r * .2], [r * .1, r * .2], [r * .25, r * .75]], '#fff2e0');
    eye(-r * .35, -r * .1); eye(r * .35, -r * .1);
    E(c, 0, r * .62, r * .12, r * .09, INK);
  } else if (id === 'turtle') {
    for (const [lx, ly] of [[-.82, .5], [.82, .5], [-.8, -.2], [.8, -.2]]) E(c, lx * r, ly * r, r * .22, r * .17, '#9ad07a', lw * .7);
    E(c, 0, r * .12, r * .95, r * .75, '#4a9a52', lw);
    for (const [hx, hy] of [[0, .14], [-.45, -.04], [.45, -.04], [-.4, .42], [.4, .42]]) E(c, hx * r, hy * r, r * .22, r * .17, '#6fcf7a', lw * .5);
    E(c, 0, -r * .78, r * .42, r * .34, '#9ad07a', lw);
    eye(-r * .16, -r * .82, r * .09); eye(r * .16, -r * .82, r * .09);
    Ln(c, -r * .12, -r * .62, r * .12, -r * .62, INK, lw * .6);
  } else if (id === 'moth') {
    const fl = Math.sin(t * 10) * .25;
    c.save(); c.shadowColor = '#ffe27a'; c.shadowBlur = r * .8;
    for (const sx of [-1, 1]) { E(c, sx * r * .62, -r * .25, r * .62, r * .45, '#ffe27a', lw, sx * (.4 + fl)); E(c, sx * r * .5, r * .4, r * .42, r * .3, '#f0c04a', lw, sx * (-.3 - fl)); }
    c.restore();
    E(c, 0, 0, r * .3, r * .75, '#5a4a3a', lw);
    Ln(c, -r * .1, -r * .7, -r * .4, -r * 1.2, INK, lw * .7); Ln(c, r * .1, -r * .7, r * .4, -r * 1.2, INK, lw * .7);
    eye(-r * .12, -r * .45, r * .08); eye(r * .12, -r * .45, r * .08);
  }
  c.restore();
}

// ---------- heart (player) ----------
function heartPath(c, x, y, s) {
  const w = s / 2;
  c.beginPath(); c.moveTo(x, y + s * .38);
  c.bezierCurveTo(x - w * 1.15, y - s * .02, x - w * .6, y - s * .6, x, y - s * .2);
  c.bezierCurveTo(x + w * .6, y - s * .6, x + w * 1.15, y - s * .02, x, y + s * .38);
  c.closePath();
}
// the player: a small human-like soul with a glowing heart (art/soul/*.webp, 4 frames). (x, y) is where its heart is.
function drawHeartSkin(c, x, y, s, skin, t) {
  const S = SKINS[skin] || SKINS.classic, im = artImg('soul/' + (S.soul || 'ember'));
  const g = c.createRadialGradient(x, y - s * .2, 0, x, y - s * .2, s * 2.1); g.addColorStop(0, hexA(S.col || '#ff7a2a', .42)); g.addColorStop(.6, hexA(S.col || '#ff7a2a', .12)); g.addColorStop(1, hexA(S.col || '#ff7a2a', 0));
  c.fillStyle = g; c.beginPath(); c.arc(x, y - s * .2, s * 2.1, 0, TAU); c.fill();
  if (!imgOk(im)) { heartPath(c, x, y + s * .09, s); c.fillStyle = S.col || '#ff4060'; c.fill(); return; }
  const fw = im.naturalWidth / 4, fh = im.naturalHeight, h = s * 3, w = h * fw / fh, f = Math.floor((t || 0) * 5) % 4;
  c.save(); c.shadowColor = S.col || '#ff7a2a'; c.shadowBlur = 7; c.drawImage(im, f * fw, 0, fw, fh, x - w / 2, y - h * .55, w, h); c.restore();
}
const hexA = (hx, a) => { const n = parseInt(hx.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
function skinPreview(canvas, skin, trail) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), S = 64;
  canvas.width = S * dpr; canvas.height = S * dpr;
  const c = canvas.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, S, S);
  if (trail) {
    const cols = { sparkle: ['#fff', '#ffe9a0'], flame: ['#ff7a2a', '#ffd24a'], stardust: ['#a57cff', '#4cc3ff', '#47f0bd'], bubbles: ['#bfe8ff'], none: [] }[trail] || [];
    for (let i = 0; i < 10 && cols.length; i++) {
      const px = 14 + i * 3.2, py = 44 - i * 2.6 + Math.sin(i) * 3;
      c.globalAlpha = .25 + i * .07; c.fillStyle = cols[i % cols.length];
      if (trail === 'bubbles') { c.strokeStyle = cols[0]; c.lineWidth = 1.2; c.beginPath(); c.arc(px, py, 2 + i * .2, 0, TAU); c.stroke(); }
      else c.fillRect(px - 1.6, py - 1.6, 3.2, 3.2);
    }
    c.globalAlpha = 1;
    drawHeartSkin(c, 46, 22, 15, settings.skin, 0);
  } else drawHeartSkin(c, 32, 34, 21, skin, performance.now() / 1000);
}

// ---------- overworld map ----------
const MAPTHEME = [
  { bg: '#173524', blob: ['#1f4430', '#24503a', '#1b3d2b'], river: '#2b6f93', riverGlow: null, path: '#ecdcaa', deco: 'tree' },
  { bg: '#2a1216', blob: ['#361a1c', '#422022', '#30171a'], river: '#ff5a1a', riverGlow: '#ff8a3d', path: '#f4c88e', deco: 'rock' },
  { bg: '#15122b', blob: ['#1f1a3c', '#272150', '#1a1634'], river: '#3a2a8a', riverGlow: '#a57cff', path: '#d9cfff', deco: 'spire' },
];
const GLYPH = {
  dice: 'M5 5h14v14H5z M9 9h.01 M15 15h.01 M12 12h.01',
  paw: 'M12 13a4 3.5 0 1 0 .01 0z M6 10a1.6 1.6 0 1 0 .01 0z M9.5 6.5a1.6 1.6 0 1 0 .01 0z M14.5 6.5a1.6 1.6 0 1 0 .01 0z M18 10a1.6 1.6 0 1 0 .01 0z',
  skull: 'M12 4a7 7 0 0 0-7 7c0 2.6 1.4 4.2 2.6 5.2V19h8.8v-2.8C17.6 15.2 19 13.6 19 11a7 7 0 0 0-7-7z M9.5 11.5h.01 M14.5 11.5h.01',
  bag: 'M5.5 9h13l-1 11h-11z M9 9V7.5a3 3 0 0 1 6 0V9',
  fire: 'M12 4c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.6-3.6 2-5.6 1.2 1 1.8 2.2 1.8 3.6 1.2-2 1.4-4.8 1.2-8z',
  castle: 'M5 20V9h3v3h2.5V9h3v3H16V9h3v11z M10.5 20v-3a1.5 1.5 0 0 1 3 0v3',
  shield: 'M12 4l6.5 2.5v5c0 4-2.7 7-6.5 8.5-3.8-1.5-6.5-4.5-6.5-8.5v-5z',
  star: 'M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z',
  seven: 'M6 5h12l-7 15 M9 12h6',
  cherry: 'M3.7 16.5a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0-7.6 0z M12.7 17a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0-7.6 0z M7.5 12.7C9 8 12 5 17 3.5 M16.5 13.2C16 9 15.5 6 17 3.5',
  coin: 'M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0z M7.5 12a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0z',
  thumb: 'M7 11V21H4V11z M7 11l4-7c1.5 0 2.5 1 2.2 2.6L12.5 10H19a2 2 0 0 1 2 2.3l-1.2 6.6A2.5 2.5 0 0 1 17.3 21H7',
};
const _glyph = {};
function glyph(name) { if (!_glyph[name]) _glyph[name] = new Path2D(GLYPH[name]); return _glyph[name]; }
function pathPoints(a, b, bend) { // quadratic curve between nodes, returned as samples
  const mx = (a.x + b.x) / 2 + (b.y - a.y) * bend, my = (a.y + b.y) / 2 - (b.x - a.x) * bend, pts = [];
  for (let i = 0; i <= 24; i++) { const t = i / 24, u = 1 - t; pts.push({ x: u * u * a.x + 2 * u * t * mx + t * t * b.x, y: u * u * a.y + 2 * u * t * my + t * t * b.y }); }
  return pts;
}
// the static part of the map (ground, river, scenery) is painted once per world and size
const _mapCache = { key: '', cv: null }, _portraits = {};
function nodePortrait(id) {
  if (_portraits[id]) return _portraits[id];
  const def = BOSSES[id]; if (!def) return null;
  if (def.img) { const im = bossImg(id); if (!im || !im.complete || !im.naturalWidth) return null; }
  const cv = document.createElement('canvas'); cv.width = cv.height = 112;
  renderBoss(cv.getContext('2d'), id, 56, 60, 44, { t: 0, hurt: 0, blink: false, angry: false, attack: 0, lx: 0, ly: .3, tint: 0 }, 1);
  return (_portraits[id] = cv);
}
function mapTree(c, x, y, s, rng, th) {
  E(c, x + s * .25, y + s * .55, s * .7, s * .22, 'rgba(0,0,0,.25)');
  if (rng() < .35) { // pine
    c.fillStyle = '#4a321e'; c.fillRect(x - s * .08, y + s * .1, s * .16, s * .45);
    for (let i = 0; i < 3; i++) P(c, [[x - s * (.55 - i * .12), y + s * (.2 - i * .32)], [x, y - s * (.55 + i * .3)], [x + s * (.55 - i * .12), y + s * (.2 - i * .32)]], i % 2 ? '#2f6b3d' : '#357a45', 1.3);
  } else {
    c.fillStyle = '#4a321e'; c.fillRect(x - s * .1, y, s * .2, s * .55);
    const g = rng() < .5 ? ['#2f7a45', '#4b9a55'] : ['#3a8a4a', '#5aac5e'];
    E(c, x, y - s * .25, s * .62, s * .58, g[0], 1.5); E(c, x - s * .18, y - s * .42, s * .3, s * .26, g[1]);
    if (rng() < .3) for (let i = 0; i < 3; i++) E(c, x + (rng() - .5) * s * .8, y - s * .2 + (rng() - .5) * s * .5, s * .07, s * .07, '#e8504a');
  }
}
function mapStatic(w, h, worldIdx, nodes, links, seed) {
  const key = [w, h, worldIdx, seed].join('|');
  if (_mapCache.key === key) return _mapCache.cv;
  const dpr = Math.min(window.devicePixelRatio || 1, 2), cv = document.createElement('canvas'); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const th = MAPTHEME[worldIdx], rng = mulberry(seed);
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, shade(th.bg, .12)); g.addColorStop(1, shade(th.bg, -.25)); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 34; i++) { const x = rng() * w, y = rng() * h, r = 30 + rng() * 90; c.fillStyle = th.blob[i % 3]; c.beginPath(); c.ellipse(x, y, r, r * (.5 + rng() * .4), rng() * 3, 0, TAU); c.fill(); }
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${rng() < .5 ? '255,255,255' : '0,0,0'},${(.03 + rng() * .05).toFixed(3)})`; c.fillRect(rng() * w, rng() * h, 1.5, 1.5); }
  // river with banks
  const ry0 = h * (.42 + rng() * .14), rw = Math.max(12, w * .05), ry = (x) => ry0 + Math.sin(x * .02 + 1) * h * .03;
  c.save(); c.lineCap = 'round';
  const stroke = (col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let x = -10; x <= w + 10; x += 6) x < 0 ? c.moveTo(x, ry(x)) : c.lineTo(x, ry(x)); c.stroke(); };
  stroke(worldIdx === 0 ? '#6b5a3a' : worldIdx === 1 ? '#1a0a0a' : '#0c0a1c', rw + 8); stroke(th.river, rw); stroke(shade(th.river, .25), rw * .35);
  c.restore();
  // scenery, kept off the nodes, paths and river
  const nodeR = clamp(Math.min(w, h) * .055, 15, 25);
  const busy = (x, y, m) => nodes.some((n) => Math.hypot(n.px - x, n.py - y) < nodeR * m) || Math.abs(y - ry(x)) < rw;
  const pts = []; for (const lk of links) pts.push(...pathPoints({ x: nodes[lk.a].px, y: nodes[lk.a].py }, { x: nodes[lk.b].px, y: nodes[lk.b].py }, lk.bend));
  const onPath = (x, y) => pts.some((p) => Math.hypot(p.x - x, p.y - y) < 11);
  const items = [];
  for (let i = 0; i < 150; i++) { const x = rng() * w, y = rng() * h; if (busy(x, y, 2.3) || onPath(x, y)) continue; items.push([x, y, 7 + rng() * 10, rng()]); }
  items.sort((p, q) => p[1] - q[1]);
  for (const [x, y, s, r] of items) {
    if (worldIdx === 0) {
      if (r < .55) mapTree(c, x, y, s, rng, th);
      else if (r < .7) { E(c, x, y, s * .5, s * .3, '#3f8f4a', 1.2); E(c, x - s * .2, y - s * .1, s * .2, s * .15, '#5aac5e'); }
      else if (r < .8) { c.fillStyle = '#e8e0c8'; c.fillRect(x - 1, y - s * .2, 2, s * .35); E(c, x, y - s * .25, s * .3, s * .18, '#d8323a', 1); E(c, x - s * .1, y - s * .3, s * .05, s * .04, '#fff'); }
      else if (r < .92) for (let k = 0; k < 4; k++) E(c, x + (rng() - .5) * s, y + (rng() - .5) * s * .5, 1.6, 1.6, pick(['#ffe27a', '#ff9ad0', '#fff', '#a5c8ff']));
      else { P(c, [[x - s * .5, y + s * .2], [x - s * .3, y - s * .25], [x + s * .35, y - s * .2], [x + s * .5, y + s * .2]], '#7a7a6a', 1.2); }
    } else if (worldIdx === 1) {
      if (r < .5) { P(c, [[x - s * .7, y + s * .4], [x - s * .3, y - s * .5], [x + s * .4, y - s * .3], [x + s * .7, y + s * .4]], rng() < .5 ? '#5a3a34' : '#4a2e2a', 1.5); c.strokeStyle = '#ff8a3d'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - s * .2, y - s * .2); c.lineTo(x, y + s * .1); c.lineTo(x + s * .25, y); c.stroke(); }
      else if (r < .7) { c.save(); c.shadowColor = '#ff8a3d'; c.shadowBlur = 12; E(c, x, y, s * .7, s * .3, '#ff6a1a'); c.restore(); E(c, x, y, s * .45, s * .18, '#ffc23d'); }
      else if (r < .88) for (let k = 0; k < 3; k++) P(c, [[x + k * 4 - 6, y + 4], [x + k * 4 - 4, y - s * (.5 + k % 2 * .3)], [x + k * 4 - 2, y + 4]], '#ff9a5a', 1);
      else { c.strokeStyle = '#d8c8b0'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - s * .5, y); c.lineTo(x + s * .5, y - s * .2); c.stroke(); E(c, x - s * .55, y, 2.5, 2.5, '#d8c8b0'); }
    } else {
      if (r < .45) { P(c, [[x - s * .35, y + s * .5], [x, y - s * 1.2], [x + s * .35, y + s * .5]], rng() < .5 ? '#3a3070' : '#4a3a8a', 1.5); c.fillStyle = 'rgba(215,207,255,.35)'; c.fillRect(x - 1, y - s * .8, 2, s * 1.1); }
      else if (r < .65) { for (let k = 0; k < 3; k++) P(c, [[x + (k - 1) * s * .3 - 3, y + 3], [x + (k - 1) * s * .35, y - s * (.6 + (k === 1) * .5)], [x + (k - 1) * s * .3 + 3, y + 3]], '#a57cff', 1.2); }
      else if (r < .82) { c.fillStyle = '#2a2450'; c.fillRect(x - s * .25, y - s * .9, s * .5, s * 1.2); c.strokeStyle = INK; c.lineWidth = 1.2; c.strokeRect(x - s * .25, y - s * .9, s * .5, s * 1.2); c.fillStyle = '#4a3a8a'; c.fillRect(x - s * .35, y - s * 1, s * .7, s * .18); }
      else { E(c, x, y, s * .6, s * .25, '#1a1634', 1.2); E(c, x, y - s * .1, s * .35, s * .12, '#3a2a8a'); }
    }
  }
  // edge vignette
  const vg = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); c.fillStyle = vg; c.fillRect(0, 0, w, h);
  _mapCache.key = key; _mapCache.cv = cv; _mapCache.ry = ry; _mapCache.rw = rw;
  return cv;
}
const NODE_LABEL = { casino: 'Gambler’s den', secret: '???' };
const MAP_BG = {};
function mapBg(i) { if (!MAP_BG[i]) { const im = new Image(); im.decoding = 'async'; im.src = `art/bg/${String(i + 1).padStart(2, '0')}.webp`; MAP_BG[i] = im; } return MAP_BG[i]; }
// the painting is shown whole (a square), centred; the leftover space shows a blurred, darkened copy
function mapXf(w, h) { const S = Math.min(w, h); return { S, ox: (w - S) / 2, oy: (h - S) / 2 }; }
const mapPt = (w, h, p) => { const X = mapXf(w, h); return { x: X.ox + p[0] * X.S, y: X.oy + p[1] * X.S }; };
function mapBackdrop(w, h, worldIdx) {
  const im = mapBg(worldIdx); if (!im.complete || !im.naturalWidth) return null;
  const key = worldIdx + ':' + w + 'x' + h;
  if (_mapCache.key === key) return _mapCache.cv;
  const k = 2, cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
  const c = cv.getContext('2d'); c.scale(k, k);
  const X = mapXf(w, h), C = Math.max(w, h);
  c.fillStyle = '#0a0806'; c.fillRect(0, 0, w, h);
  if (X.ox > 0) { const o = im.naturalWidth * .006; c.drawImage(im, o, 0, im.naturalWidth - o * 2, im.naturalHeight, X.ox, X.oy, X.S, X.S); } else c.drawImage(im, X.ox, X.oy, X.S, X.S); // v77: wide windows leave out the light outer columns some paintings have
  const ext = X.S * .3, iw = im.naturalWidth, ih = im.naturalHeight;
  c.save(); c.translate(0, X.oy + X.S); c.scale(1, -1); c.drawImage(im, 0, ih * (1 - .3), iw, ih * .3, X.ox, -ext, X.S, ext); c.restore();
  c.save(); c.translate(0, X.oy); c.scale(1, -1); c.drawImage(im, 0, 0, iw, ih * .3, X.ox, 0, X.S, ext); c.restore();
  if (X.ox > 0) { // v77: a wide window shows the painting zoomed out: its sides continue as a darkening mirror image
    const sw = Math.min(X.ox, X.S * .45), sx = sw / X.S * iw, o = iw * .006; // o: some paintings have a light outer column; leave it out of the mirror
    c.save(); c.translate(X.ox, 0); c.scale(-1, 1); c.drawImage(im, o, 0, sx, ih, 0, X.oy, sw, X.S); c.restore();
    c.save(); c.translate(X.ox + X.S, 0); c.scale(-1, 1); c.drawImage(im, iw - o - sx, 0, sx, ih, -sw, X.oy, sw, X.S); c.restore();
    for (const [x0, dir] of [[X.ox, -1], [X.ox + X.S, 1]]) {
      const e = X.S * .07, g = c.createLinearGradient(x0 - dir * e, 0, x0 + dir * sw, 0), f = e / (e + sw); // one smooth fall into the dark, starting a little inside the painting
      g.addColorStop(0, 'rgba(8,6,5,0)'); g.addColorStop(f, 'rgba(8,6,5,.4)'); g.addColorStop(f + (1 - f) * .02, 'rgba(8,6,5,.5)'); g.addColorStop(1, 'rgba(8,6,5,.96)');
      c.fillStyle = g; c.fillRect(Math.min(x0 - dir * e, x0 + dir * sw), 0, sw + e, h);
    }
  }
  for (const [y0, dir] of [[X.oy + X.S, 1], [X.oy, -1]]) { const g = c.createLinearGradient(0, y0, 0, y0 + dir * ext); g.addColorStop(0, 'rgba(8,6,5,0)'); g.addColorStop(1, 'rgba(8,6,5,.92)'); c.fillStyle = g; c.fillRect(0, Math.min(y0, y0 + dir * ext), w, ext); }
  if (false) { for (const [y0, dir] of [[X.oy, 1], [X.oy + X.S, -1]]) { const g = c.createLinearGradient(0, y0, 0, y0 + dir * 26); g.addColorStop(0, 'rgba(6,4,12,.55)'); g.addColorStop(1, 'rgba(6,4,12,0)'); c.fillStyle = g; c.fillRect(0, Math.min(y0, y0 + dir * 26), w, 26); } }
  const v = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .75); v.addColorStop(0, 'rgba(6,4,12,0)'); v.addColorStop(1, 'rgba(6,4,12,.45)'); c.fillStyle = v; c.fillRect(0, 0, w, h);
  _mapCache.key = key; _mapCache.cv = cv; return cv;
}
// a bonfire: a sword driven into a mound of ash and bone, burning when lit
function drawBonfire(c, x, y, r, lit, t) {
  c.save(); c.translate(x, y);
  if (lit) { const g = c.createRadialGradient(0, -r * .2, 1, 0, -r * .2, r * 2.6); g.addColorStop(0, 'rgba(255,150,60,.55)'); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, -r * .2, r * 2.6, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(0, r * .55, r * 1.1, r * .32, 0, 0, TAU); c.fill();
  c.fillStyle = lit ? '#3a2a22' : '#2a2624'; c.beginPath(); c.ellipse(0, r * .4, r * .95, r * .38, 0, 0, TAU); c.fill(); // ash mound
  c.fillStyle = lit ? '#6a4a3a' : '#4a4440'; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI + .2; c.beginPath(); c.arc(Math.cos(a) * r * .6, r * .4 - Math.sin(a) * r * .12, r * .1, 0, TAU); c.fill(); }
  // the coiled sword
  c.save(); c.rotate(.08); c.fillStyle = '#7a7470'; c.strokeStyle = '#0a0806'; c.lineWidth = Math.max(1, r * .06);
  c.beginPath(); c.moveTo(-r * .08, r * .35); c.lineTo(-r * .1, -r * .7); c.lineTo(0, -r * .9); c.lineTo(r * .1, -r * .7); c.lineTo(r * .08, r * .35); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#4a3a2a'; c.fillRect(-r * .32, -r * .78, r * .64, r * .1); c.strokeRect(-r * .32, -r * .78, r * .64, r * .1);
  c.fillRect(-r * .06, -r * 1.12, r * .12, r * .34); c.restore();
  if (lit) {
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const fx = (i - 3) * r * .16, fl = .6 + .4 * Math.sin(t * (9 + i) + i * 1.7), h = r * (.6 + .5 * fl) * (1 - Math.abs(i - 3) * .14);
      c.fillStyle = i % 2 ? `rgba(255,140,40,${(.55 * fl).toFixed(2)})` : `rgba(255,210,120,${(.45 * fl).toFixed(2)})`;
      c.beginPath(); c.moveTo(fx - r * .14, r * .3); c.quadraticCurveTo(fx - r * .1, r * .3 - h * .6, fx + Math.sin(t * 6 + i) * r * .08, r * .3 - h); c.quadraticCurveTo(fx + r * .12, r * .3 - h * .5, fx + r * .14, r * .3); c.closePath(); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
  }
  c.restore();
}
// the king's crown, slowly turning (16 frames of 160px in art/ui/crown-spin.webp); y is where its base sits
function drawCrownSpin(c, x, y, w) {
  const im = artImg('ui/crown-spin'); if (!imgOk(im)) return;
  const f = spinFrame(), F = im.naturalWidth / 4;
  c.drawImage(im, (f % 4) * F, Math.floor(f / 4) * F, F, F, x - w / 2, y - w + w * .03, w, w);
}
// every turning icon on the map turns at the same calm pace: one turn in 4.8 s
const SPIN_MS = 4800, spinFrame = () => Math.floor(performance.now() / (SPIN_MS / 16)) % 16;
function drawMapScene(c, w, h, worldIdx, nodes, links, state) {
  const t = state.t, tint = WORLDS[worldIdx].tint;
  const bd = mapBackdrop(w, h, worldIdx);
  if (bd) c.drawImage(bd, 0, 0, w, h); else { c.fillStyle = '#0e0b09'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(230,220,203,.5)'; c.font = 'italic 13px Georgia,serif'; c.textAlign = 'center'; c.fillText(tl('The road appears...'), w / 2, h / 2); }
  c.fillStyle = 'rgba(8,6,5,.22)'; c.fillRect(0, 0, w, h); // a little darker, for the serious tone
  const nodeR = clamp(Math.min(w, h) * .05, 14, 23), q = 1.15 / (state.iz || state.z || 1); // v74: iz = the map's opening zoom, so the stops grow as you zoom in
  const around = (x, y) => { c.translate(x, y); c.scale(q, q); c.translate(-x, -y); };
  c.lineCap = 'round'; c.lineJoin = 'round';
  const near = (lk) => { const a = nodes[lk.a]; return state.token && Math.hypot(state.token.x - a.px, state.token.y - a.py) < 3; };
  for (const lk of links) {
    const pts = lk.pts.map((p) => mapPt(w, h, p));
    const done = state.walked.has(lk.a + '>' + lk.b), next = state.avail.includes(lk.b) && (near(lk) || state.done.has(lk.a));
    const line = (col, lw) => { c.strokeStyle = col; c.lineWidth = lw * q; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke(); };
    if (done) { line('rgba(5,4,3,.4)', 6); line('rgba(230,210,170,.6)', 2); }
    else if (next) { line('rgba(5,4,3,.5)', 7); c.setLineDash([3 * q, 8 * q]); c.lineDashOffset = -t * 22 * q; line('rgba(240,150,70,1)', 3.5); c.setLineDash([]); }
    else { c.setLineDash([1 * q, 7 * q]); line('rgba(230,220,203,.38)', 2.5); c.setLineDash([]); }
  }
  for (const n of nodes) {
    if (n.type === 'start') { drawRoadStart(c, n.px, n.py, nodeR * q); continue; }
    c.save(); around(n.px, n.py);
    const avail = state.avail.includes(n.id) || state.back.includes(n.id) || (n.id === state.at && (n.type === 'fire' || n.type === 'merchant')), done = state.done.has(n.id), sel = state.sel === n.id;
    const r = nodeR * (n.type === 'level' && n.k === 5 ? 1.45 : n.type === 'level' && n.k === 4 ? 1.2 : n.type === 'level' ? 1.08 : n.type === 'fire' ? 1.1 : 1) * (sel ? 1.08 : 1) * (n.extra || n.road ? .86 : 1);
    if (avail) { const pr = r + 6 + Math.sin(t * 4) * 2; c.strokeStyle = sel ? 'rgba(217,171,76,.28)' : 'rgba(232,121,43,.25)'; c.lineWidth = 6; c.beginPath(); c.arc(n.px, n.py, pr, 0, TAU); c.stroke(); c.strokeStyle = sel ? '#d9ab4c' : 'rgba(240,150,70,.9)'; c.lineWidth = 2; c.stroke(); }
    if (state.blood === n.id) { const p = .6 + .4 * Math.sin(t * 3); c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(n.px, n.py, 2, n.px, n.py, r * 2.4); g.addColorStop(0, `rgba(220,30,30,${(.7 * p).toFixed(2)})`); g.addColorStop(1, 'rgba(160,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(n.px, n.py, r * 2.4, 0, TAU); c.fill(); c.restore(); }
    if (n.type === 'fire') { drawBonfireIcon(c, n.px, n.py, r * .92, state.lit.has(n.id), t); }
    else if (n.type === 'merchant') { E(c, n.px, n.py + r * .4, r, r * .5, 'rgba(5,4,3,.55)'); if (typeof drawMerchant === 'function') drawMerchant(c, n.px, n.py - r * .05, r * .82, t); }
    else {
      const base = n.type === 'level' ? (n.k === 5 ? '#6a1a1a' : n.k === 4 ? '#5a4a2a' : '#3a342e') : n.type === 'casino' ? '#3a2a4a' : n.type === 'vault' ? '#3a3226' : '#1a1014';
      E(c, n.px, n.py + r * .35, r * 1.05, r * .55, 'rgba(5,4,3,.6)');
      const fill = done ? shade(base, -.4) : base;
      const gg = c.createRadialGradient(n.px - r * .35, n.py - r * .4, r * .1, n.px, n.py, r); gg.addColorStop(0, shade(fill, .2)); gg.addColorStop(1, fill);
      c.fillStyle = gg; c.beginPath(); c.arc(n.px, n.py, r, 0, TAU); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#0a0806'; c.stroke();
      c.lineWidth = 1; c.strokeStyle = n.type === 'level' && n.k === 5 ? 'rgba(217,171,76,.8)' : 'rgba(200,170,110,.45)'; c.beginPath(); c.arc(n.px, n.py, r - 2.5, 0, TAU); c.stroke();
      const port = n.type === 'level' ? nodePortrait(n.boss) : null;
      if (port) {
        c.save(); c.beginPath(); c.arc(n.px, n.py, r - 3, 0, TAU); c.clip(); c.fillStyle = 'rgba(5,4,3,.6)'; c.fillRect(n.px - r, n.py - r, r * 2, r * 2);
        c.filter = done ? 'grayscale(1) brightness(.5)' : 'saturate(.75) brightness(.9)'; c.drawImage(port, n.px - r * 1.15, n.py - r * 1.15, r * 2.3, r * 2.3); c.filter = 'none'; c.restore();
        const bx = n.px - r * .78, by = n.py + r * .7, bg = c.createRadialGradient(bx - 2.5, by - 3, 1, bx, by, 9);
        bg.addColorStop(0, n.k === 5 ? '#b8443a' : '#6a5a48'); bg.addColorStop(1, n.k === 5 ? '#3a0a08' : '#14100c');
        c.fillStyle = bg; c.beginPath(); c.arc(bx, by, 8.5, 0, TAU); c.fill(); c.strokeStyle = n.k === 5 ? '#d9ab4c' : '#8a7452'; c.lineWidth = 1.3; c.stroke();
        c.fillStyle = n.k === 5 ? '#d9ab4c' : '#e6dccb'; c.font = '700 10px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; if (n.k === 5) drawCrownSpin(c, bx, by + 6, 15); else c.fillText(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][(n.num || n.k) - 1], bx, by + .5);
      } else {
        if (n.type === 'casino') { c.save(); if (done) c.globalAlpha = .45; drawDie(c, n.px, n.py - r * .05, r * .62, t); c.restore(); }
        else if (n.type === 'vault') { c.save(); if (done) c.globalAlpha = .4; drawPrize(c, n.px, n.py, r * .55, 0, t); c.restore(); }
        else { // the horror's door: a skull of old bone
          c.save(); c.translate(n.px, n.py); const sc = r * 1.25 / 24; c.scale(sc, sc); c.translate(-12, -12);
          const bone = c.createLinearGradient(0, 4, 0, 20); bone.addColorStop(0, '#e8dcc0'); bone.addColorStop(1, '#8a7a5a');
          c.fillStyle = bone; c.fill(glyph('skull')); c.lineWidth = 1.4; c.lineJoin = 'round'; c.strokeStyle = '#2a0a08'; c.stroke(glyph('skull'));
          c.fillStyle = '#3a0606'; c.beginPath(); c.arc(9.5, 11.5, 1.9, 0, TAU); c.arc(14.5, 11.5, 1.9, 0, TAU); c.fill(); c.restore();
        }
      }
    }
    if (n.type === 'level' && n.k === 5) drawCrownSpin(c, n.px, n.py - r * .72, r * 2.3);
    if (state.blood === n.id) drawLostSouls(c, n.px, n.py - r * 2.15, r * 1.0, t);
    if (done && n.type === 'level') { c.strokeStyle = 'rgba(200,40,40,.85)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(n.px - r * .45, n.py - r * .45); c.lineTo(n.px + r * .45, n.py + r * .45); c.moveTo(n.px + r * .45, n.py - r * .45); c.lineTo(n.px - r * .45, n.py + r * .45); c.stroke(); }
    const label = n.type === 'vault' ? tl('Trial') : n.type === 'fire' ? tl('Bonfire') : n.type === 'merchant' ? tl('Merchant') : NODE_LABEL[n.type] ? tl(NODE_LABEL[n.type]) : '';
    if (label && (avail || sel || n.type === 'fire' || n.type === 'merchant')) {
      c.font = '600 10px Georgia,"Palatino Linotype",serif'; const tw = c.measureText(label).width + 12, lx = n.px, ly = n.py + r + 10;
      c.fillStyle = sel ? 'rgba(217,171,76,.95)' : 'rgba(8,6,5,.82)'; c.beginPath(); c.roundRect(lx - tw / 2, ly - 7, tw, 14, 2); c.fill();
      if (!sel) { c.strokeStyle = 'rgba(200,170,110,.3)'; c.lineWidth = .8; c.stroke(); }
      c.fillStyle = sel ? '#0a0806' : avail ? '#e6dccb' : 'rgba(230,220,203,.55)'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, lx, ly + .5);
    }
    c.restore();
  }
  // embers drift over the map
  c.fillStyle = tint;
  for (let i = 0; i < 16; i++) { const s = i * 97.13, x = (Math.sin(s) * .5 + .5) * w + Math.sin(t * .7 + s) * 14, y = (Math.cos(s * 1.7) * .5 + .5) * h + Math.cos(t * .5 + s) * 10; c.globalAlpha = .2 + .4 * Math.abs(Math.sin(t * 1.8 + s)); c.beginPath(); c.arc(x, y, 1.4 * q, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  if (state.token) { const k = state.token, bob = Math.sin(t * 6) * 3; c.save(); around(k.x, k.y); E(c, k.x, k.y - nodeR - 2, 9, 3.5, 'rgba(0,0,0,.4)'); drawHeartSkin(c, k.x, k.y - nodeR - 12 + bob, 20, settings.skin, t); c.restore(); }
}

// where a chapter's road begins: a worn milestone, no bonfire
function drawRoadStart(c, x, y, r) {
  c.save(); c.fillStyle = 'rgba(5,4,3,.55)'; c.beginPath(); c.ellipse(x, y + r * .35, r * .55, r * .22, 0, 0, TAU); c.fill();
  const g = c.createLinearGradient(x, y - r * .7, x, y + r * .3); g.addColorStop(0, '#8a8070'); g.addColorStop(1, '#3a342c');
  c.fillStyle = g; c.strokeStyle = '#0a0806'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(x - r * .32, y + r * .32); c.lineTo(x - r * .32, y - r * .4); c.quadraticCurveTo(x, y - r * .78, x + r * .32, y - r * .4); c.lineTo(x + r * .32, y + r * .32); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(20,16,12,.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - r * .14, y - r * .25); c.lineTo(x + r * .14, y - r * .25); c.moveTo(x, y - r * .4); c.lineTo(x, y); c.stroke();
  c.restore();
}
// your lost souls: a pool of blood on the foe that killed you, with a soul flickering in it
function drawBloodMark(c, x, y, s, t) {
  c.save();
  const p = .75 + .25 * Math.sin(t * 3.2);
  c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 1, x, y, s * 1.9); g.addColorStop(0, `rgba(255,40,30,${(.55 * p).toFixed(2)})`); g.addColorStop(1, 'rgba(255,40,30,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, s * 1.9, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#5a0606'; c.strokeStyle = '#1a0202'; c.lineWidth = 1.2; c.beginPath();
  for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, rr = s * (.78 + .22 * Math.sin(i * 2.7) + (i % 3 === 0 ? .18 : 0)); i ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * .8) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * .8); }
  c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#8a1010'; c.beginPath(); c.ellipse(x - s * .15, y - s * .12, s * .45, s * .3, -.4, 0, TAU); c.fill();
  const fl = .7 + .3 * Math.sin(t * 6); // the soul
  c.fillStyle = `rgba(255,${Math.round(190 + 50 * fl)},${Math.round(150 + 60 * fl)},.95)`; c.shadowColor = '#ff5040'; c.shadowBlur = 8 * fl;
  c.beginPath(); c.moveTo(x, y + s * .35); c.quadraticCurveTo(x - s * .38, y - s * .05, x, y - s * .55 - s * .1 * Math.sin(t * 5)); c.quadraticCurveTo(x + s * .38, y - s * .05, x, y + s * .35); c.fill();
  c.restore();
}

// your lost souls: a soul-flame of blood and ember hovering over the foe that killed you, a heart at its core,
// sparks circling it and drops of blood falling to the foe below
function drawLostSouls(c, x, y0, s, t) {
  const y = y0 + Math.sin(t * 2.1) * s * .18, fl = .8 + .2 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
  c.save();
  // the drops that fall from it to the foe
  for (let i = 0; i < 3; i++) { const k = (t * .7 + i / 3) % 1; c.globalAlpha = (1 - k) * .8; c.fillStyle = '#9a0c0c'; c.beginPath(); c.ellipse(x + Math.sin(i * 2.3) * s * .15, y + s * .7 + k * s * 1.9, s * .07, s * .11, 0, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  // the glow
  c.globalCompositeOperation = 'lighter';
  let g = c.createRadialGradient(x, y, s * .1, x, y, s * 2.3); g.addColorStop(0, `rgba(255,70,40,${(.55 * fl).toFixed(2)})`); g.addColorStop(.45, 'rgba(200,20,20,.22)'); g.addColorStop(1, 'rgba(120,0,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, s * 2.3, 0, TAU); c.fill();
  // three tongues of flame, outer to inner
  const flame = (w, h, col, ph) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + h * .55);
    c.bezierCurveTo(x - w, y + h * .5, x - w * 1.05, y - h * .1, x - w * .25 + Math.sin(t * 6 + ph) * w * .2, y - h * .55);
    c.quadraticCurveTo(x + Math.sin(t * 5 + ph) * w * .35, y - h * 1.05, x + w * .2 + Math.sin(t * 4 + ph) * w * .15, y - h * .5);
    c.bezierCurveTo(x + w * 1.05, y - h * .1, x + w, y + h * .5, x, y + h * .55); c.fill(); };
  c.globalCompositeOperation = 'source-over';
  c.shadowColor = '#ff2a1a'; c.shadowBlur = s * .9 * fl;
  flame(s * .78, s * 1.25, '#5a0808', 0); c.shadowBlur = 0;
  flame(s * .58, s * 1.0, '#b01a12', 1.3);
  c.globalCompositeOperation = 'lighter'; flame(s * .38, s * .72, `rgba(255,120,50,${(.85 * fl).toFixed(2)})`, 2.6); c.globalCompositeOperation = 'source-over';
  // the heart at its core
  const hs = s * .26 * (.92 + .08 * Math.sin(t * 4.5)), hy = y + s * .12;
  c.fillStyle = '#ffe6c8'; c.shadowColor = '#ffb070'; c.shadowBlur = s * .5;
  c.beginPath(); c.moveTo(x, hy + hs * .9); c.bezierCurveTo(x - hs * 1.4, hy, x - hs * .8, hy - hs * 1.05, x, hy - hs * .35); c.bezierCurveTo(x + hs * .8, hy - hs * 1.05, x + hs * 1.4, hy, x, hy + hs * .9); c.fill();
  c.shadowBlur = 0;
  // sparks circling it
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) { const a = t * 1.6 + i / 6 * TAU, rr = s * (1.05 + .12 * Math.sin(t * 3 + i)), px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * .45;
    c.fillStyle = `rgba(255,${Math.round(150 + 80 * Math.sin(t * 5 + i))},90,${(.5 + .5 * Math.sin(a)).toFixed(2)})`; c.beginPath(); c.arc(px, py, s * .06 + s * .03 * Math.sin(a), 0, TAU); c.fill(); }
  c.restore();
}
