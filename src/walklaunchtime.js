// ---------- The launch, out through the slot from behind the ship, then the camera LIFTS to the game's top-down view (Troy, 2 Dec 2026: "more exciting if its more like elite dangerous undocking"; card space-game-launch-through-the-slot): the timeline, the pure half ----------
// Troy chose the shape: the camera starts BEHIND and a little above the player's own ship in a bay with depth, the clamps let go, one line of deck control, the ship eases forward down the guide lights, THROUGH THE SLOT in the far wall, out into open space with
// the station falling away behind, and then the camera rises up and over the ship, in one smooth swing, until it is the game's own top-down battle view at the mission's start (the cruiser at rest, heading 0, the flight's zoom): no cut, no pop, no fade of the ship.
// Inspired by that feel, drawn and worded from nothing else. About 14 seconds; a short form of about 6 seconds (the ship already off the pad, the clamps long gone) plays after a loss when the player presses Retry.
// Two halves, as before: THIS file is the timeline (no Phaser, no page; tests/walklaunch.mjs runs it in Node): walkLaunchFrame(plan, t) says, for the moment t, where the ship is (x in ship lengths, 0 is where the mission starts), how far the clamps are released,
// the thrust, the camera (the point it looks at, its height angle, its way round and its distance: the lift is the last of it), the light that comes when the camera crosses the slot, the line of words and whether the flight is to be handed the screen.
// The drawing is src/walkslot.js (the maths and the bay, the slot and the ship as faces) and src/walkslotpaint.js (the painter, in the ship's own look); the scene is src/walklaunchdraw.js; src/walklaunch.js registers it as the walk-in's launch scene.
// The unit is the SHIP'S LENGTH (1 L): the bay is 8 L from the pad to the slot, the pad is 15 L from where the mission starts. The mission starts with the cruiser at rest at x 0, heading 0 (nose to +x, to the right in the top-down view), so the glide
// ends at rest and the lift ends straight above it, with the screen's up the game's own up: the last frame IS the first frame of the flight.
//   walkLaunchPlan(form)               the table of a form ('long' about 14 s, 'short' about 6 s) made ready: its times, V (the top speed, L a second) and the pad's distance
//   walkLaunchFrame(plan, t, skippedAt)   one moment (see the list in the code)
//   walkLaunchNew(form) / walkLaunchStep(S, dt) / walkLaunchSkip(S)   the clock: S = { plan, t, skippedAt, done }; a step is at most 0.1 s; a skip is once, after the grace, never when it is over
//   (the frame's cjoin, 0 to 1: how far the cruiser's own hull has come down to her true size, by the moment the flight's pictures take over: src/walkcruiser.js)
//   walkLaunchDist(plan, t)            the distance the ship has glided by the moment t (closed form: nothing is integrated, so a long frame cannot change where the slot is)
const WALKLAUNCH = {
  grace: 0.4,                          // s: a key that began the scene may still be down: no skip in the first of it
  shakeAt: 0.7,                        // s: the thud of the clamps shakes the picture for this long
  decalTheta: 0.8,                     // rad: from this height angle every ship is the game's own picture of it, laid flat in its plane (src/walkslotpaint.js wslSheet): the cruiser and the wing, where the flight puts them; the flight's sim runs from here (the wing fans out of the cruiser as the camera comes over)
  groundTheta: 1.15,                   // rad: from this height angle the flight's own ground (its sky, its places, its marker) comes up under the picture
  fadeWords: 0.35,                     // s: a line of words fades in and out in this long (the words, not the ship)
  bay: { back: -17.6, slot: -7.2, half: 0.85, h: 1.05 }, // L: the bay's rear wall, the slot's wall, the half width and the height (the pad stands at -15, so it is 8 L from the pad to the slot)
  cam: { theta: 0.3, slotTheta: 0.2, dist: 2.1, ahead: 0.55, up: 0.06, push: 0.35, lag: 0 }, // the camera behind the ship: its height angle (rad), its distance from what it looks at (L), where it looks (L ahead of the ship's middle, L above the floor), how far it pushes in over the first of the bay (then it chases at that distance, through the slot and out), how far it falls back at speed (none: a chase camera keeps its distance)
  endDist: 1.0,                        // the camera's distance at the top-down end is not here: it is F over the pixels a ship length is at the flight's zoom (src/walkslot.js wslEndDist)
  forms: {
    long: {
      total: 14.2, pad: -15, rise: 0.6,
      clamp: 2.7,                      // s: the clamps let go (they take 0.5 s to swing clear, the ship rises a little on its thrusters)
      lines: [{ key: 'walkin.launch.l1', at: 3.0, hold: 2.0 }],
      glide: { up: [4.2, 7.0], down: [10.4, 13.0] },  // s: the ship gathers speed, then slows to REST by 13 s (the mission starts at rest; the last 1.2 s the camera comes over it)
      lift: [9.9, 14.2],               // s: the camera rises up and over the ship until it is the top-down view
      handAt: 0.5,                     // s: the flight (Campaign) is started under the picture, held, and shown on the last frame
      hum: 4.0,
      cues: [{ at: 1.0, sfx: 'thrusters' }, { at: 2.7, sfx: 'dock' }, { at: 4.2, sfx: 'cruiseOn' }]
    },
    short: {
      total: 6.4, pad: -11.5, rise: 0,
      clamp: null,                     // already clear
      lines: [{ key: 'walkin.launch.short', at: 0.3, hold: 2.0 }],
      glide: { up: [0.2, 1.6], down: [3.8, 5.4] },
      lift: [3.3, 6.4],
      handAt: 0.3,
      hum: 0.1,
      cues: [{ at: 0.2, sfx: 'cruiseOn' }]
    },
    dockout: {                         // a mid-mission UNDOCK (src/dockfly.js, card space-game-dock-undock-short-scenes): 3 s from just inside the slot to the flight's own frame; the world is held under it, so there is no flight to hand over and no words
      total: 3.0, pad: -9.0, rise: 0,
      clamp: null,
      lines: [],
      glide: { up: [0.0, 0.7], down: [1.9, 2.9] },
      lift: [0.8, 3.0],
      handAt: 0,
      hum: 99,
      cues: [{ at: 0.1, sfx: 'cruiseOn' }]
    }
  }
};

