'use strict';
// =====================================================================
// HEART SOULS - screens: title, save slots and classes, the map (bonfires, merchants, people), the bonfire
// (rest, level up, inventory, travel), merchants, prepare, victory, death, boss rush, menus
// Every text the player reads goes through tl() (js/lang_de.js holds the German).
// =====================================================================
const SAVE_V = 8, SLOTS = 5;
const slotKey = (i) => 'slot' + i;
function loadSlot(i) { const s = store.get(slotKey(i), null); return s && s.v === SAVE_V && s.stats ? s : null; }
const lastSlot = () => { const i = store.get('lastSlot', null); return i != null && loadSlot(i) ? i : null; };
const hasSave = () => { for (let i = 0; i < SLOTS; i++) if (loadSlot(i)) return true; return false; };
function saveRun() { if (typeof devSouls === 'function') devSouls(); if (run && !run.rush && run.slot != null) { store.set(slotKey(run.slot), run); store.set('lastSlot', run.slot); } }
let toastTimer = 0;
function toast(msg) { toastEl.innerHTML = msg; toastEl.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2400); }
function deny(msg) { Snd.deny(); buzz(20); toast(msg); }
function leaveArena() {
  document.querySelectorAll('.diedband:not(.out)').forEach((e) => e.remove());
  if (fireFx.active || $('#fireov')) closeFire(true);
  if (typeof BF_VID !== 'undefined') BF_VID.pause();
  G.showArena = false; G.phase = 'idle'; hud.classList.remove('on'); pausebar.classList.remove('on'); { const ab = document.getElementById('arenabg'); if (ab) ab.className = ''; }
  scr.style.pointerEvents = ''; boxCache = ''; boxmsg.innerHTML = ''; G.bgDim = 1; mapView.active = false;
}
function show(html) { scr.innerHTML = html; scr.scrollTop = 0; }
const journeyTag = (j) => ((j || 1) > 1 ? ' · ' + tl('JOURNEY {0}', j) : '');
ICON.soul = '<path d="M12 21.5c-3.6 0-6.2-2.5-6.2-5.8 0-3.7 3.1-5.4 4.3-8.7.7 2.1.2 3.5-.4 4.8 1.7-.6 3.7-2.7 3.9-6.8 3.1 2.7 4.6 6.2 4.6 9.7 0 4.2-2.6 6.8-6.2 6.8z"/><path d="M12 18.5c-1.4 0-2.4-1-2.4-2.3 0-1.4 1.2-2.2 1.7-3.5.9 1.2 3.1 2 3.1 3.6 0 1.3-1 2.2-2.4 2.2z"/>';
ICON.vial = '<path d="M9.5 3h5M10.5 3v4.2L6.6 13.5a5.6 5.6 0 1 0 10.8 0L13.5 7.2V3"/><path d="M7.4 14.5h9.2"/>';
ICON.fireico = '<path d="M12 3c1 3.5 5 5.2 5 9.6a5 5 0 0 1-10 0c0-2.6 1.6-3.6 2.1-5.7 1.1 1 1.7 2.3 1.7 3.7 1.2-2 1.5-4.7 1.2-7.6z"/><path d="M5 21h14"/>';
ICON.x = '<path d="M6 6l12 12M18 6L6 18"/>';
ICON.info = '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>';
ICON.cog = '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>';
ICON.gear = '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3L5.5 5.5"/><circle cx="12" cy="12" r="6.4"/>';
ICON.door = '<path d="M6 21V4.5L15 3v18"/><path d="M15 5h3v16M3.5 21h17"/><path d="M12 12.5v.5"/>';
ICON.rest = '<path d="M12 3c1 3.5 5 5.2 5 9.6a5 5 0 0 1-10 0c0-2.6 1.6-3.6 2.1-5.7 1.1 1 1.7 2.3 1.7 3.7 1.2-2 1.5-4.7 1.2-7.6z"/><path d="M4 21l16-3M20 21L4 18"/>';
ICON.levelup = '<path d="M12 3l3 5h-6z"/><path d="M12 8v13"/><path d="M6.5 13.5l5.5-3 5.5 3M6.5 18l5.5-3 5.5 3"/>';
ICON.journey = '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2z"/><path d="M9 4v14M15 6v14"/>';
ICON.leave = '<path d="M14 6l-6 6 6 6"/><path d="M8.5 12H20"/>';
ICON.shieldico = '<path d="M5 4.5c4.7-1.2 9.3-1.2 14 0 .3 8-2.2 13-7 16-4.8-3-7.3-8-7-16z"/><path d="M12 4v16.5M5.4 10h13.2"/>';
const soulsHTML = (n) => `<span class="souls-n">${svg('soul', 1.8)}<i>${fmt(n || 0)}</i></span>`;
function hpBarHTML(cur, max, cls = '') { return `<div class="hpline ${cls}"><div class="pbar hp" style="width:${(clamp(max / 1200, .45, 1) * 100).toFixed(1)}%"><i class="fill" style="transform:scaleX(${clamp(cur / max, 0, 1).toFixed(4)})"></i></div><small>${fmt(Math.ceil(cur))} / ${fmt(max)}</small></div>`; }
function topbar(souls) {
  const w = Math.min(run.world, FINAL_WORLD), s = souls == null ? run.souls : souls;
  return `<div class="topbar"><div class="tb-l"><span class="lv">${tl('LV {0}', stats.level)}</span>${hpBarHTML(run.hp, stats.maxHP, 'mini')}</div>
    <div class="tb-mid">${tl('CHAPTER {0}', w)}${journeyTag(run.journey)}<small>${WORLDS[w - 1].name}</small></div><div class="money">${soulsHTML(s)}</div></div>`;
}
const rarTag = (r) => (r ? `<span class="rar" style="--c:${RHEX[r]}">${RAR[r]}</span>` : '');
const infoBtn = (act, cls = '') => `<button class="btn ghost ibtn ${cls}" data-a="${act}" aria-label="${tl('Info')}">${svg('info', 1.8)}</button>`;
// count a number up on screen (souls)
function countUp(el, from, to, ms, done) {
  if (!el) { if (done) done(); return; }
  const t0 = performance.now();
  const step = (now) => { const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); else if (done) done(); };
  requestAnimationFrame(step);
}
// item art: the painted pictures (art/w weapons and shields, sp spells, tq techniques, hs hearts, fx hit effects)
const ART_DIR = { weapon: 'w', shield: 'w', spell: 'sp', tech: 'tq', skins: 'hs', trails: 'fx' };
function itemArt(kind, id, size = 64) {
  const st = `style="width:${size}px;height:${size}px"`;
  if (kind === 'skins') return `<span class="it-art soul" ${st}><i style="background-image:url(art/soul/${(SKINS[id] && SKINS[id].soul) || 'ember'}.webp)"></i></span>`;
  if (kind === 'mat') return matIcon(id, size);
  if (ART_DIR[kind]) return `<span class="it-art" ${st}><img src="art/${ART_DIR[kind]}/${id}.webp" alt="" decoding="async" draggable="false"></span>`;
  if (kind === 'vial') return `<span class="it-art" ${st}><img src="art/w/flask.webp" alt="" draggable="false"></span>`;
  return `<span class="st-icon" ${st}>${svg('soul', 1.6)}</span>`;
}
// a class's starting gear, laid out together
function classArt(cls, size) {
  const K = CLASSES[cls] || CLASSES.knight, a = [['w', K.weapon]];
  if (K.shield) a.unshift(['w', K.shield]);
  if (!K.shield && K.spells && K.spells[0]) a.push(['sp', K.spells[0]]);
  return `<span class="cls-art n${a.length}" style="width:${size}px;height:${size}px">${a.map(([d, id]) => `<img src="art/${d}/${id}.webp" alt="" draggable="false">`).join('')}</span>`;
}
function paintItem(cvs, draw) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), S = cvs.getBoundingClientRect().width || parseFloat(cvs.style.width) || 64;
  cvs.width = S * dpr; cvs.height = S * dpr; const c = cvs.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); draw(c, S);
}
// a dark stone ground with a faint light behind the item
function itemGround(c, S, col) {
  const g = c.createRadialGradient(S * .45, S * .4, S * .05, S / 2, S / 2, S * .7); g.addColorStop(0, col ? col + '30' : 'rgba(120,100,80,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, S, S);
}
function paintCritters(root = scr) {
  root.querySelectorAll('canvas[data-prize]').forEach((cvs) => paintItem(cvs, (c, S) => drawPrize(c, S / 2, S / 2, S * .3, +cvs.dataset.prize, 0)));
  root.querySelectorAll('canvas[data-tech]').forEach((cvs) => techPreview(cvs, cvs.dataset.tech));
  root.querySelectorAll('canvas[data-weapon]').forEach((cvs) => paintItem(cvs, (c, S) => {
    const W = WEAPONS[cvs.dataset.weapon]; itemGround(c, S, W.fx ? WFX[W.fx].col : null);
    c.save(); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = S * .06; c.shadowOffsetX = S * .02; c.shadowOffsetY = S * .03;
    drawWeapon(c, W.id, S / 2, S / 2, S * 1.14, .78, { lw: .42 }); c.restore();
  }));
  root.querySelectorAll('canvas[data-shield]').forEach((cvs) => paintItem(cvs, (c, S) => { itemGround(c, S, null); c.save(); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = S * .06; drawShield(c, cvs.dataset.shield, S / 2, S / 2, S * .78); c.restore(); }));
  root.querySelectorAll('canvas[data-spell]').forEach((cvs) => paintItem(cvs, (c, S) => drawSpell(c, cvs.dataset.spell, S / 2, S / 2, S * .44, .6)));
  root.querySelectorAll('canvas[data-boss]').forEach((cvs) => { const id = cvs.dataset.boss, sz = cvs.getBoundingClientRect().width || 66, im = bossImg(id); bossPortrait(cvs, id, sz); if (im && !im.complete) im.addEventListener('load', () => bossPortrait(cvs, id, sz), { once: true }); });
  root.querySelectorAll('canvas[data-skin]').forEach((cvs) => skinPreview(cvs, cvs.dataset.skin, null));
  root.querySelectorAll('canvas[data-trail]').forEach((cvs) => fxPreview(cvs, cvs.dataset.trail));
  root.querySelectorAll('canvas[data-merchant]').forEach((cvs) => paintItem(cvs, (c, S) => drawMerchant(c, S / 2, S * .56, S * .42, G.time)));
  root.querySelectorAll('canvas[data-cls]').forEach((cvs) => paintItem(cvs, (c, S) => drawClassArt(c, cvs.dataset.cls, S)));
}
function techPreview(cvs, id) {
  paintItem(cvs, (c, S) => {
    const T = TECHS[id], g = c.createRadialGradient(S / 2, S / 2, S * .1, S / 2, S / 2, S * .5); g.addColorStop(0, T.col + '44'); g.addColorStop(1, T.col + '00');
    c.fillStyle = g; c.fillRect(0, 0, S, S);
    if (id === 'arrow') { c.save(); c.translate(S / 2, S / 2); c.rotate(.6); drawArrowShape(c, S * .85, .9, 1.3); c.restore(); return; }
    if (id === 'wheel') { drawShipWheel(c, S / 2, S / 2, S * .44, .2); return; }
    const w = S * .8, h = S * .5, x0 = (S - w) / 2, y0 = (S - h) / 2;
    c.fillStyle = '#5a1a1a'; c.strokeStyle = '#0a0806'; c.lineWidth = 2; c.beginPath(); c.roundRect(x0, y0, w, h, 6); c.fill(); c.stroke();
    const rw = (w - 12) / 3;
    for (let i = 0; i < 3; i++) { const rx = x0 + 4 + i * (rw + 2); c.fillStyle = '#e6dccb'; c.fillRect(rx, y0 + 5, rw, h - 10);
      c.save(); c.translate(rx + rw / 2, y0 + h / 2); const sc = rw * .8 / 24; c.scale(sc, sc); c.translate(-12, -12); c.strokeStyle = '#a01a1a'; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke(glyph('seven')); c.restore(); }
  });
}
// a class's starting gear, laid out together
function drawClassArt(c, cls, S) {
  const K = CLASSES[cls]; itemGround(c, S, cls === 'sorcerer' ? '#ff7a2a' : cls === 'thief' ? '#c0182a' : null);
  c.save(); c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = S * .05;
  if (cls === 'knight') { drawShield(c, K.shield, S * .38, S * .55, S * .62); drawWeapon(c, K.weapon, S * .64, S * .46, S * .9, .32, { lw: .4 }); }
  else if (cls === 'thief') { drawWeapon(c, K.weapon, S * .44, S * .5, S * .78, -.55, { lw: .4 }); drawWeapon(c, K.weapon, S * .58, S * .52, S * .7, .5, { lw: .4 }); }
  else { drawWeapon(c, K.weapon, S * .36, S * .55, S * .66, -.35, { lw: .4 }); c.shadowBlur = 0; drawSpell(c, K.spells[0], S * .64, S * .42, S * .2, .4); }
  c.restore();
}
// portraits of the people on the road and the Salt Peddler, drawn as a framed medallion
const PORTRAIT = {};
function portraitImg(src) { let im = PORTRAIT[src]; if (!im) { im = new Image(); im.decoding = 'async'; im.src = `art/${src}.webp`; PORTRAIT[src] = im; } return im; }
function drawMedallion(c, src, x, y, r, glow) {
  const im = portraitImg(src); if (!im.complete || !im.naturalWidth) return false;
  c.save();
  if (glow) { c.shadowColor = glow; c.shadowBlur = r * .6; }
  c.fillStyle = '#0a0806'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.shadowBlur = 0;
  c.save(); c.beginPath(); c.arc(x, y, r * .9, 0, TAU); c.clip(); c.drawImage(im, x - r * 1.05, y - r * 1.02, r * 2.1, r * 2.1); c.restore();
  c.strokeStyle = '#b8903a'; c.lineWidth = Math.max(1.2, r * .09); c.beginPath(); c.arc(x, y, r * .92, 0, TAU); c.stroke();
  c.strokeStyle = '#0a0806'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
  c.restore(); return true;
}
const merchantOf = (w) => ({ name: MERCHANT_NAME, line: MERCHANT_LINES[(w - 1) % MERCHANT_LINES.length] });
// the Salt Peddler (a hooded figure with a lantern until the portrait has loaded)
function drawMerchant(c, x, y, s, t) {
  if (drawMedallion(c, 'merchant', x, y - s * .1, s * .95, 'rgba(255,170,80,.55)')) return;
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(0, s * .95, s * .8, s * .2, 0, 0, TAU); c.fill();
  c.fillStyle = '#2a2420'; c.strokeStyle = '#0a0806'; c.lineWidth = Math.max(1, s * .04);
  c.beginPath(); c.moveTo(0, -s * 1.05); c.quadraticCurveTo(s * .75, -s * .7, s * .72, s * .95); c.lineTo(-s * .72, s * .95); c.quadraticCurveTo(-s * .75, -s * .7, 0, -s * 1.05); c.fill(); c.stroke();
  c.fillStyle = '#0c0a08'; c.beginPath(); c.ellipse(0, -s * .42, s * .3, s * .32, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,190,110,.9)'; for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * s * .11, -s * .44, s * .035, 0, TAU); c.fill(); }
  c.fillStyle = '#4a3a2a'; c.fillRect(-s * .8, s * .1, s * .9, s * .55); c.strokeRect(-s * .8, s * .1, s * .9, s * .55);
  const fl = .7 + .3 * Math.sin(t * 7), g = c.createRadialGradient(s * .62, s * .15, 1, s * .62, s * .15, s * .6); g.addColorStop(0, `rgba(255,180,90,${(.55 * fl).toFixed(2)})`); g.addColorStop(1, 'rgba(255,140,60,0)');
  c.fillStyle = g; c.beginPath(); c.arc(s * .62, s * .15, s * .6, 0, TAU); c.fill();
  c.fillStyle = '#3a2a1a'; c.fillRect(s * .5, -s * .08, s * .24, s * .06); c.fillStyle = `rgba(255,200,120,${fl.toFixed(2)})`; c.fillRect(s * .52, -s * .02, s * .2, s * .28);
  c.restore();
}

// =====================================================================
// title, save slots, classes
// =====================================================================
// raised, metal-looking icons for the title plates (gradients and a drop shadow give them depth)
const DEFS = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const TITLE_ICON = {
  // v35: richer icons; each one is shaded metal, leather or parchment with a few readable details
  sword: `<svg viewBox="0 0 48 48"><defs>${DEFS('tsB', [[0, '#ffffff'], [.4, '#c4c2bc'], [1, '#55524c']])}${DEFS('tsG', [[0, '#fbe6a4'], [.45, '#c89a40'], [1, '#5a3c12']])}${DEFS('tsL', [[0, '#6a4026'], [1, '#2a160a']])}</defs>
    <g transform="translate(24 24) scale(1.14) rotate(40) translate(-24 -24)">
    <path d="M21.5 6.5 24 .8l2.5 5.7v21.8h-5z" fill="url(#tsB)" stroke="#16130f" stroke-width=".8"/><path d="M24 .8 21.5 6.5v21.8H24z" fill="rgba(0,0,0,.22)"/>
    <path d="M24 6v20" stroke="#4e4b45" stroke-width="1.3"/><path d="M24.9 6.5v19" stroke="rgba(255,255,255,.75)" stroke-width=".5"/>
    <path d="M21.5 26.5h5v2h-5z" fill="#8c8780" stroke="#16130f" stroke-width=".5"/>
    <path d="M12.2 27.4c1.4.9 2.6 1.1 3.8 1h16c1.2.1 2.4-.1 3.8-1-.3 2.3-1.6 3.5-3.6 3.6H15.8c-2-.1-3.3-1.3-3.6-3.6z" fill="url(#tsG)" stroke="#1a1006" stroke-width=".7"/>
    <path d="M15 29h18" stroke="rgba(255,240,200,.55)" stroke-width=".5"/><circle cx="24" cy="29.6" r="1.7" fill="#b0201a" stroke="#2a0806" stroke-width=".6"/><circle cx="23.5" cy="29.1" r=".5" fill="#ffb0a0"/>
    <rect x="22.2" y="31" width="3.6" height="9" rx=".6" fill="url(#tsL)" stroke="#120804" stroke-width=".6"/>
    <path d="M22.2 32.6l3.6-1M22.2 34.6l3.6-1M22.2 36.6l3.6-1M22.2 38.6l3.6-1" stroke="#8a5a34" stroke-width=".7"/>
    <path d="M24 40.2l2.9 2.6-2.9 3.4-2.9-3.4z" fill="url(#tsG)" stroke="#1a1006" stroke-width=".7"/><circle cx="24" cy="42.9" r=".8" fill="#fff4d0"/></g></svg>`,
  mighty: `<svg viewBox="0 0 48 48"><defs>${DEFS('tmB', [[0, '#f4f2ee'], [.5, '#a8a6a0'], [1, '#4a4844']])}${DEFS('tmG', [[0, '#fbe6a4'], [.5, '#c4963e'], [1, '#5a3c12']])}${DEFS('tmR', [[0, '#9a2a1c'], [1, '#3a0a06']])}</defs>
    <g transform="rotate(-38 24 24)"><path d="M22.2 3.5 24 .5l1.8 3V31h-3.6z" fill="url(#tmB)" stroke="#16130f" stroke-width=".6"/><path d="M18.5 31h11v2h-11z" fill="url(#tmG)" stroke="#1a1006" stroke-width=".5"/><path d="M23 33h2v7h-2z" fill="#3a2414"/><circle cx="24" cy="41.2" r="1.6" fill="url(#tmG)" stroke="#1a1006" stroke-width=".5"/></g>
    <g transform="rotate(38 24 24)"><path d="M22.2 3.5 24 .5l1.8 3V31h-3.6z" fill="url(#tmB)" stroke="#16130f" stroke-width=".6"/><path d="M18.5 31h11v2h-11z" fill="url(#tmG)" stroke="#1a1006" stroke-width=".5"/><path d="M23 33h2v7h-2z" fill="#3a2414"/><circle cx="24" cy="41.2" r="1.6" fill="url(#tmG)" stroke="#1a1006" stroke-width=".5"/></g>
    <g transform="translate(24 26) scale(.82) translate(-24 -27)">
    <path d="M24 13.5c5 0 9.5.8 11.5 2.2V25c0 7.6-5.2 12.8-11.5 16-6.3-3.2-11.5-8.4-11.5-16v-9.3c2-1.4 6.5-2.2 11.5-2.2z" fill="url(#tmR)" stroke="url(#tmG)" stroke-width="1.8"/>
    <path d="M24 15.6c4.2 0 7.8.6 9.4 1.6V25c0 6.2-4.1 10.6-9.4 13.5" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="1.2"/>
    <path d="M14.6 17.4c2.4-.9 5.6-1.4 9.4-1.4" stroke="rgba(255,220,180,.45)" stroke-width=".8" fill="none"/>
    <path d="M17.6 30.5v-7.2l3 3.2L24 21l3.4 5.5 3-3.2v7.2z" fill="url(#tmG)" stroke="#2a1606" stroke-width=".7" stroke-linejoin="round"/>
    <path d="M17.6 30.5h12.8v2H17.6z" fill="url(#tmG)" stroke="#2a1606" stroke-width=".6"/>
    <circle cx="24" cy="20.4" r="1.2" fill="#f4e2a0"/><circle cx="17.6" cy="22.6" r=".9" fill="#f4e2a0"/><circle cx="30.4" cy="22.6" r=".9" fill="#f4e2a0"/><circle cx="24" cy="31.5" r=".8" fill="#c0281c"/></g></svg>`,
  helm: `<svg viewBox="0 0 48 48"><defs>${DEFS('thS', [[0, '#eceae4'], [.45, '#8a8780'], [1, '#26241f']])}${DEFS('thH', [[0, '#f6ecd2'], [.6, '#bca67a'], [1, '#5e4e30']])}${DEFS('thG', [[0, '#f4d890'], [1, '#6a4a16']])}</defs>
    <path d="M11.5 23C4.5 21.5 1.5 12.5 4.5 4.5c.8 7 4 10.6 9.2 11.8z" fill="url(#thH)" stroke="#2a2016" stroke-width=".8"/><path d="M36.5 23c7-1.5 10-10.5 7-18.5-.8 7-4 10.6-9.2 11.8z" fill="url(#thH)" stroke="#2a2016" stroke-width=".8"/>
    <path d="M5.6 9.5l2.4.6M6.6 13.4l2.6.2M8.6 16.6l2.6-.4M42.4 9.5l-2.4.6M41.4 13.4l-2.6.2M39.4 16.6l-2.6-.4" stroke="#6e5a36" stroke-width=".8"/>
    <path d="M11.5 26c0-10.2 5.2-16.5 12.5-16.5S36.5 15.8 36.5 26v10.5L32 43H16l-4.5-6.5z" fill="url(#thS)" stroke="#121110" stroke-width="1"/>
    <path d="M24 9.5c4.6 0 8.6 2.6 10.6 7.4" stroke="rgba(0,0,0,.35)" stroke-width="2.2" fill="none"/>
    <path d="M24 9.5V43" stroke="#1e1c19" stroke-width="2"/><path d="M23.2 10.5V42" stroke="rgba(255,255,255,.45)" stroke-width=".6"/>
    <path d="M11.8 23.5h24.4" stroke="url(#thG)" stroke-width="1.8"/>
    <path d="M14.5 27.4h7.2M26.3 27.4h7.2" stroke="#050504" stroke-width="2.6" stroke-linecap="round"/><path d="M14.5 28.6h7.2M26.3 28.6h7.2" stroke="rgba(255,120,40,.35)" stroke-width=".6"/>
    <circle cx="17" cy="33" r=".9" fill="#0a0908"/><circle cx="19.6" cy="33" r=".9" fill="#0a0908"/><circle cx="17" cy="36" r=".9" fill="#0a0908"/><circle cx="19.6" cy="36" r=".9" fill="#0a0908"/>
    <circle cx="28.4" cy="33" r=".9" fill="#0a0908"/><circle cx="31" cy="33" r=".9" fill="#0a0908"/><circle cx="28.4" cy="36" r=".9" fill="#0a0908"/><circle cx="31" cy="36" r=".9" fill="#0a0908"/>
    <circle cx="13.6" cy="23.5" r=".8" fill="#fff0c0"/><circle cx="34.4" cy="23.5" r=".8" fill="#fff0c0"/><circle cx="13.4" cy="36" r=".7" fill="#d8d4cc"/><circle cx="34.6" cy="36" r=".7" fill="#d8d4cc"/>
    <path d="M14.5 16c2.6-3.4 5.8-5 9.5-5" stroke="rgba(255,255,255,.75)" stroke-width="1.1" fill="none" stroke-linecap="round"/></svg>`,
  book: `<svg viewBox="0 0 48 48"><defs>${DEFS('tbP', [[0, '#f6ecd0'], [1, '#bea676']])}${DEFS('tbC', [[0, '#7e3a1c'], [1, '#341206']])}${DEFS('tbG', [[0, '#f4d890'], [1, '#7a5418']])}</defs>
    <path d="M2.5 14.5 24 17.5l21.5-3v25L24 43.5 2.5 39.5z" fill="url(#tbC)" stroke="#160804" stroke-width=".9"/>
    <path d="M2.5 35.5v4l4 .8v-4zM45.5 35.5v4l-4 .8v-4z" fill="url(#tbG)" stroke="#2a1606" stroke-width=".5"/>
    <path d="M5 36.8c7-1.2 13.6-.2 19 3.4M43 36.8c-7-1.2-13.6-.2-19 3.4" stroke="#d8c8a0" stroke-width="1.4" fill="none"/>
    <path d="M4.5 12c7.4-1.2 14.4 0 19.5 4.2v23.4c-5.2-3.4-12-4.6-19.5-3.4z" fill="url(#tbP)" stroke="#4a3a20" stroke-width=".7"/><path d="M43.5 12c-7.4-1.2-14.4 0-19.5 4.2v23.4c5.2-3.4 12-4.6 19.5-3.4z" fill="url(#tbP)" stroke="#4a3a20" stroke-width=".7"/>
    <path d="M19 16.6c2 .6 3.6 1.4 5 2.6v20.4c-1.4-1-3-1.8-5-2.4z" fill="rgba(90,60,20,.18)"/><path d="M29 16.6c-2 .6-3.6 1.4-5 2.6v20.4c1.4-1 3-1.8 5-2.4z" fill="rgba(90,60,20,.18)"/>
    <rect x="7.2" y="15.4" width="4.6" height="5" fill="#a01e14" stroke="#4a0a06" stroke-width=".5"/><path d="M8.4 19.4l1.1-3 1.1 3M8.8 18.4h1.4" stroke="#f4d890" stroke-width=".6" fill="none"/>
    <path d="M13 16.2c2.6.1 5 .8 7 1.8M13 18.6c2.6.1 5 .8 7 1.8M7.4 22.4c4.6-.3 9 .6 12.6 2.6M7.4 25.4c4.6-.3 9 .6 12.6 2.6M7.4 28.4c4.6-.3 9 .6 12.6 2.6M7.4 31.4c3 -.2 5.6.2 8 1" stroke="#5e4a2a" stroke-width=".7" fill="none"/>
    <path d="M28 18.4c3.4-1.6 7.6-2.4 12.6-2.2M28 21.4c3.4-1.6 7.6-2.4 12.6-2.2M28 24.4c3.4-1.6 7.6-2.4 12.6-2.2M28 27.4c3.4-1.6 7.6-2.4 12.6-2.2M28 30.4c3.4-1.6 7.6-2.4 12.6-2.2" stroke="#5e4a2a" stroke-width=".7" fill="none"/>
    <circle cx="34.4" cy="33" r="1.9" fill="none" stroke="#8a2a18" stroke-width=".7"/><path d="M34.4 31.4v3.2M32.8 33h3.2" stroke="#8a2a18" stroke-width=".5"/>
    <path d="M24 16.2V41" stroke="#3a2410" stroke-width="1.1"/>
    <path d="M25.4 17.8v27l1.6-1.8 1.6 1.8V18.6" fill="#9a1c14" stroke="#3a0806" stroke-width=".5"/></svg>`,
  gear: `<svg viewBox="0 0 48 48"><defs><radialGradient id="tgG" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#f4d890"/><stop offset=".5" stop-color="#b08a3a"/><stop offset="1" stop-color="#4a3410"/></radialGradient></defs>
    <path fill="url(#tgG)" stroke="#1a1206" stroke-width=".9" d="M21 3h6l1 5 4 1.7 4.2-3 4.2 4.2-3 4.2L39.1 19l5 1v6l-5 1-1.7 4 3 4.2-4.2 4.2-4.2-3-4 1.7-1 5h-6l-1-5-4-1.7-4.2 3-4.2-4.2 3-4.2L8.9 27l-5-1v-6l5-1 1.7-4-3-4.2 4.2-4.2 4.2 3L20 8z"/>
    <circle cx="24" cy="23" r="7" fill="#1a140c" stroke="#5a4418" stroke-width="1.4"/><circle cx="24" cy="23" r="3" fill="#3a2c14"/></svg>`,
};
const TITLE_EMBER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.5c-3.6 0-6.2-2.5-6.2-5.8 0-3.7 3.1-5.4 4.3-8.7.7 2.1.2 3.5-.4 4.8 1.7-.6 3.7-2.7 3.9-6.8 3.1 2.7 4.6 6.2 4.6 9.7 0 4.2-2.6 6.8-6.2 6.8z"/><path d="M12 18.5c-1.4 0-2.4-1-2.4-2.3 0-1.4 1.2-2.2 1.7-3.5.9 1.2 3.1 2 3.1 3.6 0 1.3-1 2.2-2.4 2.2z"/></svg>';
const TITLE_RULE = '<svg class="ds-rule" viewBox="0 0 300 20" aria-hidden="true"><path d="M10 10H128M172 10H290" stroke="url(#trG)" stroke-width="1.2"/><defs><linearGradient id="trG"><stop offset="0" stop-color="#b8903a" stop-opacity="0"/><stop offset=".5" stop-color="#b8903a"/><stop offset="1" stop-color="#b8903a" stop-opacity="0"/></linearGradient></defs><path d="M150 1l3 7 7 2-7 2-3 7-3-7-7-2 7-2z" fill="#c8a050"/><circle cx="133" cy="10" r="1.6" fill="#b8903a"/><circle cx="167" cy="10" r="1.6" fill="#b8903a"/></svg>';
// Boss Rush and the Path of the Mighty open once the last king has fallen in a real game (dev mode shows them always)
const gameBeaten = () => !!(unlocks.beaten || (typeof settings !== 'undefined' && settings.dev));
function showTitle() {
  if (updateReady) { run = null; location.reload(); return; }
  leaveArena(); R = null; run = null; closeFire(); Snd.setArea(-1); Snd.setMusic('menu'); G.bgTint = null; closeModal();
  const li = lastSlot(), sv = li != null ? loadSlot(li) : null;
  const sub = sv ? `${CLASSES[sv.cls] ? CLASSES[sv.cls].name + ' · ' : ''}${tl('Level {0}', charLevel(sv.stats))} · ${tl('Chapter {0}', Math.min(sv.world, FINAL_WORLD))}` : '';
  const plate = (a, ico, label, i) => `<button class="plate" data-a="${a}" style="--i:${i}"><span class="pl-ico">${TITLE_ICON[ico]}</span><span class="pl-sep"></span><span class="pl-lbl">${label}</span></button>`;
  const beat = gameBeaten(), grid = [['slots', 'sword', tl('New Game')], beat && sv && ['rush', 'helm', tl('Boss Rush')], beat && ['mighty', 'mighty', tl('Path of the Mighty')], ['lore', 'book', tl('Story')], ['settings', 'gear', tl('Settings')]].filter(Boolean);
  show(`<div class="screen title-scr ds">
    <video class="title-vid" src="art/hall.mp4" poster="art/ui/hall.webp" autoplay muted loop playsinline preload="auto" aria-hidden="true"></video>
    <div class="title-shade"></div>
    <div class="ds-logo"><h1 aria-label="Silent Prayer"><span>Silent Prayer</span></h1></div>
    <nav class="ds-menu">
      ${sv ? `<button class="plate big" data-a="continue" style="--i:0"><span class="pl-ptr"></span><span class="pl-ico fire"><video src="art/bonfire.mp4" autoplay muted loop playsinline preload="auto"></video></span><span class="pl-sep"></span><span class="pl-txt"><b>${tl('Continue')}</b><small>${sub}</small></span><i class="pl-flag">${TITLE_EMBER}</i></button>` : ''}
      <div class="ds-grid ${grid.length % 2 ? 'odd' : ''}">${grid.map(([a, ico, l], i) => plate(a, ico, l, i + 1)).join('')}</div>
    </nav>
  </div>`);
  scr.querySelectorAll('video').forEach((v) => { v.muted = true; const p = v.play(); if (p && p.catch) p.catch(() => {}); });
}
// five slots: an empty one begins a new character, a filled one carries on with it
function showSlots() {
  closeModal();
  const rows = [];
  for (let i = 0; i < SLOTS; i++) {
    const s = loadSlot(i);
    if (!s) { rows.push(`<button class="slot empty" data-a="slotnew" data-k="${i}"><span class="sl-n">${i + 1}</span><span class="sl-txt"><b>${tl('Empty slot')}</b><small>${tl('Begin a new character')}</small></span></button>`); continue; }
    const K = CLASSES[s.cls] || CLASSES.knight;
    rows.push(`<div class="slot-wrap"><button class="slot" data-a="slotload" data-k="${i}"><span class="sl-n">${i + 1}</span>${classArt(s.cls || 'knight', 46)}
      <span class="sl-txt"><b>${K.name} · ${tl('Level {0}', charLevel(s.stats))}</b><small>${tl('Chapter {0}', Math.min(s.world, FINAL_WORLD))}: ${WORLDS[Math.min(s.world, FINAL_WORLD) - 1].name}${journeyTag(s.journey)}</small></span></button>
      <button class="sl-del" data-a="slotdel" data-k="${i}" aria-label="${tl('Delete')}">${svg('x', 2)}</button></div>`);
  }
  show(`<div class="screen slots-scr">
    <div class="sec-h"><span class="riso">${tl('Choose a Slot')}</span></div>
    <div class="slot-list">${rows.join('')}</div>
    <div class="grow"></div>
    <button class="btn ghost" data-a="title">${tl('Back')}</button>
  </div>`);
  paintCritters();
}
let clsPick = 'knight', newSlot = 0;
function showClasses(slot) {
  if (slot != null) newSlot = slot;
  const K = CLASSES[clsPick], s = Object.assign({}, BASE_STATS, K.stats);
  const tabs = Object.keys(CLASSES).map((k) => `<button class="${k === clsPick ? 'on' : ''}" data-a="clspick" data-k="${k}">${CLASSES[k].name}</button>`).join('');
  const st = STAT_KEYS.map((k) => `<div class="cs-row ${s[k] > 10 ? 'up' : ''}"><span>${STAT_INFO[k].name}</span><b>${s[k]}</b></div>`).join('');
  const gear = [['weapon', K.weapon], K.shield ? ['shield', K.shield] : null, ...K.spells.map((id) => ['spell', id])].filter(Boolean)
    .map(([kind, id]) => `<button class="cs-gear" data-a="clsgear" data-k="${kind}" data-i="${id}">${itemArt(kind, id, 40)}<span>${(kind === 'weapon' ? WEAPONS[id] : kind === 'shield' ? SHIELDS[id] : SPELLS[id]).name}</span></button>`).join('');
  show(`<div class="screen class-scr">
    <div class="sec-h"><span class="riso">${tl('Choose a Class')}</span><small>${newSlot === MIGHTY_SLOT ? tl('Path of the Mighty') : tl('Slot {0}', newSlot + 1)}</small></div>
    <div class="cs-tabs">${tabs}</div>
    <div class="cs-card" key="${clsPick}">
      <div class="cs-top">${classArt(clsPick, 92)}<div><h2 class="riso">${K.name}</h2><span class="cs-lv">${tl('Level {0}', charLevel(s))}</span><p>${K.desc}</p></div></div>
      <div class="cs-stats">${st}</div>
      <div class="cs-gearrow"><small>${tl('Starting gear')}</small>${gear}</div>
    </div>
    <div class="grow"></div>
    <div class="row"><button class="btn ghost" data-a="slots">${tl('Back')}</button><button class="btn" data-a="clsgo">${tl('Begin')}</button></div>
  </div>`);
  paintCritters();
}
function newRun(slot, cls) {
  run = Object.assign(newCharacter(cls), { v: SAVE_V, slot, journey: 1, world: 1, top: 1, cleared: [], arrowHits: 0, jackHits: 0, hp: null,
    st: { grazes: 0, lasers: 0, levels: 0, hits: 0, bosses: 0, deaths: 0 }, talked: [], blood: null, screen: 'map' });
  enterChapter(1); refreshStats(); run.hp = stats.maxHP;
  saveRun();
  const go = () => showMap();
  if (!unlocks.intro) { unlocks.intro = true; saveUnlocks(); showMap(); showPages(LORE_INTRO, go, tl('Rise')); } else go();
}
function loadRun(slot) {
  const s = loadSlot(slot); if (!s) { showTitle(); return; }
  run = s; run.slot = slot; run.talked = run.talked || []; run.cleared = run.cleared || []; run.top = run.top || run.world; refreshStats(); store.set('lastSlot', slot);
  if (run.won) journeyNext(); // closed during the ending: the next journey has begun
  if (run.screen === 'casino' && run.casino) showCasino(); else showMap();
}
function enterChapter(n) {
  run.world = n; run.map = makeWorldMap(n); run.done = [0]; run.walked = []; run.at = 0; run.pos = null; run.lit = []; run.lastFire = 0; run.since = []; run.merch = null;
  run.top = Math.max(run.top || 1, n);
}
// text appears letter by letter with a little voice (a blip per letter); returns a function that finishes at once
function typeOut(el, html, pitch, done) {
  const parts = html.match(/<[^>]+>|&[a-z#0-9]+;|[\s\S]/gi) || [];
  let k = 0, timer = null;
  const finish = () => { clearInterval(timer); el.innerHTML = html; done && done(); };
  timer = setInterval(() => {
    if (!el.isConnected) { clearInterval(timer); return; }
    let ch = parts[k++]; while (ch && ch[0] === '<') ch = parts[k++];
    el.innerHTML = parts.slice(0, k).join('');
    if (ch && /[\p{L}\p{N}]/u.test(ch) && k % 2) Snd.blip(pitch);
    if (k >= parts.length) finish();
  }, 30);
  return finish;
}
// a few pages of story, one at a time
function showPages(pages, done, last) {
  let i = 0;
  const render = () => {
    const P = pages[i], end = i === pages.length - 1;
    let typing = null;
    sheetActs = [{ fn: () => { if (typing) { typing(); return; } if (end) { closeModal(); done && done(); } else { i++; Snd.select(); render(); } } }];
    modal.innerHTML = `<div class="modal-bg center"><div class="dialog story"><div class="story-dots">${pages.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      ${P.img ? `<img class="story-img" src="art/${P.img}.webp" alt="">` : ''}<h2 class="riso">${P.h}</h2><p>${P.voice ? '' : P.p}</p><button class="btn" data-a="sheet" data-i="0">${end ? (last || tl('Continue')) : tl('Next')}</button></div></div>`;
    modal.classList.add('on');
    if (P.voice) typing = typeOut(modal.querySelector('.story p'), P.p, P.voice, () => { typing = null; });
  };
  render();
}

// =====================================================================
// the map: a bonfire at the foot of the road, foes, the merchant, a bonfire before the king
// =====================================================================
function makeWorldMap(w) {
  const A = WORLDS[w - 1], nodes = [], links = [], j = (run && run.journey) || 1;
  const add = (type, p, extra) => { nodes.push(Object.assign({ id: nodes.length, type, x: p[0], y: p[1] }, extra || {})); return nodes.length - 1; };
  const RARW = trialWeights(w, j), rollRar = () => weighted([1, 2, 3, 4, 5], (q) => RARW[q]);
  const special = (type) => type === 'vault' ? { rar: rollRar(), game: pick(Object.keys(CATCH_GAMES)) } : type === 'casino' ? { game: pick(Object.keys(CASINO_GAMES)) } : {};
  const m0 = A.main[0], m1 = A.main[A.stops[0]], dd = Math.hypot(m0[0] - m1[0], m0[1] - m1[1]) || 1, k0 = Math.max(1, .095 / dd);
  const start = add('start', [m1[0] + (m0[0] - m1[0]) * k0, Math.min(1.04, m1[1] + (m0[1] - m1[1]) * k0)]);
  const stopIds = A.stops.map((pi, s) => {
    const kind = STOP_KINDS[s];
    if (kind === 'M') return add('level', A.main[pi], { k: 3, num: 4, boss: A.champ, champ: true });
    if (kind === 'B') return add('fire', A.main[pi], { fk: 'king' });
    const k = +kind[1];
    return add('level', A.main[pi], k === 5 ? { k, boss: A.bosses[4], debuff: pick(Object.keys(DEBUFFS)) } : { k, num: k === 4 ? 5 : k, boss: A.bosses[k - 1] });
  });
  links.push({ a: start, b: stopIds[0], pts: [[nodes[start].x, nodes[start].y]].concat(A.main.slice(Math.max(1, Math.round(A.stops[0] * .3)), A.stops[0] + 1)) });
  for (let s = 0; s + 1 < stopIds.length; s++) links.push({ a: stopIds[s], b: stopIds[s + 1], pts: A.main.slice(A.stops[s], A.stops[s + 1] + 1), road: s });
  const types = shuffle(['vault', pick(['casino', 'vault']), Math.random() < .5 ? 'secret' : 'vault']).slice(0, A.sides.length);
  if (!types.includes('vault')) types[0] = 'vault';
  A.sides.forEach((sd, k) => {
    const type = types[k], id = add(type, sd.pts[sd.pts.length - 1], special(type)), a = stopIds[sd.after], b = stopIds[sd.after + 1];
    links.push({ a, b: id, pts: A.main.slice(A.stops[sd.after], sd.from + 1).concat(sd.pts) });
    links.push({ a: id, b, pts: sd.pts.slice().reverse().concat(A.main.slice(sd.from, A.stops[sd.after + 1] + 1)) });
  });
  // a third bonfire in the middle of the road, beside the merchant (a short path that ends at the fire)
  { const mi = stopIds[STOP_KINDS.indexOf('M')], M = nodes[mi], road = [], np = npcSpots(w)[0].p, taken = nodes.map((n) => [n.x, n.y]);
    for (const lk of links) for (let i = 1; i < lk.pts.length; i++) for (let q = 0; q <= 5; q++) road.push([lerp(lk.pts[i - 1][0], lk.pts[i][0], q / 5), lerp(lk.pts[i - 1][1], lk.pts[i][1], q / 5)]);
    let best = null, bd = 1e9;
    for (let x = .08; x <= .92; x += .015) for (let y = .12; y <= .92; y += .015) {
      const d = Math.hypot(x - M.x, y - M.y); if (d < .12 || d >= bd) continue;
      if (Math.hypot(np[0] - x, np[1] - y) < .12 || taken.some((p) => Math.hypot(p[0] - x, p[1] - y) < .12)) continue;
      if (road.some((p) => Math.hypot(p[0] - x, p[1] - y) < .07)) continue;
      bd = d; best = [x, y];
    }
    // (v17: the bonfire beside the road is gone; bonfires now stand on the road after every third foe)
  }
  const v = nodes.find((n) => n.type === 'vault'); if (v && w === 5) v.rar = 5;
  addExtraFoes(A, nodes, links, stopIds); addRoadFires(nodes, links, stopIds);
  return { nodes, links, seed: randi(1, 1e9) };
}
function mapGraph() {
  const N = run.map.nodes, here = run.at, seen = new Set(run.done.concat(here));
  const adj = {}; for (const lk of run.map.links) { (adj[lk.a] = adj[lk.a] || []).push({ to: lk.b, lk, rev: false }); (adj[lk.b] = adj[lk.b] || []).push({ to: lk.a, lk, rev: true }); }
  const prev = { [here]: null }, q = [here], front = new Set(), back = new Set();
  while (q.length) {
    const a = q.shift();
    for (const e of adj[a] || []) {
      if (e.to in prev) continue;
      const n = N[e.to];
      if (!seen.has(e.to)) { if (!e.rev) { prev[e.to] = { from: a, e }; front.add(e.to); } continue; }
      prev[e.to] = { from: a, e }; q.push(e.to);
      if (n.type === 'fire' || n.type === 'merchant') back.add(e.to);
    }
  }
  return { prev, front, back };
}
function availNodes() { return [...mapGraph().front]; }
// a bonfire you walked away from is behind you for good (dying brings you back to the last one you rested at);
// one beside the road can only be reached from the spot right next to it
function splitRoad(nodes, links, li, props) {
  const pts = links[li].pts; let len = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); len += d; }
  let acc = 0, i = 0; while (i < seg.length - 1 && acc + seg[i] < len / 2) acc += seg[i++];
  const f = seg[i] ? (len / 2 - acc) / seg[i] : .5, mid = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
  const id = nodes.length, a = links[li].a, b = links[li].b;
  nodes.push(Object.assign({ id, x: mid[0], y: mid[1] }, props));
  links.splice(li, 1, { a, b: id, pts: pts.slice(0, i + 1).concat([mid]) }, { a: id, b, pts: [mid].concat(pts.slice(i + 1)) });
  return id;
}
// the foes of the road, in the order you meet them
function roadFoes(nodes, links, stopIds) {
  let at = stopIds[0], guard = 0; const out = nodes[at] && nodes[at].type === 'level' ? [at] : [];
  while (guard++ < 60) {
    const lk = links.find((l) => l.a === at && (nodes[l.b].type === 'level' || nodes[l.b].type === 'fire') && (stopIds.includes(l.b) || nodes[l.b].extra || nodes[l.b].road));
    if (!lk) break; at = lk.b; if (nodes[at].type === 'level' && nodes[at].k < 5) out.push(at);
  }
  return out;
}
// a bonfire after every third foe; the last one waits right before the king
function addRoadFires(nodes, links, stopIds) {
  if (nodes.some((q) => q.road)) return;
  const foes = roadFoes(nodes, links, stopIds);
  for (const k of [3, 6, 9]) {
    const f = foes[k - 1]; if (f == null) continue;
    const li = links.findIndex((l) => l.a === f && (nodes[l.b].type === 'level' || nodes[l.b].type === 'fire')); if (li < 0) continue;
    if (nodes[links[li].b].type === 'fire') continue; // a bonfire is already there
    splitRoad(nodes, links, li, { type: 'fire', fk: 'mid', road: true });
  }
  spaceRoad(nodes, links);
}
// spread every stop of the road evenly along it, from the start to the king, so none sits on another
function spaceRoad(nodes, links) {
  const seq = [0], segs = []; let at = 0, g = 0;
  while (g++ < 60) { const lk = links.find((l) => l.a === at && (nodes[l.b].type === 'level' || nodes[l.b].type === 'fire') && !seq.includes(l.b)); if (!lk) break; segs.push(lk); at = lk.b; seq.push(at); if (nodes[at].type === 'level' && nodes[at].k === 5) break; }
  if (seq.length < 3) return;
  const poly = []; for (const lk of segs) for (const p of lk.pts) { const q = poly[poly.length - 1]; if (!q || Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-6) poly.push(p); }
  const cum = [0]; for (let i = 1; i < poly.length; i++) cum.push(cum[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
  const L = cum[cum.length - 1], at2 = (d) => { let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; const f = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return [lerp(poly[i - 1][0], poly[i][0], f), lerp(poly[i - 1][1], poly[i][1], f)]; };
  const between = (d0, d1) => { const out = [at2(d0)]; for (let i = 0; i < poly.length; i++) if (cum[i] > d0 && cum[i] < d1) out.push(poly[i]); out.push(at2(d1)); return out; };
  // the start keeps its place; the rest share the road equally (the start's first stretch is a little shorter)
  const d = seq.map((_, i) => i === 0 ? 0 : L * (.04 + .96 * i / (seq.length - 1)));
  const old = {}; seq.forEach((id, i) => { old[id] = [nodes[id].x, nodes[id].y]; const p = at2(d[i]); nodes[id].x = p[0]; nodes[id].y = p[1]; });
  segs.forEach((lk, i) => { lk.pts = between(d[i], d[i + 1]); });
  // side paths now leave from where their stop stands
  for (const lk of links) if (!segs.includes(lk)) { if (old[lk.a]) lk.pts = [[nodes[lk.a].x, nodes[lk.a].y]].concat(lk.pts); if (old[lk.b]) lk.pts = lk.pts.concat([[nodes[lk.b].x, nodes[lk.b].y]]); }
}
// five more foes wait half way along five stretches of the road (added last, so older maps keep their numbering)
function addExtraFoes(A, nodes, links, stopIds) {
  if (!A.extra || nodes.some((q) => q.extra)) return;
  for (let s = 0; s < 5 && s + 1 < stopIds.length; s++) {
    const li = links.findIndex((lk) => lk.a === stopIds[s] && lk.b === stopIds[s + 1]); if (li < 0) continue;
    const pts = links[li].pts; let len = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); len += d; }
    let acc = 0, i = 0; while (i < seg.length - 1 && acc + seg[i] < len / 2) acc += seg[i++];
    const f = seg[i] ? (len / 2 - acc) / seg[i] : .5, mid = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
    const prev = nodes[stopIds[s]], k = prev.type === 'level' ? Math.min(3, prev.k) : 1, id = nodes.length;
    nodes.push({ id, type: 'level', x: mid[0], y: mid[1], k, boss: A.extra[s], extra: true });
    links.splice(li, 1, { a: stopIds[s], b: id, pts: pts.slice(0, i + 1).concat([mid]) }, { a: id, b: stopIds[s + 1], pts: [mid].concat(pts.slice(i + 1)) });
  }
  // the foes are counted along the road, I to X (the king keeps his crown)
  let c = 0; for (let s = 0; s < stopIds.length; s++) { const nd = nodes[stopIds[s]]; if (nd.type === 'level' && nd.k < 5) nd.num = ++c; const ex = nodes.find((q) => q.extra && q.boss === A.extra[s]); if (ex) ex.num = ++c; }
}
function canVisit(id, g) {
  if (run.map.nodes[id] && run.map.nodes[id].type === 'start') return false; // v63: the grave you rose from is not a place to go (it showed the danger panel)
  if (settings.dev && id !== run.at) return true; // dev mode: every foe, any time
  const n = run.map.nodes[id]; if (id === run.at) return n.type === 'fire' || n.type === 'merchant';
  g = g || mapGraph();
  if (n.type === 'fire') return g.front.has(id) && run.map.links.some((lk) => lk.a === run.at && lk.b === id);
  return g.front.has(id) || g.back.has(id);
}
function pathTo(id) {
  const g = mapGraph(), steps = []; let cur = id;
  while (g.prev[cur]) { steps.unshift(g.prev[cur].e); cur = g.prev[cur].from; }
  const pts = [];
  for (const e of steps) { const P = e.lk.pts.map((p) => mapPt(mapView.w, mapView.h, p)); pts.push(...(e.rev ? P.reverse() : P)); }
  return pts;
}
const NPC_CACHE = {};
function npcSpots(w) {
  if (NPC_CACHE[w]) return NPC_CACHE[w];
  const A = WORLDS[w - 1], road = [];
  const dens = (pts) => { for (let i = 1; i < pts.length; i++) for (let k = 0; k <= 6; k++) road.push([lerp(pts[i - 1][0], pts[i][0], k / 6), lerp(pts[i - 1][1], pts[i][1], k / 6)]); };
  dens(A.main); for (const s of A.sides) dens([A.main[s.from]].concat(s.pts));
  const used = [], out = [];
  for (const T of [A.main[A.stops[1]]]) {
    let best = null, bd = 1e9;
    for (let x = .1; x <= .9; x += .02) for (let y = .14; y <= .92; y += .02) {
      const clear = Math.min(...road.map((p) => Math.hypot(p[0] - x, p[1] - y)), ...used.map((p) => Math.hypot(p[0] - x, p[1] - y) - .1));
      if (clear < .075) continue;
      const d = Math.hypot(x - T[0], y - T[1]); if (d < bd) { bd = d; best = [x, y]; }
    }
    best = best || [T[0] < .5 ? .85 : .15, T[1]]; used.push(best); out.push({ p: best, T });
  }
  return (NPC_CACHE[w] = out);
}
function npcAnchor(i) {
  const sp = npcSpots(run.world)[i], N = run.map.nodes.filter((n) => n.type !== 'vault' && n.type !== 'casino' && n.type !== 'secret');
  let best = N[0], bd = 1e9; for (const n of N) { const d = Math.hypot(n.x - sp.T[0], n.y - sp.T[1]); if (d < bd) { bd = d; best = n; } }
  return best.id;
}
const npcReached = (i) => { const a = npcAnchor(i); return run.done.includes(a) || run.at === a; };
const mapView = { active: false, cv: null, sel: null, anim: null, w: 0, h: 0, z: 1, ox: 0, oy: 0, ptrs: new Map(), pinch: null, drag: null };
function nodePos(n) { return mapPt(mapView.w, mapView.h, [n.x, n.y]); }
function resample(pts, step) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(d / step)); for (let k = 1; k <= n; k++) out.push({ x: lerp(a.x, b.x, k / n), y: lerp(a.y, b.y, k / n) }); }
  return out;
}
function layoutMap() {
  const cvs = mapView.cv; if (!cvs) return;
  const r = cvs.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, IS_PC ? 1.5 : 2);
  mapView.w = r.width; mapView.h = r.height; mapView.dpr = dpr;
  cvs.width = Math.round(r.width * dpr); cvs.height = Math.round(r.height * dpr);
  for (const n of run.map.nodes) { const p = nodePos(n); n.px = p.x; n.py = p.y; }
  mapView.npcs = npcSpots(run.world).map((s, i) => Object.assign({ i }, mapPt(mapView.w, mapView.h, s.p)));
  clampView();
}
// the painting always covers the screen where it can; where it is smaller it sits a little above the middle
function clampView() {
  const V = mapView, X = mapXf(V.w, V.h); V.z = clamp(V.z, mapZoom0(), Math.max(3, mapZoom0() * 2.6));
  const pw = X.S * V.z, px0 = X.ox * V.z, py0 = X.oy * V.z;
  V.ox = pw <= V.w ? (V.w - pw) / 2 - px0 : clamp(V.ox, V.w - pw - px0, -px0);
  const room = X.oy * V.z, below = Math.min(110, room), above = Math.min(30, room); // a little room past the edges, painted as a soft continuation (v77: only as much as is painted: a wide PC window has none)
  V.oy = pw < V.h - 1 ? V.h * .46 - pw / 2 - py0 : clamp(V.oy, V.h - pw - py0 - below, -py0 + above);
}
// a tall phone shows the painting larger than its width allows: drag sideways to look around
const mapIconK = () => IS_PC ? clamp(innerHeight / 680, 1.25, 2.2) : 1; // v76: map icons on a PC are much bigger (the window is far taller than a phone's map); v77 a little smaller again
// v77: the dev mode switch shows in Settings in the browser and the desktop exe; the store builds keep it hidden (tap the title 5 times)
const devShownNow = () => settings.dev || settings.devShown || (typeof SS_PLAT !== 'undefined' && SS_PLAT === 'web');
const mapZoom0 = () => { const V = mapView, X = mapXf(V.w, V.h); return IS_PC && V.w > V.h ? clamp(V.w / X.S * .74, 1, 3) : clamp(Math.max(V.w, V.h) / X.S * 1.45, 1, 3); }; // v72: a wide PC window: the painting covers its width // closer in: the road has room for every stop
function focusMap(x, y) { const V = mapView; V.ox = V.w / 2 - x * V.z; V.oy = V.h * .42 - y * V.z; clampView(); }
function zoomAt(sx, sy, nz) { const V = mapView, wx = (sx - V.ox) / V.z, wy = (sy - V.oy) / V.z; V.z = clamp(nz, 1, Math.max(3, mapZoom0() * 2.6)); V.ox = sx - wx * V.z; V.oy = sy - wy * V.z; clampView(); }
function drawNpc(c, p, fresh, reach, sel, t) {
  const x = p.x, y = p.y, s = clamp(Math.min(mapView.w, mapView.h) * .03, 9, 13), P = NPCS[run.world - 1][p.i];
  c.save(); if (!reach) c.globalAlpha = .6;
  if (sel) { c.strokeStyle = '#d9ab4c'; c.lineWidth = 2; c.beginPath(); c.arc(x, y - s * .6, s * 1.9 + Math.sin(t * 5) * 2, 0, TAU); c.stroke(); }
  if (P && P.img && drawMedallion(c, P.img, x, y - s * .6, s * 1.45, reach ? 'rgba(217,171,76,.5)' : null)) {
    if (fresh && reach) { const by = y - s * 2.6 + Math.sin(t * 4) * 2; c.fillStyle = 'rgba(14,11,9,.9)'; c.strokeStyle = '#d9ab4c'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(x - 8, by - 9, 16, 15, 3); c.fill(); c.stroke();
      c.fillStyle = '#d9ab4c'; c.font = `700 11px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', x, by - 1.5); }
    c.restore(); return;
  }
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(x, y + s * .9, s * .9, s * .32, 0, 0, TAU); c.fill();
  c.strokeStyle = '#0a0806'; c.lineWidth = 1.6; c.lineJoin = 'round';
  if (p.i === 0) { c.strokeStyle = '#5a4030'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x + s * .9, y + s * .9); c.lineTo(x + s * .7, y - s * 1.6); c.stroke(); c.strokeStyle = '#0a0806'; c.lineWidth = 1.6; }
  c.fillStyle = p.i === 0 ? '#4a3a52' : '#5a4a32'; c.beginPath(); c.moveTo(x, y - s * 1.3); c.quadraticCurveTo(x + s * 1.1, y - s * .6, x + s * .85, y + s * .9); c.lineTo(x - s * .85, y + s * .9); c.quadraticCurveTo(x - s * 1.1, y - s * .6, x, y - s * 1.3); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#120e0a'; c.beginPath(); c.arc(x, y - s * .65, s * .42, 0, TAU); c.fill();
  c.fillStyle = 'rgba(230,220,200,.8)'; c.fillRect(x - s * .2, y - s * .72, s * .1, s * .1); c.fillRect(x + s * .1, y - s * .72, s * .1, s * .1);
  if (fresh && reach) {
    const by = y - s * 2.4 + Math.sin(t * 4 + p.i) * 2; c.fillStyle = 'rgba(14,11,9,.9)'; c.strokeStyle = '#d9ab4c'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(x - 8, by - 9, 16, 15, 3); c.fill(); c.stroke();
    c.fillStyle = '#d9ab4c'; c.font = `700 11px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', x, by - 1.5);
  }
  c.restore();
}
function drawMapFrame() {
  const cvs = mapView.cv; if (!cvs || !run || !run.map) return;
  if (!mapView.w) layoutMap();
  const c = cvs.getContext('2d'), dpr = mapView.dpr, V = mapView;
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#0a0806'; c.fillRect(0, 0, V.w, V.h);
  c.setTransform(dpr * V.z, 0, 0, dpr * V.z, dpr * V.ox, dpr * V.oy);
  const nodes = run.map.nodes;
  let token;
  if (V.anim) {
    const A = V.anim; A.t = Math.min(1, A.t + (G.fdt || 1 / 60) / A.dur); // v73: by time, so a 144 Hz monitor walks at the same pace
    const i = Math.min(A.pts.length - 1, Math.floor(A.t * (A.pts.length - 1)));
    token = A.pts[i];
    if (Math.floor(A.t * 8) !== A.step) { A.step = Math.floor(A.t * 8); Snd.walk(); }
    if (!V.drag && !V.pinch) { V.ox += (V.w / 2 - token.x * V.z - V.ox) * .08; V.oy += (V.h * .42 - token.y * V.z - V.oy) * .08; clampView(); }
    if (A.t >= 1) { const fn = A.done; V.anim = null; fn(); return; }
  } else { const sa = standAt(); token = { x: nodes[sa].px, y: nodes[sa].py }; }
  const g = V.anim ? null : mapGraph();
  drawMapScene(c, V.w, V.h, run.world - 1, nodes, run.map.links, {
    seed: run.map.seed, iz: mapZoom0() / mapIconK(), t: G.time, avail: g ? [...g.front].filter((id) => canVisit(id, g)) : [], back: g ? [...g.back].filter((id) => canVisit(id, g)) : [], done: new Set(run.done), sel: V.sel, at: run.at,
    walked: new Set(run.walked), token, lit: new Set(run.lit || []), blood: run.blood && run.blood.w === run.world ? run.blood.node : null, z: V.z });
  const q = 1.15 * mapIconK() / mapZoom0(); // v74: the people on the road grow with the zoom too
  for (const p of V.npcs || []) { c.save(); c.translate(p.x, p.y); c.scale(q, q); c.translate(-p.x, -p.y); drawNpc(c, p, !run.talked.includes(run.world + ':' + p.i), npcReached(p.i), V.sel === 'npc' + p.i, G.time); c.restore(); }
}
let updateReady = false;
function applyUpdate() {
  if (run && !run.rush && run.slot != null) { saveRun(); try { sessionStorage.setItem('resume', String(run.slot)); } catch (e) { /* private mode */ } }
  location.reload();
}
function showMap() {
  if (updateReady) { applyUpdate(); return; }
  for (const n of run.map.nodes) if (n.type === 'merchant') { n.type = 'fire'; n.fk = 'mid'; } // the merchant moved to the bonfires (v14)
  if (!run.map.nodes.some((q) => q.extra) && !run.rush) { const A = WORLDS[run.world - 1]; addExtraFoes(A, run.map.nodes, run.map.links, A.stops.map((_, s) => s + 1)); } // older maps get the new foes (v16)
  if (!run.rush && !run.map.nodes.some((q) => q.road)) { addRoadFires(run.map.nodes, run.map.links, WORLDS[run.world - 1].stops.map((_, s) => s + 1)); const s0 = run.map.nodes[0]; if (s0 && s0.type === 'fire' && s0.fk === 'start') s0.type = 'start'; saveRun(); } // bonfires every third foe (v17)
  leaveArena(); R = null; run.screen = 'map'; refreshStats(); saveRun(); Snd.setArea(run.world - 1); Snd.setMusic('map');
  for (const id of WORLDS[run.world - 1].bosses.concat(WORLDS[run.world - 1].secret)) bossImg(id);
  G.bgTint = hexRGB(WORLDS[run.world - 1].tint);
  if (!(typeof mapView.sel === 'string' || (typeof mapView.sel === 'number' && mapView.sel < run.map.nodes.length && canVisit(mapView.sel)))) mapView.sel = null;
  show(`<div class="screen map-scr">
    <div class="map-wrap"><canvas id="mapcv"></canvas><div class="map-title">${WORLDS[run.world - 1].name}${run.mighty ? `<small>${tl('Path of the Mighty')}</small>` : ''}</div><button class="map-cog" data-a="runmenu" aria-label="${tl('Menu')}">${svg('cog', 1.6)}</button></div>
    <div class="nodepanel" id="nodepanel"></div>
  </div>`);
  mapView.cv = $('#mapcv'); mapView.w = 0; mapView.active = true; mapView.hold = false; mapView.anim = null; mapView.z = 1; mapView.ox = 0; mapView.oy = 0; mapView.ptrs.clear(); mapView.pinch = null; mapView.drag = null;
  layoutMap(); mapView.z = mapZoom0(); { const n = run.map.nodes[standAt()]; focusMap(n.px, n.py); }
  BF_VID.play().catch(() => {});
  const cv2 = mapView.cv;
  cv2.addEventListener('pointerdown', mapPtrDown); cv2.addEventListener('pointermove', mapPtrMove);
  cv2.addEventListener('pointerup', mapPtrUp); cv2.addEventListener('pointercancel', mapPtrUp);
  cv2.addEventListener('wheel', (e) => { e.preventDefault(); const r = cv2.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, mapView.z * Math.pow(1.0015, -e.deltaY)); }, { passive: false });
  renderNodePanel();
}
const vialLabel = () => `${svg('vial', 1.8)} ${tl('Vial')} ${run.vials}/${run.vialMax}`;
function refreshMapBits() { const tb = $('.topbar'); if (tb) tb.outerHTML = topbar(); const b = $('.vial-btn'); if (b) b.innerHTML = vialLabel(); }
function mapPtrDown(e) {
  const r = mapView.cv.getBoundingClientRect(), V = mapView;
  V.ptrs.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top });
  try { V.cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  if (V.ptrs.size === 2) { const [a, b] = [...V.ptrs.values()]; V.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: V.z, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, ox: V.ox, oy: V.oy }; V.drag = null; }
  else if (V.ptrs.size === 1) V.drag = { x: e.clientX - r.left, y: e.clientY - r.top, ox: V.ox, oy: V.oy, moved: false };
}
function mapPtrMove(e) {
  const V = mapView; if (!V.ptrs.has(e.pointerId)) return;
  const r = V.cv.getBoundingClientRect(); V.ptrs.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top });
  if (V.pinch && V.ptrs.size >= 2) {
    const [a, b] = [...V.ptrs.values()], P = V.pinch, d = Math.hypot(a.x - b.x, a.y - b.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const nz = clamp(P.z * d / P.d, 1, 3), wx = (P.mx - P.ox) / P.z, wy = (P.my - P.oy) / P.z;
    V.z = nz; V.ox = mx - wx * nz; V.oy = my - wy * nz; clampView();
  } else if (V.drag) {
    const D = V.drag, x = e.clientX - r.left, y = e.clientY - r.top;
    if (Math.hypot(x - D.x, y - D.y) > 7) D.moved = true;
    if (D.moved) { V.ox = D.ox + x - D.x; V.oy = D.oy + y - D.y; clampView(); }
  }
}
function mapPtrUp(e) {
  const V = mapView; if (!V.ptrs.has(e.pointerId)) return;
  const wasPinch = !!V.pinch, D = V.drag; V.ptrs.delete(e.pointerId);
  if (V.ptrs.size < 2) V.pinch = null;
  if (V.ptrs.size === 0) { V.drag = null; if (!wasPinch && D && !D.moved) onMapTap(D.x, D.y); }
}
function onMapTap(sx, sy) {
  if (mapView.anim) return;
  const V = mapView, x = (sx - V.ox) / V.z, y = (sy - V.oy) / V.z, reach = 34 * mapIconK() / mapZoom0(); // v74: the touch area grows with the icons
  let best = null, bd = reach;
  for (const p of V.npcs || []) { if (!npcReached(p.i)) continue; const d = Math.hypot(p.x - x, p.y - y + 6); if (d < bd) { bd = d; best = 'npc' + p.i; } }
  for (const n of run.map.nodes) { if (!canVisit(n.id)) continue; const d = Math.hypot(n.px - x, n.py - y); if (d < bd) { bd = d; best = n.id; } }
  if (best == null) { if (V.sel != null) { V.sel = null; renderNodePanel(); } return; }
  Snd.select(); V.sel = best; renderNodePanel();
}
// attack names and a one-line explanation of each (for the Info sheet)
const PAT_NAME = { rain: 'Ember rain', sleet: 'Ash sleet', aimed: 'Hunting shards', burst: 'Bursting flames', walls: 'Stone slabs', bounce: 'Ricochets', sprinkler: 'Fire fountain', spiral: 'Ember spiral',
  lasers: 'Light cages', cross: 'Cross cages', diag: 'Slanted cages', chase: 'Hunting cages', gargoyles: 'Gargoyles', arrows: 'Arrow volleys', phantom: 'Phantom blades',
  ramcharge: 'Landslide', shatter: 'Glass panes', iris: 'Closing iris', chorus: 'Hymn of moths', coins: 'Rain of silver', beacon: 'Lighthouse beam', eclipse: 'Eclipse', organ: 'Organ pipes',
  pears: 'Lantern fall', storm: 'Split sky', hinge: 'Checkmate', silk: 'Silk threads', howl: 'The pack', pages: 'Falling laws' };
