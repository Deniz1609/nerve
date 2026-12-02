'use strict';
// =====================================================================
// SILENT PRAYER v67 - legion, part two: the new attacks of chapters 6-10 (engine in legion.js, helpers in legion_a.js).
// These are the harder ones: things that turn, bounce, track and combine, two ideas in one attack.
// =====================================================================
const lgFold = (v, lo, hi) => { const L = hi - lo, m = ((v - lo) % (2 * L) + 2 * L) % (2 * L); return lo + (m <= L ? m : 2 * L - m); };
const lgBounce = (x, y, a, sp) => (u) => ({ x: lgFold(x + Math.cos(a) * sp * u, 3, 97), y: lgFold(y + Math.sin(a) * sp * u, 3, 97) });

// ================================================================ chapter 6: void
lgDef({ id: 'rifts', ch: 6, th: 'void', ic: 'beam', n: ['Rift Tears', 'Risse im Nichts'],
  ds: ['Tears open in the air <b>across the way you are going</b> and stay open for two seconds. Each new tear cuts you off again: turn before it, and do not let them box you in.', 'Risse öffnen sich in der Luft <b>quer zu deinem Weg</b> und bleiben zwei Sekunden offen. Jeder neue Riss schneidet dich wieder ab: dreh vorher um, und lass dich nicht einkesseln.'],
  make(T, d, q) { const n = 7 + Math.round(q * 2);
    T.every(0, n, .55, () => { const sp = Math.hypot(H.vx || 0, H.vy || 0), a = sp > 8 ? Math.atan2(H.vy, H.vx) : rand(0, TAU), cx = lgC(H.x + Math.cos(a) * 11, 4), cy = lgC(H.y + Math.sin(a) * 11, 4), pa = a + Math.PI / 2 + rand(-.3, .3), L = 18;
      Z.seg(cx - Math.cos(pa) * L, cy - Math.sin(pa) * L, cx + Math.cos(pa) * L, cy + Math.sin(pa) * L, 3, { th: 'void', on: 2, bang: false, snd: 'zap' }); }); } });

lgDef({ id: 'well', ch: 6, th: 'void', ic: 'ring', n: ['Gravity Well', 'Schwerkraftbrunnen'],
  ds: ['A black well opens in the middle and <b>pulls you toward it</b>; its core burns. Rings roll out of it, each with one gap: lean against the pull and slip through.', 'Ein schwarzer Brunnen öffnet sich in der Mitte und <b>zieht dich an</b>; sein Kern brennt. Ringe rollen aus ihm heraus, jeder mit einer Lücke: stemm dich gegen den Zug und schlüpf hindurch.'],
  make(T, d, q) { const w0 = lgW0(), n = 3 + Math.round(q);
    T.at(0, () => { const e = Z.disc(50, 50, 7, { th: 'void', on: n * 1.2 + 1.4, snd: 'gong' });
      const pull = (hh) => { if (!W.lg.includes(e)) { if (R.bend === pull) R.bend = null; return; } if (e.t < e.warn) return; const dx = 50 - H.x, dy = 50 - H.y, dd = Math.hypot(dx, dy); if (dd > 1) { H.x += dx / dd * 12 * hh; H.y += dy / dd * 12 * hh; } };
      R.bend = pull; });
    T.every(w0 + .3, n, 1.2, () => Z.ring(50, 50, 8, 82, 3.2, { th: 'void', on: 1.3, gaps: [[Math.atan2(H.y - 50, H.x - 50) + rand(-2, 2), 1.1]] })); } });

lgDef({ id: 'starfall', ch: 6, th: 'void', ic: 'body', look: 'comet', n: ['Starfall', 'Sternenfall'],
  ds: ['Stars fall from above onto marked points near you and <b>break into six shards</b> where they land; a breath later the shards fly apart. Their fall is drawn first; mind the shards, not only the stars.', 'Sterne fallen von oben auf markierte Punkte nahe bei dir und <b>zerbrechen in sechs Splitter</b>, wo sie landen; einen Atemzug später fliegen die Splitter auseinander. Ihr Fall wird vorher gezeichnet; achte auf die Splitter, nicht nur auf die Sterne.'],
  make(T, d, q) { const n = 7 + Math.round(q * 2);
    T.every(0, n, .45, () => { const P = lgLead(.3), tx = lgC(P.x + rand(-14, 14), 6), ty = lgC(P.y + rand(-14, 14), 10), x0 = lgC(tx + rand(-20, 20), 3), dur = .55;
      Z.body(lgLine(x0, -6, tx, ty, dur), 2.2, { th: 'void', look: 'comet', on: dur, fin: (e) => { const o = rand(0, TAU); for (let k = 0; k < 6; k++) { const a = o + k / 6 * TAU, b = S(tx + Math.cos(a) * 2.5, ty + Math.sin(a) * 2.5, 0, 0, 1.1, { th: 'void', sh: 'star' }); b.fa = a; b.lgb = B_.stopAim(0, .38, 19); } burstParts(tx, ty, 8, '#d8b8ff', 26, .4); lgS('burst'); } }); }); } });

lgDef({ id: 'maw', ch: 6, th: 'void', ic: 'beam', n: ['Void Maw', 'Schlund des Nichts'],
  ds: ['Jaws of void open on a wall, wide around you, and <b>snap shut</b> toward the line they aim along. Get out from between them, sideways, before they close.', 'Kiefer aus Nichts öffnen sich an einer Wand, weit um dich herum, und <b>schnappen zu</b>, auf die Linie, auf die sie zielen. Raus zwischen ihnen, zur Seite, bevor sie sich schließen.'],
  make(T, d, q) { const n = 4 + Math.round(q);
    T.every(0, n, 1.1, () => { const ds = [H.y, 100 - H.x, 100 - H.y, H.x], side = ds.indexOf(Math.min(...ds)), A = lgWall(side, lgC((side % 2 ? H.y : H.x) + rand(-25, 25), 10), 0), aim = Math.atan2(H.y - A.y, H.x - A.x), sp = .45;
      Z.sweep(A.x, A.y, aim - sp, aim - .04, 3.4, .9, { th: 'void', snd: 'crack' }); Z.sweep(A.x, A.y, aim + sp, aim + .04, 3.4, .9, { th: 'void', bang: false }); }); } });

lgDef({ id: 'echo2', ch: 6, th: 'void', ic: 'disc', n: ['Void Echo', 'Echo des Nichts'],
  ds: ['The void remembers <b>every step you take</b>: a moment later each one bursts behind you. Keep moving, and never walk back over your own path.', 'Das Nichts merkt sich <b>jeden deiner Schritte</b>: einen Moment später birst jeder hinter dir. Bleib in Bewegung und geh nie über deinen eigenen Weg zurück.'],
  make(T, d, q) { const n = 22 + Math.round(q * 6);
    T.every(0, n, .2, () => Z.disc(H.x, H.y, 5.5, { th: 'void', on: .3, bang: false, snd: 'tick' })); } });

