'use strict';
// =====================================================================
// v45 · HEARTS. The health bar is gone: the Soul has hearts, three at first, up to ten through Vigor (one more at 20
// and every 4 after). Every hit takes one heart. Hearts are full at the start of every fight, so a death or a win
// always resets them; there are no flasks in fights and no resting at bonfires any more.
// Inside, one heart is HEART (100) points of run.hp, so a heal can fill part of a heart.
// =====================================================================
const HEART = 100;
const heartsFor = (vig) => clamp(3 + Math.floor(Math.max(0, vig - 15) / 5), 3, 8); // v70: one more at 20 Vigor and every 5 after, eight at most (ten made the late game too safe)
const HEAL_REF = 3 * HEART; // heals that used to give a share of the bar give that share of three hearts
const heartTxt = (v, sign = '+') => { const h = Math.round(Math.abs(v) / HEART * 10) / 10; return sign + (h >= 1 || !h ? Math.max(h, .1) : h) + '♥︎'; };

{ const _charStatsH = charStats; charStats = function (c) { const o = _charStatsH(c); if (c && c.stats) o.maxHP = heartsFor(c.stats.vig) * HEART; return o; }; }
// every fight starts with full hearts, and every hit costs exactly one
{ const _startLevelH = startLevel; startLevel = function (cfg) { if (run) { refreshStats(); run.hp = stats.maxHP; } const r = _startLevelH(cfg); if (R) R.dmg = HEART; if (G) G.hpLag = run && run.hp; return r; }; }
// no flasks lie in the arena any more
flaskTick = function () {};

