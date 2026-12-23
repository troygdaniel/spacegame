// ---------- A fighter's shield shows the hit it takes: a pale arc on the side that was hit, and a ring that breaks when it goes down (card space-game-night-round4-12dec; Troy, 12 Dec 2026: "continue on with more changes like you've done so far") ----------
// Before: a hit on the fighter he flies looked and sounded the same whether its small shield took it or it went through to the hull (the white frame, the sparks, the shake); only the bars at the foot told them apart,
// and a hit his shield took whole made no sound at all. The cruiser's shield has had its arc since the world look (src/campshieldhit.js); the fighters had none.
// Now a hit that a fighter's shield takes whole (the wing's small shields, src/campfshield.js; a rival's, src/camprival.js) draws a short arc on the side it came from, with a faint ring round the ship for a moment: the
// player's pale blue for his wing, the hostile pink for a rival. When a hit takes the last of a wing fighter's shield and goes on into the hull, a ring of dashes flies off it: the shield is down. For the fighter he flies
// a hit the shield took whole also sounds as the cruiser's shield does (the same sound, 'shieldHit', at its own level, no more often than the scene's rule for it): a zap is the shield, the clank is the hull.
// The picture and that one sound only (src/campjuice.js): the sim's 'hit' event is read (hull: did it get through; a: the way it came from) and the ship's own shield number; nothing is written. Nothing is kept by frame:
// a record is made by the event. Switch: CAMP.flags.shieldflash (the N panel, View), ?shieldflash=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campJuiceShieldAt(age)               PURE: the arc at an age in ms: { a (the arc's strength), ring (the faint ring's) }, or null when it is over
//   campJuiceShieldBreakAt(age)          PURE: the breaking ring at an age in ms: { a, k (its radius over the shield's) }, or null when it is over
//   campJuiceShieldKind(C, u, e, M)      PURE but for M: what this hit on the ship u shows: 'arc' (the shield took it whole), 'break' (it took the last of the shield and went on), or ''; M is the piece's note of each ship's shield after its last hit
const CAMPJSHLD = {
  ms: 260,                                   // the arc stays this long, fading (the cruiser's is 260)
  half: 0.85,                                // rad each side of the hit
  k: 0.8, min: 15,                           // the arc's radius over the ship's drawn length; never under this many screen px
  w: 2.2, a: 0.95,                           // the arc's width in screen px and its strength
  ring: { ms: 120, a: 0.3, w: 1.2 },         // the faint whole ring: ms and strength
  dot: 2.4,                                  // the white point where the hit came in, screen px
  brk: { ms: 420, segs: 8, span: 0.22, grow: 1.9, w: 2, a: 0.9 }, // the shield going down: dashes (each `span` rad long) that fly from the shield's radius to `grow` times it
  color: 0x6fd6ff, foe: 0xff6fa8,            // the player's pale blue (the cruiser's arc); the hostile pink for a rival's shield
  cap: 8, segs: 10
};
function campJuiceShieldAt(age) { const K = CAMPJSHLD; if (!(age >= 0) || age >= K.ms) return null; return { a: K.a * (1 - age / K.ms), ring: age < K.ring.ms ? K.ring.a * (1 - age / K.ring.ms) : 0 }; }
function campJuiceShieldBreakAt(age) { const B = CAMPJSHLD.brk; if (!(age >= 0) || age >= B.ms) return null; const q = age / B.ms; return { a: B.a * (1 - q), k: 1 + (B.grow - 1) * (1 - Math.pow(1 - q, 2)) }; }
function campJuiceShieldKind(C, u, e, M) {
  if (!C || !u || !e || !(u.hp > 0) || typeof e.a !== 'number' || !isFinite(e.a)) return '';
  const wing = typeof campFShieldOn === 'function' && campFShieldOn(C, u);
  if (!wing) return u.rival && !e.hull ? 'arc' : ''; // a rival's shield took it whole (with it down every hit goes through)
  const was = M && M[u.id], left = u.fsh === undefined ? 1 : u.fsh, delay = typeof campFShieldDelay === 'function' ? campFShieldDelay() * 1000 : typeof CAMP === 'object' && CAMP.fshield ? CAMP.fshield.delay * 1000 : 0;
  const had = !was || was.left > 0 || C.t - was.t >= delay; // it had some shield before this hit: none was seen yet, the last hit left some, or it has had the time to fill again
  if (M) M[u.id] = { left, t: C.t };
  return !e.hull ? 'arc' : (left <= 0 && had ? 'break' : '');
}
function campJuiceShieldAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]shieldflash=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
campJuicePart({
  id: 'shieldflash', flag: 'shieldflash',
  reset(s) { s.juice.shield = { list: [], seen: {} }; },
  event(s, e, me) {
    const Q = s.juice.shield, C = s.camp, K = CAMPJSHLD; if (!Q || e.type !== 'hit' || campJuiceShieldAddrOff()) return;
    const u = C.by && C.by[e.id], kind = campJuiceShieldKind(C, u, e, Q.seen); if (!kind) return;
    if (!(typeof campBubbleOwns === 'function' && campBubbleOwns(C, me, e.id))) { // (his own fighter's shield is a bubble he can see, src/campbubbledraw.js, CAMP.flags.bubble: that file draws it; the sound below stays)
      if (Q.list.length >= K.cap) Q.list.shift();
      Q.list.push({ id: e.id, a: e.a, t0: C.t, brk: kind === 'break', foe: u.team === 'alien' });
    }
    if (kind === 'arc' && me && e.id === me.id && typeof s.battleSound === 'function') s.battleSound('shield', 'shieldHit'); // the cruiser's own shield sound, by the scene's own rule for how often
  },
  frame(s, dt, me, g) {
    const Q = s.juice.shield, C = s.camp, K = CAMPJSHLD; if (!Q || !Q.list.length) return;
    const z = campJuiceUnit(s), still = campJuiceStill();
    for (let i = Q.list.length - 1; i >= 0; i--) {
      const m = Q.list[i], u = C.by && C.by[m.id], age = C.t - m.t0, A = m.brk ? campJuiceShieldBreakAt(age) : campJuiceShieldAt(age);
      if (!A || !u || !(u.hp > 0)) { Q.list.splice(i, 1); continue; }
      if (!g) continue;
      const len = typeof slookMarkLen === 'function' ? slookMarkLen(s, u) : (typeof CAMP === 'object' && CAMP.size && CAMP.size[u.kind] ? CAMP.size[u.kind].len : 22), R = Math.max(len * K.k, K.min * z), col = m.foe ? K.foe : K.color;
      if (m.brk) { // the shield is down: its ring flies apart
        if (still) continue;
        const B = K.brk, r = R * A.k; g.lineStyle(B.w * z, col, A.a);
        for (let k = 0; k < B.segs; k++) { const a0 = m.a + (k + 0.5) * Math.PI * 2 / B.segs; g.lineBetween(u.x + Math.cos(a0 - B.span) * r, u.y + Math.sin(a0 - B.span) * r, u.x + Math.cos(a0 + B.span) * r, u.y + Math.sin(a0 + B.span) * r); }
        continue;
      }
      g.lineStyle(K.w * z, col, A.a);
      for (let k = 0; k < K.segs; k++) { const a0 = m.a - K.half + 2 * K.half * k / K.segs, a1 = m.a - K.half + 2 * K.half * (k + 1) / K.segs; g.lineBetween(u.x + Math.cos(a0) * R, u.y + Math.sin(a0) * R, u.x + Math.cos(a1) * R, u.y + Math.sin(a1) * R); }
      if (A.ring > 0 && typeof g.strokeCircle === 'function') { g.lineStyle(K.ring.w * z, col, A.ring); g.strokeCircle(u.x, u.y, R); }
      g.fillStyle(0xffffff, Math.min(1, A.a * 1.1)); g.fillCircle(u.x + Math.cos(m.a) * R, u.y + Math.sin(m.a) * R, K.dot * z);
    }
  },
  idle(s) { const Q = s.juice && s.juice.shield; if (Q && Q.list.length) Q.list.length = 0; }
});
