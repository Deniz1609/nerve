'use strict';
// =====================================================================
// SILENT PRAYER v70 - release: the last pass before the game goes out.
// 1. Saves from before v70 lose what no longer exists (Bone Ash, vial shards).
// 2. Balance: no effect takes a share of the foe's health, spells charge slowly enough that healing, wards and
//    weapon buffs cannot stay up all fight, and every number the player reads says what the game does.
// 3. New icons painted on canvas: the souls, the hushstones, the gems and the resins (each its own shape).
// 4. Hold a finger on anything that has a rule behind it and a short note explains it.
// 5. UI fixes: the back arrow no longer covers titles, How to play is rewritten.
// =====================================================================
const RL = (en, de) => (LANG === 'de' ? de : en);

// ---------------------------------------------------------------- 1. old saves
function relMigrate(r) {
  if (!r) return;
  if (r.mats) delete r.mats.ash;
  delete r.vialLv;
  if (r.merch && Array.isArray(r.merch.items)) r.merch.items = r.merch.items.filter((it) => it && it.kind !== 'vial' && (it.kind !== 'mat' || MATS[it.id]));
}
{ const _lr = loadRun; loadRun = function (...a) { const x = _lr.apply(this, a); try { relMigrate(run); } catch (e) { /* keep going */ } return x; }; }

// ---------------------------------------------------------------- 2. balance
// Spells: final numbers (the halving in parry.js is already folded in). need = weapon hits to charge it.
// A damage spell is worth about a third of the hits it takes to charge; a heal is one heart; buffs last 10 s and
// do not charge while they run, so they cannot be kept up.
const REL_SP = {
  smallfire: { kind: 'dmg', pow: 45, burn: 5, pct: 0, burnPct: 0, need: 5,
    desc: RL('Throws a ball of fire. The foe burns for 5 s after.', 'Schleudert einen Feuerball. Der Feind brennt danach 5 s lang.') },
  paleshard: { pow: 45, need: 4 }, embertoss: { pow: 32, burn: 4, need: 4 },
  mending: { pow: 1, need: 14, desc: RL('Heals one heart, a little more with Intelligence.', 'Heilt ein Herz, mit Intelligenz etwas mehr.') },
  heavyshard: { pow: 80, need: 6 }, wrathspear: { pow: 75, need: 6 }, ashveil: { need: 8 },
  ward: { need: 12, desc: RL('A sigil around your heart blocks the next hit. It only charges while you have no block left.', 'Ein Siegel um dein Herz blockt den nächsten Treffer. Es lädt nur, solange du keinen Block mehr hast.') },
  crystallance: { pow: 120, need: 8 }, cinderstorm: { pow: 55, burn: 8, need: 8,
    desc: RL('A storm of cinders. The foe burns for 8 s.', 'Ein Sturm aus Glut. Der Feind brennt 8 s lang.') },
  stillness: { pow: 3, need: 14, desc: RL('Everything in the arena moves at half speed for 3 s.', 'Alles in der Arena bewegt sich 3 s lang mit halber Geschwindigkeit.') },
  gravecall: { pow: 150, need: 7, desc: RL('The dead answer, and they hit hard. Costs a third of a heart.', 'Die Toten antworten, und sie schlagen hart zu. Kostet ein Drittel Herz.') },
  starvolley: { pow: 36, need: 9 }, purge: { pow: 60, need: 14 },
  pyrebloom: { pow: 4, need: 14, desc: RL('A ring of fire circles your heart for 4 s and burns every shot that comes close.', 'Ein Feuerring umkreist 4 s lang dein Herz und verbrennt jedes Geschoss, das zu nahe kommt.') },
  comet: { pow: 260, need: 11 },
  sunsplitter: { pow: 200, stun: 1.5, need: 12, desc: RL('A pillar of lightning. The foe is stunned and cannot attack for 1.5 s.', 'Eine Blitzsäule. Der Feind ist 1,5 s lang betäubt und kann nicht angreifen.') },
  requiem: { pow: 3, need: 10, desc: RL('Your next 3 weapon hits deal 60% more damage.', 'Deine nächsten 3 Waffentreffer machen 60% mehr Schaden.') },
  lucentedge: { pow: .2, dur: 10, need: 9, desc: RL('Pale light runs along your weapon: for 10 s its hits deal 20% more, more with Intelligence.', 'Bleiches Licht läuft über deine Waffe: 10 s lang machen ihre Treffer 20% mehr Schaden, mit Intelligenz mehr.') },
  pyreedge: { pow: .12, dur: 10, need: 9, desc: RL('Fire runs along your weapon: for 10 s every hit burns the foe and deals 12% more.', 'Feuer läuft über deine Waffe: 10 s lang verbrennt jeder Treffer den Feind und macht 12% mehr Schaden.') },
  slowmend: { pow: 1, dur: 10, need: 12, desc: RL('Heals one heart over 10 s, a little more with Intelligence.', 'Heilt über 10 s ein Herz, mit Intelligenz etwas mehr.') },
  stormedge: { pow: .2, dur: 10, need: 10, desc: RL('Lightning clings to your weapon: for 10 s every hit deals 20% more.', 'Blitze haften an deiner Waffe: 10 s lang macht jeder Treffer 20% mehr Schaden.') },
  gloomedge: { pow: .35, dur: 10, need: 10, cost: .05, desc: RL('The dark bites through your weapon: for 10 s every hit deals 35% more. Costs a little health.', 'Das Dunkel beißt durch deine Waffe: 10 s lang macht jeder Treffer 35% mehr Schaden. Kostet etwas Leben.') },
  lasttear: { dur: 15, need: 16, desc: RL('For 15 s, a blow that would kill you leaves you alive instead. Once.', 'Für 15 s lässt dich ein tödlicher Schlag stattdessen am Leben. Einmal.') },
};
for (const id in REL_SP) { const S = SPELLS[id]; if (!S) continue; const o = Object.assign({}, REL_SP[id]); delete o.need; if (!o.pct) { delete S.pct; delete S.burnPct; delete o.pct; delete o.burnPct; } Object.assign(S, o); }
{ const _sn = spellNeed; spellNeed = function (id) { return (REL_SP[id] && REL_SP[id].need) || _sn(id); }; }
// a spell whose effect is still running does not charge again
function relBusy(id) {
  const S = SPELLS[id]; if (!S || !R) return false;
  switch (S.kind) {
    case 'buff': return !!(R.sbuff && R.sbuff.t > 0);
    case 'regen': return !!R.regen;
    case 'tear': return R.tearT > 0;
    case 'bloom': return R.bloomT > 0;
    case 'slow': return R.slowT > 0;
    case 'empower': return R.empower > 0;
    case 'shield': return R.shield > 0;
    default: return false;
  }
}
spellCharge = function (k) {
  if (!R || !R.spells || G.phase !== 'play') return;
  for (const sl of R.spells) {
    if (sl.ready || relBusy(sl.id)) continue;
    sl.need = sl.need || spellNeed(sl.id); sl.ch = Math.min(sl.need, (sl.ch || 0) + k);
    if (sl.ch >= sl.need - 1e-6) { sl.ready = true; Snd.fx('parry', .3, 1.7); }
  }
};
// heals give hearts, not a share of the old bar
const relHealAmt = (p) => HEART * Math.min(1.5, 1 + .25 * Math.max(0, p - 1));
{ const _cs = castSpell;
  castSpell = function (sw) {
    const S = SPELLS[sw.spell]; if (!S || (S.kind !== 'heal' && S.kind !== 'regen')) return _cs(sw);
    const sl = R && R.spells && R.spells.find((q) => q.id === sw.spell); if (sl) { sl.ready = false; sl.ch = 0; }
    const p = spellPower(S.id, run.stats), col = SCHOOL[S.school].col, v = relHealAmt(p);
    Snd.cast(S.school); buzz(12); burstParts(sw.x, sw.y, 16, col, 32, .5);
    if (S.kind === 'heal') { heal(v); pop(H.x, H.y - 7, heartTxt(v), col, true); Snd.heal(); }
    else { R.regen = { t: S.dur, rate: v / S.dur, acc: 0 }; pop(H.x, H.y - 7, tl('MENDING'), col, true); Snd.heal(); }
  }; }
{ const _se = spellEffectTxt;
  spellEffectTxt = function (id, s) {
    const S = SPELLS[id]; if (!S) return '';
    if (S.kind === 'heal' || S.kind === 'regen') { const h = Math.round(relHealAmt(spellPower(id, s)) / HEART * 10) / 10;
      return S.kind === 'heal' ? RL(`heals ${h} ♥︎`, `heilt ${h} ♥︎`) : RL(`heals ${h} ♥︎ over ${S.dur} s`, `heilt ${h} ♥︎ über ${S.dur} s`); }
    if (S.kind === 'empower') return RL(`next ${S.pow} hits +60%`, `nächste ${S.pow} Treffer +60%`);
    return _se(id, s);
  }; }
