// ---------- CINEMATIC SHIPS: every hull lit from one sun, with soft engine ribbons (Troy, 27 Dec 2026: look B of the sampler, "Cinematic Deep Space") ----------
// THE PICTURE ONLY. Nothing of the sim is written and none of its random numbers is read; the clock is the battle's (C.t), so a pause holds it still.
// Switch: campFeatureOn('cineships') (src/feat_cineships.js; ?cineships=0), under the master 'cinema'. Off: nothing here runs, and a sprite that wore a lit picture gets its own back.
//
// HOW A HULL IS LIT (cineShipsRelight): the game already has a picture for every ship (the flat-cut look of src/shiplookdraw.js, his own painted ships of src/look3dpaint.js, the pirates' solid
// ships of src/campnicefoes.js, the old pictures). Each keeps its silhouette, its paint and its side's colour, and is LIT on top, the sampler's way: a light-to-dark gradient across it from the
// sun (warm on the lit side, deep teal-black underneath), a bright rim on the edges that face the sun, a faint teal rim on the far edges, a warm second light and rim toward the nearest blast,
// and darkened panels as the hull is lost. It is done with canvas compositing on the picture's own alpha, so it follows ANY silhouette: no ship class can be missed.
//   - a picture that never changes (the flat look's, the old ones) is lit ONCE for each of CINESHIPS.steps headings and each damage step, into a small cached canvas texture
//     (key cine|<its key>|<step>|<damage>), and the ship's sprite wears that; the flat look's pictures also get panel lines and a canopy with a glint (they have none of their own);
//   - a picture that is painted afresh (his own ships each frame, a pirate when its attitude changes) is lit in its own canvas right after it is painted: cineShipsPaint, one hook line each.
// THE ENGINES (cineShipsFrame, once a frame after the sprites are placed): a soft ribbon behind every ship that moves, in its engine's colour, from a fixed ring of points a ship (no
// allocation a frame), with a flame and a bloom at the stern and a faint glow under the hull; small embers flicker on a hull that is hurt. The flat look's plain trail pictures and the thin
// wing trails are hidden while this is on (they are drawn again the frame it goes off).
// THE LIGHT: one sun for the whole picture. The backdrop's file (src/cinebg*.js) is to export it; until then the sampler's own numbers are here, behind cineShipsLight(), which takes the
// shared one when it exists.
//   cineShipsOn()                          is the look on (asked many times a frame: read again every CINESHIPS.memoMs)
//   cineShipsLight()                       { sun: [x, y] (unit, where the light comes FROM on the screen), warm, cool, blast: [r, g, b] }
//   cineShipsStep(rot), cineShipsStepRot(i)  PURE: the lighting step of a heading, and the heading in the middle of a step
//   cineShipsLocal(rot, sx, sy, out)       PURE: a direction on the screen in a ship's own frame (nose at +x)
//   cineShipsDamage(u)                     PURE: 0 (whole) to CINESHIPS.dmg.steps (nearly gone), from the hull the sim already keeps (hp of maxHp)
//   cineShipsBlastK(age, d2)               PURE: how strongly a blast `age` ms old lights a ship d2 (px squared) away, 0 to 1
//   cineShipsTrailPush(T, x, y, t)         PURE: a ship's place onto its ring of points (cut when it was put somewhere, not flown there)
//   cineShipsRibbonAt(f, out)              PURE: the ribbon f of the way from its tail (0) to the ship (1): { w (share of the head's width), a, core }
//   cineShipsRelight(ctx, w, h, lx, ly, o) the lighting itself, on a canvas that holds the picture
//   cineShipsSync(scene, u, sp, F)         the scene's hook, once a ship a frame after the other looks have chosen its picture (src/campaignscene.js sync())
//   cineShipsPaint(scene, u, ctx, z, once) the painters' hook: z { w, h, px, py, L } the canvas and where the hull is in it; once: painted only when it changes (gold trim is afforded)
//   cineShipsSig(scene, u)                 what the lighting of a ship is made of, as a short string (a painter that repaints only on a change adds it to its own)
const CINESHIPS = {
  light: { sun: [-0.75, -0.66], warm: [255, 240, 214], cool: [60, 170, 186], blast: [255, 176, 96] }, // the sampler's SUN (upper left, as on its planet) and its three lights
  hull: false,                               // light the hulls (gradient, rims, blast glow, damage)? Troy, 27 Dec 2026: "still looks white washed. just the color of ship": off, so a ship is its own picture; trails and flames stay
  memoMs: 200,                               // the switch is read again this often
  steps: 16,                                 // lighting steps round the circle for a cached picture
  shade: [[0, 255, 240, 214, 0], [0.42, 0, 4, 8, 0.3], [0.8, 4, 22, 30, 0.54], [1, 3, 16, 22, 0.66]], // the gradient across the hull, lit edge to far edge: [at, r, g, b, a] laid OVER the picture (the sampler's mix toward warm, then 0.7, 0.24 and 0.14 of the base toward teal-black; a little lighter here, so a hostile's pink still reads on its dark side)
  painted: 0.7,                              // a hull that is painted with its own facets and shade (his ships, the pirates' solid ships) takes this share of the gradient, so its side's colour still reads
  span: 0.62,                                // the gradient runs this share of the hull's length each side of its middle
  rim: { k: 0.034, least: 1.2, a: 0.45, coolK: 0.026, coolA: 0.42, blastK: 0.055, blastA: 1 }, // the rims' widths as a share of the hull's length (and the least, px of the picture), and their strengths
  gold: { rgb: [240, 190, 96], k: 0.035, a: 0.9 },                                         // the leader's trim: a thin gold line all round (the sampler's rgba(240,190,96,.9))
  blast: { ms: 900, d2: 14000, least: 0.03, gain: 1.3, cap: 16, shade: 0.75, steps: 8 },   // a blast lights the ships near it for `ms`; d2: the distance (px squared) at which it is halved (the sampler's 52000 at its own, larger, ships); steps: directions of the warm overlay a cached picture can wear
  dmg: { steps: 3, at: [0.75, 0.5, 0.25], embers: [0, 1, 2, 4], flick: 90, r: 0.045, color: 0xffa040, hot: 0xfff0c0 }, // darker panels under these shares of the hull; embers at each step; a new flicker every `flick` ms; an ember's size as a share of the hull's length
  trail: { n: 36, cap: 64, every: 24, jump: 220, min: 30, full: 150, w: 0.1, least: 2.4, a: 0.2, core: 0.34, coreW: 0.3, soft: 2.1, softA: 0.38, depth: 2.8, back: 0.46, not: ['tower'], noRibbon: ['carrier', 'mother', 'tower'] }, // n points a ship (the sampler's 36), one every `every` ms; none under `min` px/s, whole at `full`; the head's width as a share of the hull's length (never under `least` px on the screen); a, core: the sampler's 0.2 and 0.34; soft, softA: a wider, fainter layer under it (the sampler's bloom does this there)
  flame: { len: 0.95, wid: 0.34, big: 0.4, bloom: 0.42, bloomA: 0.8, glow: 1.5, glowA: 0.13, depth: 2.9 }, // the flame's length and width at full speed, as shares of the hull's length (a big ship's are `big` of that); the bloom at the nozzle; the soft glow under the hull
  ember: { depth: 5.6 },
  engine: { friend: 0x6fd6ff, protect: 0xffb347, neutral: 0x9fb3c8, foe: 0xff6fa8, alien: 0xd58bff, flown: 0xffa84c }, // the engines' colours: the game's own for each side (the sampler's blue and pink); `flown` is not used while the game says his engines are blue (src/look3d.js)
  slow: { ms: 24, off: 34, back: 19 },       // frames longer than `ms` on average: the far rims and the ribbons' outer layer are left out; longer than `off`: painted ships are lit every other frame; under `back`: all of it again
  memo: { at: -1e9, on: false }
};
const CINESHIPS_V = [0, 0, 0], CINESHIPS_R = { w: 1, a: 0, core: 0 };
function cineShipsOn(fresh) {
  const M = CINESHIPS.memo, now = typeof performance !== 'undefined' && performance && typeof performance.now === 'function' ? performance.now() : Date.now();
  if (fresh || now - M.at > CINESHIPS.memoMs || now < M.at) { M.at = now; M.on = typeof campFeatureOn === 'function' && campFeatureOn('cineships'); }
  return M.on;
}
function cineShipsLight() { // THE MERGE'S ONE LINE: the backdrop's shared light when it is there (an object with a `sun`), else the sampler's numbers above
  const G = typeof CINE_LIGHT === 'object' && CINE_LIGHT && CINE_LIGHT.sun ? CINE_LIGHT : null, L = CINESHIPS.light;
  if (!G) return L;
  return { sun: G.sun, warm: G.warm || L.warm, cool: G.cool || L.cool, blast: G.blast || L.blast };
}
const cineShipsStep = rot => { const n = CINESHIPS.steps, k = Math.round((+rot || 0) / (2 * Math.PI) * n) % n; return k < 0 ? k + n : k; };
const cineShipsStepRot = i => i / CINESHIPS.steps * 2 * Math.PI;
function cineShipsLocal(rot, sx, sy, out) { const c = Math.cos(rot || 0), s = Math.sin(rot || 0); out = out || [0, 0]; out[0] = sx * c + sy * s; out[1] = -sx * s + sy * c; return out; }
function cineShipsDamage(u) {
  if (!u || !(u.maxHp > 0) || !(u.hp >= 0)) return 0;
  const f = u.hp / u.maxHp, A = CINESHIPS.dmg.at; let d = 0;
  for (let i = 0; i < A.length; i++) if (f < A[i]) d = i + 1;
  return d;
}
function cineShipsBlastK(age, d2) { const B = CINESHIPS.blast; if (!(age >= 0) || age >= B.ms || !(d2 >= 0)) return 0; const q = 1 - age / B.ms; return q * q / (1 + d2 / B.d2); }
function cineShipsTrailNew() { const n = CINESHIPS.trail.n; return { id: null, pts: new Float32Array(n * 2), n: 0, head: 0, at: -1e9, x: 0, y: 0, has: false, seen: 0, k: 0, glow: null, bloom: null, flame: null, lit: null }; }
function cineShipsTrailClear(T) { T.n = 0; T.head = 0; T.at = -1e9; T.has = false; T.k = 0; }
function cineShipsTrailPush(T, x, y, t) {
  const K = CINESHIPS.trail, N = K.n;
  if (!isFinite(x) || !isFinite(y) || !isFinite(t)) { cineShipsTrailClear(T); return T; }
  if (T.has && (Math.abs(x - T.x) + Math.abs(y - T.y) > K.jump || t < T.at)) { T.n = 0; T.at = -1e9; } // put somewhere, or the clock went back: the ribbon is cut
  T.x = x; T.y = y; T.has = true;
  if (t - T.at >= K.every) { T.pts[T.head * 2] = x; T.pts[T.head * 2 + 1] = y; T.head = (T.head + 1) % N; if (T.n < N) T.n++; T.at = t; }
  return T;
}
function cineShipsRibbonAt(f, out) { // the sampler's trailB: width px * (9 - 5.5 f) * (0.5 + 0.5 f) (3.5 at the ship), tapered a little more toward the tail; alpha 0.2 f^3; a pale core over the last 55 percent
  out = out || {}; f = f < 0 ? 0 : f > 1 ? 1 : f;
  out.w = (9 - 5.5 * f) * (0.5 + 0.5 * f) / 3.5 * (0.5 + 0.5 * f); out.a = CINESHIPS.trail.a * f * f * f;
  const c = f > 0.45 ? (f - 0.45) / 0.55 : 0; out.core = CINESHIPS.trail.core * c * c;
  return out;
}
const cineShipsRgb = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a === undefined ? 1 : a) + ')';
const cineShipsHex = n => ('00000' + (n >>> 0).toString(16)).slice(-6);

