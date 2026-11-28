'use strict';
// =====================================================================
// HEART SOULS - the gambler's den: slots, roulette, blackjack (souls only)
// Every play is paid for and resolved BEFORE its animation, then saved,
// so reloading the page can never re-roll or duplicate a prize.
// =====================================================================
const CASINO_GAMES = { slots: 'Slot Machine', roulette: 'Roulette', blackjack: 'Blackjack' };
const PLAY_COST = [.35, .6, .9]; // paid plays after the free one, as a share of a first foe's souls
const TIER_NAME = ['No luck', 'Small prize', 'Good prize', 'Big prize', 'JACKPOT'];

function casinoCost() { const C = run.casino; if (C.free > 0) return 0; return C.paid < PLAY_COST.length ? Math.round(soulsFor(run.world, 1, run.journey || 1) * PLAY_COST[C.paid] / 10) * 10 : null; }
function payForPlay() {
  const C = run.casino, cost = casinoCost();
  if (cost === null) { deny(tl('The den is closing. No more plays.')); return false; }
  if (run.souls < cost) { deny(tl('Not enough souls for another play.')); return false; }
  if (C.free > 0) C.free--; else { run.souls -= cost; C.paid++; }
  return true;
}
function lockedCosmetics() {
  const out = [];
  for (const id of Object.keys(SKINS)) if (!SKINS[id].secret && !unlocks.skins.includes(id)) out.push(['skins', id]);
  for (const id of Object.keys(TRAILS)) if (!unlocks.trails.includes(id)) out.push(['trails', id]);
  return out;
}
// applies the prize to the character and returns a description of it
function grantPrize(tier) {
  const got = [], w = run.world, j = run.journey || 1, top = maxRarAt(w, j);
  const souls = (k) => { const v = Math.round(soulsFor(w, 1, j) * k / 10) * 10; run.souls += v; got.push({ kind: 'souls', v }); };
  const item = (r) => { const d = rollDrop(Math.min(r, top)); if (d) { giveItem(d[0], d[1]); got.push({ kind: d[0], id: d[1] }); } else souls(r * .6); };
  const cosmetic = () => { const l = lockedCosmetics(); if (!l.length) { souls(1); return; } const [k, id] = pick(l); unlock(k, id); got.push({ kind: k, id }); };
  if (tier === 1) { if (Math.random() < .6) souls(.8); else item(1); }
  else if (tier === 2) item(2);
  else if (tier === 3) { item(3); if (Math.random() < .4) cosmetic(); }
  else if (tier === 4) { item(5); cosmetic(); }
  return got;
}
const gotName = (g) => g.kind === 'souls' ? tl('{0} souls', fmt(g.v)) : g.kind === 'weapon' ? WEAPONS[g.id].name : g.kind === 'spell' ? SPELLS[g.id].name : g.kind === 'skins' ? tl('{0} heart', SKINS[g.id].name) : tl('{0} hit effect', TRAILS[g.id].name);
function prizeHTML(got) {
  return got.map((g) => `<div class="cas-got">${itemArt(g.kind === 'souls' ? 'souls' : g.kind, g.id, 48)}<b>${gotName(g)}</b></div>`).join('');
}
function casinoResultHTML(tier, got, extra = '') {
  const names = got.map(gotName).join(' + ');
  const col = tier === 0 ? 'var(--dim)' : tier === 4 ? 'var(--gold)' : 'var(--text)';
  const head = extra ? extra.trim() : TIER_NAME[tier];
  return `<div style="color:${col}">${head}<small>${tier ? `${TIER_NAME[tier]}: ${names}` : tl('Nothing this time.')}</small></div>`;
}
function casinoFooter(busy) {
  const cost = casinoCost(), label = cost === null ? tl('Closed') : cost === 0 ? tl('Free play') : `${tl('Play')} <span class="pr">${fmt(cost)}</span>`;
  return `<div class="row"><button class="btn ghost" data-a="casleave" ${busy ? 'disabled' : ''}>${tl('Leave')}</button>
    <button class="btn gold ${cost === null || (cost > 0 && run.souls < cost) || busy ? 'off' : ''}" data-a="casplay" id="casPlay">${label}</button></div>`;
}
function prizeTable(rows) { return `<div class="prizes">${rows.map(([a, b]) => `<span>${tl(a)}</span><b>${b ? tl(b) : ''}</b>`).join('')}</div>`; }

