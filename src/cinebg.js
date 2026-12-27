// ---------- Cinematic look, part "bg": the space backdrop, the worlds and rocks, and the finishing grade (feature cinebg, a row under the master `cinema`) ----------
// Troy picked look B, "Cinematic Deep Space", of the look sampler (27 Dec 2026). This part is everything BEHIND and OVER the ships of a flying scene of the Campaign
// (a mission, the one-fight page, the Flight Lab): the nebula, the stars and the dust behind; the worlds and rocks lit from one sun; and the finishing pass on top of the world
// and under the HUD (bloom by halving, a soft-light grade toward teal and amber, a vignette, film grain). Drawing only: nothing here reads or writes the sim, and nothing here
// uses the sim's random numbers. With the switch off (CAMP.flags.cinebg, ?cinebg=0, or the master ?cinema=0) every function below gives back nothing and the game draws as it did.
// Three files: this one (the tables, the shared light, the backdrop's layers, the lights, the quality steps), src/cinebgart.js (the painters: every picture made ONCE into a
// canvas texture) and src/cinebgfx.js (the WebGL finishing pass). docs/night/cinema-27dec/bg/README.md says the same for the merger.
//
// ================= THE CONTRACT FOR THE OTHER PARTS (ships, blasts, HUD) =================
// 1. THE SHARED LIGHT AND PALETTE: one global, CINE_LOOK (below). Read it, never write it.
//      CINE_LOOK.sun      [-0.75, -0.66]         the sun's direction ON THE SCREEN (x right, y down): the light comes from the upper left. An edge whose outward normal n has
//                                                n . sun > 0 faces the light. The view never turns, so this is the world's direction too.
//      CINE_LOOK.sun3     [x, y, z] (unit)       the same light in three dimensions (z toward the viewer): what the worlds are lit with
//      CINE_LOOK.teal, .amber                    the two colours of the look as [r, g, b]   (.tealDeep, .amberDeep: their dark ends)
//      CINE_LOOK.rim      [255, 240, 214]        the warm rim light on an edge that faces the sun;   .rimCool [60, 170, 186]: the faint teal on an edge that faces away
//      CINE_LOOK.blast    [255, 176, 96]         the colour a nearby blast lights a hull with;   .space '#02050b': the black of space;   .shadow [6, 30, 40]: the tint of a hull's dark side
//      CINE_LIGHT         { sun, warm, cool, blast }: the same four under the name the ships part reads (warm = rim, cool = rimCool); the same arrays, not copies
//      cineLookHex(c)                            [r, g, b] as 0xRRGGBB (for Phaser tints)
// 2. BLOOM PICKS UP WHAT IS BRIGHT BY ITSELF. Anything drawn by the WORLD camera (not screen-fixed) whose colour is brighter than about 0.6 of white glows: an additive flame, a
//    bolt, a blast's core. You need not call anything. A dull hull does not glow. The HUD (scroll factor 0: the cz-ui camera of src/camzoom.js) is never touched by the grade or the bloom.
// 3. A LIGHT, when you want a soft glow that is not a thing you draw yourself (a muzzle flash, a blast's afterglow, an engine):
//      cineBgLight(x, y, color, strength, life, radius)
//        x, y      the place in the WORLD (px)                        color     0xRRGGBB (default: the blast's amber)
//        strength  0 to 1: its alpha at birth (over 1 widens it)       life      ms it lasts, fading as (1 - age / life) squared;  0 or less: this frame only (call it again each frame for a glow that follows a thing)
//        radius    world px (default 70)
//      It returns nothing, allocates nothing (a fixed pool of CINEBG.lights.n; when full the faintest is taken), and does nothing while the switch is off or no flying scene is up.
//      cineBgLightNear(x, y)   the strongest light as seen from a world point: [dx, dy, k] (unit direction to it, 0 to 1 strength) in ONE shared array, or null: a hull can take a second rim from it
// 4. NOTHING ELSE IS SHARED. The switch is campFeatureOn('cinebg'); cineBgOn() also says a Campaign flying scene has the backdrop up right now.
// ==========================================================================================
//   cineBgBackdrop(scene)        from the Campaign scene's create(), in place of the old backdrop: true when it made the cinematic one (false: the caller makes its own, as before)
//   cineBgTick(scene, time)      once a frame (the scene's update): scrolls the layers, twinkles the bright stars, fades the stars as the view zooms out, ages the lights, watches the frame time
//   cineBgPlace(scene, im, p, id, r)    dresses the picture of a world the scene has just made (a lit sphere in the world's own tones; src/cinebgart.js)
//   cineBgRock(scene, im, id, turn)     dresses a rock or a rock pickup (shaded and rim-lit from the same sun, whatever its turn)
//   cineBgQuality()              2 full, 1 no grain and a cheaper bloom, 0 no finishing pass (the backdrop stays): steps down by itself when frames run long; ?cinebgq=0|1|2 pins it
const CINE_LOOK = {
  sun: [-0.75, -0.66],
  sun3: (() => { const l = Math.hypot(-0.56, -0.5, 0.66); return [-0.56 / l, -0.5 / l, 0.66 / l]; })(),
  teal: [30, 104, 114], tealDeep: [4, 17, 27], tealLight: [128, 206, 204],
  amber: [176, 106, 56], amberDeep: [26, 15, 15], amberLight: [246, 200, 146],
  rim: [255, 240, 214], rimCool: [60, 170, 186], blast: [255, 176, 96], shadow: [6, 30, 40],
  space: '#02050b'
};
const CINE_LIGHT = { sun: CINE_LOOK.sun, warm: CINE_LOOK.rim, cool: CINE_LOOK.rimCool, blast: CINE_LOOK.blast }; // the same light under the name and shape the ships part reads (src/cineships.js cineShipsLight): sun [x, y], warm, cool and blast as [r, g, b]
const cineLookHex = c => ((c[0] & 255) << 16) | ((c[1] & 255) << 8) | (c[2] & 255);
const CINEBG = {
  bg: 0x02050b,                                                            // the camera's colour under everything
  // the layers behind the world, back to front (the cloud at 0.84 and the wisps at 0.6 of the sampler's strength: a fight must read over them). par: the share of the camera's move a layer takes (the sampler's numbers); span: a tile's width as a share of the longer side of the view (0: the tile's own px);
  layers: [
    { id: 'neb', key: 'cinebg-neb', par: 0.035, span: 1.5, alpha: 0.84, add: false, depth: -14, off: [140, 60], fade: -1 },   // the warped teal and amber cloud
    { id: 'wisp', key: 'cinebg-wisp', par: 0.085, span: 1.9, alpha: 0.6, add: true, depth: -13, off: [900, 300], fade: -1 }, // thin bright wisps, nearer
    { id: 'st1', key: 'cinebg-st1', par: 0.05, span: 0, alpha: 0.95, add: true, depth: -12, off: [0, 0], fade: 0 },      // 300 small stars, clustered
    { id: 'st2', key: 'cinebg-st2', par: 0.12, span: 0, alpha: 0.9, add: true, depth: -11, off: [200, 77], fade: 1 },    // 90 nearer ones
    { id: 'dust', key: 'cinebg-dust', par: 0.34, span: 0, alpha: 0.5, add: true, depth: -9, off: [61, 190], fade: 1 },   // fine dust that drifts with the camera
    { id: 'dust2', key: 'cinebg-dust2', par: 0.62, span: 0, alpha: 0.42, add: true, depth: -8, off: [333, 41], fade: 2 } // a few nearer motes
  ],
  neb: { n: 384, seed: 19 }, wisp: { n: 256, seed: 29 },
  stars: [{ n: 512, count: 300, seed: 5, warm: [255, 214, 170] }, { n: 512, count: 90, seed: 9, warm: [255, 200, 150] }],
  dust: [{ n: 512, count: 240, seed: 61, r: [0.35, 0.8], a: [0.1, 0.34] }, { n: 512, count: 46, seed: 67, r: [0.6, 1.3], a: [0.14, 0.4] }],
  bright: { n: 26, spikes: 6, seed: 41, par: 0.07, span: 1.25, depth: -10 },   // the few bright stars: the first `spikes` wear diffraction spikes; they twinkle
  lights: { n: 64, depth: 8, radius: 70, near: 52000 },                    // the pool of soft lights; near: the falloff of cineBgLightNear (the sampler's lightB)
  rock: { n: 96, turns: 16, shapes: 4, fit: 1.1 },                         // a rock's picture: px, how many turns it is baked for, how many shapes, its size against the old boulder's
  limb: { R: 420, pad: 1.03, fill: 0.2 },                                  // the Moon's limb behind the launch of 1.1 (src/m1look.js): its radius in its canvas, the canvas' half side, the cool fill on its night side (the sun is behind it)
  planet: { rMin: 56, rMax: 190, pad: 1.3, ringPad: 2.42 },                // a world's radius in its canvas (px), and the canvas' half side as a share of it (a ringed one needs room for the ring)
  // the finishing pass (src/cinebgfx.js): the sampler's numbers
  fx: {
    bloom: [0, 0.42, 0.45, 0.35],                                          // the weight of the copy at a half, a quarter, an eighth and a sixteenth of the view
    bright: [0.68, 1.0], gain: 0.8,                                                  // what counts as bright: a pixel's strongest channel from here (nothing) to here (all of it)
    warm: [255, 176, 104, 0.24], mid: [120, 150, 150, 0.04], cool: [24, 120, 150, 0.3], // the soft-light grade: upper left, the middle, lower right
    vig: 0.6, vigCol: [0, 3, 6], vigIn: 0.32, vigOut: 0.56,               // the vignette: its strength at the corner, its colour, where it starts (a share of the shorter side) and ends (of the diagonal)
    grain: 0.13, grainPx: 1.5, grainFps: 24                                // film grain: an overlay at this strength, a grain this many screen px, changing this often (never, with reduced motion)
  },
  quality: { slow: 24, fast: 14, frames: 150, hold: 600 },                 // ms a frame: over `slow` on the average of `frames` real frames steps down; back up after `hold` frames under `fast`
  addr: 'cinebgq'
};
const CINEBG_ST = { s: null, q: 2, pin: -1, near: [0, 0, 0] };             // the scene that has the backdrop up, the quality now, the address' pin
function cineBgSt(s) { const st = s && s._cinebg; return st && st.s === s && Array.isArray(st.layers) ? st : null; } // the backdrop's own record on a scene (a test's stand-in scene answers every name with something: that is not it)
function cineBgWant() { return typeof campFeatureOn === 'function' && campFeatureOn('cinebg'); }
function cineBgOn() { return !!CINEBG_ST.s && cineBgWant(); }
function cineBgReduced() { try { return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches === true; } catch (e) { return false; } }
function cineBgQuality() { return CINEBG_ST.pin >= 0 ? CINEBG_ST.pin : CINEBG_ST.q; }
function cineBgAddrQ(search) { // ?cinebgq=0|1|2: the pinned quality, or -1
  try { const s = typeof search === 'string' ? search : (typeof location === 'object' && location ? String(location.search || '') : ''), m = /[?&]cinebgq=([0-2])(?:&|#|$)/.exec(s); return m ? +m[1] : -1; } catch (e) { return -1; }
}
// ---- pure helpers (the sampler's): a hash, a seeded generator, value noise that repeats, a wrap ----
function cineHash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function cineRng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function cineSmooth(a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
function cineH2(ix, iy, seed) { let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967295; }
function cineNoise(x, y, per, seed) { // value noise that repeats every `per` cells
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, x0 = ((xi % per) + per) % per, y0 = ((yi % per) + per) % per, x1 = (x0 + 1) % per, y1 = (y0 + 1) % per;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = cineH2(x0, y0, seed), b = cineH2(x1, y0, seed), c = cineH2(x0, y1, seed), d = cineH2(x1, y1, seed);
  return (a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * v;
}
function cineFbm(x, y, per, seed, oct) { let s = 0, a = 0.5, f = 1, n = 0; for (let o = 0; o < oct; o++) { s += a * cineNoise(x * f, y * f, per * f, seed + o * 17); n += a; a *= 0.5; f *= 2; } return s / n; }
function cineWrap(v, t) { return ((v % t) + t) % t; }
// ---- the view: the game's size now (the flight may have taken the window's shape: src/fillwindow.js) ----
function cineBgView() {
  const w = typeof fillW === 'function' ? fillW() : (typeof W === 'number' ? W : 1280), h = typeof fillH === 'function' ? fillH() : (typeof H === 'number' ? H : 720);
  return { w, h, hx: typeof fillHalfX === 'function' ? fillHalfX() : 0, hy: typeof fillHalfY === 'function' ? fillHalfY() : 0 };
}
function cineBgTileSize(L, w, h, own) { return L.span > 0 ? Math.ceil(Math.max(w, h) * L.span) : own; } // PURE: a layer's tile on the screen (game px)
function cineBgGrid(w, h, t) { return { nx: Math.ceil(w / t) + 1, ny: Math.ceil(h / t) + 1 }; }             // PURE: how many copies cover the view at any offset
// ---- the layers: each a grid of plain images of one tile (no tile sprite: Phaser redraws and uploads a tile sprite's canvas every frame it moves) ----
function cineBgLayerFit(s, st, L) { // (re)makes a layer's images for the view's size
  const V = st.view, K = L.K, own = L.own, t = cineBgTileSize(K, V.w, V.h, own), G = cineBgGrid(V.w, V.h, t), need = G.nx * G.ny;
  L.t = t; L.nx = G.nx; L.ny = G.ny;
  while (L.im.length < need) { const im = s.add.image(0, 0, K.key, L.frame).setOrigin(0).setScrollFactor(0).setDepth(K.depth); if (K.add) im.setBlendMode(Phaser.BlendModes.ADD); im.alpha = K.alpha * (K.fade >= 0 ? st.fade[K.fade] : 1); L.im.push(im); }
  for (let i = 0; i < L.im.length; i++) { const im = L.im[i]; im.setVisible(i < need); if (i < need) im.setDisplaySize(t + (K.span > 0 ? 0.5 : 0), t + (K.span > 0 ? 0.5 : 0)); }
}
function cineBgLayerPut(st, L) { // places the copies for the layer's offset
  const V = st.view, t = L.t, x0 = -cineWrap(L.ox + L.K.off[0], t) + V.hx, y0 = -cineWrap(L.oy + L.K.off[1], t) + V.hy; let k = 0;
  for (let j = 0; j < L.ny; j++) for (let i = 0; i < L.nx; i++) { const im = L.im[k++]; im.x = x0 + i * t; im.y = y0 + j * t; }
}
function cineBgBrightPut(st, time) { // the 26 bright stars: wrapped on their own large tile, twinkling (still with reduced motion)
  const B = st.bright, V = st.view, tile = Math.max(V.w, V.h) * CINEBG.bright.span, T = st.still ? 0 : time / 1000, f = st.fade[2];
  for (let i = 0; i < B.length; i++) {
    const b = B[i], x = cineWrap(b.x * tile - st.bx, tile) - tile * 0.1, y = cineWrap(b.y * tile - st.by, tile) - tile * 0.1, im = b.im;
    if (x > V.w + 70 || y > V.h + 70) { if (im.visible) im.setVisible(false); continue; }
    const tw = 0.72 + 0.28 * Math.sin(T * b.sp + b.ph) * Math.sin(T * b.sp * 0.37 + b.ph * 2);
    if (!im.visible) im.setVisible(true);
    im.x = x + V.hx; im.y = y + V.hy; im.alpha = b.a * tw * f;
  }
}
function cineBgBackdrop(s) {
  if (s) s._cinePlaces = null;                                         // a new flight: the worlds are made again
  if (!cineBgWant() || !s || !s.add || !s.textures || typeof cineBgArt !== 'function') return false;
  if (!cineBgArt(s)) return false;                                      // the pictures, painted once for the game (src/cinebgart.js); false: no canvas to paint on
  const st = { s, layers: [], bright: [], lights: [], view: cineBgView(), last: null, bx: 0, by: 0, fade: [1, 1, 1], still: cineBgReduced(), dressed: [], fx: false, t: 0, ms: 0, nMs: 0, good: 0, lastReal: 0, time: 0 };
  s.cameras.main.setBackgroundColor(CINEBG.bg);
  CINEBG.layers.forEach(K => { const tex = s.textures.get(K.key), frame = tex.has('in') ? 'in' : undefined, own = tex.has('in') ? tex.get('in').width : tex.getSourceImage().width; const L = { K, im: [], ox: 0, oy: 0, t: 0, nx: 0, ny: 0, frame, own }; st.layers.push(L); cineBgLayerFit(s, st, L); cineBgLayerPut(st, L); });
  const r = cineRng(CINEBG.bright.seed);
  for (let i = 0; i < CINEBG.bright.n; i++) {
    const x = r(), y = r(), m = Math.pow(r(), 2.2), ph = r() * Math.PI * 2, sp = 0.6 + 2.4 * r(), warm = r() < 0.3, spike = i < CINEBG.bright.spikes;
    const im = s.add.image(0, 0, spike ? 'cinebg-spike' : warm ? 'cinebg-glow-warm' : 'cinebg-glow-cool').setScrollFactor(0).setDepth(CINEBG.bright.depth).setBlendMode(Phaser.BlendModes.ADD);
    const z = spike ? (26 + 44 * m) : (2.5 + 5 * m); im.setDisplaySize(z * 2, z * 2);
    st.bright.push({ x, y, ph, sp, a: spike ? 0.6 + 0.4 * m : 0.5 + 0.5 * m, im });
  }
  for (let i = 0; i < CINEBG.lights.n; i++) st.lights.push({ im: s.add.image(0, 0, 'cinebg-glow').setDepth(CINEBG.lights.depth).setBlendMode(Phaser.BlendModes.ADD).setVisible(false), on: false, x: 0, y: 0, k: 0, life: 0, age: 0, once: false });
  cineBgBrightPut(st, 0);
  s.bgLayers = []; s.bgLast = null;                                     // the old ticks (spaceBackdropTick, campWorldBackTick, the window fit) find nothing of theirs to move
  s._cinebg = st; CINEBG_ST.s = s; CINEBG_ST.pin = cineBgAddrQ(); CINEBG_ST.q = 2;
  if (s.events && s.events.once) s.events.once('shutdown', () => { if (CINEBG_ST.s === s) CINEBG_ST.s = null; if (typeof cineBgFxOff === 'function') cineBgFxOff(s); s._cinebg = null; }); // the scene object is used again on the next launch
  return true;
}
function cineBgOldBackdrop(s) { if (typeof campWorldOn === 'function' && campWorldOn() && typeof campWorldBackdrop === 'function') campWorldBackdrop(s); else if (typeof spaceBackdrop === 'function') spaceBackdrop(s, true); } // what the scene's create() makes with the switch off
function cineBgTeardown(s) { // the switch was turned off in flight (the N panel): the cinematic backdrop goes, the old one comes back, the worlds and rocks wear what they wore
  const st = cineBgSt(s); if (!st) return;
  st.layers.forEach(L => L.im.forEach(im => im.destroy())); st.bright.forEach(b => b.im.destroy()); st.lights.forEach(l => l.im.destroy());
  st.dressed.forEach(d => { const im = d.im; if (!im || !im.scene) return; im.setTexture(d.key, d.frame); im.setScale(d.sx, d.sy); im.setBlendMode(d.blend); if (d.tint !== null) im.setTint(d.tint); im._cinebg = 0; im._cineTurn = undefined; });
  if (typeof cineBgFxOff === 'function') cineBgFxOff(s);
  s._cinebg = null; if (CINEBG_ST.s === s) CINEBG_ST.s = null;
  cineBgOldBackdrop(s);
  if (s._cz && typeof fillCams === 'function') fillCams(s);
}
function cineBgTurnOn(s) { // the switch was turned on in flight: the old layers go, the cinematic backdrop comes
  (s.bgLayers || []).forEach(t => { if (t && t.destroy) { if (s.tweens && s.tweens.killTweensOf) s.tweens.killTweensOf(t); t.destroy(); } }); s.bgLayers = [];
  const places = s._cinePlaces, made = cineBgBackdrop(s); s._cinePlaces = places;   // (the backdrop forgets the worlds, as at a new flight: these are still up)
  if (!made) cineBgOldBackdrop(s);
  else (s._cinePlaces || []).forEach(c => { if (c.im && c.im.scene && cineBgDress(s, c.im, c.p, c.id, c.r)) (s.placeSets || []).forEach(P => { if (P && P.im === c.im) P.base = c.im.scaleX; }); });
}
function cineBgStep(st, real) { // the frame time's watch: a running mean of real frames; long frames step the quality down, a long run of short ones back up
  const Q = CINEBG.quality, d = real - st.lastReal; st.lastReal = real;
  if (!(d > 0 && d < 250) || (typeof document === 'object' && document && document.hidden)) return CINEBG_ST.q;
  st.ms += d; st.nMs++;
  if (st.nMs < Q.frames) return CINEBG_ST.q;
  const mean = st.ms / st.nMs; st.ms = 0; st.nMs = 0; st.mean = mean;
  if (mean > Q.slow && CINEBG_ST.q > 0) { CINEBG_ST.q--; st.good = 0; }
  else if (mean < Q.fast) { st.good += Q.frames; if (st.good >= Q.hold && CINEBG_ST.q < 2) { CINEBG_ST.q++; st.good = 0; } }
  else st.good = 0;
  return CINEBG_ST.q;
}
function cineBgTick(s, time) {
  if (!s) return;
  const want = cineBgWant(); let st = cineBgSt(s);
  if (!st) { if (want && s._cinebgWas === false && s.cameras && s.add) { s._cinebgWas = true; cineBgTurnOn(s); } else s._cinebgWas = want; return; }
  if (!want) { s._cinebgWas = false; cineBgTeardown(s); return; }
  s._cinebgWas = true;
  const cam = s.cameras.main, V = cineBgView(), dt = Math.max(0, Math.min(100, time - st.time)); st.time = time;
  if (V.w !== st.view.w || V.h !== st.view.h || V.hx !== st.view.hx || V.hy !== st.view.hy) { st.view = V; st.layers.forEach(L => cineBgLayerFit(s, st, L)); st.moved = true; }
  // the stars fade as the view zooms out (Troy, 3 Dec 2026: src/campworldback.js, switch CAMP.flags.starsfade): the game's own curve, on the stars and the dust; the cloud stays
  const f = typeof campWorldBackFadeOn === 'function' && campWorldBackFadeOn() && typeof campWorldBackFade === 'function' ? campWorldBackFade(cam.zoom) : null;
  if (f && (f[0] !== st.fade[0] || f[1] !== st.fade[1] || f[2] !== st.fade[2])) { st.fade[0] = f[0]; st.fade[1] = f[1]; st.fade[2] = f[2]; st.layers.forEach(L => { if (L.K.fade >= 0) { const a = L.K.alpha * f[L.K.fade]; for (let i = 0; i < L.im.length; i++) L.im[i].alpha = a; } }); }
  const last = st.last;
  if (last) {
    const k = typeof spaceBackdropK === 'function' ? spaceBackdropK(s._cz ? s._cz.cur : 1) : 1, dx = (cam.scrollX - last.x) * k, dy = (cam.scrollY - last.y) * k;
    if (dx || dy || st.moved) {
      for (let i = 0; i < st.layers.length; i++) { const L = st.layers[i]; L.ox = cineWrap(L.ox + dx * L.K.par, 65536); L.oy = cineWrap(L.oy + dy * L.K.par, 65536); cineBgLayerPut(st, L); }
      st.bx = cineWrap(st.bx + dx * CINEBG.bright.par, 1048576); st.by = cineWrap(st.by + dy * CINEBG.bright.par, 1048576); st.moved = false;
    }
    last.x = cam.scrollX; last.y = cam.scrollY;
  } else { st.last = { x: cam.scrollX, y: cam.scrollY }; st.layers.forEach(L => cineBgLayerPut(st, L)); }
  cineBgBrightPut(st, time);
  // the lights: age, fade, hide
  const Ls = st.lights;
  for (let i = 0; i < Ls.length; i++) {
    const l = Ls[i]; if (!l.on) continue;
    if (l.once) { if (l.seen) { l.on = false; l.im.setVisible(false); } else l.seen = true; continue; }
    l.age += dt; if (l.age >= l.life) { l.on = false; l.im.setVisible(false); continue; }
    const g = 1 - l.age / l.life; l.im.alpha = Math.min(1, l.k * g * g);
  }
  cineBgStory(s, st);
  // the finishing pass: put on the cameras once they are there (src/camzoom.js makes them after the backdrop), and told the frame's numbers
  const q = CINEBG_ST.pin >= 0 ? CINEBG_ST.pin : cineBgStep(st, typeof performance === 'object' && performance && performance.now ? performance.now() : time);
  if (typeof cineBgFxSync === 'function') cineBgFxSync(s, st, q, time);
}
// ---- the story's own scenery (Mission 1.1's first part: the Moon's limb and the far Earth of src/m1look.js, the ambush's rocks of src/m1rocks.js): found where those files keep their pictures, and dressed; nothing of theirs is changed ----
function cineBgStory(s, st) {
  const hud = s.hud; if (!hud) return;
  const V = hud.m1look, Rk = hud.m1rocks;
  if (V && V.moon && !V.moon._cinebg && V.moon.scene && typeof cineBgPlanetTexture === 'function' && typeof M1LOOK === 'object') {
    const K = CINEBG.limb, D = cineBgPlanetTexture(s, { kind: 'rock', seed: 3, r: 900 }, 'luna', K);
    if (D) { cineBgKeep(st, V.moon); V.moon.setTexture(D.key).setScale(M1LOOK.moon.r * M1LOOK.moon.limb / D.R); V.moon._cinebg = 1; }
  }
  if (V && V.earth && !V.earth._cinebg && V.earth.scene && V.places && V.places.earth && typeof cineBgPlanetTexture === 'function') {
    const D = cineBgPlanetTexture(s, V.places.earth, 'earth'), old = typeof campDiscTexture === 'function' ? campDiscTexture(s, V.places.earth, 'earth').R : 240;
    if (D) { cineBgKeep(st, V.earth); V.earth.setTexture(D.key).setScale(V.earth.scaleX * old / D.R); V.earth._cinebg = 1; }
  }
  if (Rk && Rk.ims && Rk.ims.length && typeof M1ROCKS === 'object' && typeof cineBgRockTexture === 'function') {
    const T = M1ROCKS.tex;
    for (let i = 0; i < Rk.ims.length; i++) { // these rocks turn slowly: the picture baked for the nearest turn is put on as they go, so the light stays the sun's
      const im = Rk.ims[i]; if (!im.visible) continue; const turn = cineBgRockTurn(im.rotation); if (im._cineTurn === turn) continue;
      const key = cineBgRockTexture(s, i % CINEBG.rock.shapes, turn, T.size, T.r); if (!key) break;
      if (!im._cinebg) { cineBgKeep(st, im); im._cinebg = 1; }
      im.setTexture(key); im._cineTurn = turn;
    }
  }
}
// ---- the lights ----
function cineBgLight(x, y, color, strength, life, radius) {
  const s = CINEBG_ST.s, st = cineBgSt(s); if (!st || !cineBgWant()) return;
  const Ls = st.lights, k = strength > 0 ? +strength : 1; let pick = null, low = Infinity;
  for (let i = 0; i < Ls.length; i++) { const l = Ls[i]; if (!l.on) { pick = l; break; } const v = l.once ? l.k : l.k * (1 - l.age / l.life); if (v < low) { low = v; pick = l; } }
  if (!pick) return;
  const R = (radius > 0 ? +radius : CINEBG.lights.radius) * (k > 1 ? Math.sqrt(k) : 1), im = pick.im;
  pick.on = true; pick.x = +x || 0; pick.y = +y || 0; pick.k = k; pick.life = life > 0 ? +life : 0; pick.age = 0; pick.once = !(life > 0); pick.seen = false;
  im.x = pick.x; im.y = pick.y; im.setDisplaySize(R * 2, R * 2); im.setTint(color === undefined || color === null ? cineLookHex(CINE_LOOK.blast) : color); im.alpha = Math.min(1, k); im.setVisible(true);
}
function cineBgLightNear(x, y) { // the strongest light from a world point: [dx, dy, k] in one shared array, or null
  const s = CINEBG_ST.s, st = cineBgSt(s); if (!st) return null;
  const Ls = st.lights, out = CINEBG_ST.near; let best = 0, bx = 0, by = 0;
  for (let i = 0; i < Ls.length; i++) {
    const l = Ls[i]; if (!l.on) continue;
    const g = l.once ? 1 : 1 - l.age / l.life, dx = l.x - x, dy = l.y - y, d2 = dx * dx + dy * dy, k = l.k * g * g / (1 + d2 / CINEBG.lights.near);
    if (k > best) { best = k; const d = Math.sqrt(d2) || 1; bx = dx / d; by = dy / d; }
  }
  if (best <= 0.03) return null;
  out[0] = bx; out[1] = by; out[2] = Math.min(1, best * 1.3); return out;
}
// ---- the worlds and the rocks: the scene makes its picture as it always did, then hands it here ----
function cineBgKeep(st, im) { st.dressed.push({ im, key: im.texture.key, frame: im.frame.name, sx: im.scaleX, sy: im.scaleY, blend: im.blendMode, tint: im.isTinted ? im.tintTopLeft : null }); }
function cineBgPlace(s, im, p, id, r) { // (the scene tells of every world it makes, on or off, so that the switch can be turned on in flight; with it off that is all that happens)
  if (!s || !im) return false;
  const list = s._cinePlaces || (s._cinePlaces = []); list.push({ im, p, id, r });
  return cineBgDress(s, im, p, id, r);
}
function cineBgDress(s, im, p, id, r) {
  const st = cineBgSt(s); if (!st || !im || !p || typeof cineBgPlanetTexture !== 'function') return false;
  const D = cineBgPlanetTexture(s, p, id); if (!D) return false;
  if (!im._cinebg) cineBgKeep(st, im);
  im.setTexture(D.key).setScale((r > 0 ? r : 60) / D.R).setBlendMode(Phaser.BlendModes.NORMAL).clearTint(); im._cinebg = 1;
  return true;
}
function cineBgRockTurn(turn) { const n = CINEBG.rock.turns; return ((Math.round(cineWrap(+turn || 0, Math.PI * 2) / (Math.PI * 2) * n) % n) + n) % n; } // PURE: which of the baked turns a rock's own turn is nearest
function cineBgRockShape(id) { const n = parseInt(String(id).split('-')[1], 10); return ((isFinite(n) ? n : 0) % CINEBG.rock.shapes + CINEBG.rock.shapes) % CINEBG.rock.shapes; }
function cineBgRock(s, im, id, turn) {
  const st = cineBgSt(s); if (!st || !im || im._cinebg || typeof cineBgRockTexture !== 'function') return false;
  const key = cineBgRockTexture(s, cineBgRockShape(id), cineBgRockTurn(turn)); if (!key) return false;
  cineBgKeep(st, im);
  const k = im.width / CINEBG.rock.n * CINEBG.rock.fit; im.setTexture(key).setScale(im.scaleX * k, im.scaleY * k); im._cinebg = 1;
  return true;
}
