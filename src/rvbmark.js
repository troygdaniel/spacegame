// ---------- REVIEW B1: FIND YOUR OWN SHIP (Troy said yes, 26 Dec 2026) ----------
// In a big fight on a wide view (18 hostiles) the fighter he flies was hard to pick out: its white hull is 20 px, the marks round it change with what he does, and a far view shrinks it to a chevron the wing wears too.
// Now the fighter HE flies wears one mark that is his alone and never changes with anything: a thin pair of white-cyan brackets, one each side of the ship, upright on the screen (they do not turn with him).
// They are never smaller than RVBMARK.min px across on the screen (14) however far the view is out, and stand a little off the hull when the view is close. No text. Not gold (the sparks'), not red, amber or pink
// (the enemies' and the warnings'), not the pale blue of the wing's marks: it is nearly white.
// The quiet screen's bare fight (src/campquiet.js) does not hide it: it asks nothing of campQuietMarks.
// PICTURE ONLY (a piece of the feel hook, src/campjuice.js): the sim is read for which fighter he flies and where it is, nothing is written.
// Switch: CAMP.flags.rvbmark under the master (src/rvb.js). Pure on top (tests/review-b.mjs), the drawing below.
//   rvbMarkHalf(lenPx)             PURE: half the mark's width on the screen, px, for a ship lenPx long on the screen
//   rvbMarkSegs(x, y, half, z)     PURE: the two brackets as line segments in world px at zoom z: [[x0, y0, x1, y1], ...] (six: a post and two feet each)
const RVBMARK = { min: 14, k: 0.85, gap: 5, foot: 0.32, tall: 0.8, w: 1.6, color: 0xe6fbff, a: 0.95, depth: 7.9 }; // px across at the least; the share of the ship's length each side when it is bigger, and px clear of it; a foot's share of the half width; the height's share of the width; line px; the white-cyan; its opacity; over the ships and the other marks
function rvbMarkHalf(lenPx) { const K = RVBMARK; return Math.max(K.min / 2, (lenPx > 0 ? lenPx : 0) * K.k / 2 + K.gap); }
function rvbMarkSegs(x, y, half, z) {
  const K = RVBMARK, u = z > 0 ? 1 / z : 1, h = half * u, t = half * K.tall * u, f = half * K.foot * u;
  return [
    [x - h, y - t, x - h, y + t], [x - h, y - t, x - h + f, y - t], [x - h, y + t, x - h + f, y + t],
    [x + h, y - t, x + h, y + t], [x + h, y - t, x + h - f, y - t], [x + h, y + t, x + h - f, y + t]
  ];
}
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'rvbmark', flag: 'rvbmark',
  reset(s) { const old = s.rvbMarkG; try { if (old && old.active !== false && typeof old.destroy === 'function') old.destroy(); } catch (e) { /* it went with its scene */ } s.rvbMarkG = null; s.juice.rvbmark = { drawn: false }; },
  idle(s) { const V = s.juice && s.juice.rvbmark; if (V && V.drawn && s.rvbMarkG) { s.rvbMarkG.clear(); V.drawn = false; } },
  frame(s, dt, me) {
    const V = s.juice.rvbmark; if (!V) return;
    const show = typeof rvbOn === 'function' && rvbOn('rvbmark') && !!me && me.hp > 0 && !me.docked && me.kind === 'fighter' && s.mode !== 'intro' && !s.mp && !!s.cameras && !!s.cameras.main;
    if (!show) { if (V.drawn && s.rvbMarkG) { s.rvbMarkG.clear(); V.drawn = false; } return; }
    if (!s.rvbMarkG || (s.rvbMarkG.active === false && !s.rvbMarkG.scene)) s.rvbMarkG = s.add.graphics().setDepth(RVBMARK.depth);
    const g = s.rvbMarkG, K = RVBMARK, z = s.cameras.main.zoom > 0 ? s.cameras.main.zoom : 1, len = typeof campShipMarkHull === 'function' ? campShipMarkHull(me) : 22;
    const segs = rvbMarkSegs(me.x, me.y, rvbMarkHalf((len > 0 ? len : 22) * z), z);
    g.clear(); g.lineStyle(K.w / z, K.color, K.a); g.beginPath();
    for (let i = 0; i < segs.length; i++) { const q = segs[i]; g.moveTo(q[0], q[1]); g.lineTo(q[2], q[3]); }
    g.strokePath(); V.drawn = true;
  }
});
