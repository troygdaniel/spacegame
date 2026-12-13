// ---------- THE EVENING'S LAYOUT FIXES (card space-game-roll-in-12dec-evening; Troy, 12 Dec 2026: "ok roll all that into the game"). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Rough spots two browser walks listed (docs/night/critic3-12dec-afternoon.md and the walk of 12 Dec, about 17:00), each a matter of where a thing is drawn. PURE: the switch and the numbers; the scenes ask in one line each.
//   1. THE BRIEFING'S LAUNCH MARK sat on the place's name (LUNA in 1.1, CERES in 1.2): the name of a place a launch mark stands on is drawn under the mark's ring (src/walkinbriefdraw.js).
//   2. THE TOP OF THE FLIGHT SCREEN: the speaker's box over the flight was see-through (alpha 0.6: a station showed through the words) and is now nearly solid; the CRUISER AUTO tag and the floating key badge, which are drawn on
//      the canvas under the page's panels, stuck out from behind the speaker's box or the radio note (the toast): each is not drawn while one of those two covers it (src/m1scene.js, src/camppagehud.js, src/campcockpitcam.js, src/campkeyhintdraw.js).
//      (The toast already starts under the speaker's box: tests/polishtalkclear.mjs.)
//   3. THE CINEMATIC: the hint "Space pauses   Enter skips" floated in mid space before the words' box was up: it now sits inside the lower bar and comes in with it; and the page's HUD, which faded over the same 0.7 s the bars
//      take to come in, showed dim through the black bars: it is gone before the bars have come far, and comes back when they have lifted (src/m1scene.js m1cineFrame).
// SWITCH  CAMP.flags.tidy12 (on); the address ?tidy12=0 is every one of these as it was.
const TIDY12 = {
  addr: 'tidy12',
  brief: { near: 22, ring: 16, gap: 13 },      // a launch mark within `near` px of a place's dot stands on it; the mark's ring at its widest (13 and a pulse of 3); from the ring's edge to the middle of the name
  band: { high: 0.92, was: 0.6 },              // the speaker's box over the flight: how solid; `was` is what it was, and what a cinematic's low box still is
  deck: { dy: 26 },                            // the hangar before the launch (src/hangarart.js): the deck control's words sit this many px lower, under the warning stripes of the lifts (the deck's line is the band's old top edge)
  scan: { marks: false },                      // the wreck's scan at the end of 1.1 (src/m1fx.js): the speaker's ring and radio arcs are not drawn over the scan (the speaker, the cruiser, is under the dark)
  cover: { pad: 6 },                           // a canvas label within this many px of the speaker's box or the radio note is under it
  cine: { hintIn: 14, depth: 152, off: 'opacity 0.15s', back: 'opacity 0.4s 0.5s', was: 'opacity 0.7s' } // the hint: px under the lower bar's top edge, over the bar (the bars are at depth 150); the page HUD's fade as the bars come in, and as they lift (it waits for them), and what both were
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
// 1b. (the polish walk, 12 Dec night) every beat of a talk carries the launch mark again (the same place, the same word), and each was drawn: by the ninth line nine LAUNCH labels and nine rings lay on one another and the word was a thick smear.
// One mark for one place: of the marks of the same kind, place and word the brightest is kept (the later of equals), in the order they came.
function tidyBriefMarks(marks) {
  if (!tidy12On() || !marks || marks.length < 2) return marks || [];
  const best = new Map(); marks.forEach((m, i) => { const k = [m.kind, m.x, m.y, m.label || ''].join('|'), b = best.get(k); if (b == null || (+m.a || 0) >= (+marks[b].a || 0)) best.set(k, i); });
  const keep = new Set(best.values()); return marks.filter((m, i) => keep.has(i));
}
// 1c. the hangar's words (the polish walk): how far down they are moved
function tidyDeckWordsDy() { return tidy12On() ? TIDY12.deck.dy : 0; }
// 3b. the wreck's scan (the polish walk): the speaker's ring over the flight is drawn? Not while a scan is up (fx: C.m1fx)
function tidyScanMarks(fx) { return !(fx && fx.kind === 'still') || TIDY12.scan.marks || !tidy12On(); }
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
// a label of the flight ox, oy screen px from the view's middle, as the canvas's game px from its top left: the view's middle is the middle of the 1280 by 720 safe area, which starts fillOx, fillOy inside a window of another shape
// (seen in a browser, 12 Dec: with the camera's own width for the middle the tag was taken to be 87 px left of where it is at 1440 by 800, and stuck out from under the note)
function tidyScreenCovered(s, ox, oy, hw, hh) {
  const rects = s && s.tidyCover; if (!rects || !rects.length) return false;
  return tidyCovered(W / 2 + (typeof fillOx === 'function' ? +fillOx() || 0 : 0) + ox, H / 2 + (typeof fillOy === 'function' ? +fillOy() || 0 : 0) + oy, hw, hh, rects);
}
function tidyLabelCovered(s, wx, wy, mid, z, hw, hh) { return !!mid && tidyScreenCovered(s, (wx - mid.x) * z, (wy - mid.y) * z, hw, hh); } // a world label (mid: the view's middle in the world; z: the zoom)
// 3. the cinematic's hint: where (its top, px down the safe area; oy: how far the window runs past the safe area's foot), how strong (k: the bars' way in, 0 to 1; held: the pause's own label is up instead); null: as it was
function tidyCineHint(k, held, oy, bar) { if (!tidy12On()) return null; return { y: H + (+oy || 0) - bar + TIDY12.cine.hintIn, a: held ? 0 : Math.max(0, Math.min(1, (+k || 0) * 2 - 1)), depth: TIDY12.cine.depth }; } // (it comes up over the bar's second half: never on bare space)
function tidyCineFade(on) { return tidy12On() ? (on ? TIDY12.cine.off : TIDY12.cine.back) : TIDY12.cine.was; } // the page HUD's CSS transition as the cinematic begins (on) or ends
