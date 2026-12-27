// ---------- PAINTED SHIPS, THE FLEET (Troy, 27 Dec 2026: "make the ships look waaay better"; he picked the sampler's take A, the painted model) ----------
// Every class the Campaign puts in the flying view but the pilots' own fighters (those are src/paintships_fighters.js): this file is the painters' kit (PAINTFLEET) and the Earth side and the neutrals
// (the cruiser, the transport, the supply ship and its guard, the escort, the patrol, the miner); src/paintships_pirates.js and src/paintships_aliens.js are the hostiles. Each painter is registered with
// PAINTSHIPS.add(kind, { len, draw(ctx, o) }) (the framework is src/paintships.js, which loads first); without PAINTSHIPS these files do nothing at all.
// THE LOOK is the sampler's take A (~/Desktop/TROY/live/ship-sampler.html, PA.*; its numbers are ported, not reinvented): layered plates with thin seams and a small bevel, each side's own strong paint with worn
// edges, a few decals, glass with a glint, dark nozzles with a hot throat, and ONE sun: a plate is its own colour, darker or a touch brighter by its tilt to the light (tone), never mixed toward white.
// A painter draws the hull only (no flame, trail, shield or bar). It does its own bank from o.roll (the hull squashed across the roll axis, the raised layers shifted): the framework must not squash it again.
// DAMAGE (o.dmg 1 to 3) is scorch marks and missing plates with the ribs showing, on fixed places of each hull: never a tint.
// UNITS: a painter's `len` is the hull's length in the shipped size table (CAMP.size, else SLOOKDRAW.len: the plain game, before the size panel or the tough pirates move anything) over 25 px, so the
// lengths keep their true order (a pilot's 50 px fighter is 2). Inside, every hull is drawn nose at +1, stern at -1 (the sampler's space) and scaled to its len.
// PICTURE ONLY: nothing here reads or writes the sim; no random number (the wear and the damage come from a fixed hash).
const PAINTFLEET = (typeof PAINTSHIPS === 'object' && !!PAINTSHIPS && typeof PAINTSHIPS.add === 'function') ? (function () {
  const TAU = Math.PI * 2, WHITE = [255, 255, 255];
  const EDGE = 'rgba(3,6,14,0.72)', SEAM = 'rgba(3,7,18,0.5)', BEV = 'rgba(255,255,255,0.15)', SHADE = 'rgba(0,2,8,0.36)';   // the sampler's four lines: a plate's rim, a seam, the bevel's light side, a raised part's shadow
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const hx = h => [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
  const css = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a === undefined ? 1 : a) + ')';
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], mul = (a, k) => [Math.min(255, a[0] * k), Math.min(255, a[1] * k), Math.min(255, a[2] * k)];
  const tone = (col, k) => css(mul(col, 0.5 + 0.64 * clamp(k, -0.25, 1.15)));   // the plate's own colour, darker or a touch brighter
  const lamb = (L, th, ps) => clamp(Math.sin(ps) * L[0] + Math.sin(th) * Math.cos(ps) * L[1] + Math.cos(th) * Math.cos(ps) * L[2], 0, 1);   // a plate tipped th to the side and ps forward
  const pal = (main, dark, lite, trim, metal, glow, glass) => ({ main: hx(main), dark: hx(dark), lite: hx(lite), trim: hx(trim), metal: hx(metal), glow: hx(glow), glass: hx(glass) });
  // THE PAINT: one family a side. The pirates' and the cruiser's and the transport's are the sampler's own; the aliens' is the game's orchid (SLOOK.C.alien #d58bff) with a cold green light of their own
  const PAINT = {
    cruiser: pal('#5a7eaa', '#36527a', '#82a6d2', '#f2b632', '#66768c', '#8fd0ff', '#0c1a2c'),
    transport: pal('#f0be28', '#b88610', '#ffd858', '#1c1e26', '#7a725e', '#ffd27a', '#16242e'),
    tender: pal('#6fa9c4', '#3d6f8a', '#a4d6ea', '#f4f6f8', '#5d7484', '#9fe9ff', '#0c1e2a'),
    escort: pal('#8ea4ba', '#5c7189', '#b4c4d4', '#e8eef4', '#56616e', '#bfe0ff', '#101c2a'),
    patrol: pal('#c4ccd6', '#7f8a98', '#e2e8ee', '#2fbfa6', '#5e6874', '#7fe9d8', '#0e1c26'),
    miner: pal('#c98a2c', '#8a5a18', '#e2aa4c', '#22242a', '#7e7a72', '#ffc070', '#1a2228'),
    pirate: pal('#ec2f5e', '#8c1238', '#ff5d84', '#ffe1e8', '#3c2832', '#ff5fa0', '#26040e'),
    alien: pal('#b060f0', '#54288e', '#d58bff', '#7dffb8', '#2c1c48', '#8dffc4', '#06241c')
  };
  const GOLD = hx('#f2b632'), GOLDHI = hx('#ffd86a'), BONE = hx('#f4efe2'), INK = hx('#14080e');
  // ---- paths: shapes are flat lists x0, y0, x1, y1 ... in the ship's own space (+y its right-hand side) ----
  const PT = (c, a) => { c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); c.closePath(); };
  const PP = (c, a) => { c.beginPath(); PT(c, a); };
  const mirr = h => { const o = h.slice(); for (let i = h.length - 2; i >= 0; i -= 2) if (Math.abs(h[i + 1]) > 1e-6) o.push(h[i], -h[i + 1]); return o; };
  const segs = (c, a) => { c.beginPath(); for (let i = 0; i < a.length; i += 4) { c.moveTo(a[i], a[i + 1]); c.lineTo(a[i + 2], a[i + 3]); } c.stroke(); };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r); c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r); c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r); c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r); c.closePath(); };
  const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); };
  const oval = (c, x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU); };
  // a grown hull: the half outline (points [x, y] from the nose to the tail, y >= 0; a third value 1 keeps the point sharp) mirrored and drawn as one smooth closed curve through the middles of its sides
  const grown = half => { const f = []; half.forEach(p => { f.push(p); if (p[2]) f.push(p); }); for (let i = half.length - 1; i >= 0; i--) { const p = half[i]; if (Math.abs(p[1]) > 1e-6) { f.push([p[0], -p[1]]); if (p[2]) f.push([p[0], -p[1]]); } } return f; };
  const curve = (c, f) => { const n = f.length, a = f[n - 1], b = f[0]; c.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); for (let i = 0; i < n; i++) { const p = f[i], q = f[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } c.closePath(); };
  const CP = (c, f) => { c.beginPath(); curve(c, f); };
  const digit = (c, n, x, y, h) => { // a painted number, in strokes (the sampler's)
    const w = h * 0.55; c.beginPath();
    if (n === 1) { c.moveTo(x + w * 0.1, y + h * 0.28); c.lineTo(x + w * 0.55, y); c.lineTo(x + w * 0.55, y + h); }
    else if (n === 2) { c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h / 2); c.lineTo(x, y + h / 2); c.lineTo(x, y + h); c.lineTo(x + w, y + h); }
    else if (n === 4) { c.moveTo(x, y); c.lineTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.moveTo(x + w, y); c.lineTo(x + w, y + h); }
    else if (n === 7) { c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w * 0.35, y + h); }
    else if (n === 9) { c.moveTo(x + w, y + h / 2); c.lineTo(x, y + h / 2); c.lineTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h); }
    else c.rect(x, y, w, h);
    c.stroke();
  };
  // ---- one painting: what every part of a hull needs ----
  // G: c the canvas, K the paint, L the sun in the ship's space (the sampler's light()), lw one screen pixel, sr and cr the bank's sine and the squash across it, d the damage step, t the seconds
  const begin = (c, o, K, k) => {
    const l = o && o.light ? o.light : [-0.75, -0.66], roll = o && isFinite(o.roll) ? o.roll : 0, unit = o && o.unit > 0 ? o.unit : 25, px = o && o.px > 0 ? o.px : 1 / unit;
    return { c, o: o || {}, K, L: [(+l[0] || 0) * 0.78, (+l[1] || 0) * 0.78, 0.62], lw: px / k, roll, sr: Math.sin(roll), cr: Math.max(0.4, Math.cos(roll)), d: clamp(Math.round((o && +o.dmg) || 0), 0, 3), t: (o && +o.t) || 0, lead: !!(o && o.leader), ace: !!(o && o.ace) };
  };
  const kOf = (G, tilt, ps) => lamb(G.L, G.roll + tilt, ps || 0);
  const layer = (G, lift, fn) => { const c = G.c; c.save(); c.translate(0, lift * G.sr); c.scale(1, G.cr); fn(); c.restore(); };   // a layer `lift` above the wings: it slides sideways as the ship banks
  const sides = (G, lift, fn) => layer(G, lift, () => { for (let s = 1; s >= -1; s -= 2) { G.c.save(); G.c.scale(1, s); fn(s); G.c.restore(); } });   // the same, drawn once a side (s: 1 starboard, -1 port)
  const grad = (G, x0, y0, x1, y1, col, k, d) => { const g = G.c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, tone(col, k + (d === undefined ? 0.12 : d))); g.addColorStop(1, tone(col, k - (d === undefined ? 0.1 : d))); return g; };
  const plate = (G, pts, fill, inner) => { const c = G.c; PP(c, pts); c.fillStyle = fill; c.fill(); if (inner) { c.save(); c.clip(); inner(); c.restore(); PP(c, pts); } c.strokeStyle = EDGE; c.lineWidth = G.lw; c.stroke(); };
  const seams = (G, a, bev) => { const c = G.c; c.strokeStyle = SEAM; c.lineWidth = G.lw; segs(c, a); if (bev) { c.strokeStyle = BEV; segs(c, a.map((v, i) => i % 2 ? v + G.lw : v)); } };
  const rootShade = (G, s, x0, x1, y, h) => { const a = clamp(-s * G.L[1] * 1.5 + s * G.sr * 0.7, 0, 1); if (a > 0.02) { G.c.fillStyle = 'rgba(0,2,8,' + (0.38 * a) + ')'; G.c.fillRect(x0, y, x1 - x0, h * (0.5 + 0.5 * a)); } };   // the hull's shadow across a wing's root
  const worn = (G, a) => { const c = G.c; c.strokeStyle = 'rgba(232,238,248,0.5)'; c.lineWidth = 1.2 * G.lw; c.setLineDash([0.07, 0.035, 0.14, 0.025, 0.03, 0.05]); segs(c, a); c.setLineDash([]); };   // paint worn off a leading edge
  const nozzle = (G, x, y0, y1, hot) => { const c = G.c, h = y1 - y0; c.fillStyle = '#0e1016'; c.fillRect(x - 0.07, y0, 0.09, h); c.fillStyle = css(mix(G.K.glow, WHITE, 0.4), hot === undefined ? 0.6 : hot); c.fillRect(x - 0.07, y0 + h * 0.22, 0.035, h * 0.56); c.strokeStyle = EDGE; c.lineWidth = G.lw; c.strokeRect(x - 0.07, y0, 0.09, h); };   // a dark nozzle with its hot throat (the flame is the framework's)
  const raised = (G, path, fill, k) => { const c = G.c, d = k || 0.03; c.save(); c.translate(-G.L[0] * d, -G.L[1] * d); path(); c.fillStyle = SHADE; c.fill(); c.restore(); path(); c.fillStyle = fill; c.fill(); c.strokeStyle = EDGE; c.lineWidth = G.lw; c.stroke(); };   // a part that stands above the plate and throws a shadow
  const lamp = (G, x, y, r, col, on) => { const c = G.c; disc(c, x, y, r); c.fillStyle = css(mul(col, on ? 1 : 0.45)); c.fill(); if (on) { disc(c, x, y, r * 0.45); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill(); } };
  const blink = (G, n, every) => Math.floor(G.t / (every || 0.7) + n * 0.37) % 2 === 0;
  const canopyPath = (c, x0, x1, hw) => { const m = (x0 + x1) / 2; c.beginPath(); c.moveTo(x0, 0); c.bezierCurveTo(x0 - 0.07, hw * 1.15, m - 0.05, hw * 1.25, x1 + 0.01, hw * 0.72); c.lineTo(x1, 0); c.lineTo(x1 + 0.01, -hw * 0.72); c.bezierCurveTo(m - 0.05, -hw * 1.25, x0 - 0.07, -hw * 1.15, x0, 0); c.closePath(); };
  const canopy = (G, x0, x1, hw, bars) => { // the sampler's glass: a shadow, a gradient by the sun, a frame, and a glint that slides as the ship turns and banks
    const c = G.c, K = G.K, L = G.L, m = (x0 + x1) / 2, hl = (x0 - x1) / 2;
    c.save(); c.translate(-L[0] * 0.035, -L[1] * 0.035); canopyPath(c, x0, x1, hw); c.fillStyle = SHADE; c.fill(); c.restore();
    canopyPath(c, x0, x1, hw); const g = c.createLinearGradient(m + L[0] * hl, L[1] * hw * 1.4, m - L[0] * hl, -L[1] * hw * 1.4);
    g.addColorStop(0, css(mix(K.glass, [70, 150, 190], 0.5))); g.addColorStop(0.45, css(K.glass)); g.addColorStop(1, css(mul(K.glass, 0.4))); c.fillStyle = g; c.fill();
    c.strokeStyle = css(mix(K.metal, WHITE, 0.45)); c.lineWidth = 1.3 * G.lw; c.stroke();
    if (bars !== false) { c.strokeStyle = css(mix(K.metal, WHITE, 0.3), 0.8); c.lineWidth = G.lw; segs(c, [m + hl * 0.42, -hw * 0.9, m + hl * 0.42, hw * 0.9, m - hl * 0.38, -hw, m - hl * 0.38, hw]); }
    const gx = m + clamp(L[0] * 1.2, -0.75, 0.75) * hl * 0.7, gy = clamp(L[1] * 0.7 + G.sr * 0.8, -0.7, 0.7) * hw;
    oval(c, gx, gy, hl * 0.2, hw * 0.14); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill(); oval(c, gx - hl * 0.34, gy, hl * 0.07, hw * 0.1); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fill();
  };
  const hazard = (G, x0, x1, y0, y1, w, col) => { const c = G.c; c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); c.strokeStyle = css(col || G.K.trim); c.lineWidth = w; c.beginPath(); for (let x = x0 - (y1 - y0); x < x1 + w; x += w * 2.3) { c.moveTo(x, y1); c.lineTo(x + (y1 - y0), y0); } c.stroke(); c.restore(); };   // hazard stripes in a box
  // DAMAGE: soot streaked back along the hull and plates torn off (a dark hole, the ribs in it, a rim of bare metal, an ember from step 2), on the hull's own fixed places. sil(c) adds the whole outline to the path
  const damage = (G, sil, spots, seed) => {
    const d = G.d; if (!d || !spots || !spots.length) return; const c = G.c, nS = [0, 3, 5, 7][d], nH = [0, 1, 2, 4][d];
    c.save(); c.scale(1, G.cr); c.beginPath(); sil(c); c.clip();
    for (let i = 0; i < nS; i++) { const sp = spots[i % spots.length], r = sp[2] * (1.3 + 0.35 * d) * (i < spots.length ? 1 : 0.6), x = sp[0] - (i < spots.length ? 0 : r * 1.2), y = sp[1], g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(9,7,9,0.86)'); g.addColorStop(0.5, 'rgba(12,9,11,0.55)'); g.addColorStop(1, 'rgba(12,9,11,0)');
      c.save(); c.translate(x - r * 0.5, y); c.scale(1.9, 1); c.fillStyle = g; c.translate(-x, -y); disc(c, x, y, r); c.fill(); c.restore(); }
    for (let i = 0; i < nH; i++) { const sp = spots[i % spots.length], r = sp[2] * (0.95 + 0.2 * d), x = sp[0], y = sp[1], hole = [], q = j => 0.75 + 0.5 * hash(seed * 3 + i * 13 + j * 5), sk = (hash(seed + i * 7) - 0.5) * 0.7;   // a torn-off plate: a rough four- or five-sided hole, a little skewed
      hole.push(x + r * q(0), y - r * 0.7 * q(1) + sk * r, x + r * 0.2 * q(2), y - r * 0.85 * q(3), x - r * q(4), y - r * 0.6 * q(5) - sk * r, x - r * 0.9 * q(6), y + r * 0.7 * q(7), x + r * 0.1, y + r * 0.9 * q(8), x + r * 0.9 * q(9), y + r * 0.55 * q(10));
      PP(c, hole); c.fillStyle = '#08080d'; c.fill(); c.save(); c.clip();
      c.strokeStyle = css(mul(G.K.metal, 0.9), 0.95); c.lineWidth = Math.max(G.lw, r * 0.13); const ribs = []; for (let j = -2; j <= 2; j++) ribs.push(x + j * r * 0.5, y - r * 1.4, x + j * r * 0.5 - r * 0.3, y + r * 1.4); segs(c, ribs); c.lineWidth = Math.max(G.lw, r * 0.08); segs(c, [x - r * 1.4, y + r * 0.1, x + r * 1.4, y - r * 0.1]);
      if (d >= 2) { disc(c, x + r * 0.25, y + r * 0.15, r * 0.3); c.fillStyle = 'rgba(255,128,40,0.9)'; c.fill(); disc(c, x + r * 0.25, y + r * 0.15, r * 0.13); c.fillStyle = 'rgba(255,232,150,0.95)'; c.fill(); }
      c.restore();
      PP(c, hole); c.strokeStyle = 'rgba(206,212,220,0.8)'; c.lineWidth = 1.8 * G.lw; c.setLineDash([r * 0.5, r * 0.22, r * 0.16, r * 0.3]); c.stroke(); c.setLineDash([]); c.strokeStyle = 'rgba(3,6,14,0.85)'; c.lineWidth = G.lw; c.stroke();
      c.strokeStyle = 'rgba(4,5,10,0.7)'; c.lineWidth = G.lw; const a = hash(seed + i * 31) * TAU; segs(c, [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, x + Math.cos(a + 0.2) * r * 2.1, y + Math.sin(a + 0.2) * r * 1.7]); }   // one crack running off it
    c.restore();
  };
  const polys = list => c => list.forEach(p => PT(c, p));
  // register a painter: `len` its length in units, `fn(G)` paints it nose +1 to stern -1
  const add = (kind, len, K, fn) => { const k = len / 2; PAINTSHIPS.add(kind, { len, fleet: true, draw(ctx, o) { ctx.save(); ctx.scale(k, k); ctx.lineJoin = 'round'; ctx.lineCap = 'butt'; ctx.setLineDash([]); ctx.globalAlpha = 1; try { fn(begin(ctx, o, K, k)); } finally { ctx.restore(); } } }); };
  const F = { TAU, WHITE, EDGE, SEAM, BEV, SHADE, GOLD, GOLDHI, BONE, INK, PAINT, clamp, lerp, hash, hx, css, mix, mul, tone, lamb, PT, PP, mirr, segs, rr, disc, oval, grown, curve, CP, digit, kOf, layer, sides, grad, plate, seams, rootShade, worn, nozzle, raised, lamp, blink, canopy, hazard, damage, polys, add,
    kinds: [],                                   // every kind the fleet's files register, in order
    skip: { fighter: 'the pilots\' own fighters (Hale, Pim, Noor and the grey wing): src/paintships_fighters.js, the core helper\'s' }   // a kind of the game's tables this family does not paint, and why
  };
  const reg = F.add; F.add = (kind, len, K, fn) => { F.kinds.push(kind); reg(kind, len, K, fn); };

  // ================= THE CRUISER (the carrier, the player's home: the sampler's, made richer) =================
  // The plan is the game's own (src/look3d.js, the Sloop): the flight deck down the middle with its three berths and a clear run off the bow, the bridge aft, and the eight turrets where the sim puts them
  // (L3D_MOUNTS, here times two: the scene draws the barrels on these bases).
  const C_HULL = [1, 0, 0.93, 0.05, 0.7, 0.14, 0.52, 0.17, 0.46, 0.26, -0.08, 0.28, -0.16, 0.31, -0.6, 0.33, -0.66, 0.38, -0.95, 0.36, -1, 0.22, -1, 0], C_MOUNT = [[0.612, 0.124], [0.2, 0.22], [-0.16, 0.24], [-0.53, 0.268]];
  F.add('carrier', 3.68, PAINT.cruiser, G => {
    const c = G.c, K = G.K, L = G.L, lw = G.lw, kT = kOf(G, 0);
    sides(G, 0, s => { const kS = kOf(G, s * 0.4);
      plate(G, C_HULL, grad(G, 1, 0, -1, 0, K.main, kS, 0.09), () => {
        c.fillStyle = tone(K.lite, kS + 0.05); c.fillRect(-0.08, 0.17, 0.54, 0.12);                                             // the forward sponson
        c.fillStyle = tone(K.dark, kS); c.fillRect(-0.95, 0.2, 0.31, 0.2);                                                       // the engine block
        c.fillStyle = tone(mix(K.main, K.dark, 0.35), kS); PP(c, [1, 0, 0.93, 0.05, 0.8, 0.1, 0.8, 0]); c.fill();              // the prow's cap
        c.fillStyle = tone(K.metal, kT); c.fillRect(-0.95, 0, 1.82, 0.095);                                                       // the flat deck
        c.fillStyle = tone(K.dark, kT - 0.18); c.fillRect(-0.56, 0, 1.18, 0.062);                                                 // the flight deck's trench: the berths and the run off the bow
        c.fillStyle = 'rgba(236,240,246,0.75)'; for (let i = 0; i < 9; i++) c.fillRect(-0.5 + i * 0.125, -0.004, 0.06, 0.008);   // its centre line
        c.fillStyle = css(K.trim, 0.9); c.fillRect(-0.56, 0.056, 1.18, 0.008); c.fillRect(0.6, 0, 0.012, 0.062);                 // the deck's gold edge and the bow line
        c.strokeStyle = 'rgba(236,240,246,0.5)'; c.lineWidth = lw; for (let i = 0; i < 3; i++) c.strokeRect(-0.46 + i * 0.3, 0, 0.16, 0.045);   // the three berths
        c.fillStyle = tone(K.trim, kS + 0.1); c.fillRect(0.47, 0.095, 0.024, 0.22); c.fillRect(0.505, 0.095, 0.009, 0.22); c.fillRect(-0.61, 0.095, 0.013, 0.3);   // squadron stripes
        c.fillStyle = '#070b12'; c.fillRect(0.02, 0.2, 0.36, 0.04); c.fillStyle = tone(K.metal, kS + 0.2); c.fillRect(0.02, 0.193, 0.36, 0.007);   // the hangar slot and its lip
        for (let i = 0; i < 6; i++) lamp(G, 0.05 + i * 0.06, 0.22, 0.008, i % 2 ? [120, 255, 170] : [255, 196, 90], blink(G, i, 0.5));               // the bay lights
        c.strokeStyle = SEAM; c.lineWidth = lw; c.beginPath(); for (let i = 0; i < 20; i++) { const x = 0.86 - i * 0.095; c.moveTo(x, 0.095); c.lineTo(x, 0.4); } c.moveTo(0.9, 0.095); c.lineTo(-0.95, 0.095); c.moveTo(0.46, 0.17); c.lineTo(-0.08, 0.17); c.moveTo(-0.16, 0.2); c.lineTo(-0.95, 0.2); c.stroke();
        c.strokeStyle = BEV; segs(c, [0.9, 0.095 + lw, -0.95, 0.095 + lw, 0.46, 0.17 + lw, -0.08, 0.17 + lw]);
        const a = clamp(-s * L[1] * 1.5, 0, 1); if (a > 0.02) { c.fillStyle = 'rgba(0,2,8,' + (0.34 * a) + ')'; c.fillRect(-0.95, 0.095, 1.82, 0.035 * a); }   // the deck's shadow on the lower plates
        c.fillStyle = tone(K.dark, kS - 0.2); for (let i = 0; i < 5; i++) c.fillRect(-0.92 + i * 0.058, 0.23, 0.028, 0.11);     // the engine block's vents
        c.fillStyle = 'rgba(150,225,255,0.8)'; for (let i = 0; i < 8; i++) c.fillRect(-0.9 + i * 0.21, 0.1, 0.014, 0.008);        // deck-edge lights
        c.fillStyle = tone(K.dark, kS - 0.05); c.fillRect(-0.4, 0.3, 0.1, 0.03); c.fillRect(-0.24, 0.3, 0.05, 0.03);              // small hatches
        worn(G, [0.92, 0.055, 0.54, 0.165]);
      });
      nozzle(G, -0.98, 0.02, 0.1); nozzle(G, -0.98, 0.14, 0.2); nozzle(G, -0.98, 0.25, 0.34);
      C_MOUNT.forEach(m => { raised(G, () => disc(c, m[0], m[1], 0.036), tone(K.lite, kT + 0.05), 0.012); disc(c, m[0], m[1], 0.017); c.fillStyle = tone(K.dark, kT - 0.2); c.fill(); });   // the turret bases
      lamp(G, -0.64, 0.365, 0.012, s > 0 ? [90, 255, 140] : [255, 80, 80], true);                                                 // running lights: green to starboard, red to port
    });
    layer(G, 0, () => { c.strokeStyle = css(K.trim, 0.95); c.lineWidth = Math.max(1.4 * lw, 0.012); digit(c, 0, 0.67, -0.036, 0.072); digit(c, 7, 0.725, -0.036, 0.072);   // the number 07, on the bow and big on the port quarter
      c.lineWidth = Math.max(1.6 * lw, 0.016); digit(c, 0, -0.5, -0.31, 0.085); digit(c, 7, -0.435, -0.31, 0.085); c.strokeStyle = 'rgba(3,7,18,0.4)'; c.lineWidth = lw; segs(c, [0.98, 0, 0.63, 0]); });
    layer(G, 0.1, () => {                                                                                                          // the bridge stands above the deck
      raised(G, () => rr(c, -0.88, -0.085, 0.27, 0.17, 0.025), tone(K.lite, kT + 0.08), 0.024);
      rr(c, -0.85, -0.055, 0.17, 0.11, 0.014); c.fillStyle = tone(K.main, kT + 0.15); c.fill(); c.stroke();
      c.fillStyle = css(mix(K.glass, K.glow, 0.35)); c.fillRect(-0.655, -0.06, 0.026, 0.12); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(-0.65, clamp(L[1], -0.6, 0.6) * 0.05 - 0.01, 0.014, 0.02);
      c.strokeStyle = SEAM; c.lineWidth = lw; segs(c, [-0.655, -0.02, -0.629, -0.02, -0.655, 0.02, -0.629, 0.02]);
      raised(G, () => disc(c, -0.79, 0, 0.026), tone(K.metal, kT + 0.2), 0.01); c.strokeStyle = tone(K.lite, 0.9); c.lineWidth = 1.2 * lw; segs(c, [-0.79, 0, -0.76, -0.03, -0.84, 0.06, -0.84, 0.13]);   // the dish and the mast
      lamp(G, -0.84, 0.13, 0.009, [255, 90, 90], blink(G, 3, 0.9));
    });
    damage(G, polys([mirr(C_HULL)]), [[0.3, -0.2, 0.06], [-0.45, 0.24, 0.07], [0.66, 0.08, 0.045], [-0.78, -0.26, 0.07], [0.0, 0.14, 0.05], [-0.25, -0.12, 0.05], [0.42, 0.2, 0.05]], 7);
  });

  // ================= THE TRANSPORT (the hauler: the sampler's yellow box ship) =================
  const T_HULL = [1, 0, 0.84, 0.28, 0.6, 0.32, 0.6, 0.4, -0.76, 0.4, -0.76, 0.24, -1, 0.2, -1, 0];
  F.add('freighter', 3.04, PAINT.transport, G => {
    const c = G.c, K = G.K, L = G.L, lw = G.lw, cols = [K.main, K.lite, K.main, K.dark];
    sides(G, 0, s => { const kS = kOf(G, s * 0.3);
      plate(G, T_HULL, tone(K.metal, kS));
      plate(G, [1, 0, 0.84, 0.28, 0.62, 0.3, 0.62, 0], tone(K.main, kOf(G, s * 0.3, 0.3)), () => { c.fillStyle = tone(K.dark, kS); c.fillRect(0.62, 0.2, 0.3, 0.03); seams(G, [0.7, 0, 0.7, 0.3]); });
      c.save(); PP(c, [-0.76, 0.24, -1, 0.2, -1, 0, -0.76, 0]); c.clip(); c.fillStyle = tone(K.main, kS); c.fillRect(-1, 0, 0.3, 0.3); hazard(G, -1, -0.76, 0, 0.26, 0.035); c.restore();   // hazard stripes on the tail
      for (let i = 0; i < 4; i++) { const x0 = 0.25 - i * 0.33, kc = kOf(G, s * 0.22) + (i % 2 ? 0.04 : 0);
        c.fillStyle = SHADE; c.fillRect(x0 - L[0] * 0.03, 0.005 - L[1] * s * 0.03, 0.31, 0.37);
        c.fillStyle = tone(cols[i], kc); c.fillRect(x0, 0.005, 0.31, 0.37);
        c.strokeStyle = 'rgba(3,7,18,0.3)'; c.lineWidth = lw; c.beginPath(); for (let j = 1; j < 6; j++) { c.moveTo(x0 + j * 0.052, 0.02); c.lineTo(x0 + j * 0.052, 0.36); } c.stroke();
        c.strokeStyle = BEV; segs(c, [x0 + lw, 0.01, x0 + lw, 0.37]); c.strokeStyle = EDGE; c.strokeRect(x0, 0.005, 0.31, 0.37);
        c.fillStyle = tone(K.metal, kc + 0.25); c.fillRect(x0 + 0.02, 0.33, 0.03, 0.03); c.fillRect(x0 + 0.26, 0.33, 0.03, 0.03);                                // the lashing points
        if (i === 1) { c.fillStyle = css(K.trim); c.fillRect(x0 + 0.04, 0.16, 0.23, 0.05); } if (i === 2) { c.fillStyle = 'rgba(245,245,240,0.9)'; c.fillRect(x0 + 0.1, 0.22, 0.1, 0.1); }
        if (i === 0 && s > 0) { c.strokeStyle = css(K.trim, 0.9); c.lineWidth = Math.max(1.5 * lw, 0.014); digit(c, 4, x0 + 0.1, 0.1, 0.12); }
        if (i === 3) { c.fillStyle = 'rgba(232,238,248,0.35)'; c.fillRect(x0 + 0.03, 0.05, 0.12, 0.012); c.fillRect(x0 + 0.1, 0.09, 0.16, 0.01); } }                 // scuffed paint
      nozzle(G, -0.97, 0.05, 0.17);
      lamp(G, 0.6, 0.385, 0.012, s > 0 ? [90, 255, 140] : [255, 80, 80], true);
    });
    layer(G, 0.08, () => { PP(c, mirr([0.93, 0, 0.83, 0.17, 0.72, 0.18, 0.75, 0])); c.fillStyle = css(mix(K.glass, K.glow, 0.25)); c.fill(); c.strokeStyle = css(mix(K.metal, WHITE, 0.4)); c.lineWidth = 1.2 * lw; c.stroke();
      c.strokeStyle = css(mix(K.metal, WHITE, 0.3), 0.7); c.lineWidth = lw; segs(c, [0.74, 0, 0.92, 0]); oval(c, 0.83, clamp(L[1], -0.7, 0.7) * 0.1, 0.035, 0.03); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fill(); });
    damage(G, polys([mirr(T_HULL)]), [[0.1, 0.2, 0.08], [-0.4, -0.22, 0.09], [0.45, -0.16, 0.07], [-0.7, 0.14, 0.07], [0.74, 0.1, 0.05], [-0.1, -0.1, 0.06]], 11);
  });

  // ================= THE SUPPLY SHIP (the tender: it holds still, a depot with tanks and two docking arms) =================
  const S_HULL = [1, 0, 0.9, 0.14, 0.62, 0.2, 0.58, 0.46, 0.34, 0.46, 0.3, 0.26, -0.3, 0.26, -0.34, 0.46, -0.58, 0.46, -0.62, 0.26, -0.88, 0.24, -1, 0.14, -1, 0];
  F.add('tender', 2.98, PAINT.tender, G => {
    const c = G.c, K = G.K, L = G.L, lw = G.lw, kT = kOf(G, 0);
    sides(G, 0, s => { const kS = kOf(G, s * 0.35);
      plate(G, S_HULL, grad(G, 1, 0, -1, 0, K.main, kS, 0.08), () => {
        c.fillStyle = tone(K.dark, kS); c.fillRect(0.34, 0.26, 0.24, 0.22); c.fillRect(-0.58, 0.26, 0.24, 0.22); c.fillRect(-1, 0, 0.14, 0.3);                // the docking arms and the stern block
        hazard(G, 0.34, 0.58, 0.4, 0.46, 0.03, [244, 200, 60]); hazard(G, -0.58, -0.34, 0.4, 0.46, 0.03, [244, 200, 60]);                                    // the arms' ends
        c.fillStyle = tone(K.metal, kT); c.fillRect(-0.86, 0, 1.5, 0.05);                                                                                    // the spine
        c.fillStyle = tone(K.trim, kS); c.fillRect(0.66, 0, 0.02, 0.2); c.fillStyle = css([230, 60, 60]); c.fillRect(0.7, 0.05, 0.06, 0.02); c.fillRect(0.72, 0.03, 0.02, 0.06);   // a white band and the supply cross
        seams(G, [0.62, 0, 0.62, 0.2, 0.3, 0.05, 0.3, 0.26, -0.3, 0.05, -0.3, 0.26, -0.62, 0.05, -0.62, 0.26, 0.62, 0.05, -0.86, 0.05, 0.46, 0.26, 0.46, 0.46, -0.46, 0.26, -0.46, 0.46], true);
      });
      for (let i = 0; i < 3; i++) { const x = 0.16 - i * 0.16;                                                                                                  // three round tanks a side, white and pale blue
        raised(G, () => rr(c, x - 0.065, 0.07, 0.13, 0.17, 0.05), grad(G, x, 0.07, x, 0.24, i === 1 ? K.lite : K.trim, kS, 0.14), 0.02);
        c.fillStyle = tone(K.dark, kS); c.fillRect(x - 0.065, 0.14, 0.13, 0.018); }
      raised(G, () => rr(c, -0.6, 0.07, 0.24, 0.15, 0.03), tone(K.metal, kS + 0.15), 0.02); seams(G, [-0.52, 0.07, -0.52, 0.22, -0.44, 0.07, -0.44, 0.22]);     // the machinery block
      nozzle(G, -0.97, 0.03, 0.12, 0.3);
      lamp(G, 0.46, 0.43, 0.014, [150, 240, 255], blink(G, s > 0 ? 0 : 1, 0.8)); lamp(G, -0.46, 0.43, 0.014, [150, 240, 255], blink(G, s > 0 ? 1 : 0, 0.8));
    });
    layer(G, 0.08, () => { raised(G, () => PP(c, mirr([0.94, 0, 0.86, 0.1, 0.68, 0.12, 0.68, 0])), tone(K.lite, kT + 0.1), 0.02); PP(c, mirr([0.9, 0, 0.84, 0.07, 0.76, 0.08, 0.78, 0])); c.fillStyle = css(mix(K.glass, K.glow, 0.3)); c.fill(); c.strokeStyle = css(mix(K.metal, WHITE, 0.4)); c.lineWidth = lw; c.stroke();
      oval(c, 0.84, clamp(L[1], -0.7, 0.7) * 0.05, 0.022, 0.016); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fill(); });
    damage(G, polys([mirr(S_HULL)]), [[0.1, 0.16, 0.07], [-0.46, -0.3, 0.07], [0.46, -0.3, 0.06], [-0.76, 0.1, 0.06], [0.76, 0.06, 0.05], [-0.1, -0.14, 0.06]], 13);
  });

  // ================= THE SUPPLY SHIP'S GUARD (a small plain escort fighter of the Earth side: steel, never a pilot's colour) =================
  const GD_WING = [0.3, 0.12, -0.44, 0.64, -0.84, 0.64, -0.72, 0.24, -0.9, 0.12], GD_FUS = [1, 0, 0.84, 0.05, 0.5, 0.12, -0.6, 0.14, -0.9, 0.12, -1, 0.1, -1, 0];
  F.add('guard', 2, PAINT.cruiser, G => {
    const c = G.c, K = G.K, lw = G.lw;
    sides(G, 0, s => { const kW = kOf(G, 0);
      plate(G, GD_WING, grad(G, 0.1, 0.2, -0.75, 0.5, K.main, kW), () => { c.fillStyle = tone(K.trim, kW); c.fillRect(-1, 0.46, 1.2, 0.045); c.fillStyle = tone(K.dark, kW); PP(c, [-0.66, 0.6, -0.84, 0.64, -0.74, 0.28, -0.62, 0.28]); c.fill();
        seams(G, [0.05, 0.25, -0.86, 0.3, -0.24, 0.13, -0.44, 0.62], true); rootShade(G, s, -0.9, 0.3, 0.13, 0.14); });
      worn(G, [0.27, 0.14, -0.42, 0.63]);
    });
    sides(G, 0.08, s => { const kF = kOf(G, s * 0.5);
      plate(G, GD_FUS, tone(K.lite, kF), () => { c.fillStyle = tone(K.dark, kOf(G, s * 0.5, 0.35)); c.fillRect(0.72, 0, 0.3, 0.2); c.fillStyle = tone(K.metal, kF); c.fillRect(-1, 0, 0.34, 0.2); seams(G, [0.72, 0, 0.72, 0.2, 0.1, 0, 0.1, 0.2, -0.66, 0, -0.66, 0.2], true); });
      nozzle(G, -0.98, 0.02, 0.1);
    });
    layer(G, 0.08, () => { c.strokeStyle = 'rgba(3,7,18,0.4)'; c.lineWidth = lw; segs(c, [0.98, 0, -0.98, 0]); });
    layer(G, 0.16, () => canopy(G, 0.62, 0.16, 0.08));
    damage(G, polys([mirr(GD_FUS), GD_WING, GD_WING.map((v, i) => i % 2 ? -v : v)]), [[-0.3, 0.3, 0.1], [0.2, -0.06, 0.07], [-0.6, -0.4, 0.1], [-0.5, 0.06, 0.07], [0.5, 0.04, 0.05]], 17);
  });

  // ================= THE ESCORT (the bodyguard of Mission 1: a big plated military ship in the neutrals' grey-blue, two panels of a newer paint) =================
  // The outline is the game's own (src/m1story.js M1STORY.look, times two)
  const B_HULL = [1, 0, 0.68, 0.12, 0.36, 0.18, 0.24, 0.38, -0.08, 0.4, -0.16, 0.62, -0.6, 0.62, -0.68, 0.34, -1, 0.3, -1, 0.1, -0.86, 0], B_WING = [0.36, 0.18, 0.24, 0.38, -0.08, 0.4, -0.16, 0.62, -0.6, 0.62, -0.68, 0.34, -0.6, 0.2], B_FUS = [1, 0, 0.68, 0.12, 0.36, 0.18, 0.2, 0.2, -0.6, 0.2, -0.8, 0.1, -0.8, 0];
  F.add('bodyguard', 2.24, PAINT.escort, G => {
    const c = G.c, K = G.K, lw = G.lw;
    sides(G, 0, s => { const kW = kOf(G, 0), kS = kOf(G, s * 0.3);
      plate(G, [-0.6, 0.2, -0.68, 0.34, -1, 0.3, -1, 0.1, -0.86, 0, -0.6, 0], tone(K.dark, kS), () => { seams(G, [-0.8, 0, -0.8, 0.34]); });                    // the aft block
      nozzle(G, -0.98, 0.12, 0.28);
      plate(G, B_WING, grad(G, 0.2, 0.2, -0.6, 0.5, K.main, kW), () => {
        c.fillStyle = tone(K.dark, kW); c.fillRect(-0.62, 0.52, 0.5, 0.12);                                                                                     // the wing's dark tip
        if (s > 0) { PP(c, [0.2, 0.24, 0.04, 0.4, -0.2, 0.4, -0.08, 0.2]); c.fillStyle = tone(K.trim, kW); c.fill(); } else { PP(c, [-0.24, 0.4, -0.6, 0.6, -0.6, 0.4]); c.fillStyle = tone(K.trim, kW); c.fill(); }   // the two repainted panels
        c.fillStyle = tone([196, 70, 60], kW); c.fillRect(-0.5, 0.44, 0.03, 0.08); c.fillRect(-0.45, 0.44, 0.012, 0.08);                                        // a unit flash
        seams(G, [0.1, 0.2, -0.02, 0.4, -0.3, 0.2, -0.36, 0.62, -0.62, 0.42, -0.14, 0.42], true); rootShade(G, s, -0.62, 0.36, 0.2, 0.12);
        c.fillStyle = 'rgba(8,10,16,0.5)'; for (let i = 0; i < 4; i++) c.fillRect(-0.56 + i * 0.09, 0.56, 0.05, 0.02); });                                       // vents
      worn(G, [0.33, 0.2, 0.25, 0.37, -0.1, 0.42, -0.17, 0.6]);
      c.fillStyle = '#14171e'; c.fillRect(0.2, 0.3, 0.26, 0.03); c.fillStyle = tone(K.metal, kW + 0.2); c.fillRect(0.14, 0.285, 0.12, 0.06);                    // the wing-root gun
    });
    sides(G, 0.09, s => { const kF = kOf(G, s * 0.5);
      plate(G, B_FUS, tone(K.lite, kF), () => { c.fillStyle = tone(K.main, kOf(G, s * 0.5, 0.35)); c.fillRect(0.68, 0, 0.34, 0.2); c.fillStyle = tone(K.metal, kF); c.fillRect(-0.82, 0, 0.3, 0.22);
        c.fillStyle = '#0c0f16'; c.fillRect(-0.4, 0.09, 0.2, 0.02); c.fillRect(-0.4, 0.13, 0.2, 0.02);
        seams(G, [0.68, 0, 0.68, 0.2, 0.36, 0, 0.36, 0.2, -0.1, 0, -0.1, 0.22, -0.52, 0, -0.52, 0.22], true); });
    });
    layer(G, 0.09, () => { c.strokeStyle = 'rgba(3,7,18,0.4)'; c.lineWidth = lw; segs(c, [0.98, 0, -0.8, 0]); c.strokeStyle = css(K.dark, 0.95); c.lineWidth = Math.max(1.5 * lw, 0.02); digit(c, 2, -0.02, 0.24, 0.1); digit(c, 1, 0.05, 0.24, 0.1); });
    layer(G, 0.18, () => canopy(G, 0.66, 0.24, 0.085));
    damage(G, polys([mirr(B_HULL)]), [[-0.3, 0.44, 0.1], [0.3, -0.1, 0.07], [-0.44, -0.4, 0.1], [-0.8, 0.14, 0.08], [0.06, 0.3, 0.07], [0.6, 0.04, 0.05]], 19);
  });

  // ================= THE PATROL (the neutrals' police: a worn pale dart with a teal stripe and a light bar) =================
  const N_WING = [0.36, 0.2, -0.2, 0.32, -0.6, 0.74, -1, 0.74, -0.8, 0.2], N_FUS = [1, 0, 0.8, 0.07, 0.4, 0.2, -0.3, 0.22, -0.8, 0.14, -0.94, 0.06, -0.94, 0];
  F.add('patrol', 0.7232, PAINT.patrol, G => {
    const c = G.c, K = G.K, lw = G.lw;
    sides(G, 0, s => { const kW = kOf(G, 0);
      plate(G, N_WING, grad(G, 0.2, 0.2, -0.8, 0.6, K.main, kW), () => {
        c.fillStyle = tone(K.trim, kW + 0.1); PP(c, [-0.36, 0.44, -0.5, 0.44, -0.74, 0.76, -0.6, 0.76]); c.fill(); PP(c, [-0.56, 0.44, -0.62, 0.44, -0.86, 0.76, -0.8, 0.76]); c.fill();   // the teal chevrons
        c.fillStyle = tone(K.dark, kW); PP(c, [-0.86, 0.74, -1, 0.74, -0.8, 0.2, -0.72, 0.2]); c.fill();
        seams(G, [-0.1, 0.24, -0.72, 0.42, -0.4, 0.22, -0.5, 0.64], true); rootShade(G, s, -0.8, 0.36, 0.2, 0.14); });
      worn(G, [-0.2, 0.33, -0.6, 0.73]);
    });
    sides(G, 0.08, s => { const kF = kOf(G, s * 0.5);
      plate(G, N_FUS, tone(K.lite, kF), () => { c.fillStyle = tone(K.trim, kF + 0.1); c.fillRect(-1, 0.1, 1.5, 0.05); c.fillStyle = tone(K.dark, kF); c.fillRect(-0.96, 0, 0.26, 0.25);
        c.fillStyle = tone(K.metal, kOf(G, s * 0.5, 0.35)); c.fillRect(0.8, 0, 0.22, 0.1); seams(G, [0.8, 0, 0.8, 0.1, 0.3, 0, 0.3, 0.22, -0.3, 0, -0.3, 0.22], true); });
      nozzle(G, -0.92, 0.02, 0.11);
      const on = blink(G, s > 0 ? 0 : 1, 0.35); c.fillStyle = css(s > 0 ? [70, 130, 255] : [255, 60, 70], on ? 1 : 0.55); c.fillRect(-0.16, 0.02, 0.1, 0.17); c.strokeStyle = EDGE; c.lineWidth = lw; c.strokeRect(-0.16, 0.02, 0.1, 0.17); if (on) { c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(-0.13, 0.07, 0.04, 0.06); }   // the light bar: blue to starboard, red to port
    });
    layer(G, 0.08, () => { c.strokeStyle = 'rgba(3,7,18,0.4)'; c.lineWidth = lw; segs(c, [0.98, 0, -0.94, 0]); });
    layer(G, 0.16, () => canopy(G, 0.7, 0.1, 0.1));
    damage(G, polys([mirr(N_FUS), N_WING, N_WING.map((v, i) => i % 2 ? -v : v)]), [[-0.5, 0.44, 0.12], [0.3, -0.08, 0.09], [-0.6, -0.5, 0.12], [-0.5, 0.06, 0.09], [0.6, 0.04, 0.06]], 23);
  });

  // ================= THE MINER (an industrial hull in worn ochre: a jaw with a cutting head, two ore bins, an offset cab) =================
  const M_HULL = [1, 0.06, 1, 0.22, 0.42, 0.28, 0.2, 0.64, -0.6, 0.64, -1, 0.34, -1, 0];
  F.add('miner', 2.63, PAINT.miner, G => {
    const c = G.c, K = G.K, L = G.L, lw = G.lw, kT = kOf(G, 0), full = [1, 0.06, 1, 0.22, 0.42, 0.28, 0.2, 0.64, -0.6, 0.64, -1, 0.34, -1, -0.34, -0.6, -0.64, 0.2, -0.64, 0.42, -0.28, 1, -0.22, 1, -0.06, 0.62, -0.05, 0.62, 0.05];
    sides(G, 0, s => { const kS = kOf(G, s * 0.3);
      plate(G, [1, 0.06, 1, 0.22, 0.42, 0.28, 0.42, 0, 0.62, 0, 0.62, 0.05], tone(K.metal, kS + 0.05), () => { hazard(G, 0.74, 1, 0.05, 0.23, 0.04); c.fillStyle = tone(K.dark, kS); c.fillRect(0.42, 0, 0.12, 0.3); seams(G, [0.74, 0.05, 0.74, 0.26, 0.54, 0, 0.54, 0.28]); });   // the jaw
      plate(G, [0.42, 0, 0.42, 0.28, 0.2, 0.64, -0.6, 0.64, -1, 0.34, -1, 0], grad(G, 0.4, 0, -1, 0, K.main, kS, 0.08), () => {
        c.fillStyle = tone(K.dark, kS); c.fillRect(-1, 0, 0.24, 0.5); PP(c, [0.2, 0.64, 0.1, 0.5, -0.56, 0.5, -0.6, 0.64]); c.fill();                           // the stern block and the side skirt
        c.fillStyle = tone(K.metal, kT); c.fillRect(-0.76, 0, 1.18, 0.06);                                                                                      // the spine's conveyor
        c.fillStyle = 'rgba(8,10,14,0.55)'; for (let i = 0; i < 9; i++) c.fillRect(-0.72 + i * 0.125, 0.012, 0.06, 0.03);
        c.fillStyle = tone(K.trim, kS + 0.4); c.fillRect(0.3, 0.06, 0.03, 0.4); c.fillStyle = 'rgba(240,236,224,0.85)'; c.fillRect(-0.72, 0.52, 0.1, 0.05);      // a dark band and a white stencil block
        seams(G, [0.1, 0.06, 0.1, 0.64, -0.3, 0.06, -0.3, 0.64, -0.76, 0, -0.76, 0.5, 0.42, 0.28, 0.1, 0.28, 0.1, 0.5, -0.76, 0.5], true);
        c.fillStyle = 'rgba(232,238,248,0.28)'; c.fillRect(-0.2, 0.54, 0.2, 0.012); c.fillRect(-0.5, 0.58, 0.12, 0.012); c.fillRect(0.14, 0.34, 0.1, 0.012); });   // scuffs
      raised(G, () => rr(c, -0.24, 0.1, 0.3, 0.36, 0.04), tone(K.dark, kS - 0.1), 0.02); rr(c, -0.215, 0.125, 0.25, 0.31, 0.03); c.fillStyle = '#0d0e12'; c.fill();   // an ore bin, and the ore in it
      for (let i = 0; i < 7; i++) { const x = -0.18 + hash(i * 3 + (s > 0 ? 1 : 40)) * 0.18, y = 0.16 + hash(i * 5 + (s > 0 ? 2 : 60)) * 0.24, r = 0.03 + hash(i + 9) * 0.03; disc(c, x, y, r); c.fillStyle = tone(i % 3 ? [122, 116, 108] : [164, 132, 84], kT - 0.1 + hash(i) * 0.3); c.fill(); }
      raised(G, () => rr(c, -0.66, 0.12, 0.3, 0.3, 0.04), grad(G, -0.5, 0.12, -0.5, 0.42, K.metal, kS + 0.1, 0.14), 0.02); seams(G, [-0.56, 0.12, -0.56, 0.42, -0.46, 0.12, -0.46, 0.42]);   // the machinery
      nozzle(G, -0.98, 0.08, 0.28);
      lamp(G, 0.4, 0.3, 0.02, [255, 220, 140], true);                                                                                                           // work lamps
    });
    layer(G, 0, () => { c.fillStyle = '#0a0b10'; c.fillRect(0.62, -0.05, 0.4, 0.1); disc(c, 0.66, 0, 0.035); c.fillStyle = css(mix(K.glow, WHITE, 0.3)); c.fill(); c.strokeStyle = tone(K.metal, 0.9); c.lineWidth = Math.max(lw, 0.012); segs(c, [0.66, 0, 0.98, 0]);   // the cutting head in the jaw
      c.strokeStyle = css(K.trim, 0.9); c.lineWidth = Math.max(1.5 * lw, 0.016); digit(c, 9, -0.9, -0.3, 0.1); });
    layer(G, 0.1, () => { raised(G, () => rr(c, 0.12, -0.5, 0.26, 0.2, 0.03), tone(K.lite, kT + 0.05), 0.025); c.fillStyle = css(mix(K.glass, [70, 150, 190], 0.35)); c.fillRect(0.3, -0.47, 0.06, 0.14); c.strokeStyle = css(mix(K.metal, WHITE, 0.4)); c.lineWidth = lw; c.strokeRect(0.3, -0.47, 0.06, 0.14);   // the cab, offset to port
      c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(0.31, -0.42 + clamp(L[1], -0.6, 0.6) * 0.04, 0.03, 0.03); });
    damage(G, polys([full]), [[-0.4, 0.5, 0.09], [0.3, -0.2, 0.08], [-0.8, -0.2, 0.09], [0.0, 0.3, 0.08], [0.8, 0.14, 0.06], [-0.5, -0.5, 0.08]], 29);
  });
  return F;
})() : null;
