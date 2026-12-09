'use strict';
// =====================================================================
// SILENT SOULS v78 - simple: the character in three attributes and one upgrade path.
// Vitality (hearts), Might (every weapon) and Spirit (every spell). Inside, the five older values stay and are tied
// in pairs at the higher of the two (Strength = Dexterity = Might, Mind = Intelligence = Spirit), so every weapon,
// spell and requirement keeps working. The Firekeeper shows three cards: one touch buys one level in that attribute,
// and the level flares over the bonfire. Spells need no catalyst any more: they grow with Spirit and with the
// reinforcement of your weapon. Gems, resins, coals and catalysts are gone (what a character held came back as souls),
// so the Smith only reinforces, with the coloured stones.
// =====================================================================

// ---------------------------------------------------------------- the three attributes
const DE3 = typeof LANG !== 'undefined' && LANG === 'de';
const A3 = [
  { k: 'vig', keys: ['vig'], name: DE3 ? 'Vitalität' : 'Vitality', short: 'VIT' },
  { k: 'mgt', keys: ['str', 'dex'], name: DE3 ? 'Kraft' : 'Might', short: DE3 ? 'KRA' : 'MGT' },
  { k: 'spr', keys: ['mnd', 'int'], name: DE3 ? 'Geist' : 'Spirit', short: DE3 ? 'GEI' : 'SPR' },
];
const A3_OF = Object.fromEntries(A3.map((a) => [a.k, a]));
const a3Get = (s, k) => Math.max(...A3_OF[k].keys.map((x) => (s[x] == null ? 10 : s[x])));
function a3Link(s) { for (const a of A3) { const v = a3Get(s, a.k); for (const x of a.keys) s[x] = v; } return s; } // each pair at the higher of the two
STAT_INFO.vig = Object.assign({}, STAT_INFO.vig, { name: A3_OF.vig.name, short: A3_OF.vig.short,
  desc: DE3 ? 'Mehr Herzen. Du beginnst mit drei; das vierte kommt bei 20, danach eins mehr alle 5 Punkte, bis acht bei 40.' : 'More hearts. You start with three; the fourth comes at 20, then one more every 5 points, up to eight at 40.' });
STAT_INFO.mgt = { name: A3_OF.mgt.name, short: A3_OF.mgt.short,
  desc: DE3 ? 'Der Schaden jeder Waffe. Manche Waffen brauchen etwas Kraft, bevor sie hart treffen.' : 'The damage of every weapon. Some weapons need a little Might before they hit hard.' };
STAT_INFO.spr = { name: A3_OF.spr.name, short: A3_OF.spr.short,
  desc: DE3 ? 'Die Stärke jedes Zaubers, und mehr Zauberplätze bei 14, 22 und 32. Eine verstärkte Waffe stärkt auch deine Zauber.' : 'The power of every spell, and more spell slots at 14, 22 and 32. A reinforced weapon makes your spells stronger too.' };
const A3_ICO = {
  vig: '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" fill="#b8202a" stroke="#f0a090" stroke-width="1.2"/><path d="M8 9.6c.6-1 1.6-1.4 2.6-1.2" stroke="#ffd0c0" stroke-width="1.1" fill="none" stroke-linecap="round"/></svg>',
  mgt: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round"><path d="M5 19L17.5 6.5M15 4.5h4.5V9" stroke="#e8dcc0" stroke-width="1.8"/><path d="M19 19L6.5 6.5M9 4.5H4.5V9" stroke="#d9ab4c" stroke-width="1.8"/><path d="M3.5 20.5l3-3M20.5 20.5l-3-3" stroke="#8a5a2a" stroke-width="2.4"/></svg>',
  spr: '<svg viewBox="0 0 24 24"><path d="M12 2.5c1.2 3.6 4.8 5.6 4.8 9.6A4.8 4.8 0 0 1 12 17a4.8 4.8 0 0 1-4.8-4.9c0-2.3 1.4-3.8 2.4-5.2.3 1.4 1 2.2 1.8 2.6-.1-2.6.2-4.8.6-7z" fill="#7fa8ff" stroke="#d8e4ff" stroke-width="1"/><circle cx="12" cy="20.2" r="1.6" fill="#d8e4ff"/></svg>',
};
CLASSES.sorcerer.stats.vig = 12; // every class starts at level 20: ten points above the base

