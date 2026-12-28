// ---------- MINING YOU CAN WATCH: the rules (Troy, 28 Dec 2026: mock 36 of the third look page; the picture is src/seeminingdraw.js) ----------
// A rock a laser cut used to redden, show a few dark cracks and vanish, its ore lying where it was. Now the cut can be watched: the laser throws sparks and chips back toward the ship, a hot seam
// creeps across the rock from where the beam lands as the rock's hit points go, and when they are gone the rock splits in two along the seam: the halves drift apart with the faces of the break
// still glowing, and the ore inside comes out as glowing nuggets that wait where the chunk lies and are drawn into the hold of the ship that takes it.
// LOOKS ONLY. Read: a rock's place, size, hit points and when it was last cut; the beams the scene already draws (where each starts and lands); the chunks lying about; the ships' places.
// Nothing of the sim is written and no rule reads what is drawn: how long a rock takes, what it yields, when it is gone and when its ore is taken are exactly as they were. None of the
// sim's random numbers is used (the spread is a hash of its own). Pure: no Phaser, no page (tests/feat-seemining.mjs calls these).
// Switch: the feature `seemining` (src/feat_seemining.js), a row under `cinebg` (the rocks it splits are the cinematic look's painted rocks); ?seemining=0 is the game as it was.
// EVERY SIZE HERE IS THE MOCK'S, at the mock's rock (SEEMINING.ref px in radius); a rock of the game is smaller, so each is multiplied by seeMiningScale (and the fine things, line
// weights, sparks, chips and nuggets, by no less than SEEMINING.least, so they can still be seen).
//   seeMiningOn()                       the switch (the feature and the masters over it)
//   seeMiningScale(r)                   PURE: the game's rock of hit radius r against the mock's rock          seeMiningFine(s)   PURE: the scale of the fine things
//   seeMiningSeed(id)                   PURE: a rock's own number, from its id
//   seeMiningSeam(seed, ang, a0, R)     PURE: the seam of a rock of drawn radius R: [[x, y] ...] from the rock's middle, starting where the beam lands (a0 px from the middle, on the side the beam comes from), running along `ang` through the middle to the far side, jagged
//   seeMiningTip(P, pr, out)            PURE: how far the seam has crept at the share pr of the cut: out = [x, y, whole segments]
//   seeMiningHeat(sinceCut)             PURE: how hot the seam still is this many ms after the laser was last on the rock (1 to 0)
//   seeMiningSplit(age, out)            PURE: the two halves `age` ms after the break: out = { sep, slide, hot, a, flash, flashR } (mock px; a: their strength; hot: the faces' glow)
//   seeMiningNugget(i, age, out)        PURE: nugget i at rest `age` ms after the break: out = { along, across, r, spin } (mock px from the rock's middle, along and across the seam)
//   seeMiningGlide(i, since)            PURE: nugget i `since` ms after the chunk was taken: 0 (still there) to 1 (in the hold); over 1: gone, the small flash runs to SEEMINING.nugget.flash ms more
//   seeMiningSpark(n, dir, out)         PURE: the n-th spark thrown toward dir: out = { an, v (mock px a second), life (ms) }          seeMiningRun(v, age, drag)   PURE: how far a thing thrown at v has gone after age s
//   seeMiningChip(n, dir, out)          PURE: the n-th chip: out = { an, v, r }
const SEEMINING = {
  ref: 70, fit: 1.25, least: 0.62,           // the mock's rock; a rock's drawn radius as a share of its hit radius; the fine things are never under this share of the mock's
  seam: { n: 8, far: 0.83, jit: 0.086, dark: 4, hot: 2.6, core: 1, darkCol: 0x02050a, darkA: 0.8, hotCol: 0xff7828, hotA: 0.9, coreCol: 0xffe6aa, coreA: [0.5, 0.3], flick: 0.009, cool: 700, thin: 0.55 },   // cool: ms the seam stays hot after the laser leaves; thin: the dark line's width once it is cold (a share)
  spot: { r: 40, a: 0.62, col: 0xffa046, tipR: 26, tipA: 0.6, tipCol: 0xff963c, flick: [0.8, 0.2, 0.043] },   // the light where the beam lands and at the seam's tip
  hull: { r: 30, a: 0.34, col: 0xffc882, out: 14 },                                                          // the cut's light on the ship that cuts: this far along the beam from its start
  spark: { every: 45, n: 4, v: 300, vMin: 0.4, life: [250, 400], spread: 2.4, drag: 3, len: [4, 0.03], w: 1.6, col: 0xffce82 },
  chip: { every: 300, v: [26, 50], r: [2.5, 3.5], spread: 2.2, drag: 0.7, out: 4, life: 2600, fade: 600, col: 0x887b68, dark: 0x3d3834, edge: 0xffecce, ink: 0x03060e },
  half: { sep: [5, 30], sepMs: 2600, slide: 5, hotMs: 2400, life: 3400, fade: 700, face: [7, 2], faceCol: 0xff802c, faceA: 0.9, faceCore: 0xffe8b4, faceCoreA: 0.8, flashMs: 500, flashR: [40, 60], flashA: 0.8, flashCol: 0xffd696 },
  nugget: { n: 5, gap: 16, fan: 0.5, out: [8, 20], outMs: 800, k: 0.3, r: 6.5, shrink: 2, wait: 260, glide: 1250, flash: 250, flashR: 16, fill: 0xd99a3a, ink: 0x281404, inkA: 0.9, lit: 0xffe2a0, glowK: 2.2, glowA: [0.3, 0.3], glowCol: 0xffc46e, pulse: 0.003, take: 150, max: 120000, gone: 400 },   // take: px from the chunk a ship of ours must be for the nuggets to go to it; max: ms a break is kept at most; gone: ms they fade in when nobody took them
  recent: 600,                                // ms: a rock that vanishes this soon after a cut was broken by the laser
  depth: { half: 2, glow: 3.3, lines: 3.4, hull: 4.2 }, caps: { cuts: 12, breaks: 6, sparks: 160, chips: 28, glows: 48 }
};
function seeMiningOn() { return typeof campFeatureOn === 'function' && campFeatureOn('seemining'); }
function seeMiningHash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); } // the mock's own spread (cineHash; here so the file stands alone)
function seeMiningEase(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
function seeMiningScale(r) { return (r > 0 ? r : 22) * SEEMINING.fit / SEEMINING.ref; }
function seeMiningFine(s) { return s > SEEMINING.least ? s : SEEMINING.least; }
function seeMiningSeed(id) { const n = parseInt(String(id).split('-')[1], 10); return isFinite(n) ? n : 0; }
function seeMiningSeam(seed, ang, a0, R) {
  const K = SEEMINING.seam, ax = Math.cos(ang), ay = Math.sin(ang), start = -Math.min(Math.max(+a0 || 0, 0), R * K.far), run = R * K.far - start, P = [];
  for (let j = 0; j <= K.n; j++) { const al = start + run * j / K.n, pe = j ? (seeMiningHash(j * 3.1 + 2 + seed * 0.37) - 0.5) * 2 * K.jit * R : 0; P.push([ax * al - ay * pe, ay * al + ax * pe]); }
  return P;
}
function seeMiningTip(P, pr, out) {
  out = out || [0, 0, 0]; const n = P.length - 1, q = (pr < 0 ? 0 : pr > 1 ? 1 : +pr || 0) * n, i = Math.min(n - 1, Math.floor(q)), f = q - i, a = P[i], b = P[i + 1];
  out[0] = a[0] + (b[0] - a[0]) * f; out[1] = a[1] + (b[1] - a[1]) * f; out[2] = q >= n ? n : i; return out;
}
function seeMiningHeat(since) { const c = SEEMINING.seam.cool; return !(since >= 0) ? 1 : since >= c ? 0 : 1 - since / c; }
function seeMiningSplit(age, out) {
  const H = SEEMINING.half, e = seeMiningEase(age / H.sepMs); out = out || {};
  out.sep = H.sep[0] + H.sep[1] * e; out.slide = H.slide * e; out.hot = Math.max(0, 1 - age / H.hotMs);
  out.a = !(age >= 0) || age >= H.life ? 0 : age > H.life - H.fade ? (H.life - age) / H.fade : 1;
  out.flash = age >= 0 && age < H.flashMs ? (1 - age / H.flashMs) * H.flashA : 0; out.flashR = H.flashR[0] + H.flashR[1] * Math.max(0, age) / 1000;
  return out;
}
function seeMiningNugget(i, age, out) {
  const N = SEEMINING.nugget, an = (i - 2) * N.fan + (i % 2 ? Math.PI : 0), d = (N.out[0] + N.out[1] * seeMiningEase(age / N.outMs) * (0.6 + 0.6 * seeMiningHash(i + 3))) * N.k; out = out || {};
  out.along = (i - 2) * N.gap + Math.cos(an) * d; out.across = Math.sin(an) * d; out.r = N.r + (i % 2); out.spin = Math.max(0, age) / 1000 * (0.6 + 0.4 * i) + i; return out;
}
function seeMiningGlide(i, since) { const N = SEEMINING.nugget, q = (since - i * N.wait) / N.glide; return !(since >= 0) || q <= 0 ? 0 : q >= 1 ? 1 + (since - i * N.wait - N.glide) / N.flash : seeMiningEase(q); }
function seeMiningSpark(n, dir, out) { const S = SEEMINING.spark; out = out || {}; out.an = dir + (seeMiningHash(n * 1.7 + 0.3) - 0.5) * S.spread; out.v = S.v * (S.vMin + seeMiningHash(n * 2.9 + 0.1)); out.life = S.life[0] + S.life[1] * seeMiningHash(n * 3.3 + 0.7); return out; }
function seeMiningRun(v, age, drag) { return v * (1 - Math.exp(-drag * age)) / drag; }
function seeMiningChip(n, dir, out) { const K = SEEMINING.chip; out = out || {}; out.an = dir + (seeMiningHash(n * 3.7) - 0.5) * K.spread; out.v = K.v[0] + K.v[1] * seeMiningHash(n * 2.3); out.r = K.r[0] + K.r[1] * seeMiningHash(n * 5.1); return out; }
