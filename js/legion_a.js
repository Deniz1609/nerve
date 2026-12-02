'use strict';
// =====================================================================
// SILENT PRAYER v67/v69 - legion, part one: the new attacks of chapters 1-5 (engine in legion.js).
// Rules they keep: one attack at a time, every strike warned for about a second with its whole shape shown, and a way
// out always in reach (a safe lane beside you, a gap in a ring, a cell next to yours). They read where you are and
// where you are going (lgLead), so standing still never works.
// =====================================================================
const lgC = (v, m = 5) => clamp(v, m, 100 - m);
const lgSgn = () => (Math.random() < .5 ? -1 : 1);
const lgPick = (a) => a[Math.floor(Math.random() * a.length)];
const lgTile = (n) => ({ i: clamp(Math.floor(H.x / (100 / n)), 0, n - 1), j: clamp(Math.floor(H.y / (100 / n)), 0, n - 1) });
const lgW0 = () => twarn(1);
let lgSndT2 = 0;
function lgS(name, ...a) { const now = performance.now(); if (now - lgSndT2 < 60) return; lgSndT2 = now; try { if (Snd[name]) Snd[name](...a); } catch (_) { } }
// strike the cells of an n x n grid for which hot(i, j) is true, one band per run of cells in a row
function lgGrid(n, hot, o) {
  const s = 100 / n;
  for (let j = 0; j < n; j++) { let i = 0; while (i < n) { if (!hot(i, j)) { i++; continue; } let e = i; while (e + 1 < n && hot(e + 1, j)) e++; Z.band(i * s, j * s, (e - i + 1) * s, s, Object.assign({}, o)); i = e + 1; } }
}
// lanes 0..n-1 across the box (columns, or rows): strike every lane not in open, merged into runs
function lgLanes(rows, n, open, o) {
  const s = 100 / n; let i = 0;
  while (i < n) { if (open.has(i)) { i++; continue; } let e = i; while (e + 1 < n && !open.has(e + 1)) e++; const a = i * s - (i ? 0 : 2), b = (e + 1) * s + (e === n - 1 ? 2 : 0);
    if (rows) Z.band(-2, a, 104, b - a, Object.assign({}, o)); else Z.band(a, -2, b - a, 104, Object.assign({}, o)); i = e + 1; }
}
// a point on wall `side` (0 top, 1 right, 2 bottom, 3 left) at position u along it, `inset` inside
const lgWall = (side, u, inset = 2) => (side === 0 ? { x: u, y: inset } : side === 1 ? { x: 100 - inset, y: u } : side === 2 ? { x: u, y: 100 - inset } : { x: inset, y: u });

// the Molten Labyrinth: a perfect maze carved from the Soul's cell, each cell's distance from it and the cell the lava comes from
let LG_MAZE = null;
function lgMaze(N, sx, sy) {
  const D = [[1, 0], [0, 1], [-1, 0], [0, -1]], id = (i, j) => j * N + i, open = Array.from({ length: N * N }, () => new Set()), seen = new Set([id(sx, sy)]), st = [[sx, sy]];
  while (st.length) { const [i, j] = st[st.length - 1], nb = [];
    D.forEach((dd, k) => { const a = i + dd[0], b = j + dd[1]; if (a >= 0 && b >= 0 && a < N && b < N && !seen.has(id(a, b))) nb.push([a, b, k]); });
    if (!nb.length) { st.pop(); continue; }
    const [a, b, k] = nb[Math.floor(Math.random() * nb.length)]; open[id(i, j)].add(k); open[id(a, b)].add((k + 2) % 4); seen.add(id(a, b)); st.push([a, b]); }
  const dist = new Array(N * N).fill(-1), par = new Array(N * N).fill(-1), qu = [id(sx, sy)]; dist[qu[0]] = 0;
  while (qu.length) { const c = qu.shift(), i = c % N, j = Math.floor(c / N); for (const k of open[c]) { const n = id(i + D[k][0], j + D[k][1]); if (dist[n] < 0) { dist[n] = dist[c] + 1; par[n] = c; qu.push(n); } } }
  let ex = 0; for (let c = 0; c < N * N; c++) if (dist[c] > dist[ex]) ex = c;
  return { N, open, dist, par, ex };
}
// the walls between cells that have no passage, merged into long runs
function lgMazeWalls(M, s) {
  const N = M.N, out = [], id = (i, j) => j * N + i;
  for (let i = 0; i < N - 1; i++) { let j0 = -1; for (let j = 0; j <= N; j++) { const wall = j < N && !M.open[id(i, j)].has(0); if (wall && j0 < 0) j0 = j; if (!wall && j0 >= 0) { out.push([(i + 1) * s, j0 * s, (i + 1) * s, j * s]); j0 = -1; } } }
  for (let j = 0; j < N - 1; j++) { let i0 = -1; for (let i = 0; i <= N; i++) { const wall = i < N && !M.open[id(i, j)].has(1); if (wall && i0 < 0) i0 = i; if (!wall && i0 >= 0) { out.push([i0 * s, (j + 1) * s, i * s, (j + 1) * s]); i0 = -1; } } }
  return out;
}

// ================================================================ chapter 1: ember
lgDef({ id: 'cinders', ch: 1, th: 'ember', ic: 'band', n: ['Cinder Columns', 'Glutsäulen'],
  ds: ['Pillars of fire fall in five lanes. Each volley leaves <b>two lanes open</b>, one of them right beside you, and the open lanes move every time. The last volleys fall across.', 'Feuersäulen fallen in fünf Bahnen. Jede Salve lässt <b>zwei Bahnen frei</b>, eine davon direkt neben dir, und die freien Bahnen wandern jedes Mal. Die letzten Salven fallen quer.'],
  make(T, d, q) { const n = 6 + Math.round(q * 2);
    T.every(0, n, .95, (i) => { const rows = i >= n - 2, me = clamp(Math.floor((rows ? H.y : H.x) / 20), 0, 4);
      let a = me + lgSgn(); if (a < 0 || a > 4) a = 2 * me - a; let b; do b = randi(0, 4); while (b === me || b === a);
      lgLanes(rows, 5, new Set([a, b]), { th: 'ember', on: .3 }); }); } });

