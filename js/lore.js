'use strict';
// =====================================================================
// HEART SOULS - lore: the kingdom of Kenem, its ten fallen kings, the people on the road and every boss line
// =====================================================================
// The story in short: Kenem was built around the Sacred Water. Its roads follow the old works that carried that
// water across the kingdom: a pass, a weir, an orrery, a chapel well, a quarry, a beacon, a sun well, a gate,
// a river tithe and an abbey that kept the names of everyone allowed to drink. Ten rulers drank from the spring
// and would not let go. They shut the works, the water soured, and they rotted with their land. The player is
// the Risen: a warrior who died defending Kenem and was woken by the last clean drop. In a fight the Risen's
// soul leaves the body as a heart, which is what you steer. The goal: bring down every former ruler and drink
// from the Sacred Water, so that a new and kinder world can begin.

const LORE_INTRO = [
  { h: 'Kenem', p: 'Long ago, the kingdom of <b>Kenem</b> grew around a spring called the <b class="t">Sacred Water</b>. Its roads followed the old works that carried that water to every town.' },
  { h: 'The kings', p: 'Ten kings and queens drank from it and would not let go. They shut the works and kept the water for themselves until it <b class="r">soured</b>. What sits on the thrones now is only a <b>hollow copy</b> of who they were.' },
  { h: 'The Risen', p: 'You died defending Kenem. The last clean drop of the Sacred Water found your grave and woke you. In battle your soul leaves your body as a <b class="r">heart</b>. Keep it safe.' },
  { h: 'Your task', p: 'Walk the old roads. Bring down every fallen king. Then drink from the Sacred Water, and let a <b class="g">new, more peaceful world</b> be born.' },
];
const LORE_ENDING = [
  { h: 'The last king falls', p: 'The King They Wrote Out comes apart like wet paper. Beneath the abbey, under the Shut Book, the <b class="t">Sacred Water</b> still glows.' },
  { h: 'You drink', p: 'It tastes of rain and iron. For a moment you see Kenem as it was meant to be: open gates, full wells, no thrones at all.' },
  { h: 'A new world', p: 'The water runs down the old works again, through every weir and gate. Somewhere a bell rings that has not rung in four hundred years. The world begins again, <b class="g">kinder this time</b>.' },
  { h: 'But...', p: 'The water remembers every king who drank it. Their echoes rise again, stronger and angrier. The Risen walks once more: <b class="r">a new Journey begins</b>.' },
];

