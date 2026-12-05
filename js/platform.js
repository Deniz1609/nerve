'use strict';
// =====================================================================
// SILENT SOULS v75 - platform: one game, four homes.
//  - web (GitHub Pages): as before. No ads, no purchases, no achievements.
//  - steam (steam/: Electron + Steamworks): achievements, saves in a file Steam Cloud syncs (core.js SS_KV), PC mode
//    always, and the three supporter souls come with the game.
//  - ios / android (mobile/: Capacitor): optional reward videos, a rare video between chapters, and two purchases:
//    Remove Ads and the Supporter Pack (no ads + three souls). Nothing that is sold touches souls, levels or upgrades:
//    souls can be wagered in the Gambler's Den, and the game stays fair (every hit is the player's own).
//  - mock (localhost ?mob): the phone layer with fake ads and purchases, for testing in a browser.
// Ads: AdMob (@capacitor-community/admob) with Google's consent form (EU) and Apple's tracking prompt.
// Purchases: cordova-plugin-purchase (CdvPurchase). The ids live in SS_IDS; fill in the real AdMob units there.
// =====================================================================
const SS_PLAT = (() => {
  if (window.SSN && window.SSN.platform) return window.SSN.platform;
  const C = window.Capacitor; if (C && C.isNativePlatform && C.isNativePlatform()) return C.getPlatform();
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]mob(&|=|$)/.test(location.search)) return 'mock';
  return 'web';
})();
const SS_MOBILE = SS_PLAT === 'ios' || SS_PLAT === 'android' || SS_PLAT === 'mock';
document.documentElement.classList.add('plat-' + SS_PLAT);

const SS_IDS = {
  // AdMob ad units. These are Google's public TEST units: replace them with your own before release (STORE.md).
  rewarded: { android: 'ca-app-pub-3940256099942544/5224354917', ios: 'ca-app-pub-3940256099942544/1712485313' },
  interstitial: { android: 'ca-app-pub-3940256099942544/1033173712', ios: 'ca-app-pub-3940256099942544/4411468910' },
  testing: true, // set false with your real units
  // store products (create them with these ids in App Store Connect and the Play Console, both "non-consumable")
  noAds: 'ss_remove_ads',
  supporter: 'ss_supporter',
};

// ---------------------------------------------------------------- the supporter souls
const SS_SUP_SKINS = ['verdant', 'abyssal', 'ashen'];
Object.assign(SKINS, {
  verdant: { name: RL('Verdant Soul', 'Moosseele'), col: '#3ee06a', secret: true, sup: true, r: 4, soul: 'verdant', trail: '120,240,150' },
  abyssal: { name: RL('Abyssal Soul', 'Tiefenseele'), col: '#5a6aff', secret: true, sup: true, r: 4, soul: 'abyssal', trail: '130,150,255' },
  ashen: { name: RL('Ashen Soul', 'Aschenseele'), col: '#d8d2c6', secret: true, sup: true, r: 4, soul: 'ashen', trail: '235,230,220' },
});
const ssOwned = Object.assign({ noAds: false, supporter: false }, store.get('purchases', {}));
function ssGrant(kind, quiet) {
  if (kind === 'supporter') { ssOwned.supporter = true; ssOwned.noAds = true; }
  if (kind === 'noAds') ssOwned.noAds = true;
  store.set('purchases', ssOwned);
  let got = false;
  if (ssOwned.supporter) for (const id of SS_SUP_SKINS) if (unlock('skins', id)) got = true;
  if (got && !quiet) setTimeout(() => toast(RL('Three new souls are yours: <b>Verdant</b>, <b>Abyssal</b> and <b>Ashen</b>. Choose one in your equipment.', 'Drei neue Seelen gehören dir: <b>Moos</b>, <b>Tiefe</b> und <b>Asche</b>. Wähl eine in deiner Ausrüstung.')), 400);
}
if (SS_PLAT === 'steam') ssGrant('supporter', true); // the paid game comes with them
else if (ssOwned.supporter) ssGrant('supporter', true);

