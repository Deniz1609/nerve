'use strict';
// =====================================================================
// HEART SOULS - the shrine at every bonfire: the Firekeeper, the Smith, the Merchant and the Old Mother.
// Upgrade materials, reinforcement, boss souls and boss weapons, and the Path of the Mighty.
// =====================================================================

// ---------------------------------------------------------------- materials
// Ashen Shards drop from every foe and take a weapon up one step at a time, up to its limit.
// A Kingsteel Slab drops from a chapter's king and raises one weapon's limit by three.
const MATS = {
  shard: { name: 'Ashen Shard', r: 2, desc: 'A splinter of the old fire, cooled into stone. The Smith reinforces a weapon with it, one step at a time, up to the weapon\'s limit.' },
  slab: { name: 'Kingsteel Slab', r: 5, desc: 'Steel from a king\'s own crown. The Smith uses it to raise one weapon\'s limit by three steps.' },
};
const MAT_SVG = {
  shard: '<svg viewBox="0 0 48 48"><defs><linearGradient id="msh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4ece0"/><stop offset=".45" stop-color="#a8a49c"/><stop offset="1" stop-color="#3e3a36"/></linearGradient></defs><path d="M24 3 35 17 31 41 19 45 12 27z" fill="url(#msh)" stroke="#0c0a08" stroke-width="1.6"/><path d="M24 3 23 27 31 41M23 27 12 27" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1"/><path d="M23 27 19 45" stroke="rgba(0,0,0,.35)"/><circle cx="25" cy="22" r="7" fill="rgba(255,150,70,.35)"/></svg>',
  slab: '<svg viewBox="0 0 48 48"><defs><linearGradient id="msl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dc96"/><stop offset=".5" stop-color="#b08a3e"/><stop offset="1" stop-color="#4a3414"/></linearGradient></defs><path d="M8 18 30 10 42 16 42 30 20 39 8 32z" fill="url(#msl)" stroke="#0c0a08" stroke-width="1.6"/><path d="M8 18 20 24 42 16M20 24 20 39" fill="none" stroke="rgba(255,240,200,.45)" stroke-width="1.1"/><path d="M14 27l3 1M26 31l5-2" stroke="rgba(0,0,0,.4)"/></svg>',
};
const matIcon = (k, size = 44) => `<span class="it-art mat" style="width:${size}px;height:${size}px">${MAT_SVG[k]}</span>`;
const bsoulIcon = (size = 44) => `<span class="it-art bsoul" style="width:${size}px;height:${size}px"><i></i></span>`;
const KING_WEAPON = (a) => 'kw' + (a + 1);
const bsoulName = (a) => tl('Soul of {0}', BOSSES[WORLDS[a].final].name);
const bsoulValue = (a) => Math.round(soulsFor(a + 1, 5, (run && run.journey) || 1) * 1.6 / 10) * 10;

// ---------------------------------------------------------------- reinforcement
const UP_BASE_CAP = 3, UP_MAX = 15;
function upOf(id) { const u = run.up && run.up[id]; return { lv: u ? u.lv : 0, cap: u ? u.cap : UP_BASE_CAP }; }
const upShards = (lv) => lv < 5 ? 1 : lv < 10 ? 2 : 3;
const upSouls = (lv) => Math.round((150 + 170 * lv) * (1 + .3 * (((run && run.journey) || 1) - 1)) / 10) * 10;
function mats() { run.mats = run.mats || { shard: 0, slab: 0 }; return run.mats; }

