// ---------- Cinematic backdrop: the painters (feature cinebg; the contract and the tables are in src/cinebg.js) ----------
// Every picture of the backdrop is painted ONCE into a canvas and kept by Phaser's texture manager (a scene made again finds it): the two cloud tiles, the star and dust tiles,
// the spiked star, the soft lights, a rock for each shape and turn (as it is first seen), a world for each place (as it is first seen). The algorithms and numbers are the
// look sampler's look B (makeNebula, makeStarTile, makeSpike, makePlanet, makeRock), written to make no garbage a pixel. Nothing here runs in a frame.
//   cineBgArt(scene)                       paints what the backdrop needs if it is not there yet; false when there is no canvas to paint on (a stand-in scene)
//   cineBgNebulaPixels(N, seed, wisps)     PURE: the cloud tile (or the wisps) as N * N * 4 bytes; it repeats: the last column runs into the first
//   cineBgPlanetSpec(p, id)                PURE: WHAT a world is painted as: { kind, tones, seed, tilt, q, ring, atmo, atmoK, R, N, look }
//   cineBgPlanetPixels(S)                  PURE: the world of a spec as S.N * S.N * 4 bytes (not premultiplied)
//   cineBgPlanetTexture(scene, p, id)      { key, R }: the texture of a place and the radius of its disc in it (the image is scaled r / R)
//   cineBgRockTexture(scene, shape, turn)  the key of a rock of a shape (0 to 3), baked for one of CINEBG.rock.turns turns: lit from the sun whatever the rock's own turn
const CINEBGART = {
  teal: [[2, 5, 11], [4, 17, 27], [9, 48, 60], [30, 104, 114], [128, 206, 204]], amber: [[4, 4, 9], [26, 15, 15], [84, 44, 26], [176, 106, 56], [246, 200, 146]], // the cloud's two ramps, dark to light
  wispTeal: [46, 150, 160], wispAmber: [226, 150, 84],
  starCool: [170, 205, 255], starWhite: [236, 240, 248], spike: [210, 232, 255],
  rockFill: ['#8a857c', '#4a4a4a', '#17191d', '#07090c'], rockRim: '255,232,196',
  // a world's air: its colour and strength, by the place's id, else by its kind (a rock has next to none)
  air: { earth: [[96, 170, 255], 0.75], venus: [[236, 206, 150], 0.6], mars: [[226, 150, 110], 0.3], titan: [[236, 176, 96], 0.6], home: [[70, 176, 196], 0.6], uranus: [[150, 220, 226], 0.55], neptune: [[90, 140, 255], 0.55] },
  airKind: { gas: [[70, 176, 196], 0.6], ringed: [[96, 190, 200], 0.55], ice: [[150, 206, 230], 0.26], rock: [[150, 170, 190], 0.07], lava: [[255, 128, 64], 0.42], star: [[255, 214, 150], 1] },
  ringCol: [[226, 204, 166], [150, 196, 200]], cream: [255, 240, 214]
};
function cineBgCanvas(w, h) { if (typeof document !== 'object' || !document || typeof document.createElement !== 'function') return null; const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function cineBgRamp5(st, t, out) { t = (t < 0 ? 0 : t > 1 ? 1 : t) * (st.length - 1); const i = Math.min(st.length - 2, Math.floor(t)), f = t - i, a = st[i], b = st[i + 1]; out[0] = a[0] + (b[0] - a[0]) * f; out[1] = a[1] + (b[1] - a[1]) * f; out[2] = a[2] + (b[2] - a[2]) * f; return out; }
function cineBgNebulaPixels(N, seed, wisps) {
  const d = new Uint8ClampedArray(N * N * 4), P = 3, A = CINEBGART, ta = [0, 0, 0], tb = [0, 0, 0];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N * P, v = y / N * P, o = (y * N + x) * 4;
    const wx = cineFbm(u + 5.2, v + 1.3, P, seed + 1, 3) - 0.5, wy = cineFbm(u + 9.7, v + 4.1, P, seed + 2, 3) - 0.5, qx = u + wx * 1.5, qy = v + wy * 1.5; // the domain warp
    if (!wisps) {
      const dn = cineFbm(qx, qy, P, seed + 3, 5), dust = cineFbm(qx * 2 + 3.3, qy * 2 + 7.1, P * 2, seed + 4, 3), hue = cineSmooth(0.5, 0.68, cineFbm(u + wx + 2.4, v + wy + 6.6, P, seed + 5, 3)) * 0.9;
      const den = Math.pow(cineSmooth(0.3, 0.82, dn), 1.35) * (1 - 0.72 * cineSmooth(0.5, 0.74, dust));
      cineBgRamp5(A.teal, den * 0.86, ta); cineBgRamp5(A.amber, den * 0.95, tb);
      d[o] = ta[0] + (tb[0] - ta[0]) * hue; d[o + 1] = ta[1] + (tb[1] - ta[1]) * hue; d[o + 2] = ta[2] + (tb[2] - ta[2]) * hue; d[o + 3] = 255;
    } else {
      const n1 = cineFbm(qx * 2, qy * 2, P * 2, seed + 6, 4), rd = Math.pow(1 - Math.abs(2 * n1 - 1), 5), mask = cineSmooth(0.42, 0.7, cineFbm(u + 1.1, v + 8.2, P, seed + 7, 3)), h2 = cineSmooth(0.4, 0.62, cineFbm(u + 6.6, v + 2.2, P, seed + 8, 2)), k = rd * mask;
      d[o] = (A.wispTeal[0] + (A.wispAmber[0] - A.wispTeal[0]) * h2) * k; d[o + 1] = (A.wispTeal[1] + (A.wispAmber[1] - A.wispTeal[1]) * h2) * k; d[o + 2] = (A.wispTeal[2] + (A.wispAmber[2] - A.wispTeal[2]) * h2) * k; d[o + 3] = 255;
    }
  }
  return d;
}
function cineBgPut(N, px) { const c = cineBgCanvas(N, N), x = c.getContext('2d'), im = x.createImageData(N, N); im.data.set(px); x.putImageData(im, 0, 0); return c; }
function cineBgGlowCanvas(col, soft) { // a soft round light (the sampler's glow): hot = a white core
  const g = cineBgCanvas(96, 96), c = g.getContext('2d'), gr = c.createRadialGradient(48, 48, 0, 48, 48, 48), css = a => 'rgba(' + (col[0] | 0) + ',' + (col[1] | 0) + ',' + (col[2] | 0) + ',' + a + ')';
  if (soft) { gr.addColorStop(0, css(0.85)); gr.addColorStop(0.25, css(0.5)); gr.addColorStop(0.55, css(0.17)); gr.addColorStop(0.8, css(0.04)); gr.addColorStop(1, css(0)); }
  else { gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.1, 'rgba(' + ((col[0] * 0.4 + 153) | 0) + ',' + ((col[1] * 0.4 + 153) | 0) + ',' + ((col[2] * 0.4 + 153) | 0) + ',0.95)'); gr.addColorStop(0.28, css(0.55)); gr.addColorStop(0.55, css(0.16)); gr.addColorStop(0.8, css(0.04)); gr.addColorStop(1, css(0)); }
  c.fillStyle = gr; c.fillRect(0, 0, 96, 96); return g;
}
function cineBgWrapDraw(c, N, x, y, m, fn) { // draws a thing at (x, y) and again a tile away where it reaches over an edge, so the tile has no seam
  for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) { const px = x + ox * N, py = y + oy * N; if (px < -m || px > N + m || py < -m || py > N + m) continue; fn(px, py); }
}
function cineBgStarCanvas(K) { // small stars, clustered by a slow noise, a few with a soft halo
  const N = K.n, cn = cineBgCanvas(N, N), c = cn.getContext('2d'), r = cineRng(K.seed), A = CINEBGART, glows = {}; let i = 0, tries = 0;
  while (i < K.count && tries < K.count * 30) {
    tries++; const x = r() * N, y = r() * N, den = cineFbm(x / N * 3, y / N * 3, 3, K.seed, 3);
    if (r() > cineSmooth(0.3, 0.72, den) * 0.9 + 0.1) continue; i++;
    const m = Math.pow(r(), 5), tc = r(), which = tc < 0.22 ? 'c' : tc < 0.8 ? 'w' : 'a', col = which === 'c' ? A.starCool : which === 'w' ? A.starWhite : K.warm, z = 0.8 + 1.5 * m;
    cineBgWrapDraw(c, N, x, y, 6 * z + 1, (px, py) => {
      c.globalAlpha = 0.22 + 0.75 * m; c.fillStyle = 'rgb(' + col[0] + ',' + col[1] + ',' + col[2] + ')'; c.beginPath(); c.arc(px, py, z * 0.6, 0, 7); c.fill();
      if (m > 0.45) { c.globalAlpha = 0.25 * m; c.drawImage(glows[which] || (glows[which] = cineBgGlowCanvas(col, true)), px - 6 * z, py - 6 * z, 12 * z, 12 * z); }
    });
  }
  c.globalAlpha = 1; return cn;
}
function cineBgDustCanvas(K) { // fine motes: tiny, faint, cool with a few warm
  const N = K.n, cn = cineBgCanvas(N, N), c = cn.getContext('2d'), r = cineRng(K.seed);
  for (let i = 0; i < K.count; i++) {
    const x = r() * N, y = r() * N, m = r(), z = K.r[0] + (K.r[1] - K.r[0]) * m * m, a = K.a[0] + (K.a[1] - K.a[0]) * r(), warm = r() < 0.3;
    cineBgWrapDraw(c, N, x, y, z + 1, (px, py) => { c.globalAlpha = a; c.fillStyle = warm ? 'rgb(255,214,170)' : 'rgb(170,214,226)'; c.beginPath(); c.arc(px, py, z, 0, 7); c.fill(); });
  }
  c.globalAlpha = 1; return cn;
}
function cineBgSpikeCanvas() { // a bright star with diffraction spikes: two long, two short
  const N = 160, cn = cineBgCanvas(N, N), c = cn.getContext('2d'), h = N / 2;
  c.drawImage(cineBgGlowCanvas(CINEBGART.spike, false), h - 34, h - 34, 68, 68);
  for (let i = 0; i < 4; i++) { c.save(); c.translate(h, h); c.rotate(i * Math.PI / 4 + 0.22); const L = i % 2 ? h * 0.42 : h, g = c.createLinearGradient(-L, 0, L, 0); g.addColorStop(0, 'rgba(190,225,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,' + (i % 2 ? 0.5 : 0.95) + ')'); g.addColorStop(1, 'rgba(190,225,255,0)'); c.fillStyle = g; c.fillRect(-L, -0.9, 2 * L, 1.8); c.restore(); }
  return cn;
}
function cineBgGutter(src) { // the tile with one pixel of its neighbours round it: an image of the frame 'in' then samples the right colour at its own edge, and two copies side by side show no line
  const N = src.width, cn = cineBgCanvas(N + 2, N + 2), c = cn.getContext('2d');
  for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) c.drawImage(src, 1 + ox * N, 1 + oy * N);
  return cn;
}
function cineBgAdd(s, key, canvas, gutter) {
  if (s.textures.exists(key)) return;
  if (gutter) { const t = s.textures.addCanvas(key, cineBgGutter(canvas)); t.add('in', 0, 1, 1, canvas.width, canvas.height); }
  else s.textures.addCanvas(key, canvas);
}
function cineBgArt(s) {
  if (!s || !s.textures || typeof s.textures.addCanvas !== 'function' || !cineBgCanvas(1, 1)) return false;
  if (s.textures.exists('cinebg-neb')) return true;
  const K = CINEBG;
  cineBgAdd(s, 'cinebg-wisp', cineBgPut(K.wisp.n, cineBgNebulaPixels(K.wisp.n, K.wisp.seed, true)), true);
  cineBgAdd(s, 'cinebg-st1', cineBgStarCanvas(K.stars[0]), true); cineBgAdd(s, 'cinebg-st2', cineBgStarCanvas(K.stars[1]), true);
  cineBgAdd(s, 'cinebg-dust', cineBgDustCanvas(K.dust[0]), true); cineBgAdd(s, 'cinebg-dust2', cineBgDustCanvas(K.dust[1]), true);
  cineBgAdd(s, 'cinebg-spike', cineBgSpikeCanvas(), false);
  cineBgAdd(s, 'cinebg-glow', cineBgGlowCanvas([255, 255, 255], false), false);
  cineBgAdd(s, 'cinebg-glow-warm', cineBgGlowCanvas([255, 214, 170], false), false); cineBgAdd(s, 'cinebg-glow-cool', cineBgGlowCanvas([200, 226, 255], false), false);
  cineBgAdd(s, 'cinebg-neb', cineBgPut(K.neb.n, cineBgNebulaPixels(K.neb.n, K.neb.seed, false)), true); // last: its key says the set is whole
  return true;
}
// ---- rocks: the sampler's makeRock, baked for a turn so that the light is the sun's whatever way the rock is turned ----
const CINEBG_ROCKP = (() => { const out = []; for (let v = 0; v < 4; v++) { const p = [], n = 9 + v; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = 0.68 + 0.34 * cineHash(v * 31.7 + i * 7.3); p.push([Math.cos(a) * r, Math.sin(a) * r]); } out.push(p); } return out; })();
function cineBgRockCanvas(v, turn, size, rad) { // size, rad: another canvas and radius in it (the ambush's rocks of 1.1 keep their own picture's measures: src/m1rocks.js)
  const K = CINEBG.rock, N = size > 0 ? size : K.n, cn = cineBgCanvas(N, N), c = cn.getContext('2d'), p = CINEBG_ROCKP[v], th = turn / K.turns * Math.PI * 2, F = CINEBGART.rockFill;
  // the picture will be turned by th on the screen, so the light is painted from the sun's direction turned back by th
  const cs = Math.cos(-th), sn = Math.sin(-th), lx = CINE_LOOK.sun[0] * cs - CINE_LOOK.sun[1] * sn, ly = CINE_LOOK.sun[0] * sn + CINE_LOOK.sun[1] * cs;
  c.translate(N / 2, N / 2); c.scale(rad > 0 ? rad : N / 2 - 3, rad > 0 ? rad : N / 2 - 3);
  c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath();
  const g = c.createLinearGradient(lx, ly, -lx, -ly); g.addColorStop(0, F[0]); g.addColorStop(0.35, F[1]); g.addColorStop(0.7, F[2]); g.addColorStop(1, F[3]); c.fillStyle = g; c.fill();
  c.save(); c.clip();
  for (let i = 0; i < 5; i++) { // craters: a dark bowl, a lit lip on the side away from the sun
    const a = cineHash(v * 9.1 + i * 2.7) * Math.PI * 2, d = 0.15 + 0.45 * cineHash(v + i * 5.1), r = 0.1 + 0.16 * cineHash(v * 3 + i), x = Math.cos(a) * d, y = Math.sin(a) * d, la = Math.atan2(-ly, -lx);
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = 'rgba(0,0,0,0.3)'; c.fill();
    c.beginPath(); c.arc(x - lx * 0.03, y - ly * 0.03, r, la - 1, la + 1); c.strokeStyle = 'rgba(210,200,180,0.22)'; c.lineWidth = 0.03; c.stroke();
  }
  c.restore(); c.lineCap = 'round';
  let area = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; area += a[0] * b[1] - b[0] * a[1]; }
  for (let i = 0; i < p.length; i++) { // the rim: the edges that face the sun
    const q = p[i], r = p[(i + 1) % p.length], ex = r[0] - q[0], ey = r[1] - q[1], l = Math.hypot(ex, ey) || 1, sg = area > 0 ? 1 : -1, k = Math.max(0, (sg * ey / l) * lx + (-sg * ex / l) * ly);
    if (k < 0.05) continue; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(r[0], r[1]); c.strokeStyle = 'rgba(' + CINEBGART.rockRim + ',' + (k * 0.8) + ')'; c.lineWidth = 0.045; c.stroke();
  }
  return cn;
}
function cineBgRockTexture(s, shape, turn, size, rad) {
  if (!s || !s.textures || !cineBgCanvas(1, 1)) return '';
  const key = 'cinebg-rock-' + shape + '-' + turn + (size > 0 ? '-' + size + '-' + Math.round(rad) : ''); if (!s.textures.exists(key)) s.textures.addCanvas(key, cineBgRockCanvas(shape, turn, size, rad));
  return key;
}
// ---- worlds: the sampler's makePlanet (a lit sphere, bands, an air rim, a soft terminator, rings with their shadow), in each world's own tones ----
function cineBgHexRgb(h) { const s = String(h || '#808080'); return [parseInt(s.substr(1, 2), 16) || 0, parseInt(s.substr(3, 2), 16) || 0, parseInt(s.substr(5, 2), 16) || 0]; }
function cineBgPlanetSpec(p, id, opt) { // opt: { R, pad, fill } for a world that is scenery (the Moon's limb of 1.1): its radius in the canvas, the canvas' half side as a share of it, a cool fill light on its night side
  const K = CINEBG.planet, A = CINEBGART, nm = String(id || (p && p.id) || 'x'), kind = p && A.airKind[p.kind] ? p.kind : 'rock', seed = ((p && p.seed) | 0) || 1;
  const tones = (typeof campDiscTone === 'function' ? campDiscTone(p, nm) : ['#6c7178', '#40444a', '#8f949b']).map(cineBgHexRgb);   // the world's own three tones (src/campworlddisc.js): base, night side, light
  const air = kind === 'star' ? A.airKind.star : (A.air[nm] || A.airKind[kind]), ring = kind === 'ringed', r = (p && p.r) || 60;
  const R = opt && opt.R > 0 ? opt.R : Math.round(Math.max(K.rMin, Math.min(ring ? K.rMax * 0.62 : K.rMax, r * 1.25))), N = 2 * Math.ceil(R * (opt && opt.pad > 0 ? opt.pad : ring ? K.ringPad : K.pad)), fill = opt && opt.fill > 0 ? opt.fill : 0;
  const look = kind === 'star' ? 'star' : kind === 'gas' || ring ? 'bands' : nm === 'earth' ? 'earth' : kind === 'lava' ? 'lava' : 'ground';
  return { key: 'cinebg-world-' + nm + '-' + kind + '-' + seed + '-' + R + (fill ? '-f' : ''), fill, craters: kind === 'rock', kind, tones, seed, tilt: ring ? -0.4 : -0.5 + cineHash(seed * 3.3 + nm.length) * 0.7, q: 0.3, ring, atmo: air[0], atmoK: air[1], R, N, look };
}
function cineBgRingDen(p) { if (p < 1.36 || p > 2.3) return 0; const e = cineSmooth(1.36, 1.44, p) * (1 - cineSmooth(2.2, 2.3, p)), b = 0.6 + 0.4 * Math.sin(p * 41) * Math.sin(p * 13 + 1); return e * b * cineSmooth(0.012, 0.045, Math.abs(p - 1.93)) * (0.75 + 0.25 * cineSmooth(0.0, 0.03, Math.abs(p - 1.62))); }
function cineBgCraters(gx, gy, seed, lx, ly) { // PURE: the light of a field of craters at a place of the ground: under 0 a wall in shadow or a bowl's floor, over 0 a wall or a lip the sun is on
  const ix = Math.floor(gx), iy = Math.floor(gy); let sh = 0;
  for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
    const cx = ix + ox, cy = iy + oy; if (cineH2(cx, cy, seed + 3) > 0.62) continue;
    const dx = gx - (cx + cineH2(cx, cy, seed)), dy = gy - (cy + cineH2(cx, cy, seed + 1)), h = cineH2(cx, cy, seed + 2), rad = 0.14 + 0.34 * h * h, dist = Math.sqrt(dx * dx + dy * dy), d = dist / rad;
    if (d >= 1.2 || dist < 1e-6) continue;
    const toSun = (dx * lx + dy * ly) / dist;
    if (d < 0.88) sh += -toSun * cineSmooth(0.1, 0.8, d) * 0.9 - 0.14 * (1 - d);          // inside: the wall nearer the sun is in shadow, the far wall is lit; the floor a little darker
    else sh += toSun * (1 - Math.abs(d - 1.0) / 0.2 > 0 ? 1 - Math.abs(d - 1.0) / 0.2 : 0) * 0.55;   // the lip: lit on the side toward the sun
  }
  return sh < -1 ? -1 : sh > 1 ? 1 : sh;
}
function cineBgPlanetPixels(S) {
  const N = S.N, R = S.R, d = new Uint8ClampedArray(N * N * 4), cph = Math.cos(S.tilt), sph = Math.sin(S.tilt), q = S.q, sd = S.seed, T = S.tones, A = CINEBGART, at = S.atmo, aK = S.atmoK;
  const Lx = CINE_LOOK.sun3[0], Ly = CINE_LOOK.sun3[1], Lz = CINE_LOOK.sun3[2], Lxr = Lx * cph + Ly * sph, Lyr = -Lx * sph + Ly * cph, ay = -Math.sqrt(1 - q * q), az = q, LA = Lyr * ay + Lz * az;
  const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], bc = [0, 0, 0];
  const bands = [T[1], mixc(T[1], T[0], 0.6), T[0], T[2], mixc(T[2], A.cream, 0.5), mixc(T[0], CINE_LOOK.amber, 0.4), mixc(T[1], CINE_LOOK.teal, 0.35)];
  const ground = [mixc(T[1], [0, 0, 0], 0.25), T[1], T[0], T[0], T[2], mixc(T[2], A.cream, 0.35)];
  const sea = [[10, 34, 78], [22, 70, 128], [48, 112, 168]], land = [[44, 78, 50], [92, 104, 62], [146, 124, 88], [120, 98, 76]];
  const lava = [[18, 10, 10], mixc(T[1], [0, 0, 0], 0.3), T[1], T[0], T[2]];
  const star = S.look === 'star', lim = 1.0, ringed = S.ring;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x + 0.5 - N / 2) / R, v = (y + 0.5 - N / 2) / R, r = Math.hypot(u, v), o = (y * N + x) * 4;
    if (!ringed && r > lim + 0.32) continue;
    const xr = u * cph + v * sph, yr = -u * sph + v * cph;
    let cr = 0, cg = 0, cb = 0, ca = 0, z = -9, pa = 0, pr = 0, pg = 0, pb = 0;                          // cr..cb are premultiplied
    if (star) { // a sun: a hot disc that darkens a little to its limb, and a corona that fades out
      if (r < 1.006) { const zz = Math.sqrt(Math.max(0, 1 - r * r)), gr = 0.94 + 0.12 * cineFbm(u * 7 + sd, v * 7 + 3, 32, sd + 7, 3), lk = (0.55 + 0.45 * zz) * gr; pa = Math.max(0, Math.min(1, (1 - r) * R + 0.5)); pr = Math.min(255, (T[0][0] * 0.35 + 166) * lk + 40 * zz); pg = Math.min(255, (T[0][1] * 0.35 + 150) * lk + 34 * zz); pb = Math.min(255, (T[0][2] * 0.3 + 112) * lk + 30 * zz); }
      if (r > 0.97) { const hg = Math.exp(-(Math.max(0, r - 1)) * 7.5) * 0.7 * (1 - cineSmooth(lim + 0.08, lim + 0.28, r)); cr = at[0] * hg; cg = at[1] * hg; cb = at[2] * hg; ca = hg; }
    } else {
      if (r > 1 && aK > 0) { const hg = Math.exp(-(r - 1) * 8.5) * cineSmooth(-0.55, 0.5, (u * Lx + v * Ly) / r) * aK; cr = at[0] * hg; cg = at[1] * hg; cb = at[2] * hg; ca = hg; }
      if (r < 1.006) {
        z = Math.sqrt(Math.max(0, 1 - r * r)); const lat = yr * ay + z * az, nd = u * Lx + v * Ly + z * Lz; let glow = 0;
        if (S.look === 'bands') {
          const tb = cineFbm(xr * 2.2 + 3, lat * 7 + 5, 16, 91 + sd, 3), bv = lat * 4.6 + 2.6 + (tb - 0.5) * 0.9 + 0.12 * Math.sin(xr * 9 + lat * 22);
          cineBgRamp5(bands, (Math.sin(bv * 1.9 + sd) * 0.5 + 0.5) * 0.7 + 0.3 * cineFbm(xr * 1.3 + 8, lat * 5.3 + 2, 16, 37 + sd, 2), bc);
        } else {
          const bl = 1.3 - 0.3 * z, gx = xr * bl * 2.1 + sd * 1.7, gy = lat * bl * 2.1 + 4.4, h = cineFbm(gx, gy, 64, 11 + sd, 4), fine = 0.86 + 0.28 * cineFbm(gx * 4.3, gy * 4.3, 256, 23 + sd, 2);
          if (S.look === 'earth') {
            const cl = cineSmooth(0.5, 0.72, cineFbm(gx * 1.7 + 9 + 0.6 * h, gy * 2.6, 64, 51, 4)), pole = cineSmooth(0.78, 0.94, Math.abs(lat) + (h - 0.5) * 0.2);
            if (h > 0.52) cineBgRamp5(land, (h - 0.52) / 0.3, bc); else cineBgRamp5(sea, h / 0.52, bc);
            bc[0] = (bc[0] + (236 - bc[0]) * pole) * (1 - cl * 0.86) + 244 * cl * 0.86; bc[1] = (bc[1] + (242 - bc[1]) * pole) * (1 - cl * 0.86) + 246 * cl * 0.86; bc[2] = (bc[2] + (248 - bc[2]) * pole) * (1 - cl * 0.86) + 250 * cl * 0.86;
          } else if (S.look === 'lava') {
            cineBgRamp5(lava, cineSmooth(0.2, 0.85, h), bc); bc[0] *= fine; bc[1] *= fine; bc[2] *= fine;
            const n1 = cineFbm(gx * 2.4 + 1, gy * 2.4 + 7, 128, 71 + sd, 3); glow = Math.pow(1 - Math.abs(2 * n1 - 1), 9) * cineSmooth(0.35, 0.6, h);   // glowing cracks: seen on the night side too
          } else {
            cineBgRamp5(ground, cineSmooth(0.22, 0.8, h), bc); let cr8 = fine;
            if (S.craters) cr8 *= 1 + 0.5 * (0.6 * cineBgCraters(gx * 2.6, gy * 2.6, sd + 5, Lxr, Lyr) + 0.4 * cineBgCraters(gx * 6.3 + 9, gy * 6.3 + 4, sd + 9, Lxr, Lyr));
            bc[0] *= cr8; bc[1] *= cr8; bc[2] *= cr8;
            if (S.kind === 'ice') { const pole = cineSmooth(0.7, 0.95, Math.abs(lat) + (h - 0.5) * 0.3) * 0.6; bc[0] += (232 - bc[0]) * pole; bc[1] += (240 - bc[1]) * pole; bc[2] += (248 - bc[2]) * pole; }
          }
        }
        const dif = 0.025 + 0.94 * cineSmooth(-0.12, 0.8, nd); let sh = 1;
        if (ringed && Math.abs(LA) > 1e-4) { const tp = -lat / LA; if (tp > 0) sh = 1 - 0.6 * cineBgRingDen(Math.hypot(xr + Lxr * tp, yr + Lyr * tp, z + Lz * tp)); }   // the ring's shadow on the world
        const fr = Math.pow(1 - z, 2.6) * cineSmooth(-0.3, 0.45, nd) * Math.min(1, aK * 1.7 + 0.12); pa = Math.max(0, Math.min(1, (1 - r) * R + 0.5));
        pr = Math.min(255, bc[0] * dif * sh + (at[0] * 0.5 + 48) * fr + 255 * glow); pg = Math.min(255, bc[1] * dif * sh + (at[1] * 0.5 + 100) * fr + 130 * glow); pb = Math.min(255, bc[2] * dif * sh + (at[2] * 0.5 + 108) * fr + 40 * glow);
        if (S.fill > 0) { const f = S.fill * (0.45 + 0.55 * z); pr = Math.min(255, pr + bc[0] * f * 0.62); pg = Math.min(255, pg + bc[1] * f * 0.86); pb = Math.min(255, pb + bc[2] * f * 1.1); }   // a cool fill on the night side: the light of the sky behind
      }
    }
    let al = 0, lit = 0, front = true, r0 = 0, r1 = 0, r2 = 0;
    if (ringed) {
      const rho = Math.hypot(xr, yr / q), den = cineBgRingDen(rho);
      if (den > 0.002) {
        const zr = -yr * ay / az; front = !(r < 1.006 && zr <= z);
        const b = xr * Lxr + yr * Lyr + zr * Lz, cc = xr * xr + yr * yr + zr * zr - 1, disc = b * b - cc, shd = (b < 0 && disc > 0) ? cineSmooth(0, 0.07, disc) : 0, t = cineSmooth(1.4, 2.3, rho);   // the world's shadow on the ring
        lit = 0.16 + 0.84 * (1 - shd); r0 = A.ringCol[0][0] + (A.ringCol[1][0] - A.ringCol[0][0]) * t; r1 = A.ringCol[0][1] + (A.ringCol[1][1] - A.ringCol[0][1]) * t; r2 = A.ringCol[0][2] + (A.ringCol[1][2] - A.ringCol[0][2]) * t; al = den * 0.86;
      }
    }
    if (al > 0 && !front) { cr = r0 * lit * al + cr * (1 - al); cg = r1 * lit * al + cg * (1 - al); cb = r2 * lit * al + cb * (1 - al); ca = al + ca * (1 - al); }
    if (pa > 0) { cr = pr * pa + cr * (1 - pa); cg = pg * pa + cg * (1 - pa); cb = pb * pa + cb * (1 - pa); ca = pa + ca * (1 - pa); }
    if (al > 0 && front) { cr = r0 * lit * al + cr * (1 - al); cg = r1 * lit * al + cg * (1 - al); cb = r2 * lit * al + cb * (1 - al); ca = al + ca * (1 - al); }
    if (ca > 0.0005) { d[o] = cr / ca; d[o + 1] = cg / ca; d[o + 2] = cb / ca; d[o + 3] = 255 * Math.min(1, ca); }
  }
  return d;
}
function cineBgPlanetTexture(s, p, id, opt) {
  if (!s || !s.textures || !cineBgCanvas(1, 1)) return null;
  const S = cineBgPlanetSpec(p, id, opt);
  if (!s.textures.exists(S.key)) s.textures.addCanvas(S.key, cineBgPut(S.N, cineBgPlanetPixels(S)));
  return { key: S.key, R: S.R };
}
