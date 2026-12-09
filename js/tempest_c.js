'use strict';
// =====================================================================
// SILENT SOULS v78 - tempest, part three: the new attacks of chapters 7-8 (engine in tempest.js).
// =====================================================================

// ================================================================ chapter 7: the Ash Meridian (moon, pale, amber and gold)
tpDef({ id: 'clockhands', ch: 7, th: 'moon', ic: 'beam', n: ['The Clock Face', 'Das Zifferblatt'],
  ds: ['You stand on a great clock face: <b>its two hands turn</b>, the long one fast, and <b>wherever you shelter beyond their reach, the hour chimes</b> and burns. Duck back in between the hands, then out again.', 'Du stehst auf einem riesigen Zifferblatt: <b>seine zwei Zeiger drehen sich</b>, der lange schnell, und <b>wo immer du außerhalb ihrer Reichweite Schutz suchst, schlägt die Stunde</b> und brennt. Duck dich zwischen den Zeigern wieder hinein, dann wieder hinaus.'],
  make(T, d, q) { const w = twarn(1.3), on = 6.6 + q * .8, wm = lgSgn() * (1.35 + q * .25), a0 = rand(0, TAU);
    Z.spoke(50, 50, 43, a0, wm, 3, { th: 'moon', warn: w, on, snd: 'spin' });
    Z.spoke(50, 50, 26, a0 + rand(1.5, 4.5), wm * .32, 4.6, { th: 'moon', warn: w, on, snd: 'none' });
    T.every(w + .5 - twarn(1), Math.floor((on - .8) / 1.35), 1.35, () => { if (Math.hypot(H.x - 50, H.y - 50) > 38) Z.disc(H.x, H.y, 15, { th: 'moon', on: .35, snd: 'gong' }); });
    T.hold(w + on + .3); } });

tpDef({ id: 'stoptime', ch: 7, th: 'pale', ic: 'shot', sh: 'needle', n: ['Stopped Time', 'Angehaltene Zeit'],
  ds: ['Knives are thrown at you from every side, and then <b>time stops</b>: every knife hangs still, <b>turns to face you</b>, and they all fly again at once. Use the stillness to get out of their line.', 'Messer werden von allen Seiten auf dich geworfen, und dann <b>bleibt die Zeit stehen</b>: jedes Messer hängt still, <b>dreht sich zu dir</b>, und alle fliegen gleichzeitig wieder los. Nutz die Stille, um aus ihrer Linie zu kommen.'],
  make(T, d, q) { const reps = 2 + Math.round(q * .6), per = 2.9 - q * .2, sp = 30 + q * 6, sp2 = 36 + q * 6, tS = 1.15;
    for (let r = 0; r < reps; r++) { const t0 = r * per;
      T.every(t0, 3, .22, (k) => { const side = (r + k) % 4, born = t0 + k * .22; for (let j = 0; j < 4; j++) { const p = lgWall(side, 15 + j * 23 + rand(-4, 4), 1), a = lgAim(p.x, p.y) + rand(-.25, .25);
          S(p.x, p.y, Math.cos(a) * .4, Math.sin(a) * .4, 1.2, { th: 'pale', sh: 'needle', lgb: B_.all(B_.launch(.3, sp), B_.stopAim(t0 + tS - born, .6, sp2, r ? .15 : 0)) }); } lgS('arrows'); });
      T.at(t0 + tS - .05, () => lgS('freeze')); }
    T.hold(reps * per + 2.6); } });

tpDef({ id: 'tickingclocks', ch: 7, th: 'amber', ic: 'shot', sh: 'glyph', n: ['Ticking Clocks', 'Tickende Uhren'],
  ds: ['Little clocks are set down around you and <b>count down: three, two, one</b>. Then each bursts into a ring of sparks with <b>one gap</b>. Mind which clock goes next and stand in its gap.', 'Kleine Uhren werden um dich abgestellt und <b>zählen herunter: drei, zwei, eins</b>. Dann zerplatzt jede zu einem Funkenring mit <b>einer Lücke</b>. Achte darauf, welche Uhr als Nächste dran ist, und stell dich in ihre Lücke.'],
  make(T, d, q) { const n = 6 + Math.round(q * 2), dt = .55 - q * .05, step = .5, t1 = .55, tb = t1 + 3 * step;
    T.every(0, n, dt, () => { const P = lgLead(.3), a = rand(0, TAU), r = rand(16, 26), x = lgC(P.x + Math.cos(a) * r, 8), y = lgC(P.y + Math.sin(a) * r, 8), x0 = x + Math.cos(a) * 45, y0 = y + Math.sin(a) * 45, v = tpToss(x0, y0, x, y, t1);
      S(x0, y0, v.vx, v.vy, 1.7, { th: 'amber', sh: 'glyph', ch: '3', spT: tb, lgb: B_.all(B_.brake(t1), (b) => { if (b._sp) return; const k = b.t - t1; if (k > 0) { const c = String(3 - Math.min(2, Math.floor(k / step))); if (b.ch !== c) { b.ch = c; lgS('tick'); } } },
        B_.at(tb, (b) => { b._sp = 1; tpRingW(b.x, b.y, 14, 2, .25, 20 + q * 4, Math.atan2(H.y - b.y, H.x - b.x) + lgSgn() * rand(.3, .6), .8, { th: 'amber', sh: 'spark', r: 1.05 }); b.x = 999; b._f = true; lgS('burst'); })) }); });
    T.hold(n * dt + tb + 2.8); } });

tpDef({ id: 'cuckoo', ch: 7, th: 'amber', ic: 'body', look: 'raven', n: ['Cuckoo Clocks', 'Kuckucksuhren'],
  ds: ['Little doors open in the walls and <b>cuckoos shoot out across the dial and back</b>, one after another; each run is drawn first. Step off its line before it comes, and stay off until it is home.', 'In den Wänden öffnen sich kleine Türen, und <b>Kuckucke schießen quer über das Zifferblatt und zurück</b>, einer nach dem anderen; jeder Flug ist vorgezeichnet. Tritt vor ihm von seiner Linie und bleib weg, bis er zurück ist.'],
  make(T, d, q) { const n = 7 + Math.round(q * 3), dt = .5 - q * .05, out = .55, hold = .12;
    T.every(0, n, dt, () => { const P = lgLead(.45), dw = [P.y, 100 - P.x, 100 - P.y, P.x], ok = [0, 1, 2, 3].filter((s) => dw[s] > 22), side = lgPick(ok.length ? ok : [tpFarWall()]), A = lgWall(side, side % 2 ? P.y : P.x, -1), a = tpIn(side), L = Math.min(dw[side] + 14, 84);
      const path = (u) => { const k = u < out ? 1 - Math.pow(1 - u / out, 2) : u < out + hold ? 1 : Math.max(0, 1 - Math.pow((u - out - hold) / out, 2)); return { x: A.x + Math.cos(a) * L * k, y: A.y + Math.sin(a) * L * k }; };
      Z.body(path, 2.8, { th: 'amber', look: 'raven', on: out * 2 + hold, snd: 'chirp' }); });
    T.hold(n * dt + twarn(1) + 1.4); } });

tpDef({ id: 'escapement', ch: 7, th: 'gold', ic: 'ring', n: ['The Escapement', 'Die Hemmung'],
  ds: ['A toothed wheel stands round the middle of the dial and <b>ticks round a notch at a time</b>. In turns, <b>its inside burns, then its outside</b>: slip through a gap in the wheel each time, in time with the ticks.', 'Ein gezahntes Rad steht um die Mitte des Zifferblatts und <b>tickt Kerbe um Kerbe weiter</b>. Abwechselnd <b>brennt sein Inneres, dann sein Äußeres</b>: schlüpf jedes Mal durch eine Lücke im Rad, im Takt der Ticks.'],
  make(T, d, q) { const w = twarn(1.3), on = 6.8 + q * .6, R1 = 27, tk = 3.4, G = 3, gw = .52, tick = .5, stp = TAU / 12, a0 = rand(0, TAU), dir = lgSgn(), per = 1.4 - q * .08;
    const ring = Z.ring(50, 50, R1, R1, tk, { th: 'gold', warn: w, on, snd: 'gong' });
    const gapsAt = (tt) => { const u = Math.max(0, tt - w), k = Math.floor(u / tick), f = clamp((u - k * tick) / .08, 0, 1), a = a0 + dir * stp * (k + f); return Array.from({ length: G }, (_, i) => [a + i * TAU / G, gw]); };
    ring.gaps = gapsAt(0); const m0 = ring.mv; ring.mv = (tt) => Object.assign(m0(tt), { gaps: gapsAt(tt) });
    const first = Math.hypot(H.x - 50, H.y - 50) < R1 ? 0 : 1; // the first strike falls on the side you are on
    T.every(w + .7 - twarn(1), Math.floor((on - .7) / per), per, (i) => { if ((i + first) % 2 === 0) Z.disc(50, 50, R1 - tk / 2 - .2, { th: 'gold', on: .4, snd: 'burst' }); else Z.inv([{ k: 'disc', x: 50, y: 50, r: R1 - tk / 2 - .4 }], { th: 'gold', on: .4, snd: 'burst' }); });
    T.hold(w + on + .3); } });

tpDef({ id: 'nightstair', ch: 7, th: 'moon', ic: 'band', n: ['The Night Stair', 'Die Nachttreppe'],
  ds: ['Only the <b>steps of a stair</b> are safe, and the stair <b>climbs</b>: its lowest steps blink and sink, new ones rise ahead, and the stair turns where it meets a wall. Keep climbing, and step aside from the falling stars.', 'Nur die <b>Stufen einer Treppe</b> sind sicher, und die Treppe <b>steigt</b>: ihre untersten Stufen blinken und versinken, vorn erheben sich neue, und an den Wänden biegt die Treppe ab. Steig immer weiter und weich den fallenden Sternen aus.'],
  make(T, d, q) { const w = twarn(1.3), on = 5.6 + q * .6, S0 = 17, gapS = 11, per = .52 - q * .06, N = 4, DIE = 1;
    const path = tpAlong(tpReflect(clamp(H.x, 10, 90), clamp(H.y, 10, 90), lgPick([.785, 2.356, -.785, -2.356]) + rand(-.2, .2), 12, 10, 90), 1);
    const step = (j) => { const p = path(j * gapS); return { k: 'band', x: p.x - S0 / 2, y: p.y - S0 / 2, w: S0, h: S0 }; };
    Z.inv((tt) => { const u = Math.max(0, tt - w), j0 = Math.floor(u / per), f = u / per - j0, out = [];
      for (let j = j0; j < j0 + N; j++) out.push(Object.assign(step(j), { die: clamp(1 - ((j + 1) * per - u) / DIE, 0, 1) })); // a step blinks for a second before it sinks
      if (f > .35) out.push(Object.assign(step(j0 + N), { pre: true }));
      return out; }, { th: 'moon', warn: w, on, snd: 'burst', notrack: true });
    T.every(w + .8, Math.floor((on - 1) / 1.2), 1.2, () => { const P = lgLead(.3); Z.shell(P.x, P.y, 6, 'sky', { th: 'moon', on: .3, snd: 'impact' }); });
    T.hold(w + on + .3); } });

tpDef({ id: 'secondhand', ch: 7, th: 'moon', ic: 'beam', n: ['The Second Hand', 'Der Sekundenzeiger'],
  ds: ['A long second hand <b>ticks after you</b> round the middle of the dial, each tick shown where you were going before it lands, while a short hour hand turns slowly. Keep circling and stay off both.', 'Ein langer Sekundenzeiger <b>tickt dir hinterher</b> um die Mitte des Zifferblatts, jeder Tick ist dort gezeigt, wohin du gingst, bevor er landet, während sich ein kurzer Stundenzeiger langsam dreht. Kreis weiter und bleib von beiden weg.'],
  make(T, d, q) { const n = 12 + Math.round(q * 4), dt = .4 - q * .04, w = twarn(1.2);
    Z.spoke(50, 50, 30, rand(0, TAU), lgSgn() * .7, 4.4, { th: 'moon', warn: w, on: n * dt + .4, snd: 'none' });
    T.every(.2, n, dt, () => { const P = lgLead(.5), a = Math.atan2(P.y - 50, P.x - 50); Z.seg(50, 50, 50 + Math.cos(a) * 76, 50 + Math.sin(a) * 76, 2.6, { th: 'moon', on: dt + .02, bang: false, snd: 'tick' }); });
    T.hold(.2 + n * dt + twarn(1) + .5); } });

tpDef({ id: 'owlgaze', ch: 7, th: 'moon', ic: 'beam', n: ['The Owl\'s Gaze', 'Der Blick der Eule'],
  ds: ['An owl watches from the wall and <b>its gaze burns where you were a moment ago</b>, following you. You cannot turn back through it while it stares: wait for <b>the owl to blink</b>, then cross. Now and then it screeches at where you are going.', 'Eine Eule beobachtet dich von der Wand, und <b>ihr Blick brennt dort, wo du eben noch warst</b>, und folgt dir. Solange sie starrt, kannst du nicht durch ihn zurück: warte, bis <b>die Eule blinzelt</b>, dann geh hindurch. Ab und zu kreischt sie dorthin, wohin du gehst.'],
  make(T, d, q) { const w = twarn(1.2), cyc = 4, hotT = 1.05 - q * .05, P = hotT + .55, lag = .55 - q * .1, side = tpFarWall(), p = lgWall(side, rand(35, 65), 1), R0 = R.t;
    for (let k = 0; k < cyc; k++) { const tHot = w + k * P, t0 = Math.max(0, tHot - twarn(1)); // each stare warns during the blink before it
      T.at(t0, () => { const e = Z.seg(p.x, p.y, p.x, p.y + 1, 2.6, { th: 'moon', warn: tHot - t0, on: hotT, bang: false, snd: k ? 'none' : 'zap' });
        e.mv = (tt) => { const h = tpHistAt(R0 + t0 + tt - lag), a = Math.atan2(h.y - p.y, h.x - p.x); return { x2: p.x + Math.cos(a) * 160, y2: p.y + Math.sin(a) * 160 }; }; Object.assign(e, e.mv(0)); }); }
    T.every(w + .7, Math.floor((cyc * P - .9) / 1.5), 1.5, () => { const a = lgAim(p.x, p.y, .3); Z.wedge(p.x, p.y, a, .28, 160, { th: 'moon', on: .32, bang: [p.x, p.y], snd: 'crack' }); });
    Z.body(() => ({ x: p.x, y: p.y }), 2.6, { th: 'moon', look: 'eye', warn: .2, on: w + cyc * P });
    T.hold(w + cyc * P + .3); } });

