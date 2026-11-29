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
const BASE_STATS = { vig: 10, mnd: 10, end: 10, str: 10, dex: 10, int: 10, fai: 10 };
const STAT_CAP = 70;
// every stat at 10 is level 10; each point above that is one level
const charLevel = (s) => 10 + STAT_KEYS.reduce((a, k) => a + s[k] - 10, 0);
// souls to go from level L to L+1, on the old games' curve (v34): a level costs thousands, and more each time.
// n counts the levels above where the classes start (about level 22).
const levelCostRaw = (n) => { const L = n + 22; return Math.round(.02 * L * L * L + 3.06 * L * L + 105.6 * L - 895); };
const levelCost = (L) => levelCostRaw(Math.max(1, L - 21));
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
const TIER_BASE = [0, 45, 58, 75, 94, 116, 142];
const WFX = {
  bleed: { name: 'Bleed', col: '#c0182a', desc: (n, p) => `Every <b>${n}</b> hits the foe <b class="r">bleeds</b> and loses <b>${Math.round((p || .06) * 100)}%</b> of its health at once.` },
  frost: { name: 'Frost', col: '#9fd2f0', desc: (n) => `Every <b>${n}</b> hits the foe <b class="c">freezes</b> for 6 s: it attacks at half speed and loses 4% of its health.` },
  fire: { name: 'Fire', col: '#ff7a2a', desc: () => 'Every hit sets the foe <b class="o">burning</b> for 3 s, a quarter of the hit again.' },
  bolt: { name: 'Lightning', col: '#ffe27a', desc: () => 'Every hit calls <b class="g">lightning</b>: 20% extra damage.' },
  holy: { name: 'Radiance', col: '#ffd98a', desc: () => 'Every hit <b class="g">heals you</b> for 2% of your HP.' },
  poison: { name: 'Rot', col: '#8a9a3a', desc: (n) => `Every <b>${n}</b> hits the foe <b>rots</b> for 20 s, losing 0.5% of its health each second.` },
  dark: { name: 'Abyss', col: '#ff2e63', desc: () => 'Every hit also scales with <b>Intelligence and Faith</b>.' },
};
const ITEM_LOOK = {
  steel: { blade: '#9a9ea3', edge: '#e4e7ea', metal: '#6a5e50', grip: '#3a2a1e' },
  rust: { blade: '#7a6656', edge: '#b39a84', metal: '#4e4236', grip: '#2e2219' },
  dark: { blade: '#46424c', edge: '#9a92a6', metal: '#2e2a32', grip: '#1c171c' },
  gold: { blade: '#b0a07a', edge: '#f2e2b4', metal: '#a8843e', grip: '#3e2618' },
  frost: { blade: '#a8bcc8', edge: '#f4fbff', metal: '#5a7286', grip: '#26303a' },
  blood: { blade: '#8e8884', edge: '#e6e0dc', metal: '#5a161c', grip: '#260c10' },
  ember: { blade: '#5e4a42', edge: '#f0a060', metal: '#4e2a1a', grip: '#26170f' },
  glass: { blade: '#8ab4ae', edge: '#e4fff8', metal: '#3e665e', grip: '#1c2e2a' },
};
const WEAPONS = {
  // the classes' starting weapons (common)
  knightsword: { name: 'Knight\'s Sword', cls: 'straight', r: 1, sc: { str: 'D', dex: 'D' }, req: { str: 10, dex: 10 }, look: 'steel', base: 50 / 1.2, start: true, lore: 'A plain sword of the old kingdom guard. Honest steel, nothing more.' },
  banditknife: { name: 'Bandit\'s Knife', cls: 'dagger', r: 1, sc: { dex: 'D' }, req: { dex: 10 }, fx: 'bleed', fxN: 6, fxPct: .15, look: 'blood', base: 25 / 1.17, start: true, lore: 'Its serrated edge does little on its own. The wounds it leaves keep opening.' },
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
  // boss weapons: traded for a king's soul at the Old Mother. Each has an ability of its own; their power follows the chapter.
  kw1: { name: 'Oathstone Blade', cls: 'straight', r: 5, a: 0, sc: { str: 'B', dex: 'C' }, req: { str: 14, dex: 11 }, ab: 'ward', look: 'steel', boss: true, lore: 'The King Who Would Not Fall swore on this blade, and it still keeps him standing.' },
  kw2: { name: 'Shut Gate Halberd', cls: 'spear', r: 5, a: 1, sc: { str: 'B', dex: 'C' }, req: { str: 16, dex: 12 }, ab: 'still', look: 'glass', boss: true, lore: 'Every gate of the Weir closed on its word.' },
  kw3: { name: 'Last Orbit Estoc', cls: 'thrust', r: 5, a: 2, sc: { dex: 'A' }, req: { str: 10, dex: 20 }, ab: 'echo', look: 'frost', boss: true, lore: 'It strikes once in this minute and once in the borrowed one.' },
  kw4: { name: 'Wick Queen\'s Reaper', cls: 'curved', r: 5, a: 3, sc: { dex: 'B', int: 'C' }, req: { dex: 15, int: 15 }, fx: 'fire', ab: 'kindle', look: 'ember', boss: true, lore: 'The queen behind the wick trimmed lives with it.' },
  kw5: { name: 'Paid-in-Full Greataxe', cls: 'axe', r: 5, a: 4, sc: { str: 'A' }, req: { str: 24 }, ab: 'sunder', look: 'gold', boss: true, lore: 'It collects what is owed, and a little more from the weak.' },
  kw6: { name: 'Wreckcaller Spear', cls: 'spear', r: 5, a: 5, sc: { dex: 'C', fai: 'B' }, req: { dex: 14, fai: 18 }, fx: 'bolt', ab: 'storm', look: 'glass', boss: true, lore: 'The king who called the wrecks called the storm with it first.' },
  kw7: { name: 'Noon-Eater Greatsword', cls: 'great', r: 5, a: 6, sc: { str: 'B', fai: 'C' }, req: { str: 24, fai: 14 }, ab: 'tide', look: 'ember', boss: true, lore: 'It swallowed the noon. It grows hungrier with every blow.' },
  kw8: { name: 'Applause Katana', cls: 'katana', r: 5, a: 7, sc: { dex: 'A' }, req: { dex: 24 }, fx: 'bleed', fxN: 4, ab: 'grief', look: 'blood', boss: true, lore: 'The crowd is silent now. The blade still waits for its cue.' },
  kw9: { name: 'Arrears Hammer', cls: 'ghammer', r: 5, a: 8, sc: { str: 'S' }, req: { str: 32 }, ab: 'drink', look: 'dark', boss: true, lore: 'Every debt of the Tithe was struck off with it, and the debtor too.' },
  kw10: { name: 'Errata Greatblade', cls: 'great', r: 5, a: 9, sc: { int: 'B', fai: 'B' }, req: { int: 20, fai: 20 }, fx: 'dark', ab: 'mirror', look: 'glass', boss: true, lore: 'What the abbey wrote out, it cuts out.' },
};
// what each boss weapon does on a hit (see game.js landHit)
const WAB = {
  ward: 'Every <b>4th hit</b> grants a ward that blocks one hit (up to 2).', still: 'Each hit makes the foe attack at <b>half speed</b> for 1.5 s.',
  echo: '<b>30%</b> of hits strike a second time for 60% damage.', kindle: 'Each hit restores <b>15 FP</b>.',
  sunder: '<b>+50% damage</b> while the foe is below 40% health.', storm: 'Every <b>3rd hit</b> stuns the foe for 1 s.',
  tide: 'Each hit adds <b>6% damage</b> for the rest of the fight (up to +60%).', grief: 'After you are hit, your next hit deals <b>triple damage</b>.',
  drink: 'Each hit heals you for <b>3%</b> of your HP.', mirror: 'Each hit burns away the shots <b>close to your soul</b>.',
};
for (const id in WEAPONS) { const W = WEAPONS[id]; W.id = id; if (!W.base) W.base = Math.round(TIER_BASE[W.boss ? clamp(1 + Math.ceil((W.a + 1) / 2.2), 2, 6) : W.r] * Math.pow(WCLASS[W.cls].speed, .9) * (W.boss ? 1.05 : 1)); }
const START_WEAPON = 'shortsword';
// shields: each one blocks a number of hits in every fight
const SHIELDS = {
  knightshield: { name: 'Knight\'s Shield', r: 1, blocks: 1, lore: 'Oak and iron, scarred by a hundred blows. It still holds.' },
  buckler: { name: 'Grey Buckler', r: 1, blocks: 1, ab: 'parry', lore: 'Small enough to be quick. A block with it gives back 20 FP.' },
  boneshield: { name: 'Ossuary Shield', r: 2, blocks: 1, ab: 'mend', lore: 'Ribs bound in hide. A block with it mends 6% of your HP.' },
  goldshield: { name: 'Gilded Kite Shield', r: 3, blocks: 2, lore: 'A herald\'s shield. The gold is thin, the oak below is not.' },
  verdigris: { name: 'Verdigris Greatshield', r: 3, blocks: 3, slow: .12, lore: 'Green with age and very heavy: blocks three hits, but your weapon returns a little slower.' },
  crimsonshield: { name: 'Crimson Tower Shield', r: 4, blocks: 3, ab: 'mend', lore: 'Painted with the blood of the siege. Every block mends 6% of your HP.' },
  abyssshield: { name: 'Shield of the Shut Book', r: 5, blocks: 3, ab: 'ward', lore: 'It remembers every blow. Blocks three hits, and the first block of a fight returns as a new ward.' },
};
for (const id in SHIELDS) SHIELDS[id].id = id;
// reinforcement at the smith: +5% damage per level (see shrine.js)
const upMul = (lv, r) => 1 + (r >= 4 ? .1 : .05) * (lv || 0); // +50% at the highest step, whatever the rarity
const upLv = (c, id) => (c && c.up && c.up[id] ? c.up[id].lv : 0);
function weaponAR(id, s, lv = 0) {
  const W = WEAPONS[id] || WEAPONS[START_WEAPON];
  let k = 1;
  for (const st in W.sc) k += LETTER[W.sc[st]] * scaleF(s[st]);
  if (W.fx === 'dark') k += .5 * scaleF((s.int + s.fai) / 2);
  const lacking = Object.keys(W.req || {}).filter((st) => s[st] < W.req[st]);
  let ar = W.base * k * (W.fx === 'bolt' ? 1.2 : 1);
  if (lacking.length) ar *= .55;
  return { ar: Math.round(ar * upMul(lv, W.r)), lacking };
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
  smallfire: { name: 'Small Fireball', school: 'pyro', r: 1, fp: 80, cd: 10, req: { int: 12, fai: 12 }, kind: 'pct', pct: .35, burnPct: .1, burn: 5, desc: 'Hurls a ball of fire that takes 35% of the foe\'s health, then burns it for another 10% over 5 s.' },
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
  if (S.kind === 'pct') return `${Math.round(S.pct * 100)}% of the foe's health + ${Math.round(S.burnPct * 100)}% burning`;
  if (S.kind === 'heal') return `heals ${Math.round(Math.min(.8, S.pow * p) * 100)}% HP`;
  if (S.kind === 'purge') return `clears the arena + ${Math.round(S.pow * p)} damage`;
  return '';
}

