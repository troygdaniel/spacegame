// ---------- Your own fighter smokes when it is hurt, so it is plain that it is time to go home (Troy, 20 Dec 2026: "show smoke coming from me.. so its obvious") ----------
// Before: a ship smoked only under a third of its hull (src/campjuicesmoke.js), every ship alike; nothing said that HIS fighter, at half its hull, now fires slower (src/camphurt.js).
// Now the fighter he flies trails a THIN grey smoke under CAMP.hurt.low (60 percent) of its hull, and under CAMP.hurt.bad (30 percent) a THICK dark smoke with sparks (the old trail of a badly hurt ship is still
// drawn under it). Only his own fighter; nobody else's picture changes. None with reduced motion.
// The picture only (src/campjuice.js): his hull, place, heading and speed are read; nothing is written and none of the sim's random numbers is read (a puff's sideways drift and a spark's way come from the
// puff's own count, campJuiceHurtJit). No sound. Switch: CAMP.flags.hurtguns with the gun's rule (?hurtguns=0), and ?juice=0 with the rest of the feel pieces.
//   campJuiceHurtLevel(C, me)     0 none, 1 thin, 2 thick (src/camphurt.js campHurtStage)
//   campJuiceHurtEvery(level)     PURE: ms between two puffs at that level (0: none)
//   campJuiceHurtAt(age, level)   PURE: a puff at an age in ms: { a (strength), r (radius, screen px) }, or null when it is over
//   campJuiceHurtJit(n)           PURE: a number from -1 to 1 for the count n (the same for the same n)
const CAMPJHURT = {
  thin: { every: 150, ms: 900, r: [2.2, 6], a: 0.3, color: 0xa9b4c0 },   // under `low`: a small pale puff every 150 ms
  thick: { every: 55, ms: 1200, r: [3.6, 12], a: 0.55, color: 0x6f7782 }, // under `bad`: a big darker puff every 55 ms
  spark: { one: 3, ms: 380, far: 34, r: 1.7, a: 0.95, color: 0xffb060 },  // under `bad` one puff in `one` throws a spark that flies `far` screen px
  back: 0.45, carry: 0.45, side: 16,                                      // where it leaves the hull (a share of its length behind the middle), the share of his speed it keeps, its sideways drift (px/s)
  cap: 60                                                                 // puffs up at once (the oldest goes)
};
const campJuiceHurtLevel = (C, me) => (me && typeof campHurtStage === 'function' ? campHurtStage(C, me) : 0);
const campJuiceHurtEvery = level => (level >= 2 ? CAMPJHURT.thick.every : level === 1 ? CAMPJHURT.thin.every : 0);
function campJuiceHurtAt(age, level) { const K = level >= 2 ? CAMPJHURT.thick : CAMPJHURT.thin; if (!(age >= 0) || age >= K.ms) return null; const q = age / K.ms; return { a: K.a * (1 - q) * (1 - q), r: K.r[0] + (K.r[1] - K.r[0]) * (1 - (1 - q) * (1 - q)) }; }
const campJuiceHurtJit = n => { const x = Math.sin((+n || 0) * 78.233 + 1.7171) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
campJuicePart({
  id: 'hurtsmoke', flag: 'hurtguns',
  reset(s) { s.juice.hurt = { list: [], last: -1e9, n: 0, level: 0 }; },
  frame(s, dt, me, g) {
    const Q = s.juice.hurt, C = s.camp, K = CAMPJHURT; if (!Q) return;
    if (campJuiceStill() || s.mode !== 'play') { Q.list.length = 0; Q.level = 0; return; }
    if (typeof wearHullOwns === 'function' && wearHullOwns(s, me)) { Q.list.length = 0; Q.level = campJuiceHurtLevel(C, me); return; } /* your ship wears the damage (src/wearhull.js; switch: wearhull): his fighter's smoke is that piece's one trail */
    const level = campJuiceHurtLevel(C, me), every = campJuiceHurtEvery(level), z = campJuiceUnit(s); Q.level = level;
    if (every && (C.t - Q.last >= every || C.t < Q.last)) { // a new puff
      Q.last = C.t; Q.n++;
      const len = typeof slookMarkLen === 'function' ? slookMarkLen(s, me) : 22, j = campJuiceHurtJit(Q.n), c = Math.cos(me.rot || 0), n = Math.sin(me.rot || 0);
      if (Q.list.length >= K.cap) Q.list.shift();
      Q.list.push({ x: me.x - c * len * K.back, y: me.y - n * len * K.back, vx: (me.vx || 0) * K.carry - n * j * K.side, vy: (me.vy || 0) * K.carry + c * j * K.side, t0: C.t, level, spark: level >= 2 && Q.n % K.spark.one === 0, j });
    }
    for (let i = Q.list.length - 1; i >= 0; i--) {
      const p = Q.list[i], age = C.t - p.t0, A = campJuiceHurtAt(age, p.level);
      if (!A) { Q.list.splice(i, 1); continue; }
      if (!g) continue;
      const q = age / 1000, x = p.x + p.vx * q, y = p.y + p.vy * q, P = p.level >= 2 ? K.thick : K.thin;
      g.fillStyle(P.color, A.a); g.fillCircle(x, y, A.r * z);
      if (p.spark && age < K.spark.ms) { const e = age / K.spark.ms, d = K.spark.far * e * z, w = p.j * Math.PI; g.fillStyle(K.spark.color, K.spark.a * (1 - e)); g.fillCircle(x + Math.cos(w) * d, y + Math.sin(w) * d, K.spark.r * z); }
    }
  },
  idle(s) { const Q = s.juice && s.juice.hurt; if (Q) { Q.list.length = 0; Q.level = 0; } }
});
