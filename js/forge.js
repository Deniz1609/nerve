'use strict';
// =====================================================================
// SILENT PRAYER - the Forge (v34): growing stronger the way the old games did it.
// Souls on the old curve (a level costs thousands, a king leaves tens of thousands). Hushstone in five kinds
// (shard +0-3, large shard +3-6, chunk +6-9, slab for the last step, glimmering hushstone for unique arms).
// Infusions with gems at the Smith, more of them for every king's coal. Resins that coat the weapon for a fight, and
// spells that buff it for a while. Catalysts that carry spells, reinforced like weapons. Bone Ash for stronger vials.
// Every foe has an element it fears and one it shrugs off.
// =====================================================================

// ---------------------------------------------------------------- materials
const FG_STONES = ['shard', 'lshard', 'chunk', 'slab', 'twinkle'];
Object.assign(MATS.shard, { name: 'Hushstone Shard', r: 1, desc: 'A sliver of the grey stone the old masons cut without a word. The Smith reinforces a weapon with it from +0 to +3.' });
Object.assign(MATS.slab, { name: 'Hushstone Slab', r: 5, desc: 'A whole slab, warm and faintly humming. Only kings kept them. It takes any weapon through its last step: to +10, or to +5 for unique arms.' });
Object.assign(MATS, {
  lshard: { name: 'Large Hushstone Shard', r: 2, desc: 'A fist of hushstone. The Smith reinforces a weapon with it from +3 to +6.' },
  chunk: { name: 'Hushstone Chunk', r: 3, desc: 'Dense hushstone from deep in the quarries. The Smith reinforces a weapon with it from +6 to +9.' },
  twinkle: { name: 'Glimmering Hushstone', r: 4, desc: 'Hushstone with a light inside. Unique arms, the epic and legendary ones and their catalysts, are reinforced with it up to +4.' },
  ash: { name: 'Pilgrim’s Bone Ash', r: 4, desc: 'The ash of a pilgrim who reached the Sacred Water too late. Offered to the Firekeeper, it makes every Heart Vial heal more.' },
});
// infusions (v36): the affinities of Elden Ring that fit the five attributes. Heavy, Keen and Quality are known from
// the start; a king's coal teaches the Smith the others (Raw, Abyssal, Flame Art and Occult are gone).
// el: the element its hits carry (for weaknesses), fx: the effect it puts on every hit.
const FG_INF = {
  heavy: { name: 'Heavy', col: '#a89a86', base: 1.02, desc: 'All weight: Strength scaling rises two steps, Dexterity no longer counts.' },
  keen: { name: 'Keen', col: '#cfe0ea', base: 1.02, desc: 'Honed for quick hands: Dexterity scaling rises two steps, Strength no longer counts.' },
  quality: { name: 'Quality', col: '#b2c08c', base: 1, desc: 'Balanced: Strength and Dexterity scaling both rise one step.' },
  magic: { name: 'Magic', col: '#7fa8ff', base: .95, el: 'magic', coal: 'verdigris', desc: 'Its hits are magic, and it scales with Intelligence (A). Strength and Dexterity no longer count.' },
  cold: { name: 'Cold', col: '#9fd2f0', base: 1, fx: 'frost', fxN: 5, coal: 'verdigris', desc: 'Every 5 hits the foe freezes. Strength and Dexterity count a step less; Intelligence adds a little.' },
  fire: { name: 'Fire', col: '#ff7a2a', base: 1.04, fx: 'fire', coal: 'tallow', desc: 'Every hit burns the foe. Strength counts a step more; Dexterity no longer counts.' },
  lightning: { name: 'Lightning', col: '#ffe27a', base: .97, fx: 'bolt', coal: 'beacon', desc: 'Every hit calls lightning (20% more damage). Dexterity counts a step more; Strength no longer counts.' },
  sacred: { name: 'Sacred', col: '#ffd98a', base: .94, fx: 'holy', coal: 'beacon', desc: 'Its hits are holy and heal you 2% of your HP. Scales with Intelligence (B); Strength and Dexterity count a step less.' },
  blood: { name: 'Blood', col: '#d0203a', base: .95, fx: 'bleed', fxN: 5, fxPct: .07, coal: 'lacquer', desc: 'Every 5 hits the foe bleeds 7% of its health. Dexterity counts a step more, Strength a step less.' },
  poison: { name: 'Poison', col: '#9aaa44', base: .95, fx: 'poison', fxN: 3, coal: 'lacquer', desc: 'Every 3 hits the foe is poisoned and loses health for 20 s. Strength and Dexterity count a step less.' },
};
// the infusions of older saves, and what each became
const FG_INF_OLD = { leaden: 'heavy', even: 'quality', bare: 'quality', rime: 'cold', lucid: 'magic', ember: 'fire', crimson: 'blood', storm: 'lightning', hallowed: 'sacred', rot: 'poison', abyssal: 'magic' };
// a king's coal teaches the Smith new infusions (from: the chapter, counted from 0, whose king carries it)
const FG_COAL = {
  verdigris: { name: 'Glintstone Coal', col: '#7fa8ff', from: 1, inf: ['magic', 'cold'] }, tallow: { name: 'Red-Hot Coal', col: '#ff7a2a', from: 3, inf: ['fire'] },
  beacon: { name: 'Sanctified Coal', col: '#ffe27a', from: 5, inf: ['lightning', 'sacred'] }, lacquer: { name: 'Black Coal', col: '#d0203a', from: 7, inf: ['blood', 'poison'] },
};
// resins coat the weapon for one whole fight
const FG_RESIN = {
  pyre: { name: 'Pyre Resin', fx: 'fire', mul: 1.12, col: '#ff7a2a', from: 1, eff: 'every hit burns the foe, and deals 12% more' },
  storm: { name: 'Storm Resin', fx: 'bolt', mul: 1.15, col: '#ffe27a', from: 2, eff: 'every hit calls lightning, and deals 15% more' },
  rime: { name: 'Rime Oil', fx: 'frost', fxN: 5, mul: 1.05, col: '#9fd2f0', from: 3, eff: 'every 5 hits the foe freezes' },
  blood: { name: 'Bloodroot Paste', fx: 'bleed', fxN: 6, fxPct: .06, mul: 1, col: '#d0203a', from: 4, eff: 'every 6 hits the foe bleeds 6% of its health' },
  wax: { name: 'Hallow Wax', fx: 'holy', mul: 1.05, col: '#ffd98a', from: 5, eff: 'every hit heals you 2% of your HP' },
  pitch: { name: 'Abyss Pitch', fx: 'dark', mul: 1.2, col: '#ff2e63', from: 7, eff: 'every hit deals 20% more' },
};
for (const id in FG_INF) MATS['g_' + id] = { name: FG_INF[id].name + ' Gem', r: FG_INF[id].coal ? 3 : 2, gem: id, desc: 'The Smith sets it into a weapon: ' + FG_INF[id].desc };
for (const id in FG_COAL) MATS['c_' + id] = { name: FG_COAL[id].name, r: 4, coal: id, desc: 'A king’s embers, still alive. The Smith takes it and learns ' + (FG_COAL[id].inf.length > 1 ? 'two infusions: ' : 'an infusion: ') + FG_COAL[id].inf.map((i) => FG_INF[i].name).join(' and ') + '.' };
for (const id in FG_RESIN) MATS['r_' + id] = { name: FG_RESIN[id].name, r: 2, resin: id, desc: 'Coat your weapon with it before a fight (on the fight card). For that whole fight, ' + FG_RESIN[id].eff + '.' };
mats = function () { run.mats = run.mats || {}; for (const k in MATS) if (run.mats[k] == null) run.mats[k] = 0; return run.mats; };
const fgHas = (k) => (run && run.mats && run.mats[k]) || 0;

// ---------------------------------------------------------------- catalysts: spells are cast through them
const CATS = {
  rod: { name: 'Apprentice’s Rod', school: 'sorc', r: 1, sc: { int: 'C' }, req: { int: 10 }, lore: 'Grey ash wood with a pale stone wired to the tip. Every sorcerer of Kenem began with one.' },
  charm: { name: 'Pilgrim’s Charm', school: 'mir', r: 1, sc: { int: 'C' }, req: { int: 10 }, lore: 'A tin charm on a cord, worn smooth by praying thumbs. The prayers were silent. The charm heard them anyway.' },
  flame: { name: 'Pyre Flame', school: 'pyro', r: 1, sc: { int: 'C' }, req: {}, lore: 'A little fire kept alive in a bare palm. It does not burn the hand that keeps it.' },
  gravebell: { name: 'Gravebell', school: 'hex', r: 2, sc: { int: 'C' }, req: { int: 15 }, lore: 'Rung at burials, so the dead would know to stay down. Hexes answer it.' },
  glassstaff: { name: 'Hollowglass Staff', school: 'sorc', r: 3, sc: { int: 'B' }, req: { int: 16 }, bonus: 1.08, lore: 'Blown from the glass of the Weir. The sorcery inside it echoes before it leaves.' },
  reliquary: { name: 'Sunken Reliquary', school: 'mir', r: 3, sc: { int: 'B' }, req: { int: 16 }, bonus: 1.08, lore: 'Pulled from the drowned chapel. A saint’s knucklebone rattles inside.' },
  emberheart: { name: 'Emberheart Flame', school: 'pyro', r: 4, sc: { int: 'B' }, req: { int: 16 }, bonus: 1.12, lore: 'A coal from the Ash Meridian, cupped in the hand. It beats like a heart.' },
  starless: { name: 'Starless Staff', school: 'sorc', r: 5, sc: { int: 'A' }, req: { int: 26 }, bonus: 1.15, lore: 'The watcher king’s staff. Its stone is the hole where a star used to be.' },
  sunspire: { name: 'Sunspire Talisman', school: 'mir', r: 5, sc: { int: 'A' }, req: { int: 26 }, bonus: 1.15, lore: 'Cut from the top of the abbey’s spire, where the last true prayer was spoken aloud.' },
  requiemchime: { name: 'Requiem Chime', school: 'hex', r: 5, sc: { int: 'A' }, req: { int: 25 }, bonus: 1.15, lore: 'It rang once for every king of Kenem. It is waiting to ring again.' },
};
for (const id in CATS) CATS[id].id = id;
const FG_FIRST_CAT = { sorc: 'rod', mir: 'charm', pyro: 'flame', hex: 'gravebell' };
const fgCatKey = (id) => 'cat:' + id;
const fgUpMax = (key) => (key.startsWith('cat:') ? (CATS[key.slice(4)] && CATS[key.slice(4)].r >= 4 ? 5 : 10) : upMax(key));
const fgCatMul = (id, s, c = run) => { const C = CATS[id]; if (!C) return 1; let k = 1; for (const st in C.sc) k += LETTER[C.sc[st]] * scaleF(s[st]) * .35;
  const lack = Object.keys(C.req || {}).some((st) => s[st] < C.req[st]), lv = upLv(c, fgCatKey(id));
  return k * (C.bonus || 1) * (1 + .05 * lv * (C.r >= 4 ? 2 : 1)) * (lack ? .7 : 1); };
const _spellPowerF = spellPower;
spellPower = function (id, s) {
  const S = SPELLS[id], base = _spellPowerF(id, s); if (!run || !S) return base;
  const cid = run.eq && run.eq.cat, C = cid && CATS[cid];
  return C && C.school === S.school ? base * fgCatMul(cid, s) : base * .7; // without the right catalyst a spell comes out weak
};

// ---------------------------------------------------------------- infusions on weapons
const FG_RAW = Object.assign({}, WEAPONS);
const FG_L = ['E', 'D', 'C', 'B', 'A', 'S'];
const fgUp = (L, n) => FG_L[clamp(FG_L.indexOf(L || 'E') + n, 0, 5)];
const fgDown = (sc, n) => { const o = {}; for (const k in sc) { const i = FG_L.indexOf(sc[k]) - n; if (i >= 0) o[k] = FG_L[i]; } return o; };
function fgScale(inf, sc) {
  const up = (k, n) => fgUp(sc[k] || 'D', n);
  switch (inf) {
    case 'heavy': return { str: up('str', 2) };
    case 'keen': return { dex: up('dex', 2) };
    case 'quality': return { str: up('str', 1), dex: up('dex', 1) };
    case 'magic': return { int: 'A' };
    case 'cold': return Object.assign(fgDown(sc, 1), { int: 'D' });
    case 'fire': return { str: up('str', 1) };
    case 'lightning': return { dex: up('dex', 1) };
    case 'sacred': return Object.assign(fgDown(sc, 1), { int: 'B' });
    case 'blood': { const o = fgDown(sc, 1); if (sc.dex) o.dex = fgUp(sc.dex, 1); return o; }
    default: return fgDown(sc, 1);
  }
}
const fgInfOf = (id, c = run) => { const v = c && c.up && c.up[id] && c.up[id].inf; return v ? (FG_INF[v] ? v : FG_INF_OLD[v] || null) : null; };
const fgCanInfuse = (id) => { const W = FG_RAW[id]; return !!W && !W.boss && !W.mythic && W.r <= 3; };
const fgInfOpen = (inf) => !FG_INF[inf].coal || fgHas('c_' + FG_INF[inf].coal) > 0;
const fgInfName = (id, inf) => { const W = FG_RAW[id]; if (!inf || !W) return W ? W.name : id; return LANG === 'de' ? `${W.name} (${tl(FG_INF[inf].name)})` : `${FG_INF[inf].name} ${W.name}`; };
function wEff(id, c = run) {
  const W = FG_RAW[id]; if (!W) return WEAPONS[id];
  const inf = fgInfOf(id, c); if (!inf || !FG_INF[inf] || !fgCanInfuse(id)) return W;
  const I = FG_INF[inf];
  return Object.assign({}, W, { sc: fgScale(inf, W.sc), base: W.base * I.base, fx: I.fx || (I.el ? null : W.fx), fxN: I.fx ? I.fxN : W.fxN, fxPct: I.fx ? I.fxPct : W.fxPct, el: I.el || null, inf, name: fgInfName(id, inf) });
}
weaponAR = function (id, s, lv = 0) {
  const W = wEff(id) || FG_RAW[START_WEAPON];
  let k = 1;
  for (const st in W.sc) k += LETTER[W.sc[st]] * scaleF(s[st]);
  if (W.fx === 'dark') k += .5 * scaleF(s.int);
  const lacking = Object.keys(W.req || {}).filter((st) => s[st] < W.req[st]);
  let ar = W.base * k * (W.fx === 'bolt' ? 1.2 : 1);
  if (lacking.length) ar *= .55;
  return { ar: Math.round(ar * upMul(lv, W.r)), lacking };
};
const _charStatsF = charStats;
charStats = function (c) { const o = _charStatsF(c); if (c && c.eq && FG_RAW[c.eq.weapon]) o.weapon = wEff(c.eq.weapon, c); return o; };

