// THE BAYSIDE, BEFORE THE LAUNCH (card space-game-undocking-polish; Troy, 11 Dec 2026: "the ships should be visible right away; when the ceiling opens, then it is visible"; PLAY LANE ONLY, NOT FOR MAIN).
// The cruiser's bay seen from the side, in the opening's own look (src/openart.js: layers, a teal wash, amber warning light, a polished deck, haze, dark shapes near the camera). The three fighters stand on their lifts,
// lit, from the first frame; the warning lights turn; the ceiling's two leaves slide apart and space and its light come in; Hale's lift carries him up and he goes; the wing's lifts follow.
// Drawn, not loaded: no image file. This file paints (pure canvas); src/hangarplay.js has the clock and puts the picture over the flight until the top-down launch takes over (src/rearbaydraw.js).
// Units: the game's 1280 by 720 frame; the picture is BAYSIDE.OX wider on each side for a window wider than 16:9.
const BAYSIDE = {
  K: 1.5, OX: 320, DECK: 566, CEIL: 96, TOP: 44, GAP: [230, 1050],        // TOP: the hull's own top over the bay (the flight deck: a lift at its height is level with it)                  // the deck's line, the ceiling's under side, the opening in the ceiling (x from, to)
  ships: [ // where each stands: x, the scale, how far back (0 near, 1 far: dimmer, in the haze). Slot 0 is Hale's: the middle, the nearest, the biggest
    { x: 640, s: 1, back: 0 }, { x: 318, s: 0.66, back: 1 }, { x: 968, s: 0.66, back: 1 }
  ],
  T: { line: 0.5, warn: [1.2, 2.6], doors: [2.2, 4.6], lift: [4.1, 6.3], go: 6.5, lifts: [[4.1, 6.3], [6.6, 8.2], [7.8, 9.4]], goes: [6.5, 8.4, 9.6], bloom: [10.0, 10.7], join: 10.7, end: 11.6, wing: 6.6 }, // (lifts, goes: each fighter's own lift and the moment it goes: Hale, then the wing, one after the other)
  T0: null, // seconds: the deck's line, the warning lights, the ceiling, Hale's lift, his engines, the light that carries the cut, when the top-down launch takes over, the picture gone, the wing's lifts begin
  L: {}, todo: null
};
// ---------- a fighter from the side, her nose to the right: 300 long, her wheels on y = 0 ----------
BAYSIDE.fighter = (ctx, gear) => {
  const A = OPENART, body = c => { c.beginPath(); c.moveTo(150, -44); c.quadraticCurveTo(110, -60, 72, -63); c.quadraticCurveTo(40, -84, 6, -68); c.lineTo(-92, -63); c.lineTo(-124, -58); c.lineTo(-134, -52); c.lineTo(-134, -34); c.lineTo(-92, -27); c.lineTo(44, -27); c.quadraticCurveTo(118, -31, 150, -44); c.closePath(); };
  if (gear) { ctx.strokeStyle = '#3a4856'; ctx.lineWidth = 5; ctx.lineCap = 'round'; [[72, 0], [-52, 0]].forEach(([x]) => { ctx.beginPath(); ctx.moveTo(x - 4, -28); ctx.lineTo(x, -8); ctx.stroke(); ctx.fillStyle = '#10161d'; ctx.beginPath(); ctx.arc(x, -7, 7, 0, 7); ctx.fill(); ctx.fillStyle = '#5a6a7a'; ctx.beginPath(); ctx.arc(x, -7, 2.6, 0, 7); ctx.fill(); }); }
  // the tail fin and the far wing go behind the body
  let g = ctx.createLinearGradient(0, -116, 0, -58); g.addColorStop(0, '#dfe7ee'); g.addColorStop(1, '#7f92a4'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-74, -63); ctx.lineTo(-112, -116); ctx.lineTo(-142, -116); ctx.lineTo(-124, -58); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#2f7fd0'; ctx.beginPath(); ctx.moveTo(-116, -104); ctx.lineTo(-138, -104); ctx.lineTo(-135, -94); ctx.lineTo(-110, -94); ctx.closePath(); ctx.fill();
  // the engine's bell
  g = ctx.createLinearGradient(0, -56, 0, -32); g.addColorStop(0, '#6a7a8a'); g.addColorStop(0.5, '#2f3b48'); g.addColorStop(1, '#161d26'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-130, -55); ctx.lineTo(-152, -58); ctx.lineTo(-152, -30); ctx.lineTo(-130, -33); ctx.closePath(); ctx.fill();
  // the body: light from above, dark under
  ctx.save(); body(ctx); ctx.clip();
  g = ctx.createLinearGradient(0, -84, 0, -26); g.addColorStop(0, '#f1f5f8'); g.addColorStop(0.35, '#c3cfd9'); g.addColorStop(0.7, '#7d8fa0'); g.addColorStop(1, '#465564'); ctx.fillStyle = g; ctx.fillRect(-160, -120, 330, 130);
  ctx.fillStyle = '#2f7fd0'; ctx.beginPath(); ctx.moveTo(-134, -50); ctx.lineTo(96, -47); ctx.lineTo(120, -44); ctx.lineTo(96, -42); ctx.lineTo(-134, -44); ctx.fill();                       // her stripe
  ctx.fillStyle = '#0c141c'; A.rr(ctx, 26, -39, 40, 10, 4); ctx.fill();                                                                                                                     // the intake
  ctx.strokeStyle = 'rgba(10,18,28,0.4)'; ctx.lineWidth = 1; [[-96, -64, -98, -27], [-30, -66, -32, -27], [92, -58, 90, -30]].forEach(([x1, y1, x2, y2]) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); });
  ctx.fillStyle = 'rgba(12,22,34,0.8)'; ctx.font = '700 11px ui-monospace,Menlo,monospace'; ctx.fillText('07', -78, -52);
  ctx.restore();
  // the canopy: teal glass with a sheen
  g = ctx.createLinearGradient(0, -82, 0, -60); g.addColorStop(0, '#bff6f0'); g.addColorStop(0.5, '#2a9aa8'); g.addColorStop(1, '#0c3a4a'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(70, -63); ctx.quadraticCurveTo(42, -82, 12, -68); ctx.lineTo(18, -63); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(240,255,255,0.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(62, -65); ctx.quadraticCurveTo(42, -78, 22, -69); ctx.stroke();
  // the near wing, edge on, a rail under it
  g = ctx.createLinearGradient(0, -42, 0, -28); g.addColorStop(0, '#dfe7ee'); g.addColorStop(1, '#5d6e7e'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-104, -41); ctx.lineTo(34, -39); ctx.lineTo(-22, -31); ctx.lineTo(-112, -33); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#39485a'; A.rr(ctx, -66, -31, 58, 6, 3); ctx.fill(); ctx.fillStyle = '#ffb454'; ctx.fillRect(-12, -30, 4, 4);
  ctx.strokeStyle = 'rgba(250,253,255,0.75)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(150, -44); ctx.quadraticCurveTo(110, -60, 72, -63); ctx.moveTo(6, -68); ctx.lineTo(-92, -63); ctx.lineTo(-124, -58); ctx.stroke(); // the light along her back
};
// her engine: idle is a small steady glow, full is a long flame (k 0 to 1); at her place and scale already
BAYSIDE.burn = (ctx, k, t, seed) => {
  const A = OPENART, f = 0.85 + 0.15 * Math.sin(t * 11 + seed) * Math.sin(t * 6.3 + seed * 2), len = (16 + 240 * k) * f, r = 11;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(-152, 0, -152 - len, 0); g.addColorStop(0, 'rgba(235,250,255,0.95)'); g.addColorStop(0.2, 'rgba(120,220,255,0.7)'); g.addColorStop(0.6, 'rgba(60,150,255,0.25)'); g.addColorStop(1, 'rgba(40,110,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-152, -44 - r); ctx.quadraticCurveTo(-152 - len * 0.5, -44 - r * 0.6, -152 - len, -44); ctx.quadraticCurveTo(-152 - len * 0.5, -44 + r * 0.6, -152, -44 + r); ctx.fill(); ctx.restore();
  A.glow(ctx, -156, -44, 26 + 60 * k, 20 + 34 * k, '#8fdcff', (0.45 + 0.5 * k) * f); A.glow(ctx, -152, -44, 12, 10, '#ffffff', 0.9 * f);
};
// ---------- the bay ----------
BAYSIDE.wall = ctx => { // the far wall and the ceiling's under side (x from -OX - 120 to 1280 + OX + 120)
  const A = OPENART, H = BAYSIDE, L = -H.OX - 120, R = 1280 + H.OX + 120, B = H.DECK - 40, T = H.CEIL, glow = A.glow;
  let g = ctx.createLinearGradient(0, T, 0, B); g.addColorStop(0, '#184c59'); g.addColorStop(0.5, '#113b47'); g.addColorStop(1, '#0a232c'); ctx.fillStyle = g; ctx.fillRect(L, T, R - L, B - T);
  const panel = (x, y, w, h, col) => { A.rr(ctx, x, y, w, h, 8); ctx.fillStyle = col; ctx.fill(); ctx.fillStyle = 'rgba(170,245,240,0.12)'; ctx.fillRect(x + 4, y, w - 8, 2.5); ctx.fillStyle = 'rgba(0,6,12,0.35)'; ctx.fillRect(x + 4, y + h - 4, w - 8, 4); };
  for (let x = L + 10; x < R; x += 150) { panel(x, 150, 136, 120, '#1a4a57'); panel(x, 282, 136, 92, '#16404c'); panel(x, 420, 136, B - 432, '#0f2f3a'); for (let k = 0; k < 5; k++) { ctx.fillStyle = 'rgba(0,5,9,0.5)'; ctx.fillRect(x + 16, 438 + k * 14, 104, 5); } }
  ctx.fillStyle = '#0c2a35'; ctx.fillRect(L, 384, R - L, 28); ctx.fillStyle = 'rgba(150,240,235,0.18)'; ctx.fillRect(L, 384, R - L, 2);
  for (let x = L + 30; x < R; x += 60) { ctx.fillStyle = (Math.round(x / 60)) % 3 === 0 ? '#ffb454' : '#1f5562'; ctx.fillRect(x, 395, 16, 5); }
  [[116, 12, '#235262'], [132, 8, '#1b4553']].forEach(([y, h, col]) => { ctx.fillStyle = col; ctx.fillRect(L, y, R - L, h); ctx.fillStyle = 'rgba(190,255,250,0.22)'; ctx.fillRect(L, y + 1, R - L, 1.5); });
  // tall frames, a lamp strip on each, and the teal wash they give
  for (let x = L + 60; x < R; x += 300) { g = ctx.createLinearGradient(x, 0, x + 54, 0); g.addColorStop(0, '#2a6878'); g.addColorStop(0.18, '#184553'); g.addColorStop(1, '#071820'); ctx.fillStyle = g; ctx.fillRect(x, T, 54, B - T); ctx.fillStyle = '#c9fff8'; ctx.fillRect(x + 23, 170, 8, 150); glow(ctx, x + 27, 245, 190, 210, '#2ad6c8', 0.34); glow(ctx, x + 27, 245, 26, 110, '#d8fffa', 0.6); for (let y = 360; y < B; y += 60) { ctx.fillStyle = '#0a1f28'; ctx.beginPath(); ctx.arc(x + 27, y, 5, 0, 7); ctx.fill(); } }
  // the bay's name, a hose reel, pipes
  A.rr(ctx, 348, 204, 164, 56, 6); ctx.fillStyle = '#071a22'; ctx.fill(); ctx.strokeStyle = 'rgba(150,240,235,0.25)'; ctx.lineWidth = 1; ctx.stroke(); A.text(ctx, 'BAY 1', 430, 226, '700 24px ui-monospace,Menlo,monospace', '#bffcf6', 6); A.text(ctx, 'FLIGHT DECK ABOVE', 430, 248, '600 9px ui-monospace,Menlo,monospace', '#ffb454', 2);
  [[-150, 1], [1430, -1]].forEach(([x]) => { ctx.fillStyle = '#0a1c24'; ctx.beginPath(); ctx.arc(x, 330, 34, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffb454'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, 330, 24, 0, 5); ctx.stroke(); });
  // the ceiling's under side at the two ends (the opening in the middle is drawn by the stage, with its leaves)
  ctx.clearRect(L, -400, R - L, 400 + H.TOP); { const sg = ctx.createLinearGradient(0, H.TOP, 0, T); sg.addColorStop(0, '#3a5568'); sg.addColorStop(0.2, '#1c3c4a'); sg.addColorStop(1, '#0e2a35'); ctx.fillStyle = sg; } ctx.fillRect(L, H.TOP, H.GAP[0] - L, T - H.TOP); ctx.fillRect(H.GAP[1], H.TOP, R - H.GAP[1], T - H.TOP); ctx.clearRect(H.GAP[0], -400, H.GAP[1] - H.GAP[0], 400 + T); ctx.fillStyle = '#9fb3c4'; ctx.fillRect(L, H.TOP, H.GAP[0] - L, 3); ctx.fillRect(H.GAP[1], H.TOP, R - H.GAP[1], 3); for (let x = L + 40; x < R; x += 90) { if (x > H.GAP[0] - 20 && x < H.GAP[1] + 10) continue; ctx.fillStyle = '#7dffc0'; ctx.fillRect(x, H.TOP - 3, 6, 3); } ctx.fillStyle = 'rgba(170,245,240,0.25)'; ctx.fillRect(L, T - 2, H.GAP[0] - L, 2); ctx.fillRect(H.GAP[1], T - 2, R - H.GAP[1], 2);
  for (let x = L + 30; x < R; x += 110) { if (x > H.GAP[0] - 60 && x < H.GAP[1] + 10) continue; ctx.fillStyle = '#10303b'; ctx.fillRect(x, H.TOP + 8, 60, T - H.TOP - 16); ctx.fillStyle = 'rgba(170,245,240,0.15)'; ctx.fillRect(x, H.TOP + 8, 60, 1.5); }
  g = ctx.createLinearGradient(0, 330, 0, B); g.addColorStop(0, 'rgba(2,8,12,0)'); g.addColorStop(1, 'rgba(2,8,12,0.4)'); ctx.fillStyle = g; ctx.fillRect(L, 330, R - L, B - 330);
};
BAYSIDE.deck = ctx => { // the deck: polished, a lit lane, warning stripes round each lift (x as the wall's)
  const H = BAYSIDE, L = -H.OX - 120, R = 1280 + H.OX + 120, y0 = H.DECK - 40;
  const g = ctx.createLinearGradient(0, y0, 0, 720); g.addColorStop(0, '#0f2e39'); g.addColorStop(0.35, '#0a1f28'); g.addColorStop(1, '#03090d'); ctx.fillStyle = g; ctx.fillRect(L, y0, R - L, 720 - y0);
  ctx.fillStyle = '#ffb454'; ctx.globalAlpha = 0.8; ctx.fillRect(L, y0, R - L, 3); ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(0,4,8,0.6)'; ctx.lineWidth = 1.6; for (let X = L; X < R; X += 170) { ctx.beginPath(); ctx.moveTo(X, y0); ctx.lineTo(640 + (X - 640) * 2.2, 720); ctx.stroke(); } [y0 + 26, y0 + 62, y0 + 116].forEach(y => { ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(R, y); ctx.stroke(); });
  [[-320, 640], [640, 1600]].forEach(([a, b]) => { for (let x = a + 40; x < b; x += 46) { ctx.fillStyle = 'rgba(120,235,225,0.5)'; ctx.fillRect(x, H.DECK + 86, 16, 4); } });
};
// one lift: a slab with warning marks and lamps, on a column when it is up (h px above the deck); the frame's units, at the ship's own scale
BAYSIDE.lift = (ctx, x, s, h, t, on) => {
  const A = OPENART, H = BAYSIDE, y = H.DECK - (1 - s) * 44 - h, w = 250 * s;
  if (h > 2) { const g = ctx.createLinearGradient(x - 30 * s, 0, x + 30 * s, 0); g.addColorStop(0, '#1b4553'); g.addColorStop(0.5, '#3a7c8c'); g.addColorStop(1, '#123440'); ctx.fillStyle = g; ctx.fillRect(x - 26 * s, y + 14 * s, 52 * s, h); ctx.fillStyle = 'rgba(0,6,12,0.45)'; for (let yy = y + 30 * s; yy < y + h + 6; yy += 26 * s) ctx.fillRect(x - 26 * s, yy, 52 * s, 3); ctx.fillStyle = '#03090d'; ctx.beginPath(); ctx.ellipse(x, y + h + 14 * s, w * 0.52, 9 * s, 0, 0, 7); ctx.fill(); }
  A.rr(ctx, x - w / 2, y, w, 16 * s, 4 * s); ctx.fillStyle = '#1c4b59'; ctx.fill(); ctx.save(); ctx.clip(); for (let k = -20; k < 20; k++) { ctx.fillStyle = k % 2 ? '#ffb454' : '#10222a'; ctx.beginPath(); ctx.moveTo(x + k * 16 * s, y + 9 * s); ctx.lineTo(x + k * 16 * s + 8 * s, y + 9 * s); ctx.lineTo(x + k * 16 * s - 2 * s, y + 16 * s); ctx.lineTo(x + k * 16 * s - 10 * s, y + 16 * s); ctx.fill(); } ctx.restore();
  ctx.fillStyle = 'rgba(190,255,250,0.4)'; ctx.fillRect(x - w / 2 + 4, y, w - 8, 1.6);
  [-1, 1].forEach(sd => { const lx = x + sd * (w / 2 - 10 * s), a = on ? 0.45 + 0.55 * (Math.sin(t * 9 + sd) > 0 ? 1 : 0) : 0.35; ctx.fillStyle = on ? '#ffb454' : '#35d8cc'; ctx.fillRect(lx - 4 * s, y - 4 * s, 8 * s, 5 * s); A.glow(ctx, lx, y - 2 * s, 30 * s, 22 * s, on ? '#ffb454' : '#35d8cc', 0.6 * a); });
};
BAYSIDE.fore = ctx => { // near the camera: dark shapes with a thin lit edge (a crane's hook, cables, a tool cart, a rail)
  const H = BAYSIDE, L = -H.OX - 300, R = 1280 + H.OX + 300, ink = '#03080c', edge = 'rgba(90,230,220,0.5)';
  ctx.fillStyle = ink; ctx.fillRect(150, -600, 12, 780); ctx.beginPath(); ctx.moveTo(136, 180); ctx.lineTo(176, 180); ctx.lineTo(170, 214); ctx.lineTo(142, 214); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(156, 238, 20, -1.2, 2.6); ctx.stroke(); ctx.strokeStyle = edge; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(162, -600); ctx.lineTo(162, 180); ctx.stroke();
  // a tool cart at the lower left, a rail at the lower right
  ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(-420, 720); ctx.lineTo(-420, 600); ctx.lineTo(-60, 590); ctx.lineTo(40, 610); ctx.lineTo(70, 720); ctx.closePath(); ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-420, 600); ctx.lineTo(-60, 590); ctx.lineTo(40, 610); ctx.stroke();
  [[-200, 640, '#35d8cc'], [-180, 640, '#ffb454'], [-160, 640, '#35d8cc']].forEach(([x, y, col]) => { ctx.fillStyle = col; ctx.fillRect(x, y, 9, 5); OPENART.glow(ctx, x + 4, y + 2, 16, 12, col, 0.5); });
  ctx.fillStyle = ink; ctx.fillRect(1010, 660, 720, 9); [1024, 1250, 1480].forEach(x => ctx.fillRect(x, 660, 9, 70)); ctx.fillStyle = edge; ctx.globalAlpha = 0.45; ctx.fillRect(1010, 660, 720, 1.5); ctx.globalAlpha = 1;
};
BAYSIDE.space = ctx => { // what is over the ceiling: stars and a far blue cloud (1280 + 2 OX wide, 260 high)
  const A = OPENART, w = 1280 + 2 * BAYSIDE.OX; 
  A.glow(ctx, w * 0.6, 60, 420, 130, '#1c4a8a', 0.4); A.glow(ctx, w * 0.35, 120, 300, 100, '#5a2a78', 0.18);
  for (let i = 0; i < 380; i++) { const a = A.rnd(i + 11), b = A.rnd(i + 511), s = A.rnd(i + 911); ctx.fillStyle = 'rgba(' + (190 + s * 60 | 0) + ',' + (225 + s * 30 | 0) + ',255,' + (0.3 + s * 0.7) + ')'; ctx.beginPath(); ctx.arc(a * w, b * 260, s > 0.94 ? 1.7 : 0.5 + s * 0.6, 0, 7); ctx.fill(); }
};
BAYSIDE.plan = () => {
  const H = BAYSIDE, A = OPENART, K = H.K, L = H.L, W0 = -H.OX - 120, WW = 1280 + 2 * H.OX + 240, lay = (w, h, k, fn) => { const c = A.mk(w * k, h * k), x = c.getContext('2d'); x.scale(k, k); fn(x); return c; };
  const sil = (c, col) => { const t = A.mk(c.width, c.height), x = t.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, t.width, t.height); return t; };
  return [
    () => { L.wall = lay(WW, 720, K, x => { x.translate(-W0, 0); H.wall(x); }); L.deck = lay(WW, 720, K, x => { x.translate(-W0, 0); H.deck(x); }); },
    () => { const r = A.mk(L.wall.width, (720 - H.DECK + 40) * K), x = r.getContext('2d'); x.save(); x.filter = 'blur(' + 4 * K + 'px)'; x.scale(1, -0.6); x.drawImage(L.wall, 0, 0, L.wall.width, (H.DECK - 40) * K, 0, -(H.DECK - 40) * K, L.wall.width, (H.DECK - 40) * K); x.restore(); x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(0, 0, 0, r.height); g.addColorStop(0, 'rgba(0,0,0,0.8)'); g.addColorStop(0.6, 'rgba(0,0,0,0.15)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, r.width, r.height); L.refl = r; },
    () => { const mkF = gear => lay(340, 140, K * 2, x => { x.translate(170, 126); H.fighter(x, gear); }); L.ship = mkF(true); L.shipAir = mkF(false); L.shipAmber = sil(L.ship, '#ffb454'); L.shipCool = sil(L.ship, '#bfe6ff'); L.shipDark = sil(L.ship, '#06141c'); L.airCool = sil(L.shipAir, '#bfe6ff'); },
    () => { L.fore = lay(1280 + 2 * H.OX + 600, 1320, 1, x => { x.translate(H.OX + 300, 600); x.filter = 'blur(1.6px)'; H.fore(x); }); L.space = lay(1280 + 2 * H.OX, 260, K, H.space); },
    () => { H.motes = Array.from({ length: 90 }, (_, i) => ({ x: A.rnd(i + 5) * (1280 + 2 * H.OX), y: 110 + A.rnd(i + 65) * 470, r: 0.6 + A.rnd(i + 95) * 1.4, s: 3 + A.rnd(i + 125) * 8, ph: A.rnd(i + 155) * 6.3 })); const g = A.mk(256, 256), gx = g.getContext('2d'), gd = gx.createImageData(256, 256); for (let i = 0; i < gd.data.length; i += 4) { const v = 128 + (A.rnd(i * 0.37) - 0.5) * 255; gd.data[i] = gd.data[i + 1] = gd.data[i + 2] = v; gd.data[i + 3] = 255; } gx.putImageData(gd, 0, 0); L.grain = g; L.ready = true; }
  ];
};
BAYSIDE.build = n => { const H = BAYSIDE; if (!H.todo) H.todo = H.plan(); for (let i = 0; i < (n || 1) && H.todo.length; i++) H.todo.shift()(); return !H.todo.length; };
BAYSIDE.ss = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / ((b - a) || 1))); return u * u * (3 - 2 * u); };
// ---------- one frame at t seconds, onto a canvas (1280 + 2 OX) K by 720 K. o: { tower, line } the deck's words ----------
BAYSIDE.draw = (ctx, t, o) => {
  const H = BAYSIDE, A = OPENART, K = H.K, L = H.L, T = H.T, ss = H.ss, VL = -H.OX, VW = 1280 + 2 * H.OX; if (!L.ready) return;
  const warn = ss(T.warn[0], T.warn[0] + 0.3, t) * (1 - ss(T.goes[2] + 0.4, T.goes[2] + 1.2, t)), beat = warn * (0.5 + 0.5 * Math.sin(t * 7.5)), door = ss(T.doors[0], T.doors[1], t), lift = ss(T.lift[0], T.lift[1], t);
  const camY = -300 * ss(T.lift[0] + 0.3, T.lift[1] + 0.3, t), z = 1 + 0.05 * ss(0, T.doors[1], t), cx = 640, cy = 420;
  const tf = (f) => ctx.setTransform(K * z, 0, 0, K * z, K * (cx - z * cx + H.OX), K * (cy - z * cy - camY * f));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#02060a'; ctx.fillRect(0, 0, VW * K, 720 * K);
  // space over the ceiling, seen through the opening; then the wall
  tf(0.5); { const sg = ctx.createLinearGradient(0, -700, 0, 200); sg.addColorStop(0, '#02040b'); sg.addColorStop(1, '#081a30'); ctx.fillStyle = sg; ctx.fillRect(VL - 200, -700, VW + 400, 900); const sx = ((t * 4) % VW); for (let r = 0; r < 4; r++) for (let c = -1; c < 2; c++) { ctx.globalAlpha = r === 0 ? 1 : 0.85; ctx.drawImage(L.space, VL + c * VW - sx + (r % 2) * VW * 0.37, -60 - r * 250, VW, 260); } ctx.globalAlpha = 1; }
  tf(0.85); ctx.drawImage(L.wall, -H.OX - 120, 0, VW + 240, 720);
  { // the ceiling over the opening: two leaves that slide apart, warning marks on their edges, the light that comes in
    const g0 = H.GAP[0], g1 = H.GAP[1], mid = (g0 + g1) / 2, half = (g1 - g0) / 2, off = door * (half + 20);
    ctx.save(); ctx.beginPath(); ctx.rect(g0, H.TOP, g1 - g0, H.CEIL - H.TOP); ctx.clip();
    [-1, 1].forEach(sd => { const x0 = sd < 0 ? g0 - off : mid + off; ctx.fillStyle = '#16343f'; ctx.fillRect(x0, H.TOP, half, H.CEIL - H.TOP); ctx.fillStyle = '#9fb3c4'; ctx.fillRect(x0, H.TOP, half, 3); ctx.fillStyle = '#1d4553'; for (let x = x0 + 20; x < x0 + half - 30; x += 74) ctx.fillRect(x, H.TOP + 14, 50, H.CEIL - H.TOP - 26); const ex = sd < 0 ? x0 + half - 14 : x0; for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#ffb454' : '#10222a'; ctx.fillRect(ex, H.TOP + k * 10, 14, 10); } ctx.fillStyle = 'rgba(170,245,240,0.3)'; ctx.fillRect(x0, H.CEIL - 2, half, 2); });
    ctx.restore();
    if (door > 0.01) { const w = off * 2; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(14px)'; const g = ctx.createLinearGradient(0, H.CEIL, 0, H.DECK + 60); g.addColorStop(0, 'rgba(170,215,255,' + 0.34 * door + ')'); g.addColorStop(1, 'rgba(120,190,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(mid - w / 2, H.CEIL); ctx.lineTo(mid + w / 2, H.CEIL); ctx.lineTo(mid + w / 2 + 120, H.DECK + 60); ctx.lineTo(mid - w / 2 - 120, H.DECK + 60); ctx.closePath(); ctx.fill(); ctx.restore(); A.glow(ctx, mid, H.CEIL + 4, w * 0.6 + 30, 26, '#cfe8ff', 0.5 * door); }
  }
  // the warning lights on the frames: amber, turning
  if (warn > 0.01) { for (let x = -H.OX - 60 + 27; x < 1280 + H.OX; x += 300) { A.glow(ctx, x, 150, 150, 110, '#ffb454', 0.55 * beat); ctx.fillStyle = 'rgba(255,190,110,' + (0.4 + 0.6 * beat) * warn + ')'; A.rr(ctx, x - 8, 142, 16, 12, 4); ctx.fill(); const a = t * 5 + x; A.glow(ctx, x + Math.cos(a) * 70, 190 + Math.abs(Math.sin(a)) * 60, 260, 150, '#ffb454', 0.16 * warn); } }
  // the deck and what stands on it
  tf(1); ctx.drawImage(L.deck, -H.OX - 120, 0, VW + 240, 720); ctx.drawImage(L.refl, -H.OX - 120, H.DECK - 40, VW + 240, 720 - H.DECK + 40);
  A.glow(ctx, 640, H.DECK + 30, 420, 60, '#2ad6c8', 0.16); if (door > 0.01) A.glow(ctx, 640, H.DECK + 20, 380 * door + 60, 70, '#9fd0ff', 0.32 * door); if (warn > 0.01) A.glow(ctx, 640, H.DECK + 40, 700, 80, '#ffb454', 0.14 * beat);
  const put = (i, h, air, burnK, px, py, rot, alpha) => { const S = H.ships[i], s = S.s, x = S.x + (px || 0), base = H.DECK - (1 - s) * 44 - h + (py || 0), img = air ? L.shipAir : L.ship, dim = S.back ? 0.42 : 0;
    if (!air) { ctx.save(); ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(1,5,9,0.7)'; ctx.beginPath(); ctx.ellipse(x, base + 2, 140 * s, 9 * s, 0, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.translate(x, base); ctx.rotate(rot || 0); ctx.scale(s, s); ctx.globalAlpha = alpha == null ? 1 : alpha;
    BAYSIDE.burn(ctx, burnK, t, i * 3.1);
    ctx.drawImage(img, -170, -126, 340, 140);
    if (dim) { ctx.globalAlpha = dim; ctx.drawImage(L.shipDark, -170, -126, 340, 140); }
    ctx.globalCompositeOperation = 'lighter'; if (door > 0.01) { ctx.globalAlpha = 0.2 * door * (S.back ? 0.5 : 1); ctx.drawImage(air ? L.airCool : L.shipCool, -170, -126, 340, 140); } if (beat > 0.01 && !air) { ctx.globalAlpha = 0.22 * beat; ctx.drawImage(L.shipAmber, -170, -126, 340, 140); }
    ctx.restore(); };
  // the wing first (they are farther back), then Hale
  const fly = i => { const S = H.ships[i], full = H.DECK - (1 - S.s) * 44 - H.TOP - (1 - S.s) * 10, h = full * ss(T.lifts[i][0], T.lifts[i][1], t), g = Math.max(0, t - T.goes[i]);
    H.lift(ctx, S.x, S.s, h, t, warn > 0.3);
    if (g <= 0) put(i, h, false, 0.04 + 0.3 * ss(T.lifts[i][1] - 0.8, T.goes[i], t), 0, 0, 0, 1);
    else { const d = g * g * 1000 + g * 40, k = Math.min(1, g * 3); put(i, h, true, 0.4 + 0.6 * k, d, -d * 0.05 - 14 * k, -0.06 * Math.min(1, g * 2.2), 1); } };
  fly(1); fly(2);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const hz = ctx.createLinearGradient(0, 380, 0, H.DECK); hz.addColorStop(0, 'rgba(40,150,160,0)'); hz.addColorStop(1, 'rgba(40,150,160,0.2)'); ctx.fillStyle = hz; ctx.fillRect(VL - 100, 380, VW + 200, H.DECK - 380); ctx.restore(); // (the air between the wing and Hale)
  fly(0);
  // dust in the light from above, the air, the near shapes
  tf(1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; H.motes.forEach(m => { const x = ((m.x + t * m.s) % VW) + VL, y = m.y + Math.sin(t * 0.4 + m.ph) * 10, lit = door * Math.max(0, 1 - Math.abs(x - 640) / (420 * door + 1)); ctx.globalAlpha = 0.14 + 0.5 * lit; ctx.fillStyle = lit > 0.2 ? '#dfeeff' : '#aef6ee'; ctx.beginPath(); ctx.arc(x, y, m.r * (1 + lit * 0.6), 0, 7); ctx.fill(); }); ctx.restore();
  tf(1.7); ctx.drawImage(L.fore, -H.OX - 300, -600, VW + 600, 1320);
  // over all: the vignette, the light of his engines that carries the cut, the grain, the deck's words
  ctx.setTransform(K, 0, 0, K, K * H.OX, 0);
  const v = ctx.createRadialGradient(640, 350, 300, 640, 360, 820); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,2,5,0.74)'); ctx.fillStyle = v; ctx.fillRect(VL, 0, VW, 720);
  const bl = ss(T.bloom[0], T.bloom[1], t); if (bl > 0.001) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = bl; const b = ctx.createRadialGradient(980, 380, 30, 800, 380, 1100); b.addColorStop(0, '#ffffff'); b.addColorStop(0.4, '#bfe6ff'); b.addColorStop(1, '#3a78c8'); ctx.fillStyle = b; ctx.fillRect(VL, 0, VW, 720); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = bl * bl * bl; ctx.fillStyle = '#eaf6ff'; ctx.fillRect(VL, 0, VW, 720); ctx.restore(); } // (at its height the frame is all light: what fades out over the flight is light, not the bay)
  ctx.save(); ctx.globalAlpha = 0.05 * (1 - bl); ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = ctx.createPattern(L.grain, 'repeat'); ctx.fillRect(VL, 0, VW, 720); ctx.restore();
  const la = o && o.line ? ss(T.line, T.line + 0.3, t) * (1 - ss(T.line + 3.2, T.line + 3.7, t)) : 0;
  const wy = typeof tidyDeckWordsDy === 'function' ? tidyDeckWordsDy() : 0; // (the words' band began on the deck's line: DECK CONTROL was written across the warning stripes of Hale's lift; it sits under them now, src/tidy12.js)
  if (la > 0.01) { ctx.save(); ctx.globalAlpha = la; ctx.fillStyle = 'rgba(2,6,13,0.6)'; ctx.fillRect(260, 568 + wy, 760, 64); A.text(ctx, String(o.tower || '').toUpperCase(), 640, 580 + wy, '600 12px ui-monospace,Menlo,monospace', '#ffb454', 1); A.text(ctx, o.line, 640, 606 + wy, '500 22px ui-monospace,Menlo,monospace', '#e8f6ff'); ctx.restore(); }
};
