'use strict';
// =====================================================================
// SILENT PRAYER v36 - weight: every blow lands, every fall is felt.
//  - a hit on a foe stops time for a breath, a white slash cuts across it, a ring rolls out, a low thump under the steel
//  - a hit on you: the arena kicks, the red bruise closes in (G.flash), a ring bursts from your heart, the bar shudders
//  - a felled foe: the killing blow holds the world still, a flash and a shockwave; when it crumbles, the old games'
//    golden banner across the whole screen with its own sound, then the spoils over the darkened chapter
//  - a lit bonfire: a flare of warm light and a rush of embers under the banner
//  - your heart shows the ring that counts: what touches the ring hurts, nothing outside it does
// =====================================================================

const WG = { fx: [], freeze: 0, lastWorld: 1 };
// the arena canvas jolts (a quick zoom), cheap on the phone: one CSS transform
function wgPunch(k = 1.03, ms = 200) {
  if (!settings.shake || !cv.animate) return;
  cv.animate([{ transform: `scale(${k})` }, { transform: 'scale(1)' }], { duration: ms, easing: 'cubic-bezier(.2,.8,.3,1)' });
}
// effects drawn over the foe (screen pixels): slashes and rings
function wgSlash(col, big) {
  const a = (Math.random() < .5 ? -1 : 1) * rand(.5, .95), s = bossA.size;
  WG.fx.push({ k: 'slash', x: bossA.cx + rand(-.12, .12) * s, y: bossA.cy + rand(-.18, .08) * s, a, len: s * (big ? 1.5 : 1.15), w: big ? 7 : 4.5, col, t: 0, life: big ? .3 : .22 });
  WG.fx.push({ k: 'ring', x: bossA.cx, y: bossA.cy, r0: s * .18, r1: s * (big ? 1.05 : .75), w: big ? 5 : 3, col, t: 0, life: big ? .42 : .3 });
  if (WG.fx.length > 14) WG.fx.splice(0, WG.fx.length - 14);
}
const _drawBossAreaW = drawBossArea;
drawBossArea = function (c, dpr) {
  _drawBossAreaW(c, dpr);
  if (!WG.fx.length) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (const f of WG.fx) {
    const k = clamp(f.t / f.life, 0, 1);
    if (f.k === 'slash') { // a cut: it opens in a flash along its line, then thins and fades
      const grow = clamp(f.t / .05, 0, 1), fade = 1 - clamp((k - .25) / .75, 0, 1), L = f.len * grow, w = f.w * (1 - k * .7);
      c.save(); c.translate(f.x, f.y); c.rotate(f.a);
      c.globalAlpha = .55 * fade; c.strokeStyle = f.col; c.lineWidth = w * 2.6; c.beginPath(); c.moveTo(-L / 2, 0); c.lineTo(L / 2, 0); c.stroke();
      c.globalAlpha = fade; c.strokeStyle = '#ffffff'; c.lineWidth = w; c.beginPath(); c.moveTo(-L / 2, 0); c.lineTo(L / 2, 0); c.stroke();
      c.restore();
    } else if (f.k === 'ring') {
      const r = lerp(f.r0, f.r1, 1 - Math.pow(1 - k, 3));
      c.globalAlpha = (1 - k) * .8; c.strokeStyle = f.col; c.lineWidth = f.w * (1 - k) + .5; c.beginPath(); c.arc(f.x, f.y, r, 0, TAU); c.stroke();
    }
  }
  c.restore();
};

// ---- a blow lands on the foe
const _bossHitW = bossHit;
bossHit = function (dmg, col, quiet) {
  const B = R && R.boss, live = B && B.hp > 0 && G.phase === 'play';
  _bossHitW(dmg, col, quiet);
  if (!live || quiet) return;
  const weak = R && R.elHit && R.elHit.weak && G.time - R.elHit.t < .02, big = weak || dmg > stats.ar * 1.7;
  if (G.phase === 'play') G.hitstop = Math.max(G.hitstop, big ? .045 : .022);
  Snd.impact(big ? 1.6 : 1);
  wgSlash(weak ? R.elHit.col : col || '#ffe6b8', big);
  if (big) wgPunch(1.018, 160);
};