lgDef({ id: 'lattice', ch: 6, th: 'void', ic: 'beam', n: ['Null Lattice', 'Nullgitter'],
  ds: ['Diagonal lines of void cross the box, first one way, then the other, then both. <b>Stand in the middle of a diamond</b>; the lines shift half a step each time.', 'Diagonale Linien aus Nichts kreuzen die Box, erst in die eine Richtung, dann in die andere, dann beide. <b>Stell dich in die Mitte einer Raute</b>; die Linien verschieben sich jedes Mal um einen halben Schritt.'],
  make(T, d, q) { const n = 5 + Math.round(q);
    T.every(0, n, 1.05, (i) => { const kinds = i % 3 === 2 ? [1, -1] : [i % 3 === 0 ? 1 : -1], gap = 26, off = rand(0, gap);
      for (const sg of kinds) for (let c = -100 + off; c < 200; c += gap) { const cr = lgCross(c, 0, sg > 0 ? Math.PI / 4 : Math.PI * .75, 2), mx = (cr.x0 + cr.x1) / 2, my = (cr.y0 + cr.y1) / 2;
        if (!(cr.len > 4) || mx < 0 || mx > 100 || my < 0 || my > 100) continue; Z.seg(cr.x0, cr.y0, cr.x1, cr.y1, 3, { th: 'void', on: .3, bang: false }); } }); } });

lgDef({ id: 'orbitals', ch: 6, th: 'void', ic: 'body', look: 'wisp', n: ['Orbitals', 'Umlaufbahnen'],
  ds: ['Four void lights circle the middle on <b>four orbits</b>, each at its own speed and some the other way round. Find the space between two orbits, and watch the one passing you.', 'Vier Lichter aus Nichts kreisen auf <b>vier Bahnen</b> um die Mitte, jedes in seinem Tempo, manche andersherum. Finde den Raum zwischen zwei Bahnen und achte auf das Licht, das an dir vorbeizieht.'],
  make(T, d, q) { T.at(0, () => { const dur = 4.6 + q, base = rand(0, TAU);
    [[13, 2.1, 3], [28, -1.45, 4], [44, 1.05, 5], [62, -.8, 6]].forEach(([r, w, n], k) => { const a0 = base + k * 1.7;
      Z.body((u) => ({ x: 50 + Math.cos(a0 + w * u) * r, y: 50 + Math.sin(a0 + w * u) * r }), 3, { th: 'void', look: 'wisp', on: dur, n, lag: .09, bang: k === 0 }); }); }); } });

lgDef({ id: 'horizon', ch: 6, th: 'void', ic: 'disc', n: ['Event Horizon', 'Ereignishorizont'],
  ds: ['A black sun in the middle <b>grows</b> while stars spiral into it from the walls. Stay out of its reach and cut across the spirals, not along them.', 'Eine schwarze Sonne in der Mitte <b>wächst</b>, während Sterne von den Wänden in sie hineinspiralen. Bleib außer ihrer Reichweite und schneide quer durch die Spiralen, nicht an ihnen entlang.'],
  make(T, d, q) { const w0 = lgW0(), on = 5;
    T.at(0, () => { const e = Z.disc(50, 50, 4, { th: 'void', on, snd: 'gong' }); e.mv = (tt) => ({ r: 4 + 20 * clamp((tt - e.warn) / on, 0, 1) }); e.wgeo = { r: 24 }; });
    T.every(w0, 4, 1.15, (k) => { const N = 12, off = rand(0, TAU), w = (k % 2 ? -1 : 1) * 1.3;
      for (let i = 0; i < N; i++) { const a0 = off + i / N * TAU, b = S(50 + Math.cos(a0) * 70, 50 + Math.sin(a0) * 70, 0, 0, 1.2, { th: 'void', sh: 'star' });
        b.lgb = (b2) => { const t1 = 2.6, kk = clamp(b2.t / t1, 0, 1), r = 70 * (1 - kk), a = a0 + w * b2.t; b2.x = 50 + Math.cos(a) * r; b2.y = 50 + Math.sin(a) * r; b2.vx = b2.vy = 0; if (kk >= 1) { b2.x = -60; } }; } }); } });

lgDef({ id: 'sigils', ch: 6, th: 'void', ic: 'shot', sh: 'rune', n: ['Crossfire Sigils', 'Kreuzfeuersiegel'],
  ds: ['Three sigils kindle <b>in a triangle around you</b> and fire short aimed bursts in turn, so the shots come from a new side every time. New triangles keep forming.', 'Drei Siegel entzünden sich <b>im Dreieck um dich</b> und feuern abwechselnd kurze gezielte Salven, sodass die Schüsse jedes Mal von einer neuen Seite kommen. Neue Dreiecke bilden sich laufend.'],
  make(T, d, q) { const w0 = lgW0();
    T.every(0, 3, 1.7, () => { let best = null, bn = -1; for (let g = 0; g < 16; g++) { const a0 = rand(0, TAU), p = [0, 1, 2].map((k) => ({ x: lgC(H.x + Math.cos(a0 + k * TAU / 3) * 34, 4), y: lgC(H.y + Math.sin(a0 + k * TAU / 3) * 34, 4) })), nOk = p.filter((q2) => Math.hypot(q2.x - H.x, q2.y - H.y) >= 27).length; if (nOk > bn) { bn = nOk; best = p; } }
      const pts = best.filter((q2) => Math.hypot(q2.x - H.x, q2.y - H.y) >= 27);
      pts.forEach((p, k) => Z.src(p.x, p.y, { th: 'void', r: 3, warn: w0 + k * .4, on: .5, boom: () => { for (let j = 0; j < 3; j++) { const b = S(p.x, p.y, 0, 0, 1.2, { th: 'void', sh: 'rune' }); b.lgb = B_.stopAim(0, j * .14, 26, 0); } lgS('zap'); } })); }); } });

// ================================================================ chapter 7: moon
lgDef({ id: 'moontides', ch: 7, th: 'moon', ic: 'band', n: ['Moon Tides', 'Mondgezeiten'],
  ds: ['Two silver walls roll in from <b>opposite sides at once</b>, each with its own gap, and pass through each other. Take the gap of the first one to reach you, then the other.', 'Zwei Silberwände rollen <b>gleichzeitig von gegenüberliegenden Seiten</b> heran, jede mit ihrer eigenen Lücke, und ziehen durcheinander hindurch. Nimm die Lücke der ersten, die dich erreicht, dann die der anderen.'],
  make(T, d, q) { const n = 3 + Math.round(q * .6);
    T.every(0, n, 2.1, (i) => { const vert = i % 2 === 1, me = vert ? H.y : H.x, gw = 18, tk = 5, dur = 2.4;
      const g1 = lgC(me + lgSgn() * rand(10, 22), 12), g2 = lgC(g1 + lgSgn() * rand(22, 34), 12);
      [[g1, -tk, 104 + tk], [g2, 100, -(104 + tk)]].forEach(([gc, p0, dp]) => { const o = { th: 'moon', on: dur, snd: 'impact' };
        if (!vert) { Z.mband(-2, p0, gc - gw / 2 + 2, tk, 0, dp, o); Z.mband(gc + gw / 2, p0, 102 - gc - gw / 2, tk, 0, dp, o); }
        else { Z.mband(p0, -2, tk, gc - gw / 2 + 2, dp, 0, o); Z.mband(p0, gc + gw / 2, tk, 102 - gc - gw / 2, dp, 0, o); } }); }); } });

