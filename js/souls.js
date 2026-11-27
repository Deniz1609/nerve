'use strict';
// =====================================================================
// HEART SOULS - the character: stats and levelling, weapons, spells, merchants,
// how bosses scale per chapter, and how every item is drawn
// =====================================================================

// ---------------------------------------------------------------- stats and levelling
const STAT_KEYS = ['vig', 'mnd', 'end', 'str', 'dex', 'int', 'fai'];
const STAT_INFO = {
  vig: { name: 'Vigor', short: 'VIG', desc: 'Raises your maximum HP.' },
  mnd: { name: 'Mind', short: 'MND', desc: 'Raises FP for spells, and opens more spell slots at 14, 22 and 32.' },
  end: { name: 'Endurance', short: 'END', desc: 'Your weapon returns to the arena sooner, and you stay safe longer after a hit.' },
  str: { name: 'Strength', short: 'STR', desc: 'Damage of heavy weapons. Axes, hammers and greatswords need it.' },
  dex: { name: 'Dexterity', short: 'DEX', desc: 'Damage of nimble weapons. Daggers, katanas and estocs need it.' },
  int: { name: 'Intelligence', short: 'INT', desc: 'Power of sorceries, and half the power of pyromancies and hexes.' },
  fai: { name: 'Faith', short: 'FAI', desc: 'Power of miracles, and half the power of pyromancies and hexes.' },
};
const BASE_STATS = { vig: 10, mnd: 8, end: 9, str: 11, dex: 11, int: 8, fai: 8 };
const STAT_CAP = 70;
const charLevel = (s) => 1 + STAT_KEYS.reduce((a, k) => a + s[k] - BASE_STATS[k], 0);
// souls to go from level L to L+1
const levelCost = (L) => Math.round(50 + 10 * L + .5 * L * L);
function hpFor(v) {
  if (v <= 25) return Math.round(300 + (v - 10) * 30);
  if (v <= 40) return Math.round(750 + (v - 25) * 20);
  if (v <= 60) return Math.round(1050 + (v - 40) * 7);
  return Math.round(1190 + (v - 60) * 2);
}
const fpFor = (m) => Math.round(m <= 30 ? 50 + (m - 8) * 6 : 182 + (m - 30) * 3);
const slotsFor = (m) => 1 + (m >= 14) + (m >= 22) + (m >= 32);
// how much a stat adds through scaling: soft caps at 20 and 40, like the old games
function scaleF(s) {
  if (s < 10) return Math.max(0, s - 5) * .02;
  if (s <= 20) return .1 + (s - 10) * .04;
  if (s <= 40) return .5 + (s - 20) * .02;
  if (s <= 60) return .9 + (s - 40) * .0075;
  return 1.05 + (s - 60) * .002;
}
const LETTER = { S: 1.8, A: 1.4, B: 1.1, C: .8, D: .5, E: .25 };
const endInterval = (e) => 1 / (1 + .012 * (e - 9));           // weapon spawn interval multiplier
const endIframes = (e) => Math.min(1.8, 1.1 + (e - 9) * .015);  // seconds of safety after a hit
const VIAL_HEAL = .45, VIAL_START = 3, VIAL_MAX = 7;

