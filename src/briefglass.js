// ---------- THE BRIEFING ON THE WALL SCREEN'S GLASS (Troy, 27 Dec 2026, in the ready room after 1.2: the briefing "shows the old look and feel. need to clean this up"). PLAY LANE ONLY, NOT FOR MAIN. ----------
// The ready room after a mission is the opening's picture with ONE screen on its wall (src/readyroomlook.js), and the Missions, Refit and Rank pages lie on that screen's glass (src/wallpages.js).
// The room's own briefing (src/scrbriefdraw.js: the one page a mission with no moving briefing has, 1.3 and the older missions) was still the page of before: rounded panels in the menus' typeface
// over a veil the room showed through (its key line at the foot could be read through the page). With this file that briefing is on the SAME glass: the dark ground the whole window wide, the
// board's glass on the 1280 by 720 frame, the panel between two rules, the map in a square frame of the board's line, and the page's words in the board's typeface and colours
// (src/briefglass.css, under the class rrl-bf). Nothing of the room is seen through it.
// Drawing only: every word, key, click and number of the briefing is as it was. No key is read here and nothing is written.
// SWITCH  the ready room's own (CAMP.flags.readyroom, ?readyroom=0): it is drawn only in a room that file drew. Anywhere else the briefing is the page it was.
//   briefGlassOn(s)             is this scene's room the opening's picture (the glass has a wall to hang on)
//   briefGlassPlan()            PURE: what is painted, in the frame's px: [{ x, y, w, h, c, a }], back to front
//   briefGlass(s, bf, put)      paint it under the briefing's own drawing and mark the briefing (bf.glass: scrBriefDress then gives the page its class); called by scrBriefOpen; true when it did
//   briefGlassFrame(s, g, F)    the map's frame on that glass (called by campBriefPaintMap); false: the frame as it was
const BRIEFGLASS = {
  cls: 'rrl-bf',                                                    // the class the stylesheet reads (src/briefglass.css)
  ground: 0x02060a, bg: 0x040a12, panel: 0x07131f,                  // the board's own colours (src/wallpages.js WALLPAGES, src/briefscreendraw.js)
  line: 0x2a5873, lineA: 0.9, cyan: 0x7fe9ff, ruleA: 0.5,
  band: { y0: 134, y1: 646 },                                       // the panel between the two rules: under the page's heading, over its bonus row
  rule: { x: 51, y: 22, w: 80, h: 2 },                              // the short cyan rule over the heading (the board's own mark, at the page's left margin)
  far: 2000                                                         // how far the ground runs past the frame (a window of another shape: src/fillwindow.js)
};
function briefGlassOn(s) { const R = typeof wroomOf === 'function' ? wroomOf(s) : null; return !!(R && R.rrl && typeof R.rrl === 'object' && R.rrl.L && typeof R.rrl.L === 'object' && Array.isArray(R.rrl.L.tiles)); }
function briefGlassPlan() {
  const K = BRIEFGLASS, B = K.band, W = 1280, H = 720;
  return [
    { x: -K.far, y: -K.far, w: W + 2 * K.far, h: H + 2 * K.far, c: K.ground, a: 1 },
    { x: 0, y: 0, w: W, h: H, c: K.bg, a: 1 },
    { x: 0, y: B.y0, w: W, h: B.y1 - B.y0, c: K.panel, a: 1 },
    { x: 0, y: B.y0 - 0.5, w: W, h: 1.4, c: K.line, a: K.lineA },
    { x: 0, y: B.y1 - 0.5, w: W, h: 1.4, c: K.line, a: K.lineA },
    { x: K.rule.x, y: K.rule.y, w: K.rule.w, h: K.rule.h, c: K.cyan, a: K.ruleA }
  ];
}
function briefGlass(s, bf, put) {
  if (!s || !s.add || !bf || typeof put !== 'function' || !briefGlassOn(s)) return false;
  const g = put(s.add.graphics(), 1);
  briefGlassPlan().forEach(r => { g.fillStyle(r.c, r.a).fillRect(r.x, r.y, r.w, r.h); });
  bf.glass = true; return true; // (the page's class is put on by scrBriefDress, each time the page is made: src/scrbriefdraw.js)
}
function briefGlassFrame(s, g, F) {
  if (!s || !s.bf || s.bf.glass !== true || !g || !F) return false;
  g.lineStyle(1, BRIEFGLASS.line, BRIEFGLASS.lineA).strokeRect(F.x + 0.5, F.y + 0.5, F.w - 1, F.h - 1);
  return true;
}