// the Requiem: the old code doubles an empowered hit; 0.8 of that is +60%
{ const _lh = landHit; landHit = function (f) { if (f && f.kind !== 'spell' && R && R.empower > 0) f = Object.assign({}, f, { dmg: f.dmg * .8 }); return _lh(f); }; }

// weapons: the bleeding knife opens a wound of three hits; shields block at most two hits a fight except the heavy one
if (WEAPONS.banditknife) WEAPONS.banditknife.fxPct = .12;
if (typeof FG_RAW !== 'undefined' && FG_RAW.banditknife) FG_RAW.banditknife.fxPct = .12;
if (SHIELDS.crimsonshield) SHIELDS.crimsonshield.blocks = 2;
if (SHIELDS.abyssshield) { SHIELDS.abyssshield.blocks = 2; SHIELDS.abyssshield.lore = RL('It remembers every blow. Blocks two hits, and the first block of a fight returns as a new ward.', 'Er erinnert sich an jeden Schlag. Blockt zwei Treffer, und der erste Block eines Kampfes kehrt als neuer Schutz zurück.'); }
CLASSES.thief.desc = RL('Quick hands, cruel blade. The knife is weak, but every sixth hit opens a wound that deals three times its damage.', 'Flinke Hände, grausame Klinge. Das Messer ist schwach, aber jeder sechste Treffer reißt eine Wunde, die dreifachen Schaden macht.');
CLASSES.sorcerer.desc = RL('Frail, but carries fire: Small Fireball hits hard and leaves the foe burning.', 'Zerbrechlich, aber mit Feuer: Kleiner Feuerball trifft hart und lässt den Feind brennen.');
Object.assign(WAB, {
  ward: 'Every <b>10th hit</b> grants a ward that blocks one hit (one at a time).',
  still: 'Every <b>4th hit</b> slows the foe\'s attacks for 1.5 s.',
  storm: 'Every <b>6th hit</b> stuns the foe for 1 s.',
  tide: 'Each hit adds <b>3% damage</b>, up to +30%. Being hit resets it.',
  drink: 'Each hit heals you a little: about <b>one heart</b> every 33 hits.',
});
FG_INF.blood.desc = RL('Every 5 hits the wound bleeds for an extra 175% of a hit. Dexterity counts a step more, Strength a step less.', 'Alle 5 Treffer blutet die Wunde für zusätzliche 175% eines Treffers. GES zählt eine Stufe mehr, STÄ eine weniger.');
FG_INF.cold.desc = RL('Every 5 hits the foe freezes: one extra hit of damage, and its attacks slow down for a moment. Strength and Dexterity count a step less; Intelligence adds a little.', 'Alle 5 Treffer erstarrt der Feind: ein zusätzlicher Treffer Schaden, und seine Angriffe werden kurz langsamer. STÄ und GES zählen eine Stufe weniger; INT zählt ein wenig.');
FG_RESIN.blood.eff = RL('every 6 hits the wound bleeds for an extra 150% of a hit', 'blutet die Wunde alle 6 Treffer für zusätzliche 150% eines Treffers');
FG_RESIN.wax.eff = RL('every hit heals you a little', 'heilt dich jeder Treffer ein wenig');
FG_RESIN.rime.eff = RL('every 5 hits the foe freezes and slows down for a moment', 'erstarrt der Feind alle 5 Treffer und wird kurz langsamer');
for (const id of ['blood', 'cold']) MATS['g_' + id].desc = RL('The Smith sets it into a weapon: ', 'Der Schmied setzt ihn in eine Waffe: ') + FG_INF[id].desc;
for (const id of ['blood', 'wax', 'rime']) MATS['r_' + id].desc = RL('Coat your weapon with it before a fight (on the fight card). For that whole fight, ', 'Bestreiche deine Waffe damit vor einem Kampf (auf der Kampfkarte). Den ganzen Kampf über ') + FG_RESIN[id].eff + '.';
fxShort = function (W) {
  const n = W.fxN || 4;
  return { bleed: tl('Bleed: +{0}% every {1} hits', Math.round(bleedK(W.fxPct) * 100), n), frost: tl('Frost every {0} hits', n), fire: tl('Burns the foe'), bolt: tl('Lightning +20%'),
    holy: tl('Heals you a little per hit'), poison: tl('Poison every {0} hits', n), dark: tl('Scales with INT') }[W.fx] || '';
};
Object.assign(DE, {
  'Every <b>10th hit</b> grants a ward that blocks one hit (one at a time).': 'Jeder <b>10. Treffer</b> gibt einen Schutz, der einen Treffer blockt (einer zur Zeit).',
  'Every <b>4th hit</b> slows the foe\'s attacks for 1.5 s.': 'Jeder <b>4. Treffer</b> verlangsamt 1,5 s lang die Angriffe des Feindes.',
  'Every <b>6th hit</b> stuns the foe for 1 s.': 'Jeder <b>6. Treffer</b> betäubt den Feind 1 s lang.',
  'Each hit adds <b>3% damage</b>, up to +30%. Being hit resets it.': 'Jeder Treffer gibt <b>3% Schaden</b> dazu, bis +30%. Wirst du getroffen, fängt es von vorn an.',
  'Each hit heals you a little: about <b>one heart</b> every 33 hits.': 'Jeder Treffer heilt dich ein wenig: etwa <b>ein Herz</b> alle 33 Treffer.',
  'Bleed: +{0}% every {1} hits': 'Blutung: +{0}% alle {1} Treffer', 'Heals you a little per hit': 'Heilt dich ein wenig pro Treffer',
});

