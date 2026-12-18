// ---------- W and E order the wing: the mark on what the order was given at (Troy, 17 Dec 2026; the rules are src/campwemouse.js) ----------
// A short mark where the order went, fading in CAMPWE.markMs (about 1.5 s): four corner BRACKETS in the attack's red on an enemy, a mint RING on a ship or a place that is guarded (and on Hale for Form on me),
// a small mint CHEVRON on the point the wing flies to, a ring on a rock that is mined. The order's words are the toast, and the wing answers on the radio. The picture only (src/campjuice.js): nothing is written to
// the sim. With reduced motion the mark does not move, it only fades. Off with CAMP.flags.wemouse, ?wemouse=0 and ?juice=0.
//   campWeMarkShape(M, z)   PURE: the lines of a mark: { color, a, lines: [[x0, y0, x1, y1], ...], ring: r or 0 } (z: world px a screen px, so the mark keeps its size when the view is zoomed out)
const CAMPWEDRAW = { mint: 0x7af0c8, red: 0xff5a5a, w: 2, min: 20, k: 1.25, arm: 0.45, chev: 11 };
function campWeMarkShape(M, z) {
  if (!M) return null; const K = CAMPWEDRAW, u = z > 0 ? z : 1, r = Math.max((M.r || 0) * K.k, K.min * u), a = Math.max(0, Math.min(1, M.a)), x = M.x, y = M.y;
  if (M.kind === 'attack') { const l = r * K.arm, L = []; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(q => { const cx = x + q[0] * r, cy = y + q[1] * r; L.push([cx, cy, cx - q[0] * l, cy], [cx, cy, cx, cy - q[1] * l]); }); return { color: K.red, a, lines: L, ring: 0 }; }
  if (M.kind === 'go') { const c = K.chev * u; return { color: K.mint, a, lines: [[x - c, y - c * 0.9, x, y], [x + c, y - c * 0.9, x, y], [x - c, y - c * 1.9, x, y - c], [x + c, y - c * 1.9, x, y - c]], ring: 0 }; } // two chevrons pointing down at the point
  return { color: K.mint, a, lines: [], ring: r };
}
campJuicePart({
  id: 'wemouse', flag: 'wemouse',
  reset(s) { s.juice.wemouse = {}; },
  frame(s, dt, me, g) {
    const C = s.camp; if (s.mode !== 'play' || !g || typeof g.strokeCircle !== 'function' || typeof campWeMark !== 'function') return;
    const M = campWeMark(C); if (!M) return;
    const z = campJuiceUnit(s), S = campWeMarkShape(M, z); if (!S) return;
    g.lineStyle(CAMPWEDRAW.w * z, S.color, S.a);
    S.lines.forEach(l => g.lineBetween(l[0], l[1], l[2], l[3]));
    if (S.ring > 0) g.strokeCircle(M.x, M.y, S.ring * (campJuiceStill() ? 1 : 1 + 0.25 * (1 - S.a)));
  }
});