lgDef({ id: 'brandlines', ch: 1, th: 'ember', ic: 'beam', n: ['Brand Lines', 'Brandlinien'],
  ds: ['Burning lines cut across the box from every wall, one after another, each aimed at <b>where you are going</b>. Several glow at once; step off each before it burns.', 'Brennende Linien schneiden von allen Wänden durch die Box, eine nach der anderen, jede auf <b>den Ort, zu dem du gehst</b>. Mehrere glühen zugleich; tritt von jeder herunter, bevor sie brennt.'],
  make(T, d, q) { const n = 8 + Math.round(q * 4);
    T.every(0, n, .42, () => { const P = lgLead(.35), a = rand(0, Math.PI), c = lgCross(P.x, P.y, a, 2), f = Math.random() < .5;
      Z.beam(f ? c.x0 : c.x1, f ? c.y0 : c.y1, f ? a : a + Math.PI, 4.5, { th: 'ember', on: .28 }); }); } });

lgDef({ id: 'kiln', ch: 1, th: 'ember', ic: 'ring', n: ['Kiln Rings', 'Brennofenringe'],
  ds: ['A ring of fire bursts out from <b>the spot you stood on</b> and sweeps the whole box. Only its <b>open gap</b> (the bright posts) lets you through; it always faces the open room. Ring after ring.', 'Ein Feuerring bricht aus <b>der Stelle, auf der du standest</b>, und fegt durch die ganze Box. Nur seine <b>offene Lücke</b> (die hellen Pfosten) lässt dich durch; sie zeigt immer zum freien Raum. Ring um Ring.'],
  make(T, d, q) { const n = 4 + Math.round(q);
    T.every(0, n, 1.1, () => { const x = H.x, y = H.y, ga = Math.atan2(50 - y + rand(-18, 18), 50 - x + rand(-18, 18));
      Z.ring(x, y, 1.5, 150, 3.2, { th: 'ember', on: 2.2, gaps: [[ga, .95]] }); }); } });

lgDef({ id: 'ashfan', ch: 1, th: 'ember', ic: 'shot', sh: 'orb', n: ['Ash Fans', 'Aschefächer'],
  ds: ['Two sigils in the upper corners throw fans of embers in turn. One fan is <b>aimed at you</b>, the next leaves <b>its gap on you</b>: read which one is coming.', 'Zwei Siegel in den oberen Ecken werfen abwechselnd Glutfächer. Ein Fächer <b>zielt auf dich</b>, der nächste lässt <b>seine Lücke auf dir</b>: lies, welcher kommt.'],
  make(T, d, q) { const w0 = lgW0(), n = 8 + Math.round(q * 2), P0 = [{ x: 12, y: 9 }, { x: 88, y: 9 }];
    P0.forEach((p) => Z.src(p.x, p.y, { th: 'ember', on: n * .46 + .2 }));
    T.every(w0, n, .46, (i) => { const p = P0[i % 2], a = lgAim(p.x, p.y, .15), even = i % 2 === 0;
      S_fan(p.x, p.y, a, even ? 7 : 6, even ? .9 : .78, 24, 1.25, { th: 'ember', sh: 'orb' }); lgS('fireball'); }); } });

lgDef({ id: 'maze', ch: 1, th: 'ember', ic: 'maze', n: ['Molten Labyrinth', 'Glühendes Labyrinth'],
  ds: ['Basalt walls rise into <b>a maze around you</b>, and the walls burn. Lava wells up where you stand and <b>floods every passage behind you</b>, dead ends too. Only the pale haven at the far end stays cool: read the way out while the walls rise, then run.', 'Basaltwände wachsen zu <b>einem Labyrinth um dich</b>, und die Wände brennen. Lava quillt dort hervor, wo du stehst, und <b>flutet jeden Gang hinter dir</b>, auch die Sackgassen. Nur der blasse Zufluchtsort am fernen Ende bleibt kühl: Lies den Weg hinaus, während die Wände wachsen, dann lauf.'],
  make(T, d, q) { const N = 5, s = 100 / N, me = lgTile(N); let M = null;
    for (let k = 0, bd = 99; k < 60; k++) { const m = lgMaze(N, me.i, me.j), L = m.dist[m.ex], dd = L < 10 ? 10 - L : L > 13 ? L - 13 : 0; if (dd < bd) { bd = dd; M = m; } if (!dd) break; } // a way out 10 to 13 cells long
    LG_MAZE = M;
    const Tw = lgW0() + .35, step = .37 - .05 * q, T0 = Tw + .6, wl = lgW0(), maxD = M.dist[M.ex], End = T0 + (maxD - 1) * step + 1.0;
    T.at(0, () => {
      for (const w of lgMazeWalls(M, s)) Z.seg(w[0], w[1], w[2], w[3], 2.6, { th: 'ember', look: 'basalt', top: true, warn: Tw, on: End - Tw, bang: false, snd: 'impact', nmOff: true });
      const ex = M.ex % N, ey = Math.floor(M.ex / N); Z.src(ex * s + s / 2, ey * s + s / 2, { th: 'ember', safe: true, r: 6.5, warn: .2, on: End + .1 });
      lgS('rumble', .6); });
    for (let k = 0; k < maxD; k++) T.at(T0 + k * step - wl, () => {
      for (let c = 0; c < N * N; c++) { if (M.dist[c] !== k) continue; const i = c % N, j = Math.floor(c / N), p = M.par[c], fx = p < 0 ? 0 : i - p % N, fy = p < 0 ? 0 : j - Math.floor(p / N);
        Z.band(i * s, j * s, s, s, { th: 'ember', look: 'lava', flow: [fx, fy], warn: wl, on: End - (T0 + k * step), snd: k ? 'flame' : 'fire-boom', bang: false, nmOff: true }); } });
    T.hold(End); } });