// ---------------------------------------------------------------- new spells: weapon buffs, slow mending, the last tear
Object.assign(SPELLS, {
  lucentedge: { name: 'Lucent Edge', school: 'sorc', r: 2, fp: 22, cd: 14, req: { int: 13 }, kind: 'buff', fx: 'lucid', pow: .3, dur: 25, desc: 'Pale light runs along your weapon: for 25 s its hits deal 30% more damage, more with Intelligence.' },
  pyreedge: { name: 'Pyre Edge', school: 'pyro', r: 2, fp: 22, cd: 14, req: { int: 14 }, kind: 'buff', fx: 'fire', pow: .2, dur: 25, desc: 'Fire runs along your weapon: for 25 s every hit burns the foe and deals 20% more.' },
  slowmend: { name: 'Slow Mending', school: 'mir', r: 2, fp: 24, cd: 18, req: { int: 13 }, kind: 'regen', pow: .3, dur: 12, desc: 'Restores 30% of your HP over 12 s, more with Intelligence.' },
  stormedge: { name: 'Storm Edge', school: 'mir', r: 3, fp: 26, cd: 15, req: { int: 16 }, kind: 'buff', fx: 'bolt', pow: .28, dur: 25, desc: 'Lightning clings to your weapon: for 25 s every hit deals 28% more and crackles.' },
  gloomedge: { name: 'Gloom Edge', school: 'hex', r: 4, fp: 30, cd: 18, req: { int: 25 }, kind: 'buff', fx: 'dark', pow: .55, dur: 18, cost: .05, desc: 'The dark bites through your weapon: for 18 s every hit deals 55% more. Costs 5% of your HP.' },
  lasttear: { name: 'Last Tear', school: 'mir', r: 4, fp: 40, cd: 30, req: { int: 24 }, kind: 'tear', dur: 25, desc: 'For 25 s, a blow that would kill you leaves you alive with 1 HP instead. Once.' },
});
const FG_SPELLS = ['lucentedge', 'pyreedge', 'slowmend', 'stormedge', 'gloomedge', 'lasttear'];
for (const id of FG_SPELLS) SPELLS[id].id = id;
const fgBuffMul = (S, p) => 1 + S.pow * (1 + (p - 1) * .5);
const _spellEffectTxtF = spellEffectTxt;
spellEffectTxt = function (id, s) {
  const S = SPELLS[id], p = spellPower(id, s);
  if (S.kind === 'buff') return tl('weapon +{0}% for {1} s', Math.round((fgBuffMul(S, p) - 1) * 100), S.dur);
  if (S.kind === 'regen') return tl('heals {0}% over {1} s', Math.round(Math.min(.8, S.pow * p) * 100), S.dur);
  if (S.kind === 'tear') return tl('survive one deadly blow ({0} s)', S.dur);
  return _spellEffectTxtF(id, s);
};
const _castSpellF = castSpell;
castSpell = function (sw) {
  const S = SPELLS[sw.spell]; if (!S || !['buff', 'regen', 'tear'].includes(S.kind)) return _castSpellF(sw);
  const p = spellPower(S.id, run.stats), col = SCHOOL[S.school].col;
  R.fp = Math.max(0, R.fp - S.fp); Snd.cast(S.school); buzz(12); burstParts(sw.x, sw.y, 18, col, 34, .55);
  if (S.cost) { const c = Math.round(stats.maxHP * S.cost); run.hp = Math.max(1, run.hp - c); pop(H.x, H.y - 6, '-' + c, '#c04a7a'); }
  if (S.kind === 'buff') { R.sbuff = { fx: S.fx, mul: fgBuffMul(S, p), t: S.dur, T: S.dur, col, name: S.name, n: 0, fxN: 5 }; pop(H.x, H.y - 7, tl('EDGE'), col, true); Snd.fx('kindle', .4, 1.3); }
  else if (S.kind === 'regen') { R.regen = { t: S.dur, rate: stats.maxHP * Math.min(.8, S.pow * p) / S.dur, acc: 0 }; pop(H.x, H.y - 7, tl('MENDING'), col, true); Snd.heal(); }
  else { R.tearT = S.dur; pop(H.x, H.y - 7, tl('LAST TEAR'), col, true); Snd.fx('kindle', .5, .9); }
};
{ const _dieF = die; die = function (...a) { // the Last Tear: one deadly blow is forgiven
  if (R && R.tearT > 0 && G.phase === 'play' && run && run.hp <= 0) { R.tearT = 0; run.hp = 1; H.inv = Math.max(H.inv, 1.6); pop(H.x, H.y - 8, tl('LAST TEAR'), '#ffd98a', true); Snd.heal(); G.flash = Math.max(G.flash, .3); burstParts(H.x, H.y, 24, '#ffd98a', 40, .6); return; }
  return _dieF.apply(this, a);
}; }

// ---------------------------------------------------------------- elements: what each foe fears and shrugs off
// v36: every foe has its own (from what it is: straw burns, a candle queen fears the cold, the sea fears lightning).
// Many have a weakness, some none; a weakness hits 35% harder, a resisted element 30% softer. Status effects count:
// a foe weak to bleeding bleeds harder, one that resists it bleeds less.
const FG_EL = { fire: 'Fire', bolt: 'Lightning', frost: 'Frost', magic: 'Magic', holy: 'Holy', dark: 'Abyss', bleed: 'Bleed', poison: 'Poison' };
const FG_EL_COL = { fire: '#ff7a2a', bolt: '#ffe27a', frost: '#9fd2f0', magic: '#7fa8ff', holy: '#ffd98a', dark: '#ff2e63', bleed: '#d0203a', poison: '#9aaa44' };
const FG_WEAK = 1.35, FG_RES = .7;
const FG_BOSS_EL = { // id: [weak, resists] (null: nothing)
  a1_1: ['fire', null], a1_2: ['fire', 'poison'], a1_3: ['frost', 'fire'], a1_4: ['dark', 'holy'], a1_5: ['fire', 'bleed'], a1_m: ['bleed', 'poison'], straw: ['fire', 'bleed'],
  a2_1: ['fire', 'frost'], a2_2: ['bolt', 'bleed'], a2_3: ['bolt', 'poison'], a2_4: ['magic', 'bleed'], a2_5: ['bolt', 'frost'], a2_m: ['bolt', null], kite: ['bolt', 'poison'],
  a3_1: ['bolt', 'bleed'], a3_2: ['frost', null], a3_3: ['frost', 'bolt'], a3_4: ['dark', 'magic'], a3_5: ['dark', 'magic'], a3_m: ['holy', 'dark'], gecko: ['frost', 'poison'],
  a4_1: ['frost', 'fire'], a4_2: ['bleed', null], a4_3: ['fire', null], a4_4: ['bolt', 'bleed'], a4_5: ['frost', 'fire'], a4_m: ['frost', 'fire'], hushback: ['holy', 'dark'],
  a5_1: ['fire', null], a5_2: ['frost', 'poison'], a5_3: ['bleed', 'bolt'], a5_4: ['holy', 'magic'], a5_5: ['bolt', 'bleed'], a5_m: ['magic', 'bleed'], purse: ['bleed', 'poison'],
  a6_1: ['fire', 'frost'], a6_2: ['bolt', null], a6_3: ['bolt', 'fire'], a6_4: ['dark', 'holy'], a6_5: ['dark', 'bolt'], a6_m: ['bolt', 'fire'], clam: ['bolt', 'bleed'],
  a7_1: ['frost', 'fire'], a7_2: ['holy', 'dark'], a7_3: ['frost', 'fire'], a7_4: ['holy', 'dark'], a7_5: ['frost', 'fire'], a7_m: ['frost', 'fire'], hare: ['holy', 'dark'],
  a8_1: ['fire', 'frost'], a8_2: ['fire', 'poison'], a8_3: ['bleed', null], a8_4: [null, null], a8_5: ['fire', 'bleed'], a8_m: ['bleed', 'holy'], matron: ['fire', 'magic'],
  a9_1: ['fire', null], a9_2: ['bolt', null], a9_3: ['fire', 'bleed'], a9_4: ['bleed', 'poison'], a9_5: ['holy', 'dark'], a9_m: ['holy', 'magic'], stitch: ['fire', 'bleed'],
  a10_1: ['fire', null], a10_2: ['holy', 'poison'], a10_3: ['bolt', 'bleed'], a10_4: ['fire', null], a10_5: ['fire', 'magic'], a10_m: ['fire', 'magic'], noodle: ['holy', 'dark'],
  chorus: ['fire', 'holy'], cushion: ['fire', 'bleed'], bishop: ['dark', 'holy'], curtain: ['fire', 'dark'],
};
const FG_SCHOOL_EL = { pyro: 'fire', mir: 'holy', hex: 'dark', sorc: 'magic' };
const fgBossId = (def) => (def ? Object.keys(BOSSES).find((k) => BOSSES[k] === def) : null);
function fgElOf(def) { const id = def && (def.id || fgBossId(def)), p = (id && FG_BOSS_EL[id]) || [null, null]; return { weak: p[0], res: p[1] }; }
for (const id in BOSSES) BOSSES[id].id = id;
function fgElMul(els) {
  const B = R && R.boss; if (!B) return 1; const E = fgElOf(B.def); let m = 1;
  for (const e of new Set(els.filter(Boolean))) { if (e === E.weak) m *= FG_WEAK; else if (e === E.res) m *= FG_RES; }
  return m;
}
const fgBuffOn = () => (R ? (R.sbuff && R.sbuff.t > 0 ? R.sbuff : R.coat || null) : null);
function fgBuffHit(dmg) {
  const bf = fgBuffOn(); if (!bf || !R.boss || G.phase !== 'play') return;
  const B = R.boss, ba = bossArena();
  if (bf.fx === 'fire') { B.burnT = Math.max(B.burnT || 0, 3); B.burnDps = Math.max(B.burnDps || 0, dmg * .25 / 3); }
  else if (bf.fx === 'bolt') { G.bolt = Math.max(G.bolt || 0, .22); Snd.zap(); }
  else if (bf.fx === 'holy') { const v = Math.round(stats.maxHP * .02); heal(v); pop(H.x, H.y - 7, '+' + v, '#ffd98a'); }
  else if (bf.fx === 'frost' || bf.fx === 'bleed') {
    bf.n = (bf.n || 0) + 1; if (bf.n < (bf.fxN || 5)) return; bf.n = 0;
    if (bf.fx === 'frost') { B.freezeT = 6; pop(ba.x, ba.y - 10, tl('FROSTBITE'), WFX.frost.col, true); Snd.freeze(); bossHit(B.max * .04 * fgElMul(['frost']), WFX.frost.col, true); }
    else { pop(ba.x, ba.y - 10, tl('BLOODLETTING'), WFX.bleed.col, true); Snd.crack(); bossHit(B.max * (bf.fxPct || .06) * fgElMul(['bleed']), WFX.bleed.col, true); }
  }
}
const _landHitF = landHit;
landHit = function (f) {
  if (!R || !R.boss || G.phase !== 'play') return _landHitF(f);
  let els, mul = 1; const bf = f.kind === 'spell' ? null : fgBuffOn();
  if (f.kind === 'spell') { const S = SPELLS[f.spell]; els = [S && (S.bolt ? 'bolt' : FG_SCHOOL_EL[S.school])]; }
  else { els = [stats.weapon.fx, stats.weapon.el, bf && (bf.fx === 'lucid' ? 'magic' : bf.fx)]; if (bf) mul *= bf.mul; }
  const em = fgElMul(els); mul *= em;
  if (em !== 1) { R.elHit = { t: G.time, weak: em > 1, col: em > 1 ? FG_EL_COL[els.find((e) => e && e === fgElOf(R.boss.def).weak)] || '#ffd25a' : '#8a8a8a' };
    if (G.time - (R.elPop || -9) > 1.6) { R.elPop = G.time; const ba = bossArena(); pop(ba.x + 12, ba.y - 18, em > 1 ? tl('WEAK') : tl('RESISTED'), em > 1 ? '#ffd25a' : '#8a8a8a', true); } }
  _landHitF(Object.assign({}, f, { dmg: f.dmg * mul }));
  if (bf) fgBuffHit(f.dmg * mul);
};
const _startLevelF = startLevel;
startLevel = function (cfg) {
  _startLevelF(cfg);
  if (!R) return;
  R.sbuff = null; R.coat = null; R.regen = null; R.tearT = 0;
  if (run && !run.rush && cfg && cfg.boss) { run.met = run.met || {}; run.met[cfg.boss] = 1; }
  const id = run && run.coat; // the resin goes on as the fight begins
  if (id && FG_RESIN[id] && !run.rush) {
    if (fgHas('r_' + id) > 0) { run.mats['r_' + id]--; const Rs = FG_RESIN[id]; R.coat = { fx: Rs.fx, mul: Rs.mul, fxN: Rs.fxN, fxPct: Rs.fxPct, col: Rs.col, name: Rs.name, n: 0, resin: id }; }
    if (fgHas('r_' + id) <= 0) run.coat = null;
  }
};
const _updateF = update;
update = function (rdt) {
  _updateF(rdt);
  if (!R || G.phase !== 'play') return;
  if (R.sbuff && R.sbuff.t > 0) { R.sbuff.t -= rdt; if (R.sbuff.t <= 0) { R.sbuff = null; pop(H.x, H.y - 7, tl('The edge fades'), '#b8b0a4'); } }
  if (R.tearT > 0) R.tearT = Math.max(0, R.tearT - rdt);
  if (R.regen) { const v = R.regen.rate * rdt; R.regen.acc += v; heal(v); R.regen.t -= rdt; if (R.regen.acc >= stats.maxHP * .05) { pop(H.x, H.y - 7, '+' + Math.round(R.regen.acc), '#ffd98a'); R.regen.acc = 0; } if (R.regen.t <= 0) R.regen = null; }
};
// the weapon glows in its coating's colour; a small badge shows what is on it and for how long
const fgRgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; };
const _drawF = draw;
draw = function () {
  _drawF();
  if (!R || !G.showArena || (G.phase !== 'play' && G.phase !== 'ready')) return;
  const bf = fgBuffOn(), marks = [];
  if (bf) marks.push([bf.col, tl(bf.name), bf.T ? bf.t / bf.T : 1]);
  if (R.regen) marks.push(['#ffd98a', tl('Slow Mending'), R.regen.t / SPELLS.slowmend.dur]);
  if (R.tearT > 0) marks.push(['#fff1c8', tl('Last Tear'), R.tearT / SPELLS.lasttear.dur]);
  if (!marks.length) return;
  const c = ctx, dpr = view.dpr; c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (bf) for (const s of W.swords) { if (s.kind === 'spell' || s.kind === 'arrow') continue; const X = box.x + s.x * box.s / 100, Y = box.y + s.y * box.s / 100, k = .45 + .15 * Math.sin(G.time * 6);
    c.globalCompositeOperation = 'lighter'; c.drawImage(glowSprite(fgRgb(bf.col), k), X - 26, Y - 26, 52, 52); c.globalCompositeOperation = 'source-over'; }
  c.font = `600 10px ${SERIF}`; c.textBaseline = 'middle';
  marks.forEach(([col, name, k], i) => {
    const x = box.x + 6, y = box.y + box.s - 10 - i * 15, w = Math.min(120, c.measureText(name).width + 22);
    c.fillStyle = 'rgba(8,6,6,.62)'; c.fillRect(x - 2, y - 7, w, 14);
    c.fillStyle = col; c.save(); c.translate(x + 5, y); c.rotate(Math.PI / 4); c.fillRect(-2.6, -2.6, 5.2, 5.2); c.restore();
    c.fillStyle = '#efe4cc'; c.fillText(name, x + 13, y - .5);
    c.fillStyle = col; c.globalAlpha = .8; c.fillRect(x + 13, y + 5, (w - 17) * clamp(k, 0, 1), 1.2); c.globalAlpha = 1;
  });
  c.restore();
};