// ---------------------------------------------------------------- weapons
// speed: how long until the weapon is back in the arena (1 = a straight sword). Slow weapons hit harder.
const WCLASS = {
  dagger: { name: 'Dagger', speed: .62 }, straight: { name: 'Straight Sword', speed: 1 }, curved: { name: 'Curved Sword', speed: .86 },
  katana: { name: 'Katana', speed: .92 }, thrust: { name: 'Thrusting Sword', speed: .8 }, spear: { name: 'Spear', speed: 1.05 },
  axe: { name: 'Axe', speed: 1.15 }, hammer: { name: 'Hammer', speed: 1.3 }, great: { name: 'Greatsword', speed: 1.45 },
  ghammer: { name: 'Great Hammer', speed: 1.7 },
};
const TIER_BASE = [0, 60, 78, 100, 125, 155, 190];
const WFX = {
  bleed: { name: 'Bleed', col: '#c0182a', desc: (n) => `Every <b>${n}</b> hits the foe <b class="r">bleeds</b>, losing 6% of its health at once.` },
  frost: { name: 'Frost', col: '#9fd2f0', desc: (n) => `Every <b>${n}</b> hits the foe <b class="c">freezes</b> for 6 s: it attacks at half speed and loses 4% of its health.` },
  fire: { name: 'Fire', col: '#ff7a2a', desc: () => 'Every hit sets the foe <b class="o">burning</b> for 3 s, a quarter of the hit again.' },
  bolt: { name: 'Lightning', col: '#ffe27a', desc: () => 'Every hit calls <b class="g">lightning</b>: 20% extra damage.' },
  holy: { name: 'Radiance', col: '#ffd98a', desc: () => 'Every hit <b class="g">heals you</b> for 2% of your HP.' },
  poison: { name: 'Rot', col: '#8a9a3a', desc: (n) => `Every <b>${n}</b> hits the foe <b>rots</b> for 20 s, losing 0.5% of its health each second.` },
  dark: { name: 'Abyss', col: '#ff2e63', desc: () => 'Every hit also scales with <b>Intelligence and Faith</b>.' },
};
const ITEM_LOOK = {
  steel: { blade: '#c9cdd2', edge: '#f2f4f6', metal: '#7d6b52', grip: '#3b2a1f' },
  rust: { blade: '#8b6a52', edge: '#b99073', metal: '#5a4a3a', grip: '#33261c' },
  dark: { blade: '#3c3644', edge: '#8a7f99', metal: '#2a2430', grip: '#1c161f' },
  gold: { blade: '#d8c79a', edge: '#fff1c4', metal: '#c8a25a', grip: '#4a2a1a' },
  frost: { blade: '#cfe6f2', edge: '#ffffff', metal: '#6f8aa0', grip: '#2a3440' },
  blood: { blade: '#b9b3b0', edge: '#ffffff', metal: '#6a1a22', grip: '#2a0e12' },
  ember: { blade: '#6a5248', edge: '#ffb070', metal: '#5a3020', grip: '#2a1a12' },
  glass: { blade: '#a8d8d0', edge: '#e8fff8', metal: '#4a7a70', grip: '#203430' },
};
const WEAPONS = {
  // common
  shortsword: { name: 'Rusted Shortsword', cls: 'straight', r: 1, sc: { str: 'D', dex: 'D' }, req: { str: 8, dex: 8 }, look: 'rust', lore: 'Pulled from your own grave. It remembers how to cut.' },
  gravedagger: { name: 'Gravedigger\'s Knife', cls: 'dagger', r: 1, sc: { dex: 'C' }, req: { dex: 9 }, look: 'steel', lore: 'Used to cut the shrouds of the dead. Quick and quiet.' },
  hatchet: { name: 'Wayfarer\'s Hatchet', cls: 'axe', r: 1, sc: { str: 'C' }, req: { str: 11 }, look: 'steel', lore: 'Firewood or bone, it does not care.' },
  pilgrimspear: { name: 'Pilgrim\'s Spear', cls: 'spear', r: 1, sc: { str: 'D', dex: 'D' }, req: { str: 10, dex: 10 }, look: 'steel', lore: 'Carried by those who walked to the Sacred Water and never came back.' },
  militia: { name: 'Militia Greatblade', cls: 'great', r: 1, sc: { str: 'C' }, req: { str: 15 }, look: 'rust', lore: 'Too heavy for the farmers who were handed it.' },
  // uncommon
  longsword: { name: 'Vigil Longsword', cls: 'straight', r: 2, sc: { str: 'C', dex: 'C' }, req: { str: 12, dex: 12 }, look: 'steel', lore: 'Standard issue of the old kingdom guard. Balanced and honest.' },
  sickle: { name: 'Reaver\'s Sickle', cls: 'curved', r: 2, sc: { dex: 'C' }, req: { dex: 13 }, fx: 'bleed', fxN: 5, look: 'blood', lore: 'A harvest blade for a harvest of a different kind.' },
  tallow: { name: 'Tallow Rapier', cls: 'thrust', r: 2, sc: { dex: 'B' }, req: { str: 8, dex: 14 }, look: 'steel', lore: 'Its guard is crusted with candle wax from the chapel.' },
  mace: { name: 'Watchman\'s Mace', cls: 'hammer', r: 2, sc: { str: 'B' }, req: { str: 14 }, look: 'dark', lore: 'Night watch of the pass. Never once off duty.' },
  cinderaxe: { name: 'Cinder Hatchet', cls: 'axe', r: 2, sc: { str: 'C' }, req: { str: 13 }, fx: 'fire', look: 'ember', lore: 'Its head never quite stops smouldering.' },
  // rare
  hollowkatana: { name: 'Hollowsteel Katana', cls: 'katana', r: 3, sc: { dex: 'B' }, req: { str: 10, dex: 16 }, fx: 'bleed', fxN: 4, look: 'blood', lore: 'Forged from the armour of a knight who forgot his name.' },
  halberd: { name: 'Ashwood Halberd', cls: 'spear', r: 3, sc: { str: 'C', dex: 'C' }, req: { str: 16, dex: 13 }, look: 'steel', lore: 'Its shaft was cut from the last ash tree of the pass.' },
  frostestoc: { name: 'Rimebound Estoc', cls: 'thrust', r: 3, sc: { dex: 'B' }, req: { str: 10, dex: 18 }, fx: 'frost', fxN: 5, look: 'frost', lore: 'Found in the ice of the vigil, still pointing at something.' },
  penitent: { name: 'Penitent\'s Greatsword', cls: 'great', r: 3, sc: { str: 'B' }, req: { str: 20 }, look: 'dark', lore: 'Carried up the chapel stairs on bleeding knees.' },
  censer: { name: 'Censer Mace', cls: 'hammer', r: 3, sc: { str: 'D', fai: 'C' }, req: { str: 14, fai: 14 }, fx: 'holy', look: 'gold', lore: 'It swings incense and judgement in equal measure.' },
  // epic
  wolfglass: { name: 'Wolfglass Blade', cls: 'straight', r: 4, sc: { str: 'C', dex: 'B' }, req: { str: 14, dex: 20 }, fx: 'frost', fxN: 5, look: 'glass', lore: 'Cut from the windows of the vigil, where the wolf king kept watch.' },
  stormspear: { name: 'Stormcaller Spear', cls: 'spear', r: 4, sc: { dex: 'C', fai: 'C' }, req: { dex: 16, fai: 18 }, fx: 'bolt', look: 'gold', lore: 'Thunder nests in its tip and hatches on every thrust.' },
  crimson: { name: 'Crimson Reaver', cls: 'curved', r: 4, sc: { dex: 'A' }, req: { dex: 24 }, fx: 'bleed', fxN: 4, look: 'blood', lore: 'It is never clean, no matter how often it is wiped.' },
  greataxe: { name: 'Drowned King\'s Greataxe', cls: 'axe', r: 4, sc: { str: 'A' }, req: { str: 26 }, look: 'dark', lore: 'Pulled from the reef below the beacon. Barnacles still cling to it.' },
  lanternscythe: { name: 'Lantern Reaper', cls: 'curved', r: 4, sc: { dex: 'C', int: 'C' }, req: { dex: 15, int: 18 }, fx: 'fire', look: 'ember', lore: 'A gatekeeper\'s blade with a lamp burning inside the steel.' },
  // legendary
  oathsworn: { name: 'Oathsworn Greatsword', cls: 'great', r: 5, sc: { str: 'A', fai: 'D' }, req: { str: 30, fai: 16 }, fx: 'holy', look: 'gold', lore: 'The shepherd king\'s blade, from before he broke his first oath.' },
  duskwater: { name: 'Duskwater Katana', cls: 'katana', r: 5, sc: { dex: 'A', int: 'C' }, req: { dex: 28, int: 18 }, fx: 'bleed', fxN: 4, look: 'dark', lore: 'Tempered in soured water. The blade weeps a little when drawn.' },
  starfall: { name: 'Starfall Estoc', cls: 'thrust', r: 5, sc: { dex: 'S' }, req: { str: 12, dex: 34 }, fx: 'bolt', look: 'frost', lore: 'The watcher king counted every star. One of them he kept.' },
  hollowhammer: { name: 'Hollow King\'s Hammer', cls: 'ghammer', r: 5, sc: { str: 'S' }, req: { str: 38 }, fx: 'frost', fxN: 4, look: 'dark', lore: 'It cracked a throne in two. The king was still sitting on it.' },
  bindery: { name: 'Bindery Greatblade', cls: 'great', r: 5, sc: { str: 'C', int: 'B' }, req: { str: 20, int: 26 }, fx: 'poison', fxN: 3, look: 'glass', lore: 'Every law of Kenem is etched along its flat, in letters too small to read.' },
  // mythic: the Boss Rush prize
  abyss: { name: 'Abyss Sword', cls: 'straight', r: 6, sc: { str: 'A', dex: 'A' }, req: { str: 18, dex: 18 }, fx: 'dark', look: 'dark', mythic: true, lore: 'A blade forged in the dark under Kenem, from every king it has ever felled.' },
};
for (const id in WEAPONS) { const W = WEAPONS[id]; W.id = id; W.base = Math.round(TIER_BASE[W.r] * Math.pow(WCLASS[W.cls].speed, .9)); }
const START_WEAPON = 'shortsword';
function weaponAR(id, s) {
  const W = WEAPONS[id] || WEAPONS[START_WEAPON];
  let k = 1;
  for (const st in W.sc) k += LETTER[W.sc[st]] * scaleF(s[st]);
  if (W.fx === 'dark') k += .5 * scaleF((s.int + s.fai) / 2);
  const lacking = Object.keys(W.req || {}).filter((st) => s[st] < W.req[st]);
  let ar = W.base * k * (W.fx === 'bolt' ? 1.2 : 1);
  if (lacking.length) ar *= .55;
  return { ar: Math.round(ar), lacking };
}
const scaleTxt = (sc) => Object.keys(sc).map((k) => `${STAT_INFO[k].short} ${sc[k]}`).join(' · ');
const reqTxt = (req, s) => Object.keys(req || {}).map((k) => `<span class="${s && s[k] < req[k] ? 'lack' : ''}">${STAT_INFO[k].short} ${req[k]}</span>`).join(' ') || 'none';