// ---------------------------------------------------------------- older characters: tie the pairs, give back what is gone
// Points that disappear when a pair is tied (the lower of the two) come back as the souls those levels cost. Gems,
// resins, coals and catalysts are sold back too. A character on the Path of the Mighty never levels and keeps its values.
const A3_GONE = (k) => /^[grc]_/.test(k);
const a3Worth = (k) => (k.startsWith('g_') ? 2500 : k.startsWith('c_') ? 2000 : 500); // a gem, a king's coal, a resin
function a3Migrate(r) {
  if (!r || !r.stats || r.st3) return r;
  const s = r.stats; let lv = 0, mat = 0; r.st3 = 1; delete r.statNote; // the note below tells it all
  if (!r.mighty) {
    for (const k of STAT_KEYS) if (s[k] == null) s[k] = 10;
    const L0 = 10 + STAT_KEYS.reduce((a, k) => a + s[k] - 10, 0); // the level the old way: every attribute counted
    a3Link(s); for (let L = charLevel(s); L < L0; L++) lv += levelCost(L);
  }
  const M = r.mats || {}; for (const k of Object.keys(M)) if (A3_GONE(k)) { mat += (M[k] || 0) * a3Worth(k); delete M[k]; }
  if (r.inv && Array.isArray(r.inv.cats)) { for (const id of r.inv.cats) if (CATS[id]) mat += PRICE_R[CATS[id].r] || 0; r.inv.cats = []; }
  if (r.eq) r.eq.cat = null;
  if (r.up) for (const k of Object.keys(r.up)) if (k.startsWith('cat:')) delete r.up[k];
  r.coat = null;
  if (r.merch && Array.isArray(r.merch.items)) r.merch.items = r.merch.items.filter((it) => it && it.kind !== 'cat' && (it.kind !== 'mat' || !A3_GONE(it.id)));
  r.souls = (r.souls || 0) + lv + mat; if (!r.rush && (lv || mat)) r.a3Note = [lv, mat];
  return r;
}
{ const _loadSlot3 = loadSlot; loadSlot = function (i) { return a3Migrate(_loadSlot3(i)); }; }
{ const _newChar3 = newCharacter; newCharacter = function (cls) { const o = _newChar3(cls); a3Link(o.stats); o.st3 = 1; o.inv.cats = []; o.eq.cat = null; return o; }; }
if (typeof run !== 'undefined' && run) a3Migrate(run); // a run already open when this file loads
{ const _unlockAll3 = unlockAll; unlockAll = function (...a) { // dev mode hands out everything, catalysts included: not those
  const r = _unlockAll3.apply(this, a);
  if (run && run.inv) { run.inv.cats = []; run.eq.cat = null; }
  return r;
}; }
{ const _showMap3 = showMap;
  showMap = function (...a) {
    const r = _showMap3.apply(this, a);
    if (run && run.a3Note && !run.rush) { const [lv, mat] = run.a3Note; delete run.a3Note; saveRun();
      setTimeout(() => { if (modal.classList.contains('on')) return; sheetActs = [{ fn: closeModal }];
        const p = [tl('Your character now has three attributes: Vitality, Might and Spirit. Strength and Dexterity became Might, Mind and Intelligence became Spirit, each at the higher of the two.')];
        if (lv) p.push(tl('The points that merged came back as the souls they cost: {0}.', `<b>${fmt(lv)}</b>`));
        if (mat) p.push(tl('Gems, resins, coals and catalysts are gone; spells need no catalyst now. What you held was sold for {0} souls.', `<b>${fmt(mat)}</b>`));
        openModal(`<div class="dialog"><h2 class="riso">${tl('Three attributes')}</h2>${p.map((x) => `<p>${x}</p>`).join('')}<button class="btn" data-a="sheet" data-i="0">${tl('Understood')}</button></div>`, true); }, 700); }
    return r;
  }; }

