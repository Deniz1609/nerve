'use strict';
// =====================================================================
// HEART SOULS - the shrine at every bonfire: the Firekeeper, the Smith, the Merchant and the Old Mother.
// Upgrade materials, reinforcement, boss souls and boss weapons, and the Path of the Mighty.
// =====================================================================

// ---------------------------------------------------------------- materials
// Smithing Stones drop from every foe and take a weapon up one step at a time (to +10, or +5 for epic and legendary ones).
// The final step takes an Exotic Smithing Stone, which only a chapter's king drops.
const MATS = {
  shard: { name: 'Smithing Stone', r: 2, desc: 'Ore cut from the old roads. The Smith reinforces a weapon with it, one step at a time.' },
  slab: { name: 'Exotic Smithing Stone', r: 5, desc: 'A stone the kings kept for themselves, warm to the touch. The Smith needs one for the final step of any weapon.' },
};
const MAT_SVG = {};
const matIcon = (k, size = 44) => `<span class="it-art mat ${k}" style="width:${size}px;height:${size}px"><i></i></span>`;
const bsoulIcon = (size = 44) => `<span class="it-art bsoul" style="width:${size}px;height:${size}px"><i></i></span>`;
const KING_WEAPON = (a) => 'kw' + (a + 1);
const bsoulName = (a) => tl('Soul of {0}', BOSSES[WORLDS[a].final].name);
const bsoulValue = (a) => Math.round(soulsFor(a + 1, 5, (run && run.journey) || 1) * 1.6 / 10) * 10;

// ---------------------------------------------------------------- reinforcement
// common to rare weapons go to +10, epic and legendary ones to +5; the last step always takes an Exotic Smithing Stone
const upMax = (id) => (WEAPONS[id] && WEAPONS[id].r >= 4 ? 5 : 10);
function upOf(id) { const u = run.up && run.up[id], max = upMax(id); return { lv: Math.min(u ? u.lv : 0, max), max }; }
const upStones = (lv, max) => (max === 5 ? [2, 3, 4, 5, 0] : [1, 1, 1, 2, 2, 2, 3, 3, 3, 0])[lv] || 0;
const upFinal = (lv, max) => lv === max - 1;
const upSouls = (lv, max) => Math.round((150 + 170 * lv * (max === 5 ? 2 : 1)) / 10) * 10;
function mats() { run.mats = run.mats || { shard: 0, slab: 0 }; return run.mats; }