// ---------------------------------------------------------------- the old curve: souls for levels, prices, and saves
function fgInfMigrate(r) {
  if (!r || r.fgv >= 2) return r;
  r.fgv = 2;
  for (const k in r.up || {}) { const v = r.up[k] && r.up[k].inf; if (v && !FG_INF[v]) r.up[k].inf = FG_INF_OLD[v] || null; }
  const M = r.mats || {}; for (const old in FG_INF_OLD) { const n = M['g_' + old]; if (n) { M['g_' + FG_INF_OLD[old]] = (M['g_' + FG_INF_OLD[old]] || 0) + n; } delete M['g_' + old]; }
  if (r.coat && !FG_RESIN[r.coat]) r.coat = null;
  return r;
}
function fgMigrate(r) {
  if (r && r.fgv >= 1) return fgInfMigrate(r);
  if (!r || r.fgv >= 1 || !r.stats) return r;
  r.fgv = 1;
  if (!(typeof settings !== 'undefined' && settings.dev)) { // souls carried over keep their worth in levels
    const n = Math.max(1, charLevel(r.stats) - 21), old = Math.round(50 + 10 * n + .5 * n * n), k = levelCostRaw(n) / old;
    r.souls = Math.round((r.souls || 0) * k); if (r.blood && r.blood.souls) r.blood.souls = Math.round(r.blood.souls * k);
  }
  r.merch = null; r.inv.cats = r.inv.cats || [];
  if (!r.eq.cat && r.inv.spells && r.inv.spells.length) { const S = SPELLS[r.inv.spells[0]], cid = S && FG_FIRST_CAT[S.school]; if (cid) { if (!r.inv.cats.includes(cid)) r.inv.cats.push(cid); r.eq.cat = cid; } }
  return fgInfMigrate(r);
}
// v36: five attributes. Faith's points join Intelligence and Endurance's go into Vigor, so every character keeps its level.
// A mighty one (level 1 by rule) simply takes the new level-1 body of its class.
function statMigrate(r) {
  if (!r || !r.stats || (r.stats.fai == null && r.stats.end == null)) return r;
  const s = r.stats, f = s.fai == null ? 10 : s.fai, e = s.end == null ? 10 : s.end;
  delete s.fai; delete s.end;
  if (r.mighty && typeof MIGHTY_STATS !== 'undefined') { r.stats = Object.assign({}, MIGHTY_STATS[r.cls] || MIGHTY_STATS.knight); return r; }
  s.int = (s.int == null ? 10 : s.int) + f - 10; s.vig = (s.vig == null ? 10 : s.vig) + e - 10;
  let extra = 0; for (const k of STAT_KEYS) { if (s[k] == null) s[k] = 10; if (s[k] > STAT_CAP) { extra += s[k] - STAT_CAP; s[k] = STAT_CAP; } }
  for (const k of STAT_KEYS) while (extra > 0 && s[k] < STAT_CAP) { s[k]++; extra--; }
  if (s.vig < 6) s.vig = 6;
  r.statNote = true; // told once on the map
  return r;
}
{ const _loadSlotF = loadSlot; loadSlot = function (i) { return statMigrate(fgMigrate(_loadSlotF(i))); }; }
{ const _newCharF = newCharacter; newCharacter = function (cls) { const o = _newCharF(cls); o.fgv = 2; o.inv.cats = []; if (cls === 'sorcerer') { o.inv.cats.push('flame'); o.eq.cat = 'flame'; } return o; }; }
const vialHealFg = () => VIAL_HEAL + .05 * Math.min(5, (run && run.vialLv) || 0);

// ---------------------------------------------------------------- what a won fight leaves
// v36: fixed, like a boss in the old games: no rolls. Each chapter's stones (shards in 1-3, large shards in 4-6, chunks
// in 7-10), a gem at the third foe, the champion and the commander, the chapter's resin at the second foe and the
// champion. A king leaves a slab, glimmering hushstone, the next chapter's stones, its coal (chapters 2, 4, 6, 8) with a
// gem for every infusion it teaches, Bone Ash in every second chapter, and its soul. One +10 weapon needs 6 + 6 + 6
// stones and a slab; a chapter gives 10-12 of its kind, so a main weapon keeps pace and a second one can follow.
const fgGemsOpen = (w) => Object.keys(FG_INF).filter((g) => !FG_INF[g].coal || FG_COAL[FG_INF[g].coal].from < w);
const fgResinsOpen = (w) => Object.keys(FG_RESIN).filter((r) => FG_RESIN[r].from <= w);
const fgTier = (w) => (w <= 3 ? 'shard' : w <= 6 ? 'lshard' : 'chunk');
const fgResinOf = (w) => { const o = fgResinsOpen(w); return o[(w - 1) % o.length]; };
const FG_BASE_GEMS = ['heavy', 'keen', 'quality'];
function fgSlot(cfg) { const n = cfg.node != null && run.map && run.map.nodes[cfg.node]; return n && n.type === 'level' ? (n.num || n.k) : cfg.k; }
shrineSpoils = function (cfg) {
  if (run.rush) return [];
  const M = mats(), w = run.world, a = w - 1, out = [];
  const give = (k, n = 1, tag) => { if (!MATS[k] || n <= 0) return; M[k] = (M[k] || 0) + n; out.push({ html: `${fgIcon(k, 34)}<span><small>${tag || tl('MATERIAL')}</small><b>${tl(MATS[k].name)}${n > 1 ? ' ×' + n : ''}</b></span>` }); };
  const tier = fgTier(w), elem = fgGemsOpen(w).filter((g) => FG_INF[g].coal), gemA = FG_BASE_GEMS[(w + fgSlot(cfg)) % 3];
  const gemB = elem.length ? elem[(w * 3 + fgSlot(cfg)) % elem.length] : FG_BASE_GEMS[(w + 1) % 3];
  if (cfg.secret) { give(tier, 3); give('twinkle', 2); give('g_' + gemB, 1, tl('GEM')); give('ash', 1, tl('FOR THE FIREKEEPER')); return out; }
  if (cfg.k === 5) {
    give('slab', 1, tl('FROM THE KING')); give('twinkle', a >= 4 ? 2 : 1, tl('FROM THE KING')); give(fgTier(w + 1), 3);
    const coal = Object.keys(FG_COAL).find((k) => FG_COAL[k].from === a);
    if (coal && !M['c_' + coal]) { give('c_' + coal, 1, tl('THE SMITH LEARNS {0}', FG_COAL[coal].inf.map((i) => tl(FG_INF[i].name)).join(' · '))); for (const i of FG_COAL[coal].inf) give('g_' + i, 1, tl('GEM')); }
    else give('g_' + gemB, 1, tl('GEM'));
    if (a % 2 === 1) give('ash', 1, tl('FOR THE FIREKEEPER'));
    run.bsouls = run.bsouls || []; run.bsouls.push(a);
    out.push({ html: `${bsoulIcon(34)}<span><small>${tl('BOSS SOUL')}</small><b>${bsoulName(a)}</b><i>${tl('Trade it with the Old Mother, or sell it for {0} souls.', fmt(bsoulValue(a)))}</i></span>` });
    return out;
  }
  if (cfg.k === 4) { give(tier, 3); give('g_' + gemB, 1, tl('GEM')); return out; }
  if (cfg.champ) { give(tier, 2); give('g_' + gemA, 1, tl('GEM')); give('r_' + fgResinOf(w), 1, tl('RESIN')); return out; }
  const slot = fgSlot(cfg);
  if (slot === 1) give(tier, 2);
  else if (slot === 2) { give(tier, 1); give('r_' + fgResinOf(w), 2, tl('RESIN')); }
  else { give(tier, 2); give('g_' + gemA, 1, tl('GEM')); }
  return out;
};