// ---------------------------------------------------------------- spells: Spirit and the weapon's reinforcement, no catalyst
function a3SpellMul(s, c = run) {
  const id = c && c.eq && c.eq.weapon, u = id && c.up && c.up[id] ? upOf(id) : null;
  return (1 + LETTER.B * scaleF(s.int) * .35) * (1 + .5 * (u && u.max ? u.lv / u.max : 0));
}
spellPower = function (id, s) { const b = _spellPowerF(id, s); return SPELLS[id] && run ? b * a3SpellMul(s) : b; }; // forge's catalyst rule is skipped

// ---------------------------------------------------------------- gone from the world: gems, resins, coals, catalysts
for (const k of Object.keys(MATS)) if (A3_GONE(k)) delete MATS[k]; // a fight's spoils skip what has no entry
{ const _mkStock3 = makeStock; makeStock = function (...a) { return _mkStock3.apply(this, a).filter((it) => it.kind !== 'cat' && (it.kind !== 'mat' || MATS[it.id])); }; }
A.fgsmtab = () => { fgSmTab = 'up'; renderFire(); };
if (MATS.twinkle) MATS.twinkle.desc = DE3 ? 'Einzigartige Waffen, die epischen und legendären, werden damit bis +4 verstärkt.' : 'Unique arms, the epic and legendary ones, are reinforced with it up to +4.';
{ const _invHTML3 = inventoryHTML;
  inventoryHTML = function (...a) {
    return _invHTML3.apply(this, a).replace(' · ' + tl('no catalyst'), '').replace(tl('Materials, gems, coals and resins'), tl('Hushstones for the Smith'));
  }; }

