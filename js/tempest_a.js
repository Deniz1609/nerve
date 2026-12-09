'use strict';
// =====================================================================
// SILENT SOULS v78 - tempest, part one: the new attacks of chapters 1-3 (engine in tempest.js).
// The rules they keep: one attack at a time; every strike is shown whole for about a second before it lands; things
// that fly in are announced; a way out is always in reach; they read where you are and where you are going, so
// standing still never works. Each chapter brings its own mechanics (bouncing shots, lobbed shells, safe islands,
// cover, wind, a mirrored Soul, rails, a wake that burns...), mixed so that the fights stay hectic and readable.
// =====================================================================

// ================================================================ chapter 1: the Knotted Pass (ember)
tpDef({ id: 'skipember', ch: 1, th: 'ember', ic: 'shot', sh: 'coal', n: ['Skipping Embers', 'Springende Glut'],
  ds: ['A sigil hurls fans of embers at you that <b>skip off a wall</b> once before they crumble. Watch where each one will bounce back from.', 'Ein Siegel schleudert Glutfächer auf dich, die <b>einmal von einer Wand abprallen</b>, bevor sie zerfallen. Achte darauf, von wo jede zurückkommt.'],
  make(T, d, q) { const w0 = lgW0(), n = 4 + Math.round(q * 2), p = tpFar(40, 14);
    Z.src(p.x, p.y, { th: 'ember', on: n * .85 + .2 });
    T.every(w0, n, .85, (i) => { S_fan(p.x, p.y, lgAim(p.x, p.y, .25), 5, .62 + (i % 2) * .2, 30, 1.3, { th: 'ember', sh: 'coal', lgb: B_.all(B_.bounce(1), B_.ttl(3.3)) }); lgS('fireball'); });
    T.hold(w0 + n * .85 + 3.3); } });

tpDef({ id: 'slagmortar', ch: 1, th: 'ember', ic: 'disc', n: ['Slag Mortars', 'Schlackenmörser'],
  ds: ['Shells of molten slag are lobbed onto <b>where you are heading</b>. Each crater bursts into a ring of sparks: do not linger beside it.', 'Granaten aus flüssiger Schlacke landen dort, <b>wohin du gehst</b>. Jeder Krater zerplatzt in einen Funkenring: bleib nicht daneben stehen.'],
  make(T, d, q) { const n = 6 + Math.round(q * 3);
    T.every(0, n, .5, (i) => { const P = lgLead(.6);
      Z.shell(P.x, P.y, 8 + q * 2, [i % 2 ? -8 : 108, rand(15, 55)], { th: 'ember', on: .3, snd: 'impact', boom: (e) => tpBurst(e.x, e.y, 6 + (i % 2), 2.5, .42, 22, { th: 'ember', sh: 'spark' }) }); });
    T.hold(n * .5 + 1.1 + 2.6); } });

tpDef({ id: 'fuse', ch: 1, th: 'ember', ic: 'disc', n: ['Burning Fuse', 'Brennende Lunte'],
  ds: ['A fuse is laid from wall to wall <b>through where you stand</b>, and the fire runs along it in a chain of blasts. Step off the fuse before the flame gets to you.', 'Eine Lunte wird von Wand zu Wand <b>durch deinen Platz</b> gelegt, und das Feuer läuft in einer Kette von Explosionen daran entlang. Tritt herunter, bevor die Flamme dich erreicht.'],
  make(T, d, q) { const n = 4 + Math.round(q * 2), sp = 50 + q * 18;
    T.every(0, n, 1.0, (i) => { const P = lgLead(.3), a = rand(0, TAU), c = lgCross(P.x, P.y, a, -3), N = Math.ceil(c.len / 6.2), w = twarn(1);
      for (let j = 0; j <= N; j++) { const f = j / N, wob = Math.sin(j * .8 + i * 2) * 3.5, x = lerp(c.x0, c.x1, f) - Math.sin(a) * wob, y = lerp(c.y0, c.y1, f) + Math.cos(a) * wob;
        if (x < -2 || x > 102 || y < -2 || y > 102) continue;
        Z.disc(x, y, 4.4, { th: 'ember', warn: w + j * 6.2 / sp, on: .22, snd: j % 4 ? 'none' : 'impact', bang: j ? null : [x, y] }); } });
    T.hold(n + 2.6); } });

tpDef({ id: 'ropebridge', ch: 1, th: 'ember', ic: 'band', n: ['Rope Bridge', 'Seilbrücke'],
  ds: ['The whole pass catches fire; only a <b>swaying rope bridge</b> stays cool. Stay on it as it swings, and dodge the embers that drop along it.', 'Der ganze Pass fängt Feuer; nur eine <b>schwankende Seilbrücke</b> bleibt kühl. Bleib auf ihr, während sie schwingt, und weich der Glut aus, die auf sie fällt.'],
  make(T, d, q) { const w = twarn(1.2), on = 4.4, vert = Math.random() < .5, c0 = clamp(vert ? H.x : H.y, 22, 78), amp = 15 + q * 6, f = 1.15 + q * .45, ph = Math.random() < .5 ? 0 : Math.PI, bw = 16;
    const m = (tt) => c0 + Math.sin(f * Math.max(0, tt - w) + ph) * amp * clamp((tt - w) / 1.1, 0, 1);
    Z.inv((tt) => { const x = m(tt) - bw / 2; return [vert ? { k: 'band', x, y: -2, w: bw, h: 104 } : { k: 'band', x: -2, y: x, w: 104, h: bw }]; }, { th: 'ember', warn: w, on });
    T.every(w + .5, 10, .38, (i) => { const tt = w + .5 + i * .38, u = m(tt) + (i % 2 ? 1 : -1) * bw * .24;
      if (vert) S(u, -2, 0, 36, 1.25, { th: 'ember', sh: 'coal' }); else S(i % 4 < 2 ? -2 : 102, u, i % 4 < 2 ? 36 : -36, 0, 1.25, { th: 'ember', sh: 'coal' }); });
    T.hold(w + on + .6); } });

tpDef({ id: 'bellowsgust', ch: 1, th: 'ember', ic: 'beam', n: ['Bellows Gust', 'Blasebalgstoß'],
  ds: ['A great bellows <b>blows you toward a burning wall</b>, and rows of embers fly out of the fire. Lean into the wind and slip through the openings.', 'Ein großer Blasebalg <b>bläst dich gegen eine brennende Wand</b>, und Reihen von Glut fliegen aus dem Feuer. Stemm dich gegen den Wind und schlüpf durch die Öffnungen.'],
  make(T, d, q) { const side = tpFarWall(), on = 4.6, sp = 22 + q * 10, a = tpIn(side) + Math.PI, w = twarn(1.1);
    Z.wind(Math.cos(a) * sp, Math.sin(a) * sp, { th: 'ember', warn: w, on });
    const fw = side === 0 ? [-2, -2, 104, 13] : side === 1 ? [89, -2, 13, 104] : side === 2 ? [-2, 89, 104, 13] : [-2, -2, 13, 104];
    Z.band(fw[0], fw[1], fw[2], fw[3], { th: 'ember', warn: w, on, snd: 'burst' });
    const L = 11, s = 100 / L; let g = randi(2, L - 4);
    T.every(w + .3, 8 + Math.round(q * 3), .52, (i) => { if (i) g = clamp(g + lgPick([-2, -1, 1, 2]), 0, L - 3);
      for (let j = 0; j < L; j++) { if (j >= g && j <= g + 2) continue; const u = (j + .5) * s, p = lgWall(side, u, 10), v = tpIn(side);
        S(p.x, p.y, Math.cos(v) * 30, Math.sin(v) * 30, 1.2, { th: 'ember', sh: 'coal' }); } lgS('fireball'); });
    T.hold(w + on + .4); } });

tpDef({ id: 'knotsnare', ch: 1, th: 'ember', ic: 'band', n: ['Hangman\'s Knot', 'Henkersknoten'],
  ds: ['Burning ropes close in around you like a noose and leave <b>one side open</b>, a quarter turn further each time. Slip out through it before the knot pulls tight.', 'Brennende Seile ziehen sich um dich zu wie eine Schlinge und lassen <b>eine Seite offen</b>, jedes Mal eine Vierteldrehung weiter. Schlüpf dort hinaus, bevor sich der Knoten zuzieht.'],
  make(T, d, q) { const n = 5 + Math.round(q * 1.5), per = 1.42 - q * .2, turn = lgSgn(); let open = randi(0, 3);
    T.every(0, n, per, (i) => { const cx = clamp(H.x, 25, 75), cy = clamp(H.y, 25, 75), hs = 24, on = 1.0, o = { th: 'ember', on };
      const ok = (k) => (k === 0 ? cy - hs >= 9 : k === 1 ? cx + hs <= 91 : k === 2 ? cy + hs <= 91 : cx - hs >= 9); // never open onto a wall
      if (i) open = (open + turn + 4) % 4; for (let g = 0; g < 4 && !ok(open); g++) open = (open + turn + 4) % 4; // the open side turns a quarter each time
      const m = hs, S4 = [[cx - hs, cy - hs - 1.5, 2 * hs, 3, 0, m], [cx + hs - 1.5, cy - hs, 3, 2 * hs, -m, 0], [cx - hs, cy + hs - 1.5, 2 * hs, 3, 0, -m], [cx - hs - 1.5, cy - hs, 3, 2 * hs, m, 0]];
      S4.forEach((b, k) => { if (k !== open) Z.mband(b[0], b[1], b[2], b[3], b[4], b[5], o); }); lgS('crack'); });
    T.hold(n * per + 1.6); } });

