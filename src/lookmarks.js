// ---------- CLEANER MARKS ROUND YOUR SHIP (look mock 3; Troy kept it, 28 Dec 2026) ----------
// Round the fighter he flies stood a pile: his brackets, the shield's glass and arcs, two thin bars under the hull, the wing's word, and a second shield and hull bar at the foot of the window.
// Now ONE bracket pair says it all. The brackets are drawn dim, and each post is a gauge that fills from its foot:
//   THE LEFT POST    his shield, in the HUD's teal
//   THE RIGHT POST   his hull, amber; under LOOKMARKS.low of whole it is red and beats (steady under reduced motion), with a soft red light on it
//   THE CHEVRON      a small open amber chevron just outside the brackets, on the side the mission's goal is (src/campnumkeys.js campNumGoal); none when there is no goal or he is on it
//   THE PINK ARC     a short pink arc outside the brackets on the side the last shot that struck him came from; it stands LOOKMARKS.threat.hold ms after the hit and fades
//   A HIT            on his shield: one bright arc on that side, a spot of light and a faint whole ring, gone in LOOKMARKS.hit.ms (the standing glass, its sun rim and its arc are not drawn)
// While this is on, the bars under his ship (src/campownbarsdraw.js), the wing's word under it (src/campwingtag.js) and the bar at the foot (src/rvbhull.js) are left out: each asks lookMarksOwns.
// A shield that is down keeps its thin red ring and the red flash of a hull hit (src/campbubbledraw.js): that says a thing no post says.
// PICTURE ONLY (a piece of the feel hook, src/campjuice.js): the battle is read (his fighter, its shield and hull, the sim's 'hit' event, the goal), nothing is written. Nothing is made per frame.
// Switch: campFeatureOn('lookmarks') (src/feat_lookmarks.js), ?lookmarks=0; off in the node harness. Off: this file draws nothing and every asker hears "not mine".
//   lookMarksPosts(x, y, half, z, shield, hull, out)   PURE: the two gauge lines in world px: out.sh and out.hull are [x0, y0, x1, y1] from the foot up (a share of 0 or less: null; shield < 0: he has none)
//   lookMarksLow(hull)                                 PURE: is the hull post the red one
//   lookMarksPulse(ms, low, still)                     PURE: the red post's strength now
//   lookMarksChevron(x, y, half, z, ang, out)          PURE: the chevron's three points in world px, [x0, y0, x1, y1, x2, y2]
//   lookMarksThreat(age)                               PURE: 0 to 1, the pink arc's strength `age` ms after the hit
//   lookMarksHit(age, out)                             PURE: a hit on the shield that old: { u (strength), half (the arc's half width, rad) }; u 0 when it is over
//   lookMarksOwns(s)                                   are his marks this piece's now (the others leave theirs out)
//   lookMarksBubble(s, g, me, x, y, R, col, V, now, still, z)   src/campbubbledraw.js asks before its glass: true when the hits were drawn here
const LOOKMARKS = {
  dim: 0.45,                                             // the brackets' strength (they were 0.95: the posts are the bright part now)
  post: { w: 3, shield: 0x7fe0ea, hull: 0xffbe6e, low: 0xff6a4a },
  low: 0.35, beat: 9, beatMin: 0.6,                      // the hull's share under which the post is red; its beat (rad a second) and the least it falls to
  glow: { w: 9, a: 0.3 },                                // the red post's soft light: a wide faint line under it (added light)
  chev: { gap: 16, w: 2, color: 0xffbe6e, back: 3, half: 5, near: 60, every: 12 },   // px outside the brackets; the line; the arms; no chevron within `near` screen px of the goal; the goal is asked every so many frames
  threat: { gap: 10, half: 0.32, w: 2, color: 0xff6fa8, a: 0.55, hold: 1600, fade: 500 },
  hit: { ms: 380, half: 0.9, w: 2.4, rim: 0xe6faff, ring: 0.3, ringW: 1.2, spot: 15, spotA: 0.4 },
  check: 30                                              // the switch (the address is read) is asked every so many frames
};
function lookMarksPosts(x, y, half, z, shield, hull, out) {
  const u = z > 0 ? 1 / z : 1, h = half * u, t = half * (typeof RVBMARK === 'object' ? RVBMARK.tall : 0.8) * u, o = out || {}, c = v => v > 1 ? 1 : v;
  o.sh = shield > 0 ? [x - h, y + t, x - h, y + t - 2 * t * c(shield)] : null;
  o.hull = hull > 0 ? [x + h, y + t, x + h, y + t - 2 * t * c(hull)] : null;
  return o;
}
const lookMarksLow = hull => hull < LOOKMARKS.low;
const lookMarksPulse = (ms, low, still) => !low ? 1 : still ? 1 : LOOKMARKS.beatMin + (1 - LOOKMARKS.beatMin) * (0.5 + 0.5 * Math.sin(ms / 1000 * LOOKMARKS.beat));
function lookMarksChevron(x, y, half, z, ang, out) {
  const K = LOOKMARKS.chev, u = z > 0 ? 1 / z : 1, r = (half + K.gap) * u, c = Math.cos(ang), s = Math.sin(ang), cx = x + c * r, cy = y + s * r, o = out || [];
  const p = (i, lx, ly) => { o[i] = cx + (lx * c - ly * s) * u; o[i + 1] = cy + (lx * s + ly * c) * u; };
  p(0, -K.back, -K.half); p(2, K.back, 0); p(4, -K.back, K.half); o.length = 6;
  return o;
}
function lookMarksThreat(age) { const K = LOOKMARKS.threat; return !(age >= 0) || age >= K.hold + K.fade ? 0 : age <= K.hold ? 1 : 1 - (age - K.hold) / K.fade; }
function lookMarksHit(age, out) {
  const K = LOOKMARKS.hit, o = out || {}, q = age / K.ms;
  if (!(q >= 0) || q >= 1) { o.u = 0; o.half = 0; return o; }
  o.u = 1 - q; o.half = K.half * (0.35 + 0.65 * q); return o;
}
const lookMarksOwns = s => !!(s && s.juice && s.juice.lookmarks && s.juice.lookmarks.owns === true);
const LOOKMARKS_A = {}, LOOKMARKS_P = {}, LOOKMARKS_C = [];
function lookMarksArc(g, x, y, R, a0, a1) { if (typeof g.beginPath === 'function' && typeof g.arc === 'function' && typeof g.strokePath === 'function') { g.beginPath(); g.arc(x, y, R, a0, a1, false); g.strokePath(); } }
function lookMarksBubble(s, g, me, x, y, R, col, V, now, still, z) {
  if (!lookMarksOwns(s) || !g || !V || !V.hits) return false;
  const K = LOOKMARKS.hit;
  for (let i = 0; i < V.hits.length; i++) {
    const h = V.hits[i]; if (h.hull) continue; const H = lookMarksHit(now - h.t0, LOOKMARKS_A); if (!(H.u > 0)) continue;
    const half = still ? K.half : H.half;
    g.lineStyle(K.w * z, K.rim, H.u); lookMarksArc(g, x, y, R * 0.97, h.a - half, h.a + half);
    g.fillStyle(K.rim, K.spotA * H.u); g.fillCircle(x + Math.cos(h.a) * R, y + Math.sin(h.a) * R, (still ? K.spot * 0.6 : K.spot * H.u + 3) * z);
    if (typeof g.strokeCircle === 'function') { g.lineStyle(K.ringW * z, col, K.ring * H.u); g.strokeCircle(x, y, R); }
  }
  return true;
}
function lookMarksQuiet(s, V) { // off, or nobody flies a fighter: nothing of it is left on the screen
  if (!V) return; V.owns = false;
  if (V.drawn && s.lookMarksG && typeof s.lookMarksG.clear === 'function') s.lookMarksG.clear();
  V.drawn = false;
}
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'lookmarks', flag: 'lookmarks',
  reset(s) {
    const old = s.lookMarksG; try { if (old && old.active !== false && typeof old.destroy === 'function') old.destroy(); } catch (e) { /* it went with its scene */ } s.lookMarksG = null;
    s.juice.lookmarks = { owns: false, drawn: false, on: false, n: 0, id: '', hitAt: -1e9, hitA: 0, goal: null, gn: 0 };
  },
  idle(s) { lookMarksQuiet(s, s.juice && s.juice.lookmarks); },
  event(s, e, me) {
    const V = s.juice.lookmarks; if (!V || !me || e.type !== 'hit' || e.id !== me.id || typeof e.a !== 'number' || !isFinite(e.a)) return;
    V.hitAt = s.camp.t; V.hitA = e.a;
  },
  frame(s, dt, me, gAdd) {
    const V = s.juice.lookmarks; if (!V) return;
    if (V.n++ % LOOKMARKS.check === 0) V.on = typeof campFeatureOn === 'function' && campFeatureOn('lookmarks');
    const cam = s.cameras && s.cameras.main;
    const show = V.on && !!me && me.hp > 0 && !me.docked && me.kind === 'fighter' && s.mode !== 'intro' && !s.mp && !!cam && !!s.add && typeof s.add.graphics === 'function';
    if (!show) { lookMarksQuiet(s, V); return; }
    V.owns = true;
    if (V.id !== me.id) { V.id = me.id; V.hitAt = -1e9; V.goal = null; V.gn = 0; } // another fighter under him: nothing of the last one's hits
    if (!s.lookMarksG || (s.lookMarksG.active === false && !s.lookMarksG.scene)) s.lookMarksG = s.add.graphics().setDepth(typeof RVBMARK === 'object' ? RVBMARK.depth : 7.9);
    const old = s.rvbMarkG; if (old && old.active !== false && typeof old.clear === 'function') old.clear(); // the review's own brackets (src/rvbmark.js, src/cinehuddraw.js) are drawn again here, dim
    const g = s.lookMarksG, K = LOOKMARKS, C = s.camp, z = cam.zoom > 0 ? cam.zoom : 1, u = 1 / z, x = me.x, y = me.y, still = typeof campJuiceStill === 'function' && campJuiceStill();
    const len = typeof campShipMarkHull === 'function' ? campShipMarkHull(me) : 22, half = typeof rvbMarkHalf === 'function' ? rvbMarkHalf((len > 0 ? len : 22) * z) : Math.max(7, (len > 0 ? len : 22) * z * 0.85 / 2 + 5);
    const R = typeof RVBMARK === 'object' ? RVBMARK : { tall: 0.8, foot: 0.32, w: 1.6 }, Cn = typeof CINEHUD === 'object' ? CINEHUD.canvas : { mark: 0xfff1dc, markGlow: 0xffbe6e, markGlowA: 0.22, markGlowW: 5 };
    const h = half * u, t = half * R.tall * u, f = half * R.foot * u;
    g.clear();
    for (let p = 0; p < 2; p++) { // the brackets, dim: a soft wide line under a thin warm white one
      if (p === 0) g.lineStyle(Cn.markGlowW * u, Cn.markGlow, Cn.markGlowA * K.dim); else g.lineStyle(R.w * u, Cn.mark, 0.95 * K.dim);
      g.beginPath();
      g.moveTo(x - h + f, y - t); g.lineTo(x - h, y - t); g.lineTo(x - h, y + t); g.lineTo(x - h + f, y + t);
      g.moveTo(x + h - f, y - t); g.lineTo(x + h, y - t); g.lineTo(x + h, y + t); g.lineTo(x + h - f, y + t);
      g.strokePath();
    }
    // the posts: his shield on the left, his hull on the right
    const hull = me.maxHp > 0 ? Math.max(0, Math.min(1, me.hp / me.maxHp)) : 1, sh = typeof campOwnBarsSh === 'function' ? campOwnBarsSh(C, me) : -1;
    const P = lookMarksPosts(x, y, half, z, sh, hull, LOOKMARKS_P), low = lookMarksLow(hull), beat = lookMarksPulse(typeof campMomentsNow === 'function' ? campMomentsNow(s) : C.t, low, still);
    if (P.sh) { g.lineStyle(K.post.w * u, K.post.shield, 1); g.lineBetween(P.sh[0], P.sh[1], P.sh[2], P.sh[3]); }
    if (P.hull) { g.lineStyle(K.post.w * u, low ? K.post.low : K.post.hull, beat); g.lineBetween(P.hull[0], P.hull[1], P.hull[2], P.hull[3]); }
    if (low && gAdd && typeof gAdd.lineBetween === 'function') { gAdd.lineStyle(K.glow.w * u, K.post.low, K.glow.a * beat); gAdd.lineBetween(x + h, y - t, x + h, y + t); }
    // the chevron on the goal's side (it fades with the other marks on the quiet screen's bare fight)
    if (V.gn++ % K.chev.every === 0) { let G = null; try { G = typeof campNumGoal === 'function' ? campNumGoal(C) : null; } catch (e) { G = null; } V.goal = G && isFinite(G.x) && isFinite(G.y) ? G : null; }
    const G = V.goal, gx = G ? (G.unit && isFinite(G.unit.x) ? G.unit.x : G.x) : 0, gy = G ? (G.unit && isFinite(G.unit.y) ? G.unit.y : G.y) : 0;
    if (G && (!G.unit || G.unit !== me) && Math.hypot(gx - x, gy - y) * z > K.chev.near) {
      const qa = typeof campQuietMarks === 'function' ? campQuietMarks(s) : 1, c = lookMarksChevron(x, y, half, z, Math.atan2(gy - y, gx - x), LOOKMARKS_C);
      if (qa > 0) { g.lineStyle(K.chev.w * u, K.chev.color, qa); g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(c[2], c[3]); g.lineTo(c[4], c[5]); g.strokePath(); }
    }
    // the pink arc toward whoever is shooting him
    const ta = lookMarksThreat(C.t - V.hitAt);
    if (ta > 0) { g.lineStyle(K.threat.w * u, K.threat.color, K.threat.a * ta); lookMarksArc(g, x, y, (half + K.threat.gap) * u, V.hitA - K.threat.half, V.hitA + K.threat.half); }
    V.drawn = true;
  }
});