// ---------------------------------------------------------------- the four at the fire
const KEEPERS = {
  keeper: { name: 'The Ashen Maid', role: 'Firekeeper', fw: 190, fh: 340, dur: 2.6, voice: 1.15,
    lines: ['Welcome home, Unkindled. Rest, and let me make thee stronger.', 'The fire is quiet tonight. Thy souls will not go to waste with me.', 'Bring me souls, and I shall turn them into strength.'] },
  smith: { name: 'Hakon the Bent', role: 'Smith', fw: 307, fh: 300, dur: 1.3, voice: .62,
    lines: ['Steel remembers the hand that tempers it. Show me what you carry.', 'Shards for the edge, kingsteel for the limit. That is the whole craft.', 'A blade at its limit needs a king\'s steel. Go and take some.'] },
  merchant: { name: 'Ulric of the Lantern', role: 'Merchant', fw: 300, fh: 300, dur: 2.2, voice: .78,
    lines: ['Heh. Souls for wares, wares for souls. The road is long, friend.', 'The further you walk, the better what I find on the bodies. Heh heh.', 'Buy something. The dead are poor customers.'] },
  crone: { name: 'Old Mother Bell', role: 'Keeper of Boss Souls', fw: 288, fh: 300, dur: 2.4, voice: .9,
    lines: ['A king\'s soul, child? Give it to me, and I will give you what it held.', 'Every soul remembers its weapon. Let me draw it out for you.', 'Keep them, sell them, or trade them. The souls do not mind. I do.'] },
};
const npcSaid = {};
function npcHead(id) {
  const N = KEEPERS[id], line = N.lines[(run.world + (run.journey || 1)) % N.lines.length];
  return `<div class="npc-head"><span class="npc-spr ${id}" style="--fw:${N.fw};--fh:${N.fh};--dur:${N.dur}s"></span>
    <div class="npc-txt"><small>${tl(N.role).toUpperCase()}</small><h2 class="riso">${N.name}</h2><p class="npc-say" data-npc="${id}">${npcSaid[id] ? `&ldquo;${tl(line)}&rdquo;` : ''}</p></div></div>`;
}
function npcSpeak(panel) {
  const el = panel.querySelector('.npc-say'); if (!el) return;
  const id = el.dataset.npc; if (npcSaid[id]) return;
  const N = KEEPERS[id], line = N.lines[(run.world + (run.journey || 1)) % N.lines.length];
  npcSaid[id] = true; typeOut(el, `&ldquo;${tl(line)}&rdquo;`, N.voice);
}

// the bonfire hub: the shrine with its four keepers, and the plain tiles below
hubHTML = function () {
  const tile = (a, ico, label, cls = '') => `<button class="bf-tile ${cls}" data-a="${a}"><span class="bf-ico">${svg(ico, 1.4)}</span><span class="bf-lbl">${label}</span></button>`;
  const npc = (id) => { const N = KEEPERS[id]; return `<button class="npc" data-a="npc" data-k="${id}"><span class="npc-spr ${id}" style="--fw:${N.fw};--fh:${N.fh};--dur:${N.dur}s;animation-delay:-${(N.dur * ((id.length * 7) % 10) / 10).toFixed(2)}s"></span><b>${tl(N.role === 'Keeper of Boss Souls' ? 'Old Mother' : N.role)}</b></button>`; };
  return `<div class="bf-head"><small>${run.mighty ? tl('PATH OF THE MIGHTY') : tl('BONFIRE')}</small><h2>${WORLDS[run.world - 1].name}</h2></div>
    <div class="bf-stats">
      <div class="bf-lv" id="bfLv"><small>${tl('Level')}</small><b>${stats.level}</b></div>
      <div class="bf-right">
        <div class="bf-souls" id="bfSouls">${soulsHTML(run.souls)}</div>
        <div class="bf-hp" id="bfHp">${hpBarHTML(run.hp, stats.maxHP, 'fire-hp')}</div>
        <div class="bf-flask" id="bfFlask"><img src="art/w/flask.webp" alt="" draggable="false"><b>${run.vials}</b><small>/ ${run.vialMax}</small></div>
      </div>
    </div>
    <div class="grow"></div>
    <div class="shrine">${['keeper', 'smith', 'merchant', 'crone'].map(npc).join('')}</div>
    <div class="bf-grid">
      ${tile('firerest', 'rest', tl('Rest'))}${tile('fireinv', 'swords', tl('Inventory'))}${tile('firetravel', 'journey', tl('Journey'))}${tile('fireexit', 'leave', tl('Leave'), 'exit')}
      ${tile('how', 'book', tl('Info'))}${tile('settings', 'gear', LANG === 'de' ? 'Optionen' : tl('Settings'))}${tile('firequit', 'door', tl('Save & Quit'), 'quit')}
    </div>`;
};
COACH.length = 0;
COACH.push(
  ['#bfLv', 'This is your <b>level</b>. The <b>Firekeeper</b> raises it for souls.'],
  ['#bfSouls', 'These are your <b>souls</b>. Every foe you slay leaves some behind. If you die, you drop them: win that fight to take them back.'],
  ['#bfHp', 'Your <b>health</b>. Every hit takes some of it. When it runs out, you die.'],
  ['#bfFlask', 'Your <b>heal flasks</b>. Drink one before a fight to heal. Resting at a bonfire refills them and your health.'],
  ['.shrine', 'The <b>shrine</b>: the Firekeeper levels you up, the Smith reinforces your weapons with shards, the Merchant sells wares, and the Old Mother trades boss souls for boss weapons.'],
  ['.bf-grid', 'Rest, change your gear, travel, or save and quit here.'],
);