// ---------------------------------------------------------------- the four at the fire
const KEEPERS = {
  keeper: { name: 'The Ashen Maid', role: 'Firekeeper', fw: 190, fh: 340, dur: 2.6, voice: 1.15,
    lines: ['Welcome back to the fire, Soul. Rest, and I shall make thee stronger.', 'The fire is quiet tonight. Thy souls will not be wasted here.', 'Sit a while. Let the fire mend what the road has broken.'] },
  smith: { name: 'Hakon the Bent', role: 'Smith', fw: 307, fh: 300, dur: 1.3, voice: .62,
    lines: ['Steel remembers the hand that tempers it. Show me what you carry.', 'Stones for the edge, an exotic stone for the last step. That is the whole craft.', 'The last step of any blade needs a king\'s own stone. Go and take one.'] },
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
  const W = WEAPONS[smithSel], u = upOf(smithSel), s = run.stats, maxed = u.lv >= u.max, fin = upFinal(u.lv, u.max);
  const cur = weaponAR(smithSel, s, u.lv).ar, next = weaponAR(smithSel, s, Math.min(u.max, u.lv + 1)).ar;
  const needS = upStones(u.lv, u.max), fee = upSouls(u.lv, u.max), haveMat = fin ? M.slab > 0 : M.shard >= needS;
  const canUp = !maxed && haveMat && run.souls >= fee;
  const rows = list.map((id) => { const v = upOf(id), X = WEAPONS[id];
    return `<button class="sm-w ${id === smithSel ? 'on' : ''} ${id === run.eq.weapon ? 'eq' : ''}" data-a="smsel" data-i="${id}" style="--rc:${RHEX[X.r]}">${itemArt('weapon', id, 40)}<span><b>${X.name}</b><small>+${v.lv} / +${v.max}${id === run.eq.weapon ? ' · ' + tl('Equipped') : ''}</small></span></button>`; }).join('');
  const cost = fin ? `<b class="${M.slab > 0 ? '' : 'r'}">${matIcon('slab', 18)} 1</b>` : `<b class="${M.shard >= needS ? '' : 'r'}">${matIcon('shard', 18)} ${needS}</b>`;
  return `${npcHead('smith')}
    <div class="sm-mats"><span>${matIcon('shard', 30)}<b>${M.shard}</b><small>${tl(MATS.shard.name)}</small></span><span>${matIcon('slab', 30)}<b>${M.slab}</b><small>${tl(MATS.slab.name)}</small></span></div>
    <div class="sm-list">${rows}</div>
    <div class="sm-card">
      <div class="sm-top">${itemArt('weapon', smithSel, 56)}<div><b>${W.name} <em>+${u.lv}</em></b><small>${tl('Highest')} +${u.max} · ${RAR[W.r]}</small></div></div>
      ${maxed ? `<p class="st-note">${tl('This weapon is reinforced as far as steel will go.')}</p>`
        : `<div class="sm-row"><span>${tl('Damage')}</span><b>${cur} → <i class="up">${next}</i></b></div><div class="sm-row"><span>${tl('Cost')}</span>${cost}<b class="${run.souls >= fee ? '' : 'r'}">${soulsHTML(fee)}</b></div>
        ${fin ? `<p class="st-note">${tl('The final step needs an <b>Exotic Smithing Stone</b>. Every chapter’s king carries one.')}</p>` : ''}`}
      <div class="row"><button class="btn ghost" data-a="fireback">${tl('Back')}</button>
        ${maxed ? '' : `<button class="btn ${canUp ? '' : 'off'}" data-a="smup">${tl('Reinforce')} +${u.lv + 1}</button>`}</div>
    </div>`;
}
function smithUp() {
  const id = smithSel, u = upOf(id), M = mats(), fin = upFinal(u.lv, u.max), need = upStones(u.lv, u.max), fee = upSouls(u.lv, u.max);
  if (u.lv >= u.max) return deny(tl('This weapon is reinforced as far as steel will go.'));
  if (fin && !M.slab) return deny(tl('You need an Exotic Smithing Stone. Every chapter’s king carries one.'));
  if (!fin && M.shard < need) return deny(tl('You need more Smithing Stones.'));
  if (run.souls < fee) return deny(tl('Not enough souls.'));
  if (fin) M.slab--; else M.shard -= need;
  run.souls -= fee; run.up = run.up || {}; run.up[id] = { lv: u.lv + 1 };
  refreshStats(); saveRun(); Snd.fx('hit-hammer', .8, 1.1); setTimeout(() => Snd.fx('hit-hammer', .7, 1.25), 260); Snd.levelup(); buzz([20, 30, 40]);
  toast(tl('{0} is now <b>+{1}</b>.', WEAPONS[id].name, u.lv + 1)); renderFire();
}
function smithCap() { renderFire(); }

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
  let shards = cfg.secret ? 3 : cfg.k === 5 ? 3 : cfg.k === 4 ? 2 : cfg.champ ? 2 : 1;
  if (j > 1) shards++;
  M.shard += shards; out.push({ html: `${matIcon('shard', 34)}<span><small>${tl('MATERIAL')}</small><b>${tl(MATS.shard.name)} ×${shards}</b></span>` });
  if (cfg.k === 5 && !cfg.secret) {
    M.slab++; out.push({ html: `${matIcon('slab', 34)}<span><small>${tl('FROM THE KING')}</small><b>${tl(MATS.slab.name)}</b></span>` });
    const a = run.world - 1; run.bsouls = run.bsouls || []; run.bsouls.push(a);
    out.push({ html: `${bsoulIcon(34)}<span><small>${tl('BOSS SOUL')}</small><b>${bsoulName(a)}</b><i>${tl('Trade it with the Old Mother, or sell it for {0} souls.', fmt(bsoulValue(a)))}</i></span>` });
  }
  return out;
}

