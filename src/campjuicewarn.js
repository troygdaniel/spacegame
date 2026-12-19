// ---------- Your hull is low: a short warning as it drops under a third, a sharper one under a sixth (night of 18 Dec 2026; Troy, going to sleep: "minor improvements ... for fighting ... just to make it that much more enjoyable") ----------
// Before: the hull of the fighter he flies ran down with the same clank at every hit; the red at the screen's edge grows stronger (src/campjuiceedge.js) and smoke trails (src/campjuicesmoke.js), and both are things
// to SEE while his eyes are on the hostile ahead. Nothing was HEARD at the moment it became time to break off and mend beside the cruiser.
// Now, as his hull drops under CAMPJWARN.at[0] of whole, two falling pips sound once; as it drops under CAMPJWARN.at[1], three quicker and higher. Each sounds once on the way down: not again until the hull has
// mended CAMPJWARN.back above that mark (so a hull that hovers at the line does not chatter). No loop, no alarm that stays. A fighter taken over already hurt, or a battle that begins, says nothing.
// The sound only (src/campjuice.js): the flown fighter's own hull is read once a frame; nothing is written to the sim. Made with the game's own tone(), through the effects volume and mute: no sound file.
// Switch: CAMP.flags.hullwarn (ON; set here, so the sim's table is not touched), ?hullwarn=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campJuiceWarnLevel(frac, was)    PURE: the level for a hull at `frac` of whole when the level was `was`: 0 fine, 1 low, 2 very low (it rises at a mark and falls only `back` above it)
//   campJuiceWarnStep(S, id, frac)   the rule: S { id, lvl } is the piece's note; gives the level to sound now (1 or 2), or 0
const CAMPJWARN = {
  at: [1 / 3, 1 / 6], back: 0.08,            // the two marks, as shares of a whole hull; how far above a mark the hull must mend before that mark can sound again
  notes: [[[520, 0], [390, 0.13]], [[660, 0], [660, 0.1], [440, 0.2]]], // for each level: [Hz, s after the first] of each pip
  dur: 0.085, vol: 0.05, wave: 'triangle'
};
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.hullwarn === undefined) CAMP.flags.hullwarn = true;
function campJuiceWarnLevel(frac, was) {
  const K = CAMPJWARN, f = +frac, w = was === 2 ? 2 : was === 1 ? 1 : 0; if (!(f > 0)) return w; // (a dead ship warns of nothing)
  const down = f < K.at[1] ? 2 : f < K.at[0] ? 1 : 0; if (down >= w) return down;
  return w === 2 && f < K.at[1] + K.back ? 2 : (f < K.at[0] + K.back ? 1 : 0); // on the way up a level is kept until the hull is `back` above its mark
}
function campJuiceWarnStep(S, id, frac) {
  if (!S) return 0;
  if (S.id !== id) { S.id = id; S.lvl = id == null ? 0 : campJuiceWarnLevel(frac, 0); return 0; } // another ship (or the first look at this one): its level is noted, not sounded
  const was = S.lvl || 0, now = campJuiceWarnLevel(frac, was); S.lvl = now;
  return now > was ? now : 0;
}
function campJuiceWarnAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]hullwarn=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
campJuicePart({
  id: 'hullwarn', flag: 'hullwarn',
  reset(s) { s.juice.warn = { id: null, lvl: 0, n: 0, last: 0 }; },
  idle(s) { const Q = s.juice && s.juice.warn; if (Q) { Q.id = null; Q.lvl = 0; } }, // off: when it comes back on, a hull already low is noted and not sounded
  frame(s, dt, me) {
    const Q = s.juice.warn, K = CAMPJWARN; if (!Q) return;
    if (campJuiceWarnAddrOff() || s.mode !== 'play') { Q.id = null; Q.lvl = 0; return; }
    const lvl = campJuiceWarnStep(Q, me && me.hp > 0 ? me.id : null, me && me.maxHp > 0 ? me.hp / me.maxHp : 1); if (!lvl) return;
    Q.n++; Q.last = lvl;
    campJuiceSound(t => K.notes[lvl - 1].forEach(p => tone(t + p[1], K.wave, p[0], p[0] * 0.97, K.dur, K.vol)));
  }
});
