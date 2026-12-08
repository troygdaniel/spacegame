// ---------- THE EFFECTS of Mission 1's new story that are drawn over the flight: the slip drive's streaks and flash, and the still of the wreck (cards space-game-night-8dec, 7-GEN; Troy, 8 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// The story (src/m1acts.js) sets C.m1fx = { kind: 'slip' | 'still', at (the battle's clock, ms), k }; this file draws what it says, once a frame, from the scene engine (src/m1scene.js m1sceneFrame), on the HUD's camera, under the letterbox bars. The age is read off the battle's clock,
// so a held (paused) flight holds the picture too. Nothing here is a file: shapes and lines drawn with Phaser's Graphics.
//   slip   streaks from the middle of the screen that lengthen, and a white flash that peaks at M1ACTS.flash.peak seconds (the mercenaries are taken away at that moment) and is gone at M1ACTS.flash.end
//   still  the dark comes down and a wreck is drawn in outline with a sweep going over it, and the readouts of the scan come up as the lines say (k): no cockpit, no seat, no life support, no signal in
//   m1fxFrame(scene, ms)   the frame      m1fxSlip(age)   PURE: { flash, streak } at an age in seconds      m1fxWreck()   PURE: the points of the wreck's outline
const M1FX = {
  streaks: 64,
  still: { dark: 0.9, fade: 1.6 },
  wreck: [[210, 0], [150, -28], [66, -44], [30, -92], [-54, -98], [-110, -62], [-152, -74], [-204, -30], [-188, -4], [-130, 6], [-104, 38], [-66, 62], [-22, 52], [8, 30], [64, 40], [132, 30], [182, 12]],   // a hull broken at the stern and torn at the nose
  reads: ['', 'COCKPIT          NONE', 'SEAT             NONE', 'LIFE SUPPORT     NONE', 'SIGNAL IN        NONE'],
  color: { steel: 0x8aa4bd, dim: 0x3a4a5c, scan: 0x6ef0a8, text: '#9fe9ff', warn: '#ffb454' }
};
const m1fxSS = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / ((b - a) || 1))); return u * u * (3 - 2 * u); };
function m1fxSlip(age) { // the streaks grow for the first stretch; the flash comes up to its peak and goes down
  const K = typeof M1ACTS === 'object' ? M1ACTS.flash : { peak: 1.5, end: 3.2 };
  const flash = age < K.peak ? 0.95 * m1fxSS(0.4, K.peak, age) : 0.95 * (1 - m1fxSS(K.peak, K.end, age));
  return { flash, streak: m1fxSS(0, K.peak, age) * (1 - m1fxSS(K.peak, K.end, age) * 0.6) };
}
const m1fxWreck = () => M1FX.wreck.map(p => p.slice());
function m1fxMake(scene, St, kind) {
  const g = scene.add.graphics().setScrollFactor(0).setDepth(kind === 'slip' ? 148 : 141), o = { kind, g, texts: [] };
  if (kind === 'still') {
    o.title = scene.add.text(W / 2, 134, 'WRECKAGE SCAN', uiFont(15, M1FX.color.text, { fontStyle: 'bold', letterSpacing: 3 })).setOrigin(0.5).setScrollFactor(0).setDepth(142).setAlpha(0);
    o.reads = M1FX.reads.map((t, i) => i ? scene.add.text(W / 2 - 150, 452 + i * 24, t, uiFont(15, i === 4 ? M1FX.color.warn : M1FX.color.text, { fontStyle: 'bold' })).setOrigin(0, 0.5).setScrollFactor(0).setDepth(142).setAlpha(0) : null);
  }
  St.fx = o; return o;
}
function m1fxClear(St) { const o = St.fx; if (!o) return; [o.g, o.title].concat(o.reads || []).forEach(x => { if (x && x.destroy) try { x.destroy(); } catch (e) { /* gone */ } }); St.fx = null; }
function m1fxFrame(scene, ms) {
  const C = scene && scene.camp; if (!C || typeof m1sceneState !== 'function') return;
  const St = m1sceneState(scene), fx = C.m1fx;
  if (!fx || !scene.add || !scene.add.graphics) { if (St.fx) m1fxClear(St); return; }
  if (St.fx && St.fx.kind !== fx.kind) m1fxClear(St);
  const o = St.fx || m1fxMake(scene, St, fx.kind), g = o.g, age = Math.max(0, (C.t - fx.at) / 1000);
  const fw = typeof fillW === 'function' ? fillW() : W, oy = typeof fillOy === 'function' ? fillOy() : 0, L = W / 2 - fw / 2 - 4, T = -oy - 4, WW = fw + 8, HH = H + 2 * oy + 8;
  g.clear();
  if (fx.kind === 'slip') {
    const s = m1fxSlip(age), cx = W / 2, cy = H / 2;
    for (let i = 0; i < M1FX.streaks; i++) { const a = i / M1FX.streaks * Math.PI * 2 + (i % 5) * 0.011, r0 = 60 + (i * 37 % 140), r1 = r0 + s.streak * (420 + (i * 53 % 380)); g.lineStyle(1 + (i % 3), 0xcfe8ff, 0.12 + 0.5 * s.streak); g.beginPath(); g.moveTo(cx + Math.cos(a) * r0 * (0.4 + s.streak), cy + Math.sin(a) * r0 * (0.4 + s.streak)); g.lineTo(cx + Math.cos(a) * r1 * 1.6, cy + Math.sin(a) * r1 * 1.6); g.strokePath(); }
    if (s.flash > 0.01) g.fillStyle(0xffffff, s.flash).fillRect(L, T, WW, HH);
    return;
  }
  const dark = M1FX.still.dark * m1fxSS(0, M1FX.still.fade, age); g.fillStyle(0x02060d, dark).fillRect(L, T, WW, HH);
  const k = fx.k | 0, cx = W / 2 + 20, cy = H / 2 - 36, sc = 1.35, pts = m1fxWreck().map(p => ({ x: cx + p[0] * sc, y: cy + p[1] * sc })), a = m1fxSS(0.4, 1.8, age);
  g.fillStyle(0x0e1722, 0.95 * a); g.lineStyle(2, M1FX.color.steel, a); g.beginPath(); g.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(p => g.lineTo(p.x, p.y)); g.closePath(); g.fillPath(); g.strokePath();
  g.lineStyle(1, M1FX.color.dim, 0.9 * a); [[-110, -40, -150, -40], [-60, 10, 130, 10], [-30, -60, 60, -60]].forEach(l => { g.beginPath(); g.moveTo(cx + l[0] * sc, cy + l[1] * sc); g.lineTo(cx + l[2] * sc, cy + l[3] * sc); g.strokePath(); }); // the plating
  g.lineStyle(2, 0xffb454, 0.85 * a * (0.5 + 0.5 * Math.sin(age * 3))); g.strokeRect(cx + 38 * sc, cy - 26 * sc, 62 * sc, 36 * sc); // the place where a cockpit would be: bare plating
  const sw = ((age * 0.45) % 1), sx = cx - 215 * sc + sw * 430 * sc; g.lineStyle(2, M1FX.color.scan, 0.8 * a); g.beginPath(); g.moveTo(sx, cy - 120 * sc); g.lineTo(sx, cy + 90 * sc); g.strokePath(); g.fillStyle(M1FX.color.scan, 0.08 * a).fillRect(sx - 26, cy - 120 * sc, 26, 210 * sc);
  if (o.title) o.title.setAlpha(a);
  (o.reads || []).forEach((t, i) => { if (t) t.setAlpha(k >= i ? m1fxSS(0, 0.6, age) : 0); });
}