lgDef({ id: 'crescents', ch: 7, th: 'moon', ic: 'shot', sh: 'crescent', n: ['Crescent Blades', 'Sichelklingen'],
  ds: ['Crescent blades fly out in fans and <b>curve</b>, one fan bending left and the next right, so they come at you from the side. Watch where they bend, not where they start.', 'Sichelklingen fliegen in Fächern los und <b>biegen ab</b>, ein Fächer nach links, der nächste nach rechts, sodass sie dich von der Seite treffen. Achte darauf, wohin sie biegen, nicht wo sie starten.'],
  make(T, d, q) { const w0 = lgW0(), n = 7 + Math.round(q * 2), P0 = [{ x: 50, y: 6 }, { x: 6, y: 50 }, { x: 94, y: 50 }]; P0.forEach((p) => Z.src(p.x, p.y, { th: 'moon', r: 3.2, on: n * .55 }));
    T.every(w0, n, .55, (i) => { const p = P0[i % 3], s = i % 2 ? 1 : -1, a = lgAim(p.x, p.y, .2) - s * .5;
      for (let k = 0; k < 5; k++) { const aa = a + (k - 2) * .2, b = S(p.x, p.y, Math.cos(aa) * 26, Math.sin(aa) * 26, 1.3, { th: 'moon', sh: 'crescent' }); b.lgb = B_.turn(s * 1.15, .1, 1.1); } lgS('spin'); }); } });

lgDef({ id: 'phases', ch: 7, th: 'moon', ic: 'disc', n: ['Lunar Phases', 'Mondphasen'],
  ds: ['The moon fills the box and <b>only its shadow is safe</b>: a round dark patch, always a short way from you. Step into the shadow; the next phase moves it.', 'Der Mond füllt die Box und <b>nur sein Schatten ist sicher</b>: ein runder dunkler Fleck, immer ein kurzes Stück von dir. Tritt in den Schatten; die nächste Phase verschiebt ihn.'],
  make(T, d, q) { const n = 5 + Math.round(q);
    T.every(0, n, 1.15, () => { let sx, sy, g = 0; const r = 22; do { const a = rand(0, TAU), dd = rand(r + 4, r + 18); sx = H.x + Math.cos(a) * dd; sy = H.y + Math.sin(a) * dd; } while ((sx < r * .6 || sx > 100 - r * .6 || sy < r * .6 || sy > 100 - r * .6) && g++ < 40);
      Z.lune(50, 50, 80, sx, sy, r, { th: 'moon', on: .3, snd: 'gong' }); }); } });

lgDef({ id: 'owl', ch: 7, th: 'moon', ic: 'beam', n: ["Owl's Gaze", 'Eulenblick'],
  ds: ['Two owl eyes in the corners <b>follow you</b> with a thin line of sight, then <b>lock</b> a moment before they burn. Move when the line stops following you.', 'Zwei Eulenaugen in den Ecken <b>folgen dir</b> mit einer dünnen Sichtlinie und <b>rasten</b> kurz vor dem Brennen <b>ein</b>. Beweg dich, wenn die Linie dir nicht mehr folgt.'],
  make(T, d, q) { const n = 8 + Math.round(q * 3), P0 = [{ x: 3, y: 3 }, { x: 97, y: 3 }, { x: 97, y: 97 }, { x: 3, y: 97 }];
    T.every(0, n, .48, (i) => { const p = P0[(i * 3 + (i >> 1)) % 4]; Z.beam(p.x, p.y, Math.atan2(H.y - p.y, H.x - p.x), 2.8, { th: 'moon', warn: lgW0() * 1.1, on: .25, track: .42 }); }); } });

lgDef({ id: 'wardens', ch: 7, th: 'moon', ic: 'body', look: 'moon', n: ['Moon Wardens', 'Mondwächter'],
  ds: ['Pale moons <b>bounce around the box</b>, off the walls, each along a path drawn before it moves. Three at once; read their bounces.', 'Blasse Monde <b>prallen durch die Box</b>, von den Wänden ab, jeder auf einem Weg, der vorher gezeichnet wird. Drei zugleich; lies ihre Abpraller.'],
  make(T, d, q) { const n = 4 + Math.round(q);
    T.every(0, n, .8, () => { const p = farPoint(35, 8), a = lgAim(p.x, p.y, .3) + rand(-.25, .25), sp = 52, dur = 2.3;
      Z.body(lgBounce(p.x, p.y, a, sp), 3.6, { th: 'moon', look: 'moon', on: dur, n: 3, lag: .05 }); }); } });

lgDef({ id: 'mirrorstep', ch: 7, th: 'moon', ic: 'disc', n: ['Mirror Step', 'Spiegelschritt'],
  ds: ['Silver strikes fall on <b>your reflection</b>: across the middle, then up and down, then both. Near the middle lines, your reflection is close to you.', 'Silberne Schläge fallen auf <b>dein Spiegelbild</b>: über die Mitte hinweg, dann oben und unten, dann beides. Nahe den Mittellinien ist dein Spiegelbild dir nah.'],
  make(T, d, q) { const n = 6 + Math.round(q * 2);
    T.every(0, n, .62, (i) => { const k = i % 3, pts = k === 0 ? [[100 - H.x, H.y]] : k === 1 ? [[H.x, 100 - H.y]] : [[100 - H.x, 100 - H.y], [100 - H.x, H.y], [H.x, 100 - H.y]];
      for (const [x, y] of pts) Z.disc(x, y, 12, { th: 'moon', on: .28, snd: 'shatter' }); }); } });

lgDef({ id: 'searchlights', ch: 7, th: 'moon', ic: 'body', look: 'wisp', n: ['Searchlights', 'Suchlichter'],
  ds: ['Two wide moon lights sweep the box along curving paths <b>through where you are and where you are going</b>. Their paths show first; step out of their way.', 'Zwei breite Mondlichter streichen auf geschwungenen Wegen <b>durch den Ort, an dem du bist, und den, zu dem du gehst</b>, über die Box. Ihre Wege zeigen sich zuerst; tritt aus dem Weg.'],
  make(T, d, q) { const n = 4 + Math.round(q);
    T.every(0, n, .9, () => { const A = edgePoint(6), P = lgLead(.6), Q = { x: lgC(H.x + rand(-10, 10), 8), y: lgC(H.y + rand(-10, 10), 8) }, E = { x: 100 - A.x + rand(-20, 20), y: 100 - A.y + rand(-20, 20) }, dur = 2.1;
      const path = (u) => { const k = clamp(u / dur, 0, 1), a = (1 - k) ** 3, b = 3 * (1 - k) ** 2 * k, c = 3 * (1 - k) * k * k, e = k ** 3; return { x: a * A.x + b * Q.x + c * P.x + e * E.x, y: a * A.y + b * Q.y + c * P.y + e * E.y }; };
      Z.body(path, 6.5, { th: 'moon', look: 'wisp', on: dur }); }); } });

lgDef({ id: 'wheel', ch: 7, th: 'moon', ic: 'beam', n: ['Tidal Wheel', 'Gezeitenrad'],
  ds: ['Three silver spokes turn about the middle. Their turn is shown first: <b>run round with them</b>, in the room between two spokes, and change when they reverse.', 'Drei silberne Speichen drehen sich um die Mitte. Ihre Drehung wird vorher gezeigt: <b>lauf mit ihnen im Kreis</b>, im Raum zwischen zwei Speichen, und wechsel, wenn sie umkehren.'],
  make(T, d, q) { T.every(0, 2, 2.8, (k) => { const a = Math.atan2(H.y - 50, H.x - 50) + Math.PI / 3, s = k ? -1 : 1, turn = 2.1;
    for (let j = 0; j < 3; j++) Z.sweep(50, 50, a + j * TAU / 3, a + j * TAU / 3 + s * turn, 3.2, 2.1, { th: 'moon', bang: false, snd: 'spin' }); }); } });