tpDef({ id: 'calendar', ch: 7, th: 'moon', ic: 'band', n: ['Days of the Month', 'Tage des Monats'],
  ds: ['The dial becomes a calendar and <b>the days burn one after another</b>, row by row, turning back at each end. Keep to the days already gone, and step aside when a date stamp falls.', 'Das Zifferblatt wird zum Kalender, und <b>die Tage brennen einer nach dem anderen</b>, Zeile für Zeile, an jedem Ende kehrt es um. Halte dich an die Tage, die schon vorbei sind, und weich aus, wenn ein Datumsstempel fällt.'],
  make(T, d, q) { const C = 7, Rw = 5, cw = 100 / C, ch = 100 / Rw, dt = .16 - q * .02, on = .5, flip = Math.random() < .5, back = Math.random() < .5;
    for (let k = 0; k < C * Rw; k++) { const r = Math.floor(k / C), c0 = k % C, c = r % 2 ? C - 1 - c0 : c0, row = back ? Rw - 1 - r : r, col = flip ? C - 1 - c : c;
      T.at(0, () => Z.band(col * cw, row * ch, cw, ch, { th: 'moon', warn: twarn(1) + k * dt, on, bang: false, snd: k % 7 ? 'none' : 'tick' })); }
    T.every(twarn(1) + 1.1, Math.floor((C * Rw * dt - .8) / 1.25), 1.25, () => { const P = lgLead(.3); Z.shell(P.x, P.y, 5.5, 'sky', { th: 'moon', on: .3, snd: 'impact' }); });
    T.hold(twarn(1) + C * Rw * dt + on + .3); } });

tpDef({ id: 'timerift', ch: 7, th: 'pale', ic: 'shot', sh: 'orb', n: ['Rift in Time', 'Zeitriss'],
  ds: ['Two rifts open in the dial. Everything thrown into the dark one <b>comes out of the pale one</b>, and leaves it <b>flying straight at you</b>. Watch the exit, not the throw.', 'Zwei Risse öffnen sich im Zifferblatt. Alles, was in den dunklen geworfen wird, <b>kommt aus dem fahlen heraus</b> und verlässt ihn <b>direkt auf dich zu</b>. Achte auf den Ausgang, nicht auf den Wurf.'],
  make(T, d, q) { const reps = 3, per = 1.9 - q * .15, k = 6, sp = 30 + q * 5, RF = [];
    for (let r = 0; r < reps; r++) {
      T.at(r * per, () => { const E = tpFar(34, 12); let A = tpFar(22, 14); for (let i = 0; i < 20 && Math.hypot(A.x - E.x, A.y - E.y) < 30; i++) A = tpFar(22, 14);
        let best = null; for (let s = 0; s < 4; s++) { const W0 = lgWall(s, s % 2 ? A.y : A.x, -2), dd = segPointDist(W0.x, W0.y, A.x, A.y, H.x, H.y); if (!best || dd > best.dd) best = { W0, dd }; } // thrown in from the wall that keeps the throw farthest from you
        RF[r] = { A, E, W0: best.W0 }; Z.src(A.x, A.y, { th: 'void', on: 1.7 }); Z.src(E.x, E.y, { th: 'pale', on: 1.7 }); });
      for (let j = 0; j < k; j++) T.at(r * per + twarn(1) + j * .13, () => { const F = RF[r]; if (!F) return; const { A, E, W0 } = F, a = Math.atan2(A.y - W0.y, A.x - W0.x);
        S(W0.x, W0.y, Math.cos(a) * sp, Math.sin(a) * sp, 1.3, { th: 'pale', sh: 'orb', lgb: (b) => { if (b._tp || Math.hypot(b.x - A.x, b.y - A.y) > 3.2) return; b._tp = 1; burstParts(b.x, b.y, 4, '#bfe6ff', 14, .25);
          const s = Math.hypot(b.vx, b.vy), aa = Math.atan2(H.y - E.y, H.x - E.x); b.x = E.x; b.y = E.y; b.vx = Math.cos(aa) * s; b.vy = Math.sin(aa) * s; burstParts(E.x, E.y, 4, '#bfe6ff', 14, .25); } }); if (!j) lgS('swap'); });
    }
    T.hold(reps * per + twarn(1) + 2.6); } });

tpDef({ id: 'bluehour', ch: 7, th: 'pale', ic: 'beam', n: ['The Blue Hour', 'Die Blaue Stunde'],
  ds: ['Two hands turn on the dial. <b>Stand still while the long blue hand passes over you, keep moving while the short orange one does</b>, and step out of the red hours that strike where you stand.', 'Zwei Zeiger drehen sich auf dem Zifferblatt. <b>Steh still, während der lange blaue Zeiger über dich streicht, bleib in Bewegung, wenn der kurze orange es tut</b>, und tritt aus den roten Stunden, die dort einschlagen, wo du stehst.'],
  make(T, d, q) { const w = twarn(1.3), on = 6.8 + q * .6, dir = lgSgn(), a0 = rand(0, TAU), dt = 1.3 - q * .1;
    Z.spoke(50, 50, 74, a0, dir * (1.15 + q * .15), 3.2, { th: 'pale', warn: w, on, pale: 'still', snd: 'swap' });
    Z.spoke(50, 50, 44, a0 + Math.PI, dir * .5, 4.4, { th: 'amber', warn: w, on, pale: 'move', snd: 'none' });
    T.every(w + .6 - twarn(1), Math.floor((on - .7) / dt), dt, () => { const P = lgLead(.25); Z.disc(lgC(P.x, 6), lgC(P.y, 6), 8.5, { th: 'blood', on: .32, snd: 'impact' }); });
    T.hold(w + on + .3); } });

tpDef({ id: 'owlfeathers', ch: 7, th: 'moon', ic: 'shot', sh: 'feather', n: ['Owl\'s Descent', 'Der Flug der Eule'],
  ds: ['A great owl swoops low across the dial, <b>its flight drawn first</b>, and sheds a row of feathers that <b>sway down</b> to the floor. Keep out of its dive, then slip through the gap in each falling row.', 'Eine große Eule stößt tief über das Zifferblatt herab, <b>ihr Flug ist vorgezeichnet</b>, und verliert eine Reihe Federn, die <b>schaukelnd zu Boden sinken</b>. Bleib aus ihrem Sturzflug, dann schlüpf durch die Lücke jeder fallenden Reihe.'],
  make(T, d, q) { const n = 4, dt = 1.15 - q * .1, fly = 1.25, NF = 15, vy = 16 + q * 2;
    for (let i = 0; i < n; i++) { const t0 = i * dt, dir = i % 2 ? -1 : 1, OW = {};
      T.at(t0, () => { const P = lgLead(.5), y0 = rand(6, 12), dip = clamp(P.y - 22, 10, 46);
        OW.path = (u) => { const s = clamp(u / fly, 0, 1); return { x: dir > 0 ? -6 + s * 112 : 106 - s * 112, y: y0 + (dip - y0) * Math.sin(Math.PI * s) }; };
        OW.gap = lgC(P.x + lgSgn() * rand(12, 24), 10); Z.body(OW.path, 3, { th: 'moon', look: 'raven', on: fly, snd: 'chirp' }); });
      for (let j = 1; j < NF; j++) T.at(t0 + twarn(1) + fly * j / NF, () => { if (!OW.path) return; const p = OW.path(fly * j / NF); if (p.x < 2 || p.x > 98 || Math.abs(p.x - OW.gap) < 9) return;
        S(p.x, p.y + 2, 0, vy, 1.25, { th: 'moon', sh: 'feather', lgb: B_.snake(.7, 3.3, (j % 2 ? 1 : -1) * Math.PI / 2) }); }); }
    T.hold(n * dt + twarn(1) + fly + 3); } });

tpDef({ id: 'meridians', ch: 7, th: 'gold', ic: 'beam', n: ['Meridian Lines', 'Meridianlinien'],
  ds: ['The meridians of a vast unseen sphere <b>turn across the dial</b> and sweep over you one after another, and <b>each line has one break</b> at its own height. Be at the break when its line comes.', 'Die Meridiane einer riesigen, unsichtbaren Kugel <b>drehen sich über das Zifferblatt</b> und fegen einer nach dem anderen über dich, und <b>jede Linie hat eine Lücke</b> auf eigener Höhe. Sei an der Lücke, wenn ihre Linie kommt.'],
  make(T, d, q) { const w = twarn(1.3), on = 6.4 + q * .5, Rg = 74, om = (.42 + q * .06) * lgSgn(), sp = Math.PI / 6, gh = 15, NY = 14, YS = [], off = [[-60, -60], [-60, -59]], ph = rand(0, TAU);
    for (let j = 0; j <= NY; j++) YS.push(-6 + j * 112 / NY);
    const xr = (y) => Rg * Math.sqrt(Math.max(0, 1 - ((y - 50) / Rg) ** 2));
    const piece = (L0, y0, y1) => { const ys = [y0, ...YS.filter((y) => y > y0 + .5 && y < y1 - .5), y1], xs = ys.map(xr);
      return (tt) => { const lam = L0 + om * Math.max(0, tt - w); if (Math.cos(lam) < .03) return off; const s = Math.sin(lam); return ys.map((y, j) => [50 + s * xs[j], y]); }; };
    const span = Math.abs(om) * on, nM = Math.ceil((Math.PI + span) / sp) + 1, lam0 = (om > 0 ? -Math.PI / 2 - span : -Math.PI / 2) + rand(0, sp); // every meridian that shows while it turns
    for (let i = 0; i < nM; i++) { const L0 = lam0 + i * sp, gy = 50 + 30 * Math.sin(i * 2.1 + ph), o = { th: 'gold', warn: w, on, snd: i ? 'none' : 'spin' };
      Z.mpoly(piece(L0, -6, gy - gh / 2), 2.6, o); Z.mpoly(piece(L0, gy + gh / 2, 106), 2.6, Object.assign({}, o, { snd: 'none' })); }
    T.hold(w + on + .3); } });

tpDef({ id: 'foucault', ch: 7, th: 'gold', ic: 'body', look: 'bell', n: ['The Turning Pendulum', 'Das kreisende Pendel'],
  ds: ['A great pendulum swings through the middle of the dial, and <b>the line it swings along slowly turns</b>. Every swing is drawn first: keep off its line, or cross it while the bob is at the far end. At each end it flicks sparks at you.', 'Ein großes Pendel schwingt durch die Mitte des Zifferblatts, und <b>die Linie, auf der es schwingt, dreht sich langsam</b>. Jeder Schwung ist vorgezeichnet: bleib von seiner Linie weg oder überquere sie, während das Gewicht am fernen Ende ist. An jedem Ende schnippt es Funken nach dir.'],
  make(T, d, q) { const n = 7, Th = .98 - q * .08, A = 43, Om = lgSgn() * (.36 + q * .06), p0 = lgAim(50, 50) + Math.PI / 2 + rand(-.3, .3), w0 = twarn(1.2);
    const phi = (t) => p0 + Om * t, at = (t, sg) => { const k = Math.floor(t / Th), u = t - k * Th, s = -Math.cos(Math.PI * u / Th) * sg * (k % 2 ? -1 : 1), f = phi(t); return { x: 50 + A * s * Math.cos(f), y: 50 + A * s * Math.sin(f) }; };
    const sg = 1; Z.src(50, 50, { th: 'gold', warn: .1, on: w0 + n * Th + .2 });
    for (let k = 0; k < n; k++) { const tk = w0 + k * Th; T.at(tk - twarn(1), () => Z.body((u) => at(k * Th + Math.min(u, Th - 1e-3), sg), 7, { th: 'gold', look: 'bell', warn: twarn(1), on: Th, snd: k ? 'none' : 'gong' }));
      T.at(tk + Th - .02, () => { const e = at((k + 1) * Th - 1e-3, sg); S_fan(e.x, e.y, Math.atan2(H.y - e.y, H.x - e.x), 3, .45, 21 + q * 4, 1.15, { th: 'gold', sh: 'spark' }); lgS('chirp'); }); }
    T.hold(w0 + n * Th + 1.2); } });

tpDef({ id: 'pendulumrow', ch: 7, th: 'gold', ic: 'body', look: 'moon', n: ['The Pendulum Row', 'Die Pendelreihe'],
  ds: ['A row of pendulums of different lengths swings across the dial, <b>one in each lane</b>: they set off one after another and slowly <b>drift into waves</b>. Change lanes when your weight comes, into a lane whose weight is far away.', 'Eine Reihe Pendel unterschiedlicher Länge schwingt über das Zifferblatt, <b>eines in jeder Bahn</b>: sie starten nacheinander und laufen langsam <b>in Wellen auseinander</b>. Wechsle die Bahn, wenn dein Gewicht kommt, in eine Bahn, deren Gewicht weit weg ist.'],
  make(T, d, q) { const w = twarn(1.3), on = 6.6 + q * .5, n = 7, lane = 100 / n, A = 45, om0 = 1.15 + q * .08, dom = .085 + q * .01, hor = Math.random() < .5, s0 = lgSgn(), ph = lgSgn() * .5;
    for (let i = 0; i < n; i++) { const c = lane * (i + .5), om = om0 + dom * i, f = i * ph;
      Z.body((u) => { const v = 50 + s0 * A * Math.cos(om * u + f); return hor ? { x: v, y: c } : { x: c, y: v }; }, 6.6, { th: 'gold', look: 'moon', warn: w, on, snd: i ? 'none' : 'gong' }); }
    T.hold(w + on + .3); } });

tpDef({ id: 'grandfather', ch: 7, th: 'gold', ic: 'body', look: 'moon', n: ['The Grandfather Clock', 'Die Standuhr'],
  ds: ['You fall to the floor of a great clock case, and its <b>pendulum swings along the floor</b>: <b>jump over it</b> each time it passes. Cogs drop from the works above; step away from where they land.', 'Du fällst auf den Boden eines riesigen Uhrenkastens, und sein <b>Pendel schwingt über den Boden</b>: <b>spring darüber</b>, jedes Mal, wenn es vorbeikommt. Zahnräder fallen aus dem Werk; tritt von dort weg, wo sie landen.'],
  make(T, d, q) { const w = twarn(1.4), on = 6.6 + q * .6, fl = 88, Lp = 600, br = 6.2, py = fl - br - .3 - Lp, A = Math.asin(57 / Lp), Tp = 2.7 - q * .2, om = TAU / Tp, ph = H.x < 50 ? Math.PI / 2 : -Math.PI / 2; // it starts at the far end, so you land before it comes
    Z.grav({ floor: fl, warn: w, on, th: 'gold' });
    Z.body((u) => { const th = A * Math.sin(om * u + ph); return { x: 50 + Lp * Math.sin(th), y: py + Lp * Math.cos(th) }; }, br, { th: 'gold', look: 'moon', warn: w, on, snd: 'gong' });
    T.every(w + .5, Math.floor((on - .8) / 1.15), 1.15, () => { const P = lgLead(.35); Z.shell(lgC(P.x, 6), fl - 6, 6, 'sky', { th: 'gold', on: .3, snd: 'impact' }); });
    T.hold(w + on + .3); } });