// ---- a blow lands on you
const _hurtW = hurt;
hurt = function (...a) {
  const hp0 = run && run.hp, took = _hurtW.apply(this, a);
  if (took && run && run.hp < hp0) {
    wgPunch(1.035, 230); Snd.impact(1.8);
    WG.heart.push({ x: H.x, y: H.y, t: 0, life: .45 });
    const bar = document.getElementById('hHP'); if (bar && bar.animate) bar.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(0)' }], { duration: 320, easing: 'ease-out' });
  }
  return took;
};
WG.heart = [];

// ---- your heart: the ring that counts, and the burst when you are hit (box units)
const _drawHeartW = drawHeart;
drawHeart = function (c) {
  _drawHeartW(c);
  if (!R || !stats) return;
  for (let i = WG.heart.length - 1; i >= 0; i--) { const f = WG.heart[i]; if (f.t > f.life) { WG.heart.splice(i, 1); continue; }
    const k = f.t / f.life; c.strokeStyle = `rgba(255,70,60,${(.8 * (1 - k)).toFixed(3)})`; c.lineWidth = 1.2 * (1 - k) + .2; c.beginPath(); c.arc(f.x, f.y, 2 + k * 11, 0, TAU); c.stroke(); }
  if (G.phase !== 'play' && G.phase !== 'ready' && G.phase !== 'paused') return;
  const hr = HIT_R * stats.hitMul, pulse = .32 + .1 * Math.sin(G.time * 4);
  c.strokeStyle = `rgba(255,238,214,${pulse.toFixed(3)})`; c.lineWidth = .26; c.beginPath(); c.arc(H.x, H.y, hr, 0, TAU); c.stroke();
};

// ---- the foe falls
const _bossDefeatW = bossDefeat;
bossDefeat = function () {
  _bossDefeatW();
  WG.freeze = .4; WG.felled = false;
  G.flash = Math.max(G.flash, .2); wgPunch(1.06, 520); Snd.impact(2.6);
  const s = bossA.size; WG.fx.push({ k: 'ring', x: bossA.cx, y: bossA.cy, r0: s * .2, r1: s * 2.2, w: 9, col: '#fff2d8', t: 0, life: .8 });
  WG.fx.push({ k: 'slash', x: bossA.cx, y: bossA.cy, a: -.7, len: s * 2.2, w: 9, col: '#ffffff', t: 0, life: .5 });
  const fl = document.createElement('div'); fl.className = 'wg-white'; app.appendChild(fl); setTimeout(() => fl.remove(), 900);
};
const _updateW = update;
update = function (rdt) {
  const ph = G.phase, pe = G.endT;
  let dt = rdt;
  if (WG.freeze > 0 && ph === 'bossdie') { WG.freeze -= rdt; dt = rdt * .08; } // the killing blow: the world holds still for a breath
  _updateW(dt);
  for (let i = WG.fx.length - 1; i >= 0; i--) { const f = WG.fx[i]; f.t += rdt; if (f.t > f.life) WG.fx.splice(i, 1); }
  for (const f of WG.heart) f.t += rdt;
  if (ph === 'bossdie' && G.phase === 'bossdie' && !WG.felled) { // as it crumbles: the banner
    const L = G.longDeath ? 9.4 : 7.6, bEnd = L - 4.6;
    if (pe < bEnd && G.endT >= bEnd) { WG.felled = true; vanquishBanner(); }
  }
};
// the old games' banner: a dark band across the whole screen, the words in gold, a deep toll under them
function vanquishBanner() {
  if (!R || !R.boss) return;
  const king = R.boss.def.king != null, secret = !!(R.cfg && R.cfg.secret), txt = secret ? tl('Horror Unmade') : king ? tl('King Silenced') : tl('Foe Vanquished');
  document.querySelectorAll('.vanq').forEach((e) => e.remove());
  const el = document.createElement('div'); el.className = 'vanq' + (king || secret ? ' great' : '');
  el.innerHTML = `<div class="vq-band"></div><span class="vq-txt">${txt}</span>`;
  app.appendChild(el); Snd.victory(king || secret); buzz([30, 40, 90]);
  const t = el.querySelector('.vq-txt'); let fs = parseFloat(getComputedStyle(t).fontSize) || 34;
  for (let i = 0; i < 20 && t.scrollWidth > app.clientWidth * .9; i++) { fs *= .93; t.style.fontSize = fs + 'px'; }
  setTimeout(() => el.classList.add('out'), 3400); setTimeout(() => el.remove(), 4400);
}

