// ---------- HE SEES AN ENEMY GOING DOWN AS HE HITS IT: the rule (Troy, 22 Dec 2026: he "wants to SEE an enemy going down as he hits it (hull bar on hit, smoke, damage)") ----------
// Before (all of it still there): a hit on a hostile throws sparks and chips, a hostile under half its hull smokes and under a quarter burns, and a kill breaks and goes up (src/camppunch.js); the pirates' own
// pictures scorch under half (src/campnicefoes.js). HOW MUCH an enemy had left was only in the HOSTILES panel in the corner.
// Now this file says WHAT is shown, and src/camphitbardraw.js only draws it:
//   THE BAR     a hit of the fighter HE flies on a hostile puts a small thin hull bar just over that ship, about as wide as the ship. It stays `hold` ms after the last hit, then fades over `fade` ms.
//               Green over `amber` of the hull, amber down to `red`, red under it. What the hit took is a WHITE piece at the bar's end that waits `drainHold` ms and drains away over `drain` ms: each hit
//               is a bite. A ship with a shield has a second, thinner, cool blue bar over the first.
//   HIS TARGET  a hit of anyone on his side (the wing, the cruiser) on the hostile he has picked with Tab shows the same bar. A hit of theirs on any other ship shows none; if that ship has a bar up
//               from his own hits, the bar follows the hull and is not kept up any longer for it.
//   THE HULL    is the share the game itself has: hp over the whole hull. With CAMP.flags.hardfight a hit is worth less and the hull number is the same, so the bite is exactly what the hit took of the kill.
//   A KILL      the bar empties and goes in `killMs`, inside the quarter second the ship breaks in (CAMP.punch.kill.breakMs): it is never left over the blast.
//   NEAR DEATH  a hostile under `wobble.under` of its hull rocks a few degrees from side to side with a small uneven shudder: its PICTURE only (the ship's own heading, place and hit circle are the sim's).
//               A pirate that wears its solid picture (src/campnicefoes.js) also burns there: one small flame on its ember, never steady (src/camppunchdraw.js leaves its own two fires off those).
//   CALM        no hit, no bar: a ship nobody is shooting at wears nothing. Flat bars only: no ring, no bracket, no number (Troy took the rings off on 4 Dec 2026 and the aim ring on 20 Dec).
// With reduced motion: the bar is the new length at once (no white piece, nothing drains), nothing rocks, and the flame stands still.
// PURE: no Phaser, no page, and no random number of the sim or of the page (the shudder is campHitBarJit of a count). Nothing of the sim is read or written here: the caller gives the numbers.
// The numbers are CAMP.hitbar. Switch: CAMP.flags.hitbar (ON), ?hitbar=0 in the address (and ?juice=0, in the picture's file): every answer here is zero or null. tests/hitbar.mjs.
//   campHitBarOn()                                   the switch (the flag, its numbers, and no ?hitbar=0)
//   campHitBarCap()                                  the most bars that are ever up at once (never over 8)
//   campHitBarNew()                                  a fresh memory S for one battle: S.bars, `cap` records made once
//   campHitBarShows(mine, own, target)               does this hit show a bar: his own shot, or his side's on his Tab target
//   campHitBarFrac(hp, maxHp)                        the hull as a share, 0 to 1, as the game has it
//   campHitBarBand(frac)                             0 green, 1 amber, 2 red
//   campHitBarColor(frac)                            that band's colour
//   campHitBarHit(S, now, id, before, after, sh0, sh1, show, still)   a hit at `now` ms that took the hull share from `before` to `after` (and the shield's from sh0 to sh1; -1: it has none): the bar, or null
//   campHitBarKill(S, now, id, still)                that ship died: its bar empties and goes; the bar, or null when it had none
//   campHitBarAlpha(b, now, still)                   0 to 1: how much of the bar is there at `now` (0: it is free)
//   campHitBarAt(b, now, still, out)                 the bar at `now`: out = { a, frac, top (the white piece runs from frac to top), color, sh (-1: none), shTop }
//   campHitBarWidth(lenPx)                           the bar's width on the screen for a ship that long on the screen
//   campHitBarFire(frac, now, n, still, out)         the flame of a pirate near death: out = { a, r (a share of the ship's length) }
//   campHitBarWobble(frac, now, n, still, out)       a hostile's picture near death: out = { rot (rad), dx, dy (screen px) }; n: a number of the ship's own, so two ships do not rock as one
function campHitBarAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]hitbar=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campHitBarOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.hitbar === true && typeof CAMP.hitbar === 'object' && !!CAMP.hitbar && !campHitBarAddrOff();
const campHitBarJit = (n, k) => { const x = Math.sin((+n || 0) * 57.2137 + (+k || 0) * 83.171 + 0.7719) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
const campHitBar01 = v => (v > 0 ? (v < 1 ? v : 1) : 0);
const campHitBarCap = () => (campHitBarOn() ? Math.max(0, Math.min(8, CAMP.hitbar.cap | 0)) : 0); // (the hard top: a table that asks for more gets 8)
const campHitBarBlank = b => { b.id = ''; b.hitAt = -1e9; b.frac = 1; b.top = 1; b.biteAt = -1e9; b.sh = -1; b.shTop = -1; b.shAt = -1e9; b.deadAt = -1e9; return b; };
function campHitBarNew() { const bars = [], n = campHitBarCap(); for (let i = 0; i < n; i++) bars.push(campHitBarBlank({ x: 0, y: 0, len: 0 })); return { bars }; }
const campHitBarShows = (mine, own, target) => !!mine || (!!own && !!target);
const campHitBarFrac = (hp, maxHp) => campHitBar01((+hp || 0) / (+maxHp > 0 ? +maxHp : +hp > 0 ? +hp : 1));
function campHitBarBand(frac) { if (!campHitBarOn()) return 0; const K = CAMP.hitbar, f = +frac; return f > K.amber ? 0 : f >= K.red ? 1 : 2; }
function campHitBarColor(frac) { if (!campHitBarOn()) return 0; const c = CAMP.hitbar.colors; return [c.green, c.amber, c.red][campHitBarBand(frac)]; }
function campHitBarAlpha(b, now, still) {
  if (!b || !b.id || !campHitBarOn()) return 0;
  const K = CAMP.hitbar;
  if (b.deadAt > -1e8) { const age = now - b.deadAt, ms = +K.killMs; if (!(ms > 0) || !(age >= 0) || age >= ms) return 0; const q = age / ms; return still ? 1 : 1 - q * q; } // a kill: it goes with the break
  const age = now - b.hitAt; if (!(age >= 0)) return 0;
  if (age < K.hold) return 1;
  return K.fade > 0 && age < K.hold + K.fade ? 1 - (age - K.hold) / K.fade : 0;
}
// where the white piece ends now: it waits, then drains down to what is left (a kill: it drains at once, inside the time the bar has)
function campHitBarDrain(top, frac, at, now, still, dead) {
  if (still || !(top > frac)) return frac;
  const K = CAMP.hitbar, wait = dead ? 0 : +K.drainHold || 0, ms = dead ? (+K.killMs || 0) * 0.7 : +K.drain, age = now - at;
  if (!(age >= 0)) return frac;
  if (age < wait) return top;
  if (!(ms > 0) || age >= wait + ms) return frac;
  const q = (age - wait) / ms; return frac + (top - frac) * (1 - q) * (1 - q);
}
function campHitBarFind(S, id) { if (S && id) for (let i = 0; i < S.bars.length; i++) if (S.bars[i].id === id) return S.bars[i]; return null; }
function campHitBarTake(S, now, still) { // a free record, or the one whose last hit is the oldest: the cap is hard
  let best = null;
  for (let i = 0; i < S.bars.length; i++) { const b = S.bars[i]; if (!(campHitBarAlpha(b, now, still) > 0)) return campHitBarBlank(b); if (!best || b.hitAt < best.hitAt) best = b; }
  return best ? campHitBarBlank(best) : null;
}
function campHitBarHit(S, now, id, before, after, sh0, sh1, show, still) {
  if (!S || !id || !campHitBarOn()) return null;
  let b = campHitBarFind(S, id); const f0 = campHitBar01(before), f1 = campHitBar01(after), shield = sh1 >= 0;
  if (b && (b.deadAt > -1e8 || !(campHitBarAlpha(b, now, still) > 0))) { if (b.deadAt > -1e8 && campHitBarAlpha(b, now, still) > 0) return null; campHitBarBlank(b); b = null; } // (a dead ship's bar is on its way out: nothing more happens to it)
  if (!b) {
    if (!show) return null; // not his hit and not his target: no bar comes up for it
    b = campHitBarTake(S, now, still); if (!b) return null;
    b.id = id; b.frac = f0; b.top = f0; b.sh = shield ? campHitBar01(sh0 >= 0 ? sh0 : sh1) : -1; b.shTop = b.sh;
  }
  if (f1 < b.frac || f1 < f0) { b.top = Math.max(campHitBarDrain(b.top, b.frac, b.biteAt, now, still, false), f0, f1); b.biteAt = now; } // the bite: on top of what is left of the last one
  b.frac = f1; if (b.top < f1) b.top = f1; // (mended a little: the bar is longer, with no white)
  if (shield) { const s1 = campHitBar01(sh1), s0 = campHitBar01(sh0 >= 0 ? sh0 : sh1), had = b.sh >= 0 ? b.sh : s0; if (s1 < had || s1 < s0) { b.shTop = Math.max(campHitBarDrain(b.shTop, had, b.shAt, now, still, false), s0, s1); b.shAt = now; } b.sh = s1; if (b.shTop < s1) b.shTop = s1; }
  else { b.sh = -1; b.shTop = -1; }
  if (show) b.hitAt = now;
  return b;
}
function campHitBarKill(S, now, id, still) {
  if (!S || !id || !campHitBarOn()) return null;
  const b = campHitBarFind(S, id); if (!b || b.deadAt > -1e8 || !(campHitBarAlpha(b, now, still) > 0)) return null;
  b.top = Math.max(campHitBarDrain(b.top, b.frac, b.biteAt, now, still, false), b.frac); b.frac = 0; b.biteAt = now; b.deadAt = now;
  if (b.sh >= 0) { b.shTop = Math.max(campHitBarDrain(b.shTop, b.sh, b.shAt, now, still, false), b.sh); b.sh = 0; b.shAt = now; }
  return b;
}
function campHitBarAt(b, now, still, out) {
  const o = out || {}; o.a = 0; o.frac = 0; o.top = 0; o.color = 0; o.sh = -1; o.shTop = -1;
  const a = campHitBarAlpha(b, now, still); if (!(a > 0)) return o;
  const dead = b.deadAt > -1e8;
  o.a = a; o.frac = b.frac; o.top = campHitBarDrain(b.top, b.frac, b.biteAt, now, still, dead); o.color = campHitBarColor(dead ? 0 : b.frac);
  if (b.sh >= 0) { o.sh = b.sh; o.shTop = campHitBarDrain(b.shTop, b.sh, b.shAt, now, still, dead); }
  return o;
}
function campHitBarWidth(lenPx) { if (!campHitBarOn()) return 0; const W = CAMP.hitbar.w; return Math.max(+W.min, Math.min(+W.max, (+lenPx || 0) * +W.k)); }
function campHitBarWobble(frac, now, n, still, out) {
  const o = out || {}; o.rot = 0; o.dx = 0; o.dy = 0;
  if (still || !campHitBarOn()) return o;
  const W = CAMP.hitbar.wobble, f = +frac; if (!W || W.on !== true || !(f > 0) || !(f < W.under)) return o;
  const t = +now || 0, ph = campHitBarJit(n, 3) * Math.PI, deep = 0.6 + 0.4 * campHitBar01(1 - f / W.under); // it rocks harder the less it has left
  const beat = W.shudderMs > 0 ? Math.floor(t / W.shudderMs) : 0, rad = Math.PI / 180;
  // the rock: a slow swing with a second, uneven one over it (never a clean sine), and a small kick that changes every beat
  o.rot = deep * rad * (W.deg * (0.7 * Math.sin(2 * Math.PI * t / W.ms + ph) + 0.3 * Math.sin(2 * Math.PI * t / (W.ms * 0.37) + ph * 2.1)) + W.kick * campHitBarJit(beat, n));
  o.dx = deep * W.px * campHitBarJit(beat, n + 11); o.dy = deep * W.px * campHitBarJit(beat, n + 23);
  return o;
}
function campHitBarFire(frac, now, n, still, out) {
  const o = out || {}; o.a = 0; o.r = 0;
  if (!campHitBarOn()) return o;
  const F = CAMP.hitbar.fire, W = CAMP.hitbar.wobble, f = +frac; if (!F || F.on !== true || !W || !(f > 0) || !(f < W.under)) return o;
  const beat = F.ms > 0 ? Math.floor((+now || 0) / F.ms) : 0, k = still ? 0.5 : campHitBarJit(beat, (+n || 0) + 41) * 0.5 + 0.5; // (a fire: never out, never steady; with reduced motion a steady light)
  o.a = F.a * (0.55 + 0.45 * k); o.r = F.r[0] + (F.r[1] - F.r[0]) * k; return o;
}
