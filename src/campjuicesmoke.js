// ---------- A badly hurt ship trails smoke and sparks (card space-game-night-critic2-12dec; Troy, 12 Dec 2026: "continue on with more changes like you've done so far") ----------
// Seen in the second critic walk: with his hull at a fifth, between two hits, nothing on the screen said Hale's fighter was in trouble but the small bar at the foot (the red glow at the edge is for the moment of a
// hit); a wingman or the transport about to die looked as new as at the launch, and a hostile one shot from dead looked like a fresh one.
// Now a ship under a third of its hull leaves a thin pale trail of smoke behind it, puffs that swell, drift and fade in under a second, more of them the less hull is left; under a fifth an ember flies off with some
// of them. His own fighter, the wing, the escorts and the transport, and every hostile he can see, the alien mothership too (Troy, 12 Dec 2026: "badly hurt enemies smoke too"; her kind is 'mother'); not the cruiser, a tower or a torpedo (they have their own pictures or do not burn), and none with reduced motion.
// The picture only (src/campjuice.js): a ship's hull, place, heading and speed are read; nothing is written and none of the sim's random numbers is read (a puff's small sideways drift comes from its own count).
// Nothing is kept by frame but the puffs that are up and when each ship last left one. No sound. Switch: CAMP.flags.hullsmoke (the N panel, View), ?hullsmoke=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campJuiceSmokeRate(frac, speed) PURE: ms between two puffs for a hull at `frac` of its whole (0 to 1) on a ship at `speed` px/s, or 0 for none (at `low` and over, or dead)
//   campJuiceSmokeAt(age)           PURE: a puff at an age in ms: { a (strength), k (its radius over its first) }, or null when it is over
//   campJuiceSmokeShip(C, u)        is this a ship that smokes: alive, not one of the big or still kinds, and seen
//   campJuiceSmokeJit(n)            PURE: a number from -1 to 1 for the puff's count n (the same for the same n: no random number of the sim or the page)
const CAMPJSMOKE = {
  low: 0.34,                                 // under this share of the hull a ship smokes
  every: [170, 60],                          // ms between two puffs: just under `low`, and with the hull nearly gone
  ms: 850,                                   // a puff's life
  r: 3, grow: 3,                             // its first radius in screen px, and how many times that it swells to
  a: 0.46,                                   // its strength at first (it is drawn light on the dark: a pale grey)
  back: 0.42,                                // it leaves the ship this share of its drawn length behind the middle
  carry: 0.5, side: 14,                      // it keeps this share of the ship's speed, and drifts sideways up to this many px/s
  gap: 16,                                   // a fast ship leaves one at least every this many px of the way it draws away from its smoke (so the trail is a trail at speed, not a row of dots)
  ember: 0.2, emberA: 0.9, emberMs: 420,     // under this share of the hull every other puff throws an ember: its strength and life
  color: 0x9aa5b1, hot: 0xffb060,            // the smoke's grey; the ember's orange
  not: ['carrier', 'tower', 'torpedo', 'missile', 'pod'], // these have their own pictures or do not burn (the list named 'mothership', a kind no ship has: the mothership's kind is 'mother', she always smoked, and now she does on purpose)
  cap: 72                                    // puffs up at once, all ships together (the oldest goes)
};
function campJuiceSmokeRate(frac, speed) { const K = CAMPJSMOKE, f = +frac; if (!(f > 0) || !(f < K.low)) return 0; const ms = K.every[1] + (K.every[0] - K.every[1]) * (f / K.low), away = (+speed || 0) * (1 - K.carry); return Math.round(away > 0 ? Math.min(ms, Math.max(30, 1000 * K.gap / away)) : ms); }
function campJuiceSmokeAt(age) { const K = CAMPJSMOKE; if (!(age >= 0) || age >= K.ms) return null; const q = age / K.ms; return { a: K.a * (1 - q) * (1 - q), k: 1 + (K.grow - 1) * (1 - (1 - q) * (1 - q)) }; }
function campJuiceSmokeShip(C, u) {
  if (!u || !(u.hp > 0) || !(u.maxHp > 0) || u.docked || CAMPJSMOKE.not.indexOf(u.kind) >= 0 || (C && u === C.carrier)) return false;
  return u.team === 'earth' || u.team === 'neutral' || typeof campSeen !== 'function' || !!campSeen(C, u);
}
const campJuiceSmokeJit = n => { const x = Math.sin((+n || 0) * 12.9898 + 4.1414) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
function campJuiceSmokeAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]hullsmoke=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
campJuicePart({
  id: 'hullsmoke', flag: 'hullsmoke',
  reset(s) { s.juice.smoke = { list: [], last: {}, n: 0 }; },
  frame(s, dt, me, g) {
    const Q = s.juice.smoke, C = s.camp, K = CAMPJSMOKE; if (!Q) return;
    if (campJuiceSmokeAddrOff() || campJuiceStill() || s.mode !== 'play') { Q.list.length = 0; return; }
    const z = campJuiceUnit(s);
    (C.ships || []).forEach(u => { // a new puff for each ship whose time has come
      if (!campJuiceSmokeShip(C, u)) return;
      if (typeof wearHullOwns === 'function' && wearHullOwns(s, u)) return; /* your ship wears the damage (src/wearhull.js; switch: wearhull): his fighter's smoke is that piece's one trail */
      const frac = u.hp / u.maxHp, every = campJuiceSmokeRate(frac, Math.hypot(u.vx || 0, u.vy || 0)); if (!every) return;
      const was = Q.last[u.id]; if (was !== undefined && C.t - was >= 0 && C.t - was < every) return;
      Q.last[u.id] = C.t; Q.n++;
      const len = typeof slookMarkLen === 'function' ? slookMarkLen(s, u) : 22, j = campJuiceSmokeJit(Q.n), c = Math.cos(u.rot || 0), n = Math.sin(u.rot || 0);
      if (Q.list.length >= K.cap) Q.list.shift();
      Q.list.push({ x: u.x - c * len * K.back, y: u.y - n * len * K.back, vx: (u.vx || 0) * K.carry - n * j * K.side, vy: (u.vy || 0) * K.carry + c * j * K.side, t0: C.t, hot: frac < K.ember && Q.n % 2 === 0, j });
    });
    for (let i = Q.list.length - 1; i >= 0; i--) {
      const p = Q.list[i], age = C.t - p.t0, A = campJuiceSmokeAt(age);
      if (!A) { Q.list.splice(i, 1); continue; }
      if (!g) continue;
      const q = age / 1000, x = p.x + p.vx * q, y = p.y + p.vy * q;
      g.fillStyle(K.color, A.a); g.fillCircle(x, y, K.r * A.k * z);
      if (p.hot && age < K.emberMs) { const e = age / K.emberMs, d = 26 * e * z; g.fillStyle(K.hot, K.emberA * (1 - e)); g.fillCircle(x + Math.cos(p.j * 9) * d, y + Math.sin(p.j * 9) * d, 1.6 * z); }
    }
  },
  idle(s) { const Q = s.juice && s.juice.smoke; if (Q) Q.list.length = 0; }
});
