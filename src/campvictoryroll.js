// ---------- THE VICTORY ROLL (card orch-victory-roll, 15 Dec 2026; Troy: "have some fun"): a won battle feels won ----------
// In the 1.8 s between the last moment of a WON battle and its card the world stands still (the sim is not stepped any more). In that time Pim's fighter peels off, sweeps past Hale's fighter, rolls once right beside him with a
// ribbon of light off each wing tip, comes round and settles back exactly where he was. The card comes when it always came: nothing waits for this, and no key is taken.
// A ROLL SEEN FROM ABOVE is faked: the wings' width goes with the cosine of the roll (edge-on it is a sliver), the belly is darker than the back, he comes UP TOWARD YOU for it (drawn larger, and in a far view, where a fighter
// is some 14 px, as large as it takes to see the roll: CAMPROLL.px) and goes down again into his place, and the two ribbons, each left by its own wing tip, cross and wind round each other behind him.
// PICTURE ONLY: the sim is read (places, headings, hulls) and never written; no random number, no sound, no word. What flies is a stand-in with the ship's own picture; the ship's own sprite is hidden meanwhile and shown again at the end.
// It is all UNDER the cruiser's layer and under Hale's: nothing is drawn on or over her. When it would not look right (Pim or Hale lost, docked or out of the view, the two too far apart, no clear way past, no motion wanted) nothing happens.
// The switch: CAMP.flags.victoryroll, OFF until Troy has seen it; the address ?victoryroll=1 turns it on for a try (and =0 off). Off: nothing is made, nothing is drawn.
//   campRollOn()                              the switch
//   campRollPair(C)                           PURE: { pim, hale } when both fighters are out and whole, or null
//   campRollPath(pim, hale, L, w)             PURE: one closed way { pts: [[x, y, rot]], s: [px flown], len, at: px flown beside Hale }: from his place, past Hale, round and home on the heading he had. w: { R, off, turn, side, back }
//                                             (R: the turns' radius, off: how far off Hale, turn: round away from him or round him, side: which side of him he passes, back: he passes him on the way back); null when there is no such way
//   campRollPlan(pim, hale, L, keep, view)    PURE: the best of the ways (short, clear of the other ships, the roll beside Hale and never under the cruiser), or null. keep: [{ x, y, r }] the other ships, cruiser: { x, y, rot, a, b, k: 1 } (half length, half width); view: { x0, y0, x1, y1 }
//   campRollBig(L, z)                         PURE: how many times larger he is drawn in the roll, for a hull L px long at zoom z
//   campRollAt(P, ms)                         PURE: the fighter then: { x, y, rot, phi, wide (-1 to 1: the wings' width, under 0 the belly), lift, done }
//   campRollTrail(P, ms)                      PURE: the light then: [{ x0, y0, x1, y1, w, a, color }]
//   campRollStart(scene)                      the battle is won: begins it (once a battle); false when it does not happen
//   campRollSync(scene, dt)                   once a frame, after the ships' sprites are in place          campRollEnd(scene)   everything is given back
const CAMPROLL = {
  ms: 1660, ramp: 0.2, roll: 660, keepIn: 220,                        // the whole flight (the card comes at 1800), the share of it that is speeding up and again slowing down, the roll, and the least time before and after it
  near: 9, step: 1.2,                                                 // in hull lengths: the farthest Pim may be from Hale; abreast of him Pim passes this far ahead instead
  R: [0.55, 0.75, 1, 1.35], off: [0.8, 1, 1.3], lead: 0.8,          // in hull lengths: the turns' radius and the distance off Hale that are tried, and the straight bit before a turn
  thin: 0.12, lift: 1.3, px: 48, bank: 0.3, belly: 0x8090a8,        // the sliver's least width, how much larger he is in the roll and how long his hull then is on the screen at the least (px), how much a turn narrows the wings, the belly's shade
  tip: 0.34, life: 620, n: 26, w: 0.07, a: 0.85, tips: [0xffb347, 0xfff0c8], jet: 0x8fdcff, jetLife: 170, // the ribbons: from this share of the hull out, how long the light stays (ms), its pieces, width (of the hull), strength; Pim's orange and a warm white
  depth: 4.2, trail: 3.9, margin: 0.8, hud: [60, 110]                  // layers: over the wing (4), under Hale (4.4) and the cruiser (5); how far inside the view's edge it all stays (hull lengths), and the HUD's rows at the top and the foot (px)
};
function campRollOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.victoryroll === true;
  try { const m = typeof location === 'object' && location && /[?&]victoryroll=([^&#]*)/i.exec(String(location.search || '')), v = m ? addrSwitch(m[1]) : null; if (v !== null) on = v; } catch (e) { /* no address */ }
  return on;
}
function campRollPair(C) {
  const of = id => (C && C.ships ? C.ships.find(u => u && u.kind === 'fighter' && u.team === 'earth' && u.pilot === id && u.hp > 0 && !u.docked && !u.gone && !u.repair) : null) || null; // (the pilots' ids: CAMP.pilots; Wedge is Hale, Apollo is Pim, as in src/m1room.js)
  const hale = of('wedge'), pim = of('apollo'); return hale && pim ? { pim, hale } : null;
}
const campRollBig = (L, z) => Math.max(CAMPROLL.lift, L > 0 && z > 0 ? CAMPROLL.px / (L * z) : 0);
function campRollPath(pim, hale, L, w) {
  const K = CAMPROLL, c = Math.cos(pim.rot || 0), sn = Math.sin(pim.rot || 0), dx = hale.x - pim.x, dy = hale.y - pim.y, hx = dx * c + dy * sn, hy0 = -dx * sn + dy * c, f = hy0 < 0 ? -1 : 1, hy = hy0 * f; // in his own frame: x ahead of him, y toward Hale's side
  const ax = Math.abs(hx) < K.step * L ? K.step * L : hx, ay = hy - w.off * L * w.side, R = w.R * L, first = ax > 0 ? [0, 0] : [ax, ay], second = ax > 0 ? [ax, ay] : [0, 0], lead = K.lead * L + R;
  const yf = w.turn < 0 ? Math.min(0, ay) - 2 * R : Math.max(0, ay, hy + w.off * L) + 2 * R, d = w.turn;                              // the way back: on the side away from Hale (-1) or round him (1)
  const ring = [[first[0], first[1], 1, 0], [second[0], second[1], 1, 0], [second[0] + lead, (second[1] + yf) / 2, 0, d], [(first[0] + second[0]) / 2, yf, -1, 0], [first[0] - lead, (first[1] + yf) / 2, 0, -d]];
  let start = ax > 0 ? 0 : 1; if (w.back) { const q = ay < 0 ? -1 : 1; start = 0; ring.length = 0; if (Math.abs(ay) < 0.7 * L) return null; ring.push([0, 0, 1, 0], [Math.max(0, hx) + R, ay / 2, 0, q], [hx, ay, -1, 0], [Math.min(0, hx) - R, ay / 2, 0, -q]); } // round and past Hale the other way, on the way back
  const px = w.back ? hx : ax, wp = ring.slice(start).concat(ring.slice(0, start)), pts = [], s = [0], n = 24; wp.push(wp[0]); let at = 0;
  for (let i = 0; i + 1 < wp.length; i++) { // a smooth curve through the points, with the heading given at each
    const A = wp[i], B = wp[i + 1], m = Math.hypot(B[0] - A[0], B[1] - A[1]) * (A[2] === B[2] ? 1 : 1.17);
    if (A[0] === px && A[1] === ay && i > 0) at = pts.length;
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, e = -2 * t3 + 3 * t2, g = t3 - t2; pts.push([a * A[0] + b * m * A[2] + e * B[0] + g * m * B[2], a * A[1] + b * m * A[3] + e * B[1] + g * m * B[3]]); }
  }
  pts.push([0, 0]);
  const out = pts.map(p => [pim.x + p[0] * c - p[1] * f * sn, pim.y + p[0] * sn + p[1] * f * c, 0]), N = out.length;
  for (let i = 1; i < N; i++) s.push(s[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  let r = pim.rot || 0; out[0][2] = r;
  for (let i = 1; i < N; i++) { const q = i < N - 1 ? Math.atan2(out[i + 1][1] - out[i - 1][1], out[i + 1][0] - out[i - 1][0]) : pim.rot || 0; r += Math.atan2(Math.sin(q - r), Math.cos(q - r)); out[i][2] = r; } // (unwound: no jump from pi to -pi)
  return { pts: out, s, len: s[N - 1], at: s[at], L };
}
function campRollEase(p) { const a = CAMPROLL.ramp, v = 1 / (1 - a); p = Math.max(0, Math.min(1, p)); return p < a ? v * p * p / (2 * a) : p > 1 - a ? 1 - v * (1 - p) * (1 - p) / (2 * a) : v * (p - a / 2); } // PURE: the share of the way flown: up to speed, steady, down to nothing
function campRollTimes(P) { // PURE: when the roll is: its middle is the moment he is beside Hale
  const K = CAMPROLL, q = P.len > 0 ? P.at / P.len : 0.5; let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (campRollEase(m) < q) lo = m; else hi = m; }
  P.r0 = Math.max(K.keepIn, Math.min(K.ms - K.keepIn - K.roll, lo * K.ms - K.roll / 2)); return P;
}
function campRollPlan(pim, hale, L, keep, view) {
  const K = CAMPROLL; if (!pim || !hale || !(L > 0) || Math.hypot(hale.x - pim.x, hale.y - pim.y) > K.near * L) return null;
  let best = null, bs = Infinity; const pad = K.margin * L, V = view;
  if (V && !(hale.x > V.x0 + pad && hale.x < V.x1 - pad && hale.y > V.y0 + pad && hale.y < V.y1 - pad)) return null;
  [0, -1, 1].forEach(turn => [1, -1].forEach(side => K.R.forEach(R => K.off.forEach(off => {
    const P = campRollPath(pim, hale, L, { R, off, turn: turn || 1, side, back: !turn }); if (!P) return; campRollTimes(P);
    const M = campRollAt(P, P.r0 + K.roll / 2); let bad = P.len / L * 0.5 + 4 * Math.hypot(M.x - hale.x, M.y - hale.y) / L; // short, and the roll beside Hale
    let kink = 0; for (let i = 1; i < P.pts.length; i++) { const ds = P.s[i] - P.s[i - 1]; if (ds > 0.01 * L) kink = Math.max(kink, Math.abs(P.pts[i][2] - P.pts[i - 1][2]) / ds * L); } bad += 4 * Math.max(0, kink - 1.6); // no turn on the spot (a turn tighter than about 0.6 of a hull)
    for (let i = 0; i < P.pts.length; i += 2) {
      const q = P.pts[i]; if (V && !(q[0] > V.x0 + pad && q[0] < V.x1 - pad && q[1] > V.y0 + pad && q[1] < V.y1 - pad)) return;
      const dh = Math.hypot(q[0] - hale.x, q[1] - hale.y); if (dh < 0.7 * L) { if (i > 4 && i < P.pts.length - 4) return; }              // never through Hale
      (keep || []).forEach(o => {
        if (!o.k) { const d = Math.hypot(q[0] - o.x, q[1] - o.y), r = o.r + 0.45 * L; if (d < r) bad += 2 * (1 - d / r); return; }
        const c = Math.cos(o.rot || 0), sn = Math.sin(o.rot || 0), x = (q[0] - o.x) * c + (q[1] - o.y) * sn, y = -(q[0] - o.x) * sn + (q[1] - o.y) * c; if (Math.abs(x) < o.a + 0.3 * L && Math.abs(y) < o.b + 0.3 * L) bad += 1;
      });
    }
    for (let k = 0; k <= 8; k++) { const A = campRollAt(P, P.r0 + K.roll * k / 8); if ((keep || []).some(o => { if (!o.k) return false; const c = Math.cos(o.rot || 0), sn = Math.sin(o.rot || 0); return Math.abs((A.x - o.x) * c + (A.y - o.y) * sn) < o.a + 0.2 * L && Math.abs(-(A.x - o.x) * sn + (A.y - o.y) * c) < o.b + 0.2 * L; })) return; } // the roll itself is never under the cruiser: it would not be seen
    if (bad < bs) { bs = bad; best = P; }
  }))));
  return best;
}
function campRollAt(P, ms) {
  const K = CAMPROLL, t = Math.max(0, Math.min(K.ms, ms)), d = campRollEase(t / K.ms) * P.len, N = P.pts.length; let i = Math.min(N - 2, Math.max(0, Math.floor(N * d / (P.len || 1))));
  while (i > 0 && P.s[i] > d) i--; while (i < N - 2 && P.s[i + 1] < d) i++;
  const a = P.pts[i], b = P.pts[i + 1], ds = P.s[i + 1] - P.s[i], k = ds > 0 ? Math.max(0, Math.min(1, (d - P.s[i]) / ds)) : 0, p = Math.max(0, Math.min(1, (t - P.r0) / K.roll)), e = p * p * (3 - 2 * p), phi = 2 * Math.PI * (0.5 * e + 0.5 * p);
  const st = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, up = st(t / (P.r0 + K.roll * 0.35)) * (1 - st((t - P.r0 - K.roll * 0.65) / (K.ms - P.r0 - K.roll * 0.65)));   // up toward you, and down again
  const curve = ds > 0 ? Math.min(1, Math.abs(b[2] - a[2]) / ds * P.L) : 0, sp = Math.min(1, t / (K.ms * K.ramp), (K.ms - t) / (K.ms * K.ramp));   // how hard he is turning: the wings bank
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, rot: a[2] + (b[2] - a[2]) * k, phi, wide: p > 0 && p < 1 ? Math.cos(phi) : 1 - K.bank * curve * sp, lift: 1 + ((P.big || K.lift) - 1) * up, done: ms >= K.ms };
}
function campRollTrail(P, ms) {
  const K = CAMPROLL, L = P.L, out = [], end = Math.min(ms, K.ms);
  const ribbon = (life, n, color, w, al, tip) => { let q = null; for (let i = 0; i <= n; i++) {
    const t = end - life * i / n, age = (ms - t) / life; if (t < 0 || age >= 1) break; const A = campRollAt(P, t), c = Math.cos(A.rot), s = Math.sin(A.rot), y = tip * K.tip * L * A.wide * A.lift, x = -(tip ? 0.2 : 0.42) * L * A.lift, fade = Math.min(1, t / 200, (K.ms - t) / 120 + 0.15), pt = [A.x + x * c - y * s, A.y + x * s + y * c];
    if (q && fade > 0) out.push({ x0: q[0], y0: q[1], x1: pt[0], y1: pt[1], w: L * A.lift * w * (1 - 0.6 * age), a: al * (1 - age) * fade, color }); q = pt; } };
  ribbon(K.jetLife, 10, K.jet, K.w * 1.5, 0.4, 0); ribbon(K.life, K.n, K.tips[0], K.w, K.a, 1); ribbon(K.life, K.n, K.tips[1], K.w, K.a, -1);
  return out;
}
const campRollMix = wide => { const k = Math.max(0, Math.min(1, 0.5 - wide * 1.5)), b = CAMPROLL.belly, m = sh => Math.round(255 + (((b >> sh) & 255) - 255) * k); return (m(16) << 16) | (m(8) << 8) | m(0); }; // PURE: the light on him: white for the back, the belly's shade when he is upside down
function campRollStart(scene) {
  const C = scene && scene.camp; if (!C || C.result !== 'won' || !campRollOn() || scene.mode !== 'play' || scene.mp || !scene.add || !scene.sp || (scene.vroll && scene.vroll.C === C) || (C.m1cine && C.m1cine.on) || (typeof campMomentsStill === 'function' && campMomentsStill())) return false;
  const who = campRollPair(C), cam = scene.cameras && scene.cameras.main; if (!who || !cam || !(cam.zoom > 0) || !cam.midPoint) return false;
  const sp = scene.sp[who.pim.id], hs = scene.sp[who.hale.id], len = k => (CAMP.size[k] && CAMP.size[k].len) || 30, kOf = u => { const q = scene.sp[u.id]; return q && q._k > 1 ? q._k : 1; };
  if (!sp || !hs || sp.visible === false || hs.visible === false || !sp.texture) return false;
  const story = typeof m1sceneState === 'function' && C.m1 ? m1sceneState(scene).co : null; // (after a cinematic the story's camera is on its way back to the flight's own zoom, z0: src/m1scene.js)
  const L = len('fighter') * kOf(who.pim), z = Math.min(cam.zoom, typeof CAMZOOM === 'object' && CAMZOOM.want > 0 ? CAMZOOM.want : cam.zoom, story && story.z0 > 0 ? story.z0 : Infinity), big = campRollBig(L, z), c = C.carrier, keep = C.ships.filter(u => u.hp > 0 && !u.docked && u !== c && u !== who.pim && u !== who.hale).map(u => ({ x: u.x, y: u.y, r: len(u.kind) * kOf(u) * 0.5 }));
  if (c && c.hp > 0) { const q = scene.sp[c.id], k = Math.max(kOf(c), q && q._l3 && typeof look3dLeastK === 'function' ? look3dLeastK('carrier', z) : 1); keep.push({ x: c.x, y: c.y, rot: c.rot, a: len('carrier') * k * 0.5, b: len('carrier') * k * 0.28, k: 1 }); } // (as long as she is drawn at that zoom)
  const B = scene.beat, pan = B && !B.still && cam._follow ? [B.x - B.ex, B.y - B.ey] : [0, 0], mx = cam.midPoint.x + pan[0], my = cam.midPoint.y + pan[1], hw = cam.width / z / 2, hh = cam.height / z / 2; // the view (z: where the zoom is going) when the win's own beat has moved it (src/campmoments.js)
  const P = campRollPlan(who.pim, who.hale, L * big / CAMPROLL.lift, keep, { x0: mx - hw, y0: my - hh + CAMPROLL.hud[0] / z, x1: mx + hw, y1: my + hh - CAMPROLL.hud[1] / z }); if (!P) return false; P.L = L; P.big = big; // (the way is as wide as he is then drawn)
  scene.vroll = { C, P, id: who.pim.id, t: 0, over: false, im: scene.add.image(sp.x, sp.y, sp.texture.key).setDepth(CAMPROLL.depth).setVisible(false), g: scene.add.graphics().setDepth(CAMPROLL.trail) };
  if (scene.vroll.g.setBlendMode) scene.vroll.g.setBlendMode('ADD');
  return true;
}
function campRollEnd(scene) {
  const V = scene && scene.vroll; if (!V || V.over) return; V.over = true; if (V.im) V.im.destroy(); if (V.g) V.g.destroy(); V.im = V.g = null;
  const sp = V.C === scene.camp && scene.sp ? scene.sp[V.id] : null; if (sp && typeof sp.setVisible === 'function') sp.setVisible(true);
}
function campRollSync(scene, dt) {
  const V = scene && scene.vroll; if (!V || V.over) return;
  const sp = V.C === scene.camp && scene.sp ? scene.sp[V.id] : null;
  if (!sp || !sp.texture || scene.mode !== 'play' || scene.mp || !campRollOn()) { campRollEnd(scene); return; } // the card is up, a pause, the map: he is back in his place at once
  V.t += Math.max(0, Math.min(250, +dt || 0)); V.P.big = campRollBig(V.P.L, scene.cameras.main.zoom); const A = campRollAt(V.P, V.t), K = CAMPROLL; if (A.done) { campRollEnd(scene); return; }
  const wide = (A.wide < 0 ? -1 : 1) * Math.max(K.thin, Math.abs(A.wide)), g = V.g;
  if (V.im.texture.key !== sp.texture.key) V.im.setTexture(sp.texture.key);
  sp.setVisible(false); V.im.setVisible(true).setOrigin(sp.originX, sp.originY).setPosition(A.x, A.y).setRotation(A.rot).setScale(sp.scaleX * A.lift, sp.scaleY * A.lift * wide).setTint(campRollMix(A.wide));
  g.clear(); campRollTrail(V.P, V.t).forEach(o => { g.lineStyle(o.w, o.color, o.a); g.lineBetween(o.x0, o.y0, o.x1, o.y1); });
}