// ---- the scratch pictures (made once, in code) ----
const CINESHIPS_ART = { a: null, b: null, shade: null, warm: null, tiles: null, sunKey: '' };
function cineShipsCanvas(w, h) { if (typeof document === 'undefined' || !document || typeof document.createElement !== 'function') return null; const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; }
function cineShipsScratch(name, w, h) { // a scratch canvas at least w by h; it only ever grows
  let s = CINESHIPS_ART[name];
  if (!s || s.cv.width < w || s.cv.height < h) { const cv = cineShipsCanvas(Math.max(w, s ? s.cv.width : 64), Math.max(h, s ? s.cv.height : 64)); if (!cv) return null; s = CINESHIPS_ART[name] = { cv, ctx: cv.getContext('2d') }; }
  return s;
}
function cineShipsStrip(stops) { // a gradient as a picture 256 px wide, so lighting a hull makes no gradient object: [at, r, g, b, a]
  const cv = cineShipsCanvas(256, 4); if (!cv) return null;
  const c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 256, 0);
  stops.forEach(s => g.addColorStop(s[0], 'rgba(' + s[1] + ',' + s[2] + ',' + s[3] + ',' + s[4] + ')'));
  c.fillStyle = g; c.fillRect(0, 0, 256, 4); return cv;
}
function cineShipsTiles() { // the darkened panels of a hurt hull: three tiles, each the last one's panels and more (a fixed pattern: no random number of the game is read); the hull lies along the middle of a tile
  let r = 12345; const rnd = () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; };
  const out = [], Q = [], n = CINESHIPS.dmg.steps;
  for (let i = 0; i < n * 7; i++) Q.push([rnd() * 58, 20 + rnd() * 22, 5 + rnd() * 9, 3 + rnd() * 6, rnd(), rnd(), rnd(), rnd()]);
  for (let d = 1; d <= n; d++) {
    const cv = cineShipsCanvas(64, 64); if (!cv) return null; const c = cv.getContext('2d');
    for (let i = 0; i < d * 7; i++) { const q = Q[i], x = q[0], y = q[1], w = q[2], h = q[3]; c.fillStyle = 'rgba(6,5,6,' + (0.2 + 0.07 * d + 0.16 * q[4]) + ')'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + (q[5] - 0.5) * 3); c.lineTo(x + w - 2 * q[6], y + h); c.lineTo(x + 2 * q[7], y + h + (q[4] - 0.5) * 3); c.closePath(); c.fill(); }
    for (let i = 0; i < d * 2; i++) { const q = Q[i * 3 + 1], x = 6 + q[0] * 0.9, y = 24 + q[5] * 16, rad = 5 + q[6] * 6, g = c.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    out.push(cv);
  }
  return out;
}
function cineShipsArt() {
  const A = CINESHIPS_ART, L = cineShipsLight(), key = L.warm.join() + L.cool.join() + L.blast.join();
  if (A.shade && A.sunKey === key) return A;
  const sh = CINESHIPS.shade.map(s => s.slice()); sh[0][1] = L.warm[0]; sh[0][2] = L.warm[1]; sh[0][3] = L.warm[2];
  A.shade = cineShipsStrip(sh); if (!A.shade) return null;
  A.warm = cineShipsStrip([[0, L.blast[0], L.blast[1], L.blast[2], CINESHIPS.blast.shade], [0.6, L.blast[0], L.blast[1] - 26, L.blast[2] - 26, 0], [1, L.blast[0], L.blast[1] - 26, L.blast[2] - 26, 0]]);
  A.tiles = A.tiles || cineShipsTiles(); A.sunKey = key;
  A.warmCss = cineShipsRgb(L.warm); A.coolCss = cineShipsRgb(L.cool); A.blastCss = 'rgb(255,186,110)'; A.goldCss = cineShipsRgb(CINESHIPS.gold.rgb);
  return A;
}

