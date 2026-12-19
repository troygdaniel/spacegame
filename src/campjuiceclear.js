// ---------- All clear: when the last hostile of a fight dies, three soft notes and rings that open from you (Troy, 19 Dec 2026, before a nap: "improve mission one to make it more enjoyable to play ... whatever micro user delights") ----------
// Before: a fight ended when the last blast faded; nothing said that the sky was clear, so he flew on looking for the next one, and a group beaten felt like a pause and not like a win.
// Now, when a death leaves no hostile alive and at least CAMPJCLEAR.least of them died in that fight, three soft rising notes play half a second after the blast and three thin mint rings open wide from
// the ship he flies (the cruiser when he flies none), one after the other, and are gone in a second. Once a fight. Not for a lone straggler, not when the last one only got away, and not when the mission
// itself is over (the win has its own sting, src/campjuicesting.js).
// The picture and the sound only (src/campjuice.js): the sim's 'boom' events and its ships are read, nothing is written, no random number is drawn. With reduced motion one ring stands and fades.
// Switch: CAMP.flags.allclear (ON; set here, so the sim's table is not touched), ?allclear=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campJuiceClearNow(S, alive, t, over)   the pure rule: S { was, kills, boomAt } is the fight so far; alive: hostiles alive now; t: the battle clock in ms; over: the mission has a result. true when this is the clear; writes S
//   campJuiceClearRingAt(age, i)           PURE: ring i (0, 1, 2) at an age in ms: { a, r (screen px) }, or null before it starts and when it is over
const CAMPJCLEAR = {
  least: 2,                                  // a fight is at least this many hostile deaths since the last clear
  since: 400,                                // ms: the last death must be this recent (a last hostile that only flew away clears nothing)
  ring: { ms: 700, gap: 140, n: 3, r: [24, 190], w: 1.5, a: 0.7 }, // the rings: the life of each, ms between them, how many, from and to (screen px), width, strength
  note: { f: [523.25, 659.25, 783.99], after: 0.5, gap: 0.11, dur: 0.26, vol: 0.04 }, // the three notes (a major chord, rising), s after the blast, s between them, how long each is held
  color: 0x7df0c0
};
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.allclear === undefined) CAMP.flags.allclear = true;
function campJuiceClearNow(S, alive, t, over) {
  const K = CAMPJCLEAR, was = S.was; S.was = alive;
  if (alive > 0 || over) return false;
  const yes = typeof was === 'number' && was >= 1 && (S.kills | 0) >= K.least && t - S.boomAt >= 0 && t - S.boomAt <= K.since;
  S.kills = 0; // the sky is empty: the next fight counts from nothing
  return yes;
}
function campJuiceClearRingAt(age, i) {
  const R = CAMPJCLEAR.ring, a = age - (i | 0) * R.gap; if (!(a >= 0) || a >= R.ms) return null;
  const q = a / R.ms, e = 1 - Math.pow(1 - q, 3);
  return { a: R.a * (1 - q), r: R.r[0] + (R.r[1] - R.r[0]) * e };
}
function campJuiceClearAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]allclear=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
campJuicePart({
  id: 'allclear', flag: 'allclear',
  reset(s) { s.juice.clear = { S: { was: null, kills: 0, boomAt: -1e9 }, t0: -1e9, n: 0, drawn: 0 }; },
  idle(s) { if (s.juice && s.juice.clear) { const S = s.juice.clear.S; S.was = null; S.kills = 0; } },
  event(s, e) {
    const Q = s.juice.clear; if (!Q || e.type !== 'boom' || e.team !== 'alien' || e.pod || e.kind === 'torpedo') return;
    Q.S.kills++; Q.S.boomAt = s.camp.t;
  },
  frame(s, dt, me, g) {
    const Q = s.juice.clear, C = s.camp, K = CAMPJCLEAR; if (!Q) return; Q.drawn = 0;
    if (campJuiceClearAddrOff()) { Q.S.was = null; Q.S.kills = 0; return; }
    const alive = C.ships ? C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.sfQuiet && u.kind !== 'torpedo').length : 0;
    if (campJuiceClearNow(Q.S, alive, C.t, !!C.result) && s.mode === 'play') {
      Q.t0 = C.t; Q.n++; const N = K.note;
      campJuiceSound(t => { N.f.forEach((f, i) => { tone(t + N.after + i * N.gap, 'sine', f, f, N.dur, N.vol); tone(t + N.after + i * N.gap, 'triangle', f * 2, f * 2, N.dur * 0.5, N.vol * 0.25); }); });
    }
    const age = C.t - Q.t0, R = K.ring; if (!(age >= 0) || age >= R.ms + R.gap * (R.n - 1) || !g) return;
    const eye = (me && me.hp > 0 ? me : C.carrier); if (!eye) return;
    const z = campJuiceUnit(s), still = campJuiceStill();
    for (let i = 0; i < (still ? 1 : R.n); i++) { const A = campJuiceClearRingAt(age, i); if (!A) continue; g.lineStyle(R.w * z, K.color, A.a); g.strokeCircle(eye.x, eye.y, (eye.r || 8) + (still ? R.r[1] * 0.4 : A.r) * z); Q.drawn++; }
  }
});
