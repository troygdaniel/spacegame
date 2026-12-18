// ---------- Launch and docking from the REAR of the cruiser, in the flight's own top-down view (card space-game-rear-dock-topdown; Troy, 7 Dec 2026) ----------
// Troy: "a 2d view, nothing changes from 3d to 2d; the zoom in removes or makes transparent the cruiser top area so he sees the ships undock, all 3 at the same time; docking as well; from the REAR of the ship;
// it plays itself, but zoom in and really do it well", and "like Elite Dangerous autodock": calm, eased, a few seconds. So there is no picture of its own: the flight's scene stays on its own camera, its own ships
// (the 3D look's cruiser and fighters) and its own stars; the camera eases in on the stern, the hull's top goes see-through, the three pilots leave together out of the stern door and break away round her flanks,
// and the camera eases back out to the flight's own view, where the sim starts. Docking is the same played the other way: the camera eases in behind her, the pilots line up astern, guide lights, small thruster
// corrections, a glide in through the door, a soft touchdown, the clamps, the top closes. This file is PURE (no Phaser, no page): the clocks and the paths, in ship lengths of the cruiser (L: x along her nose, y to
// her right), so a tune is one line. src/rearbaydraw.js plays it in the flight's scene. The 3D launch and landing of the walk-in (src/walklaunchdraw.js, src/walklanding.js) are what this replaces.
//   rearBayOn()                   the switch (CAMP.flags.rearbay) and the 3D look (the pictures are the look's)
//   rbPlan(form)                  the clock of a form ('long', 'short', 'dock'): { total, k (the time scale: a short form plays the long one faster) }
//   rbLaunch(t, form, o)          the launch at t seconds: { t, p, open, door, clamp, lit, cam: { fx, fy, z }, units: [{ slot, x, y, rot, alt, v, sit }], line, cues, done }  (o: { zEnd: the flight's own zoom })
//   rbLaunchEnd(form, o)          the last frame (what a skip hands over)
//   rbDock(t, starts, o)          the docking at t seconds from where the pilots are now (starts: [{ slot, x, y, rot, vx, vy }] in L and L a second, the cruiser's frame, her nose +x): the same shape of frame
//   rbCamBlend(a, b, w)           a camera between two (the flight's own and the scene's)
const REARBAY = {
  front: {                                       // FRONT DECK LIFTS (card space-game-front-deck-lifts; Troy, 8 Dec 2026: "have them fly out from the other direction.. not the rear.. have them lowered and raised once they dock/undock"): the fighters leave and land at the BOW; each rises on a lift from inside her (the picture's own `alt`: small and shaded on its berth, growing and brightening as it comes up), then flies off forward; a landing comes in from ahead, settles on the lift, turns, and is lowered into her, the hatch closing over it
    on: true,
    total: 11.0,                                 // s: the launch
    focus: [0.2, 0],                             // where the camera looks at the start (L from her middle): the bow's half of the deck, where the berths are
    lift: { start: 1.3, gap: 2.4, dur: 1.5, top: 0.62 },   // s: the first lift begins, the next each `gap` later; how long a lift takes to raise a fighter; the height it has on the lift (0 inside, 1 flying)
    lanes: [{ b: 0.11, side: 0, dy: 0, xf: 1.7, accel: 1.4 }, { b: -0.04, side: -1, dy: 0.42, xf: 1.5, accel: 1.7 }, { b: -0.19, side: 1, dy: 0.42, xf: 1.3, accel: 1.2 }],   // slot 0 is the flown fighter: the FRONT berth, first out, straight ahead; the others bear off to a side past the bow (L)
    settle: 1.5, exit: 0.4, hold: 5.4,
    dock: {
      total: 15.2, drop: [0, 2.2],               // s: the camera comes from the flight's own view to the bow
      arrive: 5.2, gap: 2.6, glide: 3.2,         // s: the first is on its lift; the next each gap later; the run in from the stage point
      cruise: 1.6, minFly: 1.2, turn: 0.5,
      stage: [1.35, 2.0, 2.65],                  // L: where each waits AHEAD of her, in line, the first to land nearest
      pads: [-0.19, -0.04, 0.11],                // by order of arrival: the first goes the farthest in (the rear berth), so none passes over another
      swing: 1.0, lower: 1.4,                    // s: turned on its lift to nose forward, and lowered into her; the hatch closes after
      guide: { n: 8, gap: 0.3, from: 0.62, dir: 1, speed: 1.4 }
    }
  },
  drift: { x: 0.02, y: 0.018, th: 0.045, rise: [2.0, 3.0] },   // THE LIFE OF A HAND ON THE STICK (card space-game-slip-transit-soft-dock; Troy, 8 Dec 2026: "the motion is stick-like"): a ship wanders a little off its path and its heading as it flies (L, rad), each its own way (no two share a phase); it is none on the pad, rises once the clamps are let go, and is none again where the path ends, so every end point is still exact
  puff: { life: 0.55, n: 3, cycle: 2.2, rate: 7, tail: 0.045, nose: 0.045, spread: 0.3, r0: 0.007, r1: 0.022, a: 0.5, accFull: 1.2, min: 0.12, yaw: 0.3, touch: 0.7 },   // the small thruster puffs: how long one lives (s of the plan), how many trail a ship, how often they come (a gust every so often, not a steady line), where they leave, how big they grow and how bright (L; an alpha), the push that makes them full, the least push or turn that makes any, how long a touchdown's last
  zoom: { near: 6.0, wide: 1.5 },              // the camera's zoom close on the stern, and the one behind her when docking (the flight's own is 0.8 to 1)
  focus: { stern: [-0.3, 0], bay: [-0.12, 0], group: [-0.55, -0.1] }, // where the camera looks, in L from her middle
  launch: {
    total: 10.0,                               // s
    open: [0.45, 1.9],                         // the top of the hull goes see-through
    door: [0.9, 1.9],                          // the stern door's leaves slide apart
    turn: [1.15, 2.3],                         // the three turn about on their pads, nose to the door
    clamp: [2.0, 2.45],                        // the clamps let go
    go: 2.6,                                   // s: the first leaves (each lane has its own wait on top: lanes[].wait)
    accel: 1.4,                                // s: a ship gathers to its speed (a smooth push, the speed's own ease); a lane may have its own (lanes[].accel): the three do not push alike
    settle: 1.5, exit: 0.4,                    // the SOFT SETTLE (card space-game-slip-transit-soft-dock): in the last `settle` seconds each ship eases down to `exit` of its speed (it was held to the end and the flight took it at the full, like a stick let go)
    shut: [6.5, 7.7],                          // the top comes back (every ship is out by then)
    close: [6.8, 7.7],                         // and the door
    hold: 3.4,                                 // s: the camera stays close until this, then eases out
    lit: [0.8, 6.2],                           // the bay's lights (rise, fall)
    // the three lanes (slot 0 is the flown fighter: the rear berth, first out). A ship runs aft down her middle (b to xb), breaks away round half a circle of radius r (side -1 her left, +1 her right) and runs forward
    // along its lane (y = side * 2r) to xf. Units L. wait: s after the first. alt: the ship climbs out of the bay as it passes her stern (x from altFrom to altTo, all astern of her middle)
    lanes: [{ b: -0.19, side: -1, r: 1.05, xb: -2.3, xf: 1.0, wait: 0.0, accel: 1.4 }, { b: -0.04, side: 1, r: 0.85, xb: -1.8, xf: 0.7, wait: 0.85, accel: 1.75 }, { b: 0.11, side: 1, r: 0.45, xb: -1.2, xf: 0.6, wait: 1.7, accel: 1.15 }],   // (the first out has the longest lane and so the highest speed: it only gets farther ahead of the ones behind it)
    stern: -0.5, altFrom: -0.45, altTo: -1.7,
    lines: [{ at: 0.7, key: 'walkin.launch.l1' }]
  },
  short: { k: 0.62, lines: [{ at: 0.4, key: 'walkin.launch.short' }] },   // after a loss the same launch, faster (the lines are the short form's own)
  dock: {
    total: 10.4,                               // s: with every pilot near enough (a far one makes it longer, rbDockPlan)
    drop: [0, 2.2],                            // the camera comes from the flight's own view to behind her
    open: [3.4, 4.6], door: [3.2, 4.4],        // the top goes see-through and the door's leaves slide apart as the first ship is at it
    arrive: 6.0,                               // s: the first ship is on its pad (the next come each gap later)
    gap: 0.9,
    glide: 3.7,                                // s: the run in from the stage point to the pad: its speed falls to rest on the pad (a farther stage starts faster)
    cruise: 1.6,                               // L a second: how fast a ship flies to its stage point
    minFly: 1.2,                               // s: the least time it flies to its stage point (a ship already there still flies a little)
    turn: 0.5,                                 // L: the radius of the turns on the way to the stage point
    stage: [-1.3, -2.0, -2.7],                 // L: where each waits astern of her, in line, the first to land nearest
    touch: [0.35, 0.3],                        // s: from rest to the clamps closing (clamp), and how long it takes
    shut: [9.0, 10.0], close: [9.2, 10.0],     // the top closes and the door (shifted with the plan when a far pilot makes it longer)
    lit: [2.0, 10.0],
    lines: [{ at: 0.5, key: 'walk.land.tc.clear', tower: true }],
    caps: [{ at: 0.3, key: 'walk.land.cap.approach' }, { at: 4.4, key: 'walk.land.cap.glide' }, { at: 8.2, key: 'walk.land.cap.clamps' }, { at: 9.4, key: 'walk.land.cap.door' }],
    guide: { n: 7, gap: 0.3, from: -0.62, speed: 1.4 }   // the guide lights astern: how many, how far apart (L), where the line starts, how fast the pulse runs along it (L a second)
  },
  cues: { launch: [{ at: 1.0, sfx: 'thrusters' }, { at: 2.45, sfx: 'dock' }, { at: 3.0, sfx: 'cruiseOn' }], dock: [{ at: 2.6, sfx: 'thrusters' }, { at: 4.0, sfx: 'tick' }, { at: 8.0, sfx: 'dock' }, { at: 9.4, sfx: 'dash' }] }
};
const rbClamp = (x, a, b) => Math.min(b, Math.max(a, x));
const rbSS = (a, b, t) => { const u = rbClamp((t - a) / ((b - a) || 1), 0, 1); return u * u * (3 - 2 * u); };       // 0 before a, 1 after b, smooth
const rbLerp = (a, b, t) => a + (b - a) * t;
const rbWrap = a => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };
function rearBayOn() { return typeof campFlag === 'function' && campFlag('rearbay') && typeof look3dOn === 'function' && look3dOn() && typeof L3D === 'object' && !!L3D.designs; }
function rbPlan(form, starts) {
  const F = REARBAY.front; if (F && F.on && form !== 'dock' && rbAc()) { const kk = form === 'short' ? REARBAY.short.k : 1; return { total: REARBAY.ac.total * kk, k: kk }; }
  if (F && F.on) { if (form === 'dock') return { total: starts ? rbDockPlanF(starts).total : F.dock.total, k: 1 }; const kk = form === 'short' ? REARBAY.short.k : 1; return { total: F.total * kk, k: kk }; }
  if (form === 'dock') return { total: starts ? rbDockPlan(starts).total : REARBAY.dock.total, k: 1 };
  const k = form === 'short' ? REARBAY.short.k : 1; return { total: REARBAY.launch.total * k, k };
}
// how far a ship has gone at tau seconds after it began to move: the speed rises smoothly to V over `acc` seconds, holds, and (when `settle` > 0) eases down over the last `settle` seconds to `exit` of V; V is chosen so that len has been gone exactly at `run` seconds (so every lane ends on its end point at the end of the clock). settle 0: the old run
function rbRun(tau, acc, run, len, settle, exit) {
  const se = settle > 0 ? Math.min(settle, Math.max(0, run - acc)) : 0, ex = exit >= 0 && exit <= 1 ? exit : 1, d0 = run - se;
  const up = u => acc * (u * u * u - u * u * u * u / 2);                                               // (the integral of the smoothstep over the gathering, in units of V)
  const down = u => se * (u - (1 - ex) * (u * u * u - u * u * u * u / 2));                              // (the integral of the speed's fall over the settle, in units of V)
  const total = acc / 2 + (d0 - acc) + (se > 0 ? down(1) : 0), V = len / Math.max(0.1, total);
  if (tau <= 0) return { s: 0, v: 0, V };
  if (tau < acc) { const u = tau / acc; return { s: V * up(u), v: V * u * u * (3 - 2 * u), V }; }
  if (tau <= d0 || se <= 0) return { s: V * (acc / 2 + (tau - acc)), v: V, V };
  const u = rbClamp((tau - d0) / se, 0, 1); return { s: V * (acc / 2 + (d0 - acc) + down(u)), v: V * (1 - (1 - ex) * u * u * (3 - 2 * u)), V };
}
// where a lane's ship is after it has gone s (L): the run aft, the half circle, the run forward; x, y in L, th the heading (rad, her nose is 0)
function rbLane(ln, s) {
  const d1 = ln.b - ln.xb, arc = Math.PI * ln.r, d3 = ln.xf - ln.xb;
  if (s <= d1) return { x: ln.b - s, y: 0, th: Math.PI };
  if (s <= d1 + arc) { const a = (s - d1) / ln.r; return { x: ln.xb - ln.r * Math.sin(a), y: ln.side * ln.r * (1 - Math.cos(a)), th: Math.atan2(ln.side * Math.sin(a), -Math.cos(a)) }; }
  return { x: ln.xb + Math.min(s - d1 - arc, d3), y: ln.side * 2 * ln.r, th: 0 };
}
const rbLaneLen = ln => (ln.b - ln.xb) + Math.PI * ln.r + (ln.xf - ln.xb);
// a little life on the path: a ship wanders off its line and its heading by a few hundredths of a ship's length and a few degrees, each ship its own way; `env` (0 to 1) is how much of it there is now
function rbDrift(slot, t, env) {
  const D = REARBAY.drift, p = slot * 2.1 + 0.6, e = env > 0 ? env : 0;
  return { x: e * D.x * (Math.sin(t * 1.7 + p) + 0.5 * Math.sin(t * 3.1 + p * 1.7)) / 1.5, y: e * D.y * (Math.sin(t * 1.3 + p * 1.3) + 0.5 * Math.sin(t * 2.6 + p)) / 1.5, th: e * D.th * Math.sin(t * 2.2 + p * 0.9) };
}
// the small thruster puffs of one ship at plan time t, in L, her frame: u = { x, y, rot, v, acc, yaw, slot, touch? }. A ship that gathers speed trails puffs from its tail, one that brakes puffs from its nose, one that turns puffs from the nose and tail on the outside of the turn, and one that has touched down a ring of small ones;
// they come in gusts (not a steady line) and grow and fade. PURE and without a random number: the same puffs every time. Each is { x, y, r, a, rcs } (rcs: a small steering puff, drawn in the lights' colour)
function rbPuffs(u, t) {
  const P = REARBAY.puff, out = [], c = Math.cos(u.rot), s = Math.sin(u.rot), gust = Math.floor(t * P.rate + u.slot * 1.7) % 3 === 2 ? 0.3 : 1, push = rbClamp((u.acc || 0) / P.accFull, -1, 1), yaw = u.yaw || 0;
  const ph = i => ((t * P.cycle + i / P.n + u.slot * 0.31) % 1 + 1) % 1;
  for (let i = 0; i < P.n; i++) {
    const f = ph(i), age = f * P.life, r = P.r0 + P.r1 * f, wob = 0.01 * Math.sin(i * 5.3 + u.slot * 2.9);
    if (push > P.min) out.push({ x: u.x - c * (P.tail + Math.max(0, u.v) * age + P.spread * age) - s * wob, y: u.y - s * (P.tail + Math.max(0, u.v) * age + P.spread * age) + c * wob, r, a: push * P.a * (1 - f) * gust, rcs: false });
    else if (push < -P.min && u.main) out.push({ x: u.x - c * (P.tail + P.spread * age) - s * wob, y: u.y - s * (P.tail + P.spread * age) + c * wob, r, a: -push * P.a * (1 - f) * gust, rcs: false }); // (docksharp: it has turned about and brakes with its MAIN engine, tail first: the puffs leave its tail, none from the nose)
    else if (push < -P.min && u.coast) { /* (launchac: thrown off the deck he coasts to his place: no forward braking jets) */ }
    else if (push < -P.min && typeof campFlipBurnOn === 'function' && campFlipBurnOn(null)) { /* (flip and burn, src/campflipburn.js: no forward braking jets on any ship) */ }
    else if (push < -P.min) out.push({ x: u.x + c * (P.nose + P.spread * age) - s * wob, y: u.y + s * (P.nose + P.spread * age) + c * wob, r, a: -push * P.a * (1 - f) * gust, rcs: false });
    if (Math.abs(yaw) > P.yaw && i < 2) { const sg = yaw > 0 ? 1 : -1, k = rbClamp((Math.abs(yaw) - P.yaw) / 0.6, 0, 1), side = 0.022 + 0.1 * age; // (the nose thruster pushes it round and the tail's holds it: one on each side)
      out.push({ x: u.x + c * P.nose + s * sg * side, y: u.y + s * P.nose - c * sg * side, r: r * 0.7, a: k * P.a * 0.8 * (1 - f) * gust, rcs: true });
      out.push({ x: u.x - c * P.tail - s * sg * side, y: u.y - s * P.tail + c * sg * side, r: r * 0.7, a: k * P.a * 0.8 * (1 - f) * gust, rcs: true }); }
  }
  if (u.touch >= 0 && u.touch < P.touch) { const f = u.touch / P.touch; for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + Math.PI / 4 + u.rot; out.push({ x: u.x + Math.cos(a) * (0.03 + 0.09 * f), y: u.y + Math.sin(a) * (0.03 + 0.09 * f), r: P.r0 + P.r1 * f * 0.8, a: P.a * 0.8 * (1 - f) * (1 - f), rcs: true }); } }
  return out;
}
function rbLaunch(t, form, o) {
  if (REARBAY.front && REARBAY.front.on) return rbLaunchFront(t, form, o);
  const K = REARBAY, A = K.launch, pl = rbPlan(form), k = pl.k, te = rbClamp(t, 0, pl.total) / k, T = A.total, Z = o && o.zEnd > 0 ? o.zEnd : 0.8;
  const lines = form === 'short' ? K.short.lines : A.lines;
  const open = rbSS(A.open[0], A.open[1], te) * (1 - rbSS(A.shut[0], A.shut[1], te)), door = rbSS(A.door[0], A.door[1], te) * (1 - rbSS(A.close[0], A.close[1], te));
  const unit = (tt, slot) => {
    const ln = A.lanes[slot], t0 = A.go + ln.wait, len = rbLaneLen(ln), r = rbRun(tt - t0, ln.accel || A.accel, T - t0, len, A.settle, A.exit), q = rbLane(ln, r.s), moved = tt >= t0;
    const env = rbSS(A.clamp[1], A.clamp[1] + 0.8, tt) * (moved ? 1 - rbSS(T - 1.8, T - 0.1, tt) : 0.5) * (1 - rbSS(T - 1.8, T - 0.1, tt)), d = rbDrift(slot, tt, env);
    const rot = (moved ? q.th : Math.PI) + d.th;                                         // on its pad it sits NOSE TO THE STERN DOOR (Troy, 8 Dec 2026: "the ships are facing the rear.. and exit there"), then it flies its path's own heading (and wanders a few degrees off it)
    const alt = moved ? rbSS(ln.b - A.altFrom, ln.b - A.altTo, r.s) : 0;                 // (by the way gone, not by where it is: it stays up when it comes forward again)
    const pos = moved ? q : { x: ln.b, y: 0 };
    return { slot, x: pos.x + d.x, y: pos.y + d.y, rot, alt, v: r.v, sit: !moved, clamp: 1 - rbSS(A.clamp[0], A.clamp[1], tt) };
  };
  const units = A.lanes.map((ln, slot) => { const u = unit(te, slot), p = unit(Math.max(0, te - 0.06), slot); u.acc = (u.v - p.v) / 0.06; u.yaw = rbWrap(u.rot - p.rot) / 0.06; u.v = u.v / k; u.touch = -1; return u; });
  const out = rbSS(A.hold, T - 0.4, te), g = A.lanes.length;
  const gx = units.reduce((s, u) => s + u.x, 0) / g, gy = units.reduce((s, u) => s + u.y, 0) / g;
  const w = rbSS(A.go + 0.8, A.go + 3.6, te);                                      // the camera follows the three once they are out
  const fx = rbLerp(rbLerp(K.focus.stern[0], K.focus.bay[0], rbSS(0, 1.6, te)), rbLerp(gx, 0, rbSS(6.6, T, te)), w), fy = rbLerp(K.focus.stern[1], rbLerp(gy, 0, rbSS(6.0, T, te)), w);
  const z = Math.exp(rbLerp(Math.log(K.zoom.near), Math.log(Z), out * out * (3 - 2 * out)));
  const cues = (K.cues.launch || []).map(c => ({ at: c.at * k, sfx: c.sfx })), lit = rbSS(A.lit[0], A.lit[1] - 3, te) * (1 - 0.6 * rbSS(A.lit[1] - 1.4, A.lit[1], te));
  return { form: form || 'long', t, te, p: rbClamp(t / pl.total, 0, 1), open, door, lit, clamp: units[0].clamp, cam: { fx, fy, z }, units, lines, cues, done: t >= pl.total };
}
const rbLaunchEnd = (form, o) => rbLaunch(rbPlan(form).total, form, o);
// DOCKING: starts are the pilots' places now (cruiser's frame, L and L a second). Each flies a smooth path (a turn, a straight, a turn: it never stops or reverses) from where it is to a stage point astern of her, nose to her bow, then runs in along her
// middle line at a falling speed to a pad. They land in the order they get there (the nearest first, to the front pad), a gap apart, so none passes another. If a pilot is far away the whole docking waits for it, so it never rushes.
function rbMod(a) { a = a % (2 * Math.PI); return a < 0 ? a + 2 * Math.PI : a; }
function rbDubins(x0, y0, th0, x1, y1, th1, r) { // the shortest path of a turn, a straight and a turn between two poses, radius r (all in one unit); { type, t, p, q (in radii), len }
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) / r, phi = Math.atan2(dy, dx), al = rbMod(th0 - phi), be = rbMod(th1 - phi), sa = Math.sin(al), ca = Math.cos(al), sb = Math.sin(be), cb = Math.cos(be), cab = Math.cos(al - be), c = [];
  let p2 = 2 + d * d - 2 * cab + 2 * d * (sa - sb); if (p2 >= 0) { const tmp = Math.atan2(cb - ca, d + sa - sb); c.push({ type: 'LSL', t: rbMod(-al + tmp), p: Math.sqrt(p2), q: rbMod(be - tmp) }); }
  p2 = 2 + d * d - 2 * cab + 2 * d * (sb - sa); if (p2 >= 0) { const tmp = Math.atan2(ca - cb, d - sa + sb); c.push({ type: 'RSR', t: rbMod(al - tmp), p: Math.sqrt(p2), q: rbMod(-be + tmp) }); }
  p2 = -2 + d * d + 2 * cab + 2 * d * (sa + sb); if (p2 >= 0) { const p = Math.sqrt(p2), tmp = Math.atan2(-ca - cb, d + sa + sb) - Math.atan2(-2, p); c.push({ type: 'LSR', t: rbMod(-al + tmp), p, q: rbMod(-rbMod(be) + tmp) }); }
  p2 = -2 + d * d + 2 * cab - 2 * d * (sa + sb); if (p2 >= 0) { const p = Math.sqrt(p2), tmp = Math.atan2(ca + cb, d - sa - sb) - Math.atan2(2, p); c.push({ type: 'RSL', t: rbMod(al - tmp), p, q: rbMod(be - tmp) }); }
  const best = c.sort((a, b) => (a.t + a.p + a.q) - (b.t + b.p + b.q))[0] || { type: 'LSL', t: 0, p: d, q: 0 };
  return Object.assign(best, { x0, y0, th0, r, len: (best.t + best.p + best.q) * r });
}
function rbDubinsAt(P, s) { // where a ship is after it has gone s along the path: { x, y, th }
  let x = P.x0, y = P.y0, th = P.th0, left = Math.max(0, Math.min(s, P.len));
  [[P.type[0], P.t], [P.type[1], P.p], [P.type[2], P.q]].forEach(([k, n]) => {
    const dist = Math.min(left, n * P.r); left -= dist; if (dist <= 0) return;
    if (k === 'S') { x += Math.cos(th) * dist; y += Math.sin(th) * dist; return; }
    const sg = k === 'L' ? 1 : -1, cx = x + sg * P.r * -Math.sin(th), cy = y + sg * P.r * Math.cos(th), th2 = th + sg * dist / P.r;
    x = cx - sg * P.r * -Math.sin(th2); y = cy - sg * P.r * Math.cos(th2); th = th2;
  });
  return { x, y, th };
}
function rbDockPlan(starts) {
  if (REARBAY.front && REARBAY.front.on) return rbDockPlanF(starts); // who lands where and when: { total, shift, arr, pad, stage, path, t1 (when the run in begins), v0, v2 (the speed it begins with) }, each by slot
  const D = REARBAY.dock, pads = [0.11, -0.04, -0.19], plan = { total: D.total, shift: 0, arr: {}, pad: {}, stage: {}, path: {}, t1: {}, v0: {}, v2: {} };
  const rows = (starts || []).map(st => { const v0 = Math.hypot(st.vx || 0, st.vy || 0), th0 = v0 > 0.05 ? Math.atan2(st.vy, st.vx) : (st.rot || 0), P = rbDubins(st.x, st.y, th0, D.stage[0], 0, 0, D.turn); return { slot: st.slot, st, v0, th0, need: P.len / D.cruise }; }).sort((a, b) => a.need - b.need);
  let prev = -1e9;
  rows.forEach((r, k) => {
    const xs = D.stage[k], P = rbDubins(r.st.x, r.st.y, r.th0, xs, 0, 0, D.turn), arr = Math.max(D.arrive + k * D.gap, P.len / D.cruise + D.minFly + D.glide, prev + D.gap);
    plan.arr[r.slot] = arr; plan.pad[r.slot] = pads[k]; plan.stage[r.slot] = xs; plan.path[r.slot] = P; plan.t1[r.slot] = arr - D.glide; plan.v0[r.slot] = r.v0; plan.v2[r.slot] = 2 * (pads[k] - xs) / D.glide; prev = arr;
  });
  plan.shift = rows.length ? Math.max(0, prev - (D.arrive + (rows.length - 1) * D.gap)) : 0;
  plan.total = D.total + plan.shift;
  return plan;
}
function rbDock(t, starts, o) {
  if (REARBAY.front && REARBAY.front.on) return rbDockFront(t, starts, o);
  const K = REARBAY, D = K.dock, Z = o && o.zEnd > 0 ? o.zEnd : 0.8, plan = rbDockPlan(starts), T = plan.total, tt = rbClamp(t, 0, T), u = tt < D.drop[1] ? tt : Math.max(D.drop[1], tt - plan.shift); // u: the environment's clock; it waits at the end of the camera's drop while a far pilot flies in
  const unit = (st, tt) => {
    const slot = st.slot, P = plan.path[slot], arr = plan.arr[slot], t2 = plan.t1[slot], pad = plan.pad[slot], xs = plan.stage[slot], g = arr - t2;
    let x, y, rot, v, alt, env;
    if (tt < t2) {                                                                  // from where it is to the stage point: a smooth path, its speed eased from where it is to the approach speed at the end
      const m0 = rbClamp(plan.v0[slot] * t2 / Math.max(P.len, 1e-6), 0, 2.8), m1 = rbClamp(plan.v2[slot] * t2 / Math.max(P.len, 1e-6), 0, 2.8), e = rbClamp(tt / t2, 0, 1);
      const E = m0 * (e ** 3 - 2 * e ** 2 + e) + (-2 * e ** 3 + 3 * e ** 2) + m1 * (e ** 3 - e ** 2), dE = (m0 * (3 * e ** 2 - 4 * e + 1) + (-6 * e ** 2 + 6 * e) + m1 * (3 * e ** 2 - 2 * e)) / t2;
      const q = rbDubinsAt(P, P.len * E); x = q.x; y = q.y; rot = q.th; v = Math.max(0, P.len * dE); alt = 1;
      env = tt < 0.6 ? 0 : Math.pow(Math.sin(Math.PI * e), 2) * 0.8;               // (a hand's own wander on the way: none at the stage point, where the run in begins)
    } else {                                                                        // the run in along her middle: the speed falls to rest on the pad, and its fall itself eases to nothing at the touchdown (a quartic: no stop, a settle)
      const w = rbClamp((tt - t2) / g, 0, 1), dist = pad - xs;
      x = xs + dist * (2 * w - 2 * w * w * w + w * w * w * w); y = 0; v = (dist / g) * 2 * (1 - w) * (1 - w) * (1 + 2 * w); rot = Math.PI * rbSS(0.3, 0.95, w);   // (it comes in forward, then flips and brakes nose to the stern as it goes in: it rests on its pad nose to the stern door, as the launch has it)
      alt = 1 - rbSS(-0.95, -0.42, x);                                              // it comes down as it goes in through her stern
      env = Math.pow(Math.sin(Math.PI * w), 2);                                      // (a few small corrections on the way in, none at the stage point nor at the pad)
    }
    const d = rbDrift(slot, tt, env); x += d.x; y += d.y; rot += d.th;
    return { slot, x, y, rot, alt, v, sit: tt >= arr, clamp: rbSS(arr + D.touch[0], arr + D.touch[0] + D.touch[1], tt), arr, touch: tt >= arr && tt < arr + K.puff.touch ? tt - arr : -1 };
  };
  const units = (starts || []).map(st => { const q = unit(st, tt), p = unit(st, Math.max(0, tt - 0.06)); q.acc = (q.v - p.v) / 0.06; q.yaw = rbWrap(q.rot - p.rot) / 0.06; return q; });
  const open = rbSS(D.open[0], D.open[1], u) * (1 - rbSS(D.shut[0], D.shut[1], u)), door = rbSS(D.door[0], D.door[1], u) * (1 - rbSS(D.close[0], D.close[1], u));
  const lit = rbSS(D.lit[0], D.lit[0] + 1.2, u) * (1 - 0.7 * rbSS(D.lit[1] - 1, D.lit[1], u));
  const drop = rbSS(D.drop[0], D.drop[1], tt), zoomIn = rbSS(D.open[0] - 0.8, D.open[0] + 2.4, u) * (1 - 0.45 * rbSS(D.shut[0] - 0.4, D.shut[0] + 2.0, u));
  const fx = rbLerp(rbLerp(0, -0.95, drop), -0.4, zoomIn * 0.8), fy = 0;
  const z = Math.exp(rbLerp(rbLerp(Math.log(Z), Math.log(K.zoom.wide), drop), Math.log(K.zoom.near), zoomIn));
  const fade = rbSS(T - 0.7, T, tt);
  return { form: 'dock', t, u, p: rbClamp(t / T, 0, 1), total: T, open, door, lit, clamp: units.length ? units.reduce((s, q) => Math.max(s, q.clamp), 0) : 0, cam: { fx, fy, z, drop }, units, lines: D.lines.map(l => ({ at: l.at, key: l.key, tower: l.tower })), caps: D.caps.map(c => ({ at: c.at + (c.at > D.drop[1] ? plan.shift : 0), key: c.key })), cues: K.cues.dock.map(c => ({ at: c.at + (c.at > D.drop[1] ? plan.shift : 0), sfx: c.sfx })), fade, guide: D.guide, done: t >= T };
}

