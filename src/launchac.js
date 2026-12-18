// ---------- LAUNCHAC: your own hatch, a catapult kick, then thread out and form on Hale (card orch-dock-sharp; Troy, 17 Dec 2026: "love it" on the mock-up launch-a-plus-c-17dec) ----------
// The clock and the paths are src/rearbay.js (REARBAY.ac, rbLaunchAc: pure). This file is the switch and the picture: round each pilot's hatch a rim light in his colour (the one thing added to her), behind each
// fighter a short trail in his colour, and at each kick a flash at the hatch, a short streak down the deck, a ring and a few sparks (over the fighters), with a small shake of the camera (src/rearbaydraw.js rbayPost).
// The fighters and the cruiser are the game's own pictures, sharp at this zoom (src/docksharp.js). No forward braking jets: thrown off the deck, a pilot coasts to his place. The hangar's side view (src/hangarplay.js) is
// not played before this launch: the launch is seen whole from above, from the first hatch. Switch: CAMP.flags.launchac (on), ?launchac=0 in the address: the launch as it was, to the number.
//   launchAcOn()                       the switch
//   launchAcWho(u)                     PURE: whose fighter this is ('hale', 'pim', 'noor'), or null
//   launchAcDraw(g, fx, f, P, L)       a frame of the launch (f.ac): the rims and the trails into g (under the fighters), the kicks into fx (over them; none: no kicks drawn)
const LAUNCHAC = {
  squad: { red: 'hale', yellow: 'pim', green: 'noor' },   // the pilot's one ship, by squad (src/camppilotlooks.js PILOTLOOKS.cast)
  rim: { m: 0.008, w: 0.005, dim: 0.42, glow: [[0.022, 0.1], [0.013, 0.2]], gold: 0.0018 },   // the rim light: how far outside the hatch, its width (L), how bright unlit, its two soft strokes [width, alpha], Hale's thin gold line
  trail: { w: 0.014, a: 0.5 },
  kick: { flash: [[0.23, 0.07, 0], [0.15, 0.13, 0], [0.08, 0.32, 1], [0.04, 0.62, 1]], warm: 0xfff6e0, streak: 0.33, streakW: 0.004, streakA: 0.55, sparks: 14, sparkS: 0.34, spark: 0xffe0aa }   // the flash: circles [radius L, alpha, 1: warm white, 0: his colour]
};
function launchAcOn() {
  try { const m = typeof location !== 'undefined' && location && /[?&]launchac=([^&#]*)/i.exec(String(location.search || '')), v = m && typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag('launchac');
}
const launchAcWho = u => (u && LAUNCHAC.squad[u.squad]) || null;
function launchAcDraw(g, fx, f, P, L) {
  if (fx && fx.clear) fx.clear();
  if (!g || !f || !f.ac || typeof REARBAY !== 'object' || !REARBAY.ac) return;
  const A = REARBAY.ac, K = LAUNCHAC, H = rbHatchNow(), bx = REARBAY.front.lanes.map(l => l.b), show = f.show === undefined ? 1 : f.show;
  const line = (G, x0, y0, x1, y1, w, color, a) => { const p = P(x0, y0), q = P(x1, y1); G.lineStyle(w * L, color, a); G.lineBetween(p.x, p.y, q.x, q.y); };
  const box = (G, cx, hx, hy, w, color, a) => { line(G, cx - hx, -hy, cx + hx, -hy, w, color, a); line(G, cx + hx, -hy, cx + hx, hy, w, color, a); line(G, cx + hx, hy, cx - hx, hy, w, color, a); line(G, cx - hx, hy, cx - hx, -hy, w, color, a); };
  (f.who || []).forEach((who, i) => {                                                                    // the rim light round each pilot's hatch, in his colour; a pilot who is not here: nothing
    if (!who || !(show > 0.01)) return; const Pl = A.pilots[who], lit = f.rim[i] || 0, hx = H.hl + (H.lip || 0) + K.rim.m, hy = H.hw + K.rim.m;
    K.rim.glow.forEach(q => { if (lit > 0.01) box(g, bx[i], hx, hy, q[0], Pl.rim, q[1] * lit * show); });
    box(g, bx[i], hx, hy, K.rim.w, Pl.rim, (K.rim.dim + (1 - K.rim.dim) * lit) * show);
    if (Pl.trim) box(g, bx[i], hx - 0.004, hy - 0.004, K.rim.gold, Pl.trim, (K.rim.dim + (1 - K.rim.dim) * lit) * show);
  });
  (f.trails || []).forEach(tr => { const c = A.pilots[tr.who].rim, n = tr.pts.length - 1; for (let j = 0; j < n; j++) { const k = 1 - j / A.trail.n, a = tr.pts[j], b = tr.pts[j + 1]; line(g, a[0], a[1], b[0], b[1], K.trail.w * (0.35 + 0.65 * k), c, K.trail.a * k); } }); // a short trail in his colour
  if (!fx) return;
  (f.kicks || []).forEach(kc => {                                                                         // the catapult kick
    const px = bx[kc.berth], c = A.pilots[kc.who].rim, a = kc.age, k = 1 - a / A.flash.s, kr = 1 - a / A.flash.ring;
    if (k > 0) { K.kick.flash.forEach(q => { const p = P(px + 0.02, 0); fx.fillStyle(q[2] ? K.kick.warm : c, q[1] * k); fx.fillCircle(p.x, p.y, q[0] * L); });
      for (let j = 0; j < 6; j++) line(fx, px + K.kick.streak * j / 6, 0, px + K.kick.streak * (j + 1) / 6, 0, K.kick.streakW, 0xffffff, K.kick.streakA * k * (1 - j / 6)); }
    if (kr > 0) { const rx = 0.03 + 0.13 * (1 - kr * kr), ry = 0.024 + 0.08 * (1 - kr * kr); for (let j = 0; j < 28; j++) { const a0 = j / 28 * Math.PI * 2, a1 = (j + 1) / 28 * Math.PI * 2; line(fx, px + 0.01 + Math.cos(a0) * rx, Math.sin(a0) * ry, px + 0.01 + Math.cos(a1) * rx, Math.sin(a1) * ry, 0.0015 + 0.004 * kr, c, 0.6 * kr); } }
    const ks = 1 - a / K.kick.sparkS; if (ks > 0) { let s = 31 + kc.berth * 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      for (let n = 0; n < K.kick.sparks; n++) { const vx = 0.3 + r() * 0.9, vy = (r() - 0.5) * 0.42, y0 = (r() - 0.5) * 0.07; line(fx, px + 0.025 + vx * a, y0 + vy * a, px + 0.025 + vx * (a - 0.035), y0 + vy * (a - 0.035), 0.003, K.kick.spark, ks); } }
  });
}