// ---------------------------------------------------------------- achievements (Steam)
// The API names must match the achievements made in Steamworks (STORE.md lists them with their texts).
function ssAch(id) { if (settings.dev) return; try { if (window.SSN && window.SSN.achieve) window.SSN.achieve(id); } catch (e) { /* no Steam */ } }
function ssAchSync() { // achievements earned before this build (or offline) are handed in again; Steam ignores repeats
  if (unlocks.beaten) ssAch('GAME_BEATEN');
  if (unlocks.rushDone) ssAch('BOSS_RUSH');
  if (unlocks.skins.includes('mighty')) ssAch('PATH_MIGHTY');
  if ((unlocks.journey || 1) >= 2) ssAch('JOURNEY_2');
  if (run && !run.rush) { for (const w of run.cleared || []) ssAch('KING_' + w); if ((run.journey || 1) >= 2) ssAch('JOURNEY_2'); if ((run.journey || 1) >= 8) ssAch('JOURNEY_8'); }
}
{
  const _won = onLevelWon;
  onLevelWon = function () {
    const cfg = R && R.cfg, w = run && run.world, flaw = R && R.flawless, rush = run && run.rush;
    const rec = !!(run && run.blood && cfg && run.blood.w === w && run.blood.node === cfg.node);
    const r = _won.apply(this, arguments);
    try {
      if (!rush && cfg) {
        ssAch('FIRST_FOE');
        if (rec) ssAch('SOULS_RECOVERED');
        if (cfg.secret) ssAch('HORROR');
        if (cfg.k === 5 && !cfg.secret) { ssAch('KING_' + w); if (flaw) ssAch('KING_UNTOUCHED'); if (w >= FINAL_WORLD) ssAch('GAME_BEATEN'); else if (w >= 2) SSA.due = true; }
        if (run.won && run.mighty) ssAch('PATH_MIGHTY');
      }
    } catch (e) { /* never let this break a win */ }
    return r;
  };
  const _rw = rushWon;
  rushWon = function () { const r = _rw.apply(this, arguments); if (unlocks.rushDone) ssAch('BOSS_RUSH'); return r; };
  const _jn = journeyNext;
  journeyNext = function () { const r = _jn.apply(this, arguments); const j = (run && run.journey) || 1; if (j >= 2) ssAch('JOURNEY_2'); if (j >= 8) ssAch('JOURNEY_8'); return r; };
  const _lr = loadRun;
  loadRun = function () { const r = _lr.apply(this, arguments); setTimeout(ssAchSync, 500); return r; };
  setTimeout(ssAchSync, 1500);
}

// ---------------------------------------------------------------- ads and purchases (phones)
const SSA = { ready: false, closed: null, consentForm: false, lastAd: Date.now(), due: false, busy: false, rewardOk: false, iap: null, prices: {} };
const SS_GAP = 6 * 60 * 1000; // at least six minutes between two videos the player did not ask for
const ssAdMob = () => (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob) || null;
const ssUnit = (k) => SS_IDS[k][SS_PLAT === 'ios' ? 'ios' : 'android'];

