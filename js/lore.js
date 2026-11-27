'use strict';
// =====================================================================
// NERVE - lore: the kingdom of Kenem, its fallen kings, the people on the road and every boss line
// =====================================================================
// The story in short: Kenem was built around the Sacred Water, a spring that gave long life to whoever ruled.
// Fourteen kings and queens drank from it and refused to step down. They hoarded it, the water soured, and
// the kingdom rotted with them. Now they are hollow copies of who they were. The player is the Risen: a warrior
// who died defending Kenem and was woken by the last clean drop. In a fight the Risen's soul leaves the body
// as a heart, which is what you steer. The goal: bring down every former king and drink from the Sacred
// Water, so that a new and kinder world can begin.

const LORE_INTRO = [
  { h: 'Kenem', p: 'Long ago, the kingdom of <b>Kenem</b> grew around a spring called the <b class="t">Sacred Water</b>. Whoever ruled could drink from it and live for centuries.' },
  { h: 'The kings', p: 'Fourteen kings and queens drank and would not let go. They hoarded the water until it <b class="r">soured</b>. Their land rotted, and so did they. What sits on the thrones now is only a <b>cheap copy</b> of who they once were.' },
  { h: 'The Risen', p: 'You died defending Kenem. The last clean drop of the Sacred Water found your grave and woke you. In battle your soul leaves your body as a <b class="r">heart</b>. Keep it safe.' },
  { h: 'Your task', p: 'Walk the old roads. Bring down every former king. Then drink from the Sacred Water, and let a <b class="g">new, more peaceful world</b> be born.' },
];
const LORE_ENDING = [
  { h: 'The last king falls', p: 'King Aldus crumbles into loose pages. Behind him, under the abbey, the <b class="t">Sacred Water</b> still glows.' },
  { h: 'You drink', p: 'It tastes of rain and iron. For a moment you see Kenem as it was meant to be: green hills, open gates, no thrones at all.' },
  { h: 'A new world', p: 'The rot draws back like a tide. Somewhere a bell rings that has not rung in four hundred years. The world begins again, <b class="g">kinder this time</b>.' },
  { h: 'But...', p: 'The water remembers every king who drank it. Their echoes rise again, stronger and angrier. The Risen walks once more: <b class="r">a new Journey begins</b>.' },
];