// ---------------------------------------------------------------- 3. icons
// Everything is drawn in a 100 x 100 box, lit from the upper left, with no canvas filters (older iPhones ignore them).
const rlPoly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
const rlGlow = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, hexA(col, a)); g.addColorStop(1, hexA(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const rlShadow = (c, x, y, w) => { c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(x, y, w, w * .2, 0, 0, TAU); c.fill(); };
// a faceted body: every facet between the outline and the inner table is shaded by where it faces
function rlFacets(c, out, tab, col, ink = 'rgba(8,5,4,.9)') {
  const L = -2.3; // light from the upper left
  for (let i = 0; i < out.length; i++) {
    const a = out[i], b = out[(i + 1) % out.length], ta = tab[i], tb = tab[(i + 1) % tab.length];
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ang = Math.atan2(my, mx), k = Math.cos(ang - L);
    rlPoly(c, [a, b, tb, ta]); c.fillStyle = shade(col, clamp(k * .45 - .08, -.6, .55)); c.fill();
  }
  rlPoly(c, tab); const g = c.createLinearGradient(-20, -20, 20, 20); g.addColorStop(0, shade(col, .55)); g.addColorStop(1, shade(col, .05)); c.fillStyle = g; c.fill();
  c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = .6; for (let i = 0; i < out.length; i++) { c.beginPath(); c.moveTo(out[i][0], out[i][1]); c.lineTo(tab[i][0], tab[i][1]); c.stroke(); }
  rlPoly(c, tab); c.stroke();
  c.strokeStyle = ink; c.lineWidth = 1.3; rlPoly(c, out); c.stroke();
}
const rlShape = (n, rx, ry, rot = 0, f) => Array.from({ length: n }, (_, i) => { const a = rot + i / n * TAU, r = f ? f(a, i) : 1; return [Math.cos(a) * rx * r, Math.sin(a) * ry * r]; });
const rlTable = (pts, k = .46, dy = -3) => pts.map((p) => [p[0] * k, p[1] * k + dy]);
const rlSpark = (c, x, y, r, a = .95) => ggStar(c, x, y, r, `rgba(255,255,255,${a})`);

// ---- gems: each infusion its own cut, so they tell apart at a glance
const RL_GEM = {
  heavy: () => [[-22, -26], [22, -26], [30, -18], [30, 18], [22, 26], [-22, 26], [-30, 18], [-30, -18]], // a square step cut, grey iron
  keen: () => rlShape(14, 36, 15, 0, (a) => 1 - .35 * Math.abs(Math.sin(a)) ** 3).map(([x, y]) => [x * .8 - y * .6, x * .6 + y * .8]), // a long marquise, like a blade
  quality: () => rlShape(16, 30, 30), // round brilliant
  magic: () => [[0, -36], [22, -14], [16, 30], [-16, 30], [-22, -14]], // a tall shield cut
  cold: () => rlShape(6, 32, 32, Math.PI / 6), // a hexagon of ice
  fire: () => rlShape(18, 25, 33, -Math.PI / 2, (a) => 1 + .45 * Math.max(0, -Math.sin(a)) ** 3).map(([x, y]) => [x, y + 4]), // a pear, pointing up like a flame
  lightning: () => [[0, -34], [32, 24], [-32, 24]], // a trillion: three sharp corners
  blood: () => { const o = []; for (let i = 0; i < 20; i++) { const t = i / 20 * TAU; o.push([16 * Math.sin(t) ** 3 * 2, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 2.1 + 2]); } return o; }, // a heart
  poison: () => rlShape(14, 34, 22), // a flat oval
};
function rlGem(c, id) {
  const I = FG_INF[id] || { col: '#cccccc' }, col = id === 'heavy' ? '#9a8e80' : I.col;
  c.save(); c.translate(50, 50);
  rlGlow(c, 0, 0, 46, col, .32); rlShadow(c, 2, 38, 22);
  const out = (RL_GEM[id] || RL_GEM.quality)(), tab = rlTable(out, id === 'lightning' ? .4 : .5);
  rlFacets(c, out, tab, col);
  c.save(); rlPoly(c, out); c.clip(); c.globalCompositeOperation = 'lighter';
  const inner = c.createRadialGradient(-6, -4, 1, 0, 4, 26); inner.addColorStop(0, hexA(col, .5)); inner.addColorStop(1, hexA(col, 0)); c.fillStyle = inner; c.fillRect(-40, -40, 80, 80);
  if (id === 'cold') { c.strokeStyle = 'rgba(235,250,255,.7)'; c.lineWidth = .9; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.moveTo(0, -3); c.lineTo(Math.cos(a) * 13, Math.sin(a) * 13 - 3); c.stroke(); } }
  if (id === 'lightning') { c.strokeStyle = 'rgba(255,255,230,.95)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-3, -18); c.lineTo(4, -4); c.lineTo(-4, 2); c.lineTo(5, 16); c.stroke(); }
  if (id === 'poison') { c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(30,40,10,.45)'; for (const [x, y, r] of [[-10, 4, 3], [8, -2, 2.2], [3, 9, 1.6]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } }
  if (id === 'fire') { c.globalCompositeOperation = 'source-over'; ggFlame(c, 0, 20, 30, 9, .55); }
  c.restore();
  rlSpark(c, -10, -14, 7); rlSpark(c, 12, 6, 3.2, .7);
  c.restore();
}

// ---- resins: six different vessels, so no two look alike
function rlClay(c, path, c0, c1, c2) { path(); const g = c.createLinearGradient(-30, 0, 30, 0); g.addColorStop(0, c0); g.addColorStop(.35, c1); g.addColorStop(1, c2); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(8,5,3,.92)'; c.lineWidth = 1.2; c.stroke(); }
function rlHi(c, x, y, rx, ry, a = .22, rot = .2) { c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); }
const RL_RESIN = {
  pyre(c) { // a wide clay bowl of glowing orange resin, little flames on it
    rlGlow(c, 0, 4, 46, '#ff7a2a', .45); rlShadow(c, 2, 34, 30);
    const bowl = () => { c.beginPath(); c.moveTo(-32, -2); c.quadraticCurveTo(-30, 30, 0, 32); c.quadraticCurveTo(30, 30, 32, -2); c.closePath(); };
    rlClay(c, bowl, '#3a2216', '#9a5a34', '#24140c');
    c.strokeStyle = 'rgba(30,16,8,.6)'; c.lineWidth = .8; for (const y of [10, 20]) { c.beginPath(); c.moveTo(-30, y); c.quadraticCurveTo(0, y + 4, 30, y); c.stroke(); }
    const g = c.createRadialGradient(-4, -4, 2, 0, -2, 32); g.addColorStop(0, '#fff0b0'); g.addColorStop(.35, '#ffa030'); g.addColorStop(1, '#a02a08');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, -2, 32, 9, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(8,5,3,.9)'; c.lineWidth = 1.1; c.stroke();
    ggFlame(c, -10, -2, 24, 6); ggFlame(c, 6, -3, 32, 7); ggFlame(c, 18, -1, 16, 4);
  },
  storm(c) { // a slender glass vial, yellow and crackling, a brass cap
    rlGlow(c, 0, 4, 44, '#ffe27a', .4); rlShadow(c, 2, 40, 16);
    const vial = () => { c.beginPath(); c.moveTo(-6, -30); c.lineTo(6, -30); c.lineTo(6, -18); c.quadraticCurveTo(16, -10, 16, 8); c.lineTo(16, 30); c.quadraticCurveTo(16, 38, 0, 38); c.quadraticCurveTo(-16, 38, -16, 30); c.lineTo(-16, 8); c.quadraticCurveTo(-16, -10, -6, -18); c.closePath(); };
    vial(); c.fillStyle = 'rgba(200,220,230,.18)'; c.fill();
    c.save(); vial(); c.clip(); const g = c.createLinearGradient(0, -4, 0, 38); g.addColorStop(0, '#fff4b0'); g.addColorStop(1, '#c89a10'); c.fillStyle = g; c.fillRect(-20, -2, 40, 42);
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,255,235,.95)'; c.lineWidth = 1.6; c.lineJoin = 'miter';
    c.beginPath(); c.moveTo(-8, 2); c.lineTo(2, 12); c.lineTo(-4, 18); c.lineTo(8, 32); c.stroke(); c.lineWidth = .9; c.beginPath(); c.moveTo(6, 4); c.lineTo(10, 14); c.stroke();
    c.restore(); vial(); c.strokeStyle = 'rgba(8,5,3,.92)'; c.lineWidth = 1.2; c.stroke();
    rlHi(c, -9, 14, 2.4, 14, .35, 0);
    const cap = c.createLinearGradient(-8, 0, 8, 0); cap.addColorStop(0, '#5a4018'); cap.addColorStop(.4, '#e0b860'); cap.addColorStop(1, '#4a3010');
    c.fillStyle = cap; c.fillRect(-8, -38, 16, 9); c.strokeRect(-8, -38, 16, 9);
    c.strokeStyle = '#ffe27a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-14, -34); c.lineTo(-20, -40); c.moveTo(14, -34); c.lineTo(20, -42); c.stroke();
  },
  rime(c) { // a round flask frosted white, ice crusting its shoulder
    rlGlow(c, 0, 4, 44, '#9fd2f0', .4); rlShadow(c, 2, 38, 24);
    const fl = () => { c.beginPath(); c.moveTo(-6, -28); c.lineTo(6, -28); c.lineTo(6, -16); c.arc(0, 10, 27, -Math.PI / 2 + .23, Math.PI * 1.5 - .23); c.closePath(); };
    fl(); const g = c.createRadialGradient(-8, 2, 3, 0, 10, 28); g.addColorStop(0, '#f2fbff'); g.addColorStop(.5, '#9fd2f0'); g.addColorStop(1, '#2a5a78'); c.fillStyle = g; c.fill();
    c.save(); fl(); c.clip(); c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 26; i++) { const a = -Math.PI * .95 + i * .075, r = 24 + (i % 3) * 2; c.beginPath(); c.moveTo(Math.cos(a) * 30, 10 + Math.sin(a) * 30); c.lineTo(Math.cos(a + .04) * r, 10 + Math.sin(a + .04) * r); c.lineTo(Math.cos(a + .08) * 30, 10 + Math.sin(a + .08) * 30); c.fill(); }
    c.restore(); fl(); c.strokeStyle = 'rgba(8,5,3,.92)'; c.lineWidth = 1.2; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = .9; for (const [x, y] of [[-10, 14], [9, 20]]) { for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.beginPath(); c.moveTo(x - Math.cos(a) * 4, y - Math.sin(a) * 4); c.lineTo(x + Math.cos(a) * 4, y + Math.sin(a) * 4); c.stroke(); } }
    rlHi(c, -12, 0, 3, 9, .4);
    c.fillStyle = '#6a5a4a'; c.fillRect(-7, -36, 14, 9); c.strokeRect(-7, -36, 14, 9);
    c.fillStyle = '#e8f6ff'; c.beginPath(); c.moveTo(-9, -28); for (let x = -9; x <= 9; x += 3) c.lineTo(x + 1.5, -23 + (x % 2 ? 3 : 0)); c.lineTo(9, -28); c.fill();
  },
  blood(c) { // a wooden bowl of dark red paste, a gnarled root in it
    rlGlow(c, 0, 6, 44, '#d0203a', .35); rlShadow(c, 2, 34, 30);
    const bowl = () => { c.beginPath(); c.moveTo(-30, 2); c.quadraticCurveTo(-26, 30, 0, 31); c.quadraticCurveTo(26, 30, 30, 2); c.closePath(); };
    rlClay(c, bowl, '#2a160a', '#7a4a24', '#1a0c06');
    c.strokeStyle = 'rgba(20,10,4,.7)'; c.lineWidth = .7; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 8, 4); c.quadraticCurveTo(i * 8.5, 18, i * 6, 29); c.stroke(); }
    const g = c.createRadialGradient(-6, 0, 1, 0, 2, 30); g.addColorStop(0, '#e04050'); g.addColorStop(.5, '#8a0a1a'); g.addColorStop(1, '#3a0208');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 2, 30, 8, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(8,5,3,.9)'; c.lineWidth = 1.1; c.stroke();
    c.lineCap = 'round'; c.strokeStyle = '#3a2010'; c.lineWidth = 6; c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(10, -18, 22, -30); c.stroke();
    c.strokeStyle = '#7a5030'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(10, -18, 22, -30); c.stroke();
    c.strokeStyle = '#3a2010'; c.lineWidth = 2; c.beginPath(); c.moveTo(13, -16); c.lineTo(22, -14); c.moveTo(17, -24); c.lineTo(12, -33); c.stroke();
    c.fillStyle = '#b01828'; c.beginPath(); c.arc(-12, 1, 2.2, 0, TAU); c.arc(8, 4, 1.6, 0, TAU); c.fill(); rlHi(c, -14, -1, 6, 1.6, .35, 0);
  },
  wax(c) { // a thick golden candle stub on a dish, a soft halo above it
    rlGlow(c, 0, -14, 40, '#ffd98a', .5); rlShadow(c, 2, 36, 28);
    c.fillStyle = '#6a4a20'; c.beginPath(); c.ellipse(0, 30, 28, 7, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(8,5,3,.9)'; c.lineWidth = 1.1; c.stroke();
    c.fillStyle = '#c09040'; c.beginPath(); c.ellipse(0, 28, 26, 5.5, 0, 0, TAU); c.fill();
    const body = () => { c.beginPath(); c.moveTo(-14, -6); c.lineTo(-14, 26); c.quadraticCurveTo(0, 31, 14, 26); c.lineTo(14, -6); c.closePath(); };
    rlClay(c, body, '#8a6a30', '#f4dc9a', '#7a5a20');
    c.fillStyle = '#f8e8b0'; c.beginPath(); c.moveTo(-14, -6); c.quadraticCurveTo(-16, 6, -12, 10); c.quadraticCurveTo(-10, 4, -9, -3); c.fill(); c.beginPath(); c.moveTo(8, -5); c.quadraticCurveTo(12, 12, 9, 16); c.quadraticCurveTo(6, 8, 5, -4); c.fill();
    c.fillStyle = '#fff2c8'; c.beginPath(); c.ellipse(0, -6, 14, 3.6, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(8,5,3,.6)'; c.lineWidth = .8; c.stroke();
    c.strokeStyle = '#2a1a0a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -6); c.lineTo(1, -12); c.stroke();
    ggFlame(c, 1, -11, 20, 5);
    c.strokeStyle = 'rgba(255,230,160,.75)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(1, -34, 13, 3.4, 0, 0, TAU); c.stroke();
  },
  pitch(c) { // a small iron pot of black pitch, a crimson sheen and bubbles
    rlGlow(c, 0, 4, 46, '#ff2e63', .35); rlShadow(c, 2, 36, 28);
    c.strokeStyle = '#3a3438'; c.lineWidth = 3; c.beginPath(); c.arc(0, -8, 26, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    const pot = () => { c.beginPath(); c.moveTo(-28, -8); c.quadraticCurveTo(-34, 30, 0, 32); c.quadraticCurveTo(34, 30, 28, -8); c.closePath(); };
    rlClay(c, pot, '#1a1618', '#5a545a', '#0a080a');
    c.fillStyle = '#2a2428'; for (const x of [-18, 0, 18]) { c.beginPath(); c.moveTo(x - 4, 28); c.lineTo(x - 5, 36); c.lineTo(x + 1, 36); c.lineTo(x + 2, 29); c.fill(); }
    c.fillStyle = '#4a444a'; c.fillRect(-30, -11, 60, 5); c.strokeStyle = 'rgba(8,5,3,.9)'; c.lineWidth = 1; c.strokeRect(-30, -11, 60, 5);
    const g = c.createRadialGradient(-8, -10, 1, 0, -9, 28); g.addColorStop(0, '#ff5a80'); g.addColorStop(.25, '#5a0a24'); g.addColorStop(1, '#050204');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, -10, 27, 6.5, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,80,120,.8)'; c.lineWidth = .9; for (const [x, y, r] of [[-12, -12, 3], [6, -9, 2.2], [14, -12, 1.5]]) { c.beginPath(); c.arc(x, y, r, Math.PI, TAU); c.stroke(); }
    c.fillStyle = '#0a0608'; c.beginPath(); c.moveTo(18, -8); c.quadraticCurveTo(24, 4, 21, 14); c.arc(20.2, 14, 2, 0, Math.PI); c.quadraticCurveTo(19, 4, 14, -7); c.fill();
    rlHi(c, -18, 8, 3, 9, .18);
  },
};
function rlResin(c, id) { c.save(); c.translate(50, 54); c.lineJoin = 'round'; (RL_RESIN[id] || RL_RESIN.pyre)(c); c.restore(); }

// ---- hushstones: grey stone the masons cut in silence, one look per tier, drawn small enough to sit in its box
function rlRock(c, out, col, seed, vein) {
  const rnd = ggRnd(seed), cx = out.reduce((a, p) => a + p[0], 0) / out.length, cy = out.reduce((a, p) => a + p[1], 0) / out.length;
  const tab = out.map((p) => [cx + (p[0] - cx) * .42 - 3, cy + (p[1] - cy) * .42 - 4]);
  rlFacets(c, out, tab, col);
  c.save(); rlPoly(c, out); c.clip();
  for (let i = 0; i < 60; i++) { c.fillStyle = rnd() < .5 ? `rgba(0,0,0,${(.12 + rnd() * .2).toFixed(2)})` : `rgba(255,255,255,${(.05 + rnd() * .1).toFixed(2)})`; c.fillRect(-40 + rnd() * 80, -40 + rnd() * 80, .8 + rnd() * 1.8, .8 + rnd() * 1.2); }
  if (vein) { c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.shadowColor = vein; c.shadowBlur = 6; c.strokeStyle = hexA(vein, .9); c.lineWidth = 1.6;
    for (let k = 0; k < 2; k++) { let x = cx - 14 + rnd() * 10, y = cy - 16 + k * 10; c.beginPath(); c.moveTo(x, y); for (let i = 0; i < 4; i++) { x += 5 + rnd() * 6; y += (rnd() - .4) * 9; c.lineTo(x, y); } c.stroke(); } }
  c.restore();
}
const RL_STONE = {
  shard(c) { rlShadow(c, 1, 28, 16); rlRock(c, [[-6, -28], [8, -24], [16, 4], [8, 26], [-8, 24], [-15, 0]], '#8a8f96', 'shard'); },
  lshard(c) { rlShadow(c, 1, 30, 20); rlRock(c, [[-8, -30], [10, -26], [22, -4], [16, 22], [-2, 28], [-20, 16], [-22, -8]], '#a08a78', 'lshard', '#ffb070'); },
  chunk(c) { rlShadow(c, 1, 31, 26); rlRock(c, [[-18, -26], [8, -30], [28, -12], [28, 14], [12, 28], [-16, 28], [-30, 8], [-28, -14]], '#6a7a8a', 'chunk', '#8ac8ff'); },
  slab(c) { // a flat carved tablet, warm light in its runes
    rlGlow(c, 0, 0, 44, '#ffb446', .35); rlShadow(c, 1, 31, 30);
    rlRock(c, [[-26, -24], [22, -28], [30, 18], [-22, 26]], '#7a6e64', 'slab');
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,190,90,.9)'; c.shadowColor = '#ffb446'; c.shadowBlur = 6; c.lineWidth = 1.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-12, -12); c.lineTo(-12, 8); c.moveTo(-12, -2); c.lineTo(-4, -10); c.moveTo(2, -14); c.lineTo(2, 10); c.lineTo(10, 4); c.moveTo(14, -12); c.lineTo(10, -4); c.lineTo(16, 2); c.stroke(); c.restore();
  },
  twinkle(c) { // a rough stone with a star of light caught inside it
    rlGlow(c, 0, 0, 44, '#9adcff', .45); rlShadow(c, 1, 29, 20);
    rlRock(c, [[-6, -28], [14, -22], [24, 0], [12, 24], [-10, 26], [-24, 8], [-20, -16]], '#58687a', 'twinkle');
    c.save(); c.globalCompositeOperation = 'lighter'; rlGlow(c, 0, 0, 20, '#c8f0ff', .9); c.restore();
    rlSpark(c, 0, 0, 13); rlSpark(c, 9, -10, 4, .8); rlSpark(c, -9, 11, 3, .7);
  },
};
function rlStone(c, id) { c.save(); c.translate(50, 52); c.scale(1.22, 1.22); c.lineJoin = 'round'; (RL_STONE[id] || RL_STONE.shard)(c); c.restore(); }