// ---- the lighting ----
// ctx holds the picture (w by h px of it are used). (lx, ly): where the sun is, in the picture's own frame (unit). o: { cx, cy (the hull's middle), L (its length, px), dmg (0..3), blast ([x, y, k] in the same frame, or null), gold, far (the teal rim too), k (the gradient's strength, default 1) }
function cineShipsRim(ctx, M, B, w, h, ox, oy, css, alpha) { // the edge of the mask that faces (ox, oy): the mask less itself moved the other way
  const b = B.ctx;
  b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; b.clearRect(0, 0, w, h); b.drawImage(M.cv, 0, 0, w, h, 0, 0, w, h);
  b.globalCompositeOperation = 'destination-out'; b.drawImage(M.cv, 0, 0, w, h, -ox, -oy, w, h);
  b.globalCompositeOperation = 'source-in'; b.fillStyle = css; b.fillRect(0, 0, w, h);
  ctx.globalAlpha = alpha; ctx.drawImage(B.cv, 0, 0, w, h, 0, 0, w, h); ctx.globalAlpha = 1;
}
function cineShipsWash(ctx, M, B, w, h, strip, cx, cy, R, dx, dy, alpha) { // a gradient strip laid over the mask, its first colour at the edge toward (dx, dy)
  const b = B.ctx;
  b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; b.clearRect(0, 0, w, h); b.drawImage(M.cv, 0, 0, w, h, 0, 0, w, h);
  b.globalCompositeOperation = 'source-in'; b.save(); b.translate(cx, cy); b.rotate(Math.atan2(-dy, -dx)); b.drawImage(strip, -R, -R * 2.5, R * 2, R * 5); b.restore();
  b.fillStyle = 'rgba(0,0,0,0)';
  ctx.globalAlpha = alpha; ctx.drawImage(B.cv, 0, 0, w, h, 0, 0, w, h); ctx.globalAlpha = 1;
}
function cineShipsRelight(ctx, w, h, lx, ly, o) {
  const A = cineShipsArt(); if (!A || !ctx || !(w > 0) || !(h > 0)) return false;
  w = Math.ceil(w); h = Math.ceil(h);
  const M = cineShipsScratch('a', w, h), B = cineShipsScratch('b', w, h); if (!M || !B) return false;
  const K = CINESHIPS, L = o && o.L > 0 ? o.L : Math.max(w, h), cx = o && o.cx !== undefined ? o.cx : w / 2, cy = o && o.cy !== undefined ? o.cy : h / 2, cv = ctx.canvas, m = M.ctx;
  // the mask: the picture's alpha cubed, so a soft shadow or a faint exhaust painted in the same canvas is all but left alone and the solid hull is taken whole
  m.globalCompositeOperation = 'source-over'; m.globalAlpha = 1; m.clearRect(0, 0, w, h); m.drawImage(cv, 0, 0, w, h, 0, 0, w, h);
  m.globalCompositeOperation = 'destination-in'; m.drawImage(cv, 0, 0, w, h, 0, 0, w, h); m.drawImage(cv, 0, 0, w, h, 0, 0, w, h); m.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-atop';
  const d = o && o.dmg > 0 && A.tiles ? Math.min(K.dmg.steps, o.dmg | 0) : 0;
  if (d) { const b = B.ctx, R = L * 0.55; b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; b.clearRect(0, 0, w, h); b.drawImage(M.cv, 0, 0, w, h, 0, 0, w, h); b.globalCompositeOperation = 'source-in'; b.drawImage(A.tiles[d - 1], cx - R, cy - R, R * 2, R * 2); ctx.drawImage(B.cv, 0, 0, w, h, 0, 0, w, h); }
  cineShipsWash(ctx, M, B, w, h, A.shade, cx, cy, L * K.span, lx, ly, o && o.k > 0 ? o.k : 1);
  const bl = o && o.blast && o.blast[2] > K.blast.least ? o.blast : null;
  if (bl) cineShipsWash(ctx, M, B, w, h, A.warm, cx, cy, L * K.span, bl[0], bl[1], Math.min(1, bl[2]));
  if (o && o.gold) { const t = Math.max(1, L * K.gold.k); cineShipsRim(ctx, M, B, w, h, t, 0, A.goldCss, K.gold.a); cineShipsRim(ctx, M, B, w, h, -t, 0, A.goldCss, K.gold.a); cineShipsRim(ctx, M, B, w, h, 0, t, A.goldCss, K.gold.a); cineShipsRim(ctx, M, B, w, h, 0, -t, A.goldCss, K.gold.a); }
  if (!o || o.far !== false) { const t = Math.max(1, L * K.rim.coolK); cineShipsRim(ctx, M, B, w, h, -lx * t, -ly * t, A.coolCss, K.rim.coolA); }
  const t1 = Math.max(K.rim.least, L * K.rim.k); cineShipsRim(ctx, M, B, w, h, lx * t1, ly * t1, A.warmCss, K.rim.a);
  if (bl) { const t2 = Math.max(K.rim.least, L * K.rim.blastK); cineShipsRim(ctx, M, B, w, h, bl[0] * t2, bl[1] * t2, A.blastCss, Math.min(1, bl[2] * 1.4) * K.rim.blastA); }
  ctx.restore();
  return true;
}
function cineShipsWarmOnly(ctx, w, h, src, bx, by, o) { // only the blast's light, on a clear canvas the size of the picture `src`: an overlay a cached picture wears while a blast is near
  const A = cineShipsArt(); if (!A) return false;
  const M = cineShipsScratch('a', w, h), B = cineShipsScratch('b', w, h); if (!M || !B) return false;
  const K = CINESHIPS, L = o.L, m = M.ctx;
  m.globalCompositeOperation = 'source-over'; m.globalAlpha = 1; m.clearRect(0, 0, w, h); m.drawImage(src, o.sx || 0, o.sy || 0, w, h, 0, 0, w, h);
  m.globalCompositeOperation = 'destination-in'; m.drawImage(src, o.sx || 0, o.sy || 0, w, h, 0, 0, w, h); m.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); ctx.globalCompositeOperation = 'source-over';
  cineShipsWash(ctx, M, B, w, h, A.warm, o.cx, o.cy, L * K.span, bx, by, 1);
  const t2 = Math.max(K.rim.least, L * K.rim.blastK); cineShipsRim(ctx, M, B, w, h, bx * t2, by * t2, A.blastCss, 1);
  ctx.restore(); return true;
}

