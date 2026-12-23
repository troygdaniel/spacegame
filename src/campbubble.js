// ---------- HIS SHIELD IS A BUBBLE HE CAN SEE: the rule (Troy, 22 Dec 2026: "hales shields going down.. and being down.. would be good to see visually"; option A of the mock, "i like a") ----------
// On the fighter he flies only (the wing's fighters keep the short arc of src/campjuiceshield.js; the bars under his ship, src/campownbars.js, are as they were):
//   full, not hit      nothing is drawn.
//   a shield hit       the bubble lights for `hitMs` (under half a second): a ring round the ship, brightest in an arc where the shot landed, a small white flash at that point.
//                      While the shield is under full a very faint ring stays.
//   its colour         by the shield left: blue over `amber` (60%), amber down to `red` (30%), red under it, and under it the bubble flickers.
//   THE BREAK          the hit that takes the shield to nothing: the bubble flies apart in short arc shards, with one white ring that grows. Once for each time it goes down.
//   down               a thin dashed red ring pulses slowly round the ship, and the hull throws a spark now and then; a hit on the hull flashes red where it landed.
//   coming back        the ring fades in again in blue as the shield fills, and is gone when it is full.
// LOOKS ONLY: the shield's and the hull's numbers are read (src/campfshield.js); nothing of the sim is written, read back or changed. Pure: no Phaser, no page, no random number (the flicker and the spark
// are steps of the clock). The picture is src/campbubbledraw.js. The numbers are CAMP.bubble (set here). Switch: CAMP.flags.bubble (ON; set here), ?bubble=0 in the address: the look of before (his fighter's
// shield arc is src/campjuiceshield.js's again). tests/bubble.mjs.
//   campBubbleOn()                        the switch
//   campBubbleBand(frac)                  'blue' | 'amber' | 'red' from the shield left (0 to 1)          campBubbleColor(frac)   that band's colour
//   campBubbleFlick(frac, now)            1, or the low value of the flicker: only under `red`, in steps of the clock
//   campBubbleTrack(M, frac, now)         the note of his shield from frame to frame (M: { was, brokeAt, n }): true ONCE when it crosses to nothing
//   campBubbleRing(frac, hitAge, now)     the whole ring's strength: 0 at full and unhit; faint while under full; lit after a hit; 0 while down (the dashed ring is then shown)
//   campBubbleArcAt(age, out)             the arc of a hit at an age: out = { a, half (rad each side), dot (the white flash's radius, screen px) }
//   campBubbleBreakAt(age, out)           the break at an age: out = { a, k (the shards' distance over the bubble's radius), ring: { a, k } }
//   campBubbleDownAt(now, fast)           the dashed ring's strength while the shield is down (a slow pulse; `fast`: a quicker one)
//   campBubbleSparkDue(M, now)            is a spark of the bare hull due (and notes it)
// ONCE THE SHIELD IS DOWN, THE HULL (Troy, 22 Dec 2026: "once the shield goes down.. showing the hull progress would be good"; "build both"). Under the same switch:
//   THE RING IS THE HULL GAUGE   the dashed red ring of a shield that is down is as long as the hull that is left: it starts at the top and drains clockwise like a clock face (a whole hull is a whole
//                                ring, a quarter of the hull a quarter of it). Red; under `gauge.fast` (25%) it pulses faster. Only while the shield is at nothing; when it fills the bubble's rules are back.
//   HIS SHIP WEARS THE DAMAGE    the same stages and the same drawing as the pirates' (src/campwreckstage.js, src/campwreckdraw.js, with his fighter as the subject: campWreckOwn asks campBubbleWears):
//                                scorch under 75% of the hull, a thin smoke under 50%, fire and heavy smoke under 25%. NOT for him: the rocking picture and the stuttering engine (he is flying it), and
//                                his death is not staged (a kill's spin is the hostiles' only: his own goes as before). It needs the pirates' look on as well (?wreck=0 takes it off him too).
//   campBubbleGauge(shieldFrac, hullFrac, out)   out = { on (the gauge is shown), arc (0 to 1: the share of the ring drawn, from the top, clockwise), fast }
//   campBubbleWears(C, me)                       does his fighter wear its damage now
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.bubble === undefined) CAMP.flags.bubble = true;
if (typeof CAMP === 'object' && CAMP && CAMP.bubble === undefined) CAMP.bubble = {   // PICTURE ONLY: no rule of the sim reads these. Sizes are screen px, times ms
  k: 1.15, min: 19,                          // the bubble's radius over the ship's drawn length; never under this many screen px
  hitMs: 450, lit: 0.5, faint: 0.1,          // a hit lights it this long; the ring's strength at the hit (over the faint one); the faint ring while the shield is under full
  w: [1.5, 3.5],                             // the ring's width, empty to full
  amber: 0.6, red: 0.3,                      // blue over `amber` of the shield, amber down to `red`, red under it
  colors: { blue: 0x7fe9ff, amber: 0xffc85a, red: 0xff5a5a },
  flick: { ms: 105, low: 0.35 },             // under `red` the bubble flickers: steps this long, down to this share
  arc: { half: [0.25, 0.7], w: 4, dot: 4, segs: 8 },   // the arc where the shot landed: rad each side, at the hit and as it fades (it spreads); its width; the white flash's radius; the pieces it is drawn in
  brk: { ms: 700, shards: 14, span: 0.1, grow: 2.3, w: 2.5, ring: { ms: 420, grow: 1.8, w: 2 } },   // the break: the shards (each `span` rad each side) fly from the bubble's radius to `grow` times it; the one white ring
  down: { dashes: 22, share: 0.42, w: 1.5, a: [0.12, 0.5], ms: 1050, fastMs: 420, sparkMs: 900, spark: [9, 22] },   // while down: the dashed ring (how many dashes, the share of each step that is drawn), its strength from and to, a pulse's length (and the quick one's); ms between two sparks of the hull, how far one flies
  hull: { ms: 160, r: 6, color: 0xff5a5a },  // a hit on the bare hull: a red flash at the point, this long
  back: { a: 0.28 },                         // coming back: the blue ring's strength, falling to nothing as the shield fills
  gauge: { on: true, fast: 0.25 },           // the dashed ring is the hull's gauge (false: a whole ring, as the bubble alone had it); under this share of the hull it pulses fast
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
function campBubbleRing(frac, hitAge, now) {
  if (!campBubbleOn()) return 0; const B = CAMP.bubble, f = +frac; if (!(f > 0)) return 0;
  const act = hitAge >= 0 && hitAge < B.hitMs ? 1 - hitAge / B.hitMs : 0;
  if (!(f < 1) && !(act > 0)) return 0; // full and not hit: nothing
  const base = act > 0 ? B.faint + B.lit * act : Math.max(B.faint, B.back.a * (1 - f)); // lit by a hit; else the faint ring, a little stronger the emptier it is (it fades out as the shield fills)
  return base * campBubbleFlick(f, now);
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
function campBubbleDownAt(now, fast) {
  if (!campBubbleOn()) return 0; const D = CAMP.bubble.down, ms = fast ? D.fastMs : D.ms;
  return D.a[0] + (D.a[1] - D.a[0]) * (0.5 + 0.5 * Math.sin((+now || 0) / ms * Math.PI * 2));
}
function campBubbleSparkDue(M, now) { const ms = CAMP.bubble.down.sparkMs; if (!M || !(ms > 0)) return false; if (M.sparkAt !== undefined && now >= M.sparkAt && now - M.sparkAt < ms) return false; M.sparkAt = now; return true; }
function campBubbleGauge(shieldFrac, hullFrac, out) {
  const o = out || {}; o.on = false; o.arc = 1; o.fast = false;
  if (!campBubbleOn() || !CAMP.bubble.gauge || CAMP.bubble.gauge.on !== true || +shieldFrac > 0) return o;
  const h = +hullFrac; o.on = true; o.arc = h > 0 ? (h < 1 ? h : 1) : 0; o.fast = o.arc < CAMP.bubble.gauge.fast; return o;
}
const campBubbleWears = (C, me) => !!me && me.hp > 0 && campBubbleOn() && CAMP.bubble.wear === true && typeof campJuiceOn === 'function' && campJuiceOn('bubble');