// ---- the souls: a pale flame with a bright core, as the old games drew it
function rlSoul(c) {
  c.save(); c.translate(50, 56);
  rlGlow(c, 0, -4, 48, '#b4d2ff', .45);
  const wisp = (s, dx, a, col0, col1) => { c.save(); c.translate(dx, 0); c.scale(s, s);
    const g = c.createLinearGradient(0, 22, 0, -48); g.addColorStop(0, col0); g.addColorStop(.55, col1); g.addColorStop(1, 'rgba(160,200,255,0)');
    c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.moveTo(0, 22);
    c.bezierCurveTo(-22, 20, -22, -2, -10, -14); c.bezierCurveTo(-1, -24, -14, -38, 2, -52); c.bezierCurveTo(-4, -44, 6, -40, 8, -34);
    c.bezierCurveTo(14, -24, 18, -18, 17, -8); c.bezierCurveTo(22, 6, 18, 22, 0, 22); c.fill();
    c.beginPath(); c.moveTo(10, -10); c.bezierCurveTo(22, -20, 14, -30, 22, -40); c.bezierCurveTo(20, -28, 26, -22, 14, -4); c.fill(); c.restore(); };
  c.globalCompositeOperation = 'lighter';
  wisp(1.08, -2, .55, 'rgba(120,170,255,.9)', 'rgba(90,140,240,.5)');
  wisp(.86, 1, .8, 'rgba(200,225,255,.95)', 'rgba(150,195,255,.6)');
  wisp(.6, 0, .9, 'rgba(255,255,255,1)', 'rgba(220,235,255,.7)');
  const core = c.createRadialGradient(0, 7, 0, 0, 7, 12); core.addColorStop(0, 'rgba(255,255,255,1)'); core.addColorStop(.45, 'rgba(225,238,255,.95)'); core.addColorStop(1, 'rgba(140,180,255,0)');
  c.fillStyle = core; c.beginPath(); c.arc(0, 7, 12, 0, TAU); c.fill();
  c.fillStyle = 'rgba(220,235,255,.9)'; for (const [x, y, r] of [[-20, -14, 1.6], [19, -24, 1.3], [-13, -34, 1.1], [24, 4, 1.2], [-25, 8, 1]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  c.restore();
}
// the souls icon is painted once and used everywhere the old outline was (counters, rewards, the level screen)
const RL_SOUL_URL = (() => { try { const cv = document.createElement('canvas'); cv.width = cv.height = 160; const c = cv.getContext('2d'); c.scale(1.6, 1.6); rlSoul(c); return cv.toDataURL('image/png'); } catch (e) { return ''; } })();
if (RL_SOUL_URL) ICON.soul = `<image href="${RL_SOUL_URL}" x="-3" y="-3" width="30" height="30"/>`;

// ---- wiring: the canvas painter takes the new keys first
{ const _fgDrawR = fgDraw;
  fgDraw = function (c, key, S) {
    const k = key || '', hs = k.startsWith('hs:'), gem = k.startsWith('g_'), res = k.startsWith('r_');
    if (!hs && !gem && !res && k !== 'soul') return _fgDrawR(c, key, S);
    c.save(); c.scale(S / 100, S / 100); c.lineJoin = 'round';
    try { if (hs) rlStone(c, k.slice(3)); else if (gem) rlGem(c, k.slice(2)); else if (res) rlResin(c, k.slice(2)); else rlSoul(c); } finally { c.restore(); }
  }; }
{ const st = document.createElement('style');
  st.textContent = '.it-art.fgc.hs{display:inline-block;vertical-align:middle;flex-shrink:0}';
  document.head.appendChild(st); }

// ---------------------------------------------------------------- 4. hold to explain
// Hold a finger (or the mouse, or right-click on a PC) on anything with a rule behind it: a short note says what it does.
const RL_TIPS = {
  hearts: [['Hearts', 'Each hit takes one. Lose the last and you die. Every fight starts with all of them; Vigor gives you more.'], ['Herzen', 'Jeder Treffer kostet eins. Verlierst du das letzte, stirbst du. Jeder Kampf beginnt mit allen; Vitalität gibt dir mehr.']],
  souls: [['Souls', 'Every win gives souls. Spend them on levels, upgrades and wares. If you die, they stay where you fell; win that fight to take them back.'], ['Seelen', 'Jeder Sieg bringt Seelen. Gib sie für Stufen, Verstärkungen und Waren aus. Stirbst du, bleiben sie liegen, wo du fielst; gewinn den Kampf, um sie zurückzuholen.']],
  level: [['Level', 'Goes up by one for every attribute point you buy from the Firekeeper.'], ['Stufe', 'Steigt um eins für jeden Attributpunkt, den du bei der Feuerhüterin kaufst.']],
  required: [['Required', 'Souls you need for the next level. Each level costs a little more.'], ['Benötigt', 'Seelen für die nächste Stufe. Jede Stufe kostet etwas mehr.']],
  slots: [['Spell slots', 'How many spells you can take into a fight. Mind opens more at 14, 22 and 32.'], ['Zauberplätze', 'Wie viele Zauber du in einen Kampf mitnimmst. Konzentration öffnet mehr bei 14, 22 und 32.']],
  damage: [['Damage', 'What one hit of your weapon does. Upgrades and the right attributes raise it.'], ['Schaden', 'So viel macht ein Treffer deiner Waffe. Verstärkung und die passenden Attribute erhöhen ihn.']],
  keeper: [['The Firekeeper', 'Trade souls for levels here. Each level raises one attribute.'], ['Die Feuerhüterin', 'Hier tauschst du Seelen gegen Stufen. Jede Stufe hebt ein Attribut.']],
  smith: [['The Smith', 'Makes your weapons stronger with hushstone, and sets gems into them to change how they hit.'], ['Der Schmied', 'Macht deine Waffen mit Schweigestein stärker und setzt Edelsteine ein, die ändern, wie sie treffen.']],
  merchant: [['The Merchant', 'Sells weapons, shields, spells and materials. New wares in every chapter.'], ['Der Händler', 'Verkauft Waffen, Schilde, Zauber und Material. Neue Waren in jedem Kapitel.']],
  crone: [['Old Mother Bell', 'Give her a boss soul and she gives you that boss\'s weapon. Or sell the soul for souls.'], ['Mutter Glocke', 'Gib ihr eine Bossseele, und sie gibt dir die Waffe dieses Bosses. Oder verkauf die Seele für Seelen.']],
  inv: [['Inventory', 'Change your weapon, shield, spells and catalyst.'], ['Inventar', 'Wechsle Waffe, Schild, Zauber und Katalysator.']],
  journey: [['Journey', 'Every chapter so far, and what is left in each.'], ['Reise', 'Jedes Kapitel bisher, und was in jedem noch offen ist.']],
  quit: [['Save & Quit', 'Saves and goes back to the title screen.'], ['Speichern & Beenden', 'Speichert und kehrt zum Titelbild zurück.']],
  leave: [['Leave', 'Back to the map.'], ['Gehen', 'Zurück zur Karte.']],
  reinforce: [['Reinforce', 'Spend hushstone and souls to raise a weapon\'s damage one step.'], ['Verstärken', 'Gib Schweigestein und Seelen aus, um den Schaden einer Waffe eine Stufe zu heben.']],
  infuse: [['Infuse', 'Set a gem into a common, uncommon or rare weapon. It changes which attributes count and what each hit does.'], ['Veredeln', 'Setz einen Edelstein in eine gewöhnliche, ungewöhnliche oder seltene Waffe. Er ändert, welche Attribute zählen und was jeder Treffer bewirkt.']],
  coat: [['Resin', 'Coat your weapon before this fight. It lasts the whole fight and is used up.'], ['Harz', 'Bestreiche deine Waffe vor diesem Kampf. Es hält den ganzen Kampf und wird verbraucht.']],
  gear: [['Equipment', 'What you take into this fight. Touch it to change it.'], ['Ausrüstung', 'Das nimmst du in diesen Kampf mit. Tippe darauf, um es zu ändern.']],
  spell: [['Spell', 'Each weapon hit fills this bar. When it is full, the spell\'s sigil appears in the arena: touch it to cast.'], ['Zauber', 'Jeder Waffentreffer füllt diesen Balken. Ist er voll, erscheint das Siegel des Zaubers in der Arena: berühre es, um zu zaubern.']],
  bossbar: [['Foe', 'Its health. Strike your weapon each time it appears to bring it down.'], ['Feind', 'Seine Lebenskraft. Triff mit deiner Waffe, wann immer sie erscheint.']],
  chapter: [['Chapter', 'How much of this chapter you have beaten. Beat every foe, side roads too, for a reward.'], ['Kapitel', 'Wie viel dieses Kapitels du geschafft hast. Besiege jeden Feind, auch auf den Nebenwegen, für eine Belohnung.']],
  weak: [['Weakness', 'Hits of the element this foe fears deal 35% more. The one it resists deals 30% less.'], ['Schwäche', 'Treffer mit dem Element, das dieser Feind fürchtet, machen 35% mehr. Das, dem er widersteht, 30% weniger.']],
  scaling: [['Scaling', 'How much an attribute adds to the damage, from E (little) to S (a lot).'], ['Skalierung', 'Wie viel ein Attribut zum Schaden beiträgt, von E (wenig) bis S (viel).']],
  blocks: [['Blocks', 'A shield stops this many hits in every fight. A blocked hit costs no heart.'], ['Blocks', 'Ein Schild hält so viele Treffer pro Kampf ab. Ein geblockter Treffer kostet kein Herz.']],
  foe: [['Foe', 'Beat it to move on. Foes you skip on side roads can wait.'], ['Feind', 'Besiege ihn, um weiterzukommen. Feinde auf Nebenwegen können warten.']],
  champion: [['Champion', 'A stronger foe off the main road. It leaves better materials.'], ['Champion', 'Ein stärkerer Feind abseits des Hauptwegs. Er hinterlässt besseres Material.']],
  king: [['King', 'The ruler of this chapter. Beat it to open the next one. Kings leave their soul.'], ['König', 'Der Herrscher dieses Kapitels. Besiege ihn, um das nächste zu öffnen. Könige hinterlassen ihre Seele.']],
  trial: [['Trial', 'A test of skill with its own rules. Winning gives a prize.'], ['Prüfung', 'Eine Geschicklichkeitsprobe mit eigenen Regeln. Ein Sieg bringt einen Preis.']],
  prcstar: [['Stars', 'Get through an attack once without a hit and it earns its star. Stars belong to the game, not to a character.'], ['Sterne', 'Übersteh einen Angriff einmal ohne Treffer, dann bekommt er seinen Stern. Die Sterne gehören dem Spiel, nicht einer Figur.']],
  prcking: [["King's strength", 'Kings throw every attack with more of it and a little faster. Practise it that way here.'], ['Stärke eines Königs', 'Könige werfen jeden Angriff mit mehr davon und etwas schneller. Hier übst du ihn so.']],
  shop: [['Merchant', 'Visit to buy weapons, spells and materials.'], ['Händler', 'Komm vorbei, um Waffen, Zauber und Material zu kaufen.']],
};
const rlTip = (k) => { const T = RL_TIPS[k]; return T ? T[LANG === 'de' ? 1 : 0] : null; };
const RL_TIP_SEL = [
  ['#bfHp, #hHearts, .hearts, .hpline, .fire-hp', 'hearts'], ['.souls-n, #bfSouls, .win-souls', 'souls'], ['#bfLv, .pr-me .lv, .lv-top > div:nth-child(1)', 'level'],
  ['.lv-top > div:nth-child(2)', 'souls'], ['.lv-top > div:nth-child(3)', 'required'], ['.lv-der > span:nth-child(1)', 'hearts'], ['.lv-der > span:nth-child(2)', 'slots'], ['.lv-der > span:nth-child(3)', 'damage'],
  ['.npc[data-k="keeper"]', 'keeper'], ['.npc[data-k="smith"]', 'smith'], ['.npc[data-k="merchant"]', 'merchant'], ['.npc[data-k="crone"]', 'crone'],
  ['[data-a="fireinv"]', 'inv'], ['[data-a="firetravel"]', 'journey'], ['[data-a="firequit"]', 'quit'], ['[data-a="fireexit"]', 'leave'],
  ['[data-a="fgsmtab"][data-k="up"]', 'reinforce'], ['[data-a="fgsmtab"][data-k="inf"]', 'infuse'], ['.fg-coat', 'coat'], ['.pr-gear', 'gear'],
  ['.spbar', 'spell'], ['#bossbar', 'bossbar'], ['.ch-meter', 'chapter'],
];
function rlTipFor(el) {
  for (let e = el, d = 0; e && e.nodeType === 1 && e !== document.body && d < 8; e = e.parentElement, d++) {
    if (e.id === 'rltip') return null;
    if (e.dataset && e.dataset.tip) { const T = rlTip(e.dataset.tip); if (T) return { T, e }; }
    let cv = e.matches('canvas[data-fg]') ? e : (e.matches('.sm-mats > span, .fg-stones > span, .rv-item, .cr-row') ? e.querySelector('canvas[data-fg]') : null);
    if (cv) { const k = cv.dataset.fg, m = k.startsWith('hs:') ? k.slice(3) : k;
      if (MATS[m]) return { T: [tl(MATS[m].name), MATS[m].desc], e };
      if (k.startsWith('cat:') && CATS[k.slice(4)]) { const C = CATS[k.slice(4)]; return { T: [C.name, RL(`Spells of the ${SCHOOL[C.school].name} school are cast through it. Without the right catalyst a spell is weak.`, `Zauber der Schule ${SCHOOL[C.school].name} wirkst du damit. Ohne den passenden Katalysator ist ein Zauber schwach.`)], e }; }
      if (k.startsWith('sp:') && SPELLS[k.slice(3)]) { const S = SPELLS[k.slice(3)]; return { T: [S.name, S.desc], e }; } }
    if (e.matches('.lv-row')) { const b = e.querySelector('[data-k]'), I = b && STAT_INFO[b.dataset.k]; if (I) return { T: [I.name, I.desc], e }; }
    if (e.matches('.np-tag')) { const t = e.textContent.toUpperCase(), k = /KING|KÖNIG/.test(t) ? 'king' : /CHAMP/.test(t) ? 'champion' : /TRIAL|PRÜF/.test(t) ? 'trial' : /MERCHANT|HÄNDLER/.test(t) ? 'shop' : /FOE|FEIND|COMMANDER|KOMMAND/.test(t) ? 'foe' : null; if (k) return { T: rlTip(k), e }; }
    for (const [sel, k] of RL_TIP_SEL) if (e.matches(sel)) return { T: rlTip(k), e };
  }
  return null;
}
const rlTipBox = (() => { const d = document.createElement('div'); d.id = 'rltip'; d.setAttribute('role', 'tooltip'); document.getElementById('app').appendChild(d); return d; })();
let rlTipTimer = 0, rlTipHide = 0, rlTipFired = false, rlTipX = 0, rlTipY = 0;
function rlTipShow(info) {
  const { T, e } = info; if (!T) return;
  clearTimeout(rlTipHide); rlTipBox.innerHTML = `<b>${T[0]}</b><span>${T[1]}</span>`; rlTipBox.className = 'on';
  const ar = document.getElementById('app').getBoundingClientRect(), r = e.getBoundingClientRect(), bw = rlTipBox.offsetWidth, bh = rlTipBox.offsetHeight;
  let x = clamp(r.left + r.width / 2 - ar.left - bw / 2, 8, ar.width - bw - 8), y = r.top - ar.top - bh - 10;
  if (y < 8) y = Math.min(r.bottom - ar.top + 10, ar.height - bh - 8);
  rlTipBox.style.left = x + 'px'; rlTipBox.style.top = y + 'px';
  rlTipFired = true; try { buzz(8); Snd.select(); } catch (_) { }
}
function rlTipClose(later) { clearTimeout(rlTipHide); if (later) rlTipHide = setTimeout(() => { rlTipBox.className = ''; }, later); else rlTipBox.className = ''; }
const rlTipAllowed = (t) => !(G.showArena && R && G.phase === 'play' && !t.closest('#hud, #perkrow, #bossbar'));
window.addEventListener('pointerdown', (e) => {
  clearTimeout(rlTipTimer); rlTipFired = false;
  if (rlTipBox.className && !e.target.closest('#rltip')) rlTipClose();
  if (!rlTipAllowed(e.target)) return;
  const info = rlTipFor(e.target); if (!info || !info.T) return;
  rlTipX = e.clientX; rlTipY = e.clientY;
  rlTipTimer = setTimeout(() => rlTipShow(info), 420);
}, true);
window.addEventListener('pointermove', (e) => { if (rlTipTimer && Math.hypot(e.clientX - rlTipX, e.clientY - rlTipY) > 12) { clearTimeout(rlTipTimer); rlTipTimer = 0; } }, true);
window.addEventListener('pointerup', () => { clearTimeout(rlTipTimer); rlTipTimer = 0; if (rlTipFired) rlTipClose(2600); }, true);
window.addEventListener('pointercancel', () => { clearTimeout(rlTipTimer); rlTipTimer = 0; if (rlTipFired) rlTipClose(2600); }, true);
// the press that opened a note does not also press the button under it
window.addEventListener('click', (e) => { if (rlTipFired) { e.stopPropagation(); e.preventDefault(); rlTipFired = false; } }, true);
window.addEventListener('contextmenu', (e) => { const info = rlTipAllowed(e.target) && rlTipFor(e.target); if (info && info.T) { e.preventDefault(); rlTipShow(info); rlTipFired = false; rlTipClose(3200); } }, true);
{ const st = document.createElement('style');
  st.textContent = `#rltip{position:absolute;z-index:2000;max-width:min(270px,calc(100% - 16px));padding:9px 12px 10px;display:none;pointer-events:none;
  background:linear-gradient(180deg,rgba(28,22,16,.97),rgba(12,9,7,.97));border:1px solid rgba(217,171,76,.55);border-radius:6px;box-shadow:0 6px 18px rgba(0,0,0,.7);color:#e6dccb;font:400 13px/1.35 var(--body)}
  #rltip.on{display:block;animation:rlTipIn .14s ease-out}
  #rltip b{display:block;margin-bottom:3px;font:600 12px var(--serif);letter-spacing:.1em;text-transform:uppercase;color:#e9cf86}
  @keyframes rlTipIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}`;
  document.head.appendChild(st); }
// the first time the bonfire opens, say once that this exists
{ const _of = openFire; openFire = function (...a) { const r = _of.apply(this, a);
  if (!store.get('rlTipHint', false)) { store.set('rlTipHint', true); setTimeout(() => toast(RL('Hold your finger on anything to see what it does.', 'Halte den Finger auf etwas, um zu sehen, was es bewirkt.')), 900); }
  return r; }; }

// ---------------------------------------------------------------- 5. layout
// The back arrow at the top left covered the first letters of a screen's title; while it shows, titles move aside.
// The version number shows only on the title screen. The bonfire's five tiles sit in one row.
{ const app = document.getElementById('app'), bt = document.getElementById('lgback'), ver = document.getElementById('ver');
  setInterval(() => { const on = !!(bt && bt.classList.contains('on')); app.classList.toggle('lgb', on); if (ver) ver.style.display = !on && !run ? '' : 'none'; }, 200);
  const st = document.createElement('style');
  st.textContent = `#app.lgb #screen .sec-h,#app.lgb .fire-panel>.fp-head:first-child,#app.lgb .fire-panel>.npc-head:first-child,#app.lgb .pr-head{padding-left:40px}
  .bf-grid{grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
  .bf-grid .bf-lbl{font-size:9.5px;letter-spacing:.06em}
  .st-tabs:has(> [data-a="stab"]:nth-child(5)){display:grid;grid-template-columns:repeat(3,minmax(0,1fr));overflow:visible;row-gap:2px}
  .st-tabs:has(> [data-a="stab"]:nth-child(5))>button{min-width:0;padding-left:2px;padding-right:2px}
  .souls-n svg{width:1.3em;height:1.3em;margin:-.15em .05em -.15em -.1em;overflow:visible}`;
  document.head.appendChild(st); }

// ---------------------------------------------------------------- How to play, rewritten for the game as it is now
openHow = function () {
  const row = (ic, col, h, txt) => `<div><i style="--c:${col}">${svg(ic, 2)}</i><span><b>${h}</b> ${txt}</span></div>`;
  const pc = typeof IS_PC !== 'undefined' && IS_PC;
  openModal(`<div class="dialog"><h2 class="riso">${tl('How to play')}</h2><div class="how">
    ${row('thumb', 'var(--text)', RL('Move.', 'Bewegen.'), pc ? RL('Click the arena, then move the mouse or use WASD. Esc pauses.', 'Klick in die Arena, dann bewege die Maus oder nutze WASD. Esc pausiert.') : RL('Put your thumb on the square under the arena and your Soul follows it. Lift it to pause.', 'Leg den Daumen auf das Feld unter der Arena, und deine Seele folgt ihm. Heb ihn an, um zu pausieren.'))}
    ${row('heart', 'var(--blood)', RL('Dodge.', 'Ausweichen.'), RL('Every hit costs a heart. Lose them all and you die. Each fight starts with full hearts.', 'Jeder Treffer kostet ein Herz. Verlierst du alle, stirbst du. Jeder Kampf beginnt mit vollen Herzen.'))}
    ${row('sword', 'var(--gold)', RL('Strike.', 'Zuschlagen.'), RL('Touch your weapon when it shows up. Your hits charge your spells; a charged spell waits as a sigil until you touch it.', 'Berühre deine Waffe, wenn sie auftaucht. Deine Treffer laden deine Zauber; ein geladener Zauber wartet als Siegel, bis du es berührst.'))}
    ${row('fireico', 'var(--ember)', RL('Bonfire.', 'Leuchtfeuer.'), RL('Open it from the map at any time to level up, upgrade your weapon, buy wares and change your gear.', 'Öffne es jederzeit von der Karte, um aufzusteigen, deine Waffe zu verstärken, Waren zu kaufen und die Ausrüstung zu wechseln.'))}
    ${row('soul', 'var(--text)', RL('Souls.', 'Seelen.'), RL('Every win gives souls. If you die you drop them; win that fight to get them back.', 'Jeder Sieg bringt Seelen. Stirbst du, verlierst du sie; gewinn den Kampf, um sie zurückzuholen.'))}
    ${row('book', 'var(--gold)', RL('Ask.', 'Nachfragen.'), RL('Hold your finger on anything in the menus to see what it does.', 'Halte den Finger auf etwas in den Menüs, um zu sehen, was es bewirkt.'))}
  </div><button class="btn" data-a="close">${tl('Understood')}</button></div>`, true);
};
A.how = openHow;
