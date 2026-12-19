// ---------- The last one: when one hostile is left it is marked, with two notes (Troy, 19 Dec 2026, before a nap: "improve mission one to make it more enjoyable to play ... whatever micro user delights") ----------
// Before: a fight thinned out without a word; the last hostile of a group was one more small ship somewhere, and the moment a fight turns into a hunt passed unmarked.
// Now, when the hostiles alive drop from two or more to exactly one, that one wears a slow-pulsing mint diamond for as long as it is the only one (it goes when it dies, when it is gone, or when more
// arrive), and two quick notes say so once: a step up, held. Not at the start of a battle, and not when a lone hostile simply arrives.
// The picture and the sound only (src/campjuice.js): the sim's ships are counted each frame, nothing is written, no random number is drawn. With reduced motion the diamond does not pulse.
// Switch: CAMP.flags.lastone (ON; set here, so the sim's table is not touched), ?lastone=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campJuiceLastFoes(C)          PURE: the hostile ships alive and in the fight now (not a torpedo, not one the story holds back)
//   campJuiceLastNew(was, now)    PURE: does the count going from `was` to `now` name a last one (two or more became one)
//   campJuiceLastAt(age)          PURE: the diamond at an age in ms: { a, r (screen px outside the hull) }
const CAMPJLAST = {
  beat: 900,                                 // ms of one pulse
  r: [12, 17], a: [0.45, 0.95], w: 1.6,      // the diamond: px outside the hull, from and to; its strength, from and to; its width
  snap: 220, from: 46,                       // it comes in from this far out in its first ms
  note: { f: [740, 988], gap: 0.09, dur: [0.07, 0.22], vol: 0.04 },
  color: 0x7df0c0
};
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.lastone === undefined) CAMP.flags.lastone = true;
const campJuiceLastFoes = C => (C && C.ships ? C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.sfQuiet && u.kind !== 'torpedo') : []);
const campJuiceLastNew = (was, now) => typeof was === 'number' && was >= 2 && now === 1;
function campJuiceLastAt(age) {
  const K = CAMPJLAST; if (!(age >= 0)) return null;
  const p = 0.5 - 0.5 * Math.cos(age / K.beat * Math.PI * 2), inq = Math.min(1, age / K.snap), e = 1 - Math.pow(1 - inq, 3);
  return { a: K.a[0] + (K.a[1] - K.a[0]) * (1 - p), r: (K.from + (K.r[0] - K.from) * e) + (K.r[1] - K.r[0]) * p * inq };
}
function campJuiceLastAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]lastone=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
campJuicePart({
  id: 'lastone', flag: 'lastone',
  reset(s) { s.juice.last = { was: null, id: null, t0: 0, n: 0, drawn: 0 }; },
  idle(s) { if (s.juice && s.juice.last) { s.juice.last.was = null; s.juice.last.id = null; } }, // switched off and on again: nothing is told for what happened meanwhile
  frame(s, dt, me, g) {
    const Q = s.juice.last, C = s.camp, K = CAMPJLAST; if (!Q) return; Q.drawn = 0;
    if (campJuiceLastAddrOff() || C.result) { Q.was = null; Q.id = null; return; }
    const foes = campJuiceLastFoes(C), now = foes.length;
    if (s.mode === 'play' && campJuiceLastNew(Q.was, now)) { Q.id = foes[0].id; Q.t0 = C.t; Q.n++; const N = K.note; campJuiceSound(t => { tone(t, 'triangle', N.f[0], N.f[0], N.dur[0], N.vol); tone(t + N.gap, 'triangle', N.f[1], N.f[1] * 0.995, N.dur[1], N.vol); }); }
    Q.was = now;
    if (Q.id && (now !== 1 || foes[0].id !== Q.id)) Q.id = null;
    if (!Q.id || !g) return;
    const u = foes[0], z = campJuiceUnit(s), A = campJuiceLastAt(campJuiceStill() ? K.snap + K.beat : C.t - Q.t0), r = (u.r || 8) + A.r * z;
    g.lineStyle(K.w * z, K.color, A.a);
    g.lineBetween(u.x, u.y - r, u.x + r, u.y); g.lineBetween(u.x + r, u.y, u.x, u.y + r); g.lineBetween(u.x, u.y + r, u.x - r, u.y); g.lineBetween(u.x - r, u.y, u.x, u.y - r);
    Q.drawn = 1;
  }
});
