// ---------- THE DAMAGE LOOKS' DRAWING KIT: one small atlas and pools of plain Images (Troy, 28 Dec 2026: the look mocks 2, 15, 16 and 22) ----------
// Four looks draw a ship's hurt on the ship itself: src/readhits.js (hits you can read), src/wearhull.js (his fighter wears the damage), src/tphurt.js (the transport shows its hurt) and
// src/paintwreck.js (wreckage in the ship's own paint). Each is a feature of its own with its own switch; this file has NO switch and draws nothing by itself: it is what they draw with.
// HOW: one atlas ('hurtkit-atlas', made once for the page: a soft round light, a scorch mark, one cell of the shield's honeycomb, a chip of paint, and a white-cored light a colour as first asked)
// and pools of Images that are made as they are first needed and used again every frame (a look opens its pool, puts what it draws, and closes it: what was not put this frame is hidden).
// Only three ways of drawing: the plain blend (a scorch, smoke, a chip), ADD (a light) and what the atlas was painted with. No filter, nothing made per frame.
// THE PICTURE ONLY: nothing here reads or writes the sim.
//   hurtKitAtlas(s)                      the atlas, or null where no canvas can be made (a test's stand-in scene: the looks then draw nothing)
//   hurtKitHard(rgb)                     the frame of a white-cored light in that colour
//   hurtKitPool(s, name, cap)            a pool of at most `cap` Images on this scene (the last battle's pool of that name is destroyed)
//   hurtKitPut(P, frame, tint, x, y, rx, ry, a, rot, add, depth)   one Image this frame: its half sizes in world px, its strength, its turn, ADD or plain, its depth
//   hurtKitEnd(P) / hurtKitHide(P)       the end of a frame (the rest is hidden) / nothing of the pool is shown
//   hurtKitInt(rgb), hurtKitHash(n)      a colour as a number; the mocks' own repeatable 0..1 (no random number of the game or the page)
//   hurtKitLen(s, u), hurtKitSp(s, u)    a ship's drawn hull length in world px; its picture when it is on the screen (else null)
//   hurtKitArc(g, x, y, R, a0, a1)       an arc on a Graphics (in straight pieces where it has no arc)
//   hurtKitSpark(seed, i, a, speed, spread, age, out)   PURE: the i-th spark of a burst thrown toward a, at an age in s: { x, y (from where it began), tx, ty (its tail's end), f (strength) } in the mock's px, or null when it is over
//   hurtKitFlame(scene, u)               the share of a ship's flame that is left this frame (HURTKIT.flames: the looks that dim one)
//   hurtKitSwitch(M, id)                 is the feature `id` on: asked again only when a flag or the address changed (M: the look's own memo)
const HURTKIT = {
  tex: 'hurtkit-atlas', cell: 96, cols: 8, cells: 32,    // the atlas: 32 cells of 96 px
  scorch: [[0, 8, 5, 4, 0.85], [0.55, 26, 16, 10, 0.55], [1, 26, 16, 10, 0]], // the mock's scorch: nearly black at its middle, brown and half clear at 55 percent, clear at its edge
  hex: { r: 44, fill: [127, 224, 234, 0.35], line: [220, 252, 255, 0.8], w: 6.8 }, // one cell of the honeycomb: its radius in the atlas's cell, its teal fill, its pale edge (the mock's 1 px on a 6.5 px cell)
  chip: 51,                                             // a chip of paint: 96 wide and this high in its cell (the mock's 6 by 3.2)
  spark: { life: [0.25, 0.4], drag: 3, w: 1.6, len: [4, 0.03], color: [255, 210, 140], kv: [0.4, 1] }, // a spark: its life (0.25 s and up to 0.4 more), its drag, its line's width, its tail (px, and px for each px/s), its speed's share (0.4 to 1.4 of the burst's)
  flames: [],                                           // the looks that change a ship's flame: each a function (scene, u) that gives the share of it that is left (1: all of it)
  depth: { light: 7.61, over: 0.02, under: -0.2 },      // the lights (over the feel pieces' marks); a mark on a ship is this much over its picture, its smoke this much under
  ct: null, ctx: null, next: 0, F: { soft: null, scorch: null, hex: null, chip: null, hard: {} }
};
const hurtKitInt = c => ((c[0] & 255) << 16) | ((c[1] & 255) << 8) | (c[2] & 255);
const hurtKitCss = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
const hurtKitHash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function hurtKitCell(draw) { // the next free cell, drawn once: its frame's name ('h0', the soft light, when the atlas is full)
  const D = HURTKIT; if (!D.ct || D.next >= D.cells) return 'h0';
  const i = D.next++, c = D.ctx; c.save(); c.setTransform(1, 0, 0, 1, (i % D.cols) * D.cell, Math.floor(i / D.cols) * D.cell); c.clearRect(0, 0, D.cell, D.cell); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; draw(c); c.restore();
  if (typeof D.ct.refresh === 'function') D.ct.refresh();
  return 'h' + i;
}
function hurtKitAtlas(s) {
  const T = s && s.textures, D = HURTKIT; if (!T || typeof T.exists !== 'function' || typeof T.createCanvas !== 'function') return null;
  if (D.ct && T.exists(D.tex)) return D.ct;
  if (T.exists(D.tex) && typeof T.remove === 'function') T.remove(D.tex);
  const rows = Math.ceil(D.cells / D.cols), ct = T.createCanvas(D.tex, D.cols * D.cell, rows * D.cell), x = ct && typeof ct.getContext === 'function' ? ct.getContext() : null;
  if (!x || typeof x.createRadialGradient !== 'function' || typeof ct.add !== 'function') return null;
  for (let i = 0; i < D.cells; i++) ct.add('h' + i, 0, (i % D.cols) * D.cell, Math.floor(i / D.cols) * D.cell, D.cell, D.cell);
  D.ct = ct; D.ctx = x; D.next = 0; D.F = { soft: null, scorch: null, hex: null, chip: null, hard: {} };
  const W = [255, 255, 255];
  D.F.soft = hurtKitCell(c => { const g = c.createRadialGradient(48, 48, 0, 48, 48, 48); g.addColorStop(0, hurtKitCss(W, 0.85)); g.addColorStop(0.25, hurtKitCss(W, 0.5)); g.addColorStop(0.55, hurtKitCss(W, 0.17)); g.addColorStop(0.8, hurtKitCss(W, 0.04)); g.addColorStop(1, hurtKitCss(W, 0)); c.fillStyle = g; c.fillRect(0, 0, 96, 96); });
  D.F.scorch = hurtKitCell(c => { const g = c.createRadialGradient(48, 48, 0, 48, 48, 48); D.scorch.forEach(q => g.addColorStop(q[0], hurtKitCss(q.slice(1, 4), q[4]))); c.fillStyle = g; c.beginPath(); c.arc(48, 48, 48, 0, Math.PI * 2); c.fill(); });
  D.F.hex = hurtKitCell(c => { const H = D.hex; c.beginPath(); for (let e = 0; e < 6; e++) { const an = e / 6 * Math.PI * 2 + Math.PI / 6, px = 48 + Math.cos(an) * H.r, py = 48 + Math.sin(an) * H.r; if (e) c.lineTo(px, py); else c.moveTo(px, py); } c.closePath(); c.fillStyle = hurtKitCss(H.fill, H.fill[3]); c.fill(); c.strokeStyle = hurtKitCss(H.line, H.line[3]); c.lineWidth = H.w; c.stroke(); });
  D.F.chip = hurtKitCell(c => { c.fillStyle = '#ffffff'; c.fillRect(0, (96 - D.chip) / 2, 96, D.chip); });
  return ct;
}
function hurtKitHard(col) { // a light with a white core (the sampler's hard light), in a colour: one cell a colour, made when first asked
  const H = HURTKIT.F.hard, k = hurtKitInt(col), f = H[k]; if (f) return f;
  const m = [col[0] + (255 - col[0]) * 0.6, col[1] + (255 - col[1]) * 0.6, col[2] + (255 - col[2]) * 0.6];
  return (H[k] = hurtKitCell(c => { const g = c.createRadialGradient(48, 48, 0, 48, 48, 48); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.1, hurtKitCss(m, 0.95)); g.addColorStop(0.28, hurtKitCss(col, 0.55)); g.addColorStop(0.55, hurtKitCss(col, 0.16)); g.addColorStop(0.8, hurtKitCss(col, 0.04)); g.addColorStop(1, hurtKitCss(col, 0)); c.fillStyle = g; c.fillRect(0, 0, 96, 96); }));
}
function hurtKitPool(s, name, cap) {
  if (!s) return null;
  const all = s._hurtKit || (s._hurtKit = {}), old = all[name];
  if (old) old.ims.forEach(im => { try { if (im && im.active !== false && im.scene && typeof im.destroy === 'function') im.destroy(); } catch (e) { /* it went with its scene */ } });
  const P = all[name] = { s, ims: [], n: 0, last: 0, cap: cap | 0, over: 0, shown: 0, live: false };
  P.live = !!hurtKitAtlas(s) && !!s.add && typeof s.add.image === 'function';
  return P;
}
function hurtKitPut(P, fr, tint, x, y, rx, ry, a, rot, add, depth) {
  if (!P || !P.live || !fr || !(a > 0.004) || !(rx > 0) || !(ry > 0) || !isFinite(x) || !isFinite(y)) return null;
  let im = P.ims[P.n];
  if (!im) { if (P.n >= P.cap) { P.over++; return null; } im = P.s.add.image(0, 0, HURTKIT.tex, fr); if (!im) return null; im._f = fr; im._t = 0xffffff; im._b = false; im._d = null; P.ims.push(im); }
  P.n++;
  if (im._f !== fr) { im.setFrame(fr); im._f = fr; }
  if (im._t !== tint) { im.setTint(tint); im._t = tint; }
  if (im._b !== !!add) { im.setBlendMode(add ? 'ADD' : 'NORMAL'); im._b = !!add; }
  if (im._d !== depth) { im.setDepth(depth); im._d = depth; }
  im.x = x; im.y = y; im.scaleX = rx / 48; im.scaleY = ry / 48; im.rotation = rot || 0; im.alpha = a > 1 ? 1 : a; im.visible = true;
  return im;
}
function hurtKitEnd(P) { if (!P) return; for (let i = P.n; i < P.last; i++) P.ims[i].visible = false; P.last = P.n; P.shown = P.n; P.n = 0; }
function hurtKitHide(P) { if (!P) return; P.n = 0; if (P.last || P.shown) hurtKitEnd(P); }
function hurtKitLen(s, u) {
  const sp = s && s.sp && u ? s.sp[u.id] : null;
  if (typeof cineShipsLen === 'function') return cineShipsLen(u, sp);
  const t = typeof CAMP === 'object' && CAMP && CAMP.size ? CAMP.size[u.kind] : null, l = t && t.len > 0 ? t.len : typeof slookLen === 'function' ? slookLen(u.kind) : 26;
  return l * (sp && sp._k > 1 ? sp._k : 1);
}
function hurtKitSp(s, u) { const sp = s && s.sp && u ? s.sp[u.id] : null; return sp && sp.visible !== false && typeof sp.x === 'number' && typeof sp.y === 'number' ? sp : null; }
function hurtKitArc(g, x, y, R, a0, a1) {
  if (typeof g.beginPath === 'function' && typeof g.arc === 'function' && typeof g.strokePath === 'function') { g.beginPath(); g.arc(x, y, R, a0, a1, false); g.strokePath(); return; }
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.26)); for (let k = 0; k < n; k++) { const b0 = a0 + (a1 - a0) * k / n, b1 = a0 + (a1 - a0) * (k + 1) / n; g.lineBetween(x + Math.cos(b0) * R, y + Math.sin(b0) * R, x + Math.cos(b1) * R, y + Math.sin(b1) * R); }
}
function hurtKitSpark(seed, i, a, speed, spread, age, out) { // the mocks' burst: the i-th spark thrown toward a, at an age in s
  const S = HURTKIT.spark, H = hurtKitHash; if (!(age >= 0)) return null;
  const life = S.life[0] + S.life[1] * H(seed + i * 3.3); if (age >= life) return null;
  const b = a + (H(seed + i * 1.7) - 0.5) * spread, v = speed * (S.kv[0] + S.kv[1] * H(seed + i * 2.9)), e = Math.exp(-S.drag * age), d = v * (1 - e) / S.drag, tl = S.len[0] + v * e * S.len[1], o = out || {};
  o.x = Math.cos(b) * d; o.y = Math.sin(b) * d; o.tx = o.x - Math.cos(b) * tl; o.ty = o.y - Math.sin(b) * tl; o.f = 1 - age / life;
  return o;
}
function hurtKitFlame(scene, u) { // from src/cineships.js, for each ship's flame: the least share any look leaves of it (1 with none, or with every look off)
  const L = HURTKIT.flames; let k = 1; for (let i = 0; i < L.length; i++) { const v = L[i](scene, u); if (v < k) k = v; } return k;
}
function hurtKitSwitch(M, id) {
  const F = typeof CAMP === 'object' && CAMP ? CAMP.flags : null, a = F ? F[id] : undefined, b = F ? F.cinema : undefined, q = typeof location === 'object' && location ? location.search : '';
  if (M.a === a && M.b === b && M.q === q) return M.on;
  M.a = a; M.b = b; M.q = q; return (M.on = typeof campFeatureOn === 'function' && campFeatureOn(id));
}