// ---------------------------------------------------------------- the merchant's wares (souls on the old curve too)
const fgCatPrice = (id) => PRICE_R[CATS[id].r];
makeStock = function (w, j = 1) {
  const top = maxRarAt(w, j), owned = { weapon: run.inv.weapons, shield: run.inv.shields || [], spell: run.inv.spells, cat: run.inv.cats || [] };
  const rw = (r) => (r > top ? 0 : r === top ? 3 : r === top - 1 ? 4 : 1.5);
  const pool = (L, k) => Object.values(L).filter((x) => !x.mythic && !x.start && !x.boss && rw(x.r) > 0 && !owned[k].includes(x.id));
  const take = (list, n, k) => { const out = []; let src = list.slice(); for (let i = 0; i < n && src.length; i++) { const it = weighted(src, (x) => rw(x.r)); out.push({ kind: k, id: it.id, price: k === 'cat' ? fgCatPrice(it.id) : itemPrice(k, it.id), sold: false }); src = src.filter((x) => x !== it); } return out; };
  const items = take(pool(WEAPONS, 'weapon'), 2 + (w >= 4 ? 1 : 0), 'weapon').concat(take(pool(SHIELDS, 'shield'), 1, 'shield'), take(pool(CATS, 'cat'), 1, 'cat'), take(pool(SPELLS, 'spell'), 3, 'spell'));
  const mat = (id, price, left) => items.push({ kind: 'mat', id, price: Math.round(price / 10) * 10, left, sold: false });
  mat('shard', 900, 4 + Math.floor(w / 3));
  if (w >= 4) mat('lshard', 3200, 2 + Math.floor((w - 4) / 3));
  if (w >= 7) mat('chunk', 8500, 2);
  if (w >= 5) mat('twinkle', 15000, 1);
  for (const r of fgResinsOpen(w).sort(() => Math.random() - .5).slice(0, 2)) mat('r_' + r, 700 + 160 * w, 3);
  const gems = fgGemsOpen(w).filter((g) => fgInfOpen(g)); if (gems.length) mat('g_' + pick(gems), 3000 + 600 * w, 1);
  if (run.vialMax < VIAL_MAX) items.push({ kind: 'vial', id: 'vial', price: vialPrice(w), sold: false });
  return items;
};
const fgStockName = (it) => (it.kind === 'vial' ? tl('Vial Shard') : it.kind === 'mat' ? tl(MATS[it.id].name) : it.kind === 'cat' ? CATS[it.id].name : itemName(it.kind, it.id));
const fgStockRar = (it) => (it.kind === 'vial' ? 0 : it.kind === 'mat' ? MATS[it.id].r : it.kind === 'cat' ? CATS[it.id].r : itemRar(it.kind, it.id));
merchHTML = function () {
  const items = shopStock();
  const rows = items.map((it, i) => { const r = fgStockRar(it), art = it.kind === 'mat' ? fgIcon(it.id, 44) : itemArt(it.kind, it.id, 44);
    const sub = it.kind === 'vial' ? tl('+1 Heart Vial') : it.kind === 'mat' ? tl('{0} left', it.left) : it.kind === 'weapon' ? WCLASS[WEAPONS[it.id].cls].name : it.kind === 'shield' ? tl('Shield') : it.kind === 'cat' ? `${tl('Catalyst')} · ${SCHOOL[CATS[it.id].school].name}` : SCHOOL[SPELLS[it.id].school].name;
    return `<button class="mr-item ${it.sold ? 'sold' : ''}" data-a="shopitem" data-i="${i}" style="--rc:${r ? RHEX[r] : 'var(--line)'}">${art}<span><b>${fgStockName(it)}</b><small>${r ? `<i style="color:${RHEX[r]}">${RAR[r]}</i> · ` : ''}${sub}</small></span><em>${it.sold ? tl('Sold') : soulsHTML(it.price)}</em></button>`; }).join('');
  return `${npcHead('merchant')}<div class="fp-sub">${soulsHTML(run.souls)}</div><div class="mr-list">${rows || `<p class="st-note">${tl('Sold out.')}</p>`}</div><div class="grow"></div><button class="btn ghost" data-a="fireback">${tl('Back')}</button>`;
};
shopItem = function (i) {
  const it = shopStock()[i]; if (!it || it.sold) return;
  const poor = run.souls < it.price, r = fgStockRar(it);
  sheetActs = [{ fn: closeModal }, { off: poor, why: tl('Not enough souls.'), fn: () => shopBuy(i) }];
  const card = it.kind === 'mat' ? itemCard('good', it.id) : itemCard(it.kind, it.id);
  openModal(`<div class="dialog st-sheet" style="--rc:${r ? RHEX[r] : 'var(--line)'}">${card}
    <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">${tl('Close')}</button><button class="btn ${poor ? 'off' : ''}" data-a="sheet" data-i="1">${tl('Buy')} · ${fmt(it.price)}</button></div></div>`, true);
};

// ---------------------------------------------------------------- the Smith: reinforce weapons and catalysts, infuse weapons
let fgSmTab = 'up', fgInfSel = null;
function fgUpCost(key, lv) {
  const max = fgUpMax(key);
  if (max === 5) return { mat: lv >= 4 ? 'slab' : 'twinkle', n: lv >= 4 ? 1 : [1, 1, 2, 2][lv], souls: Math.round((1500 + 1500 * lv) / 10) * 10 };
  return { mat: lv >= 9 ? 'slab' : lv >= 6 ? 'chunk' : lv >= 3 ? 'lshard' : 'shard', n: lv >= 9 ? 1 : (lv % 3) + 1, souls: Math.round((400 + 420 * lv) / 10) * 10 };
}
const fgInfFee = (id) => Math.round((1200 + 400 * upLv(run, id)) / 10) * 10;
const fgSmName = (key) => (key.startsWith('cat:') ? CATS[key.slice(4)].name : itemName('weapon', key));
const fgSmArt = (key, size) => (key.startsWith('cat:') ? itemArt('cat', key.slice(4), size) : itemArt('weapon', key, size));
const fgSmRar = (key) => (key.startsWith('cat:') ? CATS[key.slice(4)].r : WEAPONS[key].r);
function fgSmPower(key, lv) { // what reinforcing changes: damage for a weapon, spell power for a catalyst
  if (!key.startsWith('cat:')) return weaponAR(key, run.stats, lv).ar;
  const id = key.slice(4), keep = run.up && run.up[key]; run.up = run.up || {}; run.up[key] = { lv };
  const v = Math.round(fgCatMul(id, run.stats) * 100); if (keep) run.up[key] = keep; else delete run.up[key]; return v;
}
smithHTML = function () {
  const M = mats(), list = run.inv.weapons.slice().sort((a, b) => (b === run.eq.weapon) - (a === run.eq.weapon)).concat((run.inv.cats || []).map(fgCatKey));
  if (!smithSel || !list.includes(smithSel)) smithSel = run.eq.weapon;
  const key = smithSel, isCat = key.startsWith('cat:'), max = fgUpMax(key), lv = Math.min(upLv(run, key), max), maxed = lv >= max;
  if (isCat && fgSmTab === 'inf') fgSmTab = 'up';
  const stones = FG_STONES.map((k) => `<span>${fgIcon(k, 26)}<b>${M[k] || 0}</b></span>`).join('');
  const rows = list.map((id) => `<button class="sm-w ${id === key ? 'on' : ''} ${id === run.eq.weapon || id === fgCatKey(run.eq.cat) ? 'eq' : ''}" data-a="smsel" data-i="${id}" style="--rc:${RHEX[fgSmRar(id)]}">${fgSmArt(id, 40)}<span><b>${fgSmName(id)}</b><small>+${Math.min(upLv(run, id), fgUpMax(id))} / +${fgUpMax(id)}${id.startsWith('cat:') ? ' · ' + tl('Catalyst') : fgInfOf(id) ? ' · ' + tl(FG_INF[fgInfOf(id)].name) : ''}</small></span></button>`).join('');
  const tabs = `<div class="st-tabs fg-smtabs"><button class="${fgSmTab === 'up' ? 'on' : ''}" data-a="fgsmtab" data-k="up">${tl('Reinforce')}</button><button class="${fgSmTab === 'inf' ? 'on' : ''} ${isCat ? 'off' : ''}" data-a="fgsmtab" data-k="inf">${tl('Infuse')}</button></div>`;
  let card = '';
  if (fgSmTab === 'up') {
    const C = fgUpCost(key, lv), cur = fgSmPower(key, lv), nxt = fgSmPower(key, Math.min(max, lv + 1)), canUp = !maxed && (M[C.mat] || 0) >= C.n && run.souls >= C.souls;
    card = `<div class="sm-top">${fgSmArt(key, 56)}<div><b>${fgSmName(key)} <em>+${lv}</em></b><small>${tl('Highest')} +${max} · ${RAR[fgSmRar(key)]}${isCat ? ' · ' + SCHOOL[CATS[key.slice(4)].school].name : ''}</small></div></div>
      ${maxed ? `<p class="st-note">${tl('This is reinforced as far as it will go.')}</p>`
        : `<div class="sm-row"><span>${isCat ? tl('Spell power') : tl('Damage')}</span><b>${cur}${isCat ? '%' : ''} → <i class="up">${nxt}${isCat ? '%' : ''}</i></b></div>
        <div class="sm-row"><span>${tl('Cost')}</span><b class="${(M[C.mat] || 0) >= C.n ? '' : 'r'}">${fgIcon(C.mat, 18)} ${C.n} ${tl(MATS[C.mat].name)}</b><b class="${run.souls >= C.souls ? '' : 'r'}">${soulsHTML(C.souls)}</b></div>`}
      <div class="row"><button class="btn ghost" data-a="fireback">${tl('Back')}</button>${maxed ? '' : `<button class="btn ${canUp ? '' : 'off'}" data-a="smup">${tl('Reinforce')} +${lv + 1}</button>`}</div>`;
  } else {
    const can = fgCanInfuse(key), cur = fgInfOf(key);
    if (!can) card = `<p class="st-note">${tl('Unique weapons cannot be infused. Only common, uncommon and rare ones take a gem.')}</p><div class="row"><button class="btn ghost" data-a="fireback">${tl('Back')}</button></div>`;
    else {
      if (fgInfSel == null || (fgInfSel !== 'none' && !FG_INF[fgInfSel])) fgInfSel = cur || 'heavy';
      const opts = ['none'].concat(Object.keys(FG_INF)).map((inf) => { const I = FG_INF[inf], open = inf === 'none' || fgInfOpen(inf), n = inf === 'none' ? 0 : fgHas('g_' + inf);
        return `<button class="fg-inf-b ${inf === fgInfSel ? 'on' : ''} ${open ? '' : 'lock'} ${inf === cur || (inf === 'none' && !cur) ? 'cur' : ''}" data-a="fginf" data-k="${inf}" style="--ic:${I ? I.col : '#8a8174'}">${inf === 'none' ? '<i class="fg-dot"></i>' : fgIcon('g_' + inf, 22)}<b>${inf === 'none' ? tl('Plain') : tl(I.name)}</b><small>${open ? (inf === 'none' ? '' : '×' + n) : '🔒'}</small></button>`; }).join('');
      const sel = fgInfSel, I = FG_INF[sel], raw = run.up && run.up[key] ? Object.assign({}, run.up[key]) : null;
      run.up = run.up || {}; run.up[key] = Object.assign({ lv: 0 }, raw || {}, { inf: sel === 'none' ? null : sel }); const prev = wEff(key), ar1 = weaponAR(key, run.stats, lv).ar;
      if (raw) run.up[key] = raw; else delete run.up[key];
      const ar0 = weaponAR(key, run.stats, lv).ar, open = sel === 'none' || fgInfOpen(sel), have = sel === 'none' || fgHas('g_' + sel) > 0, fee = fgInfFee(key), same = (sel === 'none' && !cur) || sel === cur;
      const coalTxt = I && I.coal && !open ? `<p class="ic-warn">${tl('The Smith does not know it yet. The {0} would teach him.', tl(FG_COAL[I.coal].name))}</p>` : '';
      card = `<div class="fg-inf">${opts}</div>
        <div class="sm-row"><span>${tl('Damage')}</span><b>${ar0} → <i class="${ar1 >= ar0 ? 'up' : 'r'}">${ar1}</i></b></div>
        <div class="sm-row"><span>${tl('Scaling')}</span><b>${Object.keys(prev.sc).map((k) => `${STAT_INFO[k].short} ${prev.sc[k]}`).join(' · ') || '—'}</b></div>
        ${I ? `<p class="fg-inf-d">${tl(I.desc)}</p>` : `<p class="fg-inf-d">${tl('Plain steel again: the gem is lost, the weapon keeps its reinforcement.')}</p>`}${coalTxt}
        <div class="row"><button class="btn ghost" data-a="fireback">${tl('Back')}</button><button class="btn ${!same && open && have && run.souls >= fee ? '' : 'off'}" data-a="fginfgo">${same ? tl('Infused') : sel === 'none' ? tl('Restore') : tl('Infuse')} · ${fmt(fee)}</button></div>`;
    }
  }
  return `${npcHead('smith')}${tabs}<div class="sm-mats fg-stones">${stones}</div><div class="sm-list">${rows}</div><div class="sm-card">${card}</div>`;
};
function fgSmithUp() {
  const key = smithSel, max = fgUpMax(key), lv = Math.min(upLv(run, key), max), M = mats();
  if (lv >= max) return deny(tl('This is reinforced as far as it will go.'));
  const C = fgUpCost(key, lv);
  if ((M[C.mat] || 0) < C.n) return deny(tl('You need {0} × {1}.', C.n, tl(MATS[C.mat].name)));
  if (run.souls < C.souls) return deny(tl('Not enough souls.'));
  M[C.mat] -= C.n; run.souls -= C.souls; run.up = run.up || {}; run.up[key] = Object.assign(run.up[key] || {}, { lv: lv + 1 });
  refreshStats(); saveRun(); Snd.fx('hit-hammer', .8, 1.1); setTimeout(() => Snd.fx('hit-hammer', .7, 1.25), 260); setTimeout(() => Snd.fx('hit-hammer', .6, 1.4), 520); Snd.levelup(); buzz([20, 30, 40]);
  toast(tl('{0} is now <b>+{1}</b>.', fgSmName(key), lv + 1)); renderFire();
}
function fgInfuseGo() {
  const key = smithSel, sel = fgInfSel, cur = fgInfOf(key), M = mats(), fee = fgInfFee(key);
  if (!fgCanInfuse(key)) return deny(tl('Unique weapons cannot be infused. Only common, uncommon and rare ones take a gem.'));
  if ((sel === 'none' && !cur) || sel === cur) return;
  if (sel !== 'none' && !fgInfOpen(sel)) return deny(tl('The Smith does not know it yet. The {0} would teach him.', tl(FG_COAL[FG_INF[sel].coal].name)));
  if (sel !== 'none' && !fgHas('g_' + sel)) return deny(tl('You need a {0}.', tl(MATS['g_' + sel].name)));
  if (run.souls < fee) return deny(tl('Not enough souls.'));
  if (sel !== 'none') M['g_' + sel]--; run.souls -= fee;
  run.up = run.up || {}; run.up[key] = Object.assign(run.up[key] || { lv: 0 }, { inf: sel === 'none' ? null : sel });
  refreshStats(); saveRun(); Snd.fx('hit-hammer', .7, .9); Snd.fx('dark-cast', .5, 1.3); Snd.levelup(); buzz([20, 40, 60]);
  toast(sel === 'none' ? tl('{0} is plain steel again.', FG_RAW[key].name) : tl('<b>{0}</b> is forged.', fgInfName(key, sel))); renderFire();
}