tpDef({ id: 'hourglass', ch: 7, th: 'amber', ic: 'band', n: ['The Hourglass', 'Die Sanduhr'],
  ds: ['You are shut in an <b>hourglass</b>: sand pours through the neck and <b>piles up in one bulb</b>, pushing you into the other. Then the glass <b>turns over</b>. Slip past the stream through the neck each time, and step aside when clumps fall.', 'Du bist in einer <b>Sanduhr</b> eingeschlossen: Sand rinnt durch den Hals und <b>türmt sich in einem Kolben</b>, der dich in den anderen drängt. Dann <b>dreht sich das Glas</b>. Schlüpf jedes Mal am Strahl vorbei durch den Hals, und weich aus, wenn Klumpen fallen.'],
  make(T, d, q) { const w = twarn(1.4), ph = 3, Tp = 2.5 - q * .2, on = ph * Tp + .05, hn = 7.5, D = 44, sh = 2.75, NS = Math.round(D / sh), sw = 1.9, DIE = 1, first = H.y > 50 ? 0 : 1;
    const hw = (dd) => hn + (D - hn) * dd / D, sideOf = (p) => (p + first) % 2 ? -1 : 1; // the bulb the sand piles into in phase p (1: below the neck)
    const strip = (s, j) => { const d0 = j * sh; return { y: s > 0 ? 50 + d0 : 50 - d0 - sh, h: hw(d0) }; };
    const eaten = (p, j) => p * Tp + Tp * (D - (j + 1) * sh) / D; // when the pile of phase p covers strip j
    Z.inv((tt) => { const u = Math.max(0, tt - w), p = Math.min(ph - 1, Math.floor(u / Tp)), sD = sideOf(p), out = [];
      for (let j = 0; j < NS; j++) {
        const te = eaten(p, j); if (u < te) { const g = strip(sD, j), dk = clamp(1 - (te - u) / DIE, 0, 1); out.push({ k: 'band', x: 50 - g.h, y: g.y, w: g.h - sw, h: sh, die: dk }, { k: 'band', x: 50 + sw, y: g.y, w: g.h - sw, h: sh, die: dk }); }
        const g = strip(-sD, j), last = p >= ph - 1, dk = last ? 0 : clamp(1 - (eaten(p + 1, j) - u) / DIE, 0, 1), dc = last ? 0 : clamp(1 - ((p + 1) * Tp - u) / DIE, 0, 1);
        out.push({ k: 'band', x: 50 - g.h, y: g.y, w: g.h - sw, h: sh, die: dk }, { k: 'band', x: 50 + sw, y: g.y, w: g.h - sw, h: sh, die: dk }, { k: 'band', x: 50 - sw, y: g.y, w: 2 * sw, h: sh, die: Math.max(dk, dc) }); // its middle blinks before the stream runs there
      }
      return out; }, { th: 'amber', warn: w, on, snd: 'burst', notrack: true, every: [.05, (e, tt) => { const sD = sideOf(Math.min(ph - 1, Math.floor(tt / Tp))), k = Math.random(); burstParts(50 + rand(-1.4, 1.4), 50 + sD * rand(0, 18), 1, '#ffd890', 10, .3); burstParts(50 + lgSgn() * (hn + (D - hn) * k), 50 + lgSgn() * D * k, 1, '#fff0c8', 3, .5); }] }); // the stream, and glints along the glass
    T.every(w + .7, Math.floor((on - 1) / 1.05), 1.05, () => { const P = lgLead(.3); Z.shell(P.x, P.y, 5.2, 'sky', { th: 'amber', on: .3, snd: 'impact' }); });
    T.hold(w + on + .3); } });

tpDef({ id: 'moonwindow', ch: 7, th: 'moon', ic: 'band', n: ['Moonlit Window', 'Mondfenster'],
  ds: ['Moonlight falls through a great window and <b>burns in its panes</b>; only the <b>shadow of the frame</b> is safe. As the moon moves, the shadow <b>jumps half a pane</b>: wait where the old frame and the new one cross. Bolts run along the frame lines.', 'Mondlicht fällt durch ein großes Fenster und <b>brennt in seinen Scheiben</b>; nur der <b>Schatten des Rahmens</b> ist sicher. Wenn der Mond wandert, <b>springt der Schatten um eine halbe Scheibe</b>: warte dort, wo sich alter und neuer Rahmen kreuzen. Blitze laufen die Rahmenlinien entlang.'],
  make(T, d, q) { const w = twarn(1.3), Pd = 26, mw = 8.5, ph = 3, Tp = 2.3 - q * .15, on = ph * Tp, ox = rand(0, Pd), oy = rand(0, Pd), DIE = 1, sp = 26 + q * 5;
    const lines = (k) => { const gx = ox + (k % 2) * Pd / 2, gy = oy + (k % 2) * Pd / 2, X = [], Y = []; for (let x = gx - Pd * 4; x < 104; x += Pd) if (x + mw > -2) X.push(x); for (let y = gy - Pd * 4; y < 104; y += Pd) if (y + mw > -2) Y.push(y); return { X, Y }; };
    const grid = (k) => { const { X, Y } = lines(k); return [...X.map((x) => ({ k: 'band', x, y: -2, w: mw, h: 104 })), ...Y.map((y) => ({ k: 'band', x: -2, y, w: 104, h: mw }))]; };
    Z.inv((tt) => { const u = Math.max(0, tt - w), p = Math.min(ph - 1, Math.floor(u / Tp)), tl = (p + 1) * Tp - u, out = grid(p);
      if (p < ph - 1 && tl < DIE) { for (const s of out) s.die = 1 - tl / DIE; for (const s of grid(p + 1)) { s.pre = true; out.push(s); } }
      return out; }, { th: 'moon', warn: w, on, snd: 'burst', notrack: true });
    const nb = Math.floor((on - 1.4) / 1.05);
    for (let i = 0; i < nb; i++) { const tb = w + .2 + i * 1.05; T.at(tb, () => { const { X, Y } = lines(Math.min(ph - 1, Math.floor((tb + .9 - w) / Tp))), cx = X.find((x) => H.x > x - 1 && H.x < x + mw + 1), cy = Y.find((y) => H.y > y - 1 && H.y < y + mw + 1);
      const vert = cx != null && (cy == null || Math.random() < .5); if (cx == null && cy == null) return; const c = vert ? cx + mw / 2 : cy + mw / 2, side = vert ? (H.y < 50 ? 2 : 0) : (H.x < 50 ? 1 : 3), p0 = lgWall(side, c, 1), a = tpIn(side);
      S(p0.x, p0.y, Math.cos(a) * .4, Math.sin(a) * .4, 2.3, { th: 'moon', sh: 'bolt', lgb: B_.launch(.45, sp) }); lgS('zap'); }); }
    T.hold(w + on + 1.4); } });

tpDef({ id: 'nightwatch', ch: 7, th: 'amber', ic: 'body', look: 'lantern', n: ['The Night Watch', 'Die Nachtwache'],
  ds: ['Watchmen with lanterns walk across the dial on rounds that are drawn first, and <b>their light burns</b>. Keep out of each lantern\'s cone; partway along, every watchman <b>stops and looks around</b>.', 'Wächter mit Laternen gehen über das Zifferblatt, auf vorgezeichneten Runden, und <b>ihr Licht brennt</b>. Bleib aus dem Lichtkegel jeder Laterne; unterwegs <b>bleibt jeder Wächter stehen und sieht sich um</b>.'],
  make(T, d, q) { const n = 5, dt = 1.0 - q * .08, vw = 36 + q * 6, len = 24 + q * 3, span = .85, look = .8;
    let last = -1; T.every(0, n, dt, () => { const P = lgLead(.6), dw = [P.y, 100 - P.x, 100 - P.y, P.x], ok = [0, 1, 2, 3].filter((s) => dw[s] > 26 && s !== last), side = lgPick(ok.length ? ok : [tpFarWall()]); last = side;
      const A = lgWall(side, side % 2 ? clamp(P.y + rand(-14, 14), 8, 92) : clamp(P.x + rand(-14, 14), 8, 92), -3), a = Math.atan2(P.y - A.y, P.x - A.x), L1 = Math.hypot(P.x - A.x, P.y - A.y) * rand(.45, .65), t1 = L1 / vw, tL = t1 + look, dur = 118 / vw + look;
      const pos = (u) => { const s = u < t1 ? u * vw : u < tL ? L1 : L1 + (u - tL) * vw; return { x: A.x + Math.cos(a) * s, y: A.y + Math.sin(a) * s }; };
      const ang = (u) => (u < t1 || u >= tL ? a : a + 1.05 * Math.sin((u - t1) / look * TAU));
      const b = Z.body(pos, 2.2, { th: 'amber', look: 'lantern', on: dur, snd: 'none' }), c = Z.wedge(A.x, A.y, a, span, len, { th: 'amber', warn: b.warn, on: dur, bang: false, snd: 'flame' });
      c.mv = (tt) => { const u = clamp(tt - c.warn, 0, dur), p = pos(u); return { x: p.x, y: p.y, a: ang(u) }; }; });
    T.hold(n * dt + twarn(1) + 118 / vw + look + .3); } });