lgDef({ id: 'bellows', ch: 1, th: 'ember', ic: 'band', n: ['Bellows Walls', 'Blasebalgwände'],
  ds: ['Walls of heat cross the box from the side, each with <b>one gap</b>, always far from you. The next wall comes from another side while the last one is still moving.', 'Hitzewände ziehen von der Seite durch die Box, jede mit <b>einer Lücke</b>, immer weit weg von dir. Die nächste Wand kommt von einer anderen Seite, während die letzte noch wandert.'],
  make(T, d, q) { const n = 3 + Math.round(q);
    T.every(0, n, 1.7, (i) => { const vert = i % 2 === 1, me = vert ? H.y : H.x, far = vert ? H.x : H.y; let gc, g = 0; do gc = rand(14, 86); while ((Math.abs(gc - me) < 20 || Math.abs(gc - me) > 46) && g++ < 40);
      const gw = 18, tk = 6, dur = 2.3, fwd = far > 50, p0 = fwd ? -tk : 100, dp = fwd ? 100 + tk : -(100 + tk), o = { th: 'ember', on: dur, snd: 'flame' };
      if (!vert) { Z.mband(-2, p0, gc - gw / 2 + 2, tk, 0, dp, o); Z.mband(gc + gw / 2, p0, 102 - (gc + gw / 2), tk, 0, dp, o); }
      else { Z.mband(p0, -2, tk, gc - gw / 2 + 2, dp, 0, o); Z.mband(p0, gc + gw / 2, tk, 102 - (gc + gw / 2), dp, 0, o); } }); } });

// ================================================================ chapter 2: frost
lgDef({ id: 'icicles', ch: 2, th: 'frost', ic: 'shot', sh: 'needle', n: ['Icicle Rows', 'Eiszapfenreihen'],
  ds: ['Rows of icicles break from the ceiling and fall faster and faster. Each row has <b>one gap</b> that walks a step left or right from the last one: walk with it.', 'Reihen von Eiszapfen brechen von der Decke und fallen immer schneller. Jede Reihe hat <b>eine Lücke</b>, die einen Schritt nach links oder rechts wandert: geh mit ihr.'],
  make(T, d, q) { const w0 = lgW0(), n = 9 + Math.round(q * 2), xs = []; for (let x = 6; x <= 94; x += 8) xs.push(x);
    [20, 40, 60, 80].forEach((x) => Z.src(x, 4, { th: 'frost', r: 2.6, on: n * .5 }));
    let g = clamp(Math.round((H.x - 10) / 8), 0, 10), dir = lgSgn();
    T.every(w0, n, .5, (i) => { if (i) { if (Math.random() < .3) dir = -dir; g += dir; if (g < 0 || g > 10) { dir = -dir; g += 2 * dir; } }
      xs.forEach((x, k) => { if (k === g || k === g + 1) return; S(x, -2, 0, 8, 1.1, { th: 'frost', sh: 'needle', ay: 42 }); }); lgS('shatter'); }); } });

lgDef({ id: 'floe', ch: 2, th: 'frost', ic: 'beam', n: ['Breaking Floe', 'Brechende Scholle'],
  ds: ['The ice cracks in <b>three lines at once</b>, a star through a point right beside you. Find the wedge between the cracks; the next star is already forming.', 'Das Eis bricht in <b>drei Linien zugleich</b>, ein Stern durch einen Punkt direkt neben dir. Finde den Keil zwischen den Rissen; der nächste Stern bildet sich schon.'],
  make(T, d, q) { const n = 5 + Math.round(q * 2);
    T.every(0, n, .72, () => { const a = rand(0, TAU), px = lgC(H.x + Math.cos(a) * 7, 8), py = lgC(H.y + Math.sin(a) * 7, 8), b = rand(0, Math.PI);
      for (let k = 0; k < 3; k++) Z.beam(px, py, b + k * Math.PI / 3, 3, { th: 'frost', on: .3, both: true, bang: false, snd: 'crack' }); }); } });

lgDef({ id: 'rime', ch: 2, th: 'frost', ic: 'shot', sh: 'flake', n: ['Rime Spiral', 'Reifspirale'],
  ds: ['From the middle, two arms of frost turn one way and two arms of moonlight the other. Their crossings leave <b>moving diamonds</b> of open floor.', 'Aus der Mitte drehen sich zwei Frostarme in die eine Richtung und zwei Mondlichtarme in die andere. Ihre Kreuzungen lassen <b>wandernde Rauten</b> freien Bodens.'],
  make(T, d, q) { const w0 = lgW0(), iv = .17, N = Math.round((4 + q) / iv); Z.src(50, 50, { th: 'frost', r: 5, on: N * iv + .2 });
    let a = rand(0, TAU), b = rand(0, TAU);
    T.every(w0, N, iv, (i) => { a += .32; b -= .21; for (const aa of [a, a + Math.PI]) S(50, 50, Math.cos(aa) * 20, Math.sin(aa) * 20, 1.15, { th: 'frost', sh: 'flake' });
      if (i % 3 === 0) for (const bb of [b, b + Math.PI]) S(50, 50, Math.cos(bb) * 15, Math.sin(bb) * 15, 1.15, { th: 'moon', sh: 'orb' }); }); } });

lgDef({ id: 'wolves', ch: 2, th: 'frost', ic: 'body', look: 'wolf', n: ['Frost Hunt', 'Frostjagd'],
  ds: ['Wolves of ice <b>dash straight across</b> the box along a marked track, aimed at where you are going. Every third time two run side by side.', 'Wölfe aus Eis <b>preschen geradewegs</b> auf einer markierten Spur durch die Box, auf den Ort, zu dem du gehst. Jedes dritte Mal laufen zwei nebeneinander.'],
  make(T, d, q) { const w0 = lgW0(), n = 6 + Math.round(q * 2);
    T.every(0, n, .62, (i) => { const P = lgLead(.25), a = (i % 2 ? Math.PI / 2 : 0) + rand(-.5, .5), c = lgCross(P.x, P.y, a, 6), rev = Math.random() < .5;
      const [x0, y0, x1, y1] = rev ? [c.x1, c.y1, c.x0, c.y0] : [c.x0, c.y0, c.x1, c.y1], dur = c.len / 78;
      Z.body(lgLine(x0, y0, x1, y1, dur), 3, { th: 'frost', look: 'wolf', on: dur, snd: 'spin' });
      if (i % 3 === 2) { const s = lgSgn() * 14, nx = -Math.sin(a) * s, ny = Math.cos(a) * s; Z.body(lgLine(x0 + nx, y0 + ny, x1 + nx, y1 + ny, dur), 3, { th: 'frost', look: 'wolf', on: dur, warn: w0 + .12 }); } }); } });