// ---------------------------------------------------------------- spells
// They appear in the arena as a sigil when ready; touch it to cast. FP is full at the start of every fight.
const SCHOOL = {
  sorc: { name: 'Sorcery', col: '#7fa8ff', stat: (s) => s.int },
  mir: { name: 'Miracle', col: '#ffd98a', stat: (s) => s.fai },
  pyro: { name: 'Pyromancy', col: '#ff7a2a', stat: (s) => (s.int + s.fai) / 2 },
  hex: { name: 'Hex', col: '#c04a7a', stat: (s) => (s.int + s.fai) / 2 },
};
const SPELLS = {
  paleshard: { name: 'Pale Shard', school: 'sorc', r: 1, fp: 12, cd: 7, req: { int: 10 }, kind: 'dmg', pow: 60, desc: 'Hurls a shard of pale light at the foe.' },
  embertoss: { name: 'Ember Toss', school: 'pyro', r: 1, fp: 12, cd: 8, req: { int: 9, fai: 9 }, kind: 'dmg', pow: 42, burn: 4, desc: 'Throws a handful of embers. The foe burns for 4 s after.' },
  mending: { name: 'Mending Prayer', school: 'mir', r: 1, fp: 20, cd: 12, req: { fai: 10 }, kind: 'heal', pow: .3, desc: 'Restores 30% of your HP, more with Faith.' },
  heavyshard: { name: 'Heavy Pale Shard', school: 'sorc', r: 2, fp: 18, cd: 8, req: { int: 14 }, kind: 'dmg', pow: 95, desc: 'A thicker shard that hits much harder.' },
  ward: { name: 'Warding Sigil', school: 'mir', r: 2, fp: 18, cd: 14, req: { fai: 12 }, kind: 'shield', pow: 1, desc: 'A sigil around your heart blocks the next hit.' },
  wrathspear: { name: 'Wrath Spear', school: 'mir', r: 2, fp: 18, cd: 8, req: { fai: 14 }, kind: 'dmg', pow: 88, bolt: true, desc: 'A spear of lightning from above.' },
  ashveil: { name: 'Ash Veil', school: 'pyro', r: 2, fp: 16, cd: 12, req: { int: 11, fai: 11 }, kind: 'clear', pow: 22, desc: 'A burst of ash around your heart burns away every nearby shot.' },
  crystallance: { name: 'Crystal Lance', school: 'sorc', r: 3, fp: 26, cd: 9, req: { int: 20 }, kind: 'dmg', pow: 150, desc: 'A long lance of crystal, slow to form and hard to stop.' },
  stillness: { name: 'Stillness', school: 'mir', r: 3, fp: 25, cd: 16, req: { fai: 18 }, kind: 'slow', pow: 5, desc: 'Everything in the arena moves at half speed for 5 s.' },
  cinderstorm: { name: 'Cinder Storm', school: 'pyro', r: 3, fp: 28, cd: 12, req: { int: 15, fai: 15 }, kind: 'dmg', pow: 70, burn: 10, desc: 'A storm of cinders. The foe burns hard for 10 s.' },
  gravecall: { name: 'Gravecall', school: 'hex', r: 3, fp: 20, cd: 10, req: { int: 16, fai: 16 }, kind: 'dmg', pow: 220, cost: .1, desc: 'The dead answer, and they hit hard. Costs 10% of your HP.' },
  starvolley: { name: 'Starfall Volley', school: 'sorc', r: 4, fp: 34, cd: 10, req: { int: 26 }, kind: 'dmg', pow: 48, n: 5, desc: 'Five falling stars, one after another.' },
  purge: { name: 'Purging Light', school: 'mir', r: 4, fp: 35, cd: 18, req: { fai: 25 }, kind: 'purge', pow: 120, desc: 'Burns away every shot in the arena and scorches the foe.' },
  pyrebloom: { name: 'Pyre Bloom', school: 'pyro', r: 4, fp: 30, cd: 16, req: { int: 20, fai: 20 }, kind: 'bloom', pow: 6, desc: 'A ring of fire circles your heart for 6 s, burning every shot that comes close.' },
  comet: { name: 'Abyssal Comet', school: 'sorc', r: 5, fp: 45, cd: 12, req: { int: 34 }, kind: 'dmg', pow: 380, desc: 'Calls down a comet from the dark between the stars.' },
  sunsplitter: { name: 'Sunsplitter', school: 'mir', r: 5, fp: 45, cd: 18, req: { fai: 32 }, kind: 'dmg', pow: 280, bolt: true, stun: 3, desc: 'A pillar of lightning. The foe is stunned and cannot attack for 3 s.' },
  requiem: { name: 'Hollow Requiem', school: 'hex', r: 5, fp: 40, cd: 20, req: { int: 26, fai: 26 }, kind: 'empower', pow: 5, desc: 'Your next 5 weapon hits deal double damage.' },
};
for (const id in SPELLS) SPELLS[id].id = id;
function spellPower(id, s) { const S = SPELLS[id]; return 1 + 1.4 * scaleF(SCHOOL[S.school].stat(s)); }
const spellLacks = (id, s) => Object.keys(SPELLS[id].req || {}).filter((k) => s[k] < SPELLS[id].req[k]);
function spellEffectTxt(id, s) {
  const S = SPELLS[id], p = spellPower(id, s);
  if (S.kind === 'dmg') return `${Math.round(S.pow * p * (S.n || 1))} damage${S.n ? ` (${S.n} hits)` : ''}${S.burn ? ` + burn ${S.burn} s` : ''}${S.stun ? `, stun ${S.stun} s` : ''}`;
  if (S.kind === 'heal') return `heals ${Math.round(Math.min(.8, S.pow * p) * 100)}% HP`;
  if (S.kind === 'purge') return `clears the arena + ${Math.round(S.pow * p)} damage`;
  return '';
}