const PAT_DESC = { rain: 'Embers fall in straight lanes. Stand in a gap between them; halfway the lanes shift.', sleet: 'Ash drives in at a slant. Watch its angle.', aimed: 'A mark flashes on the edge, then shards fly at where you are.',
  burst: 'Flames burst into rings of sparks. Slip between them.', walls: 'Stone slabs slide across with one gap. Find it early.', bounce: 'Shots bounce off the walls for a while.',
  sprinkler: 'A fountain sprays fire in turning arcs.', spiral: 'Embers spin out from the middle.', lasers: 'Faint lines turn red and fire. Stand in the gap before they do.',
  cross: 'Lines in both directions. Find the square that stays dark.', diag: 'Slanted lines. Find the dark gap between them.', chase: 'Cages that follow you, one after another.',
  gargoyles: 'Gargoyles on the walls spit fire once their eyes glow.', arrows: 'A volley from one side, with one open lane. The lane is marked first.', phantom: 'Spectral blades fall in marked columns.',
  ramcharge: 'Boulders roll across in rows. One row is always open.', shatter: 'Glass panes burst into shards.', iris: 'A ring of light closes in. Find its gap.', chorus: 'Moths gather and sweep through the arena.',
  coins: 'Silver is tossed up and bounces once.', beacon: 'A beam sweeps across the arena. Stay behind it.', eclipse: 'The light dies and a corona of fire turns in the dark.',
  organ: 'Pipes burst from the floor, key after key, with one gap.', pears: 'Lanterns fall and burst.', storm: 'Lightning strikes marked columns; eggs hatch sparks.',
  hinge: 'Crossing cages, one after another.', silk: 'Threads stretch across the arena, then snap taut.', howl: 'The pack dashes along marked lanes.', pages: 'Pages flutter down and quills fly.' };