// ---------------------------------------------------------------- the Firekeeper: three cards, one touch = one level
function a3Now(s) { const id = run.eq.weapon; return { h: heartsFor(s.vig), d: weaponAR(id, s, upOf(id).lv).ar, sp: Math.round(a3SpellMul(s) * 100), sl: slotsFor(s.mnd) }; }
function a3Plus(s, k) { const o = Object.assign({}, s), v = Math.min(STAT_CAP, a3Get(s, k) + 1); for (const x of A3_OF[k].keys) o[x] = v; return o; }
levelHTML = function () {
  const s = run.stats, L = charLevel(s), cost = levelCost(L), can = run.souls >= cost, o = a3Now(s);
  const up = (a, b, f = (x) => x) => (a === b ? `<b>${f(a)}</b>` : `${f(a)} <i>→</i> <b class="up">${f(b)}</b>`);
  const nextAt = (k, lim) => { let v = a3Get(s, k) + 1; const f = k === 'vig' ? heartsFor : slotsFor, now = f(a3Get(s, k)); while (v <= lim && f(v) === now) v++; return v <= lim ? v : 0; };
  const wid = run.eq.weapon, wlv = upOf(wid).lv;
  const part = (k) => { const q = a3Now(a3Plus(s, k)); // what the attribute does now (a picture) and what one more point does
    if (k === 'vig') { const n = nextAt('vig', STAT_CAP);
      return [heartsHTML(o.h * HEART, 8 * HEART, 'a3h'), q.h > o.h ? `${tl('Hearts')} ${up(o.h, q.h)}` : n ? tl('Next heart at {0}', `<b>${n}</b>`) : tl('All eight hearts')]; }
    if (k === 'mgt') return [`<span class="a3-w">${itemName('weapon', wid)} <em>+${wlv}</em></span>`, `${tl('Damage')} ${up(o.d, q.d)}`];
    const n = nextAt('spr', 32), pips = [0, 1, 2, 3].map((i) => `<i class="${i < o.sl ? 'on' : i < q.sl ? 'nx' : ''}"></i>`).join('');
    return [`<span class="a3-pips">${pips}</span><span class="a3-pl">${tl('{0} of 4 spell slots', o.sl)}</span>`, `${tl('Spells')} ${up(o.sp, q.sp, (x) => x + '%')}${q.sl > o.sl ? ` · ${tl('+1 Spell slot')}` : n ? ` <i>· ${tl('next slot at {0}', n)}</i>` : ''}`]; };
  const card = (k) => { const v = a3Get(s, k), max = v >= STAT_CAP, [vis, txt] = part(k);
    return `<div class="lv-row a3-card"><button class="a3-main" data-a="lvplus" data-k="${k}"${can && !max ? '' : ' disabled'}><span class="a3-ico">${A3_ICO[k]}</span><span class="a3-txt"><b>${A3_OF[k].name}</b><span class="a3-vis">${vis}</span><small>${txt}</small></span><span class="a3-val"><em>${v}</em>${max ? '' : '<i>+1</i>'}</span></button></div>`; };
  return `<div class="fp-head"><h2 class="riso">${tl('Level Up')}</h2>${infoBtn('lvinfo', 'sq small')}</div>
    <div class="lv-top"><div><span>${tl('Level')}</span><b>${L}</b></div><div><span>${tl('Souls')}</span><b>${fmt(run.souls)}</b></div><div><span>${tl('Next level')}</span><b class="${can ? '' : 'r'}">${fmt(cost)}</b></div></div>
    <p class="a3-hint${can ? '' : ' r'}">${can ? tl('Each touch buys one level.') : tl('Not enough souls for the next level.')}</p>
    <div class="a3-list">${A3.map((a) => card(a.k)).join('')}</div>
    <div class="grow"></div><div class="row"><button class="btn ghost" data-a="fireback">${tl('Back')}</button></div>`;
};
let a3Last = 0;
function a3Buy(k) {
  if (!A3_OF[k] || !run) return;
  const L = charLevel(run.stats), cost = levelCost(L);
  if (a3Get(run.stats, k) >= STAT_CAP) return deny(tl('This attribute is as high as it goes.'));
  if (run.souls < cost) return deny(tl('Not enough souls for the next level.'));
  const o = a3Now(run.stats), hp0 = heartsFor(run.stats.vig) * HEART;
  run.souls -= cost; Object.assign(run.stats, a3Plus(run.stats, k));
  refreshStats(); run.hp = Math.min(stats.maxHP, run.hp + Math.max(0, stats.maxHP - hp0));
  saveRun(); buzz([20, 30, 40]);
  const now = performance.now(); if (now - a3Last > 260) Snd.levelup(); else Snd.tick(); a3Last = now; // quick taps: one chime, then ticks
  const q = a3Now(run.stats), g = [];
  if (q.h > o.h) g.push(tl('+1 Heart'));
  if (q.d > o.d) g.push(tl('Damage {0}', q.d));
  if (q.sl > o.sl) g.push(tl('+1 Spell slot'));
  if (q.sp > o.sp && k === 'spr') g.push(tl('Spells {0}%', q.sp));
  { const gl = $('#fireov .bf-vid'); if (gl) { gl.classList.remove('flare'); void gl.offsetWidth; gl.classList.add('flare'); } }
  renderFire(); a3Burst(tl('LEVEL UP'), charLevel(run.stats), g);
}
function a3Burst(label, big, gains) { // rays, the number, what grew: over the bonfire, gone after two seconds
  const host = document.getElementById('fireov') || document.body; host.querySelectorAll('.a3-burst').forEach((e) => e.remove());
  const el = document.createElement('div'); el.className = 'a3-burst';
  el.innerHTML = `<i class="a3-rays"></i><small>${label}</small><b>${big}</b>${gains.length ? `<p>${gains.join(' · ')}</p>` : ''}`;
  host.appendChild(el); setTimeout(() => el.remove(), 2100);
}
function a3Info() {
  openModal(`<div class="dialog info-sheet"><h2 class="riso">${tl('Attributes')}</h2>
    <ul class="ic-list">${A3.map((a) => `<li><b>${STAT_INFO[a.k].name}</b><span>${STAT_INFO[a.k].desc}</span></li>`).join('')}</ul>
    <p class="ic-note">${tl('Each level costs a little more than the last. Souls come from every foe you slay.')}</p>
    <button class="btn" data-a="close">${tl('Back')}</button></div>`, true);
}
Object.assign(A, { lvplus: (el) => a3Buy(el.dataset.k), lvminus: () => {}, lvok: () => {}, lvinfo: a3Info });
{ const _smUp3 = A.smup; // the Smith's hammer gets the same flare
  A.smup = function (...a) {
    const key = smithSel, wpn = key && !key.startsWith('cat:'), lv0 = upLv(run, key), ar0 = wpn ? weaponAR(key, run.stats, lv0).ar : 0;
    const r = _smUp3.apply(this, a), lv1 = upLv(run, key);
    if (lv1 > lv0) a3Burst(tl('REINFORCED'), '+' + lv1, wpn ? [tl('Damage {0}', `${ar0} → ${weaponAR(key, run.stats, lv1).ar}`)] : []);
    return r;
  }; }

