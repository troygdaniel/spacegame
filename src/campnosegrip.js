// ---------- THE PATH FOLLOWS THE NOSE WHILE THE ENGINE BURNS (night of 17 Dec 2026; Troy, going to sleep: "can u improve the flying"; his build "moved away from endless drift") ----------
// Measured before (the play page's rules, Hale's ship, tools as docs/night/2026-12-17-flying.md says): at top speed, a quarter turn with UP held, and one second later the ship was still sliding 69 degrees off its nose;
// a full reversal took 1.67 s to be going 240 px/s the other way. The turn key's own grip (src/campbuild.js campTurnGrip) only works WHILE the key is down: the nose arrives in a third of a second and the path stays behind.
// Now, while UP is held on the fighter he flies, his path swings round to the nose: each second CAMP.nosegrip.pull (the share, as an exponent) of the angle between the way he goes and the way he points is closed. No speed
// is lost or gained by it (the engine's own push is as it was). Let go of UP and he drifts as before: nose free, path kept (the flip-and-shoot of a Viper is still his). A slide (A, D), the brake and a stick the autopilot
// writes (the fleet orders, the docking: C.fq.wrote) are left alone. Only the fighter he flies; the pilots, the cruiser and the hostiles never call it.
// The switch: CAMP.flags.nosegrip (ON), and CAMP.nosegrip.on (1: the lab and a lab or preview page or the night build, as the other handling rules of src/campeffort.js; 2: every battle, the bots' measure; 0: off).
// ?nosegrip=0 in the address is off (today's flight to the number), ?nosegrip=1 on. Pure, no Phaser: tests/nosegrip.mjs.
//   campNoseGripOn(C)                       is it on for this battle
//   campNoseGrip(C, u, inp, th, dt)         one step for the flown fighter u (th: the engine's push now, 0 to 1): turns u.vx, u.vy toward the nose; true when it did
const CAMPNOSEGRIP = { addr: 'nosegrip', memo: { s: null, v: null } };
function campNoseGripAddr() { // the address's word: true, false, or null when it has none (read again only when the address changed)
  try {
    const s = typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '', M = CAMPNOSEGRIP.memo;
    if (M.s !== s) { const m = /[?&]nosegrip=([^&#]*)/i.exec(s), w = m ? String(m[1]).toLowerCase() : null; M.s = s; M.v = w === null ? null : ['0', 'off', 'false', 'no'].indexOf(w) >= 0 ? false : ['', '1', 'on', 'true', 'yes'].indexOf(w) >= 0 ? true : null; }
    return M.v;
  } catch (e) { return null; }
}
function campNoseGripOn(C) {
  const K = typeof CAMP === 'object' && CAMP ? CAMP.nosegrip : null; if (!K || !(typeof campFlag === 'function' && campFlag('nosegrip'))) return false;
  const a = campNoseGripAddr(); if (a === false) return false;
  return +K.on >= 2 || (+K.on >= 1 && (a === true || !!(C && C.lab) || (typeof campEffortLane === 'function' && campEffortLane())));
}
function campNoseGrip(C, u, inp, th, dt) {
  if (!u || !inp || !(th > 0) || !(dt > 0) || !campNoseGripOn(C)) return false;
  if (inp.strafe || inp.brake || inp.reverse || (C && C.fq && C.fq.wrote)) return false; // a slide and the brake are their own moves; a stick the autopilot writes is the autopilot's
  const K = CAMP.nosegrip, sp = Math.hypot(u.vx || 0, u.vy || 0); if (sp < (+K.min || 0)) return false;
  const path = Math.atan2(u.vy, u.vx); let d = (u.rot || 0) - path; d = Math.atan2(Math.sin(d), Math.cos(d));
  const a = path + d * (1 - Math.exp(-Math.max(0, +K.pull || 0) * Math.min(1, th) * dt));
  u.vx = Math.cos(a) * sp; u.vy = Math.sin(a) * sp; return true;
}