function nodeInfo(n) {
  const w = run.world;
  if (n.type === 'level') {
    const b = BOSSES[n.boss];
    const tag = n.k === 5 ? [tl('THE KING'), 'var(--blood)'] : n.k === 4 ? [tl('COMMANDER'), 'var(--gold)'] : [n.champ ? tl('CHAMPION') : tl('FOE {0}', n.num || n.k), 'var(--dim)'];
    const was = b.king != null ? `<i class="dim">${tl('Once {0}.', KINGS[b.king].was)}</i>` : '';
    const blood = run.blood && run.blood.w === w && run.blood.node === n.id ? `<b class="r">${tl('Your lost souls lie here.')}</b>` : '';
    return { tag, name: n.k === 5 ? tl('The King') : n.k === 4 ? tl('The Commander') : tl('A Foe'), desc: [was, blood].filter(Boolean).join('<br>') || `<span class="dim">${n.k === 4 ? tl('A commander of the king.') : tl('A servant of the soured kingdom.')}</span>`, art: `<canvas data-boss="${n.boss}"></canvas>`, btn: tl('Fight') };
  }
  if (n.type === 'fire') return { fire: true, btn: tl('Sit') };
  if (n.type === 'merchant') { const M = merchantOf(run.world); return { tag: [tl('MERCHANT {0} OF {1}', run.world, FINAL_WORLD), 'var(--gold)'], name: M.name, desc: tl('Weapons, spells and materials, for souls.'), art: '<img class="np-portrait" src="art/merchant.webp" alt="">', btn: tl('Trade') }; }
  if (n.type === 'casino') return { tag: [tl('GAMBLER’S DEN'), 'var(--violet)'], name: CASINO_GAMES[n.game], desc: tl('One free play, then more for souls.'), icon: 'dice', btn: tl('Enter') };
  if (n.type === 'vault') { const g = CATCH_GAMES[n.game]; return { tag: [tl('A TRIAL'), 'var(--gold)'], name: g.name, desc: tl('Win the trial for a hidden prize.'), art: '<canvas data-prize="0"></canvas>', btn: tl('Play') }; }
  return { tag: [tl('DANGER'), 'var(--blood)'], name: '???', desc: tl('You feel a dangerous presence from this place.'), icon: 'skull', btn: tl('Approach') };
}
function renderNodePanel() {
  const el = $('#nodepanel'); if (!el) return;
  const sel = mapView.sel;
  if (sel == null) { el.innerHTML = ''; el.className = 'nodepanel hide'; return; }
  el.className = 'nodepanel';
  if (typeof sel === 'string') {
    const i = +sel.slice(3), P = NPCS[run.world - 1][i], reach = npcReached(i);
    el.innerHTML = `<img class="np-portrait" src="art/${P.img}.webp" alt=""><div class="np-txt"><span class="np-tag" style="--c:var(--gold)">${P.role.toUpperCase()}</span><div class="np-name">${P.name}</div><div class="np-desc">${reach ? tl('Wants to talk to you.') : tl('Too far away. Walk the road until you stand beside them.')}</div></div>${reach ? `<button class="btn" data-a="talk" data-k="${i}">${tl('Talk')}</button>` : `<button class="btn ghost off" data-a="npcfar">${tl('Too far')}</button>`}`;
    el.classList.remove('np-in'); void el.offsetWidth; el.classList.add('np-in');
    return;
  }
  const n = run.map.nodes[sel], info = nodeInfo(n), ok = canVisit(n.id), done = run.done.includes(n.id) && !ok;
  if (info.fire && ok) { el.className = 'nodepanel np-sit'; el.innerHTML = `<button class="btn big sit" data-a="enter">${svg('rest', 1.6)}<span>${info.btn}</span></button>`; el.classList.add('np-in'); return; }
  const art = info.art ? info.art : `<span class="np-icon">${svg(info.icon || 'map', 1.8)}</span>`;
  const btn = ok ? `<button class="btn" data-a="enter">${info.btn}</button>` : `<button class="btn ghost off" data-a="locked" data-k="${done ? 'done' : 'far'}">${done ? tl('Done') : tl('Locked')}</button>`;
  el.innerHTML = `${art}<div class="np-txt"><span class="np-tag" style="--c:${info.tag[1]}">${info.tag[0]}</span><div class="np-name">${info.name}</div><div class="np-desc">${info.desc}</div></div>${btn}`;
  el.classList.remove('np-in'); void el.offsetWidth; el.classList.add('np-in');
  paintCritters(el);
}
function talkTo(i) {
  if (!npcReached(i)) return deny(tl('Walk the road until you stand beside them.'));
  const P = NPCS[run.world - 1][i], key = run.world + ':' + i;
  if (!run.talked.includes(key)) { run.talked.push(key); saveRun(); }
  const voice = .8 + ((run.world * 7 + i * 3) % 6) * .09; // every person has a voice of their own
  showPages(P.pages.map((p) => ({ h: `${P.name}<small class="story-role">${P.role}</small>`, p, img: P.img, voice })), () => renderNodePanel(), tl('Farewell'));
}
// v39: the Soul stays where it walked to (run.pos) when you back out of a fight, instead of snapping back to its
// last stop; the next walk starts from there, along the road it came by
function standAt() { const p = run.pos; return p != null && run.map.nodes[p] && p !== run.at ? p : run.at; }
function walkTo(id, then) {
  const at = standAt();
  if (id === at) { then(); return; }
  const n = run.map.nodes[id], from = run.map.nodes[at];
  let pts = pathTo(id);
  if (at !== run.at) { // back along the road to where the two paths part, then on
    const back = pathTo(at), same = (a, b) => a && b && Math.abs(a.x - b.x) < .01 && Math.abs(a.y - b.y) < .01;
    let k = 0; while (k < back.length && k < pts.length && same(back[k], pts[k])) k++;
    pts = back.slice(Math.max(0, k - 1)).reverse().concat(pts.slice(k));
  }
  if (pts.length < 2) pts = [{ x: from.px, y: from.py }, { x: n.px, y: n.py }];
  pts = resample(pts, 4);
  mapView.anim = { pts, t: 0, dur: clamp(pts.length * 4 / 260, .45, 2.4), step: -1, done: () => { run.pos = id === run.at ? null : id; then(); } };
}
function markVisited(id) {
  run.pos = null;
  if (run.at != null && run.at !== id) run.walked.push(run.at + '>' + id);
  run.at = id; if (!run.done.includes(id)) run.done.push(id);
  const n = run.map.nodes[id];
  if (n && n.type === 'fire') run.since = []; // resting here: the foes behind you stay dead
  else if (n && n.type === 'level' && !n.secret) run.since = (run.since || []).concat(id);
}
// Dark Souls rules: every foe beaten since the last bonfire you reached stands again
function respawnFoes() {
  const back = new Set(run.since || []); run.since = [];
  if (!back.size) return;
  run.done = run.done.filter((id) => !back.has(id));
  run.walked = run.walked.filter((w) => { const [a, b] = w.split('>').map(Number); return !back.has(a) && !back.has(b); });
}
function enterSelected() {
  const id = mapView.sel; if (id == null || typeof id === 'string' || !canVisit(id) || mapView.anim) return;
  mapView.sel = null; renderNodePanel(); // v65: the panel goes as soon as you set off
  walkTo(id, () => enterNode(run.map.nodes[id]));
}
function fightExtras(w, k, j = 1) {
  const i = levelIndex(w, k);
  const p = clamp(i / 39, 0, 1); // 0 at the first foe, 1 at the last king (a new journey keeps the pace: Dark Souls rules)
  return { haz: hazardsFor(w, k, j), hazIv: 4.6 * (k >= 5 ? .85 : 1), gapK: clamp(.9 - i * .01, .5, .9),
    rest: clamp(.3 - p * .12, .14, .3) * (k >= 5 ? .85 : 1), // v39: hardly a breath between two attacks
    spd: 1.5 + .1 * Math.min(p, 1.5), // v44: fast from the first foe; the warnings (about 1 s) keep it fair
    side: false }; // one attack at a time
}
function levelCfg(n) {
  const w = run.world, j = run.journey || 1;
  return Object.assign({ mode: 'boss', boss: n.boss, k: n.k, hp: bossHP(w, n.k, j), d: levelD(w, n.k, j), dmg: bossDamage(w, n.k, j), debuff: n.debuff && DEBUFFS[n.debuff] ? n.debuff : null, node: n.id, champ: !!n.champ }, fightExtras(w, n.k, j));
}
function enterNode(n) {
  if (n.type === 'level') { prepFight(levelCfg(n)); return; }
  if (n.type === 'fire') { const fresh = !(run.lit || []).includes(n.id); markVisited(n.id); if (fresh) { run.lit = (run.lit || []).concat(n.id); run.lastFire = n.id; saveRun(); kindleBanner(() => openFire(n.id)); } else { run.lastFire = n.id; saveRun(); openFire(n.id); } return; }
  if (n.type === 'merchant') { markVisited(n.id); showMerchant(); return; }
  if (n.type === 'casino') { markVisited(n.id); run.casino = { game: n.game, free: 1, paid: 0, bj: null }; saveRun(); showCasino(); return; }
  if (n.type === 'vault') { markVisited(n.id); saveRun(); startLevel({ mode: 'catch', rar: n.rar, game: n.game, k: 0, d: 1, node: n.id }); return; }
  if (n.type === 'secret') {
    const w = run.world, j = run.journey || 1;
    sheetActs = [{ fn: () => { closeModal(); markVisited(n.id); saveRun(); toast(tl('You walk on, heart pounding.')); showMap(); } },
      { fn: () => { closeModal(); prepFight(Object.assign({ mode: 'boss', boss: WORLDS[w - 1].secret, secret: true, k: 5, hp: Math.round(bossHP(w, 5, j) * 1.15 / 5) * 5, d: levelD(w, 5, j) + .3, dmg: bossDamage(w, 5, j, true), debuff: null, node: n.id }, fightExtras(w, 5, j), { side: true })); } }];
    openModal(`<div class="dialog danger presence"><p class="pres-line">${tl('You feel a dangerous presence from this place.')}</p>
      <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">${tl('Walk on')}</button><button class="btn" data-a="sheet" data-i="1">${tl('Face it')}</button></div></div>`, true);
  }
}