// the ten fallen kings (the final boss of each chapter)
const KINGS = [
  { was: 'King Oswin of the Knots', story: 'Oswin tied a red knot for every promise to keep the snowmelt running through the Oathstone. When the water soured, he tied the pass shut, and then tied himself to the stone so he could never fall.',
    lines: { start: ['Every knot here is a promise. I kept none.', 'Turn back, Risen. The pass is tied.'], idle: ['I do not fall. I never fall.', 'The lowlands begged. The knots held.'],
      hurt: ['A thread snaps. There are thousands more.', 'You pull, I hold.'], half: ['Then I will tie you into the bridge!'], low: ['The knots... are slipping...'], death: 'At last... I can let go...' } },
  { was: 'Queen Ysolde of the Weir', story: 'Ysolde was trusted to share the mountain water between the lower towns. One by one she shut the gates, and the copper still records how high the water rose behind them.',
    lines: { start: ['Every gate is shut, little one. Every one.', 'Hush now. Mother keeps the water.'], idle: ['The towns were greedy. I was not.', 'Listen to the water rise.'],
      hurt: ['You crack my glass!', 'Naughty child.'], half: ['Then drown in what I kept!'], low: ['Open... the gates...'], death: 'Let it run... let it all run...' } },
  { was: 'Regent Calder of the Orrery', story: 'Kenem set its sluices and tides by Calder’s great orrery. When the water soured, the dials below stopped, but the regent still turns the iris, waiting for a star that never comes.',
    lines: { start: ['You are late, Risen. Everything is late.', 'The orbit closes. Step inside.'], idle: ['Tick. Tick. Nothing moves.', 'I counted every tide. None came.'],
      hurt: ['You knocked a planet loose!', 'A gear out of place.'], half: ['WIDER! The iris opens!'], low: ['The stars... have gone out...'], death: 'The last orbit... ends...' } },
  { was: 'Queen Ilse the Lamplighter', story: 'Ilse poured water from the pilgrim well into bowls beneath the chapel lamps. Later she charged for the water, then for the light. The moths still keep her vigil, long after the last wick went out.',
    lines: { start: ['A candle for your soul? It costs extra.', 'Kneel, Risen. The moths are watching.'], idle: ['The light was free once. That was a mistake.', 'Pray louder. I cannot hear you.'],
      hurt: ['You snuffed a candle!', 'The moths will remember that.'], half: ['Burn, then! Burn bright!'], low: ['Who will light the lamps... when I am gone...'], death: 'Let the moths... have the light...' } },
  { was: 'King Doran the Coin-Counter', story: 'Doran’s quarry cut the lead seals that rationed water across Kenem. He kept counting what each town owed until nothing was left to pay with, and then he sealed the mountain itself.',
    lines: { start: ['Everything has a price. Even you.', 'Your soul is worth, oh... three seals.'], idle: ['Paid in full, Risen. Always paid in full.', 'I sealed this mountain twice.'],
      hurt: ['That will cost you!', 'Do you know what I paid for this crown?'], half: ['I will spend EVERYTHING to stop you!'], low: ['Take the seals! Take them all!'], death: 'Worth... less... than I thought...' } },
  { was: 'King Maelis of the Tides', story: 'Maelis lit the beacon to guide the water barges home. When the water soured, he turned the green light on the rocks and kept whatever washed ashore.',
    lines: { start: ['Follow my light, little ship.', 'The sea takes everyone in the end.'], idle: ['Do you hear the bells under the waves?', 'The tide always comes back. So do I.'],
      hurt: ['Salt in my wounds!', 'You row well for a dead man.'], half: ['Then DROWN with the rest of them!'], low: ['The light... is going out...'], death: 'Guide them home... someone... guide them...' } },
  { was: 'King Ashur the Sun-Crowned', story: 'Kenem read the sun well to find the water hidden under the dunes. Ashur hated the night, so he swallowed the noon itself. Since then the gauge casts no shadow.',
    lines: { start: ['Kneel in my shadow, Risen.', 'I ate the noon. You get the dark.'], idle: ['No noon will ever come again.', 'The day is mine. All of it.'],
      hurt: ['You dare cast a shadow on ME?', 'A scratch on a god!'], half: ['Then let it be eternal NIGHT!'], low: ['Give me the light back... please...'], death: 'The sun... is rising... without me...' } },
  { was: 'King Teodor the Player', story: 'Each spring the first water was carried up Teodor’s stairs in a lacquered bowl, and the city applauded. He came to love the applause more than the water, and in the end he wore a mask for every face in the crowd.',
    lines: { start: ['Ah, an audience!', 'Applaud, Risen. Everyone applauds.'], idle: ['Louder! I cannot hear you clapping.', 'Every mask is me. Every face is mine.'],
      hurt: ['You missed your cue!', 'Booing? At ME?'], half: ['Encore! ENCORE!'], low: ['The lanterns... are dimming...'], death: 'Take a bow... for me...' } },
  { was: 'King Hollis of the Tithe', story: 'At the river mouth Hollis collected the water tithe in wicker baskets full of silver sinkers. He spent it before it was paid, and now he is forever in arrears, still weighing what he is owed.',
    lines: { start: ['You owe me, Risen. Everyone owes me.', 'Pay the tithe.'], idle: ['The river keeps every debt.', 'Silver sinks. So will you.'],
      hurt: ['That is not payment!', 'Interest, Risen. Interest!'], half: ['I will collect EVERYTHING!'], low: ['The baskets... are empty...'], death: 'All debts... forgiven...' } },
  { was: 'King Aldus the First', story: 'The abbey kept the names of everyone allowed to draw from the Sacred Water. Aldus tried to strike out every name but his own, until the monks wrote him out instead. Ink still leaks from the cliffs.',
    lines: { start: ['So. The last page arrives.', 'Your name is not in my book.'], idle: ['The water belongs to the crown. It is written.', 'I struck out a thousand names. Yours is next.'],
      hurt: ['You tear my pages!', 'An unwritten wound!'], half: ['Then I will WRITE YOU OUT!'], low: ['The ink... is fading...'], death: 'Drink, then... and write it better...' } },
];