lgDef({ id: 'silverlattice', ch: 7, th: 'moon', ic: 'beam', n: ['Silver Lattice', 'Silbergitter'],
  ds: ['Three lines down and three across make a lattice; you must <b>stand inside a cell</b>. The next lattice is shifted half a cell, so the middle of your cell becomes a line.', 'Drei Linien senkrecht und drei waagrecht bilden ein Gitter; du musst <b>in einer Zelle stehen</b>. Das nächste Gitter ist um eine halbe Zelle verschoben, sodass die Mitte deiner Zelle zur Linie wird.'],
  make(T, d, q) { const n = 5 + Math.round(q);
    T.every(0, n, 1.0, () => { const cell = 25, ox = ((H.x % cell) + cell) % cell, oy = ((H.y % cell) + cell) % cell; // lines through your own position modulo a cell
      for (let k = -1; k < 5; k++) { const x = k * cell + ox, y = k * cell + oy; if (x > 2 && x < 98) Z.col(x, 3, { th: 'moon', on: .28, bang: false }); if (y > 2 && y < 98) Z.row(y, 3, { th: 'moon', on: .28, bang: false }); } }); } });

// ================================================================ chapter 8: rose
lgDef({ id: 'thornwhip', ch: 8, th: 'rose', ic: 'beam', n: ['Thorn Whip', 'Dornenpeitsche'],
  ds: ['A thorned whip lashes from <b>the middle of a wall</b>, a fast arc that holds you near its end. Leave the arc the short way; the next lash comes from the opposite wall.', 'Eine Dornenpeitsche schlägt aus <b>der Mitte einer Wand</b>, ein schneller Bogen, der dich nahe seinem Ende hat. Verlass den Bogen auf dem kurzen Weg; der nächste Hieb kommt von der gegenüberliegenden Wand.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2);
    T.every(0, n, 1.0, (i) => { const side = (i % 2) * 2 + (i >> 1) % 2, A = lgWall(side, rand(35, 65), 0), aMe = Math.atan2(H.y - A.y, H.x - A.x), dir = lgSgn(), sp = .7;
      Z.sweep(A.x, A.y, aMe - dir * sp * .82, aMe + dir * sp * .18, 3.4, .42, { th: 'rose', snd: 'crack' }); }); } });

lgDef({ id: 'petals', ch: 8, th: 'rose', ic: 'shot', sh: 'petal', n: ['Petal Storm', 'Blütensturm'],
  ds: ['A flower of five petal streams turns in the middle and <b>changes direction</b> every second. Stay in the room between two streams and turn when it turns.', 'Eine Blume aus fünf Blütenströmen dreht sich in der Mitte und <b>wechselt jede Sekunde die Richtung</b>. Bleib im Raum zwischen zwei Strömen und dreh mit, wenn sie dreht.'],
  make(T, d, q) { const w0 = lgW0(), iv = .17, N = Math.round((4.4 + q) / iv); Z.src(50, 50, { th: 'rose', r: 5, on: N * iv + .2 }); let a = rand(0, TAU), w = 1.6;
    T.every(w0, N, iv, (i) => { if (i && i % 7 === 0) w = -w; a += w * iv; for (let k = 0; k < 5; k++) { const aa = a + k * TAU / 5; S(50, 50, Math.cos(aa) * 22, Math.sin(aa) * 22, 1.2, { th: 'rose', sh: 'petal' }); } }); } });

lgDef({ id: 'riposte', ch: 8, th: 'rose', ic: 'beam', n: ['Riposte', 'Riposte'],
  ds: ['A thrust at you, then at once a <b>second thrust across it</b> through the same point, then a third on the slant. Do not stop where the first one missed you.', 'Ein Stoß auf dich, dann sofort ein <b>zweiter quer dazu</b> durch denselben Punkt, dann ein dritter schräg. Bleib nicht dort stehen, wo dich der erste verfehlt hat.'],
  make(T, d, q) { const w0 = lgW0(), n = 5 + Math.round(q);
    T.every(0, n, .95, () => { const P = lgLead(.25), a = rand(0, Math.PI);
      [0, Math.PI / 2, Math.PI / 4 * lgSgn()].forEach((da, k) => Z.beam(P.x, P.y, a + da, 3.4, { th: 'rose', warn: w0 + k * .3, on: .22, both: true, bang: false, snd: 'crack' })); }); } });

lgDef({ id: 'rosebed', ch: 8, th: 'rose', ic: 'disc', n: ['Rose Bed', 'Rosenbeet'],
  ds: ['Roses bloom across the floor in <b>a wave that rolls from one corner</b>, row after row. In every row one rose stays closed, and they make a path: walk the path as the wave comes.', 'Rosen blühen über den Boden in <b>einer Welle, die von einer Ecke heranrollt</b>, Reihe um Reihe. In jeder Reihe bleibt eine Rose geschlossen, und sie bilden einen Pfad: geh den Pfad, während die Welle kommt.'],
  make(T, d, q) { const w0 = lgW0(), N = 6, s = 100 / N;
    T.every(0, 3, 2.3, (w) => { const tr = w % 2 === 1, my = tr ? H.x : H.y, mx = tr ? H.y : H.x, fromTop = my > 50, me = clamp(Math.floor(mx / s), 0, N - 1); let hole = me;
      for (let r = 0; r < N; r++) { const row = fromTop ? r : N - 1 - r; if (r) hole = clamp(hole + lgPick([-1, 1]), 0, N - 1);
        for (let c = 0; c < N; c++) if (c !== hole) { const px = c * s + s / 2, py = row * s + s / 2; Z.disc(tr ? py : px, tr ? px : py, s * .62, { th: 'rose', warn: w0 + r * .26, on: .3, bang: false }); } } }); } });

lgDef({ id: 'chandelier', ch: 8, th: 'rose', ic: 'disc', n: ['Falling Chandelier', 'Stürzender Kronleuchter'],
  ds: ['A ring of candle flames crashes down <b>around you</b> with its heart on you, then the candles scatter: half fly in, half fly out. Leave between two flames.', 'Ein Ring aus Kerzenflammen kracht <b>um dich herum</b> herab, sein Herz auf dir, dann fliegen die Kerzen auseinander: die Hälfte nach innen, die Hälfte nach außen. Geh zwischen zwei Flammen hinaus.'],
  make(T, d, q) { T.every(0, 3, 1.7, (k) => { const cx = lgC(H.x, 15), cy = lgC(H.y, 15), off = rand(0, TAU);
    Z.disc(cx, cy, 8, { th: 'rose', on: .3 });
    for (let i = 0; i < 8; i++) { const a = off + i / 8 * TAU, x = cx + Math.cos(a) * 24, y = cy + Math.sin(a) * 24;
      Z.disc(x, y, 5.5, { th: 'gold', on: .25, bang: false, boom: () => { const s = i % 2 ? 1 : -1; S(x, y, Math.cos(a) * 20 * s, Math.sin(a) * 20 * s, 1.2, { th: 'gold', sh: 'drop' }); } }); } lgS('impact'); }); } });

