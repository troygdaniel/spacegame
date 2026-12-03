// ---------- THE ORBITAL STATION on Phaser graphics: the sky, the planet, the station (card space-game-station-and-opening) ----------
// The drawing half of src/orbstview.js: one Graphics, cleared and painted every frame, from far to near: a dark backdrop that covers the whole window (the fill-the-window margins too), the stars (far directions, so a turn of the camera slides
// them), the planet below the station (a lit disc with a bright limb and a thin air line), then the station's faces as the view module sorted them. No image, no text, no simulation number.
//   orbStPaint(g, cam, t, o)    clears g and paints one frame; o { W, H (the safe area, 1280 by 720), cx, cy }; returns the number of faces drawn (for the tests)
//   orbStSkyDraw(g, cam, o)     just the backdrop, the stars and the planet
//   ORBST_SKY                    the planet's place and size (world units), the sun's direction, the stars' count
const ORBST_SKY = { stars: 260, seed: 4242, planet: { c: [-300, -4300, -2200], r: 3400, base: 0x0a2a4c, lit: 0x4a98d6, air: 0x7ad0ff }, back: 0x02050b };
let orbStStars = null;
function orbStMakeStars() {
  const out = []; let s = ORBST_SKY.seed; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < ORBST_SKY.stars; i++) { const z = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - z * z); out.push({ d: [r * Math.cos(a), z, r * Math.sin(a)], big: rnd() < 0.1, warm: rnd() < 0.2, a: 0.35 + rnd() * 0.6 }); }
  return out;
}
function orbStSkyDraw(g, cam, o) {
  const O = o || {}, W = O.W || 1280, H = O.H || 720, cx = O.cx === undefined ? W / 2 : O.cx, cy = O.cy === undefined ? H / 2 : O.cy, B = orbStBasis(cam);
  g.fillStyle(ORBST_SKY.back, 1); g.fillRect(-W, -H, W * 3, H * 3);
  if (!orbStStars) orbStStars = orbStMakeStars();
  for (let i = 0; i < orbStStars.length; i++) {
    const st = orbStStars[i], d = st.d, z = d[0] * B.f[0] + d[1] * B.f[1] + d[2] * B.f[2]; if (z < 0.08) continue;
    const x = cx + (d[0] * B.r[0] + d[1] * B.r[1] + d[2] * B.r[2]) * B.focal / z, y = cy - (d[0] * B.u[0] + d[1] * B.u[1] + d[2] * B.u[2]) * B.focal / z;
    g.fillStyle(st.warm ? 0xffd9b0 : 0xcfe6ff, st.a); g.fillRect(x, y, st.big ? 3 : 2, st.big ? 3 : 2);
  }
  const P = ORBST_SKY.planet, c = orbStToCam(B, P.c), dist = Math.hypot(c[0], c[1], c[2]);
  if (c[2] > 0 && dist > P.r) { // the planet: a disc whose bright limb faces the sun, and a thin line of air
    const k = B.focal / c[2], px = cx + c[0] * k, py = cy - c[1] * k, rr = B.focal * P.r / Math.sqrt(dist * dist - P.r * P.r), S = orbStNorm(ORBST_VIEW.sun);
    const sx = S[0] * B.r[0] + S[1] * B.r[1] + S[2] * B.r[2], sy = -(S[0] * B.u[0] + S[1] * B.u[1] + S[2] * B.u[2]), sl = Math.hypot(sx, sy) || 1, dx = sx / sl, dy = sy / sl;
    g.fillStyle(ORBST_SKY.planet.air, 0.10); g.fillCircle(px, py, rr + 10); g.fillStyle(ORBST_SKY.planet.air, 0.16); g.fillCircle(px, py, rr + 4);
    g.fillStyle(ORBST_SKY.planet.base, 1); g.fillCircle(px, py, rr);
    for (let i = 1; i <= 12; i++) { const q = i / 12, r2 = rr * (1 - q * 0.62), sh = rr * q * 0.34; g.fillStyle(ORBST_SKY.planet.lit, 0.07 + 0.03 * q); g.fillCircle(px + dx * sh, py + dy * sh, r2); } // the sun's side is brighter: stacked discs, each smaller and nearer the sun
  }
}
function orbStPaint(g, cam, t, o) {
  g.clear(); orbStSkyDraw(g, cam, o);
  const list = orbStList(cam, t, o && { cx: o.cx, cy: o.cy });
  for (let i = 0; i < list.length; i++) {
    const it = list[i], p = it.pts; g.fillStyle(it.col, it.a); g.beginPath(); g.moveTo(p[0], p[1]); for (let k = 2; k < p.length; k += 2) g.lineTo(p[k], p[k + 1]); g.closePath(); g.fillPath();
    if (it.edge) { g.lineStyle(1, 0x0b1220, 0.5); g.strokePath(); }
  }
  return list.length;
}