// ---------------------------------------------------------------- prices, merchants
const PRICE_R = [0, 1500, 4500, 10000, 20000, 36000, 0];
const itemPrice = (kind, id) => kind === 'weapon' ? Math.round(PRICE_R[WEAPONS[id].r] * 1.15 / 10) * 10 : kind === 'shield' ? Math.round(PRICE_R[SHIELDS[id].r] * .9 / 10) * 10 : kind === 'mat' ? 0 : PRICE_R[SPELLS[id].r];
const vialPrice = (w) => 4000 + w * 2500;
const maxRarAt = (w, j = 1) => j > 1 ? 5 : w <= 2 ? 2 : w <= 4 ? 3 : w <= 8 ? 4 : 5;
// one merchant per chapter (the Salt Peddler, see lore.js), always in the middle of the road
// the merchant at the bonfires: the further you have come, the better his wares
function makeStock(w, j = 1) {
  const top = maxRarAt(w, j), have = (k, id) => (run.inv[k === 'weapon' ? 'weapons' : k === 'shield' ? 'shields' : 'spells'] || []).includes(id);
  const rw = (r) => (r > top ? 0 : r === top ? 3 : r === top - 1 ? 4 : 1.5);
  const pool = (L, k) => Object.values(L).filter((x) => !x.mythic && !x.start && !x.boss && rw(x.r) > 0 && !have(k, x.id));
  const take = (list, n, k) => { const out = []; let src = list.slice(); for (let i = 0; i < n && src.length; i++) { const it = weighted(src, (x) => rw(x.r)); out.push({ kind: k, id: it.id, price: itemPrice(k, it.id), sold: false }); src = src.filter((x) => x !== it); } return out; };
  const items = take(pool(WEAPONS, 'weapon'), 2 + (w >= 4), 'weapon').concat(take(pool(SHIELDS, 'shield'), 1, 'shield'), take(pool(SPELLS, 'spell'), 3, 'spell'));
  items.push({ kind: 'mat', id: 'shard', price: Math.round((500 + 220 * w) * (1 + .5 * (j - 1)) / 10) * 10, left: 2 + Math.floor(w / 3), sold: false });
  if (run.vialMax < VIAL_MAX) items.push({ kind: 'vial', id: 'vial', price: vialPrice(w), sold: false });
  return items;
}