// =====================================================================
// prepare: the foe, your heart and your gear. Details live behind Info.
// =====================================================================
let prepCfg = null;
// the foe's name and the fight's rule, in a window of their own; Continue starts the fight
function fightIntro() {
  const b = R.boss.def, kg = b.king;
  openModal(`<div class="dialog intro ${kg != null ? 'danger' : ''}"><h2 class="riso">${b.name}</h2>${kg != null ? `<p class="was">${tl('Once {0}', KINGS[kg].was)}</p>` : ''}${R.debuff ? `<p class="rule"><span class="debuff">${DEBUFFS[R.debuff].name}</span> ${DEBUFFS[R.debuff].desc}</p>` : ''}<button class="btn" data-a="introgo">${tl('Continue')}</button></div>`, true);
}
function prepFight(cfg) { prepCfg = cfg; renderPrep(); }
function gearIcons(size = 40) {
  const sp = (run.eq.spells || []).filter((id) => SPELLS[id]).slice(0, stats.slots);
  return `<div class="pr-gear">${itemArt('weapon', stats.weapon.id, size)}${stats.shield ? itemArt('shield', stats.shield.id, size) : ''}${sp.map((id) => itemArt('spell', id, size)).join('')}</div>`;
}
function renderPrep() {
  const cfg = prepCfg, b = BOSSES[cfg.boss], kg = b.king;
  refreshStats();
  modal.innerHTML = `<div class="modal-bg center"><div class="dialog prep">
    <div class="pr-head"><canvas data-boss="${cfg.boss}"></canvas><div><small>${fightTag(cfg)}</small><h2 class="riso">${b.name}</h2>${kg != null ? `<i class="dim">${tl('Once {0}.', KINGS[kg].was)}</i>` : ''}${cfg.debuff ? `<span class="debuff">${DEBUFFS[cfg.debuff].name}</span>` : ''}</div></div>
    <div class="pr-you"><canvas class="pr-hero" width="112" height="112"></canvas><div class="pr-me"><span class="lv">${tl('LV {0}', stats.level)}</span>${hpBarHTML(run.hp, stats.maxHP)}</div></div>
    <div class="pr-eq"><span class="pr-lab">${tl('Equipment')}</span>${gearIcons(40)}</div>
    <div class="row pr-row"><button class="btn ghost" data-a="prepback">${tl('Back')}</button><button class="btn" data-a="prepgo">${tl('Fight')}</button></div></div></div>`;
  modal.classList.add('on'); paintCritters(modal); paintHero(modal.querySelector('.pr-hero'));
}
// v39: the Soul itself beside its level and health, the way it stands on the map
function paintHero(cv) {
  if (!cv) return; const c = cv.getContext('2d'), W2 = cv.width;
  const draw = () => { if (!cv.isConnected) return; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W2, W2);
    const g = c.createRadialGradient(W2 / 2, W2 * .55, 2, W2 / 2, W2 * .55, W2 * .5); g.addColorStop(0, 'rgba(232,121,43,.22)'); g.addColorStop(1, 'rgba(232,121,43,0)'); c.fillStyle = g; c.fillRect(0, 0, W2, W2);
    c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(W2 / 2, W2 * .86, W2 * .2, W2 * .05, 0, 0, TAU); c.fill();
    drawHeartSkin(c, W2 / 2, W2 * .5 + Math.sin(performance.now() / 1000 * 3) * 2, W2 * .36, settings.skin, performance.now() / 1000);
    requestAnimationFrame(draw); };
  draw();
}
// everything about the coming fight, in plain words
function prepInfo() {
  const cfg = prepCfg, b = BOSSES[cfg.boss], sig = WORLDS[run.world - 1].sig, pats = [...new Set(b.pool)];
  const row = (k, v) => `<div class="ic-row"><span>${k}</span><b>${v}</b></div>`;
  const att = pats.map((p) => `<li class="wi"><img src="art/pat/${p}.webp" alt="" draggable="false"><b class="${p === sig && b.king != null ? 'sig' : ''}">${PAT_NAME[p] || p}</b><span>${PAT_DESC[p] ? tl(PAT_DESC[p]) : ''}</span></li>`).join('');
  const hz = (cfg.haz || []).map((h) => `<li class="wi"><img src="art/hz/${(typeof HAZ_ICON !== 'undefined' && HAZ_ICON[h]) || 'wall'}.webp" alt="" draggable="false"><b>${HAZARDS[h].name}</b><span>${HAZARDS[h].desc}</span></li>`).join('');
  const Wp = stats.weapon, sp = (run.eq.spells || []).filter((id) => SPELLS[id]).slice(0, stats.slots);
  openModal(`<div class="dialog info-sheet">
    <h2 class="riso">${b.name}</h2>
    <div class="ic-table">${row(tl('Health'), fmt(cfg.hp))}${row(tl('Each hit on you'), `<span class="r">-1</span> / ${Math.round(stats.maxHP / HEART)} ${tl('hearts')}`)}${cfg.debuff ? row(tl('Curse'), DEBUFFS[cfg.debuff].name) : ''}</div>
    ${cfg.debuff ? `<p class="ic-note">${DEBUFFS[cfg.debuff].desc}</p>` : ''}
    <h3>${tl('Attacks')}</h3><ul class="ic-list">${att}</ul>
    ${hz ? `<h3>${tl('Obstacles')}</h3><ul class="ic-list">${hz}</ul>` : ''}
    ${typeof mobsFor !== 'undefined' && !cfg.secret ? `<h3>${tl('Minions')}</h3><ul class="ic-list">${mobsFor(run.world).map((m) => `<li class="wi"><img src="art/hz/i-${m}.webp" alt="" draggable="false"><b>${tl(MOBS[m].name)}</b><span>${tl(MOBS[m].desc)}</span></li>`).join('')}</ul>` : ''}
    <h3>${tl('You')}</h3>
    <div class="ic-table">${row(Wp.name, tl('{0} damage', stats.ar) + (stats.lacking.length ? ` · <span class="r">${tl('too weak')}</span>` : ''))}
      ${stats.shield ? row(stats.shield.name, stats.blocks === 1 ? tl('blocks 1 hit') : tl('blocks {0} hits', stats.blocks)) : ''}
      ${sp.map((id) => row(SPELLS[id].name, spellEffectTxt(id, run.stats) || SCHOOL[SPELLS[id].school].name)).join('')}</div>
    <p class="ic-note">${tl('Touch your weapon when it appears to strike. A sigil is a spell: touch it to cast. Every hit costs a heart.')}</p>
    <button class="btn" data-a="prepinfoback">${tl('Back')}</button></div>`, true);
}
function drinkVial(after) {
  refreshStats();
  if (run.vials <= 0) return deny(tl('Your vials are empty. Rest at a bonfire to refill them.'));
  if (run.hp >= stats.maxHP) return deny(tl('Your HP is already full.'));
  run.vials--; const v = Math.round(stats.maxHP * (typeof vialHealFg === 'function' ? vialHealFg() : VIAL_HEAL)); heal(v); Snd.vial(); buzz(15); saveRun(); toast(tl('You drink from the Heart Vial. {0}', `<b class="r">+${fmt(v)} HP</b>`));
  if (after) after();
}