lgDef({ id: 'hail', ch: 2, th: 'frost', ic: 'band', n: ['Hail Grid', 'Hagelraster'],
  ds: ['Hail hammers the whole floor except <b>four squares</b>, always right beside the square you are on. Step over, then over again.', 'Hagel prasselt auf den ganzen Boden außer <b>vier Feldern</b>, immer direkt neben dem Feld, auf dem du stehst. Tritt hinüber, dann wieder.'],
  make(T, d, q) { const n = 4 + Math.round(q);
    T.every(0, n, 1.25, () => { const me = lgTile(5), opts = [];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const ins = me.i >= i && me.i <= i + 1 && me.j >= j && me.j <= j + 1, dd = Math.max(Math.abs(me.i - (i + .5)), Math.abs(me.j - (j + .5))); if (!ins && dd <= 1.5) opts.push([i, j]); }
      const [si, sj] = lgPick(opts); lgGrid(5, (i, j) => !(i >= si && i <= si + 1 && j >= sj && j <= sj + 1), { th: 'frost', on: .32, snd: 'shatter' }); }); } });

lgDef({ id: 'shelves', ch: 2, th: 'frost', ic: 'band', n: ['Glacier Shelves', 'Gletscherbänke'],
  ds: ['Shelves of ice grind out from the walls, every row from the other side, leaving <b>a zigzag of open ends</b>. Then they all switch sides: go up, down or across.', 'Eisbänke schieben sich aus den Wänden, jede Reihe von der anderen Seite, und lassen <b>einen Zickzack offener Enden</b>. Dann wechseln alle die Seite: geh hoch, runter oder hinüber.'],
  make(T, d, q) { const n = 4 + Math.round(q); let flip = Math.random() < .5;
    T.every(0, n, 1.3, () => { flip = !flip; for (let r = 0; r < 5; r++) { const left = (r % 2 === 0) !== flip, w = 64; Z.band(left ? -2 : 100 - w, r * 20 - (r ? 0 : 2), w + 2, 20 + (r === 0 || r === 4 ? 2 : 0), { th: 'frost', on: .5, snd: 'impact' }); } }); } });

// ================================================================ chapter 3: gold and bone
lgDef({ id: 'pendulums', ch: 3, th: 'gold', ic: 'beam', n: ['Twin Pendulums', 'Zwillingspendel'],
  ds: ['Golden blades hang from the top corners and <b>sweep a wedge</b> of the box, the corners taking turns. The wedge always holds you: leave it before the blade passes.', 'Goldene Klingen hängen in den oberen Ecken und <b>schwingen durch einen Keil</b> der Box, die Ecken abwechselnd. Der Keil enthält immer dich: verlass ihn, bevor die Klinge vorbeizieht.'],
  make(T, d, q) { const n = 5 + Math.round(q);
    T.every(0, n, 1.05, (i) => { const left = i % 2 === 0, px = left ? 0 : 100, aMe = Math.atan2(H.y, H.x - px), dir = aMe < Math.PI / 4 || (aMe > Math.PI / 2 && aMe < Math.PI * .75) ? 1 : -1, sp = .62;
      const lo = left ? .06 : Math.PI / 2 + .06, hi = left ? Math.PI / 2 - .06 : Math.PI - .06;
      let a1 = clamp(aMe + dir * sp * .22, lo, hi), a0 = clamp(a1 - dir * sp, lo, hi); if (Math.abs(a1 - a0) < .5) { a0 = clamp(aMe - dir * sp * .22, lo, hi); a1 = clamp(a0 + dir * sp, lo, hi); }
      Z.sweep(px, 0, a0, a1, 4, .75, { th: 'gold', snd: 'spin' }); }); } });

lgDef({ id: 'ossuary', ch: 3, th: 'bone', ic: 'disc', n: ['Ossuary Floor', 'Beinhausboden'],
  ds: ['The floor is a board of sixteen bone slabs. The slabs <b>of your colour</b> burst; step onto a neighbour. Then the other colour bursts.', 'Der Boden ist ein Brett aus sechzehn Knochenplatten. Die Platten <b>deiner Farbe</b> bersten; tritt auf eine Nachbarplatte. Dann birst die andere Farbe.'],
  make(T, d, q) { const n = 5 + Math.round(q);
    T.every(0, n, 1.0, () => { const me = lgTile(4), par = (me.i + me.j) % 2;
      for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if ((a + b) % 2 === par) Z.disc(12.5 + a * 25, 12.5 + b * 25, 13.5, { th: 'bone', on: .3, snd: 'crack' }); }); } });

function lgCrownB(cx, cy, R0, a0, w, tw) {
  return (b) => { if (b._f) return; const t = b.t, r = t <= tw ? R0 : R0 * (1 - clamp((t - tw) / 1.0, 0, 1)), a = a0 + w * t;
    b.x = cx + Math.cos(a) * Math.max(r, 2.5); b.y = cy + Math.sin(a) * Math.max(r, 2.5); b.vx = b.vy = 0;
    if (t > tw + 1.0) { b._f = true; b.vx = Math.cos(a) * 24; b.vy = Math.sin(a) * 24; } };
}
lgDef({ id: 'crown', ch: 3, th: 'gold', ic: 'shot', sh: 'coin', n: ['Crown of Coins', 'Münzkrone'],
  ds: ['A crown of coins circles <b>around you</b>, turning. Then it closes to the point where you stood and flies apart again. Leave through the <b>missing coins</b>, and stay in line with them.', 'Eine Münzkrone kreist <b>um dich</b> und dreht sich. Dann schließt sie sich zu dem Punkt, an dem du standest, und fliegt wieder auseinander. Geh durch die <b>fehlenden Münzen</b> und bleib in ihrer Linie.'],
  make(T, d, q) { const w0 = lgW0();
    T.every(0, 4, 1.85, () => { const cx = H.x, cy = H.y, N = 14, gap = randi(0, N - 1), w = lgSgn() * 1.1; Z.src(cx, cy, { th: 'gold', r: 2.5, on: 1.2 });
      for (let k = 0; k < N; k++) { if (k === gap || k === (gap + 1) % N) continue; const a0 = k / N * TAU;
        const b = S(cx + Math.cos(a0) * 34, cy + Math.sin(a0) * 34, 0, 0, 1.3, { th: 'gold', sh: 'coin' }); b.lgb = lgCrownB(cx, cy, 34, a0, w, w0); } lgS('coin'); }); } });

