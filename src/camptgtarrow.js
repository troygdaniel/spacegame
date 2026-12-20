// ---------- AN ARROW AT THE SCREEN'S EDGE POINTS AT THE ENEMY HE HAS MARKED (Troy, 20 Dec 2026, with Tab the next enemy) ----------
// Tab can mark an enemy that is off the screen. While the mark (C.tgt, src/camptarget.js) is off the screen, a small hollow arrowhead in the mark's own colour sits at the edge of the screen on the line
// from the middle of the screen to it, and pulses as the mark's bracket does. (The filled red triangles with words are the GROUPS of hostiles, src/campsight.js: this one is the one ship he marked.)
// Drawing only: the sim is read, nothing is written. Switch: CAMP.flags.tgtarrow (ON, set here), ?tgtarrow=0 in the address: none.
//   campTgtArrow(C, scroll, W_, H_, zoom)   PURE: null (no mark, or it is on the screen), else { id, x, y, angle, tx, ty, dist }: the arrow's point on the screen, the way it points (rad), where the
//                                           mark is in screen px, and how far it is from the eye in world px. scroll is the camera's scroll (fillAsk's, as campSightArrows takes it)
const CAMPTGTARROW = { margin: 30, on: 6, size: 15, w: 2.5, a: [0.55, 1], pulse: 800, depth: 63 }; // px in from the edge the arrow sits; px inside the edge a mark still counts as on the screen; the arrowhead's length; its line; its alpha's swing; ms a pulse; over the groups' arrows (62)
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.tgtarrow === undefined) CAMP.flags.tgtarrow = true;
function campTgtArrowAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]tgtarrow=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campTgtArrowOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.tgtarrow && !campTgtArrowAddrOff();
function campTgtArrow(C, scroll, W_, H_, zoom) {
  const u = C && C.carrier && typeof campTgtNow === 'function' ? campTgtNow(C) : null; if (!u || !scroll || !(W_ > 0) || !(H_ > 0)) return null;
  const K = CAMPTGTARROW, z = zoom > 0 ? zoom : 1, sx = (u.x - scroll.x - W_ / 2) * z + W_ / 2, sy = (u.y - scroll.y - H_ / 2) * z + H_ / 2;
  if (sx >= K.on && sx <= W_ - K.on && sy >= K.on && sy <= H_ - K.on) return null; // on the screen: its bracket says it
  const dx = sx - W_ / 2, dy = sy - H_ / 2, k = Math.min(dx ? (W_ / 2 - K.margin) / Math.abs(dx) : Infinity, dy ? (H_ / 2 - K.margin) / Math.abs(dy) : Infinity), eye = typeof campEye === 'function' ? campEye(C) : C.carrier;
  return { id: u.id, x: W_ / 2 + dx * k, y: H_ / 2 + dy * k, angle: Math.atan2(dy, dx), tx: sx, ty: sy, dist: Math.hypot(u.x - eye.x, u.y - eye.y) };
}
function campTgtArrowColor() { return typeof slookOn === 'function' && slookOn() && typeof slookInt === 'function' && typeof SLOOK === 'object' && SLOOK && SLOOK.C && SLOOK.C.foe ? slookInt(SLOOK.C.foe) : typeof CAMPTGT === 'object' && CAMPTGT ? CAMPTGT.color : 0xffffff; } // the mark's colour: the bracket's red, or the new ship look's pink
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'tgtarrow', flag: 'tgtarrow',
  reset(s) { s.juice.tgtarrow = { g: null }; },
  idle(s) { const Q = s && s.juice && s.juice.tgtarrow; if (Q && Q.g) { Q.g.clear(); Q.g.setVisible(false); } },
  frame(s) {
    const Q = s.juice.tgtarrow, C = s.camp, K = CAMPTGTARROW, cam = s.cameras && s.cameras.main; if (!Q || !C) return;
    const hid = !campTgtArrowOn() || s.mode !== 'play' || s.mp || !s.add || !cam || (typeof s.hudHides === 'function' && s.hudHides());
    const z = cam && cam.zoom > 0 ? cam.zoom : 1, a = hid || typeof fillAsk !== 'function' ? null : fillAsk(campTgtArrow, C, cam, z); // (fillAsk, src/fillwindow.js: the camera's scroll and the window's size, as the groups' arrows ask)
    if (!a) { if (Q.g) { Q.g.clear(); Q.g.setVisible(false); } return; }
    if (!Q.g || (Q.g.active === false && !Q.g.scene)) { const g0 = typeof s.add.graphics === 'function' ? s.add.graphics() : null; if (!g0 || ['setScrollFactor', 'setDepth', 'setVisible', 'clear', 'lineStyle', 'strokePoints'].some(f => typeof g0[f] !== 'function')) return; Q.g = g0.setScrollFactor(0).setDepth(K.depth); } // (a scene that cannot draw it, a test's stand-in, is left alone: the piece never throws)
    const g = Q.g, now = (s.time && s.time.now) || 0, p = 0.5 - 0.5 * Math.cos((now % K.pulse) / K.pulse * Math.PI * 2), al = K.a[0] + (K.a[1] - K.a[0]) * p, col = campTgtArrowColor();
    const pt = (ang, r) => ({ x: a.x + Math.cos(a.angle + ang) * r, y: a.y + Math.sin(a.angle + ang) * r }), tip = pt(0, K.size * 0.6), l = pt(2.5, K.size * 0.75), r = pt(-2.5, K.size * 0.75);
    g.clear(); g.setVisible(true);
    g.lineStyle(K.w + 2, 0x02060d, 0.8 * al).strokePoints([l, tip, r], false); g.lineStyle(K.w, col, al).strokePoints([l, tip, r], false); // the arrowhead: two strokes that meet at the point, dark under bright
  }
});