tpDef({ id: 'emberwhirl', ch: 1, th: 'ember', ic: 'shot', sh: 'orb', n: ['Ember Whirl', 'Glutwirbel'],
  ds: ['A brazier spins three arms of embers around itself, then <b>turns the other way</b>. Circle along with the gaps between the arms.', 'Ein Kohlebecken dreht drei Glutarme um sich und <b>wechselt dann die Richtung</b>. Kreise mit den Lücken zwischen den Armen.'],
  make(T, d, q) { const w0 = lgW0(), p = tpFar(35, 22), dur = 4.4, dt = .17, n = Math.round(dur / dt), arms = 3, sp = 25 + q * 6, w = 1.4 + q * .35; let a = lgAim(p.x, p.y) + Math.PI / arms;
    Z.src(p.x, p.y, { th: 'ember', on: dur + .2 });
    T.every(w0, n, dt, (i) => { a += (i < n / 2 ? 1 : -1) * w * dt; for (let k = 0; k < arms; k++) { const aa = a + k * TAU / arms; S(p.x, p.y, Math.cos(aa) * sp, Math.sin(aa) * sp, 1.25, { th: 'ember' }); } if (i % 4 === 0) lgS('fireball'); });
    T.hold(w0 + dur + 3); } });

tpDef({ id: 'forgehammer', ch: 1, th: 'ember', ic: 'disc', n: ['Forge Hammer', 'Schmiedehammer'],
  ds: ['A smith\'s hammer falls on <b>where you are going</b>, and every blow throws sparks out along four lines. Never stop under the hammer, nor on its lines.', 'Ein Schmiedehammer fällt dorthin, <b>wohin du gehst</b>, und jeder Schlag wirft Funken entlang vier Linien. Bleib nie unter dem Hammer stehen, auch nicht auf seinen Linien.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2);
    T.every(0, n, .72, (i) => { const P = lgLead(.5), r = 8.5 + q * 2, a0 = i % 2 ? Math.PI / 4 : 0, o = { th: 'ember', on: .3 };
      Z.shell(P.x, P.y, r, 'sky', Object.assign({ snd: 'impact' }, o));
      for (let k = 0; k < 4; k++) { const a = a0 + k * Math.PI / 2; Z.seg(P.x + Math.cos(a) * r, P.y + Math.sin(a) * r, P.x + Math.cos(a) * 160, P.y + Math.sin(a) * 160, 3, Object.assign({ warn: twarn(1) + .14, bang: false, snd: 'none' }, o)); } });
    T.hold(n * .72 + 1.7); } });

tpDef({ id: 'pyre', ch: 1, th: 'ember', ic: 'band', n: ['Pyre Stones', 'Scheiterhaufensteine'],
  ds: ['Standing stones rise, then <b>a wall of fire rolls over the whole pass</b>, each time from another side. Hide in the shadow of a stone, on the side away from the fire.', 'Steine erheben sich, dann <b>rollt eine Feuerwand über den ganzen Pass</b>, jedes Mal von einer anderen Seite. Versteck dich im Schatten eines Steins, auf der dem Feuer abgewandten Seite.'],
  make(T, d, q) { const n = 3 + Math.round(q), dur = 2.4 + n * 1.55, spots = shuffle([[24, 28], [72, 24], [50, 52], [26, 76], [76, 72], [50, 20], [50, 84]]);
    let k = 0; for (const [x, y] of spots) { if (k >= 4) break; if (Math.hypot(x - H.x, y - H.y) < 11) continue; Z.cover(x - 5, y - 4, 10, 8, { on: dur, th: 'ember' }); k++; }
    let last = -1;
    T.every(1.1, n, 1.55, () => { let s; do s = randi(0, 3); while (s === last); last = s;
      Z.band(-2, -2, 104, 104, { th: 'ember', occDir: tpIn(s), warn: twarn(1.25), on: .45, snd: 'burst' }); });
    T.hold(1.1 + n * 1.55 + 1.2); } });

tpDef({ id: 'cinderstep', ch: 1, th: 'ember', ic: 'disc', n: ['Cinder Steps', 'Glutstufen'],
  ds: ['The ground turns to embers and only a few <b>cool stones</b> are safe. A stone blinks red before it sinks and bursts into sparks; the next one already touches it: keep hopping.', 'Der Boden wird zu Glut, und nur ein paar <b>kühle Steine</b> sind sicher. Ein Stein blinkt rot, bevor er versinkt und in Funken zerplatzt; der nächste berührt ihn schon: spring weiter.'],
  make(T, d, q) { const w = twarn(1.2), steps = 6 + Math.round(q * 2), per = 1.05 - q * .14, r = 8, st = [];
    let px = clamp(H.x, 14, 86), py = clamp(H.y, 14, 86), pa = rand(0, TAU);
    st.push({ x: px, y: py, t0: -9, t1: w + per * 1.3 });
    for (let i = 1; i <= steps; i++) { let x = 50, y = 50; for (let g = 0; g < 60; g++) { const a = pa + rand(-1.4, 1.4) + (g > 30 ? rand(-2, 2) : 0), dd = rand(11, 13.5); x = px + Math.cos(a) * dd; y = py + Math.sin(a) * dd; if (x > 12 && x < 88 && y > 12 && y < 88) { pa = a; break; } }
      x = clamp(x, 12, 88); y = clamp(y, 12, 88); st.push({ x, y, t0: w + per * (i - .3), t1: w + per * (i + 1.3) }); px = x; py = y; }
    Z.inv((tt) => { const out = []; for (const s of st) { if (tt < s.t0 - 1.1 || tt >= s.t1) continue; out.push({ k: 'disc', x: s.x, y: s.y, r, pre: tt < s.t0, die: tt > s.t1 - 1.1 ? (tt - (s.t1 - 1.1)) / 1.1 : 0 }); } return out; }, { th: 'ember', warn: w, on: per * (steps + 1.3) - .05, snd: 'burst' });
    st.forEach((s, i) => { if (i < steps - 1) T.at(s.t1 + .02, () => tpBurst(s.x, s.y, 5 + (i % 2), 2.5, .38, 20 + q * 4, { th: 'ember', sh: 'spark' })); });
    T.hold(w + per * (steps + 1.3) + .4); } });

tpDef({ id: 'knotwhip', ch: 1, th: 'ember', ic: 'beam', n: ['Knotted Whip', 'Knotenpeitsche'],
  ds: ['A burning rope lashes across the box in a <b>zigzag through your spot</b>, and the fire runs along it from the knot. Read the bends and step between them.', 'Ein brennendes Seil peitscht im <b>Zickzack durch deinen Platz</b> über die Box, und das Feuer läuft vom Knoten aus daran entlang. Lies die Knicke und tritt dazwischen.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2);
    T.every(0, n, .62, (i) => { const P = lgLead(.4), a = rand(0, Math.PI), c = lgCross(P.x, P.y, a, 4), ux = Math.cos(a), uy = Math.sin(a), len = c.len, fp = (P.x - c.x0) * ux + (P.y - c.y0) * uy, L = len / 6.5, amp = rand(7, 12) * lgSgn();
      const tri = (f) => { const m = ((((f - fp) / L) % 2) + 2) % 2; return amp * (m < .5 ? m * 2 : m < 1.5 ? 2 - m * 2 : m * 2 - 4); }, fs = [0, len]; // a zero crossing of the zigzag lies on the aimed spot
      for (let k = -8; k <= 8; k++) { const f = fp + (k + .5) * L; if (f > 0 && f < len) fs.push(f); } fs.sort((x, y) => x - y);
      const pts = fs.map((f) => [c.x0 + ux * f - uy * tri(f), c.y0 + uy * f + ux * tri(f)]);
      if (i % 2) pts.reverse(); Z.poly(pts, 3.2, { th: 'ember', on: .45, run: .26, snd: 'arrows' }); });
    T.hold(n * .62 + 1.8); } });

tpDef({ id: 'ashcurtain', ch: 1, th: 'ember', ic: 'shot', sh: 'coal', n: ['Ash Curtain', 'Aschevorhang'],
  ds: ['Rows of embers fall like a curtain with <b>one opening</b> that drifts from row to row. Follow the opening down the pass.', 'Reihen von Glut fallen wie ein Vorhang mit <b>einer Öffnung</b>, die von Reihe zu Reihe wandert. Folge der Öffnung den Pass hinab.'],
  make(T, d, q) { const w0 = lgW0(), L = 12, s = 100 / L, rows = 13 + Math.round(q * 4), sp = 30 + q * 6, dt = .36; let g = clamp(Math.floor(H.x / s) - 1, 0, L - 2);
    Z.src(50, 4, { th: 'ember', on: rows * dt });
    T.every(w0, rows, dt, (i) => { if (i) g = clamp(g + lgPick([-2, -1, -1, 0, 1, 1, 2]), 0, L - 2);
      for (let j = 0; j < L; j++) if (j !== g && j !== g + 1) S((j + .5) * s, -2, 0, sp, 1.25, { th: 'ember', sh: 'coal' }); if (i % 3 === 0) lgS('arrows'); });
    T.hold(w0 + rows * dt + 100 / sp); } });

tpDef({ id: 'pyrering', ch: 1, th: 'ember', ic: 'ring', n: ['Pyre Ring', 'Scheiterring'],
  ds: ['A ring of fire closes on <b>the spot you stood on</b>, and its one gap turns as it comes. Meet the gap where the ring passes you.', 'Ein Feuerring schließt sich um <b>die Stelle, auf der du standest</b>, und seine eine Lücke dreht sich dabei. Triff die Lücke dort, wo der Ring dich erreicht.'],
  make(T, d, q) { const n = 3 + Math.round(q);
    T.every(0, n, 1.3, (i) => { Z.sring(H.x, H.y, 95, 0, 3.4, [[rand(0, TAU), 1.05]], (i % 2 ? 1 : -1) * (.75 + q * .4), { th: 'ember', on: 2.1 }); });
    T.hold(n * 1.3 + 2.4); } });