// ---------------------------------------------------------------- the Path of the Mighty: level 1, only your weapons grow
const MIGHTY_SLOT = 9;
// soul level 1 for each class: the weakest body that can still hold its starting gear
const MIGHTY_STATS = {
  knight: { vig: 8, mnd: 7, str: 10, dex: 10, int: 6 },
  thief: { vig: 8, mnd: 7, str: 8, dex: 12, int: 6 },
  sorcerer: { vig: 6, mnd: 8, str: 6, dex: 9, int: 12 },
};
function mightyBegin() {
  run.mighty = true; run.mid = Date.now(); run.pt = 0;
  run.stats = Object.assign({}, MIGHTY_STATS[run.cls] || MIGHTY_STATS.knight);
  refreshStats(); run.hp = stats.maxHP; saveRun();
}
const mightyOpen = () => gameBeaten();
function mightyBoard() { return store.get('mightyLB', []).sort((a, b) => (b.won - a.won) || (b.ch - a.ch) || (a.pt - b.pt) || (a.deaths - b.deaths)); }
function mightyRecord() {
  if (!run || !run.mighty || (run.journey || 1) > 1) return; // the board counts the first journey only
  const lb = mightyBoard().filter((e) => e.id !== run.mid), ch = (run.cleared || []).length;
  lb.push({ id: run.mid, cls: run.cls, ch, won: !!run.won, deaths: (run.st && run.st.deaths) || 0, pt: run.pt || 0, d: Date.now() });
  lb.sort((a, b) => (b.won - a.won) || (b.ch - a.ch) || (a.pt - b.pt) || (a.deaths - b.deaths));
  store.set('mightyLB', lb.slice(0, 10));
  if (ch >= 5 && unlock('skins', 'thorn')) setTimeout(() => toast(tl('Path of the Mighty: the <b>Thornbound Soul</b> is yours.')), 1600);
  if (run.won && unlock('skins', 'mighty')) setTimeout(() => toast(tl('Path of the Mighty: the <b>Soul of the Mighty</b> is yours.')), 2400);
}
const fmtTime = (s) => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m ${String(Math.floor(s % 60)).padStart(2, '0')}s`; };
// v36: a screen of its own. Three plain rules, the two rewards, the best runs on this device.
const MT_ICO = {
  one: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.2 8.2 12.8 6.6V17.4M10 17.4h5.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  anvil: '<svg viewBox="0 0 24 24"><path d="M3 8.5h12.5c0 2.6 2.4 3.6 5.5 3.6v1.4c-3.6 0-5.2 1.1-5.6 2.5H8.6c-.5-1.6-2-2.6-4.2-2.8z" fill="currentColor"/><path d="M8.2 16h7.6l1.4 4H6.8z" fill="currentColor" opacity=".75"/><path d="M14 2.6l4.4 4.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M12.2 4.4l1.8-1.8 2.2 2.2-1.8 1.8z" fill="currentColor"/></svg>',
  road: '<svg viewBox="0 0 24 24"><path d="M4 6.5l5-2 6 2 5-2v13l-5 2-6-2-5 2z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 4.5v13M15 6.5v13" stroke="currentColor" stroke-width="1.4"/></svg>',
};
function showMighty() {
  closeModal(); Snd.select();
  const sv = loadSlot(MIGHTY_SLOT), lb = mightyBoard();
  const rows = lb.map((e, i) => `<div class="lb-row ${sv && e.id === sv.mid ? 'me' : ''}"><span class="lb-n">${i + 1}</span><span class="lb-c">${CLASSES[e.cls] ? CLASSES[e.cls].name : '?'}</span><span class="lb-ch">${e.won ? tl('Finished') : tl('Chapter {0}', e.ch)}</span><span class="lb-t">${fmtTime(e.pt)}</span><span class="lb-d">${svg('skull', 1.6)}${e.deaths}</span></div>`).join('');
  const rule = (ico, head, txt) => `<div class="mt-rule"><span class="mt-ico">${MT_ICO[ico]}</span><span><b>${head}</b><small>${txt}</small></span></div>`;
  const rw = (id, need) => { const got = unlocks.skins.includes(id); return `<div class="mt-rw ${got ? 'got' : ''}">${itemArt('skins', id, 52)}<span><small>${need}</small><b>${SKINS[id].name}</b><i>${got ? tl('Earned') : tl('Not yet earned')}</i></span></div>`; };
  show(`<div class="screen mighty-scr mt2">
    <div class="mt-hero"><span class="mt-crest">${TITLE_ICON.mighty}</span><h2 class="riso">${tl('Path of the Mighty')}</h2><p>${tl('A new character who never levels up.')}</p></div>
    <div class="mt-rules2">
      ${rule('one', tl('Level 1, for good'), tl('You cannot level up. Your attributes stay as they are.'))}
      ${rule('anvil', tl('Only your weapons grow'), tl('The Smith still reinforces and infuses them. That is your only way to grow stronger.'))}
      ${rule('road', tl('Everything else is the same'), tl('The same chapters, foes, bonfires and items as a normal game.'))}
    </div>
    <div class="mt-sec">${tl('Rewards')}</div>
    <div class="mt-rws">${rw('thorn', tl('Clear five chapters'))}${rw('mighty', tl('Finish the path'))}</div>
    <div class="mt-sec">${tl('The Mightiest')}<small>${tl('on this device')}</small></div>
    <div class="lb">${rows || `<p class="st-note mt-empty">${tl('No one has walked this path yet.')}</p>`}</div>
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
  Snd.bonfireLit(); buzz([30, 40, 60]);
  const el = document.createElement('div'); el.className = 'kindle2';
  el.innerHTML = `<div class="kd-band"></div><div class="kd-row"><i class="kd-line"></i><span class="kd-txt">${tl('Bonfire Lit')}</span><i class="kd-line"></i></div>`;
  app.appendChild(el);
  // always one line: shrink the letters until the words fit the screen
  const t = el.querySelector('.kd-txt'); let fs = parseFloat(getComputedStyle(t).fontSize) || 30;
  for (let i = 0; i < 20 && t.scrollWidth > app.clientWidth * .86; i++) { fs *= .93; t.style.fontSize = fs + 'px'; }
  setTimeout(() => { el.remove(); then(); }, 3300);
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
  const el = document.createElement('div'); el.className = 'dream' + (big ? ' big' : '');
  el.innerHTML = `<i class="dr-blur"><i class="dr-haze"></i></i>${deb ? `<div class="wp-rule"><span class="debuff">${deb.name}</span> ${deb.desc}</div>` : ''}`;
  app.appendChild(el); buzz(12); if (!dreamCarry) Snd.fx('fog', .45, .85);
  dreamWake(big ? 4.2 : 3.6);
  let gone = false, sayAt = 0;
  const begin = () => {
    if (gone) return; gone = true; el.remove(); dreamWakeEnd();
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
  }, big ? 3800 : 3200);
  // a tap: the line shows in full at once, a second tap starts the fight
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!sayAt || !G.say) return; if (G.say.t < G.say.txt.length / 30) G.say.t = G.say.txt.length / 30 + .01; else if (performance.now() - sayAt > 400) begin(); });
};