// ---------------------------------------------------------------- what the item cards and the class picker show
const a3Esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function a3Req(r) { const o = []; if (!r) return o; const m = Math.max(r.str || 0, r.dex || 0), p = Math.max(r.int || 0, r.mnd || 0);
  if (r.vig) o.push(['vig', r.vig]); if (m) o.push(['mgt', m]); if (p) o.push(['spr', p]); return o; }
function a3Sc(sc) { const best = (ks) => ks.map((k) => sc[k]).filter(Boolean).sort((a, b) => LETTER[b] - LETTER[a])[0], o = [];
  const m = best(['str', 'dex']), p = best(['int', 'mnd']); if (m) o.push(['mgt', m]); if (p) o.push(['spr', p]); return o; }
{ const _itemCard3 = itemCard;
  itemCard = function (kind, key, o) {
    let h = _itemCard3.call(this, kind, key, o);
    const L = kind === 'weapon' ? (run && typeof wEff === 'function' ? wEff(key) : WEAPONS[key]) : kind === 'spell' ? SPELLS[key] : null; if (!L) return h;
    const s = run ? run.stats : a3Link(Object.assign({}, BASE_STATS));
    const req = a3Req(L.req).map(([k, v]) => `<span class="${a3Get(s, k) < v ? 'r' : ''}">${A3_OF[k].short} ${v}</span>`).join(' ') || '—';
    h = h.replace(new RegExp(`(<span>${a3Esc(tl('Requires'))}</span><b>)[\\s\\S]*?(</b></div>)`), (m0, a, b) => a + req + b);
    if (L.sc) { const sc = a3Sc(L.sc).map(([k, l]) => `${A3_OF[k].short} ${l}`).join(' · ') || '—'; h = h.replace(new RegExp(`(<span>${a3Esc(tl('Scaling'))}</span><b>)[\\s\\S]*?(</b></div>)`), (m0, a, b) => a + sc + b); }
    return h;
  }; }
{ const _fxShort3 = fxShort; fxShort = function (W) { return W && W.fx === 'dark' ? tl('Grows with Spirit') : _fxShort3(W); }; }
{ const _showClasses3 = showClasses;
  showClasses = function (...a) {
    const r = _showClasses3.apply(this, a), box = document.querySelector('.cs-stats'); if (!box) return r;
    const s = a3Link(Object.assign({}, BASE_STATS, CLASSES[clsPick].stats));
    box.innerHTML = A3.map((x) => { const v = a3Get(s, x.k); return `<div class="cs-row ${v > 10 ? 'up' : ''}"><span>${x.name}</span><b>${v}</b></div>`; }).join('');
    return r;
  }; }