lgDef({ id: 'ledger', ch: 3, th: 'gold', ic: 'band', n: ['Ledger Lines', 'Kontobuchlinien'],
  ds: ['Ruled lines of gold slide down the page one after another, each with <b>one gap</b> a little to the side of the last. Thread down through them.', 'Linien aus Gold gleiten nacheinander über die Seite herab, jede mit <b>einer Lücke</b>, etwas seitlich von der letzten. Fädle dich durch sie hindurch.'],
  make(T, d, q) { const n = 10 + Math.round(q * 2), tk = 3.2, dur = 1.55; let gx = H.x;
    T.every(0, n, .48, () => { gx = lgC(gx + lgSgn() * rand(10, 16), 12); const gw = 20, o = { th: 'gold', on: dur, snd: 'tick' };
      Z.mband(-2, -tk, gx - gw / 2 + 2, tk, 0, 104 + tk, o); Z.mband(gx + gw / 2, -tk, 102 - gx - gw / 2, tk, 0, 104 + tk, o); }); } });

lgDef({ id: 'verdict', ch: 3, th: 'gold', ic: 'disc', n: ['Verdict', 'Urteilsspruch'],
  ds: ['A line splits the box and <b>the side you stand on</b> is judged, and it is the larger side: the line sits beyond the middle. Cross it fast. It turns each time.', 'Eine Linie teilt die Box und <b>die Seite, auf der du stehst</b>, wird gerichtet, und sie ist die größere: Die Linie liegt jenseits der Mitte. Überquere sie schnell. Sie dreht sich jedes Mal.'],
  make(T, d, q) { const n = 8 + Math.round(q); let a = rand(0, Math.PI);
    T.every(0, n, .78, () => { a += rand(.6, 1.2); let nx = Math.cos(a), ny = Math.sin(a); const sd = (H.x - 50) * nx + (H.y - 50) * ny; if (sd < 0) { nx = -nx; ny = -ny; }
      const off = Math.abs(sd) * .25 - 9, ox = 50 + nx * off, oy = 50 + ny * off;
      Z.wedge(ox, oy, Math.atan2(ny, nx), Math.PI, 150, { th: 'gold', on: .3, snd: 'gong' }); }); } });

lgDef({ id: 'sceptre', ch: 3, th: 'gold', ic: 'beam', n: ['Sceptre Strike', 'Zepterstoß'],
  ds: ['A sceptre stabs down from above at where you are going. Where it was aimed, it <b>forks into an X</b>: after you dodge the stab, step away from that point.', 'Ein Zepter stößt von oben auf den Ort, zu dem du gehst. Wo es hinzielte, <b>gabelt es sich zu einem X</b>: wenn du dem Stoß ausgewichen bist, geh von diesem Punkt weg.'],
  make(T, d, q) { const n = 5 + Math.round(q);
    T.every(0, n, .8, () => { const P = lgLead(.3), x0 = lgC(P.x + rand(-25, 25), 4), y0 = -2, a = Math.atan2(P.y - y0, P.x - x0);
      Z.beam(x0, y0, a, 4.2, { th: 'gold', on: .25, boom: () => { for (const s of [-1, 1]) Z.beam(P.x, P.y, a + s * 1.05, 3.2, { th: 'gold', on: .25, both: true, bang: false }); } }); }); } });

lgDef({ id: 'serpent', ch: 3, th: 'gold', ic: 'body', look: 'serpent', n: ['Gilded Serpent', 'Vergoldete Schlange'],
  ds: ['A golden serpent winds across the box <b>along your row or column</b>; its whole path is drawn first. Wait for the curve to leave you room.', 'Eine goldene Schlange windet sich durch die Box <b>entlang deiner Reihe oder Spalte</b>; ihr ganzer Weg wird vorher gezeichnet. Warte, bis die Kurve dir Platz lässt.'],
  make(T, d, q) { const n = 3 + Math.round(q * 1.5);
    T.every(0, n, 1.1, (i) => { const horiz = i % 2 === 0, me = horiz ? H.y : H.x, amp = rand(12, 18), f = rand(1.4, 2.2), ph = rand(0, TAU), dir = lgSgn(), dur = 1.9;
      const path = (u) => { const k = u / dur, s = dir > 0 ? -8 + 116 * k : 108 - 116 * k, o = me + Math.sin(k * f * TAU + ph) * amp; return horiz ? { x: s, y: o } : { x: o, y: s }; };
      Z.body(path, 2.8, { th: 'gold', look: 'serpent', on: dur + .56, n: 9, lag: .07 }); }); } });

lgDef({ id: 'reliquary', ch: 3, th: 'bone', ic: 'shot', sh: 'rune', n: ['Reliquary Runes', 'Reliquienrunen'],
  ds: ['Runes kindle in <b>a ring around you</b> and then fire at you <b>one by one</b>, going round the ring, each a moment after the last. Keep moving across their line.', 'Runen entzünden sich in <b>einem Ring um dich</b> und schießen dann <b>eine nach der anderen</b> auf dich, reihum, jede kurz nach der letzten. Bleib quer zu ihrer Linie in Bewegung.'],
  make(T, d, q) { const w0 = lgW0();
    T.every(0, 3, 1.75, () => { const N = 9, off = rand(0, TAU), cx = H.x, cy = H.y, dir = lgSgn();
      for (let k = 0; k < N; k++) { const a = off + dir * k / N * TAU, x = cx + Math.cos(a) * 36, y = cy + Math.sin(a) * 36; if (x < 2 || x > 98 || y < 2 || y > 98) continue;
        Z.src(x, y, { th: 'bone', r: 1.8, warn: w0, on: .05, boom: () => { const b = S(x, y, 0, 0, 1.25, { th: 'bone', sh: 'rune' }); b.lgb = B_.stopAim(0, .1 + k * .11, 30, .12); } }); } }); } });

