// ---------- The walk-in: coming home after a win (card space-game-walkin-landing-and-loss; Troy, 1 Dec 2026) ----------
// Troy: "7. WIN brings you home: a short landing, back in the ready room, a pilot reacts to how it went", and "i love how elite dangerous docks ships and undocks.. even when its on autopilot. doesnt need to be
// as long, but love the effects". So after the mission-complete card the player sees about ten seconds of the ship being guided home: the cruiser ahead, a flight-control line, the glide in through the mouth of
// the bay with its lights sliding past, the pad, the clamps catching with a thud, the engines winding down, the canopy lifting and the ready room's door opening. Inspired by that feel, drawn here from scratch.
// THE FILE IS PURE (no Phaser, no page): the timeline, the skip key, the radio lines and what the ready room is told. src/walklanding.js draws it (the spine's scene shape: docs/WALKIN.md; the skip key, its grace and the switch are the spine's). Every number is in WALK_LAND, so a tune is one line.
//   walkLandPlan()              the phases of the landing in order: [{ id, from, to }] in ms, and the total
//   walkLandAt(ms)              where the landing is at ms: { id, i, p (0 to 1 in the phase), total, k (how big the cruiser's stern looms), speed (0 to 1: the stars' rush), inside, ship, clamp, canopy, door, engine, fade }
//   walkLandCalls(vars)         the radio lines due in order: [{ at, key, text }] with the names filled from the content (never a name in this file)
//   walkLandVars(C, P)          the names and numbers the radio lines take: { tower, call, ship, pad }, all from the content tables and the battle
//   walkLandReaction(C)         what the ready room needs to pick a pilot's reaction line: { mood: 'clean' | 'losses' | 'close', lost, hullPct, kills, seconds } (src/camphubscene.js reads it)
const WALK_LAND = {
  // the phases, in order, and how long each lasts (ms): about ten seconds in all. approach: the cruiser ahead and growing; glide: in through the mouth of the bay; pad: over the pad and down;
  // clamps: they catch (the thud); canopy: it lifts; door: the ready room's door opens on its light
  phases: [['approach', 2400], ['glide', 3000], ['pad', 1600], ['clamps', 1000], ['canopy', 1000], ['door', 1000]],
  // the radio lines: when each is said (ms from the start), and its content key (content/text/walkland.md). The last is the welcome as the door opens
  calls: [[300, 'walk.land.tc.clear']],
  pads: 4, // the pads a bay has: the pad called is the mission's, so the same mission lands on the same pad
  // how big the cruiser's stern is drawn (k, 1 = the bay's mouth fills the screen) at the start and end of the approach and the glide, and the stars' rush (speed, 0 to 1)
  look: { k0: 0.1, k1: 0.3, k2: 1, rush0: 1, rush1: 0.8, rush2: 0.3 },
  // the ship: where it sits on the screen (x, y in a 1280 by 720 frame) while it flies in, and over the pad (y falls onto it)
  ship: { x: 640, yFly: 560, yPad0: 470, yPad1: 556, s0: 0.7, s1: 1 },
  // what the ready room is told after a win (walkLandReaction): the hull left, as a share of the maximum, under which the win was close
  react: { close: 0.35 },
  // THE LANDING THROUGH THE SLOT (Troy, 2 Dec 2026: an Elite Dangerous docking, the launch played the other way; the bay, the station and the painter are 3-GEN's and 9-GEN's: src/walkslot.js, src/walkslotpaint.js, src/walklaunchtime.js).
  // Units are ship lengths (L), as the launch's: the pad is at -15, the slot at -7.2, the mission's end (the flight's first frame) at 0, the ship nose-first toward -x. It starts straight above the ship in the game's own top-down view (the
  // last frame of the flight), the camera drops and swings round behind it (drop, seconds), it gathers speed (up), goes through the slot, slows to rest on the pad (down). The numbers of the camera are the launch's.
  slot: { pad: -15, glide: { up: [0.3, 2.6], down: [4.6, 7.0] }, drop: [0, 2.8], cam: { theta: 0.3, slotTheta: 0.2, dist: 2.1, ahead: 0.55, up: 0.06, swing: 0.9 }, line: 0.8, lightsAt: 6 }
};
const walkLandEase = x => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const walkLandLerp = (a, b, t) => a + (b - a) * t;
function walkLandPlan() {
  let at = 0; const out = WALK_LAND.phases.map(([id, ms]) => { const ph = { id, from: at, to: at + ms }; at += ms; return ph; });
  return { phases: out, total: at };
}
function walkLandAt(ms) {
  const plan = walkLandPlan(), L = WALK_LAND.look, S = WALK_LAND.ship, t = Math.max(0, Math.min(plan.total, +ms || 0));
  let i = plan.phases.findIndex(ph => t < ph.to); if (i < 0) i = plan.phases.length - 1;
  const ph = plan.phases[i], p = ph.to > ph.from ? Math.max(0, Math.min(1, (t - ph.from) / (ph.to - ph.from))) : 1, e = walkLandEase(p);
  const o = { id: ph.id, i, p, ms: t, total: plan.total, k: L.k2, speed: 0, inside: i >= 2, ship: { x: S.x, y: S.yFly, s: S.s0 }, clamp: 0, canopy: 0, door: 0, engine: 1, fade: 0 };
  if (ph.id === 'approach') { o.k = walkLandLerp(L.k0, L.k1, e); o.speed = walkLandLerp(L.rush0, L.rush1, e); }
  else if (ph.id === 'glide') { o.k = L.k1 * Math.pow(L.k2 / L.k1, e); o.speed = walkLandLerp(L.rush1, L.rush2, e); o.ship.y = S.yFly; o.ship.s = walkLandLerp(S.s0, S.s0 * 0.9, e); }
  else {
    o.speed = i === 2 ? walkLandLerp(L.rush2, 0, e) : 0;
    if (ph.id === 'pad') { o.ship.y = walkLandLerp(S.yPad0, S.yPad1, e); o.ship.s = walkLandLerp(S.s0 * 0.9, S.s1, e); o.engine = walkLandLerp(1, 0.7, e); }
    else { o.ship.y = S.yPad1; o.ship.s = S.s1; if (ph.id === 'clamps') { o.clamp = e; o.engine = walkLandLerp(0.7, 0, e); } else { o.clamp = 1; o.engine = 0; } }
    if (ph.id === 'canopy') o.canopy = e; else if (ph.id === 'door') { o.canopy = 1; o.door = e; }
  }
  o.fr = walkLandSlot(t / 1000, o);
  o.fade = ph.id === 'door' ? walkLandEase((p - 0.55) / 0.45) : 0; // the last half second fades to the ready room
  return o;
}
// the landing seen through the slot at t seconds (the pure half of the picture): the frame the painter (walkSlotPaint) takes, in the launch's own shape: x (the ship's middle, L), z (its height), thrust, clamp (0 holding to 1 clear),
// wake (how far the lane's lights are on), cam { T, theta, phi, dist0, e }, flash, dir (-1: the ship goes in nose to -x), t. The camera starts above the ship (the top-down view) and drops round behind it.
function walkLandSS(a, b, t) { const u = Math.max(0, Math.min(1, (t - a) / ((b - a) || 1))); return u * u * (3 - 2 * u); }
function walkLandSlotPlan() {
  const S = WALK_LAND.slot, [a, b] = S.glide.up, [c, d] = S.glide.down, plan = { glide: S.glide, pad: S.pad, clamp: null };
  plan.V = -S.pad / ((b - a) / 2 + (c - b) + (d - c) / 2); // the top speed (L a second) that ends the glide at rest exactly on the pad
  const slot = typeof WALKLAUNCH === 'object' && WALKLAUNCH.bay ? WALKLAUNCH.bay.slot : -7.2; plan.slot = slot;
  let lo = 0, hi = d; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (walkLaunchDist(plan, m) < -slot) lo = m; else hi = m; } plan.slotAt = hi; // the moment the ship's middle is in the slot
  return plan;
}
function walkLandSlot(t, o) {
  const S = WALK_LAND.slot, C = S.cam, plan = walkLandSlotPlan(), B = { slot: plan.slot };
  const dist = walkLaunchDist(plan, t), x = -dist, [a, b] = S.glide.up, [c, d] = S.glide.down;
  const speed = Math.min(walkLandSS(a, b, t), 1 - walkLandSS(c, d, t));
  const liftU = 1 - walkLandSS(S.drop[0], S.drop[1], t), e = liftU * liftU * (3 - 2 * liftU), eP = walkLandSS(0, 0.7, liftU), eT = walkLandSS(0.3, 1, liftU), eD = walkLandSS(0.05, 1, liftU);
  const xm = 2 * B.slot - x, dip = walkLandSS(B.slot - 3.5, B.slot - 1.0, xm) * (1 - walkLandSS(B.slot + 1.8, B.slot + 2.6, xm)), thBase = C.theta - (C.theta - C.slotTheta) * dip;
  const z = (0.1 + 0.07 * (1 - walkLandSS(6.0, 7.0, t))) * (1 - e); // up to the flying height as the camera comes down, onto the pedestal at the end
  const thrust = Math.min(1, speed * 0.88 + 0.12) * (o.engine >= 0.7 ? 1 : Math.max(0, o.engine / 0.7));
  const wake = S.pad + 1.2 + t * S.lightsAt, flash = Math.max(0, 1 - Math.abs(t - (plan.slotAt + 0.55)) / 0.3) * 0.5;
  return {
    t, form: 'landing', x, z, thrust, speed, dir: -1, clamp: 1 - o.clamp, wake, flash, lift: e, cjoin: e,
    cam: { T: [x - C.ahead * (1 - eD) + C.swing * Math.sin(Math.PI * eD), 0, C.up * (1 - eD) * (1 - dip)], theta: thBase + (Math.PI / 2 - thBase) * eT, phi: (Math.PI / 2) * eP, dist0: C.dist, e: eD }, slotAt: plan.slotAt
  };
}
// which pad: the mission's own (level and mission index), 1 to WALK_LAND.pads
const walkLandPad = (level, mission) => ((((level | 0) * 3 + (mission | 0)) % WALK_LAND.pads) + WALK_LAND.pads) % WALK_LAND.pads + 1;
function walkLandVars(C, P) {
  const say = k => (typeof uiText === 'function' ? uiText(k) : k); // the names are the content's: a missing row shows its key, so a hole is seen at once
  const lvl = (C && C.level) || (P && P.level) || 1, mi = (C && C.L && C.L.mission) || 0;
  return { tower: say('walk.land.tower'), call: say('walk.land.call'), ship: say('walk.land.ship'), pad: walkLandPad(lvl, mi) };
}
function walkLandCalls(vars) {
  return WALK_LAND.calls.map(([at, key]) => ({ at, key, text: typeof uiText === 'function' ? uiText(key, vars) : key }));
}
function walkLandReaction(C) {
  const out = { mood: 'clean', lost: 0, hullPct: 100, kills: 0, seconds: 0 };
  try {
    const c = C && C.carrier, max = c && c.maxHp > 0 ? c.maxHp : 0;
    out.lost = Math.max(0, (C && C.lostShips) | 0); out.kills = Math.max(0, (C && C.kills) | 0); out.seconds = Math.max(0, Math.round(((C && C.t) || 0) / 1000));
    if (max) out.hullPct = Math.max(0, Math.min(100, Math.round(c.hp / max * 100)));
    out.mood = out.hullPct < WALK_LAND.react.close * 100 ? 'close' : out.lost > 0 ? 'losses' : 'clean'; // a close one first (the cruiser nearly lost), then ships lost, else clean
  } catch (e) { /* no battle: a clean win says nothing wrong */ }
  return out;
}