// ---------------------------------------------------------------- prices, merchants
const PRICE_R = [0, 300, 900, 2500, 6000, 12000, 0];
const itemPrice = (kind, id) => kind === 'weapon' ? Math.round(PRICE_R[WEAPONS[id].r] * 1.15 / 10) * 10 : PRICE_R[SPELLS[id].r];
const vialPrice = (w) => 500 + w * 350;
const maxRarAt = (w, j = 1) => j > 1 ? 5 : w <= 2 ? 2 : w <= 4 ? 3 : w <= 8 ? 4 : 5;
// one merchant per chapter, always in the middle of the road
const MERCHANTS = [
  { name: 'Odran the Hollow Peddler', line: 'Souls for wares, wares for souls. That is the only law left, friend.' },
  { name: 'Marrow Sister Ilka', line: 'The jungle grows glass now. I sell what it has not swallowed yet.' },
  { name: 'Quill, Keeper of Lenses', line: 'I trade in things the Watcher looked at too long. Mind your eyes.' },
  { name: 'Brother Cask', line: 'Candles, prayers, the odd blade. The moths may not have them.' },
  { name: 'Hessa Goldtooth', line: 'Coin is worthless down here. Souls, though... souls I can spend.' },
  { name: 'Drowned Merchant Vell', line: 'Everything here washed ashore. Some of it is still wet.' },
  { name: 'Ashur\'s Last Servant', line: 'My king stole the sun. I only stole a few of his things.' },
  { name: 'Tuner Ebb', line: 'Every note here is flat. My prices, sadly, are not.' },
  { name: 'Lantern-Widow Sae', line: 'My husband kept the gates. Now I keep what was behind them.' },
  { name: 'Grandmother Rook', line: 'The storm hatched these. I only collected them.' },
  { name: 'Deserter Halm', line: 'I left the king\'s army with everything I could carry. Buy some of it.' },
  { name: 'Silk-Bound Tally', line: 'The queen took the silk. She left me these.' },
  { name: 'Furrier Oskel', line: 'The wolf king hunts by sound. Buy quietly.' },
  { name: 'The Unbound Archivist', line: 'Last shop before the end, Risen. Spend it all. Where you go, souls are useless.' },
];
function makeStock(w, j = 1) {
  const top = maxRarAt(w, j), have = (k, id) => run.inv[k === 'weapon' ? 'weapons' : 'spells'].includes(id);
  const rw = (r) => (r > top ? 0 : r === top ? 3 : r === top - 1 ? 4 : 1.5);
  const pool = (L, k) => Object.values(L).filter((x) => !x.mythic && rw(x.r) > 0 && !have(k, x.id));
  const take = (list, n, k) => { const out = []; let src = list.slice(); for (let i = 0; i < n && src.length; i++) { const it = weighted(src, (x) => rw(x.r)); out.push({ kind: k, id: it.id, price: itemPrice(k, it.id), sold: false }); src = src.filter((x) => x !== it); } return out; };
  const items = take(pool(SPELLS, 'spell'), 4, 'spell').concat(take(pool(WEAPONS, 'weapon'), 2, 'weapon'));
  if (run.vialMax < VIAL_MAX) items.push({ kind: 'vial', id: 'vial', price: vialPrice(w), sold: false });
  return items;
}