// =====================================================================
// victory, death, prizes
// =====================================================================
function rollDrop(r) {
  const own = (k, id) => run.inv[k === 'weapon' ? 'weapons' : 'spells'].includes(id);
  for (let q = r; q >= 1; q--) {
    const pool = [...Object.values(WEAPONS).filter((x) => !x.mythic && !x.start && x.r === q && !own('weapon', x.id)).map((x) => ['weapon', x.id]), ...Object.values(SPELLS).filter((x) => x.r === q && !own('spell', x.id)).map((x) => ['spell', x.id]), ...Object.values(SHIELDS).filter((x) => x.r === q && !(run.inv.shields || []).includes(x.id)).map((x) => ['shield', x.id])];
    if (pool.length) return pick(pool);
  }
  return null;
}
function giveItem(kind, id) { const l = run.inv[kind === 'weapon' ? 'weapons' : kind === 'shield' ? 'shields' : 'spells']; if (!l.includes(id)) l.push(id); }
function onLevelWon() {
  const cfg = R.cfg;
  if (run.rush) { rushWon(); return; }
  const w = run.world, j = run.journey || 1, lines = [], before = run.souls;
  const base = soulsFor(w, cfg.k, j, cfg.secret);
  lines.push({ t: tl('Souls'), v: base });
  if (R.flawless) lines.push({ t: tl('Untouched'), v: Math.round(base * .2 / 10) * 10 });
  if (run.blood && run.blood.w === w && run.blood.node === cfg.node) { lines.push({ t: tl('Lost souls recovered'), v: run.blood.souls }); run.blood = null; }
  const total = lines.reduce((a, l) => a + l.v, 0);
  run.souls += total; run.st.levels++; run.st.bosses++;
  if (run.best && cfg.boss) delete run.best[cfg.boss];
  markVisited(cfg.node);
  let drop = null;
  if (cfg.secret) { drop = rollDrop(5); unlock('skins', 'void'); }
  else if (cfg.k === 5) drop = rollDrop(Math.min(5, maxRarAt(w, j) + (Math.random() < .3 ? 0 : -1) + (w >= 13 ? 1 : 0)));
  else if (cfg.k === 4 && Math.random() < .35) drop = rollDrop(Math.max(1, maxRarAt(w, j) - 1));
  if (drop) giveItem(drop[0], drop[1]);
  const spoils = typeof shrineSpoils === 'function' ? shrineSpoils(cfg) : [];
  let worldDone = false, journeyDone = false;
  if (cfg.k === 5 && !cfg.secret) {
    worldDone = true;
    run.cleared = [...new Set((run.cleared || []).concat(w))];
    if (w >= FINAL_WORLD) {
      journeyDone = true; run.won = true;
      unlocks.journey = Math.max(unlocks.journey || 1, j + 1); unlocks.rush = true; unlocks.mighty = true; if (!settings.dev) unlocks.beaten = true; saveUnlocks(); recordBest(true);
    } else {
      if (run.blood && run.blood.w === w) run.blood = null;
      enterChapter(w + 1);
    }
  }
  if (worldDone && run.mighty) mightyRecord();
  G.cash = { spoils, lines, total, before, worldDone, journeyDone, secret: !!cfg.secret, name: R.boss.def.name, world: run.world, drop, king: cfg.k === 5 && !cfg.secret };
  run.screen = 'map'; saveRun();
  showCashout();
}
// the souls flow into you: the number counts up, embers fly to your souls in the corner
function showCashout() {
  const C = G.cash; leaveArena(); Snd.setMusic('menu');
  const extra = C.lines.slice(1).map((l, i) => `<div class="win-line late" style="--dl:${(1.3 + i * .25).toFixed(2)}s"><span>${l.t}</span><b>+${fmt(l.v)}</b></div>`).join('');
  const tdl = 1.5 + C.lines.length * .2, notes = [];
  if (C.drop) { const [k, id] = C.drop, it = k === 'weapon' ? WEAPONS[id] : k === 'shield' ? SHIELDS[id] : SPELLS[id];
    notes.push(`<button class="drop late" data-a="dropinfo" style="--dl:${(tdl + .1).toFixed(2)}s;--rc:${RHEX[it.r]}">${itemArt(k, id, 52)}<div><small>${C.king ? tl('THE KING LEFT BEHIND') : tl('IT LEFT BEHIND')}</small><b>${it.name}</b><span class="dim">${RAR[it.r]} · ${k === 'weapon' ? WCLASS[it.cls].name : k === 'shield' ? tl('Shield') : SCHOOL[it.school].name}</span></div></button>`); }
  (C.spoils || []).forEach((s, i) => notes.push(`<div class="note spoil late" style="--dl:${(tdl + .3 + i * .18).toFixed(2)}s">${s.html}</div>`));
  if (C.journeyDone) notes.push(`<div class="note late" style="--dl:${(tdl + .2).toFixed(2)}s">${tl('Every king of Kenem is dead. <b class="g">The Sacred Water</b> is waiting.')}</div>`);
  show(`<div class="screen win-scr">
    ${C.journeyDone ? '' : topbar(C.before)}
    <div class="grow"></div>
    <div class="win-h">${C.secret ? tl('Horror Unmade') : C.king ? tl('King Silenced') : tl('Foe Vanquished')}</div>
    <div class="win-souls"><span class="win-ico">${svg('soul', 1.6)}</span><b id="winN">0</b></div>
    <div class="win-lines">${extra}</div>
    ${notes.join('')}
    <div class="grow"></div>
    <button class="btn big late" style="--dl:${(tdl + .3).toFixed(2)}s" data-a="collect">${C.journeyDone ? tl('Go to the water') : tl('Continue')}</button>
  </div>`);
  paintCritters();
  const N = $('#winN'), base = C.lines[0].v;
  setTimeout(() => { Snd.souls(0); countUp(N, 0, base, 900); }, 250);
  C.lines.slice(1).forEach((l, i) => setTimeout(() => { Snd.souls(i + 1); const from = C.lines.slice(0, i + 1).reduce((a, x) => a + x.v, 0); countUp(N, from, from + l.v, 500); }, 1300 + i * 250));
  setTimeout(() => flySouls(C), tdl * 1000 - 200);
}
function flySouls(C) {
  const from = $('#winN'), to = $('.topbar .souls-n'), num = to && to.querySelector('i');
  if (!from || !to) return;
  const ar = app.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  const x0 = a.left + a.width / 2 - ar.left, y0 = a.top + a.height / 2 - ar.top, x1 = b.left + 10 - ar.left, y1 = b.top + b.height / 2 - ar.top;
  for (let i = 0; i < 16; i++) {
    const e = document.createElement('i'); e.className = 'soul-fly'; app.appendChild(e);
    const mx = x0 + rand(-70, 70), my = y0 + rand(-60, 20);
    const anim = e.animate([{ transform: `translate(${x0}px,${y0}px) scale(.4)`, opacity: 0 }, { transform: `translate(${mx}px,${my}px) scale(1)`, opacity: 1, offset: .3 }, { transform: `translate(${x1}px,${y1}px) scale(.5)`, opacity: .9 }],
      { duration: 900 + i * 25, delay: i * 45, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'backwards' });
    anim.onfinish = () => e.remove();
  }
  setTimeout(() => { Snd.buy(); to.classList.add('glow'); countUp(num, C.before, C.before + C.total, 700, () => to.classList.remove('glow')); }, 950);
}
// you died: the souls stay where you died, you rise at the last bonfire
function onDeath() {
  if (run.rush) { showEnd(false); return; }
  const cfg = R.cfg; run.st.deaths = (run.st.deaths || 0) + 1;
  const lostOld = run.blood && run.blood.souls, carried = run.souls;
  if (R.boss && cfg.boss) { run.best = run.best || {}; const f = clamp(R.boss.hp / R.boss.max, 0, 1); run.best[cfg.boss] = Math.min(run.best[cfg.boss] == null ? 1 : run.best[cfg.boss], f); }
  run.blood = null;
  if (carried > 0 && !cfg.secret && cfg.node != null) run.blood = { w: run.world, node: cfg.node, souls: carried };
  if (cfg.secret) markVisited(cfg.node);
  run.souls = 0; refreshStats(); run.hp = stats.maxHP; run.at = run.lastFire != null ? run.lastFire : 0; run.pos = null; run.vials = run.vialMax + (typeof kindleBonus === 'function' ? kindleBonus(run.at) : 0);
  respawnFoes();
  saveRun();
  // no second screen: the band fades and you stand on the map at your last bonfire
  const band = document.querySelector('.diedband'); if (band) { band.classList.add('out'); setTimeout(() => band.remove(), 900); }
  Snd.kindle(); showMap();
  if (run.blood && !unlocks.tutSouls) setTimeout(soulsTutorial, 1100);
}
function rollPrize(r) {
  const freeTech = Object.keys(TECHS).filter((id) => !unlocks.techs.includes(id));
  if (TECH_CHANCE[r] && freeTech.length && Math.random() < TECH_CHANCE[r]) return { kind: 'tech', id: pick(freeTech) };
  const cos = [];
  for (const id of Object.keys(SKINS)) if (!SKINS[id].secret && SKINS[id].r === r && !unlocks.skins.includes(id)) cos.push({ kind: 'skins', id });
  if (cos.length && Math.random() < .3) return pick(cos);
  const d = rollDrop(r); if (d) return { kind: d[0], id: d[1] };
  return { kind: 'souls', v: soulsFor(run.world, 3, run.journey || 1) };
}
function onCatchEnd(ok) {
  const r = R.critter.rar;
  leaveArena(); Snd.setMusic('menu');
  if (!ok) { const v = Math.round(soulsFor(run.world, 1, run.journey || 1) * .25 / 10) * 10; run.souls += v; saveRun();
    show(`<div class="screen"><div class="grow"></div><div class="win-h dead">${tl('You Lost')}</div><canvas data-prize="0" style="width:90px;height:90px;align-self:center"></canvas><div class="grow"></div><button class="btn big" data-a="tomap">${tl('Back to the road')}</button></div>`);
    paintCritters(); return; }
  const prize = rollPrize(r);
  if (prize.kind === 'tech') { unlocks.techs.push(prize.id); saveUnlocks(); }
  else if (prize.kind === 'weapon' || prize.kind === 'spell' || prize.kind === 'shield') giveItem(prize.kind, prize.id);
  else if (prize.kind === 'souls') run.souls += prize.v;
  else unlock(prize.kind, prize.id);
  saveRun(); showMap(); showGot(prize, r);
}
function applyItem(it) {
  if (it.kind === 'spell' && !run.eq.spells.includes(it.id) && run.eq.spells.length >= stats.slots) { deny(tl('All {0} spell slots are full. Raise Mind for more, or forget a spell first.', stats.slots)); return false; }
  setEquipped(it.kind, it.id, true); return true;
}
function showGot(item, r) {
  const col = RHEX[r] || '#d9ab4c', souls = item.kind === 'souls';
  sheetActs = [{ fn: closeModal }, { fn: () => { if (applyItem(item)) closeModal(); } }];
  openModal(`<div class="dialog reveal" style="--rc:${col}">
    <div class="rv-stage"><i class="rv-ray"></i><span class="rv-dia"><i></i></span><i class="rv-flash"></i>
      <div class="rv-item">${souls ? `<span class="rv-souls">${svg('soul', 1.4)}</span>` : itemArt(item.kind, item.id, 112)}</div></div>
    <div class="rv-body">${r && !souls ? `<div class="rv-rar">${RAR[r]}</div>` : ''}${souls ? `<div class="st-new" style="color:${col}">${tl('THE PRIZE HELD')}</div><h2 class="riso ic-name">${soulsHTML(item.v)}</h2>` : itemCard(item.kind, item.id, { got: true, noArt: true })}
      ${souls ? `<button class="btn" data-a="sheet" data-i="0">${tl('Onward')}</button>`
        : `<p class="rv-ask">${tl('Equip now?')}</p><div class="row"><button class="btn ghost" data-a="sheet" data-i="0">${tl('Later')}</button><button class="btn" data-a="sheet" data-i="1">${tl('Equip now')}</button></div>`}
    </div></div>`, true);
  const box = modal.querySelector('.reveal'), dia = box.querySelector('.rv-dia'), tint = dia.querySelector('i');
  let f = 0;
  const frameTo = (k) => { const p = `${(k % 4) * 33.333}% ${Math.floor(k / 4) * 33.333}%`; dia.style.backgroundPosition = p; tint.style.webkitMaskPosition = p; tint.style.maskPosition = p; };
  frameTo(0);
  const spin = setInterval(() => { if (!box.isConnected) { clearInterval(spin); return; } frameTo(++f % 16); }, 65);
  Snd.charge(1.6);
  setTimeout(() => { if (box.isConnected) { box.classList.add('tint'); Snd.select(); } }, 900);
  setTimeout(() => { clearInterval(spin); if (!box.isConnected) return; box.classList.add('open'); buzz([20, 30, 60]); if (r >= 4 || item.kind === 'tech') Snd.jackpot(); else Snd.pack(); }, 1900);
}