// one person beside the road in every chapter; you can speak to them once you reach their spot
const NPCS = [
  [{ name: 'Iven, the Last Knotter', role: 'Rope-maker of the pass', img: 'npc/01', pages: ['You woke up, did you? Good. The water does that now and then. Wakes the ones who still care.', 'This is Kenem, or what is left of it. Ten kings drank the Sacred Water and none of them would let go. Every red knot on this pass is one of King Oswin’s promises. He broke them all.', 'He waits at the Oathstone. He thinks he cannot fall. Prove him wrong.'] }],
  [{ name: 'Sela, the Water Reader', role: 'Surveyor of the weir', img: 'npc/02', pages: ['I read the water in the copper. Every line is how high it rose while the gates were shut.', 'Queen Ysolde shut them one by one. The towns below dried out, and she called it keeping.', 'She waits in the Throat of Glass. Her water hits hard. Watch where it breaks.'] }],
  [{ name: 'Mara, Keeper of Air', role: 'Last engineer of the orrery', img: 'npc/03', pages: ['Breathe slowly up here. There is not much air left.', 'Kenem set its tides by this machine. The regent still turns the iris, though nothing below has moved in a hundred years.', 'When the iris closes, find the gap. There is always one. He built it that way, out of habit.'] }],
  [{ name: 'Ada of the Last Vigil', role: 'Candle-keeper', img: 'npc/04', pages: ['The pilgrims used to pour the water into bowls under these lamps. One cup each. Just one.', 'Then Queen Ilse charged for the water, and then for the light. The moths are all that still keep her vigil.', 'Her moths come in waves. Do not chase the light. Wait for the dark between them.'] }],
  [{ name: 'Hedd, the Tally Clerk', role: 'Keeper of the ledgers', img: 'npc/05', pages: ['Halfway, Risen. The kings ahead are older, and older means stronger.', 'This quarry cut the lead seals that rationed every drop in Kenem. King Doran still counts what everyone owes him.', 'He will try to bury you in his debts. Keep moving. The rocks fall in rows.'] }],
  [{ name: 'Orris, the Sounder', role: 'Sounder of the causeway', img: 'npc/06', pages: ['I measure the depth for ships that no longer come.', 'King Maelis guided the water barges home for a hundred years. Then he turned his light on the rocks.', 'His beam sweeps the whole causeway. Stay behind it, never in front.'] }],
  [{ name: 'Sen, Shadow Measurer', role: 'Reader of the sun well', img: 'npc/07', pages: ['We used to measure the water under the dunes by the shadow in the sun well.', 'King Ashur ate the noon. There have been no shadows since, only dusk.', 'When he takes the light, watch the fire around your heart. It is all you will see.'] }],
  [{ name: 'Tao, the Mask Mender', role: 'Maker of masks', img: 'npc/08', pages: ['Every spring the first water went up these stairs in a lacquered bowl. The whole city came to watch.', 'King Teodor loved the watching more than the water. Now he wears a mask for every face that ever applauded him.', 'His lanterns fall like a curtain. Look for the space between them.'] }],
  [{ name: 'Nell of the Ferries', role: 'Ferry-woman', img: 'npc/09', pages: ['Two kings left after this one, Risen. The air is thick so close to the old heart of Kenem.', 'King Hollis took the water tithe in baskets of silver sinkers. He spent it all before it was paid.', 'He throws his silver high. It bounces once. Never twice.'] }],
  [{ name: 'Elin, the Unbinder', role: 'Last scribe of the abbey', img: 'npc/10', pages: ['This is the end of the road. The abbey kept the names of everyone allowed to drink.', 'King Aldus struck out every name but his own, until the monks wrote him out. He guards the Sacred Water still.', 'Beat him, and the water is yours. When you drink, do not ask for power. Ask for an ending.'] }],
];
// the travelling merchant: the same peddler waits in every chapter
let MERCHANT_NAME = 'The Salt Peddler';
const MERCHANT_LINES = [
  'Salt for the road, souls for the salt. Simple trade, friend.',
  'The weir took my boat. It did not take my pack.',
  'Up here everything floats a little. Prices too.',
  'Candles are free. Everything else is not.',
  'Lead seals, copper coins... I only take souls now.',
  'Everything here washed ashore. Some of it is still wet.',
  'Hot sand, cold prices. Have a look.',
  'Masks, bowls, the odd blade. All very well made.',
  'The river owes me. You do not. Not yet.',
  'Last shop before the end, Risen. Spend it all. Where you go, souls are useless.',
];

