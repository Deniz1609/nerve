'use strict';
// =====================================================================
// SILENT PRAYER v36 - desk: the game on a PC (IS_PC in core.js: a mouse that can hover).
//  - mouse: click the arena and the mouse is captured (pointer lock). Move it and the heart moves, the way the thumb
//    moves it (the Sensitivity setting applies). Esc gives the mouse back and pauses; a click carries on.
//  - keyboard: WASD or the arrow keys move the heart, Shift for small steps. Space or Enter starts and carries on,
//    Esc or P pauses. In the menus Esc goes back or closes a window, Enter presses the main button.
//  - layout: no thumb pad (game.js resize), so the arena is much bigger; a wider column; the chapter's painting fills
//    the sides of the window, blurred and dim; a pointer over everything that can be clicked.
//  - the words that talk about the thumb or touching say click and keys instead.
// Touch on a touch screen keeps working as before (only mouse pointers are taken over).
// =====================================================================
const PC = { keys: new Set(), active: false };
const PC_MOVE = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
const PC_KEY_SPEED = 80, PC_KEY_SLOW = 34; // box units per second; the dodging bot cleared every attack at 75-80
const PC_FIGHT = ['ready', 'paused', 'play', 'p2cine', 'cine'];
const pcInFight = () => !!(G.showArena && R && PC_FIGHT.includes(G.phase) && !modal.classList.contains('on'));
// the heart follows the relative path of the thumb code (game.js: ptr.down with ptr.bot): every attack, thread and
// Soul mode reads it the same way
function pcBegin() { if (!pcInFight()) return; PC.active = true; ptr.id = 'pc'; ptr.down = true; ptr.bot = true; ptr.dx = ptr.dy = 0; }
function pcStop(pause) { PC.active = false; if (ptr.id === 'pc') { ptr.id = null; ptr.down = false; ptr.bot = false; } if (pause && G.phase === 'play') pauseGame(); }
const pcLocked = () => document.pointerLockElement === cv;