tpDef({ id: 'smeltrain', ch: 1, th: 'ember', ic: 'shot', sh: 'drop', n: ['Smelter\'s Rain', 'Schmelzregen'],
  ds: ['Drops of molten iron fall and <b>burst into fans of sparks</b> when their ring closes. Keep clear of a drop that is about to burst.', 'Tropfen aus flüssigem Eisen fallen und <b>zerplatzen in Funkenfächer</b>, wenn sich ihr Ring schließt. Halt Abstand von einem Tropfen, der gleich zerplatzt.'],
  make(T, d, q) { const w0 = lgW0(), waves = 3 + Math.round(q * 1.5);
    Z.src(50, 4, { th: 'ember', on: waves * 1.0 });
    T.every(w0 * .7, waves, 1.0, (i) => { for (let k = 0; k < 4; k++) { const x = 12 + k * 25 + rand(-4, 4) + (i % 2 ? 6 : -6);
      S(x, -2, 0, 24 + rand(0, 5), 1.8, { th: 'ember', sh: 'drop', lgb: B_.split(1.05 + k * .12 + (i % 2) * .1, 5, 27, { spread: 1.7, a: Math.PI / 2, sh: 'spark', r: 1 }) }); } lgS('fireball'); });
    T.hold(w0 * .7 + waves + 3.2); } });

tpDef({ id: 'brandiron', ch: 1, th: 'ember', ic: 'disc', n: ['Branding Irons', 'Brandeisen'],
  ds: ['Red-hot brands <b>hunt you</b> across the box and lock on a moment before they press down. Outrun them, then step aside when a bracket closes round one.', 'Glühende Brandeisen <b>jagen dich</b> durch die Box und rasten kurz vor dem Aufdrücken ein. Lauf ihnen davon und tritt zur Seite, sobald sich eine Klammer um eins schließt.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2);
    T.every(0, n, .6, () => { const p = tpFar(30, 12); Z.disc(p.x, p.y, 7.5 + q, { th: 'ember', warn: twarn(1.5), on: .3, chase: 34 + q * 12, lock: .5, snd: 'impact' }); });
    T.hold(n * .6 + 2.2); } });

tpDef({ id: 'swingknots', ch: 1, th: 'ember', ic: 'body', look: 'mine', n: ['Swinging Knots', 'Schwingende Knoten'],
  ds: ['Burning knots swing on long ropes from the top and the bottom of the pass, <b>each to its own beat</b>. Cross their arcs between swings.', 'Brennende Knoten schwingen an langen Seilen von oben und unten durch den Pass, <b>jeder in seinem eigenen Takt</b>. Kreuze ihre Bögen zwischen den Schwüngen.'],
  make(T, d, q) { const dur = 4.6 + q, w = twarn(1.25);
    [[20, -8, 1], [50, 108, -1], [80, -8, 1]].forEach(([px, py, dn], k) => { const L = k === 1 ? 78 : 72, A = .95 + q * .2, f = 2.1 + k * .4 + q * .3, ph = k * 1.9 + rand(0, .8);
      Z.body((u) => { const th = A * Math.sin(f * u + ph); return { x: px + Math.sin(th) * L, y: py + dn * Math.cos(th) * L }; }, 4.4, { th: 'ember', on: dur, look: 'mine', warn: w, tether: [px, py] }); });
    T.hold(w + dur + .3); } });

tpDef({ id: 'coalmines', ch: 1, th: 'ember', ic: 'disc', n: ['Coal Mines', 'Kohleminen'],
  ds: ['Lumps of coal drop around you and blow up <b>one after another</b>, each throwing fire along its whole row and column. Find the spot no blast reaches.', 'Kohlebrocken fallen um dich herum und explodieren <b>einer nach dem anderen</b>, jeder wirft Feuer entlang seiner ganzen Zeile und Spalte. Finde die Stelle, die keine Explosion erreicht.'],
  make(T, d, q) { const n = 6 + Math.round(q * 3);
    T.every(0, n, .46, (i) => { const P = lgLead(.4), row = i % 2 === 0, x = row ? lgC(P.x + rand(-22, 22), 8) : P.x, y = row ? P.y : lgC(P.y + rand(-22, 22), 8), o = { th: 'ember', warn: twarn(1.3), on: .3, bang: false, snd: 'none' };
      Z.shell(x, y, 4.6, 'sky', Object.assign({}, o, { snd: 'impact' })); Z.band(-2, y - 2.6, 104, 5.2, o); Z.band(x - 2.6, -2, 5.2, 104, o); });
    T.hold(n * .46 + 2); } });

tpDef({ id: 'smoulder', ch: 1, th: 'ember', ic: 'beam', n: ['Smouldering Wake', 'Glimmende Spur'],
  ds: ['Your own footsteps smoulder and <b>flare up a second later</b>, while pillars of fire fall where you are going. Keep moving, and never cross your own wake.', 'Deine eigenen Schritte glimmen und <b>flammen eine Sekunde später auf</b>, während Feuersäulen dorthin fallen, wohin du gehst. Bleib in Bewegung und kreuze nie deine eigene Spur.'],
  make(T, d, q) { const lay = 5 + q, n = Math.round(lay / .95);
    Z.trail({ th: 'ember', lay, life: 1.5, w: 2.6 });
    T.every(.9, n, .95, (i) => { const P = lgLead(.6); if (i % 2 === 0) Z.col(P.x, 13, { th: 'ember', on: .3 }); else Z.row(P.y, 13, { th: 'ember', on: .3 }); });
    T.hold(lay + 1.1 + 1.6); } });

tpDef({ id: 'phoenixdive', ch: 1, th: 'ember', ic: 'body', look: 'comet', n: ['Phoenix Dive', 'Phönixsturz'],
  ds: ['A firebird dives across the pass in <b>curving swoops through where you are going</b>, each time from another wall. Its whole flight is drawn before it comes.', 'Ein Feuervogel stürzt in <b>geschwungenen Bögen durch deinen Weg</b> über den Pass, jedes Mal von einer anderen Wand. Sein ganzer Flug ist vorgezeichnet, bevor er kommt.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2); let side = randi(0, 3);
    T.every(0, n, .7, () => { side = (side + lgPick([1, 2, 3])) % 4; const P = lgLead(.7), A = tpWallOut(side, rand(15, 85), 6), B = tpWallOut((side + 2) % 4, rand(15, 85), 6), dur = .78 - q * .1,
        cx = 2 * P.x - (A.x + B.x) / 2, cy = 2 * P.y - (A.y + B.y) / 2;
      Z.body((u) => { const k = clamp(u / dur, 0, 1), m = 1 - k; return { x: m * m * A.x + 2 * m * k * cx + k * k * B.x, y: m * m * A.y + 2 * m * k * cy + k * k * B.y }; }, 3.6, { th: 'ember', on: dur, look: 'comet', n: 6, lag: .03 }); });
    T.hold(n * .7 + 2); } });

// ================================================================ chapter 2: the Verdigris Weir (frost and sea)
tpDef({ id: 'floes', ch: 2, th: 'sea', ic: 'band', n: ['Drifting Floes', 'Treibende Schollen'],
  ds: ['The weir floods with freezing water and only <b>ice floes drifting along their lanes</b> are safe. Ride one, and hop to the next lane before it carries you into the wall.', 'Das Wehr flutet mit eiskaltem Wasser, und nur <b>Eisschollen, die auf ihren Bahnen treiben</b>, sind sicher. Fahr auf einer mit und spring auf die nächste Bahn, bevor sie dich gegen die Wand trägt.'],
  make(T, d, q) { const w = twarn(1.3), on = 5 + q, L = 4, y0 = 14, lh = 18, fw = 26, per = 42, sp = 9 + q * 5, dir = lgSgn(), off = [];
    for (let j = 0; j < L; j++) off.push(rand(0, per));
    const jH = clamp(Math.floor((H.y - y0) / lh), 0, L - 1); off[jH] = H.x - fw / 2 - (jH % 2 ? -dir : dir) * sp * w; // a floe is under the Soul when the water comes
    Z.inv((tt) => { const out = []; for (let j = 0; j < L; j++) { const s = off[j] + (j % 2 ? -dir : dir) * sp * tt, b = ((s % per) + per) % per;
        for (let x = b - per; x < 104; x += per) if (x > -fw - 2) out.push({ k: 'band', x, y: y0 + j * lh, w: fw, h: lh }); } return out; }, { th: 'sea', warn: w, on, snd: 'burst' });
    T.hold(w + on + .3); } });

tpDef({ id: 'pikeleap', ch: 2, th: 'sea', ic: 'body', look: 'fish', n: ['Leaping Pike', 'Springende Hechte'],
  ds: ['Pike leap out of the weir in <b>high arcs that peak where you are going</b>; each splash throws up droplets that fall back. Every leap is drawn before it comes.', 'Hechte springen in <b>hohen Bögen aus dem Wehr, die dort am höchsten sind, wohin du gehst</b>; jedes Platschen wirft Tropfen hoch, die zurückfallen. Jeder Sprung ist vorgezeichnet.'],
  make(T, d, q) { const n = 6 + Math.round(q * 2), dur = 1.05 - q * .12;
    T.every(0, n, .6, (i) => { const P = lgLead(.75), dx = (i % 2 ? -1 : 1) * rand(20, 32), x0 = lgC(P.x - dx, 4), x1 = lgC(P.x + dx, 4), top = clamp(P.y, 8, 92), hgt = 106 - top;
      Z.body((u) => { const k = clamp(u / dur, 0, 1); return { x: lerp(x0, x1, k), y: 106 - hgt * 4 * k * (1 - k) }; }, 3.4, { th: 'sea', on: dur, look: 'fish', snd: 'none',
        fin: () => { for (let k = 0; k < 3; k++) S(x1, 98, (k - 1) * 10, -40, 1.15, { th: 'sea', sh: 'drop', ay: 55, lgb: B_.ttl(2.4) }); lgS('ball'); } }); });
    T.hold(n * .6 + twarn(1) + dur + 2.4); } });

