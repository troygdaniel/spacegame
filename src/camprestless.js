// ---------- THE PIRATES NEVER LOOK PARKED: a group that waits its turn flies a slow loop about its place (Troy, 21 Dec 2026; the numbers are CAMP.restless) ----------
// Troy, playing Mission 1 (six of the mercenaries 700 px off his fighter, on his screen, all pointing one way): "these dont move for a bit".
// THE CAUSE: a group that waits its turn (src/m1groups.js: the ambush's groups 2 and 3, the mercenaries' flank and the back of their wedge; src/m2groups.js: Mission 2's groups 2 and 3) was flown to ONE point and
// kept there, nose on the transport, until its cue (the group before it is down, or the clock, or he flies within `near` px of it or hits it): up to 100 s a group. Beside a moving transport it kept its place
// beside her to the pixel, so on his screen it was a still picture.
// THE RULE: the cue is kept (a waiting group still does not shoot and still comes when it did), but while it waits each ship of it flies a slow loop of `r` px about its own place, once round in `secs` s, the
// ships of a group one after another round the loop (`stagger` rad apart), nose along its way; with one of his fighters (the one he flies, or a pilot's) within `look` px it turns its nose on that fighter
// and keeps it there, still moving. It draws no number of the battle's own (C.rng is not asked), so the fight that follows is made of the same numbers.
// Switch: CAMP.flags.restless (ON), the address ?restless=0: a waiting ship is flown to its one point, nose on the transport, exactly as before. Pure: no Phaser. tests/restless.mjs.
//   campRestlessOn()                          the switch (the flag, and no ?restless=0)
//   campRestlessHold(C, u, x, y, dt, t0)      one tick of a ship that waits at x, y (t0: the ms it began to wait): true when it flew it (false: the caller flies it as before)
//   campRestlessFoe(C, u)                     the fighter of his it turns its nose on (within CAMP.restless.look px), or null
function campRestlessAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]restless=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campRestlessOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.restless === true && typeof CAMP.restless === 'object' && !!CAMP.restless && +CAMP.restless.r > 0 && +CAMP.restless.secs > 0 && !campRestlessAddrOff();
function campRestlessFoe(C, u) {
  const R = +CAMP.restless.look; if (!(R > 0)) return null;
  let best = null, bd = R;
  C.ships.forEach(s => { if (s.team !== 'earth' || s.kind !== 'fighter' || !(s.hp > 0) || s.docked) return; const d = campDist(u, s); if (d < bd) { bd = d; best = s; } });
  return best;
}
function campRestlessHold(C, u, x, y, dt, t0) {
  if (!campRestlessOn()) return false;
  const K = CAMP.restless, n = parseInt(String(u.id).replace(/^.*\D/, ''), 10) || 0, sense = n % 2 ? 1 : -1;   // (its own number: its place on the loop, and which way round; no drawn number)
  const th = sense * ((C.t - (t0 || 0)) / 1000) * 2 * Math.PI / K.secs + n * (+K.stagger || 0);
  const foe = campRestlessFoe(C, u), sp = Math.hypot(u.vx || 0, u.vy || 0);
  const face = foe ? Math.atan2(foe.y - u.y, foe.x - u.x) : sp > 12 ? Math.atan2(u.vy, u.vx) : th + sense * Math.PI / 2;   // nose on the fighter of his that is near; else along its way
  campSeek(u, x + Math.cos(th) * K.r, y + Math.sin(th) * K.r, dt, face);
  return true;
}
