// ---------- The launch seen from above (top-down, Troy 1 Dec 2026: "the 2d top down view would be better.. so the transition and mental model holds"; the picture is src/walkbay.js): the timeline, the pure half (card space-game-walkin-launch; Troy, 1 Dec 2026) ----------
// Troy: "i love how elite dangerous docks ships and undocks.. even when its on autopilot. doesnt need to be as long, but love the effects", and the walk-in should open "just like xwing". The last beat before mission 1.1
// is the launch SEEN FROM THE SEAT: the canopy comes down, the pad lights run ahead, the clamps let go with a thud, deck control clears you, the craft glides on its lane through the mouth of the bay, the stars open up,
// and the flight is yours with NO CUT. About 12 seconds; a short form of about 5 seconds (canopy already down) plays after a loss when the player presses Retry. Inspired by that feel, drawn and worded from nothing else.
// Two halves: THIS file (src/walklaunchtime.js) is the timeline (no Phaser, no page; tests/walklaunch.mjs runs it in Node): walkLaunchFrame(plan, t) says, for the moment t, how far the canopy is down, which lights are lit, how far the clamps are
// released, how fast the craft glides, how far the mouth of the bay is, the flash, the shake, the line of words and how much of the cockpit picture is still over the flight. src/walklaunchdraw.js draws it (the scene); src/walklaunch.js registers it as the walk-in's launch scene.
// NO CUT: the glide slows to a stop in the last seconds (mission 1.1 starts with the cruiser at rest: vx 0, vy 0, heading 0), the mission's Campaign scene is started UNDER the picture at plan.handAt (its own first frame is
// the cruiser at rest with its pilots beside it) and the bay picture fades off it between plan.fade[0] and plan.fade[1]: the last frame of the scene IS the first frame of the flight, the player's own, and the keys are
// the flight's from the moment it is under. The spine's sequencer (card space-game-walkin-spine) owns the order; this scene takes the flight's start data in `go` and nothing else.
//   walkLaunchPlan(form)               the table of a form ('long' about 12 s, 'short' about 5 s) made ready: its times, the mouth's distance, the lines
//   walkLaunchFrame(plan, t, skippedAt)   one moment: { t, form, canopy, wake, clamp, speed, dist, mouth, flash, shake, line, lineAlpha, fade, hand, done, skipped }
//   walkLaunchNew(form) / walkLaunchStep(S, dt) / walkLaunchSkip(S)   the clock: S = { plan, t, skippedAt, done }; a step is at most 0.1 s; a skip is once, after the grace, never when it is over
//   walkLaunchDist(plan, t)            the distance the craft has glided by the moment t (closed form: nothing is integrated, so a long frame cannot change where the mouth is)
const WALKLAUNCH = {
  px: 6,                               // world px a unit of the glide is (the top-down bay's px are the flight's, src/walkbay.js: the carrier is 52 px long)
  zoom0: 2.4,                          // how far in the camera starts (the pad fills the picture), easing out to the flight's own 1
  v: 22,                               // units a second: the glide's top speed (the lights stand 4 units apart, the bay's lane is 14 wide: a light passes in about 0.18 s at the top)
  lane: { gap: 4, count: 16, half: 3.4 },   // the pad lights: one every `gap` units, `count` of them in the lane, `half` the lane's half width in units
  bay: { w: 7, up: 5, down: 1.7, near: 0.45 },  // the bay's half width, the ceiling's height above the eye, the eye's height above the floor, and the nearest distance anything is drawn at
  grace: 0.4,                          // s: a key that began the scene may still be down: no skip in the first of it
  skipFade: 0.5,                       // s: a skip fades the picture off the flight in this long
  shakeAt: 0.7,                        // s: the thud of the clamps shakes the picture for this long
  forms: {
    long: {
      total: 12,
      canopy: [1.5, 3.0],              // s: the canopy comes down (0 open to 1 closed)
      wake: [3.3, 5.0],                // s: the pad lights come on, running ahead one after the other
      clamp: 5.0,                      // s: the clamps let go (they take 0.5 s to swing clear)
      glide: { up: [5.3, 9.0], down: [10.2, 12.0] },   // s: the craft gathers speed, then slows to REST again by the end (the mission starts at rest)
      mouthAt: 9.2,                    // s: the mouth of the bay goes by (the eye is through it)
      handAt: 9.8,                     // s: the flight (Campaign) is started under the picture
      fade: [10.4, 12],                // s: the bay picture fades off the flight
      hum: 3.4,                        // s: the engine's hum begins
      lines: [{ key: 'walkin.launch.l1', at: 3.2, hold: 2.1 }, { key: 'walkin.launch.l2', at: 6.4, hold: 2.1 }, { key: 'walkin.launch.l3', at: 9.7, hold: 1.5 }],
      cues: [{ at: 1.5, sfx: 'thrusters' }, { at: 3.0, sfx: 'click' }, { at: 5.0, sfx: 'dock' }, { at: 5.4, sfx: 'cruiseOn' }, { at: 9.2, sfx: 'hyperArrive' }]
    },
    short: {
      total: 5,
      canopy: null,                    // already down
      wake: [0.2, 0.9],
      clamp: 0.9,
      glide: { up: [1.1, 2.6], down: [3.7, 5] },
      mouthAt: 3.1,
      handAt: 3.3,
      fade: [3.8, 5],
      hum: 0.1,
      lines: [{ key: 'walkin.launch.short', at: 0.4, hold: 2.2 }],
      cues: [{ at: 0.9, sfx: 'dock' }, { at: 1.2, sfx: 'cruiseOn' }, { at: 3.1, sfx: 'hyperArrive' }]
    }
  },
  fadeWords: 0.35                      // s: a line of words fades in and out in this long
};

