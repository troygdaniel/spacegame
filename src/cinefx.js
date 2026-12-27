// ---------- CINEMATIC BLASTS AND SHOTS: the rules (Troy, 27 Dec 2026: look B of the sampler, "Cinematic Deep Space"; the picture is src/cinefxdraw.js) ----------
// Everything that flashes, in the look of the sampler: a fireball with a white core that cools through amber to red and smoke, a thin shock ring, a lens flare on a kill, bolts as soft
// streaks with a bright core, gold sparks with a trail, the shield as a faint glass sphere. LOOKS ONLY: nothing here or in the picture file writes to the sim or reads its random numbers;
// the shake and the hit-pause are the game's own and are not touched. Pure: no Phaser, no page (tests/feat-cinefx.mjs calls these).
// Switch: the feature `cinefx` (src/feat_cinefx.js), a row under the master `cinema`; ?cinefx=0. With it off nothing of this file is asked.
//
// THE LIGHTS (for the backdrop and the finishing pass, src/cinebg*.js, which this file cannot see yet): every blast, muzzle flash, hit and spark pickup is written as a light into
//   CINEFX_LIGHTS.list   a fixed ring of CINEFX.caps.lights records, made once and used again (the oldest is replaced):
//       { on: bool, x, y: world px, r, g, b: 0..255, k: its strength when it was lit (about 0..2), a: its strength NOW (k faded; 0 when over), rad: its reach in world px,
//         t0: the effects' clock (ms) when it was lit, life: ms }
//   CINEFX_LIGHTS.n      how many are lit now          CINEFX_LIGHTS.now   the effects' clock (ms) of the last frame (the battle's: a pause holds it)
//   The picture file brings `a` up to date once a frame, so a reader needs no clock: for (L of CINEFX_LIGHTS.list) if (L.on) light(L.x, L.y, [L.r, L.g, L.b], L.a, L.rad).
//   cineFxLight(x, y, col, k, life, rad, now)   lights one. If a function CINEFX.sink is set it is ALSO handed every new light as sink(x, y, [r, g, b], k, life, rad):
//   the merge's one line is  CINEFX.sink = theSharedRegisterFunction.
// THE PALETTE AND THE SUN: cineFxPal(name) answers CINE_PALETTE[name] when a shared table of that name exists (an [r, g, b]), else this file's own (the sampler's);
//   cineFxSun() answers CINE_SUN ([x, y], a unit vector toward the light) when it exists, else the sampler's upper left.
//
//   cineFxOnRule()                 the switch (the feature and its master)
//   cineFxHash(n), cineFxPt(seed, i, salt)   the sampler's own repeatable spread (no random number of the sim)
//   cineFxClass(kind, big, sx)     what died: 0 a fighter, 1 a leader or an ace, 2 a bomber, 3 a big ship, 4 the mothership (sx: the six's own size of the kill, when it said one)
//   cineFxBoomSize(R, cls)         the blast's size (1: the sampler's fighter) from the dead ship's half length in world px and its class
//   cineFxBoltKind(b, from)        'bolt' | 'turret' | 'bomb' | 'volley' | 'lock' | null (a beam and a weapon ladder shot keep the game's own picture)
//   cineFxBoltSpec(kind, age, out) the streak's half length and half width in screen px, and how long its core is
//   cineFxRing(t, z, out)          the shock ring at t s: { r, a }          cineFxFlash(t, z, still, out)   the white flash: { r, a } (none with reduced motion)
const CINEFX = {
  pal: {                                     // the sampler's colours (look B), [r, g, b]
    flash: [255, 244, 226], fireHot: [255, 196, 120], fireRed: [230, 84, 40], amber: [255, 140, 60], teal: [40, 150, 170], smoke: [26, 18, 16],
    ember: [255, 176, 96], emberPale: [255, 228, 180], flare: [150, 226, 240], flareWarm: [255, 220, 180], ring: [255, 232, 206], ringWide: [255, 214, 170],
    ghost0: [90, 200, 210], ghost1: [255, 180, 110], ghost2: [200, 230, 255], ghost3: [70, 160, 190],
    gold: [255, 211, 122], goldSoft: [255, 196, 110], goldTrail: [255, 190, 100], pale: [255, 233, 176], sparkCore: [255, 250, 236],
    shield: [150, 232, 246], shieldGlass: [120, 220, 236], shieldRim: [230, 250, 255], hitFoe: [159, 233, 255], hitOwn: [255, 233, 176], turret: [150, 225, 255], white: [255, 255, 255]
  },
  sun: [-0.75, -0.66],                       // toward the light: the upper left, as on the sampler's planet
  caps: { add: 460, smoke: 72, booms: 10, hits: 20, flashes: 24, lights: 24, pend: 8, trail: 8, cells: 50 }, // the most of each at once (hard: the oldest is used again)
  boom: { ref: 15, min: 0.8, max: 6, screen: 4.2, cls: [1, 1.35, 1.6, 2.1, 3], ms: 2800, light: [1, 1.25, 1.5, 1.9, 2], lightMs: 900, lightRad: 230 }, // a ship's half length of `ref` world px is the sampler's fighter (size 1: a raider's picture is about 30 world px long); the class's share; its life; its light
  small: { missile: 0.8, torpedo: 0.95, pod: 0.7, rock: 0.5 }, // blasts that are not a ship's
  hit: { ms: 300, light: 0.35, lightMs: 160, lightRad: 90 },
  muzzle: { ms: 75, r: [5, 13], light: 0.3, lightMs: 90, lightRad: 70, mine: 0.8 }, // a gun's flash: ms, its radius from and to (screen px); mine: his own is dimmer (Troy, 20 Dec: "reduce the muzzle fire.. distracting")
  bolt: { len: 30, grow: 620, w: 4.5, turret: 1.5, bomb: 2.1, volley: 1.25, lock: 1.1 }, // the streak: its most length and its half width (screen px), how fast it grows from the gun (px a s), and each kind's share
  spark: { halo: 26, core: 11, dot: 3.2, trail: [8, 0.22, 1.8, 0.7], pickMs: 550, pick: [8, 26] }, // a spark: the soft halo, the bright core and the white diamond (screen px); its trail (wide, its alpha, thin, its alpha); the pickup's ring: ms, from and to (px outside his hull)
  shield: { glass: [0.05, 0.12], rim: [0.22, 0.5], sun: 0.28, sunHalf: 0.9, ripMs: 380, ripHalf: 0.9, mend: 0.35, over: 0.5 }, // the bubble: the glass's and the rim's strength (resting, and what a hit adds), the sun's highlight and its half arc, a hit's ripple, the shimmer of a mend and of the overcharge
  quality: { slow: 24, fast: 18, low: 0.5 },  // frames longer than `slow` ms (averaged) halve the embers and drop the ghosts; back up under `fast`
  sink: null                                 // the shared light hook, when the merge sets it
};
const CINEFX_LIGHTS = { list: [], n: 0, now: 0, i: 0 };
(function () { for (let i = 0; i < CINEFX.caps.lights; i++) CINEFX_LIGHTS.list.push({ on: false, x: 0, y: 0, r: 0, g: 0, b: 0, k: 0, a: 0, rad: 0, t0: -1e9, life: 0 }); })();
const cineFxOnRule = () => typeof campFeatureOn === 'function' && campFeatureOn('cinefx');
function cineFxPal(name) { const P = typeof CINE_PALETTE === 'object' && CINE_PALETTE ? CINE_PALETTE[name] : null; return P && P.length === 3 ? P : CINEFX.pal[name] || CINEFX.pal.white; }
const CINEFX_SUNBUF = [0, 0];
function cineFxSun() { // toward the light: the shared CINE_LIGHT.sun (an [x, y] or an { x, y }: the ships helper's guess of the backdrop's global) or a global CINE_SUN when there is one, else the sampler's
  const L = typeof CINE_LIGHT === 'object' && CINE_LIGHT ? CINE_LIGHT.sun : null, G = L || (typeof CINE_SUN === 'object' && CINE_SUN ? CINE_SUN : null);
  if (G) { const x = G.length >= 2 ? +G[0] : +G.x, y = G.length >= 2 ? +G[1] : +G.y; if (isFinite(x) && isFinite(y) && (x || y)) { CINEFX_SUNBUF[0] = x; CINEFX_SUNBUF[1] = y; return CINEFX_SUNBUF; } }
  return CINEFX.sun;
}
function cineFxHash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
const cineFxPt = (seed, i, salt) => cineFxHash(seed * 3.7 + i * 12.9898 + salt * 78.233);
const cineFxSmooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function cineFxClass(kind, big, sx) {
  if (kind === 'mother') return 4;
  if (big === true || kind === 'carrier' || kind === 'freighter' || kind === 'tower') return 3;
  if (sx === 3) return 4; if (sx === 2) return 2; if (sx === 1) return 1;
  return kind === 'pirateleader' || kind === 'rival' ? 1 : 0;
}
function cineFxBoomSize(R, cls) {
  const B = CINEFX.boom, c = Math.max(0, Math.min(B.cls.length - 1, cls | 0)), base = Math.max(B.min, Math.min(B.max, (+R > 0 ? +R : B.ref) / B.ref));
  return Math.min(B.max, (c >= 3 ? Math.max(base, B.cls[c]) : base * B.cls[c])); // (a big ship is big by its own length; it is never smaller than its class)
}
function cineFxBoltKind(b, from) {
  if (!b || b.dead || b.beam || b.tier > 1) return null;
  if (b.pulse) return 'volley'; if (b.lock || b.homeId) return 'lock'; if (b.pd) return 'turret';
  if (from && from.sxBomb) return 'bomb';
  return 'bolt';
}
function cineFxBoltSpec(kind, age, out) { // age: s since it left the gun (the streak grows out of the muzzle, as the sampler's does)
  const o = out || {}, K = CINEFX.bolt, k = kind === 'turret' ? K.turret : kind === 'bomb' ? K.bomb : kind === 'volley' ? K.volley : kind === 'lock' ? K.lock : 1;
  o.k = k; o.len = (kind === 'bomb' ? 0.45 : 1) * (Math.min(Math.max(0, +age || 0) * K.grow, K.len) * k + 4); o.w = K.w * k * (kind === 'bomb' ? 1.25 : 1); return o;
}
function cineFxRing(t, z, out) { const o = out || {}; o.r = 0; o.a = 0; if (!(t >= 0) || t >= 1.3) return o; o.r = 176 * z * (1 - Math.exp(-2.5 * t)); o.a = Math.pow(1 - t / 1.3, 2); return o; }
function cineFxFlash(t, z, still, out) { const o = out || {}; o.r = 0; o.a = 0; if (still || !(t >= 0) || t >= 0.18) return o; const f = 1 - t / 0.18; o.r = (64 + 520 * t) * z; o.a = f * f * 1.2; return o; }
function cineFxLight(x, y, col, k, life, rad, now) {
  const Q = CINEFX_LIGHTS, L = Q.list[Q.i]; if (!L || !isFinite(x) || !isFinite(y) || !(k > 0) || !(life > 0)) return null; Q.i = (Q.i + 1) % Q.list.length;
  L.on = true; L.x = x; L.y = y; L.r = col[0]; L.g = col[1]; L.b = col[2]; L.k = k; L.a = k; L.rad = rad > 0 ? rad : 120; L.t0 = isFinite(now) ? now : Q.now; L.life = life;
  if (typeof CINEFX.sink === 'function') { try { CINEFX.sink(x, y, col, k, life, L.rad); } catch (e) { CINEFX.sink = null; } }
  return L;
}
function cineFxLightsStep(now) { // once a frame: each light's strength now; one that is over is off
  const Q = CINEFX_LIGHTS; Q.now = now; Q.n = 0;
  for (let i = 0; i < Q.list.length; i++) { const L = Q.list[i]; if (!L.on) continue; const q = (now - L.t0) / L.life; if (!(q >= 0) || q >= 1) { L.on = false; L.a = 0; continue; } L.a = L.k * (1 - q) * (1 - q); Q.n++; }
  return Q.n;
}
function cineFxLightsOff() { const Q = CINEFX_LIGHTS; for (let i = 0; i < Q.list.length; i++) { Q.list[i].on = false; Q.list[i].a = 0; } Q.n = 0; }