// ---------------------------------------------------------------- the Firekeeper takes Bone Ash: stronger vials
const _keeperHTMLF = keeperHTML;
keeperHTML = function () {
  const h = _keeperHTMLF(); if (run.mighty) return h;
  const n = fgHas('ash'), lv = run.vialLv || 0, full = lv >= 5, block = `<div class="fg-ash">${fgIcon('ash', 30)}<span><b>${tl('Heart Vials heal {0}%', Math.round(vialHealFg() * 100))}</b><small>${full ? tl('The vials can grow no stronger.') : tl('Bone Ash offered: {0} / 5', lv)}</small></span><button class="btn sm ${n && !full ? '' : 'off'}" data-a="fgash">${tl('Offer')} · ${n}</button></div>`;
  const i = h.lastIndexOf('<div class="row">'); return i > 0 ? h.slice(0, i) + block + h.slice(i) : h + block;
};
function fgAsh() {
  if (!fgHas('ash')) return deny(tl('You carry no Bone Ash. Kings and horrors leave it behind.'));
  if ((run.vialLv || 0) >= 5) return deny(tl('The vials can grow no stronger.'));
  run.mats.ash--; run.vialLv = (run.vialLv || 0) + 1; saveRun(); Snd.kindle(); Snd.levelup(); buzz([20, 40, 60]);
  const gl = $('#fireov .bf-vid'); if (gl) { gl.classList.remove('flare'); void gl.offsetWidth; gl.classList.add('flare'); }
  toast(tl('The fire takes the ash. Every Heart Vial now heals <b>{0}%</b>.', Math.round(vialHealFg() * 100))); renderFire();
}

// ---------------------------------------------------------------- inventory: catalysts with the spells, and a page of goods
const _giveItemF = giveItem;
giveItem = function (kind, id) { if (kind === 'cat') { run.inv.cats = run.inv.cats || []; if (!run.inv.cats.includes(id)) run.inv.cats.push(id); return; } return _giveItemF(kind, id); };
const _itemArtF = itemArt;
itemArt = function (kind, id, size = 64) {
  if (kind === 'cat') return `<canvas class="it-art fgc" data-fg="cat:${id}" style="width:${size}px;height:${size}px"></canvas>`;
  if (kind === 'good' || (kind === 'mat' && !FG_STONES.includes(id))) return fgIcon(id, size);
  if (kind === 'spell' && FG_SPELLS.includes(id)) return `<canvas class="it-art fgc" data-fg="sp:${id}" style="width:${size}px;height:${size}px"></canvas>`;
  return _itemArtF(kind, id, size);
};
const _itemStateF = itemState;
itemState = function (kind, key) {
  if (kind === 'cat') { const own = (run.inv.cats || []).includes(key), on = run.eq.cat === key; return { own, on, tag: on ? tl('Equipped') : '' }; }
  if (kind === 'good') { const n = fgHas(key); return { own: n > 0, on: false, tag: '×' + n }; }
  return _itemStateF(kind, key);
};
const _itemNameF = itemName;
itemName = function (kind, key) { if (kind === 'cat') return CATS[key].name; if (kind === 'good') return tl(MATS[key].name); if (kind === 'weapon' && run && fgInfOf(key)) return fgInfName(key, fgInfOf(key)); return _itemNameF(kind, key); };
const _itemRarF = itemRar;
itemRar = function (kind, key) { if (kind === 'cat') return CATS[key].r; if (kind === 'good') return MATS[key].r || 0; return _itemRarF(kind, key); };
const _itemCardF = itemCard;
itemCard = function (kind, key, o = {}) {
  const row = (k, v) => `<div class="ic-row"><span>${k}</span><b>${v}</b></div>`;
  if (kind === 'cat') {
    const C = CATS[key], s = run ? run.stats : BASE_STATS, lv = run ? upLv(run, fgCatKey(key)) : 0, lack = Object.keys(C.req || {}).filter((k) => s[k] < C.req[k]), col = RHEX[C.r];
    const req = Object.keys(C.req || {}).map((k) => `<span class="${s[k] < C.req[k] ? 'r' : ''}">${STAT_INFO[k].short} ${C.req[k]}</span>`).join(' ') || '—';
    return `${o.got ? `<div class="st-new" style="color:${col}">${tl('NEW {0}', tl('CATALYST'))}</div>` : ''}<div class="st-art">${itemArt('cat', key, 84)}</div><h2 class="riso ic-name">${o.unknown ? '???' : C.name + (lv ? ' +' + lv : '')}</h2>
      <div class="ic-type">${tl('Catalyst')} · ${SCHOOL[C.school].name} · <span style="color:${col}">${RAR[C.r]}</span>${o.tag ? ` · <span class="${o.on ? 'g' : ''}">${o.tag}</span>` : ''}</div>
      <div class="ic-table">${row(tl('Spell power'), Math.round(fgCatMul(key, s) * 100) + '%')}${row(tl('Casts'), `${SCHOOL[C.school].name}`)}${row(tl('Scaling'), Object.keys(C.sc).map((k) => `${STAT_INFO[k].short} ${C.sc[k]}`).join(' · '))}${row(tl('Requires'), req)}${row(tl('Reinforce'), `+${lv} / +${C.r >= 4 ? 5 : 10}`)}</div>
      ${lack.length ? `<p class="ic-warn">${tl('Too weak to wield it properly: its spells come out weaker.')}</p>` : ''}<p class="ic-lore">${C.lore}</p><p class="ic-note">${tl('Spells of its school are cast through it at full power. Spells of other schools, or with no catalyst, come out at 70%.')}</p>`;
  }
  if (kind === 'good') {
    const Mt = MATS[key], col = RHEX[Mt.r] || 'var(--gold)';
    return `<div class="st-art">${fgIcon(key, 84)}</div><h2 class="riso ic-name">${tl(Mt.name)}</h2><div class="ic-type">${Mt.gem ? tl('Gem') : Mt.coal ? tl('Coal') : Mt.resin ? tl('Resin') : tl('Material')}${Mt.r ? ` · <span style="color:${col}">${RAR[Mt.r]}</span>` : ''}</div>
      <div class="ic-table">${row(tl('You have'), fgHas(key))}</div><p class="ic-lore">${tl(Mt.desc)}</p>`;
  }
  if (kind === 'weapon' && run && fgInfOf(key) && fgCanInfuse(key)) {
    const raw = WEAPONS[key]; WEAPONS[key] = wEff(key);
    try { return _itemCardF(kind, key, o).replace('</div>', `</div><div class="fg-inf-tag" style="--ic:${FG_INF[fgInfOf(key)].col}">${tl('{0} infusion', tl(FG_INF[fgInfOf(key)].name))}</div>`); } finally { WEAPONS[key] = raw; }
  }
  return _itemCardF(kind, key, o);
};
const _storageItemF = storageItem;
storageItem = function (kind, key) {
  if (kind !== 'cat' && kind !== 'good') return _storageItemF(kind, key);
  const i = itemState(kind, key), r = itemRar(kind, key), acts = [{ label: tl('Close'), cls: 'ghost', fn: closeModal }];
  if (kind === 'cat' && i.own) acts.push({ label: i.on ? tl('Unequip') : tl('Equip'), cls: i.on ? 'ghost' : '', fn: () => { setEquipped('cat', key, !i.on); closeModal(); renderFire(); } });
  sheetActs = acts;
  if (prepInvOn && prepCfg) sheetActs = sheetActs.map((a) => Object.assign({}, a, { fn: () => { a.fn(); prepInv(); } }));
  openModal(`<div class="dialog st-sheet" style="--rc:${r ? RHEX[r] : 'var(--line)'}">${itemCard(kind, key, { unknown: !i.own, tag: i.tag, on: i.on })}
    <div class="row">${acts.map((a, n) => `<button class="btn ${a.cls || ''}" data-a="sheet" data-i="${n}">${a.label}</button>`).join('')}</div></div>`, true);
};
const _setEquippedF = setEquipped;
setEquipped = function (kind, key, on) { if (kind === 'cat') { run.eq.cat = on ? key : null; refreshStats(); saveRun(); return; } return _setEquippedF(kind, key, on); };
const fgGoods = () => Object.keys(MATS).filter((k) => fgHas(k) > 0).sort((a, b) => (FG_STONES.includes(b) - FG_STONES.includes(a)) || (MATS[b].r - MATS[a].r));
inventoryHTML = function () {
  const tabs = [['weapons', tl('Weapons')], ['shields', tl('Shields')], ['spells', tl('Spells')], ['goods', tl('Items')], ['techs', tl('Techniques')], ['skins', tl('Souls')]];
  const cell = (kind, key) => { const i = itemState(kind, key), r = itemRar(kind, key);
    return `<button class="st-item ${i.on ? 'on' : ''} ${i.own ? '' : 'locked'}" data-a="sitem" data-k="${kind}" data-i="${key}" style="--rc:${r ? RHEX[r] : 'var(--line)'}">${itemArt(kind, key, 52)}${kind === 'weapon' && i.own && weaponAR(key, run.stats).lacking.length ? '<i class="lackx" title="">✕</i>' : ''}<b>${i.own ? itemName(kind, key) : '???'}</b>${i.tag ? `<small>${i.tag}</small>` : ''}${r ? '<i class="rdot"></i>' : ''}</button>`; };
  let body = '', note = '';
  if (invTab === 'trails') invTab = 'weapons';
  if (invTab === 'weapons') body = run.inv.weapons.map((id) => cell('weapon', id)).join('');
  else if (invTab === 'shields') body = (run.inv.shields || []).map((id) => cell('shield', id)).join('');
  else if (invTab === 'spells') { body = (run.inv.cats || []).map((id) => cell('cat', id)).join('') + run.inv.spells.map((id) => cell('spell', id)).join(''); note = tl('{0} of {1} spell slots attuned', run.eq.spells.length, stats.slots) + (run.eq.cat ? ' · ' + CATS[run.eq.cat].name : ' · ' + tl('no catalyst')); }
  else if (invTab === 'goods') { body = fgGoods().map((k) => cell('good', k)).join(''); note = tl('Materials, gems, coals and resins'); }
  else if (invTab === 'techs') body = Object.keys(TECHS).map((id) => cell('tech', id)).join('');
  else { const L = SKINS; body = Object.keys(L).map((id) => cell('skins', id)).join(''); note = tl('{0} of {1} found', unlocks.skins.length, Object.keys(L).length); }
  return `<div class="fp-head"><h2 class="riso">${tl('Inventory')}</h2>${soulsHTML(run.souls)}</div>
    <div class="st-tabs">${tabs.map(([k, l]) => `<button class="${k === invTab ? 'on' : ''}" data-a="stab" data-k="${k}">${l}</button>`).join('')}</div>
    ${note ? `<p class="st-note">${note}</p>` : ''}
    <div class="st-grid ${invTab === 'techs' ? 'wide' : ''}">${body || `<p class="st-note">${tl('Nothing here yet.')}</p>`}</div>
    <div class="grow"></div><button class="btn ghost" data-a="fireback">${tl('Back')}</button>`;
};
prepInv = function () {
  prepInvOn = true; refreshStats();
  const tabs = [['weapons', tl('Weapons')], ['shields', tl('Shields')], ['spells', tl('Spells')]];
  const cell = (kind, key) => { const i = itemState(kind, key), r = itemRar(kind, key);
    return `<button class="st-item ${i.on ? 'on' : ''}" data-a="sitem" data-k="${kind}" data-i="${key}" style="--rc:${r ? RHEX[r] : 'var(--line)'}">${itemArt(kind, key, 52)}${kind === 'weapon' && weaponAR(key, run.stats).lacking.length ? '<i class="lackx">✕</i>' : ''}<b>${itemName(kind, key)}</b>${i.tag ? `<small>${i.tag}</small>` : ''}</button>`; };
  const list = prepTab === 'weapons' ? run.inv.weapons.map((id) => cell('weapon', id)) : prepTab === 'shields' ? (run.inv.shields || []).map((id) => cell('shield', id)) : (run.inv.cats || []).map((id) => cell('cat', id)).concat(run.inv.spells.map((id) => cell('spell', id)));
  const note = prepTab === 'spells' ? `<p class="st-note">${tl('{0} of {1} spell slots attuned', run.eq.spells.length, stats.slots)}</p>` : '';
  openModal(`<div class="dialog prep-inv"><h2 class="riso">${tl('Inventory{0}', '')}</h2>
    <div class="st-tabs">${tabs.map(([k, l]) => `<button class="${k === prepTab ? 'on' : ''}" data-a="preptab" data-k="${k}">${l}</button>`).join('')}</div>${note}
    <div class="st-grid">${list.join('') || `<p class="st-note">${tl('Nothing here yet.')}</p>`}</div>
    <button class="btn" data-a="prepinvback">${tl('Back')}</button></div>`, true);
};