tpDef({ id: 'eelrun', ch: 2, th: 'sea', ic: 'shot', sh: 'orb', n: ['Eel Run', 'Aalzug'],
  ds: ['Eels slither in from the walls, <b>each a weaving line of bodies</b> aimed at you. Slip aside or between two eels; never try to cross one.', 'Aale schlängeln sich von den Wänden herein, <b>jeder eine sich windende Reihe von Leibern</b>, die auf dich zielt. Weich zur Seite oder zwischen zwei Aale aus; versuch nie, einen zu kreuzen.'],
  make(T, d, q) { const w0 = lgW0(), n = 5 + Math.round(q * 2), segs = 8, sp = 27 + q * 6, E = [];
    T.every(0, n, .72, (i) => { const side = [1, 3, 0, 2][i % 4], u = side % 2 ? lgC(H.y + rand(-25, 25), 10) : lgC(H.x + rand(-25, 25), 10), p = lgWall(side, u, 3);
      E[i] = { x: p.x, y: p.y, ph: lgSgn() * Math.PI / 2 }; Z.src(p.x, p.y, { th: 'sea', on: w0 + segs * .07 }); });
    for (let i = 0; i < n; i++) T.every(w0 + i * .72, segs, .07, (j) => { const e = E[i]; if (!e) return; if (!j) { e.a = lgAim(e.x, e.y, .2); lgS('chirp'); }
      S(e.x, e.y, Math.cos(e.a) * sp, Math.sin(e.a) * sp, j ? 1.25 : 1.6, { th: 'sea', sh: j ? 'orb' : 'drop', lgb: B_.snake(.5, 5.5, e.ph) }); });
    T.hold(w0 + n * .72 + 4); } });

tpDef({ id: 'frostbloom', ch: 2, th: 'frost', ic: 'shot', sh: 'seed', n: ['Frost Bloom', 'Frostblüte'],
  ds: ['Seeds of frost are tossed around you and <b>bloom into rings of ice</b> when their ring closes; one always lands where you are heading. Get away before they bloom.', 'Frostsamen werden um dich herum geworfen und <b>erblühen zu Eisringen</b>, wenn sich ihr Ring schließt; einer landet immer dort, wohin du gehst. Geh weg, bevor sie erblühen.'],
  make(T, d, q) { const w0 = lgW0(), p = tpFar(35, 14), waves = 3 + Math.round(q * 1.5), t1 = 1.0;
    Z.src(p.x, p.y, { th: 'frost', on: waves * 1.2 });
    T.every(w0, waves, 1.2, (i) => { const P = lgLead(.6), tg = [[P.x, P.y]].concat(tpAround(2, 17, P.x, P.y, rand(0, TAU)).map((o) => [o.x, o.y]));
      tg.forEach(([x, y], k) => { const v = tpToss(p.x, p.y, lgC(x, 7), lgC(y, 7), t1); S(p.x, p.y, v.vx, v.vy, 1.5, { th: 'frost', sh: 'seed', lgb: B_.all(B_.brake(t1), B_.split(t1 + .85 + k * .14, 5, 21 + q * 4, { off: k * .5 + i, sh: 'flake', r: 1.1 })) }); }); lgS('chirp'); });
    T.hold(w0 + waves * 1.2 + 3); } });

tpDef({ id: 'glintprism', ch: 2, th: 'frost', ic: 'beam', n: ['Prism Light', 'Prismenlicht'],
  ds: ['A cold light is let into the weir and <b>runs from wall to wall, glancing off as it goes</b>; its first line crosses where you are heading. Its whole course shows before it runs.', 'Ein kaltes Licht fällt ins Wehr und <b>läuft von Wand zu Wand, prallt dabei ab</b>; seine erste Linie kreuzt deinen Weg. Sein ganzer Lauf zeigt sich, bevor es losläuft.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2);
    T.every(0, n, .85, (i) => { const P = lgLead(.45); let A, g = 0; do { A = lgWall(randi(0, 3), rand(8, 92), 0); } while (Math.hypot(A.x - P.x, A.y - P.y) < 30 && ++g < 20);
      Z.poly(tpReflect(A.x, A.y, Math.atan2(P.y - A.y, P.x - A.x), 2 + (i % 2)), 2.6, { th: 'frost', on: .5, run: .42, snd: 'zap' }); });
    T.hold(n * .85 + twarn(1) + 1); } });

tpDef({ id: 'maelstrom', ch: 2, th: 'sea', ic: 'ring', n: ['Maelstrom', 'Mahlstrom'],
  ds: ['The weir turns into a whirlpool that <b>carries you round</b>. Only its calm eye is safe, and the eye drifts against the current: swim to stay in it.', 'Das Wehr wird zu einem Strudel, der <b>dich im Kreis mitreißt</b>. Nur sein ruhiges Auge ist sicher, und das Auge treibt gegen die Strömung: schwimm, um darin zu bleiben.'],
  make(T, d, q) { const w = twarn(1.3), on = 4.6 + q, wc = .5 + q * .25, R0 = 24, a0 = Math.atan2(H.y - 50, H.x - 50), r0 = Math.min(R0, Math.hypot(H.x - 50, H.y - 50)), we = -(.6 + q * .3), er = 11.5 - q * 1.5;
    Z.turn(50, 50, 80, wc, { th: 'sea', warn: w, on });
    Z.inv((tt) => { const u = Math.max(0, tt - w), rr = lerp(r0, R0, clamp(u / 1.4, 0, 1)), a = a0 + we * u; return [{ k: 'disc', x: 50 + Math.cos(a) * rr, y: 50 + Math.sin(a) * rr, r: er }]; }, { th: 'sea', warn: w, on, snd: 'burst' });
    T.hold(w + on + .3); } });

tpDef({ id: 'hailstorm', ch: 2, th: 'frost', ic: 'disc', n: ['Hailstorm', 'Hagelsturm'],
  ds: ['Hailstones fall where you are going, and each leaves <b>a patch of jagged ice that stays a while</b>. The weir fills up: keep a way open.', 'Hagelkörner fallen dorthin, wohin du gehst, und jedes hinterlässt <b>eine Fläche aus spitzem Eis, die eine Weile bleibt</b>. Das Wehr füllt sich: halte dir einen Weg frei.'],
  make(T, d, q) { const n = 9 + Math.round(q * 3), stay = 2.3 + q * .5;
    T.every(0, n, .4, () => { const P = lgLead(.55); Z.shell(P.x, P.y, 6 + q, 'sky', { th: 'frost', on: stay, snd: 'impact' }); });
    T.hold(n * .4 + twarn(1) + stay + .2); } });

tpDef({ id: 'floodtide', ch: 2, th: 'sea', ic: 'band', n: ['Flood Tide', 'Springflut'],
  ds: ['The water <b>rises from the wall nearest you</b> and drives you across the weir, while rows of icicles come at you with one gap each. Stay above the tide and take the gaps.', 'Das Wasser <b>steigt von der Wand, die dir am nächsten ist</b>, und treibt dich durch das Wehr, während Reihen von Eiszapfen mit je einer Lücke auf dich zukommen. Bleib über der Flut und nimm die Lücken.'],
  make(T, d, q) { const w = twarn(1.2), side = tpNearWall(), dep = 50 + q * 8, rows = 7 + Math.round(q * 3), dt = .55, on = 1 + rows * dt + 1.3;
    Z.rise(side, 0, dep, 2.2, { th: 'sea', warn: w, on, snd: 'burst' });
    const opp = (side + 2) % 4, L = 10; let g = randi(2, 6);
    T.every(w + .6, rows, dt, (i) => { if (i) g = clamp(g + lgPick([-2, -1, 1, 2]), 0, L - 2); tpRow(opp, L, [g, g + 1], .42, 28, { th: 'frost', sh: 'needle' }); if (i % 2 === 0) lgS('arrows'); });
    T.hold(w + on + .3); } });

tpDef({ id: 'mirrorice', ch: 2, th: 'frost', ic: 'beam', n: ['Frozen Mirror', 'Gefrorener Spiegel'],
  ds: ['The ice holds <b>your reflection</b>, mirrored across the weir, and it can be hurt too. Icicles fall on you and on your reflection in turn: keep both out of harm.', 'Das Eis hält <b>dein Spiegelbild</b>, gespiegelt über das Wehr, und es kann auch verletzt werden. Eiszapfen fallen abwechselnd auf dich und dein Spiegelbild: halte beide aus der Gefahr.'],
  make(T, d, q) { const w = twarn(1.1), n = 7 + Math.round(q * 2), dt = .6, ax = Math.random() < .5 ? 'x' : 'y', on = n * dt + 1.5;
    Z.ghost(ax, { warn: w, on, th: 'frost' });
    T.every(w + .1, n, dt, (i) => { const P = lgLead(.45), g = tpMir({ ax }, P.x, P.y), o = { th: 'frost', on: .3 };
      if (i % 3 === 2) { if (ax === 'x') Z.row(P.y, 12, o); else Z.col(P.x, 12, o); } // a line through both at once
      else { const tg = i % 3 === 0 ? P : g; if (ax === 'x') Z.col(tg.x, 12, o); else Z.row(tg.y, 12, o); } });
    T.hold(w + on + .2); } });

tpDef({ id: 'snowdrift', ch: 2, th: 'frost', ic: 'body', look: 'boulder', n: ['Snowdrifts', 'Schneewehen'],
  ds: ['Deep <b>snowdrifts slow you down</b>, and great snowballs roll across the weir on lines drawn first. Keep out of the drifts when a snowball comes.', 'Tiefe <b>Schneewehen bremsen dich</b>, und große Schneebälle rollen auf vorgezeichneten Linien durch das Wehr. Bleib aus den Wehen, wenn ein Schneeball kommt.'],
  make(T, d, q) { const w = twarn(1), n = 5 + Math.round(q * 2), on = n * .75 + 1.6, D = [[H.x, H.y]];
    for (let g = 0; g < 30 && D.length < 3; g++) { const x = rand(15, 85), y = rand(15, 85); if (D.every(([a, b]) => Math.hypot(a - x, b - y) > 34)) D.push([x, y]); }
    D.forEach(([x, y]) => Z.slow({ k: 'disc', x: lgC(x, 12), y: lgC(y, 12), r: 13 }, .45, { th: 'frost', look: 'snow', warn: w * .7, on: on + w * .3 }));
    T.every(w * .7, n, .75, () => { const P = lgLead(.4), side = randi(0, 3), u = side % 2 ? P.y : P.x, A = tpWallOut(side, u, 7), B = tpWallOut((side + 2) % 4, u, 7), dur = 1.25 - q * .15;
      Z.body((t) => { const k = clamp(t / dur, 0, 1); return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) }; }, 5.5, { th: 'frost', look: 'boulder', on: dur, snd: 'impact' }); });
    T.hold(w * .7 + n * .75 + twarn(1) + 1.4); } });