// ---------------------------------------------------------------- the heart, painted once on canvas
let HEART_ART = null;
function heartShape(c) { // a heart in a -1..1 box, the cleft at the top
  c.beginPath(); c.moveTo(0, -.42);
  c.bezierCurveTo(-.08, -.86, -.62, -1.02, -.9, -.7); c.bezierCurveTo(-1.16, -.4, -1.02, .06, -.7, .38);
  c.bezierCurveTo(-.46, .62, -.16, .8, 0, .98);
  c.bezierCurveTo(.16, .8, .46, .62, .7, .38); c.bezierCurveTo(1.02, .06, 1.16, -.4, .9, -.7);
  c.bezierCurveTo(.62, -1.02, .08, -.86, 0, -.42); c.closePath();
}
function paintHeart(full) {
  const S = 112, cv = document.createElement('canvas'); cv.width = S; cv.height = Math.round(S * .94);
  const c = cv.getContext('2d'), sc = S * .4; c.translate(S / 2, cv.height / 2 + S * .02); c.scale(sc, sc);
  // a soft ember glow behind a living heart
  if (full) { const g = c.createRadialGradient(0, 0, .2, 0, 0, 1.3); g.addColorStop(0, 'rgba(255,70,40,.45)'); g.addColorStop(1, 'rgba(255,40,20,0)'); c.fillStyle = g; c.fillRect(-1.3, -1.3, 2.6, 2.6); }
  // the body: a deep garnet, lit from the upper left
  heartShape(c);
  const b = c.createRadialGradient(-.34, -.4, .05, -.1, -.05, 1.25);
  if (full) { b.addColorStop(0, '#ff8a66'); b.addColorStop(.22, '#e8352c'); b.addColorStop(.55, '#9c1018'); b.addColorStop(.85, '#4e050b'); b.addColorStop(1, '#2a0206'); }
  else { b.addColorStop(0, '#3a1c1c'); b.addColorStop(.5, '#1c0a0b'); b.addColorStop(1, '#0a0304'); }
  c.fillStyle = b; c.fill();
  // cut facets, like a cut garnet
  c.save(); heartShape(c); c.clip();
  const fx = -.05, fy = .12, rim = [[-.9, -.7], [-1.02, -.18], [-.62, .45], [0, .98], [.62, .45], [1.02, -.18], [.9, -.7], [0, -.42]];
  rim.forEach(([x, y], i) => { c.strokeStyle = full ? (i % 2 ? 'rgba(255,190,170,.1)' : 'rgba(40,0,4,.22)') : (i % 2 ? 'rgba(150,120,110,.06)' : 'rgba(0,0,0,.22)'); c.lineWidth = .02; c.beginPath(); c.moveTo(fx, fy); c.lineTo(x, y); c.stroke(); });
  c.save(); c.scale(.8, .8); c.translate(0, .04); heartShape(c); c.restore(); c.strokeStyle = full ? 'rgba(255,170,140,.2)' : 'rgba(160,130,110,.08)'; c.lineWidth = .035; c.stroke(); // an inner bevel
  c.fillStyle = full ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.02)'; c.beginPath(); c.moveTo(fx, fy); c.lineTo(-.9, -.7); c.lineTo(-.44, -.86); c.lineTo(0, -.42); c.closePath(); c.fill();
  if (!full) { // a cold, cracked heart
    c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = .06; c.beginPath(); c.moveTo(.02, -.4); c.lineTo(-.12, -.12); c.lineTo(.1, .12); c.lineTo(-.06, .4); c.lineTo(.04, .62); c.stroke();
    c.strokeStyle = 'rgba(170,130,110,.25)'; c.lineWidth = .02; c.beginPath(); c.moveTo(.06, -.4); c.lineTo(-.08, -.12); c.lineTo(.14, .12); c.lineTo(-.02, .4); c.stroke();
  }
  c.restore();
  // the shine
  if (full) {
    c.save(); c.translate(-.46, -.5); c.rotate(-.65); const s = c.createRadialGradient(0, 0, 0, 0, 0, .26); s.addColorStop(0, 'rgba(255,255,255,.95)'); s.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = s; c.scale(1, .5); c.beginPath(); c.arc(0, 0, .26, 0, TAU); c.fill(); c.restore();
    c.fillStyle = 'rgba(255,240,230,.85)'; c.beginPath(); c.arc(.5, -.52, .055, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,200,180,.35)'; c.lineWidth = .04; c.beginPath(); c.arc(0, -.05, .82, 2.2, 2.9); c.stroke();
  }
  // the setting: a black iron rim with a gilded edge
  heartShape(c); c.lineJoin = 'round';
  c.strokeStyle = '#120605'; c.lineWidth = .2; c.stroke();
  const gd = c.createLinearGradient(-1, -1, 1, 1);
  if (full) { gd.addColorStop(0, '#fbe6a6'); gd.addColorStop(.45, '#c99a46'); gd.addColorStop(1, '#6e4a18'); } else { gd.addColorStop(0, '#8a7454'); gd.addColorStop(.5, '#5a4630'); gd.addColorStop(1, '#2e2216'); }
  c.strokeStyle = gd; c.lineWidth = .075; c.stroke();
  // iron thorns on the rim, gilded at the edge
  for (const [x, y] of [[-1.04, -.28], [-.8, .27], [.8, .27], [1.04, -.28], [-.6, -.96], [.6, -.96]]) {
    const L = Math.hypot(x, y), ux = x / L, uy = y / L, px = -uy, py = ux;
    c.beginPath(); c.moveTo(x + ux * .2, y + uy * .2); c.lineTo(x + px * .07, y + py * .07); c.lineTo(x - px * .07, y - py * .07); c.closePath();
    c.fillStyle = full ? '#2a1a10' : '#1a120c'; c.fill(); c.strokeStyle = gd; c.lineWidth = .025; c.stroke();
  }
  // a small gilded thorn on the cleft and a bead at the tip
  c.fillStyle = gd; c.strokeStyle = '#120605'; c.lineWidth = .04;
  c.beginPath(); c.moveTo(0, -.66); c.lineTo(.09, -.44); c.lineTo(0, -.36); c.lineTo(-.09, -.44); c.closePath(); c.stroke(); c.fill();
  c.beginPath(); c.arc(0, 1.0, .07, 0, TAU); c.stroke(); c.fill();
  return cv.toDataURL('image/png');
}
function heartArt() {
  if (HEART_ART) return HEART_ART;
  try { HEART_ART = { full: paintHeart(true), empty: paintHeart(false) }; } catch (e) { HEART_ART = { full: '', empty: '' }; }
  const st = document.documentElement.style; st.setProperty('--hrt-f', `url(${HEART_ART.full})`); st.setProperty('--hrt-e', `url(${HEART_ART.empty})`);
  return HEART_ART;
}
// a row of hearts; a heal can fill part of one (it fills from the tip upwards)
function heartsHTML(cur, max, cls = '', breakAt = -1) {
  heartArt();
  const n = Math.max(1, Math.round(max / HEART)), v = clamp(cur / HEART, 0, n); let s = '';
  for (let i = 0; i < n; i++) { const f = clamp(v - i, 0, 1); s += `<i class="hrt${i === breakAt ? ' break' : ''}${f <= 0 ? ' off' : ''}"><b style="clip-path:inset(${((1 - f) * 100).toFixed(1)}% 0 0 0)"></b></i>`; }
  return `<span class="hearts ${cls}${n > 7 ? " many" : ""}" aria-label="${Math.ceil(v)} / ${n}">${s}</span>`;
}
hpBarHTML = function (cur, max, cls = '') { return `<div class="hpline ${cls}">${heartsHTML(max, max, cls === 'mini' ? 'mini' : '')}</div>`; }; // v63: outside a fight the hearts are always full (every fight starts full)