const walkSS = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / ((b - a) || 1))); return u * u * (3 - 2 * u); }; // 0 before a, 1 after b, smooth between

// the distance glided by the moment t: the speed is V * smoothstep up over glide.up, V held, then V * (1 - smoothstep) down over glide.down. The integral of a smoothstep over its window is half the window; the parts
// of the window between are closed forms of u (u^3 - u^4 / 2 is the integral of 3u^2 - 2u^3), so this is exact at any t.
function walkLaunchDist(plan, t) {
  const V = WALKLAUNCH.v, [a, b] = plan.glide.up, [c, d] = plan.glide.down;
  const accum = (x, y, tt) => { const u = Math.max(0, Math.min(1, (tt - x) / ((y - x) || 1))); return (y - x) * (u * u * u - u * u * u * u / 2); }; // the integral of smoothstep from x to tt
  let s = V * accum(a, b, t);                                  // gathering
  if (t > b) s += V * (Math.min(t, c) - b);                    // holding
  if (t > c) { const u = Math.max(0, Math.min(1, (t - c) / ((d - c) || 1))); s += V * ((d - c) * u - accum(c, d, t)); } // slowing: the whole speed less the smoothstep
  return s;
}

function walkLaunchPlan(form) {
  const F = WALKLAUNCH.forms[form === 'short' ? 'short' : 'long'], plan = Object.assign({ form: form === 'short' ? 'short' : 'long' }, F);
  plan.mouthDist = walkLaunchDist(plan, F.mouthAt) + WALKLAUNCH.bay.near + 0.55; // the mouth stands this far ahead of where the craft starts: it is at the nose at mouthAt
  return plan;
}

function walkLaunchFrame(plan, t, skippedAt) {
  const W = WALKLAUNCH, skipped = skippedAt != null, u = skipped ? Math.max(0, Math.min(1, (t - skippedAt) / W.skipFade)) : 0;
  const canopy = plan.canopy ? walkSS(plan.canopy[0], plan.canopy[1], t) : 1;
  const wake = walkSS(plan.wake[0], plan.wake[1], t) * (W.lane.count * W.lane.gap + 8); // how far down the lane the lights are on (units from the craft's start)
  const clamp = walkSS(plan.clamp, plan.clamp + 0.5, t);
  const dist = walkLaunchDist(plan, t), V = W.v;
  const [a, b] = plan.glide.up, [c, d] = plan.glide.down;
  const speed = Math.min(walkSS(a, b, t), 1 - walkSS(c, d, t)); // 0 to 1: gathering, then slowing; held between
  const mouth = plan.mouthDist - dist; // the distance to the mouth of the bay (units); under the nearest drawn distance the eye is through it
  const thump = t >= plan.clamp && t < plan.clamp + W.shakeAt ? Math.pow(1 - (t - plan.clamp) / W.shakeAt, 2) : 0;
  const bump = plan.canopy && t >= plan.canopy[1] && t < plan.canopy[1] + 0.3 ? Math.pow(1 - (t - plan.canopy[1]) / 0.3, 2) * 0.4 : 0; // the canopy's latch: a small knock
  const flash = Math.max(0, 1 - Math.abs(t - plan.mouthAt) / 0.35) * 0.55; // the light of the open dark when the mouth goes by
  let line = -1, lineAlpha = 0;
  plan.lines.forEach((l, i) => { if (t >= l.at && t < l.at + l.hold + W.fadeWords) { line = i; lineAlpha = Math.min(walkSS(l.at, l.at + W.fadeWords, t), 1 - walkSS(l.at + l.hold, l.at + l.hold + W.fadeWords, t)); } });
  let fade = 1 - walkSS(plan.fade[0], plan.fade[1], t); // how much of the cockpit picture is still on: all of it until fade[0], none at the end
  if (skipped) { fade = Math.min(fade, 1 - u); line = -1; lineAlpha = 0; }
  const done = t >= plan.total || (skipped && u >= 1);
  return { t, form: plan.form, canopy, wake, clamp, speed, v: speed * V, dist, mouth, flash, shake: Math.max(thump, bump), line, lineAlpha, fade, hand: t >= plan.handAt || skipped, skipped, done };
}

const walkLaunchNew = form => ({ plan: walkLaunchPlan(form), t: 0, skippedAt: null, done: false });
function walkLaunchStep(S, dt) {
  if (!S.done) S.t += Math.max(0, Math.min(dt, 0.1)); // a long frame (a tab asleep) is a tenth of a second: the scene is never over because the window was
  const f = walkLaunchFrame(S.plan, S.t, S.skippedAt); if (f.done) S.done = true;
  return f;
}
function walkLaunchSkip(S) { // a key: the picture fades off the flight and it ends. Not in the first WALKLAUNCH.grace seconds (the key that began it may still be down), not twice, not when it is over
  if (S.done || S.skippedAt != null || S.t < WALKLAUNCH.grace) return false;
  S.skippedAt = S.t; return true;
}