// ================================================================ chapter 8: the Lacquered Gate (rose, gold and blood: a theatre, a circus, a masked ball)
// a prop that only draws (cards, a wheel, a hat, the mime): draw(c, e, tt, T) for `dur` seconds from now; it never hurts
Z.deco = (dur, draw, o) => { const e = lgZ('deco', Object.assign({ draw, snd: 'none' }, o)); e.on = Math.max(.05, dur - e.warn); return e; };
TP_KINDS.add('deco'); TP_NOHIT.add('deco');
TPD.deco = (c, e, g, T, k, tt) => { c.save(); try { e.draw(c, e, tt, T); } finally { c.restore(); } };
// stone blocks may look like a pane of glass (the mime's box) or a fallen stage flat
function tpDrawGlass(c, e) {
  const tt = e.t, k = clamp(tt / e.warn, 0, 1);
  c.globalAlpha = tt > e.warn + e.on ? clamp(1 - (tt - e.warn - e.on) / LG.FADE, 0, 1) : 1;
  if (tt < e.warn) { c.strokeStyle = `rgba(220,240,255,${(.25 + .6 * k).toFixed(3)})`; c.lineWidth = .35; c.setLineDash([1, 1]); c.strokeRect(e.x, e.y, e.w, e.h); c.setLineDash([]); }
  else { c.fillStyle = 'rgba(190,225,255,.24)'; c.fillRect(e.x, e.y, e.w, e.h); c.strokeStyle = 'rgba(235,248,255,.9)'; c.lineWidth = .3; c.strokeRect(e.x, e.y, e.w, e.h);
    const sh = (G.time * .35 + e.seed) % 1; c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = .25; c.beginPath(); // a glint that runs along the pane
    if (e.w > e.h) { const x = e.x + sh * e.w; c.moveTo(x, e.y + e.h); c.lineTo(Math.min(e.x + e.w, x + 1.6), e.y); } else { const y = e.y + sh * e.h; c.moveTo(e.x, Math.min(e.y + e.h, y + 1.6)); c.lineTo(e.x + e.w, y); }
    c.stroke(); }
  c.globalAlpha = 1;
}
function tpDrawFlat(c, e) {
  const tt = e.t; if (tt < e.warn) return; // its fall is drawn by the attack itself
  c.globalAlpha = tt > e.warn + e.on ? clamp(1 - (tt - e.warn - e.on) / LG.FADE, 0, 1) : 1;
  c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(e.x + .7, e.y + .9, e.w, e.h);
  c.fillStyle = '#5a3a22'; c.fillRect(e.x, e.y, e.w, e.h);
  const ix = e.x + 1.1, iy = e.y + 1.1, iw = e.w - 2.2, ih = e.h - 2.2, pic = Math.floor(e.seed) % 3, cx = ix + iw / 2, cy = iy + ih / 2, m = Math.min(iw, ih); // a painted canvas: a moonlit sky, a tree, a house
  c.fillStyle = pic === 0 ? '#1d2448' : pic === 1 ? '#2c3a2a' : '#4a2a30'; c.fillRect(ix, iy, iw, ih);
  c.save(); c.beginPath(); c.rect(ix, iy, iw, ih); c.clip();
  if (pic === 0) { c.fillStyle = '#f2e6b8'; c.beginPath(); c.arc(cx + m * .1, cy - m * .05, m * .3, 0, TAU); c.fill(); c.fillStyle = '#1d2448'; c.beginPath(); c.arc(cx + m * .24, cy - m * .14, m * .26, 0, TAU); c.fill();
    c.fillStyle = '#e8e0c0'; for (let i = 0; i < 7; i++) c.fillRect(ix + ((i * 37 + e.seed * 11) % iw), iy + ((i * 23 + e.seed * 7) % ih), .5, .5); }
  else if (pic === 1) { c.fillStyle = '#3f2a18'; c.fillRect(cx - m * .08, cy, m * .16, ih); c.fillStyle = '#4e7a3a'; c.beginPath(); c.arc(cx, cy - m * .05, m * .4, 0, TAU); c.fill(); c.fillStyle = '#6a9a48'; c.beginPath(); c.arc(cx - m * .13, cy - m * .16, m * .2, 0, TAU); c.fill(); }
  else { c.fillStyle = '#c8a070'; c.fillRect(cx - m * .32, cy - m * .05, m * .64, m * .45); c.fillStyle = '#7a2a22'; c.beginPath(); c.moveTo(cx - m * .4, cy - m * .05); c.lineTo(cx, cy - m * .42); c.lineTo(cx + m * .4, cy - m * .05); c.closePath(); c.fill(); c.fillStyle = '#ffd890'; c.fillRect(cx - m * .08, cy + m * .1, m * .16, m * .16); }
  c.restore();
  c.strokeStyle = '#c99a4a'; c.lineWidth = .3; c.strokeRect(e.x + .5, e.y + .5, e.w - 1, e.h - 1);
  c.globalAlpha = 1;
}
{ const _dcT = tpDrawCover; tpDrawCover = function (c, e) { if (e.look === 'glass') return tpDrawGlass(c, e); if (e.look === 'flat') return tpDrawFlat(c, e); return _dcT(c, e); }; }
// the shots of the stage: throwing knives (they hurt by their middle, like every round shot), juggling clubs, doves, paper planes
Object.assign(TPSH, {
  knife: (c, r, T, dir) => { c.rotate(dir); c.fillStyle = '#e9eef3'; c.beginPath(); c.moveTo(r * 1.7, 0); c.lineTo(-r * .45, -r * .36); c.lineTo(-r * .45, r * .36); c.closePath(); c.fill(); c.strokeStyle = 'rgba(80,90,100,.8)'; c.lineWidth = .15; c.stroke();
    c.fillStyle = T.mid; c.fillRect(-r * .62, -r * .62, r * .2, r * 1.24); c.fillStyle = '#3a1a14'; c.fillRect(-r * 1.5, -r * .2, r * .88, r * .4); c.fillStyle = T.mid; c.beginPath(); c.arc(-r * 1.55, 0, r * .2, 0, TAU); c.fill(); },
  club: (c, r, T, dir, b) => { c.rotate(b.t * 11 + (b.ph || 0)); c.fillStyle = '#f4ecdc'; c.beginPath(); c.ellipse(r * .45, 0, r * .95, r * .55, 0, 0, TAU); c.fill(); c.fillStyle = T.mid; c.fillRect(-r * .2, -r * .58, r * .3, r * 1.16);
    c.fillStyle = '#f4ecdc'; c.fillRect(-r * 1.5, -r * .2, r * 1.3, r * .4); c.fillStyle = T.mid; c.beginPath(); c.arc(-r * 1.55, 0, r * .26, 0, TAU); c.fill(); },
  dove: (c, r, T, dir, b) => { c.rotate(dir); const f = Math.sin(G.time * 22 + (b.ph || 0)) * .5 + .5; c.fillStyle = '#f7f5ef';
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(r * .3, 0); c.quadraticCurveTo(-r * .2, s * r * (1.5 * f + .5), -r * .9, s * r * (1.3 * f + .4)); c.lineTo(-r * .4, 0); c.closePath(); c.fill(); }
    c.beginPath(); c.ellipse(0, 0, r * .9, r * .38, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-r * .7, 0); c.lineTo(-r * 1.4, -r * .35); c.lineTo(-r * 1.4, r * .35); c.closePath(); c.fill();
    c.fillStyle = '#e8a040'; c.beginPath(); c.moveTo(r * .85, -r * .08); c.lineTo(r * 1.25, 0); c.lineTo(r * .85, r * .08); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.arc(r * .6, -r * .12, r * .07, 0, TAU); c.fill(); },
  plane: (c, r, T, dir) => { c.rotate(dir); c.fillStyle = '#efe6d2'; c.beginPath(); c.moveTo(r * 1.6, 0); c.lineTo(-r * 1.2, -r * 1.05); c.lineTo(-r * .7, 0); c.lineTo(-r * 1.2, r * 1.05); c.closePath(); c.fill(); c.strokeStyle = T.mid; c.lineWidth = .18; c.stroke();
    c.beginPath(); c.moveTo(r * 1.6, 0); c.lineTo(-r * .7, 0); c.stroke(); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.moveTo(r * 1.6, 0); c.lineTo(-r * 1.2, r * 1.05); c.lineTo(-r * .7, 0); c.closePath(); c.fill(); },
});
Object.assign(TPLK, {
  // a dancer in a tutu: she stays upright and faces the way she goes
  dancer: (c, r, T, link, u, a) => { c.rotate(-a); if (Math.cos(a) < -.1) c.scale(-1, 1); const k = Math.sin(u * 14);
    c.strokeStyle = '#2a1418'; c.lineWidth = r * .16; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, r * .35); c.lineTo(r * (.35 + .35 * k), r * 1.25); c.moveTo(0, r * .35); c.lineTo(-r * .25, r * 1.3); c.stroke();
    c.fillStyle = T.mid; c.beginPath(); c.ellipse(0, r * .3, r * .95, r * .32, 0, 0, TAU); c.fill(); c.strokeStyle = T.hot; c.lineWidth = .2; c.stroke();
    c.fillStyle = T.deep; c.beginPath(); c.moveTo(-r * .3, r * .3); c.lineTo(r * .3, r * .3); c.lineTo(r * .2, -r * .55); c.lineTo(-r * .2, -r * .55); c.closePath(); c.fill();
    c.strokeStyle = '#f0d8c8'; c.lineWidth = r * .13; c.beginPath(); c.moveTo(-r * .2, -r * .45); c.lineTo(-r * .7, -r * (1 + .2 * k)); c.moveTo(r * .2, -r * .45); c.lineTo(r * .75, -r * (.9 - .2 * k)); c.stroke();
    c.fillStyle = '#f0d8c8'; c.beginPath(); c.arc(0, -r * .8, r * .28, 0, TAU); c.fill(); c.fillStyle = '#2a1418'; c.beginPath(); c.arc(-r * .05, -r * .95, r * .2, Math.PI, TAU); c.fill(); },
  // a wooden puppet (its strings are zones of their own)
  puppet: (c, r, T, link, u, a) => { c.rotate(-a); const s = Math.sin(u * 9) * .25;
    c.strokeStyle = '#8a5a34'; c.lineWidth = r * .2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-r * .3, r * .4); c.lineTo(-r * .45, r * 1.25); c.moveTo(r * .3, r * .4); c.lineTo(r * .45, r * 1.25);
    c.moveTo(-r * .45, -r * .35); c.lineTo(-r * 1.3, -r * (.4 + s)); c.moveTo(r * .45, -r * .35); c.lineTo(r * 1.3, -r * (.4 - s)); c.stroke();
    c.fillStyle = '#b07a48'; c.fillRect(-r * .5, -r * .5, r, r); c.fillStyle = T.mid; c.fillRect(-r * .5, -r * .1, r, r * .25);
    c.fillStyle = '#d8a878'; c.beginPath(); c.arc(0, -r * .9, r * .42, 0, TAU); c.fill(); c.fillStyle = '#2a1410'; c.fillRect(-r * .2, -r * 1, r * .1, r * .1); c.fillRect(r * .1, -r * 1, r * .1, r * .1);
    c.strokeStyle = T.deep; c.lineWidth = .2; c.beginPath(); c.arc(0, -r * .8, r * .18, .2, Math.PI - .2); c.stroke(); },
});
// how far a ray from x, y at angle a runs before it comes within m of a wall
const tpRay = (x, y, a, m = 3) => { const c = Math.cos(a), s = Math.sin(a); let t = 1e9;
  if (c > 1e-6) t = Math.min(t, (100 - m - x) / c); else if (c < -1e-6) t = Math.min(t, (m - x) / c);
  if (s > 1e-6) t = Math.min(t, (100 - m - y) / s); else if (s < -1e-6) t = Math.min(t, (m - y) / s); return Math.max(0, t); };

// a playing card centred on 0, 0: its back (f null), the Queen ('Q') or a knave ('J')
function tpCard(c, w, h, f) { const x = -w / 2, y = -h / 2;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x + .6, y + .8, w, h);
  if (!f) { c.fillStyle = '#7a0f22'; c.fillRect(x, y, w, h); c.strokeStyle = '#e8b84a'; c.lineWidth = .35; c.strokeRect(x + .8, y + .8, w - 1.6, h - 1.6);
    c.save(); c.beginPath(); c.rect(x + 1.2, y + 1.2, w - 2.4, h - 2.4); c.clip(); c.strokeStyle = 'rgba(232,184,74,.45)'; c.lineWidth = .22; c.beginPath();
    for (let s = -h; s < w + h; s += 2.4) { c.moveTo(x + s, y); c.lineTo(x + s - h, y + h); c.moveTo(x + s - h, y); c.lineTo(x + s, y + h); } c.stroke(); c.restore(); return; }
  c.fillStyle = '#f6eedf'; c.fillRect(x, y, w, h); c.strokeStyle = f === 'Q' ? '#d8306a' : '#2a2224'; c.lineWidth = .35; c.strokeRect(x + .6, y + .6, w - 1.2, h - 1.2);
  c.fillStyle = c.strokeStyle; c.font = 'bold 3.2px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(f, x + 2, y + 2.4); c.fillText(f, -x - 2, -y - 2.4);
  if (f === 'Q') { c.beginPath(); c.moveTo(0, 3.6); c.bezierCurveTo(-5, -.5, -2.6, -4.6, 0, -1.8); c.bezierCurveTo(2.6, -4.6, 5, -.5, 0, 3.6); c.fill();
    c.fillStyle = '#ffd25a'; c.beginPath(); c.moveTo(-2, -4.2); c.lineTo(-1.2, -6); c.lineTo(0, -4.6); c.lineTo(1.2, -6); c.lineTo(2, -4.2); c.closePath(); c.fill(); }
  else { c.beginPath(); c.moveTo(0, -5); c.lineTo(.8, 2); c.lineTo(-.8, 2); c.closePath(); c.fill(); c.fillRect(-2, 2, 4, .6); c.fillRect(-.4, 2.6, .8, 2); }
}
// the prizes on the wheel of fortune: knife, flame, star, bolt, rose, coin
function tpPrizeIcon(c, j, s, col) { c.fillStyle = col; c.strokeStyle = col; c.lineWidth = s * .2; c.beginPath();
  if (j === 0) { c.moveTo(0, -s); c.lineTo(s * .3, s * .3); c.lineTo(-s * .3, s * .3); c.closePath(); c.fill(); c.fillRect(-s * .5, s * .3, s, s * .18); c.fillRect(-s * .12, s * .45, s * .24, s * .55); }
  else if (j === 1) { c.moveTo(0, -s); c.quadraticCurveTo(s * .9, 0, 0, s * .8); c.quadraticCurveTo(-s * .9, 0, 0, -s); c.fill(); }
  else if (j === 2) { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, rr = i % 2 ? s * .42 : s; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); }
  else if (j === 3) { c.moveTo(s * .3, -s); c.lineTo(-s * .4, s * .1); c.lineTo(s * .15, s * .1); c.lineTo(-s * .3, s); c.stroke(); }
  else if (j === 4) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, px = Math.cos(a) * s * .5, py = Math.sin(a) * s * .5; c.moveTo(px + s * .38, py); c.arc(px, py, s * .38, 0, TAU); } c.fill(); }
  else { c.arc(0, 0, s * .85, 0, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(0, 0, s * .5, 0, TAU); c.fill(); }
}
function tpWheel(c, x, y, r, a, won) { const SA = TAU / 6;
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(.8, 1.2, r + 1.2, 0, TAU); c.fill();
  c.fillStyle = '#3a1a10'; c.beginPath(); c.arc(0, 0, r + 1.2, 0, TAU); c.fill();
  c.rotate(a);
  for (let j = 0; j < 6; j++) { c.fillStyle = j % 2 ? '#a8142e' : '#f1e2c0'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, (j - .5) * SA, (j + .5) * SA); c.closePath(); c.fill();
    c.save(); c.rotate(j * SA); c.translate(r * .64, 0); c.rotate(Math.PI / 2); tpPrizeIcon(c, j, 2.6, j % 2 ? '#ffe6a0' : '#7a1020'); c.restore(); }
  c.strokeStyle = '#e8b84a'; c.lineWidth = .35; for (let j = 0; j < 6; j++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos((j + .5) * SA) * r, Math.sin((j + .5) * SA) * r); c.stroke(); }
  c.lineWidth = .6; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
  for (let j = 0; j < 12; j++) { const b = j / 12 * TAU; c.fillStyle = (Math.floor(G.time * 6) + j) % 2 ? '#fff3c0' : '#c08a2a'; c.beginPath(); c.arc(Math.cos(b) * (r + .6), Math.sin(b) * (r + .6), .45, 0, TAU); c.fill(); }
  c.fillStyle = '#e8b84a'; c.beginPath(); c.arc(0, 0, 2, 0, TAU); c.fill(); c.fillStyle = '#7a1020'; c.beginPath(); c.arc(0, 0, .9, 0, TAU); c.fill();
  c.restore();
  if (won) c.drawImage(glowSprite('255,210,90', .7), x - 8, y - r - 5, 16, 12);
  c.fillStyle = '#ffd25a'; c.strokeStyle = '#5a3008'; c.lineWidth = .3; c.beginPath(); c.moveTo(x, y - r + 2.2); c.lineTo(x - 2, y - r - 2.6); c.lineTo(x + 2, y - r - 2.6); c.closePath(); c.fill(); c.stroke();
}
function tpHat(c, x, y, tt) { const k = clamp(tt / .3, 0, 1), b = Math.abs(Math.sin(G.time * 5)) * .5;
  c.save(); c.translate(x, y - b); c.scale(k, k);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(.5, 4.6 + b, 6.5, 1.6, 0, 0, TAU); c.fill();
  c.fillStyle = '#16121a'; c.beginPath(); c.ellipse(0, 3.6, 6.2, 1.5, 0, 0, TAU); c.fill(); c.fillRect(-3.8, -4, 7.6, 7.6); c.beginPath(); c.ellipse(0, -4, 3.8, 1, 0, 0, TAU); c.fill();
  c.fillStyle = '#b8183a'; c.fillRect(-3.8, 1.2, 7.6, 1.4); c.strokeStyle = '#e8b84a'; c.lineWidth = .25; c.strokeRect(-3.8, -4, 7.6, 7.6);
  c.restore(); }
function tpMime(c, x, y, tt) { const k = clamp(tt / .3, 0, 1), s = Math.sin(G.time * 3) * .4;
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 4.4, 3, .9, 0, 0, TAU); c.fill();
  c.strokeStyle = '#1a1a1e'; c.lineWidth = .7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-.6, 1.6); c.lineTo(-1, 4.2); c.moveTo(.6, 1.6); c.lineTo(1, 4.2); c.stroke();
  c.fillStyle = '#f2f2f2'; c.fillRect(-1.3, -1.6, 2.6, 3.4); c.fillStyle = '#1a1a1e'; for (let i = 0; i < 4; i++) c.fillRect(-1.3, -1.4 + i * .85, 2.6, .4);
  c.strokeStyle = '#f2f2f2'; c.lineWidth = .55; c.beginPath(); c.moveTo(-1.1, -1.2); c.lineTo(-2.6, -2.6 + s); c.moveTo(1.1, -1.2); c.lineTo(2.6, -2.6 - s); c.stroke();
  c.fillStyle = '#ffffff'; for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * 2.7, -2.8 + (sx < 0 ? s : -s), .55, 0, TAU); c.fill(); }
  c.beginPath(); c.arc(0, -2.7, 1.2, 0, TAU); c.fill(); c.fillStyle = '#1a1a1e'; c.fillRect(-.6, -3, .3, .3); c.fillRect(.3, -3, .3, .3); c.fillStyle = '#c8102e'; c.beginPath(); c.arc(0, -2.2, .25, 0, TAU); c.fill();
  c.fillStyle = '#1a1a1e'; c.beginPath(); c.ellipse(.2, -3.8, 1.3, .45, -.2, 0, TAU); c.fill();
  c.restore(); }
