'use strict';
// =====================================================================
// SILENT SOULS v78 - sound2: the fight sounds the way it looks.
// Every attack zone now strikes with the sound of its own theme (fire roars and crackles, frost rings like glass,
// gold tolls, bone snaps, rot squelches, blood booms, the void sinks, the sea crashes), a little different each
// time, and from the side of the arena where it lands. Good / Great / Perfect ring higher the closer the call.
// On your last heart a low heartbeat keeps time under the fight.
// =====================================================================
const S2_PAN = {};
function s2Out(p) { // a stereo place on the effects bus, shared by every sound that lands there (fifths of the field)
  const ac = Snd.ctx; if (!ac || !ac.createStereoPanner || !Snd.bus) return undefined;
  const k = Number.isFinite(p) ? Math.round(clamp(p, -1, 1) * 5) / 5 : 0; let n = S2_PAN[k]; // a shape without one place (a column, a sweep): the middle
  if (!n) { n = ac.createStereoPanner(); n.pan.value = k; n.connect(Snd.bus); S2_PAN[k] = n; }
  return n;
}
const s2V = () => .94 + Math.random() * .12; // a little different every time
function s2Thud(f, dur, vol, out, delay = 0) { Snd.tone({ f, f2: f * .45, type: 'sine', dur, vol, delay, a: .004, out }); Snd.noise({ f: f * 4, f2: f, dur: dur * .6, vol: vol * .6, ft: 'lowpass', delay, out }); }
function s2Bell(f, dur, vol, out, delay = 0) { [[1, 1], [2.76, .45], [5.4, .22]].forEach(([m, a]) => Snd.tone({ f: f * m, type: 'sine', dur: dur / Math.sqrt(m), vol: vol * a, delay, a: .003, out })); }
const S2_FAM = { ember: 'fire', amber: 'fire', ink: 'fire', frost: 'ice', moon: 'ice', pale: 'ice', gold: 'holy', bone: 'dry', silk: 'dry', verd: 'rot', rose: 'rot', blood: 'blood', rust: 'blood', void: 'void', sea: 'sea' };
const S2_STRIKE = {
  fire(o, v, k) { Snd.noise({ f: 1100 * v, f2: 150, dur: .34 * k, vol: .2, ft: 'lowpass', out: o }); for (let i = 0; i < 3; i++) Snd.noise({ f: 5200 * v, dur: .018, vol: .07, ft: 'highpass', delay: .04 + i * .055 * v, out: o }); s2Thud(68 * v, .26, .16 * k, o); },
  ice(o, v, k) { s2Bell(1760 * v, .4, .028, o); Snd.noise({ f: 7000, dur: .07, vol: .13, ft: 'highpass', out: o }); s2Thud(115 * v, .14, .09 * k, o); },
  holy(o, v, k) { s2Bell(988 * v, .55, .035, o); s2Bell(1480 * v, .45, .018, o, .02); s2Thud(80 * v, .2, .13 * k, o); },
  dry(o, v, k) { Snd.noise({ f: 3300 * v, dur: .06, vol: .2, ft: 'highpass', out: o }); Snd.noise({ f: 1500 * v, dur: .04, vol: .1, q: 4, delay: .035, out: o }); s2Thud(185 * v, .1, .12 * k, o); },
  rot(o, v, k) { Snd.noise({ f: 700 * v, f2: 260, dur: .22 * k, vol: .17, q: 2.2, out: o }); s2Thud(92 * v, .22, .15 * k, o); },
  blood(o, v, k) { s2Thud(58 * v, .36 * k, .25 * k, o); Snd.noise({ f: 520 * v, f2: 80, dur: .3, vol: .12, ft: 'lowpass', out: o }); },
  void(o, v, k) { Snd.tone({ f: 190 * v, f2: 58, type: 'sine', dur: .42 * k, vol: .13, a: .01, out: o }); Snd.noise({ f: 320, f2: 1300 * v, dur: .26, vol: .08, q: 1.5, out: o }); },
  sea(o, v, k) { Snd.noise({ f: 520 * v, f2: 2600, dur: .32 * k, vol: .14, q: 1.2, out: o }); s2Thud(72 * v, .3, .15 * k, o); },
};
const S2_KIND = { seg: (o, v) => Snd.noise({ f: 5000 * v, f2: 1200, dur: .12, vol: .07, q: .8, out: o }), ring: (o, v) => Snd.noise({ f: 2400 * v, f2: 500, dur: .22, vol: .08, q: 1.3, out: o }) }; // a beam hisses, a ring rushes outward
function s2Mid(g) { const x = g.k === 'seg' ? (g.x1 + g.x2) / 2 : g.k === 'band' ? g.x + g.w / 2 : g.x; return Number.isFinite(x) ? x : 50; }
let s2StrikeT = 0;
{ const _lgStrikeS2 = lgStrikeFx;
  lgStrikeFx = function (e, ...a) {
    const fam = !e.snd && S2_FAM[e.th || 'ember'], now = performance.now();
    if (fam && Snd.ctx) lgSndT = now; // the theme speaks instead of the old shape sound
    const r = _lgStrikeS2.call(this, e, ...a);
    if (fam && Snd.ctx && now - s2StrikeT > 70 && settings.sound) try { // a sound must never stop the fight
      s2StrikeT = now;
      let x = 50; try { const g = LG.geo(e, e.warn); x = s2Mid(g); } catch (_) { /* a zone without a shape: the middle */ }
      const o = s2Out((clamp(x, 0, 100) - 50) / 50 * .6), v = s2V(), big = e.k === 'disc' || e.k === 'band' || e.k === 'lune' ? 1.15 : 1;
      S2_STRIKE[fam](o, v, big); if (S2_KIND[e.k]) S2_KIND[e.k](o, v);
    } catch (_) { /* no sound this time */ }
    return r;
  }; }

// ---------------------------------------------------------------- Good / Great / Perfect
{ const _nmShowS2 = nmShow;
  nmShow = function (...a) {
    const L = NM.pend, t0 = NM.lastT, r = _nmShowS2.apply(this, a);
    if (L && NM.lastT !== t0 && Snd.ctx && settings.sound) {
      const o = s2Out((H.x - 50) / 50 * .5);
      if (L === 1) s2Bell(1319, .3, .016, o);
      else if (L === 2) { s2Bell(1319, .3, .018, o); s2Bell(1760, .35, .02, o, .06); }
      else { s2Bell(1760, .35, .02, o); s2Bell(2349, .4, .022, o, .05); s2Bell(2637, .5, .024, o, .1); Snd.noise({ f: 9000, dur: .25, vol: .03, ft: 'highpass', delay: .1, out: o }); }
    }
    return r;
  }; }

// ---------------------------------------------------------------- the last heart: a heartbeat under the fight
let s2BeatT = 0;
{ const _updateS2 = update;
  update = function (rdt) {
    const r = _updateS2(rdt);
    if (G.phase === 'play' && R && !R.practice && run && typeof stats !== 'undefined' && stats.maxHP > HEART && run.hp > 0 && run.hp <= HEART && settings.sound) {
      s2BeatT -= rdt || 0;
      if (s2BeatT <= 0) { s2BeatT = 1.05; Snd.thud(57, .2, .15); Snd.thud(49, .22, .1, .17); }
    } else s2BeatT = .4;
    return r;
  }; }