// ---------------------------------------------------------------- the fight card: what it fears, and a resin for the blade
const _renderPrepF = renderPrep;
renderPrep = function () {
  _renderPrepF();
  const d = modal.querySelector('.dialog.prep'); if (!d || !run || run.rush) return;
  const b = BOSSES[prepCfg.boss], E = fgElOf(b), met = run.met && run.met[prepCfg.boss];
  const el = met ? `<div class="fg-el"><span>${tl('Weak to')} <b style="color:${FG_EL_COL[E.weak]}">${tl(FG_EL[E.weak])}</b></span><span>${tl('Resists')} <b style="color:${FG_EL_COL[E.res]}">${tl(FG_EL[E.res])}</b></span></div>`
    : `<div class="fg-el dim">${tl('You will learn what it fears once you have faced it.')}</div>`;
  const id = run.coat, n = id ? fgHas('r_' + id) : 0, any = Object.keys(FG_RESIN).some((r) => fgHas('r_' + r) > 0);
  const coat = `<button class="btn ghost fg-coat ${any || id ? '' : 'off'}" data-a="fgcoat">${id && n ? `${fgIcon('r_' + id, 22)}<span>${tl(FG_RESIN[id].name)} <small>×${n}</small></span>` : `<span>${tl('Coat your weapon')}</span>`}</button>`;
  const you = d.querySelector('.pr-you'); if (you) you.insertAdjacentHTML('afterend', coat); // v39: no line under the health bar
};
function fgCoatSheet() {
  const own = Object.keys(FG_RESIN).filter((r) => fgHas('r_' + r) > 0);
  if (!own.length && !run.coat) return deny(tl('You carry no resin. Merchants sell it, and foes leave it behind.'));
  const rows = own.map((r) => `<button class="mr-item ${run.coat === r ? 'on' : ''}" data-a="fgcoatpick" data-k="${r}" style="--rc:${FG_RESIN[r].col}">${fgIcon('r_' + r, 40)}<span><b>${tl(FG_RESIN[r].name)} <small>×${fgHas('r_' + r)}</small></b><small>${tl(MATS['r_' + r].desc)}</small></span></button>`).join('');
  openModal(`<div class="dialog st-sheet"><h2 class="riso">${tl('Coat your weapon')}</h2><p class="st-note">${tl('One resin is used up as the fight begins. It stays on the blade for the whole fight.')}</p>
    <div class="mr-list">${rows}</div><div class="row"><button class="btn ghost" data-a="fgcoatpick" data-k="">${tl('No resin')}</button></div></div>`, true);
}
const _prepInfoF = prepInfo;
prepInfo = function () {
  _prepInfoF();
  const t = modal.querySelector('.dialog.info-sheet .ic-table'); if (!t || !run || !prepCfg) return;
  const E = fgElOf(BOSSES[prepCfg.boss]), met = run.met && run.met[prepCfg.boss];
  t.insertAdjacentHTML('beforeend', `<div class="ic-row"><span>${tl('Weak to')}</span><b style="color:${met ? FG_EL_COL[E.weak] : ''}">${met ? tl(FG_EL[E.weak]) : '?'}</b></div><div class="ic-row"><span>${tl('Resists')}</span><b style="color:${met ? FG_EL_COL[E.res] : ''}">${met ? tl(FG_EL[E.res]) : '?'}</b></div>`);
};

// ---------------------------------------------------------------- dev mode: every new thing too
{ const _unlockAllF = unlockAll; unlockAll = function (...a) {
  const li = run && !run.rush ? run.slot : lastSlot(), sv = run && !run.rush ? run : li != null ? loadSlot(li) : null;
  if (sv && sv.inv) { sv.inv.cats = Object.keys(CATS); sv.mats = sv.mats || {}; for (const k in MATS) sv.mats[k] = Math.max(sv.mats[k] || 0, FG_STONES.includes(k) || k.startsWith('g_') || k.startsWith('r_') ? 20 : 3); if (sv !== run) store.set(slotKey(li), sv); }
  return _unlockAllF.apply(this, a);
}; }

// ---------------------------------------------------------------- the icons: drawn on canvas, painted as they appear
function fgIcon(k, size = 44) { return FG_STONES.includes(k) ? matIcon(k, size) : `<canvas class="it-art fgc" data-fg="${k}" style="width:${size}px;height:${size}px"></canvas>`; }
function fgPoly(c, pts) { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); }
// the Smith speaks of the new craft
KEEPERS.smith.lines = ['Steel remembers the hand that tempers it. Show me what you carry.', 'Shards for the first steps, chunks for the late ones, a slab for the last. That is the whole craft.', 'Bring me a gem and I will change what a blade is. Bring me a king’s coal and I will learn new ways.'];
if (typeof LANG !== 'undefined' && LANG === 'de') Object.assign(DE, { 'Shards for the first steps, chunks for the late ones, a slab for the last. That is the whole craft.': 'Splitter für die ersten Stufen, Brocken für die späten, eine Platte für die letzte. Das ist das ganze Handwerk.',
  'Bring me a gem and I will change what a blade is. Bring me a king’s coal and I will learn new ways.': 'Bring mir einen Edelstein, und ich ändere, was eine Klinge ist. Bring mir die Kohle eines Königs, und ich lerne neue Wege.' });