// the fourteen former kings (the final boss of each chapter)
const KINGS = [
  { was: 'King Arvel the Shepherd', story: 'Arvel swore to share the Sacred Water with the mountain folk. Then he dammed the pass and let them go thirsty. His crown grew into horns.',
    lines: { start: ['I made an oath once. I forget to whom.', 'Turn back, Risen. This pass is mine.'], idle: ['The mountain folk begged too. It did not help them.', 'My flock is gone. You will do.'],
      hurt: ['Horn and bone, still standing!', 'That was a shepherd\'s trick.'], half: ['I broke every oath. I will break you too!'], low: ['The water... I only wanted more time...'], death: 'Tell the mountain folk... I am sorry...' } },
  { was: 'Queen Sefa the Clear-Eyed', story: 'Sefa feared growing old, so she turned her court to glass so they would never age. She went last, and the glass went into her bones.',
    lines: { start: ['Do you like my children? They never age.', 'Look at me. Look at how clear I am.'], idle: ['Glass does not wrinkle, Risen.', 'Hold still. I want to see through you.'],
      hurt: ['You chipped me!', 'Careful. I shatter beautifully.'], half: ['Then I will cut you with my edges!'], low: ['I can see... the cracks...'], death: 'At last... I can feel old...' } },
  { was: 'King Oren the Watcher', story: 'Oren built a great lens to count the stars. He stared through it for two hundred years, until only the eye was left.',
    lines: { start: ['I have watched you since you left your grave.', 'Every star, counted. Now I count you.'], idle: ['I see where you will step next.', 'Blink, Risen. I never do.'],
      hurt: ['My lens! You scratched my lens!', 'I did not see that coming. I always see.'], half: ['WIDER! I will see EVERYTHING!'], low: ['It is getting dark... is it night?'], death: 'So many stars... I never finished...' } },
  { was: 'Queen Ilse the Lamplighter', story: 'Ilse lit the chapel lamps so travellers would find their way. Later she charged them for the light, then for the dark as well.',
    lines: { start: ['A candle for your soul? It costs extra.', 'Kneel, Risen. The moths are watching.'], idle: ['The light was free once. That was a mistake.', 'Pray louder. I cannot hear you.'],
      hurt: ['You snuffed a candle!', 'The moths will remember that.'], half: ['Burn, then! Burn bright!'], low: ['Who will light the lamps... when I am gone...'], death: 'Let the moths... have the light...' } },
  { was: 'King Doran the Coin-Counter', story: 'Doran found a way to turn the Sacred Water into gold. He kept counting long after there was nothing left to buy.',
    lines: { start: ['Everything has a price. Even you.', 'Your soul is worth, oh... three coppers.'], idle: ['Ka-ching, ka-ching, Risen!', 'I bought this kingdom twice.'],
      hurt: ['That will cost you!', 'Do you know what I paid for these horns?'], half: ['I will spend EVERYTHING to stop you!'], low: ['Take the gold! Take it all! Just stop!'], death: 'Worth... less... than I thought...' } },
  { was: 'King Maelis of the Tides', story: 'Maelis lit the great beacon to guide ships home. When the water soured, he moved the light so the ships would wreck, and kept what washed ashore.',
    lines: { start: ['Follow my light, little ship.', 'The sea takes everyone in the end.'], idle: ['Do you hear the bells under the waves?', 'The tide always comes back. So do I.'],
      hurt: ['Salt in my wounds!', 'You row well for a dead man.'], half: ['Then DROWN with the rest of them!'], low: ['The light... is going out...'], death: 'Guide them home... someone... guide them...' } },
  { was: 'King Ashur the Sun-Crowned', story: 'Ashur hated the night, so he stole the sun and hid it behind his throne. The land has been stuck at dusk ever since.',
    lines: { start: ['Kneel in my shadow, Risen.', 'I keep the sun. You get the dark.'], idle: ['No noon will ever come again.', 'The day is mine. All of it.'],
      hurt: ['You dare cast a shadow on ME?', 'A scratch on a god!'], half: ['Then let it be eternal NIGHT!'], low: ['Give me the light back... please...'], death: 'The sun... is rising... without me...' } },
  { was: 'King Bram the Composer', story: 'Bram played the great organ that kept Kenem in tune. When the water soured, every note went wrong, and he kept playing anyway.',
    lines: { start: ['Ah, a new instrument!', 'Dance, Risen. Dance to my song.'], idle: ['Do you hear it? The wrong notes are the best ones.', 'Again! From the top!'],
      hurt: ['You are off-key!', 'A sour note! How rude!'], half: ['FORTISSIMO!'], low: ['The music... is stopping...'], death: 'One last chord... for Kenem...' } },
  { was: 'King Tavi of the Lantern Gates', story: 'Tavi guarded the lantern gates so no enemy could enter. Then he ate the gates, so no one could ever leave.',
    lines: { start: ['No one leaves. No one ever leaves.', 'I ate the gates. I can eat you.'], idle: ['Still hungry, Risen. Always hungry.', 'The lanterns are mine. All of them.'],
      hurt: ['You taste of grave dirt!', 'Spit you out? Never!'], half: ['I will SWALLOW you whole!'], low: ['Let them out... let them all out...'], death: 'The gates... are open...' } },
  { was: 'Queen Ysra of the Storms', story: 'Ysra hatched storms to water the fields. When the water soured, her eggs hatched only lightning, and she kept them all.',
    lines: { start: ['My children are hungry, Risen.', 'Hear that? The sky is splitting.'], idle: ['Every egg a storm. Every storm my child.', 'The rain used to be gentle.'],
      hurt: ['You hurt their mother!', 'Thunder answers for me!'], half: ['HATCH! ALL OF YOU, HATCH!'], low: ['My nest... my poor nest...'], death: 'Let it rain... softly...' } },
  { was: 'King Corvane the Strategist', story: 'Corvane fought wars like games of chess. He won every one by giving up every pawn, until there were none left.',
    lines: { start: ['Ah. A pawn that walks by itself.', 'Your move, Risen.'], idle: ['I have seen this opening before.', 'Every piece is expendable. Even kings.'],
      hurt: ['A clever move. It will not save you.', 'Check? Hardly.'], half: ['Then I sacrifice EVERYTHING!'], low: ['Where... are my pawns...'], death: 'Checkmate... at last...' } },
  { was: 'Queen Nell the Weaver', story: 'Nell asked a tithe of silk from every house to weave the royal banners. When the silk ran out, she took the people instead.',
    lines: { start: ['Such a fine thread you are.', 'Pay the tithe, Risen.'], idle: ['Every soul is a thread. I collect them.', 'The fen remembers every debt.'],
      hurt: ['You tore my weaving!', 'Snip, snip! How rude!'], half: ['I will stitch you into my banner!'], low: ['The threads... are coming loose...'], death: 'Unravel me... gently...' } },
  { was: 'King Fenric the Warden', story: 'Fenric guarded the northern vigil with a chain around his own neck, so he would never leave his post. When the water soured, he broke it.',
    lines: { start: ['No more chains. No more vigils.', 'I hear your dead heart beating.'], idle: ['The vigil is over. The hunt has begun.', 'Run, Risen. It is more fun.'],
      hurt: ['You bite back!', 'Glass and fang, still standing!'], half: ['The wolf is FREE!'], low: ['Put the chain... back on...'], death: 'The vigil... ends...' } },
  { was: 'King Aldus the First', story: 'Aldus was the first king of Kenem. He wrote its laws and bound the Sacred Water into the books of his abbey. He guards it still.',
    lines: { start: ['So. The last page arrives.', 'I wrote every law of Kenem. You break them all.'], idle: ['The water belongs to the crown. It is written.', 'I was king before your bones were born.'],
      hurt: ['You tear my pages!', 'An unwritten wound!'], half: ['Then I will REWRITE you!'], low: ['The ink... is fading...'], death: 'Drink, then... and write it better...' } },
];

