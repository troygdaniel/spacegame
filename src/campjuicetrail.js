// ---------- Every fighter leaves a thin engine trail (card space-game-critic3-12dec; Troy, 12 Dec 2026: "keep going": the same brief as the night, have fun, a mix of feel and looks) ----------
// Before: the ship he flies had its engine ribbons (src/campfeel.js); every other small ship was a picture with a short flame. In a turning fight the eye had the ships' places and nothing of their paths: which
// way a skiff was curving, which of two crossing fighters was the one coming round onto him.
// Now each small ship that flies (the pilots of the wing, the escorts, the hostile fighters and torpedo boats) draws a thin trail behind its engines: the way it came in the last CAMPJTRAIL.ms, in its side's colour
// (the wing in the blue of its engines, the pirates pink, the aliens violet), strongest at the ship and thinning to nothing, fainter the slower it flies and none under CAMPJTRAIL.min px/s. As in Homeworld, the
// trails are what makes a dogfight readable from above. A ship that dies leaves its trail to fade.
// Not the ship he flies (it has its ribbons), not the cruiser, a freighter, a miner, a mothership, a tower, a torpedo, a missile or a pod. None with reduced motion.
// The picture only (src/campjuice.js): each ship's place and speed are read once a frame, nothing is written and no random number is read. No sound.
// Switch: CAMP.flags.wingtrails (the N panel, View), ?wingtrails=0 in the address, and ?juice=0 with the rest of the feel pieces. Off: as before.
//   campJuiceTrailShip(C, u, me)        does this ship leave a trail: alive, flying, small, seen, and not the one he flies
//   campJuiceTrailAt(age, k)            PURE: the trail at an age in ms, for a strength k 0..1: { a (strength), w (its width over the width at the ship) }, or null when that part is gone
//   campJuiceTrailK(speed)              PURE: how strong a ship's trail is at a speed: 0 under min, 1 at full and over
//   campJuiceTrailPush(T, x, y, t, k)   one ship's trail T = { pts: [] } gets the tail's place at the clock t (ms): a new point when the last is old enough, a cut when the ship jumped, old points dropped; the list
const CAMPJTRAIL = {
  ms: 700,                                   // the trail shows the way flown in this long
  every: 40,                                 // ms between two points of it
  min: 60, full: 170,                        // px/s: none under min; whole at full and over
  back: 0.4,                                 // it starts this share of the ship's drawn length behind its middle
  w: 2.2, thin: 0.3,                         // its width at the ship in screen px, and the share of that left at its end
  a: 0.7,                                    // its strength at the ship
  jump: 220,                                 // a ship that moved more than this many px between two frames was put somewhere (a launch, a scripted place): the trail is cut
  depth: 3.6,                                // under the ships (4), over the world
  not: ['carrier', 'mother', 'mothership', 'tower', 'torpedo', 'missile', 'pod', 'freighter', 'miner', 'supply'], // these have their own pictures, or do not dogfight
  cap: 40,                                   // ships with a trail at once (more: the rest have none)
  wing: 0x6fd6ff                             // the wing's engines' blue (the look table's friendHi), where a side's own colour would be the hull's pale white
};
const campJuiceTrailK = speed => { const K = CAMPJTRAIL, v = +speed || 0; return v <= K.min ? 0 : v >= K.full ? 1 : (v - K.min) / (K.full - K.min); };
function campJuiceTrailAt(age, k) { const K = CAMPJTRAIL; if (!(age >= 0) || age >= K.ms || !(k > 0)) return null; const q = 1 - age / K.ms; return { a: K.a * Math.min(1, k) * q * Math.sqrt(q), w: K.thin + (1 - K.thin) * q }; }
function campJuiceTrailShip(C, u, me) {
  if (!u || u === me || !(u.hp > 0) || u.docked || u.fixed || CAMPJTRAIL.not.indexOf(u.kind) >= 0 || (C && u === C.carrier)) return false;
  return u.team === 'earth' || u.team === 'neutral' || typeof campSeen !== 'function' || !!campSeen(C, u);
}
function campJuiceTrailPush(T, x, y, t, k) {
  const K = CAMPJTRAIL, P = T.pts;
  if (!isFinite(x) || !isFinite(y) || !isFinite(t)) { P.length = 0; return P; }
  if (T.at !== undefined && Math.hypot(x - T.x, y - T.y) > K.jump) P.length = 0; // put somewhere, not flown there
  while (P.length && P[P.length - 1].t > t) P.pop(); // the clock never runs backwards for a trail
  T.x = x; T.y = y; T.at = t;
  if (k > 0 && (P.length === 0 || t - P[P.length - 1].t >= K.every)) P.push({ x, y, t, k });
  while (P.length && t - P[0].t >= K.ms) P.shift();
  return P;
}
function campJuiceTrailColor(u) {
  if (u.team === 'earth') return (typeof fighters4Trail === 'function' && fighters4Trail(null, u)) || CAMPJTRAIL.wing; // (round 4: a pilot's trail is the pilot's own colour, src/fighters4.js)
  return typeof campMomentsColor === 'function' && typeof campMomentsSide === 'function' ? campMomentsColor(campMomentsSide({ team: u.team, fac: u.faction, kind: u.kind })) : 0xff6fa8;
}
function campJuiceTrailG(s) { // the trails' own Graphics, under the ships
  if (!s || !s.add || typeof s.add.graphics !== 'function') return null;
  if (!s.trailG || (s.trailG.active === false && !s.trailG.scene)) { const g = s.add.graphics(); if (!g || typeof g.lineBetween !== 'function' || g === s.juiceG || g === s.wreckG) return null; /* (a test's stand-in scene that hands every piece the same one layer has no layer for the trails: they clear their own each frame) */ if (typeof g.setDepth === 'function') g.setDepth(CAMPJTRAIL.depth); if (typeof g.setBlendMode === 'function') g.setBlendMode('ADD'); s.trailG = g; }
  return s.trailG;
}
function campJuiceTrailAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]wingtrails=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
function campJuiceTrailClear(s) { const Q = s.juice && s.juice.trail; if (!Q) return; if (Q.n) { Q.by = {}; Q.n = 0; } if (Q.drawn && s.trailG && typeof s.trailG.clear === 'function') s.trailG.clear(); Q.drawn = false; }
campJuicePart({
  id: 'wingtrails', flag: 'wingtrails',
  reset(s) { s.juice.trail = { by: {}, n: 0, drawn: false }; s.trailG = null; },
  frame(s, dt, me) {
    const Q = s.juice.trail, C = s.camp, K = CAMPJTRAIL; if (!Q || !s.sp) return; // (s.sp: the scene's ship pictures; a stand-in scene with none draws no ships, and no trails)
    if (campJuiceTrailAddrOff() || campJuiceStill() || s.mode !== 'play') { campJuiceTrailClear(s); return; }
    const ships = C.ships || [];
    for (let i = 0; i < ships.length; i++) { // each small ship's tail joins its trail
      const u = ships[i]; let T = Q.by[u.id];
      if (!campJuiceTrailShip(C, u, me)) continue;
      if (!T) { if (Q.n >= K.cap) continue; T = Q.by[u.id] = { pts: [], color: campJuiceTrailColor(u) }; Q.n++; }
      const len = typeof slookMarkLen === 'function' ? slookMarkLen(s, u) : 22, c = Math.cos(u.rot || 0), n = Math.sin(u.rot || 0);
      campJuiceTrailPush(T, u.x - c * len * K.back, u.y - n * len * K.back, C.t, campJuiceTrailK(Math.hypot(u.vx || 0, u.vy || 0)));
      T.live = C.t;
    }
    const g = campJuiceTrailG(s), z = campJuiceUnit(s); if (g && typeof g.clear === 'function') g.clear(); Q.drawn = true;
    for (const id in Q.by) {
      const T = Q.by[id], P = T.pts;
      while (P.length && C.t - P[0].t >= K.ms) P.shift(); // (a ship that is gone pushes no more: its trail runs out)
      if (!P.length) { if (T.live !== C.t) { delete Q.by[id]; Q.n--; } continue; }
      if (!g) continue;
      let x = T.live === C.t ? T.x : P[P.length - 1].x, y = T.live === C.t ? T.y : P[P.length - 1].y;
      for (let j = P.length - 1; j >= 0; j--) { // from the ship back along the way it came
        const p = P[j], A = campJuiceTrailAt(C.t - p.t, p.k);
        if (A && (p.x !== x || p.y !== y)) { g.lineStyle(K.w * z * A.w, T.color, A.a); g.lineBetween(x, y, p.x, p.y); }
        x = p.x; y = p.y;
      }
    }
  },
  idle(s) { campJuiceTrailClear(s); }
});