// ---- what the flat look's pictures have none of: panel lines and a canopy with a glint (drawn before the light, so they are lit with the hull) ----
function cineShipsDetail(ctx, kind, L, cx, cy, lx, ly) {
  const k = typeof SLOOK === 'object' && SLOOK && SLOOK.K ? SLOOK.K[kind] : null; if (!k) return;
  ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.translate(cx, cy); ctx.lineCap = 'round';
  const lw = Math.max(1, L * 0.014), hy = Math.max.apply(null, k.p.map(q => Math.abs(q[1]))) * L, big = kind === 'carrier' || kind === 'mother' || kind === 'freighter' || kind === 'miner' || kind === 'tower';
  ctx.strokeStyle = 'rgba(0,10,16,0.4)'; ctx.lineWidth = lw; ctx.beginPath();
  (big ? [0.3, 0.06, -0.2, -0.36] : [0.1, -0.2]).forEach(x => { ctx.moveTo(x * L, -hy); ctx.lineTo(x * L, hy); });
  ctx.moveTo(0.24 * L, 0); ctx.lineTo(0.44 * L, 0); ctx.moveTo(-0.1 * L, hy * 0.5); ctx.lineTo(-0.4 * L, hy * 0.62); ctx.moveTo(-0.1 * L, -hy * 0.5); ctx.lineTo(-0.4 * L, -hy * 0.62);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = lw * 0.7; ctx.beginPath(); (big ? [0.3, 0.06, -0.2, -0.36] : [0.1, -0.2]).forEach(x => { ctx.moveTo(x * L + lw, -hy); ctx.lineTo(x * L + lw, hy); }); ctx.stroke();
  if (!k.bare && !k.hot && !k.still && k.d && k.d.length) { // the canopy, on the facet the flat look already has, with a glint that sits toward the sun
    let fx = 0, fy = 0; k.d.forEach(q => { fx += q[0]; fy += q[1]; }); fx = fx / k.d.length * L; fy = fy / k.d.length * L;
    const rx = (big ? 0.06 : 0.1) * L, ry = (big ? 0.03 : 0.04) * L;
    ctx.fillStyle = 'rgba(8,26,36,0.92)'; ctx.beginPath(); ctx.ellipse(fx + rx * 0.3, fy, rx, ry, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(150,230,240,0.55)'; ctx.beginPath(); ctx.ellipse(fx + rx * 0.3 + lx * rx * 0.3, fy + ly * ry * 0.4, rx * 0.55, ry * 0.45, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}

// ---- the scene's own state ----
function cineShipsKeep(scene) {
  if (!scene || !scene.add || !scene.textures || typeof scene.textures.createCanvas !== 'function' || typeof document === 'undefined') return null;
  let K = scene._cine;
  if (!K || K.camp !== scene.camp) {
    if (K) cineShipsDrop(scene, K);
    K = scene._cine = { camp: scene.camp, recs: [], by: new Map(), pass: 0, g: null, g2: null, blasts: new Float32Array(CINESHIPS.blast.cap * 3), nb: 0, q: 2, ema: 16.7, odd: 0, made: 0, lit: 0, prot: null, shown: false };
    for (let i = 0; i < CINESHIPS.trail.cap; i++) K.recs.push(cineShipsTrailNew());
  }
  if (!scene._cineHook && scene.events && typeof scene.events.on === 'function') { // once a frame, after the ships' sprites are in place and after the flat look's own trails (its listener was added first); ONE listener a scene, however many battles it flies (a quick restart keeps the scene)
    scene._cineHook = true; const frame = () => cineShipsFrame(scene), off = () => { scene.events.off('postupdate', frame); scene._cineHook = false; cineShipsDrop(scene, scene._cine); scene._cine = null; };
    scene.events.on('postupdate', frame); scene.events.once('shutdown', off);
  }
  return K;
}
function cineShipsDrop(scene, K) { // the pictures of a battle that is over
  if (!K) return;
  const kill = o => { if (o && typeof o.destroy === 'function' && o.scene) o.destroy(); };
  kill(K.g); kill(K.g2); K.recs.forEach(T => { kill(T.glow); kill(T.bloom); kill(T.flame); kill(T.lit); T.glow = T.bloom = T.flame = T.lit = null; });
}
function cineShipsBlastAt(K, x, y, out) { // the strongest blast at a place: out [dx, dy (unit, on the screen, toward it), k]
  let best = 0, bx = 0, by = 0; const P = K.blasts;
  for (let i = 0; i < K.nb; i++) { const dx = P[i * 3] - x, dy = P[i * 3 + 1] - y, d2 = dx * dx + dy * dy, k = P[i * 3 + 2] / (1 + d2 / CINESHIPS.blast.d2); if (k > best) { best = k; const d = Math.sqrt(d2) || 1; bx = dx / d; by = dy / d; } }
  out[0] = bx; out[1] = by; out[2] = best > CINESHIPS.blast.least ? Math.min(1, best * CINESHIPS.blast.gain) : 0;
  return out;
}
function cineShipsBlasts(scene, K) { // the blasts alight now, from the game's own lists: the shockwaves' ring (src/campblastdraw.js) and the flat look's kill effects (src/shiplookfx.js)
  const P = K.blasts, cap = CINESHIPS.blast.cap, ms = CINESHIPS.blast.ms, C = scene.camp; let n = 0;
  const Q = scene.juice && scene.juice.blast, now = typeof campBlastNow === 'function' ? campBlastNow(scene) : C ? C.t : 0;
  if (Q && Q.list) for (let i = 0; i < Q.list.length && n < cap; i++) { const p = Q.list[i], age = now - p.t0; if (age >= 0 && age < ms) { const q = 1 - age / ms; P[n * 3] = p.x; P[n * 3 + 1] = p.y; P[n * 3 + 2] = q * q * (p.big ? 1.6 : 1); n++; } }
  const S = scene.hud && scene.hud.slfx;
  if (S && S.kills && C) for (let i = 0; i < S.kills.length && n < cap; i++) { const k = S.kills[i], age = C.t - k.born; if (age >= 0 && age < ms) { const q = 1 - age / ms; P[n * 3] = k.x; P[n * 3 + 1] = k.y; P[n * 3 + 2] = q * q; n++; } }
  const FL = typeof CINEFX_LIGHTS === 'object' && CINEFX_LIGHTS ? CINEFX_LIGHTS.list : null; // the cinematic blasts' own lights (src/cinefx.js): the shockwave ring above is skipped while they are on
  if (FL) for (let i = 0; i < FL.length && n < cap; i++) { const L = FL[i]; if (L.on && L.a > 0.25) { P[n * 3] = L.x; P[n * 3 + 1] = L.y; P[n * 3 + 2] = Math.min(1.6, L.a); n++; } }
  K.nb = n;
}
const cineShipsLeader = u => !!u && (u.kind === 'pirateleader' || !!u.rival);
const cineShipsLen = (u, sp) => { const t = typeof CAMP === 'object' && CAMP && CAMP.size ? CAMP.size[u.kind] : null, l = t && t.len > 0 ? t.len : typeof slookLen === 'function' ? slookLen(u.kind) : 26; return l * (sp && sp._k > 1 ? sp._k : 1); };
function cineShipsSig(scene, u) { // for a painter that repaints only on a change: the light's step, the damage, and the blast's (coarse) direction and strength
  if (!CINESHIPS.hull || !cineShipsOn()) return '';
  const K = cineShipsKeep(scene); if (!K) return '';
  const b = cineShipsBlastAt(K, u.x, u.y, CINESHIPS_V), bs = b[2] > 0 ? Math.round(Math.atan2(b[1], b[0]) * 4 / Math.PI) + ':' + Math.ceil(b[2] * 4) : '';
  return '|c' + Math.round((u.rot || 0) * 12 / Math.PI) + '.' + cineShipsDamage(u) + '.' + bs;
}
function cineShipsPaint(scene, u, ctx, z, once) {
  if (!CINESHIPS.hull || !cineShipsOn() || !ctx || !z || !u) return false;
  const K = cineShipsKeep(scene); if (!K) return false;
  if (!once && K.q < 1 && (K.odd & 1)) return false;
  const S = cineShipsLight().sun, rot = u.rot || 0, l = cineShipsLocal(rot, S[0], S[1], CINESHIPS_P.l), b = cineShipsBlastAt(K, u.x, u.y, CINESHIPS_V);
  let bl = null; if (b[2] > 0) { bl = CINESHIPS_P.b; cineShipsLocal(rot, b[0], b[1], bl); bl[2] = b[2]; }
  const o = CINESHIPS_P.o; o.cx = z.px; o.cy = z.py; o.L = z.L; o.dmg = cineShipsDamage(u); o.blast = bl; o.gold = !!once && cineShipsLeader(u); o.far = !!once || K.q >= 2; o.k = CINESHIPS.painted;
  K.lit++;
  return cineShipsRelight(ctx, z.w, z.h, l[0], l[1], o);
}
const CINESHIPS_P = { l: [0, 0], b: [0, 0, 0], o: { cx: 0, cy: 0, L: 0, dmg: 0, blast: null, gold: false, far: true, k: 1 } };

// ---- a picture that never changes: lit once a heading step and a damage step, and kept ----
function cineShipsStatic(scene, u, sp, key) { // is `key` a picture of the kind that is made once (the flat look's own, or the old one of its kind)?
  if (sp._l3 === true || sp._nf === true || sp._sg === true) return false;       // painted afresh (lit in its own canvas), or the far view's signal shape (a sign, not a hull)
  if (sp._aceV && key === sp._aceV) return key.indexOf('acebody-') === 0;        // a roll's solid picture (src/aceflightbody.js): one kept picture a side and an attitude, so it is lit and kept the same way
  if (sp._sl && key === sp._sl) return true;
  return typeof scene.texOf === 'function' && key === scene.texOf(u.kind);
}
function cineShipsSrcLen(src, w) { // the hull's length in a kept picture, px: the flat look's own (its baked length, or the far view's bucket), a roll's (src/aceflightbody.js), else most of the picture's width
  const m = /^look-([a-z0-9]+)-[a-z]+(?:-(\d+))?$/.exec(src), r = m ? null : /^acebody-([a-z0-9]+)-/.exec(src), ok = k => typeof SLOOK === 'object' && !!SLOOK && !!SLOOK.K[k] && typeof slookBakeL === 'function';
  if (m && m[2]) return +m[2];
  if (m && ok(m[1])) return slookBakeL(m[1]);
  if (r && ok(r[1]) && typeof CAMPBODY === 'object' && CAMPBODY && CAMPBODY.bake > 0) return Math.round(slookBakeL(r[1]) * CAMPBODY.bake);
  return w * 0.86;
}
function cineShipsTex(scene, K, u, sp, src, step, dmg) {
  const gold = cineShipsLeader(u), key = 'cine|' + src + '|' + step + '|' + dmg + (gold ? '|g' : '');
  if (scene.textures.exists(key)) return key;
  const T = scene.textures.get(src), fr = T && typeof T.get === 'function' ? T.get() : null, img = fr && fr.source ? fr.source.image : null; if (!img || !(fr.cutWidth > 0)) return '';
  const w = fr.cutWidth, h = fr.cutHeight, ct = scene.textures.createCanvas(key, w, h); if (!ct || !ct.context) return '';
  const ctx = ct.context, m = /^look-([a-z0-9]+)-[a-z]+(?:-(\d+))?$/.exec(src), S = cineShipsLight().sun, l = cineShipsLocal(cineShipsStepRot(step), S[0], S[1], [0, 0]);
  ctx.clearRect(0, 0, w, h); ctx.drawImage(img, fr.cutX, fr.cutY, w, h, 0, 0, w, h);
  const L = cineShipsSrcLen(src, w);
  if (m && typeof SLOOK === 'object' && SLOOK.K[m[1]] && L >= 30) cineShipsDetail(ctx, m[1], L, w / 2, h / 2, l[0], l[1]);
  cineShipsRelight(ctx, w, h, l[0], l[1], { cx: w / 2, cy: h / 2, L, dmg, blast: null, gold, far: true });
  if (typeof ct.refresh === 'function') ct.refresh();
  K.made++;
  return key;
}
function cineShipsWarmTex(scene, K, src, step) { // the blast's light on a cached picture, from one of CINESHIPS.blast.steps directions in the ship's own frame
  const key = 'cine-w|' + src + '|' + step;
  if (scene.textures.exists(key)) return key;
  const T = scene.textures.get(src), fr = T && typeof T.get === 'function' ? T.get() : null, img = fr && fr.source ? fr.source.image : null; if (!img || !(fr.cutWidth > 0)) return '';
  const w = fr.cutWidth, h = fr.cutHeight, ct = scene.textures.createCanvas(key, w, h); if (!ct || !ct.context) return '';
  const a = step / CINESHIPS.blast.steps * 2 * Math.PI, L = cineShipsSrcLen(src, w);
  cineShipsWarmOnly(ct.context, w, h, img, Math.cos(a), Math.sin(a), { cx: w / 2, cy: h / 2, L, sx: fr.cutX, sy: fr.cutY });
  if (typeof ct.refresh === 'function') ct.refresh();
  K.made++;
  return key;
}
function cineShipsBack(sp) { // the picture it had, when the look goes off or the ship's picture is no longer one of the kept kind
  const src = sp._cnSrc; sp._cn = ''; sp._cnSrc = '';
  if (src && sp.texture && typeof sp.texture.key === 'string' && sp.texture.key.indexOf('cine|') === 0 && sp.scene && sp.scene.textures && sp.scene.textures.exists(src)) sp.setTexture(src);
}
function cineShipsSync(scene, u, sp, F) {
  if (!sp || !u) return;
  if (!CINESHIPS.hull || !cineShipsOn()) { if (sp._cn) cineShipsBack(sp); return; }
  const K = cineShipsKeep(scene); if (!K || !sp.texture) return;
  let key = sp.texture.key, src = key;
  if (sp._cn && key === sp._cn) src = sp._cnSrc; else if (sp._cn) { sp._cn = ''; sp._cnSrc = ''; } // (another look gave it a new picture: that one is the source now)
  if (typeof src !== 'string' || src.indexOf('cine') === 0) return;
  const roll = src.indexOf('acebody-') === 0;
  if (sp._cn && roll && sp._aceV !== src) { cineShipsBack(sp); if (sp._sl && sp.scene && sp.scene.textures.exists(sp._sl)) sp.setTexture(sp._sl); key = src = sp.texture.key; } // (the roll is over: src/aceflightbody.js campBodyBack would have put the level picture back, had the sprite still worn the roll's own)
  if (sp._cn) { if (sp._l3 === true || sp._nf === true || sp._sg === true) { cineShipsBack(sp); return; } } // (it is painted afresh now, or far out: its own look has it)
  else if (!cineShipsStatic(scene, u, sp, src)) return;
  let rot = u.rot || 0;
  if (roll) { rot = sp.rotation || 0; if (sp.scaleY < 0) { const S = cineShipsLight().sun; rot = 2 * Math.atan2(S[1], S[0]) - rot; } } // (a roll's picture is turned by the look itself, and turned over for the other side: the light is turned over with it)
  const want = cineShipsTex(scene, K, u, sp, src, cineShipsStep(rot), cineShipsDamage(u));
  if (want && key !== want) { sp.setTexture(want); sp._cn = want; sp._cnSrc = src; if (sp._sl && src === sp._sl) sp._aceW = sp.width; } // (_aceW: the level picture's width, which the roll's look reads from the sprite while it wears that picture: src/aceflightbody.js)
}

// ---- the engines, the glow, the embers: once a frame ----
function cineShipsGlowTex(scene, col, soft) { // the sampler's round lights, made once a colour
  const key = 'cine-glow-' + (soft ? 's' : 'h') + cineShipsHex(col); if (scene.textures.exists(key)) return key;
  const ct = scene.textures.createCanvas(key, 96, 96); if (!ct || !ct.context) return '';
  const c = ct.context, g = c.createRadialGradient(48, 48, 0, 48, 48, 48), rgb = [(col >> 16) & 255, (col >> 8) & 255, col & 255], pale = [rgb[0] * 0.4 + 153, rgb[1] * 0.4 + 153, rgb[2] * 0.4 + 153];
  if (soft) { g.addColorStop(0, cineShipsRgb(rgb, 0.85)); g.addColorStop(0.25, cineShipsRgb(rgb, 0.5)); g.addColorStop(0.55, cineShipsRgb(rgb, 0.17)); g.addColorStop(0.8, cineShipsRgb(rgb, 0.04)); g.addColorStop(1, cineShipsRgb(rgb, 0)); }
  else { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.1, cineShipsRgb(pale, 0.95)); g.addColorStop(0.28, cineShipsRgb(rgb, 0.55)); g.addColorStop(0.55, cineShipsRgb(rgb, 0.16)); g.addColorStop(0.8, cineShipsRgb(rgb, 0.04)); g.addColorStop(1, cineShipsRgb(rgb, 0)); }
  c.fillStyle = g; c.fillRect(0, 0, 96, 96); if (typeof ct.refresh === 'function') ct.refresh();
  return key;
}
function cineShipsFlameTex(scene, col) { // the sampler's engine flame: the nozzle at the right edge, the tip at the left
  const key = 'cine-flame-' + cineShipsHex(col); if (scene.textures.exists(key)) return key;
  const w = 96, h = 36, ct = scene.textures.createCanvas(key, w, h); if (!ct || !ct.context) return '';
  const c = ct.context, im = c.createImageData(w, h), d = im.data, outer = [(col >> 16) & 255, (col >> 8) & 255, col & 255], core = [240, 250, 255];
  const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = 1 - (x + 0.5) / w, v = ((y + 0.5) / h) * 2 - 1, wd = 0.92 * Math.pow(1 - u, 0.75) * (0.4 + 0.6 * sm(0, 0.1, u)) + 0.001;
    const g = Math.exp(-(v * v) / (wd * wd) * 2.6) * Math.pow(1 - u, 1.15) * sm(0, 0.04, u), hot = Math.pow(g, 1.6) * (1 - u * 0.6), o = (y * w + x) * 4;
    d[o] = outer[0] + (core[0] - outer[0]) * hot; d[o + 1] = outer[1] + (core[1] - outer[1]) * hot; d[o + 2] = outer[2] + (core[2] - outer[2]) * hot; d[o + 3] = 255 * Math.max(0, Math.min(1, g * 1.25));
  }
  c.putImageData(im, 0, 0); if (typeof ct.refresh === 'function') ct.refresh();
  return key;
}
function cineShipsEngine(scene, K, u) { // the engine's colour: a pilot's own (src/fighters4.js), else his side's
  const E = CINESHIPS.engine;
  if (u.team === 'earth' && u.kind !== 'freighter') return (typeof fighters4Trail === 'function' && fighters4Trail(scene.camp, u)) || E.friend;
  const side = typeof slookSide === 'function' ? slookSide(u, !!(K.prot && K.prot.has(u.id))) : u.team === 'alien' ? 'foe' : 'neutral';
  return E[side] !== undefined ? E[side] : E.neutral;
}
function cineShipsG(scene, K, name, depth) {
  let g = K[name];
  if (!g || !g.scene) { g = scene.add.graphics(); if (!g || typeof g.fillTriangle !== 'function') return null; g.setDepth(depth); g.setBlendMode('ADD'); K[name] = g; }
  return g;
}
function cineShipsImg(scene, T, name, key, depth) {
  let im = T[name];
  if (!im || !im.scene) { im = T[name] = scene.add.image(0, 0, key); im.setBlendMode('ADD'); im._ck = key; }
  if (im._ck !== key) { im.setTexture(key); im._ck = key; }
  if (im.depth !== depth) im.setDepth(depth);
  return im;
}
function cineShipsRec(K, id) {
  let T = K.by.get(id); if (T) return T;
  for (let i = 0; i < K.recs.length; i++) if (K.recs[i].id === null) { T = K.recs[i]; break; }
  if (!T) return null;
  cineShipsTrailClear(T); T.id = id; K.by.set(id, T); return T;
}
function cineShipsFree(K, T) { K.by.delete(T.id); T.id = null; cineShipsTrailClear(T); if (T.glow) T.glow.setVisible(false); if (T.bloom) T.bloom.setVisible(false); if (T.flame) T.flame.setVisible(false); if (T.lit) T.lit.setVisible(false); }
function cineShipsHideAll(K) { if (K.g) K.g.clear(); if (K.g2) K.g2.clear(); K.by.forEach(T => { T.id = null; cineShipsTrailClear(T); if (T.glow) T.glow.setVisible(false); if (T.bloom) T.bloom.setVisible(false); if (T.flame) T.flame.setVisible(false); if (T.lit) T.lit.setVisible(false); }); K.by.clear(); K.shown = false; }
function cineShipsRibbon(g, T, ex, ey, col, wHead, kA, lite) { // the ribbon from the oldest point to the nozzle: filled quads (no joints to add up), an outer and an inner layer and a pale core
  const N = CINESHIPS.trail.n, n = T.n, P = T.pts, R = CINESHIPS_R, cw = CINESHIPS.trail.coreW; if (n < 3) return;
  const pale = (((col >> 16) & 255) + 255 >> 1) << 16 | (((col >> 8) & 255) + 255 >> 1) << 8 | ((col & 255) + 255 >> 1);
  let i0 = (T.head - n + N) % N, ax = P[i0 * 2], ay = P[i0 * 2 + 1], nax = 0, nay = 0, ha = 0, first = true;
  for (let j = 1; j <= n; j++) {
    const ib = (i0 + j) % N, bx = j < n ? P[ib * 2] : ex, by = j < n ? P[ib * 2 + 1] : ey;
    let cx = bx, cy = by; if (j < n) { const ic = (i0 + j + 1) % N; cx = j + 1 < n ? P[ic * 2] : ex; cy = j + 1 < n ? P[ic * 2 + 1] : ey; }
    let dx = cx - ax, dy = cy - ay, d = Math.sqrt(dx * dx + dy * dy); if (!(d > 1e-6)) { dx = bx - ax; dy = by - ay; d = Math.sqrt(dx * dx + dy * dy) || 1; }
    const nbx = -dy / d, nby = dx / d, f = j / n; cineShipsRibbonAt(f, R); const hb = wHead * R.w * 0.5;
    if (first) { nax = nbx; nay = nby; cineShipsRibbonAt(0, R); ha = wHead * R.w * 0.5; cineShipsRibbonAt(f, R); first = false; }
    const a = R.a * kA;
    if (a > 0.003) {
      if (!lite) { const k0 = CINESHIPS.trail.soft, a0 = ha * k0, b0 = hb * k0; g.fillStyle(col, a * CINESHIPS.trail.softA); g.fillTriangle(ax + nax * a0, ay + nay * a0, ax - nax * a0, ay - nay * a0, bx + nbx * b0, by + nby * b0); g.fillTriangle(ax - nax * a0, ay - nay * a0, bx - nbx * b0, by - nby * b0, bx + nbx * b0, by + nby * b0); }
      g.fillStyle(col, a * 0.6); g.fillTriangle(ax + nax * ha, ay + nay * ha, ax - nax * ha, ay - nay * ha, bx + nbx * hb, by + nby * hb); g.fillTriangle(ax - nax * ha, ay - nay * ha, bx - nbx * hb, by - nby * hb, bx + nbx * hb, by + nby * hb);
      const k2 = 0.5; g.fillStyle(col, a * 0.6); g.fillTriangle(ax + nax * ha * k2, ay + nay * ha * k2, ax - nax * ha * k2, ay - nay * ha * k2, bx + nbx * hb * k2, by + nby * hb * k2); g.fillTriangle(ax - nax * ha * k2, ay - nay * ha * k2, bx - nbx * hb * k2, by - nby * hb * k2, bx + nbx * hb * k2, by + nby * hb * k2);
    }
    const ca = R.core * kA;
    if (ca > 0.003) { const h1 = wHead * cw * 0.5; g.fillStyle(pale, ca); g.fillTriangle(ax + nax * h1, ay + nay * h1, ax - nax * h1, ay - nay * h1, bx + nbx * h1, by + nby * h1); g.fillTriangle(ax - nax * h1, ay - nay * h1, bx - nbx * h1, by - nby * h1, bx + nbx * h1, by + nby * h1); }
    ax = bx; ay = by; nax = nbx; nay = nby; ha = hb;
  }
}
const cineShipsHash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function cineShipsFrame(scene) {
  const K = scene && scene._cine, C = scene && scene.camp; if (!K || !C || K.camp !== C) return;
  if (!cineShipsOn() || !scene.sp) { if (K.shown) cineShipsHideAll(K); K.nb = 0; return; }
  // how long the frames are: step the quality down when they run long, and back up when they do not
  const dtms = scene.game && scene.game.loop && scene.game.loop.delta > 0 ? Math.min(100, scene.game.loop.delta) : 16.7, SL = CINESHIPS.slow;
  K.ema += (dtms - K.ema) * 0.04; K.odd++;
  if (K.q === 2 && K.ema > SL.ms) K.q = 1; else if (K.q === 1 && K.ema > SL.off) K.q = 0; else if (K.q < 2 && K.ema < SL.back) K.q++;
  cineShipsBlasts(scene, K);
  K.prot = typeof slookProt === 'function' ? slookProt(scene) : null;
  // the plain trails of the other looks are not drawn while the ribbons are (they come back by themselves the frame this goes off)
  const sl = scene.hud && scene.hud.slfx; if (sl && sl.trails) for (const id in sl.trails) { const t = sl.trails[id]; if (t && t.visible) t.setVisible(false); }
  if (scene.trailG && typeof scene.trailG.clear === 'function') scene.trailG.clear();
  const g = cineShipsG(scene, K, 'g', CINESHIPS.trail.depth), g2 = cineShipsG(scene, K, 'g2', CINESHIPS.ember.depth); if (!g || !g2) return;
  g.clear(); g2.clear(); K.shown = true; K.pass++;
  const map = !!scene.mp, TR = CINESHIPS.trail, FL = CINESHIPS.flame, DM = CINESHIPS.dmg, still = typeof campJuiceStill === 'function' && campJuiceStill();
  const cam = scene.cameras && scene.cameras.main, zoom = cam && cam.zoom > 0 ? cam.zoom : 1, t = C.t, ships = C.ships || [], lite = K.q < 2;
  for (let i = 0; i < ships.length; i++) {
    const u = ships[i], sp = scene.sp[u.id]; if (!sp || !(u.hp > 0) || u.docked || sp.visible === false || map) continue;
    const T = cineShipsRec(K, u.id); if (!T) continue; T.seen = K.pass;
    const rot = u.rot || 0, c = Math.cos(rot), s = Math.sin(rot), len = cineShipsLen(u, sp), x = sp.x, y = sp.y, ex = x - c * len * TR.back, ey = y - s * len * TR.back;
    const speed = Math.sqrt((u.vx || 0) * (u.vx || 0) + (u.vy || 0) * (u.vy || 0)), fixed = TR.not.indexOf(u.kind) >= 0 || !!u.fixed, far = sp._sg === true, big = len > 40 || TR.noRibbon.indexOf(u.kind) >= 0;
    const kS = fixed ? 0 : speed <= TR.min ? 0 : speed >= TR.full ? 1 : (speed - TR.min) / (TR.full - TR.min); T.k += (kS - T.k) * 0.15;
    if (typeof hurtKitFlame === 'function') { const hk = hurtKitFlame(scene, u); if (hk < 1 && T.k > kS * hk) T.k = kS * hk; } /* the damage looks (src/hurtkit.js): an engine that coughs or is lost has less flame; 1 with those looks off */
    const col = cineShipsEngine(scene, K, u);
    // the ribbon
    if (!fixed && TR.noRibbon.indexOf(u.kind) < 0 && !still) { cineShipsTrailPush(T, ex, ey, t); if (T.k > 0.02) cineShipsRibbon(g, T, ex, ey, col, Math.max(len * TR.w, TR.least / zoom), T.k, lite || far); } else if (T.n) cineShipsTrailClear(T);
    // the glow under the hull, the flame and its bloom
    const own = sp._l3 === true, depth = (sp.depth || 3) - 0.1;
    if (!far && K.q >= 1) { const key = cineShipsGlowTex(scene, col, true); if (key) { const im = cineShipsImg(scene, T, 'glow', key, depth - 0.05), r = len * FL.glow; im.setPosition(x, y).setDisplaySize(r, r).setAlpha(FL.glowA).setVisible(true); } } else if (T.glow) T.glow.setVisible(false);
    if (!far && !fixed && T.k > 0.03) {
      const fk = still ? 1 : 0.86 + 0.14 * Math.sin(t / 37 + i * 2.1), kb = big ? FL.big : 1;
      const bk = cineShipsGlowTex(scene, col, false); if (bk) { const im = cineShipsImg(scene, T, 'bloom', bk, depth), r = len * FL.bloom * kb * (0.7 + 0.3 * T.k) * 2; im.setPosition(ex, ey).setDisplaySize(r, r).setAlpha(FL.bloomA * (0.35 + 0.65 * T.k)).setVisible(true); }
      if (!own) { const fkey = cineShipsFlameTex(scene, col); if (fkey) { const im = cineShipsImg(scene, T, 'flame', fkey, depth); im.setOrigin(1, 0.5).setPosition(ex + c * len * 0.04, ey + s * len * 0.04).setRotation(rot).setDisplaySize(len * FL.len * kb * T.k * fk, len * FL.wid * kb).setAlpha(0.95).setVisible(true); } } else if (T.flame) T.flame.setVisible(false); // (his own painted ships draw their own flame, which answers the stick: src/look3dpaint.js)
    } else { if (T.bloom) T.bloom.setVisible(false); if (T.flame) T.flame.setVisible(false); }
    // a blast's light on a cached picture (a painted one is lit in its own canvas)
    const b = sp._cn ? cineShipsBlastAt(K, u.x, u.y, CINESHIPS_V) : null;
    if (b && b[2] > 0 && sp._cnSrc) {
      const la = Math.atan2(b[1], b[0]) - rot, n = CINESHIPS.blast.steps, st = ((Math.round(la / (2 * Math.PI) * n) % n) + n) % n, wk = cineShipsWarmTex(scene, K, sp._cnSrc, st);
      if (wk) { const im = cineShipsImg(scene, T, 'lit', wk, (sp.depth || 3) + 0.01); im.setOrigin(sp.originX, sp.originY).setPosition(x, y).setRotation(sp.rotation).setScale(sp.scaleX, sp.scaleY).setAlpha(b[2]).setVisible(true); }
    } else if (T.lit) T.lit.setVisible(false);
    // embers on a hurt hull
    const d = cineShipsDamage(u), ne = far ? 0 : DM.embers[d] || 0;
    if (ne) { const id = typeof u.id === 'string' ? parseInt(u.id.replace(/^.*\D/, ''), 10) || 0 : +u.id || 0, tick = still ? 0 : Math.floor(t / DM.flick);
      for (let e = 0; e < ne; e++) { const hx = (cineShipsHash(id * 7.3 + e * 3.1) - 0.5) * 0.6 * len, hy = (cineShipsHash(id * 1.7 + e * 9.7) - 0.5) * 0.24 * len, fl = still ? 0.6 : cineShipsHash(id + e * 13.7 + tick * 0.618), px = x + hx * c - hy * s, py = y + hx * s + hy * c, r = Math.max(len * DM.r, 1 / zoom);
        if (fl < 0.25) continue; g2.fillStyle(DM.color, 0.35 * fl); g2.fillCircle(px, py, r * 2.4); g2.fillStyle(DM.color, 0.8 * fl); g2.fillCircle(px, py, r); g2.fillStyle(DM.hot, 0.9 * fl); g2.fillCircle(px, py, r * 0.45); } }
  }
  if (K.by.size) for (let i = 0; i < K.recs.length; i++) { const T = K.recs[i]; if (T.id !== null && T.seen !== K.pass) cineShipsFree(K, T); } // a ship that is gone, docked or hidden: its ribbon and lights go, and its record is free
}