// =====================================================================
// item cards: one clean layout for every weapon, shield, spell and keepsake
// =====================================================================
const speedWord = (sp) => sp <= .8 ? tl('Fast') : sp >= 1.4 ? tl('Slow') : tl('Normal');
function fxShort(W) {
  const n = W.fxN || 4;
  return { bleed: tl('Bleed: {0}% every {1} hits', Math.round((W.fxPct || .06) * 100), n), frost: tl('Frost every {0} hits', n), fire: tl('Burns the foe'), bolt: tl('Lightning +20%'),
    holy: tl('Heals you 2% per hit'), poison: tl('Poison every {0} hits', n), dark: tl('Scales with INT') }[W.fx] || '';
}
function itemCard(kind, key, o = {}) {
  const s = run ? run.stats : BASE_STATS, row = (k, v, cls = '') => `<div class="ic-row ${cls}"><span>${k}</span><b>${v}</b></div>`;
  const req = (r) => Object.keys(r || {}).map((k) => `<span class="${s[k] < r[k] ? 'r' : ''}">${STAT_INFO[k].short} ${r[k]}</span>`).join(' ') || '—';
  let r = 0, name = '', type = '', rows = '', warn = '', lore = '', art = o.noArt ? '' : itemArt(kind, key, 84), what = '';
  if (kind === 'weapon') { const W = WEAPONS[key], lv = run ? upLv(run, key) : 0, A = weaponAR(key, s, lv); r = W.r; name = W.name + (lv ? ' +' + lv : ''); type = WCLASS[W.cls].name; what = tl('WEAPON');
    rows = row(tl('Damage'), A.ar) + row(tl('Speed'), speedWord(WCLASS[W.cls].speed)) + row(tl('Scaling'), Object.keys(W.sc).map((k) => `${STAT_INFO[k].short} ${W.sc[k]}`).join(' · ')) + row(tl('Requires'), req(W.req)) + (W.fx ? row(tl('Effect'), `<span style="color:${WFX[W.fx].col}">${fxShort(W)}</span>`) : '');
    if (W.ab) rows += row(tl('Ability'), tl(WAB[W.ab]));
    if (A.lacking.length) warn = tl('Too weak to wield it properly: damage is almost halved.');
    lore = W.lore; }
  else if (kind === 'shield') { const S = SHIELDS[key]; r = S.r; name = S.name; type = tl('Shield'); what = tl('SHIELD');
    rows = row(tl('Blocks'), S.blocks === 1 ? tl('1 hit in every fight') : tl('{0} hits in every fight', S.blocks)) + (S.ab ? row(tl('Ability'), tl({ parry: 'A block charges every spell like a hit.', mend: 'A block mends a fifth of a heart.', ward: 'The first block of a fight returns as a new ward.' }[S.ab])) : '') + (S.slow ? row(tl('Weight'), tl('Your weapon returns 12% slower.')) : ''); lore = S.lore; }
  else if (kind === 'spell') { const S = SPELLS[key], lack = spellLacks(key, s); r = S.r; name = S.name; type = SCHOOL[S.school].name; what = tl('SPELL');
    rows = row(tl('Effect'), spellEffectTxt(key, s) || '—') + row(tl('Charge'), tl('{0} hits on the foe', spellNeed(key))) + row(tl('Requires'), req(S.req)); // v62: charged by your hits
    if (lack.length) warn = tl('You cannot cast it yet.');
    lore = S.desc; }
  else if (kind === 'tech') { const T = TECHS[key]; name = T.name; type = tl('Special Technique'); what = tl('SPECIAL TECHNIQUE'); lore = T.desc; }
  else if (kind === 'vial') { name = tl('Vial Shard'); type = tl('Keepsake'); rows = row(tl('Effect'), tl('+1 Heart Vial')) + row(tl('You have'), `${run.vialMax} / ${VIAL_MAX}`); lore = tl('Each vial restores {0}% of your HP. Vials refill when you rest.', Math.round((typeof vialHealFg === 'function' ? vialHealFg() : VIAL_HEAL) * 100)); }
  else { const L = kind === 'skins' ? SKINS : TRAILS; r = L[key].r; name = L[key].name; type = kind === 'skins' ? tl('Soul') : tl('Hit effect'); what = kind === 'skins' ? tl('SOUL') : tl('HIT EFFECT');
    lore = kind === 'skins' ? tl('Changes how your heart looks. Kept forever.') : tl('What bursts out of the foe when your weapon lands. Kept forever.'); }
  const col = r ? RHEX[r] : 'var(--gold)';
  return `${o.got ? `<div class="st-new" style="color:${col}">${tl('NEW {0}', what)}${r ? ' · ' + RAR[r].toUpperCase() : ''}</div>` : ''}
    ${art ? `<div class="st-art">${art}</div>` : ''}<h2 class="riso ic-name">${o.unknown ? '???' : name}</h2>
    <div class="ic-type">${type}${r ? ` · <span style="color:${col}">${RAR[r]}</span>` : ''}${o.tag ? ` · <span class="${o.on ? 'g' : ''}">${o.tag}</span>` : ''}</div>
    ${rows ? `<div class="ic-table">${rows}</div>` : ''}${warn ? `<p class="ic-warn">${warn}</p>` : ''}${lore ? `<p class="ic-lore">${lore}</p>` : ''}`;
}