// ---- FRONT DECK LIFTS: the launch and the docking at the bow ----
// the launch: each fighter sits on its berth (the deck's own: the front one is slot 0), a hatch opens over it, the lift raises it (alt 0 to `top` while it stays), it gathers speed forward along her middle, bears off past the bow on its own lane, and the hatch closes behind it
function rbLaunchFront(t, form, o) {
  if (rbAc()) return rbLaunchAc(t, form, o);
  const K = REARBAY, F = K.front, kk = form === 'short' ? K.short.k : 1, pl = { total: F.total * kk, k: kk }, te = rbClamp(t, 0, pl.total) / kk, T = F.total, Z = o && o.zEnd > 0 ? o.zEnd : 0.8;
  const lines = form === 'short' ? K.short.lines : K.launch.lines, yOf = (ln, x) => ln.side * ln.dy * rbSS(0.5, 1.15, x);
  const unit = (tt, slot) => {
    const ln = F.lanes[slot], tLift = F.lift.start + slot * F.lift.gap, tGo = tLift + F.lift.dur, len = ln.xf - ln.b, r = rbRun(tt - tGo, ln.accel, T - tGo, len, F.settle, F.exit), moved = tt >= tGo;
    const x = ln.b + (moved ? r.s : 0), y = yOf(ln, x), th = moved ? Math.atan2(yOf(ln, x + 0.01) - y, 0.01) : 0;
    const alt = moved ? F.lift.top + (1 - F.lift.top) * rbSS(tGo, tGo + 1.3, tt) : F.lift.top * rbSS(tLift, tGo, tt);
    const env = rbSS(tGo + 0.3, tGo + 1.2, tt) * (1 - rbSS(T - 1.8, T - 0.1, tt)), d = rbDrift(slot, tt, env);
    return { slot, x: x + d.x, y: y + d.y, rot: th + d.th, alt, v: moved ? r.v : 0, sit: !moved, clamp: 0, lift: tt >= tLift ? 1 : 0 };
  };
  const units = F.lanes.map((ln, slot) => { const u = unit(te, slot), p = unit(Math.max(0, te - 0.06), slot); u.acc = (u.v - p.v) / 0.06; u.yaw = rbWrap(u.rot - p.rot) / 0.06; u.v = u.v / kk; u.touch = -1; return u; });
  const hatch = F.lanes.map((ln, slot) => { const tLift = F.lift.start + slot * F.lift.gap, tGo = tLift + F.lift.dur; return rbSS(tLift - 0.9, tLift - 0.1, te) * (1 - rbSS(tGo + 0.7, tGo + 1.7, te)); });
  const out = rbSS(F.hold, T - 0.4, te), g = F.lanes.length, tGo0 = F.lift.start + F.lift.dur;
  const gx = units.reduce((s, u) => s + u.x, 0) / g, gy = units.reduce((s, u) => s + u.y, 0) / g, w = rbSS(tGo0 + 0.8, tGo0 + 3.6, te);
  const fx = rbLerp(F.focus[0], rbLerp(gx, 0, rbSS(6.6, T, te)), w), fy = rbLerp(F.focus[1], rbLerp(gy, 0, rbSS(6.0, T, te)), w);
  const z = Math.exp(rbLerp(Math.log(K.zoom.near), Math.log(Z), out * out * (3 - 2 * out)));
  const cues = [{ at: 0.6, sfx: 'dock' }].concat(F.lanes.map((ln, i) => [{ at: F.lift.start + i * F.lift.gap, sfx: 'tick' }, { at: F.lift.start + i * F.lift.gap + F.lift.dur, sfx: 'thrusters' }]).reduce((a, b) => a.concat(b), [])).map(c => ({ at: c.at * kk, sfx: c.sfx }));
  const lit = rbSS(0.4, 1.8, te) * (1 - 0.6 * rbSS(T - 1.4, T, te));
  return { form: form || 'long', t, te, p: rbClamp(t / pl.total, 0, 1), open: 0, door: 0, hatch, lit, clamp: 0, cam: { fx, fy, z }, units, lines, cues, front: true, done: t >= pl.total };
}
// the docking: who lands on which lift and when (the nearest first, to the farthest-in lift); the stage points are AHEAD of her, nose to her
function rbDockPlanF(starts) {
  const D = REARBAY.front.dock, S = rbSharp(), gap = S ? S.gap : D.gap, lanes = REARBAY.front.lanes, plan = { total: S ? D.arrive + 2 * S.gap + S.tail : D.total, shift: 0, arr: {}, pad: {}, stage: {}, path: {}, t1: {}, v0: {}, v2: {} }; // (docksharp: each lands on its OWN berth's lift, one hatch at a time, so they come a longer gap apart: REARBAY.sharp)
  const padOf = (r, k) => S && lanes[r.slot] ? lanes[r.slot].b : D.pads[k];
  const rows = (starts || []).map(st => { const v0 = Math.hypot(st.vx || 0, st.vy || 0), th0 = v0 > 0.05 ? Math.atan2(st.vy, st.vx) : (st.rot || 0), P = rbDubins(st.x, st.y, th0, D.stage[0], 0, Math.PI, D.turn); return { slot: st.slot, st, v0, th0, need: P.len / D.cruise }; }).sort((a, b) => a.need - b.need);
  let prev = -1e9;
  rows.forEach((r, k) => {
    const xs = D.stage[k], P = rbDubins(r.st.x, r.st.y, r.th0, xs, 0, Math.PI, D.turn), arr = Math.max(D.arrive + k * gap, P.len / D.cruise + D.minFly + D.glide, prev + gap), pad = padOf(r, k);
    plan.arr[r.slot] = arr; plan.pad[r.slot] = pad; plan.stage[r.slot] = xs; plan.path[r.slot] = P; plan.t1[r.slot] = arr - D.glide; plan.v0[r.slot] = r.v0; plan.v2[r.slot] = 2 * (pad - xs) / D.glide; prev = arr;
  });
  plan.shift = rows.length ? Math.max(0, prev - (D.arrive + (rows.length - 1) * gap)) : 0;
  plan.total = (S ? D.arrive + 2 * S.gap + S.tail : D.total) + plan.shift;
  return plan;
}
function rbDockFront(t, starts, o) {
  const K = REARBAY, F = K.front, D = F.dock, Z = o && o.zEnd > 0 ? o.zEnd : 0.8, plan = rbDockPlanF(starts), T = plan.total, tt = rbClamp(t, 0, T), u = tt < D.drop[1] ? tt : Math.max(D.drop[1], tt - plan.shift), top = F.lift.top, S = rbSharp();
  const unit = (st, tt) => {
    const slot = st.slot, P = plan.path[slot], arr = plan.arr[slot], t2 = plan.t1[slot], pad = plan.pad[slot], xs = plan.stage[slot], g = arr - t2;
    let x, y, rot, v, alt, env;
    if (tt < t2) {
      const m0 = rbClamp(plan.v0[slot] * t2 / Math.max(P.len, 1e-6), 0, 2.8), m1 = rbClamp(plan.v2[slot] * t2 / Math.max(P.len, 1e-6), 0, 2.8), e = rbClamp(tt / t2, 0, 1);
      const E = m0 * (e ** 3 - 2 * e ** 2 + e) + (-2 * e ** 3 + 3 * e ** 2) + m1 * (e ** 3 - e ** 2), dE = (m0 * (3 * e ** 2 - 4 * e + 1) + (-6 * e ** 2 + 6 * e) + m1 * (3 * e ** 2 - 2 * e)) / t2;
      const q = rbDubinsAt(P, P.len * E); x = q.x; y = q.y; rot = q.th; v = Math.max(0, P.len * dE); alt = 1; env = tt < 0.6 ? 0 : Math.pow(Math.sin(Math.PI * e), 2) * 0.8;
    } else {                                                                        // the run in from ahead along her middle: the speed falls to rest over its lift (a quartic: a settle), the height comes down to the lift's
      const w = rbClamp((tt - t2) / g, 0, 1), dist = pad - xs;
      x = xs + dist * (2 * w - 2 * w * w * w + w * w * w * w); y = 0; v = (Math.abs(dist) / g) * 2 * (1 - w) * (1 - w) * (1 + 2 * w); rot = Math.PI; alt = 1 - (1 - top) * rbSS(0.35, 1, w); env = Math.pow(Math.sin(Math.PI * w), 2);
      if (S) rot = Math.PI * (1 - rbSS(S.flip[0], S.flip[1], w));                   // (docksharp: on the way in it turns about and brakes with its MAIN engine, tail first; it is nose forward when it is over its lift)
    }
    if (S) {                                                                        // DOCKSHARP, one hatch and the lift takes him down: he lands, the clamps swing in, the lift lowers him, the hatch closes; the next one's hatch opens only after
      const g2 = Math.max(g, 1e-6), wv = rbClamp((tt - t2) / g2, 0, 1), fit = tt < t2 ? 0 : rbSS(0.5, 1, wv), lo0 = arr + S.lower, lo1 = lo0 + D.lower, low = rbSS(lo0, lo1, tt), main = tt >= t2 && tt < arr && rbSS(S.flip[0], S.flip[1], wv) > 0.5;
      if (tt >= arr) { x = pad; y = 0; v = 0; env = 0; rot = 0; alt = top * (1 - low); }
      const d = rbDrift(slot, tt, env); x += d.x; y += d.y; rot += d.th;
      return { slot, x, y, rot, alt, v, sit: tt >= arr, clamp: rbSS(arr + S.clamp[0], arr + S.clamp[0] + S.clamp[1], tt), arr, fit, low, main, berth: slot, hatch: rbSS(arr - S.open[0], arr - S.open[1], tt) * (1 - rbSS(lo1 + S.close[0], lo1 + S.close[1], tt)), touch: tt >= arr && tt < arr + K.puff.touch ? tt - arr : -1 };
    }
    const sw0 = arr + 0.2, sw1 = sw0 + D.swing, lo0 = sw1 + 0.3, lo1 = lo0 + D.lower;
    if (tt >= arr) { x = pad; y = 0; v = 0; env = 0; rot = Math.PI * (1 - rbSS(sw0, sw1, tt)); alt = top * (1 - rbSS(lo0, lo1, tt)); }       // on the lift: it turns nose forward, then the lift lowers it into her
    const d = rbDrift(slot, tt, env); x += d.x; y += d.y; rot += d.th;
    return { slot, x, y, rot, alt, v, sit: tt >= arr, clamp: 0, arr, hatch: rbSS(arr - 2.2, arr - 1.2, tt) * (1 - rbSS(lo1 + 0.2, lo1 + 1.0, tt)), touch: tt >= arr && tt < arr + K.puff.touch ? tt - arr : -1 };
  };
  const units = (starts || []).map(st => { const q = unit(st, tt), p = unit(st, Math.max(0, tt - 0.06)); q.acc = (q.v - p.v) / 0.06; q.yaw = rbWrap(q.rot - p.rot) / 0.06; return q; });
  const hatch = [0, 0, 0]; units.forEach(q => { if (S) { if (q.slot >= 0 && q.slot < 3) hatch[q.slot] = q.hatch; return; } const row = F.dock.pads.indexOf(plan.pad[q.slot]); if (row >= 0) hatch[[2, 1, 0][row]] = Math.max(hatch[[2, 1, 0][row]], q.hatch); });      // by berth: front (slot 0), middle, rear
  const lit = rbSS(1.0, 2.2, u) * (1 - 0.7 * rbSS(T - 1.6, T - 0.4, u)), drop = rbSS(D.drop[0], D.drop[1], tt), zoomIn = rbSS(3.0, 6.4, u) * (1 - 0.45 * rbSS(T - 3.2, T - 1.0, u));
  const near = rbSharpZoom(o), fx = S ? rbLerp(rbLerp(0, 0.9, drop), S.focus, zoomIn) : rbLerp(rbLerp(0, 0.9, drop), 0.25, zoomIn * 0.8), fy = 0, z = Math.exp(rbLerp(rbLerp(Math.log(Z), Math.log(K.zoom.wide), drop), Math.log(near), zoomIn));
  const fade = rbSS(T - 0.7, T, tt), sh = c => c.at + (c.at > D.drop[1] ? plan.shift : 0);
  if (S) { const arrs = units.map(q => q.arr).sort((a, b) => a - b), last = arrs.length ? arrs[arrs.length - 1] : D.arrive, shut = last + S.lower + D.lower + S.close[1]; // the words and the sounds go with each landing: CLAMPS ON as each is held, HOME as the last hatch shuts
    const caps = K.dock.caps.slice(0, 2).map(c => ({ at: sh(c), key: c.key })).concat(arrs.map(a => ({ at: a + S.clamp[0], key: K.dock.caps[2].key })), [{ at: shut - 0.3, key: K.dock.caps[3].key }]);
    const cues = [{ at: 2.6, sfx: 'thrusters' }, { at: 4.0, sfx: 'tick' }].map(c => ({ at: sh(c), sfx: c.sfx })).concat(arrs.map(a => [{ at: a + S.clamp[0], sfx: 'dock' }, { at: a + S.lower + D.lower, sfx: 'tick' }]).reduce((a, b) => a.concat(b), []));
    return { form: 'dock', t, u, p: rbClamp(t / T, 0, 1), total: T, open: 0, door: 0, hatch, lit, clamp: 0, cam: { fx, fy, z, drop }, units, lines: K.dock.lines.map(l => ({ at: l.at, key: l.key, tower: l.tower })), caps, cues, fade, guide: D.guide, front: true, sharp: true, done: t >= T }; }
  return { form: 'dock', t, u, p: rbClamp(t / T, 0, 1), total: T, open: 0, door: 0, hatch, lit, clamp: 0, cam: { fx, fy, z, drop }, units, lines: K.dock.lines.map(l => ({ at: l.at, key: l.key, tower: l.tower })), caps: K.dock.caps.map(c => ({ at: sh(c), key: c.key })), cues: [{ at: 2.6, sfx: 'thrusters' }, { at: 4.0, sfx: 'tick' }, { at: 9.0, sfx: 'dock' }, { at: 11.4, sfx: 'tick' }].map(c => ({ at: sh(c), sfx: c.sfx })), fade, guide: D.guide, front: true, done: t >= T };
}
// a camera between two (the flight's own, read as the scene starts or ends, and the scene's): focus (world px or L, the caller's), zoom by its log (a zoom feels even when it is eased by ratio)
function rbCamBlend(a, b, w) { return { x: rbLerp(a.x, b.x, w), y: rbLerp(a.y, b.y, w), z: Math.exp(rbLerp(Math.log(a.z), Math.log(b.z), w)) }; }
// ---- THE HATCH HIDES WHAT IS UNDER IT (card space-game-bay-doors-hide-fighters; Troy, 12 Dec 2026: "the top sliding doors when they are closed, and the ships are in the docking bay - should hide the fighters") ----
// A fighter on its berth with the lift down is INSIDE her: it is seen only through the opening between its hatch's two leaves, and not at all while they are shut. One on its raised lift, or flying over her, is above the deck
// and is whole. The picture only: no clock, no path and no hatch is changed here (the hatch is open before a lift goes up and closes after it is down: tests/frontlifts.mjs). The stern launch (the lifts off) has no hatch:
// there the fighters are drawn under her top, which hides them itself.
//   RBHATCH          the hatch over a berth, in L: hl, hw (half its length along her and half its width), lip (the leaves reach this far past its ends), shut (a hatch under this is not drawn: the deck is whole), down (a lift under this height is down)
//   rbDeckShut()     while the launch or the docking plays at the bow's lifts, the pilots already aboard are under shut hatches too: the cruiser's picture draws none parked on her deck (src/look3dpaint.js)
//   rbUnder(f, u)    u, a unit of the frame f: null (above the deck), or { berth, h (its hatch: 0 shut, 1 open), rect: the opening in her frame, four corners in L, or null while the hatch is shut (nothing of what is under it shows) }
const RBHATCH = { hl: 0.058, hw: 0.062, lip: 0.006, shut: 0.02, down: 0.03, near: 0.03 };
// ---- DOCKSHARP (card orch-dock-sharp; Troy, 17 Dec 2026: "zoomed in docking.. doesn't look great .. fix it"; he picked A and D of mockups/docking-zoom-17dec.html) ----
// The numbers of the tidy docking; the switch and the picture's rules are src/docksharp.js. Off (CAMP.flags.docksharp, ?docksharp=0), nothing here is read and the docking is to the number what it was.
//   gap, tail      s: a landing begins this long after the last (one hatch at a time: the last one's hatch is shut before the next one's opens), and the docking ends this long after the last touchdown
//   open           s before a touchdown its hatch starts to open, and is open         flip    the share of the run in over which he turns about (then he brakes tail first, with his main engine)
//   clamp          s after the touchdown the clamps start to swing in, and how long   lower   s after the touchdown the lift starts down (it takes REARBAY.front.dock.lower)
//   close          s after the lift is down the hatch starts to close, and is shut    shown   px of the 1280 wide frame her hull is long at the closest (the zoom follows her length: she is framed the same whatever her size)
//   zoom           the least and the most that zoom may be     focus   where the camera looks at the closest (L from her middle: the berths)     deck   his length on the lift as a share of hers (he fits his hatch)
//   hatch          the hatch in L: half its length and width (inside her deck's own width), no lip: the two doors slide UNDER her deck
REARBAY.sharp = { gap: 4.5, tail: 3.9, open: [1.5, 0.85], flip: [0.25, 0.8], clamp: [0.2, 0.4], lower: 0.75, close: [0.1, 0.8], shown: 800, zoom: [2, 9], focus: 0.1, deck: 0.1, hatch: { hl: 0.058, hw: 0.056, lip: 0 } };
const rbSharp = () => typeof dockSharpOn === 'function' && dockSharpOn() && REARBAY.sharp && REARBAY.front && REARBAY.front.on ? REARBAY.sharp : null;
const rbSharpZoom = o => { const S = rbSharp(); return S && o && o.L > 0 ? rbClamp(S.shown / o.L, S.zoom[0], S.zoom[1]) : REARBAY.zoom.near; }; // the closest zoom: her hull S.shown px long (o.L: her length in px of the world)
const rbHatchNow = () => { const S = rbSharp(); return S ? Object.assign({}, RBHATCH, S.hatch) : RBHATCH; };
function rbUnder(f, u) {
  const F = REARBAY.front, H = rbHatchNow(); if (!f || !f.front || !f.hatch || !u || !u.sit || !(u.alt < H.down)) return null;
  const berth = F.lanes.findIndex(ln => Math.abs(ln.b - u.x) < H.near && Math.abs(u.y) < H.near); if (berth < 0) return null;
  const h = rbClamp(+f.hatch[berth] || 0, 0, 1), b = F.lanes[berth].b, y = H.hw * h;
  return { berth, h, rect: h < H.shut ? null : [[b - H.hl, -y], [b + H.hl, -y], [b + H.hl, y], [b - H.hl, y]] };
}
const rbDeckShut = () => !!(REARBAY.front && REARBAY.front.on);