const walkSS = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / ((b - a) || 1))); return u * u * (3 - 2 * u); }; // 0 before a, 1 after b, smooth between

// the distance glided by the moment t: the speed is V * smoothstep up over glide.up, V held, then V * (1 - smoothstep) down over glide.down. The integral of a smoothstep over its window is half the window; the parts
// of the window between are closed forms of u (u^3 - u^4 / 2 is the integral of 3u^2 - 2u^3), so this is exact at any t.
function walkLaunchDist(plan, t) {
  const V = plan.V, [a, b] = plan.glide.up, [c, d] = plan.glide.down;
  const accum = (x, y, tt) => { const u = Math.max(0, Math.min(1, (tt - x) / ((y - x) || 1))); return (y - x) * (u * u * u - u * u * u * u / 2); }; // the integral of smoothstep from x to tt
  let s = V * accum(a, b, t);                                  // gathering
  if (t > b) s += V * (Math.min(t, c) - b);                    // holding
  if (t > c) { const u = Math.max(0, Math.min(1, (t - c) / ((d - c) || 1))); s += V * ((d - c) * u - accum(c, d, t)); } // slowing: the whole speed less the smoothstep
  return s;
}

function walkLaunchPlan(form) {
  const nm = form === 'short' || form === 'dockout' ? form : 'long', F = WALKLAUNCH.forms[nm], plan = Object.assign({ form: nm }, F);
  const [a, b] = F.glide.up, [c, d] = F.glide.down;
  plan.V = -F.pad / ((b - a) / 2 + (c - b) + (d - c) / 2);     // the top speed (L a second) that ends the glide at rest exactly at x 0
  plan.slotAt = (function () { const S = WALKLAUNCH.bay.slot - F.pad; let lo = 0, hi = F.total; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (walkLaunchDist(plan, m) < S) lo = m; else hi = m; } return hi; })(); // the moment the ship's middle is at the slot's wall
  plan.reveal = [1e9, 1e9 + 1]; plan.runAt = 1e9; let t0 = plan.total, t1 = plan.total; for (let t = plan.lift[0]; t <= plan.total; t += 0.02) { const th = walkLaunchFrame(plan, t).cam.theta; if (t0 === plan.total && th >= WALKLAUNCH.decalTheta) t0 = t; if (th >= WALKLAUNCH.groundTheta) { t1 = t; break; } }
  plan.runAt = t0; plan.reveal = [t1, Math.min(plan.total, t1 + 0.9)]; // the flight runs (and its ships are drawn as sheets) from t0; its ground comes up under the picture from t1
  return plan;
}

