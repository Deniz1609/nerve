'use strict';
// the version shown in the top left corner; keep it equal to the number in sw.js (heartsouls-vNN)
const GAME_V = 78;
// =====================================================================
// NERVE - core: utils, storage, audio, icons, game data
// =====================================================================
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const TAU = Math.PI * 2;
const fmt = (n) => Math.round(n).toLocaleString(LANG === 'de' ? 'de-DE' : 'en-US');
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function weighted(items, wf) {
  let tot = 0; for (const it of items) tot += wf(it);
  let r = Math.random() * tot;
  for (const it of items) { r -= wf(it); if (r <= 0) return it; }
  return items[items.length - 1];
}
function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function segPointDist(ax, ay, bx, by, px, py) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  let t = l2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const qx = ax + dx * t - px, qy = ay + dy * t - py;
  return Math.sqrt(qx * qx + qy * qy);
}
function pointRectDist(px, py, b) {
  const dx = Math.max(b.x - px, 0, px - (b.x + b.w)), dy = Math.max(b.y - py, 0, py - (b.y + b.h));
  return Math.sqrt(dx * dx + dy * dy);
}
function segRectDist(ax, ay, bx, by, b) {
  const len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(len / 1.5));
  let m = Infinity;
  for (let i = 0; i <= n; i++) { const t = i / n; m = Math.min(m, pointRectDist(ax + (bx - ax) * t, ay + (by - ay) * t, b)); }
  return m;
}
function shade(hex, amt) { // amt -1..1
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (amt < 0) { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; } else { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
const hexRGB = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// ---------- storage ----------
// v75: the Steam build keeps saves in a file of its own (SSN.kv, from steam/preload.js) so Steam Cloud can carry them
const SS_KV = (window.SSN && window.SSN.kv) || { get: (k) => localStorage.getItem(k), set: (k, v) => localStorage.setItem(k, v), del: (k) => localStorage.removeItem(k) };
const store = {
  get(k, d) { try { const v = SS_KV.get('nerve.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { SS_KV.set('nerve.' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
  del(k) { try { SS_KV.del('nerve.' + k); } catch (e) { /* ignore */ } },
};
const settings = Object.assign({ sound: true, music: true, musVol: 1, sfxVol: 1, haptics: true, shake: true, sens: 'normal', skin: 'classic', trail: 'none' }, store.get('settings', {}));
const saveSettings = () => store.set('settings', settings);
// language (tl = translate): English text is the key; js/lang_de.js fills DE and translates the data at boot. Changing it reloads.
const LANG = settings.lang === 'de' ? 'de' : 'en';
const DE = {};
// v36: a PC (a mouse that can hover): no thumb pad, mouse and keyboard controls (see desk.js)
const IS_PC = !!(window.SSN && window.SSN.platform === 'steam') || (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]pc(&|=|$)/.test(location.search)) || !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches); // ?pc forces it (testing)
function tl(s, ...a) { let r = LANG === 'de' && DE[s] != null ? DE[s] : s; if (a.length) r = r.replace(/\{(\d)\}/g, (m, i) => (a[+i] == null ? '' : a[+i])); return r; }
// permanent progress: journey = prestige level, chapter = highest open chapter in that journey,
// rush = boss rush open, weapons/weapon = mythic blades (the Abyss Sword)
const unlocks = Object.assign({ skins: ['classic'], trails: ['none'], techs: [], tech: null, chapter: 1, journey: 1, rush: false, rushDone: false, weapons: [], weapon: null, intro: false }, store.get('unlocks', {}));
const saveUnlocks = () => store.set('unlocks', unlocks);
function unlock(kind, id) { const l = unlocks[kind]; if (l.includes(id)) return false; l.push(id); store.set('unlocks', unlocks); return true; }
let Q; try { Q = new URLSearchParams(location.search); } catch (e) { Q = new URLSearchParams(''); }
// the test switches in the address (?god, ?fast) only work on the developer's own machine, never on the live site
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const DBG = { god: LOCAL && Q.has('god'), fast: LOCAL ? clamp(+(Q.get('fast') || 1) || 1, .25, 8) : 1 };
const TEST = LOCAL;
function buzz(p) { if (!settings.haptics) return; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* not allowed */ } }

// =====================================================================
// audio: synthesised sound effects, the recorded soundtrack
// =====================================================================
// v39: the volume sliders in the settings (0..1); a slider at zero is silence
const volOf = (k) => clamp(settings[k] == null ? 1 : +settings[k], 0, 1);
const Snd = (() => {
  let ac = null, master, sfx, mus, noiseBuf, mode = 'menu', room;
  function init() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { ac = new AC(); } catch (e) { return; }
      // signal chain: voices -> sfx/mus -> warm low-pass -> master (+ a small room reverb) -> gentle compressor
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.connect(ac.destination);
      master = ac.createGain(); master.gain.value = .9; master.connect(comp);
      const warm = ac.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 6200; warm.Q.value = .5; warm.connect(master);
      room = ac.createConvolver(); const ir = ac.createBuffer(2, Math.round(ac.sampleRate * .9), ac.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
      room.buffer = ir; const wet = ac.createGain(); wet.gain.value = .2; room.connect(wet); wet.connect(master);
      sfx = ac.createGain(); sfx.gain.value = .8 * volOf('sfxVol'); sfx.connect(warm); sfx.connect(room);
      mus = ac.createGain(); mus.gain.value = 0; mus.connect(warm); mus.connect(room);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended' || ac.state === 'interrupted') ac.resume().catch(() => {});
    sync(); unlock();
  }
  const ok = (out) => ac && (out === mus ? settings.music : settings.sound);
  function tone(o) {
    const out = o.out || sfx; if (!ok(out)) return;
    const t = o.at != null ? o.at : ac.currentTime + (o.delay || 0);
    // no raw chip-tune waves: squares become triangles, saws are filtered
    const osc = ac.createOscillator(), g = ac.createGain(), type = o.type === 'square' || !o.type ? 'triangle' : o.type;
    osc.type = type; osc.frequency.setValueAtTime(o.f, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur);
    const v = o.vol == null ? .15 : o.vol;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.a || .012));
    g.gain.exponentialRampToValueAtTime(.0001, t + o.dur);
    if (type === 'sawtooth') { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(2400, o.f * 3); osc.connect(lp); lp.connect(g); } else osc.connect(g);
    g.connect(out); osc.start(t); osc.stop(t + o.dur + .03);
  }
  // a struck bell / glass: inharmonic sine partials with fast decay
  function bell(f, dur, vol, delay = 0) { [[1, 1], [2.76, .45], [5.4, .22], [8.9, .1]].forEach(([m, a]) => tone({ f: f * m, type: 'sine', dur: dur / Math.sqrt(m), vol: vol * a, delay, a: .003 })); }
  function thud(f, dur, vol, delay = 0) { tone({ f, f2: f * .45, type: 'sine', dur, vol, delay, a: .004 }); noise({ f: f * 4, f2: f, dur: dur * .6, vol: vol * .6, ft: 'lowpass', delay }); }
  function whoosh(f1, f2, dur, vol, delay = 0) { noise({ f: f1, f2, dur, vol, q: 1.4, delay }); }
  function noop() {
  }
  function noise(o) {
    const out = o.out || sfx; if (!ok(out)) return;
    const t = o.at != null ? o.at : ac.currentTime + (o.delay || 0);
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = o.ft || 'bandpass'; f.frequency.setValueAtTime(o.f || 1000, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur);
    f.Q.value = o.q || 1;
    const g = ac.createGain(); g.gain.setValueAtTime(o.vol || .2, t); g.gain.exponentialRampToValueAtTime(.0001, t + o.dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + o.dur + .03);
  }
  let area = -1, king = -1, rage = 0;
  // ---- the soundtrack: every region has a road theme, a battle theme and a king theme (music/NN-x|c|k.m4a).
  // Two players crossfade. iPhones ignore audio.volume, so there the players run through Web Audio gains.
  // road themes, battle themes and the kings' two-phase themes (music/*.m4a); a king's second phase is its own loop
  const MUS = { x: ['x-whispers', 'x-eclipsed', 'x-nightfall', 'x-lament1', 'x-citadel', 'x-lament2', 'x-theme2', 'x-lament3', 'x-theme3', 'x-whispers'],
    c: ['c-battle1', 'c-battle1', 'c-battle2', 'c-battle2', 'c-dreadmarch', 'c-dreadmarch', 'c-battle3', 'c-battle3', 'c-shadowforge', 'c-shadowforge'],
    k: [8, 3, 2, 7, 4, 6, 5, 7, 4, 1] };
  const LEVEL = { map: .6, play: .6, pause: .22, fire: .5, menu: .6, dead: .5, casino: .5, boss: .72, king: .8 };
  const players = []; let direct = null, cur = null;
  const RN = (i) => String(i + 1).padStart(2, '0');
  function trackSrc() {
    const a = area >= 0 ? area : 0;
    if (mode === 'pause' && cur && cur.src) return cur.src; // a paused fight keeps its own music, only quieter
    if (mode === 'menu') return 'music/menu.m4a';
    if (mode === 'fire') return 'music/fire.m4a';
    if (mode === 'dead') return 'music/x-lament1.m4a';
    const i = Math.min(a, 9);
    if (mode === 'king') return `music/k${MUS.k[king >= 0 && king < 10 ? king : (king === 14 ? 9 - (a % 3) : i)]}${rage > .5 ? 'b' : 'a'}.m4a`;
    if (mode === 'boss') return `music/${MUS.c[i]}.m4a`;
    return `music/${MUS.x[i]}.m4a`;
  }
  function player() {
    const a = new Audio(); a.loop = true; a.preload = 'auto'; a.setAttribute('playsinline', ''); a.crossOrigin = 'anonymous';
    if (direct === null) { a.volume = .5; direct = Math.abs(a.volume - .5) < .01; a.volume = 1; }
    const p = { a, g: null, src: '', vol: 0, fadeT: null, min: 0, unlocked: false };
    if (!direct) { try { const n = ac.createMediaElementSource(a); p.g = ac.createGain(); p.g.gain.value = 0; n.connect(p.g); p.g.connect(master); } catch (e) { direct = true; } }
    if (direct) a.volume = 0;
    // a king's second phase loops on its own once reached
    a.addEventListener('timeupdate', () => { if (p.min && a.currentTime < p.min - .6) a.currentTime = p.min; });
    players.push(p); return p;
  }
  function fade(p, v, sec) {
    p.vol = v;
    if (p.g) { p.g.gain.cancelScheduledValues(ac.currentTime); p.g.gain.setTargetAtTime(v, ac.currentTime, Math.max(.01, sec / 3)); return; }
    clearInterval(p.fadeT); const from = p.a.volume, t0 = performance.now();
    p.fadeT = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / (sec * 1000)); p.a.volume = clamp(from + (v - from) * k, 0, 1); if (k >= 1) { clearInterval(p.fadeT); if (v === 0 && p !== cur) p.a.pause(); } }, 40);
  }
  function stopLater(p, sec) { setTimeout(() => { if (p !== cur && p.vol === 0) p.a.pause(); }, sec * 1000 + 80); }
  // ---- recorded sounds (sfx/*.m4a), decoded once; the synthesised sounds stay as the fallback
  const SFX_NAMES = ['souls', 'item', 'click', 'open', 'error', 'died', 'felled', 'levelup', 'hit-slash', 'hit-slash2', 'hit-armor', 'hit-sword', 'hit-axe', 'hit-hammer', 'hit-crush', 'hit-crush2', 'blood', 'arrow', 'bowshot',
    'flask', 'block', 'hurt1', 'hurt2', 'hurt3', 'pdie', 'parry', 'fire-cast', 'fire-boom', 'dark-cast', 'heal', 'kindle', 'chest', 'fog', 'door', 'roar', 'dragon'];
  const SAMPLES = {}, lastPlay = {}; let samplesAsked = false;
  function loadSamples() {
    if (samplesAsked || !ac) return; samplesAsked = true;
    for (const n of SFX_NAMES) fetch(`sfx/${n}.m4a`).then((r) => r.arrayBuffer()).then((b) => new Promise((res, rej) => ac.decodeAudioData(b, res, rej))).then((buf) => { SAMPLES[n] = buf; }).catch(() => {});
  }
  function sample(n, vol = .7, rate = 1, gap = 0, delay = 0) {
    const b = SAMPLES[n]; if (!b || !ok(sfx)) return false;
    const now = ac.currentTime; if (gap && lastPlay[n] && now - lastPlay[n] < gap) return true; lastPlay[n] = now;
    const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; const g = ac.createGain(); g.gain.value = vol;
    s.connect(g); g.connect(sfx); s.start(now + delay); return true;
  }
  function sync() {
    if (!ac) return;
    loadSamples();
    if (!players.length) { player(); player(); }
    if (sfx) sfx.gain.value = .8 * volOf('sfxVol');
    const want = settings.music ? trackSrc() : '', vol = settings.music ? (LEVEL[mode] || .6) * volOf('musVol') : 0;
    if (cur && cur.src === want) { fade(cur, vol, mode === 'pause' ? .25 : .6); if (cur.a.paused && want) cur.a.play().catch(() => {}); hot(); return; }
    if (cur) { const old = cur; fade(old, 0, .7); stopLater(old, .7); }
    if (!want) { cur = null; return; }
    const p = players.find((x) => x !== cur) || players[0];
    p.src = want; p.min = 0; p.a.src = want; try { p.a.currentTime = 0; } catch (e) { /* not loaded yet */ }
    if (p.g) p.g.gain.value = 0; else p.a.volume = 0;
    cur = p; p.a.play().catch(() => {}); fade(p, vol, 1.1); hot();
  }
  // a king below half health: jump to the second phase of the theme
  function hot() { /* the second phase is a track of its own now (see trackSrc) */ }
  // the first touch unlocks both players (iOS only lets a touch start audio)
  function unlock() { for (const p of players) if (!p.unlocked) { p.unlocked = true; if (p !== cur) { p.a.src = p.a.src || trackSrc(); const pr = p.a.play(); if (pr && pr.then) pr.then(() => { if (p !== cur) p.a.pause(); }).catch(() => {}); } } }
  return {
    init, sync, tone, bell, noise, thud, whoosh, get ctx() { return ac; }, get bus() { return sfx; }, // the voices too, for sounds built in later files
    setMusic(m) { mode = m; sync(); },
    setArea(i) { area = i; },
    setKing(i) { king = i; },
    setRage(r) { const was = rage > .5; rage = r; if ((rage > .5) !== was && mode === 'king') sync(); },
    sample, fx(n, vol, rate) { return sample(n, vol, rate); },
    hitBy(k) { // the weapon decides how a hit sounds
      const m = { dagger: ['hit-sword', 1.15], straight: ['hit-sword', 1], curved: ['hit-sword', 1.06], katana: ['hit-sword', 1.1], thrust: ['hit-sword', 1.18], spear: ['hit-sword', .94], great: ['hit-sword', .86],
        axe: ['hit-axe', 1], scythe: ['hit-axe', .92], hammer: ['hit-hammer', 1], ghammer: ['hit-hammer', .84], 'spell:pyro': ['fire-boom', 1], 'spell:sorc': ['dark-cast', 1.35],
        'spell:mir': ['hit-armor', 1.4], 'spell:hex': ['dark-cast', .85], arrow: ['fire-boom', .9] }[k];
      if (m && sample(m[0], .75, m[1] * (1 + (Math.random() - .5) * .06))) { thud(95, .3, .22); return; }
      thud(95, .38, .45); noise({ f: 1200, f2: 300, dur: .18, vol: .22, q: .8 });
    },
    suspend() { for (const p of players) p.a.pause(); if (ac && ac.state === 'running') ac.suspend().catch(() => {}); },
    click() { if (sample('click', .4, 1, .04)) return; noise({ f: 2400, dur: .03, vol: .08, q: 3 }); tone({ f: 700, type: 'sine', dur: .05, vol: .05 }); },
    select() { if (sample('click', .45, 1.08, .04)) return; noise({ f: 1800, dur: .03, vol: .07, q: 3 }); bell(880, .35, .05, .02); },
    buy() { if (sample('item', .75)) return; [0, 1, 2].forEach((i) => bell([784, 988, 1175][i], .6, .06, i * .07)); noise({ f: 5000, dur: .12, vol: .05, ft: 'highpass', delay: .02 }); },
    coin(i = 0) { bell(1568 + i * 60, .45, .05); },
    graze(n = 0) { whoosh(2200 + Math.min(n, 20) * 90, 5200, .09, .07); },
    hit() { if (sample(pick(['hurt1', 'hurt2', 'hurt3']), .8)) { thud(150, .35, .3); return; } thud(150, .45, .45); noise({ f: 3000, f2: 800, dur: .25, vol: .18, q: .6 }); tone({ f: 330, f2: 220, type: 'sine', dur: .5, vol: .08, delay: .05 }); },
    block() { if (sample('block', .85)) return; bell(660, .5, .09); whoosh(1500, 5000, .2, .1); },
    charge(d) { noise({ f: 300, f2: 2600, dur: d, vol: .05, q: 2 }); tone({ f: 110, f2: 220, type: 'sine', dur: d, vol: .05, a: d * .6 }); },
    zap() { noise({ f: 4000, f2: 600, dur: .35, vol: .22, q: .5 }); thud(90, .3, .25); for (let i = 0; i < 4; i++) noise({ f: 6000, dur: .02, vol: .12, ft: 'highpass', delay: i * .05 }); },
    spawn() { whoosh(900, 1800, .08, .05); },
    burst() { whoosh(2400, 400, .25, .16); thud(120, .2, .12); },
    go() { bell(392, 1.2, .08); bell(587, 1.2, .06, .02); thud(80, .4, .25); },
    clear() { [523, 659, 784, 1047].forEach((f, i) => bell(f, .8, .05, i * .09)); },
    pack() { whoosh(600, 4000, .35, .14); [392, 523, 659].forEach((f, i) => bell(f, .7, .05, .1 + i * .06)); },
    die() { if (sample('pdie', .9)) return; thud(110, 1.4, .5); noise({ f: 900, f2: 60, dur: 1.4, vol: .3, ft: 'lowpass' }); [392, 330, 262].forEach((f, i) => tone({ f, type: 'sine', dur: .9, vol: .07, delay: .3 + i * .3 })); },
    revive() { [392, 523, 659, 784, 1047].forEach((f, i) => bell(f, 1, .06, i * .08)); },
    heal() { bell(523, .9, .07); bell(784, .9, .05, .1); },
    deny() { if (sample('error', .5, 1, .1)) return; thud(140, .18, .15); },
    tick() { noise({ f: 3200, dur: .025, vol: .07, q: 4 }); },
    sword() { whoosh(900, 7000, .2, .2); bell(2093, .5, .045, .08); },
    swordSpawn() { bell(1319, .9, .045); bell(1976, .9, .03, .07); },
    bossHurt() { thud(95, .38, .45); noise({ f: 1200, f2: 300, dur: .18, vol: .22, q: .8 }); },
    bossDie() { if (sample('felled', .8)) { sample('blood', .8); thud(60, 1.4, .4); return; } thud(60, 1.6, .55); noise({ f: 1500, f2: 80, dur: 1.6, vol: .3 }); [784, 988, 1175, 1568].forEach((f, i) => bell(f, 1.2, .05, .7 + i * .1)); },
    rumble(d) { noise({ f: 90, f2: 200, dur: d, vol: .4, ft: 'lowpass', q: 2 }); tone({ f: 45, f2: 70, type: 'sine', dur: d, vol: .25, a: d * .5 }); },
    evaporate() { whoosh(300, 9000, 1.6, .25); [1047, 1319, 1568, 2093].forEach((f, i) => bell(f, 2, .05, .2 + i * .15)); thud(55, 1.2, .5); },
    squish() { noise({ f: 1600, f2: 250, dur: .14, vol: .22, q: 3 }); thud(200, .1, .12); },
    cackle() { [520, 640, 520].forEach((f, i) => tone({ f, f2: f * .85, type: 'triangle', dur: .07, vol: .05, delay: i * .07 })); },
    blip(p = 1) { tone({ f: 230 * p * (1 + (Math.random() - .5) * .05), type: 'sawtooth', dur: .05, vol: .05, a: .002 }); },
    talk(n = 4, pitch = 1) { for (let i = 0; i < n; i++) tone({ f: (150 + Math.random() * 60) * pitch, f2: (110 + Math.random() * 40) * pitch, type: 'triangle', dur: .06, vol: .07, delay: i * .075 }); },
    slotTick() { noise({ f: 3500, dur: .02, vol: .06, q: 5 }); },
    stop() { thud(220, .12, .15); noise({ f: 2500, dur: .04, vol: .1, q: 3 }); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => bell(f, .9, .05, i * .09)); },
    jackpot() { for (let i = 0; i < 12; i++) bell(784 * Math.pow(1.06, i), .6, .04, i * .06); },
    lose() { tone({ f: 330, f2: 247, type: 'sine', dur: .5, vol: .1 }); tone({ f: 247, f2: 185, type: 'sine', dur: .7, vol: .1, delay: .3 }); },
    card() { noise({ f: 3000, f2: 1500, dur: .07, vol: .12, ft: 'highpass' }); },
    ball() { noise({ f: 4200, dur: .015, vol: .06, q: 6 }); },
    catchHit() { bell(988, .5, .07); },
    caught() { [523, 659, 784, 1047].forEach((f, i) => bell(f, .9, .06, i * .1)); },
    chirp() { [[1500, 2300, 0], [1700, 2600, .12], [2100, 3000, .3]].forEach(([f, f2, d]) => tone({ f, f2, type: 'sine', dur: .09, vol: .09, delay: d })); },
    wrong() { thud(130, .3, .25); tone({ f: 220, f2: 165, type: 'sine', dur: .3, vol: .07 }); },
    swap() { noise({ f: 900, f2: 500, dur: .08, vol: .08, q: 2 }); },
    flame() { noise({ f: 900, f2: 300, dur: .7, vol: .22, ft: 'lowpass' }); whoosh(400, 1600, .4, .12); },
    thunder() { noise({ f: 5000, dur: .1, vol: .3, ft: 'highpass' }); thud(50, 1.2, .5); noise({ f: 300, dur: 1.1, vol: .3, ft: 'lowpass', delay: .05 }); },
    zapcharge() { noise({ f: 500, f2: 4000, dur: .3, vol: .08, q: 3 }); bell(1760, .4, .03, .1); },
    freeze() { [1800, 2400, 3000].forEach((f, i) => bell(f, .7, .035, i * .06)); whoosh(5000, 1500, .4, .08); },
    crack() { noise({ f: 4000, dur: .08, vol: .22, ft: 'highpass' }); thud(300, .08, .1); },
    shatter() { noise({ f: 5000, dur: .5, vol: .26, ft: 'highpass' }); [2600, 2000, 1500, 3100].forEach((f, i) => bell(f, .6, .04, i * .05)); },
    note(i) { bell([523, 659, 784, 988, 1175][i % 5], .6, .09); bell([1046, 1318, 1568, 1976, 2350][i % 5], .3, .025); },
    spin() { for (let i = 0; i < 6; i++) noise({ f: 2500, dur: .03, vol: .06, ft: 'highpass', delay: i * .07 }); },
    jackpot() { [784, 988, 1175, 1568, 1976].forEach((f, i) => bell(f, .7, .07, i * .07)); },
    gong() { thud(90, .9, .3); bell(220, 1.6, .09); bell(331, 1.2, .05, .02); },
    walk() { noise({ f: 500, dur: .05, vol: .07, q: 2 }); },
    fireball() { noise({ f: 700, f2: 250, dur: .35, vol: .16, ft: 'lowpass' }); whoosh(500, 1800, .25, .08); },
    gargoyle() { thud(70, .5, .25); noise({ f: 300, f2: 120, dur: .5, vol: .15, ft: 'lowpass' }); },
    arrows() { for (let i = 0; i < 4; i++) whoosh(3000, 900, .12, .05, i * .03); },
    // a bonfire is lit: the flame catches with a whoosh, a deep warm swell, and a long ringing chord over it
    bonfireLit() {
      sample('fire-boom', .7, .82); sample('kindle', 1, 1, 0, .12); thud(55, 1.8, .45);
      noise({ f: 180, f2: 1600, dur: 1.4, vol: .14, q: .7, delay: .05 });
      [131, 196, 262, 330].forEach((f, i) => bell(f, 4.2, .055, .35 + i * .09));
      [65.4, 98].forEach((f) => tone({ f, type: 'sine', dur: 3.6, vol: .09, delay: .3, a: .5 }));
    },
    // the death band: a deep blow, a low rumble and a dark choir chord that hangs while the words are on screen
    youDied() {
      thud(38, 3, .7); noise({ f: 260, f2: 40, dur: 2.8, vol: .22, ft: 'lowpass' });
      sample('died', 1, .92, 0, .08);
      [[73.4, 0], [87.3, .05], [110, .1], [146.8, .15]].forEach(([f, dl]) => { tone({ f, type: 'sawtooth', dur: 3.6, vol: .055, delay: .15 + dl, a: .7 }); tone({ f: f * 1.006, type: 'sawtooth', dur: 3.6, vol: .04, delay: .15 + dl, a: .7 }); });
    },
    // v36: a foe is vanquished: a deep blow, the toll of 'felled', and a warm chord that swells and rings while the words are up
    victory(big) {
      thud(40, 2.8, .7); sample('felled', .95, .92, 0, .03); noise({ f: 140, f2: 2600, dur: 1.4, vol: .1, q: .7, delay: .05 });
      [[98, 0], [147, .05], [196, .1], [247, .15], [294, .2]].forEach(([f, dl]) => { tone({ f, type: 'sawtooth', dur: 4.2, vol: .028, delay: .2 + dl, a: 1 }); tone({ f: f * 1.004, type: 'triangle', dur: 4.2, vol: .05, delay: .2 + dl, a: 1 }); });
      [523, 659, 784, 1047, 1319].forEach((f, i) => bell(f, 3.4, .04, .5 + i * .1));
      if (big) { sample('fire-boom', .55, .6, 0, .1); [65.4, 98].forEach((f) => tone({ f, type: 'sine', dur: 4.6, vol: .11, delay: .15, a: .6 })); }
    },
    // v36: the body of a blow: a low thump under the weapon's own sound, heavier with k
    impact(k = 1) { thud(Math.max(38, 72 - 14 * k), .3 + .18 * k, .2 + .14 * k); noise({ f: 900, f2: 110, dur: .14 + .08 * k, vol: .08 * k, ft: 'lowpass' }); },
    kindle() { if (sample('kindle', .9)) return; noise({ f: 300, f2: 2400, dur: 1.2, vol: .2, q: .8 }); thud(60, 1, .3); [262, 330, 392].forEach((f, i) => bell(f, 1.8, .04, .3 + i * .12)); },
    rest() { noise({ f: 600, f2: 200, dur: 1.4, vol: .14, ft: 'lowpass' }); [392, 494, 587, 784].forEach((f, i) => bell(f, 1.4, .045, .2 + i * .18)); },
    levelup() { if (sample('levelup', .8)) return; [262, 392, 523, 659, 784].forEach((f, i) => bell(f, 1.2, .05, i * .07)); thud(70, .6, .25); },
    souls(n = 0) { if (sample('souls', .32, 1 + (n % 6) * .025, .08)) return; bell(880 + (n % 6) * 70, .5, .035); whoosh(4000, 1500, .2, .04); },
    vial() { if (sample('flask', .85)) return; noise({ f: 1200, f2: 400, dur: .35, vol: .1, q: 2 }); bell(523, .9, .06, .15); bell(784, .9, .045, .25); },
    cast(sch) { if (sample({ pyro: 'fire-cast', mir: 'heal', hex: 'dark-cast', sorc: 'dark-cast' }[sch], .7, sch === 'sorc' ? 1.3 : 1)) return; if (sch === 'pyro') { noise({ f: 900, f2: 200, dur: .6, vol: .22, ft: 'lowpass' }); whoosh(400, 2000, .4, .12); } else if (sch === 'mir') { [784, 988, 1319].forEach((f, i) => bell(f, 1, .05, i * .05)); } else if (sch === 'hex') { thud(55, .8, .35); whoosh(2000, 200, .6, .14); } else { whoosh(600, 6000, .3, .14); bell(1568, .8, .05, .05); } },
    dark() { thud(45, 2.2, .45); noise({ f: 200, f2: 60, dur: 2.2, vol: .25, ft: 'lowpass' }); [220, 208, 196].forEach((f, i) => tone({ f, type: 'sine', dur: 1.6, vol: .06, delay: .4 + i * .45 })); },
  };
})();

