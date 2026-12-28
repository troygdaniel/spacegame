// ---------- A ship that dies leaves wreckage: pieces that tumble away along the shot that killed it, glow, cool and fade (card space-game-night-round4-12dec; Troy, 12 Dec 2026: "continue on with more changes like you've done so far") ----------
// Before: a dead ship was a white frame, six shards and a ring, all gone in 0.6 s (src/campmoments.js): a flash, and then empty space where a ship had been.
// Now each ship that dies also leaves a few pieces of hull that are thrown along the way the last shot was going (away from the side it came from), turn as they go, slow down, glow hot for the first half second and fade
// in about two seconds; a big ship (the cruiser, the mothership) leaves more and larger pieces for longer. Every ship that dies, whoever shot it; not a torpedo shot down.
// The picture only (src/campjuice.js): the sim's 'hit' event is read (id, a: the way the shot came from) and its 'boom' event (where, what, whose side); nothing is written, no random number of the sim is used (the
// pieces are placed from the dead ship's own id), and the battle's clock is what moves them, so a paused battle holds them still. With reduced motion, none. Nothing is kept by frame: a wreck is a record made by the event.
// Switch: CAMP.flags.wreckage (the N panel, View), ?wreckage=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campJuiceWreckSeed(id)                PURE: a number from a ship's id (the same ship always breaks the same way)
//   campJuiceWreckRand(seed, i, k)        PURE: 0 to 1, the k-th number of the i-th piece
//   campJuiceWreckPiece(w, i, age, out)   PURE: the i-th piece of the wreck w at an age in ms: { x, y, rot, size, a (its strength), hot (0 to 1: the glow), ang (the way it goes), v (its speed now over its first speed) } in world px, or null when it is over
//   campJuiceWreckMake(e, a, r, t)        PURE: the record of a wreck from a boom event, the way the killing shot came from (or undefined), the ship's radius and the battle's clock
const CAMPJWRECK = {
  n: 5, big: 10,                             // pieces of a small ship; of the cruiser or the mothership
  cap: 8,                                    // wrecks at once (the oldest goes)
  life: [1700, 2800], bigLife: 1.6,          // ms a piece lasts (each its own, between the two); a big ship's last this many times longer
  speed: [45, 150],                         // world px/s a piece leaves at
  drag: 900,                                 // ms: the pieces slow down (their speed falls to a third in this time)
  spread: 1.0,                               // rad each side of the shot's way that the pieces are thrown in; with no shot known they go all round
  wide: 0.3,                                 // the share of the pieces that go anywhere at all (a wreck is not a neat cone)
  spin: [1.5, 7],                            // rad/s a piece turns at
  size: [0.6, 1.3], min: 6,                  // a piece's length as a share of the dead ship's radius; never under this many screen px
  fade: 0.55,                                // the share of its life after which a piece fades
  hot: 520, hotColor: 0xffffff, glow: 0xcfe6ff, // ms a piece glows; the white core and the pale light round it (ADD)
  body: 0xa9b4c2, bodyA: 0.95, edgeA: 0.75,  // the hull's grey, and how strong the piece and its edge (the dead ship's own colour) are
  trail: { len: 16, w: 1.2, a: 0.28 },       // a thin pale line behind each piece along its way, screen px, gone as the piece slows
  depth: 6.9                                 // over the ships, under the kill's shards (7.4)
};
function campJuiceWreckSeed(id) { const s = String(id == null ? '' : id); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % 100000; }
function campJuiceWreckRand(seed, i, k) { const x = Math.sin((seed + 1) * 12.9898 + (i + 1) * 78.233 + (k + 1) * 37.719) * 43758.5453; return x - Math.floor(x); }
function campJuiceWreckMake(e, a, r, t) {
  const K = CAMPJWRECK; if (!e || typeof e.x !== 'number' || typeof e.y !== 'number') return null;
  const dir = typeof a === 'number' && isFinite(a) ? a + Math.PI : null; // the shot came from a: the pieces go the other way
  return { x: e.x, y: e.y, dir, r: r > 0 ? r : (e.big ? 30 : 9), n: e.big ? K.big : K.n, k: e.big ? K.bigLife : 1, seed: campJuiceWreckSeed(e.id), t0: t, color: 0 };
}
function campJuiceWreckPiece(w, i, age, out) {
  const K = CAMPJWRECK, R = campJuiceWreckRand; if (!w || !(age >= 0)) return null;
  const life = (K.life[0] + (K.life[1] - K.life[0]) * R(w.seed, i, 0)) * w.k; if (age >= life) return null;
  const any = w.dir === null || R(w.seed, i, 1) < K.wide, ang = any ? R(w.seed, i, 2) * Math.PI * 2 : w.dir + (R(w.seed, i, 2) * 2 - 1) * K.spread;
  const v = K.speed[0] + (K.speed[1] - K.speed[0]) * R(w.seed, i, 3), tau = K.drag / Math.log(3), d = v * (1 - Math.exp(-age / tau)) * tau / 1000; // (the distance of a speed that falls to a third each `drag` ms)
  const start = w.r * 0.5 * R(w.seed, i, 4), q = age / life, o = out || {};
  o.x = w.x + Math.cos(ang) * (start + d); o.y = w.y + Math.sin(ang) * (start + d);
  o.rot = R(w.seed, i, 5) * 6.283 + (R(w.seed, i, 6) < 0.5 ? -1 : 1) * (K.spin[0] + (K.spin[1] - K.spin[0]) * R(w.seed, i, 7)) * age / 1000;
  o.size = w.r * (K.size[0] + (K.size[1] - K.size[0]) * R(w.seed, i, 8));
  o.a = q < K.fade ? 1 : Math.max(0, 1 - (q - K.fade) / (1 - K.fade));
  o.hot = age < K.hot * w.k ? 1 - age / (K.hot * w.k) : 0; o.ang = ang; o.v = Math.exp(-age / tau);
  return o;
}
const CAMPJWRECK_O = { x: 0, y: 0, rot: 0, size: 0, a: 0, hot: 0, ang: 0, v: 0 };
function campJuiceWreckAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]wreckage=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
function campJuiceWreckG(s) { // the pieces' own Graphics (the plain blend: a piece of hull is not light); the glow goes on the feel pieces' shared one
  if (!s || !s.add || typeof s.add.graphics !== 'function') return null;
  if (!s.wreckG || (s.wreckG.active === false && !s.wreckG.scene)) { const g = s.add.graphics(); if (!g || typeof g.fillTriangle !== 'function') return null; if (typeof g.setDepth === 'function') g.setDepth(CAMPJWRECK.depth); s.wreckG = g; } // (a stand-in scene of a test may have no such layer: no pieces are drawn there)
  return s.wreckG;
}
campJuicePart({
  id: 'wreckage', flag: 'wreckage',
  reset(s) { s.juice.wreck = { list: [], last: { id: '', a: 0, t: -1e9 }, drawn: false }; s.wreckG = null; },
  event(s, e) {
    const Q = s.juice.wreck, C = s.camp, K = CAMPJWRECK; if (!Q) return;
    if (e.type === 'hit') { Q.last.id = e.id; Q.last.a = e.a; Q.last.t = C.t; return; } // the last hit: the boom that follows it in the same step is that ship's
    if (e.type !== 'boom' || e.kind === 'torpedo' || campJuiceStill() || campJuiceWreckAddrOff()) return;
    const L = Q.last, w = campJuiceWreckMake(e, L.id === e.id && L.t === C.t ? L.a : undefined, typeof CAMP === 'object' && CAMP.size && CAMP.size[e.kind] ? CAMP.size[e.kind].len / 2 : 0, C.t); if (!w) return;
    w.color = typeof campMomentsColor === 'function' && typeof campMomentsSide === 'function' ? campMomentsColor(campMomentsSide(e)) : 0x9fb3c8;
    if (typeof wreckPlatesOwn === 'function' && wreckPlatesOwn(s, e)) return; /* plates in the raiders' paint (src/wreckplates.js; switches: stagedkill, wreckstays): an enemy fighter's wreckage is those plates, so no wreck is made here (no grey pieces, no cut picture) */
    if (typeof campPunchWreck === 'function') campPunchWreck(s, e, w); // SHOOTING AND KILLING HAVE WEIGHT (src/camppunchdraw.js, CAMP.flags.punch): a hostile that breaks before it goes up throws its wreckage at the blast, 6 to 12 pieces by its kind (w.late: its clock is the look's, w.t0 the blast)
    if (typeof paintWreckTake === 'function') paintWreckTake(s, e, w); /* wreckage in the ship's own paint (src/paintwreck.js; switch: paintwreck): the dead ship's picture is cut into this wreck's pieces */
    if (Q.list.length >= K.cap) Q.list.shift();
    Q.list.push(w);
  },
  frame(s, dt, me, g) {
    const Q = s.juice.wreck, C = s.camp, K = CAMPJWRECK; if (!Q) return;
    if (!Q.list.length) { if (Q.drawn && s.wreckG && typeof s.wreckG.clear === 'function') { s.wreckG.clear(); Q.drawn = false; } return; }
    const wg = campJuiceWreckG(s), z = campJuiceUnit(s), o = CAMPJWRECK_O; if (wg && typeof wg.clear === 'function') wg.clear(); Q.drawn = true;
    for (let j = Q.list.length - 1; j >= 0; j--) {
      const w = Q.list[j], age = (w.late === true && typeof campPunchClock === 'function' ? campPunchClock(s) : C.t) - w.t0; let live = 0;
      if (typeof paintWreckOwns === 'function' && paintWreckOwns(s, w, age)) continue; /* its pieces are the ship's own picture, drawn by src/paintwreck.js: no grey triangles */
      for (let i = 0; i < w.n; i++) {
        const p = campJuiceWreckPiece(w, i, age, o); if (!p) continue; live++;
        if (!wg) continue;
        const L = Math.max(p.size, K.min * z) / 2, c = Math.cos(p.rot), n = Math.sin(p.rot), sk = 0.45 + 0.4 * campJuiceWreckRand(w.seed, i, 9); // a shard: a long corner, and two short ones off its middle
        const x1 = p.x + c * L, y1 = p.y + n * L, x2 = p.x - c * L * 0.8 - n * L * sk, y2 = p.y - n * L * 0.8 + c * L * sk, x3 = p.x - c * L * 0.6 + n * L * sk * 0.7, y3 = p.y - n * L * 0.6 - c * L * sk * 0.7;
        wg.fillStyle(K.body, K.bodyA * p.a); wg.fillTriangle(x1, y1, x2, y2, x3, y3);
        wg.lineStyle(1 * z, w.color, K.edgeA * p.a); wg.lineBetween(x1, y1, x2, y2); wg.lineBetween(x1, y1, x3, y3);
        if (g && p.v > 0.15) { const T = K.trail, tl = T.len * z * p.v; g.lineStyle(T.w * z, K.glow, T.a * p.a * p.v); g.lineBetween(p.x, p.y, p.x - Math.cos(p.ang) * tl, p.y - Math.sin(p.ang) * tl); }
        if (g && p.hot > 0) { g.fillStyle(K.glow, 0.5 * p.hot); g.fillCircle(p.x, p.y, L * 1.5); g.fillStyle(K.hotColor, 0.9 * p.hot); g.fillCircle(p.x, p.y, L * 0.55); } // it glows while it is hot
      }
      if (!live && !(age < 0)) Q.list.splice(j, 1); // (age under 0: a wreck that waits for its blast, src/camppunchdraw.js)
    }
  },
  idle(s) { const Q = s.juice && s.juice.wreck; if (Q && (Q.list.length || Q.drawn)) { Q.list.length = 0; if (s.wreckG && typeof s.wreckG.clear === 'function') s.wreckG.clear(); Q.drawn = false; } }
});
