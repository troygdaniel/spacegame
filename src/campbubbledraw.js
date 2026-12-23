// ---------- HIS SHIELD IS A BUBBLE HE CAN SEE: the picture (Troy, 22 Dec 2026; option A of the mock) ----------
// WHAT is shown is src/campbubble.js's answer (pure, tests/bubble.mjs); this file only draws it, as one of the feel pieces (src/campjuice.js), on the pieces' shared Graphics (ADD, over the ships, cleared
// every frame), round the fighter he flies and nobody else. It hears the sim's 'hit' event for his fighter (hull: did it get through; a: the side it came from) and reads his shield's share
// (src/campfshield.js campFShieldFrac). Nothing of the sim is written. The few sparks are the punch look's own ring (src/camppunchdraw.js campPunchSpark, when that look is on): its cap is theirs.
// Nothing is made per frame: the hits are a ring of `cap` records made at the reset. With reduced motion: the rings and the arc stand (nothing flies: no shards, no sparks, no flicker).
// While this is on, the shield arc and the break of src/campjuiceshield.js are left out FOR HIS FIGHTER (its sound stays): one picture of his shield, not two.
// Switch: CAMP.flags.bubble, ?bubble=0, and ?juice=0 with the rest of the feel pieces.
//   campBubbleOwns(C, me, id)     is the shield picture of this ship this piece's now (his fighter, with a shield, the piece on)
const CAMPBUBBLEDRAW = { cap: 6 }, CAMPBUBBLE_A = {}, CAMPBUBBLE_B = {};
const campBubbleOwns = (C, me, id) => !!me && me.id === id && typeof campBubbleOn === 'function' && campBubbleOn() && typeof campJuiceOn === 'function' && campJuiceOn('bubble') && typeof campFShieldOn === 'function' && campFShieldOn(C, me);
function campBubbleRingDraw(g, x, y, R, a0, a1, segs) { const n = Math.max(1, segs | 0); for (let k = 0; k < n; k++) { const b0 = a0 + (a1 - a0) * k / n, b1 = a0 + (a1 - a0) * (k + 1) / n; g.lineBetween(x + Math.cos(b0) * R, y + Math.sin(b0) * R, x + Math.cos(b1) * R, y + Math.sin(b1) * R); } }
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'bubble', flag: 'bubble',
  reset(s) { const hits = []; for (let i = 0; i < CAMPBUBBLEDRAW.cap; i++) hits.push({ t0: -1e9, a: 0, hull: false }); s.juice.bubble = { hits, hi: 0, M: { was: null, brokeAt: -1e9, n: 0 }, id: '', lastHit: -1e9, count: { ring: 0, steady: 0, arcs: 0, shards: 0, dashes: 0 } }; },
  event(s, e, me) {
    const V = s.juice.bubble, C = s.camp; if (!V || e.type !== 'hit' || !campBubbleOwns(C, me, e.id) || typeof e.a !== 'number' || !isFinite(e.a)) return;
    const h = V.hits[V.hi]; V.hi = (V.hi + 1) % V.hits.length; h.t0 = C.t; h.a = e.a; h.hull = !!e.hull; if (!e.hull) V.lastHit = C.t;
  },
  frame(s, dt, me, g) {
    const V = s.juice.bubble, C = s.camp; if (!V) return;
    V.count.ring = 0; V.count.steady = 0; V.count.arcs = 0; V.count.shards = 0; V.count.dashes = 0;
    if (!me || !(me.hp > 0) || !campBubbleOwns(C, me, me.id) || s.mode !== 'play') { V.M.was = null; V.id = ''; return; }
    if (V.id !== me.id) { V.id = me.id; V.M.was = null; V.M.brokeAt = -1e9; V.lastHit = -1e9; for (let i = 0; i < V.hits.length; i++) V.hits[i].t0 = -1e9; } // another fighter under him: its shield is seen fresh
    const B = CAMP.bubble, now = C.t, frac = campFShieldFrac(me), still = campJuiceStill(), z = campJuiceUnit(s);
    const broke = campBubbleTrack(V.M, frac, now);
    if (!g) return;
    const sp = s.sp && s.sp[me.id], x = sp && typeof sp.x === 'number' ? sp.x : me.x, y = sp && typeof sp.y === 'number' ? sp.y : me.y; // (round his picture: the recoil's pixel moves both)
    const len = typeof slookMarkLen === 'function' ? slookMarkLen(s, me) : 22, R = Math.max(len * B.k, B.min * z), col = campBubbleColor(frac), A = CAMPBUBBLE_A;
    if (frac > 0) {
      const S0 = campBubbleRing(frac, still ? 0 : now, CAMPBUBBLE_B); // the steady ring: a dim whole circle and the bright arc of the shield that is left, from the top, clockwise
      if (S0.on) { const K = B.ring, n = Math.max(1, Math.ceil(K.segs * S0.arc));
        if (typeof g.strokeCircle === 'function') { g.lineStyle(K.w * z, col, S0.dim); g.strokeCircle(x, y, R); }
        g.lineStyle(K.w * z, col, S0.a); campBubbleRingDraw(g, x, y, R, -Math.PI / 2, -Math.PI / 2 + S0.arc * Math.PI * 2, n); V.count.ring = 1; V.count.steady = n; }
      for (let i = 0; i < V.hits.length; i++) { const h = V.hits[i]; if (h.hull) continue; const S = campBubbleArcAt(now - h.t0, A); if (!(S.a > 0)) continue;
        g.lineStyle(B.arc.w * z, col, S.a * campBubbleFlick(frac, still ? 0 : now)); campBubbleRingDraw(g, x, y, R, h.a - S.half, h.a + S.half, B.arc.segs);
        g.fillStyle(0xffffff, S.a); g.fillCircle(x + Math.cos(h.a) * R, y + Math.sin(h.a) * R, Math.max(1, S.dot) * z); V.count.arcs++; }
    } else {
      // down: the dashed red ring (src/campbubble.js campBubbleGauge, when the hull gauge is on, says how much of it is drawn), a spark of the hull now and then, a red flash where a hit lands
      const G = typeof campBubbleGauge === 'function' ? campBubbleGauge(frac, me.maxHp > 0 ? me.hp / me.maxHp : 1, CAMPBUBBLE_B) : null, D = B.down, a = campBubbleDownAt(still ? 0 : now, !!(G && G.on && G.fast)), share = G && G.on ? G.arc : 1, n = D.dashes, step = Math.PI * 2 / n;
      g.lineStyle(D.w * z, B.colors.red, a);
      for (let k = 0; k < n; k++) { const a0 = -Math.PI / 2 + k * step, end = Math.min(a0 + step * D.share, -Math.PI / 2 + share * Math.PI * 2), a1 = end; if (!(a1 > a0 + 1e-6)) break; /* (the last dash is cut where the hull ends) */ g.lineBetween(x + Math.cos(a0) * R, y + Math.sin(a0) * R, x + Math.cos(a1) * R, y + Math.sin(a1) * R); V.count.dashes++; } // from the top, clockwise
      if (!still && campBubbleSparkDue(V.M, now) && s.juice.punch && typeof campPunchSpark === 'function' && typeof campPunchLive === 'function' && campPunchLive(s)) { const j = campPunchJit(Math.floor(now / 7), 3), j2 = campPunchJit(Math.floor(now / 7), 4) * 0.5 + 0.5; campPunchSpark(s.juice.punch, campPunchClock(s), x, y, j * Math.PI, (D.spark[0] + (D.spark[1] - D.spark[0]) * j2) * z, 320, CAMP.punch.hit.ember, CAMP.punch.hit.w); }
      for (let i = 0; i < V.hits.length; i++) { const h = V.hits[i], age = now - h.t0; if (!h.hull || !(age >= 0) || age >= B.hull.ms) continue; const u = 1 - age / B.hull.ms, r = (me.r || 6) * 0.9, hx = x + Math.cos(h.a) * r, hy = y + Math.sin(h.a) * r; g.fillStyle(B.hull.color, 0.45 * u); g.fillCircle(hx, hy, B.hull.r * 1.8 * z); g.fillStyle(B.hull.color, 0.9 * u); g.fillCircle(hx, hy, B.hull.r * 0.8 * z); }
    }
    // the break: the shards fly out, and one white ring grows (it outlasts the frame the shield went down in)
    if (!still) { const K = B.brk, S = campBubbleBreakAt(now - V.M.brokeAt, A);
      if (S.a > 0) { g.lineStyle(K.w * z, B.colors.blue, S.a); const n = Math.min(24, K.shards | 0);
        for (let k = 0; k < n; k++) { const a0 = (k + 0.5 * ((V.M.n | 0) % 2)) * Math.PI * 2 / n, r = R * (1 + (S.k - 1) * (0.7 + 0.3 * Math.abs(Math.sin(k * 2.4 + (V.M.n | 0))))); g.lineBetween(x + Math.cos(a0 - K.span) * r, y + Math.sin(a0 - K.span) * r, x + Math.cos(a0 + K.span) * r, y + Math.sin(a0 + K.span) * r); V.count.shards++; }
        if (S.ring.a > 0 && typeof g.strokeCircle === 'function') { g.lineStyle(K.ring.w * z, 0xffffff, S.ring.a); g.strokeCircle(x, y, R * S.ring.k); } }
    }
    void broke;
  },
  idle(s) { const V = s.juice && s.juice.bubble; if (V) { V.M.was = null; V.id = ''; V.count.ring = 0; V.count.steady = 0; V.count.arcs = 0; V.count.shards = 0; V.count.dashes = 0; } }
});