lgDef({ id: 'partners', ch: 8, th: 'rose', ic: 'body', look: 'wisp', n: ['Partner Waltz', 'Partnerwalzer'],
  ds: ['Two dancers spin round each other as they <b>waltz across the box</b> toward you. The pair sweeps a wide band; step out of the band, not between them.', 'Zwei Tänzer drehen sich umeinander, während sie <b>quer durch die Box auf dich zu walzen</b>. Das Paar fegt ein breites Band; tritt aus dem Band, nicht zwischen sie.'],
  make(T, d, q) { const n = 4 + Math.round(q);
    T.every(0, n, 1.0, () => { const A = edgePoint(8), P = lgLead(.4), a = Math.atan2(P.y - A.y, P.x - A.x), c = lgCross(A.x, A.y, a, 10), dur = c.len / 40, w = lgSgn() * 4.2, ph = rand(0, TAU);
      for (const s of [0, Math.PI]) Z.body((u) => { const k = clamp(u / dur, 0, 1), mx = lerp(c.x0, c.x1, k), my = lerp(c.y0, c.y1, k); return { x: mx + Math.cos(ph + s + w * u) * 9, y: my + Math.sin(ph + s + w * u) * 9 }; }, 3, { th: 'rose', look: 'wisp', on: dur, n: 4, lag: .04, bang: s === 0 }); }); } });

lgDef({ id: 'curtain', ch: 8, th: 'rose', ic: 'band', n: ['Curtain Call', 'Vorhang'],
  ds: ['Red curtains sweep in from both sides and <b>leave a narrow stage</b>, close beside you but never on you. Be on the stage when they close; the stage moves each time.', 'Rote Vorhänge ziehen von beiden Seiten herein und <b>lassen eine schmale Bühne frei</b>, nah bei dir, aber nie auf dir. Sei auf der Bühne, wenn sie sich schließen; die Bühne wandert jedes Mal.'],
  make(T, d, q) { const n = 4 + Math.round(q);
    T.every(0, n, 1.2, (i) => { const vert = i % 2 === 1, me = vert ? H.y : H.x, half = 11; let c, g = 0; do c = lgC(me + lgSgn() * rand(14, 30), 14); while (Math.abs(c - me) < half + 3 && g++ < 20);
      const L = c - half, Rr = 100 - (c + half), dur = .5, o = { th: 'rose', on: dur + .55, snd: 'impact' };
      const mk = (x, y, w, h, dx, dy) => { const e = Z.band(x, y, w, h, o); e.trk = [dx, dy]; e.mv = (tt) => { const k = clamp((tt - e.warn) / dur, 0, 1); return { x: x + dx * k, y: y + dy * k }; }; };
      if (!vert) { mk(-L - 2, -2, L + 2, 104, L + 2, 0); mk(100, -2, Rr + 2, 104, -Rr - 2, 0); } else { mk(-2, -L - 2, 104, L + 2, 0, L + 2); mk(-2, 100, 104, Rr + 2, 0, -Rr - 2); } }); } });

lgDef({ id: 'confetti', ch: 8, th: 'rose', ic: 'shot', sh: 'star', n: ['Masque Confetti', 'Maskenkonfetti'],
  ds: ['Party sigils burst far from you into <b>two rings at once</b>, a slow one of petals and a fast one of stars. Pass the fast ring first, then thread the slow one.', 'Festsiegel platzen weit weg von dir in <b>zwei Ringe zugleich</b>, einen langsamen aus Blüten und einen schnellen aus Sternen. Lass zuerst den schnellen Ring vorbei, dann fädle dich durch den langsamen.'],
  make(T, d, q) { const n = 4 + Math.round(q);
    T.every(0, n, .7, () => { const p = farPoint(36, 12); Z.disc(p.x, p.y, 4, { th: 'rose', on: .15, boom: (e) => { const o = rand(0, TAU); S_ring(e.x, e.y, 7, 30, o, 1.1, { th: 'gold', sh: 'star' }); S_ring(e.x, e.y, 7, 13, o + Math.PI / 7, 1.2, { th: 'rose', sh: 'petal' }); lgS('burst'); } }); }); } });

lgDef({ id: 'vendetta', ch: 8, th: 'rose', ic: 'beam', n: ['Vendetta', 'Vendetta'],
  ds: ['Three blades are drawn on three walls and all <b>meet where you are going</b>. Leave the point they meet at, into one of the wedges between them.', 'Drei Klingen werden an drei Wänden gezogen und <b>treffen sich alle dort, wohin du gehst</b>. Verlass den Treffpunkt, hinein in einen der Keile zwischen ihnen.'],
  make(T, d, q) { const n = 6 + Math.round(q);
    T.every(0, n, .78, () => { const P = lgLead(.4), sides = [0, 1, 2, 3].sort(() => Math.random() - .5).slice(0, 3);
      for (const sd of sides) { const A = lgWall(sd, rand(15, 85), 0), a = Math.atan2(P.y - A.y, P.x - A.x); Z.beam(A.x, A.y, a, 3.2, { th: 'rose', on: .25 }); } }); } });

// ================================================================ chapter 9: silk
lgDef({ id: 'threadlattice', ch: 9, th: 'silk', ic: 'beam', n: ['Sliding Threads', 'Gleitende Fäden'],
  ds: ['Slanted threads stretch across the box and <b>slide sideways</b> while they burn. Stay between two of them and move with them; the next set leans the other way.', 'Schräge Fäden spannen sich durch die Box und <b>gleiten seitwärts</b>, während sie brennen. Bleib zwischen zweien und beweg dich mit ihnen; das nächste Bündel neigt sich andersherum.'],
  make(T, d, q) { const n = 3 + Math.round(q * .6);
    T.every(0, n, 2.3, (i) => { const skew = (i % 2 ? -1 : 1) * 30, gap = 19, off = rand(0, gap), v = lgSgn() * 9, on = 1.7;
      for (let x = -40 + off; x < 140; x += gap) { const e = Z.seg(x, -4, x + skew, 104, 2.6, { th: 'silk', on, bang: false, drift: [v, 0] }); e.mv = (tt) => { const k = Math.max(0, tt - e.warn) * v; return { x1: x + k, x2: x + skew + k }; }; } }); } });

lgDef({ id: 'needlework', ch: 9, th: 'silk', ic: 'body', look: 'needle', n: ['Needlework', 'Nadelarbeit'],
  ds: ['A great needle <b>stitches across the box in a zigzag</b>, dragging its burning thread behind it. The stitches are drawn first; the thread follows the needle exactly.', 'Eine große Nadel <b>näht im Zickzack durch die Box</b> und zieht ihren brennenden Faden hinter sich her. Die Stiche werden vorher gezeichnet; der Faden folgt der Nadel genau.'],
  make(T, d, q) { const n = 2 + Math.round(q);
    T.every(0, n, 2.2, (i) => { const horiz = i % 2 === 0, me = horiz ? H.y : H.x, pts = [], K = 5, amp = 20;
      for (let k = 0; k <= K; k++) { const s = -6 + 112 * k / K, o = lgC(me + (k % 2 ? amp : -amp) * (k ? 1 : .2), 4); pts.push(horiz ? { x: s, y: o } : { x: o, y: s }); }
      if (Math.random() < .5) pts.reverse(); const leg = .38, dur = leg * K;
      const path = (u) => { const k = clamp(u / leg, 0, K - 1e-6), j = Math.floor(k), f = k - j; return { x: lerp(pts[j].x, pts[j + 1].x, f), y: lerp(pts[j].y, pts[j + 1].y, f) }; };
      Z.body(path, 2, { th: 'silk', look: 'needle', on: dur + .7, n: 14, lag: .05 }); }); } });

