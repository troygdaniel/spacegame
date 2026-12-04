// ---------- A and D slide sideways, the back arrow brakes and then backs up (card space-game-strafe-and-reverse; Troy, 4 Dec 2026, via ORCH) ----------
// The Campaign's two player ships, the cruiser (src/campaign.js campCarrier) and the fighter whose stick he holds (src/campcockpit.js campCockpitStep), gain two moves besides the arrows' thrust and turn:
//   STRAFE   A (left) and D (right): a sideways push, no turn, at CAMP.slide.side (0.6) of the forward thrust. It adds to the speed the ship has; the ship's top speed still holds (a slide is not a way past the top).
//   REVERSE  the back arrow (Down) brakes while the ship moves FORWARD, as it always did; once its speed along the nose is under CAMP.slide.fwdMin px/s it is held, it pushes the other way, at CAMP.slide.back (0.6) of the forward thrust,
//            with a top speed of CAMP.slide.backTop (0.6) of the ship's own. Up held with Down is a brake, as before (no backing up against the engine).
// 0 in either row of the N panel (Strafe thrust, Reverse thrust) is the move OFF; the table gone is both off. The AI's ships never call this: only the two stick-flown ships do. Pure of Phaser: tests/campstrafe.mjs runs it in plain Node.
//   campStrafeStep(u, inp, accel, dt)   pushes u (x, y, rot, vx, vy) for one step: inp { strafe: -1 left / 0 / 1 right, brake, reverse (the back arrow held by the player), thrust }; accel the ship's own thrust (px/s per s). -> { back: true when it is backing up (the caller then uses the plain drag and the reverse top speed), side: the strafe's share of the thrust }
//   campStrafeTop(top, back)            the top speed to hold: the ship's own, or the reverse top while backing up
//   campStrafeSign(left, right)         the input from the two keys: -1, 0 or 1
function campStrafeStep(u, inp, accel, dt) {
  const K = typeof CAMP === 'object' && CAMP ? CAMP.slide : null, out = { back: false, side: 0 }; if (!K || !u || !inp || !(dt > 0) || !(accel > 0)) return out;
  const c = Math.cos(u.rot || 0), s = Math.sin(u.rot || 0), sd = Math.max(-1, Math.min(1, +inp.strafe || 0)) * Math.max(0, +K.side || 0);
  if (sd) { u.vx = (u.vx || 0) - s * sd * accel * dt; u.vy = (u.vy || 0) + c * sd * accel * dt; out.side = sd; } // to the ship's right is (-sin, cos): D is +1
  if (inp.reverse && inp.brake && !(+inp.thrust > 0) && +K.back > 0) { // inp.reverse: the KEY's brake (the scene sets it from the back arrow); the autopilot's own brake at its stop never backs up
    const along = (u.vx || 0) * c + (u.vy || 0) * s;
    if (along <= (+K.fwdMin || 0)) { u.vx -= c * K.back * accel * dt; u.vy -= s * K.back * accel * dt; out.back = true; }
  }
  return out;
}
const campStrafeTop = (top, back) => back && typeof CAMP === 'object' && CAMP && CAMP.slide ? top * Math.max(0, +CAMP.slide.backTop || 0) : top;
const campStrafeSign = (left, right) => (right ? 1 : 0) - (left ? 1 : 0);
