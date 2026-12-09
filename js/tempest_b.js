'use strict';
// =====================================================================
// SILENT SOULS v78 - tempest, part two: the new attacks of chapters 4-6 (engine in tempest.js).
// =====================================================================

// ================================================================ chapter 4: the Violet Wake (verd and void)
tpDef({ id: 'lilypads', ch: 4, th: 'verd', ic: 'disc', n: ['Lily Pads', 'Seerosenblätter'],
  ds: ['The marsh floods and only a <b>ring of lily pads turning on the water</b> is safe. The pad you stand on blinks and sinks: step along the ring to the next.', 'Der Sumpf flutet, und nur ein <b>Ring aus Seerosenblättern, der sich auf dem Wasser dreht</b>, ist sicher. Das Blatt, auf dem du stehst, blinkt und versinkt: geh den Ring entlang zum nächsten.'],
  make(T, d, q) { const w = twarn(1.3), on = 5.4 + q * .6, N = 9, Rr = 29, pr = 10.5, wv = lgSgn() * (.3 + q * .12), a0 = rand(0, TAU), per = .78 - q * .1, life = Array.from({ length: N }, () => []);
    const angAt = (tt) => a0 + wv * Math.max(0, tt - w), busy = (j, s) => life[(j % N + N) % N].some((s2) => s2 - 1.1 < s + 2.2 && s - 1.1 < s2 + 2.2);
    Z.inv((tt) => { const out = [], ang = angAt(tt);
      for (let k = 0; k < N; k++) { let pre = false, die = 0, gone = false;
        for (const s of life[k]) { if (tt >= s - 1.1 && tt < s) die = (tt - (s - 1.1)) / 1.1; else if (tt >= s && tt < s + 1.4) gone = true; else if (tt >= s + 1.4 && tt < s + 2.2) pre = true; }
        if (!gone) { const a = ang + k / N * TAU; out.push({ k: 'disc', x: 50 + Math.cos(a) * Rr, y: 50 + Math.sin(a) * Rr, r: pr, die, pre }); } }
      return out; }, { th: 'verd', warn: w, on, snd: 'burst' });
    // the pad nearest the Soul sinks, unless that would cut a pad off from the others (no two pads down within two of each other)
    T.every(w + .2, Math.floor((on - 1.6) / per), per, (i) => { const s = w + .2 + i * per + 1.1, ang = angAt(s), order = [];
      for (let k = 0; k < N; k++) { const a = ang + k / N * TAU; order.push([Math.hypot(50 + Math.cos(a) * Rr - H.x, 50 + Math.sin(a) * Rr - H.y), k]); }
      order.sort((x, y) => x[0] - y[0]);
      for (const [, k] of order) { if ([-2, -1, 0, 1, 2].some((o) => busy(k + o, s))) continue; life[k].push(s); break; } });
    T.hold(w + on + .3); } });

tpDef({ id: 'frogtongue', ch: 4, th: 'verd', ic: 'beam', n: ['Frog Tongues', 'Froschzungen'],
  ds: ['Marsh frogs squat at the walls and <b>lash their tongues at where you are going</b>; each tongue reaches just past you. Step back out of reach, or aside.', 'Sumpffrösche hocken an den Wänden und <b>schnellen ihre Zungen dorthin, wohin du gehst</b>; jede Zunge reicht knapp über dich hinaus. Tritt aus ihrer Reichweite zurück oder zur Seite.'],
  make(T, d, q) { const n = 7 + Math.round(q * 3), dt = .48 - q * .06;
    T.every(0, n, dt, () => { const P = lgLead(.5); let p, g = 0; do { p = lgWall(randi(0, 3), rand(8, 92), 1); } while (Math.hypot(p.x - P.x, p.y - P.y) < 28 && ++g < 20);
      const a = Math.atan2(P.y - p.y, P.x - p.x), L = Math.hypot(P.x - p.x, P.y - p.y) + 9; Z.poly([[p.x, p.y], [p.x + Math.cos(a) * L, p.y + Math.sin(a) * L]], 3.2, { th: 'verd', on: .3, run: .13, snd: 'zap' }); });
    T.hold(n * dt + twarn(1) + .6); } });

tpDef({ id: 'fireflies', ch: 4, th: 'verd', ic: 'shot', sh: 'spark', n: ['Fireflies', 'Glühwürmchen'],
  ds: ['Clouds of fireflies drift out and <b>slowly follow you</b>, unable to turn sharply. Lead them on wide curves, then cut back past them.', 'Wolken von Glühwürmchen schweben heraus und <b>folgen dir langsam</b>, ohne scharf wenden zu können. Führ sie in weiten Bögen und schneide dann an ihnen vorbei zurück.'],
  make(T, d, q) { const w0 = lgW0(), p = tpFar(40, 14), n = 3 + Math.round(q), life = 4.2;
    Z.src(p.x, p.y, { th: 'verd', on: n * .9 + .2 });
    T.every(w0, n, .9, () => { const a = lgAim(p.x, p.y); for (let k = 0; k < 4; k++) { const aa = a + (k - 1.5) * .5; S(p.x, p.y, Math.cos(aa) * 17, Math.sin(aa) * 17, 1.3, { th: 'verd', sh: 'spark', lgb: B_.all(B_.home(1.25 + q * .3, life - .6), B_.ttl(life)) }); } lgS('chirp'); });
    T.hold(w0 + n * .9 + life + .2); } });

tpDef({ id: 'marshslug', ch: 4, th: 'verd', ic: 'body', look: 'serpent', n: ['Marsh Slug', 'Sumpfschnecke'],
  ds: ['A great slug <b>crawls along your own path</b>, a second behind you, and spits at where you are going. Never stop, and never double back over your trail.', 'Eine große Schnecke <b>kriecht deinen eigenen Weg entlang</b>, eine Sekunde hinter dir, und spuckt dorthin, wohin du gehst. Bleib nie stehen und kehr nie über deine Spur zurück.'],
  make(T, d, q) { const dur = 5.2 + q, delay = 1.05 - q * .2, w = twarn(1);
    Z.chaser(delay, dur, 4.2, { th: 'verd', look: 'serpent', n: 5, lag: .07 });
    T.every(w + .6, Math.floor(dur / .7), .7, () => { const P = lgLead(.6); Z.disc(P.x, P.y, 5.5, { th: 'verd', on: .3, snd: 'impact' }); });
    T.hold(w + dur + .3); } });

tpDef({ id: 'mosquitoes', ch: 4, th: 'verd', ic: 'body', look: 'needle', n: ['Mosquito Swarm', 'Mückenschwarm'],
  ds: ['Mosquitoes dart across the marsh <b>one after another, each on a thin line through where you are</b>. Several lines show at once: read them in the order they came.', 'Mücken schießen <b>eine nach der anderen über den Sumpf, jede auf einer dünnen Linie durch deinen Platz</b>. Mehrere Linien zeigen sich gleichzeitig: lies sie in der Reihenfolge, in der sie kamen.'],
  make(T, d, q) { const n = 10 + Math.round(q * 4), dt = .34, dur = .42;
    T.every(0, n, dt, () => { const P = lgLead(.35), c = lgCross(P.x, P.y, rand(0, TAU), 6);
      Z.body((u) => { const k = clamp(u / dur, 0, 1); return { x: lerp(c.x0, c.x1, k), y: lerp(c.y0, c.y1, k) }; }, 2, { th: 'verd', look: 'needle', on: dur, snd: 'none' }); lgS('chirp'); });
    T.hold(n * dt + twarn(1) + dur + .3); } });

tpDef({ id: 'rotbloom', ch: 4, th: 'verd', ic: 'ring', n: ['Rot Bloom', 'Fäulnisblüte'],
  ds: ['Rotten flowers open beside you: <b>five petals strike, then the five between them</b>. Stand between the first petals, then step into where they were.', 'Faule Blumen öffnen sich neben dir: <b>fünf Blütenblätter schlagen zu, dann die fünf dazwischen</b>. Stell dich zwischen die ersten Blätter und tritt dann dorthin, wo sie waren.'],
  make(T, d, q) { const n = 3 + Math.round(q * 1.5), sp = TAU / 10;
    T.every(0, n, 1.25, () => { const P = lgLead(.4), a = rand(0, TAU), cx = lgC(P.x + Math.cos(a) * 9, 8), cy = lgC(P.y + Math.sin(a) * 9, 8), a0 = Math.atan2(P.y - cy, P.x - cx), L = 30 + q * 5;
      for (let k = 0; k < 10; k++) Z.wedge(cx, cy, a0 + k * sp, sp * .98, L, { th: 'verd', warn: twarn(1) + (k % 2) * .55, on: .32, snd: k > 1 ? 'none' : 'crack' }); });
    T.hold(n * 1.25 + twarn(1) + 1.2); } });

tpDef({ id: 'hornets', ch: 4, th: 'verd', ic: 'shot', sh: 'needle', n: ['Hornets\' Nest', 'Hornissennest'],
  ds: ['A nest sends hornets at you in fans, <b>each one zigzagging hard</b> as it flies. Step out to the side of a fan rather than between its hornets.', 'Ein Nest schickt Hornissen fächerweise auf dich los, <b>jede fliegt einen harten Zickzack</b>. Tritt seitlich aus einem Fächer heraus, statt zwischen die Hornissen.'],
  make(T, d, q) { const w0 = lgW0(), p = tpFar(42, 12), n = 5 + Math.round(q * 2), sp = 26 + q * 5;
    Z.src(p.x, p.y, { th: 'verd', on: n * .7 + .2 });
    T.every(w0, n, .7, (i) => { S_fan(p.x, p.y, lgAim(p.x, p.y, .2), 5, .9, sp, 1.25, { th: 'verd', sh: 'needle', lgb: B_.snake(.75, 9, i % 2 ? Math.PI / 2 : -Math.PI / 2) }); lgS('chirp'); }); // a quarter-turn phase keeps the zigzag centred on the aim
    T.hold(w0 + n * .7 + 3.4); } });

tpDef({ id: 'vinewalls', ch: 4, th: 'verd', ic: 'beam', n: ['Creeping Vines', 'Kriechende Ranken'],
  ds: ['Thorned vines creep across the marsh through where you are, <b>each leaving one gap</b>, and <b>they stay</b> a while, so the marsh turns into a maze. Step off each vine and use the gaps to cross.', 'Dornige Ranken kriechen durch deinen Platz quer über den Sumpf, <b>jede mit einer Lücke</b>, und <b>sie bleiben</b> eine Weile, sodass der Sumpf zum Irrgarten wird. Tritt von jeder Ranke herunter und nutze die Lücken zum Durchqueren.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2), stay = 2.6 + q * .4;
    T.every(0, n, .85, (i) => { const P = lgLead(.4), hor = i % 2 === 0, u = hor ? P.y : P.x, g0 = (hor ? P.x : P.y) + lgSgn() * rand(14, 26), gw = 15, A = [], B = [];
      for (let s = -4; s <= 104; s += 6) { const off = Math.sin(s * .21 + i) * 3, pt = hor ? [s, lgC(u + off, 4)] : [lgC(u + off, 4), s]; if (s < g0 - gw / 2) A.push(pt); else if (s > g0 + gw / 2) B.push(pt); }
      if (A.length > 1) Z.poly(A, 2.8, { th: 'verd', on: stay, run: .55, snd: 'crack' }); if (B.length > 1) Z.poly(B.reverse(), 2.8, { th: 'verd', on: stay, run: .55, snd: 'none' }); });
    T.hold(n * .85 + twarn(1) + stay + .2); } });