// =====================================================================
// the bonfire: rest, level up, inventory, travel. The menu sits beside the fire on the map.
// =====================================================================
const fireFx = { active: false, cv: null, parts: [], x: 0, y: 0, boost: 0 };
let fireNode = null, fireView = 'menu';
function kindleBanner(then) {
  Snd.kindle(); buzz([30, 40, 60]);
  modal.innerHTML = `<div class="kindle"><span>${tl('Bonfire Kindled')}</span></div>`; modal.classList.add('on');
  setTimeout(() => { closeModal(); then(); }, 1500);
}
// where the brazier of the painting sits on screen (the picture covers the screen, centred on the fire)
function fireScreenPos() {
  const iw = 1024, ih = 1120, s = Math.max(view.w / iw, view.h / ih), ox = (view.w - iw * s) * .38, oy = (view.h - ih * s) * .45;
  return { x: ox + .4 * iw * s, y: oy + .5 * ih * s };
}
function openFire(id) {
  fireNode = id; fireView = 'menu'; mapView.sel = id; refreshStats();
  Snd.setMusic('fire');
  let ov = $('#fireov');
  if (!ov) {
    ov = document.createElement('div'); ov.id = 'fireov';
    ov.innerHTML = '<video class="bf-vid" src="art/bonfire.mp4" autoplay muted loop playsinline preload="auto"></video><div class="bf-shade"></div><div class="fire-panel"></div>';
    app.appendChild(ov); fireFx.cv = null; fireFx.parts = [];
    const v = ov.querySelector('video'); v.muted = true; const pv = v.play(); if (pv && pv.catch) pv.catch(() => {});
    requestAnimationFrame(() => ov.classList.add('on'));
  }
  fireFx.active = true; fireFx.boost = 1; mapView.hold = true;
  renderFire();
  if (!unlocks.fireTut) setTimeout(fireTutorial, 700);
}
function closeFire(quiet) {
  fireFx.active = false; fireNode = null; mapView.hold = false; coachEnd();
  const ov = $('#fireov'); if (!ov) return;
  if (quiet) { ov.remove(); return; }
  ov.classList.remove('on'); ov.classList.add('off'); setTimeout(() => { if (!fireFx.active && ov.parentNode) ov.remove(); }, 300);
  if (run && !G.showArena) Snd.setMusic('map');
}
function hubHTML() {
  const tile = (a, ico, label, cls = '') => `<button class="bf-tile ${cls}" data-a="${a}"><span class="bf-ico">${svg(ico, 1.4)}</span><span class="bf-lbl">${label}</span></button>`;
  return `<div class="bf-head"><small>${tl('BONFIRE')}</small><h2>${WORLDS[run.world - 1].name}</h2></div>
    <div class="bf-stats">
      <div class="bf-lv" id="bfLv"><small>${tl('Level')}</small><b>${stats.level}</b></div>
      <div class="bf-right">
        <div class="bf-souls" id="bfSouls">${soulsHTML(run.souls)}</div>
        <div class="bf-hp" id="bfHp">${hpBarHTML(run.hp, stats.maxHP, 'fire-hp')}</div>
      </div>
    </div>
    <div class="grow"></div>
    <div class="bf-grid">
      ${tile('firelevel', 'levelup', tl('Level Up'))}${tile('fireinv', 'swords', tl('Inventory'))}${tile('firetravel', 'journey', tl('Journey'))}
      ${tile('settings', 'gear', LANG === 'de' ? 'Optionen' : tl('Settings'))}${tile('firequit', 'door', tl('Save & Quit'), 'quit')}${tile('fireexit', 'leave', tl('Leave'), 'exit')}
    </div>`;
}
function renderFire(anim) {
  const ov = $('#fireov'); if (!ov) return;
  const panel = ov.querySelector('.fire-panel');
  refreshStats();
  panel.className = 'fire-panel ' + (fireView === 'menu' ? 'hub' : 'big');
  panel.innerHTML = fireView === 'menu' ? hubHTML() : fireView === 'level' ? levelHTML() : fireView === 'travel' ? journeyHTML() : inventoryHTML();
  if (fireView !== 'menu') paintCritters(panel);
  if (anim) { panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap'); }
}
function fireGo(view) { fireView = view; Snd.select(); renderFire(true); }
function fireRest() {
  refreshStats();
  const from = run.hp, to = stats.maxHP, need = from < to;
  run.hp = to; run.vials = run.vialMax; saveRun(); Snd.rest(); buzz([20, 40, 20]);
  const gl = $('#fireov .bf-vid'); if (gl) { gl.classList.remove('flare'); void gl.offsetWidth; gl.classList.add('flare'); }
  const bar = $('#fireov .fire-hp .fill'), num = $('#fireov .fire-hp small');
  if (bar && need) {
    bar.style.transition = 'none'; bar.style.transform = `scaleX(${(from / to).toFixed(4)})`; void bar.offsetWidth;
    bar.style.transition = 'transform 1.2s cubic-bezier(.25,.6,.3,1)'; bar.style.transform = 'scaleX(1)';
    $('#fireov .fire-hp').classList.add('filling');
    const t0 = performance.now(); const tick = (now) => { const k = Math.min(1, (now - t0) / 1200), e = 1 - Math.pow(1 - k, 2.4); if (num) num.textContent = `${fmt(Math.round(from + (to - from) * e))} / ${fmt(to)}`; if (k < 1) requestAnimationFrame(tick); else { const h = $('#fireov .fire-hp'); if (h) h.classList.remove('filling'); } };
    requestAnimationFrame(tick);
  }
  const vi = $('#bfFlask b'); if (vi) { vi.textContent = run.vials; vi.parentNode.classList.remove('pulse'); void vi.offsetWidth; vi.parentNode.classList.add('pulse'); }
  toast(need ? tl('You rest by the fire. <b class="r">HP restored</b>, vials refilled.') : tl('You rest by the fire. Your vials are full.'));
}
// ---- the first time at a bonfire: a short walk through what the numbers mean
const COACH = [
  ['#bfLv', 'This is your <b>level</b>. Spend souls here at the bonfire to raise it. Every level makes you stronger.'],
  ['#bfSouls', 'These are your <b>souls</b>. Every foe you slay leaves some behind. If you die, you drop them: win that fight to take them back.'],
  ['#bfHp', 'Your <b>health</b>. Every hit takes some of it. When it runs out, you die.'],
  ['#bfFlask', 'Your <b>heal flasks</b>. Drink one before a fight to heal. Resting at a bonfire refills them and your health.'],
  ['.bf-grid', 'Everything else happens here: rest, level up, change your gear, look at your journey, or save and quit.'],
];
let coachI = -1;
function fireTutorial() {
  if (!fireFx.active || fireView !== 'menu' || unlocks.fireTut || !$('#bfLv')) return;
  unlocks.fireTut = true; saveUnlocks(); coachI = 0; coachShow();
}
function coachShow() {
  const ov = $('#fireov'); if (!ov) return;
  let co = ov.querySelector('.coach');
  if (!co) { co = document.createElement('div'); co.className = 'coach'; co.innerHTML = '<div class="co-hole"></div><div class="co-card"></div>'; co.addEventListener('click', (e) => { e.stopPropagation(); coachNext(); }); ov.appendChild(co); requestAnimationFrame(() => co.classList.add('on')); }
  const [sel, txt] = COACH[coachI], el = ov.querySelector(sel); if (!el) { coachNext(); return; }
  const ar = app.getBoundingClientRect(), r = el.getBoundingClientRect(), pad = 7;
  const x = r.left - ar.left - pad, y = r.top - ar.top - pad, w = r.width + pad * 2, h = r.height + pad * 2;
  Object.assign(co.querySelector('.co-hole').style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  const card = co.querySelector('.co-card'), below = y + h / 2 < ar.height * .55, cw = Math.min(300, ar.width - 32), cx = clamp(x + w / 2 - cw / 2, 16, ar.width - cw - 16);
  card.className = 'co-card ' + (below ? 'below' : 'above');
  Object.assign(card.style, { left: cx + 'px', width: cw + 'px', top: below ? (y + h + 16) + 'px' : '', bottom: below ? '' : (ar.height - y + 16) + 'px' });
  card.innerHTML = `<i class="co-arrow" style="left:${clamp(x + w / 2 - cx, 18, cw - 18)}px"></i><p>${tl(txt)}</p><small>${coachI + 1} / ${COACH.length} · ${tl('Tap to continue')}</small>`;
  card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
}
function coachNext() { Snd.select(); coachI++; if (coachI >= COACH.length) coachEnd(); else coachShow(); }
function coachEnd() { coachI = -1; const co = $('#fireov .coach'); if (co) co.remove(); }
// ---- level up
let lvlAdd = null;
function levelHTML() {
  const base = run.stats, add = lvlAdd, s = {}; for (const k of STAT_KEYS) s[k] = base[k] + add[k];
  const L0 = charLevel(base), n = STAT_KEYS.reduce((a, k) => a + add[k], 0);
  let cost = 0; for (let i = 0; i < n; i++) cost += levelCost(L0 + i);
  const next = levelCost(L0 + n), canAdd = run.souls - cost >= next;
  const W = WEAPONS[run.eq.weapon], ar0 = weaponAR(W.id, base).ar, ar1 = weaponAR(W.id, s).ar;
  const row = (k) => `<div class="lv-row"><span>${STAT_INFO[k].name}</span>
    <button class="lv-b" data-a="lvminus" data-k="${k}" ${add[k] ? '' : 'disabled'}>−</button><b class="${add[k] ? 'up' : ''}">${s[k]}</b><button class="lv-b" data-a="lvplus" data-k="${k}" ${canAdd && s[k] < STAT_CAP ? '' : 'disabled'}>+</button></div>`;
  const d = (a, b) => a === b ? `<b>${fmt(b)}</b>` : `<b class="up">${fmt(b)}</b>`;
  return `<div class="fp-head"><h2 class="riso">${tl('Level Up')}</h2>${infoBtn('lvinfo', 'sq small')}</div>
    <div class="lv-top"><div><span>${tl('Level')}</span>${d(L0, L0 + n)}</div><div><span>${tl('Souls')}</span><b>${fmt(run.souls - cost)}</b></div><div><span>${tl('Required')}</span><b class="${canAdd ? '' : 'r'}">${fmt(next)}</b></div></div>
    <div class="lv-list">${STAT_KEYS.map(row).join('')}</div>
    <div class="lv-der"><span>${tl('Hearts')} ${d(heartsFor(base.vig), heartsFor(s.vig))}</span><span>${tl('Slots')} ${d(slotsFor(base.mnd), slotsFor(s.mnd))}</span><span>${tl('Damage')} ${d(ar0, ar1)}</span></div>
    <div class="row"><button class="btn ghost" data-a="fireback">${tl('Back')}</button><button class="btn ${n ? '' : 'off'}" data-a="lvok">${tl('Confirm')}${n ? ` · ${fmt(cost)}` : ''}</button></div>`;
}
function statInfo() {
  openModal(`<div class="dialog info-sheet"><h2 class="riso">${tl('Attributes')}</h2>
    <ul class="ic-list">${STAT_KEYS.map((k) => `<li><b>${STAT_INFO[k].name}</b><span>${STAT_INFO[k].desc}</span></li>`).join('')}</ul>
    <p class="ic-note">${tl('Each level costs a little more than the last. Souls come from every foe you slay.')}</p>
    <button class="btn" data-a="close">${tl('Back')}</button></div>`, true);
}
function lvlConfirm() {
  const L0 = charLevel(run.stats), n = STAT_KEYS.reduce((a, k) => a + lvlAdd[k], 0); if (!n) return deny(tl('Raise an attribute first.'));
  let cost = 0; for (let i = 0; i < n; i++) cost += levelCost(L0 + i);
  if (cost > run.souls) return deny(tl('Not enough souls.'));
  const hp0 = heartsFor(run.stats.vig) * HEART;
  run.souls -= cost; for (const k of STAT_KEYS) run.stats[k] += lvlAdd[k];
  refreshStats(); run.hp = Math.min(stats.maxHP, run.hp + Math.max(0, stats.maxHP - hp0));
  lvlAdd = Object.fromEntries(STAT_KEYS.map((k) => [k, 0])); saveRun(); Snd.levelup(); buzz([20, 30, 40]);
  { const gl = $('#fireov .bf-vid'); if (gl) { gl.classList.remove('flare'); void gl.offsetWidth; gl.classList.add('flare'); } }
  toast(tl('You feel stronger. {0}', `<b>${tl('Level {0}', charLevel(run.stats))}</b>`)); renderFire();
}
// ---- inventory
let invTab = 'weapons';
function itemState(kind, key) {
  if (kind === 'weapon') { const own = run.inv.weapons.includes(key), on = run.eq.weapon === key; return { own, on, tag: on ? tl('Equipped') : '' }; }
  if (kind === 'shield') { const own = (run.inv.shields || []).includes(key), on = run.eq.shield === key; return { own, on, tag: on ? tl('Equipped') : '' }; }
  if (kind === 'spell') { const own = run.inv.spells.includes(key), on = run.eq.spells.includes(key); return { own, on, tag: on ? tl('Attuned') : '' }; }
  if (kind === 'tech') { const own = unlocks.techs.includes(key), on = own && unlocks.tech === key; return { own, on, tag: on ? tl('Equipped') : own ? '' : tl('Not found yet') }; }
  const own = unlocks[kind].includes(key), on = (kind === 'skins' ? settings.skin : settings.trail) === key; return { own, on, tag: on ? tl('Equipped') : own ? '' : tl('Not found yet') };
}
let itemName = (kind, key) => (kind === 'weapon' ? WEAPONS[key] : kind === 'shield' ? SHIELDS[key] : kind === 'spell' ? SPELLS[key] : kind === 'tech' ? TECHS[key] : kind === 'skins' ? SKINS[key] : TRAILS[key]).name;
let itemRar = (kind, key) => (kind === 'tech' ? 0 : (kind === 'weapon' ? WEAPONS[key] : kind === 'shield' ? SHIELDS[key] : kind === 'spell' ? SPELLS[key] : kind === 'skins' ? SKINS[key] : TRAILS[key]).r || 0);
function inventoryHTML() {
  const tabs = [['weapons', tl('Weapons')], ['shields', tl('Shields')], ['spells', tl('Spells')], ['techs', tl('Techniques')], ['skins', tl('Souls')]];
  const cell = (kind, key) => { const i = itemState(kind, key), r = itemRar(kind, key);
    return `<button class="st-item ${i.on ? 'on' : ''} ${i.own ? '' : 'locked'}" data-a="sitem" data-k="${kind}" data-i="${key}" style="--rc:${r ? RHEX[r] : 'var(--line)'}">${itemArt(kind, key, 52)}${kind === 'weapon' && i.own && weaponAR(key, run.stats).lacking.length ? '<i class="lackx" title="">✕</i>' : ''}<b>${i.own ? itemName(kind, key) : '???'}</b>${i.tag ? `<small>${i.tag}</small>` : ''}${r ? '<i class="rdot"></i>' : ''}</button>`; };
  let body = '', note = '';
  if (invTab === 'trails') invTab = 'weapons';
  if (invTab === 'weapons') body = run.inv.weapons.map((id) => cell('weapon', id)).join('');
  else if (invTab === 'shields') { body = (run.inv.shields || []).map((id) => cell('shield', id)).join(''); }
  else if (invTab === 'spells') { body = run.inv.spells.map((id) => cell('spell', id)).join(''); note = tl('{0} of {1} spell slots attuned', run.eq.spells.length, stats.slots); }
  else if (invTab === 'techs') body = Object.keys(TECHS).map((id) => cell('tech', id)).join('');
  else { const L = invTab === 'skins' ? SKINS : TRAILS; body = Object.keys(L).map((id) => cell(invTab, id)).join(''); note = tl('{0} of {1} found', unlocks[invTab].length, Object.keys(L).length); }
  return `<div class="fp-head"><h2 class="riso">${tl('Inventory')}</h2>${soulsHTML(run.souls)}</div>
    <div class="st-tabs">${tabs.map(([k, l]) => `<button class="${k === invTab ? 'on' : ''}" data-a="stab" data-k="${k}">${l}</button>`).join('')}</div>
    ${note ? `<p class="st-note">${note}</p>` : ''}
    <div class="st-grid ${invTab === 'techs' ? 'wide' : ''}">${body || `<p class="st-note">${tl('Nothing here yet.')}</p>`}</div>
    <div class="grow"></div><button class="btn ghost" data-a="fireback">${tl('Back')}</button>`;
}
function storageItem(kind, key) {
  const i = itemState(kind, key), r = itemRar(kind, key);
  const acts = [{ label: tl('Close'), cls: 'ghost', fn: closeModal }];
  if (i.own) {
    if (kind === 'weapon') acts.push({ label: i.on ? tl('Equipped') : tl('Equip'), cls: i.on ? 'ghost off' : '', off: i.on, why: tl('Already in your hand.'), fn: () => { setEquipped(kind, key, true); closeModal(); renderFire(); } });
    else { const full = kind === 'spell' && !i.on && run.eq.spells.length >= stats.slots;
      acts.push({ label: i.on ? (kind === 'spell' ? tl('Forget') : tl('Unequip')) : (kind === 'spell' ? tl('Attune') : tl('Equip')), cls: i.on ? 'ghost' : '', off: full, why: tl('All {0} spell slots are full. Raise Mind for more, or forget a spell first.', stats.slots), fn: () => { setEquipped(kind, key, !i.on); closeModal(); renderFire(); } }); }
  }
  sheetActs = acts;
  openModal(`<div class="dialog st-sheet" style="--rc:${r ? RHEX[r] : 'var(--line)'}">${itemCard(kind, key, { unknown: !i.own, tag: i.tag, on: i.on })}
    <div class="row">${acts.map((a, n) => `<button class="btn ${a.cls || ''} ${a.off ? 'off' : ''}" data-a="sheet" data-i="${n}">${a.label}</button>`).join('')}</div></div>`, true);
}
function setEquipped(kind, key, on) {
  if (kind === 'weapon') { if (run.inv.weapons.includes(key)) run.eq.weapon = key; }
  else if (kind === 'shield') run.eq.shield = on ? key : null;
  else if (kind === 'spell') { const l = run.eq.spells; if (on) { if (l.length >= stats.slots) return deny(tl('All spell slots are full.')); if (!l.includes(key)) l.push(key); } else run.eq.spells = l.filter((x) => x !== key); }
  else if (kind === 'tech') { unlocks.tech = on ? key : null; saveUnlocks(); }
  else if (kind === 'skins') settings.skin = on ? key : 'classic';
  else if (kind === 'trails') settings.trail = on ? key : 'none';
  if (kind === 'skins' || kind === 'trails') saveSettings();
  if (run) { refreshStats(); saveRun(); }
  Snd.select(); toast(on ? (kind === 'spell' ? tl('Attuned') : tl('Equipped')) : (kind === 'spell' ? tl('Forgotten') : tl('Unequipped')));
}
// ---- journey: every chapter of Kenem; travel to the first bonfire of any you have reached
function journeyHTML() {
  const top = Math.min(run.top || 1, FINAL_WORLD), cl = run.cleared || [];
  const cards = WORLDS.map((W, i) => { const n = i + 1, here = run.world === n;
    if (n > top) return `<div class="ch-card locked"><span class="ch-img"></span><span class="ch-txt"><small>${tl('CHAPTER {0}', n)}</small><b>???</b></span></div>`;
    return `<button class="ch-card ${here ? 'here' : ''}" data-a="${here ? 'none' : 'travelto'}" data-k="${n}" style="--c:${W.tint}"><span class="ch-img" style="background-image:url(art/bg/${String(n).padStart(2, '0')}.webp)"></span>
      <span class="ch-txt"><small>${tl('CHAPTER {0}', n)}${here ? ' · ' + tl('YOU ARE HERE') : cl.includes(n) ? ' · ' + tl('CLEARED') : ''}</small><b>${W.name}</b></span></button>`; }).join('');
  return `<div class="fp-head"><h2 class="riso">${tl('Journey')}</h2><small class="dim">${tl('{0} of {1}', top, FINAL_WORLD)}${journeyTag(run.journey)}</small></div>
    <p class="st-note">${top > 1 ? tl('Touch a chapter you have reached to travel there.') : tl('The road ahead is still dark. Slay this chapter’s king to go on.')}</p>
    <div class="ch-grid">${cards}</div><div class="grow"></div><button class="btn ghost" data-a="fireback">${tl('Back')}</button>`;
}
function askTravel(n) {
  confirmBox(tl('Travel to Chapter {0}?', n), tl('You will start at the beginning of {0}. Its foes wait again.', `<b>${WORLDS[n - 1].name}</b>`) + (run.blood ? ` <b class="r">${tl('The souls you dropped will be lost.')}</b>` : ''), tl('Travel'), () => {
    closeFire(true); run.blood = null; enterChapter(n); refreshStats(); run.hp = stats.maxHP; run.vials = run.vialMax; saveRun(); Snd.kindle(); showMap();
  });
}
// embers drifting up across the darkened screen
function spark(burst) {
  const fromFire = burst || Math.random() < .55;
  return { x: fromFire ? fireFx.x + rand(-14, 14) : rand(0, view.w), y: fromFire ? fireFx.y + rand(-6, 6) : view.h + 10, vx: rand(-14, 14) * (burst ? 3 : 1), vy: -rand(28, 80) * (burst ? 1.6 : 1), t: 0, life: rand(1.6, 4.2), sz: rand(.8, 2.4), wob: rand(0, TAU) };
}
function fireFrame(dt) {
  const cv = fireFx.cv; if (!cv || !fireFx.active) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  if (cv.width !== Math.round(view.w * dpr)) { cv.width = Math.round(view.w * dpr); cv.height = Math.round(view.h * dpr); }
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, view.w, view.h);
  fireFx.boost = Math.max(1, fireFx.boost - dt * .8);
  if (fireFx.parts.length < 70 && Math.random() < .4 * fireFx.boost) fireFx.parts.push(spark(false));
  c.globalCompositeOperation = 'lighter';
  for (let i = fireFx.parts.length - 1; i >= 0; i--) {
    const p = fireFx.parts[i]; p.t += dt; p.x += (p.vx + Math.sin(p.t * 3 + p.wob) * 12) * dt; p.y += p.vy * dt; p.vx *= 1 - dt;
    if (p.t > p.life || p.y < -10) { fireFx.parts.splice(i, 1); continue; }
    const a = Math.min(1, p.t * 3) * (1 - p.t / p.life), fl = .6 + .4 * Math.sin(p.t * 20 + p.wob);
    c.fillStyle = `rgba(255,${Math.round(120 + 90 * fl)},50,${(a * .9).toFixed(3)})`; c.beginPath(); c.arc(p.x, p.y, p.sz, 0, TAU); c.fill();
    c.fillStyle = `rgba(255,140,40,${(a * .18).toFixed(3)})`; c.beginPath(); c.arc(p.x, p.y, p.sz * 3.2, 0, TAU); c.fill();
  }
  c.globalCompositeOperation = 'source-over';
}

// =====================================================================
// the merchant
// =====================================================================
function merchantStock() {
  const key = run.world + ':' + (run.journey || 1);
  if (!run.merch || run.merch.key !== key) run.merch = { key, items: makeStock(run.world, run.journey || 1) };
  return run.merch.items;
}
function showMerchant() {
  leaveArena(); R = null; run.screen = 'merchant';
  const M = merchantOf(run.world), items = merchantStock();
  saveRun(); Snd.setMusic('fire');
  const rows = items.map((it, i) => { const nm = it.kind === 'vial' ? tl('Vial Shard') : it.kind === 'weapon' ? WEAPONS[it.id].name : SPELLS[it.id].name, r = it.kind === 'vial' ? 0 : (it.kind === 'weapon' ? WEAPONS[it.id] : SPELLS[it.id]).r;
    const sub = it.kind === 'vial' ? tl('+1 Heart Vial') : it.kind === 'weapon' ? WCLASS[WEAPONS[it.id].cls].name : SCHOOL[SPELLS[it.id].school].name;
    return `<button class="mr-item ${it.sold ? 'sold' : ''}" data-a="mitem" data-i="${i}" style="--rc:${r ? RHEX[r] : 'var(--line)'}">${itemArt(it.kind, it.id, 44)}<span><b>${nm}</b><small>${r ? `<i style="color:${RHEX[r]}">${RAR[r]}</i> · ` : ''}${sub}</small></span><em>${it.sold ? tl('Sold') : soulsHTML(it.price)}</em></button>`; }).join('');
  show(`<div class="screen merchant-scr">
    ${topbar()}
    <div class="mr-head"><img class="mr-portrait" src="art/merchant.webp" alt=""><div><small>${tl('MERCHANT {0} OF {1}', run.world, FINAL_WORLD)}</small><h2 class="riso">${M.name}</h2><p>&ldquo;${M.line}&rdquo;</p></div></div>
    <div class="mr-list">${rows || `<p class="st-note">${tl('Sold out.')}</p>`}</div>
    <div class="grow"></div>
    <button class="btn ghost" data-a="leavemerch">${tl('Leave')}</button>
  </div>`);
  paintCritters();
}
function merchItem(i) {
  const it = merchantStock()[i]; if (!it || it.sold) return;
  const poor = run.souls < it.price, r = it.kind === 'vial' ? 0 : (it.kind === 'weapon' ? WEAPONS[it.id] : SPELLS[it.id]).r;
  sheetActs = [{ fn: closeModal }, { off: poor, why: tl('Not enough souls.'), fn: () => buyItem(i) }];
  openModal(`<div class="dialog st-sheet" style="--rc:${r ? RHEX[r] : 'var(--line)'}">${itemCard(it.kind, it.id)}
    <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">${tl('Close')}</button><button class="btn ${poor ? 'off' : ''}" data-a="sheet" data-i="1">${tl('Buy')} · ${fmt(it.price)}</button></div></div>`, true);
}
function buyItem(i) {
  const it = merchantStock()[i]; if (!it || it.sold) return;
  if (run.souls < it.price) return deny(tl('Not enough souls.'));
  run.souls -= it.price; it.sold = true;
  if (it.kind === 'vial') { run.vialMax = Math.min(VIAL_MAX, run.vialMax + 1); run.vials = Math.min(run.vialMax, run.vials + 1); }
  else giveItem(it.kind, it.id);
  closeModal(); Snd.buy(); buzz(15); saveRun(); showMerchant();
  toast(it.kind === 'vial' ? tl('One more Heart Vial.') : tl('Bought. Equip it at a bonfire.'));
}

// =====================================================================
// boss rush: every king, back to back, with your last character
// =====================================================================
function rushIntro() {
  const li = lastSlot(); if (li == null) return deny(tl('The Boss Rush needs a character. Begin a game first.'));
  sheetActs = [{ fn: closeModal }, { fn: () => { closeModal(); rushStart(); } }];
  openModal(`<div class="dialog danger"><h2 class="riso">${tl('Boss Rush')}</h2>
    <p>${tl('All {0} kings, one after another, with your character as it is. Your hearts fill again after every king.', FINAL_WORLD)}</p>
    <p>${unlocks.rushDone ? tl('You have already won the {0}.', `<b style="color:${RHEX[6]}">${WEAPONS.abyss.name}</b>`) : tl('Clear it to win the mythic {0}.', `<b style="color:${RHEX[6]}">${WEAPONS.abyss.name}</b>`)}</p>
    <p class="dim">${tl('No souls are won or lost in the rush.')}</p>
    <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">${tl('Back')}</button><button class="btn" data-a="sheet" data-i="1">${tl('Begin')}</button></div></div>`, true);
}
function rushStart() {
  const li = lastSlot(); if (li == null) return showTitle();
  run = JSON.parse(JSON.stringify(loadSlot(li)));
  Object.assign(run, { rush: true, rushIdx: 0, slot: li }); refreshStats(); run.hp = stats.maxHP; run.vials = run.vialMax;
  rushNext();
}
function rushCfg() {
  const w = run.rushIdx + 1, W = WORLDS[w - 1]; run.world = w;
  return Object.assign({ mode: 'boss', boss: W.final, k: 5, hp: Math.round(bossHP(w, 5, 1) * .85 / 5) * 5, d: levelD(w, 5, 1), dmg: bossDamage(w, 5, 1), debuff: null, node: null }, fightExtras(w, 5, 1));
}
function rushNext() {
  const w = run.rushIdx + 1, b = BOSSES[WORLDS[w - 1].final];
  leaveArena(); Snd.setMusic('menu'); G.bgTint = hexRGB(WORLDS[w - 1].tint); refreshStats();
  show(`<div class="screen">
    <div class="topbar"><div class="tb-l"><span class="lv">${tl('LV {0}', stats.level)}</span>${hpBarHTML(run.hp, stats.maxHP, 'mini')}</div><div class="tb-mid">${tl('BOSS RUSH')}<small>${tl('King {0} of {1}', w, FINAL_WORLD)}</small></div><div class="money"></div></div>
    <div class="rush-next"><canvas data-boss="${WORLDS[w - 1].final}"></canvas><small>${tl('CHAPTER {0}', w)}</small><h2 class="riso">${b.name}</h2><p class="dim">${tl('Once {0}.', KINGS[b.king].was)}</p><p>${KINGS[b.king].story}</p></div>
    <div class="rush-prog">${WORLDS.map((_, i) => `<i class="${i < run.rushIdx ? 'done' : i === run.rushIdx ? 'now' : ''}"></i>`).join('')}</div>
    <div class="grow"></div>
    <div class="row"><button class="btn ghost" data-a="rushquit">${tl('Give up')}</button><button class="btn" data-a="rushfight">${tl('Fight')}</button></div>
  </div>`);
  paintCritters();
}
function rushWon() {
  run.st.bosses++; run.rushIdx++;
  if (run.rushIdx >= FINAL_WORLD) {
    if (!unlocks.weapons.includes('abyss')) unlocks.weapons.push('abyss');
    unlocks.rushDone = true; saveUnlocks();
    const sv = loadSlot(run.slot); if (sv && !sv.inv.weapons.includes('abyss')) { sv.inv.weapons.push('abyss'); store.set(slotKey(run.slot), sv); }
    leaveArena(); Snd.setMusic('menu'); G.bgTint = hexRGB('#c8303c'); Snd.win();
    show(`<div class="screen">
      <div class="end-h riso">${tl('Boss Rush cleared')}</div><div class="end-sub">${tl('All {0} kings, back to back.', FINAL_WORLD)}</div>
      <div class="rush-reward">${itemArt('weapon', 'abyss', 120)}<small style="color:${RHEX[6]}">${tl('MYTHIC WEAPON')}</small><h2 class="riso">${WEAPONS.abyss.name}</h2><p>${WEAPONS.abyss.lore}</p><p class="dim">${tl('It waits in your inventory. Equip it at a bonfire.')}</p></div>
      <div class="grow"></div>
      <button class="btn ghost" data-a="title">${tl('Main menu')}</button>
    </div>`);
    paintCritters(); run = null; return;
  }
  refreshStats(); heal(Math.round(stats.maxHP * .3));
  rushNext();
}

// =====================================================================
// chapter clear, end screens
// =====================================================================
function chapterChoice() {
  showMap();
  const W = WORLDS[run.world - 1];
  sheetActs = [{ fn: () => { closeModal(); saveRun(); showTitle(); } }, { fn: () => { closeModal(); toast(`${tl('Chapter {0}', run.world)}: <b>${W.name}</b>`); } }];
  openModal(`<div class="dialog"><h2 class="riso">${tl('The road goes on')}</h2>
    <p>${tl('Ahead lies {0}.', `<b>${tl('Chapter {0}', run.world)}: ${W.name}</b>`)}</p>
    <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">${tl('Main menu')}</button><button class="btn" data-a="sheet" data-i="1">${tl('Continue')}</button></div></div>`, true);
}
// New Game+ the Dark Souls way: once the ending is over the journey turns at once. You keep your level, souls, every
// item, upgrade and material; the road, its bonfires and its people start again, and the foes are stronger (ngW).
function journeyNext() {
  if (!run || run.rush || !run.won) return;
  run.journey = (run.journey || 1) + 1; run.won = false; run.top = 1; run.cleared = []; run.blood = null; run.talked = []; run.best = {};
  enterChapter(1); refreshStats(); run.hp = stats.maxHP; run.vials = run.vialMax; run.screen = 'map'; saveRun();
}
function showEnd(won) {
  leaveArena(); Snd.setMusic('menu'); G.bgTint = won ? hexRGB('#d9ab4c') : hexRGB('#8a1a1a');
  const st = run.st, j0 = run.journey || 1;
  let head, sub, btns;
  if (run.rush) { head = tl('SILENCED'); sub = tl('Boss Rush · died at king {0} of {1}', run.rushIdx + 1, FINAL_WORLD); btns = `<button class="btn big" data-a="rush">${tl('Try again')}</button><button class="btn ghost" data-a="title">${tl('Main menu')}</button>`; }
  else { journeyNext(); const j = run.journey || j0 + 1; head = tl('The water is yours'); sub = tl('Journey {0} complete', j0); btns = `<button class="btn big" data-a="journeygo">${tl('Begin Journey {0}', j)}</button>`; }
  show(`<div class="screen">
    <div class="end-h riso">${head}</div>
    <div class="end-sub">${sub}</div>
    ${won ? `<p class="st-note" style="text-align:center">${tl('Your journey begins again. You keep your level, your souls and everything you carry; the foes are stronger and leave more souls. The Boss Rush and the Path of the Mighty are open on the main menu.')}</p>` : ''}
    <div class="panel" style="padding:14px"><div class="stats">
      <div>${run.rush ? tl('KINGS') : tl('LEVEL')}<b>${run.rush ? run.rushIdx : stats.level}</b></div><div>${tl('FOES FELLED')}<b>${st.bosses}</b></div>
      <div>${tl('GRAZES')}<b>${fmt(st.grazes)}</b></div><div>${tl('LASERS DODGED')}<b>${st.lasers}</b></div>
      <div>${tl('HITS TAKEN')}<b>${st.hits}</b></div><div>${tl('DEATHS')}<b>${st.deaths || 0}</b></div>
    </div></div>
    <div class="grow"></div>
    ${btns}
  </div>`);
}

// =====================================================================
// modals
// =====================================================================
let sheetActs = [];
function closeModal() { modal.classList.remove('on'); modal.innerHTML = ''; sheetActs = []; }
function openModal(html, center) { modal.innerHTML = `<div class="modal-bg ${center ? 'center' : ''}">${html}</div>`; modal.classList.add('on'); paintCritters(modal); }
function confirmBox(title, text, yes, fn) {
  sheetActs = [{ fn: closeModal }, { fn: () => { closeModal(); fn(); } }];
  openModal(`<div class="dialog"><h2 class="riso">${title}</h2><p>${text}</p>
    <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">${tl('Cancel')}</button><button class="btn" data-a="sheet" data-i="1">${yes}</button></div></div>`, true);
}
function openHow() {
  const row = (ic, col, h, txt) => `<div><i style="--c:${col}">${svg(ic, 2)}</i><span><b>${h}</b> ${txt}</span></div>`;
  openModal(`<div class="dialog"><h2 class="riso">${tl('How to play')}</h2><div class="how">
    ${row('thumb', 'var(--text)', tl('Move.'), tl('Put your thumb in the square under the arena. Your heart copies it. Let go to pause.'))}
    ${row('heart', 'var(--blood)', tl('Dodge.'), tl('Every hit costs HP. Drink a Heart Vial or rest at a bonfire to heal.'))}
    ${row('sword', 'var(--gold)', tl('Strike.'), tl('Touch your weapon when it appears. Spells appear as sigils: touch one to cast it.'))}
    ${row('fireico', 'var(--ember)', tl('Bonfires.'), tl('Rest, level up with souls and change your gear. If you die, you rise at the last one you lit.'))}
    ${row('soul', 'var(--text)', tl('Souls.'), tl('Won from every foe. Dying drops them; win that fight to take them back.'))}
    ${row('bag', 'var(--gold)', tl('Merchants.'), tl('One in every chapter sells spells, weapons and vial shards.'))}
  </div><button class="btn" data-a="close">${tl('Understood')}</button></div>`, true);
}
function openSettings() {
  const vol = (k, label) => { const v = Math.round(volOf(k) * 100); return `<div class="set-row set-vol"><div>${label}</div><label class="vol"><input type="range" min="0" max="100" step="5" value="${v}" data-vol="${k}" aria-label="${label}" style="--v:${v}%"><b>${v}%</b></label></div>`; };
  const sw = (k, label, sub) => `<div class="set-row"><div>${label}${sub ? `<small>${sub}</small>` : ''}</div><button class="sw ${settings[k] ? 'on' : ''}" data-a="tog" data-k="${k}" aria-label="${label}"></button></div>`;
  openModal(`<div class="dialog"><h2 class="riso" data-a="devtap">${tl('Settings')}</h2><div class="set">
    ${sw('music', tl('Music'))}${vol('musVol', tl('Music volume'))}${sw('sound', tl('Sound effects'))}${vol('sfxVol', tl('Sound effects volume'))}${sw('haptics', tl('Vibration'), tl('Not every phone supports it'))}${sw('shake', tl('Screen shake'))}
    <div class="set-row"><div>${tl('Language')}</div><div class="seg"><button class="${LANG === 'en' ? 'on' : ''}" data-a="lang" data-k="en">English</button><button class="${LANG === 'de' ? 'on' : ''}" data-a="lang" data-k="de">Deutsch</button></div></div>
  </div>
  <button class="btn ghost" data-a="how">${tl('How to play')}</button>
  <div class="set-test">${devShownNow() ? `<small>${tl('TEST TOOLS')}</small>` : ''}<div class="row">${devShownNow() ? `<button class="btn ghost small ${settings.dev ? 'devon' : ''}" data-a="devmode">${tl('Dev mode')}: ${settings.dev ? tl('On') : tl('Off')}</button>` : ''}<button class="btn ghost small" data-a="resetall">${tl('Reset progress')}</button></div></div>
  <button class="btn" data-a="close">${tl('Done')}</button></div>`, true);
}
// v39: the volume sliders take effect while you drag them
document.addEventListener('input', (e) => {
  const el = e.target; if (!el || !el.dataset || !el.dataset.vol) return;
  const k = el.dataset.vol, v = clamp(+el.value || 0, 0, 100); settings[k] = v / 100; saveSettings();
  el.style.setProperty('--v', v + '%'); const b = el.parentNode.querySelector('b'); if (b) b.textContent = v + '%';
  Snd.init(); Snd.sync(); if (k === 'sfxVol') { clearTimeout(el._t); el._t = setTimeout(() => Snd.select(), 120); }
});
function setLang(k) {
  if (k === LANG) return;
  settings.lang = k; saveSettings();
  if (run && !run.rush && !G.showArena) saveRun();
  location.reload();
}
function unlockAll() {
  unlocks.techs = Object.keys(TECHS); unlocks.skins = Object.keys(SKINS); unlocks.trails = Object.keys(TRAILS);
  unlocks.weapons = ['abyss']; unlocks.rush = true; unlocks.intro = true; saveUnlocks();
  const li = run && !run.rush ? run.slot : lastSlot(), sv = run && !run.rush ? run : li != null ? loadSlot(li) : null;
  if (sv && sv.inv) { sv.inv.weapons = Object.keys(WEAPONS); sv.inv.spells = Object.keys(SPELLS); sv.inv.shields = Object.keys(SHIELDS); sv.souls += 200000; sv.top = FINAL_WORLD; if (sv === run) saveRun(); else store.set(slotKey(li), sv); }
  closeModal(); Snd.jackpot(); toast(tl('Unlocked: every chapter, technique, heart, hit effect and the Boss Rush. Your character got every item and 200,000 souls.'));
  if (!run && !G.showArena) showTitle(); else if (run && mapView.active) showMap();
}
function resetAll() {
  confirmBox(tl('Reset progress?'), tl('This deletes every character, unlock and best result. Settings are kept. It <b class="r">cannot be undone</b>.'), tl('Reset'), () => {
    for (let i = 0; i < SLOTS; i++) store.del(slotKey(i));
    ['run', 'lastSlot', 'unlocks', 'best', 'cleared', 'hints', 'howSeen'].forEach((k) => store.del(k)); location.reload();
  });
}
// dev mode: endless souls, every chapter one tap away, every foe open
function devSouls() { if (settings.dev && run && !run.rush) run.souls = Math.max(run.souls || 0, 999999999); }
// v76: dev mode is back (hidden: tap the Settings title five times). The map menu then fights any foe of any chapter.
function devChapters() {
  openModal(`<div class="dialog"><h2 class="riso">${tl('Dev mode')}</h2><p class="st-note">${tl('Pick a chapter, then the foe you want to fight.')}</p>
    <div class="dev-ch">${WORLDS.map((W, i) => `<button class="btn ghost small ${run.world === i + 1 ? 'on' : ''}" data-a="devch" data-k="${i + 1}">${i + 1}. ${W.name}</button>`).join('')}</div>
    <button class="btn" data-a="close">${tl('Back')}</button></div>`, true);
}
function devFoes(w) {
  const go = () => {
    const nodes = run.map.nodes.filter((n) => (n.type === 'level' && n.boss && BOSSES[n.boss]) || n.type === 'secret').sort((a, b) => (a.k - b.k) || (a.id - b.id));
    const kind = (n) => n.type === 'secret' ? tl('Horror') : n.k === 5 ? tl('King') : n.k === 4 ? tl('Commander') : n.champ ? tl('Champion') : '';
    const name = (n) => n.type === 'secret' ? (BOSSES[WORLDS[w - 1].secret] || {}).name || '???' : BOSSES[n.boss].name;
    openModal(`<div class="dialog"><h2 class="riso">${w}. ${WORLDS[w - 1].name}</h2><p class="st-note">${tl('Fight any foe.')}</p>
      <div class="dev-ch">${nodes.map((n) => `<button class="btn ghost small" data-a="devfoe" data-k="${n.id}">${name(n)}${kind(n) ? ` <small>· ${kind(n)}</small>` : ''}</button>`).join('')}${nodes.some((n) => n.type === 'secret') || !BOSSES[WORLDS[w - 1].secret] ? '' : `<button class="btn ghost small" data-a="devhorror">${BOSSES[WORLDS[w - 1].secret].name} <small>· ${tl('Horror')}</small></button>`}</div>
      <div class="row"><button class="btn ghost" data-a="devchs">${tl('Chapters')}</button><button class="btn" data-a="close">${tl('Back')}</button></div></div>`, true);
  };
  if (run.world !== w) { closeModal(); run.blood = null; enterChapter(w); refreshStats(); run.hp = stats.maxHP; devSouls(); saveRun(); Snd.kindle(); showMap(); setTimeout(go, 60); } else go();
}
function openRunMenu() {
  sheetActs = [{ fn: () => { closeModal(); openSettings(); } }, { fn: () => { closeModal(); saveRun(); showTitle(); } }, { fn: closeModal }, { fn: () => { closeModal(); devChapters(); } }];
  openModal(`<div class="dialog"><h2 class="riso">${tl('Menu')}</h2>
    ${settings.dev && !run.rush && !run.mighty ? `<button class="btn ghost devon" data-a="sheet" data-i="3">${tl('Dev mode')}: ${tl('Fight any foe')}</button>` : ''}
    <button class="btn ghost" data-a="sheet" data-i="0">${tl('Settings')}</button>
    <button class="btn ghost" data-a="sheet" data-i="1">${tl('Save and return to the main menu')}</button>
    <button class="btn" data-a="sheet" data-i="2">${tl('Back')}</button></div>`, true);
}
// in a fight the pause bar offers Flee: back to the last bonfire. In the Boss Rush it ends the rush.
function confirmAbandon() {
  if (run && run.rush) return confirmBox(tl('Leave the Boss Rush?'), tl('The rush ends here. Your character is not affected.'), tl('Leave'), () => { run = null; R = null; showTitle(); });
  if (G.showArena && R && R.mode === 'boss') return confirmBox(tl('Flee the fight?'), tl('You run back to the last bonfire you lit. The foe will be waiting.'), tl('Flee'), () => { refreshStats(); run.at = run.lastFire || 0; run.pos = null; respawnFoes(); saveRun(); R = null; showMap(); });
}
function confirmDelete(i) {
  const s = loadSlot(i); if (!s) return;
  confirmBox(tl('Delete this character?'), tl('{0}, level {1}, will be <b class="r">gone for good</b>.', (CLASSES[s.cls] || CLASSES.knight).name, charLevel(s.stats)), tl('Delete'), () => {
    store.del(slotKey(i)); if (store.get('lastSlot', null) === i) store.del('lastSlot'); showSlots();
  });
}

// =====================================================================
// action dispatch
// =====================================================================
const A = {
  continue: () => { const li = lastSlot(); if (li != null) loadRun(li); },
  slots: showSlots,
  slotnew: (el) => { clsPick = 'knight'; showClasses(+el.dataset.k); },
  slotload: (el) => loadRun(+el.dataset.k),
  slotdel: (el) => confirmDelete(+el.dataset.k),
  clspick: (el) => { clsPick = el.dataset.k; Snd.select(); showClasses(); },
  clsgear: (el) => { sheetActs = [{ fn: closeModal }]; openModal(`<div class="dialog st-sheet">${itemCard(el.dataset.k, el.dataset.i)}<button class="btn" data-a="close">${tl('Close')}</button></div>`, true); },
  clsgo: () => { if (loadSlot(newSlot)) return deny(tl('This slot is taken.')); Snd.kindle(); newRun(newSlot, clsPick); if (newSlot === MIGHTY_SLOT) mightyBegin(); },
  journeygo: () => { if (!run) return showTitle(); journeyNext(); Snd.kindle(); showMap(); },
  rush: () => { run = null; showTitle(); rushIntro(); },
  rushfight: () => prepFight(rushCfg()),
  rushdrink: () => drinkVial(rushNext),
  rushquit: () => confirmAbandon(),
  title: () => { if (run && run.rush) run = null; showTitle(); },
  lore: () => showPages(LORE_INTRO, null, tl('Close')),
  how: openHow, settings: openSettings, close: closeModal, runmenu: openRunMenu,
  lang: (el) => setLang(el.dataset.k),
  resetall: resetAll,
  devtap: () => { const t = Date.now(); A._dt = (A._dt || []).filter((x) => t - x < 2500).concat(t); if (A._dt.length < 5 || settings.devShown) return; settings.devShown = true; saveSettings(); A._dt = []; Snd.select(); closeModal(); openSettings(); toast(tl('Test tools are shown in Settings.')); },
  devmode: () => { if (settings.dev) { settings.dev = false; saveSettings(); closeModal(); toast(tl('Dev mode is off.')); return; }
    confirmBox(tl('Turn on dev mode?'), tl('For testing: every chapter, item and the Boss Rush, endless souls, and any foe of any chapter at any time (map menu, top right). Steam achievements and the Mighty board are off while it is on.'), tl('Turn on'), () => { settings.dev = true; saveSettings(); unlockAll(); devSouls(); if (run) saveRun(); toast(tl('Dev mode is on: open the map menu to fight any foe.')); }); },
  devchs: () => devChapters(),
  devhorror: () => { if (!run) return; const w = run.world, j = run.journey || 1; closeModal(); refreshStats(); run.hp = stats.maxHP; devSouls(); saveRun();
    prepFight(Object.assign({ mode: 'boss', boss: WORLDS[w - 1].secret, secret: true, k: 5, hp: Math.round(bossHP(w, 5, j) * 1.15 / 5) * 5, d: levelD(w, 5, j) + .3, dmg: bossDamage(w, 5, j, true), debuff: null, node: run.at }, fightExtras(w, 5, j), { side: true })); },
  devch: (el) => { const n = +el.dataset.k; if (!run || !n) return; devFoes(n); },
  devfoe: (el) => { const n = run && run.map.nodes[+el.dataset.k]; if (!n) return; closeModal(); refreshStats(); run.hp = stats.maxHP; devSouls(); saveRun(); enterNode(n); },
  stab: (el) => { invTab = el.dataset.k; renderFire(); }, sitem: (el) => storageItem(el.dataset.k, el.dataset.i),
  enter: enterSelected,
  talk: (el) => talkTo(+el.dataset.k),
  npcfar: () => deny(tl('Walk the road until you stand beside them.')),
  drink: () => drinkVial(() => { if (mapView.active) refreshMapBits(); }),
  introgo: () => { closeModal(); if (G.phase !== 'intro' || !R) return; regrab(); R.main.gap = Math.max(R.main.gap, 1.1); if (R.side) R.side.gap = Math.max(R.side.gap, 3); beginPlay(false); if (R.boss.def.king != null || R.boss.def.secret) Snd.fx('roar', .6); },
  prepgo: () => { const cfg = prepCfg; prepCfg = null; closeModal(); saveRun(); startLevel(cfg); },
  prepback: () => { prepCfg = null; closeModal(); },
  prepdrink: () => drinkVial(renderPrep),
  prepinfo: prepInfo, prepinfoback: renderPrep,
  dropinfo: () => { const C = G.cash; if (!C || !C.drop) return; openModal(`<div class="dialog st-sheet">${itemCard(C.drop[0], C.drop[1])}<p class="ic-foot">${tl('Added to your inventory. Equip it at a bonfire.')}</p><button class="btn" data-a="close">${tl('Close')}</button></div>`, true); },
  locked: (el) => deny(el.dataset.k === 'done' ? tl('You have already been here.') : tl('You cannot reach this spot yet. Follow the glowing path.')),
  sheet: (el) => { const a = sheetActs[+el.dataset.i]; if (!a) return; if (a.off) { deny(a.why || tl('Not possible right now.')); return; } a.fn(); },
  collect: () => { Snd.select(); const C = G.cash; if (C && C.journeyDone) showPages(LORE_ENDING, () => showEnd(true), tl('Drink')); else if (C && C.worldDone) chapterChoice(); else showMap(); },
  tomap: () => showMap(),
  rise: () => { if (!run || !scr.querySelector('.death-scr')) return; Snd.kindle(); showMap(); },
  firerest: fireRest,
  firelevel: () => { lvlAdd = Object.fromEntries(STAT_KEYS.map((k) => [k, 0])); fireGo('level'); },
  fireinv: () => fireGo('inv'),
  firetravel: () => fireGo('travel'),
  firequit: () => { saveRun(); Snd.select(); closeFire(true); showTitle(); },
  travelto: (el) => askTravel(+el.dataset.k),
  fireback: () => fireGo('menu'),
  fireexit: () => { closeFire(); renderNodePanel(); refreshMapBits(); },
  lvplus: (el) => { const k = el.dataset.k; lvlAdd[k]++; Snd.tick(); renderFire(); },
  lvminus: (el) => { const k = el.dataset.k; if (lvlAdd[k] > 0) lvlAdd[k]--; Snd.tick(); renderFire(); },
  lvok: lvlConfirm, lvinfo: statInfo,
  mitem: (el) => merchItem(+el.dataset.i),
  leavemerch: () => { run.screen = 'map'; saveRun(); showMap(); },
  tog: (el) => { const k = el.dataset.k; settings[k] = !settings[k]; saveSettings(); el.classList.toggle('on', settings[k]); Snd.init(); Snd.sync(); if (k === 'haptics' && settings.haptics) buzz(30); },
  abandon: () => confirmAbandon(),
  casplay: () => casinoPlay(),
  casleave: () => { if (casBusy) return; run.casino = null; saveRun(); showMap(); },
  roubet: (el) => { if (casBusy) return; rouBet.type = el.dataset.k; showCasino(); },
  rounum: (el) => { if (casBusy) return; rouBet.n = +el.dataset.k; showCasino(); },
  bjhit: () => bjHit(), bjstand: () => bjStand(),
  none: () => {},
};
app.addEventListener('click', (e) => {
  if (e.target.classList && e.target.classList.contains('modal-bg')) { if (!modal.querySelector('.story,.prep,.reveal,.intro')) closeModal(); return; }
  const el = e.target.closest('[data-a]'); if (!el || !app.contains(el) || el.disabled) return;
  Snd.init();
  const a = el.dataset.a;
  if (!['none', 'locked', 'zoomin', 'zoomout', 'lvplus', 'lvminus'].includes(a)) Snd.click();
  if (A[a]) A[a](el);
});

// =====================================================================
// boot
// =====================================================================
if (typeof applyLangData === 'function') applyLangData();
document.documentElement.lang = LANG;
window.addEventListener('resize', () => { resize(); if (mapView.active) { mapView.w = 0; layoutMap(); mapView.z = mapZoom0(); const n = run.map.nodes[standAt()]; focusMap(n.px, n.py); } if (fireFx.active) { const P = fireScreenPos(); fireFx.x = P.x; fireFx.y = P.y; const gl = $('#fireov .bf-glow'); if (gl) { gl.style.left = P.x + 'px'; gl.style.top = P.y + 'px'; } if (coachI >= 0) coachShow(); } });
window.addEventListener('orientationchange', () => setTimeout(() => { resize(); if (mapView.active) { mapView.w = 0; layoutMap(); } }, 200));
resize();
// after an update reload, go straight back to the character you were playing
let resumeSlot = null; try { resumeSlot = sessionStorage.getItem('resume'); sessionStorage.removeItem('resume'); } catch (e) { /* private mode */ }
if (resumeSlot != null && loadSlot(+resumeSlot)) loadRun(+resumeSlot); else showTitle();
let last = performance.now(), lastRaf = last, rafN = 0, rafEvery = 1;
const rafGaps = [];
function frame(now) {
  // v36: on fast screens (120-240 Hz) draw only every 2nd-4th refresh, about 60 times a second; 60-100 Hz screens draw
  // every one. The screen's rate is the median of the last 31 gaps between refreshes (robust to stalls and bursts).
  const raw = now - lastRaf; lastRaf = now; if (raw > 0 && raw < 100) { rafGaps.push(raw); if (rafGaps.length > 31) rafGaps.shift(); }
  if (rafGaps.length >= 15 && rafN % 30 === 0) { const m = rafGaps.slice().sort((a, b) => a - b)[rafGaps.length >> 1]; rafEvery = m < 11 ? Math.max(2, Math.floor(16.67 / m + .25)) : 1; }
  if (++rafN % rafEvery) { requestAnimationFrame(frame); return; }
  let dt = (now - last) / 1000; last = now;
  if (!(dt > 0)) dt = 0; if (dt > .05) dt = .05;
  G.fdt = dt;
  try { update(dt); draw(); if (mapView.active && !mapView.hold) drawMapFrame(); fireFrame(dt); } catch (err) { console.error(err); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
if ('serviceWorker' in navigator && !window.SSN && !(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) && /^https:$|^http:$/.test(location.protocol) && !TEST) {
  try {
    // a new version: it takes over in the background, then the game reloads itself at the next calm moment
    // (map or title, never in a fight) and carries on where you were
    const hadWorker = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadWorker) { updateReady = true; if (!G.showArena && !fireFx.active && !modal.classList.contains('on')) applyUpdate(); } });
    navigator.serviceWorker.register('sw.js').then((reg) => {
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
    }).catch(() => {});
    // once the game runs, the worker fetches the pictures and the music in the background (for offline play)
    navigator.serviceWorker.ready.then((r) => { if (r.active) r.active.postMessage('fill'); }).catch(() => {});
  } catch (e) { /* not available here */ }
}
if (TEST) window.__nerve = { tick(dt) { update(dt); draw(); if (mapView.active) drawMapFrame(); fireFrame(dt || 0); }, get run() { return run; }, set run(v) { run = v; }, get R() { return R; }, G, H, W, ptr, box, bossA, PAT,
  get stats() { return stats; }, refreshStats, fireTutorial, coachNext, journeyHTML, artImg, renderNodePanel, startLevel, newRun, loadRun, showMap, enterNode, makeWorldMap, mapView, laserHits, inSafe, cage, spawnSword, settings, unlocks, landHit, pad, TECHS, rollPrize, onCatchEnd, BOSS_IMG, CATCH_GAMES, onLevelWon,
  levelCfg, levelD, levelHP, bossHP, bossDamage, soulsFor, fightExtras, rushStart, rushCfg, hazSpawn, prepFight, unlockAll, onMapTap, zoomAt, mapGraph, canVisit, openFire, onDeath, showMerchant, fireFx, enterChapter, showSlots, showClasses, showGot, storageItem, prepInfo, castSpell };