// ---- the spoils: over the darkened chapter, the foe's name, the souls, then what it left behind
const _onLevelWonW = onLevelWon;
onLevelWon = function () { WG.lastWorld = run ? run.world : 1; return _onLevelWonW(); };
const _showCashoutW = showCashout;
showCashout = function () {
  document.querySelectorAll('.vanq').forEach((e) => e.remove());
  _showCashoutW();
  const s = scr.querySelector('.win-scr'), C = G.cash; if (!s || !C) return;
  s.classList.add('ds-win');
  s.insertAdjacentHTML('beforebegin', `<div class="win-bg" style="background-image:url(art/bg/${String(clamp(WG.lastWorld, 1, FINAL_WORLD)).padStart(2, '0')}.webp)"></div>`);
  const h = s.querySelector('.win-h'); if (h && C.name) h.insertAdjacentHTML('beforebegin', `<div class="win-foe">${C.name}</div>`);
  const so = s.querySelector('.win-souls'); if (so) so.insertAdjacentHTML('beforebegin', `<div class="win-lbl">${tl('Souls received')}</div>`);
};

// ---- a bonfire is lit: warm light floods out and embers rush up under the banner
const _kindleBannerW = kindleBanner;
kindleBanner = function (then) {
  const fl = document.createElement('div'); fl.className = 'kflare'; app.appendChild(fl);
  for (let i = 0; i < 28; i++) { const e = document.createElement('i'); e.className = 'kember';
    e.style.setProperty('--x', `${rand(8, 92).toFixed(1)}%`); e.style.setProperty('--dx', `${rand(-40, 40).toFixed(0)}px`); e.style.setProperty('--d', `${rand(0, .9).toFixed(2)}s`); e.style.setProperty('--s', rand(.6, 1.6).toFixed(2));
    fl.appendChild(e); }
  setTimeout(() => fl.remove(), 3300);
  _kindleBannerW(then);
};

