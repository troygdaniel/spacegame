// ---------- THE PAINTED OUTPOST: a station in the ships' plate language (Troy's look mocks 9 and 24, 28 Dec 2026: the mining outpost at Ceres, the shipyard at the Moon) ----------
// The mock's paintStation: a hub, four arms with two modules each, solar wings on two of them that catch the sun now and then, gold caps, a ring that turns by itself, and a
// dock light at the end of each arm. One picture for both places (src/ceresplacedraw.js, src/homeskydraw.js); each has its own copy of the arms' canvas, because the light
// on the arms is the one sun's and so changes as the outpost turns: the arms are painted again when it has turned a 48th of a circle (the ring and the hub are painted once).
// PICTURES ONLY. No filter, no blend mode but the lights' added glow.
//   outpostLit(a, rot)            PURE: how much of the sun an arm at angle a takes on an outpost turned by rot, 0.1 to 1
//   outpostSparkle(i, t)          PURE: the glint of the i-th arm's solar wings at t s, 0 to 1 (a short flash every nine seconds)
//   outpostLamp(i, t)             PURE: the i-th dock light at t s: 1 lit, OUTPOST.lamp.low between
//   outpostTurn(rot)              PURE: which of the painted turns that is
//   outpostArmsPaint(ctx, rot)    the arms, modules, wings and caps round (0, 0), drawn unturned and lit as if turned by rot (the Image is turned)
//   outpostRingPaint(ctx), outpostHubPaint(ctx)   the turning ring and the hub, round (0, 0)
//   outpostDraw(scene, O, name, x, y, s, rot, t, depth, a)   the whole outpost at a world point, s times the mock's size, strength a; O: the caller's own record (made with {})
//   outpostHide(O)                puts it away
const OUTPOST = {
  reach: 152,                                 // the picture's half side in its own units (the wings' corners are 150 from the middle)
  bake: 1.6, turns: 48,                       // px a unit the arms are painted at (times the size asked for), and how often round the circle
  metal: [118, 132, 152], dark: [70, 80, 96], pale: [200, 196, 186], gold: [242, 182, 50], cell: [28, 52, 96],
  ink: 'rgba(3,6,14,0.72)', seam: 'rgba(3,7,18,0.5)', grid: 'rgba(120,170,230,0.35)', spoke: 'rgba(3,7,18,0.6)',
  arm: { from: 18, to: 96, w: 5, mods: [38, 62], mod: [18, 11], cap: [90, 100, 8], wing: { x: 100, len: 44, y: [6, 40], lines: 5, step: 7.3, k: 0.7 } },
  ring: { r: 30, w: 9, out: 34.5, in: 25.5, spokes: 12, spin: 0.15, k: 0.8, px: 2 },
  hub: { r: 18, core: 7, lit: '#c9d2de', shade: '#3a4452', coreInk: '#0c1a2c', px: 2 },
  sparkle: { at: 122, r: 26, plus: 2, rate: 0.7, pow: 8, least: 0.05, color: [255, 240, 214] },
  lamp: { at: 96, r: 5, rate: 1.5, low: 0.25, colors: [[255, 196, 90], [90, 255, 140]] }
};
const outpostTone = (c, k) => { const m = 0.5 + 0.64 * (k < 0 ? 0 : k > 1.1 ? 1.1 : k); return 'rgb(' + (Math.min(255, c[0] * m) | 0) + ',' + (Math.min(255, c[1] * m) | 0) + ',' + (Math.min(255, c[2] * m) | 0) + ')'; };
function outpostSun() { return typeof CINE_LOOK === 'object' && CINE_LOOK && CINE_LOOK.sun ? CINE_LOOK.sun : [-0.75, -0.66]; }
function outpostLit(a, rot) { const L = outpostSun(); return 0.55 + 0.45 * Math.cos(a + rot - Math.atan2(L[1], L[0])); }   // (an arm that points at the sun is the lightest)
function outpostSparkle(i, t) { const K = OUTPOST.sparkle, g = Math.pow(Math.max(0, Math.sin(t * K.rate + i)), K.pow); return g > K.least ? g : 0; }
function outpostLamp(i, t) { const K = OUTPOST.lamp; return Math.floor(t * K.rate + i * 0.5) % 2 ? 1 : K.low; }
function outpostTurn(rot) { const n = OUTPOST.turns, T = Math.PI * 2; return ((Math.round((((+rot || 0) % T) + T) % T / T * n) % n) + n) % n; }
function outpostPlate(ctx, x0, y0, x1, y1, col, k) { ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.fillStyle = outpostTone(col, k); ctx.fill(); ctx.strokeStyle = OUTPOST.ink; ctx.lineWidth = 1; ctx.stroke(); }
function outpostArmsPaint(ctx, rot) {
  const K = OUTPOST, A = K.arm, W = A.wing;
  ctx.save(); ctx.lineJoin = 'round';
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, k = outpostLit(a, rot); ctx.save(); ctx.rotate(a);
    outpostPlate(ctx, A.from, -A.w, A.to, A.w, K.dark, k);
    for (let j = 0; j < A.mods.length; j++) { const m = A.mods[j]; outpostPlate(ctx, m, -A.mod[1], m + A.mod[0], A.mod[1], i % 2 ? K.metal : K.pale, k + 0.1); ctx.strokeStyle = K.seam; ctx.beginPath(); ctx.moveTo(m + A.mod[0] / 2, -A.mod[1]); ctx.lineTo(m + A.mod[0] / 2, A.mod[1]); ctx.stroke(); }
    if (i % 2 === 0) for (let sg = -1; sg <= 1; sg += 2) { // the solar wings, one each side of the arm's end
      outpostPlate(ctx, W.x, Math.min(sg * W.y[0], sg * W.y[1]), W.x + W.len, Math.max(sg * W.y[0], sg * W.y[1]), K.cell, W.k);
      ctx.strokeStyle = K.grid; ctx.lineWidth = 0.6; for (let j = 1; j <= W.lines; j++) { ctx.beginPath(); ctx.moveTo(W.x + j * W.step, sg * W.y[0]); ctx.lineTo(W.x + j * W.step, sg * W.y[1]); ctx.stroke(); } }
    outpostPlate(ctx, A.cap[0], -A.cap[2], A.cap[1], A.cap[2], K.gold, k);
    ctx.restore();
  }
  ctx.restore();
}
function outpostRingPaint(ctx) {
  const K = OUTPOST, R = K.ring, T = Math.PI * 2;
  ctx.save(); ctx.lineWidth = R.w; ctx.strokeStyle = 'rgb(' + ((K.metal[0] * R.k) | 0) + ',' + ((K.metal[1] * R.k) | 0) + ',' + ((K.metal[2] * R.k) | 0) + ')'; ctx.beginPath(); ctx.arc(0, 0, R.r, 0, T); ctx.stroke();
  ctx.lineWidth = 1; ctx.strokeStyle = K.ink; ctx.beginPath(); ctx.arc(0, 0, R.out, 0, T); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, R.in, 0, T); ctx.stroke();
  ctx.strokeStyle = K.spoke; for (let j = 0; j < R.spokes; j++) { const a = j / R.spokes * T; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R.in, Math.sin(a) * R.in); ctx.lineTo(Math.cos(a) * R.out, Math.sin(a) * R.out); ctx.stroke(); }
  ctx.restore();
}
function outpostHubPaint(ctx) { // lit from the one sun (it is round: it is never turned)
  const K = OUTPOST, H = K.hub, L = outpostSun(), T = Math.PI * 2, g = ctx.createLinearGradient(L[0] * H.r, L[1] * H.r, -L[0] * H.r, -L[1] * H.r);
  g.addColorStop(0, H.lit); g.addColorStop(1, H.shade); ctx.save(); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, H.r, 0, T); ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = K.ink; ctx.stroke();
  ctx.fillStyle = H.coreInk; ctx.beginPath(); ctx.arc(0, 0, H.core, 0, T); ctx.fill(); ctx.restore();
}
function outpostOnce(scene, key, half, px, paint) { // a picture painted once for the page: `half` units round the middle, px px a unit
  if (scene.textures.exists(key)) return key;
  const N = Math.ceil(half * px) * 2, c = cineBgCanvas(N, N); if (!c) return '';
  const x = c.getContext('2d'); x.save(); x.translate(N / 2, N / 2); x.scale(px, px); paint(x); x.restore(); scene.textures.addCanvas(key, c); return key;
}
function outpostHide(O) { if (!O || !O.shown) return; O.shown = false; [O.armsIm, O.ringIm, O.hubIm].forEach(im => { if (im && im.visible) im.setVisible(false); }); if (O.gl) for (let i = 0; i < O.gl.length; i++) if (O.gl[i] && O.gl[i].visible) O.gl[i].setVisible(false); }
function outpostDraw(scene, O, name, x, y, s, rot, t, depth, a) {
  const K = OUTPOST, T = Math.PI * 2; if (!(a > 0.004) || !(s > 0)) { outpostHide(O); return false; }
  if (!O.arms) { // the arms' own canvas for this outpost
    const px = K.bake * s, N = Math.ceil(K.reach * px) * 2, key = 'outpost-arms-' + name, ct = scene.textures.exists(key) ? scene.textures.get(key) : scene.textures.createCanvas(key, N, N), ctx = ct && typeof ct.getContext === 'function' ? ct.getContext() : null;
    if (!ctx) return false;
    O.arms = { key, ct, ctx, N, px, turn: -1 }; O.gl = []; O.painted = 0;
    O.ringKey = outpostOnce(scene, 'outpost-ring', K.ring.out + 2, K.ring.px, outpostRingPaint); O.hubKey = outpostOnce(scene, 'outpost-hub', K.hub.r + 2, K.hub.px, outpostHubPaint);
  }
  const A = O.arms, turn = outpostTurn(rot);
  if (A.turn !== turn) { A.turn = turn; const c = A.ctx; c.save(); if (typeof c.setTransform === 'function') c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, A.N, A.N); c.translate(A.N / 2, A.N / 2); c.scale(A.px, A.px); outpostArmsPaint(c, turn / K.turns * T); c.restore(); if (typeof A.ct.refresh === 'function') A.ct.refresh(); O.painted++; }
  if (!O.armsIm) { O.armsIm = scene.add.image(x, y, A.key).setDepth(depth); O.ringIm = O.ringKey ? scene.add.image(x, y, O.ringKey).setDepth(depth + 0.01) : null; O.hubIm = O.hubKey ? scene.add.image(x, y, O.hubKey).setDepth(depth + 0.02) : null; if (O.tint !== undefined) [O.armsIm, O.ringIm, O.hubIm].forEach(q => { if (q && typeof q.setTint === 'function') q.setTint(O.tint); }); /* (O.tint: a caller's own dimming, so the outpost reads as scenery behind the ships) */ }
  O.shown = true;
  const im = O.armsIm; im.x = x; im.y = y; im.rotation = rot; im.setScale(s / A.px); im.alpha = a; if (!im.visible) im.setVisible(true);
  if (O.ringIm) { const r = O.ringIm; r.x = x; r.y = y; r.rotation = rot + t * K.ring.spin; r.setScale(s / K.ring.px); r.alpha = a; if (!r.visible) r.setVisible(true); }
  if (O.hubIm) { const h = O.hubIm; h.x = x; h.y = y; h.setScale(s / K.hub.px); h.alpha = a; if (!h.visible) h.setVisible(true); }
  // the lights: a dock light at the end of each arm, and the wings' glints
  let n = 0; const Lm = K.lamp, Sp = K.sparkle;
  for (let i = 0; i < 4; i++) { const an = rot + i * Math.PI / 2, g = placeKitIm(O.gl, n++, scene, placeKitGlow(scene, Lm.colors[i % 2], true), depth + 0.03, false, true);
    g.x = x + Math.cos(an) * Lm.at * s; g.y = y + Math.sin(an) * Lm.at * s; g.setDisplaySize(Lm.r * 2, Lm.r * 2); g.alpha = outpostLamp(i, t) * a; }
  for (let i = 0; i < 4; i += 2) { const gl = outpostSparkle(i, t); if (!(gl > 0)) continue; const an = rot + i * Math.PI / 2, r = Sp.r * gl * s + Sp.plus, g = placeKitIm(O.gl, n++, scene, placeKitGlow(scene, Sp.color, true), depth + 0.03, false, true);
    g.x = x + Math.cos(an) * Sp.at * s; g.y = y + Math.sin(an) * Sp.at * s; g.setDisplaySize(r * 2, r * 2); g.alpha = Math.min(1, gl) * a; }
  placeKitHide(O.gl, n);
  return true;
}