function fgDraw(c, key, S) {
  const u = S / 21, ink = 'rgba(8,5,4,.92)';
  if (key.startsWith('sp:')) { drawSpell(c, key.slice(3), S / 2, S / 2, S * .44, .6); return; }
  c.save(); c.translate(S / 2, S / 2); c.scale(u, u); c.lineJoin = 'round'; c.lineCap = 'round';
  const glow = (col, r, a) => { const g = c.createRadialGradient(0, 0, 1, 0, 0, r); g.addColorStop(0, col + Math.round(a * 255).toString(16).padStart(2, '0')); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(-12, -12, 24, 24); };
  if (key.startsWith('g_')) { // a cut gem: a bright table, crown facets, a deep pavilion and one sparkle
    const col = FG_INF[key.slice(2)].col; glow(col, 11, .35);
    fgPoly(c, [[-6.5, -2.4], [-3.6, -6.2], [3.6, -6.2], [6.5, -2.4], [0, 8]]); c.fillStyle = shade(col, -.3); c.fill();
    const f = (pts, a) => { fgPoly(c, pts); c.fillStyle = shade(col, a); c.fill(); };
    f([[-6.5, -2.4], [-2.3, -2.4], [0, 8]], -.05); f([[-2.3, -2.4], [2.3, -2.4], [0, 8]], .18); f([[2.3, -2.4], [6.5, -2.4], [0, 8]], -.42);
    f([[-3.6, -6.2], [3.6, -6.2], [2.3, -2.4], [-2.3, -2.4]], .5); f([[-6.5, -2.4], [-3.6, -6.2], [-2.3, -2.4]], .22); f([[6.5, -2.4], [3.6, -6.2], [2.3, -2.4]], -.2);
    fgPoly(c, [[-6.5, -2.4], [-3.6, -6.2], [3.6, -6.2], [6.5, -2.4], [0, 8]]); c.strokeStyle = ink; c.lineWidth = .45; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .2; c.beginPath(); c.moveTo(-6.5, -2.4); c.lineTo(6.5, -2.4); c.stroke();
    c.fillStyle = '#fff'; c.save(); c.translate(-2.2, -4.4); c.beginPath(); c.moveTo(0, -1.8); c.lineTo(.35, -.35); c.lineTo(1.8, 0); c.lineTo(.35, .35); c.lineTo(0, 1.8); c.lineTo(-.35, .35); c.lineTo(-1.8, 0); c.lineTo(-.35, -.35); c.closePath(); c.fill(); c.restore();
  } else if (key.startsWith('c_')) { // a lump of coal with a king's fire still alive in its cracks
    const col = FG_COAL[key.slice(2)].col; glow(col, 11, .3);
    const pts = [[-7, 1], [-5.6, -4], [-1.6, -6.4], [3.4, -5.6], [7, -1.6], [6, 4], [1.6, 6.6], [-4, 5.8]];
    fgPoly(c, pts); const g = c.createLinearGradient(-6, -6, 6, 6); g.addColorStop(0, '#4a4038'); g.addColorStop(.5, '#221c18'); g.addColorStop(1, '#0c0806'); c.fillStyle = g; c.fill(); c.strokeStyle = ink; c.lineWidth = .45; c.stroke();
    c.save(); fgPoly(c, pts); c.clip(); c.shadowColor = col; c.shadowBlur = 3; c.strokeStyle = col; c.lineWidth = .55;
    c.beginPath(); c.moveTo(-5, -1); c.lineTo(-1.6, .4); c.lineTo(.6, -2.6); c.lineTo(3.4, -1.4); c.moveTo(-1.6, .4); c.lineTo(-.4, 3.6); c.lineTo(2.6, 4.2); c.moveTo(.6, -2.6); c.lineTo(1.4, -5.4); c.stroke();
    c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(-2.4, -3.6, 2.6, 1.2, -.5, 0, TAU); c.fill(); c.restore();
    c.fillStyle = col; for (const [x, y, r] of [[4.6, -7.4, .45], [6.4, -5.8, .3], [-3, -7.6, .35]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  } else if (key.startsWith('r_')) { // a clay jar of resin, sealed with a cork, a drip running down
    const col = FG_RESIN[key.slice(2)].col; glow(col, 11, .22);
    const jar = () => { c.beginPath(); c.moveTo(-2.4, -6); c.lineTo(2.4, -6); c.quadraticCurveTo(2.6, -4.2, 4.6, -2.6); c.quadraticCurveTo(7, -.4, 6.2, 3.4); c.quadraticCurveTo(5.2, 7.4, 0, 7.6); c.quadraticCurveTo(-5.2, 7.4, -6.2, 3.4); c.quadraticCurveTo(-7, -.4, -4.6, -2.6); c.quadraticCurveTo(-2.6, -4.2, -2.4, -6); c.closePath(); };
    jar(); const g = c.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, '#5a3e28'); g.addColorStop(.4, '#9a7450'); g.addColorStop(1, '#3a2618'); c.fillStyle = g; c.fill(); c.strokeStyle = ink; c.lineWidth = .45; c.stroke();
    c.save(); jar(); c.clip(); c.fillStyle = col; c.globalAlpha = .9; c.beginPath(); c.moveTo(-7, 1.2); c.quadraticCurveTo(0, 3, 7, 1.2); c.lineTo(7, 9); c.lineTo(-7, 9); c.closePath(); c.fill(); c.globalAlpha = 1;
    c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(-3, -1, 1.2, 3.2, .3, 0, TAU); c.fill(); c.restore();
    c.fillStyle = col; c.beginPath(); c.moveTo(2.2, -5.6); c.quadraticCurveTo(3.4, -3.4, 3, -1.2); c.arc(2.6, -1.2, .45, 0, Math.PI); c.quadraticCurveTo(2.4, -3.4, 1.6, -5.6); c.closePath(); c.fill();
    c.fillStyle = '#b08858'; c.fillRect(-2.2, -8, 4.4, 2.4); c.strokeStyle = ink; c.lineWidth = .35; c.strokeRect(-2.2, -8, 4.4, 2.4);
    c.strokeStyle = '#d8c8a0'; c.lineWidth = .4; c.beginPath(); c.moveTo(-2.6, -5.4); c.lineTo(2.6, -5.4); c.stroke();
  } else if (key === 'ash') { // a cloth pouch, tied, grey ash spilling out of it
    glow('#ffd9a0', 11, .2);
    const sack = () => { c.beginPath(); c.moveTo(-2, -4.6); c.quadraticCurveTo(-7.4, -1, -6, 4.6); c.quadraticCurveTo(-4.4, 7.6, 0, 7.6); c.quadraticCurveTo(4.4, 7.6, 6, 4.6); c.quadraticCurveTo(7.4, -1, 2, -4.6); c.closePath(); };
    sack(); const g = c.createLinearGradient(-6, -4, 6, 7); g.addColorStop(0, '#cdbd9e'); g.addColorStop(1, '#6a5c48'); c.fillStyle = g; c.fill(); c.strokeStyle = ink; c.lineWidth = .45; c.stroke();
    c.fillStyle = '#bfae90'; c.beginPath(); c.moveTo(-2, -4.6); c.lineTo(-3.4, -7.4); c.lineTo(0, -6.2); c.lineTo(3.4, -7.4); c.lineTo(2, -4.6); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#6a3a1c'; c.lineWidth = .6; c.beginPath(); c.moveTo(-2.4, -4.8); c.lineTo(2.4, -4.8); c.stroke();
    c.fillStyle = 'rgba(200,196,190,.9)'; for (const [x, y, r] of [[5.6, 7.6, .9], [7, 7.2, .6], [6.4, 8.4, .5], [8.2, 8, .4], [4.6, 8.6, .4]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(40,30,20,.35)'; c.lineWidth = .25; c.beginPath(); c.moveTo(-3.4, 0); c.quadraticCurveTo(-2, 3, -3, 6); c.moveTo(2.4, -1); c.quadraticCurveTo(3.4, 2.6, 2.6, 6.4); c.stroke();
  } else if (key.startsWith('cat:')) fgCat(c, CATS[key.slice(4)]);
  c.restore();
}
function fgCat(c, C) { // catalysts, units of 24, the item pointing up
  const ink = 'rgba(8,5,4,.92)', col = SCHOOL[C.school].col, hi = C.r >= 5, mid = C.r >= 3;
  const glow = (x, y, r, a) => { const g = c.createRadialGradient(x, y, .3, x, y, r); g.addColorStop(0, `rgba(${fgRgb(col)},${a})`); g.addColorStop(1, `rgba(${fgRgb(col)},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  if (C.school === 'sorc') { // a staff, diagonal: a wooden shaft, bands, and a stone at the head
    c.rotate(.62);
    const sg = c.createLinearGradient(-.8, 0, .8, 0); sg.addColorStop(0, hi ? '#2a2430' : '#6a4a30'); sg.addColorStop(.5, hi ? '#5a4e66' : '#9a7450'); sg.addColorStop(1, hi ? '#141018' : '#3a2618');
    c.fillStyle = sg; c.fillRect(-.75, -6, 1.5, 17.5); c.strokeStyle = ink; c.lineWidth = .35; c.strokeRect(-.75, -6, 1.5, 17.5);
    c.fillStyle = mid ? '#c8c0b0' : '#8a7a60'; for (const y of [-5.2, 2, 9]) { c.fillRect(-1, y, 2, .7); c.strokeRect(-1, y, 2, .7); }
    glow(0, -8.6, 7, .55);
    if (hi) { c.fillStyle = '#05030a'; c.beginPath(); c.arc(0, -8.6, 2.6, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = .5; c.stroke(); c.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { const a = i * 1.3; c.beginPath(); c.arc(Math.cos(a) * 1.4, -8.6 + Math.sin(a) * 1.4, .18, 0, TAU); c.fill(); } }
    else { fgPoly(c, [[0, -12.4], [1.9, -8.6], [0, -5.6], [-1.9, -8.6]]); const cg = c.createLinearGradient(-2, -12, 2, -6); cg.addColorStop(0, '#f4fbff'); cg.addColorStop(.5, mid ? '#9fd2f0' : '#c8d8e8'); cg.addColorStop(1, '#4a6a8a'); c.fillStyle = cg; c.fill(); c.strokeStyle = ink; c.lineWidth = .35; c.stroke(); }
    c.strokeStyle = mid ? '#d8d0c0' : '#8a7a60'; c.lineWidth = .4; c.beginPath(); c.moveTo(-1.6, -6.4); c.quadraticCurveTo(-2.6, -9, -1.2, -11); c.moveTo(1.6, -6.4); c.quadraticCurveTo(2.6, -9, 1.2, -11); c.stroke();
  } else if (C.school === 'mir') { // a talisman: a round charm on a cord, the sun cut into it
    c.strokeStyle = '#6a5038'; c.lineWidth = .5; c.beginPath(); c.moveTo(-3.6, -11); c.quadraticCurveTo(0, -6, 3.6, -11); c.stroke();
    glow(0, 1, 9, .4);
    const mg = c.createRadialGradient(-2, -1.6, .6, 0, 1, 7); mg.addColorStop(0, hi ? '#fff4d0' : mid ? '#e0d8c8' : '#b8b4a8'); mg.addColorStop(1, hi ? '#9a7020' : mid ? '#6a6458' : '#4a4640');
    c.fillStyle = mg; c.beginPath(); c.arc(0, 1, 6.6, 0, TAU); c.fill(); c.strokeStyle = ink; c.lineWidth = .45; c.stroke();
    c.strokeStyle = hi ? '#5a3a08' : '#2a2620'; c.lineWidth = .45; c.beginPath(); c.arc(0, 1, 2, 0, TAU); c.stroke();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 2.8, 1 + Math.sin(a) * 2.8); c.lineTo(Math.cos(a) * (i % 2 ? 4.2 : 5.2), 1 + Math.sin(a) * (i % 2 ? 4.2 : 5.2)); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-2.6, -2.2, 1.8, .8, -.6, 0, TAU); c.fill();
    c.fillStyle = '#8a7a60'; c.fillRect(-.9, -6.6, 1.8, 1.4);
  } else if (C.school === 'pyro') { // an open palm with a fire kept in it
    const sk = c.createLinearGradient(-5, 0, 5, 8); sk.addColorStop(0, '#c89a78'); sk.addColorStop(1, '#6a4430');
    c.fillStyle = sk; c.beginPath(); c.moveTo(-5.2, 3.4); c.quadraticCurveTo(-6.4, -.4, -4.6, -1.2); c.lineTo(-3.4, 1.6); c.lineTo(-3, -1.8); c.quadraticCurveTo(-2, -2.6, -1.4, -1.6); c.lineTo(-1.2, 1); c.lineTo(-.6, -2.2); c.quadraticCurveTo(.4, -3, 1, -2); c.lineTo(1, 1); c.lineTo(1.8, -1.6); c.quadraticCurveTo(2.8, -2.2, 3.2, -1.2); c.lineTo(3, 1.6); c.lineTo(4.8, -.2); c.quadraticCurveTo(6, .2, 5.2, 1.8); c.quadraticCurveTo(4, 5, 3.6, 8.6); c.lineTo(-3.6, 8.6); c.quadraticCurveTo(-4.4, 6, -5.2, 3.4); c.closePath(); c.fill(); c.strokeStyle = ink; c.lineWidth = .4; c.stroke();
    c.fillStyle = '#3a2618'; c.fillRect(-4, 8.4, 8, 2.6); c.strokeRect(-4, 8.4, 8, 2.6);
    glow(0, -4, 9, .6);
    const fl = (s, a) => { c.fillStyle = a; c.beginPath(); c.moveTo(0, 1 * s); c.bezierCurveTo(-4 * s, .4 * s, -3 * s, -5 * s, -.6 * s, -7.4 * s); c.quadraticCurveTo(-.4 * s, -4.6 * s, .6 * s, -4.4 * s); c.quadraticCurveTo(.6 * s, -7 * s, 1.8 * s, -9.2 * s); c.bezierCurveTo(4 * s, -5 * s, 4.2 * s, .2 * s, 0, 1 * s); c.closePath(); c.fill(); };
    c.save(); c.translate(0, -1); fl(1, hi || mid ? '#ff5a1a' : '#e8602a'); fl(.66, '#ffb050'); fl(.36, '#fff0c0'); c.restore();
  } else { // a bell for hexes, on a short iron handle
    c.fillStyle = '#2a2224'; c.fillRect(-.8, -11, 1.6, 5); c.strokeStyle = ink; c.lineWidth = .35; c.strokeRect(-.8, -11, 1.6, 5);
    glow(0, 2, 9, .45);
    const bg = c.createLinearGradient(-6, 0, 6, 0); bg.addColorStop(0, '#2a1820'); bg.addColorStop(.45, hi ? '#b87aa0' : '#7a5a60'); bg.addColorStop(1, '#1a0c12');
    c.fillStyle = bg; c.beginPath(); c.moveTo(-2.4, -6); c.quadraticCurveTo(-3.4, -4.6, -3.8, -.6); c.quadraticCurveTo(-4.2, 3.4, -6.2, 5); c.lineTo(6.2, 5); c.quadraticCurveTo(4.2, 3.4, 3.8, -.6); c.quadraticCurveTo(3.4, -4.6, 2.4, -6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = hi ? '#e0b0d0' : '#a08088'; c.fillRect(-6.2, 4.6, 12.4, .9);
    c.strokeStyle = col; c.lineWidth = .35; c.beginPath(); c.ellipse(0, -.4, 2.4, 1.2, 0, 0, TAU); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(0, -.4, .6, 0, TAU); c.fill();
    c.fillStyle = '#120a0e'; c.beginPath(); c.arc(.6, 6.6, 1.1, 0, TAU); c.fill();
  }
}
function fgPaintAll(root) { if (!root || !root.querySelectorAll) return; root.querySelectorAll('canvas[data-fg]').forEach((cv) => { if (cv.dataset.done) return; cv.dataset.done = 1; paintItem(cv, (c, S) => fgDraw(c, cv.dataset.fg, S)); }); }
new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches && n.matches('canvas[data-fg]')) fgPaintAll(n.parentNode); else fgPaintAll(n); } }).observe(document.body, { childList: true, subtree: true });

// ---------------------------------------------------------------- the look of the new pieces
{ const st = document.createElement('style'); st.textContent = `
.it-art.mat.lshard i{filter:sepia(.55) saturate(1.7) hue-rotate(-18deg) brightness(1.18) drop-shadow(0 0 3px rgba(255,150,90,.35)) drop-shadow(0 2px 3px rgba(0,0,0,.8));transform:scale(1.14)}
.it-art.mat.chunk i{filter:sepia(.4) hue-rotate(170deg) saturate(1.5) brightness(.95) contrast(1.4) drop-shadow(0 0 5px rgba(140,190,255,.55)) drop-shadow(0 2px 3px rgba(0,0,0,.8));transform:scale(1.26)}
.it-art.mat.twinkle i{background-image:url(art/ui/stone-exotic.webp);background-size:400% auto;filter:hue-rotate(170deg) saturate(1.25) brightness(1.15) drop-shadow(0 0 7px rgba(150,210,255,.75)) drop-shadow(0 2px 3px rgba(0,0,0,.8))}
canvas.fgc{display:block;flex-shrink:0;background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important}
.sm-row .it-art.fgc,.sm-row canvas.fgc{display:inline-block;vertical-align:middle;margin:-4px 2px 0 0}
.fg-smtabs{margin:2px 0 0}.fg-smtabs button.off{opacity:.35}
.fg-stones{display:flex;justify-content:space-around;gap:4px}.fg-stones span{display:flex;align-items:center;gap:3px}.fg-stones b{font:600 13px var(--serif);color:var(--text)}
.fg-inf{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:2px 0 6px}
.fg-inf-b{display:flex;flex-direction:column;align-items:center;gap:1px;padding:4px 1px 3px;border:1px solid var(--line);border-radius:6px;background:rgba(0,0,0,.25);min-width:0}
.fg-inf-b b{font:600 9px var(--serif);letter-spacing:.04em;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.fg-inf-b small{font-size:9px;color:var(--dim);line-height:1}
.fg-inf-b.on{border-color:var(--ic);box-shadow:0 0 0 1px var(--ic) inset,0 0 10px rgba(0,0,0,.4)}
.fg-inf-b.cur::after{content:'';position:absolute;width:5px;height:5px;border-radius:50%;background:var(--ic);margin:-3px 0 0 26px}
.fg-inf-b.lock{opacity:.42}.fg-inf-b{position:relative}
.fg-dot{display:block;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#8a8174,#2e2924)}
.fg-inf-d{margin:4px 0;font-size:12px;line-height:1.35;color:var(--dim)}
.fg-inf-tag{margin:-2px auto 4px;text-align:center;font:600 10px var(--serif);letter-spacing:.14em;text-transform:uppercase;color:var(--ic)}
.fg-ash{display:flex;align-items:center;gap:10px;margin:6px 0;padding:7px 9px;border:1px solid var(--line);border-radius:8px;background:rgba(0,0,0,.28)}
.fg-ash span{flex:1;display:flex;flex-direction:column}.fg-ash b{font:600 12px var(--serif);color:var(--text)}.fg-ash small{font-size:11px;color:var(--dim)}
.fg-el{display:flex;justify-content:center;gap:14px;margin:2px 0 6px;font-size:12px;color:var(--dim)}.fg-el.dim{font-style:italic;font-size:11px}
.fg-coat{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:0 0 8px;min-height:38px}.fg-coat span{font:600 12px var(--serif)}.fg-coat small{color:var(--dim)}
.mr-item.on{box-shadow:0 0 0 1px var(--rc) inset}
`; document.head.appendChild(st); }

Object.assign(A, {
  smup: fgSmithUp, fgsmtab: (el) => { if (el.classList.contains('off')) return deny(tl('Catalysts cannot be infused.')); fgSmTab = el.dataset.k; fgInfSel = null; Snd.select(); renderFire(); },
  fginf: (el) => { fgInfSel = el.dataset.k; Snd.select(); renderFire(); }, fginfgo: fgInfuseGo, fgash: fgAsh,
  fgcoat: () => { Snd.fx('open', .5); fgCoatSheet(); }, fgcoatpick: (el) => { run.coat = el.dataset.k || null; saveRun(); Snd.select(); renderPrep(); },
});

// ---------------------------------------------------------------- German
if (typeof LANG !== 'undefined' && LANG === 'de') {
  const nm = { shard: ['Schweigestein-Splitter', 'Ein Splitter des grauen Steins, den die alten Steinmetze wortlos schlugen. Der Schmied verstärkt damit eine Waffe von +0 bis +3.'],
    lshard: ['Großer Schweigestein-Splitter', 'Eine Faust voll Schweigestein. Der Schmied verstärkt damit eine Waffe von +3 bis +6.'],
    chunk: ['Schweigestein-Brocken', 'Dichter Schweigestein aus der Tiefe der Steinbrüche. Der Schmied verstärkt damit eine Waffe von +6 bis +9.'],
    slab: ['Schweigestein-Platte', 'Eine ganze Platte, warm und leise summend. Nur Könige besaßen sie. Sie bringt jede Waffe über ihre letzte Stufe: auf +10, oder auf +5 bei einzigartigen Waffen.'],
    twinkle: ['Schimmernder Schweigestein', 'Schweigestein mit einem Licht darin. Einzigartige Waffen, die epischen und legendären und ihre Katalysatoren, werden damit bis +4 verstärkt.'],
    ash: ['Pilgerknochenasche', 'Die Asche eines Pilgers, der das Heilige Wasser zu spät erreichte. Der Feuerhüterin geopfert, heilt jede Herzphiole mehr.'] };
  for (const k in nm) Object.assign(MATS[k], { name: nm[k][0], desc: nm[k][1] });
  const inf = { heavy: ['Schwer', 'Alles Gewicht: STÄ-Skalierung steigt um zwei Stufen, GES zählt nicht mehr.'], keen: ['Scharf', 'Geschliffen für flinke Hände: GES-Skalierung steigt um zwei Stufen, STÄ zählt nicht mehr.'],
    quality: ['Qualität', 'Ausgewogen: STÄ- und GES-Skalierung steigen je um eine Stufe.'], magic: ['Magie', 'Ihre Treffer sind magisch, und sie skaliert mit INT (A). STÄ und GES zählen nicht mehr.'],
    cold: ['Kälte', 'Alle 5 Treffer erstarrt der Feind. STÄ und GES zählen eine Stufe weniger; INT zählt ein wenig.'], fire: ['Feuer', 'Jeder Treffer verbrennt den Feind. STÄ zählt eine Stufe mehr; GES zählt nicht mehr.'],
    lightning: ['Blitz', 'Jeder Treffer ruft einen Blitz (20% mehr Schaden). GES zählt eine Stufe mehr; STÄ zählt nicht mehr.'], sacred: ['Heilig', 'Ihre Treffer sind heilig und heilen dich um 2% deiner LP. Skaliert mit INT (B); STÄ und GES zählen eine Stufe weniger.'],
    blood: ['Blut', 'Alle 5 Treffer blutet der Feind 7% seiner Lebenskraft. GES zählt eine Stufe mehr, STÄ eine weniger.'], poison: ['Gift', 'Alle 3 Treffer wird der Feind vergiftet und verliert 20 s lang Lebenskraft. STÄ und GES zählen eine Stufe weniger.'] };
  for (const k in inf) { FG_INF[k].name = inf[k][0]; FG_INF[k].desc = inf[k][1]; Object.assign(MATS['g_' + k], { name: 'Edelstein: ' + inf[k][0], desc: 'Der Schmied setzt ihn in eine Waffe: ' + inf[k][1] }); }
  const coal = { verdigris: 'Glanzsteinkohle', tallow: 'Rotglutkohle', beacon: 'Geweihte Kohle', lacquer: 'Schwarze Kohle' };
  for (const k in coal) { FG_COAL[k].name = coal[k]; Object.assign(MATS['c_' + k], { name: coal[k], desc: 'Die Glut eines Königs, noch lebendig. Der Schmied nimmt sie und lernt ' + (FG_COAL[k].inf.length > 1 ? 'zwei Veredelungen: ' : 'eine Veredelung: ') + FG_COAL[k].inf.map((i) => FG_INF[i].name).join(' und ') + '.' }); }
  const res = { pyre: ['Scheiterharz', 'verbrennt jeder Treffer den Feind und macht 12% mehr Schaden'], storm: ['Sturmharz', 'ruft jeder Treffer einen Blitz und macht 15% mehr Schaden'], rime: ['Raureiföl', 'erstarrt der Feind alle 5 Treffer'],
    blood: ['Blutwurzpaste', 'blutet der Feind alle 6 Treffer 6% seiner Lebenskraft'], wax: ['Weihwachs', 'heilt dich jeder Treffer um 2% deiner LP'], pitch: ['Abgrundpech', 'macht jeder Treffer 20% mehr Schaden'] };
  for (const k in res) { FG_RESIN[k].name = res[k][0]; Object.assign(MATS['r_' + k], { name: res[k][0], desc: 'Bestreiche deine Waffe damit vor einem Kampf (auf der Kampfkarte). Den ganzen Kampf über ' + res[k][1] + '.' }); }
  const cat = { rod: ['Lehrlingsstab', 'Graues Eschenholz mit einem bleichen Stein an der Spitze. Jeder Zauberer von Kenem begann mit einem.'], charm: ['Pilgeramulett', 'Ein Zinnamulett an einer Schnur, glattgerieben von betenden Daumen. Die Gebete waren stumm. Das Amulett hörte sie trotzdem.'],
    flame: ['Scheiterflamme', 'Ein kleines Feuer, in der bloßen Handfläche am Leben gehalten. Es verbrennt die Hand nicht, die es hält.'], gravebell: ['Grabglocke', 'Bei Begräbnissen geläutet, damit die Toten wissen, dass sie liegen bleiben sollen. Flüche antworten ihr.'],
    glassstaff: ['Hohlglasstab', 'Aus dem Glas des Wehrs geblasen. Die Zauberei darin hallt, bevor sie ihn verlässt.'], reliquary: ['Versunkenes Reliquiar', 'Aus der ertrunkenen Kapelle gezogen. Darin klappert der Fingerknochen eines Heiligen.'],
    emberheart: ['Glutherzflamme', 'Eine Kohle aus dem Aschenmittag, in der Hand geborgen. Sie schlägt wie ein Herz.'], starless: ['Sternloser Stab', 'Der Stab des Wächterkönigs. Sein Stein ist das Loch, wo einst ein Stern war.'],
    sunspire: ['Sonnenturm-Talisman', 'Von der Spitze des Abteiturms geschnitten, wo das letzte wahre Gebet laut gesprochen wurde.'], requiemchime: ['Requiemglocke', 'Sie läutete einmal für jeden König von Kenem. Sie wartet darauf, wieder zu läuten.'] };
  for (const k in cat) Object.assign(CATS[k], { name: cat[k][0], lore: cat[k][1] });
  const sp = { lucentedge: ['Leuchtende Klinge', 'Bleiches Licht läuft über deine Waffe: 25 s lang machen ihre Treffer 30% mehr Schaden, mehr mit Intelligenz.'], pyreedge: ['Flammenklinge', 'Feuer läuft über deine Waffe: 25 s lang verbrennt jeder Treffer den Feind und macht 20% mehr Schaden.'],
    slowmend: ['Langsame Heilung', 'Stellt über 12 s 30% deiner LP wieder her, mehr mit Intelligenz.'], stormedge: ['Sturmklinge', 'Blitze haften an deiner Waffe: 25 s lang macht jeder Treffer 28% mehr Schaden und knistert.'],
    gloomedge: ['Düsterklinge', 'Das Dunkel beißt durch deine Waffe: 18 s lang macht jeder Treffer 55% mehr Schaden. Kostet 5% deiner LP.'], lasttear: ['Letzte Träne', '25 s lang lässt dich ein tödlicher Schlag stattdessen mit 1 LP am Leben. Einmal.'] };
  for (const k in sp) Object.assign(SPELLS[k], { name: sp[k][0], desc: sp[k][1] });
  Object.assign(FG_EL, { fire: 'Feuer', bolt: 'Blitz', frost: 'Frost', magic: 'Magie', holy: 'Heilig', dark: 'Abgrund', bleed: 'Blutung', poison: 'Gift' });
  Object.assign(DE, {
    'weapon +{0}% for {1} s': 'Waffe +{0}% für {1} s', 'heals {0}% over {1} s': 'heilt {0}% über {1} s', 'survive one deadly blow ({0} s)': 'überlebt einen tödlichen Schlag ({0} s)',
    'EDGE': 'KLINGE', 'MENDING': 'HEILUNG', 'LAST TEAR': 'LETZTE TRÄNE', 'The edge fades': 'Die Klinge verblasst', 'WEAK': 'SCHWACH', 'RESISTED': 'WIDERSTEHT',
    'Slow Mending': 'Langsame Heilung', 'Last Tear': 'Letzte Träne', 'GEM': 'EDELSTEIN', 'RESIN': 'HARZ', 'FROM THE KING': 'VOM KÖNIG', 'THE SMITH LEARNS {0}': 'DER SCHMIED LERNT {0}', 'FOR THE FIREKEEPER': 'FÜR DIE FEUERHÜTERIN',
    'Catalyst': 'Katalysator', 'CATALYST': 'KATALYSATOR', 'Reinforce': 'Verstärken', 'Infuse': 'Veredeln', 'Infused': 'Veredelt', 'Restore': 'Zurücksetzen', 'Plain': 'Schlicht', 'Spell power': 'Zaubermacht',
    'This is reinforced as far as it will go.': 'Weiter lässt es sich nicht verstärken.', 'You need {0} × {1}.': 'Du brauchst {0} × {1}.', 'You need a {0}.': 'Du brauchst: {0}.',
    'Unique weapons cannot be infused. Only common, uncommon and rare ones take a gem.': 'Einzigartige Waffen lassen sich nicht veredeln. Nur gewöhnliche, ungewöhnliche und seltene nehmen einen Edelstein.',
    'The Smith does not know it yet. The {0} would teach him.': 'Der Schmied kennt sie noch nicht. Die {0} würde sie ihn lehren.',
    'Plain steel again: the gem is lost, the weapon keeps its reinforcement.': 'Wieder schlichter Stahl: Der Edelstein ist verloren, die Verstärkung bleibt.',
    '{0} is plain steel again.': '{0} ist wieder schlichter Stahl.', '<b>{0}</b> is forged.': '<b>{0}</b> ist geschmiedet.', 'Catalysts cannot be infused.': 'Katalysatoren lassen sich nicht veredeln.',
    'Heart Vials heal {0}%': 'Herzphiolen heilen {0}%', 'The vials can grow no stronger.': 'Stärker können die Phiolen nicht werden.', 'Bone Ash offered: {0} / 5': 'Geopferte Knochenasche: {0} / 5', 'Offer': 'Opfern',
    'You carry no Bone Ash. Kings and horrors leave it behind.': 'Du trägst keine Knochenasche. Könige und Schrecken lassen sie zurück.',
    'The fire takes the ash. Every Heart Vial now heals <b>{0}%</b>.': 'Das Feuer nimmt die Asche. Jede Herzphiole heilt jetzt <b>{0}%</b>.',
    'Items': 'Gegenstände', 'Materials, gems, coals and resins': 'Materialien, Edelsteine, Kohlen und Harze', 'no catalyst': 'kein Katalysator', 'Equip': 'Ausrüsten', 'Unequip': 'Ablegen',
    'Casts': 'Wirkt', 'Too weak to wield it properly: its spells come out weaker.': 'Zu schwach, um ihn richtig zu führen: Seine Zauber kommen schwächer heraus.',
    'Spells of its school are cast through it at full power. Spells of other schools, or with no catalyst, come out at 70%.': 'Zauber seiner Schule wirken durch ihn mit voller Macht. Zauber anderer Schulen, oder ohne Katalysator, nur mit 70%.',
    'Gem': 'Edelstein', 'Coal': 'Kohle', 'Resin': 'Harz', 'Material': 'Material', '{0} infusion': 'Veredelung: {0}',
    'Weak to': 'Schwach gegen', 'Resists': 'Widersteht', 'You will learn what it fears once you have faced it.': 'Was es fürchtet, erfährst du, sobald du ihm begegnet bist.',
    'Coat your weapon': 'Waffe bestreichen', 'No resin': 'Kein Harz', 'You carry no resin. Merchants sell it, and foes leave it behind.': 'Du trägst kein Harz. Händler verkaufen es, und Feinde lassen es zurück.',
    'One resin is used up as the fight begins. It stays on the blade for the whole fight.': 'Ein Harz wird zu Beginn des Kampfes verbraucht. Es bleibt den ganzen Kampf über auf der Klinge.',
    'Fire': 'Feuer', 'Lightning': 'Blitz', 'Frost': 'Frost', 'Radiance': 'Strahlen', 'Holy': 'Heilig', 'Magic': 'Magie', 'Poison': 'Gift', 'Abyss': 'Abgrund', 'Bleed': 'Blutung', 'Rot': 'Fäulnis',
  });
}
