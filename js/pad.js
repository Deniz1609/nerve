'use strict';
// =====================================================================
// SILENT SOULS v75 - pad: a game controller (Gamepad API: Xbox, PlayStation, and the Steam Deck through Steam Input).
//  - fight: the left stick moves the heart (tilt = speed, full tilt = the keyboard's speed), the d-pad too.
//    A or Start begins and carries on; Start or B pauses.
//  - menus: the d-pad or the left stick moves a gold ring between everything that can be pressed; A presses it,
//    B goes back (what Esc does), Y explains it (the hold-to-explain note). On the map the ring walks between the
//    places on the road and LB / RB zoom.
// Standard mapping: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 8 View, 9 Menu/Start, 12-15 d-pad up/down/left/right.
// =====================================================================
const GP = { n: 0, prev: [], el: null, virt: null, last: null, used: 0, dir: null, dirT: 0, stick: [0, 0] };
const GP_DEAD = 0.22, GP_REP0 = 0.34, GP_REP = 0.13;
window.addEventListener('gamepadconnected', () => { GP.n++; });
window.addEventListener('gamepaddisconnected', () => { GP.n = Math.max(0, GP.n - 1); if (!GP.n) gpBlur(); });
const gpPad = () => { const l = navigator.getGamepads ? navigator.getGamepads() : []; for (const p of l) if (p && p.connected) return p; return null; };
const gpRecent = () => performance.now() - GP.used < 20000;