tpDef({ id: 'icesickle', ch: 2, th: 'frost', ic: 'shot', sh: 'crescent', n: ['Ice Sickles', 'Eissicheln'],
  ds: ['Sickles of ice are thrown at you in fans; they <b>slow down near you and fly back</b> the way they came. Step off their lines twice.', 'Sicheln aus Eis werden fächerweise nach dir geworfen; sie <b>werden bei dir langsamer und fliegen zurück</b>, woher sie kamen. Tritt zweimal von ihren Linien.'],
  make(T, d, q) { const w0 = lgW0(), p = tpFar(38, 12), n = 4 + Math.round(q * 2), T0 = 2.2, K = R.speedK || 1;
    Z.src(p.x, p.y, { th: 'frost', on: n * .8 + .3 });
    T.every(w0, n, .8, (i) => { const P = lgLead(.3), D = Math.hypot(P.x - p.x, P.y - p.y) + 6, sp = clamp(D * Math.PI / (T0 * K), 14, 70);
      S_fan(p.x, p.y, Math.atan2(P.y - p.y, P.x - p.x), 3 + (i % 2), .46, sp, 1.4, { th: 'frost', sh: 'crescent', lgb: B_.boomer(T0) }); lgS('spin'); });
    T.hold(w0 + n * .8 + T0 * 1.6); } });

tpDef({ id: 'sluice', ch: 2, th: 'sea', ic: 'band', n: ['Sluice Channels', 'Schleusenkanäle'],
  ds: ['The sluices open: <b>channels of fast water carry you</b> toward the spillways at the sides, and blocks of ice ride the current. Swim against it, or hop to a channel that runs the other way.', 'Die Schleusen öffnen sich: <b>Kanäle mit schnellem Wasser tragen dich</b> zu den Überläufen an den Seiten, und Eisblöcke treiben mit. Schwimm dagegen an oder spring in einen Kanal, der andersherum fließt.'],
  make(T, d, q) { const w = twarn(1.2), on = 5.2 + q * .6, sp = 20 + q * 10, dir = lgSgn(), K = R.speedK || 1;
    Z.band(-2, -2, 9, 104, { th: 'sea', warn: w, on, snd: 'burst' }); Z.band(93, -2, 9, 104, { th: 'sea', warn: w, on, snd: 'none' });
    for (let j = 0; j < 4; j++) { const y = j * 25, vx = (j % 2 ? -dir : dir) * sp; Z.belt(-2, y, 104, 25, vx, 0, { th: 'sea', warn: w, on });
      T.every(w + .15 + j * .17, Math.floor(on / .62), .62, (i) => { S(vx > 0 ? -2 : 102, y + 12.5 + (i % 2 ? 5 : -5), vx * 1.3 / K, 0, 2.1, { th: 'frost', sh: 'shard' }); }); }
    T.hold(w + on + 1.4); } });

tpDef({ id: 'foghorn', ch: 2, th: 'frost', ic: 'ring', n: ['Foghorn', 'Nebelhorn'],
  ds: ['A foghorn booms and <b>rings of sound roll out</b> over the weir, each with one quiet gap, never where the last one was. Meet each gap as its ring reaches you.', 'Ein Nebelhorn dröhnt, und <b>Schallringe rollen</b> über das Wehr, jeder mit einer stillen Lücke, nie dort, wo die letzte war. Triff jede Lücke, wenn ihr Ring dich erreicht.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2), p = tpFar(32, 14), gw = .78 - q * .12, on = 2.3; let g = lgAim(p.x, p.y) + lgSgn() * rand(.7, 1.1);
    Z.src(p.x, p.y, { th: 'frost', on: n * .68 + twarn(1) });
    T.every(0, n, .68, (i) => { if (i) g += lgSgn() * rand(.55, .95); Z.sring(p.x, p.y, 3, 150, 4.2, [[g, gw]], 0, { th: 'frost', on, snd: 'gong' }); });
    T.hold(n * .68 + twarn(1) + on + .3); } });

tpDef({ id: 'calvingberg', ch: 2, th: 'frost', ic: 'body', look: 'boulder', n: ['Calving Berg', 'Kalbender Eisberg'],
  ds: ['A great iceberg drifts across the weir toward you and <b>sheds rings of ice shards</b> as it goes. Keep clear of the berg and slip between the shards.', 'Ein großer Eisberg treibt durch das Wehr auf dich zu und <b>wirft dabei Ringe aus Eissplittern ab</b>. Halte Abstand zum Berg und schlüpf zwischen den Splittern hindurch.'],
  make(T, d, q) { const w = twarn(1.2), on = 4.6 + q * .6, side = tpFarWall(), P = lgLead(.3), A = tpWallOut(side, side % 2 ? lgC(P.y, 20) : lgC(P.x, 20), 12), B = { x: lerp(A.x, P.x, 2.3), y: lerp(A.y, P.y, 2.3) },
      at = (u) => { const k = clamp(u / on, 0, 1); return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) }; }, n = 4 + Math.round(q * 2), dt = (on - .9) / n;
    Z.body(at, 12, { th: 'frost', look: 'boulder', warn: w, on, snd: 'impact' });
    T.every(w + .5, n, dt, (i) => { const c = at(.5 + i * dt); if (c.x < 4 || c.x > 96 || c.y < 4 || c.y > 96) return; S_ring(c.x, c.y, 11, 22 + q * 5, i * .29, 1.3, { th: 'frost', sh: 'shard' }); lgS('crack'); });
    T.hold(w + on + 2); } });

tpDef({ id: 'hangicicle', ch: 2, th: 'frost', ic: 'shot', sh: 'needle', n: ['Hanging Icicles', 'Hängende Eiszapfen'],
  ds: ['A row of icicles forms along a wall, then they <b>drop at you one after another</b>, each aimed at where you are. Keep moving and they miss behind you.', 'Eine Reihe Eiszapfen bildet sich an einer Wand, dann <b>fallen sie einer nach dem anderen auf dich</b>, jeder auf deinen Platz gezielt. Bleib in Bewegung, dann verfehlen sie dich hinter dir.'],
  make(T, d, q) { const rows = 2 + Math.round(q), n = 9, gap = .16 - q * .03, per = n * gap + .95;
    for (let r = 0; r < rows; r++) T.at(r * per, () => { const side = tpFarWall(), rev = Math.random() < .5, v = tpIn(side);
      for (let k = 0; k < n; k++) { const p = lgWall(side, 8 + (rev ? n - 1 - k : k) * 84 / (n - 1), 1); S(p.x, p.y, Math.cos(v) * 14, Math.sin(v) * 14, 1.2, { th: 'frost', sh: 'needle', lgb: B_.stopAim(.32, twarn(.9) - .32 + k * gap, 50 + q * 8) }); } lgS('freeze'); });
    T.hold(rows * per + twarn(1) + 1.8); } });

tpDef({ id: 'twinrings', ch: 2, th: 'frost', ic: 'ring', n: ['Twin Snow Rings', 'Doppelte Schneeringe'],
  ds: ['Two rings of snowflakes form around you and <b>close in, turning opposite ways</b>, each with one gap. When the gaps line up, slip out through both; the rings burst outward at the end.', 'Zwei Ringe aus Schneeflocken bilden sich um dich und <b>ziehen sich zu, gegenläufig drehend</b>, jeder mit einer Lücke. Wenn die Lücken übereinanderliegen, schlüpf durch beide hinaus; am Ende zerspringen die Ringe nach außen.'],
  make(T, d, q) { const reps = 1 + Math.round(q), per = 3.4 - q * .2;
    for (let r = 0; r < reps; r++) T.at(r * per, () => { const t1 = 2.7 - q * .3, cx = H.x, cy = H.y, wi = (.55 + q * .2) * lgSgn(), wo = -wi, ts = 1.2, A = Math.atan2(50 - cy, 50 - cx) + rand(-.9, .9), gw = 1.15;
      for (const [N, r0, r1, w] of [[20, 23, 0, wi], [28, 33, 9, wo]]) { const gap = A - w * ts;
        for (let k = 0; k < N; k++) { const a = k / N * TAU; if (LG.angIn(a, 0, gw)) continue; S(cx + Math.cos(gap + a) * r0, cy + Math.sin(gap + a) * r0, 0, 0, 1.15, { th: 'frost', sh: 'flake', osp: 24 + q * 6, lgb: B_.orbit(cx, cy, r0, r1, w, gap + a, t1, 'out') }); } }
      lgS('freeze'); });
    T.hold(reps * per + 2.4); } });

tpDef({ id: 'locks', ch: 2, th: 'sea', ic: 'beam', n: ['Lock Gates', 'Schleusentore'],
  ds: ['The great lock gates <b>swing shut across the weir</b> from posts on the walls, one after another. Each sweep is drawn first: get out of its reach before it swings.', 'Die großen Schleusentore <b>schwingen von Pfosten an den Wänden quer durch das Wehr zu</b>, eins nach dem anderen. Jeder Schwung ist vorgezeichnet: verlass seine Reichweite, bevor er schwingt.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2), on = .85 - q * .12;
    T.every(0, n, .82, () => { const P = lgLead(.5); let pv, g = 0; do { pv = lgWall(randi(0, 3), rand(8, 92), 0); } while (Math.hypot(pv.x - P.x, pv.y - P.y) < 26 && ++g < 20);
      const ap = Math.atan2(P.y - pv.y, P.x - pv.x), sg = lgSgn(), sw = .55 + q * .1; Z.wsweep(pv.x, pv.y, ap - sg * sw, ap + sg * sw, .07, 130, { th: 'sea', on, snd: 'zap' }); });
    T.hold(n * .82 + twarn(1) + on + .3); } });