tpDef({ id: 'fairyring', ch: 4, th: 'verd', ic: 'ring', n: ['Fairy Ring', 'Hexenring'],
  ds: ['Toadstools spring up in a ring around you and burst <b>one after another round the circle</b>, closing it, each puffing spores to the middle. Get out through the open part before the ring closes.', 'Giftpilze sprießen in einem Ring um dich und platzen <b>einer nach dem anderen rund um den Kreis</b>, der sich so schließt, und jeder pustet Sporen zur Mitte. Raus durch den offenen Teil, bevor sich der Ring schließt.'],
  make(T, d, q) { const reps = 2 + Math.round(q * .6), per = 3.0;
    for (let r = 0; r < reps; r++) T.at(r * per, () => { const cx = lgC(H.x, 22), cy = lgC(H.y, 22), N = 10, Rr = 21, a0 = rand(0, TAU), dir = lgSgn(), dt = .13 - q * .02;
      for (let k = 0; k < N; k++) { const a = a0 + dir * k / N * TAU, x = cx + Math.cos(a) * Rr, y = cy + Math.sin(a) * Rr;
        Z.disc(x, y, 5.2, { th: 'verd', warn: twarn(1) + k * dt, on: 1.3 - k * dt, bang: false, snd: k % 3 ? 'none' : 'impact', boom: () => S_fan(x, y, a + Math.PI, 3, .5, 18 + q * 4, 1.1, { th: 'verd', sh: 'seed', lgb: B_.ttl(2.6) }) }); } });
    T.hold(reps * per + 2.2); } });

tpDef({ id: 'mantis', ch: 4, th: 'verd', ic: 'beam', n: ['Mantis Scythes', 'Gottesanbeterin'],
  ds: ['A mantis rears up beside you and <b>swings both scythes in toward each other</b>; their reach is drawn first. Get out of reach, or round behind the mantis.', 'Eine Gottesanbeterin richtet sich neben dir auf und <b>schwingt beide Sensen aufeinander zu</b>; ihre Reichweite ist vorgezeichnet. Geh aus der Reichweite oder um sie herum hinter sie.'],
  make(T, d, q) { const n = 4 + Math.round(q * 2), on = .68;
    T.every(0, n, 1.26, () => { const P = lgLead(.45), a = rand(0, TAU), mx = lgC(P.x + Math.cos(a) * 14, 6), my = lgC(P.y + Math.sin(a) * 14, 6), ap = Math.atan2(P.y - my, P.x - mx), L = 23 + q * 2;
      Z.wsweep(mx, my, ap - 1.3, ap - .02, .17, L, { th: 'verd', on, sweep: .55, snd: 'zap' }); Z.wsweep(mx, my, ap + 1.3, ap + .02, .17, L, { th: 'verd', on, sweep: .55, snd: 'none' }); }); // the scythes snap shut and hold
    T.hold(n * 1.26 + twarn(1) + on + .3); } });

tpDef({ id: 'mossbridge', ch: 4, th: 'verd', ic: 'band', n: ['Turning Bridge', 'Drehende Brücke'],
  ds: ['The marsh floods and only a <b>mossy bridge turning round its middle</b> stays dry. Stay on it as it turns; near the ends it moves fastest.', 'Der Sumpf flutet, und nur eine <b>moosige Brücke, die sich um ihre Mitte dreht</b>, bleibt trocken. Bleib auf ihr, während sie sich dreht; an den Enden bewegt sie sich am schnellsten.'],
  make(T, d, q) { const w = twarn(1.3), on = 4.8 + q * .6, cx = 50 + rand(-8, 8), cy = 50 + rand(-8, 8), a0 = Math.atan2(H.y - cy, H.x - cx), wv = lgSgn() * (.55 + q * .2), N = 11, sp = 7.5, r = 5.6;
    Z.inv((tt) => { const u = Math.max(0, tt - w), a = a0 + wv * u + .35 * Math.sign(wv) * (1 - Math.cos(u * 1.3)), out = []; for (let k = -(N - 1) / 2; k <= (N - 1) / 2; k++) out.push({ k: 'disc', x: cx + Math.cos(a) * k * sp, y: cy + Math.sin(a) * k * sp, r }); return out; }, { th: 'verd', warn: w, on, snd: 'burst' });
    T.hold(w + on + .3); } });

tpDef({ id: 'scarabs', ch: 4, th: 'verd', ic: 'body', look: 'mine', n: ['Scarab Charge', 'Skarabäensturm'],
  ds: ['Scarabs charge in from the walls through where you are going, <b>glance off the far wall and charge on</b>. Each run, bounce and all, is drawn first.', 'Skarabäen stürmen von den Wänden durch deinen Weg herein, <b>prallen von der gegenüberliegenden Wand ab und stürmen weiter</b>. Jeder Lauf ist samt Abprall vorgezeichnet.'],
  make(T, d, q) { const n = 4 + Math.round(q * 2), sp = 95 + q * 25;
    T.every(0, n, .8, () => { const P = lgLead(.6); let A, g = 0; do { A = lgWall(randi(0, 3), rand(10, 90), 0); } while (Math.hypot(A.x - P.x, A.y - P.y) < 30 && ++g < 20);
      const path = tpAlong(tpReflect(A.x, A.y, Math.atan2(P.y - A.y, P.x - A.x), 1), sp);
      Z.body(path, 3.8, { th: 'verd', look: 'mine', on: path.dur, n: 3, lag: .04, snd: 'impact' }); });
    T.hold(n * .8 + twarn(1) + 2.2); } });

tpDef({ id: 'dragonflies', ch: 4, th: 'verd', ic: 'shot', sh: 'needle', n: ['Dragonflies', 'Libellen'],
  ds: ['Dragonflies hover round you, then <b>dart at you, stop dead, and dart again</b>, three times each. Every dart is aimed where you are: keep moving between their stops.', 'Libellen schweben um dich herum, dann <b>schießen sie auf dich zu, halten abrupt an und schießen wieder</b>, je dreimal. Jeder Vorstoß zielt auf deinen Platz: bleib zwischen ihren Stopps in Bewegung.'],
  make(T, d, q) { const reps = 2, per = 2.9;
    for (let r = 0; r < reps; r++) T.at(r * per, () => { const n = 4 + Math.round(q * 2), K = R.speedK || 1, legT = .75, hold = .42 - q * .08;
      tpAround(n, 34, H.x, H.y, rand(0, TAU)).forEach((p, k) => { const st = k * .12;
        S(lgC(p.x, 4), lgC(p.y, 4), 0, 0, 1.3, { th: 'verd', sh: 'needle', lgb: (b) => { const t = b.t - st - .6; if (t < 0) { b.vx = b.vy = 0; return; } // hover, then three darts
          const leg = Math.min(2, Math.floor(t / (legT + hold))), f = t - leg * (legT + hold);
          if (b._leg !== leg) { b._leg = leg; const D = Math.hypot(H.x - b.x, H.y - b.y) + 8, a = Math.atan2(H.y - b.y, H.x - b.x), v = leg < 2 ? 2 * D / (legT * K) : (34 + q * 6); b._v = [Math.cos(a) * v, Math.sin(a) * v]; }
          if (leg === 2) { b.vx = b._v[0]; b.vy = b._v[1]; return; } // the last dart flies on and away
          const k2 = f < legT ? 1 - f / legT : 0; b.vx = b._v[0] * k2; b.vy = b._v[1] * k2; } }); }); lgS('chirp'); });
    T.hold(reps * per + 4.4); } });

tpDef({ id: 'cattails', ch: 4, th: 'verd', ic: 'band', n: ['Cattail Wave', 'Rohrkolbenwelle'],
  ds: ['Cattails shoot up <b>in a wave that rolls across the marsh</b>, column after column, and <b>one column stays down</b>. Find it before the wave reaches you.', 'Rohrkolben schießen <b>in einer Welle hoch, die über den Sumpf rollt</b>, Spalte für Spalte, und <b>eine Spalte bleibt unten</b>. Finde sie, bevor die Welle dich erreicht.'],
  make(T, d, q) { const waves = 3 + Math.round(q * 1.5), L = 10, s = 10, dt = .085, per = 1.25 - q * .12;
    T.every(0, waves, per, (i) => { const vert = i % 2 === 0, fwd = Math.random() < .5, me = clamp(Math.floor((vert ? H.x : H.y) / s), 0, L - 1); let g, n = 0; do g = randi(0, L - 1); while ((Math.abs(g - me) < 2 || Math.abs(g - me) > 5) && ++n < 40);
      for (let j = 0; j < L; j++) { if (j === g) continue; const k = fwd ? j : L - 1 - j, o = { th: 'verd', warn: twarn(1) + k * dt, on: .28, bang: false, snd: k % 3 ? 'none' : 'crack' }; if (vert) Z.col((j + .5) * s, s, o); else Z.row((j + .5) * s, s, o); } });
    T.hold(waves * per + twarn(1) + L * .085 + .5); } });

tpDef({ id: 'tadpoles', ch: 4, th: 'verd', ic: 'shot', sh: 'drop', n: ['Tadpole School', 'Kaulquappenschwarm'],
  ds: ['A tight school of tadpoles swims at you, wriggling as one, then <b>scatters in all directions</b> just before it reaches you. Sidestep the school, then the scatter.', 'Ein dichter Kaulquappenschwarm schwimmt auf dich zu, zappelnd wie einer, dann <b>stiebt er in alle Richtungen auseinander</b>, kurz bevor er dich erreicht. Weich dem Schwarm aus, dann dem Auseinanderstieben.'],
  make(T, d, q) { const w0 = lgW0(), n = 4 + Math.round(q * 1.5), E = [];
    T.every(0, n, 1.0, (i) => { const side = randi(0, 3), p = lgWall(side, side % 2 ? lgC(H.y + rand(-20, 20), 12) : lgC(H.x + rand(-20, 20), 12), 4); E[i] = p; Z.src(p.x, p.y, { th: 'verd', on: w0 + .1 }); });
    for (let i = 0; i < n; i++) T.at(w0 + i, () => { const p = E[i]; if (!p) return; const P = lgLead(.3), a = Math.atan2(P.y - p.y, P.x - p.x), sp = 22 + q * 4, sp2 = 30 + q * 6, tS = clamp((Math.hypot(P.x - p.x, P.y - p.y) - 12) / (sp * (R.speedK || 1)), .4, 2.5), ph = rand(0, TAU);
      [[0, 0]].concat(tpAround(6, 3.4, 0, 0, rand(0, 1)).map((o) => [o.x, o.y])).forEach(([ox, oy]) => S(p.x + ox, p.y + oy, Math.cos(a) * sp, Math.sin(a) * sp, 1.05, { th: 'verd', sh: 'drop', lgb: (b) => {
        if (b.t < tS) { const aa = a + .35 * Math.sin(7 * b.t + ph); b.vx = Math.cos(aa) * sp; b.vy = Math.sin(aa) * sp; return; }
        if (!b._sc) { b._sc = 1; const aa = ox || oy ? Math.atan2(oy, ox) : lgAim(b.x, b.y); b.vx = Math.cos(aa) * sp2; b.vy = Math.sin(aa) * sp2; } } })); lgS('chirp'); });
    T.hold(w0 + n + 3.2); } });

tpDef({ id: 'mothdust', ch: 4, th: 'void', ic: 'shot', sh: 'moth', n: ['Wingbeats', 'Flügelschläge'],
  ds: ['A great moth beats its wings over the marsh: <b>every beat is a gust that shoves you</b>, one way then the other, and drives a row of scales against you. Lean into each gust and slip through the row.', 'Eine große Motte schlägt mit den Flügeln über dem Sumpf: <b>jeder Schlag ist eine Böe, die dich stößt</b>, mal in die eine, mal in die andere Richtung, und treibt eine Reihe Schuppen gegen dich. Stemm dich in jede Böe und schlüpf durch die Reihe.'],
  make(T, d, q) { const beats = 6 + Math.round(q * 2), bt = .9, sp = 26 + q * 10, w = twarn(1), ax = lgPick([0, 1]), s0 = lgSgn(), L = 10;
    T.every(0, beats, bt, (i) => { const sg = (i % 2 ? 1 : -1) * s0; Z.wind(ax ? 0 : sg * sp, ax ? sg * sp : 0, { th: 'void', warn: w, on: bt * .92, snd: 'none' }); });
    T.every(w - .42, beats, bt, (i) => { const sg = (i % 2 ? 1 : -1) * s0, side = ax ? (sg > 0 ? 2 : 0) : (sg > 0 ? 1 : 3), me = clamp(Math.floor((ax ? H.x : H.y) / 10), 0, L - 1), g = clamp(me + lgPick([-3, -2, 1, 2]), 0, L - 2);
      tpRow(side, L, [g, g + 1], .42, 24, { th: 'void', sh: 'moth', r: 1.3 }); lgS('rumble', .4); });
    T.hold(w + beats * bt + 2.2); } });