// ---------------------------------------------------------------- what can be pressed right now
const GP_SEL = 'button,.btn,[data-a],.plate,.slot,.ch-card,.mr-item,.st-item,.sm-w,input[type=range]';
const gpCoach = () => document.querySelector('.vcoach.on');
function gpLayer() {
  if (modal.classList.contains('on')) return modal;
  const fire = document.querySelector('#fireov.on'); if (fire) return fire;
  const coach = [...document.querySelectorAll('body > *')].reverse().find((e) => !e.id && e.offsetParent !== null && +getComputedStyle(e).zIndex > 100 && e.querySelector('button,.btn'));
  return coach || null;
}
function gpTargets() {
  const layer = gpLayer(), roots = layer ? [layer] : [scr, document.getElementById('lgback')].filter(Boolean);
  const out = [];
  for (const root of roots) {
    const list = root.matches && root.matches(GP_SEL) ? [root] : [...root.querySelectorAll(GP_SEL)];
    for (const e of list) {
      if (e.disabled || e.classList.contains('off') || e.closest('[aria-hidden="true"]')) continue;
      const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, top = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, cx)), Math.min(innerHeight - 1, Math.max(0, cy)));
      if (top && !e.contains(top) && !top.contains(e) && top.closest(GP_SEL) !== e) continue; // covered
      out.push({ el: e, x: cx, y: cy });
    }
  }
  const els = out.filter((t) => !out.some((o) => o !== t && t.el.contains(o.el))); // the innermost of nested ones
  // the map: the places on the road and the people on it, drawn on the canvas
  if (!layer && run && run.screen === 'map' && mapView.active && mapView.cv && !mapView.anim) {
    const r = mapView.cv.getBoundingClientRect(), V = mapView;
    for (const n of run.map.nodes) if (canVisit(n.id)) els.push({ virt: n.id, x: r.left + n.px * V.z + V.ox, y: r.top + n.py * V.z + V.oy });
    for (const p of V.npcs || []) if (npcReached(p.i)) els.push({ virt: 'npc' + p.i, x: r.left + p.x * V.z + V.ox, y: r.top + (p.y - 6) * V.z + V.oy });
  }
  return els;
}
const gpSame = (a, t) => a && t && (a.el ? a.el === t.el : a.virt === t.virt);
function gpBlur() { if (GP.el) GP.el.classList.remove('gpfocus'); GP.el = null; GP.virt = null; }
function gpFocus(t) {
  gpBlur(); if (!t) return;
  GP.last = { x: t.x, y: t.y };
  if (t.el) { GP.el = t.el; t.el.classList.add('gpfocus'); try { t.el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* old engine */ } }
  else { GP.virt = t.virt; if (mapView.sel !== t.virt) { mapView.sel = t.virt; Snd.select(); renderNodePanel(); } }
}
function gpCurrent(list) {
  if (GP.el && document.contains(GP.el)) return list.find((t) => t.el === GP.el) || null;
  if (GP.virt != null) return list.find((t) => t.virt === GP.virt) || null;
  return null;
}
function gpDefault(list) {
  const pick = (sel) => list.find((t) => t.el && t.el.matches(sel));
  return pick('.btn.big') || pick('[data-a="continue"]') || pick('#nodepanel .btn:not(.ghost)') || (GP.last && list.slice().sort((a, b) => Math.hypot(a.x - GP.last.x, a.y - GP.last.y) - Math.hypot(b.x - GP.last.x, b.y - GP.last.y))[0])
    || list.find((t) => t.virt != null && t.virt === mapView.sel) || list.find((t) => t.el && t.el.matches('.btn:not(.ghost)')) || list[0] || null;
}
function gpMove(dx, dy) {
  if (gpCoach()) return;
  const list = gpTargets(); if (!list.length) return;
  const cur = gpCurrent(list);
  if (!cur) { gpFocus(gpDefault(list)); return; }
  const focused = cur.el;
  if (focused && focused.matches('input[type=range]') && dx) { // a volume slider: left and right change it
    const st = +focused.step || 1; focused.value = Math.max(+focused.min, Math.min(+focused.max, +focused.value + dx * st));
    focused.dispatchEvent(new Event('input', { bubbles: true })); focused.dispatchEvent(new Event('change', { bubbles: true })); return;
  }
  let best = null, bs = Infinity;
  for (const t of list) {
    if (gpSame(cur, t)) continue;
    const vx = t.x - cur.x, vy = t.y - cur.y, along = vx * dx + vy * dy; if (along < 4) continue;
    const side = Math.abs(vx * dy - vy * dx); if (side > along * 2.2) continue; // within about 65 degrees
    const s = along + side * 2.4; if (s < bs) { bs = s; best = t; }
  }
  if (best) { gpFocus(best); if (best.el) Snd.click(); }
}
function gpPress() {
  const co = gpCoach(); if (co) { co.click(); return; } // a first-visit note: A goes to the next one
  const list = gpTargets(); const cur = gpCurrent(list);
  if (!cur) {
    if (!list.length) { const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); if (e) e.click(); return; } // a video or a story page: carry on
    gpFocus(gpDefault(list)); return;
  }
  if (cur.el) { cur.el.click(); return; }
  const b = [...document.querySelectorAll('#nodepanel .btn:not(.ghost), #nodepanel .btn')].find((x) => x.offsetParent !== null && !x.classList.contains('off'));
  if (b) b.click();
}
function gpBack() {
  const co = gpCoach(); if (co) { const k = co.querySelector('.vc-skip'); if (k) k.click(); return; } // B skips the notes
  if (typeof window.pcMenuKey === 'function') { const before = document.body.innerHTML.length; window.pcMenuKey({ code: 'Escape', preventDefault() {} }); if (document.body.innerHTML.length !== before) return; }
  const lb = document.getElementById('lgback'); if (lb && lb.classList.contains('on')) lb.click();
}
function gpExplain() {
  const t = GP.el; if (!t) return; const r = t.getBoundingClientRect();
  t.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
}