function walkLaunchFrame(plan, t, skippedAt) {
  const W = WALKLAUNCH, skipped = skippedAt != null, B = W.bay, C = W.cam;
  const dist = walkLaunchDist(plan, t), x = plan.pad + dist;                 // the ship's middle: -15 on the pad, 0 at the end
  const [a, b] = plan.glide.up, [c, d] = plan.glide.down;
  const speed = Math.min(walkSS(a, b, t), 1 - walkSS(c, d, t));              // 0 to 1: gathering, then slowing; held between
  const clamp = plan.clamp == null ? 1 : walkSS(plan.clamp, plan.clamp + 0.5, t); // the clamps swing clear: 0 holding, 1 clear
  const liftU = walkSS(plan.lift[0], plan.lift[1], t);                        // the camera's rise: 0 behind the ship, 1 straight above it
  const settle = walkSS(plan.lift[0], plan.lift[1], t);                       // the ship comes down to the flight's plane as the camera comes over
  // the ship's height above the deck: on the pad it stands on its pedestal, the thrusters lift it when the clamps go, and it settles to the plane (z 0) at the end
  const rise = plan.clamp == null ? 1 : walkSS(plan.clamp + 0.1, plan.clamp + 0.1 + (plan.rise || 0.6), t);
  const z = (0.1 + 0.07 * rise) * (1 - settle);
  const thrust = Math.max(0.12 + (plan.clamp != null && t >= plan.clamp ? 0.18 * walkSS(plan.clamp, plan.clamp + 0.6, t) : plan.clamp == null ? 0.2 : 0), speed * 0.88 + 0.12);
  // where the lights have come on: from the pad up the lane, running ahead of the ship once it moves (L; the lane's end is the slot)
  const wake = plan.clamp == null ? 1e3 : Math.max(plan.pad + 1.2, plan.pad + 1.2 + (t - plan.clamp - 0.4) * 5.5);
  // the camera
  const e = liftU * liftU * (3 - 2 * liftU); // ease in out (smoothstep of the smoothstep: slow to leave, slow to arrive)
  const eP = walkSS(0, 0.7, liftU), eT = walkSS(0.3, 1, liftU), eD = walkSS(0.05, 1, liftU); // the camera first SWINGS round to the ship's side and pulls back (the slot it left and the station's face are in frame, falling away behind), then RISES to straight above; the swing and the rise end together with the lift
  const behind = C.dist - C.push * walkSS(0, plan.clamp == null ? 1 : plan.clamp, t) + C.lag * speed;
  const dip = walkSS(B.slot - 3.5, B.slot - 1.0, x) * (1 - walkSS(B.slot + 1.8, B.slot + 2.6, x)), thBase = C.theta - (C.theta - C.slotTheta) * dip; // through the slot the eye comes down a little (the slot is 0.41 L high): 17 to 11 degrees, still behind and above looking down the hull
  const cam = {
    T: [x + C.ahead * (1 - eD) - 0.9 * Math.sin(Math.PI * eD), 0, C.up * (1 - eD) * (1 - dip)], // what it looks at: a little ahead of the ship, then back toward the station (2.2 L) as it swings, so the slot it left and the station's face are in frame, and at the end the ship itself
    theta: thBase + (Math.PI / 2 - thBase) * eT,                               // the height angle
    phi: Math.PI + (Math.PI / 2 - Math.PI) * eP,                               // the way round: behind the ship (the camera on the -x side) to the south side (the game's own up is the screen's up)
    dist0: behind,                                                             // the camera's distance behind the ship (the end's distance is the painter's: it knows the flight's pixels a ship length is)
    e: eD                                                                      // how far the distance has gone from dist0 to the end's
  };
  const reveal = walkSS(plan.reveal[0], plan.reveal[1], t);
  const flash = Math.max(0, 1 - Math.abs(t - (plan.slotAt + 0.6)) / 0.3) * 0.5; // the light of the open dark when the camera is through the slot
  const thump = plan.clamp != null && t >= plan.clamp && t < plan.clamp + W.shakeAt ? Math.pow(1 - (t - plan.clamp) / W.shakeAt, 2) : 0;
  let line = -1, lineAlpha = 0;
  plan.lines.forEach((l, i) => { if (t >= l.at && t < l.at + l.hold + W.fadeWords) { line = i; lineAlpha = Math.min(walkSS(l.at, l.at + W.fadeWords, t), 1 - walkSS(l.at + l.hold, l.at + l.hold + W.fadeWords, t)); } });
  if (skipped) { line = -1; lineAlpha = 0; }
  const done = t >= plan.total || skipped;
  return { t, form: plan.form, x, z, dist, speed, v: speed * plan.V, thrust, clamp, rise, wake, cam, lift: e, reveal, run: t >= plan.runAt, join: walkSS(plan.lift[0], plan.total - 0.5, t), cjoin: walkSS(plan.lift[0], Math.min(plan.total, plan.runAt), t), flash, shake: thump, line, lineAlpha, hand: t >= plan.handAt || skipped, skipped, done, inside: x < B.slot + 1.4 };
}

const walkLaunchNew = form => ({ plan: walkLaunchPlan(form), t: 0, skippedAt: null, done: false });
function walkLaunchStep(S, dt) {
  if (!S.done) S.t += Math.max(0, Math.min(dt, 0.1)); // a long frame (a tab asleep) is a tenth of a second: the scene is never over because the window was
  const f = walkLaunchFrame(S.plan, S.t, S.skippedAt); if (f.done) S.done = true;
  return f;
}
function walkLaunchSkip(S) { // a key: the flight is shown at once (a skip is a cut, the player's own). Not in the first WALKLAUNCH.grace seconds (the key that began it may still be down), not twice, not when it is over
  if (S.done || S.skippedAt != null || S.t < WALKLAUNCH.grace) return false;
  S.skippedAt = S.t; return true;
}