const _renderFire = renderFire;
renderFire = function (anim) {
  const views = { keeper: keeperHTML, smith: smithHTML, merchant: merchHTML, crone: croneHTML };
  if (!views[fireView]) return _renderFire(anim);
  const ov = $('#fireov'); if (!ov) return;
  const panel = ov.querySelector('.fire-panel');
  refreshStats();
  panel.className = 'fire-panel big npc-view';
  panel.innerHTML = views[fireView]();
  paintCritters(panel);
  if (anim) { panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap'); }
  npcSpeak(panel);
};

// ---- the Firekeeper: level up (not on the Path of the Mighty)
function keeperHTML() {
  if (run.mighty) return `${npcHead('keeper')}<p class="st-note mighty-note">${tl('Thou walkest the Path of the Mighty. I may not make thee stronger, only thy steel.')}</p><div class="grow"></div><button class="btn ghost" data-a="fireback">${tl('Back')}</button>`;
  return npcHead('keeper') + levelHTML();
}

// ---- the Smith
let smithSel = null;
function smithHTML() {
  const M = mats(), list = run.inv.weapons.slice().sort((a, b) => (b === run.eq.weapon) - (a === run.eq.weapon));
  if (!smithSel || !list.includes(smithSel)) smithSel = run.eq.weapon;
  const W = WEAPONS[smithSel], u = upOf(smithSel), s = run.stats;
  const cur = weaponAR(smithSel, s, u.lv).ar, next = weaponAR(smithSel, s, u.lv + 1).ar;
  const atCap = u.lv >= u.cap, maxed = u.lv >= UP_MAX, needS = upShards(u.lv), fee = upSouls(u.lv);
  const canUp = !atCap && M.shard >= needS && run.souls >= fee, canCap = u.cap < UP_MAX && M.slab > 0;
  const rows = list.map((id) => { const v = upOf(id), X = WEAPONS[id];
    return `<button class="sm-w ${id === smithSel ? 'on' : ''}" data-a="smsel" data-i="${id}" style="--rc:${RHEX[X.r]}">${itemArt('weapon', id, 40)}<span><b>${X.name}</b><small>+${v.lv} / +${v.cap}${id === run.eq.weapon ? ' · ' + tl('Equipped') : ''}</small></span></button>`; }).join('');
  return `${npcHead('smith')}
    <div class="sm-mats"><span>${matIcon('shard', 30)}<b>${M.shard}</b><small>${tl(MATS.shard.name)}</small></span><span>${matIcon('slab', 30)}<b>${M.slab}</b><small>${tl(MATS.slab.name)}</small></span></div>
    <div class="sm-list">${rows}</div>
    <div class="sm-card">
      <div class="sm-top">${itemArt('weapon', smithSel, 56)}<div><b>${W.name} <em>+${u.lv}</em></b><small>${tl('Limit')} +${u.cap}${u.cap < UP_MAX ? ` · ${tl('Highest')} +${UP_MAX}` : ''}</small></div></div>
      ${maxed ? `<p class="st-note">${tl('This weapon is reinforced as far as steel will go.')}</p>`
        : atCap ? `<p class="st-note">${tl('It has reached its limit. A <b>Kingsteel Slab</b>, carried from a king, lets it go three steps further.')}</p>`
        : `<div class="sm-row"><span>${tl('Damage')}</span><b>${cur} → <i class="up">${next}</i></b></div><div class="sm-row"><span>${tl('Cost')}</span><b class="${M.shard >= needS ? '' : 'r'}">${matIcon('shard', 18)} ${needS}</b><b class="${run.souls >= fee ? '' : 'r'}">${soulsHTML(fee)}</b></div>`}
      <div class="row"><button class="btn ghost" data-a="fireback">${tl('Back')}</button>
        ${atCap && !maxed ? `<button class="btn ${canCap ? '' : 'off'}" data-a="smcap">${tl('Raise limit')} · ${matIcon('slab', 18)}</button>` : `<button class="btn ${canUp ? '' : 'off'}" data-a="smup">${tl('Reinforce')} +${u.lv + 1}</button>`}</div>
    </div>`;
}
function smithUp() {
  const id = smithSel, u = upOf(id), M = mats(), need = upShards(u.lv), fee = upSouls(u.lv);
  if (u.lv >= u.cap) return deny(tl('It has reached its limit.'));
  if (M.shard < need) return deny(tl('You need more Ashen Shards.'));
  if (run.souls < fee) return deny(tl('Not enough souls.'));
  M.shard -= need; run.souls -= fee; run.up = run.up || {}; run.up[id] = { lv: u.lv + 1, cap: u.cap };
  refreshStats(); saveRun(); Snd.fx('hit-armor', .8, 1.25); setTimeout(() => Snd.fx('hit-armor', .7, 1.3), 260); Snd.levelup(); buzz([20, 30, 40]);
  toast(tl('{0} is now <b>+{1}</b>.', WEAPONS[id].name, u.lv + 1)); renderFire();
}
function smithCap() {
  const id = smithSel, u = upOf(id), M = mats();
  if (u.cap >= UP_MAX) return deny(tl('This weapon is reinforced as far as steel will go.'));
  if (!M.slab) return deny(tl('You need a Kingsteel Slab. Every chapter\'s king carries one.'));
  confirmBox(tl('Raise the limit?'), tl('Use one Kingsteel Slab on {0}. Its limit rises from +{1} to +{2}.', `<b>${WEAPONS[id].name}</b>`, u.cap, Math.min(UP_MAX, u.cap + 3)), tl('Raise limit'), () => {
    M.slab--; run.up = run.up || {}; run.up[id] = { lv: u.lv, cap: Math.min(UP_MAX, u.cap + 3) }; saveRun();
    Snd.fx('hit-crush', .8, 1.1); Snd.levelup(); buzz([30, 30, 60]); toast(tl('Its limit is now <b>+{0}</b>.', run.up[id].cap)); renderFire();
  });
}

// ---- the Merchant (his stock grows with how far you have come)
function shopStock() {
  const lvl = Math.max(run.world, Math.min(run.top || 1, FINAL_WORLD)), key = 'b' + lvl + ':' + (run.journey || 1);
  if (!run.merch || run.merch.key !== key) run.merch = { key, items: makeStock(lvl, run.journey || 1) };
  return run.merch.items;
}
const stockName = (it) => it.kind === 'vial' ? tl('Vial Shard') : it.kind === 'mat' ? tl(MATS[it.id].name) : it.kind === 'weapon' ? WEAPONS[it.id].name : it.kind === 'shield' ? SHIELDS[it.id].name : SPELLS[it.id].name;
const stockRar = (it) => it.kind === 'vial' ? 0 : it.kind === 'mat' ? MATS[it.id].r : (it.kind === 'weapon' ? WEAPONS[it.id] : it.kind === 'shield' ? SHIELDS[it.id] : SPELLS[it.id]).r;
function merchHTML() {
  const items = shopStock();
  const rows = items.map((it, i) => { const r = stockRar(it), art = it.kind === 'mat' ? matIcon(it.id, 44) : itemArt(it.kind, it.id, 44);
    const sub = it.kind === 'vial' ? tl('+1 Heart Vial') : it.kind === 'mat' ? tl('{0} left', it.left) : it.kind === 'weapon' ? WCLASS[WEAPONS[it.id].cls].name : it.kind === 'shield' ? tl('Shield') : SCHOOL[SPELLS[it.id].school].name;
    return `<button class="mr-item ${it.sold ? 'sold' : ''}" data-a="shopitem" data-i="${i}" style="--rc:${r ? RHEX[r] : 'var(--line)'}">${art}<span><b>${stockName(it)}</b><small>${r ? `<i style="color:${RHEX[r]}">${RAR[r]}</i> · ` : ''}${sub}</small></span><em>${it.sold ? tl('Sold') : soulsHTML(it.price)}</em></button>`; }).join('');
  return `${npcHead('merchant')}<div class="fp-sub">${soulsHTML(run.souls)}</div><div class="mr-list">${rows || `<p class="st-note">${tl('Sold out.')}</p>`}</div><div class="grow"></div><button class="btn ghost" data-a="fireback">${tl('Back')}</button>`;
}
function shopItem(i) {
  const it = shopStock()[i]; if (!it || it.sold) return;
  const poor = run.souls < it.price, r = stockRar(it);
  sheetActs = [{ fn: closeModal }, { off: poor, why: tl('Not enough souls.'), fn: () => shopBuy(i) }];
  const card = it.kind === 'mat' ? `<div class="ic-head">${matIcon(it.id, 84)}<div><small class="ic-what">${tl('MATERIAL')}</small><h2 class="riso ic-name">${tl(MATS[it.id].name)}</h2><span class="ic-rar" style="color:${RHEX[r]}">${RAR[r]}</span></div></div><p class="ic-lore">${tl(MATS[it.id].desc)}</p><div class="ic-row"><span>${tl('You have')}</span><b>${mats()[it.id]}</b></div>` : itemCard(it.kind, it.id);
  openModal(`<div class="dialog st-sheet" style="--rc:${r ? RHEX[r] : 'var(--line)'}">${card}
    <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">${tl('Close')}</button><button class="btn ${poor ? 'off' : ''}" data-a="sheet" data-i="1">${tl('Buy')} · ${fmt(it.price)}</button></div></div>`, true);
}
function shopBuy(i) {
  const it = shopStock()[i]; if (!it || it.sold) return;
  if (run.souls < it.price) return deny(tl('Not enough souls.'));
  run.souls -= it.price;
  if (it.kind === 'mat') { mats()[it.id]++; it.left--; if (it.left <= 0) it.sold = true; }
  else { it.sold = true; if (it.kind === 'vial') { run.vialMax = Math.min(VIAL_MAX, run.vialMax + 1); run.vials = Math.min(run.vialMax, run.vials + 1); } else giveItem(it.kind, it.id); }
  closeModal(); Snd.buy(); buzz(15); saveRun(); renderFire();
  toast(it.kind === 'vial' ? tl('One more Heart Vial.') : it.kind === 'mat' ? tl('{0} bought.', tl(MATS[it.id].name)) : tl('Bought. Equip it in your inventory.'));
}

// ---- the Old Mother: boss souls for boss weapons, or for souls
function croneHTML() {
  const own = run.bsouls || [];
  const rows = own.map((a, i) => { const wid = KING_WEAPON(a), has = run.inv.weapons.includes(wid);
    return `<div class="cr-row">${bsoulIcon(46)}<span><b>${bsoulName(a)}</b><small>${has ? tl('You already hold its weapon.') : tl('Holds: {0}', WEAPONS[wid].name)}</small></span>
      <div class="cr-acts">${has ? '' : `<button class="btn sm" data-a="crtrade" data-i="${i}">${tl('Trade')}</button>`}<button class="btn ghost sm" data-a="crsell" data-i="${i}">${tl('Sell')}</button></div></div>`; }).join('');
  return `${npcHead('crone')}<div class="cr-list">${rows || `<p class="st-note">${tl('You carry no boss souls. Every chapter\'s king leaves one behind.')}</p>`}</div><div class="grow"></div><button class="btn ghost" data-a="fireback">${tl('Back')}</button>`;
}
function croneTrade(i) {
  const a = (run.bsouls || [])[i]; if (a == null) return;
  const wid = KING_WEAPON(a);
  sheetActs = [{ fn: closeModal }, { fn: () => { run.bsouls.splice(i, 1); giveItem('weapon', wid); saveRun(); closeModal(); Snd.fx('dark-cast', .8, .8); Snd.pack(); buzz([20, 40, 80]); renderFire(); toast(tl('{0} is yours.', WEAPONS[wid].name)); } }];
  openModal(`<div class="dialog st-sheet" style="--rc:${RHEX[5]}">${itemCard('weapon', wid)}<p class="ic-foot">${tl('Trade {0} for it?', bsoulName(a))}</p>
    <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">${tl('Keep the soul')}</button><button class="btn" data-a="sheet" data-i="1">${tl('Trade')}</button></div></div>`, true);
}
function croneSell(i) {
  const a = (run.bsouls || [])[i]; if (a == null) return;
  const v = bsoulValue(a);
  confirmBox(tl('Sell the soul?'), tl('{0} becomes {1} souls. Its weapon will be lost with it.', `<b>${bsoulName(a)}</b>`, `<b>${fmt(v)}</b>`), tl('Sell'), () => {
    run.bsouls.splice(i, 1); run.souls += v; saveRun(); Snd.souls(); Snd.fx('souls', .6, .8); buzz(20); renderFire(); toast(tl('+{0} souls.', fmt(v)));
  });
}

// ---------------------------------------------------------------- spoils of a won fight
function shrineSpoils(cfg) {
  if (run.rush) return [];
  const M = mats(), j = run.journey || 1, out = [];
  let shards = cfg.secret ? 2 : cfg.k === 5 ? 1 : cfg.k === 4 ? 2 : 1;
  if (j > 1) shards++;
  M.shard += shards; out.push({ html: `${matIcon('shard', 34)}<span><small>${tl('MATERIAL')}</small><b>${tl(MATS.shard.name)} ×${shards}</b></span>` });
  if (cfg.k === 5 && !cfg.secret) {
    M.slab++; out.push({ html: `${matIcon('slab', 34)}<span><small>${tl('THE KING\'S STEEL')}</small><b>${tl(MATS.slab.name)}</b></span>` });
    const a = run.world - 1; run.bsouls = run.bsouls || []; run.bsouls.push(a);
    out.push({ html: `${bsoulIcon(34)}<span><small>${tl('BOSS SOUL')}</small><b>${bsoulName(a)}</b><i>${tl('Trade it with the Old Mother, or sell it for {0} souls.', fmt(bsoulValue(a)))}</i></span>` });
  }
  return out;
}

// ---------------------------------------------------------------- the Path of the Mighty: level 1, only your weapons grow
const MIGHTY_SLOT = 9;
// soul level 1 for each class: the weakest body that can still hold its starting gear
const MIGHTY_STATS = {
  knight: { vig: 9, mnd: 8, end: 8, str: 10, dex: 10, int: 8, fai: 8 },
  thief: { vig: 9, mnd: 8, end: 8, str: 8, dex: 12, int: 8, fai: 8 },
  sorcerer: { vig: 7, mnd: 9, end: 6, str: 6, dex: 9, int: 12, fai: 12 },
};
function mightyBegin() {
  run.mighty = true; run.mid = Date.now(); run.pt = 0;
  run.stats = Object.assign({}, MIGHTY_STATS[run.cls] || MIGHTY_STATS.knight);
  refreshStats(); run.hp = stats.maxHP; saveRun();
}
const mightyOpen = () => !!(unlocks.mighty || (unlocks.journey || 1) > 1);
function mightyBoard() { return store.get('mightyLB', []).sort((a, b) => (b.won - a.won) || (b.ch - a.ch) || (a.pt - b.pt) || (a.deaths - b.deaths)); }
function mightyRecord() {
  if (!run || !run.mighty) return;
  const lb = mightyBoard().filter((e) => e.id !== run.mid), ch = (run.cleared || []).length;
  lb.push({ id: run.mid, cls: run.cls, ch, won: !!run.won, deaths: (run.st && run.st.deaths) || 0, pt: run.pt || 0, d: Date.now() });
  lb.sort((a, b) => (b.won - a.won) || (b.ch - a.ch) || (a.pt - b.pt) || (a.deaths - b.deaths));
  store.set('mightyLB', lb.slice(0, 10));
  if (ch >= 5 && unlock('skins', 'thorn')) setTimeout(() => toast(tl('Path of the Mighty: the <b>Thornbound Soul</b> is yours.')), 1600);
  if (run.won && unlock('skins', 'mighty')) setTimeout(() => toast(tl('Path of the Mighty: the <b>Soul of the Mighty</b> is yours.')), 2400);
}
const fmtTime = (s) => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m ${String(Math.floor(s % 60)).padStart(2, '0')}s`; };
function showMighty() {
  closeModal(); Snd.select();
  const sv = loadSlot(MIGHTY_SLOT), lb = mightyBoard();
  const rows = lb.map((e, i) => `<div class="lb-row ${sv && e.id === sv.mid ? 'me' : ''}"><span class="lb-n">${i + 1}</span><span class="lb-c">${CLASSES[e.cls] ? CLASSES[e.cls].name : '?'}</span><span class="lb-ch">${e.won ? tl('Finished') : tl('Chapter {0}', e.ch)}</span><span class="lb-t">${fmtTime(e.pt)}</span><span class="lb-d">${svg('skull', 1.6)}${e.deaths}</span></div>`).join('');
  const rw = (id, need) => `<div class="mt-rw ${unlocks.skins.includes(id) ? 'got' : ''}">${itemArt('skins', id, 46)}<span><b>${SKINS[id].name}</b><small>${need}</small></span></div>`;
  show(`<div class="screen mighty-scr">
    <div class="sec-h"><span class="riso">${tl('Path of the Mighty')}</span></div>
    <p class="mt-rules">${tl('Walk Kenem again at <b>level 1</b>. The Firekeeper will not strengthen you: only the Smith can, through your weapons. Everything else is as it was.')}</p>
    <div class="mt-rws">${rw('thorn', tl('Clear five chapters'))}${rw('mighty', tl('Finish the path'))}</div>
    <div class="sec-h small"><span>${tl('The Mightiest')}</span><small>${tl('on this device')}</small></div>
    <div class="lb">${rows || `<p class="st-note">${tl('No one has walked this path yet.')}</p>`}</div>
    <div class="grow"></div>
    ${sv ? `<button class="btn big" data-a="mightycont">${tl('Continue')} · ${tl('Chapter {0}', Math.min(sv.world, FINAL_WORLD))}</button>` : ''}
    <div class="row"><button class="btn ghost" data-a="title">${tl('Back')}</button><button class="btn ${sv ? 'ghost' : ''}" data-a="mightynew">${sv ? tl('Begin anew') : tl('Begin')}</button></div>
  </div>`);
  paintCritters();
}
function mightyNew() {
  const go = () => { store.del(slotKey(MIGHTY_SLOT)); newSlot = MIGHTY_SLOT; showClasses(MIGHTY_SLOT); };
  if (loadSlot(MIGHTY_SLOT)) confirmBox(tl('Begin anew?'), tl('Your mighty one on this path will be lost. The leaderboard keeps their best.'), tl('Begin anew'), go); else go();
}
// play time of a mighty run (only while the game is open and showing)
setInterval(() => { if (run && run.mighty && document.visibilityState === 'visible') run.pt = (run.pt || 0) + 1; }, 1000);

// ---------------------------------------------------------------- the bonfire is lit: a proper banner, and nothing else can be touched meanwhile
kindleBanner = function (then) {
  Snd.kindle(); buzz([30, 40, 60]);
  const el = document.createElement('div'); el.className = 'kindle2';
  el.innerHTML = `<div class="kd-band"></div><span class="kd-txt">${tl('Bonfire Kindled')}</span>`;
  app.appendChild(el);
  setTimeout(() => { el.remove(); then(); }, 2500);
};

Object.assign(A, {
  npc: (el) => { const k = el.dataset.k; if (k === 'keeper') lvlAdd = Object.fromEntries(STAT_KEYS.map((s) => [s, 0])); if (k === 'smith') smithSel = run.eq.weapon; Snd.fx('open', .5); fireGo(k); },
  smsel: (el) => { smithSel = el.dataset.i; Snd.select(); renderFire(); }, smup: smithUp, smcap: smithCap,
  shopitem: (el) => shopItem(+el.dataset.i),
  crtrade: (el) => croneTrade(+el.dataset.i), crsell: (el) => croneSell(+el.dataset.i),
  mighty: showMighty, mightynew: mightyNew,
  mightycont: () => { const sv = loadSlot(MIGHTY_SLOT); if (!sv) return; Snd.kindle(); A.slotload({ dataset: { k: String(MIGHTY_SLOT) } }); },
});

// ---------------------------------------------------------------- entering a fight: you are pulled through the fog into the arena,
// the foe speaks one line of its story, then the fight begins (a tap hurries the line along)
function storyLine(id) {
  const B = BOSSES[id] || {};
  if (B.king != null) { const L = KINGS[B.king].lines; if (L.start && L.start.length) return pick(L.start); }
  const own = (BOSS_LINES[id] || []).filter((l) => l.replace(/[.\s]/g, '').length > 3), area = B.area != null ? AREA_LINES[B.area] || [] : [];
  return pick(own.length ? own : area.length ? area : TAUNTS.start);
}
fightIntro = function () {
  const b = R.boss.def, big = b.king != null || b.secret, deb = R.debuff ? DEBUFFS[R.debuff] : null;
  const el = document.createElement('div'); el.className = 'warp' + (big ? ' big' : '');
  el.innerHTML = `<i class="wp-streak"></i><i class="wp-ring"></i><i class="wp-flash"></i>${deb ? `<div class="wp-rule"><span class="debuff">${deb.name}</span> ${deb.desc}</div>` : ''}`;
  app.appendChild(el); buzz([15, 40, 25]); Snd.charge(big ? 1.4 : 1);
  let gone = false, sayAt = 0;
  const begin = () => {
    if (gone) return; gone = true; el.remove();
    if (G.phase !== 'intro' || !R) return;
    G.say = null; regrab(); R.main.gap = Math.max(R.main.gap, 1.1); if (R.side) R.side.gap = Math.max(R.side.gap, 3);
    beginPlay(false); R.started = true; R.sayT = rand(10, 15);
  };
  setTimeout(() => {
    if (gone || G.phase !== 'intro') return;
    if (big) Snd.fx('roar', .6);
    const line = tl(storyLine(R.boss.id));
    G.say = { txt: line, t: 0, dur: Math.max(2.4, line.length / 30 + 1.5), n: 0, pitch: b.unique ? .62 : .85 }; R.boss.attackT = .6; sayAt = performance.now();
    el.classList.add('talk');
    setTimeout(begin, G.say.dur * 1000 - 150);
  }, big ? 1500 : 1100);
  // a tap: the line shows in full at once, a second tap starts the fight
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!sayAt || !G.say) return; if (G.say.t < G.say.txt.length / 30) G.say.t = G.say.txt.length / 30 + .01; else if (performance.now() - sayAt > 400) begin(); });
};

// ---------------------------------------------------------------- the fight card: change weapon, shield and spells before the fight
let prepInvOn = false, prepTab = 'weapons';
const _renderPrep = renderPrep;
renderPrep = function () {
  prepInvOn = false; _renderPrep();
  const g = modal.querySelector('.dialog.prep .pr-gear'); if (!g) return;
  g.insertAdjacentHTML('afterend', `<button class="btn ghost pr-inv" data-a="prepinv">${tl('Inventory{0}', '')}</button>`);
  g.setAttribute('data-a', 'prepinv'); g.style.cursor = 'pointer';
};
function prepInv() {
  prepInvOn = true; refreshStats();
  const tabs = [['weapons', tl('Weapons')], ['shields', tl('Shields')], ['spells', tl('Spells')]];
  const cell = (kind, key) => { const i = itemState(kind, key), r = itemRar(kind, key);
    return `<button class="st-item ${i.on ? 'on' : ''}" data-a="sitem" data-k="${kind}" data-i="${key}" style="--rc:${r ? RHEX[r] : 'var(--line)'}">${itemArt(kind, key, 52)}<b>${itemName(kind, key)}</b>${i.tag ? `<small>${i.tag}</small>` : ''}</button>`; };
  const list = prepTab === 'weapons' ? run.inv.weapons.map((id) => cell('weapon', id)) : prepTab === 'shields' ? (run.inv.shields || []).map((id) => cell('shield', id)) : run.inv.spells.map((id) => cell('spell', id));
  const note = prepTab === 'spells' ? `<p class="st-note">${tl('{0} of {1} spell slots attuned', run.eq.spells.length, stats.slots)}</p>` : '';
  openModal(`<div class="dialog prep-inv"><h2 class="riso">${tl('Inventory{0}', '')}</h2>
    <div class="st-tabs">${tabs.map(([k, l]) => `<button class="${k === prepTab ? 'on' : ''}" data-a="preptab" data-k="${k}">${l}</button>`).join('')}</div>${note}
    <div class="st-grid">${list.join('') || `<p class="st-note">${tl('Nothing here yet.')}</p>`}</div>
    <button class="btn" data-a="prepinvback">${tl('Back')}</button></div>`, true);
}
// an item opened from here returns here, not to the bonfire
const _storageItem = storageItem;
storageItem = function (kind, key) {
  _storageItem(kind, key);
  if (prepInvOn && prepCfg) sheetActs = sheetActs.map((a) => Object.assign({}, a, { fn: () => { a.fn(); prepInv(); } }));
};
Object.assign(A, {
  prepinv: () => { Snd.fx('open', .5); prepInv(); },
  preptab: (el) => { prepTab = el.dataset.k; Snd.select(); prepInv(); },
  prepinvback: () => { Snd.select(); renderPrep(); },
  prepinfoback: () => renderPrep(),
  sitem: (el) => storageItem(el.dataset.k, el.dataset.i),
});
