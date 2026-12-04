'use strict';
// =====================================================================
// SILENT SOULS v74 - tiers: the upgrade stones are told apart by colour (the user's order): grey for the first steps,
// then blue, green, purple, and gold for the last. Each stone is named by its colour, painted in it, framed in it, and
// its label says its tier instead of a rarity. A stone's rarity only ever coloured it (no price or drop rule reads it),
// so the stones get five rarity slots of their own (7-11) after the six the arms use.
// =====================================================================
const HS_TIER = {
  shard: { t: 1, col: '#a7abb1', en: 'Grey Hushstone', de: 'Grauer Schweigestein',
    d: ['The commonest hushstone. The Smith reinforces a weapon with it from +0 to +3.', 'Der häufigste Schweigestein. Der Schmied verstärkt damit eine Waffe von +0 bis +3.'] },
  lshard: { t: 2, col: '#5a96e8', en: 'Blue Hushstone', de: 'Blauer Schweigestein',
    d: ['The Smith reinforces a weapon with it from +3 to +6.', 'Der Schmied verstärkt damit eine Waffe von +3 bis +6.'] },
  chunk: { t: 3, col: '#5cc474', en: 'Green Hushstone', de: 'Grüner Schweigestein',
    d: ['The Smith reinforces a weapon with it from +6 to +9.', 'Der Schmied verstärkt damit eine Waffe von +6 bis +9.'] },
  twinkle: { t: 4, col: '#ad78ea', en: 'Purple Hushstone', de: 'Violetter Schweigestein',
    d: ['Unique arms, the epic and legendary ones and their catalysts, are reinforced with it up to +4.', 'Einzigartige Waffen, die epischen und legendären und ihre Katalysatoren, werden damit bis +4 verstärkt.'] },
  slab: { t: 5, col: '#e6b648', en: 'Gold Hushstone', de: 'Goldener Schweigestein',
    d: ['Only kings keep it. It takes any weapon through its last step: to +10, or to +5 for unique arms.', 'Nur Könige besitzen ihn. Er bringt jede Waffe über ihre letzte Stufe: auf +10, oder auf +5 bei einzigartigen Waffen.'] },
};
for (const k in HS_TIER) {
  const T = HS_TIER[k], de = typeof LANG !== 'undefined' && LANG === 'de';
  RHEX[6 + T.t] = T.col; RAR[6 + T.t] = (de ? 'Rang ' : 'Tier ') + T.t;
  if (MATS[k]) Object.assign(MATS[k], { r: 6 + T.t, name: de ? T.de : T.en, desc: T.d[de ? 1 : 0] });
}
// the Smith's line about them
KEEPERS.smith.lines = KEEPERS.smith.lines.map((l) => (/^Shards for the first steps/.test(l) ? 'Grey stone for the first steps, then blue, then green. Gold for the last. That is the whole craft.' : l));
if (typeof LANG !== 'undefined' && LANG === 'de') DE['Grey stone for the first steps, then blue, then green. Gold for the last. That is the whole craft.'] = 'Grauer Stein für die ersten Schritte, dann blauer, dann grüner. Gold für den letzten. Das ist das ganze Handwerk.';

// the stones keep their shapes (the shape grows with the tier) and take their tier's colour
Object.assign(RL_STONE, {
  shard(c) { rlShadow(c, 1, 28, 16); rlRock(c, [[-6, -28], [8, -24], [16, 4], [8, 26], [-8, 24], [-15, 0]], '#8e9399', 'shard'); },
  lshard(c) { rlGlow(c, 0, 0, 40, '#5aa0ff', .22); rlShadow(c, 1, 30, 20); rlRock(c, [[-8, -30], [10, -26], [22, -4], [16, 22], [-2, 28], [-20, 16], [-22, -8]], '#4a72b8', 'lshard', '#9fd2ff'); },
  chunk(c) { rlGlow(c, 0, 0, 42, '#5cd67a', .24); rlShadow(c, 1, 31, 26); rlRock(c, [[-18, -26], [8, -30], [28, -12], [28, 14], [12, 28], [-16, 28], [-30, 8], [-28, -14]], '#4a8a56', 'chunk', '#b0ffbe'); },
  twinkle(c) { // a rough stone with a star of light caught inside it
    rlGlow(c, 0, 0, 44, '#b884ff', .42); rlShadow(c, 1, 29, 20);
    rlRock(c, [[-6, -28], [14, -22], [24, 0], [12, 24], [-10, 26], [-24, 8], [-20, -16]], '#6a4a96', 'twinkle');
    c.save(); c.globalCompositeOperation = 'lighter'; rlGlow(c, 0, 0, 20, '#e8d4ff', .85); c.restore();
    rlSpark(c, 0, 0, 13); rlSpark(c, 9, -10, 4, .8); rlSpark(c, -9, 11, 3, .7);
  },
  slab(c) { // a flat carved tablet of gold, light in its runes
    rlGlow(c, 0, 0, 46, '#ffc848', .42); rlShadow(c, 1, 31, 30);
    rlRock(c, [[-26, -24], [22, -28], [30, 18], [-22, 26]], '#b88a2e', 'slab');
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,236,170,.95)'; c.shadowColor = '#ffd060'; c.shadowBlur = 6; c.lineWidth = 1.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-12, -12); c.lineTo(-12, 8); c.moveTo(-12, -2); c.lineTo(-4, -10); c.moveTo(2, -14); c.lineTo(2, 10); c.lineTo(10, 4); c.moveTo(14, -12); c.lineTo(10, -4); c.lineTo(16, 2); c.stroke(); c.restore();
  },
});
