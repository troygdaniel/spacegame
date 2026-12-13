// ---------- THE EVENING'S LAYOUT FIXES (card space-game-roll-in-12dec-evening; Troy, 12 Dec 2026: "ok roll all that into the game"). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Rough spots two browser walks listed (docs/night/critic3-12dec-afternoon.md and the walk of 12 Dec, about 17:00), each a matter of where a thing is drawn. PURE: the switch and the numbers; the scenes ask in one line each.
//   1. THE BRIEFING'S LAUNCH MARK sat on the place's name (LUNA in 1.1, CERES in 1.2): the name of a place a launch mark stands on is drawn under the mark's ring (src/walkinbriefdraw.js).
//   2. THE TOP OF THE FLIGHT SCREEN: the speaker's box over the flight was see-through (alpha 0.6: a station showed through the words) and is now nearly solid; the CRUISER AUTO tag and the floating key badge, which are drawn on
//      the canvas under the page's panels, stuck out from behind the speaker's box or the radio note (the toast): each is not drawn while one of those two covers it (src/m1scene.js, src/camppagehud.js, src/campcockpitcam.js, src/campkeyhintdraw.js).
//      (The toast already starts under the speaker's box: tests/polishtalkclear.mjs.)
// SWITCH  CAMP.flags.tidy12 (on); the address ?tidy12=0 is every one of these as it was.
const TIDY12 = {
  addr: 'tidy12',
  brief: { near: 22, ring: 16, gap: 13 },      // a launch mark within `near` px of a place's dot stands on it; the mark's ring at its widest (13 and a pulse of 3); from the ring's edge to the middle of the name
  band: { high: 0.92, was: 0.6 },              // the speaker's box over the flight: how solid; `was` is what it was, and what a cinematic's low box still is
  cover: { pad: 6 }                            // a canvas label within this many px of the speaker's box or the radio note is under it
};
function tidy12On() {
  try { const m = typeof location !== 'undefined' && location && /[?&]tidy12=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag(TIDY12.addr);
}
// 1. how far under a place's dot (radius r, px) the middle of its name is: r + 12 as ever; with a launch mark on the place, clear of the mark's ring
function tidyBriefNameDy(r, onStart) { const d = (+r || 0) + 12; return onStart && tidy12On() ? Math.max(d, TIDY12.brief.ring + TIDY12.brief.gap) : d; }
function tidyBriefOnStart(q, marks, pt) { // a launch mark of the beats so far stands on the place drawn at q (the map's own px)
  return (marks || []).some(m => { if (!m || m.kind !== 'start') return false; const p = pt(m.x, m.y); return Math.hypot(p.x - q.x, p.y - q.y) <= TIDY12.brief.near; });
}
// 2. the speaker's box: how solid (low: a cinematic's, which stays as it was)
function tidyBandAlpha(low) { return !low && tidy12On() ? TIDY12.band.high : TIDY12.band.was; }
// a canvas label (centre x, y, half sizes, the canvas's game px from its top left) is under one of the rectangles ({ x, y, w, h }: centres, the same px)
function tidyCovered(x, y, hw, hh, rects) {
  const p = TIDY12.cover.pad;
  return (rects || []).some(r => r && Math.abs(x - r.x) < r.w / 2 + hw + p && Math.abs(y - r.y) < r.h / 2 + hh + p);
}
// the two things at the top centre a canvas label must not stick out from under: the speaker's box (TR: campPageHudTalkRect, or null) and the radio note (el: the page's element; r: the canvas's rectangle on the page; k: page px a game px)
function tidyCoverRects(TR, el, r, k) {
  const out = []; if (!tidy12On()) return out;
  if (TR) out.push(TR);
  try { if (el && !(el.style && el.style.display === 'none') && typeof el.getBoundingClientRect === 'function' && k > 0) { const rc = el.getBoundingClientRect(), w = rc.width / k, h = rc.height / k; if (w > 0 && h > 0) out.push({ x: (rc.left - r.left) / k + w / 2, y: (rc.top - r.top) / k + h / 2, w, h }); } } catch (e) { /* a stand-in page: no rectangle */ }
  return out;
}
// a world label of the flight, as the canvas's game px from its top left (mid: the view's middle in the world; z: the zoom; cw, ch: the camera's size)
function tidyLabelCovered(s, wx, wy, mid, z, cw, ch, hw, hh) {
  const rects = s && s.tidyCover; if (!rects || !rects.length || !mid) return false;
  return tidyCovered((cw || W) / 2 + (wx - mid.x) * z, (ch || H) / 2 + (wy - mid.y) * z, hw, hh, rects);
}
