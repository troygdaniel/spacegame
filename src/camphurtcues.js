// ---------- EVERY HIT ON HIS FIGHTER IS FELT, AND A BADLY HURT ONE LOOKS IT: the rule (Troy, 21 Dec 2026: "need more visual cues that hale is sufferning damage") ----------
// Before: a hit on the fighter he flies blinked it pink for 90 ms, shook the view about 4 px whatever the hit took, and lit a red glow at one side of the window (src/campjuiceedge.js); his own bars are no longer in
// the middle (src/campspeechlow.js: they are a thin bar on his tab at the left edge), so with the pirates hitting harder (src/camptoughpirates.js) he could lose his hull without feeling it.
// Now this file says WHAT is shown for a hit and for a hull share, and src/camphurtcuesdraw.js only draws it:
//   A HIT      the ship flashes white then red; sparks fly from the side the shot came from; the whole edge of the window goes red, more for a bigger hit, and under fire the red STACKS up to a cap instead of
//              blinking; the view shakes by the size of the hit; a short hull arc shows under the ship, white for a moment, then green, amber (under `low`) or red (under `bad`).
//   HURT       under `low` the arc stays, faint and amber. Under `bad` it stays red, and the edge of the window and the ship keep a slow red pulse. (The smoke at the same marks is src/campjuicehurt.js.)
//   CALM       with the hull over `low` and no hit for a second and a half: nothing at all.
// A hit the shield took whole: a small shake only (the shield's own arc is src/campjuiceshield.js). With reduced motion: no shake, no sparks, and the pulse stands still at its middle.
// PURE: no Phaser, no page, no random number (the sparks' spread is campHurtCuesJit of their own count), and nothing of the sim is read or written here: the caller gives the numbers. The numbers are CAMP.hurtcues.
// Switch: CAMP.flags.hurtcues (ON), ?hurtcues=0 in the address: every answer here is zero. tests/hurtcues.mjs.
//   campHurtCuesOn()                              the switch (the flag, its numbers, and no ?hurtcues=0)
//   campHurtCuesNew()                             a fresh memory S for one battle
//   campHurtCuesBig(share)                        0 to 1: how big a hit that took `share` of the whole hull is
//   campHurtCuesLevel(frac)                       0 whole enough (or gone), 1 hurt (under `low`), 2 badly hurt (under `bad`)
//   campHurtCuesHit(S, now, share, a, hull, still) a hit at `now` ms: S is written and S.cue answered: { k (strength 0 to 1), sparks (how many), shakePx, shakeMs }
//   campHurtCuesAt(S, now, frac, still, out)      what is on the screen at `now` for a hull at `frac`: out = { flash, flashColor, vig, bx, by, shake, level, smoke, read, readFlash, readColor, glow }
//   campHurtCuesJit(n)                            a number from -1 to 1 for the count n (the same for the same n)
function campHurtCuesAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]hurtcues=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campHurtCuesOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.hurtcues === true && typeof CAMP.hurtcues === 'object' && !!CAMP.hurtcues && !campHurtCuesAddrOff();
const campHurtCuesNew = () => ({ id: '', hp: 0, hitAt: -1e9, hitK: 0, vigAt: -1e9, vig0: 0, bx: 0, by: 0, shakeAt: -1e9, shakePx: 0, n: 0, cue: { k: 0, sparks: 0, shakePx: 0, shakeMs: 0 } });
const campHurtCuesJit = n => { const x = Math.sin((+n || 0) * 39.3468 + 2.9173) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
const campHurtCues01 = v => (v > 0 ? (v < 1 ? v : 1) : 0);
const campHurtCuesMix = (p, k) => +p[0] + (+p[1] - +p[0]) * k;
function campHurtCuesBig(share) { if (!campHurtCuesOn()) return 0; const b = +CAMP.hurtcues.big; return b > 0 ? campHurtCues01((+share || 0) / b) : 1; }
function campHurtCuesLevel(frac) { if (!campHurtCuesOn()) return 0; const K = CAMP.hurtcues, f = +frac; return !(f > 0) ? 0 : f < K.bad ? 2 : f < K.low ? 1 : 0; }
function campHurtCuesVig(S, now) { // the red a hit left at the edge, now: it falls away fast, then slowly
  if (!S || !campHurtCuesOn()) return 0;
  const ms = +CAMP.hurtcues.vig.ms, age = now - S.vigAt; if (!(ms > 0) || !(age >= 0) || age >= ms) return 0;
  const q = 1 - age / ms; return S.vig0 * q * q;
}
function campHurtCuesShakeLeft(S, now) { // screen px of the shake that is still running
  if (!S || !campHurtCuesOn()) return 0;
  const ms = +CAMP.hurtcues.shake.ms, age = now - S.shakeAt; return ms > 0 && age >= 0 && age < ms ? S.shakePx * (1 - age / ms) : 0;
}
function campHurtCuesHit(S, now, share, a, hull, still) {
  const cue = S.cue; cue.k = 0; cue.sparks = 0; cue.shakePx = 0; cue.shakeMs = 0;
  if (!campHurtCuesOn()) return cue;
  const K = CAMP.hurtcues, big = campHurtCuesBig(share), dir = typeof a === 'number' && isFinite(a);
  const k = hull ? campHurtCues01(+K.floor + (1 - K.floor) * big) : 0;
  cue.k = k;
  if (hull) {
    S.hitAt = now; S.hitK = k; S.n++;
    // the edge: this hit's red on top of what is left of the last, never over the cap (a burst holds near the cap: it does not blink)
    const left = campHurtCuesVig(S, now), add = campHurtCuesMix(K.vig.add, big), v = Math.min(+K.vig.cap, left + add), w = left + add;
    S.bx = w > 0 ? (S.bx * left + (dir ? Math.cos(a) : 0) * add) / w : 0; S.by = w > 0 ? (S.by * left + (dir ? Math.sin(a) : 0) * add) / w : 0; // the side it leans to: this shot's, weighed with the last ones'
    S.vig0 = v; S.vigAt = now;
    if (!still && dir) cue.sparks = Math.round(campHurtCuesMix(K.sparks.n, big));
  }
  // the shake: by the size of the hit; a weaker one does not cut a stronger one that has just begun
  const px = still ? 0 : Math.max(0, +K.shake.k || 0) * (hull ? campHurtCuesMix(K.shake.px, big) : +K.shake.px[0] * K.shieldK);
  if (px > 0 && px >= campHurtCuesShakeLeft(S, now)) { S.shakeAt = now; S.shakePx = px; cue.shakePx = px; cue.shakeMs = +K.shake.ms; }
  return cue;
}
function campHurtCuesZero(out) { out.flash = 0; out.flashColor = 0; out.vig = 0; out.bx = 0; out.by = 0; out.shake = 0; out.level = 0; out.smoke = 0; out.read = 0; out.readFlash = 0; out.readColor = 0; out.glow = 0; return out; }
function campHurtCuesAt(S, now, frac, still, out) {
  out = campHurtCuesZero(out || {});
  if (!S || !campHurtCuesOn()) return out;
  const K = CAMP.hurtcues, level = campHurtCuesLevel(frac), age = now - S.hitAt;
  out.level = level; out.smoke = level; // (the smoke itself is src/campjuicehurt.js's, at the same two marks)
  // the ship's flash: white, then red
  if (age >= 0 && age < K.flash.ms) { const q = age / K.flash.ms; out.flash = K.flash.a * (1 - q) * (0.6 + 0.4 * S.hitK); out.flashColor = q < K.flash.white ? K.flash.colorWhite : K.flash.colorRed; }
  // the slow pulse of a badly hurt ship: 0 to 1 (it stands at its middle with reduced motion)
  const beat = level >= 2 ? (still || !(K.pulse.ms > 0) ? 0.5 : 0.5 - 0.5 * Math.cos(2 * Math.PI * now / K.pulse.ms)) : 0;
  const pulse = level >= 2 ? campHurtCuesMix(K.pulse.a, beat) : 0, hitV = campHurtCuesVig(S, now), vig = Math.min(+K.vig.cap, Math.max(hitV, pulse));
  out.vig = vig;
  if (vig > 0 && hitV > 0) { const w = hitV / vig; out.bx = S.bx * w; out.by = S.by * w; } // the pulse has no side: the lean goes as the hit's red goes
  out.shake = campHurtCuesShakeLeft(S, now);
  // the hull arc: bright after a hit, then what its level keeps
  const R = K.readout, hold = (+R.hold[level] || 0) * (level >= 2 ? 0.55 + 0.45 * beat : 1), shown = age >= 0 && age < R.ms ? R.a * (1 - (age / R.ms) * (age / R.ms)) : 0;
  out.read = Math.max(hold, shown); out.readColor = R.colors[level]; out.readFlash = age >= 0 && age < R.flashMs ? 1 - age / R.flashMs : 0;
  out.glow = level >= 2 ? K.glow.a * (0.35 + 0.65 * beat) : 0;
  return out;
}