// ---------------------------------------------------------------- every frame
const gpBtn = (p, i) => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > .5));
function gpPoll(rdt) {
  if (!GP.n) return;
  const p = gpPad(); if (!p) return;
  const now = [], hit = (i) => now[i] && !GP.prev[i];
  for (let i = 0; i < 17; i++) now[i] = gpBtn(p, i);
  let ax = p.axes[0] || 0, ay = p.axes[1] || 0; const L = Math.hypot(ax, ay);
  if (L < GP_DEAD) { ax = 0; ay = 0; } else { const k = Math.min(1, (L - GP_DEAD) / (1 - GP_DEAD)) / L; ax *= k; ay *= k; }
  const dpx = (now[15] ? 1 : 0) - (now[14] ? 1 : 0), dpy = (now[13] ? 1 : 0) - (now[12] ? 1 : 0);
  if (now.some(Boolean) || ax || ay) GP.used = performance.now();
  if (pcInFight()) {
    gpBlur();
    let vx = ax + dpx, vy = ay + dpy; const m = Math.hypot(vx, vy); if (m > 1) { vx /= m; vy /= m; }
    if ((vx || vy) && G.phase === 'play') { if (!PC.active) pcBegin(); ptr.dx += vx * PC_KEY_SPEED * rdt; ptr.dy += vy * PC_KEY_SPEED * rdt; }
    if (G.phase !== 'play' && (hit(0) || hit(9))) pcBegin();
    else if (G.phase === 'play' && (hit(9) || hit(1))) pcStop(true);
  } else {
    // a direction: the d-pad, or the stick pushed past half way; held, it repeats
    let dx = dpx, dy = dpy;
    if (!dx && !dy && Math.hypot(ax, ay) > .5) { if (Math.abs(ax) > Math.abs(ay)) dx = Math.sign(ax); else dy = Math.sign(ay); }
    const key = dx || dy ? dx + ',' + dy : null;
    if (key !== GP.dir) { GP.dir = key; GP.dirT = GP_REP0; if (key) gpMove(dx, dy); }
    else if (key) { GP.dirT -= rdt; if (GP.dirT <= 0) { GP.dirT = GP_REP; gpMove(dx, dy); } }
    if (hit(0)) gpPress();
    if (hit(1)) gpBack();
    if (hit(3)) gpExplain();
    if (hit(9) && !modal.classList.contains('on') && run && run.screen === 'map') { const b = document.querySelector('[data-a="runmenu"]'); if (b) b.click(); }
    if ((hit(4) || hit(5)) && run && run.screen === 'map' && mapView.active && mapView.cv) { const r = mapView.cv.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, mapView.z * (hit(5) ? 1.25 : .8)); }
    if (GP.el && !document.contains(GP.el)) { GP.el = null; const l = gpTargets(); if (l.length && GP.last) gpFocus(gpDefault(l)); }
  }
  GP.prev = now;
}
{
  const _upd = update;
  update = function (rdt) { try { gpPoll(rdt); } catch (e) { /* a pad must never stop the game */ } _upd(rdt); };
  // the words under the arena while a controller is in use
  const _dp = drawPad;
  drawPad = function (c) {
    if (!gpRecent() || !['ready', 'paused'].includes(G.phase)) return _dp(c);
    const cx = view.w / 2, cy = Math.min(box.y + box.s + 34 + 20, view.h - 40);
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `600 15px ${SERIF}`; c.fillStyle = `rgba(232,${Math.round(190 + 30 * Math.sin(G.time * 4))},150,.95)`;
    c.fillText(G.phase === 'paused' ? RL('Press A to continue', 'Drück A zum Weitermachen') : RL('Press A to start', 'Drück A zum Start'), cx, cy);
    c.font = `italic 12px ${SERIF}`; c.fillStyle = 'rgba(230,220,203,.55)';
    c.fillText(RL('Left stick to move · Start to pause', 'Linker Stick bewegt · Start pausiert'), cx, cy + 20);
    c.restore();
  };
  // a mouse or a finger takes over again: the ring goes away
  window.addEventListener('pointerdown', () => { if (GP.el) gpBlur(); }, true);
  const st = document.createElement('style');
  st.textContent = `.gpfocus{outline:2px solid rgba(240,200,110,.95)!important;outline-offset:2px;box-shadow:0 0 0 4px rgba(240,190,90,.22),0 0 18px rgba(240,180,80,.45)!important;filter:brightness(1.15)}`;
  document.head.appendChild(st);
}
