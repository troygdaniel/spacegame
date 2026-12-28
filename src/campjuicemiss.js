// ---------- A shot that just misses you is heard and seen: the near miss (card space-game-night-feel-12dec; the night feel pass, piece 4) ----------
// Before: a hostile shot either hit the fighter he flies (the shake, the blink, the clank) or was nothing at all; a shot that tore past a wing's width away said nothing, so a good jink was not rewarded and a
// crossfire did not feel dangerous.
// Now a hostile shot that was coming at him and passes within CAMPJMISS.near px of his hit circle without hitting makes a short falling whoosh (at most one in CAMPJMISS.gap ms) and leaves a thin pale streak along its path
// beside him for CAMPJMISS.streak.ms. Only for the fighter he flies.
// The picture and the sound only (src/campjuice.js): the shots' places are read each frame, nothing is written (a shot already counted is remembered in a WeakSet of this scene, not on the shot).
//   campJuiceMissPass(b, me)    the pure rule for one hostile shot b and the flown fighter me: 'coming' (still closing), 'miss' (it has just passed him, outside his hit circle and within `near` of it), or 'gone'
const CAMPJMISS = {
  near: 26,                                  // px outside his hit circle: a shot whose line passes within this of it (and did not hit) is a near miss
  past: 70,                                  // px: it counts only just after it passed (not a shot seen again far behind him)
  gap: 200,                                  // ms: at most one whoosh in this time
  dur: 0.14, vol: 0.05, band: [2600, 520],   // the whoosh: s, its level before the effects volume, the noise band falling from and to (Hz)
  streak: { ms: 170, len: 30, w: 1.5, a: 0.75, color: 0xffd0e2, cap: 6 } // the streak: ms, screen px long, wide, its alpha at the start, a pale pink (hostile fire is pink), at most `cap` at once
};
function campJuiceMissPass(b, me) {
  if (!b || !me || b.dead || b.team !== 'alien') return 'gone';
  const K = CAMPJMISS, rx = b.x - me.x, ry = b.y - me.y, vx = b.vx - (me.vx || 0), vy = b.vy - (me.vy || 0), sp = Math.hypot(vx, vy); if (!(sp > 0)) return 'gone';
  const along = (rx * vx + ry * vy) / sp; if (along < 0) return 'coming'; // it still closes on him
  const off = Math.abs(rx * vy - ry * vx) / sp; // how far from him its line passed
  const edge = (me.r || 0) + 2; // his hit circle, as the sim's shots test it (src/campaign.js campBullets)
  return off > edge && off <= edge + K.near && along <= K.past ? 'miss' : 'gone';
}
campJuicePart({
  id: 'nearmiss', flag: 'nearmiss',
  reset(s) { s.juice.miss = { coming: new WeakSet(), streaks: [], at: -1e9 }; },
  frame(s, dt, me, g) {
    const M = s.juice.miss, C = s.camp, K = CAMPJMISS, z = campJuiceUnit(s);
    if (me && s.mode === 'play' && !C.result) {
      for (let i = 0; i < C.bullets.length; i++) {
        const b = C.bullets[i]; if (b.team !== 'alien') continue;
        const st = campJuiceMissPass(b, me);
        if (st === 'coming') { M.coming.add(b); continue; }
        if (!M.coming.has(b)) continue; // it never came at him (a shot fired away from him, or one already counted)
        M.coming.delete(b); if (st !== 'miss') continue;
        const sp = Math.hypot(b.vx, b.vy) || 1; if (M.streaks.length >= K.streak.cap) M.streaks.shift();
        M.streaks.push({ x: b.x, y: b.y, ux: b.vx / sp, uy: b.vy / sp, t0: C.t });
        if (C.t - M.at >= K.gap) { M.at = C.t; campJuiceSound(t => { burst(t, K.dur, K.vol, 'bandpass', K.band[0], K.band[1], 1.4, 0.008); tone(t, 'sine', 900, 300, 0.1, 0.012); }); }
      }
    }
    for (let i = M.streaks.length - 1; i >= 0; i--) {
      const k = M.streaks[i], q = (C.t - k.t0) / K.streak.ms; if (!(q >= 0 && q < 1)) { M.streaks.splice(i, 1); continue; }
      if (!g || campJuiceStill()) continue;
      if (typeof feelMissOwns === 'function' && feelMissOwns(s)) continue; /* near misses you can feel (src/feelmiss.js; switch: feelmiss): the streak is that piece's; the whoosh stays here */
      const len = K.streak.len * z; g.lineStyle(K.streak.w * z, K.streak.color, K.streak.a * (1 - q)).lineBetween(k.x - k.ux * len, k.y - k.uy * len, k.x + k.ux * len * 0.2, k.y + k.uy * len * 0.2);
    }
  }
});
