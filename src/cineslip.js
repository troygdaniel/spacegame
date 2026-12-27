// ---------- Cinematic look, part "slip": the slip drive as a set piece (feature cineslip, a row under the master `cinema`; Troy, 27 Dec 2026: "make the slip drive execution gorgeous") ----------
// The slip drive is a fast trip along a road (src/m1acts.js; the opening jump of the lean 1.1, src/m11slip.js). This file is its PICTURE in look B of the sampler (teal and amber, soft glow, a lens
// flare), in place of the thin lines of src/m1fx.js, for EVERY slip of the game. Drawing only: it reads the run the sim already has (when the spool began, when the go was, the curve's three times, the
// road's heading, who is in the party) and writes nothing to the battle; it uses no random number of the sim. With the switch off (CAMP.flags.cineslip, ?cineslip=0, the master ?cinema=0, ?juice=0)
// nothing here is made and the old picture is drawn as it was.
// FOUR BEATS, each a pure function of the battle's clock (so a held flight holds the picture, and a test can ask for any moment):
//   SPOOL   the count: a ring of light gathers at the nose of his fighter and of the cruiser, the engine's ribbon draws in and brightens, a low amber glow comes up on the hulls, motes of dust
//           drift toward his bow, the stars begin to stretch
//   PUNCH   CINESLIP.punch of the way up the push: a flash and a lens streak at the bow, a thin shock ring left behind on the road, the stars pulled out into long streaks from a point far ahead
//   SLIP    a tunnel of streaking light, teal with amber filaments, slow bands rolling back past the party, a far light ahead; every ship of the party a long ribbon; the tunnel sways a little
//   DROP    CINESLIP.drop of the way down the stop: the streaks snap back to points, a hard flash, an expanding ring where she came out, the place resolving out of the glare, the engines flaring
//           while the last of the speed comes off, and then nothing: the quiet
// REDUCED MOTION (campMomentsStill): no flash (a soft rise and fall instead), no streaking, no bands, no sway, no ring: the tunnel is a still glow that fades in and out, the ribbons stay.
// SMOOTH: every picture is painted ONCE into a canvas texture; every sprite is made once a scene and reused (fixed pools, no allocation in a frame); it steps down by itself when frames run long.
// SHARED LOOK: the palette and the sun come from the backdrop part's global CINE_LOOK (src/cinebg.js: .teal, .tealLight, .amber, .amberLight, .rim, .sun) when it is there at merge time, else from
// the sampler's own numbers below (CINESLIP.look). The tunnel is drawn by the camera under the world (cz-bg, src/camzoom.js) and the ships' light by the world's camera, so the backdrop part's bloom
// and grade take them too; only the hard flash is on the HUD's camera.
// A piece of src/campjuice.js for its frame hook (so no line of the scene is touched); src/m1fx.js asks cineslipOwns before it draws its own lines.
//   cineslipOn()              the switch (and its master)             cineslipOwns(scene)        this file draws the slip in that scene (the old lines are not drawn)
//   cineslipRead(C)           the run the sim has, or null: ONE shared object { at, go, up, hold, down, total, V, ang, end, spool, lead, open }
//   cineslipBeat(R, t, still) PURE: what is drawn at t ms of the battle's clock: ONE shared object { beat, spool, sp, s, tunnel, stretch, punch, drop, ringP, ringD, age, over }
//   cineslipStreak(i, travel, sp, out)  PURE: streak i of the tunnel, in the tunnel's own frame (x along the road, y across it, px from the middle of the screen): { x, y, rot, len, a, kind }
const CINESLIP = {
  punch: 0.363, drop: 0.637,          // the punch is where the speed has reached 0.3 of its top on the way up (the smoothstep's 0.363), the drop where it has fallen to 0.3 on the way down
  after: 2.4,                         // s after the drop the last of it is gone
  tunnel: [0.2, 0.62],                // the tunnel comes in between these shares of the top speed
  far: 1500, near: 340, span: 2500, fan: 0.85,   // px: how far ahead of the middle of the screen the streaks come from; the nearest and the range of their distance from it; rad: half the fan they fill
  streaks: 150, filaments: 14, bands: 4, motes: 22, ships: 8,
  layers: [0.5, 0.8, 1.2, 1.8], len: 330, drift: 40,
  flash: { punch: 5, drop: 3.2, screen: [0.14, 0.42] },   // how fast each flash dies (per s), and how much light the punch and the drop add to the whole screen (the rest of the glare is a glow at the bow)
  ring: { punch: [30, 620, 2.2, 2.6], drop: [40, 900, 2.0, 1.7] },   // a shock ring: its radius at birth and its growth (world px), how fast it grows and fades (per s)
  sway: [14, 1.3, 8, 0.9],            // px and rad/s: the tunnel sways across the road, and along it
  sound: { spool: [0.05, 160, 1500], punch: [0.2, 3200, 150], rush: [0.05, 420, 900], drop: [0.22, 2600, 120] },   // each: its volume, and the filter's sweep (Hz): a swelling whine, a thump, the rush, the boom of the stop
  quality: { slow: 26, frames: 45 },  // ms a frame, averaged over this many frames of a run: over it, half the streaks and no bands for the rest of the run
  depth: { tunnel: -3, ribbon: 2.9, light: 7.8, screen: 149 },
  look: { teal: [30, 104, 114], tealLight: [128, 206, 204], tealDeep: [4, 17, 27], amber: [176, 106, 56], amberLight: [246, 200, 146], rim: [255, 240, 214], wisp: [46, 150, 160], fil: [226, 150, 84], space: [2, 5, 11] }
};
const CINESLIP_R = { at: 0, go: null, up: 1, hold: 1, down: 1, total: 3, V: 0, ang: 0, end: null, spool: 3.4, lead: '', open: false, skipped: false, ids: null };
const CINESLIP_B = { beat: '', spool: 0, sp: 0, s: 0, tunnel: 0, stretch: 0, punch: 0, drop: 0, ringP: -1, ringD: -1, sP: 0, sD: 0, age: 0, over: true };
const CINESLIP_Q = { x: 0, y: 0, rot: 0, len: 0, a: 0, kind: 0 };
function cineslipOn() { return typeof campFeatureOn === 'function' && campFeatureOn('cineslip'); }
function cineslipOwns(scene) { return cineslipOn() && !!scene && !!scene.juice && scene.juice.ok === true && !(typeof campJuiceAddrOff === 'function' && campJuiceAddrOff()) && !CINESLIP_PART.dead && !!scene.textures && typeof scene.textures.createCanvas === 'function'; }
const cineslipSS = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / ((b - a) || 1))); return u * u * (3 - 2 * u); };
const cineslipHash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7 + 3.3) * 43758.5453; return x - Math.floor(x); };
const cineslipCol = n => { const L = typeof CINE_LOOK === 'object' && CINE_LOOK && Array.isArray(CINE_LOOK[n]) ? CINE_LOOK[n] : CINESLIP.look[n]; return ((L[0] & 255) << 16) | ((L[1] & 255) << 8) | (L[2] & 255); };
function cineslipRead(C) {
  const M = C && C.m1; if (!M) return null; const R = CINESLIP_R;
  const o = typeof m11slipState === 'function' ? m11slipState(C) : null;
  if (o) { R.at = o.at; R.go = o.go; R.up = o.up; R.hold = o.hold; R.down = o.down; R.total = o.total; R.V = o.V; R.ang = o.ang; R.end = o.end; R.spool = o.spool; R.open = true; R.skipped = o.skipped; R.ids = o.ids;
    R.lead = (M.open && M.open.stick) || (C.cockpit && C.cockpit.id) || (C.carrier ? C.carrier.id : ''); if (!(R.end != null && C.t - R.end > CINESLIP.after * 1000 + 400)) return R; }
  const S = M.slip; if (!S || S.at == null) return null;
  const P = S.plan, K = typeof M1ACTS === 'object' && M1ACTS.slip ? M1ACTS.slip : null;
  R.at = S.at; R.go = S.go; R.up = P ? P.up : K ? K.up : 4; R.hold = P ? P.hold : K ? K.hold : 4; R.down = P ? P.down : K ? K.down : 4.6; R.total = R.up + R.hold + R.down; R.V = P ? P.V : 0; R.ang = S.ang || 0;
  R.end = S.phase === 'done' ? (C.cues && C.cues.slipend != null ? C.cues.slipend : C.t) : null; R.spool = K ? K.spool : 3.4; R.open = false; R.ids = S.ids;
  R.skipped = R.end != null && S.go != null && (R.end - S.go) / 1000 < R.total - 0.1;
  R.lead = (C.cockpit && C.by[C.cockpit.id] ? C.cockpit.id : '') || (C.carrier ? C.carrier.id : '');
  if (S.go != null && !P) return null;   // (a go with no road: nothing travelled)
  if (R.end != null && C.t - R.end > CINESLIP.after * 1000 + 400) return null;
  return R;
}
function cineslipCurve(R, age, B) { // the speed's share of its top and the way gone (px) at `age` s from the go: the curve of src/m1acts.js m1actTransitAt, with nothing made
  const t = Math.max(0, age), d0 = R.up + R.hold;
  if (t >= R.total) { B.sp = 0; B.s = R.V * (R.up / 2 + R.hold + R.down / 2); }
  else if (t <= R.up) { const u = t / R.up; B.sp = u * u * (3 - 2 * u); B.s = R.V * R.up * (u * u * u - u * u * u * u / 2); }
  else if (t <= d0) { B.sp = 1; B.s = R.V * (R.up / 2 + (t - R.up)); }
  else { const w = (t - d0) / R.down; B.sp = 1 - w * w * (3 - 2 * w); B.s = R.V * (R.up / 2 + R.hold + R.down * (w - w * w * w + w * w * w * w / 2)); }
}
function cineslipBeat(R, t, still) {
  const B = CINESLIP_B, K = CINESLIP; B.beat = ''; B.spool = 0; B.sp = 0; B.s = 0; B.tunnel = 0; B.stretch = 0; B.punch = 0; B.drop = 0; B.ringP = -1; B.ringD = -1; B.sP = 0; B.sD = 0; B.age = 0; B.over = true;
  if (!R) return B;
  if (R.go == null) { if (R.end != null) return B; B.over = false; B.beat = 'spool'; B.spool = cineslipSS(0, R.spool, (t - R.at) / 1000); B.stretch = 0.16 * B.spool; return B; }
  let age = (t - R.go) / 1000; const tP = K.punch * R.up, tD0 = R.up + R.hold + K.drop * R.down;
  const cut = R.skipped && R.end != null ? (R.end - R.go) / 1000 : -1, tD = cut >= 0 ? Math.min(cut, tD0) : tD0;   // (Enter: the drop is where it was cut)
  B.age = age; if (age > tD + K.after) return B;
  B.over = false; B.spool = 1;
  cineslipCurve(R, cut >= 0 && age >= cut ? R.total : age, B); const sNow = B.s, spNow = B.sp;
  cineslipCurve(R, tP, B); B.sP = B.s; cineslipCurve(R, cut >= 0 ? R.total : tD, B); B.sD = B.s; B.s = sNow; B.sp = spNow;
  const p = age - tP, d = age - tD, T = cineslipSS(K.tunnel[0], K.tunnel[1], B.sp);
  B.tunnel = d >= 0 ? T * Math.exp(-d * (still ? 2 : 9)) : cut >= 0 && age < tP ? 0 : T;
  B.stretch = d >= 0 ? 0 : Math.max(0.16, cineslipSS(0.02, 0.3, B.sp));
  if (cut >= 0 && cut < tP) { B.punch = 0; } else B.punch = p >= 0 ? Math.exp(-p * (still ? 1.2 : K.flash.punch)) * (still ? 0.3 : 1) : 0.3 * cineslipSS(-0.3, 0, p) * (still ? 0.5 : 1);
  B.drop = d >= 0 ? Math.exp(-d * (still ? 1.2 : K.flash.drop)) * (still ? 0.3 : 1) : 0;
  B.ringP = p >= 0 && !still && !(cut >= 0 && cut < tP) ? p : -1; B.ringD = d >= 0 && !still ? d : -1;
  B.beat = d >= 1.1 ? 'quiet' : d >= -0.08 ? 'drop' : p < -0.3 ? 'spool' : p < 0.5 ? 'punch' : 'slip';
  return B;
}
function cineslipStreak(i, travel, sp, out) { // streak i: it comes from a point CINESLIP.far px ahead of the middle of the screen and runs back past the party, faster and longer the nearer its layer
  const K = CINESLIP, Q = out || CINESLIP_Q, fil = i >= K.streaks, f = fil ? 0.65 : K.layers[i % K.layers.length], phi = (cineslipHash(i, 1) - 0.5) * 2 * K.fan * (fil ? 0.7 : 1);
  const r = K.near + ((((cineslipHash(i, 2) * K.span + travel * f) % K.span) + K.span) % K.span), c = Math.cos(phi), s = Math.sin(phi);
  Q.x = K.far - r * c; Q.y = r * s; Q.rot = Math.atan2(s, -c);
  Q.len = (fil ? 3 : 1) * (5 + sp * K.len * f * (0.45 + 0.55 * r / K.far));
  Q.a = (fil ? 0.8 : 0.3 + 0.6 * f / 1.8) * cineslipSS(K.near, K.near + 260, r) * (1 - cineslipSS(K.near + K.span - 300, K.near + K.span, r));
  Q.kind = fil ? 2 : cineslipHash(i, 5) < 0.16 ? 1 : 0;
  return Q;
}
// ---- the pictures, painted once ----
function cineslipTex(scene, key, w, h, paint) {
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, w, h), ctx = tex && tex.getContext ? tex.getContext() : null; if (!ctx) return '';
  paint(ctx, w, h); if (tex.refresh) tex.refresh(); return key;
}
function cineslipArt(scene) {
  const rgb = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')', L = CINESLIP.look;
  cineslipTex(scene, 'cineslip-streak', 256, 16, (c, w, h) => { // a streak: a bright head at the right, a long tail to the left, soft across
    const im = c.createImageData(w, h), d = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / (w - 1), v = (y + 0.5) / h * 2 - 1, along = u < 0.9 ? Math.pow(u / 0.9, 2.2) : 1 - cineslipSS(0.9, 1, u), across = Math.exp(-v * v * 5.5) * (1 - Math.abs(v)), o = (y * w + x) * 4;
      d[o] = d[o + 1] = d[o + 2] = 255; d[o + 3] = Math.round(255 * along * across); }
    c.putImageData(im, 0, 0); });
  cineslipTex(scene, 'cineslip-glow', 256, 256, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.12, 'rgba(255,255,255,0.72)'); g.addColorStop(0.35, 'rgba(255,255,255,0.24)'); g.addColorStop(0.7, 'rgba(255,255,255,0.05)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  cineslipTex(scene, 'cineslip-ring', 512, 512, (c, w) => { // a soft thin ring of radius 220
    const im = c.createImageData(w, w), d = im.data;
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const r = Math.hypot(x - w / 2 + 0.5, y - w / 2 + 0.5), e = (r - 220) / 7, a = Math.exp(-e * e) + 0.22 * Math.exp(-Math.abs(r - 220) / 22) * (r < 220 ? 1 : 0.5), o = (y * w + x) * 4; d[o] = d[o + 1] = d[o + 2] = 255; d[o + 3] = Math.round(255 * Math.min(1, a)); }
    c.putImageData(im, 0, 0); });
  cineslipTex(scene, 'cineslip-flare', 512, 32, (c, w, h) => { // the lens streak: thin, wide, bright in the middle
    const im = c.createImageData(w, h), d = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = Math.abs(x / (w - 1) * 2 - 1), v = Math.abs((y + 0.5) / h * 2 - 1), a = Math.pow(1 - u, 2.4) * Math.exp(-v * v * 14) + 0.5 * Math.exp(-u * u * 60) * Math.exp(-v * v * 3), o = (y * w + x) * 4; d[o] = d[o + 1] = d[o + 2] = 255; d[o + 3] = Math.round(255 * Math.min(1, a)); }
    c.putImageData(im, 0, 0); });
  cineslipTex(scene, 'cineslip-veil', 256, 256, (c, w) => { // the tunnel's floor: deep teal in the middle, the black of space at the rim
    const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w * 0.71); g.addColorStop(0, rgb(L.tealDeep, 0.9)); g.addColorStop(0.45, rgb([3, 11, 19], 0.94)); g.addColorStop(1, rgb(L.space, 0.98)); c.fillStyle = g; c.fillRect(0, 0, w, w); });
}
function cineslipMake(s) {
  const K = CINESLIP, D = K.depth, V = { st: [], bands: [], motes: [], rib: [], glow: [], q: 2, ms: 0, n: 0, go: -1 };
  cineslipArt(s);
  const im = (key, depth, sf, add) => { const o = s.add.image(0, 0, key).setDepth(depth).setVisible(false); if (sf === 0) o.setScrollFactor(0); if (add) o.setBlendMode('ADD'); return o; };
  V.veil = im('cineslip-veil', D.tunnel - 0.3, 0, false);
  V.far = im('cineslip-glow', D.tunnel - 0.2, 0, true);
  for (let i = 0; i < K.bands; i++) V.bands.push(im('cineslip-ring', D.tunnel - 0.1, 0, true).setTint(cineslipCol('wisp')));
  for (let i = 0; i < K.streaks + K.filaments; i++) { const q = cineslipStreak(i, 0, 0), o = im('cineslip-streak', D.tunnel, 0, true).setOrigin(0.9, 0.5); o.setTint(q.kind === 2 ? cineslipCol('fil') : q.kind === 1 ? cineslipCol('amberLight') : i % 5 === 0 ? 0xffffff : cineslipCol('tealLight')); V.st.push(o); }
  for (let i = 0; i < K.ships; i++) { V.rib.push(im('cineslip-streak', D.ribbon, 1, true).setOrigin(0.9, 0.5)); V.glow.push(im('cineslip-glow', D.light, 1, true)); }
  for (let i = 0; i < K.motes; i++) V.motes.push(im('cineslip-glow', D.light, 1, true).setTint(i % 3 ? cineslipCol('tealLight') : cineslipCol('amberLight')));
  V.bow = [im('cineslip-ring', D.light, 1, true), im('cineslip-ring', D.light, 1, true)];
  V.ringP = im('cineslip-ring', D.ribbon, 1, true).setTint(cineslipCol('tealLight')); V.ringD = im('cineslip-ring', D.light, 1, true).setTint(cineslipCol('rim'));
  V.flash = im('cineslip-glow', D.light + 0.1, 1, true); V.flare = im('cineslip-flare', D.light + 0.1, 1, true).setTint(cineslipCol('tealLight')); V.flare2 = im('cineslip-flare', D.light + 0.1, 1, true).setTint(cineslipCol('amberLight'));
  V.eng = im('cineslip-glow', D.light, 1, true).setTint(cineslipCol('amberLight'));
  V.screen = s.add.rectangle(W / 2, H / 2, W, H, cineslipCol('tealLight'), 0).setScrollFactor(0).setDepth(D.screen).setBlendMode('ADD').setVisible(false);
  V.all = [V.veil, V.far, V.ringP, V.ringD, V.flash, V.flare, V.flare2, V.eng, V.screen].concat(V.bands, V.st, V.rib, V.glow, V.motes, V.bow);
  return V;
}
function cineslipHide(V) { if (!V || !V.shown) return; for (let i = 0; i < V.all.length; i++) V.all[i].setVisible(false); V.shown = false; }
const cineslipUnit = (C, id) => (C.carrier && C.carrier.id === id ? C.carrier : C.by[id]) || null;
function cineslipLen(s, u) { const sp = s.sp && s.sp[u.id]; return sp && sp.displayWidth > 0 ? Math.max(sp.displayWidth, sp.displayHeight) : u.kind === 'carrier' ? 180 : 60; }
function cineslipFrame(s, dt) {
  const C = s.camp, J = s.juice; let V = J.cineslip;
  const R = cineslipOwns(s) ? cineslipRead(C) : null, still = typeof campMomentsStill === 'function' && campMomentsStill(), B = cineslipBeat(R, C.t, still);
  if (B.over) { cineslipHide(V); return; }
  if (!V) V = J.cineslip = cineslipMake(s);
  if (!V.shown) { for (let i = 0; i < V.all.length; i++) V.all[i].setVisible(false); V.shown = true; }
  const K = CINESLIP, T = B.tunnel, age = (C.t - R.at) / 1000, ca = Math.cos(R.ang), sa = Math.sin(R.ang);
  if (V.go !== R.go) { V.go = R.go; V.q = 2; V.ms = 0; V.n = 0; }   // (a new run: full quality again)
  if (T > 0.3 && dt > 0) { V.ms += Math.min(100, dt); V.n++; if (V.n >= K.quality.frames) { if (V.ms / V.n > K.quality.slow) V.q = 1; V.ms = 0; V.n = 0; } }
  // ---- the tunnel, under the world ----
  const fw = typeof fillW === 'function' ? fillW() : W, fh = typeof fillH === 'function' ? fillH() : H, cx = fw / 2 + (typeof fillHalfX === 'function' ? fillHalfX() : 0), cy = fh / 2 + (typeof fillHalfY === 'function' ? fillHalfY() : 0);
  const swy = still ? 0 : K.sway[0] * Math.sin(age * K.sway[1]) * T, swx = still ? 0 : K.sway[2] * Math.sin(age * K.sway[3] + 1) * T, ox = cx + ca * swx - sa * swy, oy = cy + sa * swx + ca * swy;
  const show = Math.max(T, B.stretch * 0.9);
  V.veil.setVisible(T > 0.004); if (T > 0.004) { V.veil.setPosition(cx, cy).setDisplaySize(fw * 1.5, fh * 1.5).setAlpha(Math.min(1, T * 1.1)); }
  V.far.setVisible(T > 0.004); if (T > 0.004) { const fx = Math.min(fw, fh) * 0.62; V.far.setPosition(ox + ca * fx, oy + sa * fx).setScale(6.4 + 0.5 * Math.sin(age * 2.1)).setTint(cineslipCol('tealLight')).setAlpha(0.6 * T); }
  const travel = still ? 0 : B.s * 0.9 + age * K.drift, n = V.q > 1 ? V.st.length : V.st.length >> 1;
  for (let i = 0; i < V.st.length; i++) {
    const o = V.st[i]; if (i >= n && i < K.streaks || !(show > 0.01) || still) { o.setVisible(false); continue; }
    const q = cineslipStreak(i, travel, B.sp, CINESLIP_Q), wob = q.kind === 2 ? 26 * Math.sin(age * 0.9 + i) : 0, lx = q.x, ly = q.y + wob, a = q.a * (q.kind === 2 ? T : show);
    if (!(a > 0.01)) { o.setVisible(false); continue; }
    o.setVisible(true).setPosition(ox + ca * lx - sa * ly, oy + sa * lx + ca * ly).setRotation(q.rot + R.ang).setScale(q.len / 230, q.kind === 2 ? 0.3 : 0.16 + 0.22 * (K.layers[i % 4] / 1.8)).setAlpha(Math.min(1, a));
  }
  for (let i = 0; i < V.bands.length; i++) {
    const o = V.bands[i]; if (V.q < 2 || still || !(T > 0.02)) { o.setVisible(false); continue; }
    const r = K.near + ((((i / V.bands.length) * K.span + B.s * 0.32 + age * 240) % K.span) + K.span) % K.span, a = 0.3 * T * cineslipSS(K.near, K.near + 500, r) * (1 - cineslipSS(K.near + K.span - 500, K.near + K.span, r));
    o.setVisible(a > 0.004).setPosition(ox + ca * K.far, oy + sa * K.far).setScale(r / 220).setAlpha(a);
  }
  // ---- the party's light, in the world ----
  const ids = R.ids || [], lead = cineslipUnit(C, R.lead) || C.carrier, spK = B.spool, glowUp = 0.5 * spK * (1 - T) * (B.beat === 'spool' || B.beat === 'punch' ? 1 : 0);
  let k = 0;
  const one = u => { if (!u || !(u.hp > 0) || k >= K.ships) return; const len = cineslipLen(s, u), ux = Math.cos(u.rot), uy = Math.sin(u.rot), big = u.kind === 'carrier' || u.kind === 'freighter', rb = V.rib[k], gl = V.glow[k]; k++;
    const rl = R.go == null ? len * (1.5 - 0.8 * spK) : len * (0.7 + (big ? 3.2 : 5.5) * B.sp), ra = R.go == null ? 0.25 + 0.6 * spK : Math.min(1, 0.55 + 0.6 * B.sp) * (B.sp > 0.02 ? 1 : 0);
    rb.setVisible(ra > 0.01).setPosition(u.x - ux * len * 0.42, u.y - uy * len * 0.42).setRotation(u.rot).setScale(rl / 230, (big ? 0.26 : 0.34) * len / 16 * (R.go == null ? 1 - 0.45 * spK : 1)).setTint(u === lead ? 0xffffff : cineslipCol('tealLight')).setAlpha(ra);
    const ga = glowUp + 0.3 * B.punch + 0.25 * B.drop; gl.setVisible(ga > 0.01).setPosition(u.x, u.y).setScale(len / 256 * 2.6).setTint(cineslipCol('amberLight')).setAlpha(Math.min(1, ga)); };
  if (ids.length) for (let i = 0; i < ids.length; i++) one(cineslipUnit(C, ids[i])); else { one(lead); if (C.carrier !== lead) one(C.carrier); const f = C.by['freighter-t1']; if (R.open && f) one(f); }
  for (; k < K.ships; k++) { V.rib[k].setVisible(false); V.glow[k].setVisible(false); }
  const ll = lead ? cineslipLen(s, lead) : 60, lx = lead ? Math.cos(lead.rot) : 1, ly = lead ? Math.sin(lead.rot) : 0, bx = lead ? lead.x + lx * ll * 0.18 : 0, by = lead ? lead.y + ly * ll * 0.18 : 0;
  // the ring that gathers at the nose (his fighter's, and the cruiser's), until the punch
  const gather = B.beat === 'spool' || (B.beat === 'punch' && B.ringP < 0);
  for (let i = 0; i < 2; i++) { const u = i ? (C.carrier !== lead ? C.carrier : null) : lead, o = V.bow[i]; if (!u || !gather || !(u.hp > 0)) { o.setVisible(false); continue; }
    const len = cineslipLen(s, u), rr = len * (i ? 0.45 : 1) * (still ? 0.5 : 2.4 - 2.0 * spK), pulse = still ? 1 : 0.8 + 0.2 * Math.sin(age * (5 + 9 * spK));
    o.setVisible(true).setPosition(u.x + Math.cos(u.rot) * len * 0.18, u.y + Math.sin(u.rot) * len * 0.18).setScale(rr / 220).setTint(i ? cineslipCol('amberLight') : cineslipCol('tealLight')).setAlpha(Math.min(1, cineslipSS(0, 0.25, spK) * (0.35 + 0.65 * spK) * pulse)); }
  // motes of dust drawn to his bow while it spools
  for (let i = 0; i < V.motes.length; i++) { const o = V.motes[i]; if (!gather || still || !lead) { o.setVisible(false); continue; }
    const kk = (age * (0.35 + 0.3 * spK) + cineslipHash(i, 7)) % 1, a0 = cineslipHash(i, 8) * 6.283, r0 = (120 + 300 * cineslipHash(i, 9)) * (1 - kk * kk), a = Math.sin(Math.PI * kk) * (0.25 + 0.75 * spK) * 0.9;
    o.setVisible(a > 0.02).setPosition(bx + Math.cos(a0 + kk * 0.9) * r0, by + Math.sin(a0 + kk * 0.9) * r0).setScale(0.035 + 0.03 * cineslipHash(i, 10)).setAlpha(a); }
  // the punch and the drop: a flash and a lens streak at the bow, a ring left on the road
  const fl = Math.max(B.punch, B.drop), zoom = s.cameras && s.cameras.main && s.cameras.main.zoom > 0 ? s.cameras.main.zoom : 1, px = 1 / zoom;
  V.flash.setVisible(fl > 0.01 && !!lead); V.flare.setVisible(fl > 0.02 && !!lead && !still); V.flare2.setVisible(fl > 0.02 && !!lead && !still);
  if (fl > 0.01 && lead) { V.flash.setPosition(bx, by).setScale((1.4 + 6.5 * fl) * px).setAlpha(Math.min(1, fl * 1.1));
    V.flare.setPosition(bx, by).setScale((0.6 + 2.6 * fl) * px, (0.5 + 0.7 * fl) * px).setAlpha(Math.min(1, fl)); V.flare2.setPosition(bx - 60 * px * fl, by + 3 * px).setScale((0.3 + 1.1 * fl) * px, 0.35 * px).setAlpha(0.6 * fl); }
  const ring = (o, d, Q, sAt) => { if (d < 0 || !lead) { o.setVisible(false); return; } const a = Math.exp(-d * Q[3]) * 0.85; if (!(a > 0.01)) { o.setVisible(false); return; }
    const back = B.s - sAt, r = Q[0] + Q[1] * (1 - Math.exp(-d * Q[2])); o.setVisible(true).setPosition(bx - ca * back, by - sa * back).setScale(r / 220).setAlpha(a); };
  ring(V.ringP, B.ringP, K.ring.punch, B.sP); ring(V.ringD, B.ringD, K.ring.drop, B.sD);
  // the engines flare while the last of the speed comes off
  const ea = B.ringD >= 0 && lead ? Math.min(1, B.sp * 3.2) * 0.85 : 0; V.eng.setVisible(ea > 0.01); if (ea > 0.01) V.eng.setPosition(lead.x - lx * ll * 0.5, lead.y - ly * ll * 0.5).setScale(ll / 256 * (2.2 + 2 * ea)).setAlpha(ea);
  // the sound of it, once each a run (the game's own effects path: its volume, its mute)
  if (V.sndGo !== R.at) { V.sndGo = R.at; V.snd = 0; }
  if (typeof campJuiceSound === 'function' && typeof burst === 'function' && typeof tone === 'function') {
    const S = K.sound;
    if (!(V.snd & 1) && R.go == null && (C.t - R.at) < 400) { V.snd |= 1; campJuiceSound(t => { burst(t, R.spool, S.spool[0], 'bandpass', S.spool[1], S.spool[2], 2.2, R.spool * 0.92); tone(t, 'sine', 52, 96, R.spool, S.spool[0] * 0.8); }); }
    if (!(V.snd & 2) && B.ringP >= 0 && B.ringP < 0.3) { V.snd |= 2; campJuiceSound(t => { burst(t, 1.0, S.punch[0], 'lowpass', S.punch[1], S.punch[2], 0.8); tone(t, 'sine', 170, 36, 0.8, S.punch[0]); burst(t + 0.25, Math.max(0.5, R.hold + R.up * 0.6), S.rush[0], 'bandpass', S.rush[1], S.rush[2], 0.7, 0.5); }); }
    if (!(V.snd & 4) && B.ringD >= 0 && B.ringD < 0.3) { V.snd |= 4; campJuiceSound(t => { burst(t, 1.3, S.drop[0], 'lowpass', S.drop[1], S.drop[2], 0.8); tone(t, 'sine', 58, 30, 1.2, S.drop[0]); tone(t, 'triangle', 880, 220, 0.5, S.drop[0] * 0.25); }); }
  }
  // the whole screen takes the light of the two flashes
  const sa2 = Math.min(0.9, K.flash.screen[0] * B.punch * B.punch + K.flash.screen[1] * Math.pow(B.drop, 1.6)); V.screen.setVisible(sa2 > 0.004); if (sa2 > 0.004) V.screen.setFillStyle(cineslipCol('tealLight'), sa2);
}
const CINESLIP_PART = {
  id: 'cineslip', flag: 'cineslip',
  reset(s) { s.juice.cineslip = null; },
  idle(s) { if (s && s.juice && s.juice.cineslip) cineslipHide(s.juice.cineslip); },
  frame(s, dt) { cineslipFrame(s, dt); }
};
if (typeof campJuicePart === 'function') campJuicePart(CINESLIP_PART);
