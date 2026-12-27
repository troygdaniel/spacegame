// ---------- Your gun flashes at the nose: a small bright star for each shot you fire (Troy, 19 Dec 2026, before a nap: "improve mission one to make it more enjoyable to play, to shoot ... whatever micro user delights") ----------
// Before: a shot of the fighter he flies simply appeared a little ahead of the ship with its pew; the cruiser's turrets flash at the muzzle (src/campaignscene.js), his own gun, the one fired every second of a
// fight, did not.
// Now each of HIS shots lights a small star at the nose of his fighter for CAMPJMUZZLE.ms: a bright dot and four short rays, turned an eighth of a turn every other shot so a held trigger flickers and does
// not sit still. Nobody else's gun has it; a shot of the weapon ladder's higher tiers keeps its own picture. With reduced motion the star is drawn once at half strength and does not turn.
// The picture only (src/campjuice.js): the sim's 'wingshot' event is read (id: who fired), nothing is written and no random number is drawn.
// Size: CAMP.touch.muzzle times the numbers below (2 since night change 20, 19 Dec 2026: src/campjuice.js campJuiceTouch).
// Switch: CAMP.flags.muzzle (ON; set here, so the sim's table is not touched), ?muzzle=0 in the address, and ?juice=0 with the rest of the feel pieces.
//   campJuiceMuzzleAt(age)        PURE: the star at an age in ms: { a (strength), r (the dot, screen px), ray (the rays' length, screen px) }, or null when it is over
//   campJuiceMuzzleTurn(n)        PURE: the star's turn for his n-th shot (radians): 0, an eighth of a turn, 0 ...
const CAMPJMUZZLE = {
  ms: 70,                                    // the star's life: about two frames of the battle
  dot: [3.2, 1.2], ray: [9, 4], w: 1.6,      // the dot's radius and the rays' length, from and to (screen px); the rays' width
  ahead: 3,                                  // screen px ahead of the hull's nose
  dim: 0.55,                                 // times its strength (Troy 20 Dec: distracting; 1 was the full star)
  color: 0xeafff6, glow: 0x7df0c0            // the hot middle, and the mint of his own marks round it
};
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.muzzle === undefined) CAMP.flags.muzzle = true;
function campJuiceMuzzleAt(age) {
  const K = CAMPJMUZZLE; if (!(age >= 0) || age >= K.ms) return null;
  const q = age / K.ms;
  return { a: 1 - q * q, r: K.dot[0] + (K.dot[1] - K.dot[0]) * q, ray: K.ray[0] + (K.ray[1] - K.ray[0]) * q };
}
const campJuiceMuzzleTurn = n => ((n | 0) % 2 ? Math.PI / 4 : 0);
function campJuiceMuzzleAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]muzzle=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
campJuicePart({
  id: 'muzzle', flag: 'muzzle',
  reset(s) { s.juice.muzzle = { t0: -1e9, n: 0, drawn: 0 }; },
  event(s, e, me) {
    const Q = s.juice.muzzle; if (!Q || e.type !== 'wingshot' || !me || e.id !== me.id || e.tier > 1 || campJuiceMuzzleAddrOff()) return;
    Q.t0 = s.camp.t; Q.n++;
  },
  frame(s, dt, me, g) {
    const Q = s.juice.muzzle, C = s.camp, K = CAMPJMUZZLE; if (!Q) return; Q.drawn = 0;
    const A = campJuiceMuzzleAt(C.t - Q.t0); if (!A || !me || !(me.hp > 0) || !g) return;
    if (typeof cineFxOn === 'function' && cineFxOn(s)) return; /* the cinematic look lights the gun itself */
    const z = campJuiceUnit(s) * campJuiceTouch('muzzle'), still = campJuiceStill(), k = (still ? 0.5 : 1) * (K.dim > 0 ? K.dim : 1), rot = me.rot || 0, d = (me.r || 8) + K.ahead * z, x = me.x + Math.cos(rot) * d, y = me.y + Math.sin(rot) * d;
    const turn = rot + (still ? 0 : campJuiceMuzzleTurn(Q.n));
    g.fillStyle(K.glow, 0.35 * A.a * k); g.fillCircle(x, y, A.r * 2 * z);
    g.fillStyle(K.color, 0.95 * A.a * k); g.fillCircle(x, y, A.r * z);
    g.lineStyle(K.w * z, K.color, 0.8 * A.a * k);
    for (let i = 0; i < 4; i++) { const a = turn + i * Math.PI / 2, c = Math.cos(a), sn = Math.sin(a), len = (i === 0 ? 1.5 : 1) * A.ray * z; g.lineBetween(x + c * A.r * z, y + sn * A.r * z, x + c * (A.r * z + len), y + sn * (A.r * z + len)); } // (the ray along the nose is the longest: the flash points where the shot goes)
    Q.drawn = 1;
  }
});