if (typeof RL_TIPS !== 'undefined') Object.assign(RL_TIPS, {
  hearts: [['Hearts', 'Each hit takes one. Lose the last and you die. Every fight starts with all of them; Vitality gives you more.'], RL_TIPS.hearts[1]],
  required: [['Next level', 'Souls the next level costs. Each level costs a little more.'], ['Nächste Stufe', 'So viele Seelen kostet die nächste Stufe. Jede Stufe kostet etwas mehr.']],
  slots: [['Spell slots', 'How many spells you can take into a fight. Spirit opens more at 14, 22 and 32.'], ['Zauberplätze', 'Wie viele Zauber du in einen Kampf mitnimmst. Geist öffnet mehr bei 14, 22 und 32.']],
  damage: [['Damage', 'What one hit of your weapon does. Reinforcing it and Might raise it.'], ['Schaden', 'So viel macht ein Treffer deiner Waffe. Verstärkung und Kraft erhöhen ihn.']],
  keeper: [['The Firekeeper', 'Trade souls for levels here. Each level raises Vitality, Might or Spirit by one.'], ['Die Feuerhüterin', 'Hier tauschst du Seelen gegen Stufen. Jede Stufe hebt Vitalität, Kraft oder Geist um eins.']],
  smith: [['The Smith', 'Reinforces your weapons: grey, blue and green stones take one to +9, a gold stone to +10. Unique arms climb with purple stones and end with gold at +5.'], ['Der Schmied', 'Verstärkt deine Waffen: graue, blaue und grüne Steine bringen eine auf +9, ein goldener auf +10. Einzigartige Waffen steigen mit violetten Steinen und enden mit Gold bei +5.']],
  inv: [['Inventory', 'Change your weapon, shield and spells.'], ['Inventar', 'Wechsle Waffe, Schild und Zauber.']],
  scaling: [['Scaling', 'How much Might or Spirit adds to the damage, from E (little) to S (a lot).'], ['Skalierung', 'Wie viel Kraft oder Geist zum Schaden beiträgt, von E (wenig) bis S (viel).']],
});

// ---------------------------------------------------------------- the look
{ const st = document.createElement('style'); st.textContent = `
.fg-smtabs,.fg-coat{display:none!important}
.a3-hint{margin:4px 0 0;font:italic 400 14px var(--serif);color:#a99878;text-align:center}
.a3-hint.r{color:#d97a6a}
.a3-list{display:flex;flex-direction:column;gap:9px;margin:8px auto 10px;width:100%;max-width:560px}
.a3-list .a3-card{display:block;padding:0;border:none;background:none}
.a3-main{width:100%;display:flex;align-items:center;gap:12px;min-height:88px;padding:11px 12px;background:linear-gradient(180deg,#1d1610,#0d0a07);border:1px solid rgba(200,160,90,.32);border-radius:4px;color:#e6dccb;text-align:left;transition:transform .08s,border-color .15s}
.a3-main:not([disabled]):active{transform:scale(.975);border-color:#e0b458;background:linear-gradient(180deg,#33250f,#140e07)}
.a3-main[disabled]{opacity:.5}
.a3-ico{flex:0 0 auto;width:42px;height:42px;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle,#2c231c,#0e0a08);border:1px solid rgba(200,160,90,.35)}
.a3-ico svg{width:26px;height:26px}
.a3-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}
.a3-txt>b{font:600 15px var(--serif);letter-spacing:.1em;text-transform:uppercase;color:#e9cf86}
.a3-txt small{font:500 15px/1.3 var(--body);font-style:normal;color:#cfc3a8}
.a3-txt small b{font-weight:700;color:#efe4cc}
.a3-txt small b.up{color:#8fe08a}
.a3-txt small i{font-style:normal;color:#9a8a70}
.a3-vis{display:flex;align-items:center;gap:8px;min-height:16px}
.a3-vis .hearts.a3h{display:flex;gap:2px}
.a3-vis .hearts.a3h .hrt{width:15px;height:14px;margin:0}
.a3-w{font:600 14px var(--body);color:#d9c9a6}
.a3-w em{font-style:normal;font-weight:700;color:#e9cf86}
.a3-pips{display:flex;gap:7px;padding-left:2px}
.a3-pips i{width:9px;height:9px;transform:rotate(45deg);border:1px solid #7fa8ff;background:transparent}
.a3-pips i.on{background:#7fa8ff;box-shadow:0 0 6px rgba(127,168,255,.6)}
.a3-pips i.nx{border-color:#8fe08a;background:rgba(143,224,138,.4)}
.a3-pl{font:500 13px var(--body);color:#9a8a70}
.a3-val{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;min-width:44px}
.a3-val em{font:600 26px/1 var(--serif);font-style:normal;color:#f3e3b8}
.a3-val i{margin-top:6px;padding:2px 10px;font:700 13px/1.2 var(--body);font-style:normal;color:#0d0a07;background:#8fe08a;border-radius:9px}
.a3-main[disabled] .a3-val i{background:#6a6152}
.a3-burst{position:absolute;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;pointer-events:none;overflow:hidden;animation:a3Fade 2.1s ease-out forwards}
.a3-burst::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,rgba(6,4,2,.72),rgba(6,4,2,0) 58%)}
.a3-burst .a3-rays{position:absolute;left:50%;top:50%;width:640px;height:640px;margin:-320px 0 0 -320px;border-radius:50%;background:repeating-conic-gradient(rgba(255,214,120,.2) 0 7deg,rgba(255,214,120,0) 7deg 22deg);-webkit-mask-image:radial-gradient(circle,#000 16%,transparent 62%);mask-image:radial-gradient(circle,#000 16%,transparent 62%);animation:a3Spin 2.1s linear forwards}
.a3-burst small{position:relative;font:600 13px var(--serif);letter-spacing:.42em;color:#f3d27a;text-shadow:0 2px 8px #000;animation:a3Pop .5s cubic-bezier(.2,1.6,.4,1) both}
.a3-burst b{position:relative;font:600 92px/1 var(--serif);color:#fff3cf;text-shadow:0 0 22px rgba(255,190,80,.75),0 4px 14px #000;animation:a3Pop .6s .05s cubic-bezier(.2,1.6,.4,1) both}
.a3-burst p{position:relative;margin:8px 0 0;padding:6px 14px;font:600 14px var(--body);color:#8fe08a;background:rgba(8,6,4,.78);border:1px solid rgba(143,224,138,.35);border-radius:4px;animation:a3Pop .5s .25s cubic-bezier(.2,1.6,.4,1) both}
@keyframes a3Pop{0%{opacity:0;transform:scale(.4)}100%{opacity:1;transform:scale(1)}}
@keyframes a3Spin{0%{transform:rotate(0) scale(.6);opacity:0}15%{opacity:1}100%{transform:rotate(40deg) scale(1.15);opacity:.9}}
@keyframes a3Fade{0%,75%{opacity:1}100%{opacity:0}}
`; document.head.appendChild(st); }