// ---------------------------------------------------------------- scaling per chapter
// the expected character in chapter w: level, damage of one normal-speed hit, HP
const expLevel = (w) => 1 + (w - 1) * 6.5;
// expected damage of one normal-speed hit with the gear and stats a player usually has by then (checked against the weapon table)
const EXP_AR = [68, 82, 100, 120, 142, 165, 190, 215, 240, 265, 292, 320, 350, 380];
const expAR = (w) => EXP_AR[clamp(Math.round(w), 1, 14) - 1];
const expHP = (w) => hpFor(10 + 1.9 * (w - 1));
function chapterBudget(w) { let s = 0; for (let L = Math.floor(expLevel(w)); L < Math.floor(expLevel(w + 1)); L++) s += levelCost(L); return s * 1.45; }
const K_SOULS = [1, 1.1, 1.25, 1.45, 2.3];
function soulsFor(w, k, j = 1, secret = false) {
  const b = chapterBudget(Math.min(w, 14)) / 7.1 * (1 + .6 * (j - 1));
  return Math.round(b * (secret ? 3 : K_SOULS[Math.min(k, 5) - 1]) / 10) * 10;
}
function bossDamage(w, k, j = 1, secret = false) {
  const f = secret ? .4 : k >= 5 ? .34 : k === 4 ? .29 : .26;
  return Math.round(expHP(Math.min(w, 14)) * f * (1 + .25 * (j - 1)));
}

