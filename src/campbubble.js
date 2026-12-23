// ---------- HIS SHIELD IS A BUBBLE HE CAN SEE: the rule (Troy, 22 Dec 2026: "hales shields going down.. and being down.. would be good to see visually"; option A of the mock, "i like a") ----------
// On the fighter he flies only (the wing's fighters keep the short arc of src/campjuiceshield.js; the bars under his ship, src/campownbars.js, are as they were):
//   full, not hit      nothing is drawn.
//   under full         THE WHOLE TIME, hit or not, filling or not (Troy, after playing the first one: the faint ring was hard to read and its width changed with the shield; "once the shields are 100% no
//                      need for the ring.. otherwise though.. think it needs to stay on"; option 2 of his second mock): a STEADY RING at one radius and one width: a dim whole circle, and over it a bright
//                      arc as long as the shield that is left, from the top, clockwise. It drains as he is hit and fills back as the shield does; it is gone only at 100%.
//   a shield hit       flares for `hitMs` (under half a second) in an arc where the shot landed, with a small white flash at that point.
//   its colour         by the shield left: blue over `amber` (60%), amber down to `red` (30%), red under it, and under it the bubble flickers.
//   THE BREAK          the hit that takes the shield to nothing: the bubble flies apart in short arc shards, with one white ring that grows. Once for each time it goes down.
//   down               a thin, dim, solid red circle round the ship (steady: "no shield"); a hit on the hull flashes red where it landed.
//   coming back        the steady ring is back (the arc short, in its band's colour) and fills; gone when it is full.
// LOOKS ONLY: the shield's and the hull's numbers are read (src/campfshield.js); nothing of the sim is written, read back or changed. Pure: no Phaser, no page, no random number (the flicker and the spark
// are steps of the clock). The picture is src/campbubbledraw.js. The numbers are CAMP.bubble (set here). Switch: CAMP.flags.bubble (ON; set here), ?bubble=0 in the address: the look of before (his fighter's
// shield arc is src/campjuiceshield.js's again). tests/bubble.mjs.
//   campBubbleOn()                        the switch
//   campBubbleBand(frac)                  'blue' | 'amber' | 'red' from the shield left (0 to 1)          campBubbleColor(frac)   that band's colour
//   campBubbleFlick(frac, now)            1, or the low value of the flicker: only under `red`, in steps of the clock
//   campBubbleTrack(M, frac, now)         the note of his shield from frame to frame (M: { was, brokeAt, n }): true ONCE when it crosses to nothing
//   campBubbleRing(frac, now, out)        the steady ring: out = { on (under full and over nothing), dim (the whole circle's strength), a (the bright arc's, with the flicker), arc (0 to 1: its share of the circle, from the top, clockwise) }
//   campBubbleArcAt(age, out)             the arc of a hit at an age: out = { a, half (rad each side), dot (the white flash's radius, screen px) }
//   campBubbleBreakAt(age, out)           the break at an age: out = { a, k (the shards' distance over the bubble's radius), ring: { a, k } }
//   campBubbleDown(shieldFrac, out)       the ring while the shield is at nothing: out = { on, a, w }: one thin, dim, solid red whole circle, steady. It says "no shield" and nothing else
// THE RING IS ONLY EVER THE SHIELD (Troy, 22 Dec 2026, after flying the dashed hull gauge: "the dashed red .. thats confusing.. think that the hull damage should be represented by smoke and fire",
// "dim red.. but not dashed"; option b of the mock). The ring never shows the hull: no dashes, no pulse, no length that changes. THE HULL IS THE SHIP:
//   HIS SHIP WEARS THE DAMAGE    the same stage function and the same drawing as the pirates' (src/campwreckstage.js, src/campwreckdraw.js, with his fighter as the subject: campWreckOwn asks
//                                campBubbleWears), by ITS OWN, EARLIER lines (CAMP.wreck.own: 90, 65, 40 and 20% of the hull). NOT for him: the rocking picture and the stuttering engine (he is flying
//                                it), and his death is not staged (a kill's spin is the hostiles' only). It needs the pirates' look on as well (?wreck=0 takes it off him too).
//   campBubbleWears(C, me)                       does his fighter wear its damage now
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.bubble === undefined) CAMP.flags.bubble = true;
if (typeof CAMP === 'object' && CAMP && CAMP.bubble === undefined) CAMP.bubble = {   // PICTURE ONLY: no rule of the sim reads these. Sizes are screen px, times ms
  k: 1.15, min: 19,                          // the bubble's radius over the ship's drawn length; never under this many screen px
  hitMs: 450,                                // a hit flares its arc this long
  ring: { w: 2.5, dim: 0.16, a: 0.75, segs: 48 },   // the steady ring under full: its one width, the dim whole circle's strength, the bright arc's, the pieces a whole circle is drawn in
  amber: 0.6, red: 0.3,                      // blue over `amber` of the shield, amber down to `red`, red under it
  colors: { blue: 0x7fe9ff, amber: 0xffc85a, red: 0xff5a5a },
  flick: { ms: 105, low: 0.35 },             // under `red` the bubble flickers: steps this long, down to this share
  arc: { half: [0.25, 0.7], w: 4, dot: 4, segs: 8 },   // the arc where the shot landed: rad each side, at the hit and as it fades (it spreads); its width; the white flash's radius; the pieces it is drawn in
  brk: { ms: 700, shards: 14, span: 0.1, grow: 2.3, w: 2.5, ring: { ms: 420, grow: 1.8, w: 2 } },   // the break: the shards (each `span` rad each side) fly from the bubble's radius to `grow` times it; the one white ring
  down: { w: 2, a: 0.32 },                   // while the shield is at nothing: the whole red circle's width and its one strength (steady)
  hull: { ms: 160, r: 6, color: 0xff5a5a },  // a hit on the bare hull: a red flash at the point, this long
  wear: true                                 // his ship wears its damage as the pirates do (false: not)
};
function campBubbleAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]bubble=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campBubbleOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.bubble === true && typeof CAMP.bubble === 'object' && !!CAMP.bubble && !campBubbleAddrOff();
function campBubbleBand(frac) { const B = CAMP.bubble, f = +frac; return f > B.amber ? 'blue' : f >= B.red ? 'amber' : 'red'; }
const campBubbleColor = frac => CAMP.bubble.colors[campBubbleBand(frac)];
function campBubbleFlick(frac, now) { const B = CAMP.bubble, f = +frac; if (!(f > 0) || !(f < B.red)) return 1; return Math.floor((+now || 0) / B.flick.ms) % 2 === 0 ? 1 : B.flick.low; }
function campBubbleTrack(M, frac, now) {
  if (!M) return false; const f = +frac > 0 ? +frac : 0, was = M.was;
  M.was = f;
  if (was === undefined || was === null) { if (!(f > 0)) M.brokeAt = -1e9; return false; } // the first sight of it: nothing has happened yet
  if (was > 0 && f <= 0) { M.brokeAt = +now || 0; M.n = (M.n | 0) + 1; return true; }
  return false;
}
function campBubbleRing(frac, now, out) {
  const o = out || {}; o.on = false; o.dim = 0; o.a = 0; o.arc = 0;
  if (!campBubbleOn()) return o; const f = +frac; if (!(f > 0) || !(f < 1)) return o; // full: nothing; down: the dim red circle is shown instead
  const K = CAMP.bubble.ring; o.on = true; o.dim = K.dim; o.a = K.a * campBubbleFlick(f, now); o.arc = f; return o;
}
function campBubbleArcAt(age, out) {
  const o = out || {}; o.a = 0; o.half = 0; o.dot = 0; if (!campBubbleOn()) return o;
  const B = CAMP.bubble, ms = +B.hitMs; if (!(age >= 0) || age >= ms) return o;
  const u = 1 - age / ms; o.a = u; o.half = B.arc.half[1] + (B.arc.half[0] - B.arc.half[1]) * u; o.dot = B.arc.dot * u; return o;
}
function campBubbleBreakAt(age, out) {
  const o = out || {}; o.a = 0; o.k = 1; const ring = o.ring || (o.ring = { a: 0, k: 1 }); ring.a = 0; ring.k = 1; if (!campBubbleOn()) return o;
  const K = CAMP.bubble.brk; if (!(age >= 0) || age >= K.ms) return o;
  const q = age / K.ms; o.a = 1 - q; o.k = 1 + (K.grow - 1) * (1 - (1 - q) * (1 - q));
  if (age < K.ring.ms) { const r = age / K.ring.ms; ring.a = 1 - r; ring.k = 1 + (K.ring.grow - 1) * (1 - Math.pow(1 - r, 3)); }
  return o;
}
function campBubbleDown(shieldFrac, out) {
  const o = out || {}; o.on = false; o.a = 0; o.w = 0;
  if (!campBubbleOn() || +shieldFrac > 0) return o; const D = CAMP.bubble.down; o.on = true; o.a = +D.a; o.w = +D.w; return o;
}
const campBubbleWears = (C, me) => !!me && me.hp > 0 && campBubbleOn() && CAMP.bubble.wear === true && typeof campJuiceOn === 'function' && campJuiceOn('bubble');
