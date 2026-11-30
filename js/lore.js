'use strict';
// =====================================================================
// HEART SOULS - lore: the kingdom of Kenem, its ten fallen kings, the people on the road and every boss line
// =====================================================================
// The story in short: Kenem was built around the Sacred Water. Its roads follow the old works that carried that
// water across the kingdom: a pass, a weir, an orrery, a chapel well, a quarry, a beacon, a sun well, a gate,
// a river tithe and an abbey that kept the names of everyone allowed to drink. Ten rulers drank from the spring
// and would not let go. They shut the works, the water soured, and they rotted with their land. The player is
// the Soul: a warrior who died defending Kenem and was woken by the last clean drop. In a fight the Soul's
// soul leaves the body as a heart, which is what you steer. The goal: bring down every former ruler and drink
// from the Sacred Water, so that a new and kinder world can begin.

const LORE_INTRO = [
  { h: 'Kenem', p: 'Long ago the kingdom of <b>Kenem</b> grew up around a spring called the <b class="t">Sacred Water</b>. Its roads followed the old works that carried that water to every town: weirs and wells, gates and channels of cut stone.' },
  { h: 'The kings', p: 'Ten kings and queens drank from the spring and would not let go. They shut the works and kept the water for themselves, until it <b class="r">soured</b>. What sits on the thrones now is a <b>hollow echo</b> of who they were.' },
  { h: 'The Soul', p: 'You fell defending Kenem. The last clean drop of the Sacred Water found your grave and woke you, hollow but for one thing: the <b class="r">heart</b> still burning in your chest. Guard it. While it burns, you rise again.' },
  { h: 'Your task', p: 'Walk the old roads. Bring down every fallen ruler. Then drink from the Sacred Water, and let a <b class="g">kinder world</b> begin.' },
];
const LORE_ENDING = [
  { h: 'The last king falls', p: 'The King They Wrote Out comes apart like wet paper. Beneath the abbey, under the Shut Book, the <b class="t">Sacred Water</b> still glows.' },
  { h: 'You drink', p: 'It tastes of rain and iron. For a moment you see Kenem as it was meant to be: open gates, full wells, and no thrones at all.' },
  { h: 'A new world', p: 'The water runs down the old works again, through every weir and gate. Somewhere a bell rings that has not rung in four hundred years. The world begins anew, <b class="g">kinder this time</b>.' },
  { h: 'But...', p: 'The water remembers every ruler who ever drank it. Their echoes rise again, stronger and hungrier than before. The Soul walks on: <b class="r">a new journey begins</b>.' },
];