tpDef({ id: 'weirbubbles', ch: 2, th: 'sea', ic: 'shot', sh: 'bubble', n: ['Rising Bubbles', 'Aufsteigende Blasen'],
  ds: ['Bubbles wobble up from the bottom of the weir, the middle one under you, and <b>pop into rings of droplets</b> when their ring closes. Keep clear of a bubble about to pop.', 'Blasen steigen wackelnd vom Grund des Wehrs auf, die mittlere unter dir, und <b>zerplatzen in Tropfenringe</b>, wenn sich ihr Ring schließt. Halte Abstand zu einer Blase, die gleich platzt.'],
  make(T, d, q) { const w0 = lgW0(), waves = 4 + Math.round(q * 2), K = R.speedK || 1;
    Z.src(50, 96, { th: 'sea', on: waves * .85 });
    T.every(w0 * .7, waves, .85, (i) => { const P = lgLead(.5); for (let k = 0; k < 3; k++) { const x = lgC(P.x + (k - 1) * 24 + rand(-3, 3), 8), tp = clamp((102 - lgC(P.y + (k - 1) * 9, 10)) / (17 * K), .7, 3.6);
      S(x, 102, 0, -17, 1.9, { th: 'sea', sh: 'bubble', lgb: B_.all(B_.snake(.35, 4, k), B_.split(tp + (k === 1 ? 0 : .2), 6, 22 + q * 5, { off: k + i, sh: 'drop', r: 1 })) }); } lgS('chirp'); });
    T.hold(w0 * .7 + waves * .85 + 4.4); } });

tpDef({ id: 'thawcracks', ch: 2, th: 'frost', ic: 'beam', n: ['Thaw Cracks', 'Tauwetterrisse'],
  ds: ['The ice cracks open <b>from a point near you outward</b>, in jagged lines that run to the walls. Stand between two cracks, away from where they start.', 'Das Eis reißt <b>von einem Punkt nahe bei dir nach außen</b> auf, in gezackten Linien, die zu den Wänden laufen. Stell dich zwischen zwei Risse, weg von ihrem Ursprung.'],
  make(T, d, q) { const n = 4 + Math.round(q * 2);
    T.every(0, n, 1.0, (i) => { const P = lgLead(.4), cx = lgC(P.x + rand(-6, 6), 10), cy = lgC(P.y + rand(-6, 6), 10), m = 5 + (i % 2), a0 = rand(0, TAU);
      for (let k = 0; k < m; k++) { const a = a0 + k / m * TAU, pts = [[cx, cy]]; let x = cx, y = cy;
        for (let s = 0; s < 16; s++) { const aa = a + rand(-.35, .35); x += Math.cos(aa) * 9; y += Math.sin(aa) * 9; pts.push([x, y]); if (x < -4 || x > 104 || y < -4 || y > 104) break; }
        Z.poly(pts, 2.4, { th: 'frost', on: .45, run: .35, snd: k ? 'none' : 'crack' }); } });
    T.hold(n + twarn(1) + .9); } });

// ================================================================ chapter 3: the Orrery (gold and bone)
tpDef({ id: 'orreryarms', ch: 3, th: 'gold', ic: 'beam', n: ['Orrery Arms', 'Arme des Planetariums'],
  ds: ['Three brass arms of the orrery <b>turn round its hub</b>, each at its own speed and length; the short ones turn fastest. Find a sector between them and turn with it.', 'Drei Messingarme des Planetariums <b>drehen sich um seine Nabe</b>, jeder mit eigener Geschwindigkeit und Länge; die kurzen drehen am schnellsten. Such einen Sektor zwischen ihnen und dreh dich mit.'],
  make(T, d, q) { const w = twarn(1.3), on = 4.6 + q * .8, ah = Math.atan2(H.y - 50, H.x - 50), dir = lgSgn();
    [[66, .62 + q * .12, 2.8], [44, -(.95 + q * .2), 2.6], [24, 1.5 + q * .3, 2.4]].forEach(([L, wv, wd], k) => { const s = dir * wv;
      Z.spoke(50, 50, L, ah - Math.sign(s) * (1.1 + k * .5), s, wd, { th: 'gold', warn: w, on, snd: k ? 'none' : 'zap' }); });
    T.hold(w + on + .3); } });

tpDef({ id: 'suneclipse', ch: 3, th: 'gold', ic: 'band', n: ['Eclipse', 'Finsternis'],
  ds: ['Dark moons stand in the orrery, then <b>the sun flares from one side after another</b> and burns all it can see. Hide in a moon\'s shadow, on the side away from the sun.', 'Dunkle Monde stehen im Planetarium, dann <b>flammt die Sonne von einer Seite nach der anderen auf</b> und verbrennt alles, was sie sieht. Versteck dich im Schatten eines Mondes, auf der sonnenabgewandten Seite.'],
  make(T, d, q) { const n = 3 + Math.round(q * 1.5), dt = 1.5 - q * .15, dur = 1.1 + n * dt + .3, M = shuffle([[30, 32], [70, 34], [50, 66], [26, 72], [74, 70]]); let k = 0;
    for (const [x, y] of M) { if (k >= 3) break; if (Math.hypot(x - H.x, y - H.y) < 10) continue; Z.cover(x - 4.5, y - 4.5, 9, 9, { th: 'bone', on: dur }); k++; }
    let a = rand(0, TAU);
    T.every(1.1, n, dt, () => { a += lgSgn() * rand(1.4, 2.2); Z.band(-2, -2, 104, 104, { th: 'gold', occ: [50 + Math.cos(a) * 62, 50 + Math.sin(a) * 62], warn: twarn(1.25), on: .45, snd: 'burst' }); });
    T.hold(1.1 + n * dt + 1.3); } });

tpDef({ id: 'geartrain', ch: 3, th: 'gold', ic: 'beam', n: ['Gear Train', 'Räderwerk'],
  ds: ['Brass gears drop into the orrery, <b>one on where you are going</b>, and spin their teeth round. Step out of a gear\'s reach before it turns, or ride round between two teeth.', 'Messingzahnräder fallen ins Planetarium, <b>eins dorthin, wohin du gehst</b>, und drehen ihre Zähne. Verlass die Reichweite eines Zahnrads, bevor es sich dreht, oder fahr zwischen zwei Zähnen mit.'],
  make(T, d, q) { const n = 4 + Math.round(q * 2), on = 1.3 + q * .3, r = 15;
    T.every(0, n, .85, (i) => { const P = lgLead(.5), a = rand(0, TAU), G = [[P.x, P.y], [P.x + Math.cos(a) * 2 * r, P.y + Math.sin(a) * 2 * r]];
      G.forEach(([x, y], k) => { if (x < 4 || x > 96 || y < 4 || y > 96) return; const s = (k ? -1 : 1) * (i % 2 ? 1 : -1) * (2.1 + q * .5), a0 = rand(0, TAU);
        for (let j = 0; j < 4; j++) Z.spoke(x, y, r, a0 + j * Math.PI / 2, s, 2.4, { th: 'gold', on, snd: j || k ? 'none' : 'gong' }); }); });
    T.hold(n * .85 + twarn(1) + on + .3); } });

tpDef({ id: 'comettail', ch: 3, th: 'gold', ic: 'body', look: 'comet', n: ['Comet Tails', 'Kometenschweife'],
  ds: ['Comets streak across the orrery <b>through where you are going</b>, and their tails <b>keep burning</b> along the line for a moment after. Never cross a line a comet has just drawn.', 'Kometen rasen <b>durch deinen Weg</b> über das Planetarium, und ihre Schweife <b>brennen</b> danach noch einen Moment entlang der Linie. Kreuze nie eine Linie, die ein Komet gerade gezogen hat.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2), dur = .55;
    T.every(0, n, .7, () => { const P = lgLead(.6), c = lgCross(P.x, P.y, rand(0, TAU), 10), w = twarn(1);
      Z.body((u) => { const k = clamp(u / dur, 0, 1); return { x: lerp(c.x0, c.x1, k), y: lerp(c.y0, c.y1, k) }; }, 3.2, { th: 'gold', look: 'comet', on: dur, warn: w, n: 7, lag: .025, snd: 'fireball' });
      Z.seg(c.x0, c.y0, c.x1, c.y1, 2.2, { th: 'gold', warn: w + dur, on: .8 + q * .3, bang: false, snd: 'none' }); });
    T.hold(n * .7 + twarn(1) + 2); } });

tpDef({ id: 'astrolabe', ch: 3, th: 'gold', ic: 'ring', n: ['Astrolabe', 'Astrolabium'],
  ds: ['The rings of a great astrolabe <b>flare one after another</b>, from the hub outward or from the rim inward, each with one open sector. Be in a ring\'s opening when it flares.', 'Die Ringe eines großen Astrolabiums <b>flammen nacheinander auf</b>, von der Nabe nach außen oder vom Rand nach innen, jeder mit einem offenen Sektor. Sei in der Öffnung eines Rings, wenn er aufflammt.'],
  make(T, d, q) { const reps = 2, tk = 13, dt = .5 - q * .08, gw = 1.0, per = 6 * dt + .65;
    for (let r = 0; r < reps; r++) T.at(r * per, () => { const out = r % 2 === 0, a0 = Math.atan2(H.y - 50, H.x - 50) + lgSgn() * rand(1.2, 2), st = lgSgn() * rand(.7, 1.1);
      for (let k = 0; k < 6; k++) { const j = out ? k : 5 - k, rr = 6.5 + j * tk; Z.sring(50, 50, rr, rr, tk, j ? [[a0 + k * st, gw]] : [], 0, { th: 'gold', warn: twarn(1) + k * dt, on: .28, snd: k ? 'none' : 'gong' }); } });
    T.hold(reps * per + twarn(1) + .6); } });

tpDef({ id: 'zodiac', ch: 3, th: 'gold', ic: 'ring', n: ['Zodiac Wheel', 'Tierkreisrad'],
  ds: ['The twelve houses of the zodiac light up round the orrery\'s hub, <b>four at a time, one house further on every beat</b>. Keep a step ahead of the lit houses; the hub always burns.', 'Die zwölf Häuser des Tierkreises leuchten um die Nabe des Planetariums auf, <b>vier auf einmal, bei jedem Schlag ein Haus weiter</b>. Bleib den leuchtenden Häusern einen Schritt voraus; die Nabe brennt immer.'],
  make(T, d, q) { const beats = 8 + Math.round(q * 3), bt = .52 - q * .06, sp = TAU / 12, a0 = rand(0, TAU), dir = lgSgn(), first = Math.round((Math.atan2(H.y - 50, H.x - 50) - a0) / sp) - dir * 2;
    T.every(0, beats, bt, (b) => { for (let m = 0; m < 4; m++) Z.wedge(50, 50, a0 + (first + dir * b + m * 3) * sp, sp, 80, { th: 'gold', on: bt * .8, snd: m ? 'none' : 'tick' }); });
    T.hold(beats * bt + twarn(1) + .6); } });