// people on the road: the first tells the story of Kenem, the second talks about the chapter's king
const NPCS = [
  [{ name: 'Old Ama', role: 'Well-digger', pages: ['You woke up, did you? Good. The water does that, now and then. Wakes the ones who still care.', 'This is Kenem, or what is left of it. Fourteen kings drank the Sacred Water and none of them would let go. Now they rot on their thrones, and we rot with them.', 'Walk the road, Risen. Bring them down, one by one.'] },
    { name: 'Pell', role: 'Shepherd boy', pages: ['My grandpa served King Arvel. He said Arvel shared his water with everyone, once.', 'Then he built the dam and the pass went dry. Now there are horns on his crown and nothing in his eyes.', 'He waits at the top of the pass. He breaks every promise, so do not trust a word.'] }],
  [{ name: 'Sister Juno', role: 'Pilgrim', pages: ['The Sacred Water gave the kings long life, but long life is not the same as a good one.', 'The longer they drank, the less of them was left. Each king you meet is a hollow copy of who they were.', 'Remember that when they talk. It is not really them speaking.'] },
    { name: 'Ree', role: 'Glass-picker', pages: ['Queen Sefa turned her whole court to glass so nobody would get old. My mother is up there somewhere, shining.', 'The queen did it to herself last. Hit her where the cracks are.'] }],
  [{ name: 'Tobin', role: 'Star-counter', pages: ['They say the first drink was an accident. A shepherd found the spring, drank, and lived three hundred years.', 'The nobles took the spring from him, and then the kings took it from the nobles. Same story every time.'] },
    { name: 'Mira', role: 'Lens-polisher', pages: ['King Oren wanted to count every star. He looked through his lens so long that his eye swallowed him.', 'He sees everything you do before you do it. So do not plan. Just move.'] }],
  [{ name: 'Brother Fen', role: 'Chapel keeper', pages: ['Before the souring, the kings held a festival every spring. Everyone got one cup of the Sacred Water. Just one.', 'Then the cups got smaller. Then the festival stopped. Then the moths came.'] },
    { name: 'Lisbet', role: 'Candle-maker', pages: ['Queen Ilse lit these lamps for travellers. Free light, for anyone lost.', 'Then she charged for it. Then she charged for the dark. The moths are all that still pray to her.'] }],
  [{ name: 'Gorm', role: 'Old miner', pages: ['Halfway through, Risen. The kings ahead are older, and older means stronger.', 'The water you carry inside you is clean. That is why they fear you. A clean drop can wash away a sour sea.'] },
    { name: 'Penny', role: 'Coin-sweeper', pages: ['King Doran turned the water into gold, and everyone cheered. Then there was nothing left to drink.', 'He still counts his coins down in the sink. He will try to buy you off. Gold is worthless down there.'] }],
  [{ name: 'Captain Oda', role: 'Shipwrecked sailor', pages: ['Every king who drank swore it would be the last time. None of them meant it.', 'The water changes you slowly. You do not notice you are rotting until someone hands you a mirror.'] },
    { name: 'Wick', role: 'Lighthouse boy', pages: ['King Maelis guided ships home for a hundred years. Then he moved the light, and they all struck the rocks.', 'He kept what washed ashore. My father\'s ship is down there too. Put out his light, Risen.'] }],
  [{ name: 'Nadia', role: 'Dusk-walker', pages: ['Some say the Sacred Water is alive. That it chooses who drinks, and that it chose you.', 'If that is true, it is tired of kings. It wants something new.'] },
    { name: 'Hemi', role: 'Sundial-keeper', pages: ['King Ashur stole the sun so his day would never end. It has been dusk here for eighty years.', 'He will try to drown you in shadow. Watch the light around your heart.'] }],
  [{ name: 'Old Reed', role: 'Organ-tuner', pages: ['Kenem was always held together by its music. The great organ, the bells, the songs at the spring.', 'When the water soured, every note in the kingdom went flat. Listen. Even the wind is off-key.'] },
    { name: 'Clef', role: 'Choir orphan', pages: ['King Bram played the organ to keep the kingdom in tune. He still plays, but every note is wrong.', 'His songs come in waves. Count the beats and look for the gaps.'] }],
  [{ name: 'Lanternist Yu', role: 'Gatekeeper\'s widow', pages: ['You have come far. The kings ahead were the strongest of all, which is why they rotted the longest.', 'Do not pity them. But do not hate them either. They are what we would all become, given forever.'] },
    { name: 'Moth', role: 'Little lamp-thief', pages: ['King Tavi guarded the lantern gates so no one could get in. Then he ate the gates so no one could get out.', 'Everyone who lived here is still inside him, I think. Set them free.'] }],
  [{ name: 'Granny Thistle', role: 'Storm-reader', pages: ['The water used to fall as rain, they say. Clean and soft, on everyone the same.', 'The kings caught it in cisterns and towers. Now the sky only gives us thunder.'] },
    { name: 'Bolt', role: 'Egg-collector', pages: ['Queen Ysra hatched storms to water the fields. Now her eggs hatch lightning, and she loves every one.', 'When she gets angry, the whole sky splits. Do not stand still.'] }],
  [{ name: 'Sir Halden', role: 'Retired knight', pages: ['I served three kings. Each one said the water was for the people. Each one lied.', 'You are not like them, Risen. You fight for nothing but the end of it. That is why you might win.'] },
    { name: 'Pawn', role: 'Chess-board sweeper', pages: ['King Corvane won every war by giving up every soldier. My brothers were his pawns.', 'He plans ten moves ahead. His lines close in from every side. Break his plan by moving last.'] }],
  [{ name: 'Mother Rush', role: 'Fen-wife', pages: ['Three kings left, Risen. The air gets thick this close to the old heart of Kenem.', 'When you drink the Sacred Water, do not ask for power. Ask for an ending. That is what this land needs.'] },
    { name: 'Tally', role: 'Silk-spinner', pages: ['Queen Nell took a tithe of silk from every house. When the silk ran out, she took the people.', 'She weaves them into her banners. You can still hear them humming, if you listen.'] }],
  [{ name: 'Hunter Vey', role: 'Snow-tracker', pages: ['Beyond the vigil lies the abbey, and under the abbey lies the Sacred Water.', 'No one has seen it for four hundred years. Only the first king knows the way.'] },
    { name: 'Collar', role: 'Kennel-keeper', pages: ['King Fenric chained himself to his post so he would never leave the vigil.', 'When the water soured, he broke the chain and became the thing he was guarding against. He hunts by sound. Move quietly, move fast.'] }],
  [{ name: 'The Scribe', role: 'Last librarian', pages: ['This is the end of the road. King Aldus was the first, and he will be the last.', 'He wrote the laws that let the kings keep the water. He bound it in his books.', 'Beat him, and the Sacred Water is yours to drink. Make the world kinder than he did.'] },
    { name: 'Ink', role: 'Page-turner', pages: ['King Aldus is older than anyone. Older than the kingdom, almost.', 'He fights with every law he ever wrote. Expect everything. And when it is over... drink.'] }],
];
const NPC_SPOTS = [[0.22, 0.86], [0.78, 0.62]]; // fallback offsets if a painting has no better place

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
  ['No one crosses the Red Thread Pass.', 'The mountain wind will bury you.'], ['The jungle eats the dead, Risen.', 'Glass and green, all for the queen.'],
  ['The Watcher sees you through me.', 'Out here, no one hears you fall.'], ['The moths will have your light.', 'Quiet. This is a holy place.'],
  ['Pay the toll, dead one.', 'Every coin in the sink is ours.'], ['The tide brings us gifts. Like you.', 'Follow the light. Into the rocks.'],
  ['No noon for you, Risen.', 'The dusk is forever here.'], ['Hear the organ? It plays for your funeral.', 'Off-key and off you go.'],
  ['The gates are shut. Forever.', 'The lanterns burn for the king alone.'], ['The sky splits for you, Risen.', 'Storm-born, storm-fed.'],
  ['A pawn that moves by itself? Unheard of.', 'The board is set. You are on it.'], ['Pay the tithe.', 'The fen keeps every debt.'],
  ['The vigil never sleeps.', 'Snow will cover your tracks.'], ['The first king forbids you.', 'Your name is not in the books.'],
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
  if (B.king != null) { const L = KINGS[B.king].lines; if (kind === 'win') return 'Kneel, Risen. Forever.'; const own = L[kind]; if (own && own.length) return pick(own); return pick(TAUNTS[kind] || TAUNTS.idle); }
  const own = BOSS_LINES[id] || [], area = B.area != null ? AREA_LINES[B.area] : [];
  const pool = kind === 'start' ? own.concat(area, TAUNTS.start) : kind === 'idle' ? own.concat(TAUNTS.idle) : TAUNTS[kind] || TAUNTS.idle;
  return pick(pool);
}