// the mask of Tragedy (sad) or Comedy, turning like a card
function tpMaskFace(c, x, y, sx, sad) {
  c.save(); c.translate(x, y); c.scale(Math.max(.05, sx), 1);
  c.drawImage(glowSprite(sad ? '95,200,255' : '255,160,35', .5), -9, -9, 18, 18);
  c.fillStyle = sad ? '#dceeff' : '#ffe2a8'; c.beginPath(); c.moveTo(-5, -3.5); c.quadraticCurveTo(0, -7, 5, -3.5); c.quadraticCurveTo(4.6, 4, 0, 5.6); c.quadraticCurveTo(-4.6, 4, -5, -3.5); c.fill();
  c.strokeStyle = sad ? '#2a6aa0' : '#b86a10'; c.lineWidth = .35; c.stroke();
  c.fillStyle = '#16101a'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 2, -1.4, 1.2, sad ? .6 : .8, s * (sad ? -.4 : .4), 0, TAU); c.fill(); }
  c.strokeStyle = '#16101a'; c.lineWidth = .55; c.beginPath(); if (sad) c.arc(0, 4, 2.2, Math.PI + .5, TAU - .5); else c.arc(0, 1.4, 2.2, .4, Math.PI - .4); c.stroke();
  if (sad) { c.fillStyle = '#5ccaff'; c.beginPath(); c.arc(2.2, 1.2 + ((G.time * 1.5) % 1) * 2, .45, 0, TAU); c.fill(); }
  c.restore(); }
// a stage flat as it topples over its hinge (side 0 top, 1 right, 2 bottom, 3 left), k = 0..1 of its warning
function tpFlatFall(c, r, hinge, k) { const p = k < .5 ? 0 : Math.pow((k - .5) / .5, 2), L = (hinge % 2 ? r.w : r.h) * Math.sin(p * Math.PI / 2), wob = k < .5 ? Math.sin(G.time * 18) * .4 * k : 0;
  let x = r.x, y = r.y, w2 = r.w, h2 = r.h;
  if (hinge === 0) h2 = Math.max(.9, L); else if (hinge === 2) { h2 = Math.max(.9, L); y = r.y + r.h - h2; } else if (hinge === 3) w2 = Math.max(.9, L); else { w2 = Math.max(.9, L); x = r.x + r.w - w2; }
  c.fillStyle = `rgba(0,0,0,${(.15 + .25 * p).toFixed(3)})`; c.fillRect(x + 1 + wob, y + 1.2, w2, h2);
  c.fillStyle = '#6a4628'; c.fillRect(x + wob, y, w2, h2); c.strokeStyle = '#c99a4a'; c.lineWidth = .3; c.strokeRect(x + wob, y, w2, h2);
  if (L > 3) { c.strokeStyle = 'rgba(40,24,12,.7)'; c.lineWidth = .25; c.beginPath(); c.moveTo(x + wob, y); c.lineTo(x + wob + w2, y + h2); c.moveTo(x + wob + w2, y); c.lineTo(x + wob, y + h2); c.stroke(); } }
// the outline of half a heart (its right half), from the cusp at the top to the tip, in units of its size; y points to the cusp
const TP_HRT = []; for (let j = 0; j <= 13; j++) { const th = j / 13 * Math.PI; TP_HRT.push([16 * Math.pow(Math.sin(th), 3) / 17, (13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th)) / 17 + .15]); }

tpDef({ id: 'knifeact', ch: 8, th: 'blood', ic: 'shot', sh: 'knife', n: ['The Knife Thrower', 'Der Messerwerfer'],
  ds: ['A masked thrower steps up to the rim and hurls <b>fans of three knives</b> just ahead of you; they <b>stick in the floor</b> where they stop. Then the thrower <b>calls them back</b>: a line shows each knife\'s way home. Keep off the lines, and off the knives.',
    'Ein maskierter Werfer tritt an den Rand und schleudert <b>Fächer aus drei Messern</b> knapp vor dich; sie <b>bleiben im Boden stecken</b>, wo sie anhalten. Dann <b>ruft der Werfer sie zurück</b>: eine Linie zeigt jedem Messer den Heimweg. Bleib von den Linien weg, und von den Messern.'],
  make(T, d, q) { const w = twarn(1), nC = 2, nV = 3 + (q > .9 ? 1 : 0), dv = .55 - q * .05, hold = .34, sp = 40 + q * 6, K = R.speedK || 1, tag = {}, cyc = [];
    const tRec = w + .2 + (nV - 1) * dv + hold + 1.3, per = tRec + twarn(1) + .25; let side = -1;
    for (let c = 0; c < nC; c++) { const tc = c * per;
      T.at(tc, () => { const ds = [H.y, 100 - H.x, 100 - H.y, H.x]; if (side >= 0) ds[side] = -1; const s = ds.indexOf(Math.max(...ds)); side = s;
        const P = lgWall(s, s % 2 ? clamp(H.y + rand(-22, 22), 14, 86) : clamp(H.x + rand(-22, 22), 14, 86), 4); cyc[c] = P;
        Z.body(() => ({ x: P.x, y: P.y, a: tpIn(s) }), 3, { th: 'blood', look: 'mask', on: tRec + twarn(1) + .45 - w, snd: 'none' }); lgS('cackle'); });
      for (let v = 0; v < nV; v++) T.at(tc + w + .2 + v * dv, () => { const P = cyc[c]; if (!P) return; const L = lgLead(.3), a0 = Math.atan2(L.y - P.y, L.x - P.x), d0 = Math.hypot(L.x - P.x, L.y - P.y);
        for (let j = -1; j <= 1; j++) { const a = a0 + j * .2, ca = Math.cos(a), sa = Math.sin(a), D = Math.max(6, Math.min(d0 + 9 + 2 * Math.abs(j), tpRay(P.x, P.y, a, 3)));
          S(P.x, P.y, ca * .3, sa * .3, 1.15, { th: 'blood', sh: 'knife', kTag: tag, kCy: c, lgb: (b, h, K2) => {
            if (b.kSt === 1) return;
            if (b.kSt === 2) { if (b.t < b.kTb) return; const dx = b.kHx - b.x, dy = b.kHy - b.y, dd = Math.hypot(dx, dy); if (dd <= b.kV * h * K2 + .6) { b.x = 999; b.vx = b.vy = 0; b._f = true; return; } b.vx = dx / dd * b.kV; b.vy = dy / dd * b.kV; return; }
            if (b.t < hold) return;
            if (!b.kL) { b.kL = 1; b.vx = ca * sp; b.vy = sa * sp; }
            if (Math.hypot(b.x - P.x, b.y - P.y) + sp * h * K2 >= D) { b.x = P.x + ca * D; b.y = P.y + sa * D; b.vx = b.vy = 0; b.kSt = 1; } } }); } // it sticks in the floor
        lgS('sword'); });
      T.at(tc + tRec, () => { const P = cyc[c]; if (!P) return; const tw = twarn(1); let n = 0; // the call back: a line from each knife home, then the knife flies along it
        for (const b of W.bullets) if (b.kTag === tag && b.kCy === c && b.kSt === 1) { const dd = Math.hypot(P.x - b.x, P.y - b.y); b.kSt = 2; b.kTb = b.t + tw; b.kHx = P.x; b.kHy = P.y; b.kV = Math.max(20, dd / .3 / K); n++;
          Z.seg(b.x, b.y, P.x, P.y, 2.2, { th: 'blood', warn: tw, on: .32, bang: false, snd: n === 1 ? 'swap' : 'none' }); }
        lgS('zapcharge'); });
    }
    const end = (nC - 1) * per + tRec + twarn(1) + .5;
    T.at(end, () => { for (const b of W.bullets) if (b.kTag === tag) { b.x = 999; b.vx = b.vy = 0; b._f = true; } });
    T.hold(end + .1); } });

tpDef({ id: 'cardtrick', ch: 8, th: 'rose', ic: 'band', n: ['Find the Lady', 'Finde die Dame'],
  ds: ['Three cards, one of them the <b>Queen</b>. She is shown, turned face down, and the cards are <b>shuffled</b> while the dealer flicks cards at you. When they turn up again, <b>everything burns but the Queen\'s card</b>: stand on her. Keep your eye on her and you have time to spare.',
    'Drei Karten, eine davon die <b>Dame</b>. Sie wird gezeigt, umgedreht, und die Karten werden <b>gemischt</b>, während der Geber Karten nach dir schnippt. Wenn sie sich wieder umdrehen, <b>brennt alles außer der Karte der Dame</b>: stell dich auf sie. Behältst du sie im Auge, bleibt dir Zeit.'],
  make(T, d, q) { const CW = 13, CH = 18, gap = 27, y0 = H.y < 50 ? rand(56, 66) : rand(34, 44), ns = 4 + Math.round(q * 2), sd = .46 - q * .05, fl = .22, rev = 1.0, nR = 2, qn = randi(0, 2), on = .45, sp = 30 + q * 5;
    const X = (s) => 50 + (s - 1) * gap, hist = [[0, 1, 2]], sw = [], RD = [], all = [[0, 1], [1, 2], [0, 2]];
    let t = 0;
    for (let r = 0; r < nR; r++) { const tA = t + (r ? .8 : 1.3), tS = tA + fl; // shown until tA, face down by tS, shuffled until tR, turned up by tR + fl, burning from tX
      for (let i = 0; i < ns; i++) { const cur = hist[hist.length - 1], qs = cur[qn], p = lgPick(Math.random() < .7 ? all.filter((m) => m.includes(qs)) : all), nx = cur.slice();
        for (let c = 0; c < 3; c++) { if (cur[c] === p[0]) nx[c] = p[1]; else if (cur[c] === p[1]) nx[c] = p[0]; } hist.push(nx); sw.push(tS + i * sd); }
      const tR = tS + ns * sd, tX = tR + rev; RD.push({ tA, tS, tR, tX }); t = tX + on; }
    const at = (c, u) => { let k = 0; while (k < sw.length && sw[k] + sd <= u) k++; // where card c lies at time u (a card that swaps goes over or under the other)
      const s0 = hist[k][c]; if (k < sw.length && u > sw[k]) { const s1 = hist[k + 1][c]; if (s1 !== s0) { const f = ease(clamp((u - sw[k]) / sd, 0, 1)); return { x: lerp(X(s0), X(s1), f), y: y0 + (s1 > s0 ? -1 : 1) * 11 * Math.sin(Math.PI * f) }; } }
      return { x: X(s0), y: y0 }; };
    const face = (u) => { for (const r of RD) { if (u < r.tA) return 1; if (u < r.tS) return 1 - (u - r.tA) / fl; if (u < r.tR) return 0; if (u < r.tR + fl) return (u - r.tR) / fl; if (u < r.tX + on) return 1; } return 1; };
    RD.forEach((r, i) => { const zs = i ? RD[i - 1].tX + on : 0;
      T.at(zs, () => Z.inv((tt) => { const u = zs + tt, out = [];
        for (let c = 0; c < 3; c++) { if (u >= r.tX && c !== qn) continue; const p = at(c, u); out.push({ k: 'band', x: p.x - CW / 2, y: p.y - CH / 2, w: CW, h: CH, die: c !== qn && u > r.tR ? clamp((u - r.tR) / rev, 0, 1) : 0 }); }
        return out; }, { th: 'rose', warn: r.tX - zs, on, notrack: true, snd: 'burst' }));
      T.every(r.tS + .15, Math.floor((r.tR - r.tS - .2) / .42), .42, (j) => { const p = lgWall(H.x < 50 ? 1 : 3, clamp(H.y + rand(-25, 25), 8, 92), 2.5), a = lgAim(p.x, p.y, .35);
        S(p.x, p.y, Math.cos(a) * .4, Math.sin(a) * .4, 1.3, { th: 'rose', sh: 'card', ph: j, lgb: B_.launch(.35, sp) }); lgS('card'); }); });
    T.at(0, () => Z.deco(t + .1, (c, e, tt) => { const f = face(tt), sx = Math.abs(2 * f - 1), up = f > .5, shown = RD.some((r) => tt >= r.tR + fl * .5 && tt < r.tX + on);
      for (let k = 0; k < 3; k++) { const p = at(k, tt); c.save(); c.translate(p.x, p.y); if (shown && k === qn) c.drawImage(glowSprite('255,90,160', .6), -12, -14, 24, 28);
        c.scale(Math.max(.04, sx), 1); tpCard(c, CW, CH, up ? (k === qn ? 'Q' : 'J') : null); c.restore(); } }, { th: 'rose' }));
    T.hold(t + .2); } });

tpDef({ id: 'marionette', ch: 8, th: 'gold', ic: 'body', look: 'puppet', n: ['The Marionette', 'Die Marionette'],
  ds: ['A puppet on three strings <b>hops after you</b> and <b>stamps</b> wherever it lands; each landing is marked a moment before. Its <b>strings burn</b> and swing along with it, so don\'t stand above it. Every other landing throws out a ring of sparks.',
    'Eine Puppe an drei Fäden <b>hüpft dir nach</b> und <b>stampft</b>, wo sie landet; jede Landung ist kurz vorher markiert. Ihre <b>Fäden brennen</b> und schwingen mit, also stell dich nicht über sie. Jede zweite Landung wirft einen Funkenring aus.'],
  make(T, d, q) { const w = twarn(1), nH = 7 + Math.round(q), per = 1.0 - q * .08, hopT = .48, sp = 24 + q * 4, p0 = tpFar(30, 14), PU = [], end = w + nH * per + .6;
    const at = (t) => { let p = p0; for (const hp of PU) { if (t < hp.t0) break; if (t < hp.t1) { const f = (t - hp.t0) / (hp.t1 - hp.t0); return { x: lerp(hp.x0, hp.x1, f), y: lerp(hp.y0, hp.y1, f) - 9 * Math.sin(Math.PI * f) }; } p = { x: hp.x1, y: hp.y1 }; } return p; };
    T.at(0, () => {
      Z.body((u) => Object.assign({ a: 0 }, at(u + w)), 3.2, { th: 'gold', look: 'puppet', on: end - w, snd: 'none' });
      for (const [bx, hx, hy] of [[-9, -4.2, -1.2], [9, 4.2, -1.2], [0, 0, -4.6]]) { const e = Z.seg(0, 0, 0, 0, 1.2, { th: 'gold', on: end - w, bang: false, snd: 'none' }); e.mv = (tt) => { const p = at(tt); return { x1: p.x + bx, y1: -1, x2: p.x + hx, y2: p.y + hy }; }; Object.assign(e, e.mv(0)); }
      Z.deco(end + .2, (c, e, tt) => { const p = at(tt); c.translate(p.x, 1.2); c.fillStyle = '#6a4424'; c.fillRect(-10, -.7, 20, 1.4); c.fillRect(-.7, -2.5, 1.4, 5); c.strokeStyle = '#d8a858'; c.lineWidth = .25; c.strokeRect(-10, -.7, 20, 1.4); }, { th: 'gold' }); }); // the control bar
    for (let i = 0; i < nH; i++) { const td = i * per;
      T.at(td, () => { const last = PU[PU.length - 1], from = last ? { x: last.x1, y: last.y1 } : p0, L = lgLead(.5), x1 = clamp(L.x, 8, 92), y1 = clamp(L.y, 14, 92), t1 = td + w;
        PU.push({ t0: Math.max(last ? last.t1 : 0, t1 - hopT), t1, x0: from.x, y0: from.y, x1, y1 });
        Z.disc(x1, y1, 7.5, { th: 'gold', warn: w, on: .3, snd: 'impact', boom: i % 2 ? () => tpBurst(x1, y1, 6, 2.5, .45, sp, { th: 'gold', sh: 'spark' }) : undefined }); }); }
    T.hold(end + .3); } });

