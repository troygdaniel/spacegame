// ---------- THRUST BUILDS WHILE UP IS HELD (card space-game-thrust-builds-speed-bar; Troy, 7 Dec 2026: "up arrow accelerates too quickly, it should build up speed; the longer I hold it the speed indicator increases") ----------
// Two N panel rows (lab and lab or preview pages only, as the effort rows: src/campeffort.js; the shipped game, the bots and the node tests are as before):
//   Thrust build-up  CAMP.thrustBuild.time   s: how long UP takes to reach its full push (0: off, as before)
//   Thrust start     CAMP.thrustBuild.start  the share of the full push a tap starts at (a tap is a small nudge)
// Letting go changes nothing else: the speed is kept (the endless drift); the build starts again from the start share on the next press. Pure rule: campBuildThrust(C, S, thrust, dt) -> a multiplier 0..1.
function campBuildThrust(C, S, thrust, dt) {
  const K = typeof CAMP === 'object' && CAMP ? CAMP.thrustBuild : null; if (!K || !S || !(+K.time > 0) || typeof campEffortOn !== 'function' || !campEffortOn(C)) return 1;
  if (!(thrust > 0)) { S.held = 0; return 1; }
  S.held = (S.held || 0) + dt; const x = Math.min(1, S.held / K.time), s = Math.max(0, Math.min(1, +K.start || 0));
  return s + (1 - s) * x * x * (3 - 2 * x); // a smooth rise (smoothstep) from the start share to the full push
}
// TURNING GRIPS THE DRIFT (Troy, 7 Dec 2026, on the same card: "turning pulls the flight path partway toward the nose and bleeds some speed"): while a ship turns, its velocity swings toward where the nose points, and a little of its speed goes.
//   Turn pull   CAMP.grip.pull    per second at a full turn, the share of the angle between the path and the nose that is closed
//   Turn bleed  CAMP.grip.bleed   per second at a full turn, the share of the speed lost
// Lab and lab or preview pages only (campEffortOn); the fighter he flies and the pirates that fly like him. Pure rule: campTurnGrip(C, u, turn01, dt) changes u.vx, u.vy.
function campTurnGrip(C, u, turn01, dt) {
  const K = typeof CAMP === 'object' && CAMP ? CAMP.grip : null, t = Math.min(1, Math.abs(+turn01 || 0)); if (!K || !u || !(t > 0) || !(dt > 0) || typeof campEffortOn !== 'function' || !campEffortOn(C)) return false;
  const sp = Math.hypot(u.vx || 0, u.vy || 0); if (sp < 20) return false;
  let d = u.rot - Math.atan2(u.vy, u.vx); d = Math.atan2(Math.sin(d), Math.cos(d));
  const a = Math.atan2(u.vy, u.vx) + d * (1 - Math.exp(-Math.max(0, +K.pull || 0) * t * dt)), s = sp * Math.exp(-Math.max(0, +K.bleed || 0) * t * dt);
  u.vx = Math.cos(a) * s; u.vy = Math.sin(a) * s; return true;
}