// ---------------------------------------------------------------- the character's derived numbers
function charStats(c) {
  const s = c.stats, W = WEAPONS[c.eq.weapon] || WEAPONS[START_WEAPON], A = weaponAR(W.id, s);
  return { level: charLevel(s), maxHP: hpFor(s.vig), maxFP: fpFor(s.mnd), slots: slotsFor(s.mnd), ar: A.ar, lacking: A.lacking,
    wInt: WCLASS[W.cls].speed * endInterval(s.end), iframes: endIframes(s.end), weapon: W };
}
function newCharacter() {
  return { stats: Object.assign({}, BASE_STATS), souls: 0, vials: VIAL_START, vialMax: VIAL_START,
    inv: { weapons: [START_WEAPON], spells: [] }, eq: { weapon: START_WEAPON, spells: [] } };
}

// ---------------------------------------------------------------- item art (canvas)
// a weapon, pointing up, centred on (x, y), L long
function drawWeapon(c, id, x, y, L, ang = 0, o = {}) {
  const W = WEAPONS[id] || WEAPONS[START_WEAPON], C = ITEM_LOOK[W.look] || ITEM_LOOK.steel, u = L / 24;
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(u, u); c.lineJoin = 'round'; c.lineCap = 'round';
  const ink = o.ink || 'rgba(8,6,5,.9)'; c.lineWidth = o.lw != null ? o.lw : .55; c.strokeStyle = ink;
  if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = o.blur || 6; }
  const blade = (pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); const g = c.createLinearGradient(-2, 0, 2, 0); g.addColorStop(0, C.blade); g.addColorStop(.5, C.edge); g.addColorStop(1, C.blade); c.fillStyle = g; c.fill(); c.stroke(); };
  const rod = (x0, y0, x1, y1, w, col) => { c.save(); c.shadowBlur = 0; c.strokeStyle = ink; c.lineWidth = w + 1.1; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.restore(); };
  const guard = (w, h, yy) => { c.fillStyle = C.metal; c.beginPath(); c.rect(-w / 2, yy, w, h); c.fill(); c.stroke(); };
  const pommel = (yy, r) => { c.fillStyle = C.metal; c.beginPath(); c.arc(0, yy, r, 0, TAU); c.fill(); c.stroke(); };
  switch (W.cls) {
    case 'dagger': blade([[0, -6], [1.3, -3.5], [1, 3], [-1, 3], [-1.3, -3.5]]); guard(4.2, 1, 3); rod(0, 4.2, 0, 7.6, 1.3, C.grip); pommel(8.2, .9); break;
    case 'straight': blade([[0, -12], [1.25, -10], [1.15, 4], [-1.15, 4], [-1.25, -10]]); c.strokeStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.moveTo(0, -10); c.lineTo(0, 3.5); c.stroke(); c.strokeStyle = ink; guard(6.4, 1.1, 4); rod(0, 5.3, 0, 9.6, 1.4, C.grip); pommel(10.4, 1.1); break;
    case 'curved': c.beginPath(); c.moveTo(-1, 4); c.quadraticCurveTo(-1.6, -4, 2.6, -11); c.quadraticCurveTo(2.2, -3, 1.1, 4); c.closePath(); { const g = c.createLinearGradient(-2, 0, 3, 0); g.addColorStop(0, C.blade); g.addColorStop(.6, C.edge); g.addColorStop(1, C.blade); c.fillStyle = g; } c.fill(); c.stroke(); guard(4.8, 1, 4); rod(0, 5.2, -.4, 9.4, 1.3, C.grip); pommel(10, .9); break;
    case 'katana': c.beginPath(); c.moveTo(-.7, 4); c.quadraticCurveTo(-.9, -6, 1.6, -13); c.quadraticCurveTo(1, -6, .8, 4); c.closePath(); { const g = c.createLinearGradient(-1, 0, 2, 0); g.addColorStop(0, C.edge); g.addColorStop(1, C.blade); c.fillStyle = g; } c.fill(); c.stroke(); c.fillStyle = C.metal; c.beginPath(); c.ellipse(0, 4.4, 2, .7, 0, 0, TAU); c.fill(); c.stroke(); rod(0, 5.2, 0, 10.4, 1.3, C.grip); c.strokeStyle = 'rgba(220,200,170,.5)'; c.lineWidth = .3; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-.6, 5.8 + k * 1.1); c.lineTo(.6, 6.3 + k * 1.1); c.stroke(); } break;
    case 'thrust': blade([[0, -14], [.55, -11], [.55, 3.5], [-.55, 3.5], [-.55, -11]]); c.fillStyle = C.metal; c.beginPath(); c.arc(0, 4.4, 1.9, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(1.6, 6.4, 1.8, -Math.PI / 2, Math.PI / 2); c.strokeStyle = C.metal; c.lineWidth = .5; c.stroke(); c.strokeStyle = ink; rod(0, 4.6, 0, 9.4, 1.2, C.grip); pommel(10, .9); break;
    case 'spear': rod(0, -6, 0, 12, 1.2, '#5a4030'); blade([[0, -13], [1.5, -9], [.5, -5.5], [-.5, -5.5], [-1.5, -9]]); c.fillStyle = C.metal; c.fillRect(-.8, -6, 1.6, 1.2); c.strokeRect(-.8, -6, 1.6, 1.2); break;
    case 'axe': rod(0, -9, 0, 11, 1.4, '#4a3426'); c.beginPath(); c.moveTo(.6, -9); c.quadraticCurveTo(6.4, -9.5, 6.6, -3.5); c.quadraticCurveTo(4, -5.2, .6, -4.6); c.closePath(); { const g = c.createLinearGradient(0, 0, 7, 0); g.addColorStop(0, C.blade); g.addColorStop(1, C.edge); c.fillStyle = g; } c.fill(); c.stroke(); break;
    case 'hammer': rod(0, -6, 0, 11, 1.4, '#4a3426'); c.fillStyle = C.blade; c.beginPath(); c.rect(-3.4, -10, 6.8, 4.4); c.fill(); c.stroke(); c.fillStyle = C.metal; c.fillRect(-3.4, -8.3, 6.8, .9); c.strokeRect(-3.4, -8.3, 6.8, .9); break;
    case 'great': blade([[0, -13], [2.2, -10.5], [2, 3.4], [-2, 3.4], [-2.2, -10.5]]); c.strokeStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.moveTo(0, -10.5); c.lineTo(0, 2.6); c.stroke(); c.strokeStyle = ink; guard(8.4, 1.4, 3.4); rod(0, 5, 0, 10.4, 1.6, C.grip); pommel(11.2, 1.3); break;
    case 'ghammer': rod(0, -5, 0, 12, 1.6, '#3a2a20'); c.fillStyle = C.blade; c.beginPath(); c.moveTo(-5.4, -12); c.lineTo(5.4, -12); c.lineTo(4.6, -5); c.lineTo(-4.6, -5); c.closePath(); c.fill(); c.stroke(); c.fillStyle = C.metal; c.fillRect(-5, -9.2, 10, 1.1); c.strokeRect(-5, -9.2, 10, 1.1); break;
  }
  if (W.fx && o.fx !== false) { // a faint aura in the effect's colour
    c.shadowBlur = 0; c.globalCompositeOperation = 'lighter'; c.fillStyle = WFX[W.fx].col; c.globalAlpha = .16;
    c.beginPath(); c.ellipse(0, -4, 3.2, 10, 0, 0, TAU); c.fill(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  c.restore();
}
// a spell sigil: a dark disc, a ring in the school's colour and the spell's own mark
function drawSpell(c, id, x, y, R, t = 0, o = {}) {
  const S = SPELLS[id], col = SCHOOL[S.school].col;
  c.save(); c.translate(x, y);
  const g = c.createRadialGradient(0, 0, R * .1, 0, 0, R); g.addColorStop(0, 'rgba(30,24,20,.95)'); g.addColorStop(1, 'rgba(8,6,5,.95)');
  if (!o.bare) { c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); }
  c.strokeStyle = col; c.lineWidth = Math.max(.6, R * .06); c.globalAlpha = .9; c.beginPath(); c.arc(0, 0, R * .86, 0, TAU); c.stroke();
  c.lineWidth = Math.max(.4, R * .03); c.globalAlpha = .5; c.save(); c.rotate(t * .4);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * R * .7, Math.sin(a) * R * .7); c.lineTo(Math.cos(a) * R * (i % 3 ? .76 : .8), Math.sin(a) * R * (i % 3 ? .76 : .8)); c.stroke(); }
  c.restore(); c.globalAlpha = 1;
  c.shadowColor = col; c.shadowBlur = R * .35; c.fillStyle = col; c.strokeStyle = col; c.lineWidth = Math.max(.5, R * .07);
  const k = R / 10;
  if (S.school === 'sorc') {
    const n = S.n ? 3 : 1;
    for (let i = 0; i < n; i++) { c.save(); c.rotate((i - (n - 1) / 2) * .5); c.beginPath(); c.moveTo(0, -6.2 * k); c.lineTo(1.4 * k * (S.r / 2.5 + .6), 0); c.lineTo(0, 5 * k); c.lineTo(-1.4 * k * (S.r / 2.5 + .6), 0); c.closePath(); c.globalAlpha = .85; c.fill(); c.restore(); }
  } else if (S.school === 'mir') {
    if (S.kind === 'heal') { c.beginPath(); c.arc(0, 0, 3.4 * k, 0, TAU); c.stroke(); c.fillRect(-.6 * k, -5.5 * k, 1.2 * k, 11 * k); c.fillRect(-3.5 * k, -1.8 * k, 7 * k, 1.2 * k); }
    else if (S.kind === 'shield') { c.beginPath(); c.moveTo(0, -5.5 * k); c.lineTo(4.2 * k, -3.5 * k); c.lineTo(3.6 * k, 2 * k); c.lineTo(0, 5.5 * k); c.lineTo(-3.6 * k, 2 * k); c.lineTo(-4.2 * k, -3.5 * k); c.closePath(); c.stroke(); }
    else if (S.bolt) { c.beginPath(); c.moveTo(1.4 * k, -6 * k); c.lineTo(-2 * k, .5 * k); c.lineTo(.2 * k, .5 * k); c.lineTo(-1.2 * k, 6 * k); c.lineTo(2.4 * k, -1 * k); c.lineTo(.2 * k, -1 * k); c.closePath(); c.fill(); }
    else { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 2 * k, Math.sin(a) * 2 * k); c.lineTo(Math.cos(a) * 5.6 * k, Math.sin(a) * 5.6 * k); c.stroke(); } c.beginPath(); c.arc(0, 0, 1.6 * k, 0, TAU); c.fill(); }
  } else if (S.school === 'pyro') {
    const w = Math.sin(t * 8) * .3 * k;
    c.beginPath(); c.moveTo(0, 5 * k); c.bezierCurveTo(-4.4 * k, 4 * k, -3.6 * k, -1 * k, -1 * k, -3 * k); c.quadraticCurveTo(-.4 * k, -.8 * k, .5 * k, -.6 * k); c.quadraticCurveTo(.3 * k + w, -3.6 * k, 1.6 * k, -6 * k); c.bezierCurveTo(3.8 * k, -2.6 * k, 4.6 * k, 3 * k, 0, 5 * k); c.closePath(); c.globalAlpha = .9; c.fill();
    c.fillStyle = '#ffd98a'; c.beginPath(); c.ellipse(0, 2.4 * k, 1.4 * k, 2 * k, 0, 0, TAU); c.fill();
  } else {
    c.beginPath(); c.ellipse(0, 0, 5 * k, 2.6 * k, 0, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 1.6 * k, 0, TAU); c.fill();
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 5 * k, 0); c.lineTo(sx * 6.4 * k, -1.6 * k); c.stroke(); }
  }
  c.restore();
}
// rarity frame used behind item art (dark stone with a coloured rim)
const RAR_COL = ['', '#a9a196', '#7fae86', '#6c95d8', '#a57ad8', '#d9ab4c', '#c8303c'];