tpDef({ id: 'lanternmoths', ch: 4, th: 'void', ic: 'shot', sh: 'moth', n: ['Lantern Moths', 'Laternenmotten'],
  ds: ['Moths circle round three lanterns; when <b>a lantern goes out, its moths fly at you</b>. Keep clear of the circling moths and watch which lantern dies next.', 'Motten kreisen um drei Laternen; wenn <b>eine Laterne erlischt, fliegen ihre Motten auf dich zu</b>. Halte Abstand zu den kreisenden Motten und achte darauf, welche Laterne als Nächste erlischt.'],
  make(T, d, q) { const L3 = [], per = 1.1, m = 5 + Math.round(q);
    for (let g = 0; g < 60 && L3.length < 3; g++) { const x = rand(16, 84), y = rand(16, 84); if (Math.hypot(x - H.x, y - H.y) > 27 && L3.every((p) => Math.hypot(p.x - x, p.y - y) > 28)) L3.push({ x, y }); }
    L3.forEach((p, j) => { const tOut = 1.6 + j * per, wv = (j % 2 ? 1 : -1) * (2.2 + q * .5), a0 = rand(0, TAU), rr = 10, sp = 26 + q * 5;
      Z.src(p.x, p.y, { th: 'void', on: tOut });
      for (let k = 0; k < m; k++) { const ak = a0 + k / m * TAU;
        S(p.x + Math.cos(ak) * rr, p.y + Math.sin(ak) * rr, 0, 0, 1.3, { th: 'void', sh: 'moth', lgb: (b) => { if (b._f) return; const a = ak + wv * b.t; b.x = p.x + Math.cos(a) * rr; b.y = p.y + Math.sin(a) * rr; b.vx = b.vy = 0;
          if (b.t >= tOut) { b._f = 1; const aa = lgAim(b.x, b.y, .2) + (k - (m - 1) / 2) * .12; b.vx = Math.cos(aa) * sp; b.vy = Math.sin(aa) * sp; } } }); } });
    T.hold(1.6 + 3 * per + 2.4); } });

tpDef({ id: 'bogsink', ch: 4, th: 'verd', ic: 'disc', n: ['Sinking Bog', 'Versinkendes Moor'],
  ds: ['Patches of bog open under you and <b>drag at your steps</b>, then <b>erupt</b> a moment later. Wade out of a patch before it bursts.', 'Moorflecken öffnen sich unter dir und <b>bremsen deine Schritte</b>, dann <b>brechen sie</b> einen Moment später <b>aus</b>. Wate aus einem Fleck, bevor er platzt.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2), r = 9.5 + q;
    T.every(0, n, 1.0, () => { const P = lgLead(.3), x = lgC(P.x + rand(-4, 4), 10), y = lgC(P.y + rand(-4, 4), 10), tb = twarn(1.35);
      const m = Z.slow({ k: 'disc', x, y, r }, .45, { th: 'verd', look: 'mud', on: tb + .1 }); m.warn = .2; // the mud grips at once; only the blast needs a warning
      Z.disc(x, y, r, { th: 'verd', warn: tb, on: .32, snd: 'burst' }); });
    T.hold(n + twarn(1.35) + .6); } });

tpDef({ id: 'violetwake', ch: 4, th: 'void', ic: 'body', look: 'ship', n: ['The Violet Wake', 'Das violette Kielwasser'],
  ds: ['A funeral barge glides across the marsh toward you and <b>leaves a spreading V of waves</b> behind it. Keep off its course, then slip between the waves of its wake.', 'Eine Trauerbarke gleitet über den Sumpf auf dich zu und <b>hinterlässt ein sich ausbreitendes V aus Wellen</b>. Bleib aus ihrem Kurs und schlüpf dann zwischen den Wellen ihres Kielwassers hindurch.'],
  make(T, d, q) { const reps = 2, per = 2.8;
    for (let r = 0; r < reps; r++) T.at(r * per, () => { const P = lgLead(.5), side = randi(0, 3), A = tpWallOut(side, side % 2 ? lgC(P.y + rand(-15, 15), 15) : lgC(P.x + rand(-15, 15), 15), 8), ang = Math.atan2(P.y - A.y, P.x - A.x),
        dur = 2.3 - q * .25, path = (u) => ({ x: A.x + Math.cos(ang) * 150 * clamp(u / dur, 0, 1), y: A.y + Math.sin(ang) * 150 * clamp(u / dur, 0, 1) }), wsp = 13 + q * 3;
      Z.body(path, 5, { th: 'void', look: 'ship', warn: twarn(1.1), on: dur, snd: 'impact', every: [.17, (e, u) => { const p = path(u), sx = p.x - Math.cos(ang) * 6, sy = p.y - Math.sin(ang) * 6; if (sx < -2 || sx > 102 || sy < -2 || sy > 102) return;
        for (const s of [-1, 1]) { const a = ang + Math.PI + s * .62; S(sx, sy, Math.cos(a) * wsp, Math.sin(a) * wsp, 1.15, { th: 'void', sh: 'drop', lgb: B_.ttl(2.4) }); } }] }); });
    T.hold(reps * per + twarn(1.1) + 2.6); } });

// ================================================================ chapter 5: the Debt Quarry (rust, blood and gold)
tpDef({ id: 'minecarts', ch: 5, th: 'rust', ic: 'body', look: 'cart', n: ['Runaway Carts', 'Durchgehende Loren'],
  ds: ['Ore carts race along the quarry rails and <b>switch tracks halfway</b>; every run is drawn first. Stand off the rails they use, and watch where each one switches.', 'Erzloren rasen über die Gleise des Steinbruchs und <b>wechseln auf halbem Weg das Gleis</b>; jede Fahrt ist vorgezeichnet. Bleib von ihren Gleisen herunter und achte darauf, wo jede wechselt.'],
  make(T, d, q) { const n = 6 + Math.round(q * 3), dt = .62 - q * .08, sp = 70 + q * 15, hor = Math.random() < .5;
    T.every(0, n, dt, (i) => { const P = lgLead(.5), u = hor ? P.y : P.x, v = hor ? P.x : P.y, dir = lgSgn(), a = lgC(u + rand(-9, 9), 12), b = lgC(a + lgSgn() * rand(15, 22), 12), s = lgC(v + dir * rand(-14, 4), 22), v0 = dir > 0 ? -8 : 108;
      const pts = [[v0, a], [s - 8 * dir, a], [s + 8 * dir, b], [100 - v0, b]].map(([vv, uu]) => (hor ? [vv, uu] : [uu, vv])), path = tpAlong(pts, sp);
      Z.body(path, 4, { th: 'rust', look: 'cart', on: path.dur, snd: i % 2 ? 'none' : 'impact' }); lgS('rumble', .35); });
    T.hold(n * dt + twarn(1) + 2); } });

tpDef({ id: 'blastchain', ch: 5, th: 'blood', ic: 'beam', n: ['Chain Blast', 'Kettensprengung'],
  ds: ['Blasting charges are laid in a chain: <b>each blast throws a cross of fire that sets off the next charge</b>. Read the chain and stand off the lines still to come.', 'Sprengladungen liegen in einer Kette: <b>jede Explosion wirft ein Feuerkreuz, das die nächste Ladung zündet</b>. Lies die Kette und stell dich neben die Linien, die noch kommen.'],
  make(T, d, q) { const reps = 2, N = 6 + Math.round(q * 2), dc = .4 - q * .05, arm = 22, w = 4.2, per = twarn(1) + N * dc + .35;
    const chain = () => { const C = []; let x = lgC(H.x + lgSgn() * rand(7, 13), 10), y = lgC(H.y + lgSgn() * rand(7, 13), 10), alongX = Math.random() < .5;
      for (let k = 0; k < N; k++) { C.push([x, y]); let nx = x, ny = y; // the next charge lies on this one's row or column
        for (let g = 0; g < 30; g++) { const s = lgSgn() * rand(17, 26); nx = alongX ? x + s : x; ny = alongX ? y : y + s; if (nx >= 10 && nx <= 90 && ny >= 10 && ny <= 90 && C.every(([cx, cy]) => Math.hypot(cx - nx, cy - ny) > 12)) break; }
        x = clamp(nx, 10, 90); y = clamp(ny, 10, 90); alongX = !alongX; }
      return C; };
    const onMe = (C) => C.filter(([cx, cy]) => (Math.abs(cx - H.x) < 3 && Math.abs(cy - H.y) < arm) || (Math.abs(cy - H.y) < 3 && Math.abs(cx - H.x) < arm)).length;
    for (let r = 0; r < reps; r++) T.at(r * per, () => { let C = chain(); for (let g = 0; g < 40 && onMe(C) < 2; g++) { const C2 = chain(); if (onMe(C2) > onMe(C)) C = C2; } // a chain whose fire crosses where you stand
      C.forEach(([cx, cy], k) => { const o = { th: 'blood', warn: twarn(1) + k * dc, on: .3, bang: false, snd: 'none' };
        Z.disc(cx, cy, 4.6, Object.assign({}, o, { snd: k % 2 ? 'none' : 'burst' })); Z.seg(cx - arm, cy, cx + arm, cy, w, o); Z.seg(cx, cy - arm, cx, cy + arm, w, o); }); });
    T.hold(reps * per + .3); } });

tpDef({ id: 'rockfall', ch: 5, th: 'rust', ic: 'body', look: 'boulder', n: ['Rockfall', 'Steinschlag'],
  ds: ['The quarry tips over and <b>you fall to its floor</b>: flick up to jump. Leap the boulders rolling along the floor, stand where a bouncing one is high, and step aside from the stones that fall.', 'Der Steinbruch kippt und <b>du fällst auf seinen Boden</b>: wisch nach oben, um zu springen. Spring über die Felsbrocken, die über den Boden rollen, stell dich dorthin, wo ein hüpfender hoch ist, und weich den fallenden Steinen aus.'],
  make(T, d, q) { const w = twarn(1.2), dur = 7.4 + q * .8, fl = 88, br = 3.6, sp = 44 + q * 8, dir = lgSgn(), x0 = dir > 0 ? -6 : 106, L = 112, du = L / sp, gap = 1.0 - q * .06;
    Z.grav({ th: 'rust', warn: w, on: dur, floor: fl });
    const n = Math.max(3, Math.floor((dur - .9 - du) / gap) + 1);
    T.every(w + .9 - twarn(1), n, gap, (i) => { if (i % 4 === 3) { const x = lgC(H.x + (H.vx || 0) * .35, 7); Z.shell(x, fl - 4.5, 5.5, 'sky', { th: 'rust', warn: twarn(1.1), on: .3, snd: 'impact' }); return; }
      const hop = i % 4 === 1 ? 15 : 0; // this one bounces: stand where it is high
      Z.body((u) => ({ x: x0 + dir * L * clamp(u / du, 0, 1), y: fl - br - hop * Math.abs(Math.sin(Math.PI * u / .62)) }), br, { th: 'rust', look: 'boulder', on: du, snd: 'impact' }); lgS('rumble', .4); });
    T.hold(w + dur + .3); } });

