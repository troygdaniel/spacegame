// ---------- A hostile is about to fire at you: a glint at its nose (card space-game-night-feel-12dec; the night feel pass, piece 3) ----------
// Before: only a tower told its shot (the closing ring, src/campaignscene.js towerTell). A hostile fighter's shot simply appeared, so being hit felt like chance and there was nothing to answer.
// Now a hostile whose nose is on the fighter he flies, in reach, shows a small pink glint at its nose that swells for the last CAMPJTELL.lead ms before its gun is ready again (the sim's own u.nextShot), with a white
// core just before the shot; and one whose gun is ready but whose nose is still swinging onto him glows as the nose comes round. So a shot is seen coming and a jink or a slide (A, D) can answer it.
// The picture only (src/campjuice.js): the gun's clock, the nose and the places are read; no delay is added to any shot and nothing is written. Towers keep their own ring; the big ships (the mothership, a rival)
// are left out: their fire is not one gun at the nose. Only for the fighter he flies. Switch: CAMP.flags.foetell (the N panel, Systems), ?juice=0.
//   campJuiceTellOf(C, u, me)   the pure rule: how strongly the hostile u tells its next shot at the flown fighter me, 0 (nothing) to 1 (now)
const CAMPJTELL = {
  lead: 300,                                 // ms before the gun is ready that the glint starts to swell
  reach: 760, far: 1.25,                     // px: farther off than this no shot is coming his way; a kind with a range of its own in its table (u.def.range) uses that times `far`
  on: 0.14, near: 0.12, cone: 0.35,          // rad: a kind with no aim of its own (u.def.aim) fires within `on` of its nose; a cooling gun tells while he is within that and `near`; a ready gun glows over `cone` more as it swings on
  swing: 0.6,                                // the most a swinging nose shows (the cooldown's tell is the stronger one)
  r: [2, 6.5], a: [0.25, 0.9], core: 0.7,    // the glint: screen px and alpha from weakest to strongest; from this strength a white core
  color: 0xff6fa8, skip: { tower: 1, mother: 1, carrier: 1, rival: 1 }, cap: 10
};
function campJuiceTellOf(C, u, me) {
  const K = CAMPJTELL; if (!C || !u || !me || u.team !== 'alien' || !(u.hp > 0) || !(me.hp > 0) || K.skip[u.kind] || typeof u.nextShot !== 'number' || !isFinite(u.nextShot) || typeof u.rot !== 'number') return 0;
  if (C.ceasefire) return 0; // fire is held on all sides (the story's hail): no shot is coming
  const dx = me.x - u.x, dy = me.y - u.y, d = Math.hypot(dx, dy), reach = u.def && u.def.range > 0 ? u.def.range * K.far : K.reach; if (!(d < reach) || !(d > 0)) return 0; // (its own gun's range and a little, when its kind's table says one)
  const on = u.def && u.def.aim > 0 ? u.def.aim : K.on, cone = on + K.cone; // how far off its nose its kind still fires (a raider shoots from 0.4 rad off), and the swing's cone outside that
  let off = Math.atan2(dy, dx) - u.rot; off = Math.abs(Math.atan2(Math.sin(off), Math.cos(off))); if (off >= cone) return 0;
  const wait = u.nextShot - C.t;
  if (wait > 0) return off < on + K.near && wait <= K.lead ? 1 - wait / K.lead : 0; // the gun is cooling: the last `lead` ms swell, while the nose is on him or nearly
  return off <= on ? 1 : K.swing * (1 - (off - on) / K.cone); // the gun is ready: the nose is coming round
}
campJuicePart({
  id: 'foetell', flag: 'foetell',
  frame(s, dt, me, g) {
    if (!me || !g || s.mode !== 'play' || s.camp.result) return;
    const C = s.camp, K = CAMPJTELL, z = campJuiceUnit(s); let n = 0;
    for (let i = 0; i < C.ships.length && n < K.cap; i++) {
      const u = C.ships[i], k = campJuiceTellOf(C, u, me); if (!(k > 0.05)) continue; n++;
      const x = u.x + Math.cos(u.rot) * ((u.r || 8) + 2), y = u.y + Math.sin(u.rot) * ((u.r || 8) + 2), r = (K.r[0] + (K.r[1] - K.r[0]) * k) * z;
      g.fillStyle(K.color, K.a[0] + (K.a[1] - K.a[0]) * k).fillCircle(x, y, r);
      if (k >= K.core) g.fillStyle(0xffffff, (k - K.core) / (1 - K.core) * 0.9).fillCircle(x, y, r * 0.4);
    }
  }
});
