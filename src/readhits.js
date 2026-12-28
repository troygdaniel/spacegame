// ---------- HITS YOU CAN READ (Troy, 28 Dec 2026: look mock 15, "love 15"): the picture of a hit on the fighter he flies ----------
// Before: his shield was a glass sphere that was always there, and a hit on his hull was a small burst of light that left nothing behind.
// Now, on HIS fighter:
//   a hit his SHIELD takes   lights a patch of the shield's cells where it lands (it spreads and fades in 0.6 s), a ripple runs round the shield from that place, and the shot glances off (sparks thrown
//                            along the shield's side). The shield is drawn when it is hit and at no other time: no steady glass, no steady ring.
//   a hit his HULL takes     leaves a scorch mark where it went in, which STAYS (until he is mended whole, or flies another fighter); chips of his paint (blue and gold) tumble away, sparks fly back along
//                            the shot, a hot flash and a small puff of dark smoke.
// The mock is the measure: every size below is the mock's own, in the mock's pixels, and is scaled by his hull's length over the mock's (84 px), the shield's by its radius over the mock's (66 px).
// One of the feel pieces (src/campjuice.js: reset, every sim event, once a frame). It draws with src/hurtkit.js (its own pools) and on the pieces' shared Graphics.
// THE PICTURE ONLY: the sim's 'hit' event is read (id, a: the side it came from, hull: did it get through), his place, heading and speed, and his shield's share; nothing is written and no random
// number of the sim or the page is read (a hit's spread comes from its own count). Where a shot struck is kept here, as draw-only data the rules never read.
// With reduced motion: the patch, the flash and the scorch stand; nothing flies (no sparks, no chips, no ripple, no smoke).
// Switch: CAMP.flags.readhits (src/feat_readhits.js; under 'cinema'), ?readhits=0, and ?juice=0 with the rest of the feel pieces. Off: exactly the game without this file.
// THE HOOKS in other files (each one line; each asks readHitsOwns, which is false with the switch off):
//   src/campbubbledraw.js   the steady ring or glass, the remaining arc, the sun's rim and the "down" circle are left out (the break's shards stay: they are a moment, not a steady picture)
//   src/cinefxdraw.js       the plain burst of a hit on his fighter is left out (this piece draws that hit)
//   readHitsOwns(s, me, id)             is the picture of a hit on this ship this piece's now
//   readHitsSpark(seed, i, a, K, age, out)   PURE: the i-th spark of a burst thrown toward a (K: { speed, spread }) at an age in s: { x, y (from where it began), tx, ty (its tail's end), f (strength) }, or null when it is over
//   readHitsChip(seed, i, a, age, out)  PURE: the i-th chip of paint at an age in s: { x, y, rot, f, gold }, or null
//   readHitsCell(i, j, a, age, out)     PURE: the cell (i, j) of the patch at an age in s: { x, y (from the place of the hit), w (strength) }, or null when it is dark
//   readHitsRipple(age, out)            PURE: the ripple at an age in s: { half (rad each side of the hit), a, w }, or null
//   readHitsMark(seed, a, rot, out)     PURE: the scorch a hit from the side a leaves on a hull that heads rot: { x, y (hull's own frame, mock px), r, turn }
const READHITS = {
  ref: 84, refR: 66,                         // the mock's fighter is 84 px long and its shield 66 px in radius
  cap: { hits: 10, marks: 8, cells: 150, lights: 70, onHull: 12 }, // hits remembered at once, scorch marks kept (the oldest goes), and the most Images of each pool
  shield: {
    ms: 600,                                 // the patch's life
    cell: 6.5, dx: 13, dy: 11.3, grid: 3,    // a cell's radius, the honeycomb's pitch across and down, and how many cells each way from the hit
    lean: 6,                                 // the patch sits this far inside the place of the hit
    patch: [20, 90],                         // the patch's radius: at the hit, and how fast it spreads (px/s)
    least: 0.03,                             // a cell dimmer than this is not drawn
    squash: 0.92,                            // the hit's place on the shield, up and down (the mock's own)
    ripple: { ms: 500, a: 0.5, w: [0.5, 2.5], half: 0.4, run: 2.6, color: [200, 250, 255] }, // the ripple: its life, strength, width from and to, its half arc at first and how far it runs (rad)
    glow: { r: [2, 18], color: [220, 252, 255] }, // the white-cored light at the hit
    sparks: { n: 8, speed: 300, spread: 0.5, lean: Math.PI * 0.1 } // the shot glances off: sparks along the shield's side
  },
  hull: {
    ms: 800, flash: 350,                     // the smoke's life, and the flash's
    at: [14, 10],                            // where on the hull it lands: this far from his middle toward the shot (along, across)
    glow: { r: [2, 34], color: [255, 236, 200] }, warm: { r: 60, a: 0.4, color: [255, 150, 70] }, // the hot flash and the soft warm light round it
    smoke: { n: 3, r: [6, 30], a: 0.32, drift: 30, gap: 4, color: [70, 66, 62] }, // three dark puffs that swell and drift back along the shot
    mark: { r: [9, 6], turn: 3 },            // the scorch: its radius (9, and up to 6 more) and its turn
    sparks: { n: 14, speed: 380, spread: 2.2 },
    chips: { n: 5, ms: 1200, v: [90, 140], spread: 1.8, spin: 18, slow: 0.3, w: 6, colors: [[42, 92, 168], [242, 182, 50]] } // chips of his paint: two blue for each gold
  },
  light: { k: 0.35, ms: 160, rad: 90, color: [255, 233, 176] } // the hit's light on the scene (the cinematic look's lights list, src/cinefx.js), as its own burst gave
};
const READHITS_M = {}, READHITS_O = { x: 0, y: 0, tx: 0, ty: 0, f: 0, rot: 0, gold: false, w: 0, half: 0, a: 0, r: 0, turn: 0 };
function readHitsSpark(seed, i, a, K, age, out) { return hurtKitSpark(seed, i, a, K.speed, K.spread, age, out); } // the mocks' burst (src/hurtkit.js)
function readHitsChip(seed, i, a, age, out) {
  const K = READHITS.hull.chips, H = hurtKitHash, life = K.ms / 1000; if (!(age >= 0) || age >= life) return null;
  const b = a + (H(seed * 11 + i) - 0.5) * K.spread, v = K.v[0] + K.v[1] * H(seed * 13 + i), d = v * age * (1 - age * K.slow), o = out || {};
  o.x = Math.cos(b) * d; o.y = Math.sin(b) * d; o.rot = (H(i + seed) - 0.5) * K.spin * age; o.f = 1 - age / life; o.gold = i % 3 === 0;
  return o;
}
function readHitsCell(i, j, a, age, out) {
  const K = READHITS.shield, f = 1 - age / (K.ms / 1000); if (!(age >= 0) || !(f > 0)) return null;
  const x = (i + (j & 1) * 0.5) * K.dx - Math.cos(a) * K.lean, y = j * K.dy - Math.sin(a) * K.lean, w = Math.max(0, 1 - Math.hypot(x, y) / (K.patch[0] + age * K.patch[1])) * f;
  if (w < K.least) return null;
  const o = out || {}; o.x = x; o.y = y; o.w = w; return o;
}
function readHitsRipple(age, out) {
  const K = READHITS.shield.ripple, rr = age / (K.ms / 1000); if (!(age >= 0) || rr >= 1) return null;
  const o = out || {}; o.half = K.half + rr * K.run; o.a = K.a * (1 - rr); o.w = K.w[1] * (1 - rr) + K.w[0]; return o;
}
function readHitsMark(seed, a, rot, out) {
  const K = READHITS.hull, H = hurtKitHash, wx = Math.cos(a) * K.at[0], wy = Math.sin(a) * K.at[1], c = Math.cos(-rot), n = Math.sin(-rot), o = out || {};
  o.x = wx * c - wy * n; o.y = wx * n + wy * c; o.r = K.mark.r[0] + H(seed) * K.mark.r[1]; o.turn = H(seed * 3) * K.mark.turn;
  return o;
}
const readHitsOwns = (s, me, id) => { const Q = s && s.juice && s.juice.readhits; return !!Q && Q.on === true && !!me && me.hp > 0 && (id === undefined || id === me.id); };
function readHitsRadius(s, me, len) { // the shield's radius, world px: the bubble's own (src/campbubbledraw.js: his drawn picture's length times CAMP.bubble.k), so the patch lies where the break's shards fly from
  const B = typeof CAMP === 'object' && CAMP && CAMP.bubble ? CAMP.bubble : null, z = typeof campJuiceUnit === 'function' ? campJuiceUnit(s) : 1, ml = typeof slookMarkLen === 'function' ? slookMarkLen(s, me) : 0;
  return B && B.k > 0 ? Math.max((ml > 0 ? ml : len) * B.k, (+B.min || 0) * z) : len * READHITS.refR / READHITS.ref;
}
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'readhits', flag: 'readhits',
  reset(s) {
    const K = READHITS.cap, hits = []; for (let i = 0; i < K.hits; i++) hits.push({ t0: -1e9, a: 0, hull: false, seed: 0, x: 0, y: 0, vx: 0, vy: 0 });
    s.juice.readhits = { on: false, hits, hi: 0, marks: [], id: '', seed: 0, cells: hurtKitPool(s, 'readhits-cells', K.cells), lights: hurtKitPool(s, 'readhits-lights', K.lights), onHull: hurtKitPool(s, 'readhits-hull', K.onHull), count: { cells: 0, marks: 0, sparks: 0, chips: 0, ripples: 0 } };
    s.juice.readhits.on = s.juice.readhits.cells.live && hurtKitSwitch(READHITS_M, 'readhits');
  },
  event(s, e, me) {
    const Q = s.juice.readhits, C = s.camp; if (!Q || !Q.on || e.type !== 'hit' || e.tender || !me || e.id !== me.id || typeof e.a !== 'number' || !isFinite(e.a)) return;
    if (Q.id !== me.id) { Q.id = me.id; Q.marks.length = 0; for (let i = 0; i < Q.hits.length; i++) Q.hits[i].t0 = -1e9; }
    const h = Q.hits[Q.hi]; Q.hi = (Q.hi + 1) % Q.hits.length;
    h.t0 = C.t; h.a = e.a; h.hull = !!e.hull; h.seed = ++Q.seed; h.x = me.x; h.y = me.y; h.vx = me.vx || 0; h.vy = me.vy || 0;
    if (h.hull) { const m = readHitsMark(h.seed, e.a, me.rot || 0, {}); m.t0 = C.t; if (Q.marks.length >= READHITS.cap.marks) Q.marks.shift(); Q.marks.push(m); }
    if (typeof cineFxOn === 'function' && cineFxOn(s) && typeof cineFxLight === 'function') { const L = READHITS.light, r = ((me.r || 6) * 0.9); cineFxLight(me.x + Math.cos(e.a) * r, me.y + Math.sin(e.a) * r, L.color, L.k, L.ms, L.rad, typeof cineFxClock === 'function' ? cineFxClock(s) : C.t); }
  },
  frame(s, dt, me, g) {
    const Q = s.juice.readhits, C = s.camp, K = READHITS; if (!Q) return;
    Q.on = Q.cells.live && hurtKitSwitch(READHITS_M, 'readhits');
    const N = Q.count; N.cells = 0; N.marks = 0; N.sparks = 0; N.chips = 0; N.ripples = 0;
    const sp = Q.on && me && me.hp > 0 && s.mode === 'play' && !s.mp ? hurtKitSp(s, me) : null;
    if (!sp) { hurtKitHide(Q.cells); hurtKitHide(Q.lights); hurtKitHide(Q.onHull); if (!me || !(me.hp > 0)) { Q.marks.length = 0; Q.id = ''; } return; }
    if (Q.id !== me.id) { Q.id = me.id; Q.marks.length = 0; for (let i = 0; i < Q.hits.length; i++) Q.hits[i].t0 = -1e9; } // another fighter under him: it has none of the last one's marks
    if (Q.marks.length && me.maxHp > 0 && me.hp >= me.maxHp) Q.marks.length = 0; // mended whole: the scorch is gone
    const now = C.t, still = campJuiceStill(), F = HURTKIT.F, D = HURTKIT.depth, W = 0xffffff, o = READHITS_O;
    const len = hurtKitLen(s, me), u = len / K.ref, x = sp.x, y = sp.y, rot = typeof sp.rotation === 'number' ? sp.rotation : me.rot || 0, c = Math.cos(rot), n = Math.sin(rot), R = readHitsRadius(s, me, len), ur = R / K.refR, over = (sp.depth || 4) + D.over;
    // the scorch marks: they stay on his hull, and turn with it
    for (let i = 0; i < Q.marks.length; i++) { const m = Q.marks[i]; if (hurtKitPut(Q.onHull, F.scorch, W, x + (m.x * c - m.y * n) * u, y + (m.x * n + m.y * c) * u, m.r * u, m.r * u * 0.62, 1, rot + m.turn, false, over)) N.marks++; }
    const SC = hurtKitInt(HURTKIT.spark.color);
    for (let i = 0; i < Q.hits.length; i++) {
      const h = Q.hits[i], age = (now - h.t0) / 1000; if (!(age >= 0) || age > K.hull.chips.ms / 1000) continue;
      const wx = h.x + h.vx * age, wy = h.y + h.vy * age; // where what flew off is now: it keeps the speed he had when he was hit
      if (!h.hull) {
        const S = K.shield, ix = x + Math.cos(h.a) * R, iy = y + Math.sin(h.a) * R * S.squash, f = Math.max(0, 1 - age / (S.ms / 1000));
        if (f > 0) { // the patch of cells, cut off at the shield's edge
          for (let ci = -S.grid; ci <= S.grid; ci++) for (let cj = -S.grid; cj <= S.grid; cj++) { const q = readHitsCell(ci, cj, h.a, still ? 0 : age, o); if (!q) continue; const px = ix + q.x * ur, py = iy + q.y * ur; if (Math.hypot(px - x, py - y) > R + ur) continue; if (hurtKitPut(Q.cells, F.hex, W, px, py, S.cell * ur * 48 / HURTKIT.hex.r, S.cell * ur * 48 / HURTKIT.hex.r, q.w * (still ? f : 1), 0, false, D.light - 0.02)) N.cells++; }
          hurtKitPut(Q.lights, hurtKitHard(S.glow.color), W, ix, iy, (S.glow.r[1] * f + S.glow.r[0]) * ur, (S.glow.r[1] * f + S.glow.r[0]) * ur, f, 0, true, D.light);
        }
        if (still) continue;
        const rp = g ? readHitsRipple(age, o) : null; if (rp) { g.lineStyle(rp.w * ur, hurtKitInt(S.ripple.color), rp.a); hurtKitArc(g, x, y, R, h.a - rp.half, h.a + rp.half); N.ripples++; }
        if (g) { const sgn = hurtKitHash(h.seed) > 0.5 ? 1 : -1, dir = h.a + Math.PI / 2 * sgn + S.sparks.lean, sx = wx + Math.cos(h.a) * R, sy = wy + Math.sin(h.a) * R * S.squash;
          for (let k = 0; k < S.sparks.n; k++) { const q = readHitsSpark(h.seed * 3, k, dir, S.sparks, age, o); if (!q) continue; g.lineStyle(HURTKIT.spark.w * u, SC, q.f); g.lineBetween(sx + q.x * u, sy + q.y * u, sx + q.tx * u, sy + q.ty * u); N.sparks++; } }
        continue;
      }
      const H = K.hull, ox = Math.cos(h.a) * H.at[0] * u, oy = Math.sin(h.a) * H.at[1] * u, ix = x + ox, iy = y + oy, f = Math.max(0, 1 - age / (H.flash / 1000));
      if (f > 0) { const r = (H.glow.r[1] * f + H.glow.r[0]) * u; hurtKitPut(Q.lights, hurtKitHard(H.glow.color), W, ix, iy, r, r, still ? f * 0.6 : f, 0, true, D.light); hurtKitPut(Q.lights, F.soft, hurtKitInt(H.warm.color), ix, iy, H.warm.r * u, H.warm.r * u, H.warm.a * f, 0, true, D.light); }
      if (still) continue;
      const bx = wx + ox, by = wy + oy;
      if (age < H.ms / 1000) for (let k = 0; k < H.smoke.n; k++) hurtKitPut(Q.lights, F.soft, hurtKitInt(H.smoke.color), bx - Math.cos(h.a) * age * H.smoke.drift * u + k * H.smoke.gap * u, by - Math.sin(h.a) * age * H.smoke.drift * u, (H.smoke.r[0] + age * H.smoke.r[1]) * u, (H.smoke.r[0] + age * H.smoke.r[1]) * u, H.smoke.a * (1 - age / (H.ms / 1000)), 0, false, D.light - 0.01);
      for (let k = 0; k < H.chips.n; k++) { const q = readHitsChip(h.seed, k, h.a, age, o); if (!q) continue; if (hurtKitPut(Q.lights, F.chip, hurtKitInt(H.chips.colors[q.gold ? 1 : 0]), bx + q.x * u, by + q.y * u, H.chips.w / 2 * u, H.chips.w / 2 * u, q.f, q.rot, false, D.light - 0.01)) N.chips++; }
      if (g) for (let k = 0; k < H.sparks.n; k++) { const q = readHitsSpark(h.seed * 5, k, h.a, H.sparks, age, o); if (!q) continue; g.lineStyle(HURTKIT.spark.w * u, SC, q.f); g.lineBetween(bx + q.x * u, by + q.y * u, bx + q.tx * u, by + q.ty * u); N.sparks++; }
    }
    hurtKitEnd(Q.cells); hurtKitEnd(Q.lights); hurtKitEnd(Q.onHull);
  },
  idle(s) { const Q = s.juice && s.juice.readhits; if (!Q) return; Q.on = false; hurtKitHide(Q.cells); hurtKitHide(Q.lights); hurtKitHide(Q.onHull); }
});