lgDef({ id: 'shuttles', ch: 9, th: 'silk', ic: 'body', look: 'comet', n: ['Loom Shuttles', 'Webschiffchen'],
  ds: ['The box is a loom of six rows. Shuttles <b>race along the rows</b>, each row its own way and its own beat. Cross from row to row in the openings.', 'Die Box ist ein Webstuhl aus sechs Reihen. Schiffchen <b>rasen die Reihen entlang</b>, jede Reihe in ihre Richtung und in ihrem Takt. Wechsle in den Lücken von Reihe zu Reihe.'],
  make(T, d, q) { const lanes = [8.3, 25, 41.7, 58.3, 75, 91.7], per = [1.5, 1.25, 1.7, 1.35, 1.6, 1.3], dur = 1.4, end = 4.6 + q;
    lanes.forEach((y, k) => { const dir = k % 2 ? -1 : 1, x0 = dir > 0 ? -8 : 108, x1 = dir > 0 ? 108 : -8;
      for (let t = rand(0, per[k] * .8); t < end; t += per[k]) T.at(t, () => Z.body(lgLine(x0, y, x1, y, dur), 5.5, { th: 'silk', look: 'comet', on: dur, n: 3, lag: .05, snd: 'spin' })); }); } });

lgDef({ id: 'cocoon', ch: 9, th: 'silk', ic: 'band', n: ['Cocoon', 'Kokon'],
  ds: ['Silk closes in from <b>all four sides</b> and leaves one small square, close beside you. Be inside the square when the silk meets; the next square is somewhere else.', 'Seide schließt sich von <b>allen vier Seiten</b> und lässt ein kleines Quadrat frei, nah bei dir. Sei im Quadrat, wenn die Seide sich trifft; das nächste Quadrat ist woanders.'],
  make(T, d, q) { const n = 4 + Math.round(q * .6);
    T.every(0, n, 1.55, () => { const s = 26, cx = lgC(H.x + rand(-14, 14), s / 2 + 2), cy = lgC(H.y + rand(-14, 14), s / 2 + 2), L = cx - s / 2, Rr = cx + s / 2, Tt = cy - s / 2, B = cy + s / 2, dur = .6, o = { th: 'silk', on: dur + .5, snd: 'impact' };
      const mk = (x, y, w, h, dx, dy) => { const e = Z.band(x, y, w, h, o); e.trk = [dx, dy]; e.mv = (tt) => { const k = clamp((tt - e.warn) / dur, 0, 1); return { x: x + dx * k, y: y + dy * k }; }; };
      mk(-L - 2, -2, L + 2, 104, L + 2, 0); mk(100, -2, 102 - Rr, 104, -(102 - Rr), 0); mk(L, -Tt - 2, s, Tt + 2, 0, Tt + 2); mk(L, 100, s, 102 - B, 0, -(102 - B)); }); } });

lgDef({ id: 'dustveil', ch: 9, th: 'silk', ic: 'shot', sh: 'moth', n: ['Dust Veils', 'Staubschleier'],
  ds: ['Veils of dusty moths drift in from a side, a wall of wings with <b>two holes</b>. Veils come from the sides in turn; meet each hole as it reaches you.', 'Schleier aus staubigen Motten treiben von einer Seite herein, eine Flügelwand mit <b>zwei Löchern</b>. Die Schleier kommen abwechselnd von den Seiten; triff jedes Loch, wenn es dich erreicht.'],
  make(T, d, q) { const w0 = lgW0(), n = 4 + Math.round(q);
    T.at(0, () => { for (const [x, y] of [[4, 50], [96, 50], [50, 4], [50, 96]]) Z.src(x, y, { th: 'silk', r: 2.8, on: n * 1.05 }); });
    T.every(w0, n, 1.05, (i) => { const side = [3, 1, 0, 2][i % 4], h1 = randi(2, 8), h2 = h1 + randi(6, 9);
      for (let k = 0; k < 20; k++) { if (Math.abs(k - h1) <= 1 || Math.abs(k - h2) <= 1) continue; const u = 2.5 + k * 5, sp = 18;
        const P = side === 3 ? [-3, u, sp, 0] : side === 1 ? [103, u, -sp, 0] : side === 0 ? [u, -3, 0, sp] : [u, 103, 0, -sp]; S(P[0], P[1], P[2], P[3], 1.3, { th: 'silk', sh: 'moth' }); } }); } });

lgDef({ id: 'weave', ch: 9, th: 'silk', ic: 'band', n: ['Warp and Weft', 'Kette und Schuss'],
  ds: ['Every other column of the weave burns, then every other row, then the other columns, then the other rows. <b>Stand where a cool column crosses a cool row</b>, and step as the weave turns.', 'Jede zweite Spalte des Gewebes brennt, dann jede zweite Reihe, dann die anderen Spalten, dann die anderen Reihen. <b>Stell dich dorthin, wo eine kühle Spalte eine kühle Reihe kreuzt</b>, und tritt weiter, wenn das Gewebe wechselt.'],
  make(T, d, q) { const n = 6 + Math.round(q * 2), N = 8, s = 100 / N;
    T.every(0, n, .75, (i) => { const rows = i % 2 === 1, par = (i >> 1) % 2;
      for (let k = par; k < N; k += 2) { if (rows) Z.row(k * s + s / 2, s, { th: 'silk', on: .3, bang: false }); else Z.col(k * s + s / 2, s, { th: 'silk', on: .3, bang: false }); } }); } });

lgDef({ id: 'taut', ch: 9, th: 'silk', ic: 'beam', n: ['Taut Strings', 'Gespannte Saiten'],
  ds: ['Seven strings are strung across the box at once and <b>snap one by one</b>; each string’s glow fills up as its moment comes. Read the order, then dance between them.', 'Sieben Saiten werden zugleich durch die Box gespannt und <b>reißen eine nach der anderen</b>; das Glühen jeder Saite füllt sich, wenn ihr Moment kommt. Lies die Reihenfolge, dann tanz zwischen ihnen.'],
  make(T, d, q) { const w0 = lgW0(), rounds = 2;
    T.every(0, rounds, 2.6, () => { const ord = [0, 1, 2, 3, 4, 5, 6].sort(() => Math.random() - .5);
      ord.forEach((k, j) => { const a = rand(0, Math.PI), P = { x: lgC(H.x + rand(-30, 30), 10), y: lgC(H.y + rand(-30, 30), 10) }; if (j === 0) { P.x = H.x; P.y = H.y; }
        Z.beam(P.x, P.y, a, 2.6, { th: 'silk', warn: w0 + j * .22, on: .22, both: true, bang: false, snd: 'crack' }); }); }); } });

lgDef({ id: 'hoop', ch: 9, th: 'silk', ic: 'ring', n: ['Embroidery Hoop', 'Stickrahmen'],
  ds: ['A burning hoop stands around the middle with <b>two openings</b>. Shots fly out from its centre and in from the walls by turns: be outside for the first, inside for the second.', 'Ein brennender Reif steht um die Mitte, mit <b>zwei Öffnungen</b>. Schüsse fliegen abwechselnd aus seiner Mitte hinaus und von den Wänden herein: sei für die einen draußen, für die anderen drinnen.'],
  make(T, d, q) { const w0 = lgW0(), on = 4.6, g = rand(0, TAU);
    T.at(0, () => { Z.ring(50, 50, 30, 30, 3, { th: 'silk', on, gaps: [[g, .7], [g + Math.PI, .7]], snd: 'gong' }); Z.src(50, 50, { th: 'silk', r: 3.5, on }); });
    T.every(w0 + .4, 4, 1.05, (i) => { if (i % 2 === 0) S_ring(50, 50, 14, 20, rand(0, TAU), 1.1, { th: 'silk', sh: 'orb', lgb: (b) => { if (Math.hypot(b.x - 50, b.y - 50) > 28.5) b.x = -80; } });
      else { const N = 16; for (let k = 0; k < N; k++) { const a = k / N * TAU + rand(-.05, .05), x = 50 + Math.cos(a) * 72, y = 50 + Math.sin(a) * 72; S(x, y, -Math.cos(a) * 24, -Math.sin(a) * 24, 1.1, { th: 'gold', sh: 'needle', lgb: (b) => { if (Math.hypot(b.x - 50, b.y - 50) < 33) b.x = -80; } }); } } }); } });