// ---------------------------------------------------------------- screen
let casBusy = false;
function showCasino() {
  leaveArena(); R = null; run.screen = 'casino'; saveRun(); Snd.setMusic('casino'); casBusy = false;
  const C = run.casino;
  let body = '';
  if (C.game === 'slots') body = slotsHTML();
  else if (C.game === 'roulette') body = rouletteHTML();
  else body = blackjackHTML();
  show(`<div class="screen cas-scr">
    ${topbar()}
    <div class="sec-h"><span class="riso">${CASINO_GAMES[C.game]}</span><small>${tl('gambler’s den')}</small></div>
    ${body}
    <div id="casFoot">${casinoFooter(false)}</div>
  </div>`);
  if (C.game === 'roulette') drawWheel(0, null);
  if (C.game === 'blackjack' && C.bj && !C.bj.over) setFoot(true);
}
function refreshTopbar() { const tb = $('.topbar'); if (tb) tb.outerHTML = topbar(); }
function setFoot(busy) { const f = $('#casFoot'); if (!f) return; if (run.casino.game === 'blackjack' && run.casino.bj && !run.casino.bj.over) f.innerHTML = bjButtons(); else f.innerHTML = casinoFooter(busy); }

// ---------------------------------------------------------------- slots
const SYMS = [{ id: 'cherry', w: 30, col: '#ff7a8a' }, { id: 'coin', w: 25, col: '#ffc23d' }, { id: 'sword', w: 20, col: '#4cc3ff' }, { id: 'heart', w: 15, col: '#ff4060' }, { id: 'goblin', w: 7, col: '#47f0bd' }, { id: 'seven', w: 3, col: '#a57cff' }];
// the reels show relics of the old kingdom: a flask, a coin of souls, a sword, a heart, a gargoyle, the crown
const SYM_ART = { cherry: 'w/flask', coin: 'tq/jackpot', sword: 'w/knightsword', heart: 'hs/classic', goblin: 'hz/garg0', seven: 'ui/crown' };
const symHTML = (s) => `<div class="sym"><img src="art/${SYM_ART[s.id]}.webp" alt="" draggable="false"></div>`;
function slotsHTML() {
  return `<div class="cas-table slots-bg">
    ${prizeTable([['3 × crown', 'Legendary item + keepsake'], ['3 × heart/sword/gargoyle', 'Rare item'], ['3 × flask/coin', 'Uncommon item'], ['Any pair', 'Souls or a common item']])}
    <div class="reels">${[0, 1, 2].map((i) => `<div class="reel"><div class="strip" id="strip${i}">${symHTML(SYMS[i])}</div></div>`).join('')}</div>
    <div class="cas-result" id="casRes">${tl('Pull the lever!')}</div>
    <div class="reward" id="casRew"></div></div>`;
}
function slotsPlay() {
  const res = [0, 1, 2].map(() => weighted(SYMS, (s) => s.w));
  const ids = res.map((s) => s.id);
  let tier = 0;
  if (ids[0] === ids[1] && ids[1] === ids[2]) tier = ids[0] === 'seven' ? 4 : ['heart', 'sword', 'goblin'].includes(ids[0]) ? 3 : 2;
  else if (ids[0] === ids[1] || ids[1] === ids[2] || ids[0] === ids[2]) tier = 1;
  const got = grantPrize(tier); saveRun();
  casBusy = true; setFoot(true); $('#casRes').innerHTML = '…'; $('#casRew').innerHTML = '';
  const symH = $('.reel').getBoundingClientRect().height;
  res.forEach((final, i) => {
    const strip = $('#strip' + i), n = 18 + i * 6;
    let html = ''; for (let k = 0; k < n; k++) html += symHTML(pick(SYMS)); html += symHTML(final);
    strip.innerHTML = html; strip.style.transition = 'none'; strip.style.transform = 'translateY(0)';
    void strip.offsetWidth;
    strip.style.transition = `transform ${1.1 + i * .45}s cubic-bezier(.15,.85,.25,1.02)`;
    strip.style.transform = `translateY(${-n * symH}px)`;
    setTimeout(() => Snd.stop(), (1.1 + i * .45) * 1000);
  });
  let ticks = 0; const tk = setInterval(() => { Snd.slotTick(); if (++ticks > 24) clearInterval(tk); }, 80);
  setTimeout(() => {
    casBusy = false;
    if (!$('#casRes')) return;
    $('#casRes').innerHTML = casinoResultHTML(tier, got);
    $('#casRew').innerHTML = prizeHTML(got); 
    tier === 4 ? Snd.jackpot() : tier ? Snd.win() : Snd.lose(); if (tier) buzz(tier * 15);
    refreshTopbar(); setFoot(false);
  }, 2150);
}

