// ---------- THE VIEW LEADS WHERE YOU FLY, NOT ONLY ON THE BOOST (night of 17 Dec 2026; Troy, going to sleep: "can u improve the flying") ----------
// Before: the view led a BOOSTING ship by a fifth of the screen (src/campfeel.js campFeelLead) and at any other time it TRAILED: the soft follow (lerp 0.12) left the fighter he flies 59 world px AHEAD of the middle at its
// top speed of 480 px/s, so he saw more of where he had been than of where he was going, and what he was flying at came into view late.
// Now, for the fighter he flies, the middle of the view sits AHEAD of him as he flies: at his top cruise speed by CAMPCAMLEAD.frac of the screen (a tenth) along his flight, the follow's own lag taken out, less when slower,
// nothing at rest; plus a small share (nose, 3 percent of the screen) toward where the nose points once he is moving, so a turn shows what he is turning to. The boost's own lead takes over as the boost comes in (its share
// goes up as this one goes down: at full boost the view is exactly where it was before this file).
// THE PICTURE ONLY: the sim is read (his speed and heading), nothing is written. The follow offset still has its one owner (src/campmoments.js campMomentsOffset): this file only adds to the lead src/campfeel.js asks for,
// which is eased there (CAMPFEEL.lead.rate) so the view never jumps. With reduced motion, the cruiser, or the feel off: nothing.
// The switch: CAMP.flags.camlead (ON), ?camlead=0 in the address is off (the view of before), ?camlead=1 on. Pure: tests/camlead.mjs.
//   campCamLeadOn()                                          the switch
//   campCamLeadAt(vx, vy, rot, cruise, share, vw, vh, l)     PURE: the lead to add, world px { x, y }: his velocity and heading, his top cruise speed, the boost's share 0 to 1, the world px the view shows, the follow's lerp
//   campCamLeadHand(C)                                       is the stick his own hand's (no click order flying him, no stick the fleet orders write): only then does the view lead
//   campCamLeadAdd(t, C, eye, share, vw, vh, l)              adds it to the lead target t (src/campfeel.js campFeelCamera calls it); true when it did
const CAMPCAMLEAD = { addr: 'camlead', memo: { s: null, v: null }, frac: 0.1, nose: 0.03, noseAt: 200, min: 20, fps: 60 }; // frac: the share of the screen the view's middle is ahead at top cruise speed; nose: the share toward the nose; noseAt: px/s at which the nose's share is whole; min: px/s under which there is no direction; fps: the follow's steps a second (CAMPFEEL.lead.fps)
function campCamLeadAddr() {
  try {
    const s = typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '', M = CAMPCAMLEAD.memo;
    if (M.s !== s) { const m = /[?&]camlead=([^&#]*)/i.exec(s), w = m ? String(m[1]).toLowerCase() : null; M.s = s; M.v = w === null ? null : ['0', 'off', 'false', 'no'].indexOf(w) >= 0 ? false : ['', '1', 'on', 'true', 'yes'].indexOf(w) >= 0 ? true : null; }
    return M.v;
  } catch (e) { return null; }
}
function campCamLeadOn() { const a = campCamLeadAddr(); return a === null ? typeof campFlag === 'function' && !!campFlag('camlead') : a; }
function campCamLeadAt(vx, vy, rot, cruise, share, vw, vh, l) {
  const K = CAMPCAMLEAD, sp = Math.hypot(vx || 0, vy || 0), out = { x: 0, y: 0 }; if (!(sp > K.min) || !(cruise > 0) || !(l > 0)) return out;
  const w = Math.min(1, sp / cruise) * (1 - Math.max(0, Math.min(1, +share || 0))), dx = vx / sp, dy = vy / sp, lag = sp * (1 - l) / (l * K.fps), W = vw > 0 ? vw : 0, H = vh > 0 ? vh : 0;
  const n = K.nose * Math.min(1, sp / K.noseAt) * (1 - Math.max(0, Math.min(1, +share || 0)));
  out.x = w * dx * (K.frac * W + lag) + n * Math.cos(rot || 0) * W; out.y = w * dy * (K.frac * H + lag) + n * Math.sin(rot || 0) * H;
  return out;
}
// HIS HAND ONLY (17 Dec 2026; Troy, playing the night build: "the ships are wiggling"): while a click order flies Hale (the pilots' own flying, src/campclickord.js) or the fleet orders write his stick (C.fq.wrote), his nose
// and his path jink as a pilot's do, and the view led every jink: measured in a fight beside the cruiser, the view's middle moved 289 world px a second against him, reversing twice a second, where the evening's build moved 0;
// the whole picture swayed, so every ship seemed to wiggle. The lead is for the hand that flies: with the stick not his, none (the view follows him as it did before this file).
const campCamLeadHand = C => !(C && ((typeof campClickOrdFlying === 'function' && campClickOrdFlying(C)) || (C.fq && C.fq.wrote)));
function campCamLeadAdd(t, C, eye, share, vw, vh, l) {
  if (!t || !eye || !eye.cockpit || !campCamLeadOn() || (typeof campCamReduced === 'function' && campCamReduced())) return false;
  if (!campCamLeadHand(C)) return false; // (not his hand: the lead eases to nothing in src/campfeel.js, and comes back as softly when he takes the stick)
  const a = campCamLeadAt(eye.vx, eye.vy, C && C.cockpit && C.cockpit.fb ? Math.atan2(eye.vy || 0, eye.vx || 0) : eye.rot, // (in a flip and burn, src/campflipburn.js, the nose's share looks along his flight, so the view does not swing with the nose)
    typeof CAMP === 'object' && CAMP.cockpit ? CAMP.cockpit.speed : 480, share, vw, vh, l);
  t.x += a.x; t.y += a.y; return a.x !== 0 || a.y !== 0;
}