if (IS_PC) {
  document.documentElement.classList.add('pc');
  // ---- the mouse in the arena: captured on a click, moves the heart while the fight runs
  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.target !== cv) return;
    e.stopPropagation(); e.preventDefault(); Snd.init();
    if (!pcInFight()) return;
    if (!pcLocked() && cv.requestPointerLock) {
      try { const p = cv.requestPointerLock(); if (p && p.catch) p.catch(() => pcBegin()); } catch (err) { pcBegin(); }
    } else pcBegin();
  }, true);
  for (const ev of ['pointermove', 'pointerup', 'pointercancel']) window.addEventListener(ev, (e) => { if (e.pointerType === 'mouse' && e.target === cv) e.stopPropagation(); }, true);
  document.addEventListener('pointerlockchange', () => { if (pcLocked()) pcBegin(); else pcStop(true); });
  document.addEventListener('mousemove', (e) => {
    if (G.phase !== 'play' || !(pcLocked() || (PC.active && (e.buttons & 1)))) return; // captured, or dragged with the button held where capture is refused
    const k = (SENS[settings.sens] || SENS.normal) / box.u;
    ptr.dx += e.movementX * k; ptr.dy += e.movementY * k;
  });
  // ---- the keyboard
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (pcInFight()) {
      if (PC_MOVE[e.code] || e.code === 'ShiftLeft' || e.code === 'ShiftRight') { e.preventDefault(); PC.keys.add(e.code); if (PC_MOVE[e.code] && !PC.active) pcBegin(); return; }
      if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (G.phase !== 'play' && !e.repeat) pcBegin(); return; }
      if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); if (e.repeat) return; if (pcLocked()) document.exitPointerLock(); pcStop(true); return; }
      return;
    }
    if (!e.repeat) pcMenuKey(e);
  });
  window.addEventListener('keyup', (e) => PC.keys.delete(e.code));
  window.addEventListener('blur', () => { PC.keys.clear(); if (PC.active) pcStop(true); });
  // ---- every frame: held keys move the heart; the mouse is given back once the fight is over
  const _updateD = update;
  update = function (rdt) {
    if (PC.active && G.phase === 'play' && PC.keys.size) {
      let vx = 0, vy = 0; for (const c of PC.keys) { const m = PC_MOVE[c]; if (m) { vx += m[0]; vy += m[1]; } }
      const L = Math.hypot(vx, vy);
      if (L) { const sp = PC.keys.has('ShiftLeft') || PC.keys.has('ShiftRight') ? PC_KEY_SLOW : PC_KEY_SPEED; ptr.dx += vx / L * sp * rdt; ptr.dy += vy / L * sp * rdt; }
    }
    _updateD(rdt);
    if ((PC.active || pcLocked()) && !pcInFight() && !(G.showArena && R && PC_FIGHT.includes(G.phase))) { if (pcLocked()) document.exitPointerLock(); pcStop(false); }
  };
  // ---- below the arena: what to press, instead of the thumb square
  drawPad = function (c) {
    if (!['ready', 'paused'].includes(G.phase)) return;
    const cx = view.w / 2, cy = Math.min(box.y + box.s + 34 + 20, view.h - 40);
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `600 15px ${SERIF}`; c.fillStyle = `rgba(232,${Math.round(190 + 30 * Math.sin(G.time * 4))},150,.95)`;
    c.fillText(G.phase === 'paused' ? tl('Click the arena or press Space to continue') : tl('Click the arena or press Space to start'), cx, cy);
    c.font = `italic 12px ${SERIF}`; c.fillStyle = 'rgba(230,220,203,.55)';
    c.fillText(tl('Mouse or WASD to move · Shift for small steps · Esc to pause'), cx, cy + 20);
    c.restore();
  };
  // ---- the menus: Esc goes back or closes, Enter presses the main button
  window.pcMenuKey = function (e) {
    const vis = (b) => b && b.offsetParent !== null && !b.classList.contains('off') && !b.disabled;
    const first = (root, sels) => { if (!root) return null; for (const s of sels) { const b = [...root.querySelectorAll(s)].find(vis); if (b) return b; } return null; };
    const mod = modal.classList.contains('on') ? modal : null, fire = document.querySelector('#fireov.on');
    if (e.code === 'Escape') {
      const b = first(mod, ['[data-a="close"]', '[data-a="prepback"]', '[data-a="prepinfoback"]', '[data-a="prepinvback"]', '[data-a="sheet"][data-i="0"]', '.btn.ghost'])
        || (!mod && first(fire, ['[data-a="fireback"]', '[data-a="fireexit"]']))
        || (!mod && !fire && first(scr, ['[data-a="title"]', '[data-a="leavemerch"]', '[data-a="casleave"]', '[data-a="rushquit"]']));
      if (b) { e.preventDefault(); b.click(); }
    } else if (e.code === 'Enter' || e.code === 'NumpadEnter') {
      let b = null;
      if (mod) { const all = [...mod.querySelectorAll('.btn')].filter(vis), main = all.filter((x) => !x.classList.contains('ghost')); b = main[main.length - 1] || all[all.length - 1]; }
      else if (!fire) b = first(scr, ['.btn.big', '[data-a="continue"]', '#nodepanel .btn:not(.ghost)', '[data-a="collect"]']);
      if (b) { e.preventDefault(); b.click(); }
    }
  };
  // ---- the sides of the window: the chapter's painting, blurred and dim (the title's hall on the title)
  const side = document.createElement('div'); side.id = 'deskbg'; document.body.insertBefore(side, document.body.firstChild);
  const sideArt = (src) => {
    if (side.dataset.src === src) return; side.dataset.src = src;
    const im = new Image(); im.onload = () => { if (side.dataset.src !== src) return;
      const c = document.createElement('canvas'); c.width = 40; c.height = 26; const x = c.getContext('2d');
      const k = Math.max(c.width / im.naturalWidth, c.height / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
      x.drawImage(im, (c.width - w) / 2, (c.height - h) / 2, w, h);
      side.style.backgroundImage = `linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.5)),url(${c.toDataURL('image/jpeg', .8)})`; };
    im.src = src;
  };
  const _showTitleD = showTitle; showTitle = function (...a) { const r = _showTitleD.apply(this, a); sideArt('art/ui/hall.webp'); return r; };
  const _showMapD = showMap; showMap = function (...a) { const r = _showMapD.apply(this, a); if (run) sideArt(`art/bg/${String(clamp(run.world, 1, FINAL_WORLD)).padStart(2, '0')}.webp`); return r; };
  sideArt(run ? `art/bg/${String(clamp(run.world, 1, FINAL_WORLD)).padStart(2, '0')}.webp` : 'art/ui/hall.webp'); // the screen already showing when this loads
  // ---- the words for a mouse and a keyboard
  const PCT = {
    'Touch the square below to carry on.': 'Click the arena or press Space to carry on.',
    'Touch here to continue': 'Click the arena or press Space to continue', 'Touch here to start': 'Click the arena or press Space to start',
    'Touch to continue': 'Click to continue', 'Tap to continue': 'Click to continue',
    'Touch a chapter you have reached to travel there.': 'Click a chapter you have reached to travel there.',
    'Put your thumb in the square under the arena. Your heart copies it. Let go to pause.': 'Click the arena and move the mouse: your heart follows it. Or use WASD or the arrow keys, Shift for small steps. Esc pauses.',
  };
  const _tlD = tl; tl = function (s, ...a) { return _tlD(PCT[s] || s, ...a); };
  { const st = document.createElement('style'); st.textContent = `
@media (min-width:700px){html.pc #app{max-width:min(1040px,94vw);box-shadow:0 0 0 1px rgba(200,160,90,.14)}}
html.pc body{background:transparent}
#deskbg{position:fixed;inset:0;z-index:-1;background:#000 center/cover no-repeat;pointer-events:none}
html:not(.pc) #deskbg{display:none}
html.pc #game{cursor:pointer}
html.pc .plate:hover,html.pc .mr-item:hover,html.pc .st-item:hover,html.pc .slot:hover,html.pc .ch-card:hover,html.pc .sm-w:hover,html.pc .fg-inf-b:hover{filter:brightness(1.18)}
html.pc .btn:not(.off):hover{filter:brightness(1.15)}
`; document.head.appendChild(st); }
}
if (typeof LANG !== 'undefined' && LANG === 'de') Object.assign(DE, {
  'Click the arena or press Space to carry on.': 'Klick in die Arena oder drück die Leertaste, um weiterzumachen.',
  'Click the arena or press Space to continue': 'Klick in die Arena oder drück die Leertaste',
  'Click the arena or press Space to start': 'Klick in die Arena oder drück die Leertaste zum Start',
  'Click to continue': 'Klicken, um fortzufahren',
  'Click a chapter you have reached to travel there.': 'Klick auf ein Kapitel, das du erreicht hast, um dorthin zu reisen.',
  'Click the arena and move the mouse: your heart follows it. Or use WASD or the arrow keys, Shift for small steps. Esc pauses.': 'Klick in die Arena und beweg die Maus: Dein Herz folgt ihr. Oder nutze WASD oder die Pfeiltasten, Umschalt für kleine Schritte. Esc pausiert.',
  'Mouse or WASD to move · Shift for small steps · Esc to pause': 'Maus oder WASD zum Bewegen · Umschalt für kleine Schritte · Esc pausiert',
});