// ---------------------------------------------------------------- scaling per chapter
// the expected character in chapter w: level, damage of one normal-speed hit, HP
const expLevel = (w) => 1 + (w - 1) * 6.5;
// expected damage of one normal-speed hit with the gear and stats a player usually has by then (checked against the weapon table)
const EXP_AR = [51, 62, 75, 90, 107, 124, 143, 161, 180, 199, 219, 240, 263, 285];
const expAR = (w) => EXP_AR[clamp(Math.round(w), 1, 14) - 1];
const expHP = (w) => hpFor(10 + 1.9 * (w - 1));
function chapterBudget(w) { let s = 0; for (let L = Math.floor(expLevel(w)); L < Math.floor(expLevel(w + 1)); L++) s += levelCostRaw(L); return s * 1.45; }
const K_SOULS = [1, 1.1, 1.25, 1.45, 2.3];
function soulsFor(w, k, j = 1, secret = false) {
  const b = chapterBudget(Math.min(w, 14)) / 7.1 * (1 + .6 * (j - 1));
  return Math.round(b * (secret ? 3 : K_SOULS[Math.min(k, 5) - 1]) / 10) * 10;
}
function bossDamage(w, k, j = 1, secret = false) {
  const f = secret ? .42 : k >= 5 ? .37 : k === 4 ? .32 : .29; // three to four hits kill you, kings in three
  return Math.round(expHP(Math.min(w, 14)) * f * (1 + .25 * (j - 1)));
}