// ---------------------------------------------------------------- the look
{ const st = document.createElement('style'); st.textContent = `
.wg-white{position:absolute;inset:0;z-index:19;pointer-events:none;background:radial-gradient(circle at 50% 30%,rgba(255,250,235,.85),rgba(255,240,210,.25) 45%,rgba(255,240,210,0) 75%);animation:wgW .85s ease-out both}
@keyframes wgW{0%{opacity:0}8%{opacity:1}100%{opacity:0}}
.vanq{position:absolute;inset:0;z-index:62;display:grid;place-items:center;pointer-events:none}
.vanq .vq-band{position:absolute;left:0;right:0;top:50%;height:120px;margin-top:-60px;background:linear-gradient(90deg,rgba(0,0,0,0),rgba(0,0,0,.8) 16%,rgba(0,0,0,.8) 84%,rgba(0,0,0,0));animation:vqBand 1.1s ease-out both}
.vanq .vq-band::before,.vanq .vq-band::after{content:'';position:absolute;left:12%;right:12%;height:1px;background:linear-gradient(90deg,rgba(217,171,76,0),rgba(217,171,76,.55),rgba(217,171,76,0))}
.vanq .vq-band::before{top:14px}.vanq .vq-band::after{bottom:14px}
.vanq .vq-txt{position:relative;font:400 clamp(28px,8.6vw,40px)/1 var(--roman,var(--serif));letter-spacing:.16em;text-transform:uppercase;white-space:nowrap;color:#e9cf86;
  text-shadow:0 0 14px rgba(240,196,110,.6),0 0 38px rgba(200,140,40,.38),0 2px 3px #000;animation:vqTxt 1.8s cubic-bezier(.2,.7,.25,1) both}
.vanq.great .vq-txt{color:#f2d88e;text-shadow:0 0 18px rgba(255,210,120,.75),0 0 54px rgba(220,150,40,.5),0 2px 3px #000}
.vanq.out{animation:vqOut 1s ease-in both}
@keyframes vqBand{from{opacity:0;transform:scaleY(.6)}to{opacity:1;transform:none}}
@keyframes vqTxt{0%{opacity:0;transform:scale(1.12);letter-spacing:.34em;filter:blur(3px)}55%{opacity:1;filter:blur(0)}100%{opacity:1;transform:none;letter-spacing:.16em}}
@keyframes vqOut{to{opacity:0}}
#screen>.win-bg{position:absolute;inset:-8px;z-index:9;overflow:hidden;pointer-events:none;background:#000 center/cover no-repeat;filter:brightness(.5) saturate(.7);transform:scale(1.05);animation:winBg 9s ease-out both}
.win-scr.ds-win{background:transparent;overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch}
.ds-win>*{flex-shrink:0}
#screen>.win-bg::after{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 0%,rgba(0,0,0,.55) 70%,rgba(0,0,0,.85) 100%)}
@keyframes winBg{from{transform:scale(1.12)}to{transform:scale(1.04)}}
.ds-win .win-foe{font:italic 400 clamp(15px,4.4vw,18px) var(--body);letter-spacing:.06em;color:#b9aa8c;animation:fade 1.2s .1s backwards}
.ds-win .win-h{align-self:stretch;margin:2px -18px 4px;padding:16px 8px;font:400 clamp(26px,8.2vw,36px)/1.05 var(--roman,var(--serif));letter-spacing:.18em;color:#e9cf86;
  background:linear-gradient(90deg,rgba(0,0,0,0),rgba(0,0,0,.72) 16%,rgba(0,0,0,.72) 84%,rgba(0,0,0,0));
  text-shadow:0 0 14px rgba(240,196,110,.6),0 0 38px rgba(200,140,40,.36),0 2px 3px #000;animation:vqTxt 1.6s cubic-bezier(.2,.7,.25,1) both;position:relative}
.ds-win .win-h::before,.ds-win .win-h::after{content:'';position:absolute;left:14%;right:14%;height:1px;background:linear-gradient(90deg,rgba(217,171,76,0),rgba(217,171,76,.5),rgba(217,171,76,0))}
.ds-win .win-h::before{top:6px}.ds-win .win-h::after{bottom:6px}
.ds-win .win-lbl{margin-top:10px;font:600 11px var(--serif);letter-spacing:.32em;text-transform:uppercase;color:#a99878;animation:fade 1s .3s backwards}
.ds-win .win-souls b{color:#f4f1ea;text-shadow:0 0 16px rgba(170,205,255,.5),0 2px 3px #000}
.ds-win .note.spoil,.ds-win .drop{background:linear-gradient(90deg,rgba(6,5,4,.86),rgba(6,5,4,.55));border:0;border-top:1px solid rgba(217,171,76,.22);border-bottom:1px solid rgba(217,171,76,.22);border-left:2px solid rgba(217,171,76,.6);box-shadow:none;padding:8px 12px}
.ds-win .note.spoil small,.ds-win .drop small{color:#c8a860;letter-spacing:.24em}
.ds-win .note.spoil b,.ds-win .drop b{color:#efe6d2;font-size:15px}
.kflare{position:absolute;inset:0;z-index:59;pointer-events:none;overflow:hidden;background:radial-gradient(ellipse 80% 60% at 50% 58%,rgba(255,170,80,.5),rgba(255,110,40,.16) 40%,rgba(255,90,20,0) 70%);animation:kfl 2.9s ease-out both}
@keyframes kfl{0%{opacity:0;transform:scale(.7)}14%{opacity:1}60%{opacity:.75}100%{opacity:0;transform:scale(1.2)}}
.kember{position:absolute;left:var(--x);bottom:12%;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:#ffc070;box-shadow:0 0 6px 2px rgba(255,140,50,.8);opacity:0;transform:scale(var(--s));animation:kemb 2.3s var(--d) ease-out both}
@keyframes kemb{0%{opacity:0;transform:translate(0,0) scale(var(--s))}15%{opacity:1}100%{opacity:0;transform:translate(var(--dx),-62vh) scale(calc(var(--s) * .4))}}
`; document.head.appendChild(st); }

// ---- an older character met the five attributes: say once what happened to its points
{ const _showMapW = showMap;
  showMap = function (...a) {
    const r = _showMapW.apply(this, a);
    if (run && run.statNote && !run.rush) { delete run.statNote; saveRun();
      setTimeout(() => { if (modal.classList.contains('on')) return; sheetActs = [{ fn: closeModal }];
        openModal(`<div class="dialog"><h2 class="riso">${tl('Attributes changed')}</h2><p>${tl('Faith is now part of Intelligence, and Endurance is gone. Your Faith points were added to Intelligence and your Endurance points to Vigor, so your level stays the same.')}</p><button class="btn" data-a="sheet" data-i="0">${tl('Understood')}</button></div>`, true); }, 700); }
    return r;
  };
}