// the ten fallen kings (the final boss of each chapter)
const KINGS = [
  { was: 'King Oswin of the Knots', story: 'Oswin swore to let the snowmelt run down to the lowlands, and tied a red knot on the pass for every oath. When the water soured he broke them one by one, tied the pass shut behind them, and bound himself to the Oathstone so that he could never fall.',
    lines: { start: ['Every knot on this pass is an oath. I kept none of them.', 'Turn back, Soul. This road is tied.'], idle: ['I do not fall. I have never fallen.', 'The lowlands begged for water. The knots held.'],
      hurt: ['One thread snaps. A thousand hold.', 'Pull all you like. I hold.'], half: ['Then I will bind you into the bridge with the rest!'], low: ['The knots... are slipping...'], death: 'At last... I may let go...' } },
  { was: 'Queen Ysolde of the Weir', story: 'Ysolde was trusted to share the mountain water among the lower towns. One by one she shut the gates and called it keeping, while the towns below dried to dust. The copper walls of the weir still mark how high the water rose behind her.',
    lines: { start: ['Every gate is shut, little one. Every one.', 'Hush now. Mother is keeping the water.'], idle: ['They would have wasted it. I kept it.', 'Listen. The water is rising.'],
      hurt: ['You cracked my glass!', 'Wicked, wicked child.'], half: ['Then drown in all that I kept!'], low: ['Open... the gates...'], death: 'Let it run... let all of it run...' } },
  { was: 'Regent Calder of the Orrery', story: 'All of Kenem set its sluices and tides by Calder’s great orrery. When the water soured the gauges below stood still, yet the regent turns his brass rings to this day, waiting for a star that will not rise.',
    lines: { start: ['You are late, Soul. Everything is late.', 'The orbit is closing. Step inside.'], idle: ['Tick. Tick. Nothing moves.', 'I counted every tide. Not one came.'],
      hurt: ['You knocked a planet loose!', 'A gear out of its place!'], half: ['WIDER! Open the iris!'], low: ['The stars... have all gone out...'], death: 'The last orbit... closes...' } },
  { was: 'Queen Ilse the Lamplighter', story: 'Ilse poured water from the pilgrims’ well into bowls beneath the chapel lamps, one cup for every soul who came. Then she charged for the water, and after that for the light. Her moths keep the vigil still, long after the last wick went out.',
    lines: { start: ['A candle for your soul? That costs extra.', 'Kneel, Soul. The moths are watching.'], idle: ['The light was free once. That was a mistake.', 'Pray louder. I cannot hear you.'],
      hurt: ['You snuffed a candle!', 'The moths will remember that.'], half: ['Then burn! Burn bright!'], low: ['Who will light the lamps... when I am gone...'], death: 'Let the moths... have the light...' } },
  { was: 'King Doran the Coin-Counter', story: 'Doran’s quarry cut the lead seals that rationed every drop in Kenem. He kept counting what each town owed until nothing was left to pay with, and then he sealed the mountain itself, with himself inside.',
    lines: { start: ['Everything has a price. Even you.', 'Your soul is worth... oh, three seals. Perhaps two.'], idle: ['Paid in full, Soul. Always paid in full.', 'I sealed this mountain. Twice.'],
      hurt: ['That will cost you!', 'Do you know what this crown cost me?'], half: ['I will spend EVERYTHING to stop you!'], low: ['Take the seals! Take them all!'], death: 'Worth... less... than I thought...' } },
  { was: 'King Maelis of the Tides', story: 'For a hundred years Maelis lit the beacon that guided the water barges home. When the water soured he turned his green light onto the rocks, and kept whatever the sea washed ashore.',
    lines: { start: ['Follow my light, little ship.', 'The sea takes everyone in the end.'], idle: ['Can you hear the bells beneath the waves?', 'The tide always comes back. So do I.'],
      hurt: ['Salt in my wounds!', 'You row well, for a dead man.'], half: ['Then DROWN with all the rest!'], low: ['The light... is going out...'], death: 'Guide them home... someone... guide them home...' } },
  { was: 'King Ashur the Sun-Crowned', story: 'Kenem read the shadow in the sun well to find the water hidden beneath the dunes. Ashur hated the night, so he swallowed the noon itself. Since then the well casts no shadow, and a black sun hangs where the day should be.',
    lines: { start: ['Kneel in my shadow, Soul.', 'I ate the noon. You may have the dark.'], idle: ['No noon will ever come again.', 'The day is mine. All of it.'],
      hurt: ['You dare cast a shadow on ME?', 'A scratch on a god!'], half: ['Then let it be night forever!'], low: ['Give me back the light... please...'], death: 'The sun... rises... without me...' } },
  { was: 'King Teodor the Player', story: 'Each spring the first water was carried up Teodor’s stairs in a lacquered bowl, and the whole city applauded. He came to love the applause more than the water. Now he wears a mask for every face that ever cheered him, and dances with all of them at once.',
    lines: { start: ['Ah! An audience!', 'Applaud, Soul. Everyone applauds.'], idle: ['Louder! I cannot hear you clapping.', 'Every mask is me. Every face is mine.'],
      hurt: ['You missed your cue!', 'Booing? At ME?'], half: ['Encore! ENCORE!'], low: ['The lanterns... are dimming...'], death: 'Take a bow... for me...' } },
  { was: 'King Hollis of the Tithe', story: 'At the river mouth Hollis took the water tithe in wicker baskets full of silver sinkers. He spent each tithe before it was paid. Now he is forever in arrears, weaving his debts into a loom that never stops.',
    lines: { start: ['You owe me, Soul. Everyone owes me.', 'Pay the tithe.'], idle: ['The river forgets no debt.', 'Silver sinks. So will you.'],
      hurt: ['That is not payment!', 'Interest, Soul! Interest!'], half: ['I will collect EVERYTHING!'], low: ['The baskets... are empty...'], death: 'All debts... forgiven...' } },
  { was: 'King Aldus the First', story: 'The abbey kept the names of all who were allowed to drink from the Sacred Water. Aldus struck out every name but his own, until the monks wrote him out instead. Ink still weeps from the cliffs where his name once stood.',
    lines: { start: ['So. The last page arrives.', 'Your name is not in my book.'], idle: ['The water belongs to the crown. It is written.', 'I struck out a thousand names. Yours is next.'],
      hurt: ['You tear my pages!', 'An unwritten wound!'], half: ['Then I will WRITE YOU OUT!'], low: ['The ink... is fading...'], death: 'Drink, then... and write it better than I did...' } },
];