tpDef({ id: 'pulsar', ch: 3, th: 'gold', ic: 'shot', sh: 'star', n: ['Pulsar', 'Pulsar'],
  ds: ['A pulsing star drifts across the orrery and <b>throws out a ring of light on every pulse</b>, its gap turning a little each time. Keep to the gap, and keep away from the star.', 'Ein pulsierender Stern treibt durch das Planetarium und <b>wirft bei jedem Puls einen Lichtring aus</b>, dessen Lücke sich jedes Mal ein Stück dreht. Bleib in der Lücke und halte Abstand zum Stern.'],
  make(T, d, q) { const w = twarn(1.1), on = 4.8 + q * .6, P = tpFar(40, 16), Q = { x: lgC(100 - P.x + rand(-10, 10), 12), y: lgC(100 - P.y + rand(-10, 10), 12) }, at = (u) => ({ x: lerp(P.x, Q.x, clamp(u / on, 0, 1)), y: lerp(P.y, Q.y, clamp(u / on, 0, 1)) }), n = Math.floor((on - .3) / .62);
    Z.body(at, 4, { th: 'gold', look: 'star', warn: w, on });
    let g = 0; T.every(w + .3, n, .62, (i) => { const c = at(.3 + i * .62); g = i ? g + lgSgn() * .45 : lgAim(c.x, c.y) + lgSgn() * 1.4; S_ring(c.x, c.y, 18 + Math.round(q * 4), 22 + q * 4, rand(0, 1), 1.2, { th: 'gold', sh: 'star' }, g, .8); lgS('zap'); });
    T.hold(w + on + 2.4); } });

tpDef({ id: 'billiards', ch: 3, th: 'bone', ic: 'shot', sh: 'orb', n: ['Moon Billiards', 'Mondbillard'],
  ds: ['Pale moons are struck from the corners like billiard balls and <b>carom off the walls</b> twice; every break is aimed at you. Watch the angles and keep out of their lines.', 'Bleiche Monde werden aus den Ecken wie Billardkugeln gestoßen und <b>prallen zweimal von den Wänden ab</b>; jeder Stoß zielt auf dich. Achte auf die Winkel und bleib aus ihren Linien.'],
  make(T, d, q) { const w0 = lgW0(), n = 4 + Math.round(q * 1.5), c0 = randi(0, 3), C = [[6, 6], [94, 6], [94, 94], [6, 94]], cor = (i) => C[(c0 + i * 3) % 4], sp = 30 + q * 6;
    T.every(0, n, 1.0, (i) => { const [x, y] = cor(i); Z.src(x, y, { th: 'bone', on: w0 + .15 }); });
    T.every(w0, n, 1.0, (i) => { const [x, y] = cor(i), a = lgAim(x, y, .2); for (const da of [-.16, .16]) S(x, y, Math.cos(a + da) * sp, Math.sin(a + da) * sp, 2.6, { th: 'bone', sh: 'orb', lgb: B_.all(B_.bounce(2), B_.ttl(3.6)) }); lgS('ball'); });
    T.hold(w0 + n + 3.6); } });

tpDef({ id: 'coinrain', ch: 3, th: 'gold', ic: 'shot', sh: 'coin', n: ['Gilded Rain', 'Goldregen'],
  ds: ['Gold coins rain into the orrery, falling ever faster, and <b>bounce back up off the floor</b>. Watch the coins coming up as well as the ones coming down.', 'Goldmünzen regnen ins Planetarium, fallen immer schneller und <b>springen vom Boden wieder hoch</b>. Achte auf die Münzen, die hochkommen, und auf die, die herabfallen.'],
  make(T, d, q) { const w0 = lgW0(), waves = 6 + Math.round(q * 3), L = 9, s = 100 / L; let g = clamp(Math.floor(H.x / s), 0, L - 1);
    Z.src(50, 4, { th: 'gold', on: waves * .55 });
    T.every(w0, waves, .55, (i) => { if (i) g = clamp(g + lgPick([-2, -1, 1, 2]), 0, L - 1);
      for (let j = 0; j < L; j++) { if (j === g || (i + j) % 2) continue; S((j + .5) * s + rand(-1.5, 1.5), -2, rand(-2.5, 2.5), 10, 1.4, { th: 'gold', sh: 'coin', ay: 30 + q * 6, lgb: B_.all(B_.bounce(1), B_.ttl(5)) }); } if (i % 2 === 0) lgS('tick'); });
    T.hold(w0 + waves * .55 + 3.4); } });

tpDef({ id: 'gravwell', ch: 3, th: 'void', ic: 'shot', sh: 'orb', n: ['Gravity Well', 'Schwerkraftbrunnen'],
  ds: ['A dark star settles in the orrery and <b>bends every shot toward itself</b>; streams of light fly in from a wall and swing round it. Read the curves, and never touch the star.', 'Ein dunkler Stern setzt sich ins Planetarium und <b>lenkt jedes Geschoss zu sich</b>; Lichtströme fliegen von einer Wand herein und schwingen um ihn herum. Lies die Kurven und berühr nie den Stern.'],
  make(T, d, q) { const w0 = lgW0(), c = { x: lgC(lerp(H.x, 50, .5) + rand(-8, 8), 25), y: lgC(lerp(H.y, 50, .5) + rand(-8, 8), 25) }, side = tpFarWall(), n = 7 + Math.round(q * 3), g = 5200 + q * 1500, v = tpIn(side);
    Z.disc(c.x, c.y, 5, { th: 'void', warn: w0, on: n * .5 + 2.6, snd: 'none' });
    T.every(w0, n, .5, (i) => { for (let k = 0; k < 5; k++) { const p = lgWall(side, 10 + k * 20 + (i % 2) * 10, 2); S(p.x, p.y, Math.cos(v) * 26, Math.sin(v) * 26, 1.2, { th: 'void', sh: 'orb', lgb: B_.all(B_.pull(c.x, c.y, g, 6), B_.ttl(5)) }); } lgS('zap'); });
    T.hold(w0 + n * .5 + 4); } });

tpDef({ id: 'globeturn', ch: 3, th: 'gold', ic: 'beam', n: ['The Globe Turns', 'Der Globus dreht sich'],
  ds: ['The orrery\'s floor becomes a turning globe that <b>carries you round its centre</b>, and beams of starlight fall where it is carrying you. Walk against the turn, or across it.', 'Der Boden des Planetariums wird zu einem sich drehenden Globus, der <b>dich um seine Mitte trägt</b>, und Strahlen aus Sternenlicht fallen dorthin, wohin er dich trägt. Lauf gegen die Drehung oder quer zu ihr.'],
  make(T, d, q) { const w = twarn(1.2), on = 5 + q * .6, wv = lgSgn() * (.7 + q * .3), n = Math.floor(on / .72);
    Z.turn(50, 50, 75, wv, { th: 'gold', warn: w, on });
    T.every(w + .15, n, .72, () => { const ang = wv * twarn(1), dx = H.x - 50, dy = H.y - 50; Z.beam(50 + dx * Math.cos(ang) - dy * Math.sin(ang), 50 + dx * Math.sin(ang) + dy * Math.cos(ang), rand(0, Math.PI), 4, { th: 'gold', both: true, on: .35, snd: 'zap' }); });
    T.hold(w + on + .4); } });

tpDef({ id: 'supernova', ch: 3, th: 'gold', ic: 'disc', n: ['Supernova', 'Supernova'],
  ds: ['Stars swell up around you and <b>burst one after another</b>: a blinding flash, then a ring of embers that gathers, shows its gap, and flies. Leave the star, then find the gap.', 'Sterne blähen sich um dich herum auf und <b>zerbersten nacheinander</b>: ein greller Blitz, dann ein Glutring, der sich sammelt, seine Lücke zeigt und losfliegt. Verlass den Stern und such dann die Lücke.'],
  make(T, d, q) { const n = 4 + Math.round(q * 2);
    T.every(0, n, .85, (i) => { const P = lgLead(.4), a = rand(0, TAU), c = i % 2 ? { x: lgC(P.x + Math.cos(a) * 14, 10), y: lgC(P.y + Math.sin(a) * 14, 10) } : P, r = 10 + q * 2;
      Z.disc(c.x, c.y, r, { th: 'gold', warn: twarn(1.2), on: .3, snd: 'burst', boom: () => tpRingW(c.x, c.y, 16, r * .8, .42, 20 + q * 5, lgAim(c.x, c.y) + lgSgn() * rand(.6, 1.1), .95, { th: 'gold', sh: 'star' }) }); });
    T.hold(n * .85 + twarn(1.2) + 2.8); } });

tpDef({ id: 'shootingstars', ch: 3, th: 'gold', ic: 'shot', sh: 'needle', n: ['Shooting Stars', 'Sternschnuppen'],
  ds: ['Shooting stars fall <b>slanting across the orrery</b> in long parallel lines, with one wide gap that slides along; the slant turns every few volleys. Stand between the lines, or in the gap.', 'Sternschnuppen fallen <b>schräg durch das Planetarium</b> in langen parallelen Linien, mit einer breiten Lücke, die mitwandert; die Neigung kippt alle paar Salven. Stell dich zwischen die Linien oder in die Lücke.'],
  make(T, d, q) { const w0 = lgW0(), vol = 9 + Math.round(q * 4), dt = .42, sp = 34 + q * 6; let sl = lgPick([-.5, .5]), g = clamp(H.x, 25, 75), ph = rand(0, 13);
    Z.src(50, 4, { th: 'gold', on: vol * dt });
    T.every(w0, vol, dt, (i) => { if (i && i % 4 === 0) { sl = -sl; ph = rand(0, 13); } g = clamp(g + rand(-9, 9), 18, 82); const a = Math.PI / 2 + sl, tn = Math.cos(a) / Math.sin(a);
      for (let x0 = -44 + ph; x0 <= 144; x0 += 13) { if (Math.abs(x0 + tn * 50 - g) < 8) continue; S(x0, -2, Math.cos(a) * sp, Math.sin(a) * sp, 1.2, { th: 'gold', sh: 'needle' }); } if (i % 2 === 0) lgS('arrows'); });
    T.hold(w0 + vol * dt + 2.6); } });

