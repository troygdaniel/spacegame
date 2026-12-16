// ---------- Ore taken flies to the cruiser, and her store counts it in as it lands (card run-ore-shot; Troy, 16 Dec 2026: "is there some way we can "shoot" the ore over to the cruiser with some feedback on the UI to make it clear that the cruiser is getting it? visually pleasing not too noisy") ----------
// Before: any ship of his that flew over ore took it, the chunk was gone and C.ore went up at once. Nothing said whose it was: the store's bar moved by a hair and there was no number.
// Now the ore breaks into a few warm gold motes that are flung off and curve home to the cruiser, faster as they near her, each with a short fading tail. They wink out at the EDGE of her hull with a small glint in
// space (nothing is ever drawn on the cruiser herself: every point is kept outside her outline, and the layer is under the ships), and as each lands the number beside the ore bar counts up, warms gold for a moment, and a
// small "+12" rises and fades beside it. Pickups close together add into one "+N". With her off the screen the motes go to the screen's edge on her side and fade there; the number still plays.
// THE PICTURE ONLY (a piece of src/campjuice.js): the sim's 'ore' event is read ({ x, y, n }: what was really taken, so a full bay shows nothing), her place and C.ore; nothing is written, no random number is read. C.ore rises
// at the pickup as it always did and whatever asks if something can be paid asks C.ore. Only the number SHOWN lags: it is C.ore less what is still in the air, worked out afresh each time, so it cannot drift: when the
// air is empty it IS C.ore, whatever was spent or sold meanwhile. A pause, the dock, the end of a mission, a new battle or the cruiser's loss empties the air at once.
// With reduced motion there are no motes: the number and its "+N" (which fades and does not rise). Sound: the pickup's own soft blip, at half its strength, when the first mote lands, at most one a burst.
// Switch: CAMP.flags.oreshot: false in the table (the Node tests, the bots), ON where Troy plays (campLanePage, below), the N panel's row 'Ore flies to the cruiser'; ?oreshot=0 or 1 in the address; ?juice=0 with the rest.
//   campOreFlyOn()                          is it on (the scene asks it: the old blip at the pickup is not played as well)
//   campOreShown(C)                         the ore the HUD says: C.ore, less what is in the air while the flight runs
//   campOreCount(n, z)                      PURE: how many motes n ore makes at a zoom z (fewer in a far view)
//   campOreLight(z)                         PURE: how strong and how big the motes are at a zoom z: { a, r }, shares of the close view's
//   campOreHull(c, L)                       PURE: the outline the motes keep out of: { x, y, rot, a, b }, an ellipse just outside the cruiser's picture, L her drawn length
//   campOreEdge(H, th, k)                   PURE: the point of that outline that faces the bearing th, k along it (-1 to 1) for the spread of the motes
//   campOreOut(H, p)                        PURE: the point p, or when it is inside the outline the nearest way out from her middle (p is changed and returned)
//   campOreClip(x, y, E, V)                 PURE: E, or where the way from (x, y) to it leaves the view V = { x0, y0, x1, y1 }: { x, y, cut }
//   campOreAt(m, q, E, u)                   PURE: the mote m = { x, y, fx, fy, bow } at q (0 to 1 of its flight) on its way to E, u world px a screen px: { x, y }
//   campOrePending(B, t)                    PURE: what of the bursts B has not been counted in at the clock t
//   campOreGain(L, t)                       PURE: the "+N" at the clock t: { a (strength), up (0 to 1 of its rise), warm (the number's glow) }, or null when it is over
const CAMPOREFLY = {
  ms: [760, 1150], far: 1800,                // a flight takes this long from close by, and from `far` px and over
  gap: 55,                                   // ms between two motes of a burst
  n: [3, 6], per: 8,                         // motes: the least and the most, one more for each `per` ore
  zFar: 0.35, nFar: 2,                       // under this zoom at most nFar
  light: { z: [0.6, 0.25], a: 0.55, r: 0.8 }, // the view going out from the first zoom to the second: their strength and size fall to these shares (the fighters' trails are what that view is for)
  fling: [26, 46],                           // screen px they are thrown out by (never under as many world px)
  fan: 1.75,                                 // rad each side of "away from her" the throw is spread over
  bow: [0.1, 130],                           // the arc's bend: this share of the way, at most this many screen px
  pow: 2.5,                                  // how the way home gathers speed
  r: 1.9,                                    // a mote's bright middle, screen px at zoom 1 (it is never under this)
  tail: 0.13, tailMax: 64, seg: 7,           // the tail: this share of the flight behind the mote, at most this many screen px, in this many parts
  glint: 240,                                // ms the glint at her edge lasts
  fade: 0.7,                                 // a mote that leaves the screen fades from this share of its flight on
  count: 170,                                // ms one mote's ore takes to count in
  cap: 10,                                   // bursts in the air at most (more: the number is right at once)
  gain: { in: 130, hold: 900, out: 520, warm: 800 }, // the "+N" in ms, and the number's glow
  quiet: 350,                                // ms: no second blip this soon
  inset: 14,                                 // screen px inside the window's border where a mote for a cruiser off the screen fades
  hull: [0.54, 0.3],                         // the outline's half axes over her drawn length (her widest is 0.24 of it each side)
  color: 0xffc766, core: 0xfff3d6,           // the ore's warm gold, and its bright middle
  depth: 3.65                                // under the ships (4), over the world
};
try { // where Troy plays it is on (as the ace flight, src/aceflight.js); the address has the last word
  if (typeof campLanePage === 'function' && campLanePage()) CAMP.flags.oreshot = true;
  const m = typeof location === 'object' && location ? /[?&]oreshot=([^&#]*)/i.exec(String(location.search || '')) : null; if (m) CAMP.flags.oreshot = ['0', 'off', 'false', 'no'].indexOf(m[1].toLowerCase()) < 0;
} catch (e) { /* no address */ }
const CAMPOREFLY_BY = new WeakMap(); // a battle (C) to its scene's note: the HUD's number asks with C alone, and nothing is written on C

// ---- the rules (pure) ----
function campOreCount(n, z) { const K = CAMPOREFLY, k = Math.max(K.n[0], Math.min(K.n[1], K.n[0] + Math.floor((+n || 0) / K.per))); return z > 0 && z < K.zFar ? Math.min(K.nFar, k) : k; }
const campOreLight = z => { const L = CAMPOREFLY.light, t = Math.max(0, Math.min(1, (L.z[0] - z) / (L.z[0] - L.z[1]))); return { a: 1 + (L.a - 1) * t, r: 1 + (L.r - 1) * t }; };
const campOreHull = (c, L) => ({ x: c.x, y: c.y, rot: c.rot || 0, a: L * CAMPOREFLY.hull[0], b: L * CAMPOREFLY.hull[1] });
function campOreEdge(H, th, k) {
  const t = th - H.rot, e = Math.atan2(Math.sin(t) / H.b, Math.cos(t) / H.a) + (k || 0) * 0.3, lx = Math.cos(e) * H.a, ly = Math.sin(e) * H.b, c = Math.cos(H.rot), s = Math.sin(H.rot);
  return { x: H.x + lx * c - ly * s, y: H.y + lx * s + ly * c };
}
function campOreOut(H, p) {
  const dx = p.x - H.x, dy = p.y - H.y; if (dx * dx + dy * dy >= H.a * H.a) return p; // (most of the way is far from her)
  const c = Math.cos(H.rot), s = Math.sin(H.rot), lx = (dx * c + dy * s) / H.a, ly = (dy * c - dx * s) / H.b, d = Math.hypot(lx, ly);
  if (d >= 1) return p;
  if (d < 1e-6) { p.x = H.x - s * H.b; p.y = H.y + c * H.b; return p; }
  p.x = H.x + dx / d; p.y = H.y + dy / d; return p;
}
function campOreClip(x, y, E, V) {
  const inV = (a, b) => a >= V.x0 && a <= V.x1 && b >= V.y0 && b <= V.y1;
  if (inV(E.x, E.y) || !inV(x, y)) return { x: E.x, y: E.y, cut: false };
  const dx = E.x - x, dy = E.y - y; let t = 1;
  if (dx > 0) t = Math.min(t, (V.x1 - x) / dx); else if (dx < 0) t = Math.min(t, (V.x0 - x) / dx);
  if (dy > 0) t = Math.min(t, (V.y1 - y) / dy); else if (dy < 0) t = Math.min(t, (V.y0 - y) / dy);
  return { x: x + dx * t, y: y + dy * t, cut: true };
}
function campOreAt(m, q, E, u) {
  const K = CAMPOREFLY, t = Math.max(0, Math.min(1, q)), g = Math.pow(t, K.pow), o = 1 - Math.min(1, t / 0.45), h = (1 - o * o * o) * (1 - g); // g: the way home, gathering speed; h: the throw, quick and then given back
  const dx = E.x - m.x, dy = E.y - m.y, d = Math.hypot(dx, dy) || 1, b = m.bow * Math.min(K.bow[0] * d, K.bow[1] * u) * 4 * g * (1 - g);
  return { x: m.x + dx * g + m.fx * h - dy / d * b, y: m.y + dy * g + m.fy * h + dx / d * b };
}
function campOrePending(B, t) {
  let p = 0; const K = CAMPOREFLY;
  for (let i = 0; i < B.length; i++) { const b = B[i]; for (let j = 0; j < b.k; j++) p += b.n / b.k * (1 - Math.max(0, Math.min(1, (t - (b.t0 + j * K.gap + b.ms)) / K.count))); }
  return p;
}
function campOreGain(L, t) {
  const G = CAMPOREFLY.gain; if (!L || !(L.n > 0)) return null;
  const age = t - L.t0, since = t - L.at; if (age < 0 || since >= G.hold + G.out) return null;
  const up = Math.min(1, age / (G.hold + G.out)), w = Math.max(0, 1 - since / G.warm);
  return { a: Math.min(1, age / G.in) * (since <= G.hold ? 1 : 1 - (since - G.hold) / G.out), up: 1 - (1 - up) * (1 - up), warm: w * w * (3 - 2 * w) };
}

// ---- the note of a battle ----
const campOreFlyNew = C => ({ C, t: 0, B: [], L: null, beepAt: -1e9, n: 0, drawn: false });
function campOreFlyPiece() { return typeof CAMPJUICE === 'object' ? CAMPJUICE.parts.find(p => p.id === 'oreshot') : null; }
const campOreFlyOn = () => { const p = campOreFlyPiece(); return !!p && !p.dead && campJuiceOn('oreshot'); };
function campOreFlySettle(s) { const Q = s && s.juice && s.juice.ore; if (!Q) return; Q.B.length = 0; Q.L = null; campOreFlyClear(s, Q); } // the air is empty: the number is C.ore
function campOreFlyClear(s, Q) { if (Q.drawn && s.oreFlyG && typeof s.oreFlyG.clear === 'function') s.oreFlyG.clear(); Q.drawn = false; }
const campOreFlyRuns = (s, C) => !!s && s.camp === C && s.mode === 'play' && !C.result && !!C.carrier && C.carrier.hp > 0; // the flight is on, with a cruiser to fly to
function campOreShown(C) {
  const N = C && CAMPOREFLY_BY.get(C); if (!N || !N.Q.B.length || !campOreFlyOn() || !campOreFlyRuns(N.s, C) || N.s.juice.ore !== N.Q) return C ? C.ore : 0;
  const p = campOrePending(N.Q.B, N.Q.t); return p > 0 ? Math.max(0, C.ore - p + 1e-6) : C.ore; // (the crumb: 112 less 12 in thirds is 100, not 99)
}
function campOreFlyG(s) { // a Graphics of its own, under the ships
  if (!s || !s.add || typeof s.add.graphics !== 'function') return null;
  if (!s.oreFlyG || (s.oreFlyG.active === false && !s.oreFlyG.scene)) { const g = s.add.graphics(); if (!g || typeof g.fillCircle !== 'function' || typeof g.lineBetween !== 'function' || g === s.juiceG || g === s.trailG) return null; if (typeof g.setDepth === 'function') g.setDepth(CAMPOREFLY.depth); if (typeof g.setBlendMode === 'function') g.setBlendMode('ADD'); s.oreFlyG = g; }
  return s.oreFlyG;
}
function campOreFlyLanded(Q, n) { // ore came in: a new "+N", or more on the one that is up
  if (Q.L && campOreGain(Q.L, Q.t)) { Q.L.n += n; Q.L.at = Q.t; } else Q.L = { n, t0: Q.t, at: Q.t };
}
function campOreFlyTake(s, e) {
  const Q = s.juice.ore, C = s.camp, K = CAMPOREFLY, c = C.carrier, n = +e.n || 0; if (!(n > 0) || !campOreFlyRuns(s, C)) return;
  if (campJuiceStill() || Q.B.length >= K.cap) { campOreFlyLanded(Q, n); campOreFlyBlip(Q); return; }
  const cam = s.cameras && s.cameras.main, z = cam && cam.zoom > 0 ? cam.zoom : 1, u = campJuiceUnit(s), L = typeof slookMarkLen === 'function' ? slookMarkLen(s, c) : 100, H = campOreHull(c, L);
  const p = campOreOut(H, { x: e.x, y: e.y }), dist = Math.hypot(p.x - c.x, p.y - c.y), away = Math.atan2(p.y - c.y, p.x - c.x), k = campOreCount(n, z), far = Math.min(1, dist / K.far), M = [];
  for (let i = 0; i < k; i++) {
    const w = k > 1 ? i / (k - 1) * 2 - 1 : 0, j = ((Q.n * 7 + i * 13) % 11) / 10, a = away + w * K.fan + (j - 0.5) * 0.5, f = (K.fling[0] + (K.fling[1] - K.fling[0]) * j) * u; // w: -1 to 1 across the fan; j: an even unevenness (no random number)
    M.push({ x: p.x, y: p.y, fx: Math.cos(a) * f, fy: Math.sin(a) * f, bow: -(w || 0.3) * (0.7 + 0.6 * j), w, s: 0.8 + 0.45 * ((i * 5 + Q.n) % 4) / 3 });
  }
  Q.B.push({ n, k, t0: Q.t, ms: K.ms[0] + (K.ms[1] - K.ms[0]) * far, th: away, M, told: false }); Q.n++;
}
function campOreFlyBlip(Q) { if (Q.t - Q.beepAt < CAMPOREFLY.quiet) return; Q.beepAt = Q.t; if (typeof beep === 'function' && typeof document !== 'undefined') beep(900, 0.06, 'triangle', 0.016, 200); } // the pickup's own blip (src/campaignscene.js), at under half its strength

// ---- drawing ----
const CAMPOREFLY_GLOW = [[4.2, 0.035], [3.3, 0.05], [2.5, 0.075], [1.85, 0.12], [1.35, 0.3], [1, 0.5]]; // a mote from the rim in: [its radius over r, its strength]: many thin discs read as one soft glow
function campOreFlySpot(g, x, y, r, a, k) { // k: how far the glow spreads (1: a mote)
  for (let i = 0; i < CAMPOREFLY_GLOW.length; i++) g.fillStyle(CAMPOREFLY.color, CAMPOREFLY_GLOW[i][1] * a).fillCircle(x, y, r * (1 + (CAMPOREFLY_GLOW[i][0] - 1) * (k || 1)));
  g.fillStyle(CAMPOREFLY.core, 0.9 * a).fillCircle(x, y, r * 0.6);
}
function campOreFlyDraw(s, Q, g) {
  const K = CAMPOREFLY, C = s.camp, cam = s.cameras && s.cameras.main, wv = cam && cam.worldView, u = campJuiceUnit(s), L = typeof slookMarkLen === 'function' ? slookMarkLen(s, C.carrier) : 100, H = campOreHull(C.carrier, L), pad = K.inset * u, Z = campOreLight(cam && cam.zoom > 0 ? cam.zoom : 1);
  const V = wv && wv.width > 0 ? { x0: wv.x + pad, y0: wv.y + pad, x1: wv.x + wv.width - pad, y1: wv.y + wv.height - pad } : null;
  for (let i = 0; i < Q.B.length; i++) {
    const b = Q.B[i];
    for (let j = 0; j < b.k; j++) {
      const m = b.M[j], age = Q.t - b.t0 - j * K.gap; if (age < 0 || age >= b.ms + K.glint) continue;
      const E0 = campOreEdge(H, b.th, m.w), E = V ? campOreClip(m.x, m.y, E0, V) : E0, r = K.r * m.s * Z.r * u;
      if (age >= b.ms) { // the glint at her edge: a small soft star in space that closes
        if (E.cut) continue;
        const q = (age - b.ms) / K.glint, a = Z.a * (1 - q) * (1 - q), l = r * (2.2 + 2.6 * q); campOreFlySpot(g, E.x, E.y, r * (0.9 - 0.4 * q), 0.8 * a, 1 + 0.8 * q);
        g.lineStyle(0.8 * u, K.core, 0.45 * a).lineBetween(E.x - l, E.y, E.x + l, E.y); g.lineStyle(0.8 * u, K.core, 0.45 * a).lineBetween(E.x, E.y - l, E.x, E.y + l); continue;
      }
      const q = age / b.ms, p = campOreOut(H, campOreAt(m, q, E, u)), al = Z.a * Math.min(1, age / 70) * (E.cut && q > K.fade ? 1 - (q - K.fade) / (1 - K.fade) : 1); if (!(al > 0.01)) continue;
      let x = p.x, y = p.y, len = 0; // the tail: the way it came, thinner and fainter to its end
      for (let h = 1; h <= K.seg; h++) {
        const t = campOreOut(H, campOreAt(m, q - K.tail * h / K.seg, E, u)), f = 1 - h / (K.seg + 1); let d = Math.hypot(t.x - x, t.y - y), tx = t.x, ty = t.y; if (!(d > 0)) break;
        const room = K.tailMax * u - len, end = d >= room; if (end) { tx = x + (t.x - x) * room / d; ty = y + (t.y - y) * room / d; }
        g.lineStyle(r * 1.7 * f, K.color, 0.62 * al * f * f).lineBetween(x, y, tx, ty); x = tx; y = ty; len += d; if (end) break;
      }
      campOreFlySpot(g, p.x, p.y, r, al);
    }
  }
}
// the number beside the ore bar, and the "+N" in the room between them: elements of the page HUD (src/camppagehud.js), made when first needed, gone when the switch is off
function campOreFlyEl(s) {
  const T = s && s.pageHud && s.pageHud.stock, me = T && T.oreFill && T.oreFill.parentNode, row = me && me.parentNode; if (!row || typeof row.appendChild !== 'function' || !row.ownerDocument || typeof campPageHudEl !== 'function') return null;
  if (T.oreN && T.oreN.row === row) return T.oreN;
  const gain = campPageHudEl(row.ownerDocument, 'span', 'ph-oreg', row), num = campPageHudEl(row.ownerDocument, 'b', 'ph-oren', row); return (T.oreN = { row, gain, num });
}
function campOreFlyHud(s, Q) {
  const E = campOreFlyEl(s); if (!E) return; const set = campPageHudSet, A = Q ? campOreGain(Q.L, Q.t) : null, still = campJuiceStill(), r2 = v => String(Math.round(v * 50) / 50);
  set(E.num, 'text', String(Math.floor(campOreShown(s.camp)))); set(E.num, '--w', r2(A ? A.warm : 0));
  set(E.gain, 'opacity', r2(A ? A.a : 0)); if (A) { set(E.gain, 'text', '+' + Math.round(Q.L.n)); set(E.gain, '--up', r2(still ? 0.5 : A.up)); }
}
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'oreshot', flag: 'oreshot',
  reset(s) { const Q = s.juice.ore = campOreFlyNew(s.camp); s.oreFlyG = null; if (s.camp) CAMPOREFLY_BY.set(s.camp, { s, Q }); },
  event(s, e) { if (!s.juice.ore) return; if (e.type === 'ore') campOreFlyTake(s, e); else if (e.type === 'end' || e.type === 'docked') campOreFlySettle(s); },
  frame(s, dt) {
    let Q = s.juice.ore; const C = s.camp; if (!Q) return;
    if (Q.C !== C) { campOreFlySettle(s); Q = s.juice.ore = campOreFlyNew(C); CAMPOREFLY_BY.set(C, { s, Q }); } // another battle in the same scene
    if (!campOreFlyRuns(s, C)) { campOreFlySettle(s); campOreFlyHud(s, Q); return; }
    if (Q.B.length || Q.L) {
      Q.t += Math.max(0, Math.min(100, +dt || 0)); // its own clock: the frames of the flight
      for (let i = Q.B.length - 1; i >= 0; i--) { const b = Q.B[i]; if (!b.told && Q.t >= b.t0 + b.ms) { b.told = true; campOreFlyLanded(Q, b.n); campOreFlyBlip(Q); } if (Q.t >= b.t0 + (b.k - 1) * CAMPOREFLY.gap + b.ms + Math.max(CAMPOREFLY.count, CAMPOREFLY.glint)) Q.B.splice(i, 1); }
      if (Q.L && !campOreGain(Q.L, Q.t)) Q.L = null;
    }
    const g = Q.B.length ? campOreFlyG(s) : null; campOreFlyClear(s, Q);
    if (g) { campOreFlyDraw(s, Q, g); Q.drawn = true; }
    campOreFlyHud(s, Q);
  },
  idle(s) { const Q = s.juice && s.juice.ore; if (!Q) return; if (Q.B.length || Q.L || Q.drawn) campOreFlySettle(s); const T = s.pageHud && s.pageHud.stock; if (T && T.oreN) { [T.oreN.gain, T.oreN.num].forEach(e => { if (e.parentNode) e.parentNode.removeChild(e); }); T.oreN = null; } }
});