// ================================================================ chapter 4: verdigris
lgDef({ id: 'spores', ch: 4, th: 'verd', ic: 'shot', sh: 'leaf', n: ['Spore Bloom', 'Sporenblüte'],
  ds: ['Fungi swell up far from you, one after another, and each bursts into a <b>slow ring of spores</b>. The rings cross: find the holes in the lattice.', 'Pilze schwellen weit weg von dir an, einer nach dem anderen, und jeder platzt in einen <b>langsamen Sporenring</b>. Die Ringe kreuzen sich: finde die Löcher im Gitter.'],
  make(T, d, q) { const n = 5 + Math.round(q);
    T.every(0, n, .5, () => { const p = farPoint(30, 12); Z.disc(p.x, p.y, 4.5, { th: 'verd', on: .2, snd: 'squish', boom: (e) => S_ring(e.x, e.y, 10, 13, rand(0, TAU), 1.25, { th: 'verd', sh: 'leaf' }) }); }); } });

lgDef({ id: 'vines', ch: 4, th: 'verd', ic: 'body', look: 'serpent', n: ['Creeping Vines', 'Kriechranken'],
  ds: ['Thorny vines <b>grow out of the walls</b> along a bending path toward where you are going. Their whole path shows first; the vine burns all along its length.', 'Dornige Ranken <b>wachsen aus den Wänden</b>, auf einem gebogenen Weg zu dem Ort, zu dem du gehst. Ihr ganzer Weg zeigt sich zuerst; die Ranke brennt auf ihrer ganzen Länge.'],
  make(T, d, q) { const n = 4 + Math.round(q);
    T.every(0, n, .9, () => { const P = lgLead(.4), e = edgePoint(0), x0 = e.x, y0 = e.y, mx = (x0 + P.x) / 2 + rand(-22, 22), my = (y0 + P.y) / 2 + rand(-22, 22), Ex = P.x + (P.x - mx) * .8, Ey = P.y + (P.y - my) * .8, dur = 1.25;
      const path = (u) => { const k = clamp(u / dur, 0, 1), a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, c = k * k; return { x: a * x0 + b * mx + c * Ex, y: a * y0 + b * my + c * Ey }; };
      Z.body(path, 2.4, { th: 'verd', look: 'serpent', on: dur + .5, n: 16, lag: .05 }); }); } });

lgDef({ id: 'bog', ch: 4, th: 'verd', ic: 'shot', sh: 'orb', n: ['Bog Bubbles', 'Moorblasen'],
  ds: ['Bubbles of marsh gas rise from the floor in swaying columns. <b>One column stays empty</b>, and it drifts a step each time: follow it up.', 'Sumpfgasblasen steigen in schwankenden Säulen vom Boden auf. <b>Eine Säule bleibt leer</b>, und sie wandert jedes Mal einen Schritt: folge ihr nach oben.'],
  make(T, d, q) { const w0 = lgW0(), n = 8 + Math.round(q * 2), cols = []; for (let x = 8; x <= 92; x += 12) cols.push(x);
    [25, 50, 75].forEach((x) => Z.src(x, 96, { th: 'verd', r: 2.6, on: n * .55 })); let g = clamp(Math.round((H.x - 8) / 12), 0, 7);
    T.every(w0, n, .55, (i) => { if (i) g = clamp(g + lgPick([-1, 0, 1]), 0, 7); const ph = rand(0, TAU);
      cols.forEach((x, k) => { if (k === g) return; S(x, 102, 0, -17, 1.3, { th: 'verd', sh: 'orb', wave: { f: 3, ph, amp: 2.2 } }); }); lgS('squish'); }); } });

lgDef({ id: 'thorncrown', ch: 4, th: 'verd', ic: 'disc', n: ['Thorn Crown', 'Dornenkrone'],
  ds: ['Thorn pods ring <b>the spot you stand on</b>; when they burst, each throws one thorn inward and one outward. Leave by the <b>missing pod</b>, and not toward the middle.', 'Dornenkapseln umringen <b>die Stelle, auf der du stehst</b>; wenn sie platzen, wirft jede einen Dorn nach innen und einen nach außen. Geh durch die <b>fehlende Kapsel</b>, und nicht zur Mitte.'],
  make(T, d, q) { const n = 3 + Math.round(q * .6);
    T.every(0, n, 1.5, () => { const cx = H.x, cy = H.y, N = 8, gap = randi(0, N - 1), off = rand(0, TAU);
      for (let k = 0; k < N; k++) { if (k === gap) continue; const a = off + k / N * TAU, x = cx + Math.cos(a) * 20, y = cy + Math.sin(a) * 20; if (x < -2 || x > 102 || y < -2 || y > 102) continue;
        Z.disc(x, y, 5, { th: 'verd', on: .2, boom: (e) => { const ai = Math.atan2(cy - e.y, cx - e.x); for (const s of [1, -1]) S(e.x, e.y, Math.cos(ai) * 22 * s, Math.sin(ai) * 22 * s, 1, { th: 'verd', sh: 'needle' }); } }); } }); } });

lgDef({ id: 'marsh', ch: 4, th: 'verd', ic: 'shot', sh: 'orb', n: ['Marsh Lanterns', 'Sumpflaternen'],
  ds: ['Lanterns in the four corners send out wisps in turn. Each wisp <b>bends after you</b> for a moment, then flies straight. Step aside late, when it can no longer turn.', 'Laternen in den vier Ecken schicken abwechselnd Irrlichter aus. Jedes Irrlicht <b>biegt dir kurz nach</b> und fliegt dann gerade. Weich spät aus, wenn es nicht mehr wenden kann.'],
  make(T, d, q) { const w0 = lgW0(), C = [[8, 8], [92, 8], [92, 92], [8, 92]], n = 12 + Math.round(q * 3); C.forEach(([x, y]) => Z.src(x, y, { th: 'verd', r: 3.2, on: n * .34 + .2 }));
    T.every(w0, n, .34, (i) => { const [x, y] = C[i % 4], a = lgAim(x, y), b = S(x, y, Math.cos(a) * 22, Math.sin(a) * 22, 1.5, { th: 'verd', sh: 'orb' }); b.lgb = B_.home(1.5, .95); }); } });