// a pretend video for the mock platform: a dark card for 1.5 s with a skip
function ssMockAd(rewarded) {
  return new Promise((res) => {
    const el = document.createElement('div'); el.id = 'ssmockad';
    el.innerHTML = `<b>${rewarded ? 'TEST REWARD VIDEO' : 'TEST AD'}</b><small>mock platform (localhost ?mob)</small>`;
    document.body.appendChild(el); setTimeout(() => { el.remove(); res(true); }, 1500);
  });
}
async function ssAdsInit() {
  if (SS_PLAT === 'mock') { SSA.ready = true; return; }
  const M = ssAdMob(); if (!M) return;
  try {
    await M.initialize({ initializeForTesting: SS_IDS.testing });
    if (SS_PLAT === 'ios') { try { const t = await M.trackingAuthorizationStatus(); if (t && t.status === 'notDetermined') await M.requestTrackingAuthorization(); } catch (e) { /* older iOS */ } }
    const c = await M.requestConsentInfo();
    if (c && c.isConsentFormAvailable && c.status === 'REQUIRED') await M.showConsentForm();
    SSA.consentForm = !!(c && (c.privacyOptionsRequirementStatus ? c.privacyOptionsRequirementStatus === 'REQUIRED' : c.isConsentFormAvailable));
    M.addListener('onRewardedVideoAdReward', () => { SSA.rewardOk = true; });
    for (const ev of ['onRewardedVideoAdDismissed', 'onRewardedVideoAdFailedToShow', 'interstitialAdDismissed', 'interstitialAdFailedToShow']) M.addListener(ev, () => { const f = SSA.closed; SSA.closed = null; if (f) f(); });
    SSA.ready = true;
  } catch (e) { SSA.ready = false; }
}
// resolves when the full-screen video is closed (or failed to show), at the latest after two minutes
const ssWaitClose = () => new Promise((res) => { const t = setTimeout(() => { SSA.closed = null; res(); }, 120000); SSA.closed = () => { clearTimeout(t); res(); }; });
async function ssReward() { // resolves true only when the player watched it through
  if (!SSA.ready || SSA.busy) return false;
  SSA.busy = true; SSA.rewardOk = false; Snd.suspend();
  try {
    if (SS_PLAT === 'mock') { await ssMockAd(true); SSA.rewardOk = true; }
    else {
      const M = ssAdMob(); await M.prepareRewardVideoAd({ adId: ssUnit('rewarded'), isTesting: SS_IDS.testing });
      const closed = ssWaitClose(); await M.showRewardVideoAd(); await closed; // the reward counts once the video is closed
    }
  } catch (e) { /* no fill, closed, offline */ }
  SSA.busy = false; SSA.lastAd = Date.now(); Snd.init();
  return SSA.rewardOk;
}
async function ssInterstitial() {
  if (!SSA.ready || SSA.busy || ssOwned.noAds || Date.now() - SSA.lastAd < SS_GAP) return;
  SSA.busy = true; Snd.suspend();
  try {
    if (SS_PLAT === 'mock') await ssMockAd(false);
    else { const M = ssAdMob(); await M.prepareInterstitial({ adId: ssUnit('interstitial'), isTesting: SS_IDS.testing }); const closed = ssWaitClose(); await M.showInterstitial(); await closed; }
  } catch (e) { /* no fill */ }
  SSA.busy = false; SSA.lastAd = Date.now(); Snd.init();
}

// purchases
async function ssIapInit() {
  if (SS_PLAT === 'mock') { SSA.iap = 'mock'; SSA.prices = { noAds: '€2.99', supporter: '€4.99' }; return; }
  const P = window.CdvPurchase; if (!P) { document.addEventListener('deviceready', () => { if (window.CdvPurchase && !SSA.iap) ssIapInit(); }, { once: true }); return; }
  const { store: st, ProductType, Platform } = P, plat = SS_PLAT === 'ios' ? Platform.APPLE_APPSTORE : Platform.GOOGLE_PLAY;
  st.register([{ id: SS_IDS.noAds, type: ProductType.NON_CONSUMABLE, platform: plat }, { id: SS_IDS.supporter, type: ProductType.NON_CONSUMABLE, platform: plat }]);
  const sync = () => {
    for (const [k, id] of [['noAds', SS_IDS.noAds], ['supporter', SS_IDS.supporter]]) {
      const p = st.get(id, plat); if (!p) continue;
      if (p.pricing && p.pricing.price) SSA.prices[k] = p.pricing.price;
      if (p.owned && !ssOwned[k]) ssGrant(k);
    }
    ssRefreshShop();
  };
  st.when().approved((t) => t.verify()).verified((r) => r.finish()).finished(sync).productUpdated(sync).receiptUpdated(sync);
  await st.initialize([plat]); SSA.iap = { st, plat }; sync();
}
async function ssBuy(k) {
  if (SS_PLAT === 'mock') { ssGrant(k); ssRefreshShop(); return; }
  const I = SSA.iap; if (!I || I === 'mock') { toast(RL('The store is not reachable right now.', 'Der Store ist gerade nicht erreichbar.')); return; }
  const p = I.st.get(SS_IDS[k], I.plat), o = p && p.getOffer();
  if (!o) { toast(RL('The store is not reachable right now.', 'Der Store ist gerade nicht erreichbar.')); return; }
  const err = await o.order(); if (err && err.code !== P_CANCEL()) toast(RL('The purchase did not go through.', 'Der Kauf ist nicht durchgegangen.'));
}
const P_CANCEL = () => (window.CdvPurchase && CdvPurchase.ErrorCode && CdvPurchase.ErrorCode.PAYMENT_CANCELLED) || 6777006;
async function ssRestore() {
  if (SS_PLAT === 'mock') { toast(RL('Purchases restored.', 'Käufe wiederhergestellt.')); return; }
  const I = SSA.iap; if (!I || I === 'mock') { toast(RL('The store is not reachable right now.', 'Der Store ist gerade nicht erreichbar.')); return; }
  try { await I.st.restorePurchases(); } catch (e) { /* ignore */ }
  toast(ssOwned.noAds ? RL('Purchases restored.', 'Käufe wiederhergestellt.') : RL('No purchases were found for this account.', 'Für dieses Konto wurden keine Käufe gefunden.'));
}

