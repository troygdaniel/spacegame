// ---------- THE EFFECTS of Mission 1's new story that are drawn over the flight: the slip drive's run (the stars streak, the belt rushes by, the glow at the screen's edge) and the still of the wreck (cards space-game-night-8dec and space-game-slip-transit-soft-dock, 7-GEN; Troy, 8 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// The story (src/m1acts.js) sets C.m1fx = { kind: 'slip' | 'still', at (the battle's clock, ms), k }; this file draws what it says, once a frame, from the scene engine (src/m1scene.js m1sceneFrame), on the HUD's camera, under the letterbox bars. The age is read off the battle's clock,
// so a held (paused) flight holds the picture too. Nothing here is a file: shapes and lines drawn with Phaser's Graphics.
//   slip   the run's own picture (there is no flash). The story keeps C.m1fx.sp (the party's speed over its top speed, 0 to 1), .s (the road gone, px) and .ang (the road's heading); the stars are streaks along the road that move back as the road is gone (four layers, the near ones faster), longer the faster
//          the run; a belt of dark rocks rushes past in the middle of the road (under the ships); a pale glow comes up at the screen's edge with the speed, and throbs while the engines spool
//   still  the dark comes down and a wreck is drawn in outline with a sweep going over it, and the readouts of the scan come up as the lines say (k): the shape of a merc, no welds, no maker, a metal that is not on file
//   m1fxFrame(scene, ms)   the frame      m1fxSlip(sp, age)   PURE: { glow, streak }      m1fxStreak(i, travel, sp, zoom) / m1fxRock(i, travel, zoom) / m1fxBelt(prog, sp)   PURE: where a star's streak and a rock of the belt are, and how thick the belt is      m1fxWreck()   PURE: the points of the wreck's outline
const M1FX = {
  streaks: 90, rocks: 16, layers: [0.35, 0.6, 1.0, 1.7], rockLayer: 2.4, span: 1700,   // the star streaks (and which layers: how much faster each moves), the rocks of the belt (nearer than the stars), and how far the pattern repeats along the road (px of screen)
  still: { dark: 0.9, fade: 1.6 },
  wreck: [[210, 0], [150, -28], [66, -44], [30, -92], [-54, -98], [-110, -62], [-152, -74], [-204, -30], [-188, -4], [-130, 6], [-104, 38], [-66, 62], [-22, 52], [8, 30], [64, 40], [132, 30], [182, 12]],   // a hull broken at the stern and torn at the nose
  readAt: { y: 405, step: 24 },   // where the readouts stand, px: under the hull, all four over the speaker's box (from 452 down the last two lay under Arjun's words about them)
  reads: ['', 'HULL SHAPE       MERC', 'WELDS            NONE', 'MAKER            NONE', 'METAL            NOT ON FILE'],
  color: { steel: 0x8aa4bd, dim: 0x3a4a5c, scan: 0x6ef0a8, text: '#9fe9ff', warn: '#ffb454', streak: 0xcfe8ff, glow: 0x7fd0ff, rock: 0x1d2733, rim: 0x4a5a6c }
};
const m1fxSS = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / ((b - a) || 1))); return u * u * (3 - 2 * u); };
const m1fxHash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7 + 7.7) * 43758.5453; return x - Math.floor(x); };   // (a fixed pseudo-random number per streak and per rock: the picture is the same every time)
function m1fxSlip(sp, age) { // PURE: how strong the glow at the edge of the screen is, and how far the streaks are drawn, for a speed share sp (0 to 1) and the seconds since the engines began to spool
  const spool = sp < 0.2 ? 0.7 + 0.3 * Math.sin(Math.max(0, age) * 11) : 1;   // (the engines' throb while they spool, gone once she is going)
  return { glow: Math.min(1, sp * 1.2) * 0.55 * spool, streak: Math.min(1, sp) };
}
function m1fxStreak(i, travel, sp, zoom) { // PURE: streak i of the stars: where it is along the road and across it (px from the middle of the screen), how long and how bright; `travel` is the road gone in world px and `zoom` the camera's: a streak goes back along the road as it is gone, the near layers faster
  const K = M1FX, f = K.layers[i % K.layers.length], lat = (m1fxHash(i, 1) - 0.5) * K.span, a0 = m1fxHash(i, 2) * K.span;
  const along = (((a0 - f * travel * Math.max(0.1, zoom)) % K.span) + K.span) % K.span - K.span / 2;
  return { along, lat, len: Math.min(460, 5 + sp * 250 * f), alpha: Math.min(0.9, (0.08 + 0.62 * sp) * (0.45 + 0.55 * f / 1.7)), w: f > 1.2 ? 2 : 1 };
}
function m1fxRock(i, travel, zoom) { // PURE: rock i of the belt: where it is (px from the middle of the screen along and across the road), its size and turn
  const K = M1FX, lat = (m1fxHash(i, 3) - 0.5) * K.span * 0.9, a0 = m1fxHash(i, 4) * K.span;
  const along = (((a0 - K.rockLayer * travel * Math.max(0.1, zoom)) % K.span) + K.span) % K.span - K.span / 2;
  return { along, lat, r: 12 + m1fxHash(i, 5) * 54, rot: m1fxHash(i, 6) * 6.283 + travel * 0.0006 * (m1fxHash(i, 7) - 0.5) * 4 };
}
const m1fxBelt = (prog, sp) => m1fxSS(0.06, 0.22, prog) * (1 - m1fxSS(0.72, 0.9, prog)) * m1fxSS(0.25, 0.6, sp);   // PURE: how thick the belt is, by the share of the road gone and the speed: nothing at the ends, nothing when she is slow
const m1fxWreck = () => M1FX.wreck.map(p => p.slice());
function m1fxMake(scene, St, kind) {
  const g = scene.add.graphics().setScrollFactor(0).setDepth(kind === 'slip' ? 148 : 55), o = { kind, g, texts: [] };
  if (kind === 'slip') o.rg = scene.add.graphics().setScrollFactor(0).setDepth(3.2);   // (the rocks of the belt go by UNDER the ships)
  if (kind === 'still') {
    o.title = scene.add.text(W / 2, 134, 'WRECKAGE SCAN', uiFont(15, M1FX.color.text, { fontStyle: 'bold', letterSpacing: 3 })).setOrigin(0.5).setScrollFactor(0).setDepth(56).setAlpha(0);
    o.reads = M1FX.reads.map((t, i) => i ? scene.add.text(W / 2 - 150, M1FX.readAt.y + i * M1FX.readAt.step, t, uiFont(15, i === 4 ? M1FX.color.warn : M1FX.color.text, { fontStyle: 'bold' })).setOrigin(0, 0.5).setScrollFactor(0).setDepth(56).setAlpha(0) : null);
  }
  St.fx = o; return o;
}
function m1fxClear(St) { const o = St.fx; if (!o) return; [o.g, o.rg, o.title].concat(o.reads || []).forEach(x => { if (x && x.destroy) try { x.destroy(); } catch (e) { /* gone */ } }); St.fx = null; }
function m1fxFrame(scene, ms) {
  const C = scene && scene.camp; if (!C || typeof m1sceneState !== 'function') return;
  const St = m1sceneState(scene), fx = C.m1fx;
  if (!fx || !scene.add || !scene.add.graphics) { if (St.fx) m1fxClear(St); return; }
  if (fx.kind === 'slip' && typeof cineslipOwns === 'function' && cineslipOwns(scene)) { if (St.fx) m1fxClear(St); return; }   // (the cinematic look draws the slip itself: src/cineslip.js, switch cineslip)
  if (St.fx && St.fx.kind !== fx.kind) m1fxClear(St);
  const o = St.fx || m1fxMake(scene, St, fx.kind), g = o.g, age = Math.max(0, (C.t - fx.at) / 1000);
  const fw = typeof fillW === 'function' ? fillW() : W, oy = typeof fillOy === 'function' ? fillOy() : 0, L = W / 2 - fw / 2 - 4, T = -oy - 4, WW = fw + 8, HH = H + 2 * oy + 8;
  g.clear();
  if (fx.kind === 'slip') {
    const sp = fx.sp > 0 ? fx.sp : 0, cam = scene.cameras && scene.cameras.main, zoom = cam && cam.zoom > 0 ? cam.zoom : 0.5, cx = W / 2, cy = H / 2, ang = fx.ang || 0, dx = Math.cos(ang), dy = Math.sin(ang), K = M1FX, trav = fx.s || 0;
    const sl = m1fxSlip(sp, age), prog = fx.D > 0 ? Math.max(0, Math.min(1, trav / fx.D)) : 0, belt = m1fxBelt(prog, sp), rg = o.rg;
    if (rg) rg.clear();
    if (sl.streak > 0.01) for (let i = 0; i < K.streaks; i++) {
      const q = m1fxStreak(i, trav, sl.streak, zoom), px = cx + dx * q.along - dy * q.lat, py = cy + dy * q.along + dx * q.lat;
      g.lineStyle(q.w, K.color.streak, q.alpha); g.beginPath(); g.moveTo(px, py); g.lineTo(px + dx * q.len, py + dy * q.len); g.strokePath();                                 // the star: a line trailing back along the road
      if (q.len > 30) { g.lineStyle(q.w + 1, 0xffffff, Math.min(1, q.alpha * 1.1)); g.beginPath(); g.moveTo(px, py); g.lineTo(px + dx * q.len * 0.22, py + dy * q.len * 0.22); g.strokePath(); } // its bright head
    }
    if (rg && belt > 0.01) for (let i = 0; i < K.rocks; i++) {
      const q = m1fxRock(i, trav, zoom), px = cx + dx * q.along - dy * q.lat, py = cy + dy * q.along + dx * q.lat; if (px < -q.r - 40 || px > W + q.r + 40 || py < -q.r - 40 || py > H + q.r + 40) continue;
      const pts = []; for (let j = 0; j < 7; j++) { const a = q.rot + j * 6.283 / 7, rr = q.r * (0.72 + 0.4 * m1fxHash(i, 10 + j)); pts.push({ x: px + Math.cos(a) * rr, y: py + Math.sin(a) * rr }); }
      rg.fillStyle(K.color.rock, 0.92 * belt); rg.fillPoints(pts, true); rg.lineStyle(2, K.color.rim, 0.8 * belt); rg.strokePoints(pts, true);
      if (sl.streak > 0.3) { rg.lineStyle(Math.max(1, q.r / 14), K.color.streak, 0.18 * belt * sl.streak); rg.beginPath(); rg.moveTo(px, py); rg.lineTo(px + dx * q.r * 5 * sl.streak, py + dy * q.r * 5 * sl.streak); rg.strokePath(); } // (a smear behind a rock at speed)
    }
    if (sl.glow > 0.01) { for (let j = 0; j < 6; j++) { const a = sl.glow * 0.34 * (1 - j / 6), t = 12 + j * 0; g.fillStyle(K.color.glow, a); g.fillRect(L, T + j * t, WW, t); g.fillRect(L, T + HH - (j + 1) * t, WW, t); g.fillRect(L + j * t, T, t, HH); g.fillRect(L + WW - (j + 1) * t, T, t, HH); } } // the pale glow of the engines at the edge of the screen
    return;
  }
  const dark = M1FX.still.dark * m1fxSS(0, M1FX.still.fade, age); g.fillStyle(0x02060d, dark).fillRect(L, T, WW, HH);
  const k = fx.k | 0, cx = W / 2 + 20, cy = H / 2 - 36, sc = 1.35, pts = m1fxWreck().map(p => ({ x: cx + p[0] * sc, y: cy + p[1] * sc })), a = m1fxSS(0.4, 1.8, age);
  g.fillStyle(0x0e1722, 0.95 * a); g.lineStyle(2, M1FX.color.steel, a); g.beginPath(); g.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(p => g.lineTo(p.x, p.y)); g.closePath(); g.fillPath(); g.strokePath();
  g.lineStyle(1, M1FX.color.dim, 0.9 * a); [[-110, -40, -150, -40], [-60, 10, 130, 10], [-30, -60, 60, -60]].forEach(l => { g.beginPath(); g.moveTo(cx + l[0] * sc, cy + l[1] * sc); g.lineTo(cx + l[2] * sc, cy + l[3] * sc); g.strokePath(); }); // the plating
  g.lineStyle(2, 0xffb454, 0.85 * a * (0.5 + 0.5 * Math.sin(age * 3))); g.strokeRect(cx + 38 * sc, cy - 26 * sc, 62 * sc, 36 * sc); // the piece the scan stops on
  const sw = ((age * 0.45) % 1), sx = cx - 215 * sc + sw * 430 * sc; g.lineStyle(2, M1FX.color.scan, 0.8 * a); g.beginPath(); g.moveTo(sx, cy - 120 * sc); g.lineTo(sx, cy + 90 * sc); g.strokePath(); g.fillStyle(M1FX.color.scan, 0.08 * a).fillRect(sx - 26, cy - 120 * sc, 26, 210 * sc);
  if (o.title) o.title.setAlpha(a);
  (o.reads || []).forEach((t, i) => { if (t) t.setAlpha(k >= i ? m1fxSS(0, 0.6, age) : 0); });
}
