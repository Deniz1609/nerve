'use strict';
// =====================================================================
// HEART SOULS - five more foes for every chapter (v16). Each waits half way between two of the chapter's fights.
// [English name, German name, English line, German line]
// =====================================================================
const EXTRA_FOES = [
  [['Cairn Mother', 'Steinmutter', 'Each stone a child the pass took. I stack them still.', 'Jeder Stein ein Kind, das der Pass nahm. Ich staple sie noch immer.'],
   ['The Hanged Jester', 'Der gehängte Narr', 'The rope holds me up. It will hold you too.', 'Das Seil hält mich. Es hält auch dich.'],
   ['Kiln Yak', 'Brennofen-Yak', 'Feed the fire, little one. Feed it everything.', 'Füttere das Feuer, Kleines. Füttere es mit allem.'],
   ['Shrine Walker', 'Schreinwanderer', 'Pray, and I walk on. You will not pray.', 'Bete, und ich gehe weiter. Du wirst nicht beten.'],
   ['Rag Wyvern', 'Lumpenlindwurm', 'My feathers fell off on the climb. My hunger did not.', 'Meine Federn fielen beim Aufstieg ab. Mein Hunger nicht.']],
  [['Censer Toad', 'Weihrauchkröte', 'I bless the drowned. Kneel, and I bless you as well.', 'Ich segne die Ertrunkenen. Knie nieder, und ich segne auch dich.'],
   ['The Wheel Widow', 'Die Radwitwe', 'He steered us into the weir. Now I steer alone.', 'Er steuerte uns ins Wehr. Jetzt steuere ich allein.'],
   ['Auger Worm', 'Bohrwurm', 'Down through the stone. Down through you.', 'Hinab durch den Stein. Hinab durch dich.'],
   ['Plumb Heron', 'Lotreiher', 'Everything sinks straight, in the end.', 'Am Ende sinkt alles senkrecht.'],
   ['Pipe Barbel', 'Pfeifenbarbe', 'Hear the weir sing. It sings of you.', 'Hör das Wehr singen. Es singt von dir.']],
  [['Eclipse Knight', 'Finsternisritter', 'Half of me serves the moon. The other half kills.', 'Eine Hälfte von mir dient dem Mond. Die andere tötet.'],
   ['Crescent Ewe', 'Sichelschaf', 'The moon melts on my back. So will you.', 'Der Mond schmilzt auf meinem Rücken. Du auch.'],
   ['Armillary Spider', 'Armillarspinne', 'Every star a thread. Every thread a snare.', 'Jeder Stern ein Faden. Jeder Faden eine Schlinge.'],
   ['The Stargazer', 'Der Sterndeuter', 'I saw you coming. Centuries ago.', 'Ich sah dich kommen. Vor Jahrhunderten.'],
   ['Furnace Cog', 'Ofenrad', 'Turn, turn, turn. The orrery burns.', 'Dreh, dreh, dreh. Das Orrery brennt.']],
  [['Reliquary Bearer', 'Reliquienträger', 'This box holds a saint. Soon it holds you.', 'Dieses Kästchen hält einen Heiligen. Bald hält es dich.'],
   ['Bell-Toll Mourner', 'Totenglöckner', 'One toll for every soul. I have tolls to spare.', 'Ein Schlag für jede Seele. Ich habe Schläge übrig.'],
   ['Candle Stag', 'Kerzenhirsch', 'Blow out my lights and I go blind. Try it.', 'Blas meine Lichter aus, und ich bin blind. Versuch es.'],
   ['The Wax Twins', 'Die Wachszwillinge', 'We were two. The wax made us one.', 'Wir waren zwei. Das Wachs machte uns zu einer.'],
   ['Veil Swift', 'Schleiersegler', 'Fly with me, into the violet.', 'Flieg mit mir, ins Violett.']],
  [['Ingot Ox', 'Barrenochse', 'I carry the debt. You carry nothing.', 'Ich trage die Schuld. Du trägst nichts.'],
   ['Claw Bailiff', 'Klauenvogt', 'Your account is overdue, Risen.', 'Dein Konto ist überfällig, Erweckter.'],
   ['Quartz Colossus', 'Quarzkoloss', 'The quarry grew me. The quarry wants you back.', 'Der Steinbruch hat mich wachsen lassen. Er will dich zurück.'],
   ['Cage Hauler', 'Käfigschlepper', 'There is room in the cage. There is always room.', 'Im Käfig ist Platz. Es ist immer Platz.'],
   ['Lantern Canary', 'Laternenkanari', 'Tweet. The air is bad down here. Tweet.', 'Piep. Die Luft ist schlecht hier unten. Piep.']],
  [['The Anchor Bride', 'Die Ankerbraut', 'He sailed for the beacon. I am still waiting.', 'Er segelte zum Leuchtfeuer. Ich warte noch immer.'],
   ['Lantern Ray', 'Laternenrochen', 'Follow my light. Everyone does.', 'Folge meinem Licht. Alle tun es.'],
   ['Gull Scribe', 'Möwenschreiber', 'Every wreck, written down. Yours is next.', 'Jedes Wrack, aufgeschrieben. Deines ist das nächste.'],
   ['Key Bishop', 'Schlüsselbischof', 'The sea gate has one key. I swallowed it.', 'Das Meerestor hat einen Schlüssel. Ich habe ihn verschluckt.'],
   ['Oar Wight', 'Ruderwiedergänger', 'Row, Risen. Row until your arms are bone.', 'Rudere, Erweckter. Rudere, bis deine Arme Knochen sind.']],
  [['Obelisk Bearer', 'Obeliskträger', 'Noon is heavy. I carry it for all of you.', 'Der Mittag ist schwer. Ich trage ihn für euch alle.'],
   ['Gilded Vulture', 'Goldgeier', 'The sun ripens the dead for me.', 'Die Sonne macht die Toten reif für mich.'],
   ['Jackal Surveyor', 'Schakalvermesser', 'I measure the shadows. Yours is short.', 'Ich vermesse die Schatten. Deiner ist kurz.'],
   ['Sundial Bull', 'Sonnenuhrstier', 'At noon I charge. It is always noon.', 'Um Mittag stürme ich los. Es ist immer Mittag.'],
   ['Weeping Urn', 'Weinende Urne', 'I held the ashes of a city. Now I pour them.', 'Ich hielt die Asche einer Stadt. Jetzt gieße ich sie aus.']],
  [['Lantern Matron', 'Laternenmatrone', 'Come into the light, child. Closer.', 'Komm ins Licht, Kind. Näher.'],
   ['Koi Banner', 'Koibanner', 'The wind carries me. The wind will carry you.', 'Der Wind trägt mich. Der Wind wird dich tragen.'],
   ['The Masked Courtier', 'Der maskierte Höfling', 'Bow lower. Lower than that.', 'Verbeuge dich tiefer. Noch tiefer.'],
   ['Taiko Ogre', 'Taiko-Oger', 'Every beat, a heart stops.', 'Mit jedem Schlag bleibt ein Herz stehen.'],
   ['String Stag', 'Fadenhirsch', 'Someone pulls my strings. I pull yours.', 'Jemand zieht an meinen Fäden. Ich ziehe an deinen.']],
  [['Stilt Gleaner', 'Stelzenährenleser', 'I rake the fields for what the tithe forgot.', 'Ich reche die Felder nach dem, was der Zehnt vergaß.'],
   ['Wicker Boar', 'Weidenkeiler', 'Coins in my belly. Come and take them.', 'Münzen in meinem Bauch. Komm und hol sie dir.'],
   ['Coin Diver', 'Münztaucher', 'Down where the silver sank, I wait.', 'Dort unten, wo das Silber sank, warte ich.'],
   ['Ledger Pelican', 'Kontobuchpelikan', 'I swallowed every letter. None for you.', 'Ich habe jeden Brief verschluckt. Keiner für dich.'],
   ['Tithe Yak', 'Zehntyak', 'I haul the tithe to the abbey. Climb in.', 'Ich schleppe den Zehnt zur Abtei. Steig ein.']],
  [['Blood Illuminator', 'Blutilluminator', 'Red ink is the finest. I take it from the living.', 'Rote Tinte ist die feinste. Ich nehme sie von den Lebenden.'],
   ['Gilt Hound', 'Goldhund', 'I hunt the words that ran away.', 'Ich jage die Worte, die davonliefen.'],
   ['Folio Golem', 'Foliogolem', 'Bound in a thousand pages. Unbound by none.', 'Gebunden in tausend Seiten. Von keiner gelöst.'],
   ['Scripture Ram', 'Schriftwidder', 'Every word of the scripture, on my back.', 'Jedes Wort der Schrift, auf meinem Rücken.'],
   ['The Bound Seraph', 'Der gebundene Seraph', 'I hold the last true book. I will not let go.', 'Ich halte das letzte wahre Buch. Ich lasse nicht los.']],
];
// which painted sheet belongs to which chapter (the sheets came in a different order than the chapters)
(() => {
  const EASY = ['rain', 'sleet', 'aimed', 'walls', 'bounce', 'arrows'], MID = ['burst', 'sprinkler', 'cross', 'diag', 'phantom'], HARD = ['spiral', 'chase'];
  const de = typeof LANG !== 'undefined' && LANG === 'de';
  WORLDS.forEach((W, a) => {
    let seed = a * 104729 + 31; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const take = (arr, n) => arr.slice().sort(() => rnd() - .5).slice(0, n), late = a >= 6 ? 1 : 0;
    W.extra = EXTRA_FOES[a].map((f, s) => {
      const id = `a${a + 1}_x${s + 1}`, pool = ['lasers', 'gargoyles'];
      if (s < 2) pool.push(...take(EASY, 3), ...take(MID, 1 + late)); else pool.push(...take(EASY, 2), ...take(MID, 2), ...take(HARD, s >= 3 ? 1 : late));
      pool.push(...take(RITES(a), s < 2 ? 1 : 2));
      BOSSES[id] = { name: de ? f[1] : f[0], img: `b/${String(a + 1).padStart(2, '0')}-x${s + 1}`, pool, unique: false, area: a, king: null, extra: true };
      BOSS_LINES[id] = [de ? f[3] : f[2]];
      return id;
    });
  });
})();