// ---- LAUNCHAC: each pilot from his OWN hatch, a catapult kick, then he threads out past her hull and they form up on Hale (card orch-dock-sharp, Troy, 17 Dec 2026: "love it" on mockups/launch-a-plus-c-17dec.html) ----
// The launch at the bow's lifts, played the mock's way; the switch and the picture are src/launchac.js (CAMP.flags.launchac, ?launchac=0: the launch above, to the number). Each pilot has a berth of his own (Hale the front
// one, Pim the middle, Noor the rear) whatever order the scene has them in: the hatch of a pilot who is not in this launch stays shut and dark. In turn, `gap` apart: his hatch's rim lights in his colour, the hatch opens, the
// lift raises him (he fits his hatch), the catapult throws him (his speed is there at once and falls away: he never brakes), he threads out on his own path close past her hull and comes to rest in his place ahead of
// the bow, on Hale. PURE: every moment is a plain function of the time, so a skip is the last frame (the formed-up wing).
//   total, kick0, gap, lift   s: the launch, the first kick, the next each gap later, how long a lift takes        ease   the fall of his speed along his path (1 - (1 - x)^ease of the way at x of his time)
//   open, close               s before the kick his hatch starts to open and is open; s after it the hatch starts to close and is shut        rim   s before the kick the rim starts to light and is lit; after: starts to fade, is dark
//   climb                     s after the kick he is at flying height       grow   the share of his path over which he grows from his hatch's size to his own
//   cam                       her hull's length in px of the 1280 frame at the start and once the first is away (the mock's 600 is 440 here: she is seldom level in the frame, and the whole wing ahead of her bow must be in it whichever way she points) (out: when it eases from one to the other), where it looks (L), and when it eases back to the flight's own view
//   shake                     the kick's small camera shake: how long (s), how far (px of the frame), its two speeds        flash  how long the kick's flash and its ring last (s)
//   pilots                    by name: berth (0 front), dur (s on his path), pts (his path in L, her frame: y to her right, so Pim is to port), rim and trim (his colours)
REARBAY.ac = { total: 8.0, kick0: 1.3, gap: 1.6, lift: 0.75, ease: 2.3, open: [1.25, 0.8], close: [0.45, 1.15], rim: [1.3, 1.05, 0.6, 1.5], climb: 0.6, grow: [0.05, 0.85],
  cam: { shown: [900, 440], out: [1.2, 3.4], focus: [0.12, 0.47], back: [5.6, 7.9] }, shake: { s: 0.32, x: 7, y: 5, wx: 95, wy: 71 }, flash: { s: 0.38, ring: 0.55 }, trail: { n: 12, dt: 0.03 },
  order: ['hale', 'pim', 'noor'],
  pilots: {
    hale: { berth: 0, dur: 2.3, rim: 0x5aa8ff, trim: 0xf2b632, pts: [[0.11, 0], [0.33, 0], [0.56, 0], [0.8, 0], [1.0, 0], [1.14, 0]] },
    pim: { berth: 1, dur: 2.8, rim: 0xff9a40, trim: 0, pts: [[-0.04, 0], [0.06, 0], [0.16, -0.014], [0.25, -0.07], [0.33, -0.128], [0.43, -0.142], [0.54, -0.128], [0.7, -0.19], [0.8, -0.228], [0.88, -0.24]] },
    noor: { berth: 2, dur: 2.85, rim: 0x7e48c8, trim: 0, pts: [[-0.19, 0], [-0.09, 0], [0.01, 0.014], [0.11, 0.066], [0.2, 0.132], [0.31, 0.152], [0.42, 0.14], [0.54, 0.128], [0.7, 0.19], [0.8, 0.228], [0.88, 0.24]] }
  }, memo: {} };
