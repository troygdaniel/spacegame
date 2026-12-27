// ---------- Click orders, the picture (card space-game-hale-click-orders; Troy, 12 Dec 2026; the rules are src/campclickord.js) ----------
// What the player sees of a click order, in the marks the fleet's orders already use (src/campjuiceping.js: the thin mint ring of "this ship took my order"):
//   the pick      a steady mint ring round the ship that is picked (Hale's fighter or the cruiser), breathing a little, with four short ticks: "this one is waiting for its target"
//   the answer    as the order is given, the fleet orders' own ring opens once on the ship that takes it (campJuicePingAt)
//   the order     while it stands: a thin dashed mint line from the ship to what it was sent at, and a small ring round that thing (a point: a small cross). Gone the moment the order is over,
//                 so a flight key that takes Hale's stick back is seen at once: the line is gone.
// The order's WORD is the toast the click gives ("Hale  attack  Raider 3": the words of the order line, src/camporderline.js) and the target's own bracket (a hostile or a friend clicked is the target held).
// The picture only (src/campjuice.js): nothing is written to the sim. With reduced motion the rings do not breathe or open. Off with the click orders' own switch (CAMP.flags.clickord), ?clickord=0 and ?juice=0.
//   campClickOrdDashes(x0, y0, x1, y1, dash, gap, skip0, skip1)   PURE: the dashes of a line that starts skip0 from its first end and stops skip1 short of its second: [[ax, ay, bx, by], ...] (at most 60)
const CAMPCLICKORDDRAW = { color: 0x7af0c8, w: 1.5, selA: 0.85, lineA: 0.42, ringA: 0.7, dash: 10, gap: 8, k: 0.95, min: 17, tick: 6, breathe: 0.06, period: 900, toK: 1.25, toMin: 13, cross: 7 };
function campClickOrdDashes(x0, y0, x1, y1, dash, gap, skip0, skip1) {
  const d = Math.hypot(x1 - x0, y1 - y0), out = []; if (!(d > 0) || !(dash > 0)) return out;
  const ux = (x1 - x0) / d, uy = (y1 - y0) / d, end = d - Math.max(0, skip1 || 0), step = Math.max(dash + Math.max(0, gap || 0), (end - (skip0 || 0)) / 60);
  for (let a = Math.max(0, skip0 || 0); a < end && out.length < 60; a += step) { const b = Math.min(end, a + step * dash / (dash + Math.max(0, gap || 0))); out.push([x0 + ux * a, y0 + uy * a, x0 + ux * b, y0 + uy * b]); }
  return out;
}
campJuicePart({
  id: 'clickord', flag: 'clickord',
  reset(s) { s.juice.clickord = { n: 0, pings: [] }; },
  frame(s, dt, me, g) {
    const Q = s.juice.clickord, C = s.camp, K = CAMPCLICKORDDRAW; if (!Q || typeof campClickOrdShow !== 'function') return;
    const V = campClickOrdShow(C); if (s.mode !== 'play' || !g || typeof g.strokeCircle !== 'function') { Q.n = V.n; return; }
    const z = campJuiceUnit(s), still = campJuiceStill(), lenOf = u => (typeof slookMarkLen === 'function' ? slookMarkLen(s, u) : 22), R = u => Math.max(lenOf(u) * K.k, K.min * z);
    V.list.forEach(o => { // the order that stands: the line and the mark on what it was sent at
      const r0 = R(o.unit), r1 = Math.max((o.to.r || 0) * K.toK, K.toMin * z);
      const red = o.kind === 'attack' && typeof campAtkLineOn === 'function' && campAtkLineOn(C) && typeof campJuiceOn === 'function' && campJuiceOn('atkline'); // an ATTACK has the thin red dotted line of its own (src/campatkline.js): the mint dashes are the guard's, the go's and the rest's
      g.lineStyle(K.w * z, K.color, K.lineA);
      if (!red) campClickOrdDashes(o.unit.x, o.unit.y, o.to.x, o.to.y, K.dash * z, K.gap * z, r0, r1).forEach(d => g.lineBetween(d[0], d[1], d[2], d[3]));
      g.lineStyle(K.w * z, K.color, K.ringA);
      if (o.kind === 'go' && !(o.to.r > 0)) { const c = K.cross * z; g.lineBetween(o.to.x - c, o.to.y, o.to.x + c, o.to.y); g.lineBetween(o.to.x, o.to.y - c, o.to.x, o.to.y + c); }
      else { const aside = typeof campFightCalm === 'function' ? 1 - campFightCalm(s, o.to) : 1; if (aside > 0.01) { g.lineStyle(K.w * z, K.color, K.ringA * aside); g.strokeCircle(o.to.x, o.to.y, r1); } } // (far out in a dogfight a hostile has one mark: src/campfightmarks.js)
      if (o.at != null && C.t - o.at >= 0 && typeof campJuicePingAt === 'function') { const A = campJuicePingAt(C.t - o.at); if (A) { g.lineStyle(K.w * z, K.color, A.a); g.strokeCircle(o.unit.x, o.unit.y, R(o.unit) * (still ? 1 : A.k)); } } // the answer: the fleet orders' own ring, once
    });
    if (V.selUnit && V.selUnit.hp > 0) { // the pick
      const u = V.selUnit, b = still ? 1 : 1 + K.breathe * Math.sin((C.t % K.period) / K.period * Math.PI * 2), r = R(u) * 1.15 * b, t = K.tick * z;
      const qa = typeof campQuietMarks === 'function' && u.cockpit ? campQuietMarks(s) : 1; // THE QUIET SCREEN (src/campquiet.js): in a fight the pick ring on the fighter he flies fades; 1 with it off
      g.lineStyle(K.w * z, K.color, K.selA * qa); g.strokeCircle(u.x, u.y, r);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(q => g.lineBetween(u.x + q[0] * (r + t * 0.4), u.y + q[1] * (r + t * 0.4), u.x + q[0] * (r + t * 1.4), u.y + q[1] * (r + t * 1.4)));
    }
    Q.n = V.n;
  }
});
