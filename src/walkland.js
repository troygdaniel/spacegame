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
  calls: [[300, 'walk.land.tc.clear'], [3200, 'walk.land.tc.glide'], [5600, 'walk.land.tc.pad'], [8300, 'walk.land.tc.home']],
  pads: 4, // the pads a bay has: the pad called is the mission's, so the same mission lands on the same pad
  // how big the cruiser's stern is drawn (k, 1 = the bay's mouth fills the screen) at the start and end of the approach and the glide, and the stars' rush (speed, 0 to 1)
  look: { k0: 0.1, k1: 0.3, k2: 1, rush0: 1, rush1: 0.8, rush2: 0.3 },
  // the ship: where it sits on the screen (x, y in a 1280 by 720 frame) while it flies in, and over the pad (y falls onto it)
  ship: { x: 640, yFly: 560, yPad0: 470, yPad1: 556, s0: 0.7, s1: 1 },
  // what the ready room is told after a win (walkLandReaction): the hull left, as a share of the maximum, under which the win was close
  react: { close: 0.35 },
  // THE TOP-DOWN PICTURE (Troy, 1 Dec 2026: "the 2d top down view would be better.. so the transition and mental model holds"; src/walkbay.js is the bay, the launch's picture): world px at the flight's own scale, the pad at 0,0,
  // the carrier comes in from the right along the lane. startX: where it is when the picture opens (off the screen); mouthX: the lip of the bay; run: the part of the landing the glide takes (approach, glide and pad, as a share
  // of the whole); curve: how hard it slows (x = startX * (1 - u) ^ curve); zoom: the camera's, in on the pad at the end (the flight's own is 1); lit: the lane's lights that come on (px from the pad)
  top: { startX: 1100, mouthX: 330, curve: 2.2, zoom0: 1, zoom1: 2.4, zoomFrom: 0.55, lit: 640, lipHalf: 26 }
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
  o.td = walkLandTop(t, plan, o);
  o.fade = ph.id === 'door' ? walkLandEase((p - 0.55) / 0.45) : 0; // the last half second fades to the ready room
  return o;
}
// the top-down picture at ms (the pure half of the scene): where the carrier is on the lane, where the camera is, the lane's lights, the clamps (walkbay's: 0 holding, 1 clear), the flash as the lip goes by, the door
function walkLandTop(t, plan, o) {
  const T = WALK_LAND.top, run = plan.phases[0].to - plan.phases[0].from + (plan.phases[1].to - plan.phases[1].from) + (plan.phases[2].to - plan.phases[2].from);
  const u = Math.max(0, Math.min(1, t / run)), x = T.startX * Math.pow(1 - u, T.curve), zk = walkLandEase((u - T.zoomFrom) / (1 - T.zoomFrom));
  const lip = T.mouthX - T.lipHalf, flash = Math.max(0, 1 - Math.abs(x - lip) / 60) * 0.3; // the light as the nose goes through the mouth
  const lit = T.lit * walkLandEase(t / (plan.phases[0].to || 1));
  return { craftX: x, camX: x, zoom: T.zoom0 + (T.zoom1 - T.zoom0) * zk, mouthX: T.mouthX, lit, clamp: 1 - o.clamp, flash, speed: Math.max(0, o.engine * (0.3 + 0.7 * Math.pow(1 - u, 0.8))) };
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
