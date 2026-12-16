// ---------- Ships at their true scale: the quiet marker for a ship too small to see (card space-game-ships-true-scale-zoom; Troy, 2 Dec 2026: "the fighters and cruisers need to scale when zooming out. its awkward looking at scale") ----------
// A ship's picture shrinks with the camera exactly as a planet or a station does: there is no least size on it (CAMPZOOM.view.leastSmall and L3D.least are 0). A ship that would be under about 8 px long on the screen would be lost, so it ALSO wears a small, quiet mark
// of a fixed size on the screen (a thin chevron, 6 px, in the colour of its side: yours a little brighter), fading in as the ship gets small (full under 4 px) and gone by 8 px, where the picture can be read. Drawing only: nothing here is read by the sim.
//   campShipMarkAlpha(px)              PURE: 0..1 for a ship whose hull is px long on the screen: 1 at CAMPSHIPMARK.full or under, 0 at CAMPSHIPMARK.gone or over, a line between
//   campShipMarkPoints(x, y, rot, z)   PURE: the chevron's six numbers (three points, flat) in world px at camera zoom z, nose first, so it is CAMPSHIPMARK.size px long on the screen at any zoom
//   campShipMarksSync(s)               once a frame, after the ships' sprites: draws the marks of the ships on the screen that are small (the scene's one Graphics, depth CAMPSHIPMARK.depth)
const CAMPSHIPMARK = { full: 4, gone: 8, size: 6, wide: 0.55, alpha: 0.8, depth: 4.6, width: 1.4 }; // px: the hull's length at which the mark is full and where it is gone, the mark's length, its width as a share of its length, its strongest alpha, its depth over the ships' (4), the line's width
function campShipMarkAlpha(px) { const K = CAMPSHIPMARK; if (!(px > 0)) return 1; return Math.max(0, Math.min(1, (K.gone - px) / (K.gone - K.full))); }
function campShipMarkPoints(x, y, rot, z) {
  const K = CAMPSHIPMARK, L = K.size / (z > 0 ? z : 1), c = Math.cos(rot || 0), s = Math.sin(rot || 0), w = L * K.wide / 2, pt = (a, b) => [x + a * c - b * s, y + a * s + b * c]; // (nose at +x, the middle of the mark on the ship's middle)
  const n = pt(L / 2, 0), l = pt(-L / 2, -w), r = pt(-L / 2, w);
  return [n[0], n[1], l[0], l[1], r[0], r[1]];
}
function campShipMarkHull(u) { const t = typeof CAMP === 'object' && CAMP.size ? CAMP.size[u.kind] : null; return t && t.len > 0 ? t.len : typeof slookLen === 'function' && typeof SLOOK === 'object' && SLOOK.K && SLOOK.K[u.kind] ? slookLen(u.kind) : 0; } // the hull's own length in the world: the table's, else the ship look's
function campShipMarksSync(s) {
  if (!s || !s.add || !s.camp || !s.cameras || !s.cameras.main) return;
  if (!s.shipMarkG || (s.shipMarkG.active === false && !s.shipMarkG.scene)) s.shipMarkG = s.add.graphics().setDepth(CAMPSHIPMARK.depth); // a scene that starts again makes its layer again
  const g = s.shipMarkG, K = CAMPSHIPMARK, z = s.cameras.main.zoom > 0 ? s.cameras.main.zoom : 1, C = s.camp; g.clear();
  if (s.mode === 'intro' || s.mp) return;
  const side = typeof slookSideOf === 'function' ? u => slookSideOf(C, u) : u => (u.team === 'earth' ? 'friend' : 'foe'), col = typeof slookColor === 'function' ? sd => (typeof slookInt === 'function' ? slookInt(slookColor(sd)) : 0xffffff) : () => 0xffffff, own = typeof SLOOK === 'object' && SLOOK.C ? parseInt(String(SLOOK.C.friendHi).replace('#', ''), 16) : 0x6fd6ff;
  const calm = typeof campFightMarksOn === 'function' && campFightMarksOn(); if (calm) campFightGlow(s, g, z); // in a dogfight a small ship with a stream has a soft glow at its head, and no chevron (src/campfightmarks.js)
  C.ships.forEach(u => {
    if (!(u.hp > 0) || u.docked || u.kind === 'torpedo' || u.kind === 'tower') return;
    const len = campShipMarkHull(u); if (!(len > 0)) return;
    const a = campShipMarkAlpha(len * z) * K.alpha; if (a <= 0.01 || (calm && campFightTrail(s, u))) return;
    if (typeof m1rocksHid === 'function' && m1rocksHid(C, u)) return; // (src/m1rocks.js: a ship of 1.1's ambush that is still in its rock has no mark at its true place yet)
    const p = campShipMarkPoints(u.x, u.y, u.rot, z), c = u.team === 'earth' ? own : col(side(u));
    g.lineStyle(K.width / z, c, a); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.lineTo(p[4], p[5]); g.closePath(); g.strokePath();
  });
}
