// ---------- SHOOTING AND KILLING HAVE WEIGHT: the rule (Troy, 21 Dec 2026, going to sleep: "make the dogfights really enjoyable while i sleep. the damage to my ship more obvious, the enemy ships look nicer etc") ----------
// Before (all of it still there, and still drawn with this off): a small star at his nose for each shot (src/campjuicemuzzle.js), a 22 px mint tail on his own shots (src/campjuicetracer.js), three sparks and a
// 34 ms white frame on the ship hit (src/campmoments.js), a tick and an X (src/campjuicehit.js), an arc for a shield (src/campjuiceshield.js), smoke under a third of the hull (src/campjuicesmoke.js), and for a
// kill a white frame, six shards and a thin ring at once (src/campmoments.js) with five pieces of wreckage (src/campjuicewreck.js) and, for his own, two notes and a kick (src/campjuicekill.js). The hostiles'
// shots were a bare bolt, nothing showed where one was fired from, and a ship that died was gone in the frame it died.
// Now this file says WHAT is shown, and src/camppunchdraw.js only draws it:
//   HIS GUN     the fighter's picture is kicked back a pixel or two at each shot, a short tongue of light leaves the nose, and each of his shots has a white core and a tail that fades to nothing.
//   A HIT       on a hostile: sparks thrown back along the shot from the point it went in, a few chips of hull, a glow at that point, and the ship's white held a little longer. A hit a shield took whole:
//               a few cool blue sparks and a cool glow, no chips, no white (the shield's own arc is src/campjuiceshield.js).
//   HURT        a hostile under `low` of its hull trails a light smoke; under `bad` a heavy one, and a fire flickers on its hull.
//   A KILL      two stages. The ship BREAKS for `breakMs`: its picture stays, is thrown about and flashes white, and it spits sparks. Then it GOES UP: a bright core, a ring, a soft glow that fades, sparks all
//               round, and the wreckage thrown out (src/campjuicewreck.js, now 6 to 12 pieces by the ship's kind and held back until the blast). Bigger for a bigger kind; times `mine` and with a second mint
//               ring when the shot was his. The view is kicked a very little for a kill near him. The blast's own sound and his kill's two notes wait for the blast (no new sound).
//   THEIR GUNS  a hostile's shot has a core and a fading tail in the hostile pink, and a flash at the muzzle of the ship that fired it: he can see who is shooting, and from where.
// With reduced motion: nothing travels and nothing is kicked (no recoil, no sparks, no chips, no smoke, no jolt, no kick of the view, and the kill is one stage: its glow and core, standing still).
// PURE: no Phaser, no page, and no random number of the sim or of the page: every spread is campPunchJit of a count of its own. Nothing of the sim is read or written here: the caller gives the numbers.
// The numbers are CAMP.punch. Switch: CAMP.flags.punch (ON), ?punch=0 in the address (and ?juice=0, in the picture's file): every answer here is zero or null. tests/punch.mjs.
//   campPunchOn()                              the switch (the flag, its numbers, and no ?punch=0)
//   campPunchJit(n, k)                         a number from -1 to 1 for the counts n and k (the same for the same two)
//   campPunchRecoilAt(age, still)              px his fighter's picture sits back along its nose, `age` ms after his shot
//   campPunchTongueAt(age, still, out)         the tongue at his nose: out = { a, len, w }
//   campPunchTailStep(k, foe, out)             the k-th piece of a shot's tail, from the shot back: out = { d0, d1, a, w } (screen px); k = -1 is the white core (d0 ahead of the shot's middle)
//   campPunchTailSteps()                       how many pieces a tail has
//   campPunchMuzzleAt(age, out)                a hostile's flash at the muzzle: out = { a, r, len }
//   campPunchHit(hull, mine, still, out)       a hit on a hostile: out = { sparks, chips, flashMs, glow (0 to 1), cool (a shield took it) }
//   campPunchSparkAt(age, ms, out)             a spark at an age: out = { a, e (0 to 1: the share of its way it has flown), tail (the share its streak is long) }
//   campPunchChipAt(age, out)                  a chip of hull at an age: out = { a, e }
//   campPunchHurt(frac)                        0 whole enough (or gone), 1 hurt (under `low`), 2 badly hurt (under `bad`)
//   campPunchHurtEvery(level)                  ms between two puffs at that level (0: none)
//   campPunchPuffAt(age, level, out)           a puff at an age: out = { a, r }
//   campPunchFlick(level, now, n)              0 to 1: how bright the fire on a badly hurt hull is at `now` (n: a number of the ship's own, so two ships do not flicker as one)
//   campPunchOwns(e)                           is this 'boom' event a kill this piece stages (a hostile ship, not the mothership, a torpedo or a pod)
//   campPunchSize(kind)                        how big that kind goes up (0: not staged)
//   campPunchKill(kind, mine, far, still, out) the kill of that kind: out = { size, breakMs, debris, sparks, breakSparks, nudge, mine, total (ms from the death to the last of the glow) }; far: screen px from the middle of the view
//   campPunchKillAt(K, age, seed, out)         that kill at an age: out = { stage (0 over, 1 breaking, 2 gone up), jx, jy (the jolt, px), white (the picture is filled white), heat, core { r, a }, ring { r, a, w }, glow { r, a }, ring2 { r, a } }; radii are times the ship's half length
//   campPunchCaps(out)                         the most of each thing that is ever up at once: out = { sparks, chips, glows, puffs, kills, tails, muzzles }
function campPunchAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]punch=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campPunchOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.punch === true && typeof CAMP.punch === 'object' && !!CAMP.punch && !campPunchAddrOff();
const campPunchJit = (n, k) => { const x = Math.sin((+n || 0) * 91.3458 + (+k || 0) * 47.853 + 1.3371) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
const campPunch01 = v => (v > 0 ? (v < 1 ? v : 1) : 0);
const campPunchCapOf = (v, most) => Math.max(0, Math.min(most, v | 0));

// ---- his gun ----
function campPunchRecoilAt(age, still) {
  if (still || !campPunchOn()) return 0;
  const G = CAMP.punch.gun, ms = +G.recoilMs, px = Math.min(2, Math.max(0, +G.recoil || 0)); // (never over 2 px: a kick, not a jump)
  if (!(ms > 0) || !(age >= 0) || age >= ms) return 0;
  const q = age / ms; return px * (1 - q) * (1 - q);
}
function campPunchTongueAt(age, still, out) {
  const o = out || {}; o.a = 0; o.len = 0; o.w = 0;
  if (!campPunchOn()) return o;
  const G = CAMP.punch.gun, ms = +G.tongueMs; if (!(ms > 0) || !(age >= 0) || age >= ms) return o;
  const q = still ? 0.5 : age / ms; // (reduced motion: it does not shrink, it is simply there for its two frames, at half)
  o.a = G.a * (still ? 0.5 : 1 - q * q); o.len = G.tongue[0] + (G.tongue[1] - G.tongue[0]) * q; o.w = +G.tongueW; return o;
}
const campPunchTailSteps = () => (campPunchOn() ? Math.max(1, Math.min(8, CAMP.punch.tracer.steps | 0)) : 0);
function campPunchTailStep(k, foe, out) {
  const o = out || {}; o.d0 = 0; o.d1 = 0; o.a = 0; o.w = 0;
  if (!campPunchOn()) return o;
  const T = foe ? CAMP.punch.foe : CAMP.punch.tracer, n = campPunchTailSteps();
  if (k < 0) { o.d0 = -T.core / 2; o.d1 = T.core / 2; o.a = +T.coreA; o.w = +(T.coreW || CAMP.punch.tracer.coreW); return o; } // the white core, over the bolt's own middle
  if (!(k < n)) return o;
  const q0 = k / n, q1 = (k + 1) / n, mid = (q0 + q1) / 2;
  o.d0 = T.tail * q0; o.d1 = T.tail * q1; o.a = T.tailA * (1 - mid) * (1 - mid); o.w = T.tailW * (1 - 0.55 * mid); return o; // (brightest and widest at the shot, to nothing at its end)
}
function campPunchMuzzleAt(age, out) {
  const o = out || {}; o.a = 0; o.r = 0; o.len = 0;
  if (!campPunchOn()) return o;
  const F = CAMP.punch.foe, ms = +F.muzzleMs; if (!(ms > 0) || !(age >= 0) || age >= ms) return o;
  const q = age / ms; o.a = F.a * (1 - q * q); o.r = F.muzzleR[0] + (F.muzzleR[1] - F.muzzleR[0]) * q; o.len = F.tongue * (1 - 0.6 * q); return o;
}

// ---- a hit on a hostile ----
function campPunchHit(hull, mine, still, out) {
  const o = out || {}; o.sparks = 0; o.chips = 0; o.flashMs = 0; o.glow = 0; o.cool = false;
  if (!campPunchOn()) return o;
  const H = CAMP.punch.hit, i = mine ? 0 : 1;
  o.cool = !hull; o.glow = hull ? (mine ? 1 : 0.7) : 0.6; // (the glow is a change of light where it stands: it stays with reduced motion)
  if (hull) o.flashMs = +H.flashMs;
  if (still) return o;
  o.sparks = hull ? H.sparks[i] | 0 : H.shield | 0; o.chips = hull ? H.chips[i] | 0 : 0;
  return o;
}
function campPunchSparkAt(age, ms, out) {
  const o = out || {}; o.a = 0; o.e = 0; o.tail = 0;
  if (!(ms > 0) || !(age >= 0) || age >= ms) return o;
  const q = age / ms; o.e = 1 - (1 - q) * (1 - q); o.a = 1 - q * q; o.tail = 0.45 * (1 - q) + 0.08; return o; // (fast at first, then it slows; its streak shortens as it does)
}
function campPunchChipAt(age, out) {
  const o = out || {}; o.a = 0; o.e = 0;
  if (!campPunchOn()) return o;
  const ms = +CAMP.punch.hit.chipMs; if (!(ms > 0) || !(age >= 0) || age >= ms) return o;
  const q = age / ms; o.e = 1 - (1 - q) * (1 - q) * (1 - q); o.a = q < 0.5 ? 1 : 2 * (1 - q); return o;
}

// ---- a hurt hostile ----
function campPunchHurt(frac) { if (!campPunchOn() || CAMP.punch.hurt.on !== true) return 0; const U = CAMP.punch.hurt, f = +frac; return !(f > 0) ? 0 : f < U.bad ? 2 : f < U.low ? 1 : 0; }
function campPunchHurtEvery(level) { if (!campPunchOn() || CAMP.punch.hurt.on !== true) return 0; const U = CAMP.punch.hurt; return level >= 2 ? +U.every[1] : level === 1 ? +U.every[0] : 0; }
function campPunchPuffAt(age, level, out) {
  const o = out || {}; o.a = 0; o.r = 0;
  if (!campPunchOn() || !(level >= 1)) return o;
  const U = CAMP.punch.hurt, i = level >= 2 ? 1 : 0, ms = +U.ms[i]; if (!(ms > 0) || !(age >= 0) || age >= ms) return o;
  const q = age / ms, e = 1 - (1 - q) * (1 - q); o.a = U.a[i] * (1 - q) * (1 - q); o.r = U.r[i][0] + (U.r[i][1] - U.r[i][0]) * e; return o;
}
function campPunchFlick(level, now, n) {
  if (!(level >= 2) || !campPunchOn() || CAMP.punch.hurt.on !== true) return 0;
  const F = CAMP.punch.hurt.flick, beat = F.ms > 0 ? Math.floor((+now || 0) / F.ms) : 0;
  return campPunch01(0.55 + 0.45 * campPunchJit(beat, n)); // (a fire: never out, never steady)
}

// ---- a kill ----
function campPunchSize(kind) {
  if (!campPunchOn()) return 0;
  const K = CAMP.punch.kill, v = K.size && Object.prototype.hasOwnProperty.call(K.size, kind) ? +K.size[kind] : +K.other;
  return v > 0 ? v : 0;
}
const campPunchOwns = e => !!e && e.type === 'boom' && e.team === 'alien' && !e.big && !e.pod && e.kind !== 'torpedo' && e.kind !== 'mother' && e.kind !== 'carrier' && e.kind !== 'tower' && campPunchSize(e.kind) > 0;
function campPunchSizeSpan() { // the smallest and the biggest size in the table (the debris and the sparks go from one to the other)
  const K = CAMP.punch.kill; let lo = +K.other, hi = +K.other;
  for (const k in K.size) { const v = +K.size[k]; if (v > 0) { if (v < lo) lo = v; if (v > hi) hi = v; } }
  return hi > lo ? [lo, hi] : [lo, lo + 1];
}
function campPunchKill(kind, mine, far, still, out) {
  const o = out || {}; o.size = 0; o.breakMs = 0; o.debris = 0; o.sparks = 0; o.breakSparks = 0; o.nudge = 0; o.mine = false; o.total = 0;
  const base = campPunchSize(kind); if (!(base > 0)) return o;
  const K = CAMP.punch.kill, span = campPunchSizeSpan(), t = campPunch01((base - span[0]) / (span[1] - span[0]));
  o.mine = !!mine; o.size = base * (mine ? Math.max(1, +K.mine || 1) : 1);
  o.breakMs = still ? 0 : (typeof campWreckBreakMs === 'function' && campWreckBreakMs()) || Math.max(0, +K.breakMs || 0); // (pirates come apart, src/campwreckstage.js, CAMP.flags.wreck: the wreck spins a second before it goes up)
  o.total = o.breakMs + Math.max(+K.glow.ms, +K.ring.ms, +K.core.ms);
  if (still) return o; // reduced motion: the core and the glow where the ship was, at once; nothing flies, nothing is kicked
  o.debris = Math.round(K.debris[0] + (K.debris[1] - K.debris[0]) * t);
  o.sparks = Math.round(K.sparks[0] + (K.sparks[1] - K.sparks[0]) * t) + (mine ? 2 : 0);
  o.breakSparks = K.breakSparks | 0;
  const N = K.nudge, near = +N.near, d = Math.max(0, +far || 0), k = near > 0 ? campPunch01(1 - d / near) : 0;
  o.nudge = Math.min(+N.cap, (mine ? +N.mine : +N.px) * (mine ? 0.5 + 0.5 * k : k)); // (his own kill is felt wherever it is; a wingman's only beside him)
  return o;
}
function campPunchKillAt(K, age, seed, out) {
  const o = out || {}; o.stage = 0; o.jx = 0; o.jy = 0; o.white = false; o.heat = 0;
  const core = o.core || (o.core = { r: 0, a: 0 }), ring = o.ring || (o.ring = { r: 0, a: 0, w: 0 }), glow = o.glow || (o.glow = { r: 0, a: 0 }), ring2 = o.ring2 || (o.ring2 = { r: 0, a: 0 });
  core.r = 0; core.a = 0; ring.r = 0; ring.a = 0; ring.w = 0; glow.r = 0; glow.a = 0; ring2.r = 0; ring2.a = 0;
  if (!K || !(K.size > 0) || !(age >= 0) || age >= K.total || !campPunchOn()) return o;
  const P = CAMP.punch.kill;
  if (age < K.breakMs) { // the break: thrown about, white every other beat, hotter and hotter
    const q = age / K.breakMs, beat = Math.floor(age / 42);
    o.stage = 1; o.jx = campPunchJit(seed, beat * 2) * P.jolt * (0.5 + 0.5 * q); o.jy = campPunchJit(seed, beat * 2 + 1) * P.jolt * (0.5 + 0.5 * q);
    o.white = beat % 2 === 0; o.heat = q;
    return o;
  }
  const t = age - K.breakMs, s = K.size; o.stage = 2;
  if (t < P.core.ms) { const q = t / P.core.ms; core.r = P.core.r * s * (0.7 + 0.6 * q); core.a = (1 - q) * (1 - q); }
  if (t < P.ring.ms) { const q = t / P.ring.ms, e = 1 - Math.pow(1 - q, 3); ring.r = s * (0.5 + (P.ring.r - 0.5) * e); ring.a = 1 - q; ring.w = P.ring.w[0] + (P.ring.w[1] - P.ring.w[0]) * q; }
  if (t < P.glow.ms) { const q = t / P.glow.ms; glow.r = P.glow.r * s * (0.75 + 0.35 * q); glow.a = P.glow.a * (1 - q) * (1 - q); }
  if (K.mine) { const t2 = t - 70, ms = P.ring.ms * 0.8; if (t2 >= 0 && t2 < ms) { const q = t2 / ms, e = 1 - Math.pow(1 - q, 3); ring2.r = s * (0.4 + (P.ring.r * 0.7 - 0.4) * e); ring2.a = 0.9 * (1 - q); } } // his own: a second ring, in his mint, a beat behind the first
  return o;
}
function campPunchCaps(out) {
  const o = out || {}; o.sparks = 0; o.chips = 0; o.glows = 0; o.puffs = 0; o.kills = 0; o.tails = 0; o.muzzles = 0;
  if (typeof CAMP !== 'object' || !CAMP || typeof CAMP.punch !== 'object' || !CAMP.punch) return o;
  const P = CAMP.punch; // (the hard tops: a table that asks for more gets these)
  o.sparks = campPunchCapOf(P.hit.cap, 160); o.chips = campPunchCapOf(P.hit.chipCap, 48); o.glows = campPunchCapOf(P.hit.glowCap, 16); o.puffs = campPunchCapOf(P.hurt.cap, 96);
  o.kills = campPunchCapOf(P.kill.cap, 8); o.tails = campPunchCapOf(P.tracer.cap, 96); o.muzzles = campPunchCapOf(P.foe.cap, 24);
  return o;
}
