// ---------- BRAKING AND TURN-AND-BURN TAKE EFFORT (card space-game-heavier-brake-and-turn-effort; Troy, 6 Dec 2026: "make braking take more energy for all craft", meaning EFFORT, not a meter) ----------
// Four N panel rows. Lab and preview lane: ON. The shipped game, the bots and the node tests: as before (campEffortOn is false there). Nothing here is a store; it never runs out.
// (on 2 is for the bots' measure only: every battle. The row stops at 1.)
//   Brake strength     CAMP.effort.brake   the DOWN brake's jets, times this (0.5: a full-speed stop in 1.5 s, today's 0.75 s doubled). 1 is today.
//   Brake size factor  CAMP.effort.size    bigger hulls brake even weaker: the brake is divided by 1 + size * (weight - 1) (CAMP.effort.weight: fighter 1, escort 1.6, cruiser 2.6)
//   Turn thrust penalty CAMP.effort.penalty  the engine gives up to this share less while the nose is far from the way the ship is going, or it is turning hard
//   Thrust spool-up    CAMP.effort.spool   s: after a hard turn the engine takes this long to come back to full push
// Pure rule, no Phaser: campEffortOn(C), campEffortBrake(C,u), campEffortThrust(C,u,turn01,dt). Aim help, the lead circle, target bars, speed matching and the Z volley are not touched.
const campEffortLane = () => typeof location === 'object' && !!location && (/[?&](?:preview|lab)=1(?:&|$)/.test(String(location.search || '')) || (typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.laneall && !/[?&]laneall=0(?:&|$)/.test(String(location.search || ''))));   // (CAMP.flags.laneall: the night build: every lab and lane feature on the normal page)
const campEffortOn = C => !!(typeof CAMP === 'object' && CAMP.effort && (+CAMP.effort.on >= 2 || (+CAMP.effort.on >= 1 && ((C && C.lab) || campEffortLane()))));
const campEffortBrake = (C, u) => {
  if (!campEffortOn(C)) return 1; const E = CAMP.effort, w = (E.weight && E.weight[u && u.kind]) || 1;
  return Math.max(0, +E.brake) / (1 + Math.max(0, +E.size || 0) * (w - 1));
};
// the thrust a ship gets this step (a multiplier 0..1), from how far its nose is from the way it moves and how hard it turns; u.efSp is the engine's spool (1: full)
function campEffortThrust(C, u, turn01, dt) {
  if (!campEffortOn(C) || !u) return 1; const E = CAMP.effort, sp = Math.hypot(u.vx || 0, u.vy || 0);
  let off = 0; if (sp > E.minSpeed) { let d = Math.atan2(u.vy, u.vx) - u.rot; d = Math.atan2(Math.sin(d), Math.cos(d)); off = Math.min(1, Math.abs(d) / (Math.PI * 0.6)) * Math.min(1, sp / (E.minSpeed * 4)); }
  const q = Math.max(off, Math.min(1, Math.abs(+turn01 || 0))), up = u.efSp == null ? 1 : u.efSp;
  u.efSp = q > 0.5 ? Math.max(0, up - dt * 3) : Math.min(1, up + dt / Math.max(0.05, +E.spool || 0.3)); u.efQ = q;
  return Math.max(0.2, (1 - Math.max(0, Math.min(1, +E.penalty || 0)) * q) * (0.55 + 0.45 * u.efSp));
}
// Long Haul's coast: the share of its speed a flown fighter keeps over dt s with the engine off, or 1 when the switch is off (CAMP.coast.on, lab and lane only)
const campCoastKeep = (C, dt) => !(typeof CAMP === 'object' && CAMP.coast && +CAMP.coast.on >= 1 && campEffortOn(C)) ? 1 : Math.pow(Math.max(0.05, Math.min(1, +CAMP.coast.keep || 0.55)), dt);