// =====================================================================
// icons
// =====================================================================
const HEART_D = 'M12 20.5s-7.5-4.6-7.5-10.4A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.7c0 5.8-7.5 10.4-7.5 10.4z';
const ICON = {
  heart: `<path d="${HEART_D}"/>`,
  heartplus: `<path d="${HEART_D}"/><path d="M12 10.5v6M9 13.5h6"/>`,
  feather: '<path d="M20 4C11 4 6 10 6 18"/><path d="M6 18c7 0 13-5 14-14"/><path d="M4 20l2-2M9.5 14.5h5M12 11h5"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2.5h6"/>',
  drop: '<path d="M12 3s6 7 6 11.5a6 6 0 0 1-12 0C6 10 12 3 12 3z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>',
  coins: '<circle cx="9" cy="10" r="5.5"/><circle cx="15" cy="14" r="5.5"/>',
  bolt: '<path d="M13 2L5 13.5h6L10 22l9-12h-6.5z"/>',
  crosshair: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  wind: '<path d="M3 9h11a3 3 0 1 0-3-3"/><path d="M3 15h15a3 3 0 1 1-3 3"/><path d="M3 12h7"/>',
  thorns: '<circle cx="12" cy="12" r="5.5"/><path d="M12 1.8l1.8 4.4h-3.6zM12 22.2l-1.8-4.4h3.6zM1.8 12l4.4-1.8v3.6zM22.2 12l-4.4 1.8v-3.6z" fill="currentColor"/>',
  pinhole: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3"/>',
  leech: '<path d="M12 3s6 7 6 11.5a6 6 0 0 1-12 0C6 10 12 3 12 3z"/><path d="M12 11v6M9 14h6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  paw: '<ellipse cx="12" cy="16" rx="4.5" ry="3.8"/><circle cx="6" cy="10" r="1.9"/><circle cx="9.5" cy="6" r="1.9"/><circle cx="14.5" cy="6" r="1.9"/><circle cx="18" cy="10" r="1.9"/>',
  flame: '<path d="M12 2.5c1 4 5.5 6 5.5 11.5a5.5 5.5 0 0 1-11 0c0-3 1.8-4.5 2.3-7 1.4 1.2 2 2.6 2 4.2 1.4-2.2 1.6-5.4 1.2-8.7z"/>',
  glass: '<path d="M12 2.5l7.5 9.5-7.5 9.5-7.5-9.5z"/><path d="M12 2.5l-1.2 6 3 3-2.4 4.5"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z"/>',
  cross: '<path d="M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z"/>',
  shield: '<path d="M12 2.5l7.5 3v6c0 4.8-3.2 8.2-7.5 10-4.3-1.8-7.5-5.2-7.5-10v-6z"/>',
  cup: '<path d="M4.5 9h11.5v5a5 5 0 0 1-5 5h-1.5a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.3 2.3 0 0 1 0 4.6H16M8 2.5v3M11.5 2.5v3"/>',
  blade: '<path d="M4 20l11-11 5-5-1.5 6.5-11 11z"/><path d="M8 16l-2-2"/>',
  cards: '<rect x="3.5" y="5" width="10" height="14" rx="1.5" transform="rotate(-10 8.5 12)"/><rect x="10.5" y="4" width="10" height="14" rx="1.5" transform="rotate(8 15.5 11)"/>',
  spark: '<path d="M12 2.5v6M12 15.5v6M2.5 12h6M15.5 12h6"/><circle cx="12" cy="12" r="2.2"/>',
  thumb: '<path d="M7 11V21H4V11z"/><path d="M7 11l4-7c1.5 0 2.5 1 2.2 2.6L12.5 10H19a2 2 0 0 1 2 2.3l-1.2 6.6A2.5 2.5 0 0 1 17.3 21H7"/>',
  laser: '<path d="M4 3v18M9 3v18M20 3v18"/><path d="M13 9h4v6h-4z"/>',
  pause: '<rect x="5" y="4" width="4.5" height="16" rx="1"/><rect x="14.5" y="4" width="4.5" height="16" rx="1"/>',
  sword: '<path d="M14.5 3.5H20.5V9.5L10 20l-3-3z"/><path d="M5 15l4 4M3.5 20.5l2.5-2.5"/>',
  swords: '<path d="M3.5 3.5l11 11M3.5 3.5h4l9 9M3.5 3.5v4l9 9"/><path d="M20.5 3.5l-11 11M20.5 3.5h-4l-9 9M20.5 3.5v4l-9 9"/><path d="M13 17l4 4M11 17l-4 4"/>',
  skull: '<path d="M12 3a8 8 0 0 0-8 8c0 3 1.6 4.9 3 6v3.5h10V17c1.4-1.1 3-3 3-6a8 8 0 0 0-8-8z"/><circle cx="9" cy="11.5" r="1.8" fill="currentColor"/><circle cx="15" cy="11.5" r="1.8" fill="currentColor"/><path d="M10.5 20.5v-2M13.5 20.5v-2"/>',
  goblin: '<path d="M6 10L1.5 7.5 5 14M18 10l4.5-2.5L19 14"/><ellipse cx="12" cy="12.5" rx="6.5" ry="6"/><circle cx="9.5" cy="11.5" r="1.2" fill="currentColor"/><circle cx="14.5" cy="11.5" r="1.2" fill="currentColor"/><path d="M9.5 15.5h5"/>',
  dice: '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
  bag: '<path d="M5 8h14l-1.2 12.5H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9S7 16 7 21M17 3c0 5-10 5-10 9s10 4 10 9"/>',
  halo: '<ellipse cx="12" cy="5.5" rx="6.5" ry="2.5"/><path d="M12 10.5c-3 0-5 2-5 5v5h10v-5c0-3-2-5-5-5z"/>',
  crown: '<path d="M3.5 18.5h17M4 18l-1-10 5 4 4-7 4 7 5-4-1 10"/>',
  seven: '<path d="M6 5h12l-7 15"/><path d="M9 12h6"/>',
  cherry: '<circle cx="7.5" cy="16.5" r="3.8"/><circle cx="16.5" cy="17" r="3.8"/><path d="M7.5 12.7C9 8 12 5 17 3.5M16.5 13.2C16 9 15.5 6 17 3.5"/>',
  star: '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/>',
  fire: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2.5-6.5C10 9 11 10.5 11 12c1.5-2.5 1.5-5.5 1-9z"/><path d="M5 21h14"/>',
  castle: '<path d="M4 21V9h3v3h2.5V9h5v3H17V9h3v12z"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/>',
  question: '<path d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.4-1.5 2.4v1"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/>',
  palette: '<path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2.5A3.5 3.5 0 0 0 21 11.5 9 9 0 0 0 12 3z"/><circle cx="8" cy="10" r="1.3" fill="currentColor"/><circle cx="12" cy="7" r="1.3" fill="currentColor"/><circle cx="16" cy="10" r="1.3" fill="currentColor"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>',
  map: '<path d="M3 6l6-2.5 6 2.5 6-2.5v14.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 3.5v14.5M15 6v14.5"/>',
  bomb: '<circle cx="10" cy="14.5" r="6.5" fill="currentColor" fill-opacity=".25"/><path d="M13.2 8.6l2.4-2.4 2.2 2.2-2.4 2.4z"/><path d="M16.7 7.3c.8-2.3 2.6-3.3 4.3-2.3"/><path d="M8 12.5a2.5 2.5 0 0 1 2-1.6"/>',
  katana: '<path d="M20.5 3.5C15 7 10 11.5 6.5 16.5l1 1C12.5 14 17 9 20.5 3.5z"/><path d="M5 15l4 4M3.5 20.5l2.5-2.5"/>',
  talk: '<path d="M4 5.5h16v10H11l-4.5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  book: '<path d="M4 5c3-1.5 6-1.5 8 .5 2-2 5-2 8-.5v14c-3-1.5-6-1.5-8 .5-2-2-5-2-8-.5z"/><path d="M12 5.5v14"/>',
  rush: '<path d="M3 12l5-6v4h6V6l7 6-7 6v-4H8v4z"/>',
  zoomin: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6"/>',
  zoomout: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M7.5 10.5h6"/>',
};
const svg = (n, sw = 2.2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICON[n] || ''}</svg>`;
const heartSVG = (lost) => `<svg viewBox="0 0 24 24" class="${lost ? 'lost' : ''}"><path d="${HEART_D}" fill="${lost ? 'none' : '#ff4060'}" stroke="${lost ? '#f4ead5' : '#0a0712'}" stroke-width="2"/>${lost ? '' : '<path d="M8 9.6a2 2 0 0 1 2-1.6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>'}</svg>`;
function heartsHTML(cur, max) {
  if (max > 6) return `${heartSVG(cur <= 0)}<span class="hn">${cur}/${max}</span>`;
  let s = ''; for (let i = 0; i < max; i++) s += heartSVG(i >= cur); return s;
}

// =====================================================================
// game data
// =====================================================================
// six rarities: common, uncommon, rare, epic, legendary, mythic (muted, like old enamel)
const RAR = ['', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic'];
const RHEX = ['', '#a9a196', '#7fae86', '#6c95d8', '#a57ad8', '#d9ab4c', '#c8303c'];
const RCOL = RHEX;
// rarity odds by chapter and journey: rarer things get more common the further you go,
// legendary prize games start in chapter 5, and a new journey shifts everything up
function rarWeights(w, j = 1) {
  const f = (w - 1) / 13, J = j > 1 ? 1 : 0;
  return [0, Math.max(4, 50 - 40 * f - 30 * J), 30 - 8 * f, 15 + 13 * f + 6 * J, w >= 3 || J ? 5 + 21 * f + 10 * J : 0, w >= 5 || J ? 4 + 12 * f + 10 * J : 0];
}
// the prize trials on the road: from chapter 3 only rare and better, from chapter 7 epic and legendary come more often
function trialWeights(w, j = 1) {
  if (j > 1 || w >= 7) return [0, 0, 0, 34, 40, 26];
  if (w >= 3) return [0, 0, 0, 62, 28, 10];
  return rarWeights(w, j);
}
// Special Techniques: permanent unlocks (kept across runs), one equipped at a time
const TECHS = {
  wheel: { name: 'Wheel of Death', col: '#e8c66a', icon: 'sun', short: 'Ends the fight at 2:00',
    desc: 'A sacred wheel turns beside your thumb. It spins after <b>30 s</b>, again <b>40 s</b> later and a last time <b>50 s</b> after that. When the third spin ends, <b class="r">the foe is destroyed</b> on the spot.' },
  arrow: { name: 'Flame Arrow', col: '#e8792b', icon: 'flame', short: '10 hits: a giant arrow',
    desc: 'Every hit on a foe stokes the arrow beside your thumb. After <b>10 hits</b> a flaming arrow appears in the arena. Grab it and it launches for <b class="r">half of the foe&rsquo;s remaining health</b>. The charge carries over between fights.' },
  jackpot: { name: 'Jackpot!', col: '#d9ab4c', icon: 'seven', short: '5 hits: a lucky spin',
    desc: 'A slot machine beside your thumb spins after every <b>5 hits</b>. <b>1 in 4</b> spins hits the jackpot: for <b>30 s</b> every shot turns to gold, nothing can hurt you, and touching gold pays out <b class="g">souls</b>.' },
};
const TECH_CHANCE = { 4: .25, 5: .5 }; // chance an epic / legendary prize is a Special Technique
const ALL_PATTERNS = ['rain', 'sleet', 'aimed', 'burst', 'walls', 'bounce', 'sprinkler', 'spiral', 'lasers', 'cross', 'diag', 'chase', 'gargoyles', 'arrows', 'phantom', 'skulls', 'javelins', 'pale', 'vise'];
// the rites (rites.js): choreographed attacks after the old bullet-box duels; every foe gets at least one
const RITES = (a) => a === 0 ? ['skulls', 'javelins', 'vise'] : ['skulls', 'javelins', 'vise', 'pale'];
// 14 areas, each painted by the user: a main road (bottom to the final boss) and side branches to prize games etc.
// Coordinates are fractions of the square painting. stops: polyline indexes of L1 L2 shop L3 ... (order of STOP_KINDS).
// sides: { after: stop number the branch leaves from, from: polyline index, pts: the branch out to its spot }
const AREA_BOSS_NAMES = [
  ['Knotjaw', 'Skein Widow', 'Kilnback', 'The Slackline Saint', 'The King Who Would Not Fall'],
  ['Reedjaw', 'Spillway Crab', 'Vitreous Eel', 'The Counterweight', 'Mother of the Shut Gates'],
  ['Gasket Hermit', 'Tether Ray', 'Lodestone Hound', 'The Borrowed Minute', 'Regent of the Last Orbit'],
  ['Wick Rat', 'Vesper Hart', 'Keyhole Moth', 'The Mourning Peal', 'The Queen Behind the Wick'],
  ['Tally Mole', 'Clinker Wasp', 'Haulback', 'The False Assayer', 'The King Paid in Full'],
  ['Keelwife', 'Sounding Bird', 'Foamjaw', 'The Walking Light', 'The King Who Called the Wrecks'],
  ['Sun Roller', 'Veil Jackal', 'Ash Ibis', 'The Noonless Dial', 'He Who Ate the Noon'],
  ['Paper Koi', 'Blossom Toad', 'The Eaves Pilferer', 'The Understudy', 'The King of All Applause'],
  ['Sedge Runner', 'Hook Eel', 'Basketback', 'The Stilt Widow', 'The King in Arrears'],
  ['Margin Finch', 'Blot Newt', 'Clasp Beetle', 'The Missing Leaf', 'The King They Wrote Out'],
];
// the start bonfire sits at the foot of the road; then three foes, the chapter's merchant in the middle,
// the commander, a bonfire before the king, and the king
const STOP_KINDS = ['L1', 'L2', 'L3', 'M', 'L4', 'B', 'L5']; // M: once the merchant, now a champion (the merchant waits at the bonfires)
const CHAMPION_NAMES = ['Gristle Abbot', 'Sluice Warden', 'Gnomon Wraith', 'Censer Widow', 'Ledger Brute', 'Lamp-Drowned Stag', 'Cinder Penitent', 'Gilt Mummer', 'Tithe Collector', 'Palimpsest Hound'];
const PHASE2_KINGS = [2, 4, 6, 8, 9]; // these kings rise again at half health
// ten regions, each painted with its own road. main: the road from the bottom up (0..1 of the painting),
// stops: where the seven stops sit on it, sides: the two side paths to prize games, the den or a secret door
const WORLDS = [
  { name: 'The Knotted Pass', place: 'The Oathstone', tint: '#c8402e', sig: 'silk', secret: 'straw',
    main: [[.55, .99], [.53, .88], [.46, .8], [.38, .72], [.33, .65], [.37, .6], [.44, .57], [.56, .51], [.68, .45], [.7, .38], [.66, .33], [.7, .29], [.62, .25], [.52, .22], [.53, .17], [.58, .12]],
    stops: [1, 3, 6, 7, 9, 12, 15], sides: [{ after: 1, from: 4, pts: [[.25, .52], [.17, .44], [.12, .38], [.16, .3]] }, { after: 4, from: 10, pts: [[.78, .3], [.86, .27]] }] },
  { name: 'The Verdigris Weir', place: 'The Throat of Glass', tint: '#3aa88a', sig: 'shatter', secret: 'kite',
    main: [[.48, .99], [.5, .88], [.56, .77], [.55, .69], [.47, .63], [.4, .57], [.45, .52], [.55, .49], [.65, .46], [.69, .38], [.67, .31], [.56, .27], [.62, .22], [.66, .16]],
    stops: [1, 3, 5, 7, 9, 11, 13], sides: [{ after: 2, from: 5, pts: [[.3, .52], [.2, .47], [.12, .4], [.12, .33], [.17, .28]] }, { after: 3, from: 8, pts: [[.76, .5], [.84, .45], [.9, .38], [.95, .31]] }] },
  { name: 'The Starless Orrery', place: 'The Last Aperture', tint: '#5a7aff', sig: 'iris', secret: 'gecko',
    main: [[.38, .99], [.38, .88], [.43, .78], [.53, .72], [.55, .64], [.45, .58], [.36, .53], [.45, .47], [.56, .42], [.63, .37], [.6, .3], [.66, .25], [.62, .19], [.6, .12]],
    stops: [1, 3, 5, 7, 9, 11, 13], sides: [{ after: 2, from: 6, pts: [[.25, .46], [.15, .38], [.18, .3], [.12, .22], [.1, .14]] }, { after: 4, from: 9, pts: [[.74, .34], [.82, .33], [.9, .31]] }] },
  { name: 'The Violet Wake', place: 'Chapel of the Unlit Wing', tint: '#9a6ad0', sig: 'chorus', secret: 'hushback',
    main: [[.45, .99], [.47, .89], [.57, .8], [.47, .71], [.38, .66], [.46, .59], [.4, .52], [.47, .46], [.53, .42], [.58, .35], [.6, .29], [.57, .24], [.62, .2], [.65, .16]],
    stops: [1, 3, 5, 7, 9, 11, 13], sides: [{ after: 2, from: 6, pts: [[.3, .45], [.22, .38], [.2, .3], [.22, .24], [.16, .19]] }, { after: 3, from: 8, pts: [[.66, .43], [.78, .41], [.88, .38], [.93, .3]] }] },
  { name: 'The Debt Quarry', place: 'The Mountain Lock', tint: '#d0a040', sig: 'ramcharge', secret: 'purse',
    main: [[.33, .99], [.27, .87], [.27, .77], [.37, .69], [.5, .63], [.58, .58], [.5, .53], [.4, .49], [.48, .44], [.6, .4], [.47, .35], [.38, .31], [.55, .26], [.68, .22], [.68, .15]],
    stops: [1, 3, 5, 7, 9, 11, 14], sides: [{ after: 4, from: 9, pts: [[.7, .44], [.78, .5], [.86, .55]] }, { after: 5, from: 11, pts: [[.28, .29], [.2, .26], [.13, .22]] }] },
  { name: 'The Widow\u2019s Beacon', place: 'The Green Lantern', tint: '#3ad08a', sig: 'beacon', secret: 'clam',
    main: [[.4, .99], [.38, .86], [.36, .74], [.36, .63], [.44, .57], [.52, .52], [.58, .46], [.62, .41], [.53, .37], [.5, .31], [.57, .27], [.6, .22], [.57, .17], [.55, .13]],
    stops: [1, 3, 5, 7, 9, 11, 13], sides: [{ after: 1, from: 3, pts: [[.25, .55], [.15, .47], [.12, .38], [.16, .3], [.2, .24]] }, { after: 3, from: 7, pts: [[.72, .42], [.81, .4], [.89, .36]] }] },
  { name: 'The Ash Meridian', place: 'The Eclipse Stair', tint: '#e05a2a', sig: 'eclipse', secret: 'hare',
    main: [[.45, .99], [.47, .87], [.5, .77], [.46, .68], [.42, .6], [.45, .52], [.4, .46], [.45, .41], [.5, .36], [.57, .31], [.63, .28], [.6, .24], [.6, .14]],
    stops: [1, 3, 5, 7, 9, 11, 12], sides: [{ after: 1, from: 4, pts: [[.3, .55], [.2, .52], [.12, .45], [.12, .37], [.17, .29]] }, { after: 1, from: 3, pts: [[.58, .62], [.68, .57], [.78, .52], [.86, .48]] }] },
  { name: 'The Lacquered Gate', place: 'The King\u2019s Last Mask', tint: '#d0303a', sig: 'pears', secret: 'matron',
    main: [[.4, .99], [.38, .87], [.38, .77], [.43, .68], [.46, .61], [.36, .55], [.4, .48], [.5, .45], [.56, .4], [.52, .33], [.55, .27], [.58, .22], [.61, .16]],
    stops: [1, 3, 5, 7, 9, 11, 12], sides: [{ after: 2, from: 5, pts: [[.28, .48], [.22, .42], [.18, .36]] }, { after: 3, from: 7, pts: [[.62, .48], [.72, .47], [.8, .44], [.85, .4]] }] },
  { name: 'The Grey Tithe', place: 'The Silk Longhouse', tint: '#8a9aa0', sig: 'coins', secret: 'stitch',
    main: [[.47, .99], [.46, .87], [.44, .77], [.41, .68], [.5, .61], [.57, .54], [.48, .48], [.47, .43], [.57, .39], [.65, .33], [.64, .27], [.67, .22], [.65, .16]],
    stops: [1, 3, 5, 7, 9, 11, 12], sides: [{ after: 1, from: 3, pts: [[.3, .6], [.18, .56], [.12, .47], [.13, .38], [.1, .31], [.14, .24]] }, { after: 1, from: 4, pts: [[.62, .6], [.72, .56], [.77, .5], [.86, .46]] }] },
  { name: 'The Abbey of Errata', place: 'The Shut Book', tint: '#c8b080', sig: 'pages', secret: 'noodle',
    main: [[.38, .99], [.42, .88], [.5, .8], [.56, .72], [.46, .63], [.36, .56], [.44, .52], [.55, .5], [.65, .47], [.67, .41], [.61, .35], [.64, .27], [.59, .19]],
    stops: [1, 3, 5, 7, 9, 11, 12], sides: [{ after: 2, from: 5, pts: [[.27, .5], [.19, .45], [.13, .39]] }, { after: 4, from: 9, pts: [[.75, .38], [.82, .34], [.87, .3]] }] },
];
const BOSSES = {
  // the old hand-drawn bosses now guard the secret doors (one per area)
  straw: { name: 'The Strawmaid', img: 'straw' }, purse: { name: 'Purse Toad', img: 'purse' }, hushback: { name: 'Hushback', img: 'hushback' },
  pear: { name: 'The Pear Hanger', img: 'pear' }, kite: { name: 'Grinning Kite', img: 'kite' }, clam: { name: 'Giggle Clam', img: 'clam' },
  hare: { name: 'Shadow Hare', img: 'hare' }, chorus: { name: 'The Chorus', img: 'chorus' }, stitch: { name: 'Stitchbeak', img: 'stitch' },
  cushion: { name: 'Sir Cushion', img: 'cushion' }, gecko: { name: 'The Moulting', img: 'gecko' }, bishop: { name: 'The Hinged Bishop', img: 'bishop' },
  curtain: { name: 'The Last Curtain', img: 'curtain' }, matron: { name: 'The Matron of Masks', img: 'matron' }, noodle: { name: 'The Grinning Null', img: 'noodle' },
};
for (const id in BOSSES) Object.assign(BOSSES[id], { unique: true, secret: true, side: true, pool: ALL_PATTERNS });
// area bosses: slot 1-4 get more varied attacks as they go, slot 5 is the area's final boss with its signature attack
(() => {
  const EASY = ['rain', 'sleet', 'aimed', 'walls', 'bounce', 'arrows'], MID = ['burst', 'sprinkler', 'cross', 'diag', 'phantom'], HARD = ['spiral', 'chase'];
  WORLDS.forEach((W, a) => {
    let seed = a * 7919 + 17; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const take = (arr, n) => arr.slice().sort(() => rnd() - .5).slice(0, n);
    const late = a >= 6 ? 1 : 0;
    W.bosses = AREA_BOSS_NAMES[a].map((name, s) => {
      const id = `a${a + 1}_${s + 1}`, pool = s === 0 && a === 0 ? ['lasers'] : ['lasers', 'gargoyles']; // gargoyles join from the second foe on
      if (s === 0) pool.push(...take(EASY, 3), ...take(MID, late), ...take(RITES(a), 1));
      else if (s === 1) pool.push(...take(EASY, 3), ...take(MID, 1 + late), ...take(RITES(a), 1));
      else if (s === 2) pool.push(...take(EASY, 2), ...take(MID, 2), ...take(HARD, late), ...take(RITES(a), 2));
      else if (s === 3) pool.push(...take(EASY, 2), ...take(MID, 2), ...take(HARD, 1), ...take(RITES(a), 2));
      else pool.push(W.sig, ...take(EASY, 2), ...take(MID, 3), ...HARD, ...take(RITES(a), 3));
      BOSSES[id] = { name, img: `b/${String(a + 1).padStart(2, '0')}-${s + 1}`, pool, unique: s === 4, area: a, king: s === 4 ? a : null };
      return id;
    });
    W.final = W.bosses[4];
    W.champ = `a${a + 1}_m`;
    BOSSES[W.champ] = { name: CHAMPION_NAMES[a], img: `b/${String(a + 1).padStart(2, '0')}-m`, pool: ['lasers', 'gargoyles', ...take(EASY, 2), ...take(MID, 2), ...take(HARD, late), ...take(RITES(a), 2)], unique: false, area: a, king: null, champ: true };
    if (PHASE2_KINGS.includes(a)) BOSSES[W.final].phase2 = true;
    BOSSES[W.secret].img = `b/${String(a + 1).padStart(2, '0')}-s`; // the region's horror, painted with the region's foes
  });
})();

// lines (TAUNTS, BOSS_LINES, taunt) live in lore.js
const FINAL_WORLD = WORLDS.length;
// ---------------------------------------------------------------- difficulty
// Hard from the first fight. Every normal foe is a bit harder than the one before it, across all chapters (index 0..55).
// A chapter's king is a spike on top: harder than the next chapter's first foe.
const levelIndex = (w, k) => (w - 1) * 4 + Math.min(k, 4) - 1;
function levelD(w, k, j = 1) {
  let d = 5.4 + levelIndex(w, k) * .025;           // v44: hard from the very first foe (5.4) .. 6.4 (chapter 10, foe 4); was 3.85 .. 6.19
  if (k >= 5) d += .5 + w * .03;                    // kings: +0.53 .. +0.8
  return Math.min(d, 8.5);                          // v36: a new journey keeps every attack as it was (see ngW)
}
// New Game+ (a new journey), the Dark Souls way: the same foes with the same attacks, but they last longer, hit harder
// and leave more souls. Early chapters are raised the most (towards the end of the first journey), and every further
// cycle adds a little more, up to the seventh (Journey 8); after that it stays.
const NG_CYCLES = 7;
const ngC = (j) => clamp((j || 1) - 1, 0, NG_CYCLES);
const ngW = (w, j) => (ngC(j) ? w + (FINAL_WORLD - Math.min(w, FINAL_WORLD)) * .75 : w); // the chapter a foe's numbers come from
const ngK = (j, per) => (ngC(j) ? 1 + per * (ngC(j) - 1) : 1);
// how many normal-speed hits of the expected weapon a foe takes; turned into HP with expAR (souls.js)
function levelHP(w, k, j = 1) {
  const we = ngW(w, j), n = Math.round(6 + levelIndex(we, k) * .25); // 6 .. 20 hits
  const hp = k >= 5 ? n + 5 + Math.floor(we / 3) : n;
  return hp * ngK(j, .08);
}
const BOSS_HP_K = 5; // v39: every foe lasts five times as long
const bossHP = (w, k, j = 1) => Math.round(levelHP(w, k, j) * expAR(Math.min(ngW(w, j), 14)) * BOSS_HP_K / 5) * 5;
// obstacles join the fights as you go (level index from which they appear)
const HAZARDS = {
  gates: { name: 'Walls', from: 5, desc: 'Close rows of <b class="r">ancient walls</b> rush through the arena. Slip through their gaps. While they pass, every other attack holds still.' },
  crush: { name: 'Closing walls', from: 14, desc: 'Two walls <b class="r">close in</b> from the sides, then pull back.' },
  sweep: { name: 'Scythe', from: 26, desc: 'A <b class="r">scythe</b> sweeps around the arena. Watch the warning arc.' },
  rubble: { name: 'Falling masonry', from: 8, desc: 'Shadows gather on the floor, then <b class="r">stones crash down</b> on them, one after another.' },
  hands: { name: 'Grasping hands', from: 18, desc: 'Dark circles open <b class="r">where you stand</b>, three times in a row. Keep moving.' },
  pendulum: { name: 'Pendulum blade', from: 30, desc: 'A <b class="r">blade on a chain</b> swings through the middle. Its path glows first; the chain is harmless.' },
};
const hazardsFor = (w, k, j = 1) => Object.keys(HAZARDS).filter((id) => levelIndex(w, k) >= HAZARDS[id].from);
const DEBUFFS = {
  haste: { name: 'Haste', desc: 'Bullets move 20% faster.' },
  narrow: { name: 'Narrow Gaps', desc: 'Laser safe spots are 20% smaller.' },
  quick: { name: 'Quick Fuse', desc: 'Lasers give you 20% less warning.' },
};
const SKINS = {
  classic: { name: 'Ember Soul', col: '#ff7a2a', r: 1, soul: 'ember' },
  gold: { name: 'Gilded Soul', col: '#ffc23d', r: 3, soul: 'gilded' },
  ghost: { name: 'Pale Soul', col: '#e8f4ff', r: 2, soul: 'pale' },
  frost: { name: 'Rime Soul', col: '#5ab4ff', r: 4, soul: 'rime' },
  ember: { name: 'Cinder Soul', col: '#ff4a32', r: 1, soul: 'cinder' },
  mint: { name: 'Tide Soul', col: '#47f0bd', r: 1, soul: 'tide' },
  prism: { name: 'Dusk Soul', col: '#ff6ad0', r: 5, soul: 'dusk' },
  void: { name: 'Void Soul', col: '#a05aff', secret: true, r: 5, soul: 'void' },
  thorn: { name: 'Thornbound Soul', col: '#d04050', secret: true, mighty: true, r: 5, soul: 'thorn' },
  mighty: { name: 'Soul of the Mighty', col: '#e02a3a', secret: true, mighty: true, r: 6, soul: 'crimson' },
};
// hit effects: what bursts out of the boss when a sword lands (stored under the old 'trails' key)
const TRAILS = {
  none: { name: 'Classic', r: 1 },
  sparkle: { name: 'Sparks', r: 1 },
  confetti: { name: 'Confetti', r: 1 },
  bubbles: { name: 'Bubbles', r: 2 },
  petals: { name: 'Petals', r: 2 },
  flame: { name: 'Fireburst', r: 3 },
  ink: { name: 'Ink Splash', r: 3 },
  stardust: { name: 'Stardust', r: 4 },
  shards: { name: 'Glass Shards', r: 4 },
  thunder: { name: 'Thunderclap', r: 5 },
  nova: { name: 'Prism Nova', r: 5 },
};
// older iPhones lack roundRect on canvas: fall back to a plain rectangle
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };

// shared run state (defined here so every module sees it). run = the character and where it stands.
let run = null, stats = null, R = null;
// stats used by the fight: the character's numbers plus fixed values the arena expects
function refreshStats() {
  const C = run ? charStats(run) : charStats(newCharacter());
  stats = Object.assign(C, { grazeMul: 1, warnMul: 1, speedMul: 1, hitMul: 1, swordMax: 1, swordLife: 1, regen: 0 });
  if (run) run.hp = clamp(run.hp == null ? stats.maxHP : run.hp, 0, stats.maxHP);
  return stats;
}
function heal(n) { run.hp = Math.min(stats.maxHP, run.hp + n); }