// in a fight: the hearts sit where the bar was; the one you lose cracks and falls away
{ const _updateHUDH = updateHUD;
  updateHUD = function () {
    _updateHUDH();
    if (!R || !run) return;
    let el = document.getElementById('hHearts');
    if (!el) { const bar = document.getElementById('hHP'); if (!bar) return; el = document.createElement('div'); el.id = 'hHearts'; bar.parentNode.insertBefore(el, bar); }
    const key = run.hp.toFixed(1) + '/' + stats.maxHP;
    if (el.dataset.k === key) return;
    const was = el.dataset.hp == null ? run.hp : +el.dataset.hp, lost = run.hp < was - 1 ? Math.floor(run.hp / HEART + 1e-6) : -1;
    el.dataset.k = key; el.dataset.hp = run.hp; el.innerHTML = heartsHTML(lost >= 0 ? was : run.hp, stats.maxHP, '', lost);
    if (lost >= 0) setTimeout(() => { if (el.dataset.k === key) el.innerHTML = heartsHTML(run.hp, stats.maxHP); }, 520);
  };
}

// the bonfire is no place to rest any more (the Rest tile and the flasks are gone from ui.js and shrine.js)
COACH.splice(0, COACH.length, ...COACH.filter(([sel]) => sel !== '#bfFlask').map(([sel, txt]) => [sel,
  sel === '#bfHp' ? 'Your <b>hearts</b>. Every hit takes one; when the last is gone, you die. Each fight starts with all of them. Vigor gives you more.'
    : sel === '.bf-grid' ? 'Everything else happens here: change your gear, look at your journey, or save and quit.' : txt]));

Object.assign(DE, {
  'Hearts': 'Herzen', 'hearts': 'Herzen',
  'Your <b>hearts</b>. Every hit takes one; when the last is gone, you die. Each fight starts with all of them. Vigor gives you more.': 'Deine <b>Herzen</b>. Jeder Treffer kostet eins; ist das letzte fort, stirbst du. Jeder Kampf beginnt mit allen. Vitalität gibt dir mehr.',
  'Everything else happens here: change your gear, look at your journey, or save and quit.': 'Alles andere geschieht hier: Ausrüstung wechseln, deine Reise ansehen oder speichern und beenden.',
  'Your <b>hearts</b>. Every hit takes one. Each fight starts with all of them; Vigor gives you more.': 'Deine <b>Herzen</b>. Jeder Treffer kostet eins. Jeder Kampf beginnt mit allen; Vitalität gibt dir mehr.',
});
// a win fills the hearts again at once (a death does it on waking at the fire, and every fight starts full anyway)
{ const _bossDefeatH = bossDefeat; bossDefeat = function (...a) { const r = _bossDefeatH.apply(this, a); if (run) { refreshStats(); run.hp = stats.maxHP; } return r; }; }