// ---------------------------------------------------------------- roulette
const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const numCol = (n) => n === 0 ? '#2e5a3a' : REDS.has(n) ? '#7a1a16' : '#16120e';
let rouBet = { type: 'red', n: 17 };
function rouletteHTML() {
  const bets = [['red', tl('Red')], ['black', tl('Black')], ['d1', '1–12'], ['d2', '13–24'], ['d3', '25–36'], ['num', tl('Number')]];
  return `<div class="cas-table roul-bg" style="justify-content:flex-start">
    ${prizeTable([['Red / Black (18 in 37)', 'Souls or a common item'], ['A dozen (12 in 37)', 'Uncommon item'], ['One number (1 in 37)', 'Legendary item + keepsake']])}
    <canvas class="wheel" id="wheel"></canvas>
    <div class="cas-result" id="casRes">${tl('Pick a bet, then spin.')}</div>
    <div class="reward" id="casRew"></div>
    <div class="betgrid">${bets.map(([k, l]) => `<button class="btn small ${rouBet.type === k ? 'gold' : 'ghost'}" data-a="roubet" data-k="${k}">${l}${k === 'num' ? ' ' + rouBet.n : ''}</button>`).join('')}</div>
    ${rouBet.type === 'num' ? `<div class="numgrid">${Array.from({ length: 37 }, (_, n) => `<button style="background:${numCol(n)}" class="${rouBet.n === n ? 'on' : ''}" data-a="rounum" data-k="${n}">${n}</button>`).join('')}</div>` : ''}
  </div>`;
}
function drawWheel(rot, ballAt) {
  const cvw = $('#wheel'); if (!cvw) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2), S = cvw.getBoundingClientRect().width || 220;
  if (cvw.width !== Math.round(S * dpr)) { cvw.width = Math.round(S * dpr); cvw.height = Math.round(S * dpr); }
  const c = cvw.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, S, S);
  const cx = S / 2, cy = S / 2, R0 = S / 2 - 4, seg = TAU / WHEEL.length;
  { const g = c.createRadialGradient(cx, cy, R0 * .6, cx, cy, R0); g.addColorStop(0, '#4a2e18'); g.addColorStop(1, '#1e120a'); c.fillStyle = g; } // old oak, iron-bound
  c.beginPath(); c.arc(cx, cy, R0, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = '#6a5a44'; c.stroke();
  for (let i = 0; i < WHEEL.length; i++) {
    const a0 = rot + i * seg - Math.PI / 2 - seg / 2;
    c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R0 - 8, a0, a0 + seg); c.closePath(); c.fillStyle = numCol(WHEEL[i]); c.fill();
    c.strokeStyle = 'rgba(200,170,110,.35)'; c.lineWidth = .8; c.stroke();
    c.save(); c.translate(cx, cy); c.rotate(a0 + seg / 2); c.fillStyle = '#e8d8b0'; c.font = `600 ${Math.max(7, S * .042)}px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.translate(R0 - 20, 0); c.rotate(Math.PI / 2); c.fillText(String(WHEEL[i]), 0, 0); c.restore();
  }
  { const g = c.createRadialGradient(cx - R0 * .12, cy - R0 * .14, 2, cx, cy, R0 * .42); g.addColorStop(0, '#d8b868'); g.addColorStop(.6, '#8a6828'); g.addColorStop(1, '#3a2a10'); c.fillStyle = g; }
  c.beginPath(); c.arc(cx, cy, R0 * .42, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#2a1e0c'; c.beginPath(); c.arc(cx, cy, R0 * .14, 0, TAU); c.fill(); c.strokeStyle = '#b8903a'; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = '#d9ab4c'; c.beginPath(); c.moveTo(cx - 9, 1); c.lineTo(cx + 9, 1); c.lineTo(cx, 16); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  if (ballAt) { c.fillStyle = '#d8d2c4'; c.beginPath(); c.arc(cx + Math.cos(ballAt.a) * ballAt.r * R0, cy + Math.sin(ballAt.a) * ballAt.r * R0, 5, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); }
}
function roulettePlay() {
  const idx = randi(0, 36), n = WHEEL[idx], b = rouBet;
  let win = false, tier = 0;
  if (b.type === 'red') win = REDS.has(n); else if (b.type === 'black') win = n !== 0 && !REDS.has(n);
  else if (b.type === 'num') win = n === b.n; else { const lo = { d1: 1, d2: 13, d3: 25 }[b.type]; win = n >= lo && n <= lo + 11; }
  if (win) tier = b.type === 'num' ? 4 : (b.type === 'red' || b.type === 'black') ? 1 : 2;
  const got = grantPrize(tier); saveRun();
  casBusy = true; setFoot(true); $('#casRes').innerHTML = tl('Spinning…'); $('#casRew').innerHTML = '';
  const seg = TAU / WHEEL.length, endRot = -idx * seg + TAU * 5, dur = 3400, t0 = performance.now();
  let lastSeg = -1;
  const step = (now) => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    const rot = endRot * e, ba = -Math.PI / 2 - (1 - e) * TAU * 3, br = lerp(.86, .7, e);
    drawWheel(rot, { a: ba, r: br });
    const s = Math.floor(rot / seg); if (s !== lastSeg) { lastSeg = s; if (k < .97) Snd.ball(); }
    if (k < 1 && $('#wheel')) requestAnimationFrame(step);
    else {
      casBusy = false;
      if (!$('#casRes')) return;
      $('#casRes').innerHTML = casinoResultHTML(tier, got, tl('The ball lands on {0}', `<span style="color:${n === 0 ? '#47f0bd' : REDS.has(n) ? '#ff6a7f' : '#f4ead5'}">${n}</span>`));
      $('#casRew').innerHTML = prizeHTML(got);  
      tier === 4 ? Snd.jackpot() : tier ? Snd.win() : Snd.lose(); if (tier) buzz(tier * 15);
      refreshTopbar(); setFoot(false);
    }
  };
  requestAnimationFrame(step);
}

// ---------------------------------------------------------------- blackjack
const SUITS = ['♠', '♥', '♦', '♣'], RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
function handValue(h) { let v = 0, aces = 0; for (const c of h) { const r = c.slice(0, -1); if (r === 'A') { aces++; v += 11; } else v += ['J', 'Q', 'K'].includes(r) ? 10 : +r; } while (v > 21 && aces) { v -= 10; aces--; } return v; }
function cardDOM(c, hidden, i) {
  if (hidden) return `<div class="pcard back" style="animation-delay:${i * .08}s"></div>`;
  const s = c.slice(-1), r = c.slice(0, -1), red = s === '♥' || s === '♦';
  return `<div class="pcard ${red ? 'red' : ''}" style="animation-delay:${i * .08}s"><span>${r}</span><span class="su">${s}</span></div>`;
}
function blackjackHTML() {
  const bj = run.casino.bj;
  const dealer = bj ? bj.d.map((c, i) => cardDOM(c, !bj.over && i === 1, i)).join('') : '';
  const player = bj ? bj.p.map((c, i) => cardDOM(c, false, i)).join('') : '';
  const dv = bj ? (bj.over ? handValue(bj.d) : '?') : '';
  return `<div class="cas-table">
    ${prizeTable([['Blackjack (21 in 2 cards)', 'Rare item'], ['Beat the dealer', 'Uncommon item'], ['Push (tie)', 'Souls or a common item'], ['Dealer draws to 17', '']])}
    <div class="hand-lbl">${tl('Dealer')}<b>${dv}</b></div><div class="hand" id="dHand">${dealer}</div>
    <div class="hand-lbl">${tl('You')}<b>${bj ? handValue(bj.p) : ''}</b></div><div class="hand" id="pHand">${player}</div>
    <div class="cas-result" id="casRes">${bj && bj.over ? bj.msg : bj ? tl('Hit or stand?') : tl('Deal a hand.')}</div>
    <div class="reward" id="casRew">${bj && bj.over && bj.got ? prizeHTML(bj.got) : ''}</div></div>`;
}
function bjButtons() { return `<div class="row"><button class="btn ghost" data-a="bjhit">${tl('Hit')}</button><button class="btn gold" data-a="bjstand">${tl('Stand')}</button></div>`; }
function blackjackDeal() {
  const deck = shuffle(SUITS.flatMap((s) => RANKS.map((r) => r + s)));
  const bj = { deck, p: [deck.pop(), deck.pop()], d: [deck.pop(), deck.pop()], over: false, msg: '', got: null };
  run.casino.bj = bj;
  Snd.card();
  if (handValue(bj.p) === 21) bjFinish(handValue(bj.d) === 21 ? 1 : 3, handValue(bj.d) === 21 ? tl('Both have blackjack. Push.') : tl('Blackjack!'));
  else { saveRun(); rerenderBJ(); }
}
function bjHit() {
  const bj = run.casino.bj; if (!bj || bj.over) return;
  bj.p.push(bj.deck.pop()); Snd.card();
  const v = handValue(bj.p);
  if (v > 21) bjFinish(0, tl('Bust with {0}.', v));
  else if (v === 21) bjStand();
  else { saveRun(); rerenderBJ(); }
}
function bjStand() {
  const bj = run.casino.bj; if (!bj || bj.over) return;
  while (handValue(bj.d) < 17) bj.d.push(bj.deck.pop());
  const p = handValue(bj.p), d = handValue(bj.d);
  if (d > 21) bjFinish(2, tl('Dealer busts with {0}. You win!', d));
  else if (p > d) bjFinish(2, tl('{0} beats {1}. You win!', p, d));
  else if (p === d) bjFinish(1, tl('Push at {0}.', p));
  else bjFinish(0, tl('{0} beats {1}.', d, p));
}
function bjFinish(tier, msg) {
  const bj = run.casino.bj;
  bj.over = true; bj.got = grantPrize(tier); 
  bj.msg = casinoResultHTML(tier, bj.got, msg + ' ');
  saveRun(); rerenderBJ();
  tier === 3 ? Snd.jackpot() : tier ? Snd.win() : Snd.lose(); if (tier) buzz(tier * 15);
}
function rerenderBJ() { const t = $('.cas-table'); if (t) t.outerHTML = blackjackHTML(); refreshTopbar(); setFoot(false); }

// ---------------------------------------------------------------- actions
function casinoPlay() {
  if (casBusy) return;
  const C = run.casino;
  if (C.game === 'blackjack' && C.bj && !C.bj.over) return;
  if (!payForPlay()) return;
  Snd.select(); refreshTopbar();
  if (C.game === 'slots') slotsPlay();
  else if (C.game === 'roulette') roulettePlay();
  else blackjackDeal();
}