// one person beside the road in every chapter; you can speak to them once you reach their spot.
// Their last page always says how the chapter's king opens its fight (its relic) and what its own attack wants.
const NPCS = [
  [{ name: 'Iven, the Last Knotter', role: 'Rope-maker of the pass', img: 'npc/01', pages: ['Awake, are you? Good. The water does that now and then. It wakes the ones who still care.', 'This is Kenem, or what is left of it. Ten rulers drank the Sacred Water and none would let go. Every red knot on this pass is one of King Oswin’s oaths. He broke every one.', 'He waits at the Oathstone and thinks he cannot fall. When he binds you to his threads, slide along yours and hop to the next before a knot runs down it. Watch which threads glow.'] }],
  [{ name: 'Sela, the Water Reader', role: 'Surveyor of the weir', img: 'npc/02', pages: ['I read the water in the copper. Every green line is how high it rose while the gates stood shut.', 'Queen Ysolde shut them one by one. The towns below dried to dust, and she called it keeping.', 'She floods every gate but one. When that gate begins to close, the next dry lane opens: go before the old one fills. Her glass bursts where it lands, so watch where each pane falls.'] }],
  [{ name: 'Mara, Keeper of the Air', role: 'Last engineer of the orrery', img: 'npc/03', pages: ['Breathe slowly up here. There is not much air left.', 'Kenem set its tides by this machine. The regent still turns the rings, though nothing below has moved in a hundred years.', 'Stand between the orbits of his planets; a ring that glows white turns back. When they stop, the sun fires down the red line. And when the iris closes, find the gap. He always leaves one, out of habit.'] }],
  [{ name: 'Ada of the Last Vigil', role: 'Candle-keeper', img: 'npc/04', pages: ['The pilgrims used to pour the water into bowls beneath these lamps. One cup each. Only one.', 'Then Queen Ilse charged for the water, and then for the light. Her moths are all that keep her vigil now.', 'Her bearer walks a marked path, and its wax burns where it drips: keep off the path. When the moths scatter, they leave two gaps. Be standing in one of them.'] }],
  [{ name: 'Hedd, the Tally Clerk', role: 'Keeper of the ledgers', img: 'npc/05', pages: ['Halfway, Soul. The kings ahead are older, and older means stronger.', 'This quarry cut the lead seals that rationed every drop in Kenem. King Doran still counts what everyone owes him.', 'Coins fall into his two scales, and the heavier pan crashes down over its half of the floor. Count with him, and stand on the lighter side. His boulders roll in rows; one row is always open.'] }],
  [{ name: 'Orris, the Sounder', role: 'Sounder of the causeway', img: 'npc/06', pages: ['I sound the depths for ships that no longer come.', 'King Maelis guided the water barges home for a hundred years. Then he turned his light on the rocks.', 'His lamp fills the ring around you with light: step out of the beam, or hide in a stone’s shadow. When his great beam sweeps the causeway, stay behind it, never in front.'] }],
  [{ name: 'Sen, the Shadow Measurer', role: 'Reader of the sun well', img: 'npc/07', pages: ['We used to find the water under the dunes by the shadow in the sun well.', 'King Ashur swallowed the noon. Since then there have been no shadows, only dusk, and a black sun where the day should be.', 'His black sun pulls at you and spins out arms of cinders: slip between the arms. When it gulps, it flares a ring with three gaps. When the sky dims, a wheel of fire turns across the floor: move with its turning and slip between its arms.'] }],
  [{ name: 'Tao, the Mask Mender', role: 'Maker of masks', img: 'npc/08', pages: ['Every spring the first water went up these stairs in a lacquered bowl. The whole city came to watch.', 'King Teodor loved the watching more than the water. Now he wears a mask for every face that ever applauded him.', 'His dancers step on every beat, and the glowing stud is the next step. When a mask changes face, its dancer turns. His lanterns fall like a curtain: look for the space between them.'] }],
  [{ name: 'Nell of the Ferries', role: 'Ferry-woman', img: 'npc/09', pages: ['Two kings remain after this one, Soul. The air grows heavy this close to the old heart of Kenem.', 'King Hollis took the water tithe in baskets of silver sinkers, and spent it all before it was paid.', 'His loom pulls two sets of threads taut in turn: leave the threads that redden. The shuttle flies along the marked row. His silver bounces once. Never twice.'] }],
  [{ name: 'Elin, the Unbinder', role: 'Last scribe of the abbey', img: 'npc/10', pages: ['This is the end of the road. The abbey kept the names of everyone who was allowed to drink.', 'King Aldus struck out every name but his own, until the monks wrote him out. He guards the Sacred Water still.', 'He strikes out the rows marked red, then whole columns; at the end only one square stays clean. Find it early. Beat him, and the water is yours. When you drink, do not ask for power. Ask for an ending.'] }],
];
// the travelling merchant: the same peddler waits in every chapter
let MERCHANT_NAME = 'The Salt Peddler';
const MERCHANT_LINES = [
  'Salt for the road, souls for the salt. A simple trade, friend.',
  'The weir took my boat. It did not take my pack.',
  'Up here everything floats a little. The prices too.',
  'The candles are free. Nothing else is.',
  'Lead seals, copper coins... I only take souls now.',
  'Everything here washed ashore. Some of it is still wet.',
  'Hot sand, cold prices. Have a look.',
  'Masks, bowls, the odd blade. All very well made.',
  'The river owes me. You do not. Not yet.',
  'Last shop before the end, Soul. Spend it all. Where you are going, souls are worth nothing.',
];