lgDef({ id: 'rot', ch: 4, th: 'verd', ic: 'band', n: ['Spreading Rot', 'Fäulnis'],
  ds: ['Rot spreads over the floor from the corner <b>nearest you</b>, square by square. Only <b>two squares in the far corner</b> stay clean. Outrun it; then it comes back from there.', 'Fäulnis breitet sich vom Eck <b>dir am nächsten</b> über den Boden aus, Feld um Feld. Nur <b>zwei Felder im fernen Eck</b> bleiben sauber. Lauf ihr davon; dann kommt sie von dort zurück.'],
  make(T, d, q) { const w0 = lgW0(), step = .19, gap = w0 + 8 * step + .55;
    const flood = () => { const me = lgTile(5), si = me.i < 2 ? 0 : me.i > 2 ? 4 : lgPick([0, 4]), sj = me.j < 2 ? 0 : me.j > 2 ? 4 : lgPick([0, 4]), pi = 4 - si, pj = 4 - sj, pk = new Set([pi + ',' + pj, (pi === 0 ? 1 : 3) + ',' + pj]);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { if (pk.has(i + ',' + j)) continue; const L = Math.abs(i - si) + Math.abs(j - sj), fx = Math.sign(i - si), fy = Math.sign(j - sj);
        Z.band(i * 20, j * 20, 20, 20, { th: 'verd', look: 'rot', flow: [fx, fy], warn: w0 + L * step, on: .5, snd: 'squish', nmOff: true }); } };
    T.at(0, flood); T.at(gap, flood); T.at(gap * 2, flood); } });

lgDef({ id: 'pollen', ch: 4, th: 'gold', ic: 'shot', sh: 'petal', n: ['Pollen Drift', 'Pollenflug'],
  ds: ['Streams of pollen blow in from the left and from above in turn, each row shifted half a step. Where the streams cross, <b>holes drift</b> across the box: ride one.', 'Pollenströme wehen abwechselnd von links und von oben herein, jede Reihe um einen halben Schritt versetzt. Wo sich die Ströme kreuzen, <b>treiben Löcher</b> durch die Box: reite auf einem.'],
  make(T, d, q) { const w0 = lgW0(), n = 7 + Math.round(q * 2); Z.src(4, 50, { th: 'gold', r: 3, on: n * .62 }); Z.src(50, 4, { th: 'gold', r: 3, on: n * .62 });
    T.every(w0, n, .62, (i) => { const fromLeft = i % 2 === 0, off = (i >> 1) % 2 ? 8 : 0;
      for (let k = 0; k < 6; k++) { const p = 8 + k * 16 + off; if (fromLeft) S(-2, p, 15, 0, 1.2, { th: 'gold', sh: 'petal' }); else S(p, -2, 0, 15, 1.2, { th: 'gold', sh: 'petal', wave: { f: 2.2, ph: k, amp: 2 } }); } }); } });

// ================================================================ chapter 5: blood
lgDef({ id: 'tide', ch: 5, th: 'blood', ic: 'band', n: ['Crimson Tide', 'Purpurflut'],
  ds: ['Three tides of blood. First it rises over <b>the half you stand in</b> while drops rain into the dry half; then it ebbs and takes <b>your half again, split the other way</b>; at last it comes <b>from both sides</b> and leaves only a channel round you, and drops run down the channel. Each row of drops has a gap.', 'Drei Blutfluten. Zuerst steigt sie über <b>die Hälfte, in der du stehst</b>, während Tropfen in die trockene Hälfte regnen; dann ebbt sie ab und nimmt <b>wieder deine Hälfte, andersherum geteilt</b>; zuletzt kommt sie <b>von beiden Seiten</b> und lässt nur einen Kanal um dich frei, durch den Tropfen laufen. Jede Tropfenreihe hat eine Lücke.'],
  make(T, d, q) { const w0 = lgW0(), rise = .9, ON = 3.3, P0 = [0, 4.4, 8.8], ph = [{}, {}, {}], sp = 20;
    const tide = (vert, low, len) => { const e = Z.band(0, 0, 0, 0, { th: 'blood', on: ON, snd: 'impact', nmOff: true });
      const box = (k) => { const s2 = len * k; return vert ? (low ? { x: 100 - s2, y: -2, w: s2 + 2, h: 104 } : { x: -2, y: -2, w: s2 + 2, h: 104 }) : (low ? { x: -2, y: 100 - s2, w: 104, h: s2 + 2 } : { x: -2, y: -2, w: 104, h: s2 + 2 }); };
      e.mv = (tt) => box(clamp((tt - e.warn) / rise, 0, 1)); e.wgeo = box(1); Object.assign(e, box(0)); };
    // phases one and two: the tide takes the half you stand in (the second time split the other way); drops rain into the dry half
    [0, 1].forEach((k) => { const st = ph[k];
      T.at(P0[k], () => { const vert = k ? !ph[0].vert : Math.random() < .5, low = (vert ? H.x : H.y) > 50; Object.assign(st, { vert, low }); tide(vert, low, 55); });
      const N = 8; let g = randi(1, N - 3);
      T.every(P0[k] + w0 + 1.0, 5, .5, () => { g = clamp(g + lgPick([-1, 1]), 0, N - 2); const { vert, low } = st;
        for (let j = 0; j < N; j++) { if (j === g || j === g + 1) continue; const u = 6 + j * 12.5;
          if (vert) S(low ? -2 : 102, u, low ? sp : -sp, 0, 1.2, { th: 'blood', sh: 'drop' }); else S(u, low ? -2 : 102, 0, low ? sp : -sp, 1.2, { th: 'blood', sh: 'drop' }); } }); });
    // phase three: the tide comes from both sides and leaves a channel round you; drops run down the channel
    T.at(P0[2], () => { const vert = !ph[1].vert, c = lgC(vert ? H.x : H.y, 22), from = Math.random() < .5; Object.assign(ph[2], { vert, c, from });
      tide(vert, false, c - 16); tide(vert, true, 84 - c); Z.src(vert ? c : (from ? 3 : 97), vert ? (from ? 3 : 97) : c, { th: 'blood', r: 3, on: w0 + 3.6 }); });
    { let g = randi(0, 3); T.every(P0[2] + w0 + .9, 6, .46, () => { g = clamp(g + lgPick([-1, 1]), 0, 3); const { vert, c, from } = ph[2];
      for (let j = 0; j < 5; j++) { if (j === g || j === g + 1) continue; const u = c - 16 + 3.2 + j * 6.4;
        if (vert) S(u, from ? -2 : 102, 0, from ? sp : -sp, 1.2, { th: 'blood', sh: 'drop' }); else S(from ? -2 : 102, u, from ? sp : -sp, 0, 1.2, { th: 'blood', sh: 'drop' }); } }); } } });