// ---------------------------------------------------------------- German
if (DE3) Object.assign(DE, {
  'Your character now has three attributes: Vitality, Might and Spirit. Strength and Dexterity became Might, Mind and Intelligence became Spirit, each at the higher of the two.': 'Deine Figur hat jetzt drei Attribute: Vitalität, Kraft und Geist. Stärke und Geschick wurden zu Kraft, Konzentration und Intelligenz zu Geist, jeweils mit dem höheren der beiden Werte.',
  'The points that merged came back as the souls they cost: {0}.': 'Die Punkte, die zusammengelegt wurden, kamen als die Seelen zurück, die sie gekostet haben: {0}.',
  'Gems, resins, coals and catalysts are gone; spells need no catalyst now. What you held was sold for {0} souls.': 'Edelsteine, Harze, Gluten und Katalysatoren gibt es nicht mehr; Zauber brauchen keinen Katalysator mehr. Was du hattest, wurde für {0} Seelen verkauft.',
  'Three attributes': 'Drei Attribute', 'Next level': 'Nächste Stufe', 'Each touch buys one level.': 'Jede Berührung kauft eine Stufe.',
  'Not enough souls for the next level.': 'Nicht genug Seelen für die nächste Stufe.', 'This attribute is as high as it goes.': 'Dieses Attribut ist so hoch, wie es geht.',
  'Next heart at {0}': 'Nächstes Herz bei {0}', 'All eight hearts': 'Alle acht Herzen', '{0} of 4 spell slots': '{0} von 4 Zauberplätzen', 'next slot at {0}': 'nächster Platz bei {0}', 'Spells': 'Zauber', 'Slots': 'Plätze', '+1 Heart': '+1 Herz', 'Damage {0}': 'Schaden {0}', '+1 Spell slot': '+1 Zauberplatz',
  'Spells {0}%': 'Zauber {0}%', 'LEVEL UP': 'STUFE GESTIEGEN', 'REINFORCED': 'VERSTÄRKT', 'Grows with Spirit': 'Wächst mit Geist', 'Hushstones for the Smith': 'Schweigesteine für den Schmied',
});
