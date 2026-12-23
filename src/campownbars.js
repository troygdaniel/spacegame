// ---------- HIS OWN SHIELD AND HULL UNDER HIS SHIP WHILE HE IS UNDER FIRE: the rule (Troy, 22 Dec 2026: "show my shields/hull underneath my ship when they are under attack") ----------
// Before: how much the fighter he flies had left was on his tab at the left edge of the window (src/campcrewtabs.js) and, for a second and a half after a hit, a short hull arc under the ship
// (src/camphurtcues.js); his shield had no mark by the ship at all. With the pirates hitting harder he had to look away from the fight to read them.
// Now this file says WHAT is shown, and src/campownbarsdraw.js only draws it:
//   THE BARS    a hit on the fighter HE flies (on its shield or on its hull) puts two small thin bars just UNDER that ship, as wide as the hostile's bar over a ship he hits (src/camphitbar.js): the shield,
//               cool blue, over the hull, which is green over `amber` of it, amber down to `red`, red under it. They stay `hold` ms after the last hit, then fade over `fade` ms.
//   THE BITE    what a hit took is a WHITE piece at the bar's end that waits `drainHold` ms and drains away over `drain` ms, on the bar it came off.
//   TRUE        while they are up they follow what he has: a shield that fills again grows, a hull that is mended grows. That keeps them up no longer.
//   NO SHIELD   a fighter with no shield (src/campfshield.js gives the wing's fighters one on the lab and preview pages only) shows the hull bar alone. No shield is made up here.
//   CALM        no hit, no bars. Only the fighter he flies: the wing's fighters and the cruiser have none.
// With reduced motion: the bars are the new length at once (no white piece, nothing drains) and they go without a fade.
// PURE: no Phaser, no page, no random number. Nothing of the sim is read or written here: the caller gives the numbers. The numbers are CAMP.ownbars (the colours are the hostile bar's own, CAMP.hitbar.colors).
// Switch: CAMP.flags.ownbars (ON), ?ownbars=0 in the address (and ?juice=0, in the picture's file): every answer here is zero. tests/ownbars.mjs.
//   campOwnBarsOn()                                      the switch (the flag, its numbers, and no ?ownbars=0)
//   campOwnBarsNew()                                     a fresh memory S for one fighter
//   campOwnBarsHit(S, now, h0, h1, s0, s1, still)        a hit on him at `now` ms that took the hull share from h0 to h1 and the shield's from s0 to s1 (-1: he has none)
//   campOwnBarsFollow(S, now, h, s, still)               once a frame: what he has now (it moved with no hit: a mend, a shield filling); no bar is kept up for it
//   campOwnBarsAlpha(S, now, still)                      0 to 1: how much of the bars is there at `now`
//   campOwnBarsAt(S, now, still, out)                    the bars at `now`: out = { a, hull, hullTop (the white piece runs from hull to hullTop), color, sh (-1: none), shTop }
//   campOwnBarsBand(frac)                                0 green, 1 amber, 2 red
//   campOwnBarsWidth(lenPx)                              the bars' width on the screen for a ship that long on the screen
function campOwnBarsAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]ownbars=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campOwnBarsOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.ownbars === true && typeof CAMP.ownbars === 'object' && !!CAMP.ownbars && !campOwnBarsAddrOff();
const campOwnBars01 = v => (v > 0 ? (v < 1 ? v : 1) : 0);
const campOwnBarsNew = () => ({ hitAt: -1e9, hull: 1, hullTop: 1, hullAt: -1e9, sh: -1, shTop: -1, shAt: -1e9 });
function campOwnBarsBand(frac) { if (!campOwnBarsOn()) return 0; const K = CAMP.ownbars, f = +frac; return f > K.amber ? 0 : f >= K.red ? 1 : 2; }
function campOwnBarsAlpha(S, now, still) {
  if (!S || !campOwnBarsOn()) return 0;
  const K = CAMP.ownbars, age = now - S.hitAt; if (!(age >= 0)) return 0;
  if (age < K.hold) return 1;
  return !still && K.fade > 0 && age < K.hold + K.fade ? 1 - (age - K.hold) / K.fade : 0;
}
// where a white piece ends now: it waits, then drains down to what is left
function campOwnBarsDrain(top, frac, at, now, still) {
  if (still || !(top > frac)) return frac;
  const K = CAMP.ownbars, wait = +K.drainHold || 0, ms = +K.drain, age = now - at;
  if (!(age >= 0)) return frac;
  if (age < wait) return top;
  if (!(ms > 0) || age >= wait + ms) return frac;
  const q = (age - wait) / ms; return frac + (top - frac) * (1 - q) * (1 - q);
}
function campOwnBarsSet(S, now, h1, s1, h0, s0, still) {   // the shares he has now; a drop is a bite, on top of what is left of the last one
  const up = campOwnBarsAlpha(S, now, still) > 0, f1 = campOwnBars01(h1), f0 = Math.max(f1, campOwnBars01(h0));
  if (!up) { S.hull = f0; S.hullTop = f0; S.sh = s1 >= 0 ? Math.max(campOwnBars01(s1), campOwnBars01(s0)) : -1; S.shTop = S.sh; }   // (nothing was up: the bite is measured from what he had before this hit)
  if (f1 < S.hull) { S.hullTop = Math.max(campOwnBarsDrain(S.hullTop, S.hull, S.hullAt, now, still), S.hull); S.hullAt = now; }
  S.hull = f1; if (S.hullTop < f1) S.hullTop = f1;
  if (s1 >= 0) { const v = campOwnBars01(s1), had = S.sh >= 0 ? S.sh : v; if (v < had) { S.shTop = Math.max(campOwnBarsDrain(S.shTop, had, S.shAt, now, still), had); S.shAt = now; } S.sh = v; if (S.shTop < v) S.shTop = v; }
  else { S.sh = -1; S.shTop = -1; }
}
function campOwnBarsHit(S, now, h0, h1, s0, s1, still) {
  if (!S || !campOwnBarsOn()) return false;
  campOwnBarsSet(S, now, h1, s1, h0, s0, still); S.hitAt = now; return true;
}
function campOwnBarsFollow(S, now, h, s, still) {
  if (!S || !campOwnBarsOn() || !(campOwnBarsAlpha(S, now, still) > 0)) return false;
  campOwnBarsSet(S, now, h, s, h, s, still); return true;
}
function campOwnBarsAt(S, now, still, out) {
  const o = out || {}; o.a = 0; o.hull = 0; o.hullTop = 0; o.color = 0; o.sh = -1; o.shTop = -1;
  const a = campOwnBarsAlpha(S, now, still); if (!(a > 0)) return o;
  const c = (CAMP.hitbar && CAMP.hitbar.colors) || {};
  o.a = a; o.hull = S.hull; o.hullTop = campOwnBarsDrain(S.hullTop, S.hull, S.hullAt, now, still); o.color = [c.green, c.amber, c.red][campOwnBarsBand(S.hull)];
  if (S.sh >= 0) { o.sh = S.sh; o.shTop = campOwnBarsDrain(S.shTop, S.sh, S.shAt, now, still); }
  return o;
}
function campOwnBarsWidth(lenPx) { if (!campOwnBarsOn()) return 0; const W = CAMP.ownbars.w; return Math.max(+W.min, Math.min(+W.max, (+lenPx || 0) * +W.k)); }
