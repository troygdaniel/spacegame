// ---------- FLIP AND BURN: the brake is the main engine (Troy, 18 Dec 2026: he chose "flip and burn" for the brake; his standing rule: no forward braking jets, ever) ----------
// Before: DOWN held fired jets against the drift (src/campstrafe.js; a stop from top speed in 1.48 s at CAMP.effort.brake 0.5) and the picture was two flames blowing FORWARD (src/campbrakeflames.js) with two grey puffs
// (src/campfeelfx.js): the rule he has given more than once was broken by the picture.
// Now, on the fighter he flies, DOWN held (alone: no UP) while he moves TURNS HIM TAIL-FIRST, his nose to the way he is going reversed, at CAMP.flipburn.turn times his own turn rate, by the shorter way round (a turn key
// held with it picks the side when he starts nose-on). Once his tail is within CAMP.flipburn.cone degrees of the way he goes the MAIN ENGINE lights (the rear flame in his colour: the boost holder's th, as a held UP) and
// pushes along his nose: his top cruise speed is stopped in CAMP.flipburn.time s of burn. Under CAMP.flipburn.min px/s he is stopped: the speed is zero, the engine is out, and he never flies backwards. Letting go of DOWN
// gives the stick back as he is (tail-first, the speed he has left); he turns his nose round himself. A slide (A, D) still slides; a stick the autopilot writes (the fleet orders, the docking: C.fq.wrote) is left alone,
// and so is every other ship (the pilots and the hostiles slow as they did; none of them ever drew a forward jet).
// THE PICTURE: where this is on NO forward-facing jet is drawn: the brake's flames (src/campbrakeflames.js) and puffs (src/campfeelfx.js), the docking's two nose jets (src/campdock0.js), the bay film's nose puffs
// (src/rearbay.js) and the escorts' in the opening film (src/openhook.js) are skipped.
// The switch: CAMP.flags.flipburn (ON), and CAMP.flipburn.on (1: the lab and a lab or preview page or the night build, as the other handling rules of src/campeffort.js; 2: every battle, the bots' measure; 0: off).
// ?flipburn=0 in the address is off (the brake and its picture of before, to the number), ?flipburn=1 on. Pure, no Phaser: tests/flipburn.mjs.
//   campFlipBurnOn(C)                               is it on for this battle (C null: for this page)
//   campFlipBurn(C, u, S, inp, turnK, top, dt)      one step for the flown fighter u (S: C.cockpit, turnK: his turn rate rad/s, top: his top cruise speed): null when DOWN is not held under this rule (nothing was
//                                                   touched), else { act: he is flipping or burning, burn: the main engine is lit }; it turns u.rot and changes u.vx, u.vy itself
const CAMPFLIPBURN = { addr: 'flipburn', memo: { s: null, v: null } };
function campFlipBurnAddr() { // the address's word: true, false, or null when it has none (read again only when the address changed)
  try {
    const s = typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '', M = CAMPFLIPBURN.memo;
    if (M.s !== s) { const m = /[?&]flipburn=([^&#]*)/i.exec(s), w = m ? String(m[1]).toLowerCase() : null; M.s = s; M.v = w === null ? null : ['0', 'off', 'false', 'no'].indexOf(w) >= 0 ? false : ['', '1', 'on', 'true', 'yes'].indexOf(w) >= 0 ? true : null; }
    return M.v;
  } catch (e) { return null; }
}
function campFlipBurnOn(C) {
  const K = typeof CAMP === 'object' && CAMP ? CAMP.flipburn : null; if (!K || !(typeof campFlag === 'function' && campFlag('flipburn'))) return false;
  const a = campFlipBurnAddr(); if (a === false) return false;
  return +K.on >= 2 || (+K.on >= 1 && (a === true || !!(C && C.lab) || (typeof campEffortLane === 'function' && campEffortLane())));
}
function campFlipBurn(C, u, S, inp, turnK, top, dt) {
  const held = !!u && !!inp && !!inp.reverse && !!inp.brake && !(+inp.thrust > 0) && dt > 0 && !(C && C.fq && C.fq.wrote) && campFlipBurnOn(C); // (inp.reverse: the KEY's own brake, his hand; the autopilot's brake is not this)
  if (!held) { if (S && (S.fb || S.fbb)) { S.fb = false; S.fbb = false; } return null; } // (S.fb: he is in a flip, the view's lead reads it, src/campcamlead.js; S.fbb: the engine burns in it, the 3D look's exhaust reads it, src/look3dpaint.js)
  const K = CAMP.flipburn, sp = Math.hypot(u.vx || 0, u.vy || 0), out = { act: false, burn: false };
  if (sp <= Math.max(0, +K.min || 0)) { u.vx = 0; u.vy = 0; if (S) { S.fb = false; S.fbb = false; } return out; } // stopped: the engine is out, and it does not push him backwards
  let d = Math.atan2(-u.vy, -u.vx) - (u.rot || 0); d = Math.atan2(Math.sin(d), Math.cos(d));
  if (Math.abs(d) > 2.8 && +inp.turn) d = Math.abs(d) * Math.sign(+inp.turn); // nose-on to his flight either way round is as short: a turn key held picks the side
  const step = Math.max(0, turnK * (+K.turn > 0 ? +K.turn : 1) * dt), turn = Math.max(-step, Math.min(step, d));
  u.rot = (u.rot || 0) + turn; out.act = true;
  if (Math.abs(d - turn) <= Math.max(0, +K.cone || 0) * Math.PI / 180 && top > 0 && +K.time > 0) { // the tail is on his flight: the main engine pushes along the nose
    const dec = top / K.time * dt; out.burn = true;
    if (sp <= dec) { u.vx = 0; u.vy = 0; }
    else { const vx = u.vx + Math.cos(u.rot) * dec, vy = u.vy + Math.sin(u.rot) * dec; if (vx * u.vx + vy * u.vy <= 0) { u.vx = 0; u.vy = 0; } else { u.vx = vx; u.vy = vy; } } // (never through the stop and out the other side)
  }
  if (S) { S.fb = true; S.fbb = out.burn; }
  return out;
}
