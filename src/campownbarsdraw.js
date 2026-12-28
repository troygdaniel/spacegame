// ---------- HIS OWN SHIELD AND HULL UNDER HIS SHIP WHILE HE IS UNDER FIRE: the picture (Troy, 22 Dec 2026: "show my shields/hull underneath my ship when they are under attack") ----------
// WHAT is shown is src/campownbars.js's answer (pure, tests/ownbars.mjs); this file only draws it, as one of the feel pieces (src/campjuice.js: it hears the sim's events and is called once a frame, after the
// ships' pictures are in place):
//   ONE Graphics of its own (not the pieces' shared one: that one adds its light to what is under it, and a bar wants a dark track), made when the bars are first wanted and cleared only on the frames
//   they are up or have just gone. Each bar is a dark track, what is left in its colour and the white piece the last hit took: thick flat lines, as the bar over a hostile he hits is (src/camphitbardraw.js).
//   They stand screen-DOWN of his ship whichever way the ship and the view are turned (they follow the ship and never turn with it), the shield nearer the ship and the hull under it, and they are the same
//   thickness on the screen at every zoom; their width follows the ship's length on the screen, never under or over CAMP.ownbars.w's two ends.
// THE HITS are the sim's own 'hit' events on the fighter he flies (a hit his shield took whole is one too). The event carries no number, so the piece keeps the shares it saw last frame and the drop from
// them is the bite. His shield is src/campfshield.js's (campFShieldOn, campFShieldFrac); a fighter without one shows the hull alone.
// While the bars are up the hull arc of src/camphurtcuesdraw.js is left out (the two said the same thing in the same place); the arc a hurt hull KEEPS comes back when the bars have gone.
// THE PICTURE ONLY: the events and his hull, shield, place and size are read; nothing of the sim is written and none of its random numbers is read. Nothing is made per frame. The clock is the look's own
// (src/campmoments.js campMomentsNow: the battle's, which stands still under a pause).
// Switch: CAMP.flags.ownbars, ?ownbars=0, and ?juice=0 with the rest of the feel pieces. A battle started again: the reset destroys the Graphics of the last one.
//   campOwnBarsUp(s)     are his bars on the screen this frame (src/camphurtcuesdraw.js asks before it draws its arc)
const campOwnBarsClock = s => (typeof campMomentsNow === 'function' ? campMomentsNow(s) : s && s.camp ? s.camp.t : 0);
const CAMPOWNBARS_A = {};
const campOwnBarsSh = (C, u) => (typeof campFShieldOn === 'function' && campFShieldOn(C, u) && typeof campFShieldFrac === 'function' ? campFShieldFrac(u) : -1);   // his shield as a share; -1: he has none
const campOwnBarsUp = s => !!(s && s.juice && s.juice.ownbars && s.juice.ownbars.count > 0 && campOwnBarsOn() && typeof campJuiceOn === 'function' && campJuiceOn('ownbars'));
function campOwnBarsG(s, Q) { // the bars' own Graphics, made when first needed
  if (Q.g && (Q.g.active !== false || Q.g.scene)) return Q.g;
  if (!s || !s.add || typeof s.add.graphics !== 'function') return null;
  const g = s.add.graphics(); if (!g || typeof g.lineBetween !== 'function') return null;
  if (typeof g.setDepth === 'function') g.setDepth(CAMPJUICE.depth + 0.06);
  Q.g = g; s.ownbarsG = g; return g;
}
function campOwnBarsQuiet(s, Q) { // off, or nobody flies a fighter: nothing of it is left on the screen
  if (!Q || Q.quiet) return; Q.quiet = true;
  Q.S = campOwnBarsNew(); Q.id = ''; Q.hull = 1; Q.sh = -1;
  if (Q.g && Q.drawn && typeof Q.g.clear === 'function') Q.g.clear();
  Q.drawn = 0; Q.count = 0;
}
campJuicePart({
  id: 'ownbars', flag: 'ownbars',
  reset(s) {
    const old = s.ownbarsG; try { if (old && old.active !== false && typeof old.destroy === 'function') old.destroy(); } catch (e) { /* it went with its scene */ } s.ownbarsG = null;
    s.juice.ownbars = { S: campOwnBarsNew(), id: '', hull: 1, sh: -1, g: null, drawn: 0, count: 0, quiet: false }; // id, hull, sh: the fighter and the shares seen last frame; count: 1 while the bars are drawn (a test and the hull arc read it)
  },
  event(s, e, me) {
    const Q = s.juice.ownbars; if (!Q || !me || e.type !== 'hit' || e.id !== me.id || !campOwnBarsOn() || s.mode !== 'play') return;
    const C = s.camp, now = campOwnBarsClock(s), still = campJuiceStill(), same = Q.id === me.id;
    const h1 = me.maxHp > 0 ? me.hp / me.maxHp : 1, s1 = campOwnBarsSh(C, me);
    if (!same) { Q.S = campOwnBarsNew(); Q.id = me.id; }
    campOwnBarsHit(Q.S, now, same ? Q.hull : h1, h1, same ? Q.sh : s1, s1, still);
    Q.hull = h1; Q.sh = s1; Q.quiet = false; // (a second hit in the same step: the first had the whole drop)
  },
  frame(s, dt, me) {
    const Q = s.juice.ownbars; if (!Q) return;
    if (!campOwnBarsOn() || !me || me.kind !== 'fighter' || s.mode !== 'play') { campOwnBarsQuiet(s, Q); return; }
    Q.quiet = false;
    const C = s.camp, K = CAMP.ownbars, now = campOwnBarsClock(s), still = campJuiceStill(), h = me.maxHp > 0 ? me.hp / me.maxHp : 1, sh = campOwnBarsSh(C, me);
    if (Q.id !== me.id) { Q.S = campOwnBarsNew(); Q.id = me.id; } // another fighter (a new one after a pod): nothing of the last one's hits
    Q.hull = h; Q.sh = sh; // the shares the next hit is measured from (the events of a frame are heard before this)
    campOwnBarsFollow(Q.S, now, h, sh, still);
    const A = campOwnBarsAt(Q.S, now, still, CAMPOWNBARS_A);
    Q.count = 0;
    if (!(A.a > 0) && !Q.drawn) return;
    const g = campOwnBarsG(s, Q); if (!g) return;
    if (typeof g.clear === 'function') g.clear();
    Q.drawn = 0;
    if (typeof lookMarksOwns === 'function' && lookMarksOwns(s)) { Q.count = A.a > 0 ? 1 : 0; return; } /* the cleaner marks (src/lookmarks.js): his brackets' posts are these bars; count stays, so the hull arc is left out as before */
    if (!(A.a > 0) || s.mp) return; // (the Tab map is over the view: no bars under it)
    const cam = s.cameras && s.cameras.main, zoom = cam && cam.zoom > 0 ? cam.zoom : 1, r = cam && typeof cam.rotation === 'number' ? cam.rotation : 0, col = CAMP.hitbar.colors;
    const rx = Math.cos(r) / zoom, ry = -Math.sin(r) / zoom, dx = Math.sin(r) / zoom, dy = Math.cos(r) / zoom; // one screen px to the right and one screen px DOWN, in the world
    const len = typeof slookMarkLen === 'function' ? slookMarkLen(s, me) : 2 * (me.r || 12), lenPx = len * zoom, w = campOwnBarsWidth(lenPx), top = lenPx * K.down + K.gap;
    const bar = (off, hgt, f, fTop, c) => { // one bar, its middle `off` screen px under the ship's middle: the dark track a pixel wider all round, what is left, the white piece
      const cx = me.x + dx * off, cy = me.y + dy * off, x0 = cx - rx * w / 2, y0 = cy - ry * w / 2;
      g.lineStyle((hgt + 2) / zoom, col.back, K.back * A.a); g.lineBetween(x0 - rx, y0 - ry, x0 + rx * (w + 1), y0 + ry * (w + 1));
      if (f > 0) { g.lineStyle(hgt / zoom, c, A.a); g.lineBetween(x0, y0, x0 + rx * w * f, y0 + ry * w * f); }
      if (fTop > f) { g.lineStyle(hgt / zoom, col.bite, A.a); g.lineBetween(x0 + rx * w * f, y0 + ry * w * f, x0 + rx * w * fTop, y0 + ry * w * fTop); }
    };
    let off = top;
    if (A.sh >= 0) { bar(off + K.shield.h / 2, K.shield.h, A.sh, A.shTop, col.shield); off += K.shield.h + K.between; }
    bar(off + K.h / 2, K.h, A.hull, A.hullTop, A.color);
    Q.count = 1; Q.drawn = 1;
  },
  idle(s) { const Q = s.juice && s.juice.ownbars; if (Q) campOwnBarsQuiet(s, Q); }
});
