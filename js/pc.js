'use strict';
// =====================================================================
// SILENT SOULS v72/v73 - pc: the game on a computer, ready for release.
//  1. the whole window: no column with dark sides; every screen's picture reaches the edges, its words and buttons
//     stay in a readable middle; the arena and the foe grow with the monitor (game.js resize), the map covers the
//     window's width (ui.js mapZoom0)
//  2. Graphics in Settings: fullscreen (Alt+Enter too), resolution, frame rate, effects, an FPS counter, and the mouse
//     sensitivity. The desktop app starts in fullscreen.
//  3. the words that still spoke of touching and thumbs, and small glitches (a tip that stayed over a fight, a tip
//     whose hole did not follow a resized window)
// Phones are untouched: everything here runs only when IS_PC (core.js: a mouse that can hover, or ?pc on localhost).
// =====================================================================
const PC_EXE = location.hostname === 'nerve.localhost'; // the desktop app (desktop/Nerve.cs serves the game there)
if (IS_PC) {
  // ---------------------------------------------------------------- settings and what they do
  const PC_DEF = { gfxFull: PC_EXE, gfxRes: 'sharp', gfxFps: 0, gfxFx: 'high', gfxFpsShow: false, gfxUi: 'auto' };
  for (const k of Object.keys(PC_DEF)) if (settings[k] === undefined) settings[k] = PC_DEF[k];
  // v73: 60 was the old default; on a 144 or 165 Hz monitor it drew on an uneven 2-3-2-3 rhythm of refreshes, which
  // reads as stutter. The new default follows the monitor.
  if (settings.pcV !== 73) { if (settings.gfxFps === 60) settings.gfxFps = 0; settings.pcV = 73; try { saveSettings(); } catch (e) { /* not ready yet */ } }
  // resolution: how many canvas pixels per screen pixel
  const pcDpr = () => {
    const d = window.devicePixelRatio || 1;
    return settings.gfxRes === 'perf' ? .75 : settings.gfxRes === 'bal' ? 1 : settings.gfxRes === 'native' ? Math.min(d, 3)
      : Math.max(1, Math.min(d, 1.5, Math.sqrt(5.2e6 / Math.max(1, innerWidth * innerHeight)))); // v73: Sharp stays under ~5 million canvas pixels (a 4K screen at 150 % was 8.3)
  };
  window.pcDpr = pcDpr;
  { const _rs = resize; resize = function () {
    _rs.apply(this, arguments);
    const d = pcDpr(); if (d !== view.dpr) { view.dpr = d; cv.width = Math.round(view.w * d); cv.height = Math.round(view.h * d); }
    // the foe's name and bar, and the spell bars under the arena, grow with the interface and keep to the arena's width
    const k = uiK();
    Object.assign(bossbarEl.style, { left: box.x + 'px', right: 'auto', width: Math.round(box.s / k) + 'px', transform: `translateY(-100%) scale(${k})`, transformOrigin: '0 100%' });
    Object.assign(perkrowEl.style, { left: box.x + 'px', right: 'auto', width: Math.round(box.s / k) + 'px', transform: `scale(${k})`, transformOrigin: '0 0' });
  }; }
  { const _lm = layoutMap; layoutMap = function () {
    _lm.apply(this, arguments);
    const cvs = mapView.cv, d = pcDpr(); if (!cvs || mapView.dpr === d) return;
    mapView.dpr = d; cvs.width = Math.round(mapView.w * d); cvs.height = Math.round(mapView.h * d);
  }; }
  // interface size: menus, windows and the HUD grow on big monitors (Auto: by the window's height, 900 px = 100%)
  const uiK = () => { const s = settings.gfxUi || 'auto'; return s === 'auto' ? clamp(Math.round(innerHeight / 900 * 20) / 20, 1, 1.6) : clamp(+s || 1, .8, 2); };
  const pcUi = () => document.documentElement.style.setProperty('--pcui', uiK());
  const pcRedraw = () => { pcUi(); resize(); if (mapView.active && run && run.map) { mapView.w = 0; layoutMap(); } };
  window.addEventListener('resize', pcUi, true); // before the game's own resize measures the HUD

  // frame rate: v73 draws on every Nth refresh of the monitor, N chosen so the rate comes closest to the setting, so the
  // frames are always evenly spaced (v72 counted milliseconds, and 60 on a 144 Hz monitor alternated 2 and 3 refreshes).
  // The monitor's rate is the median of the last 31 gaps between refreshes. 0 = every refresh.
  let fpsN = 0, fpsT = 0, rLast = 0, rN = 0, rEvery = 1, rFor = -1;
  const rGaps = [];
  const fpsEl = document.createElement('div'); fpsEl.id = 'pcfps'; document.body.appendChild(fpsEl);
  frame = function (now) {
    const raw = now - rLast; rLast = now; if (raw > 2 && raw < 100) { rGaps.push(raw); if (rGaps.length > 31) rGaps.shift(); }
    const cap = +settings.gfxFps || 0;
    if (rGaps.length >= 15 && (rN % 30 === 0 || rFor !== cap)) {
      const m = rGaps.slice().sort((x, y) => x - y)[rGaps.length >> 1];
      rEvery = cap ? Math.max(1, Math.round(1000 / cap / m)) : 1; rFor = cap;
    }
    if (++rN % rEvery) { requestAnimationFrame(frame); return; }
    let dt = (now - last) / 1000; last = now;
    if (!(dt > 0)) dt = 0; if (dt > .05) dt = .05;
    G.fdt = dt;
    try { update(dt); draw(); if (mapView.active && !mapView.hold) drawMapFrame(); fireFrame(dt); } catch (err) { console.error(err); }
    if (settings.gfxFpsShow) { fpsN++; if (now < fpsT) fpsT = now; if (now - fpsT >= 500) { fpsEl.textContent = Math.round(fpsN * 1000 / (now - fpsT)) + ' FPS'; fpsN = 0; fpsT = now; } }
    requestAnimationFrame(frame);
  };
  const pcFpsShow = () => { fpsEl.classList.toggle('on', !!settings.gfxFpsShow); fpsN = 0; fpsT = performance.now(); fpsEl.textContent = '…'; };

  // effects: Low turns off canvas glow (the costliest thing a canvas draws), halves bursts of sparks, drops the
  // Soul's trail, holds the moving pictures (title hall, bonfire) still and stops the decorative CSS motion
  const FXL = () => settings.gfxFx === 'low';
  { const SB = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'shadowBlur');
    if (SB && SB.set) Object.defineProperty(CanvasRenderingContext2D.prototype, 'shadowBlur', { configurable: true, enumerable: SB.enumerable, get() { return SB.get.call(this); }, set(v) { SB.set.call(this, FXL() ? 0 : v); } }); }
  { const _bp = burstParts; burstParts = function (x, y, n, ...a) { return _bp.call(this, x, y, FXL() ? Math.ceil(n / 2) : n, ...a); }; }
  { const _up = update; update = function (dt) { if (FXL() && typeof LGTR !== 'undefined') LGTR.length = 0; return _up.apply(this, arguments); }; }
  const holdVideos = (root) => { if (!FXL()) return; (root || document).querySelectorAll('video.title-vid, video.bf-vid, .pl-ico video').forEach((v) => { v.removeAttribute('autoplay'); try { v.pause(); } catch (e) { /* not ready */ } }); };
  new MutationObserver((ms) => { if (!FXL()) return; for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) holdVideos(n.tagName === 'VIDEO' ? n.parentNode : n); }).observe(document.getElementById('app'), { childList: true, subtree: true });
  const pcFx = () => {
    document.documentElement.classList.toggle('fx-low', FXL());
    if (FXL()) holdVideos(); else document.querySelectorAll('video.title-vid, video.bf-vid, .pl-ico video').forEach((v) => { const p = v.play(); if (p && p.catch) p.catch(() => {}); });
  };

  // fullscreen: the browser's own, with Esc kept for the game (hold Esc to leave); remembered, and taken again at the
  // first click or key press after the game opens (a browser allows it only then)
  const fsOn = () => !!document.fullscreenElement;
  const fsEnter = () => {
    const el = document.documentElement; if (fsOn() || !el.requestFullscreen) return;
    try { const p = el.requestFullscreen({ navigationUI: 'hide' }); if (p && p.then) p.then(() => { if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(['Escape']).catch(() => {}); }).catch(() => {}); } catch (e) { /* refused */ }
  };
  const fsExit = () => { try { if (navigator.keyboard && navigator.keyboard.unlock) navigator.keyboard.unlock(); } catch (e) { /* none */ } if (fsOn()) document.exitFullscreen().catch(() => {}); };
  let fsAsked = false;
  const fsFirst = (e) => {
    if (fsAsked || !e.isTrusted) return; fsAsked = true;
    window.removeEventListener('pointerdown', fsFirst, true); window.removeEventListener('keydown', fsFirst, true);
    if (settings.gfxFull) fsEnter();
  };
  window.addEventListener('pointerdown', fsFirst, true); window.addEventListener('keydown', fsFirst, true);
  document.addEventListener('fullscreenchange', () => {
    const on = fsOn();
    if (!on) { try { if (navigator.keyboard && navigator.keyboard.unlock) navigator.keyboard.unlock(); } catch (e) { /* none */ } }
    if (fsAsked && settings.gfxFull !== on) { settings.gfxFull = on; saveSettings(); }
    const t = modal.querySelector('[data-a="pcfs"]'); if (t) t.classList.toggle('on', on);
    setTimeout(pcRedraw, 60);
  });
  window.addEventListener('keydown', (e) => { // Alt+Enter, the usual key for it in games
    if (e.altKey && (e.code === 'Enter' || e.code === 'NumpadEnter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); fsAsked = true; if (fsOn()) fsExit(); else fsEnter(); }
  }, true);

  // ---------------------------------------------------------------- the Graphics block in Settings
  const seg = (act, cur, opts) => `<div class="seg pc-seg">${opts.map(([k, l]) => `<button class="${String(cur) === String(k) ? 'on' : ''}" data-a="${act}" data-k="${k}">${l}</button>`).join('')}</div>`;
  const swc = (act, on, label, sub) => `<div class="set-row"><div>${label}${sub ? `<small>${sub}</small>` : ''}</div><button class="sw ${on ? 'on' : ''}" data-a="${act}" aria-label="${label}"></button></div>`;
  const row = (label, sub, ctl) => `<div class="set-row pc-row"><div>${label}${sub ? `<small>${sub}</small>` : ''}</div>${ctl}</div>`;
  const gfxHTML = () => `<div class="pc-gfx"><div class="pc-h">${RL('Graphics', 'Grafik')}</div>
    ${swc('pcfs', fsOn() || (!fsAsked && settings.gfxFull), RL('Fullscreen', 'Vollbild'), RL('Alt+Enter switches it. Hold Esc to leave.', 'Alt+Enter schaltet um. Esc halten zum Verlassen.'))}
    ${row(RL('Resolution', 'Auflösung'), RL('Lower is faster, higher is sharper.', 'Niedriger ist schneller, höher ist schärfer.'), seg('pcres', settings.gfxRes, [['perf', '75%'], ['bal', '100%'], ['sharp', RL('High', 'Hoch')], ['native', RL('Native', 'Nativ')]]))}
    ${row(RL('Frame rate', 'Bildrate'), RL('Max draws every refresh of your monitor (smoothest).', 'Max zeichnet jedes Bild deines Monitors (am flüssigsten).'), seg('pcfps', settings.gfxFps, [[0, 'Max'], [144, '144'], [120, '120'], [60, '60'], [30, '30']]))}
    ${row(RL('Effects', 'Effekte'), RL('Low drops glow, sparks and moving pictures.', 'Niedrig ohne Leuchten, Funken und bewegte Bilder.'), seg('pcfx', settings.gfxFx, [['low', RL('Low', 'Niedrig')], ['high', RL('High', 'Hoch')]]))}
    ${row(RL('Interface size', 'Oberflächengröße'), RL('Auto grows it on big monitors.', 'Auto vergrößert sie auf großen Monitoren.'), seg('pcui', settings.gfxUi || 'auto', [['auto', 'Auto'], ['1', '100%'], ['1.25', '125%'], ['1.5', '150%']]))}
    ${swc('pcfpsshow', settings.gfxFpsShow, RL('Show FPS', 'FPS anzeigen'))}
    <div class="pc-h">${RL('Controls', 'Steuerung')}</div>
    ${row(RL('Mouse sensitivity', 'Mausempfindlichkeit'), '', seg('pcsens', settings.sens || 'normal', [['slow', RL('Low', 'Niedrig')], ['normal', RL('Normal', 'Normal')], ['fast', RL('High', 'Hoch')]]))}
    </div>`;
  const _os = openSettings;
  openSettings = function () {
    _os.apply(this, arguments);
    const d = modal.querySelector('.dialog'), set = d && d.querySelector('.set'); if (!set) return;
    d.classList.add('pc-set');
    const hap = set.querySelector('[data-k="haptics"]'); if (hap) hap.closest('.set-row').remove(); // no vibration on a computer
    set.insertAdjacentHTML('afterend', gfxHTML());
  };
  A.settings = openSettings;
  const segOn = (el) => { el.parentNode.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === el)); Snd.select(); };
  Object.assign(A, {
    pcfs: (el) => { fsAsked = true; const on = !fsOn(); settings.gfxFull = on; saveSettings(); el.classList.toggle('on', on); Snd.select(); if (on) fsEnter(); else fsExit(); },
    pcres: (el) => { settings.gfxRes = el.dataset.k; saveSettings(); segOn(el); pcRedraw(); },
    pcfps: (el) => { settings.gfxFps = +el.dataset.k; saveSettings(); segOn(el); rFor = -1; rN = 0; },
    pcfx: (el) => { settings.gfxFx = el.dataset.k; saveSettings(); segOn(el); pcFx(); },
    pcfpsshow: (el) => { settings.gfxFpsShow = !settings.gfxFpsShow; saveSettings(); el.classList.toggle('on', settings.gfxFpsShow); Snd.select(); pcFpsShow(); },
    pcui: (el) => { settings.gfxUi = el.dataset.k; saveSettings(); segOn(el); pcRedraw(); },
    pcsens: (el) => { settings.sens = el.dataset.k; saveSettings(); segOn(el); },
  });
  Object.assign(RL_TIPS, {
    pcres: [['Resolution', 'How sharp the game is drawn. 75% is the fastest; Native uses every pixel of a high-resolution screen.'], ['Auflösung', 'Wie scharf das Spiel gezeichnet wird. 75 % ist am schnellsten; Nativ nutzt jedes Pixel eines hochauflösenden Bildschirms.']],
    pcfps: [['Frame rate', 'How many pictures a second the game draws. The game plays the same at every rate; a lower one saves power.'], ['Bildrate', 'Wie viele Bilder pro Sekunde das Spiel zeichnet. Das Spiel läuft bei jeder Rate gleich; eine niedrigere spart Strom.']],
    pcfx: [['Effects', 'Low turns off glow, halves sparks and holds moving pictures still. For older computers.'], ['Effekte', 'Niedrig schaltet Leuchten aus, halbiert Funken und hält bewegte Bilder an. Für ältere Computer.']],
  });

  // ---------------------------------------------------------------- the words for a mouse
  const PCW = {
    'Touch a <b>foe</b> on the road, then <b>Fight</b>. You walk there and the fight begins.': ['Click a <b>foe</b> on the road, then <b>Fight</b>. You walk there and the fight begins.', 'Klick auf einen <b>Feind</b> auf der Straße, dann <b>Kämpfen</b>. Du gehst hin und der Kampf beginnt.'],
    'The <b>bonfire</b>. Touch it any time to level up and visit the Smith, the Merchant and the Old Mother.': ['The <b>bonfire</b>. Click it any time to level up and visit the Smith, the Merchant and the Old Mother.', 'Das <b>Leuchtfeuer</b>. Klick es jederzeit an, um aufzusteigen und den Schmied, den Händler und die Alte Mutter zu besuchen.'],
    'Your <b>equipment</b>. Touch it to change weapon, shield and spells.': ['Your <b>equipment</b>. Click it to change weapon, shield and spells.', 'Deine <b>Ausrüstung</b>. Klick sie an, um Waffe, Schild und Zauber zu wechseln.'],
    'In the fight your thumb in the square moves your heart. <b>Dodge</b> everything, <b>touch your weapon</b> when it appears to strike.': ['In the fight, click the arena and move the mouse (or use WASD): your heart follows. <b>Dodge</b> everything, <b>touch your weapon</b> with it when it appears to strike.', 'Klick im Kampf in die Arena und beweg die Maus (oder nutze WASD): dein Herz folgt. <b>Weich</b> allem aus und <b>berühr deine Waffe</b> damit, wenn sie erscheint.'],
    'Touch a diamond to open it.': ['Click a diamond to open it.', 'Klick auf einen Diamanten, um ihn zu öffnen.'],
    'Tap to continue': ['Click to continue', 'Klicken zum Fortfahren'],
    'Touch to continue': ['Click to continue', 'Klicken zum Fortfahren'],
    'What you take into this fight. Touch it to change it.': ['What you take into this fight. Click it to change it.', 'Was du in diesen Kampf mitnimmst. Klick es an, um es zu ändern.'],
    'Watch the cup that hides the prize, then touch that cup.': ['Watch the cup that hides the prize, then click that cup.', 'Beobachte den Becher mit dem Preis, dann klick diesen Becher an.'],
    'Watch the dots light up, then touch them in the same order.': ['Watch the dots light up, then click them in the same order.', 'Sieh zu, wie die Punkte aufleuchten, dann klick sie in derselben Reihenfolge an.'],
  };
  { const _tlP = tl; tl = function (s, ...a) { const w = PCW[s]; if (w) { let t = w[LANG === 'de' ? 1 : 0]; a.forEach((v, i) => { t = t.split(`{${i}}`).join(v); }); return t; } return _tlP(s, ...a); }; }
  { const _toast = toast; toast = function (html, ...a) { // the one-time note about notes: on a computer it is a right click
    if (typeof html === 'string' && /Hold your finger on anything|Halte den Finger auf etwas/.test(html)) html = RL('Right-click anything, or hold the mouse button on it, to see what it does.', 'Rechtsklick auf etwas, oder die Maustaste darauf halten, zeigt, was es bewirkt.');
    return _toast.call(this, html, ...a); }; }
  { const _how = openHow; openHow = function () {
    _how.apply(this, arguments);
    modal.querySelectorAll('.how span').forEach((s) => { if (/Hold your finger|Halte den Finger/.test(s.innerHTML)) s.innerHTML = s.innerHTML.replace(/Hold your finger on anything in the menus to see what it does\.|Halte den Finger auf etwas in den Menüs, um zu sehen, was es bewirkt\./, RL('Right-click anything in the menus to see what it does.', 'Rechtsklick auf etwas in den Menüs zeigt, was es bewirkt.')); });
    const keys = `<div><i style="--c:var(--gold)">${svg('cog', 2)}</i><span><b>${RL('Keys.', 'Tasten.')}</b> ${RL('Esc goes back or pauses, Enter presses the main button, Alt+Enter switches fullscreen.', 'Esc geht zurück oder pausiert, Enter drückt den Hauptknopf, Alt+Enter schaltet das Vollbild um.')}</span></div>`;
    const how = modal.querySelector('.how'); if (how) how.insertAdjacentHTML('beforeend', keys);
  }; A.how = openHow; }

  // ---------------------------------------------------------------- glitches
  // a first-run tip never stays over a fight, and its hole follows a resized window
  { const _sl = startLevel; startLevel = function () { document.querySelectorAll('.vcoach').forEach((e) => e.remove()); return _sl.apply(this, arguments); }; }
  window.addEventListener('resize', () => { const co = document.querySelector('.vcoach'); if (co) co.remove(); });

  // ---------------------------------------------------------------- the look
  { const st = document.createElement('style'); st.textContent = `
html.pc #app{max-width:none!important;width:100%;box-shadow:none!important}
html.pc #deskbg{display:none!important}
html.pc body{background:#000}
html.pc .screen{padding-left:max(18px,calc((100% - 900px) / 2));padding-right:max(18px,calc((100% - 900px) / 2))}
html.pc .screen,html.pc .modal-bg>.dialog,html.pc #fireov .fire-panel,html.pc .hud-top,html.pc #toast,html.pc .vcoach .vc-card{zoom:var(--pcui,1)}
html.pc .modal-bg .dialog{max-width:min(640px,94vw)}
html.pc .modal-bg .dialog.pc-set{max-width:min(720px,94vw);max-height:calc(92vh / var(--pcui,1));overflow-y:auto}
html.pc .nodepanel{left:50%;right:auto;width:min(760px,calc(100% - 24px));transform:translateX(-50%)}
html.pc .hud-top{max-width:1100px;margin-left:auto;margin-right:auto;left:0;right:0}
@media (min-width:700px){
html.pc #fireov .fire-panel.big{zoom:calc(var(--pcui,1) * 1.2);width:min(900px,calc(96vw / var(--pcui,1) / 1.2))}
html.pc #fireov .fire-panel.hub{width:min(1320px,calc(96vw / var(--pcui,1)))}
html.pc #fireov .fire-panel.hub .bf-head h2{font-size:26px}
html.pc #fireov .fire-panel.hub .bf-stats{width:min(760px,100%);margin-left:auto;margin-right:auto}
html.pc #fireov .fire-panel.hub .bf-lv{width:96px}html.pc #fireov .fire-panel.hub .bf-lv b{font-size:46px}html.pc #fireov .fire-panel.hub .bf-lv small{font-size:11px}
html.pc #fireov .fire-panel.hub .bf-souls .souls-n{font-size:22px}html.pc #fireov .fire-panel.hub .bf-hp .hrt{width:34px;height:33px}
html.pc #fireov .fire-panel.hub .shrine{height:calc(min(42vh,460px) / var(--pcui,1));gap:24px;margin:0 0 18px}
html.pc #fireov .fire-panel.hub .npc b{font-size:13px;padding:5px 12px}
html.pc #fireov .fire-panel.hub .npc::before{bottom:30px}
html.pc #fireov .fire-panel.hub .npc .npc-spr{height:calc(100% - 32px)}
html.pc #fireov .fire-panel.hub .bf-grid{gap:12px}
html.pc #fireov .fire-panel.hub .bf-tile{aspect-ratio:auto;height:116px;gap:10px;cursor:pointer}
html.pc #fireov .fire-panel.hub .bf-ico{width:38px;height:38px}
html.pc #fireov .fire-panel.hub .bf-grid .bf-lbl{font-size:13px;letter-spacing:.1em}
}
.pc-gfx{display:flex;flex-direction:column;gap:2px;margin:6px 0 4px}
.pc-h{margin:10px 0 4px;padding-bottom:4px;border-bottom:1px solid var(--line);font:600 12px var(--serif);letter-spacing:.24em;text-transform:uppercase;color:var(--gold)}
.pc-row .seg{flex-shrink:0}.pc-seg button{min-width:44px;cursor:pointer}
.pc-seg button:hover:not(.on){color:var(--text);background:rgba(255,255,255,.04)}
#pcfps{position:fixed;bottom:6px;left:8px;z-index:100001;display:none;padding:2px 7px;font:600 12px/1.4 ui-monospace,Consolas,monospace;color:#9fe39f;background:rgba(0,0,0,.6);border:1px solid rgba(160,230,160,.3);pointer-events:none}
#pcfps.on{display:block}
html.fx-low .win-bg,html.fx-low .kember,html.fx-low .kflare,html.fx-low .vq-txt,html.fx-low .vq-band{animation:none!important}
html.fx-low .kember{display:none}
`; document.head.appendChild(st); }

  pcFx(); pcFpsShow(); pcRedraw();
}
