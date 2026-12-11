// ---------- FLUID FLIGHT: the flown fighter's movement, eased (card space-game-fluid-flight; Troy, 11 Dec 2026: "more fluid and enjoyable") ----------
// One switch (CAMP.flags.fluid, OFF; the N panel's "Fluid flight" row, in the Flight Lab and the Campaign) and a few knobs (CAMP.fluid, N panel group 'feel'). Off, nothing here runs and the flight is exactly as it was.
// Pure functions (no Phaser, no clock of their own): tests/campfluid.mjs flies them in plain Node. The caller (src/campcockpit.js campCockpitStep) keeps the state on the cockpit store S.fl.
//   campFluidEase(cur, goal, dt, riseMs, fallMs)    one value eased toward its goal: `rise` when it moves away from zero, `fall` when it comes back (0 = at once); never overshoots
//   campFluidTurn(S, tin, ratio, dt, K)             the turn asked (-1 to 1) as a turn RATE factor: eased in AND out, and a little heavier at speed (ratio = speed over top speed, 0 to 1)
//   campFluidThrust(S, th, dt, K)                   the thrust (0 to 1) eased in and out, so the burn builds and fades instead of switching
//   campFluidKeep(keep, ratio, K)                   the glide: the share of speed kept after dt, bent so a fast ship carries a little farther and the last of the speed does not creep (it still always slows down)
// Every knob 0 means that part is off. Look (the bank, the exhaust) follows the turn rate by itself (src/look3d.js), so a softer turn banks softer.
const CAMP_FLUID_DEF = {
  turnRise: 90,       // ms: the turn takes about this long to build after the key goes down (0: the key's whole rate at once)
  turnFall: 260,      // ms: and about this long to ease out after it is let go
  turnWeight: 0.3,    // 0 to 1: how much slower the nose turns at top speed than when slow (0.3: 70 percent of the rate at full speed)
  thrustRise: 160,    // ms: the burn builds
  thrustFall: 320,    // ms: and fades
  glide: 0.5,         // 0 to 1: the glide curve (0 is the plain drag); the ship always still slows down
  reverse: 0,         // share of the forward thrust DOWN pushes back with once the ship has stopped (0, the default since Troy 11 Dec: DOWN is the brake only, never reverse; 0.6 turns backing up on)
  reverseTop: 0.6,    // the backing-up top speed as a share of the fighter's top speed
  reverseFrom: 45,    // px/s: DOWN held brakes while the ship still moves forward faster than this along its nose, then it backs up
  reverseRise: 220,   // ms: the push-back builds over about this long (no jerk at the stop)
};

function campFluidEase(cur, goal, dt, riseMs, fallMs) {
  const away = Math.abs(goal) > Math.abs(cur) && goal * cur >= 0 || cur === 0 && goal !== 0; // moving out from zero (or the key flipped: that counts as a new push)
  const flip = goal * cur < 0;
  const ms = flip || !away ? fallMs : riseMs;
  if (!(ms > 0)) return goal;
  const k = 1 - Math.exp(-dt * 1000 / ms);
  return cur + (goal - cur) * k;
}

function campFluidState(S) { return S.fl || (S.fl = { tw: 0, th: 0, rv: 0 }); }

function campFluidTurn(S, tin, ratio, dt, K) {
  const F = campFluidState(S), r = Math.max(0, Math.min(1, +ratio || 0));
  F.tw = campFluidEase(F.tw, Math.max(-1, Math.min(1, +tin || 0)), dt, K.turnRise, K.turnFall);
  return F.tw * (1 - Math.max(0, Math.min(1, K.turnWeight || 0)) * r);
}

function campFluidThrust(S, th, dt, K) {
  const F = campFluidState(S);
  F.th = campFluidEase(F.th, Math.max(0, Math.min(1, +th || 0)), dt, K.thrustRise, K.thrustFall);
  return F.th < 0.002 ? 0 : F.th;
}

// keep: the share of the speed the plain drag keeps over dt (0 to 1). ratio: speed over top speed. Faster = a longer carry, nearly stopped = a firm last stretch.
function campFluidKeep(keep, ratio, K) {
  const g = Math.max(0, Math.min(1, +K.glide || 0)), r = Math.max(0, Math.min(1, +ratio || 0));
  if (!(keep > 0) || keep >= 1 || !(g > 0)) return keep;
  return Math.pow(keep, 1 + g * (0.5 - r));   // r = 1: the exponent is 1 - g/2 (less drag); r = 0: 1 + g/2 (more drag)
}

// BACKING UP (Troy, 11 Dec 2026: "make it easier to HOLD the DOWN arrow and move down"): DOWN held still brakes while the ship moves forward, and once it is nearly stopped (forward speed `along`, px/s, under K.reverseFrom)
// the held key pushes the other way, building over reverseRise ms. Returns 0 to 1: how much of the push-back is on now (0 when the key is not held, or K.reverse is 0). The caller does the pushing and holds the top (campFluidBackTop).
function campFluidReverse(S, held, along, dt, K) {
  const F = campFluidState(S);
  if (!(K.reverse > 0)) { F.rv = 0; return 0; }
  const goal = held && along < (+K.reverseFrom || 0) ? 1 : 0;
  F.rv = campFluidEase(F.rv || 0, goal, dt, K.reverseRise, 160);
  return F.rv < 0.002 ? 0 : F.rv;
}
// the speed along the nose (negative = backwards) held to the backing top: returns the correction to add along the nose
const campFluidBackTop = (along, top, K) => { const lim = -(+K.reverseTop || 0) * top; return along < lim ? lim - along : 0; };