lgDef({ id: 'veins', ch: 5, th: 'blood', ic: 'beam', n: ['Branching Veins', 'Verzweigte Adern'],
  ds: ['A vein grows from a corner straight at you and <b>forks again and again</b>, a tree of burning lines. Step out of the way of its branches as they spread.', 'Eine Ader wächst aus einer Ecke direkt auf dich zu und <b>gabelt sich immer wieder</b>, ein Baum aus brennenden Linien. Weich seinen Ästen aus, während sie sich ausbreiten.'],
  make(T, d, q) { const w0 = lgW0(), rounds = 4 + Math.round(q);
    const grow = (x, y, a, depth, delay) => { const L = 22, x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L; Z.seg(x, y, x2, y2, 2.6, { th: 'blood', warn: w0 + delay, on: .5, bang: depth === 0 });
      if (depth < 4) (depth < 2 ? [-.5, .5] : [lgPick([-.45, .45])]).forEach((k) => grow(x2, y2, a + k + rand(-.15, .15), depth + 1, delay + .17)); };
    T.every(0, rounds, 1.2, () => { const c = lgPick([[2, 2], [98, 2], [98, 98], [2, 98]]); grow(c[0], c[1], Math.atan2(H.y - c[1], H.x - c[0]) + rand(-.25, .25), 0, 0); }); } });

lgDef({ id: 'pincer', ch: 5, th: 'blood', ic: 'body', look: 'needle', n: ['Bloodletting', 'Aderlass'],
  ds: ['Two needles of blood fly from <b>opposite walls</b> along a marked line and meet exactly <b>where you were going</b>. Change course once you see the line.', 'Zwei Blutnadeln fliegen von <b>gegenüberliegenden Wänden</b> eine markierte Linie entlang und treffen sich genau <b>dort, wohin du wolltest</b>. Ändere die Richtung, sobald du die Linie siehst.'],
  make(T, d, q) { const n = 6 + Math.round(q * 2);
    T.every(0, n, .62, (i) => { const P = lgLead(.4), vert = i % 2 === 1, sp = 62;
      for (const s of [-1, 1]) { const A = vert ? { x: P.x, y: s < 0 ? -4 : 104 } : { x: s < 0 ? -4 : 104, y: P.y }, B = vert ? { x: P.x, y: s < 0 ? 104 : -4 } : { x: s < 0 ? 104 : -4, y: P.y }, dur = 108 / sp;
        Z.body(lgLine(A.x, A.y, B.x, B.y, dur), 1.6, { th: 'blood', look: 'needle', on: dur, snd: 'arrows' }); } }); } });

lgDef({ id: 'clot', ch: 5, th: 'blood', ic: 'disc', n: ['Clotting', 'Gerinnung'],
  ds: ['Blood clots where you are heading and <b>stays on the floor</b>, clot after clot. When the last one lands, <b>all of them burst</b> into drops at once. Do not wall yourself in.', 'Blut gerinnt dort, wohin du läufst, und <b>bleibt am Boden</b>, Klumpen um Klumpen. Wenn der letzte landet, <b>platzen alle zugleich</b> zu Tropfen. Mauer dich nicht selbst ein.'],
  make(T, d, q) { const n = 8 + Math.round(q);
    T.every(0, n, .42, (i) => { const P = lgLead(.2); Z.disc(P.x, P.y, 6.5, { th: 'blood', on: (n - i) * .42 + 1.2, snd: 'squish', swell: true, nmOff: true, fin: (e) => S_ring(e.x, e.y, 7, 15, rand(0, TAU), 1.1, { th: 'blood', sh: 'drop' }) }); }); } });

lgDef({ id: 'hemorrhage', ch: 5, th: 'blood', ic: 'beam', n: ['Hemorrhage', 'Blutsturz'],
  ds: ['A cross of blood forms <b>on you</b> and then <b>turns</b>, each arm sweeping a fan. Its sweep is drawn first: stand in the narrow wedges it leaves alone.', 'Ein Blutkreuz bildet sich <b>auf dir</b> und <b>dreht sich</b> dann, jeder Arm fegt einen Fächer. Sein Schwung wird vorher gezeichnet: stell dich in die schmalen Keile, die es auslässt.'],
  make(T, d, q) { T.every(0, 5, 1.15, () => { const x = H.x, y = H.y, a = rand(0, Math.PI / 2), dir = lgSgn(), sw = 1.0;
    for (let k = 0; k < 4; k++) Z.sweep(x, y, a + k * Math.PI / 2, a + k * Math.PI / 2 + dir * sw, 3.2, .7, { th: 'blood', bang: false }); }); } });

lgDef({ id: 'comb', ch: 5, th: 'blood', ic: 'band', n: ['Crimson Comb', 'Purpurkamm'],
  ds: ['Columns of blood fall one after another <b>sweeping across the box</b> like the teeth of a comb. Two teeth are missing, near you: be there when the sweep passes.', 'Blutsäulen fallen nacheinander und <b>fegen quer durch die Box</b> wie die Zähne eines Kamms. Zwei Zähne fehlen, nahe bei dir: sei dort, wenn der Schwung vorbeizieht.'],
  make(T, d, q) { const w0 = lgW0(), n = 4 + Math.round(q * .6);
    T.every(0, n, 1.5, (i) => { const ltr = i % 2 === 0, me = clamp(Math.floor(H.x / 10), 0, 9), g = clamp(me + randi(-2, 1), 0, 8);
      for (let k = 0; k < 10; k++) { if (k === g || k === g + 1) continue; const ord = ltr ? k : 9 - k; Z.band(k * 10 - (k ? 0 : 2), -2, 10 + (k === 0 || k === 9 ? 2 : 0), 104, { th: 'blood', warn: w0 + ord * .11, on: .3, snd: 'impact' }); } }); } });
