// ---------- A MISSILE LEAVES A THIN LINE OF SMOKE ALONG THE WAY IT CAME: the rule (Troy, 22 Dec 2026, going to sleep: "improvements ... fire.. smoke"; "build the safe ones", item 5) ----------
// Before: a missile was a white dart with a short straight tail that turned with it (src/shiplookfx.js), and the homing pulse of the fighter's Z volley (src/camplockon.js) was a bolt like any other: the curve
// each flew to its target was gone the moment it was flown.
// Now each missile (the cruiser's, C.rockets) and each homing pulse (a bolt with a ship of its own to find) leaves a THIN LINE OF SMOKE along the curved way it came: thin and clear at the missile, wider and
// fainter behind, each part gone `ms` (about a second) after it was laid. A missile that went off or ran out leaves its line to fade.
// CAPPED: a line is at most `pts` points (a ring: the oldest is written over), at most `cap` lines at once (more missiles than that: the rest have none), and a point is laid only every `every` ms.
// LOOKS ONLY. Pure: no Phaser, no page, no random number. Nothing of the sim is read or written here: the caller gives a place and the clock. The picture is src/campmtraildraw.js.
// With reduced motion: none. The numbers are CAMP.mtrail (set here). Switch: CAMP.flags.mtrail (ON; set here), ?mtrail=0 in the address: nothing. tests/mtrail.mjs.
//   campMtrailOn()                    the switch
//   campMtrailNew()                   one line's memory T: three rings of `pts` numbers (x, y, the clock), made once
//   campMtrailClear(T)                it is empty again (the record is used for another missile)
//   campMtrailPush(T, x, y, t)        the missile is here at the clock t (ms): a new point when the last is `every` old; a jump cuts the line; true when a point was laid
//   campMtrailCount(T, t)             how many points are still young enough to show at t
//   campMtrailPoint(T, k, out)        the k-th point from the newest (0): out = { x, y, t }
//   campMtrailAt(age, out)            the smoke at an age: out = { a, w (screen px) }; a is 0 when it is gone
//   campMtrailCaps(out)               out = { pts, cap }
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.mtrail === undefined) CAMP.flags.mtrail = true;
if (typeof CAMP === 'object' && CAMP && CAMP.mtrail === undefined) CAMP.mtrail = {   // PICTURE ONLY: no rule of the sim reads these. Sizes are screen px, times ms
  ms: 1000,                                  // a part of the line is gone this long after it was laid
  every: 28,                                 // ms between two points
  pts: 40, cap: 24,                          // points a line keeps at most; lines at once
  w: [1.3, 3.4], a: 0.5,                     // its width at the missile and at its end (smoke spreads); its strength at the missile
  color: 0xb4c0cf, pulse: 0x9fd9c6,          // a missile's smoke (grey-blue); a homing pulse's vapour (a pale mint, the colour of his own fire, greyed)
  jump: 260,                                 // a missile that moved more than this between two frames was put somewhere: the line is cut
  depth: 3.8                                 // over the world and the engine trails, under the ships and the shots
};
function campMtrailAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]mtrail=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campMtrailOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.mtrail === true && typeof CAMP.mtrail === 'object' && !!CAMP.mtrail && !campMtrailAddrOff();
function campMtrailCaps(out) { const o = out || {}; o.pts = 0; o.cap = 0; if (!campMtrailOn()) return o; o.pts = Math.max(2, Math.min(64, CAMP.mtrail.pts | 0)); o.cap = Math.max(0, Math.min(32, CAMP.mtrail.cap | 0)); return o; }
function campMtrailNew() { const n = Math.max(2, Math.min(64, (typeof CAMP === 'object' && CAMP && CAMP.mtrail ? CAMP.mtrail.pts : 40) | 0)); return { x: new Float64Array(n), y: new Float64Array(n), t: new Float64Array(n), n: 0, head: -1, lx: 0, ly: 0, seen: -1, key: null, color: 0 }; }
function campMtrailClear(T) { if (T) { T.n = 0; T.head = -1; T.seen = -1; T.key = null; } return T; }
function campMtrailPush(T, x, y, t) {
  if (!T || !campMtrailOn()) return false; const K = CAMP.mtrail, N = T.x.length;
  if (!isFinite(x) || !isFinite(y) || !isFinite(t)) { T.n = 0; T.head = -1; return false; }
  if (T.n > 0 && (Math.hypot(x - T.lx, y - T.ly) > K.jump || t < T.t[T.head])) { T.n = 0; T.head = -1; } // put somewhere, or a clock that ran back: a new line
  T.lx = x; T.ly = y;
  if (T.n > 0 && t - T.t[T.head] < K.every) return false;
  T.head = (T.head + 1) % N; T.x[T.head] = x; T.y[T.head] = y; T.t[T.head] = t; if (T.n < N) T.n++;
  return true;
}
function campMtrailCount(T, t) {
  if (!T || !campMtrailOn()) return 0; const ms = +CAMP.mtrail.ms, N = T.x.length; let k = 0;
  while (k < T.n && t - T.t[(T.head - k + N * 2) % N] < ms) k++;
  return k;
}
function campMtrailPoint(T, k, out) { const o = out || {}, N = T.x.length, i = (T.head - k + N * 2) % N; o.x = T.x[i]; o.y = T.y[i]; o.t = T.t[i]; return o; }
function campMtrailAt(age, out) {
  const o = out || {}; o.a = 0; o.w = 0; if (!campMtrailOn()) return o;
  const K = CAMP.mtrail, ms = +K.ms; if (!(ms > 0) || !(age >= 0) || age >= ms) return o;
  const q = age / ms; o.a = K.a * (1 - q) * (1 - q * 0.5); o.w = K.w[0] + (K.w[1] - K.w[0]) * Math.sqrt(q); return o;
}