// ---------------------------------------------------------------- the character's derived numbers
function charStats(c) {
  const s = c.stats, W = WEAPONS[c.eq.weapon] || WEAPONS[START_WEAPON], A = weaponAR(W.id, s, upLv(c, W.id));
  const sh = c.eq.shield && SHIELDS[c.eq.shield];
  return { level: charLevel(s), maxHP: hpFor(s.vig), maxFP: fpFor(s.mnd), slots: slotsFor(s.mnd), ar: A.ar, lacking: A.lacking,
    wInt: WCLASS[W.cls].speed * endInterval(s.end) * (sh && sh.slow ? 1 + sh.slow : 1), iframes: endIframes(s.end), weapon: W, shield: sh || null, blocks: sh ? sh.blocks : 0 };
}
// the three classes a new character can begin as
const CLASSES = {
  knight: { name: 'Knight', stats: { vig: 15, end: 12, str: 13, dex: 12 }, weapon: 'knightsword', shield: 'knightshield', spells: [],
    desc: 'Sturdy and steady. Starts with a sword and a shield that blocks one hit in every fight.' },
  thief: { name: 'Thief', stats: { dex: 16, end: 13, str: 12, fai: 13 }, weapon: 'banditknife', shield: null, spells: [],
    desc: 'Quick hands, cruel blade. The knife is weak, but every sixth hit makes the foe bleed for 15% of its health.' },
  sorcerer: { name: 'Sorcerer', stats: { fai: 15, int: 15, mnd: 13 }, weapon: 'gravedagger', shield: null, spells: ['smallfire'],
    desc: 'Frail, but carries fire. Small Fireball takes 35% of a foe\'s health and burns it for 10% more.' },
};
function newCharacter(cls = 'knight') {
  const K = CLASSES[cls] || CLASSES.knight, stats = Object.assign({}, BASE_STATS, K.stats);
  return { cls, stats, souls: 0, vials: VIAL_START, vialMax: VIAL_START,
    inv: { weapons: [K.weapon], spells: K.spells.slice(), shields: K.shield ? [K.shield] : [] }, eq: { weapon: K.weapon, spells: K.spells.slice(), shield: K.shield } };
}

