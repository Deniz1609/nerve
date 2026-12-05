'use strict';
// =====================================================================
// SILENT SOULS v72 - the Path of the Mighty's three rewards: one legendary skin (the Soul of the Mighty), the Signet of
// the Mighty (a ring that doubles the souls of every boss fight, for every character on this phone), and a place on
// The Mighty, the board of everyone who finished the path.
// =====================================================================

// ---------------------------------------------------------------- 1. one skin, legendary
// The Thornbound Soul (the old reward for five chapters) is gone; whoever wore it wears the Ember Soul again.
delete SKINS.thorn;
SKINS.mighty.r = 5;
{ const i = unlocks.skins.indexOf('thorn'); if (i >= 0) { unlocks.skins.splice(i, 1); saveUnlocks(); } }
if (settings.skin === 'thorn') { settings.skin = 'classic'; saveSettings(); }

// ---------------------------------------------------------------- 2. the Signet of the Mighty
// Kept in `unlocks.rings`, so every character on this phone has it, old or new. Each character wears it or not
// (`run.eq.ring`); a character that never chose wears it.
const RING_ID = 'mighty';
const RINGS = { mighty: { get name() { return RL('Signet of the Mighty', 'Siegelring der Mächtigen'); }, r: 5 } };
if (!Array.isArray(unlocks.rings)) unlocks.rings = [];
const ringOwned = () => unlocks.rings.includes(RING_ID);
const ringOn = () => !!(run && !run.rush && run.eq && run.eq.ring === RING_ID && ringOwned());
const ringAuto = () => { if (run && run.eq && run.eq.ring === undefined && ringOwned()) { run.eq.ring = RING_ID; return true; } return false; };
function ringArt(size = 64) {
  return `<span class="it-art ring-art" style="width:${size}px;height:${size}px"><svg viewBox="0 0 48 48" aria-hidden="true"><defs>
    <linearGradient id="rgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe6a4"/><stop offset=".5" stop-color="#c4963e"/><stop offset="1" stop-color="#5a3c12"/></linearGradient>
    <linearGradient id="rgD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5a24"/><stop offset="1" stop-color="#2a1a08"/></linearGradient>
    <radialGradient id="rgR" cx=".38" cy=".34" r=".7"><stop offset="0" stop-color="#ff9a8a"/><stop offset=".35" stop-color="#d42a30"/><stop offset="1" stop-color="#3a0408"/></radialGradient></defs>
    <ellipse cx="24" cy="31" rx="14.5" ry="10.5" fill="none" stroke="url(#rgD)" stroke-width="5"/>
    <path d="M9.5 31a14.5 10.5 0 0 0 29 0" fill="none" stroke="url(#rgG)" stroke-width="5" stroke-linecap="round"/>
    <path d="M12 34.5c3.4 3.6 8 5 12 5s8.6-1.4 12-5" fill="none" stroke="rgba(255,244,210,.55)" stroke-width=".9"/>
    <path d="M14.5 21.5 17 12l4 4.4L24 9l3 7.4L31 12l2.5 9.5z" fill="url(#rgG)" stroke="#1a1006" stroke-width=".8" stroke-linejoin="round"/>
    <circle cx="17" cy="12" r="1.2" fill="#fff0c0"/><circle cx="24" cy="9" r="1.3" fill="#fff0c0"/><circle cx="31" cy="12" r="1.2" fill="#fff0c0"/>
    <ellipse cx="24" cy="22.5" rx="8.6" ry="6.4" fill="url(#rgG)" stroke="#1a1006" stroke-width=".8"/>
    <ellipse cx="24" cy="22.3" rx="6.2" ry="4.5" fill="url(#rgR)" stroke="#2a0806" stroke-width=".6"/>
    <path d="M21 20.4c1-.9 2.3-1.3 3.6-1.2" stroke="rgba(255,230,220,.85)" stroke-width="1" stroke-linecap="round" fill="none"/></svg></span>`;
}
const RING_LORE = () => RL('Struck for the few who walked the whole road without ever growing stronger. Every foe that falls before its wearer gives up twice its souls.',
  'Geschlagen für die wenigen, die den ganzen Weg gingen, ohne je stärker zu werden. Jeder Feind, der vor seinem Träger fällt, gibt doppelt so viele Seelen her.');