// the shared lines (servants and creatures of the soured kingdom), plus a few per area
const TAUNTS = {
  start: ['Another corpse that will not stay down.', 'The king pays well for hearts like yours.', 'You smell of grave dirt, Soul.', 'Back to your grave. I will show you the way.',
    'The water is sour, and so are we.', 'No one walks this road anymore.', 'The king said you would come.', 'You are a long way from your coffin.'],
  hit: ['Back to the grave!', 'Did that sting, dead one?', 'One crack closer.', 'Your heart is slowing.', 'Down you go!', 'The king will hear of this!'],
  hurt: ['The water... it burns!', 'You cut like an old blade.', 'Lucky.', 'That one was for the king!', 'Gah! Clean water!', 'Not bad, for a dead one.'],
  half: ['The king\'s curse makes me strong!', 'Enough! No more games!', 'Now you see what the sour water does!', 'I will not fail my king!'],
  low: ['Tell the king... I tried...', 'Not... like this...', 'The water... is leaving me...', 'Mercy, Soul...'],
  idle: ['Kenem is ours now.', 'Dodge, little soul, dodge!', 'The king is watching.', 'Tick tock, Soul.', 'You cannot save this place.', 'Everything here rots. You too.'],
  win: ['Rest again, Soul.'],
};
const AREA_LINES = [
  ['No one crosses the Knotted Pass.', 'The knots hold. You will not.'], ['The gates are shut, Soul.', 'The weir keeps what it takes.'],
  ['The orbit has no room for you.', 'Up here, no one hears you fall.'], ['The moths will have your light.', 'Quiet. This is a vigil.'],
  ['Pay the seal, dead one.', 'Every stone here is owed.'], ['The tide brings us gifts. Like you.', 'Follow the light. Into the rocks.'],
  ['No noon for you, Soul.', 'Here the dusk lasts forever.'], ['Applaud, or be applauded.', 'The mask suits you.'],
  ['Pay the tithe.', 'The river keeps every debt.'], ['Your name is not in the books.', 'The first king forbids you.'],
];
// the secret bosses: things that crawled out of the soured water
const BOSS_LINES = {
  straw: ['Do not touch my hair!', 'I scared the crows from the king\'s fields. Now I scare everything.'],
  purse: ['Your souls smell delicious.', 'The sour water made me rich. And hungry.'],
  hushback: ['Shhhh...', '...'],
  pear: ['Ripe for the picking.', 'Every branch remembers.', 'Fall, little fruit!'],
  kite: ['Hehehehe!', 'The wind is on MY side!'],
  clam: ['Hee hee! Come closer!', 'The water made me big. Come closer...'],
  hare: ['Let us play shadows.', 'Out goes the candle.'],
  chorus: ['WE SING YOUR END!', 'All together now!', 'We sang for the kings. Now we sing for you.'],
  stitch: ['I will sew you shut.', 'Hold still for the needle.'],
  cushion: ['Boing! Boing!', 'Sit down, please! The king\'s chair is so comfortable!'],
  gecko: ['Old skin, new me.', 'Thhhhp!'],
  bishop: ['Repent.', 'The door is closing.', 'Both my faces judge you.'],
  curtain: ['The show must go on.', 'Curtain call!'],
  matron: ['Which face do you like best?', 'Smile for Mother.'],
  noodle: ['HAHAHAHA!', 'Want to see a trick?', 'I am the punchline!'],
};
const DEATH_LINES = ['No... NO...!', 'The water... leaves me...', 'I... am... unmade...'];
// which line a boss says: kings have their own for everything, servants mix shared and area lines
function taunt(id, kind) {
  const B = BOSSES[id] || {};
  if (B.king != null) { const L = KINGS[B.king].lines; if (kind === 'win') return tl('Kneel, Soul. Forever.'); const own = L[kind]; if (own && own.length) return pick(own); return pick(TAUNTS[kind] || TAUNTS.idle); }
  const own = BOSS_LINES[id] || [], area = B.area != null ? AREA_LINES[B.area] : [];
  const pool = kind === 'start' ? own.concat(area, TAUNTS.start) : kind === 'idle' ? own.concat(TAUNTS.idle) : TAUNTS[kind] || TAUNTS.idle;
  return pick(pool);
}