tpDef({ id: 'cancan', ch: 8, th: 'rose', ic: 'body', look: 'dancer', n: ['The Cancan Line', 'Die Cancan-Reihe'],
  ds: ['A line of dancers marches across the stage, <b>kicking high</b> in a rippling wave. You can\'t outrun the line: <b>slip through it</b> between two dancers just after their kicks come down.',
    'Eine Reihe Tänzerinnen marschiert über die Bühne und <b>wirft die Beine hoch</b>, in einer rollenden Welle. Der Reihe entkommst du nicht: <b>schlüpf zwischen zwei Tänzerinnen hindurch</b>, gleich nachdem ihre Beine wieder unten sind.'],
  make(T, d, q) { const w = twarn(1), N = 7, v = 13 + q * 2.5, dur = 110 / v, P = 1.3 - q * .08, L = 9.5, kh = .22, rip = .14, ph = rand(0, TAU);
    const mvd = H.x < 50 ? -1 : 1, x0 = mvd < 0 ? 104 : -4, X = (t) => x0 + mvd * v * Math.max(0, t - w), Y = (i, t) => (i + .5) * 100 / N + 4 * Math.sin(1.7 * t + ph);
    T.at(0, () => { for (let i = 0; i < N; i++) Z.body((u) => ({ x: X(u + w), y: Y(i, u + w), a: mvd > 0 ? 0 : Math.PI }), 2.4, { th: 'rose', look: 'dancer', on: dur, snd: i ? 'none' : 'gong' }); });
    const nK = Math.floor(dur / (P / 2));
    for (let k = 0; k < nK; k++) for (let i = 0; i < N; i++) { const tk = w + .3 + k * P / 2 + i * rip, s = (k + i) % 2 ? 1 : -1; if (tk > w + dur - .2) continue; // two neighbours kick into the gap between them together, every other beat
      T.at(tk - w, () => { const xs = X(tk); if (xs < -3 || xs > 103) return; const e = Z.seg(0, 0, 0, 0, 1.9, { th: 'rose', warn: w, on: kh, bang: false, snd: 'none' });
        e.mv = (tt) => { const t = tk - w + tt, x = X(t), y = Y(i, t); return { x1: x, y1: y + .8, x2: x + mvd * L * .55, y2: y + .8 + s * L * .83 }; }; Object.assign(e, e.mv(0)); }); }
    T.every(w + .3, Math.floor(dur / P), P, () => lgS('note', 1));
    T.hold(w + dur + .3); } });

tpDef({ id: 'heartbreak', ch: 8, th: 'rose', ic: 'ring', n: ['Heartbreak', 'Herzensbruch'],
  ds: ['Hearts beat at the far side of the stage, then <b>burst outward</b> as burning outlines that <b>break in two</b> along their middle. The crack is marked by a dashed line: get onto it, a little away from the heart, and let the halves pass you by.',
    'Herzen schlagen am anderen Ende der Bühne und <b>platzen dann nach außen</b>, als brennende Umrisse, die <b>in der Mitte zerbrechen</b>. Der Riss ist als gestrichelte Linie markiert: stell dich darauf, etwas weg vom Herzen, und lass die Hälften an dir vorbeiziehen.'],
  make(T, d, q) { const w = twarn(1), n = 5 + Math.round(q), dt = 1.35 - q * .12, rate = 30 + q * 3, vs = 12, tb = .2, on = 2.3, s0 = 2.4;
    T.every(0, n, dt, () => { const C = tpFar(28, 14), ax = Math.atan2(H.y - C.y, H.x - C.x) + lgSgn() * rand(.25, .5) + (Math.random() < .5 ? 0 : Math.PI), ca = Math.cos(ax), sa = Math.sin(ax), nx = -sa, ny = ca;
      const half = (sg) => (tt) => { const u = tt - w, s = u < 0 ? s0 * (1 + .12 * Math.sin(tt * 12)) : s0 + rate * u, o = u > tb ? sg * vs * (u - tb) : 0;
        return TP_HRT.map(([hx, hy]) => { const a = sg * hx * s + o, b = hy * s; return [C.x + a * nx + b * ca, C.y + a * ny + b * sa]; }); };
      for (const sg of [-1, 1]) Z.mpoly(half(sg), 1.7, { th: 'rose', warn: w, on, snd: sg > 0 ? 'shatter' : 'none' });
      Z.deco(w + on, (c, e, tt) => { const k = clamp(tt / w, 0, 1); c.strokeStyle = `rgba(255,200,225,${(.25 + .45 * k).toFixed(3)})`; c.lineWidth = .4; c.setLineDash([1.6, 1.4]); c.lineDashOffset = -G.time * 6;
        c.beginPath(); c.moveTo(C.x - ca * 150, C.y - sa * 150); c.lineTo(C.x + ca * 150, C.y + sa * 150); c.stroke(); c.setLineDash([]); if (tt < w) c.drawImage(glowSprite('255,90,160', .5), C.x - 6, C.y - 6, 12, 12); }, { th: 'rose' });
      lgS('note'); });
    T.hold((n - 1) * dt + w + on + .3); } });

tpDef({ id: 'fortunewheel', ch: 8, th: 'gold', ic: 'disc', n: ['Fortune\'s Wheel', 'Das Glücksrad'],
  ds: ['A great wheel spins in the middle of the stage (don\'t touch it). <b>Watch where it stops</b>: knives, a cross of flame, a ring of stars, bolts, roses or a rain of coins. Each prize is marked before it strikes.',
    'Ein großes Rad dreht sich in der Mitte der Bühne (nicht berühren). <b>Achte darauf, wo es stehen bleibt</b>: Messer, ein Flammenkreuz, ein Sternenring, Blitze, Rosen oder ein Münzregen. Jeder Preis ist markiert, bevor er zuschlägt.'],
  make(T, d, q) { const w = twarn(1), nS = 4 + (q > .9 ? 1 : 0), st = 2.05 - q * .1, spin = 1.3, sp = 36 + q * 6, R0 = 13, SA = TAU / 6, prizes = [], ph = [rand(0, TAU)], ts = [];
    let last = -1; for (let i = 0; i < nS; i++) { let p; do p = randi(0, 5); while (p === last); prizes.push(p); last = p; }
    for (let i = 0; i < nS; i++) { ts.push(.5 + i * st); const a0 = ph[i], want = -Math.PI / 2 - prizes[i] * SA; ph.push(a0 + 3 * TAU + (((want - a0) % TAU) + TAU) % TAU); } // it stops with the prize under the pointer
    const ang = (t) => { for (let i = 0; i < nS; i++) { if (t < ts[i]) return ph[i]; if (t < ts[i] + spin) { const f = (t - ts[i]) / spin; return lerp(ph[i], ph[i + 1], 1 - Math.pow(1 - f, 3)); } } return ph[nS]; };
    const end = ts[nS - 1] + spin + w + 1.4;
    T.at(0, () => { Z.disc(50, 50, R0 - .5, { th: 'gold', on: end - w, snd: 'none' }); Z.deco(end + .1, (c, e, tt) => tpWheel(c, 50, 50, R0, ang(tt), ts.some((t0) => tt >= t0 + spin && tt < t0 + spin + .9)), { th: 'gold' }); });
    prizes.forEach((p, i) => T.at(ts[i] + spin, () => { const P = lgLead(.3); lgS('jackpot');
      if (p === 0) { for (let s = 0; s < 4; s++) { const q0 = lgWall(s, s % 2 ? clamp(H.y, 8, 92) : clamp(H.x, 8, 92), 2.5), a = tpIn(s); if (Math.hypot(q0.x - H.x, q0.y - H.y) < 14) continue; S(q0.x, q0.y, Math.cos(a) * .3, Math.sin(a) * .3, 1.15, { th: 'blood', sh: 'knife', lgb: B_.launch(.55, sp) }); } }
      else if (p === 1) { Z.row(P.y, 9, { th: 'ember', on: .4, snd: 'flame' }); Z.col(P.x, 9, { th: 'ember', on: .4, snd: 'none' }); }
      else if (p === 2) tpRingW(50, 50, 20, R0 + 2.5, .65, 24 + q * 4, Math.atan2(H.y - 50, H.x - 50) + lgSgn() * rand(.9, 1.5), .75, { th: 'gold', sh: 'star' });
      else if (p === 3) { const b = rand(0, Math.PI); for (let k = 0; k < 3; k++) Z.beam(P.x, P.y, b + k * Math.PI / 3, 3, { th: 'gold', on: .3, both: true, bang: false, snd: k ? 'none' : 'thunder' }); }
      else if (p === 4) { Z.disc(P.x, P.y, 8, { th: 'rose', on: .4, snd: 'impact' }); const o = rand(0, TAU); for (let k = 0; k < 5; k++) { const a = o + k * TAU / 5; Z.disc(P.x + Math.cos(a) * 19, P.y + Math.sin(a) * 19, 6, { th: 'rose', on: .4, snd: 'none' }); } }
      else { const j = Math.floor(clamp(H.x, 0, 99.9) / 10), mid = Math.abs(H.y - 50) < 18, ok = [j - 2, j - 1, j, j + 1].filter((g) => g >= 0 && g <= 8 && !(mid && g + 1 >= 3 && g <= 6) && g !== j && g + 1 !== j);
        const g = ok.length ? lgPick(ok) : (j < 5 ? 7 : 0); tpRow(0, 10, [g, g + 1], .6, 26 + q * 4, { th: 'gold', sh: 'coin', r: 1.3 }); } }));
    T.hold(end); } });

tpDef({ id: 'fandance', ch: 8, th: 'rose', ic: 'body', look: 'dancer', n: ['The Fan Dance', 'Der Fächertanz'],
  ds: ['A dancer glides along a figure eight with <b>two great fans</b> that turn around her and <b>open and snap shut</b>. Each snap throws petals along the fans. Keep your distance, or slip past while the fans are closed.',
    'Eine Tänzerin gleitet eine Acht entlang, mit <b>zwei großen Fächern</b>, die sich um sie drehen und sich <b>öffnen und zuschnappen</b>. Jedes Zuschnappen wirft Blütenblätter entlang der Fächer. Halte Abstand, oder schlüpf vorbei, solange die Fächer zu sind.'],
  make(T, d, q) { const w = twarn(1.2), on = 7.2 - q * .4, om = .5 + q * .06, ph = rand(0, TAU), ws = lgSgn() * (1.1 + q * .2), Pf = 1.35 - q * .1, R1 = 21, a0 = rand(0, TAU), sp = 22 + q * 4;
    const pos = (u) => ({ x: 50 + 31 * Math.sin(om * u + ph), y: 50 + 22 * Math.sin(2 * om * u + 2 * ph) }), span = (u) => .18 + 1.75 * (.5 - .5 * Math.cos(TAU * u / Pf));
    T.at(0, () => { Z.body((u) => pos(u), 2.5, { th: 'rose', look: 'dancer', warn: w, on, snd: 'none' });
      for (const s of [0, Math.PI]) { const e = Z.wedge(0, 0, 0, .2, R1, { th: 'rose', warn: w, on, bang: false, snd: s ? 'none' : 'spin' }); e.mv = (tt) => { const u = Math.max(0, tt - w), p = pos(u); return { x: p.x, y: p.y, a: a0 + s + ws * u, span: span(u) }; }; Object.assign(e, e.mv(0)); e.wgeo = { span: 1.93 }; } });
    T.every(w + Pf, Math.floor(on / Pf) - 1, Pf, (i) => { const u = (i + 1) * Pf, p = pos(u); for (const s of [0, Math.PI]) S_fan(p.x, p.y, a0 + s + ws * u, 3, .7, sp, 1.1, { th: 'rose', sh: 'petal' }); lgS('swap'); }); // the fans snap shut
    T.hold(w + on + .3); } });