// the shared lines (servants and creatures of the soured kingdom), plus a few per area
const TAUNTS = {
  start: ['Another corpse that would not stay down.', 'The king will pay well for your heart.', 'You smell of grave dirt, Risen.', 'Back to your grave. I will show you the way.',
    'The water is sour, and so are we.', 'No one walks this road anymore.', 'The king said you would come.', 'You are a long way from your coffin.'],
  hit: ['Back to the grave!', 'Did that sting, dead one?', 'One crack closer.', 'Your heart is slowing.', 'Down you go!', 'The king will hear of this!'],
  hurt: ['The water... it burns!', 'You cut like an old blade.', 'Lucky.', 'That one is for the king!', 'Gah! Clean water!', 'Not bad for a dead one.'],
  half: ['The king\'s curse makes me strong!', 'Enough! No more games!', 'Now you see what the sour water does!', 'I will not fail my king!'],
  low: ['Tell the king... I tried...', 'Not... like this...', 'The water... is leaving me...', 'Mercy, Risen...'],
  idle: ['Kenem is ours now.', 'Dodge, little soul, dodge!', 'The king is watching.', 'Tick tock, Risen.', 'You cannot save this place.', 'Everything here rots. You too.'],
  win: ['Rest again, Risen.'],
};
const AREA_LINES = [
  ['No one crosses the Knotted Pass.', 'The knots hold. You will not.'], ['The gates are shut, Risen.', 'The weir keeps what it takes.'],
  ['The orbit has no room for you.', 'Out here, no one hears you fall.'], ['The moths will have your light.', 'Quiet. This is a vigil.'],
  ['Pay the seal, dead one.', 'Every stone here is owed.'], ['The tide brings us gifts. Like you.', 'Follow the light. Into the rocks.'],
  ['No noon for you, Risen.', 'The dusk is forever here.'], ['Applaud, or be applauded.', 'The mask fits you well.'],
  ['Pay the tithe.', 'The river keeps every debt.'], ['Your name is not in the books.', 'The first king forbids you.'],
];
// the secret bosses: things that crawled out of the soured water
const BOSS_LINES = {
  straw: ['Do not touch my hair!', 'I was a scarecrow for the king\'s fields. Now I scare everything.'],
  purse: ['Your coins smell delicious.', 'The sour water made me rich. And hungry.'],
  hushback: ['Shhhh...', '...'],
  pear: ['Ripe for the picking.', 'Every branch remembers.', 'Fall, little fruit!'],
  kite: ['Hehehehe!', 'The wind is on MY side!'],
  clam: ['Hee hee! Come closer!', 'The water made me big. Come closer.'],
  hare: ['Let us play shadows.', 'Out goes the candle.'],
  chorus: ['WE SING YOUR END!', 'All together now!', 'We sang for the kings. Now we sing for you.'],
  stitch: ['I will sew you shut.', 'Hold still for the needle.'],
  cushion: ['Boing! Boing!', 'Sit down, please! The king\'s chair is comfy!'],
  gecko: ['Old skin, new me.', 'Thhhhp!'],
  bishop: ['Repent.', 'The door is closing.', 'Both my faces judge you.'],
  curtain: ['The show must go on.', 'Curtain call!'],
  matron: ['Which face do you like?', 'Smile for mother.'],
  noodle: ['HAHAHAHA!', 'Wanna see a trick?', 'I am the punchline!'],
};
const DEATH_LINES = ['No... NO...!', 'The water... leaves me...', 'I... am... unmade...'];
// which line a boss says: kings have their own for everything, servants mix shared and area lines
function taunt(id, kind) {
  const B = BOSSES[id] || {};
  if (B.king != null) { const L = KINGS[B.king].lines; if (kind === 'win') return tl('Kneel, Risen. Forever.'); const own = L[kind]; if (own && own.length) return pick(own); return pick(TAUNTS[kind] || TAUNTS.idle); }
  const own = BOSS_LINES[id] || [], area = B.area != null ? AREA_LINES[B.area] : [];
  const pool = kind === 'start' ? own.concat(area, TAUNTS.start) : kind === 'idle' ? own.concat(TAUNTS.idle) : TAUNTS[kind] || TAUNTS.idle;
  return pick(pool);
}
