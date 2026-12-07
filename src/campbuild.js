// ---------- THRUST BUILDS WHILE UP IS HELD (card space-game-thrust-builds-speed-bar; Troy, 7 Dec 2026: "up arrow accelerates too quickly, it should build up speed; the longer I hold it the speed indicator increases") ----------
// Two N panel rows (lab and lab or preview pages only, as the effort rows: src/campeffort.js; the shipped game, the bots and the node tests are as before):
//   Thrust build-up  CAMP.build.time   s: how long UP takes to reach its full push (0: off, as before)
//   Thrust start     CAMP.build.start  the share of the full push a tap starts at (a tap is a small nudge)
// Letting go changes nothing else: the speed is kept (the endless drift); the build starts again from the start share on the next press. Pure rule: campBuildThrust(C, S, thrust, dt) -> a multiplier 0..1.
function campBuildThrust(C, S, thrust, dt) {
  const K = typeof CAMP === 'object' && CAMP ? CAMP.build : null; if (!K || !S || !(+K.time > 0) || typeof campEffortOn !== 'function' || !campEffortOn(C)) return 1;
  if (!(thrust > 0)) { S.held = 0; return 1; }
  S.held = (S.held || 0) + dt; const x = Math.min(1, S.held / K.time), s = Math.max(0, Math.min(1, +K.start || 0));
  return s + (1 - s) * x * x * (3 - 2 * x); // a smooth rise (smoothstep) from the start share to the full push
}
