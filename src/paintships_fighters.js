// ---------- PAINTED SHIPS: the fighters (take A of the sampler Troy picked, 27 Dec 2026: "I like a - but without the lines coming from the wings") ----------
// Ported from the sampler's PA.fighter and its shape tables: a layered painting seen from above. The wing is one big plate in the squadron colour, the engines stand a step above it, the hull is
// two long plates that meet at the spine (each lit by its own tilt), the glass canopy is on top with a glint that slides as she turns under the sun and across as she banks. Panel lines, a bevel
// beside them, paint worn off the leading edge, a number on one wing and a roundel on the other, nozzles with a heat glow. NO gun rods on the wing tips.
//   Hale   blue with the gold line down the spine            Pim    orange with the yellow line (and a yellow nose flash)
//   Noor   purple with lilac wing tips                       grey   the wing's plain fighter: grey plates, pale trim, no number
//   'haleship'   the longer ship Hale flies from mission 1.2 on (src/m1story.js m1storyHaleShip): the escort's long plated hull, in his own blue with the same gold spine, clearly the same family
// THE PICTURE ONLY: a painter is handed numbers and draws; it reads nothing of the game. Shapes are in the ship's own space: nose at +1, stern at -1, +y her right-hand side.
const PAINTFIGHTERS = {
  paint: {
    hale: { main: '#2468e0', dark: '#143c94', lite: '#4b8af4', trim: '#f2b632', metal: '#8492aa', glow: '#5aa8ff', glass: '#0b2440', num: 1 },
    pim: { main: '#ff8420', dark: '#b4500a', lite: '#ffa144', trim: '#ffe45c', metal: '#9b9189', glow: '#ff9a40', glass: '#2e1c10', num: 2 },
    noor: { main: '#7e48c8', dark: '#522890', lite: '#9a68e2', trim: '#e6d4ff', metal: '#8e8aa8', glow: '#a98bff', glass: '#1c1440', num: 3 },
    grey: { main: '#8f98a4', dark: '#5f6772', lite: '#a9b2be', trim: '#cfd6de', metal: '#737b86', glow: '#bfe6ff', glass: '#101c2a', num: 0 }
  },
  wing: [0.36, 0.12, -0.36, 0.54, -0.86, 0.54, -0.97, 0.2, -0.97, 0.12],
  fus: [1, 0, 0.9, 0.045, 0.66, 0.105, 0.385, 0.135, -0.45, 0.15, -0.7, 0.1, -0.78, 0],
  flap: [-0.74, 0.5, -0.87, 0.5, -0.95, 0.23, -0.82, 0.23],
  eng: [[-1.03, 0.12], [-1.03, -0.12]],        // the nozzles, in the picture's units (after the hull is put on the middle)
  // Hale's longer ship: a forward shoulder plate, a swept wing well aft, a long hull, two big engine blocks
  hWing: [0.0, 0.14, -0.2, 0.5, -0.62, 0.56, -0.8, 0.3, -0.8, 0.12],
  hShoulder: [0.52, 0.09, 0.36, 0.25, 0.14, 0.27, 0.06, 0.12],
  hFus: [1, 0, 0.92, 0.04, 0.7, 0.085, 0.4, 0.125, -0.34, 0.16, -0.74, 0.15, -0.86, 0.09, -0.9, 0],
  hFlap: [-0.5, 0.52, -0.66, 0.54, -0.8, 0.3, -0.66, 0.3],
  hEng: [[-1.02, 0.13], [-1.02, -0.13]],
  edge: 'rgba(3,6,14,0.72)', seam: 'rgba(3,7,18,0.5)', bev: 'rgba(255,255,255,0.15)', shade: 'rgba(0,2,8,0.36)',
  thr: 0.5,                                 // the nozzles' own glow in the picture (how hard she burns is laid over it: src/paintfly.js)
  scorch: [[-0.3, 0.3, 0.19], [0.2, 0.05, 0.11], [-0.66, -0.36, 0.15], [-0.52, -0.2, 0.18], [0.5, -0.04, 0.1], [-0.12, -0.34, 0.16], [-0.72, 0.4, 0.15], [0.74, 0.02, 0.07], [-0.4, 0.06, 0.14]], // [x, y, r]: three more at each damage step
  memo: {}
};
function pfPaintOf(pilot) { // a pilot's colours as numbers, made once
  const k = PAINTFIGHTERS.paint[pilot] ? pilot : 'grey'; let K = PAINTFIGHTERS.memo[k]; if (K) return K;
  const P = PAINTFIGHTERS.paint[k]; K = PAINTFIGHTERS.memo[k] = { who: k, num: P.num };
  ['main', 'dark', 'lite', 'trim', 'metal', 'glow', 'glass'].forEach(n => { K[n] = PAINTSHIPS.hx(P[n]); });
  return K;
}
function pfPath(c, a) { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); c.closePath(); }
function pfSegs(c, a) { c.beginPath(); for (let i = 0; i < a.length; i += 4) { c.moveTo(a[i], a[i + 1]); c.lineTo(a[i + 2], a[i + 3]); } c.stroke(); }
function pfRR(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r); c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r); c.lineTo(x, y + h); c.arcTo(x, y + h, x, y + h - r, r); c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r); c.closePath(); }
function pfDigit(c, n, x, y, h) { // a painted number, in strokes
  const w = h * 0.55; c.beginPath();
  if (n === 1) { c.moveTo(x + w * 0.1, y + h * 0.28); c.lineTo(x + w * 0.55, y); c.lineTo(x + w * 0.55, y + h); }
  else if (n === 2) { c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h / 2); c.lineTo(x, y + h / 2); c.lineTo(x, y + h); c.lineTo(x + w, y + h); }
  else if (n === 3) { c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.moveTo(x + w * 0.25, y + h / 2); c.lineTo(x + w, y + h / 2); }
  else { c.moveTo(x, y + h * 0.2); c.lineTo(x + w, y + h * 0.2); c.moveTo(x, y + h * 0.8); c.lineTo(x + w, y + h * 0.8); } // the grey wing: two plain bars
  c.stroke();
}
function pfCanopyPath(c, x0, x1, hw) { const m = (x0 + x1) / 2; c.beginPath(); c.moveTo(x0, 0); c.bezierCurveTo(x0 - 0.07, hw * 1.15, m - 0.05, hw * 1.25, x1 + 0.01, hw * 0.72); c.lineTo(x1, 0); c.lineTo(x1 + 0.01, -hw * 0.72); c.bezierCurveTo(m - 0.05, -hw * 1.25, x0 - 0.07, -hw * 1.15, x0, 0); c.closePath(); }
function pfCanopy(c, K, L, sr, lw, x0, x1, hw) {
  const X = PAINTSHIPS, m = (x0 + x1) / 2, hl = (x0 - x1) / 2, cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  c.save(); c.translate(-L[0] * 0.035, -L[1] * 0.035); pfCanopyPath(c, x0, x1, hw); c.fillStyle = PAINTFIGHTERS.shade; c.fill(); c.restore();
  pfCanopyPath(c, x0, x1, hw); const g = c.createLinearGradient(m + L[0] * hl, L[1] * hw * 1.4, m - L[0] * hl, -L[1] * hw * 1.4);
  g.addColorStop(0, X.css(X.mix(K.glass, [70, 150, 190], 0.5))); g.addColorStop(0.45, X.css(K.glass)); g.addColorStop(1, X.css(X.mul(K.glass, 0.4))); c.fillStyle = g; c.fill();
  c.strokeStyle = X.css(X.mix(K.metal, X.WHITE, 0.45)); c.lineWidth = 1.3 * lw; c.stroke();
  c.strokeStyle = X.css(X.mix(K.metal, X.WHITE, 0.3), 0.8); c.lineWidth = lw; pfSegs(c, [m + hl * 0.42, -hw * 0.9, m + hl * 0.42, hw * 0.9, m - hl * 0.38, -hw, m - hl * 0.38, hw]);
  // the glint slides along the glass as the ship turns under the sun, and across it as she banks
  const gx = m + cl(L[0] * 1.2, -0.75, 0.75) * hl * 0.7, gy = cl(L[1] * 0.7 + sr * 0.8, -0.7, 0.7) * hw;
  c.beginPath(); c.ellipse(gx, gy, hl * 0.2, hw * 0.14, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill();
  c.beginPath(); c.ellipse(gx - hl * 0.34, gy, hl * 0.07, hw * 0.1, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fill();
}
function pfScorch(c, dmg, cr) { // a hurt hull: soot blots and a few torn seams over the paint (the colour under them stays the ship's own), more at each step
  if (!(dmg > 0)) return; const Q = PAINTFIGHTERS.scorch, n = Math.min(Q.length, dmg * 3);
  c.save(); c.globalCompositeOperation = 'source-atop';   // (only on the hull that is painted: no soot hangs in space beside her)
  for (let i = 0; i < n; i++) { const q = Q[i], y = q[1] * cr, g = c.createRadialGradient(q[0], y, 0, q[0], y, q[2]); g.addColorStop(0, 'rgba(6,5,8,0.9)'); g.addColorStop(0.5, 'rgba(8,6,8,0.62)'); g.addColorStop(1, 'rgba(8,6,8,0)'); c.fillStyle = g; c.fillRect(q[0] - q[2], y - q[2], q[2] * 2, q[2] * 2);
    c.strokeStyle = 'rgba(4,3,6,0.8)'; c.lineWidth = 0.014; c.beginPath(); c.moveTo(q[0] - q[2] * 0.9, y - q[2] * 0.3); c.lineTo(q[0] - q[2] * 0.2, y + q[2] * 0.15); c.lineTo(q[0] + q[2] * 0.1, y - q[2] * 0.25); c.lineTo(q[0] + q[2] * 0.95, y + q[2] * 0.3); c.stroke();
    c.fillStyle = 'rgba(255,150,60,' + (0.16 + 0.1 * dmg) + ')'; c.beginPath(); c.ellipse(q[0] + q[2] * 0.15, y, q[2] * 0.16, q[2] * 0.1, i, 0, Math.PI * 2); c.fill(); }
  c.restore();
}
function pfEngines(c, K, L, roll, lw, x0, w, y0, h, o) { // two engine blocks, a step above the wing: metal, a band of the squadron colour, a dark nozzle with its heat
  const X = PAINTSHIPS, F = PAINTFIGHTERS;
  for (let s = 1; s >= -1; s -= 2) { c.save(); c.scale(1, s); const kN = X.lamb(L, roll + s * 0.3, 0);
    c.save(); c.translate(-L[0] * 0.03, -L[1] * s * 0.03); pfRR(c, x0, y0, w, h, 0.05); c.fillStyle = F.shade; c.fill(); c.restore();
    pfRR(c, x0, y0, w, h, 0.05); const g = c.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, o.tone(K.metal, kN + 0.12)); g.addColorStop(1, o.tone(K.metal, kN - 0.14)); c.fillStyle = g; c.fill(); c.strokeStyle = F.edge; c.lineWidth = lw; c.stroke();
    c.fillStyle = o.tone(K.main, kN); c.fillRect(x0 + w * 0.52, y0 + 0.005, w * 0.18, h - 0.01); c.fillStyle = o.tone(K.trim, kN); c.fillRect(x0 + w * 0.73, y0 + 0.005, w * 0.04, h - 0.01);
    c.fillStyle = '#12151c'; c.fillRect(x0 - 0.07, y0 + 0.015, 0.09, h - 0.03); c.fillStyle = X.css(X.mix(K.glow, X.WHITE, 0.4), 0.35 + 0.45 * F.thr); c.fillRect(x0 - 0.07, y0 + 0.04, 0.035, h - 0.08);
    c.strokeStyle = F.seam; pfSegs(c, [x0 + w * 0.26, y0 + 0.005, x0 + w * 0.26, y0 + h - 0.005, x0 + w * 0.89, y0 + 0.025, x0 + w * 0.89, y0 + h - 0.025]);
    c.restore(); }
}
function pfFighter(c, o) {
  const X = PAINTSHIPS, F = PAINTFIGHTERS, K = pfPaintOf(o.pilot), who = K.who, L = [o.light[0] * 0.78, o.light[1] * 0.78, 0.62], lw = o.px, roll = o.roll || 0, sr = Math.sin(roll), cr = Math.max(0.4, Math.cos(roll)), kW = X.lamb(L, roll, 0), cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  let s, g;
  c.translate(0.03, 0);   // (the shapes run from the nose at +1 to the nozzles at -1.06: the hull is put on the middle)
  c.save(); c.scale(1, cr);
  for (s = 1; s >= -1; s -= 2) { c.save(); c.scale(1, s);
    // the wing: one big plate in the squadron colour (no wing-tip gun: the owner asked for A without the lines coming from the wings)
    pfPath(c, F.wing); g = c.createLinearGradient(0.1, 0.2, -0.75, 0.42); g.addColorStop(0, o.tone(K.main, kW + 0.12)); g.addColorStop(1, o.tone(K.main, kW - 0.1)); c.fillStyle = g; c.fill();
    c.save(); c.clip();
    if (who === 'noor') { c.fillStyle = o.tone(K.trim, kW); c.fillRect(-1.1, 0.4, 1.4, 0.2); c.fillStyle = o.tone(K.dark, kW); c.fillRect(-1.1, 0.375, 1.4, 0.022); }
    else if (who === 'grey') { c.fillStyle = o.tone(K.dark, kW + 0.05); c.fillRect(-1.1, 0.43, 1.4, 0.03); }
    else { c.fillStyle = o.tone(K.trim, kW + 0.1); c.fillRect(-1.1, 0.395, 1.4, 0.05); c.fillRect(-1.1, 0.465, 1.4, 0.018); }
    pfPath(c, F.flap); c.fillStyle = o.tone(K.dark, kW); c.fill();
    c.strokeStyle = F.seam; c.lineWidth = lw; pfSegs(c, [0.12, 0.25, -0.95, 0.3, -0.2, 0.13, -0.42, 0.56, -0.6, 0.12, -0.66, 0.56, -0.74, 0.5, -0.82, 0.23]);
    c.strokeStyle = F.bev; pfSegs(c, [0.12, 0.25 + lw, -0.95, 0.3 + lw, -0.2 + lw, 0.13, -0.42 + lw, 0.56]);
    const shA = cl(-s * L[1] * 1.5 + s * sr * 0.7, 0, 1); if (shA > 0.02) { c.fillStyle = 'rgba(0,2,8,' + (0.38 * shA) + ')'; pfPath(c, [0.36, 0.12, -0.97, 0.12, -0.97, 0.13 + 0.12 * shA, 0.2, 0.13 + 0.12 * shA]); c.fill(); } // the hull's shadow across the wing root
    c.strokeStyle = X.css(who === 'noor' || who === 'grey' ? K.dark : K.trim, 0.95); c.lineWidth = 1.5 * lw;
    if (s === 1) pfDigit(c, K.num, -0.66, 0.27, 0.11); else { c.beginPath(); c.arc(-0.6, 0.325, 0.05, 0, Math.PI * 2); c.stroke(); }
    c.restore();
    c.strokeStyle = 'rgba(232,238,248,0.55)'; c.lineWidth = 1.2 * lw; c.setLineDash([0.07, 0.035, 0.14, 0.025, 0.03, 0.05]); pfSegs(c, [0.33, 0.14, -0.35, 0.535]); c.setLineDash([]); // paint worn off the leading edge
    pfPath(c, F.wing); c.strokeStyle = F.edge; c.lineWidth = lw; c.stroke();
    c.restore(); }
  c.restore();
  // the engines, a step above the wing
  c.save(); c.translate(0, 0.05 * sr); c.scale(1, cr); pfEngines(c, K, L, roll, lw, -1.0, 0.62, 0.045, 0.15, o); c.restore();
  // the hull: two long plates that meet at the spine, each lit by its own tilt
  c.save(); c.translate(0, 0.09 * sr); c.scale(1, cr);
  for (s = 1; s >= -1; s -= 2) { const kF = X.lamb(L, roll + s * 0.52, 0), kNo = X.lamb(L, roll + s * 0.5, 0.35); c.save(); c.scale(1, s);
    pfPath(c, F.fus); c.fillStyle = o.tone(K.lite, kF); c.fill(); c.save(); c.clip();
    c.fillStyle = o.tone(who === 'hale' ? K.main : K.dark, kNo); c.fillRect(0.66, 0, 0.4, 0.2);
    c.fillStyle = o.tone(K.dark, kF); c.fillRect(-0.8, 0, 0.36, 0.2); c.fillStyle = '#0c0f16'; c.fillRect(-0.3, 0.062, 0.17, 0.022); c.fillRect(-0.3, 0.098, 0.17, 0.018);
    c.strokeStyle = F.seam; c.lineWidth = lw; pfSegs(c, [0.66, 0, 0.66, 0.2, 0.07, 0, 0.07, 0.2, -0.44, 0, -0.44, 0.2, 0.86, 0.02, 0.86, 0.06]);
    c.strokeStyle = F.bev; pfSegs(c, [0.66 - lw, 0, 0.66 - lw, 0.2, 0.07 - lw, 0, 0.07 - lw, 0.2]);
    c.restore(); pfPath(c, F.fus); c.strokeStyle = F.edge; c.lineWidth = lw; c.stroke(); c.restore(); }
  if (who === 'hale') { c.fillStyle = X.css(K.trim); c.fillRect(-0.76, -0.024, 0.86, 0.048); }
  else if (who === 'pim') { c.fillStyle = X.css(K.trim); c.fillRect(-0.76, -0.026, 0.86, 0.052); c.fillRect(0.64, -0.018, 0.3, 0.036); }
  c.strokeStyle = 'rgba(3,7,18,0.4)'; c.lineWidth = lw; pfSegs(c, [0.98, 0, -0.78, 0]);
  c.restore();
  c.save(); c.translate(0, 0.17 * sr); c.scale(1, cr); pfCanopy(c, K, L, sr, lw, 0.63, 0.13, 0.085); c.restore();
  pfScorch(c, o.dmg, cr);
}
function pfHaleShip(c, o) { // his longer ship: the same blue, the same gold spine, the same glass; a shoulder plate forward, the wing well aft, a long plated hull
  const X = PAINTSHIPS, F = PAINTFIGHTERS, K = pfPaintOf('hale'), L = [o.light[0] * 0.78, o.light[1] * 0.78, 0.62], lw = o.px, roll = o.roll || 0, sr = Math.sin(roll), cr = Math.max(0.4, Math.cos(roll)), kW = X.lamb(L, roll, 0), cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  let s, g;
  c.translate(0.03, 0);
  c.save(); c.scale(1, cr);
  for (s = 1; s >= -1; s -= 2) { c.save(); c.scale(1, s);
    pfPath(c, F.hWing); g = c.createLinearGradient(-0.05, 0.18, -0.7, 0.45); g.addColorStop(0, o.tone(K.main, kW + 0.12)); g.addColorStop(1, o.tone(K.main, kW - 0.1)); c.fillStyle = g; c.fill();
    c.save(); c.clip();
    c.fillStyle = o.tone(K.trim, kW + 0.1); c.fillRect(-1.1, 0.4, 1.4, 0.045); c.fillRect(-1.1, 0.465, 1.4, 0.016);
    pfPath(c, F.hFlap); c.fillStyle = o.tone(K.dark, kW); c.fill();
    c.strokeStyle = F.seam; c.lineWidth = lw; pfSegs(c, [-0.06, 0.26, -0.8, 0.3, -0.3, 0.14, -0.42, 0.56, -0.5, 0.52, -0.66, 0.3]);
    c.strokeStyle = F.bev; pfSegs(c, [-0.06, 0.26 + lw, -0.8, 0.3 + lw, -0.3 + lw, 0.14, -0.42 + lw, 0.56]);
    const shA = cl(-s * L[1] * 1.5 + s * sr * 0.7, 0, 1); if (shA > 0.02) { c.fillStyle = 'rgba(0,2,8,' + (0.38 * shA) + ')'; pfPath(c, [0.0, 0.14, -0.8, 0.14, -0.8, 0.15 + 0.12 * shA, -0.1, 0.15 + 0.12 * shA]); c.fill(); }
    c.strokeStyle = X.css(K.trim, 0.95); c.lineWidth = 1.5 * lw;
    if (s === 1) pfDigit(c, 1, -0.56, 0.27, 0.11); else { c.beginPath(); c.arc(-0.5, 0.325, 0.05, 0, Math.PI * 2); c.stroke(); }
    c.restore();
    c.strokeStyle = 'rgba(232,238,248,0.55)'; c.lineWidth = 1.2 * lw; c.setLineDash([0.07, 0.035, 0.14, 0.025, 0.03, 0.05]); pfSegs(c, [-0.02, 0.16, -0.2, 0.495]); c.setLineDash([]);
    pfPath(c, F.hWing); c.strokeStyle = F.edge; c.lineWidth = lw; c.stroke();
    // the shoulder plate: a darker blue, with a gold tip
    pfPath(c, F.hShoulder); c.fillStyle = o.tone(K.dark, kW + 0.08); c.fill(); c.save(); c.clip(); c.fillStyle = o.tone(K.trim, kW + 0.1); c.fillRect(0.1, 0.235, 0.34, 0.05); c.strokeStyle = F.seam; c.lineWidth = lw; pfSegs(c, [0.3, 0.1, 0.24, 0.27]); c.restore();
    pfPath(c, F.hShoulder); c.strokeStyle = F.edge; c.lineWidth = lw; c.stroke();
    c.restore(); }
  c.restore();
  c.save(); c.translate(0, 0.05 * sr); c.scale(1, cr); pfEngines(c, K, L, roll, lw, -0.98, 0.56, 0.05, 0.16, o); c.restore();
  c.save(); c.translate(0, 0.09 * sr); c.scale(1, cr);
  for (s = 1; s >= -1; s -= 2) { const kF = X.lamb(L, roll + s * 0.52, 0), kNo = X.lamb(L, roll + s * 0.5, 0.35); c.save(); c.scale(1, s);
    pfPath(c, F.hFus); c.fillStyle = o.tone(K.lite, kF); c.fill(); c.save(); c.clip();
    c.fillStyle = o.tone(K.main, kNo); c.fillRect(0.7, 0, 0.4, 0.2);
    c.fillStyle = o.tone(K.main, kF); c.fillRect(-0.2, 0, 0.2, 0.2);
    c.fillStyle = o.tone(K.dark, kF); c.fillRect(-0.92, 0, 0.4, 0.2); c.fillStyle = '#0c0f16'; c.fillRect(-0.44, 0.07, 0.17, 0.022); c.fillRect(-0.44, 0.106, 0.17, 0.018);
    c.strokeStyle = F.seam; c.lineWidth = lw; pfSegs(c, [0.7, 0, 0.7, 0.2, 0.0, 0, 0.0, 0.2, -0.2, 0, -0.2, 0.2, -0.52, 0, -0.52, 0.2, 0.88, 0.02, 0.88, 0.055]);
    c.strokeStyle = F.bev; pfSegs(c, [0.7 - lw, 0, 0.7 - lw, 0.2, 0.0 - lw, 0, 0.0 - lw, 0.2]);
    c.restore(); pfPath(c, F.hFus); c.strokeStyle = F.edge; c.lineWidth = lw; c.stroke(); c.restore(); }
  c.fillStyle = X.css(K.trim); c.fillRect(-0.86, -0.024, 0.86, 0.048); c.fillRect(0.72, -0.014, 0.2, 0.028);
  c.strokeStyle = 'rgba(3,7,18,0.4)'; c.lineWidth = lw; pfSegs(c, [0.98, 0, -0.88, 0]);
  c.restore();
  c.save(); c.translate(0, 0.17 * sr); c.scale(1, cr); pfCanopy(c, K, L, sr, lw, 0.66, 0.06, 0.082); c.restore();
  pfScorch(c, o.dmg, cr);
}
PAINTSHIPS.add('fighter', { len: 2.06, anim: 0, eng: PAINTFIGHTERS.eng, glow: p => PAINTFIGHTERS.paint[PAINTFIGHTERS.paint[p] ? p : 'grey'].glow, draw: pfFighter });
PAINTSHIPS.add('haleship', { len: 2.06, anim: 0, eng: PAINTFIGHTERS.hEng, glow: () => PAINTFIGHTERS.paint.hale.glow, draw: pfHaleShip });
