'use strict';
// =====================================================================
// SILENT SOULS v71 - launch: the studio's mark before the title, the game's new name and title, a Barrage that
// always keeps its open lane open, and no more Practice.
// =====================================================================

// ---------------------------------------------------------------- 1. the name
// The game is called Silent Souls now. The title on the main menu is the user's own lettering (art/ui/title.webp, the
// black of the picture made transparent). "Silent Prayer" stays only as the name of the people's prayer in the story.
document.title = 'Silent Souls';
function ssLogo() {
  const lg = document.querySelector('.ds-logo');
  if (lg && !lg.querySelector('.ss-title')) lg.innerHTML = '<h1 class="ss-title" aria-label="Silent Souls"><img src="art/ui/title.webp" alt="Silent Souls" draggable="false"></h1>';
}

// ---------------------------------------------------------------- 2. no Practice
// The plate on the title is taken away; the rest of the menu closes up behind it.
{ const _showTitleL = showTitle;
  showTitle = function (...a) {
    const r = _showTitleL.apply(this, a);
    ssLogo();
    const g = document.querySelector('.ds-grid'), p = g && g.querySelector('[data-a="practice"]');
    if (p) { p.remove(); g.classList.toggle('odd', g.children.length % 2 === 1); [...g.children].forEach((el, i) => el.style.setProperty('--i', i + 1)); }
    return r;
  }; }
A.practice = () => {};
{ const g = document.querySelector('.ds-grid'), p = g && g.querySelector('[data-a="practice"]'); // the title may already be up
  if (p) { p.remove(); g.classList.toggle('odd', g.children.length % 2 === 1); }
  ssLogo(); }

// ---------------------------------------------------------------- 2b. TEMPORARY: Boss Rush and Path of the Mighty open
// The user is testing the two modes that normally open once the game is finished. While SS_OPEN_MODES is true they show
// on the title for everyone. The unlock is never written to a save: the real "finished" flag is kept and saved as it
// was, so setting this back to false locks them again for anyone who has not finished the game.
const SS_OPEN_MODES = false; // v74: locked again (user: only after beating the game)
if (SS_OPEN_MODES) {
  let realBeaten = !!unlocks.beaten; delete unlocks.beaten;
  Object.defineProperty(unlocks, 'beaten', { get: () => true, set: (v) => { realBeaten = !!v; }, enumerable: false, configurable: true });
  Object.defineProperty(unlocks, 'toJSON', { value() { const o = Object.assign({}, this); if (realBeaten) o.beaten = true; return o; }, enumerable: false, configurable: true });
  if (document.querySelector('.title-scr') && !run) showTitle(); // the title may already be up without them
}

// ---------------------------------------------------------------- 3. the Barrage keeps its open lane open
// Alone, the Barrage always leaves a way through (checked: every path a heart could take, 120 random starts, down to
// 45 units/s). It went wrong when it began while the last attack's shots were still in the box: about one new attack
// in eleven starts with some left over (Sleet even had shots still queued), and one of them sitting in the only open
// lane closed it. Now every other shot bursts as the Barrage begins, and any that appears while it runs bursts at once.
{ const B = SET.barrage, _spB = B.spawn, _upB = B.upd;
  const strays = () => {
    for (let i = W.bullets.length - 1; i >= 0; i--) {
      const b = W.bullets[i];
      if (b.rect) burstParts(clamp(b.x + b.w / 2, 0, 100), clamp(b.y + b.h / 2, 0, 100), 3, '#ffb070', 18, .4);
      else if (b.x > -2 && b.x < 102 && b.y > -2 && b.y < 102) burstParts(b.x, b.y, 3, '#ffb070', 18, .4);
      W.bullets.splice(i, 1);
    }
  };
  B.spawn = function (...a) { if (W.bullets.length) { popAllBullets(); Snd.burst(); } return _spB.apply(this, a); };
  B.upd = function (z, h) { if (W.bullets.length) strays(); return _upB.call(this, z, h); };
}

// ---------------------------------------------------------------- 4. the studio's mark
// The CelikBuilds eye (art/intro.mp4, and a tall cut for phones, art/intro_p.mp4) plays once each time the game is
// opened, before the title. A tap skips it. A reload within the same visit (an update) does not show it again. If the
// phone will not play it (Low Power Mode stops videos from starting by themselves), the title shows at once.
(function ssIntro() {
  const el = document.getElementById('intro'); if (!el) return;
  let seen = false;
  try { seen = sessionStorage.getItem('ssIntro') === '1'; sessionStorage.setItem('ssIntro', '1'); } catch (e) { /* private mode: play it */ }
  if (seen) { el.remove(); return; }
  const v = document.createElement('video');
  v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto';
  v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
  v.src = innerHeight > innerWidth ? 'art/intro_p.mp4' : 'art/intro.mp4';
  el.appendChild(v);
  let done = false, guard = 0;
  const end = () => {
    if (done) return; done = true; clearTimeout(guard);
    el.classList.add('out'); setTimeout(() => el.remove(), 650);
    const t = document.querySelector('.title-scr'); // the title's own entrance plays again as the eye fades
    if (t && t.getAnimations) try { t.getAnimations({ subtree: true }).forEach((an) => { an.currentTime = 0; }); } catch (e) { /* older engines: it stays as it is */ }
  };
  guard = setTimeout(end, 3500); // it never got going
  v.addEventListener('playing', () => { clearTimeout(guard); guard = setTimeout(end, (v.duration || 4) * 1000 + 1200); }, { once: true });
  v.addEventListener('ended', end); v.addEventListener('error', end);
  el.addEventListener('pointerdown', end);
  const p = v.play(); if (p && p.catch) p.catch(end);
})();