const rbAc = () => typeof launchAcOn === 'function' && launchAcOn() && REARBAY.ac && REARBAY.front && REARBAY.front.on ? REARBAY.ac : null;
function rbAcTrack(who) { // a pilot's path: a smooth curve through his points, and how far along it each piece is (made once)
  const A = REARBAY.ac, M = A.memo; if (M[who]) return M[who];
  const pts = A.pilots[who].pts, n = pts.length, at = i => pts[rbClamp(i, 0, n - 1)], out = [];
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < 24; k++) { const u = k / 24, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), u2 = u * u, u3 = u2 * u; out.push([0, 1].map(j => 0.5 * (2 * b[j] + (-a[j] + c[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * u3))); }
  out.push(pts[n - 1].slice()); const cum = [0]; for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return M[who] = { out, cum, len: cum[cum.length - 1] };
}
function rbAcOn(tr, s) { // where a ship is after it has gone s along a path: { x, y, th }
  s = rbClamp(s, 0, tr.len - 1e-6); let i = 1; while (i < tr.cum.length - 1 && tr.cum[i] < s) i++;
  const f = (s - tr.cum[i - 1]) / ((tr.cum[i] - tr.cum[i - 1]) || 1), a = tr.out[i - 1], b = tr.out[i];
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, th: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}
// who flies from which slot: o.who (by slot: 'hale', 'pim', 'noor', the scene's own pilots) or the table's order; a name the table has not, or one given twice, takes the first free one
function rbAcCast(o) {
  const A = REARBAY.ac, asked = o && Array.isArray(o.who) ? o.who : A.order, used = {}, cast = [];
  asked.slice(0, 3).forEach((w, slot) => { let who = A.pilots[w] && !used[w] ? w : null; if (!who) who = A.order.find(x => !used[x] && asked.indexOf(x) < 0) || A.order.find(x => !used[x]); used[who] = true; cast.push({ slot, who, P: A.pilots[who] }); });
  cast.slice().sort((a, b) => a.P.berth - b.P.berth).forEach((c, k) => { c.kick = A.kick0 + k * A.gap; });       // the front hatch first; a pilot who is not here leaves no gap
  return cast;
}
function rbLaunchAc(t, form, o) {
  const K = REARBAY, A = K.ac, F = K.front, kk = form === 'short' ? K.short.k : 1, total = A.total * kk, te = rbClamp(t, 0, total) / kk, T = A.total, Z = o && o.zEnd > 0 ? o.zEnd : 0.8, top = F.lift.top, cast = rbAcCast(o);
  const unit = (tt, c) => {
    const P = c.P, tk = c.kick, tl = tk - A.lift, b = F.lanes[P.berth].b;
    if (tt < tk) { const up = rbSS(tl, tk, tt); return { slot: c.slot, who: c.who, berth: P.berth, x: b, y: 0, rot: 0, alt: top * up, v: 0, sit: true, clamp: 0, lift: tt >= tl ? 1 : 0, fit: 1, low: 1 - up, coast: true }; }
    const tr = rbAcTrack(c.who), x0 = rbClamp((tt - tk) / P.dur, 0, 1), q = rbAcOn(tr, (1 - Math.pow(1 - x0, A.ease)) * tr.len), age = tt - tk;
    return { slot: c.slot, who: c.who, berth: P.berth, x: q.x, y: q.y, rot: x0 >= 1 ? 0 : q.th, alt: top + (1 - top) * rbSS(0, A.climb, age), v: x0 >= 1 ? 0 : tr.len * A.ease * Math.pow(1 - x0, A.ease - 1) / P.dur, sit: false, clamp: 0, lift: 1, fit: 1 - rbSS(A.grow[0], A.grow[1], x0), low: 0, coast: true, age };
  };
  const units = cast.map(c => { const u = unit(te, c), p = unit(Math.max(0, te - 0.06), c); u.acc = (u.v - p.v) / 0.06; u.yaw = rbWrap(u.rot - p.rot) / 0.06; u.v = u.v / kk; u.touch = -1; return u; });
  const hatch = [0, 0, 0], rim = [0, 0, 0], who = [null, null, null], kicks = [], trails = [], shake = { x: 0, y: 0 };
  cast.forEach((c, i) => { const k = c.kick, b = c.P.berth, a = te - k; hatch[b] = rbSS(k - A.open[0], k - A.open[1], te) * (1 - rbSS(k + A.close[0], k + A.close[1], te)); rim[b] = rbSS(k - A.rim[0], k - A.rim[1], te) * (1 - rbSS(k + A.rim[2], k + A.rim[3], te)); who[b] = c.who;
    if (a >= 0 && a < A.flash.ring) kicks.push({ berth: b, who: c.who, age: a });
    if (a >= 0 && a < A.shake.s) { const q = 1 - a / A.shake.s; shake.x += Math.sin(a * A.shake.wx + b) * A.shake.x * q * q; shake.y += Math.cos(a * A.shake.wy + b * 2) * A.shake.y * q * q; }
    if (a > 0) { const pts = []; for (let j = 0; j <= A.trail.n; j++) { const ta = te - j * A.trail.dt; if (ta < k) break; const q = unit(ta, c); pts.push([q.x, q.y, q.rot]); } if (pts.length > 1 && units[i].v > 0.05) trails.push({ who: c.who, pts }); } });
  const C = A.cam, out = rbSS(C.out[0], C.out[1], te), back = rbSS(C.back[0], C.back[1], te), L = o && o.L > 0 ? o.L : 0, zOf = px => L > 0 ? rbClamp(px / L, 1, 12) : K.zoom.near * px / C.shown[0];
  const z = Math.exp(rbLerp(rbLerp(Math.log(zOf(C.shown[0])), Math.log(zOf(C.shown[1])), out), Math.log(Z), back)), fx = rbLerp(rbLerp(C.focus[0], C.focus[1], out), 0, back);
  const cues = [{ at: 0.6, sfx: 'dock' }].concat(cast.map(c => [{ at: c.kick - A.lift, sfx: 'tick' }, { at: c.kick, sfx: 'thrusters' }]).reduce((a, b) => a.concat(b), [])).map(c => ({ at: c.at * kk, sfx: c.sfx }));
  const lit = rbSS(0.4, 1.8, te) * (1 - 0.6 * rbSS(T - 1.4, T, te)), show = rbSS(0.1, 0.6, te) * (1 - rbSS(T - 1.8, T - 0.8, te));
  return { form: form || 'long', t, te, p: rbClamp(t / total, 0, 1), open: 0, door: 0, hatch, rim, who, kicks, trails, shake, show, lit, clamp: 0, cam: { fx, fy: 0, z }, units, lines: form === 'short' ? K.short.lines : K.launch.lines, cues, front: true, ac: true, done: t >= total };
}