lgDef({ id: 'shears', ch: 9, th: 'silk', ic: 'beam', n: ['Tailor’s Shears', 'Schneiderschere'],
  ds: ['Two blades of a pair of shears cross over you and <b>close</b>, sweeping toward each other on both sides. Get out of the narrowing X, along its open end.', 'Zwei Klingen einer Schere kreuzen sich über dir und <b>schließen sich</b>, sie fegen auf beiden Seiten aufeinander zu. Raus aus dem schmaler werdenden X, an seinem offenen Ende entlang.'],
  make(T, d, q) { const n = 4 + Math.round(q);
    T.every(0, n, 1.1, () => { const a = rand(0, TAU), px = lgC(H.x - Math.cos(a) * 30, 0), py = lgC(H.y - Math.sin(a) * 30, 0), aim = Math.atan2(H.y - py, H.x - px), sp = .62;
      Z.sweep(px, py, aim - sp, aim - .06, 3, .55, { th: 'silk', snd: 'crack' }); Z.sweep(px, py, aim + sp, aim + .06, 3, .55, { th: 'silk', bang: false }); }); } });

// ================================================================ chapter 10: ink
lgDef({ id: 'errata', ch: 10, th: 'ink', ic: 'band', n: ['Errata', 'Errata'],
  ds: ['Lines of the page are <b>struck out</b> in quick order, rows and columns, two at a time, always one through you. The red ink dries fast; step over a struck line once it fades.', 'Zeilen der Seite werden in rascher Folge <b>durchgestrichen</b>, Reihen und Spalten, je zwei auf einmal, immer eine durch dich. Die rote Tinte trocknet schnell; tritt über eine gestrichene Zeile, sobald sie verblasst.'],
  make(T, d, q) { const n = 9 + Math.round(q * 3);
    T.every(0, n, .42, (i) => { const rowMe = i % 2 === 0; if (rowMe) Z.row(H.y, 7, { th: 'ink', on: .25 }); else Z.col(H.x, 7, { th: 'ink', on: .25 });
      const o = lgC((rowMe ? H.x : H.y) + lgSgn() * rand(18, 40), 6); if (rowMe) Z.col(o, 7, { th: 'ink', on: .25, bang: false }); else Z.row(o, 7, { th: 'ink', on: .25, bang: false }); }); } });

lgDef({ id: 'inkwell', ch: 10, th: 'ink', ic: 'ring', n: ['Spilled Inkwell', 'Verschüttetes Tintenfass'],
  ds: ['Ink splashes down where you are going and <b>spreads in a ring</b> with one dry gap. Splash after splash: get clear of each splash, then through its ring.', 'Tinte klatscht dorthin, wohin du läufst, und <b>breitet sich zu einem Ring aus</b> mit einer trockenen Lücke. Klecks um Klecks: geh aus jedem Klecks heraus, dann durch seinen Ring.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2);
    T.every(0, n, .85, () => { const P = lgLead(.3); Z.disc(P.x, P.y, 7, { th: 'ink', on: .2, snd: 'squish', boom: (e) => Z.ring(e.x, e.y, 7, 70, 2.8, { th: 'ink', warn: lgW0(), on: 1.4, gaps: [[Math.atan2(50 - e.y, 50 - e.x) + rand(-.8, .8), 1.0]] }) }); }); } });

lgDef({ id: 'quill', ch: 10, th: 'ink', ic: 'body', look: 'quill', n: ['Quill Strokes', 'Federstriche'],
  ds: ['A quill writes across the box in <b>three fast strokes</b>, and its wet line stays hot for a moment behind it. Each stroke turns toward you; never cross the wet ink.', 'Eine Feder schreibt in <b>drei schnellen Strichen</b> durch die Box, und ihre nasse Linie bleibt kurz heiß hinter ihr. Jeder Strich biegt zu dir hin; kreuz nie die nasse Tinte.'],
  make(T, d, q) { const n = 3 + Math.round(q);
    T.every(0, n, 1.4, () => { const A = edgePoint(-2), P1 = lgLead(.4), B = { x: lgC(P1.x + rand(-30, 30), 6), y: lgC(P1.y + rand(-30, 30), 6) }, C = { x: lgC(100 - A.x + rand(-20, 20), 4), y: lgC(100 - A.y + rand(-20, 20), 4) };
      const pts = [{ x: A.x, y: A.y }, P1, B, C], legs = [], sp = 85; let tot = 0; for (let k = 0; k < 3; k++) { const L = Math.hypot(pts[k + 1].x - pts[k].x, pts[k + 1].y - pts[k].y) / sp; legs.push(L); tot += L; }
      const path = (u) => { let k = 0, t = clamp(u, 0, tot); while (k < 2 && t > legs[k]) { t -= legs[k]; k++; } const f = clamp(t / legs[k], 0, 1); return { x: lerp(pts[k].x, pts[k + 1].x, f), y: lerp(pts[k].y, pts[k + 1].y, f) }; };
      Z.body(path, 1.8, { th: 'ink', look: 'quill', on: tot + .7, n: 20, lag: .035 }); }); } });

lgDef({ id: 'seal', ch: 10, th: 'ink', ic: 'disc', n: ['Wax Seal', 'Wachssiegel'],
  ds: ['A great seal stamps down <b>where you are going</b>; <b>eight drops of wax</b> gather on its rim and then fly out along its eight marks. Get out from under it, and off the lines of the marks.', 'Ein großes Siegel stempelt <b>dorthin, wohin du läufst</b>; <b>acht Wachstropfen</b> sammeln sich an seinem Rand und fliegen dann entlang seiner acht Zeichen hinaus. Raus unter ihm, und weg von den Linien der Zeichen.'],
  make(T, d, q) { const n = 4 + Math.round(q);
    T.every(0, n, 1.0, () => { const P = lgLead(.35), x = lgC(P.x, 10), y = lgC(P.y, 10), off = rand(0, TAU); Z.disc(x, y, 12, { th: 'ink', on: .25, snd: 'impact', spokes: [0, 1, 2, 3, 4, 5, 6, 7].map((k) => off + k / 8 * TAU), boom: () => { for (let k = 0; k < 8; k++) { const a = off + k / 8 * TAU, b = S(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 0, 0, 1.2, { th: 'ink', sh: 'drop' }); b.fa = a; b.lgb = B_.stopAim(0, .4, 26); } } }); }); } });