// ---------------------------------------------------------------- the shop block in Settings
function ssShopHTML() {
  const pr = (k) => SSA.prices[k] || '…';
  const item = (k, name, sub, owned) => `<div class="set-row ss-item"><div>${name}<small>${sub}</small></div>${owned ? `<span class="ss-own">${RL('Owned', 'Gekauft')}</span>` : `<button class="btn small" data-a="ssbuy" data-k="${k}">${pr(k)}</button>`}</div>`;
  return `<div class="ss-shop" id="ssshop"><div class="pc-h">${RL('Support the game', 'Das Spiel unterstützen')}</div>
    ${item('supporter', RL('Supporter Pack', 'Unterstützerpaket'), RL('No more ads between chapters, and three souls of your own: Verdant, Abyssal and Ashen.', 'Keine Werbung mehr zwischen den Kapiteln und drei eigene Seelen: Moos, Tiefe und Asche.'), ssOwned.supporter)}
    ${ssOwned.supporter ? '' : item('noAds', RL('Remove Ads', 'Werbung entfernen'), RL('No more ads between chapters. Reward videos stay, and stay your choice.', 'Keine Werbung mehr zwischen den Kapiteln. Belohnungsvideos bleiben, und bleiben deine Wahl.'), ssOwned.noAds)}
    <div class="row ss-row"><button class="btn ghost small" data-a="ssrestore">${RL('Restore purchases', 'Käufe wiederherstellen')}</button>${SSA.consentForm ? `<button class="btn ghost small" data-a="ssprivacy">${RL('Ad privacy', 'Werbe-Datenschutz')}</button>` : ''}</div>
    <small class="ss-note">${RL('Purchases never buy souls, levels or upgrades.', 'Käufe bringen nie Seelen, Stufen oder Verbesserungen.')}</small></div>`;
}
function ssRefreshShop() { const el = document.getElementById('ssshop'); if (el) el.outerHTML = ssShopHTML(); }
if (SS_MOBILE) {
  const _os = openSettings;
  openSettings = function () {
    _os.apply(this, arguments);
    const set = modal.querySelector('.dialog .set'); if (set) set.insertAdjacentHTML('afterend', ssShopHTML());
  };
  A.settings = openSettings;
  Object.assign(A, {
    ssbuy: (el) => { Snd.select(); ssBuy(el.dataset.k); },
    ssrestore: () => { Snd.select(); ssRestore(); },
    ssprivacy: () => { Snd.select(); const M = ssAdMob(); if (M && M.showPrivacyOptionsForm) M.showPrivacyOptionsForm().catch(() => {}); else if (M) M.showConsentForm().catch(() => {}); },
  });
  Object.assign(RL_TIPS, {
    ssbuy: [['Purchases', 'They only take away the ads between chapters and add looks for your Soul. Souls, levels and upgrades are never for sale.'], ['Käufe', 'Sie nehmen nur die Werbung zwischen den Kapiteln weg und bringen Aussehen für deine Seele. Seelen, Stufen und Verbesserungen sind nie zu kaufen.']],
  });

  // the offer after a death: watch a video and the lost souls come back at once (from the second death on: the first
  // one explains the bloodstain instead)
  const _od = onDeath;
  onDeath = function () {
    const r = _od.apply(this, arguments);
    if (run && run.blood && run.blood.souls > 0 && unlocks.tutSouls && SSA.ready) setTimeout(ssOfferSouls, 1300);
    return r;
  };
  // a video between chapters: only after a king from chapter 2 on, back on the map, at most every six minutes
  const _sm = showMap;
  showMap = function () {
    const r = _sm.apply(this, arguments);
    if (SSA.due && !ssOwned.noAds) { SSA.due = false; setTimeout(() => { if (run && run.screen === 'map' && !G.showArena && !modal.classList.contains('on')) ssInterstitial(); }, 900); }
    else SSA.due = false;
    return r;
  };
  setTimeout(() => { ssAdsInit(); ssIapInit(); }, 2500);
}
function ssOfferSouls() {
  if (!run || !run.blood || modal.classList.contains('on') || G.showArena) return;
  const n = run.blood.souls;
  sheetActs = [{ fn: closeModal }, { fn: async () => {
    closeModal();
    const ok = await ssReward();
    if (ok && run && run.blood && run.blood.souls === n) { run.souls += n; run.blood = null; saveRun(); refreshStats(); if (run.screen === 'map') showMap(); Snd.kindle(); toast(RL('{0} souls are yours again.', '{0} Seelen gehören wieder dir.').replace('{0}', fmt(n))); }
    else if (!ok) toast(RL('No video right now. Your souls still wait where you fell.', 'Gerade kein Video. Deine Seelen warten noch, wo du gefallen bist.'));
  } }];
  openModal(`<div class="dialog ss-offer"><h2 class="riso">${RL('Lost souls', 'Verlorene Seelen')}</h2>
    <p>${RL('Your <b>{0}</b> souls lie where you fell. Watch a short video to take them back now.', 'Deine <b>{0}</b> Seelen liegen, wo du gefallen bist. Sieh dir ein kurzes Video an, um sie jetzt zurückzuholen.').replace('{0}', fmt(n))}</p>
    <div class="row"><button class="btn ghost" data-a="sheet" data-i="0">${RL('Leave them', 'Liegen lassen')}</button><button class="btn" data-a="sheet" data-i="1">${RL('Watch video', 'Video ansehen')}</button></div></div>`, true);
}
{ const st = document.createElement('style'); st.textContent = `
.ss-shop{margin-top:10px;padding-top:6px;border-top:1px solid rgba(200,160,90,.18)}
.ss-shop .pc-h{font:600 12px var(--serif);letter-spacing:.16em;text-transform:uppercase;color:var(--gold);margin:8px 0 4px}
.ss-item small{display:block;font-size:13px;opacity:.7;line-height:1.25}
.ss-item .btn.small{flex:0 0 auto;min-width:78px}
.ss-own{flex:0 0 auto;font:600 12px var(--serif);letter-spacing:.1em;color:var(--gold);text-transform:uppercase}
.ss-row{gap:8px;margin-top:6px}
.ss-note{display:block;margin-top:6px;font-size:12px;opacity:.55;text-align:center}
#ssmockad{position:fixed;inset:0;z-index:9999;background:#111;color:#eee;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font:600 18px var(--serif)}
#ssmockad small{font:400 12px var(--fm);opacity:.6}
`; document.head.appendChild(st); }

// ---------------------------------------------------------------- Steam: a Quit button on the title (PC games need one)
if (SS_PLAT === 'steam') {
  const addQuit = () => {
    const g = scr.querySelector('.title-scr .ds-grid'); if (!g || g.querySelector('[data-a="ssquit"]')) return;
    const n = g.children.length + 1;
    g.insertAdjacentHTML('beforeend', `<button class="plate" data-a="ssquit" style="--i:${n}"><span class="pl-ico">${svg('door', 1.6)}</span><span class="pl-sep"></span><span class="pl-lbl">${RL('Quit', 'Beenden')}</span></button>`);
    g.classList.toggle('odd', n % 2 === 1);
  };
  const _st = showTitle;
  showTitle = function () { const r = _st.apply(this, arguments); addQuit(); return r; };
  A.ssquit = () => { Snd.select(); window.SSN.quit(); };
  addQuit();
}
