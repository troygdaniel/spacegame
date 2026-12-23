// ---------- THE ENGINE FLAME ANSWERS THE STICK: the rule (Troy, 22 Dec 2026, going to sleep: "improvements ... to the way the ship looks, flies animated.. fire.. smoke"; "build the safe ones", item 1) ----------
// Before: the flame of the fighter he flies (src/campfeel.js) was one long streak whose length was the thrust, a little longer on the boost, with the same flicker always: cruise and boost were hard to tell apart,
// and when the engine went out the flame was simply gone.
// Now, on the fighter he flies:
//   CRUISE     (UP held) a SMALL, STEADY flame: `cruise.len` of the old cruise flame, almost no flicker.
//   BOOST      (Shift) a LONG, BRIGHT one: `boost.len` of it, wider, whiter, with a soft glow round it, and it flickers.
//   NO THRUST  (the stick let go, the flip of the brake before its burn, a stop) it shrinks to nothing, and at the moment the engine goes out each nozzle leaves ONE small pale puff that is gone in `puff.ms`.
//   SMOOTH     the length follows what the engine does over about `tau` ms (0.15 s): it never pops.
// DOWN is the flip and burn (src/campflipburn.js): while he turns tail-first the engine is out (the flame shrinks, the puff), and the burn that stops him is the main engine lit again: a cruise flame. No jet
// is ever drawn forward.
// LOOKS ONLY. It is driven by what the sim already says of the engine (src/campboost.js campFlameState: the thrust, the boost, the flare of a start); nothing of the sim is read back, written or changed.
// Pure: no Phaser, no page, no random number (the flicker is a step of the clock). The picture is src/campflamedraw.js (the flame's own layers are still src/campfeel.js campFeelFlameParts).
// With reduced motion: no flicker and no puff. Not the cruiser, and not the other fighters (they have no thrust in the sim to read: their short trail is drawn from their speed, src/shiplookfx.js).
// The numbers are CAMP.flame (set here). Switch: CAMP.flags.flame (ON; set here), ?flame=0 in the address: the flame of before. tests/flame.mjs.
//   campFlameOn()                        the switch
//   campFlameNew()                       a fresh memory M for one ship: { k (the flame's length now, in old cruise flames), t, lit, puffAt, n }
//   campFlameTarget(f)                   the length the engine asks for, from f = { th, boost, flare }
//   campFlameStep(M, f, now, still)      once a frame at the clock `now` (ms): the length follows; true ONCE when the engine goes out (the puff)
//   campFlameAt(M, f, out)               what is drawn: out = { on, len, wid (both times the old cruise flame's), flick (the flicker's reach each way), hot (0 to 1: whiter), glow (0 to 1: the soft halo) }
//   campFlameL3Len(k)                    that length for the 3D look's painter (src/look3dpaint.js), where 1 is ITS old full flame: `l3.cruise` at cruise, `l3.boost` on the boost (its canvas has room for no more)
//   campFlameFlick(now, i, reach)        the flicker of engine i at the clock: 1 - reach to 1 + reach, a new value each frame
//   campFlamePuffAt(age, out)            the puff at an age: out = { a, r, back } (r and back in the ship's drawn lengths)
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.flame === undefined) CAMP.flags.flame = true;
if (typeof CAMP === 'object' && CAMP && CAMP.flame === undefined) CAMP.flame = {   // PICTURE ONLY: no rule of the sim reads these. Lengths are times the old cruise flame, times ms
  tau: 150,                                  // the length follows the engine over about this long
  min: 0.06,                                 // under this length nothing is drawn (the engine is out)
  cruise: { len: 0.6, wid: 0.9, flick: 0.03 },             // UP held: small and steady
  boost: { len: 2.3, wid: 1.3, flick: 0.16, glow: 1 },     // Shift: long, wide, flickering, with the halo
  flare: 0.35,                                // the brief flare of a start adds this much
  halo: { wid: 2.4, len: 1.12, a: 0.16 },    // the halo of the boost: times the flame's width and length, its strength at full boost
  l3: { cruise: 0.5, boost: 1.08 },         // the same two flames in the 3D look's own measure (1: its old full flame; its old cruise flame was 0.88 of that, so cruise and boost looked alike)
  lit: 0.3, cut: 0.12,                       // a flame at least `lit` long is an engine that is on; it goes out when what it is asked for falls under `cut`
  puff: { ms: 300, r: [0.05, 0.16], a: 0.4, back: 0.22, color: 0xcfeeff }   // the puff where the flame went out: its life, its radius from and to and how far it drifts back (ship lengths), its strength
};
function campFlameAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]flame=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campFlameOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.flame === true && typeof CAMP.flame === 'object' && !!CAMP.flame && !campFlameAddrOff();
const campFlame01 = v => (v > 0 ? (v < 1 ? +v : 1) : 0);
const campFlameNew = () => ({ k: 0, t: null, lit: false, puffAt: -1e9, n: 0 });
function campFlameTarget(f) {
  if (!f || !campFlameOn()) return 0; const K = CAMP.flame, th = campFlame01(f.th), b = campFlame01(f.boost), fl = campFlame01(f.flare);
  return th * K.cruise.len + b * (K.boost.len - K.cruise.len) + fl * th * K.flare;
}
function campFlameStep(M, f, now, still) {
  if (!M || !campFlameOn()) return false; const K = CAMP.flame, want = campFlameTarget(f), t = +now || 0, dt = M.t === null ? -1 : t - M.t;
  M.t = t;
  if (!(dt >= 0) || dt > 500 || still) M.k = want;                        // the first sight of it, a clock that jumped, or no motion wanted: there at once
  else M.k += (want - M.k) * (1 - Math.exp(-dt / Math.max(1, +K.tau)));
  if (Math.abs(want - M.k) < 0.004) M.k = want;
  if (!M.lit) { if (M.k >= K.lit && want >= K.lit) M.lit = true; return false; }
  if (want < K.cut) { M.lit = false; if (still) return false; M.puffAt = t; M.n = (M.n | 0) + 1; return true; }
  return false;
}
function campFlameAt(M, f, out) {
  const o = out || {}; o.on = false; o.len = 0; o.wid = 0; o.flick = 0; o.hot = 0; o.glow = 0;
  if (!M || !campFlameOn()) return o; const K = CAMP.flame; if (!(M.k >= K.min)) return o;
  const b = campFlame01((M.k - K.cruise.len) / (K.boost.len - K.cruise.len)); // (how far past a cruise flame it is: from the length itself, so nothing of it pops)
  o.on = true; o.len = M.k; o.wid = K.cruise.wid + (K.boost.wid - K.cruise.wid) * b; o.flick = K.cruise.flick + (K.boost.flick - K.cruise.flick) * b; o.hot = b; o.glow = b * K.boost.glow; return o;
}
function campFlameFlick(now, i, reach) { // (the clock's own steps, as src/campfeel.js campFeelFlick: no random number)
  const r = campFlame01(reach), x = Math.sin((+now || 0) * 0.0731 + (i | 0) * 78.233) * 43758.5453;
  return 1 - r + 2 * r * (x - Math.floor(x));
}
function campFlamePuffAt(age, out) {
  const o = out || {}; o.a = 0; o.r = 0; o.back = 0; if (!campFlameOn()) return o;
  const P = CAMP.flame.puff, ms = +P.ms; if (!(ms > 0) || !(age >= 0) || age >= ms) return o;
  const q = age / ms, e = 1 - (1 - q) * (1 - q); o.a = P.a * (1 - q); o.r = P.r[0] + (P.r[1] - P.r[0]) * e; o.back = P.back * e; return o;
}
function campFlameL3Len(k) {
  if (!campFlameOn() || !(k > 0)) return 0; const K = CAMP.flame, c = K.cruise.len;
  return k <= c ? k / c * K.l3.cruise : K.l3.cruise + Math.min(1.25, (k - c) / (K.boost.len - c)) * (K.l3.boost - K.l3.cruise);
}