// the ring in the inventory: it shows first among the Items
{ const _art = itemArt; itemArt = function (kind, id, size = 64) { return kind === 'ring' ? ringArt(size) : _art.apply(this, arguments); }; }
{ const _st = itemState; itemState = function (kind, key) {
  if (kind !== 'ring') return _st.apply(this, arguments);
  const own = ringOwned(), on = own && !!run && run.eq.ring === key; return { own, on, tag: on ? tl('Equipped') : '' }; }; }
{ const _nm = itemName; itemName = function (kind, key) { return kind === 'ring' ? RINGS[key].name : _nm.apply(this, arguments); }; }
{ const _rr = itemRar; itemRar = function (kind, key) { return kind === 'ring' ? RINGS[key].r : _rr.apply(this, arguments); }; }
{ const _card = itemCard; itemCard = function (kind, key, o = {}) {
  if (kind !== 'ring') return _card.apply(this, arguments);
  const R5 = RINGS[key], col = RHEX[R5.r], row = (k, v) => `<div class="ic-row"><span>${k}</span><b>${v}</b></div>`;
  return `${o.got ? `<div class="st-new" style="color:${col}">${RL('NEW RING', 'NEUER RING')} · ${RAR[R5.r].toUpperCase()}</div>` : ''}<div class="st-art">${ringArt(84)}</div>
    <h2 class="riso ic-name">${o.unknown ? '???' : R5.name}</h2>
    <div class="ic-type">${RL('Ring', 'Ring')} · <span style="color:${col}">${RAR[R5.r]}</span>${o.tag ? ` · <span class="${o.on ? 'g' : ''}">${o.tag}</span>` : ''}</div>
    <div class="ic-table">${row(RL('Effect', 'Wirkung'), RL('Souls from boss fights ×2', 'Seelen aus Bosskämpfen ×2'))}${row(RL('Kept by', 'Gehört'), RL('Every character', 'Jedem Charakter'))}</div>
    <p class="ic-lore">${RING_LORE()}</p>`; }; }
{ const _eq = setEquipped; setEquipped = function (kind, key, on) {
  if (kind === 'ring' && run) run.eq.ring = on ? key : null; // then the usual save and "Equipped"
  return _eq.apply(this, arguments); }; }
{ const _inv = inventoryHTML; inventoryHTML = function () {
  let h = _inv.apply(this, arguments);
  if (invTab !== 'goods' || !ringOwned() || !run) return h;
  const i = itemState('ring', RING_ID);
  const cell = `<button class="st-item ${i.on ? 'on' : ''}" data-a="sitem" data-k="ring" data-i="${RING_ID}" style="--rc:${RHEX[RINGS[RING_ID].r]}">${ringArt(52)}<b>${RINGS[RING_ID].name}</b>${i.tag ? `<small>${i.tag}</small>` : ''}<i class="rdot"></i></button>`;
  h = h.replace(/(<div class="st-grid[^"]*">)(<p class="st-note">[^<]*<\/p>)?/, (m, g) => g + cell);
  return h; }; }
// every character wears it unless it took it off
{ const _load = loadRun; loadRun = function () { const r = _load.apply(this, arguments); if (ringAuto()) saveRun(); return r; }; }
{ const _new = newRun; newRun = function () { const r = _new.apply(this, arguments); if (ringAuto()) saveRun(); return r; }; }
if (run && ringAuto()) saveRun();

// the souls of a won fight: the ring adds as much again as the fight gave (not the lost souls you took back)
{ const _cash = showCashout; showCashout = function () {
  const C = G.cash;
  if (C && !C.ring && !G.ringFresh && ringOn() && C.lines && C.lines.length) {
    const un = C.lines.find((l) => l.t === tl('Untouched')), extra = C.lines[0].v + (un ? un.v : 0);
    if (extra > 0) {
      C.lines.splice(un ? C.lines.indexOf(un) + 1 : 1, 0, { t: RINGS[RING_ID].name, v: extra });
      C.total += extra; run.souls += extra; C.ring = true; saveRun();
    }
  }
  G.ringFresh = false;
  return _cash.apply(this, arguments); }; }

// ---------------------------------------------------------------- 3. The Mighty
// Everyone who finished the path, fastest first (play time, then deaths). Online for all players once MIGHTY_DB holds
// the Supabase project's address and its public (anon / publishable) key; until then, and whenever the phone is
// offline, it shows the finishers kept on this phone. A finish is kept here first and sent when it can be.
const MIGHTY_DB = { url: '', key: '' };
const mtOnline = () => !!(MIGHTY_DB.url && MIGHTY_DB.key);
const mtHead = () => { const h = { apikey: MIGHTY_DB.key, 'Content-Type': 'application/json' }; if (/^eyJ/.test(MIGHTY_DB.key)) h.Authorization = 'Bearer ' + MIGHTY_DB.key; return h; };
const mtEsc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mtClean = (s) => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
const mtHall = () => store.get('mightyHall', []);
const mtSaveHall = (h) => store.set('mightyHall', h);
const mtRank = (a, b) => (a.secs - b.secs) || (a.deaths - b.deaths) || (a.d - b.d);
let mtBoard = store.get('mightyBoard', null), mtBusy = null;
function mtSend() {
  if (!mtOnline() || mtBusy) return mtBusy || Promise.resolve();
  const todo = mtHall().filter((e) => e.name && !e.sent);
  if (!todo.length) return Promise.resolve();
  mtBusy = Promise.all(todo.map((e) => fetch(`${MIGHTY_DB.url}/rest/v1/mighty`, { method: 'POST', headers: Object.assign(mtHead(), { Prefer: 'return=minimal' }),
    body: JSON.stringify({ run_id: e.id, name: e.name, cls: e.cls, secs: e.secs, deaths: e.deaths }) })
    .then((r) => { if (r.ok || r.status === 409) { const h = mtHall(), x = h.find((y) => y.id === e.id); if (x) { x.sent = true; mtSaveHall(h); } } })
    .catch(() => {}))).then(() => { mtBusy = null; });
  return mtBusy;
}
function mtFetch() {
  if (!mtOnline()) return Promise.resolve(null);
  return fetch(`${MIGHTY_DB.url}/rest/v1/mighty?select=run_id,name,cls,secs,deaths,created_at&order=secs.asc,deaths.asc,created_at.asc&limit=100`, { headers: mtHead(), cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((rows) => { if (!Array.isArray(rows)) return null; mtBoard = rows.map((x) => ({ id: x.run_id, name: x.name, cls: x.cls, secs: x.secs, deaths: x.deaths, d: Date.parse(x.created_at) || 0 })); store.set('mightyBoard', mtBoard); return mtBoard; })
    .catch(() => null);
}
// the rows to show: the board from the server (plus this phone's finishes it does not have yet), or this phone's own
function mtRows() {
  const mine = mtHall().filter((e) => e.name);
  if (!mtOnline() || !mtBoard) return { rows: mine.slice().sort(mtRank), all: false };
  const have = new Set(mtBoard.map((e) => e.id));
  return { rows: mtBoard.concat(mine.filter((e) => !have.has(e.id))).sort(mtRank), all: true };
}
function mtListHTML() {
  const { rows, all } = mtRows(), mine = new Set(mtHall().map((e) => e.id));
  const list = rows.slice(0, 100).map((e, i) => `<div class="lb-row mt-row ${mine.has(e.id) ? 'me' : ''}"><span class="lb-n">${i + 1}</span><span class="lb-c"><b>${mtEsc(e.name)}</b><small>${CLASSES[e.cls] ? CLASSES[e.cls].name : ''}</small></span><span class="lb-t">${fmtTime(e.secs)}</span><span class="lb-d">${svg('skull', 1.6)}${e.deaths}</span></div>`).join('');
  return { html: list || `<p class="st-note mt-empty">${RL('No one has finished the path yet. Be the first.', 'Noch niemand hat den Pfad beendet. Sei der Erste.')}</p>`, all };
}
// a finish: the skin, the ring, and a place on the board
mightyRecord = function () {
  if (!run || !run.mighty || !run.won || (run.journey || 1) > 1) return; // the board counts the first journey only
  if (unlock('skins', 'mighty')) setTimeout(() => toast(tl('Path of the Mighty: the <b>Soul of the Mighty</b> is yours.')), 1600);
  if (!ringOwned()) {
    unlocks.rings.push(RING_ID); saveUnlocks();
    if (ringAuto()) G.ringFresh = true; // it was not worn during the fight that earned it
    setTimeout(() => toast(RL('Path of the Mighty: the <b>Signet of the Mighty</b> is yours. Every character can wear it.', 'Pfad der Mächtigen: der <b>Siegelring der Mächtigen</b> gehört dir. Jeder Charakter kann ihn tragen.')), 2600);
  }
  if (settings.dev) return; // v76: a dev-mode run gets the rewards but no place on the board
  const id = String(run.mid || Date.now()), h = mtHall().filter((e) => e.id !== id);
  h.push({ id, name: '', cls: run.cls, secs: Math.max(1, Math.round(run.pt || 0)), deaths: (run.st && run.st.deaths) || 0, d: Date.now(), sent: false });
  mtSaveHall(h); G.mtAsk = id;
};
// the name: asked once the souls are counted, before the ending; "Later" keeps the place for the path's own screen
function mtAskName(id, then) {
  const e = mtHall().find((x) => x.id === id); if (!e) { if (then) then(); return; }
  sheetActs = [];
  openModal(`<div class="dialog mt-name"><span class="mt-crest">${TITLE_ICON.mighty}</span><h2 class="riso">${RL('The Mighty', 'Die Mächtigen')}</h2>
    <p class="st-note">${RL('You walked the whole path without growing stronger. Carve your name among the Mighty.', 'Du bist den ganzen Pfad gegangen, ohne stärker zu werden. Meißle deinen Namen unter die Mächtigen.')}</p>
    <div class="mt-you"><span>${fmtTime(e.secs)}</span><span>${svg('skull', 1.6)}${e.deaths}</span></div>
    <input id="mtName" type="text" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="${RL('Your name', 'Dein Name')}" value="${mtEsc(store.get('mightyName', ''))}">
    <div class="row"><button class="btn ghost" data-a="mtlater">${RL('Later', 'Später')}</button><button class="btn" data-a="mtcarve">${RL('Carve it', 'Einmeißeln')}</button></div></div>`, true);
  const inp = document.getElementById('mtName');
  inp.addEventListener('keydown', (ev) => { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); A.mtcarve(); } });
  mtAfter = then || null; mtWho = id;
}
let mtAfter = null, mtWho = null;
const mtDone = () => { const f = mtAfter; mtAfter = null; mtWho = null; closeModal(); if (f) f(); };
Object.assign(A, {
  mtcarve: () => {
    const inp = document.getElementById('mtName'), name = mtClean(inp && inp.value);
    if (!name) { deny(RL('Write a name first.', 'Schreib zuerst einen Namen.')); if (inp) inp.focus(); return; }
    const h = mtHall(), e = h.find((x) => x.id === mtWho); if (e) { e.name = name; e.sent = false; mtSaveHall(h); }
    store.set('mightyName', name); Snd.kindle(); buzz([20, 30, 40]);
    toast(RL('Your name stands among <b>the Mighty</b>.', 'Dein Name steht unter <b>den Mächtigen</b>.'));
    mtSend().then(() => { if (document.querySelector('.mighty-scr')) mtPaintBoard(true); });
    mtDone();
  },
  mtlater: () => { Snd.select(); mtDone(); },
  mtname: () => { const e = mtHall().find((x) => !x.name); if (e) { Snd.select(); mtAskName(e.id, () => showMighty()); } },
});
{ const _collect = A.collect; A.collect = function (...a) {
  const id = G.mtAsk; if (id) { G.mtAsk = null; mtAskName(id, () => _collect.apply(this, a)); return; }
  return _collect.apply(this, a); }; }

// the path's own screen: the rules, the three rewards, The Mighty
function mtPaintBoard(fresh) {
  const box = document.querySelector('.mighty-scr .lb'), sm = document.querySelector('.mighty-scr .mt-lbsec small'); if (!box) return;
  const L = mtListHTML(); box.innerHTML = L.html;
  if (sm) sm.textContent = L.all ? RL('all players', 'alle Spieler') : RL('on this phone', 'auf diesem Handy');
  if (fresh) box.classList.add('fresh');
}
showMighty = function () {
  closeModal(); Snd.select();
  const sv = loadSlot(MIGHTY_SLOT), L = mtListHTML(), unnamed = mtHall().some((e) => !e.name);
  const rule = (ico, head, txt) => `<div class="mt-rule"><span class="mt-ico">${MT_ICO[ico]}</span><span><b>${head}</b><small>${txt}</small></span></div>`;
  const rw = (art, got, name, what, tip) => `<div class="mt-rw ${got ? 'got' : ''}" data-tip="${tip}">${art}<span><b>${name}</b><small>${what}</small><i>${got ? tl('Earned') : tl('Not yet earned')}</i></span></div>`;
  const onBoard = mtHall().some((e) => e.name);
  show(`<div class="screen mighty-scr mt2 mt3">
    <div class="mt-hero"><span class="mt-crest">${TITLE_ICON.mighty}</span><h2 class="riso">${tl('Path of the Mighty')}</h2><p>${tl('A new character who never levels up.')}</p></div>
    <div class="mt-rules2">
      ${rule('one', tl('Level 1, for good'), tl('You cannot level up. Your attributes stay as they are.'))}
      ${rule('anvil', tl('Only your weapons grow'), tl('The Smith still reinforces and infuses them. That is your only way to grow stronger.'))}
      ${rule('road', tl('Everything else is the same'), tl('The same chapters, foes, bonfires and items as a normal game.'))}
    </div>
    <div class="mt-sec">${tl('Rewards')}<small>${RL('for finishing the path', 'für das Ende des Pfads')}</small></div>
    <div class="mt-rws mt-rws3">
      ${rw(itemArt('skins', 'mighty', 46), unlocks.skins.includes('mighty'), SKINS.mighty.name, RL('Legendary skin', 'Legendärer Skin'), 'mtskin')}
      ${rw(ringArt(46), ringOwned(), RINGS[RING_ID].name, RL('Souls from boss fights ×2', 'Seelen aus Bosskämpfen ×2'), 'mtring')}
      ${rw(`<span class="it-art mt-crown" style="width:46px;height:46px">${TITLE_ICON.mighty}</span>`, onBoard, RL('The Mighty', 'Die Mächtigen'), RL('Your name on the board', 'Dein Name auf der Liste'), 'mtboard')}
    </div>
    <div class="mt-sec mt-lbsec">${RL('The Mighty', 'Die Mächtigen')}<small>${L.all ? RL('all players', 'alle Spieler') : RL('on this phone', 'auf diesem Handy')}</small></div>
    <div class="lb">${L.html}</div>
    ${unnamed ? `<button class="btn ghost mt-carve" data-a="mtname">${RL('Carve your name', 'Meißle deinen Namen ein')}</button>` : ''}
    <div class="grow"></div>
    ${sv ? `<button class="btn big" data-a="mightycont">${tl('Continue')} · ${tl('Chapter {0}', Math.min(sv.world, FINAL_WORLD))}</button>` : ''}
    <div class="row"><button class="btn ghost" data-a="title">${tl('Back')}</button><button class="btn ${sv ? 'ghost' : ''}" data-a="mightynew">${sv ? tl('Begin anew') : tl('Begin')}</button></div>
  </div>`);
  paintCritters();
  if (mtOnline()) mtSend().then(mtFetch).then((b) => { if (b) mtPaintBoard(false); });
};
A.mighty = showMighty;
mtSend(); // a finish that could not be sent before goes now

// hold-to-explain notes
Object.assign(RL_TIPS, {
  mtskin: [['Soul of the Mighty', 'A legendary skin for your Soul. Yours on every character once you finish the path.'], ['Seele der Mächtigen', 'Ein legendärer Skin für deine Seele. Gehört jedem deiner Charaktere, sobald du den Pfad beendest.']],
  mtring: [['Signet of the Mighty', 'A ring: every boss fight gives twice the souls. Every character can wear it, new ones too. Take it off in the Inventory under Items.'], ['Siegelring der Mächtigen', 'Ein Ring: jeder Bosskampf gibt doppelt so viele Seelen. Jeder Charakter kann ihn tragen, auch neue. Ablegen im Inventar unter Gegenstände.']],
  mtboard: [['The Mighty', 'Everyone who finished the path, fastest first. Play time counts only while the game is open; deaths decide a tie.'], ['Die Mächtigen', 'Alle, die den Pfad beendet haben, die Schnellsten zuerst. Die Spielzeit zählt nur, solange das Spiel offen ist; bei Gleichstand entscheiden die Tode.']],
});

{ const st = document.createElement('style'); st.textContent = `
.mt3{overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch}.mt3>*{flex-shrink:0}.mt3 .lb{max-height:none;overflow:visible}
.ring-art svg{width:100%;height:100%;filter:drop-shadow(0 2px 3px rgba(0,0,0,.8))}
.mt3 .mt-rws3{grid-template-columns:1fr;gap:5px}
.mt3 .mt-rws3 .mt-rw{padding:6px 10px;gap:10px}
.mt3 .mt-rw b{font-size:13px}.mt3 .mt-rw small{font-size:12px}.mt3 .mt-rw i{font:italic 11px var(--body);color:var(--dim)}.mt3 .mt-rw.got i{color:var(--gold)}
.mt-crown svg{width:100%;height:100%}
.mt-row .lb-c{display:flex;flex-direction:column;min-width:0;line-height:1.15}.mt-row .lb-c b{font:600 14px var(--serif);color:#efe6d2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mt-row .lb-c small{font:500 11px var(--body);color:var(--dim)}
.mt-row{grid-template-columns:24px minmax(0,1fr) auto auto}
.mt-row.me{box-shadow:inset 0 0 14px rgba(217,171,76,.14)}
.lb.fresh .mt-row.me{animation:mtGlow 1.6s ease-out}
@keyframes mtGlow{from{box-shadow:inset 0 0 26px rgba(240,200,110,.6)}}
.mt-carve{align-self:center}
.dialog.mt-name{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}
.dialog.mt-name .mt-crest{width:58px;height:58px}
.dialog.mt-name h2{margin:0;letter-spacing:.1em}
.mt-you{display:flex;gap:16px;font:600 14px var(--serif);color:#d9cdb4}.mt-you span{display:inline-flex;gap:4px;align-items:center}.mt-you svg{width:13px;height:13px}
#mtName{width:100%;box-sizing:border-box;padding:11px 12px;font:600 17px var(--serif);letter-spacing:.04em;text-align:center;color:#f2e8d2;background:rgba(0,0,0,.55);border:1px solid rgba(217,171,76,.55);border-radius:4px;outline:none;-webkit-user-select:text;user-select:text}
#mtName:focus{border-color:var(--gold);box-shadow:0 0 0 2px rgba(217,171,76,.25)}
.dialog.mt-name .row{width:100%}`;
  document.head.appendChild(st); }