// ---------------------------------------------------------------- item art (canvas)
// a weapon, pointing up, centred on (x, y), L long. Drawn like worn steel: dark flats, a bright bevel
// along the ridge, a fuller, a wrapped grip and a little wear. Units: the weapon is 24 long.
const wSeed = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; };
function drawWeapon(c, id, x, y, L, ang = 0, o = {}) {
  const W = WEAPONS[id] || WEAPONS[START_WEAPON], C = ITEM_LOOK[W.look] || ITEM_LOOK.steel, u = L / 24, rnd = wSeed(W.id);
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(u, u); c.lineJoin = 'round'; c.lineCap = 'round';
  const ink = o.ink || 'rgba(6,5,4,.95)', lw = o.lw != null ? o.lw : .42;
  const glow = () => { if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = (o.blur || 6) / u; } };
  const flat = () => { c.shadowBlur = 0; c.shadowColor = 'transparent'; };
  const poly = (pts) => () => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
  const steel = (x0, x1) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, shade(C.blade, -.5)); g.addColorStop(.36, C.blade); g.addColorStop(.49, C.edge); g.addColorStop(.55, shade(C.blade, -.12)); g.addColorStop(1, shade(C.blade, -.62)); return g; };
  const metal = (y0, y1) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, shade(C.metal, .4)); g.addColorStop(.5, C.metal); g.addColorStop(1, shade(C.metal, -.5)); return g; };
  // a blade: steel fill, the shaded flat, the fuller, wear, then the outline and a thin bright edge
  const blade = (shape, x0, x1, fuller, edge) => {
    glow(); shape(); c.fillStyle = steel(x0, x1); c.fill(); flat();
    c.save(); shape(); c.clip();
    c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(.05, -40, 40, 80);
    if (fuller) { c.strokeStyle = 'rgba(12,10,8,.5)'; c.lineWidth = fuller[2]; c.beginPath(); c.moveTo(fuller[3] || 0, fuller[0]); c.lineTo(0, fuller[1]); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = fuller[2] * .3; c.beginPath(); c.moveTo((fuller[3] || 0) - fuller[2] * .4, fuller[0]); c.lineTo(-fuller[2] * .4, fuller[1]); c.stroke(); }
    if (W.look === 'rust' || W.look === 'dark' || W.look === 'blood') {
      for (let i = 0; i < 16; i++) { const px = x0 + rnd() * (x1 - x0), py = -15 + rnd() * 19, r = .2 + rnd() * .5;
        c.fillStyle = W.look === 'rust' ? `rgba(${(80 + rnd() * 50) | 0},${(38 + rnd() * 22) | 0},18,${(.3 + rnd() * .4).toFixed(2)})` : W.look === 'blood' ? `rgba(110,10,16,${(.25 + rnd() * .35).toFixed(2)})` : `rgba(0,0,0,${(.15 + rnd() * .25).toFixed(2)})`;
        c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); }
    }
    for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = .12; const yy = -12 + rnd() * 14; c.beginPath(); c.moveTo(x0, yy); c.lineTo(x1, yy - .8 - rnd()); c.stroke(); }
    c.restore();
    shape(); c.strokeStyle = ink; c.lineWidth = lw; c.stroke();
    if (edge) { c.strokeStyle = C.edge; c.globalAlpha = .55; c.lineWidth = .16; c.beginPath(); edge(); c.stroke(); c.globalAlpha = 1; }
  };
  const part = (shape, fill) => { flat(); shape(); c.fillStyle = fill; c.fill(); c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); };
  const guard = (pts) => { const ys = pts.map((p) => p[1]); part(poly(pts), metal(Math.min(...ys), Math.max(...ys))); };
  const grip = (y0, y1, w, wrap = 'spiral') => {
    part(() => { c.beginPath(); c.rect(-w / 2, y0, w, y1 - y0); }, (() => { const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, shade(C.grip, .3)); g.addColorStop(1, shade(C.grip, -.5)); return g; })());
    c.save(); c.beginPath(); c.rect(-w / 2, y0, w, y1 - y0); c.clip(); c.lineWidth = .2;
    for (let yy = y0 + .3; yy < y1 + .5; yy += .7) {
      c.strokeStyle = 'rgba(0,0,0,.6)'; c.beginPath(); c.moveTo(-w / 2, yy); c.lineTo(w / 2, yy - .45); c.stroke();
      if (wrap === 'diamond') { c.beginPath(); c.moveTo(-w / 2, yy - .45); c.lineTo(w / 2, yy); c.stroke(); }
      c.strokeStyle = 'rgba(255,230,190,.1)'; c.beginPath(); c.moveTo(-w / 2, yy + .18); c.lineTo(w / 2, yy - .27); c.stroke();
    }
    c.restore();
  };
  const pommel = (yy, r) => { flat(); const g = c.createRadialGradient(-r * .35, yy - r * .4, r * .1, 0, yy, r); g.addColorStop(0, shade(C.metal, .6)); g.addColorStop(1, shade(C.metal, -.45)); c.fillStyle = g; c.beginPath(); c.arc(0, yy, r, 0, TAU); c.fill(); c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); };
  const band = (yy, w, h) => part(() => { c.beginPath(); c.rect(-w / 2, yy, w, h); }, metal(yy, yy + h));
  const shaft = (y0, y1, w, col) => {
    part(() => { c.beginPath(); c.rect(-w / 2, y0, w, y1 - y0); }, (() => { const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, shade(col, .3)); g.addColorStop(.6, col); g.addColorStop(1, shade(col, -.5)); return g; })());
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .12;
    for (let i = 0; i < 3; i++) { const xx = -w / 4 + i * w / 4 + (rnd() - .5) * .15; c.beginPath(); c.moveTo(xx, y0 + .6); c.quadraticCurveTo(xx + .15, (y0 + y1) / 2, xx, y1 - .6); c.stroke(); }
  };
  const rivet = (rx, ry, r = .32) => { c.fillStyle = shade(C.metal, .55); c.beginPath(); c.arc(rx, ry, r, 0, TAU); c.fill(); c.strokeStyle = ink; c.lineWidth = .12; c.stroke(); };
  switch (W.cls) {
    case 'dagger':
      blade(poly([[0, -7.6], [1.15, -4.8], [1.35, -1.2], [1.05, 2.6], [-1.05, 2.6], [-1.35, -1.2], [-1.15, -4.8]]), -1.4, 1.4, [-4.6, 2, .38], () => { c.moveTo(-1.15, -4.8); c.lineTo(-1.35, -1.2); c.lineTo(-1.05, 2.4); });
      guard([[-2.7, 2.5], [2.7, 2.5], [2.3, 3.5], [-2.3, 3.5]]); grip(3.5, 7.4, 1.15); pommel(8, .8); break;
    case 'straight':
      blade(poly([[0, -13.2], [1.15, -10.8], [1.2, 3.3], [-1.2, 3.3], [-1.15, -10.8]]), -1.25, 1.25, [-9.8, 2.7, .5], () => { c.moveTo(-1.15, -10.8); c.lineTo(-1.2, 3.1); });
      guard([[-3.9, 3.2], [3.9, 3.2], [4.2, 3.7], [3.5, 4.5], [-3.5, 4.5], [-4.2, 3.7]]); rivet(0, 3.85); grip(4.5, 9.4, 1.25); pommel(10.15, 1.05); break;
    case 'great':
      blade(poly([[0, -14.4], [2.1, -11.6], [2.15, 2.9], [-2.15, 2.9], [-2.1, -11.6]]), -2.2, 2.2, [-11, 2.3, .85], () => { c.moveTo(-2.1, -11.6); c.lineTo(-2.15, 2.7); });
      band(2.2, 4.6, .8); guard([[-5.6, 3], [5.6, 3], [6.1, 3.6], [5.5, 4.4], [-5.5, 4.4], [-6.1, 3.6]]); rivet(-3, 3.7); rivet(3, 3.7); grip(4.4, 10.6, 1.45); pommel(11.4, 1.25); break;
    case 'curved': {
      const sh = () => { c.beginPath(); c.moveTo(-1.1, 3.3); c.quadraticCurveTo(-2, -4.2, 3, -11.8); c.quadraticCurveTo(2.3, -3.6, 1.2, 3.3); c.closePath(); };
      blade(sh, -1.9, 3, null, () => { c.moveTo(-1.05, 3); c.quadraticCurveTo(-1.95, -4.2, 3, -11.8); });
      guard([[-2.5, 3.2], [2.5, 3.2], [2.2, 4.2], [-2.2, 4.2]]); grip(4.2, 8.8, 1.15); pommel(9.4, .85); break; }
    case 'katana': {
      const sh = () => { c.beginPath(); c.moveTo(-.75, 3.4); c.quadraticCurveTo(-1.05, -6.2, 1.95, -13.8); c.lineTo(1.35, -12.4); c.quadraticCurveTo(.55, -5.6, .8, 3.4); c.closePath(); };
      blade(sh, -1.1, 2, null, () => { c.moveTo(-.72, 3); c.quadraticCurveTo(-1.02, -6.2, 1.95, -13.8); });
      c.save(); sh(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .14; c.beginPath(); c.moveTo(-.4, 3);
      for (let k = 0; k <= 10; k++) { const yy = 3 - k * 1.55, xx = -.42 + Math.pow(k / 10, 2) * 2.1 + Math.sin(k * 2.3) * .1; c.lineTo(xx, yy); } c.stroke(); c.restore();
      flat(); c.fillStyle = metal(3.6, 4.6); c.beginPath(); c.ellipse(0, 4.1, 2.1, .62, 0, 0, TAU); c.fill(); c.strokeStyle = ink; c.lineWidth = lw; c.stroke();
      grip(4.7, 10.6, 1.2, 'diamond'); band(10.6, 1.3, .6); break; }
    case 'thrust':
      blade(poly([[0, -15.2], [.52, -12.2], [.58, 3.1], [-.58, 3.1], [-.52, -12.2]]), -.6, .6, null, () => { c.moveTo(-.52, -12.2); c.lineTo(-.58, 3); });
      flat(); c.fillStyle = metal(2.4, 4.6); c.beginPath(); c.arc(0, 4.3, 2.1, Math.PI, 0); c.closePath(); c.fill(); c.strokeStyle = ink; c.lineWidth = lw; c.stroke();
      c.strokeStyle = shade(C.metal, .1); c.lineWidth = .45; c.beginPath(); c.moveTo(1.9, 4.3); c.quadraticCurveTo(2.6, 7.4, .3, 9.4); c.stroke(); c.strokeStyle = ink; c.lineWidth = .14; c.stroke();
      grip(4.4, 9.4, 1.05); pommel(10, .85); break;
    case 'spear':
      shaft(-6.2, 12, 1.1, '#5a4030');
      blade(poly([[0, -14.6], [1.65, -10.2], [.55, -6.3], [-.55, -6.3], [-1.65, -10.2]]), -1.7, 1.7, [-12.4, -7.2, .28], () => { c.moveTo(0, -14.6); c.lineTo(-1.65, -10.2); c.lineTo(-.55, -6.3); });
      band(-6.6, 1.55, 1.2); band(-2.2, 1.35, .45); band(11.3, 1.4, .8); break;
    case 'axe': {
      shaft(-10.4, 11.4, 1.35, '#4a3426');
      const head = poly([[.55, -10.4], [3.4, -10.6], [6.2, -9.8], [7.3, -6.6], [6.9, -2.4], [4.7, -4], [2.5, -5.3], [.55, -5.3]]);
      blade(head, .5, 7.4, null, () => { c.moveTo(6.2, -9.8); c.lineTo(7.3, -6.6); c.lineTo(6.9, -2.4); });
      part(poly([[-.6, -9.2], [-2.6, -7.9], [-.6, -6.6]]), metal(-9.2, -6.6)); band(-10.9, 1.7, .9); rivet(0, -8.6); rivet(0, -6.4); break; }
    case 'hammer':
      shaft(-6, 11.2, 1.35, '#4a3426');
      for (const sx of [-1, 1]) part(poly([[0, -12.6], [sx * 3.3, -9.2], [0, -5.8]]), metal(-12.6, -5.8));
      blade(() => { c.beginPath(); c.ellipse(0, -9.2, 1.8, 3.3, 0, 0, TAU); }, -1.8, 1.8, null, null);
      band(-6.2, 1.9, .9); rivet(0, -9.2, .45); break;
    case 'ghammer':
      shaft(-5, 12.2, 1.6, '#3a2a20');
      blade(poly([[-5.4, -12.8], [5.4, -12.8], [5, -5.4], [-5, -5.4]]), -5.4, 5.4, null, () => { c.moveTo(-5.4, -12.8); c.lineTo(5.4, -12.8); });
      band(-10.2, 10.2, 1.1); band(-7.6, 10, .9); for (const rx of [-4, -1.4, 1.4, 4]) rivet(rx, -9.65, .28); band(-5.6, 2.2, 1); break;
  }
  if (W.fx && o.fx !== false) { // a faint aura in the effect's colour
    flat(); c.globalCompositeOperation = 'lighter'; c.fillStyle = WFX[W.fx].col; c.globalAlpha = .06;
    c.beginPath(); c.ellipse(0, -4, 3.4, 10.5, 0, 0, TAU); c.fill(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  c.restore();
}
// a heater shield of oak and iron, centred on (x, y), S tall
function drawShield(c, id, x, y, S) {
  const u = S / 24; c.save(); c.translate(x, y); c.scale(u, u); c.lineJoin = 'round';
  const body = () => { c.beginPath(); c.moveTo(-8.2, -10.4); c.quadraticCurveTo(0, -11.6, 8.2, -10.4); c.quadraticCurveTo(8.8, 2.4, 0, 11.6); c.quadraticCurveTo(-8.8, 2.4, -8.2, -10.4); c.closePath(); };
  body(); let g = c.createLinearGradient(-8, -10, 8, 11); g.addColorStop(0, '#6a5240'); g.addColorStop(.55, '#3e2e22'); g.addColorStop(1, '#1e1610'); c.fillStyle = g; c.fill();
  c.save(); body(); c.clip();
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = .22; for (let xx = -6; xx <= 6; xx += 3) { c.beginPath(); c.moveTo(xx, -12); c.lineTo(xx, 12); c.stroke(); }
  c.strokeStyle = 'rgba(255,220,170,.06)'; c.lineWidth = .5; for (let xx = -7.2; xx <= 6; xx += 3) { c.beginPath(); c.moveTo(xx, -12); c.lineTo(xx, 12); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, -12, 10, 24);
  const iron = (x0, y0, w, h) => { const q = c.createLinearGradient(x0, y0, x0 + w, y0 + h); q.addColorStop(0, '#8a8580'); q.addColorStop(.5, '#4a4642'); q.addColorStop(1, '#24211e'); c.fillStyle = q; c.fillRect(x0, y0, w, h); c.strokeStyle = 'rgba(6,5,4,.9)'; c.lineWidth = .3; c.strokeRect(x0, y0, w, h); };
  iron(-1.1, -12, 2.2, 24); iron(-9, -4.6, 18, 2.2);
  for (const [rx, ry] of [[0, -8], [0, 5], [0, 8.6], [-6, -3.5], [6, -3.5], [-3.4, -3.5], [3.4, -3.5]]) { c.fillStyle = '#b8b0a4'; c.beginPath(); c.arc(rx, ry, .38, 0, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.arc(rx + .12, ry + .12, .2, 0, TAU); c.fill(); }
  for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(255,240,220,.18)'; c.lineWidth = .15; const sx = -6 + (i * 37 % 12), sy = -8 + (i * 53 % 17); c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 1.4, sy + .9); c.stroke(); }
  c.restore();
  body(); c.strokeStyle = '#2c2824'; c.lineWidth = 1.7; c.stroke(); c.strokeStyle = 'rgba(210,200,185,.4)'; c.lineWidth = .35; c.stroke();
  c.strokeStyle = 'rgba(6,5,4,.95)'; c.lineWidth = .45; c.stroke();
  const bg = c.createRadialGradient(-.8, -4.4, .2, 0, -3.5, 2.3); bg.addColorStop(0, '#d8d0c4'); bg.addColorStop(1, '#3a3632'); c.fillStyle = bg; c.beginPath(); c.arc(0, -3.5, 2.2, 0, TAU); c.fill(); c.strokeStyle = 'rgba(6,5,4,.95)'; c.lineWidth = .4; c.stroke();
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