tpDef({ id: 'retroloop', ch: 3, th: 'gold', ic: 'shot', sh: 'orb', n: ['Retrograde Loop', 'Rückläufige Schleife'],
  ds: ['Planets are flung at you and, halfway, <b>turn a full loop</b> like a planet going backwards in the sky, then fly on. Step aside, and mind the loop.', 'Planeten werden nach dir geschleudert und <b>drehen auf halbem Weg eine volle Schleife</b>, wie ein rückläufiger Planet am Himmel, dann fliegen sie weiter. Tritt zur Seite und achte auf die Schleife.'],
  make(T, d, q) { const w0 = lgW0(), p = tpFar(42, 12), n = 5 + Math.round(q * 2), sp = 30 + q * 6, K = R.speedK || 1, rate = 5.5;
    Z.src(p.x, p.y, { th: 'gold', on: n * .65 + .2 });
    T.every(w0, n, .65, (i) => { const P = lgLead(.25), tl = clamp(Math.hypot(P.x - p.x, P.y - p.y) * .45 / (sp * K), .2, 1.4);
      S_fan(p.x, p.y, Math.atan2(P.y - p.y, P.x - p.x), 3, .38, sp, 2, { th: 'gold', sh: 'orb', lgb: B_.turn((i % 2 ? 1 : -1) * rate, tl, tl + TAU / rate) }); lgS('spin'); });
    T.hold(w0 + n * .65 + 3.5); } });

tpDef({ id: 'constellation', ch: 3, th: 'gold', ic: 'beam', n: ['Constellations', 'Sternbilder'],
  ds: ['Stars pin themselves round you and a constellation is <b>drawn star to star</b>, one line through where you are going; then every star flares. Keep off the lines and away from the stars.', 'Sterne heften sich um dich herum fest, und ein Sternbild wird <b>von Stern zu Stern gezogen</b>, eine Linie durch deinen Weg; dann flammt jeder Stern auf. Bleib von den Linien und den Sternen weg.'],
  make(T, d, q) { const n = 3 + Math.round(q * 1.5);
    T.every(0, n, 1.35, () => { const P = lgLead(.5), a = rand(0, TAU), ux = Math.cos(a), uy = Math.sin(a), A = [[lgC(P.x - ux * 9, 4), lgC(P.y - uy * 9, 4)], [lgC(P.x + ux * 9, 4), lgC(P.y + uy * 9, 4)]];
      const grow = (from, dir, m) => { const out = []; let [x, y] = from, aa = dir; for (let k = 0; k < m; k++) { aa += rand(-1.1, 1.1); const L = rand(16, 22); x = lgC(x + Math.cos(aa) * L, 5); y = lgC(y + Math.sin(aa) * L, 5); out.push([x, y]); } return out; };
      const pts = grow(A[0], a + Math.PI, 2).reverse().concat(A, grow(A[1], a, 2)), run = .55;
      Z.poly(pts, 2.4, { th: 'gold', on: .4, run, snd: 'zap' });
      for (const [x, y] of pts) Z.disc(x, y, 4.2, { th: 'gold', warn: twarn(1) + run, on: .3, bang: false, snd: 'none' }); });
    T.hold(n * 1.35 + twarn(1) + 1.3); } });

tpDef({ id: 'lunecuts', ch: 3, th: 'bone', ic: 'disc', n: ['Crescent Moons', 'Mondsicheln'],
  ds: ['Crescent moons cut down around you, <b>each thickest where you are going</b>; the dark of the moon inside the curve is safe. Step into the dark, or out past the rim.', 'Mondsicheln schneiden um dich herum herab, <b>jede dort am dicksten, wohin du gehst</b>; das Dunkle des Mondes in der Biegung ist sicher. Tritt ins Dunkle oder hinaus über den Rand.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2);
    T.every(0, n, .7, () => { const P = lgLead(.45), a = rand(0, TAU), ux = Math.cos(a), uy = Math.sin(a), R1 = 19 + q * 3, off = 9 + q * 2, m = R1 - off / 2 - .5, cx = P.x - ux * m, cy = P.y - uy * m;
      Z.lune(cx, cy, R1, cx - ux * off, cy - uy * off, R1 - 1, { th: 'bone', on: .3, snd: 'crack' }); });
    T.hold(n * .7 + twarn(1) + .6); } });

tpDef({ id: 'skullmoons', ch: 3, th: 'bone', ic: 'shot', sh: 'skull', n: ['Skull Moons', 'Schädelmonde'],
  ds: ['Skulls circle round you like moons, then <b>dive at you one by one</b>, each from where it has got to. Keep moving round the circle against them.', 'Schädel kreisen wie Monde um dich, dann <b>stürzen sie sich einer nach dem anderen auf dich</b>, jeder von dort, wo er gerade ist. Beweg dich gegen sie um den Kreis.'],
  make(T, d, q) { const reps = 2 + Math.round(q * .6), per = 3.1;
    for (let r = 0; r < reps; r++) T.at(r * per, () => { const n = 7 + Math.round(q * 2), cx = H.x, cy = H.y, R0 = 30, wv = lgSgn() * 1.3, t1 = 1.15, a0 = rand(0, TAU), sp = 38 + q * 6;
      for (let k = 0; k < n; k++) { const ak = a0 + k / n * TAU, tk = t1 + k * .17;
        S(cx + Math.cos(ak) * R0, cy + Math.sin(ak) * R0, 0, 0, 1.8, { th: 'bone', sh: 'skull', lgb: (b) => { if (b._f) return; const a = ak + wv * Math.min(b.t, tk); b.x = cx + Math.cos(a) * R0; b.y = cy + Math.sin(a) * R0; b.vx = b.vy = 0;
          if (b.t >= tk) { b._f = 1; const aa = lgAim(b.x, b.y, .1); b.vx = Math.cos(aa) * sp; b.vy = Math.sin(aa) * sp; } } }); } lgS('spin'); });
    T.hold(reps * per + 1.6); } });

tpDef({ id: 'planetfall', ch: 3, th: 'bone', ic: 'body', look: 'moon', n: ['Planetfall', 'Planetensturz'],
  ds: ['Great planets roll across the orrery in their lanes, <b>each with two moons circling it</b>. Weave between the planets, and mind the moons swinging out.', 'Große Planeten rollen auf ihren Bahnen durch das Planetarium, <b>jeder mit zwei Monden, die ihn umkreisen</b>. Schlängel dich zwischen den Planeten hindurch und achte auf die ausschwingenden Monde.'],
  make(T, d, q) { const waves = 3 + Math.round(q), side = tpFarWall(), opp = (side + 2) % 4, dur = 3.2 - q * .3, wm = 2.8 + q * .6, rm = 12.5, L = [18, 50, 82];
    let f = clamp(Math.round(((side % 2 ? H.y : H.x) - 18) / 32), 0, 2); // the free lane moves at most one lane per wave, never the one the Soul is in at first
    T.every(0, waves, 1.25, (i) => { f = i ? clamp(f + lgPick([-1, 0, 1]), 0, 2) : (f + lgPick([1, 2])) % 3;
      for (const u of L.filter((_, k) => k !== f)) { const A = tpWallOut(side, u, 22), B = tpWallOut(opp, u, 22), path = (t) => { const k = clamp(t / dur, 0, 1); return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) }; }, ph = rand(0, TAU), sg = lgSgn();
        Z.body(path, 7.5, { th: 'bone', look: 'moon', on: dur, snd: 'none', boom: () => { for (let m = 0; m < 2; m++) S(A.x, A.y, 0, 0, 1.6, { th: 'bone', sh: 'orb', lgb: (b) => { if (b.t > dur) { b.x = 999; return; } const p = path(b.t), a = ph + m * Math.PI + sg * wm * b.t; b.x = p.x + Math.cos(a) * rm; b.y = p.y + Math.sin(a) * rm; b.vx = b.vy = 0; } }); } }); } lgS('impact'); });
    T.hold(waves * 1.25 + twarn(1) + dur + .4); } });

tpDef({ id: 'greatmeteor', ch: 3, th: 'gold', ic: 'disc', n: ['The Great Meteor', 'Der große Meteor'],
  ds: ['Small meteors fall where you are going, then <b>a great one comes down on you</b> and its crater throws a ring of rocks with one gap. Get out from under it, then find the gap.', 'Kleine Meteore fallen dorthin, wohin du gehst, dann <b>stürzt ein großer auf dich herab</b>, und sein Krater wirft einen Felsring mit einer Lücke. Raus unter ihm und dann such die Lücke.'],
  make(T, d, q) { const reps = 1 + Math.round(q), per = 3.4;
    for (let r = 0; r < reps; r++) { T.every(r * per, 5, .36, () => { const P = lgLead(.5); Z.shell(P.x, P.y, 5.5, 'sky', { th: 'gold', on: .3, snd: 'impact' }); });
      T.at(r * per + 1.6, () => { const P = lgLead(.3), rad = 15 + q * 3; Z.shell(P.x, P.y, rad, 'sky', { th: 'gold', warn: twarn(1.4), on: .35, snd: 'burst', boom: (e) => { G.shake = Math.max(G.shake, .6); tpRingW(e.x, e.y, 18, rad * .85, .45, 22 + q * 5, lgAim(e.x, e.y) + lgSgn() * rand(.7, 1.2), .9, { th: 'gold', sh: 'shell', r: 1.5 }); } }); }); }
    T.hold(reps * per + 2.6); } });
