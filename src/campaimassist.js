// ---------- Stronger aim help: the player's bolts curve gently to the target, and the target is a little easier to hit (card space-game-aim-assist-stronger; Troy, 5 Dec 2026: "the fighter auto target.. its good.. but not good enough. still too hard to hit the target") ----------
// The auto target already sends each shot along the lead point (src/campcockpitaim.js); a moving fighter that turns or strafes after the shot has left still slips away. So the fighter he flies now has two more gentle helps, while a target is selected
// (his own pick, or the auto target the lead circle sits on; C.cockpit.aim):
//   1. BOLT STEERING  each of his bolts inside CAMP.cockpit.boltCone degrees of the intercept bearing turns toward where the target will be when the bolt gets there, at most CAMP.cockpit.boltSteer degrees a second (0: off).
//      The intercept is worked from the bolt's REAL speed (the bolt's own velocity, the fighter's drift in it), every tick, so a steady target is met by a bolt aimed at the circle, and a turning one is followed. The speed never changes.
//   2. HIT FORGIVENESS  the selected enemy takes his bolts a little wide of its hull: CAMP.cockpit.forgive times its radius is added to the radius a bolt hits at (0: off).
// His bolts only (the shot's `from` is the flown fighter): enemies, the pilots' guns, the cruiser's turrets and the Long Haul are not touched, and the bot sweeps pin both numbers to 0 (tools/campaign-bot.mjs) so their verdicts stay what they were.
//   campAimAssistUnit(C, b)        the hostile the bolt b is helped toward, or null (not his bolt, no target, the target gone)
//   campAimIntercept(px, py, vx, vy, s)   PURE: the time t > 0 at which a bolt of speed s from the origin meets a ship at (px, py) moving (vx, vy), or -1
//   campAimSteerBolt(b, u, rate, cone, dt)   PURE-ish: turns the bolt's velocity toward the intercept by at most rate (deg/s) * dt when it is within cone (deg) of it; true when it turned
//   campAimSteer(C, b, dt)         called by campBullets for each bolt before it moves
//   campAimForgive(C, b, u)        px added to the hit radius of u for the bolt b (0 for anything else)
const campAimAssistNum = (k, d) => { const K = typeof CAMP === 'object' && CAMP && CAMP.cockpit; const v = K ? Number(K[k]) : NaN; return v >= 0 ? v : d; };
function campAimAssistUnit(C, b) {
  if (!C || !b || !C.cockpit || b.from !== C.cockpit.id || b.team !== 'earth' || b.beam || b.dead) return null;
  const A = C.cockpit.aim, u = A && C.by ? C.by[A.id] : null;
  return u && u.hp > 0 && u.team === 'alien' && !u.docked ? u : null;
}
function campAimIntercept(px, py, vx, vy, s) { // |p + v t| = s t, the smaller positive root
  const a = vx * vx + vy * vy - s * s, bq = 2 * (px * vx + py * vy), cc = px * px + py * py;
  if (Math.abs(a) < 1e-9) return bq < 0 ? -cc / bq : -1;
  const d = bq * bq - 4 * a * cc; if (d < 0) return -1;
  const q = Math.sqrt(d), t1 = (-bq - q) / (2 * a), t2 = (-bq + q) / (2 * a), lo = Math.min(t1, t2), hi = Math.max(t1, t2);
  return lo > 0 ? lo : hi > 0 ? hi : -1;
}
function campAimSteerBolt(b, u, rate, cone, dt) {
  const s = Math.hypot(b.vx, b.vy); if (!(s > 0) || !(rate > 0) || !(cone > 0) || !(dt > 0)) return false;
  const px = u.x - b.x, py = u.y - b.y, t = campAimIntercept(px, py, u.vx || 0, u.vy || 0, s), th = t > 0 ? Math.atan2(py + (u.vy || 0) * t, px + (u.vx || 0) * t) : Math.atan2(py, px);
  const cur = Math.atan2(b.vy, b.vx), diff = Math.atan2(Math.sin(th - cur), Math.cos(th - cur)); if (Math.abs(diff) > cone * Math.PI / 180) return false;
  const turn = Math.max(-rate * Math.PI / 180 * dt, Math.min(rate * Math.PI / 180 * dt, diff)); if (Math.abs(turn) < 1e-9) return false;
  const c = Math.cos(turn), sn = Math.sin(turn), vx = b.vx * c - b.vy * sn, vy = b.vx * sn + b.vy * c; b.vx = vx; b.vy = vy; b.rot = Math.atan2(vy, vx); return true;
}
// TURRET GUNS (card space-game-fighter-guns-as-turrets; Troy, 6 Dec 2026: "fighter guns act like turrets: 100 percent inside a 75 degree arc, straight outside it"): with CAMP.cockpit.turretArc above 0 a shot fired while the picked/auto target is inside that arc (total degrees, centred on the nose) is a TURRET shot: it carries turretId, turns without limit onto the intercept and hits its ship wide, so it lands. A shot outside the arc flies straight and gets no bolt help at all (the older boltSteer and forgive rows stand aside).
const campTurretArc = () => campAimAssistNum('turretArc', 0);
function campTurretUnit(C, b) { const u = b.turretId && C && C.by ? C.by[b.turretId] : null; return u && u.hp > 0 && !u.docked ? u : null; }
function campAimSteer(C, b, dt) {
  if (b.turretId) { const u = campTurretUnit(C, b); if (u) campAimSteerBolt(b, u, 100000, 180, dt); return; }
  if (b.homeId && typeof campLockHome === 'function') { campLockHome(C, b, dt); return; } // a lock-on volley bolt homes on its own ship (src/camplockon.js); BEFORE the turret line: with the arc on (the lab and the lane) the pulses used to fly straight and missed about 9 in 10 (card space-game-z-pulses-miss)
  if (campTurretArc() > 0) return; // turret mode: bolts that were not sent by the arc fly straight
  const rate = campAimAssistNum('boltSteer', 0); if (!(rate > 0)) return;
  const u = campAimAssistUnit(C, b); if (u) campAimSteerBolt(b, u, rate, campAimAssistNum('boltCone', 0), dt);
}
function campAimForgive(C, b, u) {
  if (b.turretId) return b.turretId === u.id ? 1.2 * (u.r || 0) : 0;
  if (campTurretArc() > 0) return 0;
  if (b.homeId) return b.homeId === u.id ? 1.2 * (u.r || 0) : 0; // a homing bolt hits its ship wide
  const k = campAimAssistNum('forgive', 0); if (!(k > 0) || !u || !C || !C.cockpit) return 0;
  const A = C.cockpit.aim; return A && A.id === u.id && b.from === C.cockpit.id && b.team === 'earth' ? k * (u.r || 0) : 0;
}