// the first death: the map shows where your souls lie and how to get them back
function soulsTutorial() {
  if (!run || !run.blood || unlocks.tutSouls || !mapView.active || G.showArena) return;
  const n = run.map.nodes[run.blood.node]; if (!n) return;
  unlocks.tutSouls = true; saveUnlocks();
  focusMap(n.px, n.py - 20);
  setTimeout(() => {
    const V = mapView, sx = V.ox + n.px * V.z, sy = V.oy + n.py * V.z - 56, el = document.createElement('div');
    el.className = 'soultut'; el.style.setProperty('--x', sx + 'px'); el.style.setProperty('--y', sy + 'px');
    const below = sy < view.h * .55;
    el.innerHTML = `<i class="st-ring"></i><div class="st-card ${below ? 'below' : 'above'}" style="${below ? `top:${sy + 64}px` : `bottom:${view.h - sy + 64}px`}">
      <small>${tl('YOUR LOST SOULS')}</small><b>${tl('{0} souls lie where you fell.', fmt(run.blood.souls))}</b>
      <p>${tl('Defeat <b>{0}</b> to take them back. If you die before that, they are gone for good.', BOSSES[n.boss].name)}</p>
      <button class="btn" data-k="ok">${tl('Understood')}</button></div>`;
    app.appendChild(el); Snd.select();
    const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 400); };
    el.addEventListener('click', (e) => { if (e.target.closest('[data-k="ok"]') || !e.target.closest('.st-card')) close(); });
  }, 350);
}

// the version, top left, so you can see at a glance whether the phone has the newest one
{ const v = document.getElementById('ver'); if (v) v.textContent = 'v' + GAME_V; }