tpDef({ id: 'juggler', ch: 8, th: 'gold', ic: 'shot', sh: 'club', n: ['The Juggler', 'Der Jongleur'],
  ds: ['Two hands at the foot of the stage juggle <b>burning clubs</b> in high and low arcs, each throw <b>traced a moment before</b>. Now and then a club is <b>lobbed at you</b>: step off the marked spot.',
    'Zwei Hände am Fuß der Bühne jonglieren <b>brennende Keulen</b> in hohen und tiefen Bögen, jeder Wurf <b>kurz vorher vorgezeichnet</b>. Ab und zu wird eine Keule <b>nach dir geworfen</b>: tritt von der markierten Stelle.'],
  make(T, d, q) { const K = R.speedK || 1, g = 150, hy = 86, HX = [14, 86], peaks = [58, 30, 72, 44, 24, 66], n = 12 + Math.round(q * 4), dt = .46 - q * .04, t0 = 1.0, pre = .7, end = t0 + n * dt + 2.2, arcs = [];
    T.at(0, () => { for (const x of HX) Z.body(() => ({ x, y: hy, a: -Math.PI / 2 }), 3, { th: 'gold', look: 'hand', on: end - twarn(1), snd: 'none' }); });
    for (let i = 0; i < n; i++) { const ta = t0 + i * dt, from = HX[i % 2], to = HX[1 - i % 2], pk = peaks[i % peaks.length]; arcs.push([ta, from, to, pk]);
      T.at(ta, () => { const vy = -Math.sqrt(2 * g * pk), ft = 2 * Math.sqrt(2 * pk / g), vx = (to - from) / ft; // thrown with gravity: it comes down in the other hand
        S(from, hy - 2, vx / K, vy / K, 1.5, { th: 'gold', sh: 'club', ay: g / (K * K), ph: i, lgb: (b) => { if (b.t > .3 && b.vy > 0 && b.y >= hy - 2) { b.x = 999; b.vx = b.vy = 0; b.ay = 0; b._f = true; } } }); lgS('spin'); }); }
    T.at(t0 - pre, () => Z.deco(end - t0 + pre, (c, e, tt) => { const t = tt + t0 - pre; c.lineWidth = .35; c.setLineDash([.6, 1.2]); // each throw's arc, a moment before
      for (const [ta, fx, tx, pk] of arcs) { if (t < ta - pre || t > ta) continue; const k = 1 - (ta - t) / pre, ft = 2 * Math.sqrt(2 * pk / g), v0 = Math.sqrt(2 * g * pk); c.strokeStyle = `rgba(255,214,120,${(.2 + .55 * k).toFixed(3)})`; c.beginPath();
        for (let j = 0; j <= 16; j++) { const s = j / 16 * ft, x = fx + (tx - fx) * j / 16, y = hy - 2 - v0 * s + .5 * g * s * s; if (j) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
      c.setLineDash([]); }, { th: 'gold' }));
    T.every(t0 + .6, Math.floor((n * dt) / 1.45), 1.45, (i) => { const P = lgLead(.4), h0 = HX[i % 2]; Z.shell(P.x, P.y, 6.5, [h0, hy - 3], { th: 'gold', warn: twarn(1.1), on: .3, snd: 'impact' }); });
    T.hold(end); } });

tpDef({ id: 'playbills', ch: 8, th: 'bone', ic: 'shot', sh: 'plane', n: ['Folded Playbills', 'Gefaltete Programmhefte'],
  ds: ['Squadrons of <b>paper planes</b> folded from old playbills take off from the far wall, <b>loop once</b>, then <b>dive at you</b> together. When they come out of the loop, step aside.',
    'Staffeln von <b>Papierfliegern</b>, gefaltet aus alten Programmheften, starten an der fernen Wand, <b>drehen einen Looping</b> und <b>stürzen sich dann gemeinsam auf dich</b>. Wenn sie aus dem Looping kommen, tritt zur Seite.'],
  make(T, d, q) { const nS = 5 + Math.round(q), dt = 1.2 - q * .08, sp = 24 + q * 4, sp2 = 30 + q * 5, sit = .35, rise = .45, loop = .8;
    T.every(0, nS, dt, (k) => { const s = tpFarWall(), base = s % 2 ? clamp(H.y + rand(-18, 18), 22, 78) : clamp(H.x + rand(-18, 18), 22, 78), a = tpIn(s), dl = k % 2 ? 1 : -1, tl = sit + rise, td = tl + loop;
      for (let j = -2; j <= 2; j++) { const p = lgWall(s, base + j * 8.5, 2.5);
        S(p.x, p.y, Math.cos(a) * .3, Math.sin(a) * .3, 1.25, { th: 'bone', sh: 'plane', lgb: (b, h) => {
          if (b.t < sit || b._f) return;
          if (!b.pL) { b.pL = 1; b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; }
          if (b.t >= tl && b.t < td) { const r = dl * TAU / loop * h, c = Math.cos(r), s2 = Math.sin(r), vx = b.vx; b.vx = vx * c - b.vy * s2; b.vy = vx * s2 + b.vy * c; }
          else if (b.t >= td) { const an = lgAim(b.x, b.y, .15); b.vx = Math.cos(an) * sp2; b.vy = Math.sin(an) * sp2; b._f = true; } } }); } // out of the loop: at the Soul
      lgS('arrows'); });
    T.hold((nS - 1) * dt + sit + rise + loop + 1.6); } });

tpDef({ id: 'poi', ch: 8, th: 'ember', ic: 'body', look: 'dancer', n: ['The Fire Dancer', 'Der Feuertänzer'],
  ds: ['A fire dancer swings <b>two burning poi</b> in flowers of four, three or two petals; each new flower is <b>drawn a moment before</b> it begins. Stay outside the petals, or keep to the calm right beside the dancer.',
    'Ein Feuertänzer schwingt <b>zwei brennende Poi</b> in Blumen aus vier, drei oder zwei Blättern; jede neue Blume ist <b>kurz vorher vorgezeichnet</b>. Bleib außerhalb der Blätter, oder halt dich in der Ruhe direkt neben dem Tänzer.'],
  make(T, d, q) { const w = twarn(1), nM = 3 + (q > .9 ? 1 : 0), Tm = 2.3 - q * .15, Rh = 6.5, Rp = 16, rates = [[1.5, -4.5], [1.7, -3.4], [-1.4, 4.2], [1.6, 4.8], [-1.5, -4.5]].sort(() => Math.random() - .5);
    const D = [{ x: clamp(50 + (50 - H.x) * .4, 30, 70), y: clamp(50 + (50 - H.y) * .4, 30, 70) }], th = [[rand(0, TAU), rand(0, TAU)]];
    for (let m = 0; m < nM; m++) { const [wh, wp] = rates[m]; th.push([th[m][0] + wh * Tm, th[m][1] + wp * Tm]); } // the hand and the poi turn on without a jump from one flower to the next
    for (let m = 0; m < nM; m++) { const [wh, wp] = rates[m], [h0, p0] = th[m];
      T.at(m * Tm, () => { const A = D[m], L = lgLead(.5), dx = L.x - A.x, dy = L.y - A.y, dd = Math.hypot(dx, dy) || 1, st = Math.min(14, dd * .6), B = { x: clamp(A.x + dx / dd * st, 26, 74), y: clamp(A.y + dy / dd * st, 26, 74) }; D[m + 1] = B;
        const ctr = (u) => ({ x: lerp(A.x, B.x, u / Tm), y: lerp(A.y, B.y, u / Tm) });
        Z.body((u) => Object.assign({ a: 0 }, ctr(u)), 2.4, { th: 'ember', look: 'dancer', on: Tm, snd: 'none' });
        for (const sg of [1, -1]) Z.body((u) => { const C = ctr(u), ah = h0 + wh * u, ap = p0 + wp * u; return { x: C.x + sg * (Rh * Math.cos(ah) + Rp * Math.cos(ap)), y: C.y + sg * (Rh * Math.sin(ah) + Rp * Math.sin(ap)) }; }, 2.1, { th: 'ember', n: 4, lag: .035, on: Tm, snd: sg > 0 ? 'flame' : 'none' }); }); }
    T.hold(nM * Tm + w + .3); } });

tpDef({ id: 'doves', ch: 8, th: 'bone', ic: 'shot', sh: 'dove', n: ['Doves from the Hat', 'Tauben aus dem Hut'],
  ds: ['A magician\'s hat lets out <b>flocks of doves</b> in formation: a wedge, a cup, a line with one gap. Each flock <b>poses for a moment</b>, then flies straight at you as one. Read the shape and step clear, or through the gap.',
    'Ein Zylinder lässt <b>Taubenschwärme</b> in Formation frei: ein Keil, ein Kelch, eine Reihe mit einer Lücke. Jeder Schwarm <b>hält kurz inne</b> und fliegt dann geschlossen geradewegs auf dich zu. Lies die Form und tritt beiseite, oder durch die Lücke.'],
  make(T, d, q) { const nF = 6 + Math.round(q), dt = 1.2 - q * .1, sit = .55, sp = 22 + q * 4, hats = [], forms = [0, 2, 1, 2, 0, 1, 2, 0].slice(0, nF);
    T.at(0, () => { const h0 = hats[0] = tpFar(36, 16); Z.deco(3 * dt + .4, (c, e, tt) => tpHat(c, h0.x, h0.y, tt), { th: 'bone' }); });
    T.at(3 * dt, () => { const h1 = hats[1] = tpFar(36, 16); Z.deco((nF - 3) * dt + sit + .6, (c, e, tt) => tpHat(c, h1.x, h1.y, tt), { th: 'bone' }); });
    forms.forEach((f, k) => T.at(k * dt + .25, () => { const Hh = hats[k < 3 ? 0 : 1] || hats[0], a = lgAim(Hh.x, Hh.y, .2), fx = Math.cos(a), fy = Math.sin(a), nx = -fy, ny = fx, O = { x: Hh.x + fx * 5, y: Hh.y + fy * 5 - 3 }, pts = [];
      if (f === 0) { pts.push([0, 0]); for (let j = 1; j <= 3; j++) pts.push([-j * 3.2, j * 3.4], [-j * 3.2, -j * 3.4]); } // a wedge, tip first
      else if (f === 1) { pts.push([-9.6, 0]); for (let j = 1; j <= 3; j++) pts.push([-9.6 + j * 3.2, j * 3.4], [-9.6 + j * 3.2, -j * 3.4]); } // a cup
      else { const gs = lgPick([-3, -2, 1, 2]); for (let j = -5; j <= 5; j++) if (j !== gs && j !== gs + 1) pts.push([0, j * 3.8]); } // a line with a gap
      for (const [fw, sd] of pts) S(O.x + fx * fw + nx * sd, O.y + fy * fw + ny * sd, fx * .3, fy * .3, 1.1, { th: 'bone', sh: 'dove', ph: sd, lgb: B_.launch(sit, sp) });
      lgS('chirp'); }));
    T.hold((nF - 1) * dt + .25 + sit + 2.0); } });

tpDef({ id: 'mimebox', ch: 8, th: 'moon', ic: 'band', n: ['The Mime\'s Box', 'Die Kiste des Pantomimen'],
  ds: ['A mime builds an <b>invisible box</b> around you, and a bigger one around that. Then the <b>inside burns</b>, and a moment later the space between the walls. Find the <b>door</b> in each box: they are on opposite sides.',
    'Ein Pantomime baut eine <b>unsichtbare Kiste</b> um dich, und eine größere darum. Dann <b>brennt das Innere</b>, und kurz darauf der Raum zwischen den Wänden. Finde die <b>Tür</b> in jeder Kiste: sie liegen auf gegenüberliegenden Seiten.'],
  make(T, d, q) { const nB = 3, per = 3.3 - q * .2, ri = 8.5, ro = 19.5, tk = 1.5, door = 10, t1 = 1.15, t2 = 2.2 - q * .1, on = .45;
    for (let b = 0; b < nB; b++) T.at(b * per, () => {
      const cx = clamp(H.x, 22, 78), cy = clamp(H.y, 22, 78), room = [cy - ro, 100 - cx - ro, 100 - cy - ro, cx - ro], sO = room.indexOf(Math.max(...room)), sI = (sO + 2) % 4, a = ri + tk; // the outer door faces the most room
      const walls = (r, s) => { const x0 = cx - r, y0 = cy - r, x1 = cx + r, y1 = cy + r, gh = door / 2, out = [];
        const hz = (y, dr) => { if (dr) out.push([x0 - tk, y, cx - gh - x0 + tk, tk], [cx + gh, y, x1 + tk - cx - gh, tk]); else out.push([x0 - tk, y, x1 - x0 + 2 * tk, tk]); };
        const vt = (x, dr) => { if (dr) out.push([x, y0, tk, cy - gh - y0], [x, cy + gh, tk, y1 - cy - gh]); else out.push([x, y0, tk, y1 - y0]); };
        hz(y0 - tk, s === 0); vt(x1, s === 1); hz(y1, s === 2); vt(x0 - tk, s === 3); return out; };
      for (const [x, y, w2, h2] of walls(ri, sI).concat(walls(ro, sO))) { const e = Z.cover(x, y, w2, h2, { look: 'glass', th: 'moon', on: t2 + on - .2, snd: 'none' }); e.warn = .35; } // the panes stand at once
      Z.band(cx - ri, cy - ri, 2 * ri, 2 * ri, { th: 'moon', warn: t1, on, snd: 'burst' });
      for (const [x, y, w2, h2] of [[cx - ro, cy - ro, 2 * ro, ro - a], [cx - ro, cy + a, 2 * ro, ro - a], [cx - ro, cy - a, ro - a, 2 * a], [cx + a, cy - a, ro - a, 2 * a]]) Z.band(x, y, w2, h2, { th: 'moon', warn: t2, on, snd: 'none' });
      const ms = (sO + 1) % 4, mp = ms === 0 ? { x: cx, y: cy - ro - 6 } : ms === 1 ? { x: cx + ro + 6, y: cy } : ms === 2 ? { x: cx, y: cy + ro + 6 } : { x: cx - ro - 6, y: cy };
      const mx = clamp(mp.x, 5, 95), my = clamp(mp.y, 6, 94); Z.deco(t2 + on + .3, (c, e, tt) => tpMime(c, mx, my, tt), { th: 'moon' });
      lgS('swap'); });
    T.hold((nB - 1) * per + t2 + on + .3); } });

tpDef({ id: 'twomasks', ch: 8, th: 'rose', ic: 'band', n: ['Comedy and Tragedy', 'Komödie und Tragödie'],
  ds: ['The two masks of the theatre take turns over the stage. Under <b>Tragedy</b> (blue) <b>stand still</b>: moving hurts, and the tears fall around you. Under <b>Comedy</b> (orange) <b>keep moving</b>: standing still hurts. The mask above turns a moment before each change.',
    'Die zwei Masken des Theaters wechseln sich über der Bühne ab. Unter der <b>Tragödie</b> (blau) <b>steh still</b>: Bewegung schmerzt, und die Tränen fallen um dich herum. Unter der <b>Komödie</b> (orange) <b>bleib in Bewegung</b>: Stillstehen schmerzt. Die Maske oben dreht sich kurz vor jedem Wechsel.'],
  make(T, d, q) { const w = twarn(1), nP = 5, Ph = 1.55 - q * .1, gp = .25, first = Math.random() < .5, sp = 26 + q * 4, tP = [];
    for (let i = 0; i < nP; i++) tP.push(w + i * (Ph + gp));
    const kind = (i) => ((i % 2 === 0) === first ? 'still' : 'move'); // still = Tragedy
    tP.forEach((t0, i) => { const k = kind(i);
      T.at(t0 - w, () => Z.band(-2, -2, 104, 104, { pale: k, th: k === 'still' ? 'pale' : 'amber', warn: w, on: Ph, snd: 'none' }));
      if (k === 'still') { T.at(t0 + .05, () => { lgS('note', 1); const n = 12, j = Math.floor(clamp(H.x, 0, 99.9) / (100 / n)); tpRow(0, n, [j - 1, j, j + 1], .35, sp, { th: 'pale', sh: 'drop', r: 1.25 }); });
        T.at(t0 + .65, () => { const n = 12, j = Math.floor(clamp(H.y, 0, 99.9) / (100 / n)); tpRow(H.x < 50 ? 1 : 3, n, [j - 1, j, j + 1], .35, sp, { th: 'pale', sh: 'drop', r: 1.25 }); }); }
      else { T.every(t0 - w + .3, 3, Ph / 3, () => { const P = lgLead(.6); Z.disc(P.x, P.y, 6, { th: 'amber', warn: w, on: .3, snd: 'impact' }); });
        T.every(t0 + .1, 3, Ph / 3, (m) => { S_fan(50, 10, lgAim(50, 10, 0), 3, .5, sp, 1.15, { th: 'amber', sh: 'star', lgb: B_.ttl(Ph - .1 - m * Ph / 3) }); lgS('coin'); }); } }); // the confetti burns out when the mask turns
    T.at(0, () => Z.deco(tP[nP - 1] + Ph + .4, (c, e, tt) => { let i = 0; while (i < nP - 1 && tt >= tP[i + 1] - 1) i++; // the mask of the coming turn, turning over a second before it
      const f = clamp((tt - (tP[i] - 1)) / .25, 0, 1), sx = i === 0 ? 1 : Math.abs(Math.cos(Math.PI * f)), show = i > 0 && f < .5 ? kind(i - 1) : kind(i); tpMaskFace(c, 50, 9, sx, show === 'still'); }, { th: 'rose' }));
    T.hold(tP[nP - 1] + Ph + .4); } });

tpDef({ id: 'grandmask', ch: 8, th: 'gold', ic: 'band', n: ['The Great Mask', 'Die Große Maske'],
  ds: ['A <b>giant mask</b> drifts over the stage and the light burns everywhere <b>except through its eyes and mouth</b>. Its face changes with every strike: <b>an eye that is closing blinks red</b> before it shuts.',
    'Eine <b>riesige Maske</b> treibt über die Bühne, und das Licht brennt überall <b>außer durch ihre Augen und ihren Mund</b>. Mit jedem Schlag ändert sich ihr Gesicht: <b>ein Auge, das sich schließt, blinkt rot</b>, bevor es zugeht.'],
  make(T, d, q) { const w = twarn(1), nS = 6 + Math.round(q), dt = 1.3 - q * .08, on = .4, p1 = rand(0, TAU), p2 = rand(0, TAU), ax = 16 + q * 3, ay = 10 + q * 2;
    const ctr = (t) => ({ x: 50 + ax * Math.sin(.6 * t + p1), y: 48 + ay * Math.sin(.45 * t + p2) });
    const faces = [[1, 1, 'band'], [1, 0, 'band'], [0, 1, 'disc'], [1, 1, 'disc'], [0, 1, 'band'], [1, 0, 'disc']], F = [0]; // left eye, right eye, mouth
    for (let i = 1; i < nS; i++) { let f; do f = randi(0, faces.length - 1); while (f === F[i - 1]); F.push(f); }
    for (let i = 0; i < nS; i++) T.at(i * dt, () => { const ts = i * dt, f = faces[F[i]], pv = faces[F[Math.max(0, i - 1)]];
      Z.inv((tt) => { const C = ctr(ts + tt), hot = tt >= w, k = clamp(tt / w, 0, 1), out = [];
        const put = (s, now, before) => { if (now) out.push(s); else if (before && !hot) { s.die = .3 + .7 * k; out.push(s); } }; // what closes blinks red until the strike
        put({ k: 'disc', x: C.x - 14, y: C.y - 6, r: 7.2 }, f[0], pv[0]); put({ k: 'disc', x: C.x + 14, y: C.y - 6, r: 7.2 }, f[1], pv[1]);
        put({ k: 'band', x: C.x - 11, y: C.y + 8.5, w: 22, h: 5.5 }, f[2] === 'band', pv[2] === 'band'); put({ k: 'disc', x: C.x, y: C.y + 11, r: 5.5 }, f[2] === 'disc', pv[2] === 'disc');
        return out; }, { th: 'gold', warn: w, on, snd: i ? 'none' : 'burst' }); });
    T.at(0, () => Z.deco(nS * dt + w + .4, (c, e, tt) => { const C = ctr(tt); c.translate(C.x, C.y); c.strokeStyle = 'rgba(255,214,120,.55)'; c.lineWidth = .5; // the mask's rim, brows and plumes
      c.beginPath(); c.moveTo(-27, -12); c.quadraticCurveTo(0, -34, 27, -12); c.quadraticCurveTo(25, 18, 0, 26); c.quadraticCurveTo(-25, 18, -27, -12); c.stroke();
      c.lineWidth = .7; c.beginPath(); c.moveTo(-22, -15); c.quadraticCurveTo(-14, -19, -6, -15); c.moveTo(6, -15); c.quadraticCurveTo(14, -19, 22, -15); c.stroke();
      c.strokeStyle = 'rgba(255,120,170,.5)'; c.lineWidth = .4; for (let j = -2; j <= 2; j++) { c.beginPath(); c.moveTo(j * 4, -25); c.quadraticCurveTo(j * 7, -34, j * 9 + Math.sin(G.time * 2 + j) * 1.5, -40); c.stroke(); } }, { th: 'gold' }));
    T.hold((nS - 1) * dt + w + on + .3); } });

tpDef({ id: 'scenery', ch: 8, th: 'gold', ic: 'band', n: ['The Falling Scenery', 'Die Fallende Kulisse'],
  ds: ['Painted <b>flats topple</b> onto the stage, each one marked where it will land, and then <b>lie there as walls</b> that stop you and every shot. Sandbags drop from above, and later volleys come across: <b>hide behind a fallen flat</b> or slip through the gap.',
    'Bemalte <b>Kulissen kippen</b> auf die Bühne, jede dort markiert, wo sie landen wird, und <b>liegen dann als Wände da</b>, die dich und jedes Geschoss aufhalten. Sandsäcke fallen von oben, und später kommen Salven herüber: <b>versteck dich hinter einer umgefallenen Kulisse</b> oder schlüpf durch die Lücke.'],
  make(T, d, q) { const w = twarn(1.1), nF = 5, dtF = 1.35 - q * .1, end = w + nF * dtF + 2.6, placed = [], sp = 26 + q * 4;
    for (let i = 0; i < nF; i++) T.at(i * dtF, () => { const L = lgLead(.4); let r = null;
      for (let n = 0; n < 16 && !r; n++) { const vert = Math.random() < .5, fw = vert ? 13 : 30, fh = vert ? 30 : 13, c0 = { x: clamp(L.x - rand(.2, .8) * fw, 4, 96 - fw), y: clamp(L.y - rand(.2, .8) * fh, 4, 96 - fh), w: fw, h: fh, vert };
        if (placed.every((p) => c0.x > p.x + p.w + 9 || p.x > c0.x + c0.w + 9 || c0.y > p.y + p.h + 9 || p.y > c0.y + c0.h + 9)) r = c0; } // never on another flat, and room to walk between them
      if (!r) return; placed.push(r); const hinge = r.vert ? lgPick([0, 2]) : lgPick([1, 3]);
      Z.band(r.x, r.y, r.w, r.h, { th: 'gold', warn: w, on: .3, snd: 'impact' });
      Z.cover(r.x, r.y, r.w, r.h, { look: 'flat', th: 'gold', warn: w, on: end - i * dtF - w, snd: 'none' });
      Z.deco(w + .05, (c, e, tt) => tpFlatFall(c, r, hinge, clamp(tt / w, 0, 1)), { th: 'gold' }); });
    T.every(w + .4, Math.floor((nF * dtF) / 1.2), 1.2, () => { const P = lgLead(.4); Z.shell(P.x, P.y, 5.5, 'sky', { th: 'gold', on: .3, snd: 'impact' }); });
    for (const [tv, horiz] of [[w + 3 * dtF + .3, true], [w + 4 * dtF + .7, false]]) T.at(tv, () => { const n = 12, s = horiz ? lgPick([1, 3]) : lgPick([0, 2]), j = Math.floor(clamp(horiz ? H.y : H.x, 0, 99.9) / (100 / n)), g = clamp(j + lgPick([-2, 2]), 0, n - 2);
      tpRow(s, n, [g, g + 1], .6, sp, { th: 'gold', sh: 'coin', r: 1.3 }); lgS('coin'); });
    T.hold(end); } });

tpDef({ id: 'hoops', ch: 8, th: 'ember', ic: 'band', n: ['Hoops of Fire', 'Feuerreifen'],
  ds: ['The stage tips and you <b>fall to the floor</b>: flick up to <b>jump</b>. Walls of fire sweep across, each with a <b>burning hoop</b> to leap through. Jump just before a wall reaches you; a low hoop leaves you more time than a high one. Stones fall now and then.',
    'Die Bühne kippt und du <b>fällst auf den Boden</b>: wisch nach oben, um zu <b>springen</b>. Feuerwände ziehen herüber, jede mit einem <b>brennenden Reifen</b>, durch den du springst. Spring kurz bevor eine Wand dich erreicht; ein tiefer Reifen lässt dir mehr Zeit als ein hoher. Ab und zu fallen Steine.'],
  make(T, d, q) { const w = twarn(1.3), fl = 86, v = 46 + q * 4, n = 5 + Math.round(q), dtc = .95 - q * .06, side = lgSgn(), x0 = side > 0 ? 1.5 : 98.5, cr = 104 / v, cols = [];
    let tc = w + .6; for (let i = 0; i < n; i++) { const pair = i % 3 === 2 && i < n - 1, bot = pair ? rand(4, 5.5) : rand(5, 12.5); // a pair needs low hoops: one jump clears both
      cols.push({ t: tc, bot, top: Math.max(21, bot + rand(15, 19)) }); if (pair) cols.push({ t: tc + 8 / v, bot: rand(4, 5.5), top: 23 }); tc += dtc + (pair ? .35 : 0); }
    const on = tc - w + cr + .3;
    T.at(0, () => Z.grav({ floor: fl, warn: w, on, th: 'ember' }));
    for (const cl of cols) T.at(cl.t - twarn(1), () => { const w1 = twarn(1);
      for (const [ya, yb] of [[-2, fl - cl.top], [fl - cl.bot, 102]]) { const e = Z.band(x0 - 1.5, ya, 3, yb - ya, { th: 'ember', warn: w1, on: cr + .1, snd: ya < 0 ? 'flame' : 'none' }); e.mv = (tt) => ({ x: x0 - 1.5 + side * v * Math.max(0, tt - e.warn) }); }
      Z.deco(w1 + cr + .2, (c, e, tt) => { const x = x0 + side * v * Math.max(0, tt - w1); if (x < -3 || x > 103) return; const yc = fl - (cl.bot + cl.top) / 2, ry = (cl.top - cl.bot) / 2 + .6, hot = tt >= w1; // the hoop
        c.strokeStyle = hot ? '#ffb040' : `rgba(255,160,60,${(.3 + .5 * clamp(tt / w1, 0, 1)).toFixed(3)})`; c.lineWidth = hot ? .9 : .5; c.beginPath(); c.ellipse(x, yc, 2.6, ry, 0, 0, TAU); c.stroke();
        if (hot) { c.strokeStyle = '#fff1d0'; c.lineWidth = .3; c.stroke(); } }, { th: 'ember' }); });
    T.every(w + 1.6, 3, (tc - w - 1.6) / 3, () => { const P = lgLead(.4); Z.shell(lgC(P.x, 6), fl - 6, 5.5, 'sky', { th: 'ember', on: .3, snd: 'impact' }); });
    T.hold(w + on + .2); } });

tpDef({ id: 'tango', ch: 8, th: 'blood', ic: 'body', look: 'dancer', n: ['The Red Tango', 'Der Rote Tango'],
  ds: ['A dancer in red <b>dashes across the floor</b> in sharp straight lines, each one <b>drawn a moment before</b>, and every step <b>burns on a while</b> after she has gone. Every third step she throws roses at you.',
    'Eine Tänzerin in Rot <b>jagt in scharfen geraden Linien über den Boden</b>, jede <b>kurz vorher vorgezeichnet</b>, und jeder Schritt <b>brennt noch eine Weile</b>, nachdem sie fort ist. Bei jedem dritten Schritt wirft sie Rosen nach dir.'],
  make(T, d, q) { const w = twarn(1), n = 10 + Math.round(q * 2), dt = .64 - q * .05, dash = .28, linger = .85, sp = 26 + q * 4, pts = [tpFar(30, 12)];
    for (let i = 0; i < n; i++) { T.at(i * dt, () => { const A = pts[i], L = lgLead(.4); let a = Math.atan2(L.y - A.y, L.x - A.x) + rand(-.12, .12), D = Math.min(Math.hypot(L.x - A.x, L.y - A.y) + 14, 58, tpRay(A.x, A.y, a, 6));
        if (D < 12) { a += lgSgn() * Math.PI / 2; D = Math.min(30, tpRay(A.x, A.y, a, 6)); } // too close: a step to the side
        if (D < 8) { a = Math.atan2(50 - A.y, 50 - A.x); D = Math.min(30, tpRay(A.x, A.y, a, 6)); }
        const B = { x: A.x + Math.cos(a) * D, y: A.y + Math.sin(a) * D }; pts[i + 1] = B;
        Z.poly([[A.x, A.y], [B.x, B.y]], 2.6, { th: 'blood', warn: w, on: dash + linger, run: dash, bang: i === 0, snd: 'sword' }); // it burns behind her as she goes
        Z.body(lgLine(A.x, A.y, B.x, B.y, dash, false), 2.5, { th: 'blood', look: 'dancer', warn: w, on: i < n - 1 ? dt : dash + .3, snd: 'none' }); });
      if (i % 3 === 2) T.at(i * dt + twarn(1) + dash, () => { const B = pts[i + 1]; if (B) { S_fan(B.x, B.y, lgAim(B.x, B.y, .2), 3, .45, sp, 1.15, { th: 'rose', sh: 'petal' }); lgS('swap'); } }); }
    T.hold((n - 1) * dt + w + dash + linger + .3); } });

tpDef({ id: 'followspot', ch: 8, th: 'gold', ic: 'disc', n: ['The Follow Spots', 'Die Verfolger'],
  ds: ['Three <b>spotlights</b> from the gallery hunt you around the stage. Each one <b>locks</b> (brackets close round it) a moment before it <b>burns</b>, and its light stays hot a little while; then it hunts on from there. Keep moving and keep them apart.',
    'Drei <b>Scheinwerfer</b> von der Galerie jagen dich über die Bühne. Jeder <b>rastet ein</b> (Klammern schließen sich um ihn), kurz bevor er <b>brennt</b>, und sein Licht bleibt eine Weile heiß; dann jagt er von dort weiter. Bleib in Bewegung und halte sie auseinander.'],
  make(T, d, q) { const w = twarn(1.25), nC = 4, sps = [34, 27, 20].map((s) => s * (1 + q * .12)), r = 7.8, on = .7, lamps = [22, 50, 78], cur = [], end = 2 * .45 + nC * (w + .1) + on + .3;
    for (let j = 0; j < 3; j++) for (let k = 0; k < nC; k++) T.at(j * .45 + k * (w + .1), () => { const pv = cur[j], st = pv ? { x: pv.x, y: pv.y } : { x: lamps[j], y: 12 };
      cur[j] = Z.disc(st.x, st.y, r, { th: 'gold', warn: w, on, chase: sps[j], lock: .55, snd: j ? 'none' : 'impact' }); });
    T.at(0, () => Z.deco(end, (c) => { for (let j = 0; j < 3; j++) { const z = cur[j], lx = lamps[j]; // the lamps in the gallery and their beams
      c.fillStyle = '#2a2420'; c.fillRect(lx - 2.2, -.5, 4.4, 2.6); c.fillStyle = '#ffe9b0'; c.beginPath(); c.arc(lx, 2.1, 1.2, 0, TAU); c.fill();
      if (!z || z.t > z.warn + z.on) continue; const hot = z.t >= z.warn; c.fillStyle = hot ? 'rgba(255,236,180,.12)' : 'rgba(255,236,180,.05)'; c.beginPath(); c.moveTo(lx - 1.2, 2.2); c.lineTo(z.x - r, z.y); c.lineTo(z.x + r, z.y); c.lineTo(lx + 1.2, 2.2); c.closePath(); c.fill(); } }, { th: 'gold' }));
    T.hold(end); } });
