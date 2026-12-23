// ---------- A BLAST THROWS A SHOCKWAVE, AND A BIG SHIP'S SHAKES THE VIEW: the rule (Troy, 22 Dec 2026, going to sleep: "improvements ... fire.. smoke"; "build the safe ones", item 4) ----------
// Before (all still there): a kill breaks, spins and goes up in a core, a thick ring, a glow and sparks (src/camppunch.js, src/campwreckstage.js), its wreckage is thrown out, 6 to 12 pieces that drift, turn
// and fade in about two seconds (src/campjuicewreck.js), and the view is kicked a pixel or two for a kill beside him. A big ship's end was the same picture, larger, and the view stood still.
// Now, on top of that and nothing of it replaced:
//   THE SHOCKWAVE   every ship that goes up throws ONE THIN RING that runs out fast and far (to `ring.r[1]` half lengths of the ship in `ring.ms`), thinning and fading as it goes: the blast is felt past the
//                   glow. A big ship throws a second one a moment behind the first.
//   THE SHAKE       ONLY for a BIG ship (the cruiser, the mothership, a freighter: `big`), a short, small shake of the view of the world: `shake.ms` (under 0.35 s), a few px, weaker the farther from the
//                   middle of the view it died, none past `shake.far`. Only in flight: never on the map, with an order list open, on a card, in the pause, or with reduced motion. A fighter's death never
//                   shakes it (the small kick of a kill beside him is the punch look's own, as before). The page's panels are not part of the world's view and do not move.
// The debris asked for is the wreckage that is already there (src/campjuicewreck.js): no second set of pieces is made.
// LOOKS ONLY. Pure: no Phaser, no page, no random number; nothing of the sim is read or written here (the caller gives the numbers). The picture is src/campblastdraw.js.
// The numbers are CAMP.blast (set here). Switch: CAMP.flags.blast (ON; set here), ?blast=0 in the address: every answer is zero. tests/blast.mjs.
//   campBlastOn()                          the switch
//   campBlastBig(kind, big)                is this a big ship's end (the sim's own `big` of a boom, or a kind of the list)
//   campBlastRingAt(age, big, n, out)      the n-th ring (0, or 1: a big ship's second) at an age: out = { a, r (times the ship's half length), w (screen px) }
//   campBlastShake(kind, big, far, ok, still, out)   the shake of a ship's end `far` screen px from the middle of the view: out = { ms, px }; ok: he is in flight with nothing open
//   campBlastCaps()                        the most rings kept at once
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.blast === undefined) CAMP.flags.blast = true;
if (typeof CAMP === 'object' && CAMP && CAMP.blast === undefined) CAMP.blast = {   // PICTURE ONLY: no rule of the sim reads these. Sizes are screen px or times the ship's half length, times ms
  ring: { ms: 620, r: [1.1, 6.2], w: [1.8, 0.6], a: 0.75, color: 0xfff1d6 },   // the thin ring: its life, its radius from and to, its width from and to, its strength at first
  big: ['carrier', 'mother', 'freighter'],   // the kinds whose end is a big ship's (with the sim's own `big`)
  bigRing: { k: 1.5, ms: 1.6, gap: 160, second: 0.7 },   // a big ship's: times the radius, times the life; its second ring starts this many ms later and reaches this share of the first
  shake: { ms: 300, px: 6, cap: 8, near: 500, far: 1500 },   // the shake: its time, its px at the middle of the view (never over `cap`), full within `near` screen px of the middle, none past `far`
  least: 11, cap: 8                          // the half length is never taken as under this many screen px; the most rings kept
};
function campBlastAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]blast=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campBlastOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.blast === true && typeof CAMP.blast === 'object' && !!CAMP.blast && !campBlastAddrOff();
const campBlastBig = (kind, big) => campBlastOn() && (big === true || CAMP.blast.big.indexOf(kind) >= 0);
function campBlastRingAt(age, big, n, out) {
  const o = out || {}; o.a = 0; o.r = 0; o.w = 0; if (!campBlastOn()) return o;
  const K = CAMP.blast, R = K.ring, B = K.bigRing, second = (n | 0) === 1; if (second && !big) return o;
  const ms = R.ms * (big ? B.ms : 1), t = age - (second ? B.gap : 0); if (!(ms > 0) || !(t >= 0) || t >= ms) return o;
  const q = t / ms, e = 1 - Math.pow(1 - q, 3), k = (big ? B.k : 1) * (second ? B.second : 1); // (fast at first, then it slows)
  o.a = R.a * (1 - q) * (1 - q) * (second ? 0.7 : 1); o.r = (R.r[0] + (R.r[1] - R.r[0]) * e) * k; o.w = R.w[0] + (R.w[1] - R.w[0]) * q; return o;
}
function campBlastShake(kind, big, far, ok, still, out) {
  const o = out || {}; o.ms = 0; o.px = 0;
  if (!campBlastOn() || !ok || still || !campBlastBig(kind, big)) return o;
  const S = CAMP.blast.shake, d = Math.max(0, +far || 0), k = d <= S.near ? 1 : d >= S.far ? 0 : 1 - (d - S.near) / (S.far - S.near); if (!(k > 0)) return o;
  o.ms = Math.min(340, Math.max(0, +S.ms)); o.px = Math.min(+S.cap, +S.px * k); return o;
}
const campBlastCaps = () => (campBlastOn() ? Math.max(0, Math.min(16, CAMP.blast.cap | 0)) : 0);
