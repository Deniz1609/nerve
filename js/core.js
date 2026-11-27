'use strict';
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
const fmt = (n) => Math.round(n).toLocaleString('en-US');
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
const store = {
  get(k, d) { try { const v = localStorage.getItem('nerve.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('nerve.' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
  del(k) { try { localStorage.removeItem('nerve.' + k); } catch (e) { /* ignore */ } },
};
const settings = Object.assign({ sound: true, music: true, haptics: true, shake: true, sens: 'normal', skin: 'classic', trail: 'none' }, store.get('settings', {}));
const saveSettings = () => store.set('settings', settings);
// permanent progress: journey = prestige level, chapter = highest open chapter in that journey,
// rush = boss rush open, weapons/weapon = mythic blades (the Abyss Sword)
const unlocks = Object.assign({ skins: ['classic'], trails: ['none'], techs: [], tech: null, chapter: 1, journey: 1, rush: false, rushDone: false, weapons: [], weapon: null, intro: false }, store.get('unlocks', {}));
const saveUnlocks = () => store.set('unlocks', unlocks);
function unlock(kind, id) { const l = unlocks[kind]; if (l.includes(id)) return false; l.push(id); store.set('unlocks', unlocks); return true; }
let Q; try { Q = new URLSearchParams(location.search); } catch (e) { Q = new URLSearchParams(''); }
const DBG = { god: Q.has('god'), fast: clamp(+(Q.get('fast') || 1) || 1, .25, 8) };
const TEST = DBG.god || Q.has('test') || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
function buzz(p) { if (!settings.haptics) return; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* not allowed */ } }

// =====================================================================
// audio (all synthesised)
// =====================================================================
const Snd = (() => {
  let ac = null, master, sfx, mus, noiseBuf, timer = null, step = 0, nextT = 0, mode = 'menu', room;
  function init() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { ac = new AC(); } catch (e) { return; }
      // signal chain: voices -> sfx/mus -> warm low-pass -> master (+ a small room reverb) -> gentle compressor
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.connect(ac.destination);
      master = ac.createGain(); master.gain.value = .9; master.connect(comp);
      const warm = ac.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 6200; warm.Q.value = .5; warm.connect(master);
      room = ac.createConvolver(); const ir = ac.createBuffer(2, ac.sampleRate * 1.4, ac.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
      room.buffer = ir; const wet = ac.createGain(); wet.gain.value = .2; room.connect(wet); wet.connect(master);
      sfx = ac.createGain(); sfx.gain.value = .8; sfx.connect(warm); sfx.connect(room);
      mus = ac.createGain(); mus.gain.value = 0; mus.connect(warm); mus.connect(room);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    sync();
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
  let S16 = .15, area = -1, king = -1, rage = 0;
  // every area has its own map theme: tempo, key, scale, chord loop, lead voice and beat
  const SC = { pen: [0, 2, 4, 7, 9], lyd: [0, 2, 4, 6, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], mix: [0, 2, 4, 5, 7, 9, 10],
    phd: [0, 1, 4, 5, 7, 8, 10], hm: [0, 2, 3, 5, 7, 8, 11], ins: [0, 1, 5, 7, 8], who: [0, 2, 4, 6, 8, 10] };
  const THEMES = [
    { bpm: 76, root: 50, sc: 'min', prog: [0, 3, 4, 2], lead: 'bell', beat: 'soft', dens: .4 },        // Red Thread Pass
    { bpm: 84, root: 53, sc: 'dor', prog: [0, 1, 4, 3], lead: 'pluck', beat: 'soft', dens: .45 },      // Glass Serpent
    { bpm: 70, root: 45, sc: 'min', prog: [0, 5, 3, 6], lead: 'sine', beat: 'pulse', dens: .35 },       // Last Aperture
    { bpm: 84, root: 50, sc: 'dor', prog: [0, 6, 3, 0], lead: 'organ', beat: 'waltz', bar: 12, dens: .45 }, // Chapel of Moths
    { bpm: 80, root: 52, sc: 'phd', prog: [0, 6, 3, 0], lead: 'pluck', beat: 'soft', dens: .45 },       // Gilded Sink
    { bpm: 80, root: 48, sc: 'min', prog: [0, 5, 6, 4], lead: 'sine', beat: 'waves', bar: 12, dens: .4 }, // Drowned Beacon
    { bpm: 78, root: 50, sc: 'phd', prog: [0, 1, 0, 6], lead: 'pluck', beat: 'frame', dens: .45 },      // Eclipsed Throne
    { bpm: 66, root: 45, sc: 'hm', prog: [0, 3, 4, 0], lead: 'organ', beat: 'soft', dens: .35 },        // Organ Below
    { bpm: 82, root: 52, sc: 'ins', prog: [0, 3, 1, 4], lead: 'koto', beat: 'soft', dens: .45 },        // Lantern King
    { bpm: 90, root: 50, sc: 'dor', prog: [0, 3, 6, 4], lead: 'pluck', beat: 'pulse', dens: .45 },      // Thunder Nest
    { bpm: 84, root: 45, sc: 'hm', prog: [0, 3, 4, 0], lead: 'harpsi', beat: 'soft', dens: .45 },       // Black Rook
    { bpm: 64, root: 46, sc: 'who', prog: [0, 1, 0, 2], lead: 'sine', beat: 'drip', dens: .3 },         // Moth-Tithe Fen
    { bpm: 70, root: 49, sc: 'min', prog: [0, 5, 2, 6], lead: 'bell', beat: 'soft', dens: .35 },        // Wolfglass Vigil
    { bpm: 74, root: 52, sc: 'hm', prog: [0, 6, 4, 0], lead: 'organ', beat: 'frame', bar: 12, dens: .4 }, // Misbound Abbey
  ];
  const rng = (seed) => { let s = seed; return () => ((s = (s * 48271) % 2147483647) / 2147483647); };
  const melody = (seed, L, dens, span = 7) => { const r = rng(seed); return [0, 1].map(() => Array.from({ length: L }, (_, i) => (i % 2 === 0 || r() < .3) && r() < dens + (i % 4 === 0 ? .3 : 0) ? Math.floor(r() * span) - 1 : null)); };
  THEMES.forEach((T, a) => { T.mel = melody(a * 1103 + 7, T.bar || 16, T.dens); });
  // the regular bosses of a chapter all share one driving battle theme, built from the chapter's own key
  const BATTLE_PROG = [[0, 5, 3, 4], [0, 3, 4, 0], [0, 6, 5, 4], [0, 5, 6, 4], [0, 3, 6, 4], [0, 1, 6, 4]];
  const BATTLE = THEMES.map((T, a) => {
    const r = rng(a * 7907 + 3), sc = { pen: 'min', lyd: 'dor', mix: 'dor', who: 'who', ins: 'ins' }[T.sc] || T.sc;
    // a catchy riff: a 16-step motif with a strong pulse, answered by a variation
    const mot = Array.from({ length: 16 }, (_, i) => ([0, 3, 6, 8, 10, 12, 14].includes(i) || r() < .18) ? Math.floor(r() * 6) - 1 : null);
    const ans = mot.map((n, i) => i >= 8 && n != null ? n + (i % 4 === 0 ? 2 : -1) : n);
    return { bpm: Math.round(clamp(T.bpm * 1.55, 118, 148)), root: T.root - 2, sc, prog: BATTLE_PROG[a % BATTLE_PROG.length], lead: ['brass', 'strings', 'brass', 'bell'][a % 4], mot, ans };
  });
  // every king has a theme of their own; index 14 is the secret bosses' theme
  const KTH = [
    { bpm: 132, root: 45, sc: 'min', prog: [0, 5, 6, 4], lead: 'brass', perc: 'war', ost: 'gallop' },
    { bpm: 108, root: 50, sc: 'hm', prog: [0, 3, 4, 0], lead: 'bell', perc: 'tick', ost: 'arp' },
    { bpm: 92, root: 43, sc: 'who', prog: [0, 1, 0, 2], lead: 'choir', perc: 'pulse', ost: 'drone' },
    { bpm: 100, root: 50, sc: 'dor', prog: [0, 6, 3, 4], lead: 'organ', perc: 'waltz', ost: 'arp', bar: 12 },
    { bpm: 140, root: 48, sc: 'phd', prog: [0, 1, 6, 0], lead: 'brass', perc: 'drive', ost: 'gallop' },
    { bpm: 96, root: 46, sc: 'min', prog: [0, 5, 2, 6], lead: 'choir', perc: 'war', ost: 'swell' },
    { bpm: 120, root: 49, sc: 'phd', prog: [0, 1, 0, 6], lead: 'pluck', perc: 'frame', ost: 'arp' },
    { bpm: 84, root: 41, sc: 'hm', prog: [0, 3, 4, 0], lead: 'organ', perc: 'war', ost: 'drone' },
    { bpm: 126, root: 47, sc: 'ins', prog: [0, 3, 1, 4], lead: 'koto', perc: 'taiko', ost: 'gallop' },
    { bpm: 144, root: 50, sc: 'dor', prog: [0, 3, 6, 4], lead: 'brass', perc: 'drive', ost: 'arp' },
    { bpm: 112, root: 45, sc: 'hm', prog: [0, 5, 3, 4], lead: 'harpsi', perc: 'march', ost: 'gallop' },
    { bpm: 92, root: 52, sc: 'hm', prog: [0, 1, 5, 4], lead: 'choir', perc: 'tick', ost: 'arp' },
    { bpm: 138, root: 44, sc: 'min', prog: [0, 6, 5, 4], lead: 'brass', perc: 'war', ost: 'gallop' },
    { bpm: 104, root: 45, sc: 'hm', prog: [0, 3, 4, 0], lead: 'organ', perc: 'war', ost: 'swell' },
    { bpm: 150, root: 46, sc: 'ins', prog: [0, 1, 0, 1], lead: 'pluck', perc: 'drive', ost: 'arp' },
  ];
  KTH.forEach((T, i) => { T.mel = melody(i * 3511 + 91, T.bar || 16, .5, 8); });
  const m2f = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const deg = (T, i) => { const sc = SC[T.sc], n = sc.length; return T.root + sc[((i % n) + n) % n] + 12 * Math.floor(i / n); };
  const M = (o) => tone(Object.assign({ out: mus }, o));
  function voice(kind, f, t, v, dur) {
    if (kind === 'bell') { M({ f, type: 'sine', dur: .9, vol: v, at: t, a: .003 }); M({ f: f * 2.76, type: 'sine', dur: .35, vol: v * .3, at: t, a: .003 }); }
    else if (kind === 'marimba') { M({ f, type: 'sine', dur: .28, vol: v * 1.2, at: t, a: .002 }); M({ f: f * 4, type: 'sine', dur: .06, vol: v * .4, at: t, a: .002 }); }
    else if (kind === 'organ') { [1, 2, 3].forEach((m, k) => M({ f: f * m, type: 'sine', dur: dur || S16 * 3.5, vol: v * [.7, .4, .2][k], at: t, a: .05 })); }
    else if (kind === 'harpsi') { M({ f, type: 'sawtooth', dur: .35, vol: v * .8, at: t, a: .002 }); M({ f: f * 2, type: 'triangle', dur: .2, vol: v * .3, at: t, a: .002 }); }
    else if (kind === 'koto') { M({ f, f2: f * .995, type: 'triangle', dur: .6, vol: v, at: t, a: .002 }); M({ f: f * 3, type: 'sine', dur: .12, vol: v * .3, at: t, a: .002 }); }
    else if (kind === 'pluck') M({ f, type: 'triangle', dur: .32, vol: v * 1.1, at: t, a: .002 });
    else if (kind === 'brass') { M({ f, type: 'sawtooth', dur: dur || S16 * 2.6, vol: v * .9, at: t, a: .035 }); M({ f: f * 1.004, type: 'sawtooth', dur: dur || S16 * 2.6, vol: v * .5, at: t, a: .05 }); }
    else if (kind === 'strings') { M({ f, type: 'sawtooth', dur: dur || S16 * 3.2, vol: v * .7, at: t, a: .06 }); M({ f: f * .997, type: 'sawtooth', dur: dur || S16 * 3.2, vol: v * .5, at: t, a: .08 }); }
    else if (kind === 'choir') { M({ f, type: 'sine', dur: dur || S16 * 6, vol: v, at: t, a: .25 }); M({ f: f * 1.005, type: 'sine', dur: dur || S16 * 6, vol: v * .7, at: t, a: .3 }); M({ f: f * 2, type: 'triangle', dur: dur || S16 * 6, vol: v * .15, at: t, a: .3 }); }
    else M({ f, type: 'sine', dur: dur || S16 * 3, vol: v * 1.1, at: t, a: .03 });
  }
  const kick = (t, f = 110, v = .25, d = .18) => M({ f, f2: f * .3, type: 'sine', dur: d, vol: v, at: t });
  const hat = (t, v) => noise({ f: 7500, ft: 'highpass', dur: .03, vol: v, at: t, out: mus });
  const snare = (t, v) => { noise({ f: 1800, dur: .13, vol: v, at: t, out: mus }); M({ f: 190, f2: 140, type: 'triangle', dur: .08, vol: v * .5, at: t }); };
  const timp = (t, f, v) => { M({ f, f2: f * .55, type: 'sine', dur: .7, vol: v, at: t, a: .004 }); noise({ f: f * 3, f2: f, dur: .25, vol: v * .5, ft: 'lowpass', at: t, out: mus }); };
  // ---- map: the chapter's calm theme
  function playArea(s, t) {
    const T = THEMES[area], L = T.bar || 16;
    const bar = Math.floor(s / L) % 4, i = s % L, d = T.prog[bar], ch = [deg(T, d), deg(T, d + 2), deg(T, d + 4)];
    if (i === 0) M({ f: m2f(ch[0] - 12), type: 'triangle', dur: S16 * L, vol: .13, at: t, a: .08 });
    if (i === 0) voice('choir', m2f(ch[1]), t, .018, S16 * L);
    if (i % 2 === 0) M({ f: m2f(ch[(i / 2) % 3] + 12), type: 'sine', dur: S16 * 1.6, vol: .018, at: t });
    const ph = T.mel[bar === 2 ? 1 : 0][i];
    if (ph != null && mode !== 'pause') voice(T.lead, m2f(deg(T, d + ph) + 12), t, .034);
    if (mode === 'pause') return;
    if (T.beat === 'waltz') { if (i % 12 === 0) kick(t, 100, .15); }
    else if (T.beat === 'pulse') { if (i % 4 === 0) M({ f: m2f(T.root - 12), type: 'sine', dur: S16 * 3, vol: .1, at: t }); }
    else if (T.beat === 'waves') { if (i === 0) noise({ f: 400, f2: 1600, dur: S16 * 10, vol: .04, q: .5, at: t, out: mus }); }
    else if (T.beat === 'frame') { if (i === 0 || i === 6 || i === 10) kick(t, i ? 160 : 100, i ? .08 : .16); }
    else if (T.beat === 'drip') { if (i === 5 || i === 13) M({ f: m2f(T.root + 36 + (i === 5 ? 7 : 3)), type: 'sine', dur: .4, vol: .025, at: t, a: .002 }); }
    else if (i === 0) kick(t, 90, .13, .3);
  }
  // ---- regular boss fights: the chapter's battle theme
  function playBattle(s, t) {
    const B = BATTLE[area], bar = Math.floor(s / 16) % 4, i = s % 16, d = B.prog[bar];
    const ch = [deg(B, d), deg(B, d + 2), deg(B, d + 4)];
    // bass ostinato in eighths: root, root, octave, root ...
    if (i % 2 === 0) M({ f: m2f(ch[0] - 24 + ([0, 0, 12, 0, 7, 0, 12, 10][i / 2] || 0)), type: 'sawtooth', dur: S16 * 1.7, vol: .07, at: t, a: .004 });
    if (i === 0 || i === 8) voice('strings', m2f(ch[1]), t, .03, S16 * 7.5);
    if (i === 0) voice('strings', m2f(ch[2]), t, .022, S16 * 15);
    const ph = (bar % 2 ? B.ans : B.mot)[i];
    if (ph != null) voice(B.lead, m2f(deg(B, d + ph) + 12), t, .042);
    if (i === 0 || i === 6 || i === 8 || i === 11) kick(t, 105, .26);
    if (i === 4 || i === 12) snare(t, .11);
    if (i % 2 === 0) hat(t, .03); if (i === 14 || i === 15) hat(t, .045);
    if (i === 0 && bar === 0) timp(t, m2f(ch[0] - 24), .3);
    if (rage > .5 && i % 4 === 2) M({ f: m2f(ch[2] + 24), type: 'sine', dur: S16, vol: .018, at: t });
  }
  // ---- kings: a theme of their own
  function playKing(s, t) {
    const T = KTH[king], L = T.bar || 16, bar = Math.floor(s / L) % 4, i = s % L, d = T.prog[bar];
    const ch = [deg(T, d), deg(T, d + 2), deg(T, d + 4)], hot = rage > .5;
    if (i === 0) { voice('choir', m2f(ch[0]), t, .03, S16 * L); voice('choir', m2f(ch[1]), t, .025, S16 * L); voice('choir', m2f(ch[2] - 12), t, .02, S16 * L); M({ f: m2f(ch[0] - 24), type: 'triangle', dur: S16 * L, vol: .14, at: t, a: .05 }); }
    if (T.ost === 'gallop') { if (i % 4 !== 1) M({ f: m2f(ch[0] - 12), type: 'sawtooth', dur: S16 * .9, vol: .06, at: t, a: .004 }); }
    else if (T.ost === 'arp') { if (i % 2 === 0) M({ f: m2f(ch[(i / 2) % 3]), type: 'triangle', dur: S16 * 1.6, vol: .04, at: t }); }
    else if (T.ost === 'swell') { if (i % 8 === 0) voice('strings', m2f(ch[0] - 12), t, .05, S16 * 8); }
    else if (i % 4 === 0) M({ f: m2f(ch[0] - 12), type: 'sine', dur: S16 * 3.5, vol: .09, at: t });
    const ph = T.mel[bar === 3 ? 1 : 0][i];
    if (ph != null) voice(T.lead, m2f(deg(T, d + ph) + 12 + (hot && T.lead !== 'choir' ? 12 : 0)), t, T.lead === 'choir' ? .035 : .045);
    switch (T.perc) {
      case 'war': if (i === 0 || i === 3 || i === 8) timp(t, m2f(T.root - 24), i ? .16 : .26); if (i === 12) snare(t, .1); break;
      case 'tick': if (i % 2 === 0) hat(t, .03); if (i === 0) kick(t, 90, .2, .3); if (i === 10) M({ f: m2f(T.root + 31), type: 'sine', dur: .2, vol: .02, at: t, a: .002 }); break;
      case 'pulse': if (i % 4 === 0) M({ f: m2f(T.root - 12), type: 'sine', dur: S16 * 3, vol: .1, at: t }); if (i === 0) timp(t, m2f(T.root - 24), .2); break;
      case 'waltz': if (i % 12 === 0) timp(t, m2f(T.root - 24), .22); if (i % 4 === 0 && i) hat(t, .03); break;
      case 'drive': if (i % 4 === 0) kick(t, 130, .28); if (i === 4 || i === 12) snare(t, .12); if (i % 2 === 0) hat(t, .04); break;
      case 'frame': if (i === 0 || i === 3 || i === 6 || i === 10) kick(t, i ? 160 : 100, i ? .12 : .25); break;
      case 'taiko': if (i === 0 || i === 8 || i === 11) timp(t, 70, .3); if (i === 14) noise({ f: 2500, dur: .05, vol: .07, at: t, out: mus }); break;
      case 'march': if (i % 8 === 0) timp(t, m2f(T.root - 24), .22); if (i === 4 || i === 12 || i === 14 || i === 15) snare(t, .07); break;
    }
    if (hot && i % 2 === 0) hat(t, .03);
    if (hot && i === 8) timp(t, m2f(T.root - 17), .2);
  }
  // ---- title and bonfire: slow, dark choir with a distant bell
  const MENU = [[45, 52, 57, 60], [41, 48, 53, 57], [38, 50, 53, 57], [40, 47, 52, 56]];
  function playMenu(s, t) {
    const bar = Math.floor(s / 16) % 4, i = s % 16, ch = MENU[bar];
    if (i === 0) { voice('choir', m2f(ch[1]), t, .03, S16 * 16); voice('choir', m2f(ch[2]), t, .025, S16 * 16); voice('choir', m2f(ch[3]), t, .02, S16 * 16); M({ f: m2f(ch[0] - 12), type: 'triangle', dur: S16 * 16, vol: .12, at: t, a: .4 }); }
    if (mode === 'fire') { if (i % 4 === 0) noise({ f: 2600, dur: .04, vol: .03 + Math.random() * .03, q: 2, at: t + Math.random() * .1, out: mus }); return; }
    if (i === 0 && bar % 2 === 0) bell(m2f(ch[3] + 12), 2.4, .04, 0);
    if (i === 8 && bar === 3) bell(m2f(ch[2] + 12), 2, .03, 0);
  }
  const ARP = [0, 1, 2, 1, 0, 2, 1, 2], CASINO = [[50, 57, 62, 65], [46, 53, 58, 62], [43, 55, 58, 62], [45, 57, 61, 64]];
  function playStep(s, t) {
    if (mode === 'king' && king >= 0) { S16 = 60 / (KTH[king].bpm * (rage > .5 ? 1.06 : 1)) / 4; playKing(s, t); return; }
    if (mode === 'boss' && area >= 0) { S16 = 60 / BATTLE[area].bpm / 4; playBattle(s, t); return; }
    if (area >= 0 && (mode === 'map' || mode === 'pause' || mode === 'play')) { S16 = 60 / THEMES[area].bpm / 4; playArea(s, t); return; }
    if (mode === 'casino') {
      S16 = 60 / 96 / 4; const bar = Math.floor(s / 16) % 4, i = s % 16, ch = CASINO[bar];
      if (i % 8 === 0) M({ f: m2f(ch[0] - 12), type: 'triangle', dur: S16 * 3, vol: .14, at: t });
      if (i % 2 === 0) M({ f: m2f(ch[1 + ARP[i % 8]] + 12), type: 'triangle', dur: S16 * .85, vol: .02, at: t });
      if (i % 4 === 0) kick(t, 120, .12);
      return;
    }
    S16 = 60 / 58 / 4; playMenu(s, t);
  }
  function schedule() {
    if (!ac) return;
    if (nextT < ac.currentTime - .5) nextT = ac.currentTime + .05;
    while (nextT < ac.currentTime + .12) { playStep(step, nextT); nextT += S16; step = (step + 1) % 192; }
  }
  function sync() {
    if (!ac) return;
    const target = !settings.music ? 0 : mode === 'pause' ? .12 : (mode === 'boss' || mode === 'king') ? .5 : .32;
    mus.gain.setTargetAtTime(target, ac.currentTime, .25);
    if (settings.music && !timer) { nextT = ac.currentTime + .06; timer = setInterval(schedule, 30); }
    if (!settings.music && timer) { clearInterval(timer); timer = null; }
  }
  return {
    init, sync, get ctx() { return ac; },
    setMusic(m) { mode = m; sync(); },
    setArea(i) { if (area !== i) { area = i; step = 0; } },
    setKing(i) { if (king !== i) { king = i; step = 0; } },
    setRage(r) { rage = r; },
    suspend() { if (ac && ac.state === 'running') ac.suspend().catch(() => {}); },
    click() { noise({ f: 2400, dur: .03, vol: .08, q: 3 }); tone({ f: 700, type: 'sine', dur: .05, vol: .05 }); },
    select() { noise({ f: 1800, dur: .03, vol: .07, q: 3 }); bell(880, .35, .05, .02); },
    buy() { [0, 1, 2].forEach((i) => bell([784, 988, 1175][i], .6, .06, i * .07)); noise({ f: 5000, dur: .12, vol: .05, ft: 'highpass', delay: .02 }); },
    coin(i = 0) { bell(1568 + i * 60, .45, .05); },
    graze(n = 0) { whoosh(2200 + Math.min(n, 20) * 90, 5200, .09, .07); },
    hit() { thud(150, .45, .45); noise({ f: 3000, f2: 800, dur: .25, vol: .18, q: .6 }); tone({ f: 330, f2: 220, type: 'sine', dur: .5, vol: .08, delay: .05 }); },
    block() { bell(660, .5, .09); whoosh(1500, 5000, .2, .1); },
    charge(d) { noise({ f: 300, f2: 2600, dur: d, vol: .05, q: 2 }); tone({ f: 110, f2: 220, type: 'sine', dur: d, vol: .05, a: d * .6 }); },
    zap() { noise({ f: 4000, f2: 600, dur: .35, vol: .22, q: .5 }); thud(90, .3, .25); for (let i = 0; i < 4; i++) noise({ f: 6000, dur: .02, vol: .12, ft: 'highpass', delay: i * .05 }); },
    spawn() { whoosh(900, 1800, .08, .05); },
    burst() { whoosh(2400, 400, .25, .16); thud(120, .2, .12); },
    go() { bell(392, 1.2, .08); bell(587, 1.2, .06, .02); thud(80, .4, .25); },
    clear() { [523, 659, 784, 1047].forEach((f, i) => bell(f, .8, .05, i * .09)); },
    pack() { whoosh(600, 4000, .35, .14); [392, 523, 659].forEach((f, i) => bell(f, .7, .05, .1 + i * .06)); },
    die() { thud(110, 1.4, .5); noise({ f: 900, f2: 60, dur: 1.4, vol: .3, ft: 'lowpass' }); [392, 330, 262].forEach((f, i) => tone({ f, type: 'sine', dur: .9, vol: .07, delay: .3 + i * .3 })); },
    revive() { [392, 523, 659, 784, 1047].forEach((f, i) => bell(f, 1, .06, i * .08)); },
    heal() { bell(523, .9, .07); bell(784, .9, .05, .1); },
    deny() { thud(140, .18, .15); },
    tick() { noise({ f: 3200, dur: .025, vol: .07, q: 4 }); },
    sword() { whoosh(900, 7000, .2, .2); bell(2093, .5, .045, .08); },
    swordSpawn() { bell(1319, .9, .045); bell(1976, .9, .03, .07); },
    bossHurt() { thud(95, .38, .45); noise({ f: 1200, f2: 300, dur: .18, vol: .22, q: .8 }); },
    bossDie() { thud(60, 1.6, .55); noise({ f: 1500, f2: 80, dur: 1.6, vol: .3 }); [784, 988, 1175, 1568].forEach((f, i) => bell(f, 1.2, .05, .7 + i * .1)); },
    rumble(d) { noise({ f: 90, f2: 200, dur: d, vol: .4, ft: 'lowpass', q: 2 }); tone({ f: 45, f2: 70, type: 'sine', dur: d, vol: .25, a: d * .5 }); },
    evaporate() { whoosh(300, 9000, 1.6, .25); [1047, 1319, 1568, 2093].forEach((f, i) => bell(f, 2, .05, .2 + i * .15)); thud(55, 1.2, .5); },
    squish() { noise({ f: 1600, f2: 250, dur: .14, vol: .22, q: 3 }); thud(200, .1, .12); },
    cackle() { [520, 640, 520].forEach((f, i) => tone({ f, f2: f * .85, type: 'triangle', dur: .07, vol: .05, delay: i * .07 })); },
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
    kindle() { noise({ f: 300, f2: 2400, dur: 1.2, vol: .2, q: .8 }); thud(60, 1, .3); [262, 330, 392].forEach((f, i) => bell(f, 1.8, .04, .3 + i * .12)); },
    rest() { noise({ f: 600, f2: 200, dur: 1.4, vol: .14, ft: 'lowpass' }); [392, 494, 587, 784].forEach((f, i) => bell(f, 1.4, .045, .2 + i * .18)); },
    levelup() { [262, 392, 523, 659, 784].forEach((f, i) => bell(f, 1.2, .05, i * .07)); thud(70, .6, .25); },
    souls(n = 0) { bell(880 + (n % 6) * 70, .5, .035); whoosh(4000, 1500, .2, .04); },
    vial() { noise({ f: 1200, f2: 400, dur: .35, vol: .1, q: 2 }); bell(523, .9, .06, .15); bell(784, .9, .045, .25); },
    cast(sch) { if (sch === 'pyro') { noise({ f: 900, f2: 200, dur: .6, vol: .22, ft: 'lowpass' }); whoosh(400, 2000, .4, .12); } else if (sch === 'mir') { [784, 988, 1319].forEach((f, i) => bell(f, 1, .05, i * .05)); } else if (sch === 'hex') { thud(55, .8, .35); whoosh(2000, 200, .6, .14); } else { whoosh(600, 6000, .3, .14); bell(1568, .8, .05, .05); } },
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
const ALL_PATTERNS = ['rain', 'sleet', 'aimed', 'burst', 'walls', 'bounce', 'sprinkler', 'spiral', 'lasers', 'cross', 'diag', 'chase', 'gargoyles', 'arrows', 'phantom'];
// 14 areas, each painted by the user: a main road (bottom to the final boss) and side branches to prize games etc.
// Coordinates are fractions of the square painting. stops: polyline indexes of L1 L2 shop L3 ... (order of STOP_KINDS).
// sides: { after: stop number the branch leaves from, from: polyline index, pts: the branch out to its spot }
const AREA_BOSS_NAMES = [
  ['Cairn Pipit', 'Knotfoot', 'Smokehorn', 'Ridge Hemwing', 'The Oathbreaker Ram'],
  ['Mirror Anole', 'Orchid Veil', 'Cenote Sailfin', 'Tessera Toucan', 'The Glassjaw Matriarch'],
  ['Rivet Skater', 'Porthole Ray', 'Cable Ferret', 'Airlock Hermit', 'Iris Maw'],
  ['Wickling', 'Keyhole Longwing', 'Well Cantor', 'Lilystone Hind', 'The Vespertine Abbess'],
  ['Orewhistle', 'Foolsgold Cicada', 'Winch Whelk', 'Soot Ewer', 'The Pennyrift Bull'],
  ['Lantern Limpet', 'Wake Plover', 'Wreckcoat Hermit', 'Bellows Seal', 'The Lantern Sounder'],
  ['Umbra Scarab', 'Oarback Skink', 'Sunwell Fennec', 'Procession Ibis', 'The Noonless Jackal'],
  ['Reed Vole', 'Pedal Hopper', 'Velvet Cuttle', 'Pitchfork Hart', 'The Contra Beast'],
  ['Paperfin', 'Soot-Tail Civet', 'Mask Peeper', 'Petal Umbrelling', 'The Gate Eater'],
  ['Static Wren', 'Raincache Tortoise', 'Eggshell Jumper', 'Ribbon Viper', 'The Split-Sky Broodmother'],
  ['Pawnlet', 'Gambit Hare', 'Mirror Bishop', 'Castling Crow', 'The Siege Rook'],
  ['Toll Skater', 'Bobbin Eel', 'Reedmask Bittern', 'Purse Toadlet', 'The Silk Collector'],
  ['Mirror Ptarmigan', 'Lensback Lemming', 'Rimechain Stoat', 'Nightpane Stag', 'The Uncollared Wolf'],
  ['Gutter Wren', 'Inkfoot Newt', 'Clasp Beetle', 'Margin Kid', 'The Bindery Warden'],
];
// the start bonfire sits at the foot of the road; then three foes, the chapter's merchant in the middle,
// the commander, a bonfire before the king, and the king
const STOP_KINDS = ['L1', 'L2', 'L3', 'M', 'L4', 'B', 'L5'];
const WORLDS = [
  { name: 'Red Thread Pass', tint: '#e0503a', sig: 'ramcharge', secret: 'straw',
    main: [[.33, .99], [.35, .9], [.37, .83], [.32, .76], [.26, .71], [.25, .65], [.31, .6], [.37, .54], [.38, .48], [.5, .44], [.62, .39], [.66, .34], [.71, .29], [.74, .24], [.79, .2], [.83, .15]],
    stops: [1, 4, 6, 8, 10, 12, 15], sides: [{ after: 1, from: 5, pts: [[.18, .59], [.11, .54]] }, { after: 5, from: 12, pts: [[.8, .35], [.88, .39]] }] },
  { name: 'The Glass Serpent', tint: '#3ad6a0', sig: 'shatter', secret: 'kite',
    main: [[.6, .99], [.57, .88], [.54, .78], [.55, .68], [.62, .6], [.68, .5], [.68, .42], [.62, .33], [.5, .26], [.44, .21], [.52, .17], [.64, .14], [.72, .11]],
    stops: [1, 3, 4, 5, 7, 9, 12], sides: [{ after: 0, from: 1, pts: [[.48, .8], [.38, .68], [.3, .56], [.22, .46], [.16, .38]] }, { after: 3, from: 5, pts: [[.78, .5], [.86, .46], [.92, .42]] }] },
  { name: 'The Last Aperture', tint: '#5a8aff', sig: 'iris', secret: 'gecko',
    main: [[.42, .99], [.36, .87], [.3, .75], [.33, .66], [.45, .6], [.5, .52], [.47, .43], [.43, .35], [.47, .27], [.55, .22], [.62, .16]],
    stops: [1, 3, 4, 5, 6, 8, 10], sides: [{ after: 1, from: 3, pts: [[.2, .56], [.08, .45]] }, { after: 3, from: 5, pts: [[.6, .48], [.7, .45], [.8, .4], [.87, .37]] }] },
  { name: 'Chapel of Moths', tint: '#a57cff', sig: 'chorus', secret: 'hushback',
    main: [[.55, .99], [.5, .88], [.45, .78], [.47, .68], [.53, .6], [.58, .52], [.55, .44], [.45, .37], [.37, .3], [.4, .23], [.47, .17]],
    stops: [1, 3, 4, 5, 7, 8, 10], sides: [{ after: 0, from: 2, pts: [[.35, .78], [.25, .73], [.14, .65]] }, { after: 3, from: 5, pts: [[.68, .47], [.78, .42], [.88, .33]] }] },
  { name: 'The Gilded Sink', tint: '#ffb03a', sig: 'coins', secret: 'purse',
    main: [[.6, .99], [.6, .88], [.53, .78], [.4, .72], [.33, .62], [.38, .55], [.5, .5], [.62, .44], [.6, .37], [.5, .32], [.42, .26], [.43, .19], [.52, .14], [.61, .1]],
    stops: [1, 4, 5, 7, 9, 11, 13], sides: [{ after: 1, from: 4, pts: [[.22, .6], [.12, .57], [.07, .52]] }, { after: 3, from: 7, pts: [[.72, .42], [.8, .4], [.88, .37]] }] },
  { name: 'The Drowned Beacon', tint: '#3ac8b0', sig: 'beacon', secret: 'clam',
    main: [[.39, .99], [.38, .87], [.4, .75], [.45, .65], [.5, .57], [.56, .48], [.6, .4], [.56, .32], [.48, .26], [.44, .2], [.5, .14], [.57, .1]],
    stops: [1, 2, 4, 6, 8, 9, 11], sides: [{ after: 1, from: 2, pts: [[.3, .68], [.22, .6], [.16, .53]] }, { after: 3, from: 6, pts: [[.7, .4], [.8, .38], [.88, .35]] }] },
  { name: 'The Eclipsed Throne', tint: '#ff7a4a', sig: 'eclipse', secret: 'hare',
    main: [[.45, .99], [.43, .86], [.41, .74], [.38, .63], [.33, .53], [.33, .45], [.4, .38], [.5, .33], [.58, .27], [.65, .2], [.72, .13]],
    stops: [1, 2, 3, 5, 6, 8, 10], sides: [{ after: 1, from: 2, pts: [[.52, .68], [.65, .62], [.77, .52], [.83, .46]] }, { after: 3, from: 5, pts: [[.27, .37], [.22, .3], [.18, .24]] }] },
  { name: 'The Organ Below', tint: '#ff3a5a', sig: 'organ', secret: 'chorus',
    main: [[.52, .99], [.48, .88], [.47, .77], [.52, .66], [.58, .57], [.62, .48], [.57, .4], [.48, .33], [.4, .28], [.37, .22]],
    stops: [1, 2, 3, 5, 6, 7, 9], sides: [{ after: 1, from: 2, pts: [[.35, .75], [.24, .7], [.14, .63]] }, { after: 3, from: 5, pts: [[.72, .42], [.8, .35], [.88, .27]] }] },
  { name: 'The Lantern King', tint: '#ff5a7a', sig: 'pears', secret: 'matron',
    main: [[.45, .99], [.46, .86], [.5, .74], [.54, .63], [.58, .52], [.6, .42], [.63, .33], [.68, .25], [.72, .19]],
    stops: [1, 2, 3, 4, 5, 6, 8], sides: [{ after: 1, from: 2, pts: [[.38, .68], [.27, .6], [.17, .54]] }, { after: 3, from: 4, pts: [[.68, .47], [.78, .42], [.87, .37]] }] },
  { name: 'The Thunder Nest', tint: '#4adcd0', sig: 'storm', secret: 'stitch',
    main: [[.62, .99], [.56, .88], [.48, .78], [.5, .7], [.6, .62], [.66, .55], [.58, .48], [.48, .43], [.52, .36], [.6, .3], [.66, .23], [.72, .17]],
    stops: [1, 2, 4, 6, 8, 9, 11], sides: [{ after: 1, from: 2, pts: [[.36, .7], [.25, .62], [.16, .53]] }, { after: 3, from: 6, pts: [[.68, .44], [.78, .42], [.88, .38]] }] },
  { name: 'The Black Rook', tint: '#ff2a3a', sig: 'hinge', secret: 'bishop',
    main: [[.37, .99], [.34, .87], [.37, .75], [.45, .65], [.47, .55], [.42, .47], [.38, .4], [.45, .33], [.58, .3], [.63, .25], [.62, .19]],
    stops: [1, 2, 3, 4, 6, 8, 10], sides: [{ after: 3, from: 4, pts: [[.58, .58], [.7, .55], [.82, .5]] }, { after: 4, from: 6, pts: [[.28, .4], [.18, .34], [.13, .25]] }] },
  { name: 'The Moth-Tithe Fen', tint: '#9ab07a', sig: 'silk', secret: 'cushion',
    main: [[.4, .99], [.41, .87], [.4, .76], [.38, .66], [.42, .56], [.48, .47], [.54, .38], [.6, .3], [.65, .22]],
    stops: [1, 3, 4, 5, 6, 7, 8], sides: [{ after: 0, from: 1, pts: [[.52, .78], [.62, .7], [.72, .6], [.8, .52]] }, { after: 1, from: 3, pts: [[.3, .58], [.22, .48], [.15, .38], [.12, .32]] }] },
  { name: 'The Wolfglass Vigil', tint: '#a8c8ff', sig: 'howl', secret: 'curtain',
    main: [[.17, .99], [.25, .88], [.34, .78], [.42, .67], [.48, .56], [.56, .48], [.6, .4], [.66, .32], [.72, .25], [.78, .2]],
    stops: [1, 3, 4, 5, 6, 7, 9], sides: [{ after: 1, from: 3, pts: [[.32, .6], [.25, .5], [.19, .42], [.13, .36]] }, { after: 3, from: 5, pts: [[.66, .5], [.77, .54], [.87, .58]] }] },
  { name: 'The Misbound Abbey', tint: '#e0c070', sig: 'pages', secret: 'noodle',
    main: [[.5, .99], [.47, .88], [.44, .78], [.43, .69], [.48, .6], [.53, .52], [.5, .45], [.4, .38], [.33, .33], [.42, .28], [.52, .24], [.6, .2]],
    stops: [1, 3, 4, 5, 7, 9, 11], sides: [{ after: 1, from: 3, pts: [[.33, .65], [.22, .6], [.12, .57]] }, { after: 3, from: 5, pts: [[.62, .5], [.72, .45], [.8, .38], [.88, .33]] }] },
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
      if (s === 0) pool.push(...take(EASY, 3), ...take(MID, late));
      else if (s === 1) pool.push(...take(EASY, 3), ...take(MID, 1 + late));
      else if (s === 2) pool.push(...take(EASY, 2), ...take(MID, 2), ...take(HARD, late));
      else if (s === 3) pool.push(...take(EASY, 2), ...take(MID, 2), ...take(HARD, 1));
      else pool.push(W.sig, ...take(EASY, 2), ...take(MID, 3), ...HARD);
      BOSSES[id] = { name, img: `b/${String(a + 1).padStart(2, '0')}-${s + 1}`, pool, unique: s === 4, area: a, king: s === 4 ? a : null };
      return id;
    });
    W.final = W.bosses[4];
  });
})();

// lines (TAUNTS, BOSS_LINES, taunt) live in lore.js
const FINAL_WORLD = WORLDS.length;
// ---------------------------------------------------------------- difficulty
// Hard from the first fight. Every normal foe is a bit harder than the one before it, across all chapters (index 0..55).
// A chapter's king is a spike on top: harder than the next chapter's first foe.
const levelIndex = (w, k) => (w - 1) * 4 + Math.min(k, 4) - 1;
function levelD(w, k, j = 1) {
  let d = 1.75 + levelIndex(w, k) * .068;          // 1.75 (chapter 1, foe 1) .. 5.5 (chapter 14, foe 4)
  if (k >= 5) d += .55 + w * .02;                   // kings: +0.57 .. +0.83
  d += (j - 1) * 1.1;                               // every new journey is a lot harder
  return Math.min(d, 8.5);
}
// how many normal-speed hits of the expected weapon a foe takes; turned into HP with expAR (souls.js)
function levelHP(w, k, j = 1) {
  const n = Math.round(6 + levelIndex(w, k) * .25); // 6 .. 20 hits
  const hp = k >= 5 ? n + 5 + Math.floor(w / 3) : n;
  return Math.round(hp * (1 + (j - 1) * .3));
}
const bossHP = (w, k, j = 1) => Math.round(levelHP(w, k, j) * expAR(Math.min(w, 14)) / 5) * 5;
// obstacles join the fights as you go (level index from which they appear)
const HAZARDS = {
  wisp: { name: 'Wisps', from: 3, desc: 'A <b class="r">wisp</b> follows your heart for a few seconds. Lead it away.' },
  crush: { name: 'Closing walls', from: 14, desc: 'Two walls <b class="r">close in</b> from the sides, then pull back.' },
  sweep: { name: 'Scythe', from: 26, desc: 'A <b class="r">scythe</b> sweeps around the arena. Watch the warning arc.' },
};
const hazardsFor = (w, k, j = 1) => Object.keys(HAZARDS).filter((id) => j > 1 || levelIndex(w, k) >= HAZARDS[id].from);
const DEBUFFS = {
  haste: { name: 'Haste', desc: 'Bullets move 20% faster.' },
  dark: { name: 'Darkness', desc: 'Only the area around your heart is lit.' },
  narrow: { name: 'Narrow Gaps', desc: 'Laser safe spots are 20% smaller.' },
  quick: { name: 'Quick Fuse', desc: 'Lasers give you 20% less warning.' },
};
const SKINS = {
  classic: { name: 'Classic', col: '#ff4060', r: 1 },
  gold: { name: 'Gold', col: '#ffc23d', r: 3 },
  ghost: { name: 'Ghost', col: '#e8f4ff', r: 2 },
  frost: { name: 'Frost', col: '#bfe8ff', r: 4 },
  ember: { name: 'Ember', col: '#ff7a2a', r: 1 },
  mint: { name: 'Mint', col: '#47f0bd', r: 1 },
  prism: { name: 'Prism', col: '#ff4060', r: 5 },
  void: { name: 'Void', col: '#2a1440', secret: true, r: 5 },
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