// v21: entering a fight like a dream (after the user's Devil May Cry clip). The map ripples like water and sinks into
// black around the foe; the fight then rises out of the black, rippling and doubled, and slowly settles still.
let dreamCarry = false;
const dw = { mode: '', t0: 0, T: 1, o1: null, o2: null };
function dwK() { const x = clamp((performance.now() - dw.t0) / (dw.T * 1000), 0, 1); return x; }
// a liquid warp of a whole canvas: rows drift sideways, then columns drift up and down, with a faint ghost on top
function liquid(cvs, k, t) {
  if (k < .004 || !cvs.width) return;
  const w = cvs.width, h = cvs.height, c = cvs.getContext('2d');
  for (const n of ['o1', 'o2']) { if (!dw[n]) dw[n] = document.createElement('canvas'); if (dw[n].width !== w || dw[n].height !== h) { dw[n].width = w; dw[n].height = h; } }
  const a = dw.o1.getContext('2d'), b = dw.o2.getContext('2d');
  a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, w, h); a.drawImage(cvs, 0, 0);
  b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, w, h);
  const A = k * Math.min(w, h) * .05, sh = Math.max(2, Math.round(h / 180)), sw = Math.max(2, Math.round(w / 110));
  for (let y = 0; y < h; y += sh) {
    const v = y / h, dx = A * (Math.sin(v * 21 + t * 2.1) * .5 + Math.sin(v * 53 - t * 3.3) * .32 + Math.sin(v * 8 + t * .9) * .18);
    b.drawImage(dw.o1, 0, y, w, sh, dx, y, w, sh);
  }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
  for (let x = 0; x < w; x += sw) {
    const u = x / w, dy = A * .85 * (Math.sin(u * 17 - t * 2.6) * .5 + Math.sin(u * 44 + t * 3.8) * .32 + Math.sin(u * 6 - t * 1.2) * .18);
    c.drawImage(dw.o2, x, 0, sw, h, x, dy, sw, h);
  }
  c.globalAlpha = .38 * k; c.globalCompositeOperation = 'lighter';
  c.drawImage(dw.o2, A * 1.1 * Math.sin(t * 1.6), A * .7 * Math.cos(t * 1.25)); // the ghost
  c.restore();
}
function dreamVeil() { let v = document.querySelector('.dveil'); if (!v) { v = document.createElement('div'); v.className = 'dveil'; document.body.appendChild(v); } return v; }
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function dreamSink(n, go) {
  const wrap = document.querySelector('.map-wrap'), V = mapView;
  if (!wrap || !n || n.px == null || reduceMotion()) { go(); return; }
  const sx = V.ox + n.px * V.z, sy = V.oy + n.py * V.z, T = 2.1;
  Snd.fx('fog', .5, .7); buzz(8);
  dw.mode = 'sink'; dw.t0 = performance.now(); dw.T = T;
  wrap.style.transformOrigin = `${sx}px ${sy}px`; wrap.style.willChange = 'transform';
  wrap.style.transition = `transform ${T}s cubic-bezier(.5,0,.6,1), filter ${T}s ease-in`;
  void wrap.offsetWidth; wrap.style.transform = 'scale(1.35)'; wrap.style.filter = 'blur(2px) saturate(.6)';
  const v = dreamVeil(); v.style.setProperty('--vt', T * .75 + 's'); v.style.transitionDelay = T * .25 + 's'; v.className = 'dveil';
  void v.offsetWidth; v.classList.add('on');
  dreamCarry = true;
  setTimeout(() => { dw.mode = ''; go(); setTimeout(() => { if (G.phase !== 'intro' && v.isConnected) { dreamCarry = false; v.remove(); } }, 400); }, T * 1000 + 250); // a breath of black between
}
function dreamWake(T) {
  if (reduceMotion()) { dreamCarry = false; document.querySelectorAll('.dveil').forEach((v) => v.remove()); return; }
  dw.mode = 'wake'; dw.t0 = performance.now(); dw.T = T;
  const bgs = ['#bg', '#arenabg'].map((q) => document.querySelector(q)).filter(Boolean);
  for (const e of bgs) { e.style.transition = 'none'; e.style.filter = e.id === 'arenabg' ? 'brightness(.4) saturate(.72) blur(12px)' : 'blur(12px)'; }
  hud.style.transition = 'none'; hud.style.opacity = '0';
  const v = dreamVeil(); v.style.transition = 'none'; v.className = 'dveil on';
  void app.offsetWidth;
  setTimeout(() => {
    for (const e of bgs) { e.style.transition = `filter ${T}s cubic-bezier(.3,0,.2,1)`; e.style.filter = ''; }
    hud.style.transition = `opacity ${T * .35}s ease ${T * .7}s`; hud.style.opacity = '';
    v.style.transition = `opacity ${T * .7}s cubic-bezier(.35,0,.3,1)`; v.classList.remove('on');
    setTimeout(() => { if (!v.classList.contains('on')) v.remove(); }, T * 1000);
  }, 40);
  dreamCarry = false;
}
function dreamWakeEnd() {
  if (dw.mode === 'wake') dw.mode = '';
  hud.style.transition = ''; hud.style.opacity = ''; hud.style.filter = '';
  for (const q of ['#bg', '#game', '#arenabg']) { const e = document.querySelector(q); if (e) { e.style.transition = ''; e.style.transform = ''; e.style.filter = ''; e.style.transformOrigin = ''; } }
}
{ const _draw = draw; draw = function () { _draw(); if (dw.mode === 'wake' && G.showArena) { const x = dwK(), k = Math.pow(1 - x, 1.6); liquid(cv, k, performance.now() / 1000); if (x >= 1) dw.mode = ''; } }; }
{ const _dmf = drawMapFrame; drawMapFrame = function () { _dmf(); if (dw.mode === 'sink' && mapView.cv) liquid(mapView.cv, Math.pow(dwK(), 1.3), performance.now() / 1000); }; }
const _prepgo = A.prepgo;
A.prepgo = () => {
  const cfg = prepCfg, n = cfg && cfg.node != null && run && run.map ? run.map.nodes[cfg.node] : null;
  if (!n || !mapView.active) return _prepgo();
  closeModal(); dreamSink(n, () => { prepCfg = cfg; _prepgo(); });
};

