// ---------- PIRATES COME APART AS HE SHOOTS THEM DOWN: the rule (Troy, 22 Dec 2026: "the enemies.. i want it to be more enjoyable when im taking them down.. progressively showing me their damage.. smoke.. fire.. etc."; option B of the mock, "i like b go with that") ----------
// Before (all still there, and all there is with this off): a hostile smoked under half its hull and smoked heavily with two fires under a quarter (src/camppunch.js, `hurt`), a pirate in its solid picture was
// scorched under half (src/campnicefoes.js), under a quarter its picture rocked (src/camphitbar.js, `wobble`), and a kill broke for a quarter second and went up (src/camppunch.js, `kill`).
// Now a hostile's HULL (what is left after any shield) shows in FOUR STAGES, and the kill is a second long:
//   0  whole to `stage[0]` (75%)   clean; the sparks of each hit (src/camppunch.js, as before)
//   1  to `stage[1]` (50%)         scorch marks on the hull; a thin grey smoke
//   2  to `stage[2]` (25%)         more scorch and a crack that glows; a dark, thicker smoke; stray sparks (the solid pictures' engine stutters and ember are theirs, as before)
//   3  under it                    fire on the hull that trails behind it, a heavy dark smoke, and the picture rocks (the rocking is src/camphitbar.js's, as before)
//   THE KILL  the dead ship's picture stays `kill.spinMs` (1 s): it spins faster and faster, a chain of small pops goes off on it, it burns and smokes, and then it goes up in the big blast (src/camppunchdraw.js).
// LOOKS ONLY. This file is pure and reads nothing of the sim; the picture (src/campwreckdraw.js, and a few asks in src/camppunchdraw.js) reads a ship's hull, place and heading and writes nothing: no speed, no
// turn, no aim, no hit circle, no damage. A ship is dead in the sim at the tick it always was (the 'boom' event, the score, the goal, Tab and the guns' own choice all at that tick); the spinning wreck is a
// picture with no ship behind it: it cannot be hit, picked or run into. No random number of the sim or the page: every spread is campPunchJit of a count.
// It rides the punch look (its rings of sparks and puffs, its kill records, its caps): with ?punch=0 there is none of this either. With reduced motion: the scorch only (nothing travels, the kill is one stage).
// The numbers are CAMP.wreck (set here). Switch: CAMP.flags.wreck (ON; set here), ?wreck=0 in the address: every answer is zero and the look is as before. tests/wreckstage.mjs.
//   campWreckOn()                    the switch (the flag, its numbers, the punch look on, no ?wreck=0)
//   campWreckStage(frac, own)        0 to 3 from the share of the hull left (0: clean, or gone); own: the fighter he flies, 0 to 4 by its own earlier lines
//   (each ask below takes `own` as its last word in the same way)
//   campWreckLevel(stage)            the punch look's smoke for a stage: 0 none, 1 light, 2 heavy
//   campWreckEvery(stage)            ms between two puffs of smoke at a stage (0: none)
//   campWreckFireEvery(stage)        ms between two puffs of fire behind it (0: none)          campWreckSparkEvery(stage)   ms between two stray sparks (0: none)
//   campWreckMarks(stage)            how many scorch marks                                      campWreckCrack(stage)        is the crack shown
//   campWreckMark(seed, i, out)      the i-th scorch mark of a ship: out = { along, side, r } as shares of its drawn length (the same ship, the same marks)
//   campWreckFireAt(age, out)        a puff of fire at an age: out = { a, r, hot (0 to 1: white-hot at first) }
//   campWreckBreakMs()               the time from the death to the blast with this on (0: off, the punch look's own)
//   campWreckSpinAt(age, seed)       rad the breaking picture has turned at an age (one way or the other by the seed; faster and faster)
//   campWreckPops(age, seed)         how many of the chain's pops have gone off by an age       campWreckPopN()               how many there are
//   campWreckPopFlash(age, seed)     is the picture white now (the few ms after a pop)
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.wreck === undefined) CAMP.flags.wreck = true;
if (typeof CAMP === 'object' && CAMP && CAMP.wreck === undefined) CAMP.wreck = {   // PICTURE ONLY: no rule of the sim reads these. Sizes are screen px or shares of the ship's drawn length, times ms
  stage: [0.75, 0.5, 0.25],                  // the hull's share under which stage 1, 2 and 3 begin
  smoke: [0, 170, 90, 70],                   // ms between two puffs of smoke, by stage (stage 1 wears the punch look's light smoke, 2 and 3 its heavy one)
  marks: [0, 2, 4, 5],                       // scorch marks, by stage
  mark: { r: [0.07, 0.13], a: 0.62, color: 0x07080b, rim: 0x2a1410, rimA: 0.35 },   // a mark: its radius (a share of the ship's length), its strength, the soot and the burnt rim
  crack: { a: 0.8, w: 1.4, color: 0x050507, glow: 0xff8a3a, glowA: 0.55 },           // the crack of stage 2 and 3: a dark broken line across the hull, and the fire seen through it
  sparks: { every: [0, 0, 260, 170], far: [10, 26], ms: 300 },                        // stray sparks: ms between two, by stage; how far one flies; its life
  fire: { every: [0, 0, 0, 45], ms: 520, r: [7, 2], a: 0.9, back: 0.3, carry: 0.35, side: 10, colors: { hot: 0xfff1c4, mid: 0xffa63a, low: 0xd9772b }, cap: 64 },   // the fire that trails behind a stage 3 ship: ms between two puffs, a puff's life, its radius from and to, how far behind the middle it leaves, the share of the ship's speed it keeps, its sideways drift; the most puffs of fire up at once, all ships together
  own: {                                     // THE FIGHTER HE FLIES: its own lines and what each of its stages wears (the same drawing as the hostiles')
    stage: [0.999, 0.65, 0.4, 0.2],          // the hull's share under which its stage 1, 2, 3 and 4 begin. Stage 1 is ANY hull damage at all (Troy, 23 Dec 2026: "id like the hull even with light damage to show smoke"; it was 0.9)
    level: [0, 1, 2, 2, 2],                  // the punch look's smoke, by stage: 1 a thin grey one, 2 the dark heavy one
    smoke: [0, 170, 90, 75, 55],             // ms between two puffs of smoke, by stage
    marks: [0, 2, 4, 5, 6],                  // scorch marks, by stage
    sparks: [0, 0, 260, 220, 170],           // ms between two stray sparks, by stage
    fire: [0, 0, 0, 70, 34]                  // ms between two puffs of the fire that trails behind it, by stage
  },
  kill: { spinMs: 1000, turns: [1.1, 1.6], pops: 6, popSparks: 5, popFlash: 55, smokeEvery: 70, fireEvery: 45 }   // the kill: ms the wreck spins before the blast, how many turns it makes in them (a ship's own, between the two), the pops of the chain, the sparks of each, ms the picture is white after one, ms between its puffs of smoke and of fire
};
function campWreckAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]wreck=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campWreckOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.wreck === true && typeof CAMP.wreck === 'object' && !!CAMP.wreck && typeof campPunchOn === 'function' && campPunchOn() && !campWreckAddrOff();
function campWreckStage(frac, own) { // own: the fighter he flies, by its own, earlier lines (CAMP.wreck.own.stage); the answer is how many of the lines the hull is under
  if (!campWreckOn()) return 0; const f = +frac, S = own ? CAMP.wreck.own.stage : CAMP.wreck.stage; if (!(f > 0)) return 0;
  let n = 0; while (n < S.length && f < S[n]) n++; return n;
}
const campWreckOf = (list, stage) => (campWreckOn() && list && stage >= 1 && stage < list.length ? +list[stage | 0] || 0 : 0);
const campWreckT = own => (own ? CAMP.wreck.own : CAMP.wreck); // the lists by stage: the hostiles', or his own ship's
const campWreckLevel = (stage, own) => (!campWreckOn() ? 0 : own ? campWreckOf(CAMP.wreck.own.level, stage) : stage >= 2 ? 2 : stage >= 1 ? 1 : 0);
const campWreckEvery = (stage, own) => campWreckOf(CAMP.wreck ? campWreckT(own).smoke : [], stage);
const campWreckFireEvery = (stage, own) => campWreckOf(CAMP.wreck ? (own ? CAMP.wreck.own.fire : CAMP.wreck.fire.every) : [], stage);
const campWreckSparkEvery = (stage, own) => campWreckOf(CAMP.wreck ? (own ? CAMP.wreck.own.sparks : CAMP.wreck.sparks.every) : [], stage);
const campWreckMarks = (stage, own) => Math.min(8, campWreckOf(CAMP.wreck ? campWreckT(own).marks : [], stage) | 0);
const campWreckCrack = stage => campWreckOn() && stage >= 2;
const campWreckBurns = (stage, own) => campWreckFireEvery(stage, own) > 0; // is there fire on the hull at this stage
function campWreckMark(seed, i, out) { // spread over the hull, the first ones aft and to a side (where the smoke leaves it)
  const o = out || {}, J = campPunchJit, M = CAMP.wreck.mark, k = (J(seed, i * 3 + 2) * 0.5 + 0.5);
  o.along = -0.3 + 0.52 * (J(seed, i * 3) * 0.5 + 0.5) + (i % 2 ? 0.08 : 0); o.side = 0.2 * J(seed, i * 3 + 1); o.r = M.r[0] + (M.r[1] - M.r[0]) * k; return o;
}
function campWreckFireAt(age, out) {
  const o = out || {}; o.a = 0; o.r = 0; o.hot = 0; if (!campWreckOn()) return o;
  const F = CAMP.wreck.fire, ms = +F.ms; if (!(ms > 0) || !(age >= 0) || age >= ms) return o;
  const q = age / ms; o.a = F.a * (1 - q); o.r = F.r[0] + (F.r[1] - F.r[0]) * q; o.hot = q < 0.3 ? 1 - q / 0.3 : 0; return o;
}
// HIS OWN SHIP WEARS ITS DAMAGE by the same stage function and the same drawing (src/campbubble.js campBubbleWears; Troy, 22 Dec 2026: "think that the hull damage should be represented by smoke and fire",
// "think the smoke and fire could start earlier"). ITS OWN, EARLIER LINES (CAMP.wreck.own; the hostiles' are untouched): under 90% of the hull scorch and a thin grey smoke; under 65% a dark, thicker
// smoke and stray sparks; under 40% fire on the hull that trails behind; under 20% heavy fire and heavy smoke. It follows the hull as it is NOW, both ways: a repair puts the fire out.
// Not his: the rocking picture, the stuttering engine, the kill's spin.
//   campWreckOwn(C, me)        the fighter he flies when it wears its damage now, else null        campWreckStage(frac, true) and the lists' asks with `own`: its stage (0 to 4) and what each stage wears
const campWreckOwn = (C, me) => (campWreckOn() && me && me.hp > 0 && typeof campBubbleWears === 'function' && campBubbleWears(C, me) ? me : null);
const campWreckBreakMs = () => (campWreckOn() ? (typeof stagedKillMs === 'function' && stagedKillMs()) || Math.max(0, +CAMP.wreck.kill.spinMs || 0) : 0); /* ENEMIES GO DOWN IN STAGES (src/stagedkill.js; switch: stagedkill): 1.7 s while that look is on */
function campWreckSpinAt(age, seed) {
  const ms = campWreckBreakMs(); if (!(ms > 0) || !(age > 0)) return 0;
  const K = CAMP.wreck.kill, q = Math.min(1, age / ms), j = campPunchJit(seed, 11), turns = K.turns[0] + (K.turns[1] - K.turns[0]) * (campPunchJit(seed, 12) * 0.5 + 0.5);
  return (j < 0 ? -1 : 1) * turns * Math.PI * 2 * (0.35 * q + 0.65 * q * q); // (it is already turning as it dies, and turns faster and faster)
}
const campWreckPopN = () => (campWreckOn() ? Math.max(0, Math.min(12, CAMP.wreck.kill.pops | 0)) : 0);
function campWreckPopT(i, seed) { const n = campWreckPopN(), ms = campWreckBreakMs(); return n > 0 ? ms * (0.1 + 0.8 * (i + 0.5 + 0.35 * campPunchJit(seed, 30 + i)) / n) : Infinity; } // the i-th pop's time: spread over the spin, none in its first or last tenth
function campWreckPops(age, seed) { const n = campWreckPopN(); let k = 0; for (let i = 0; i < n; i++) if (age >= campWreckPopT(i, seed)) k++; return k; }
function campWreckPopFlash(age, seed) { const n = campWreckPopN(), ms = campWreckOn() ? +CAMP.wreck.kill.popFlash : 0; for (let i = 0; i < n; i++) { const d = age - campWreckPopT(i, seed); if (d >= 0 && d < ms) return true; } return false; }