lgDef({ id: 'rubric', ch: 10, th: 'ink', ic: 'beam', n: ['Rubric', 'Rubrik'],
  ds: ['A red hand writes <b>one giant letter</b> over the whole page, stroke by stroke, each stroke in a new place. The first strokes cross you; the last ones close the gaps.', 'Eine rote Hand schreibt <b>einen riesigen Buchstaben</b> über die ganze Seite, Strich um Strich, jeder Strich an neuer Stelle. Die ersten Striche kreuzen dich; die letzten schließen die Lücken.'],
  make(T, d, q) { const w0 = lgW0(), L = { A: [[10, 95, 50, 5], [50, 5, 90, 95], [25, 60, 75, 60]], E: [[15, 5, 15, 95], [15, 5, 85, 5], [15, 50, 70, 50], [15, 95, 85, 95]], N: [[12, 95, 12, 5], [12, 5, 88, 95], [88, 95, 88, 5]], X: [[8, 8, 92, 92], [92, 8, 8, 92], [50, 5, 50, 95]], Z: [[10, 8, 90, 8], [90, 8, 10, 92], [10, 92, 90, 92]], M: [[10, 95, 10, 5], [10, 5, 50, 60], [50, 60, 90, 5], [90, 5, 90, 95]] };
    T.every(0, 2, 2.8, () => { const segs = L[lgPick(Object.keys(L))].slice().sort((a, b) => segPointDist(a[0], a[1], a[2], a[3], H.x, H.y) - segPointDist(b[0], b[1], b[2], b[3], H.x, H.y));
      segs.forEach((s, k) => Z.seg(s[0], s[1], s[2], s[3], 5.5, { th: 'ink', warn: w0 + k * .4, on: .35, snd: 'crack' })); }); } });

lgDef({ id: 'binding', ch: 10, th: 'ink', ic: 'band', n: ['Bookbinding', 'Buchbinderei'],
  ds: ['The book <b>closes on you</b>: both covers fold in from the sides to a narrow spine, close beside you. Stand on the spine. Then the book opens and closes again, across.', 'Das Buch <b>schließt sich um dich</b>: beide Deckel klappen von den Seiten zu einem schmalen Rücken, nah bei dir. Stell dich auf den Rücken. Dann öffnet sich das Buch und schließt sich erneut, quer.'],
  make(T, d, q) { const n = 4 + Math.round(q);
    T.every(0, n, 1.25, (i) => { const vert = i % 2 === 1, me = vert ? H.y : H.x, half = 7; let c, g = 0; do c = lgC(me + lgSgn() * rand(10, 24), 12); while (Math.abs(c - me) < half + 2 && g++ < 20);
      const L = c - half, Rr = 100 - (c + half), dur = .45, o = { th: 'ink', on: dur + .4, snd: 'impact' };
      const mk = (x, y, w, h, dx, dy) => { const e = Z.band(x, y, w, h, o); e.trk = [dx, dy]; e.mv = (tt) => { const k = clamp((tt - e.warn) / dur, 0, 1); return { x: x + dx * k, y: y + dy * k }; }; };
      if (!vert) { mk(-L - 2, -2, L + 2, 104, L + 2, 0); mk(100, -2, Rr + 2, 104, -Rr - 2, 0); } else { mk(-2, -L - 2, 104, L + 2, 0, L + 2); mk(-2, 100, 104, Rr + 2, 0, -Rr - 2); } }); } });

lgDef({ id: 'palimpsest', ch: 10, th: 'ink', ic: 'disc', n: ['Palimpsest', 'Palimpsest'],
  ds: ['Six blots fall on you one after another; then the page is written over: <b>the same blots return mirrored</b>, in the reverse order. Remember the first six.', 'Sechs Kleckse fallen nacheinander auf dich; dann wird die Seite überschrieben: <b>dieselben Kleckse kehren gespiegelt zurück</b>, in umgekehrter Reihenfolge. Merk dir die ersten sechs.'],
  make(T, d, q) { const pts = [];
    T.every(0, 6, .45, () => { const P = lgLead(.2); pts.push(P); Z.disc(P.x, P.y, 9, { th: 'ink', on: .28 }); });
    T.every(6 * .45 + .5, 6, .4, (k) => { const P = pts[5 - k]; if (P) Z.disc(100 - P.x, 100 - P.y, 11, { th: 'ink', on: .28, snd: 'squish' }); }); } });

lgDef({ id: 'lastrite', ch: 10, th: 'ink', ic: 'ring', n: ['Last Rite', 'Letzte Ölung'],
  ds: ['Everything at once, in order: <b>a ring from your feet</b>, then <b>blades from the walls</b> at where you are going, then <b>a spiral of ink</b> from the middle. Each part leaves you the way out of the next.', 'Alles auf einmal, der Reihe nach: <b>ein Ring von deinen Füßen</b>, dann <b>Klingen von den Wänden</b> auf den Ort, zu dem du gehst, dann <b>eine Tintenspirale</b> aus der Mitte. Jeder Teil lässt dir den Ausweg aus dem nächsten.'],
  make(T, d, q) { const w0 = lgW0();
    T.every(0, 2, 2.9, () => { const x = H.x, y = H.y; Z.ring(x, y, 2, 150, 3, { th: 'ink', on: 2, gaps: [[Math.atan2(50 - y, 50 - x) + rand(-.5, .5), 1.0]] }); });
    T.every(.9, 2, 2.9, () => { for (let k = 0; k < 3; k++) T2(k); });
    function T2(k) { const P = lgLead(.5), A = lgWall(randi(0, 3), rand(15, 85), 0); Z.beam(A.x, A.y, Math.atan2(P.y - A.y, P.x - A.x), 3, { th: 'ink', warn: w0 + k * .25, on: .22 }); }
    T.at(.2, () => Z.src(50, 50, { th: 'ink', r: 4.5, on: 5.8 }));
    let a = rand(0, TAU); T.every(w0 + .4, 26, .2, () => { a += .41; for (const aa of [a, a + Math.PI]) S(50, 50, Math.cos(aa) * 19, Math.sin(aa) * 19, 1.15, { th: 'ink', sh: 'drop' }); }); } });

lgDef({ id: 'finis', ch: 10, th: 'ink', ic: 'band', n: ['Finis', 'Finis'],
  ds: ['The last page: all four margins <b>close in to a square around you</b>, then the square <b>bursts outward</b> as a ring with four gaps. Hold the square, then leave by a gap.', 'Die letzte Seite: alle vier Ränder <b>schließen sich zu einem Quadrat um dich</b>, dann <b>birst das Quadrat</b> als Ring mit vier Lücken nach außen. Halte das Quadrat, dann geh durch eine Lücke.'],
  make(T, d, q) { const n = 2 + Math.round(q);
    T.every(0, n, 2.6, () => { const s = 30, cx = lgC(H.x, s / 2 + 3), cy = lgC(H.y, s / 2 + 3), L = cx - s / 2, Rr = cx + s / 2, Tt = cy - s / 2, B = cy + s / 2, dur = .7, o = { th: 'ink', on: dur + .35 };
      const mk = (x, y, w, h, dx, dy, extra) => { const e = Z.band(x, y, w, h, Object.assign({}, o, extra)); e.trk = [dx, dy]; e.mv = (tt) => { const k = clamp((tt - e.warn) / dur, 0, 1); return { x: x + dx * k, y: y + dy * k }; }; };
      mk(-L - 2, -2, L + 2, 104, L + 2, 0, { boom: () => {} }); mk(100, -2, 102 - Rr, 104, -(102 - Rr), 0); mk(L, -Tt - 2, s, Tt + 2, 0, Tt + 2); mk(L, 100, s, 102 - B, 0, -(102 - B));
      const g0 = rand(0, Math.PI / 2); Z.ring(cx, cy, 4, 120, 3, { th: 'ink', warn: lgW0() + dur + .5, on: 1.8, gaps: [0, 1, 2, 3].map((k) => [g0 + k * Math.PI / 2, .75]) }); }); } });

// every foe learns its chapter's attacks (legion.js)
lgAssign();