// ---------------------------------------------------------------- the fight card: change weapon, shield and spells before the fight
let prepInvOn = false, prepTab = 'weapons';
const _renderPrep = renderPrep;
renderPrep = function () {
  prepInvOn = false; _renderPrep();
  const g = modal.querySelector('.dialog.prep .pr-gear'); if (!g) return;
  (g.closest('.pr-eq') || g).insertAdjacentHTML('afterend', `<button class="btn ghost pr-inv" data-a="prepinv">${tl('Inventory{0}', '')}</button>`);
  g.setAttribute('data-a', 'prepinv'); g.style.cursor = 'pointer';
};
function prepInv() {
  prepInvOn = true; refreshStats();
  const tabs = [['weapons', tl('Weapons')], ['shields', tl('Shields')], ['spells', tl('Spells')]];
  const cell = (kind, key) => { const i = itemState(kind, key), r = itemRar(kind, key);
    return `<button class="st-item ${i.on ? 'on' : ''}" data-a="sitem" data-k="${kind}" data-i="${key}" style="--rc:${r ? RHEX[r] : 'var(--line)'}">${itemArt(kind, key, 52)}${kind === 'weapon' && weaponAR(key, run.stats).lacking.length ? '<i class="lackx">✕</i>' : ''}<b>${itemName(kind, key)}</b>${i.tag ? `<small>${i.tag}</small>` : ''}</button>`; };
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
// leaving a fight (or fleeing during its dream) never leaves the canvases zoomed or blurred
{ const _leaveArena = leaveArena; leaveArena = function () { dreamWakeEnd(); return _leaveArena.apply(this, arguments); }; }