tpDef({ id: 'loadeddice', ch: 5, th: 'blood', ic: 'body', look: 'die', n: ['Loaded Dice', 'Gezinkte Würfel'],
  ds: ['Dice tumble in and land beside you, and <b>their pips burst as they lie</b>: the high numbers come up far too often. Stand where a pip is missing.', 'Würfel rollen herein, landen neben dir, und <b>ihre Augen platzen so auf, wie sie liegen</b>: die hohen Zahlen kommen viel zu oft. Stell dich dorthin, wo ein Auge fehlt.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2), dt = 1.05 - q * .1, roll = .7, s = 12.5, pr = 5.6, E = [];
    const PIPS = { 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
    T.every(0, n, dt, (i) => { const P = lgLead(.4), cx = lgC(P.x + rand(-6, 6), 19), cy = lgC(P.y + rand(-6, 6), 19), A = lgWall(randi(0, 3), rand(15, 85), -4);
      E[i] = { cx, cy, f: lgPick([3, 4, 5, 5, 6, 6]), sw: Math.random() < .5 };
      Z.body((u) => { const k = clamp(u / roll, 0, 1), e2 = 1 - (1 - k) * (1 - k); return { x: lerp(A.x, cx, e2), y: lerp(A.y, cy, e2) }; }, 3.4, { th: 'blood', look: 'die', on: roll, snd: 'none' }); lgS('card'); });
    for (let i = 0; i < n; i++) T.at(i * dt + twarn(1) + roll - .05, () => { const D = E[i]; if (!D) return; lgS('tick');
      PIPS[D.f].forEach(([a, b], k) => Z.disc(D.cx + (D.sw ? b : a) * s, D.cy + (D.sw ? a : b) * s, pr, { th: 'blood', warn: twarn(1), on: .3, bang: false, snd: k ? 'none' : 'burst' })); });
    T.hold(n * dt + twarn(1) * 2 + roll + .5); } });

tpDef({ id: 'debtchains', ch: 5, th: 'rust', ic: 'beam', n: ['Debt Chains', 'Schuldketten'],
  ds: ['Chains are slung across the quarry: <b>each one sags, snaps taut, then whips out to its other side</b>. Keep off all three of its lines, or stand in the belly of its first sag.', 'Ketten werden quer über den Steinbruch geschleudert: <b>jede hängt durch, spannt sich straff und schlägt dann zur anderen Seite aus</b>. Bleib von allen drei Linien weg oder stell dich in den Bauch ihres ersten Durchhangs.'],
  make(T, d, q) { const n = 4 + Math.round(q * 2), per = 1.1 - q * .1, dep = 15 + q * 4, gap = .42;
    T.every(0, n, per, () => { const P = lgLead(.4), a = rand(0, Math.PI), nx = -Math.sin(a), ny = Math.cos(a), off = rand(-1.5, 1.5), c = lgCross(P.x + nx * off, P.y + ny * off, a, 2), side = lgSgn();
      const curve = (sg) => { const pts = []; for (let k = 0; k <= 14; k++) { const s = k / 14, m = dep * 4 * s * (1 - s) * sg; pts.push([lerp(c.x0, c.x1, s) + nx * m, lerp(c.y0, c.y1, s) + ny * m]); } return pts; };
      const o = (k) => ({ th: 'rust', warn: twarn(1) + k * gap, on: .26, run: .16, bang: k === 0, snd: k === 1 ? 'crack' : 'zap' });
      Z.poly(curve(side), 3, o(0)); Z.poly([[c.x0, c.y0], [c.x1, c.y1]], 3, o(1)); Z.poly(curve(-side), 3, o(2)); });
    T.hold(n * per + twarn(1) + 2 * gap + .6); } });

tpDef({ id: 'quarrysaws', ch: 5, th: 'rust', ic: 'body', look: 'saw', n: ['Quarry Saws', 'Steinsägen'],
  ds: ['Stone saws cut straight across the quarry and <b>leave a glowing groove</b> that burns a moment after they pass. Let a saw go by, and do not step into its groove.', 'Steinsägen schneiden geradewegs durch den Steinbruch und <b>hinterlassen eine glühende Rille</b>, die noch einen Moment nach ihnen brennt. Lass eine Säge vorbei und tritt nicht in ihre Rille.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2), dt = .82 - q * .08, sp = 72 + q * 14, linger = .9 + q * .2; let a = rand(0, TAU);
    T.every(0, n, dt, (i) => { a += Math.PI / 2 + rand(-.45, .45); const P = lgLead(.5), c = lgCross(P.x, P.y, a, 6), du = c.len / sp, path = (u) => { const k = clamp(u / du, 0, 1); return { x: lerp(c.x0, c.x1, k), y: lerp(c.y0, c.y1, k) }; };
      Z.body(path, 4.4, { th: 'rust', look: 'saw', on: du, snd: i % 2 ? 'none' : 'spin' });
      Z.poly([[c.x0, c.y0], [c.x1, c.y1]], 2.4, { th: 'rust', on: du + linger, run: du, bang: false, snd: 'none' }); }); // the groove burns behind the saw
    T.hold(n * dt + twarn(1) + 1.8 + linger); } });

tpDef({ id: 'oreconveyor', ch: 5, th: 'rust', ic: 'band', n: ['Ore Conveyor', 'Erzförderband'],
  ds: ['The quarry floor turns into a <b>conveyor that carries you toward the crusher</b>, and ore rides it in rows. Walk against the belt, slip through the gaps in the ore and keep out of the crusher. Halfway, the belt turns round.', 'Der Boden des Steinbruchs wird zu einem <b>Förderband, das dich zum Brecher trägt</b>, und Erz fährt reihenweise darauf mit. Lauf gegen das Band, schlüpf durch die Lücken im Erz und bleib aus dem Brecher. Auf halbem Weg kehrt das Band um.'],
  make(T, d, q) { const w = twarn(1.2), half = 3.3 + q * .4, bs = 20 + q * 5, ax = lgPick([0, 1]), s0 = lgSgn(), dep = 15, L = 8;
    for (let h = 0; h < 2; h++) { const sg = h ? -s0 : s0, t0 = h * half, side = ax ? (sg > 0 ? 2 : 0) : (sg > 0 ? 1 : 3), from = (side + 2) % 4;
      T.at(t0, () => Z.belt(-2, -2, 104, 104, ax ? 0 : sg * bs, ax ? sg * bs : 0, { th: 'rust', warn: w, on: half }));
      const bx = side === 0 ? [-2, -2, 104, dep + 2] : side === 1 ? [100 - dep, -2, dep + 2, 104] : side === 2 ? [-2, 100 - dep, 104, dep + 2] : [-2, -2, dep + 2, 104];
      T.every(t0 + w + .4 - twarn(1), Math.floor((half - .3) / 1.05), 1.05, () => Z.band(bx[0], bx[1], bx[2], bx[3], { th: 'rust', on: .3, snd: 'impact' })); // the crusher's jaws
      T.every(t0 + w - .3, Math.floor((half - .2) / .82), .82, () => { const me = clamp(Math.floor((ax ? H.x : H.y) / (100 / L)), 0, L - 1), g = clamp(me + lgPick([-2, -1, 1, 2]), 0, L - 2);
        tpRow(from, L, [g, g + 1], .45, (bs + 16) / (R.speedK || 1), { th: 'rust', sh: 'coal', r: 1.5 }); lgS('rumble', .3); }); }
    T.hold(w + 2 * half + 2.6); } });

tpDef({ id: 'doubleornothing', ch: 5, th: 'gold', ic: 'band', n: ['Double or Nothing', 'Alles oder nichts'],
  ds: ['The whole quarry burns but one part of it, and <b>each round the safe part is half as big</b>: a half, a quarter, an eighth, a sixteenth. It is never the part you stand in.', 'Der ganze Steinbruch brennt bis auf einen Teil, und <b>jede Runde ist der sichere Teil nur halb so groß</b>: eine Hälfte, ein Viertel, ein Achtel, ein Sechzehntel. Es ist nie der Teil, in dem du stehst.'],
  make(T, d, q) { const per = twarn(1.1) + .38, cells = [[2, 1], [2, 2], [4, 2], [4, 4]].concat(q > .8 ? [[4, 2]] : []);
    cells.forEach(([a, b], j) => T.at(j * per, () => { const [nx, ny] = Math.random() < .5 ? [a, b] : [b, a], cw = 100 / nx, ch = 100 / ny, C = [];
      for (let i = 0; i < nx; i++) for (let k = 0; k < ny; k++) { const x = i * cw, y = k * ch, dd = Math.hypot(x + cw / 2 - H.x, y + ch / 2 - H.y); if (!(H.x >= x && H.x < x + cw && H.y >= y && H.y < y + ch)) C.push({ x, y, dd }); }
      const near = C.filter((c) => c.dd < 48), s = lgPick(near.length ? near : C);
      Z.inv([{ k: 'band', x: s.x, y: s.y, w: cw, h: ch }], { th: 'gold', warn: twarn(1.1), on: .32, snd: 'burst' }); lgS('card'); }));
    T.hold(cells.length * per + .3); } });

tpDef({ id: 'compound', ch: 5, th: 'gold', ic: 'shot', sh: 'coin', n: ['Compound Interest', 'Zinseszins'],
  ds: ['A single coin is flung at you and <b>splits into three, then into nine</b>, a widening fan whose middle coin never turns. Step aside early, before the fan grows too wide to leave.', 'Eine einzelne Münze fliegt auf dich zu und <b>teilt sich in drei, dann in neun</b>, ein immer breiterer Fächer, dessen mittlere Münze nie abbiegt. Weich früh aus, bevor der Fächer zu breit wird.'],
  make(T, d, q) { const w0 = lgW0(), n = 4 + Math.round(q * 2), sp = 22 + q * 3, lv = [.9, .32], P0 = [];
    const mk = (k) => (k >= lv.length ? B_.ttl(3) : B_.split(.42, 3, sp, { spread: lv[k], sh: 'coin', r: 1.25, then: () => mk(k + 1) }));
    T.every(0, n, .92, (i) => { const p = tpFar(44, 10); P0[i] = p; Z.src(p.x, p.y, { th: 'gold', on: w0 + .1 }); });
    for (let i = 0; i < n; i++) T.at(w0 + i * .92, () => { const p = P0[i]; if (!p) return; const a = lgAim(p.x, p.y, .15); S(p.x, p.y, Math.cos(a) * sp, Math.sin(a) * sp, 1.6, { th: 'gold', sh: 'coin', lgb: mk(0) }); lgS('card'); });
    T.hold(w0 + n * .92 + 3.4); } });

tpDef({ id: 'pickaxe', ch: 5, th: 'rust', ic: 'beam', n: ['Pickaxe Swings', 'Spitzhackenhiebe'],
  ds: ['Miners swing great picks in from the walls: <b>each swing sweeps a wide arc and its point bites the ground where you stand</b>, spraying chips a moment later. Leave the arc, not just the point.', 'Bergleute schwingen gewaltige Hacken von den Wänden herein: <b>jeder Hieb fegt einen weiten Bogen, und die Spitze schlägt dort ein, wo du stehst</b>, und versprüht einen Moment später Splitter. Verlass den Bogen, nicht nur die Spitze.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2), dt = 1.0 - q * .1, sw = .42;
    T.every(0, n, dt, () => { const P = lgLead(.45), dw = [P.y, 100 - P.x, 100 - P.y, P.x], ok = [0, 1, 2, 3].filter((s) => dw[s] >= 30), side = lgPick(ok.length ? ok : [tpFarWall()]);
      const p = lgWall(side, side % 2 ? lgC(P.y + rand(-25, 25), 12) : lgC(P.x + rand(-25, 25), 12), 0), a1 = Math.atan2(P.y - p.y, P.x - p.x), L = Math.hypot(P.x - p.x, P.y - p.y) + 5, a0 = a1 - lgSgn() * 1.25, tx = p.x + Math.cos(a1) * (L - 5), ty = p.y + Math.sin(a1) * (L - 5);
      Z.wsweep(p.x, p.y, a0, a1, .16, L, { th: 'rust', on: sw, snd: 'zap' });
      Z.disc(tx, ty, 6.5, { th: 'rust', warn: twarn(1) + sw, on: .3, bang: false, snd: 'impact', boom: () => { for (let k = 0; k < 5; k++) { const aa = a1 + (k - 2) * .42;
        S(tx + Math.cos(aa) * 3, ty + Math.sin(aa) * 3, Math.cos(aa) * .4, Math.sin(aa) * .4, 1.1, { th: 'rust', sh: 'shard', lgb: B_.all(B_.launch(.38, 22 + q * 4), B_.ttl(1.9)) }); } } }); });
    T.hold(n * dt + twarn(1) + sw + 2.4); } });

tpDef({ id: 'cavein', ch: 5, th: 'rust', ic: 'disc', n: ['Cave-In', 'Einsturz'],
  ds: ['The roof gives way: <b>rubble crashes down and stays where it lands</b>. Then firedamp flares through the tunnel from one side after another: <b>hide behind the rubble</b>.', 'Die Decke gibt nach: <b>Geröll kracht herab und bleibt liegen, wo es landet</b>. Dann zuckt Schlagwetter von einer Seite nach der anderen durch den Stollen: <b>versteck dich hinter dem Geröll</b>.'],
  make(T, d, q) { const nb = 6, dur = 7 + q, tb = twarn(1.15);
    T.at(0, () => { const B = []; // spread over the box; two of them near the Soul, none on it
      for (let g = 0; g < 400 && B.length < nb; g++) { const x = rand(14, 86), y = rand(14, 86), dS = Math.hypot(x - H.x, y - H.y);
        if (dS < 13 || B.some(([a, b]) => Math.hypot(a - x, b - y) < 22)) continue; if (g < 200 && dS > 32 && B.filter(([a, b]) => Math.hypot(a - H.x, b - H.y) < 32).length < 2) continue; B.push([x, y]); }
      B.forEach(([x, y], k) => { const wk = tb + k * .14; Z.shell(x, y, 6, 'sky', { th: 'rust', warn: wk, on: .3, snd: k % 2 ? 'none' : 'impact' }); Z.cover(x - 4.5, y - 4.5, 9, 9, { th: 'rust', warn: wk + .3, on: dur - wk }); }); });
    let s = randi(0, 3);
    T.every(tb + 1.1 - twarn(1.25) + .2, 4, 1.5 - q * .15, () => { s = (s + lgPick([1, 3, 2])) % 4; Z.band(-2, -2, 104, 104, { th: 'rust', occDir: tpIn(s), warn: twarn(1.25), on: .4, snd: 'burst' }); });
    T.hold(dur + .4); } });

tpDef({ id: 'counterweight', ch: 5, th: 'rust', ic: 'body', look: 'boulder', n: ['Counterweights', 'Gegengewichte'],
  ds: ['Great counterweights swing on chains from the quarry roof, <b>each on its own arc</b>, and drop a stone at the end of every swing. Stand off the arcs, or cross one right behind its weight.', 'Gewaltige Gegengewichte schwingen an Ketten vom Dach des Steinbruchs, <b>jedes auf seinem eigenen Bogen</b>, und lassen am Ende jedes Schwungs einen Stein fallen. Bleib neben den Bögen oder überquere einen direkt hinter seinem Gewicht.'],
  make(T, d, q) { const dur = 5.4 + q * .8, w = twarn(1.2), L1 = clamp(H.y + 6 + rand(-4, 4), 42, 96), L2 = clamp(L1 + (L1 > 70 ? -1 : 1) * rand(22, 30), 36, 100);
    [[rand(32, 68), L1, .6 + q * .08, 2.2 + q * .25, rand(0, TAU)], [rand(32, 68), L2, .55, 2.6, rand(0, TAU)]].forEach(([px, Lp, A, om, ph], j) => {
      const path = (u) => { const th = A * Math.cos(om * u + ph); return { x: px + Math.sin(th) * Lp, y: -6 + Math.cos(th) * Lp }; };
      Z.body(path, 5.5, { th: 'rust', look: 'boulder', warn: w, on: dur, tether: [px, -6], snd: j ? 'none' : 'impact' });
      for (let k = 0; k < 12; k++) { const u = (k * Math.PI - ph) / om; if (u < .25 || u > dur - .1) continue; const p = path(u); if (p.x < 4 || p.x > 96 || p.y > 90) continue; // the end of a swing
        T.at(w + u, () => S(p.x, p.y + 5, 0, .4, 1.5, { th: 'rust', sh: 'coal', lgb: B_.all(B_.launch(.25, 12), B_.accel(2.4, 60)) })); } });
    T.hold(w + dur + 1.6); } });

tpDef({ id: 'minetunnel', ch: 5, th: 'rust', ic: 'band', n: ['Winding Tunnel', 'Gewundener Stollen'],
  ds: ['Only a <b>winding tunnel through the rock</b> stays safe, and it <b>writhes</b> as the quarry shifts, slowly narrowing. Ride the tunnel wherever it bends.', 'Nur ein <b>gewundener Stollen durch den Fels</b> bleibt sicher, und er <b>windet sich</b>, während sich der Steinbruch verschiebt, und wird langsam enger. Folge dem Stollen, wohin er sich biegt.'],
  make(T, d, q) { const w = twarn(1.3), on = 4.6 + q * .6, vert = Math.random() < .5, N = 25, A = 19 + q * 4, kx = TAU / rand(75, 100), om = lgSgn() * (1.0 + q * .25);
    const ma = vert ? H.y : H.x, mb = vert ? H.x : H.y, c0 = clamp(mb + rand(-8, 8), 28, 72), ph0 = Math.asin(clamp((mb - c0) / A, -1, 1)) - kx * ma; // it starts through the Soul
    Z.inv((tt) => { const u = Math.max(0, tt - w), r = 6.9 - 1.2 * clamp(u / on, 0, 1), out = [];
      for (let i = 0; i < N; i++) { const s = -2 + i * 104 / (N - 1), v = c0 + A * Math.sin(kx * s + ph0 + om * u); out.push(vert ? { k: 'disc', x: v, y: s, r } : { k: 'disc', x: s, y: v, r }); } return out; }, { th: 'rust', warn: w, on, snd: 'burst', notrack: true });
    T.hold(w + on + .3); } });

tpDef({ id: 'abacus', ch: 5, th: 'gold', ic: 'shot', sh: 'bead', n: ['The Abacus', 'Der Abakus'],
  ds: ['You are strung on the <b>wires of a great abacus</b>: flick up or down to hop to the next wire. Beads slide along the wires in clusters, <b>gathering at the frame first</b>. Hop to a wire that is clear.', 'Du bist auf die <b>Drähte eines riesigen Abakus</b> gefädelt: wisch nach oben oder unten, um auf den nächsten Draht zu springen. Perlen gleiten in Gruppen an den Drähten entlang und <b>sammeln sich zuerst am Rahmen</b>. Spring auf einen freien Draht.'],
  make(T, d, q) { const ys = [18, 34, 50, 66, 82], w = twarn(1.2), on = 6.2 + q, dt = .66 - q * .06, wait = .5, sp = 28 + q * 6, n = Math.floor((on - 1.8) / dt);
    const rl = Z.rails(ys, { th: 'gold', warn: w, on });
    T.every(w + .15, n, dt, (i) => { const me = rl.idx != null ? rl.idx : 2, j = i % 3 === 2 ? clamp(me + lgPick([-1, 1]), 0, 4) : me, cnt = 3 + (i % 2), from = H.x > 35 && H.x < 65 ? lgPick([1, 3]) : (H.x < 50 ? 1 : 3);
      for (let k = 0; k < cnt; k++) { const x = from === 3 ? 3 + k * 3.7 : 97 - k * 3.7; S(x, ys[j], from === 3 ? .4 : -.4, 0, 1.7, { th: 'gold', sh: 'bead', lgb: B_.launch(wait, sp) }); } lgS('tick'); });
    T.hold(w + on + 2.4); } });

tpDef({ id: 'tallymarks', ch: 5, th: 'blood', ic: 'beam', n: ['Tally of Debts', 'Strichliste der Schulden'],
  ds: ['Your debts are counted on the quarry floor: <b>four strokes, one after another, then a fifth slashes across them</b>. Stand between two strokes, then step off the slash.', 'Deine Schulden werden auf dem Boden des Steinbruchs gezählt: <b>vier Striche, einer nach dem anderen, dann schneidet ein fünfter quer hindurch</b>. Stell dich zwischen zwei Striche, dann tritt vom Querstrich weg.'],
  make(T, d, q) { const g = 4 + Math.round(q * 1.5), per = 1.5 - q * .12, sp = 9.5, hl = 21, w = 3.4, ds = .2;
    T.every(0, g, per, () => { const P = lgLead(.3), a = lgPick([0, Math.PI / 2]) + rand(-.3, .3), ca = Math.cos(a), sa = Math.sin(a), off = rand(-1.6, 1.6) * sp, cx = lgC(P.x - ca * off, 16), cy = lgC(P.y - sa * off, 16);
      for (let k = 0; k < 4; k++) { const mx = cx + ca * (k - 1.5) * sp, my = cy + sa * (k - 1.5) * sp; Z.seg(mx + sa * hl, my - ca * hl, mx - sa * hl, my + ca * hl, w, { th: 'blood', warn: twarn(1) + k * ds, on: .26, bang: false, snd: k ? 'tick' : 'zap' }); }
      const L = 2.1 * sp + 4, h2 = hl * .8; Z.seg(cx - ca * L + sa * h2, cy - sa * L - ca * h2, cx + ca * L - sa * h2, cy + sa * L + ca * h2, w + .6, { th: 'blood', warn: twarn(1) + 4 * ds + .2, on: .3, bang: false, snd: 'crack' }); });
    T.hold(g * per + twarn(1) + 1.3); } });

tpDef({ id: 'pitbats', ch: 5, th: 'blood', ic: 'body', look: 'bat', n: ['Pit Bats', 'Grubenfledermäuse'],
  ds: ['Bats drop from the roof and rise from the pit, one after another, and <b>swoop through where you are</b> in tight curves. Each swoop is drawn first: step out of its curve.', 'Fledermäuse lassen sich von der Decke fallen und steigen aus der Grube, eine nach der anderen, und <b>stoßen in engen Kurven durch deinen Platz</b>. Jeder Sturzflug ist vorgezeichnet: tritt aus seiner Kurve.'],
  make(T, d, q) { const n = 8 + Math.round(q * 3), dt = .44 - q * .05, dur = .95;
    T.every(0, n, dt, (i) => { const P = lgLead(.45), W2 = rand(34, 46), dir = i % 2 ? 1 : -1, x0 = P.x - dir * W2 / 2, x1 = P.x + dir * W2 / 2, top = (i >> 1) % 2 ? 104 : -4;
      Z.body((u) => { const s = clamp(u / dur, 0, 1); return { x: lerp(x0, x1, s), y: lerp(top, P.y, 1 - (2 * s - 1) * (2 * s - 1)) }; }, 2.6, { th: 'blood', look: 'bat', on: dur, snd: 'none' }); lgS('chirp'); });
    T.hold(n * dt + twarn(1) + dur + .3); } });

tpDef({ id: 'promissory', ch: 5, th: 'gold', ic: 'shot', sh: 'card', n: ['Promissory Notes', 'Schuldscheine'],
  ds: ['Numbered notes are pinned in a ring around you and <b>fall due in the order of their numbers</b>: each flies at you when its turn comes. Find the next number and step aside from it.', 'Nummerierte Schuldscheine werden im Kreis um dich angeheftet und <b>werden in der Reihenfolge ihrer Nummern fällig</b>: jeder fliegt auf dich zu, wenn er dran ist. Such die nächste Nummer und weich ihr aus.'],
  make(T, d, q) { const reps = 2, n = 6 + Math.round(q * 2), t1 = .6, dt = .34 - q * .04, sp = 34 + q * 6, per = t1 + .5 + n * dt + .5;
    for (let r = 0; r < reps; r++) T.at(r * per, () => { const cx = lgC(H.x, 22), cy = lgC(H.y, 22), ord = Array.from({ length: n }, (_, k) => k).sort(() => Math.random() - .5);
      tpAround(n, 26, cx, cy, rand(0, TAU)).forEach((pt, k) => { const x1 = lgC(pt.x, 4), y1 = lgC(pt.y, 4), x0 = cx + Math.cos(pt.a) * 80, y0 = cy + Math.sin(pt.a) * 80, v = tpToss(x0, y0, x1, y1, t1), due = t1 + .5 + ord[k] * dt;
        S(x0, y0, v.vx, v.vy, 1.5, { th: 'gold', sh: 'glyph', ch: String(ord[k] + 1), lgb: B_.all(B_.brake(t1), B_.at(due, (b) => { const a = lgAim(b.x, b.y, r ? .15 : 0); b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; b._bk = 1; lgS('card'); })) }); }); });
    T.hold(reps * per + 1.4); } });

tpDef({ id: 'turnstiles', ch: 5, th: 'gold', ic: 'beam', n: ['Toll Turnstiles', 'Mautdrehkreuze'],
  ds: ['A row of turnstiles turns across the quarry while <b>slag rises behind you</b> and drives you through them, and then back again. Slip through between a turnstile\'s arms, or past one while its arms point away.', 'Eine Reihe von Drehkreuzen dreht sich quer durch den Steinbruch, während <b>hinter dir Schlacke steigt</b> und dich hindurchtreibt, und dann wieder zurück. Schlüpf zwischen den Armen eines Drehkreuzes hindurch oder an einem vorbei, während seine Arme wegzeigen.'],
  make(T, d, q) { const w = twarn(1.2), ph = 3.2 + q * .3, on = 2 * ph + .4, R0 = 15, wv = 1.5 + q * .3, hor = Math.random() < .5, near = (hor ? H.y : H.x) < 50;
    [17, 50, 83].forEach((u, j) => { const px = hor ? u : 50, py = hor ? 50 : u, a0 = rand(0, TAU), s = j % 2 ? -1 : 1;
      for (let k = 0; k < 4; k++) Z.spoke(px, py, R0, a0 + k * Math.PI / 2, s * wv, 2.2, { th: 'gold', warn: w, on, bang: false, snd: k || j ? 'none' : 'spin' }); });
    const sA = hor ? (near ? 0 : 2) : (near ? 3 : 1), sB = (sA + 2) % 4; // the slag rises on your side first, then on the other
    Z.rise(sA, 0, 50, ph * .75, { th: 'rust', warn: w + .5, on: ph - .5 });
    T.at(ph - .4, () => Z.rise(sB, 0, 50, ph * .75, { th: 'rust', warn: w + .4, on: ph }));
    T.hold(w + on + .3); } });

tpDef({ id: 'landslide', ch: 5, th: 'rust', ic: 'body', look: 'boulder', n: ['The Landslide', 'Der Erdrutsch'],
  ds: ['The whole quarry slides: <b>mud rises from below</b> while boulders tumble in and <b>glance off the walls</b>, and stones rain on where you stand. Keep above the mud and read each boulder\'s bounces.', 'Der ganze Steinbruch rutscht: <b>von unten steigt Schlamm</b>, während Felsbrocken hereinstürzen und <b>von den Wänden abprallen</b>, und Steine regnen auf deinen Platz. Bleib über dem Schlamm und lies die Abpraller jedes Brockens.'],
  make(T, d, q) { const w = twarn(1.2), on = 8 + q, n = 7 + Math.round(q * 2), dt = .9 - q * .08, sp = 60 + q * 10, dep = 30 + q * 4;
    Z.rise(2, 0, dep, on * .7, { th: 'rust', warn: w, on });
    T.every(.3, n, dt, (i) => { const P = lgLead(.5), x0 = lgC(P.x + lgSgn() * rand(14, 38), 6), a = Math.atan2(P.y + 4, P.x - x0), path = tpAlong(tpReflect(x0, -4, a, 2), sp);
      Z.body(path, 4.6, { th: 'rust', look: 'boulder', on: Math.min(path.dur, 3), snd: i % 2 ? 'none' : 'impact' }); lgS('rumble', .3); });
    T.every(1.1, Math.floor((on - .4) / 1.35), 1.35, () => { const P = lgLead(.4); Z.shell(P.x, Math.min(P.y, 92 - dep), 5.5, 'sky', { th: 'rust', warn: twarn(1.1), on: .3, snd: 'impact' }); });
    T.hold(w + on + .4); } });

// ================================================================ chapter 6: the Widow's Beacon (sea and void)
tpDef({ id: 'lighthouse', ch: 6, th: 'sea', ic: 'beam', n: ['The Lighthouse', 'Der Leuchtturm'],
  ds: ['The lighthouse beam sweeps the shore back and forth, and <b>only the shadows of the rocks</b> hide you from it. Keep a rock between you and the lamp.', 'Der Strahl des Leuchtturms fegt hin und her über das Ufer, und <b>nur die Schatten der Felsen</b> verbergen dich vor ihm. Halte einen Felsen zwischen dir und der Lampe.'],
  make(T, d, q) { const side = randi(0, 3), L = lgWall(side, rand(30, 70), -2), toC = Math.atan2(50 - L.y, 50 - L.x), sweeps = 3 + Math.round(q), on = 1.25 - q * .15, dur = 1.6 + sweeps * (on + .35) + .6, spots = [];
    for (let g = 0; g < 300 && spots.length < 5; g++) { const x = rand(14, 86), y = rand(14, 86); if (Math.hypot(x - L.x, y - L.y) < 30 || Math.hypot(x - H.x, y - H.y) < 10 || spots.some(([a, b]) => Math.hypot(a - x, b - y) < 22)) continue; spots.push([x, y]); }
    for (const [x, y] of spots) Z.cover(x - 4.5, y - 4.5, 9, 9, { th: 'sea', on: dur });
    Z.src(L.x, L.y, { th: 'sea', on: dur });
    let a0 = toC - 1.25, a1 = toC + 1.25; if (Math.random() < .5) [a0, a1] = [a1, a0];
    T.every(1.0, sweeps, on + .35, (i) => { const [s0, s1] = i % 2 ? [a1, a0] : [a0, a1]; Z.wsweep(L.x, L.y, s0, s1, .38, 150, { th: 'sea', warn: twarn(1.1), on, occ: [L.x, L.y], snd: 'zap' }); });
    T.hold(dur + .2); } });

tpDef({ id: 'morse', ch: 6, th: 'sea', ic: 'beam', n: ['Signal Lamp', 'Signallampe'],
  ds: ['A signal lamp on the shore spells out a message at you: <b>a dot is a thin ray, a dash a broad cone</b>, each aimed where you are going as it is shown. Read the rhythm and keep stepping aside.', 'Eine Signallampe am Ufer morst dir eine Nachricht zu: <b>ein Punkt ist ein dünner Strahl, ein Strich ein breiter Kegel</b>, jeder dorthin gezielt, wohin du gehst, wenn er erscheint. Lies den Rhythmus und tritt immer wieder zur Seite.'],
  make(T, d, q) { const words = ['.-..', '-.-.', '..-.', '.--.', '-..-', '--.-', '.-.-', '-...'], msg = [lgPick(words), lgPick(words), lgPick(words)].join(' '), unit = .34 - q * .04, p = lgWall(randi(0, 3), rand(25, 75), 1);
    let t = 0;
    for (const ch of msg) { if (ch === ' ') { t += unit * 1.6; continue; } const dash = ch === '-';
      T.at(t, () => { const a = lgAim(p.x, p.y, .3); if (dash) Z.wedge(p.x, p.y, a, .34, 160, { th: 'sea', on: .4, bang: [p.x, p.y], snd: 'zap' }); else Z.beam(p.x, p.y, a, 3, { th: 'sea', on: .22, snd: 'tick' }); });
      t += dash ? unit * 1.5 : unit; }
    Z.src(p.x, p.y, { th: 'sea', on: t + .4 });
    T.hold(t + twarn(1) + .6); } });

tpDef({ id: 'stormbolts', ch: 6, th: 'void', ic: 'beam', n: ['Storm Bolts', 'Sturmblitze'],
  ds: ['Lightning forks down out of the storm: <b>every bolt and its branch are traced first</b>, then strike from the top down, and the ground where the bolt lands bursts. Stand clear of the whole fork.', 'Blitze gabeln sich aus dem Sturm herab: <b>jeder Blitz samt Verästelung ist vorgezeichnet</b>, dann schlägt er von oben nach unten ein, und der Boden, wo er auftrifft, birst. Bleib der ganzen Gabelung fern.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2), dt = .78 - q * .08;
    T.every(0, n, dt, () => { const P = lgLead(.45), x0 = lgC(P.x + rand(-30, 30), 8), pts = [[x0, -3]], segs = 7;
      for (let k = 1; k <= segs; k++) { const f = k / segs; pts.push([k === segs ? P.x : lerp(x0, P.x, f) + rand(-7, 7), lerp(-3, P.y, f)]); }
      Z.poly(pts, 2.6, { th: 'void', on: .3, run: .14, snd: 'thunder' });
      const b0 = pts[randi(2, 4)], ba = Math.atan2(P.y - b0[1], P.x - b0[0]) + lgSgn() * rand(.7, 1.1), bl = rand(18, 28), br = [b0];
      for (let k = 1; k <= 3; k++) br.push([b0[0] + Math.cos(ba) * bl * k / 3 + rand(-3, 3), b0[1] + Math.sin(ba) * bl * k / 3 + rand(-3, 3)]);
      Z.poly(br, 1.8, { th: 'void', warn: twarn(1) + .06, on: .3, run: .1, bang: false, snd: 'none' });
      Z.disc(P.x, P.y, 6.5, { th: 'void', warn: twarn(1) + .14, on: .3, bang: false, snd: 'burst' }); });
    T.hold(n * dt + twarn(1) + .7); } });

tpDef({ id: 'breakingwave', ch: 6, th: 'sea', ic: 'band', n: ['Breaking Waves', 'Brechende Wellen'],
  ds: ['Great waves roll in across the shore from every side, <b>each with one low place where it breaks</b>. Line up with the break before the wave reaches you.', 'Gewaltige Wellen rollen von allen Seiten über das Ufer herein, <b>jede mit einer niedrigen Stelle, wo sie bricht</b>. Stell dich vor die Bruchstelle, bevor die Welle dich erreicht.'],
  make(T, d, q) { const n = 4 + Math.round(q * 1.5), per = 1.35 - q * .12, th = 9, trav = 1.5 - q * .2, gw = 16, s0 = randi(0, 3);
    T.every(0, n, per, (i) => { const side = (s0 + i) % 4, hor = side % 2 === 0, me = hor ? H.x : H.y, g0 = lgC(me + lgSgn() * rand(12, 28), gw / 2 + 3), fwd = side === 0 || side === 3, from = fwd ? -2 : 100 - th + 2, dist = fwd ? 106 : -106;
      for (const [u0, u1] of [[-2, g0 - gw / 2], [g0 + gw / 2, 102]]) { if (u1 - u0 < 1) continue; const o = { th: 'sea', on: trav, snd: u0 < 0 ? 'impact' : 'none' };
        if (hor) Z.mband(u0, from, u1 - u0, th, 0, dist, o); else Z.mband(from, u0, th, u1 - u0, dist, 0, o); } });
    T.hold(n * per + twarn(1) + trav + .3); } });

tpDef({ id: 'risingtide', ch: 6, th: 'sea', ic: 'band', n: ['Ebb and Flow', 'Ebbe und Flut'],
  ds: ['The tide floods in and drains away <b>again and again</b> while the sea throws rows of spray at you from the dry side. Keep above the water line and slip through the gaps in the spray.', 'Die Flut strömt herein und läuft wieder ab, <b>immer wieder</b>, während das Meer von der trockenen Seite Gischtreihen auf dich wirft. Bleib über der Wasserlinie und schlüpf durch die Lücken der Gischt.'],
  make(T, d, q) { const w = twarn(1.2), on = 6.4 + q * .8, side = tpFarWall(), d0 = 6, d1 = 46 + q * 6, om = TAU / (2.8 - q * .3), from = (side + 2) % 4, L = 7;
    const box = (dp) => (side === 0 ? { x: -2, y: -2, w: 104, h: dp + 2 } : side === 1 ? { x: 100 - dp, y: -2, w: dp + 2, h: 104 } : side === 2 ? { x: -2, y: 100 - dp, w: 104, h: dp + 2 } : { x: -2, y: -2, w: dp + 2, h: 104 });
    const e = Z.band(0, 0, 1, 1, { th: 'sea', warn: w, on, snd: 'burst' }); Object.assign(e, box(d0)); e.mv = (tt) => box(d0 + (d1 - d0) * (1 - Math.cos(om * Math.max(0, tt - e.warn))) / 2); e.wgeo = box(d1);
    T.every(w + .6, Math.floor((on - 1) / .9), .9, () => { const me = clamp(Math.floor((side % 2 ? H.y : H.x) / (100 / L)), 0, L - 1), g = clamp(me + lgPick([-2, -1, 1, 2]), 0, L - 2);
      tpRow(from, L, [g, g + 1], .4, 20 + q * 4, { th: 'sea', sh: 'drop', r: 1.4 }); });
    T.hold(w + on + 2); } });

tpDef({ id: 'ravenv', ch: 6, th: 'void', ic: 'body', look: 'raven', n: ['Raven Flight', 'Rabenflug'],
  ds: ['Ravens cross the shore in a <b>V formation with an open point</b>, aimed beside you. Duck into the mouth of the V or get clear of its arms.', 'Raben überqueren das Ufer in einer <b>V-Formation mit offener Spitze</b>, die neben dich zielt. Duck dich in die Öffnung des V oder raus aus seinen Armen.'],
  make(T, d, q) { const n = 3 + Math.round(q), per = 1.5 - q * .1, k = 3, sp = 60 + q * 10, gap = 7.5, back = 6.5;
    T.every(0, n, per, () => { const P = lgLead(.6), side = randi(0, 3), a = tpIn(side) + rand(-.35, .35), ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, off = lgSgn() * rand(8, 13), c = lgCross(P.x + nx * off, P.y + ny * off, a, 14), du = (c.len + 30) / sp;
      for (let j = -k; j <= k; j++) { if (!j) continue; const o2 = j * gap, bk = Math.abs(j) * back, sx = c.x0 + nx * o2 - ux * bk, sy = c.y0 + ny * o2 - uy * bk;
        Z.body((u) => ({ x: sx + ux * sp * Math.min(u, du), y: sy + uy * sp * Math.min(u, du) }), 2.6, { th: 'void', look: 'raven', on: du, snd: j === 1 ? 'spin' : 'none' }); } });
    T.hold(n * per + twarn(1) + 2.6); } });

tpDef({ id: 'widowlament', ch: 6, th: 'void', ic: 'ring', n: ['The Widow\'s Lament', 'Die Klage der Witwe'],
  ds: ['The widow wails from the cliff and her cries spread as rings: <b>stand still through a blue ring, keep moving through an orange one</b>, and slip through the gap of a red one.', 'Die Witwe klagt von der Klippe, und ihre Schreie breiten sich als Ringe aus: <b>steh still in einem blauen Ring, bleib in Bewegung in einem orangen</b>, und schlüpf durch die Lücke eines roten.'],
  make(T, d, q) { const n = 6 + Math.round(q * 2), dt = .95 - q * .08, p = lgWall(randi(0, 3), rand(25, 75), 4), sp = 2.1, kinds = [];
    for (let i = 0; i < n; i++) kinds.push(i % 3 === 2 ? 'red' : lgPick(['still', 'move']));
    Z.src(p.x, p.y, { th: 'void', on: n * dt + 1.2 });
    T.every(0, n, dt, (i) => { const kd = kinds[i], o = { th: 'void', on: sp, snd: 'gong' };
      if (kd === 'red') Z.ring(p.x, p.y, 3, 140, 4.5, Object.assign(o, { gaps: [[lgAim(p.x, p.y) + lgSgn() * rand(.25, .5), .5]] }));
      else Z.ring(p.x, p.y, 3, 140, 8, Object.assign(o, { pale: kd })); });
    T.hold(n * dt + twarn(1) + sp + .3); } });

tpDef({ id: 'flares', ch: 6, th: 'amber', ic: 'shot', sh: 'spark', n: ['Distress Flares', 'Notsignale'],
  ds: ['Flares are fired up from the boats below and <b>burst into rings of sparks</b> where they stop; each ring keeps one gap. Watch where a flare slows, then find its gap.', 'Von den Booten unten werden Leuchtkugeln abgefeuert, die <b>dort, wo sie anhalten, zu Funkenringen zerplatzen</b>; jeder Ring hat eine Lücke. Achte darauf, wo eine Leuchtkugel langsamer wird, dann such ihre Lücke.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2), dt = .8 - q * .06, t1 = .9, tb = t1 + .38;
    T.every(0, n, dt, () => { const P = lgLead(.6); let tx = 50, ty = 50, x0 = 50;
      for (let g = 0; g < 12; g++) { const a = rand(0, TAU), r = rand(16, 24); tx = lgC(P.x + Math.cos(a) * r, 12); ty = lgC(P.y + Math.sin(a) * r, 12); x0 = lgC(tx + rand(-15, 15), 6); if (segPointDist(x0, 101, tx, ty, H.x, H.y) > 7) break; } // its climb never crosses you
      const v = tpToss(x0, 101, tx, ty, t1), gap = Math.atan2(H.y - ty, H.x - tx) + lgSgn() * rand(.4, .9);
      S(x0, 101, v.vx, v.vy, 1.6, { th: 'amber', sh: 'spark', spT: tb, lgb: B_.all(B_.brake(t1), B_.at(tb, (b) => { b._sp = 1; tpRingW(b.x, b.y, 16, 2.2, .3, 19 + q * 4, gap, .9, { th: 'amber', sh: 'spark', r: 1.05 }); b.x = 999; b._f = true; lgS('burst'); })) });
      lgS('fireball'); });
    T.hold(n * dt + tb + 3.2); } });

tpDef({ id: 'bellbuoys', ch: 6, th: 'sea', ic: 'ring', n: ['Bell Buoys', 'Glockenbojen'],
  ds: ['Buoys bob on the swell and <b>each toll sends out a ring with one gap</b>. Several rings cross at once: pass through their gaps one after another.', 'Bojen schaukeln auf der Dünung, und <b>jeder Glockenschlag schickt einen Ring mit einer Lücke aus</b>. Mehrere Ringe kreuzen sich gleichzeitig: geh nacheinander durch ihre Lücken.'],
  make(T, d, q) { const B = [], n = 7 + Math.round(q * 2), dt = .62 - q * .06;
    for (let g = 0; g < 200 && B.length < 3; g++) { const x = rand(12, 88), y = rand(12, 88); if (Math.hypot(x - H.x, y - H.y) > 30 && B.every((p) => Math.hypot(p.x - x, p.y - y) > 35)) B.push({ x, y }); }
    for (const p of B) Z.src(p.x, p.y, { th: 'sea', on: n * dt + .8 });
    T.every(.3, n, dt, (i) => { const p = B[i % B.length]; if (!p) return; Z.ring(p.x, p.y, 3, 130, 3.6, { th: 'sea', on: 1.9, gaps: [[lgAim(p.x, p.y) + lgSgn() * rand(.15, .45), .55]], snd: 'gong' }); });
    T.hold(.3 + n * dt + twarn(1) + 2.1); } });

tpDef({ id: 'lanternward', ch: 6, th: 'amber', ic: 'disc', n: ['The Widow\'s Lantern', 'Die Laterne der Witwe'],
  ds: ['The storm burns everywhere but in the <b>pool of light under the widow\'s lantern</b>, and the lantern <b>swings</b> on its hook, ever wider. Sway with it.', 'Der Sturm brennt überall außer im <b>Lichtkreis unter der Laterne der Witwe</b>, und die Laterne <b>schwingt</b> an ihrem Haken, immer weiter. Schwing mit ihr.'],
  make(T, d, q) { const w = twarn(1.3), on = 5 + q * .6, px = clamp(H.x, 25, 75), Lp = clamp(H.y + 4, 40, 62), A = .4 + q * .08, om = 1.7 + q * .2, r0 = 12;
    const at = (tt) => { const u = Math.max(0, tt - w), th = A * Math.sin(om * u) * Math.min(1, u / 1.2); return { x: px + Math.sin(th) * Lp, y: -4 + Math.cos(th) * Lp }; };
    Z.inv((tt) => { const p = at(tt), u = Math.max(0, tt - w); return [{ k: 'disc', x: p.x, y: p.y, r: r0 - 2 * clamp(u / on, 0, 1) + .6 * Math.sin(u * 5) }]; }, { th: 'amber', warn: w, on, snd: 'burst' });
    T.hold(w + on + .3); } });

tpDef({ id: 'twinbeacons', ch: 6, th: 'sea', ic: 'beam', n: ['Twin Beacons', 'Zwillingsfeuer'],
  ds: ['Two lighthouses stand at the corners of the shore and <b>sweep their beams across where you are, in turn</b>. Each sweep is drawn first: step out of its fan.', 'Zwei Leuchttürme stehen an den Ecken des Ufers und <b>fegen abwechselnd ihre Strahlen über deinen Platz</b>. Jeder Schwung ist vorgezeichnet: tritt aus seinem Fächer.'],
  make(T, d, q) { const c = lgPick([[[0, 0], [100, 0]], [[0, 100], [100, 100]], [[0, 0], [0, 100]], [[100, 0], [100, 100]]]), n = 5 + Math.round(q * 2), dt = 1.15 - q * .1, dur = .8 - q * .1;
    c.forEach(([x, y]) => Z.src(x === 0 ? 3 : 97, y === 0 ? 3 : 97, { th: 'sea', on: n * dt + 1.6 }));
    T.every(0, n, dt, (i) => { const [px, py] = c[i % 2], pa = Math.atan2(H.y - py, H.x - px) + rand(-.18, .18), rev = Math.random() < .5, a0 = pa - .4, a1 = pa + .4;
      Z.sweep(px, py, rev ? a1 : a0, rev ? a0 : a1, 3.4, dur, { th: 'sea', snd: 'zap' }); });
    T.hold(n * dt + twarn(1) + dur + .3); } });

tpDef({ id: 'harpoons', ch: 6, th: 'sea', ic: 'beam', n: ['Harpoon Lines', 'Harpunenleinen'],
  ds: ['Whalers hurl harpoons at you from the walls, and <b>each line stays taut across the shore</b> for a while. Do not let the lines fence you in: go round their ends.', 'Walfänger schleudern von den Wänden Harpunen auf dich, und <b>jede Leine bleibt eine Weile straff über dem Ufer</b>. Lass dich von den Leinen nicht einzäunen: geh um ihre Enden herum.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2), dt = .75 - q * .07, stay = 2.2 + q * .4, sp = 95;
    T.every(0, n, dt, () => { const P = lgLead(.4), dw = [P.y, 100 - P.x, 100 - P.y, P.x], ok = [0, 1, 2, 3].filter((s) => dw[s] > 26), side = lgPick(ok.length ? ok : [tpFarWall()]);
      const A = lgWall(side, side % 2 ? lgC(P.y + rand(-30, 30), 10) : lgC(P.x + rand(-30, 30), 10), 0), a = Math.atan2(P.y - A.y, P.x - A.x), L = Math.hypot(P.x - A.x, P.y - A.y) + 10;
      Z.poly([[A.x, A.y], [A.x + Math.cos(a) * L, A.y + Math.sin(a) * L]], 1.8, { th: 'sea', on: L / sp + stay, run: L / sp, snd: 'zap' }); });
    T.hold(n * dt + twarn(1) + 1 + stay + .3); } });

tpDef({ id: 'tentacles', ch: 6, th: 'void', ic: 'body', look: 'serpent', n: ['Deep Tentacles', 'Tentakel der Tiefe'],
  ds: ['Tentacles rise from the deep at the edges of the shore and <b>curl in toward you</b>, their whole reach traced first. Stay out of the curl, and mind the tip at its end.', 'Tentakel steigen an den Rändern des Ufers aus der Tiefe und <b>krümmen sich zu dir herein</b>, ihre ganze Reichweite ist vorgezeichnet. Bleib aus der Krümmung und achte auf die Spitze an ihrem Ende.'],
  make(T, d, q) { const n = 4 + Math.round(q * 2), dt = .95 - q * .08, dur = 1.3;
    T.every(0, n, dt, () => { const P = lgLead(.5), side = randi(0, 3), A = tpWallOut(side, side % 2 ? lgC(P.y + rand(-25, 25), 10) : lgC(P.x + rand(-25, 25), 10), 4), a = Math.atan2(P.y - A.y, P.x - A.x), D = Math.hypot(P.x - A.x, P.y - A.y) + 6, cs = lgSgn() * rand(.6, 1.0);
      const path = (u) => { const k = clamp(u / dur, 0, 1), e2 = 1 - (1 - k) * (1 - k), bow = Math.sin(Math.PI * e2) * D * .35 * cs; return { x: A.x + Math.cos(a) * D * e2 - Math.sin(a) * bow, y: A.y + Math.sin(a) * D * e2 + Math.cos(a) * bow }; };
      Z.body(path, 3, { th: 'void', look: 'serpent', on: dur, n: 9, lag: .06, snd: 'spin' }); });
    T.hold(n * dt + twarn(1) + dur + .8); } });

tpDef({ id: 'saltspray', ch: 6, th: 'sea', ic: 'shot', sh: 'drop', n: ['Salt Spray', 'Salzgischt'],
  ds: ['Waves crash on the rocks below and <b>throw up a line of spray that rises to your height and falls back</b>, spreading as it goes. Step above its peak, or through a gap between the drops.', 'Wellen brechen an den Felsen unten und <b>werfen eine Gischtlinie hoch, die bis zu deiner Höhe steigt und zurückfällt</b> und sich dabei auffächert. Tritt über ihren Scheitel oder durch eine Lücke zwischen den Tropfen.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2), dt = .85 - q * .07, ay = 30 + q * 6, E = [];
    T.every(0, n, dt, (i) => { const x0 = lgC(H.x + lgSgn() * rand(20, 40), 6); E[i] = x0; Z.src(x0, 96, { th: 'sea', on: .2 }); });
    for (let i = 0; i < n; i++) T.at(i * dt + twarn(1), () => { const x0 = E[i]; if (x0 == null) return; const K = R.speedK || 1, pk = clamp(100 - H.y + rand(-2, 3), 28, 94), vy = -Math.sqrt(2 * ay * pk), Tf = -2 * vy / (ay * K), dir = Math.sign(H.x - x0) || 1;
      for (let k = 0; k < 7; k++) S(x0, 99, dir * (6 + k * 14) / (K * Tf), vy, 1.3, { th: 'sea', sh: 'drop', ay }); lgS('burst'); });
    T.hold(n * dt + twarn(1) + 3.6); } });

tpDef({ id: 'castnet', ch: 6, th: 'sea', ic: 'beam', n: ['Cast Net', 'Wurfnetz'],
  ds: ['Fishermen cast a net over the shore: <b>its cords strike in a grid</b>, and you are safe only inside a mesh. Then it is <b>cast again half a mesh over</b>: step across into the new meshes.', 'Fischer werfen ein Netz über das Ufer: <b>seine Schnüre schlagen als Gitter ein</b>, und sicher bist du nur in einer Masche. Dann wird es <b>um eine halbe Masche versetzt neu geworfen</b>: tritt hinüber in die neuen Maschen.'],
  make(T, d, q) { const m = 17, w = 2.4, casts = 4 + Math.round(q), per = 1.05 - q * .1; let ox = rand(0, m), oy = rand(0, m);
    T.every(0, casts, per, (i) => { if (i) { ox = (ox + m / 2) % m; oy = (oy + m / 2) % m; } const o = { th: 'sea', on: .3, bang: false, snd: 'none' };
      for (let x = ox; x < 101; x += m) Z.col(x, w, Object.assign({}, o, { snd: x === ox ? 'crack' : 'none' }));
      for (let y = oy; y < 101; y += m) Z.row(y, w, o); });
    T.hold(casts * per + twarn(1) + .5); } });

tpDef({ id: 'broadside', ch: 6, th: 'void', ic: 'body', look: 'ship', n: ['Broadside', 'Breitseite'],
  ds: ['A warship sails along the far edge of the shore and <b>fires broadsides</b>: each volley of cannonballs lands in a line across your path, with one gap. Find the gap or get off the line before the shells come down.', 'Ein Kriegsschiff segelt am fernen Rand des Ufers entlang und <b>feuert Breitseiten</b>: jede Salve Kanonenkugeln schlägt in einer Linie quer über deinen Weg ein, mit einer Lücke. Finde die Lücke oder verlass die Linie, bevor die Kugeln einschlagen.'],
  make(T, d, q) { const side = tpFarWall(), dur = 6.4 + q * .6, dir = lgSgn(), vol = 5 + Math.round(q), per = 1.05 - q * .08, w = twarn(1.1), hor = side % 2 === 0;
    const s0 = lgWall(side, dir > 0 ? -8 : 108, 4), s1 = lgWall(side, dir > 0 ? 108 : -8, 4), path = (u) => ({ x: lerp(s0.x, s1.x, clamp(u / dur, 0, 1)), y: lerp(s0.y, s1.y, clamp(u / dur, 0, 1)) });
    const ship = Z.body(path, 4.5, { th: 'void', look: 'ship', warn: w, on: dur, snd: 'impact' });
    T.every(w + .3, vol, per, () => { const P = lgLead(.4), dep = hor ? P.y : P.x, mu = hor ? P.x : P.y, sp = 15, gapAt = mu + lgSgn() * rand(10, 20), g = LG.geo(ship, ship.t), from = [g.x, g.y];
      for (let u = 4 + rand(0, 4); u < 98; u += sp) { if (Math.abs(u - gapAt) < sp * .6) continue; Z.shell(hor ? u : dep, hor ? dep : u, 6.5, from, { th: 'void', warn: twarn(1.1), on: .3, bang: false, snd: u < 15 ? 'impact' : 'none' }); }
      lgS('thunder'); });
    T.hold(w + .3 + vol * per + twarn(1.1) + .5); } });

tpDef({ id: 'whalebreach', ch: 6, th: 'sea', ic: 'body', look: 'fish', n: ['Whale Breach', 'Walsprung'],
  ds: ['A whale <b>breaches across the shore in a great arc</b> and dives back in, and the splash where it lands spreads as a ring with one gap. Keep off its arc, then take the gap.', 'Ein Wal <b>springt in einem gewaltigen Bogen über das Ufer</b> und taucht wieder ein, und das Platschen, wo er landet, breitet sich als Ring mit einer Lücke aus. Bleib aus seinem Bogen, dann nimm die Lücke.'],
  make(T, d, q) { const n = 3 + Math.round(q), per = 1.75 - q * .12, dur = 1.1, r = 6.5;
    T.every(0, n, per, () => { const P = lgLead(.5), a = rand(0, TAU), A = { x: lgC(P.x - Math.cos(a) * 34, 6), y: lgC(P.y - Math.sin(a) * 34, 6) }, B2 = { x: lgC(P.x + Math.cos(a) * 34, 6), y: lgC(P.y + Math.sin(a) * 34, 6) }, bow = lgSgn() * 10;
      const nx = -(B2.y - A.y), ny = B2.x - A.x, nl = Math.hypot(nx, ny) || 1, path = (u) => { const k = clamp(u / dur, 0, 1), b = Math.sin(Math.PI * k) * bow; return { x: lerp(A.x, B2.x, k) + nx / nl * b, y: lerp(A.y, B2.y, k) + ny / nl * b }; };
      Z.body(path, r, { th: 'sea', look: 'fish', on: dur, snd: 'impact' });
      Z.ring(B2.x, B2.y, 4, 90, 3.2, { th: 'sea', warn: twarn(1) + dur, on: 1.3, gaps: [[Math.atan2(A.y - B2.y, A.x - B2.x) + lgSgn() * rand(.3, .7), .9]], bang: false, snd: 'burst' }); });
    T.hold(n * per + twarn(1) + dur + 1.6); } });

tpDef({ id: 'sirensong', ch: 6, th: 'rose', ic: 'shot', sh: 'note', n: ['Siren Song', 'Sirenengesang'],
  ds: ['A siren sings from the rocks on the far side and her song <b>draws you toward her</b>, while her notes weave out at you. Pull away against the song, slip between the notes, and keep off her burning rocks.', 'Eine Sirene singt von den Felsen auf der anderen Seite, und ihr Gesang <b>zieht dich zu ihr hin</b>, während ihre Töne sich zu dir schlängeln. Zieh dich gegen den Gesang weg, schlüpf zwischen den Tönen hindurch und bleib von ihren brennenden Felsen weg.'],
  make(T, d, q) { const side = tpFarWall(), w = twarn(1.2), on = 5.6 + q * .6, pull = 15 + q * 5, v = tpIn(side), p = lgWall(side, rand(30, 70), 3), dep = 11;
    Z.wind(-Math.cos(v) * pull, -Math.sin(v) * pull, { th: 'rose', warn: w, on });
    const bx = side === 0 ? [-2, -2, 104, dep + 2] : side === 1 ? [100 - dep, -2, dep + 2, 104] : side === 2 ? [-2, 100 - dep, 104, dep + 2] : [-2, -2, dep + 2, 104];
    Z.band(bx[0], bx[1], bx[2], bx[3], { th: 'rose', warn: w, on, snd: 'none' });
    T.every(w + .2, Math.floor((on - .6) / .75), .75, (i) => { S_fan(p.x, p.y, lgAim(p.x, p.y, .2), 4, .8, 22 + q * 4, 1.4, { th: 'rose', sh: 'note', lgb: B_.snake(.5, 6, i % 2 ? Math.PI / 2 : -Math.PI / 2) }); lgS('note', i % 5); });
    T.hold(w + on + 2.4); } });

tpDef({ id: 'widowsbeacon', ch: 6, th: 'void', ic: 'beam', n: ['The Widow\'s Beacon', 'Das Leuchtfeuer der Witwe'],
  ds: ['The great beacon in the middle of the shore turns, <b>its two beams reaching almost to the walls</b>, while the sea throws rows of spray at you from every side. Keep out of the beams\' reach or slip between them, and through the gaps in the spray.', 'Das große Leuchtfeuer in der Mitte des Ufers dreht sich, <b>seine zwei Strahlen reichen fast bis an die Wände</b>, während das Meer von allen Seiten Gischtreihen auf dich wirft. Bleib außer Reichweite der Strahlen oder schlüpf zwischen ihnen hindurch, und durch die Lücken der Gischt.'],
  make(T, d, q) { const w = twarn(1.3), on = 7.4 + q * .8, R0 = 40, wv = lgSgn() * (1.1 + q * .25), a0 = rand(0, TAU);
    for (let k = 0; k < 2; k++) Z.spoke(50, 50, R0, a0 + k * Math.PI, wv, 4, { th: 'void', warn: w, on, bang: false, snd: k ? 'none' : 'zap' });
    Z.src(50, 50, { th: 'void', warn: .3, on: w + on - .3 });
    let s = randi(0, 3);
    T.every(w + .4, Math.floor((on - .6) / .95), .95, () => { s = (s + lgPick([1, 2, 3])) % 4; const L = 10, me = clamp(Math.floor((s % 2 ? H.y : H.x) / 10), 0, L - 1), g = clamp(me + lgPick([-2, -1, 1, 2]), 0, L - 2);
      tpRow(s, L, [g, g + 1], .45, 22 + q * 4, { th: 'sea', sh: 'drop', r: 1.3 }); lgS('rumble', .3); });
    T.hold(w + on + 2.4); } });
