// THE OPENING'S PICTURES (card space-game-amazing-opening; Troy, 11 Dec 2026; PLAY LANE ONLY, NOT FOR MAIN). Drawn, not loaded: no image file.
// Layered 2D with the lighting of the rendered corridor still (card space-game-opening-corridor-test): bright lamp panels, a teal wash on the walls, amber from the briefing door, a polished floor, haze, dark shapes near the camera.
// Two places: OUTSIDE (the sky, the planet, the cruiser side-on with her engines lit) and INSIDE (one long strip: the airlock, the corridor, the ready room where Hale, Pim and Noor stand, the briefing door).
// Everything is painted once onto layers (canvases); src/openstage.js slides the layers past each other. The crew are still pictures (src/crewbody.js); nothing here moves a person.
// Units: the game's own 1280 by 720. A layer is painted through a context already scaled by K (px per unit).
const OPENART = { W: 1280, H: 720, M: 140, WALLB: 554, CEIL: 147, FEET: 600, TALL: 312, FW: 0.8, FF: 2 }; // FW: how far the far wall slides for 1 px of camera; FF: the same for the shapes near the camera
OPENART.mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
OPENART.rr = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
OPENART.glow = (c, x, y, rx, ry, col, a) => { c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore(); };
OPENART.rnd = n => { const x = Math.sin(n * 127.1 + 11.3) * 43758.5453; return x - Math.floor(x); };
OPENART.text = (c, s, x, y, font, col, sp) => { c.save(); c.font = font; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; try { if (sp != null && 'letterSpacing' in c) c.letterSpacing = sp + 'px'; } catch (e) {} c.fillText(s, x + (sp ? sp / 2 : 0), y); c.restore(); };

// ================= INSIDE: where things are =================
// The camera's x is the world x of the screen's left edge, for what stands at the crew's depth. A thing on the far wall seen at screen x sx when the camera is at cam has wall x = sx + FW * cam.
OPENART.INT = (() => {
  const camA = -260, camR = 1760, camO = 2629, f = 0.8, at = (sx, cam) => sx + f * cam;
  return {
    camA, camR, camO,                                   // the camera at the airlock, in the ready room, at the briefing door
    X0: -560, X1: 3760,                                 // the far wall's ends (wall x)
    air: { x: at(525, camA), y: 196, w: 230 },          // the airlock's inner door
    win1: { x: 760, y: 212, w: 270, h: 210, r: 46 },    // a window in the corridor
    stores: { x: 1240, y: 250, w: 150 },                // a shut door
    ring: { x: at(84, camR), w: 62 },                   // the frame where the ready room begins (Hale stands by it)
    win: { x: at(352, camR), y: 212, w: 270, h: 210, r: 46 }, // the ready room's window
    comm: { x: at(704, camR), y: 214, w: 188, h: 118 }, // the comm screen (Arjun)
    lockers: { x: at(924, camR), y: 214, w: 236, n: 5 },
    door: { x: at(1252, camR), y: 232, w: 170 },        // the briefing room's door, open
    ribs: [-520, -200, 150, 600, 1100, 2052, 2590, 2880, 3300, 3640],
    lamps: [-330, 317, 895, 1315, 1760, 2200, 2500, 3200],          // lamp panels in the ceiling (wall x)
    crew: [ // world x of the feet; the light on each: [rim on the left, rim on the right, the place's colour]
      { id: 'hale', x: camR + 232, pose: 'stand', light: ['#2fd8cc', '#ffc27a', '#dfe9e8'] },
      { id: 'pim', x: camR + 962, pose: 'stand', light: ['#7fece4', '#ffb050', '#e6e6dc'] },
      { id: 'noor', x: camR + 1086, pose: 'hip', flip: true, light: ['#48cfc6', '#ffa840', '#ece4d4'] }
    ]
  };
})();
// the name plates on the corridor's far wall (AIRLOCK 2, C-02 STORES, READY ROOM: the painter's sign(), below), wall x as OPENART.INT: { x, y (the plate's middle), w, h }. The painter draws them here, and the speech bubble keeps off them
// (src/corrscene.js corrKeep, src/talkbubble.js tbOpeningKeep; night 13 Dec, a watch-through: in the corridor scene at the stores Hale's bubble lay over READY ROOM and the stores' plate)
OPENART.signs = () => { const I = OPENART.INT, a = I.air; return { air: { x: a.x + a.w / 2, y: a.y - 50, w: 132, h: 24 }, stores: { x: I.stores.x + I.stores.w / 2, y: I.stores.y - 34, w: 150, h: 24 }, ring: { x: I.ring.x + I.ring.w + 96, y: 178, w: 140, h: 24 } }; };
OPENART.signRects = () => { const S = OPENART.signs(), o = {}; Object.keys(S).forEach(k => { o[k] = { x: S[k].x - S[k].w / 2, y: S[k].y - S[k].h / 2, w: S[k].w, h: S[k].h }; }); return o; }; // as rectangles, wall x, by the same names

// ---------- the crew: one lit picture each, with the light of the place on it ----------
OPENART.person = (who, K) => {
  const A = OPENART, st = CREWLOOK.TOONS9[1], p = CREWLOOK.BYID[who.id], Hh = A.TALL * (who.k || 1), b = CREWBODY.box(p, Hh), c = A.mk(b.w * K, b.h * K), x = c.getContext('2d'), L = who.light;
  x.scale(K, K); CREWBODY.draw(x, st, p, b.ox, b.oy, Hh, { pose: who.pose, flip: who.flip }); x.setTransform(1, 0, 0, 1, 0, 0);
  const sil = col => { const t = A.mk(c.width, c.height), tx = t.getContext('2d'); tx.drawImage(c, 0, 0); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = col; tx.fillRect(0, 0, t.width, t.height); return [t, tx]; };
  const [tint, tx] = sil(L[2]); const g = tx.createLinearGradient(0, c.height * 0.3, 0, c.height); g.addColorStop(0, 'rgba(10,28,38,0)'); g.addColorStop(1, 'rgba(10,28,38,0.5)'); tx.globalCompositeOperation = 'source-atop'; tx.fillStyle = g; tx.fillRect(0, 0, c.width, c.height);
  const fg = tx.createLinearGradient(0, 0, 0, c.height * 0.42); fg.addColorStop(0, 'rgba(255,255,255,0.92)'); fg.addColorStop(0.7, 'rgba(255,255,255,0.8)'); fg.addColorStop(1, 'rgba(255,255,255,0)'); tx.fillStyle = fg; tx.fillRect(0, 0, c.width, c.height * 0.42); // (the head keeps its own colours, so a face reads clean: the place's colour comes in below the collar)
  x.globalCompositeOperation = 'multiply'; x.drawImage(tint, 0, 0); x.globalCompositeOperation = 'source-over';
  [[-1, L[0]], [1, L[1]]].forEach(([sd, col]) => { const [r, rx] = sil(col); rx.globalCompositeOperation = 'destination-out'; rx.drawImage(c, -sd * (sd > 0 ? 2.6 : 1.7) * K, 0.8 * K); x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = sd > 0 ? 0.85 : 0.5; x.drawImage(r, 0, 0); x.restore(); });
  return { c, b, who, K };
};
// the crew on a layer whose x = 0 is world x ox: a soft shadow at the feet, the picture, and the same picture upside down in the floor
OPENART.putCrew = (ctx, people, ox) => {
  const A = OPENART;
  people.forEach(P => { const { b, who } = P, fx = who.x - ox, fy = A.FEET + (who.dy || 0);
    ctx.save(); ctx.filter = 'blur(7px)'; ctx.globalAlpha = 0.36; ctx.translate(fx, fy + 3); ctx.scale(1, -0.8); const m = A.mk(P.c.width, P.c.height), mx = m.getContext('2d'); mx.drawImage(P.c, 0, 0); mx.globalCompositeOperation = 'destination-in'; const mg = mx.createLinearGradient(0, m.height * 0.45, 0, m.height); mg.addColorStop(0, 'rgba(0,0,0,0)'); mg.addColorStop(1, 'rgba(0,0,0,1)'); mx.fillStyle = mg; mx.fillRect(0, 0, m.width, m.height); ctx.drawImage(m, -b.ox, -b.oy, b.w, b.h); ctx.restore();
    ctx.save(); ctx.filter = 'blur(5px)'; ctx.fillStyle = 'rgba(1,5,9,0.9)'; ctx.beginPath(); ctx.ellipse(fx, fy + 1, 64, 10, 0, 0, 7); ctx.fill(); ctx.filter = 'blur(12px)'; ctx.fillStyle = 'rgba(1,5,9,0.55)'; ctx.beginPath(); ctx.ellipse(fx - 26, fy + 10, 110, 16, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.drawImage(P.c, fx - b.ox, fy - b.oy, b.w, b.h);
  });
};

// ---------- the far wall (wall x) ----------
OPENART.wall = ctx => {
  const A = OPENART, I = A.INT, L = I.X0, R = I.X1, B = A.WALLB, T = A.CEIL, glow = A.glow;
  const panel = (x, y, ww, hh, col, r) => { A.rr(ctx, x, y, ww, hh, r == null ? 10 : r); ctx.fillStyle = col; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(170,245,240,0.13)'; ctx.fillRect(x, y, ww, 3); ctx.fillStyle = 'rgba(0,6,12,0.35)'; ctx.fillRect(x, y + hh - 4, ww, 4); ctx.fillRect(x + ww - 3, y, 3, hh); ctx.restore(); };
  let g = ctx.createLinearGradient(0, T, 0, B); g.addColorStop(0, '#1b5562'); g.addColorStop(0.4, '#13414d'); g.addColorStop(1, '#0a232c'); ctx.fillStyle = g; ctx.fillRect(L, T, R - L, B - T);
  // the ceiling, seen from under: cross beams, and the lamp panels that light the place
  g = ctx.createLinearGradient(0, 0, 0, T); g.addColorStop(0, '#03090d'); g.addColorStop(1, '#0d2630'); ctx.fillStyle = g; ctx.fillRect(L, 0, R - L, T);
  for (let x = L + 20; x < R; x += 96) { ctx.fillStyle = '#06131a'; ctx.fillRect(x, 0, 16, T); ctx.fillStyle = 'rgba(150,240,235,0.08)'; ctx.fillRect(x, 0, 1.5, T); }
  [[40, 9], [84, 12], [122, 8]].forEach(([y, hh]) => { ctx.fillStyle = '#081a22'; ctx.fillRect(L, y, R - L, hh); ctx.fillStyle = 'rgba(160,245,240,0.12)'; ctx.fillRect(L, y, R - L, 1.5); });
  // panels between the ribs: an upper row, a band, a lower row of vents
  for (let x = L + 8; x < R; x += 120) { panel(x, 206, 108, 96, '#1a4a57'); panel(x, 312, 108, 78, '#16404c'); panel(x, 436, 108, 104, '#0f2f3a', 6); for (let k = 0; k < 6; k++) { ctx.fillStyle = 'rgba(0,5,9,0.55)'; ctx.fillRect(x + 14, 452 + k * 13, 80, 5); ctx.fillStyle = 'rgba(120,220,215,0.08)'; ctx.fillRect(x + 14, 457 + k * 13, 80, 1); } }
  ctx.fillStyle = '#0c2a35'; ctx.fillRect(L, 398, R - L, 30); ctx.fillStyle = 'rgba(150,240,235,0.18)'; ctx.fillRect(L, 398, R - L, 2); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(L, 424, R - L, 4);
  for (let x = L + 30; x < R; x += 60) { ctx.fillStyle = (Math.round(x / 60)) % 4 === 0 ? '#ffb454' : '#1f5562'; ctx.fillRect(x, 410, 14, 5); }
  [[170, 13, '#235262'], [186, 9, '#1b4553'], [197, 6, '#286475']].forEach(([y, hh, col]) => { ctx.fillStyle = col; ctx.fillRect(L, y, R - L, hh); ctx.fillStyle = 'rgba(190,255,250,0.24)'; ctx.fillRect(L, y + 1, R - L, 1.5); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(L, y + hh - 2, R - L, 2); });
  for (let x = L + 50; x < R; x += 174) { ctx.fillStyle = '#0a1c24'; ctx.fillRect(x, 164, 10, 44); }
  // the light: a strip under the ceiling, a wash under each lamp panel, the amber guide line at the floor
  ctx.fillStyle = '#baffF6'; ctx.fillRect(L, 152, R - L, 5);
  ctx.save(); ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(70,240,225,0.55)'; ctx.fillRect(L, 148, R - L, 14); ctx.restore();
  I.lamps.forEach(x => { glow(ctx, x, 190, 420, 330, '#2ad6c8', 0.42); glow(ctx, x, 150, 150, 40, '#d8fffa', 0.85); });
  ctx.fillStyle = '#ffb454'; ctx.globalAlpha = 0.8; ctx.fillRect(L, B - 9, R - L, 3); ctx.globalAlpha = 1; ctx.save(); ctx.filter = 'blur(5px)'; ctx.fillStyle = 'rgba(255,170,70,0.4)'; ctx.fillRect(L, B - 16, R - L, 14); ctx.restore();
  I.lamps.forEach(x => { A.rr(ctx, x - 92, 100, 184, 30, 5); ctx.fillStyle = '#0a1d25'; ctx.fill(); A.rr(ctx, x - 84, 105, 168, 20, 3); const lg = ctx.createLinearGradient(0, 105, 0, 125); lg.addColorStop(0, '#9ff3ea'); lg.addColorStop(1, '#f4fffd'); ctx.fillStyle = lg; ctx.fill(); glow(ctx, x, 116, 210, 70, '#bffff6', 0.6); });
  // the ribs: deep frames that stand out of the wall, lit on one edge
  const rib = (x, w) => { g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#2a6878'); g.addColorStop(0.16, '#184553'); g.addColorStop(1, '#071820'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 26, T); ctx.quadraticCurveTo(x, T + 26, x, T + 70); ctx.lineTo(x, B); ctx.lineTo(x + w, B); ctx.lineTo(x + w, T + 70); ctx.quadraticCurveTo(x + w, T + 26, x + w + 26, T); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(170,255,245,0.4)'; ctx.fillRect(x, T + 70, 2, B - T - 70); for (let y = 250; y < 540; y += 72) { ctx.fillStyle = '#0a1f28'; ctx.beginPath(); ctx.arc(x + w / 2, y, 5, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(160,240,235,0.3)'; ctx.beginPath(); ctx.arc(x + w / 2 - 1, y - 1, 2, 0, 7); ctx.fill(); } ctx.save(); ctx.filter = 'blur(8px)'; ctx.fillStyle = 'rgba(0,4,8,0.5)'; ctx.fillRect(x + w, T + 40, 22, B - T - 40); ctx.restore(); };
  I.ribs.forEach(x => rib(x, 44));
  const SG = A.signs(), sign = (s, x, y, col, w) => { A.rr(ctx, x - w / 2, y - 12, w, 24, 4); ctx.fillStyle = '#071a22'; ctx.fill(); ctx.strokeStyle = 'rgba(150,240,235,0.25)'; ctx.lineWidth = 1; ctx.stroke(); A.text(ctx, s, x, y + 1, '600 13px ui-monospace,Menlo,monospace', col, 2); };
  const doorFrame = (x, y, ww, lit) => { A.rr(ctx, x - 16, y - 18, ww + 32, B - y + 18, 16); ctx.fillStyle = '#215868'; ctx.fill(); ctx.fillStyle = 'rgba(180,255,248,0.32)'; ctx.fillRect(x - 12, y - 18, ww + 24, 2.5); A.rr(ctx, x - 5, y - 6, ww + 10, B - y + 6, 10); ctx.fillStyle = '#040c11'; ctx.fill(); ctx.fillStyle = lit; ctx.fillRect(x + ww * 0.2, y - 14, ww * 0.6, 4); };
  const shut = (a, lit) => { doorFrame(a.x, a.y, a.w, lit); g = ctx.createLinearGradient(a.x, 0, a.x + a.w, 0); g.addColorStop(0, '#1b4856'); g.addColorStop(0.5, '#245c6c'); g.addColorStop(1, '#163c48'); ctx.fillStyle = g; ctx.fillRect(a.x, a.y, a.w, B - a.y); ctx.fillStyle = '#040c11'; ctx.fillRect(a.x + a.w / 2 - 1.5, a.y, 3, B - a.y); [0.25, 0.75].forEach(k => { panel(a.x + a.w * k - 26, a.y + 30, 52, 86, '#143845', 8); panel(a.x + a.w * k - 26, a.y + 140, 52, B - a.y - 170, '#11323e', 8); }); ctx.fillStyle = lit; ctx.fillRect(a.x + a.w / 2 - 20, a.y + 128, 40, 4); glow(ctx, a.x + a.w / 2, a.y - 12, 90, 40, lit, 0.45); };
  // the airlock's inner door: heavier, a round port in it, warning marks on its frame
  { const a = I.air, cx = a.x + a.w / 2; A.rr(ctx, a.x - 34, a.y - 30, a.w + 68, B - a.y + 30, 26); ctx.fillStyle = '#2a6878'; ctx.fill(); ctx.save(); ctx.clip(); for (let k = -10; k < 30; k++) { ctx.fillStyle = k % 2 ? '#ffb454' : '#10222a'; ctx.beginPath(); ctx.moveTo(a.x - 60 + k * 22, a.y - 30); ctx.lineTo(a.x - 49 + k * 22, a.y - 30); ctx.lineTo(a.x - 79 + k * 22, a.y); ctx.lineTo(a.x - 90 + k * 22, a.y); ctx.fill(); } ctx.fillStyle = 'rgba(4,14,20,0.35)'; ctx.fillRect(a.x - 34, a.y - 30, a.w + 68, 30); ctx.restore();
    A.rr(ctx, a.x - 10, a.y - 8, a.w + 20, B - a.y + 8, 16); ctx.fillStyle = '#040c11'; ctx.fill(); g = ctx.createLinearGradient(a.x, 0, a.x + a.w, 0); g.addColorStop(0, '#1d4d5c'); g.addColorStop(0.5, '#2a6a7b'); g.addColorStop(1, '#173f4c'); A.rr(ctx, a.x, a.y, a.w, B - a.y, 10); ctx.fillStyle = g; ctx.fill();
    panel(a.x + 18, a.y + 190, a.w - 36, B - a.y - 214, '#143a47', 8); for (let k = 0; k < 5; k++) { ctx.fillStyle = 'rgba(0,5,9,0.5)'; ctx.fillRect(a.x + 34, a.y + 210 + k * 22, a.w - 68, 7); }
    ctx.fillStyle = '#0a1f28'; ctx.beginPath(); ctx.arc(cx, a.y + 100, 62, 0, 7); ctx.fill(); ctx.fillStyle = '#2f7486'; ctx.beginPath(); ctx.arc(cx, a.y + 100, 56, 0, 7); ctx.fill(); g = ctx.createRadialGradient(cx - 12, a.y + 88, 4, cx, a.y + 100, 46); g.addColorStop(0, '#0d2b3c'); g.addColorStop(1, '#02070c'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, a.y + 100, 44, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, a.y + 100, 44, 0, 7); ctx.clip(); ctx.globalAlpha = 0.16; ctx.fillStyle = '#dffffb'; ctx.beginPath(); ctx.moveTo(cx - 30, a.y + 50); ctx.lineTo(cx - 6, a.y + 50); ctx.lineTo(cx - 40, a.y + 150); ctx.lineTo(cx - 64, a.y + 150); ctx.fill(); ctx.restore();
    for (let i = 0; i < 10; i++) { const t = i / 10 * 6.283; ctx.fillStyle = '#0a1f28'; ctx.beginPath(); ctx.arc(cx + Math.cos(t) * 56, a.y + 100 + Math.sin(t) * 56, 3, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#7dffc0'; ctx.fillRect(cx - 34, a.y + 172, 68, 5); glow(ctx, cx, a.y + 174, 70, 26, '#7dffc0', 0.6); sign('AIRLOCK 2', SG.air.x, SG.air.y, '#bffcf6', SG.air.w); glow(ctx, cx, a.y - 30, 150, 50, '#ffb454', 0.25); }
  shut(I.stores, '#35d8cc'); sign('C-02  STORES', SG.stores.x, SG.stores.y, 'rgba(190,255,250,0.75)', SG.stores.w);
  // where the ready room begins: a heavy frame, its name on a plate
  { const r = I.ring; rib(r.x, r.w); sign('READY ROOM', SG.ring.x, SG.ring.y, '#ffd9a0', SG.ring.w); }
  // the lockers: tall doors with vents and name plates, helmets on the shelf above
  { const k = I.lockers, w = k.w / k.n; A.rr(ctx, k.x - 8, k.y - 8, k.w + 16, B - k.y - 6, 8); ctx.fillStyle = '#0a2029'; ctx.fill();
    for (let i = 0; i < k.n; i++) { const x = k.x + i * w; g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#2b6c7c'); g.addColorStop(1, '#1b4c5a'); A.rr(ctx, x + 2, k.y, w - 4, B - k.y - 22, 5); ctx.fillStyle = g; ctx.fill(); ctx.fillStyle = 'rgba(190,255,250,0.2)'; ctx.fillRect(x + 2, k.y, w - 4, 2); for (let v = 0; v < 4; v++) { ctx.fillStyle = 'rgba(0,6,10,0.55)'; ctx.fillRect(x + 10, k.y + 16 + v * 9, w - 20, 4); } ctx.fillStyle = i === 1 ? '#ffb454' : '#bfeee8'; ctx.globalAlpha = 0.85; ctx.fillRect(x + 10, k.y + 62, w - 20, 9); ctx.globalAlpha = 1; ctx.fillStyle = '#08181f'; ctx.fillRect(x + w - 13, k.y + 150, 4, 26); }
    [[0.3, '#e9eef2'], [0.72, '#ffb454']].forEach(([f, col]) => { const hx = k.x + k.w * f; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(hx, k.y - 24, 17, Math.PI, 0); ctx.lineTo(hx + 17, k.y - 9); ctx.lineTo(hx - 17, k.y - 9); ctx.fill(); ctx.fillStyle = '#0c2630'; A.rr(ctx, hx - 12, k.y - 26, 24, 10, 4); ctx.fill(); }); ctx.fillStyle = '#1b4756'; ctx.fillRect(k.x - 8, k.y - 10, k.w + 16, 4); }
  // the comm screen, dark until it is called (src/openstage.js lights it)
  { const c = I.comm; A.rr(ctx, c.x - 10, c.y - 10, c.w + 20, c.h + 20, 10); ctx.fillStyle = '#215868'; ctx.fill(); ctx.fillStyle = 'rgba(180,255,248,0.3)'; ctx.fillRect(c.x - 6, c.y - 10, c.w + 12, 2); A.rr(ctx, c.x, c.y, c.w, c.h, 5); ctx.fillStyle = '#03090d'; ctx.fill(); ctx.fillStyle = '#35d8cc'; ctx.fillRect(c.x + c.w - 16, c.y + c.h + 3, 8, 3); ctx.fillStyle = '#0a1c24'; ctx.fillRect(c.x + c.w / 2 - 4, c.y - 46, 8, 36); }
  // the briefing room: an open door, warm light inside
  { const d = I.door; doorFrame(d.x, d.y, d.w, '#ffc46a'); g = ctx.createLinearGradient(0, d.y, 0, B); g.addColorStop(0, '#ffd690'); g.addColorStop(0.5, '#f7a244'); g.addColorStop(1, '#8a4214'); ctx.fillStyle = g; ctx.fillRect(d.x, d.y, d.w, B - d.y);
    ctx.save(); ctx.beginPath(); ctx.rect(d.x, d.y, d.w, B - d.y); ctx.clip(); glow(ctx, d.x + d.w / 2, d.y + 110, 150, 150, '#fff4d6', 0.9); ctx.fillStyle = 'rgba(96,40,10,0.5)'; ctx.fillRect(d.x, B - 96, d.w, 16); ctx.fillRect(d.x + 20, B - 80, 12, 80); ctx.fillRect(d.x + d.w - 34, B - 80, 12, 80); ctx.fillStyle = '#12303a'; ctx.fillRect(d.x, d.y, 14, B - d.y); ctx.fillRect(d.x + d.w - 14, d.y, 14, B - d.y); ctx.restore();
    glow(ctx, d.x + d.w / 2, d.y + 160, 420, 360, '#ff9a3a', 0.4); glow(ctx, d.x + d.w / 2, 120, 300, 90, '#ffb050', 0.4); sign('BRIEFING', d.x + d.w / 2, d.y - 34, '#ffd9a0', 120); }
  // the windows: a deep frame, the hole, bolts, a sheen on the glass
  [I.win1, I.win].forEach(w => { A.rr(ctx, w.x - 26, w.y - 26, w.w + 52, w.h + 52, w.r + 22); ctx.fillStyle = '#286475'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(190,255,250,0.3)'; ctx.fillRect(w.x - 26, w.y - 26, w.w + 52, 4); ctx.fillStyle = 'rgba(0,6,12,0.4)'; ctx.fillRect(w.x - 26, w.y + w.h + 16, w.w + 52, 10); ctx.restore();
    A.rr(ctx, w.x - 9, w.y - 9, w.w + 18, w.h + 18, w.r + 8); ctx.fillStyle = '#061219'; ctx.fill();
    for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2; ctx.fillStyle = '#0a1f28'; ctx.beginPath(); ctx.arc(w.x + w.w / 2 + Math.cos(t) * (w.w / 2 + 16), w.y + w.h / 2 + Math.sin(t) * (w.h / 2 + 16), 3.4, 0, 7); ctx.fill(); }
    ctx.save(); ctx.globalCompositeOperation = 'destination-out'; A.rr(ctx, w.x, w.y, w.w, w.h, w.r); ctx.fill(); ctx.restore();
    ctx.save(); A.rr(ctx, w.x, w.y, w.w, w.h, w.r); ctx.clip(); ctx.globalAlpha = 0.07; ctx.fillStyle = '#dffffb'; ctx.beginPath(); ctx.moveTo(w.x + 30, w.y); ctx.lineTo(w.x + 90, w.y); ctx.lineTo(w.x + 10, w.y + w.h); ctx.lineTo(w.x - 50, w.y + w.h); ctx.fill(); ctx.beginPath(); ctx.moveTo(w.x + 120, w.y); ctx.lineTo(w.x + 140, w.y); ctx.lineTo(w.x + 60, w.y + w.h); ctx.lineTo(w.x + 40, w.y + w.h); ctx.fill(); ctx.restore();
    glow(ctx, w.x + w.w / 2, w.y + w.h / 2 + 30, 300, 220, '#2a9ac0', 0.2); });
  // darker toward the floor, so the people hold the eye
  g = ctx.createLinearGradient(0, 330, 0, B); g.addColorStop(0, 'rgba(2,8,12,0)'); g.addColorStop(1, 'rgba(2,8,12,0.36)'); ctx.fillStyle = g; ctx.fillRect(L, 330, R - L, B - 330);
};
// space, seen through the windows (its own slow layer; x = 0 is its left end)
OPENART.far = (ctx, w, px) => {
  const A = OPENART; const g = ctx.createLinearGradient(0, 150, 0, 480); g.addColorStop(0, '#02060d'); g.addColorStop(1, '#071a2a'); ctx.fillStyle = g; ctx.fillRect(0, 100, w, 440);
  for (let i = 0; i < 900; i++) { const a = A.rnd(i), b = A.rnd(i + 500), s = A.rnd(i + 900); ctx.fillStyle = 'rgba(' + (190 + s * 60 | 0) + ',' + (225 + s * 30 | 0) + ',255,' + (0.25 + s * 0.7) + ')'; ctx.beginPath(); ctx.arc(a * w, 110 + b * 420, s > 0.93 ? 1.7 : 0.5 + s * 0.6, 0, 7); ctx.fill(); }
  [[0.2, '#1c5a8a', 0.35], [0.45, '#7a3a8a', 0.16], [0.7, '#1c5a8a', 0.3]].forEach(([f, col, a]) => A.glow(ctx, w * f, 270, 260, 120, col, a));
  ctx.save(); ctx.beginPath(); ctx.arc(px, 770, 410, 0, 7); ctx.clip(); const pg = ctx.createRadialGradient(px - 120, 330, 40, px, 760, 440); pg.addColorStop(0, '#bff6ee'); pg.addColorStop(0.12, '#3fb8b4'); pg.addColorStop(0.3, '#17566a'); pg.addColorStop(0.6, '#0a2436'); pg.addColorStop(1, '#040b14'); ctx.fillStyle = pg; ctx.fillRect(px - 460, 340, 920, 200);
  ctx.strokeStyle = '#d8fff8'; ctx.lineWidth = 7; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(px - 60 + A.rnd(i + 40) * 160, 380 + i * 11, 120 + A.rnd(i + 7) * 130, 3 + A.rnd(i) * 3, -0.05, 0, 7); ctx.globalAlpha = 0.05 + A.rnd(i + 3) * 0.12; ctx.stroke(); } ctx.restore();
  ctx.save(); ctx.filter = 'blur(5px)'; ctx.strokeStyle = 'rgba(140,255,240,0.75)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(px, 770, 412, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.restore(); A.glow(ctx, px - 120, 372, 150, 46, '#dffff8', 0.5);
};
// the far wall upside down in a polished floor (same x as the wall)
OPENART.floorRefl = (wall, K) => {
  const A = OPENART, c = A.mk(wall.width, (A.H - A.WALLB) * K), x = c.getContext('2d');
  x.save(); x.filter = 'blur(' + 4 * K + 'px)'; x.scale(1, -0.62); x.drawImage(wall, 0, 0, wall.width, A.WALLB * K, 0, -A.WALLB * K, wall.width, A.WALLB * K); x.restore();
  x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(0, 0, 0, c.height); g.addColorStop(0, 'rgba(0,0,0,0.9)'); g.addColorStop(0.4, 'rgba(0,0,0,0.42)'); g.addColorStop(0.85, 'rgba(0,0,0,0.04)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
  return c;
};
// light lying on the floor, and the air: light hanging under the lamps and by the doors (wall x)
OPENART.pools = ctx => { const A = OPENART, I = A.INT; I.lamps.forEach(x => A.glow(ctx, x, A.WALLB + 60, 300, 50, '#2ad6c8', 0.26)); A.glow(ctx, I.door.x + I.door.w / 2, A.WALLB + 54, 280, 74, '#ff9a3a', 0.55); [I.win1, I.win].forEach(w => A.glow(ctx, w.x + w.w / 2, A.WALLB + 40, 240, 40, '#3fb0d8', 0.22)); A.glow(ctx, I.air.x + I.air.w / 2, A.WALLB + 40, 200, 36, '#7dffc0', 0.16); };
OPENART.haze = ctx => {
  const A = OPENART, I = A.INT, L = I.X0, R = I.X1;
  I.lamps.forEach(x => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, 130, 0, 600); g.addColorStop(0, 'rgba(70,235,220,0.17)'); g.addColorStop(1, 'rgba(70,235,220,0)'); ctx.fillStyle = g; ctx.filter = 'blur(18px)'; ctx.beginPath(); ctx.moveTo(x - 70, 130); ctx.lineTo(x + 70, 130); ctx.lineTo(x + 210, 610); ctx.lineTo(x - 210, 610); ctx.closePath(); ctx.fill(); ctx.restore(); });
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(20px)'; const d = I.door; let g = ctx.createLinearGradient(0, d.y, 0, 700); g.addColorStop(0, 'rgba(255,168,70,0.22)'); g.addColorStop(1, 'rgba(255,168,70,0.02)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.w, d.y); ctx.lineTo(d.x + d.w + 150, 720); ctx.lineTo(d.x - 190, 720); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; g = ctx.createLinearGradient(0, 430, 0, 620); g.addColorStop(0, 'rgba(40,150,160,0)'); g.addColorStop(0.6, 'rgba(40,150,160,0.2)'); g.addColorStop(1, 'rgba(40,150,160,0)'); ctx.fillStyle = g; ctx.fillRect(L, 430, R - L, 190); ctx.restore();
};
// what is nearest the camera: dark shapes with a thin lit edge. Its x: a shape seen at screen x sx when the camera is at cam is at sx + FF * cam. x0, x1: the layer's ends
OPENART.fore = (ctx, x0, x1) => {
  const A = OPENART, I = A.INT, ink = '#03080c', edge = 'rgba(90,230,220,0.5)', at = (sx, cam) => sx + A.FF * cam;
  // pipes and a cable tray overhead, hangers, cables hanging
  ctx.fillStyle = ink; ctx.fillRect(x0, 0, x1 - x0, 34); ctx.fillRect(x0, 44, x1 - x0, 13); ctx.fillStyle = edge; ctx.globalAlpha = 0.5; ctx.fillRect(x0, 56, x1 - x0, 1.6); ctx.fillRect(x0, 33, x1 - x0, 1.2); ctx.globalAlpha = 1;
  for (let x = x0 + 120, i = 0; x < x1; x += 460, i++) { ctx.fillStyle = ink; ctx.fillRect(x, 0, 26, 70); ctx.fillStyle = edge; ctx.globalAlpha = 0.4; ctx.fillRect(x, 69, 26, 1.5); ctx.globalAlpha = 1; const a = x + 90 + A.rnd(i) * 80, b = a + 150 + A.rnd(i + 9) * 110; ctx.strokeStyle = ink; ctx.lineCap = 'round'; ctx.lineWidth = 4 + A.rnd(i + 3) * 4; ctx.beginPath(); ctx.moveTo(a, 50); ctx.quadraticCurveTo((a + b) / 2, 100 + A.rnd(i + 5) * 90, b, 50); ctx.stroke(); }
  // a frame at the left as we come in through the airlock
  const fr = at(-140, I.camA); ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(fr, 0); ctx.lineTo(fr + 236, 0); ctx.quadraticCurveTo(fr + 162, 40, fr + 150, 150); ctx.lineTo(fr + 134, 600); ctx.quadraticCurveTo(fr + 140, 680, fr + 200, 720); ctx.lineTo(fr, 720); ctx.closePath(); ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fr + 236, 0); ctx.quadraticCurveTo(fr + 162, 40, fr + 150, 150); ctx.lineTo(fr + 134, 600); ctx.stroke();
  // posts the camera passes on its way down the corridor
  [at(1620, I.camA), at(640, 900)].forEach(x => { ctx.fillStyle = ink; ctx.fillRect(x, 0, 56, 720); ctx.fillStyle = edge; ctx.globalAlpha = 0.45; ctx.fillRect(x + 54, 60, 2, 660); ctx.globalAlpha = 1; [180, 360, 540].forEach(y => { ctx.fillStyle = '#0a1a22'; ctx.beginPath(); ctx.arc(x + 28, y, 7, 0, 7); ctx.fill(); }); });
  // in the ready room: a console at the lower right, its screen turned away; a low rail at the left
  const cx = at(0, I.camR); ctx.save(); ctx.translate(cx, 0);
  ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(930, 720); ctx.lineTo(962, 640); ctx.lineTo(1006, 622); ctx.lineTo(1236, 606); ctx.lineTo(1700, 592); ctx.lineTo(1700, 720); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(962, 640); ctx.lineTo(1006, 622); ctx.lineTo(1236, 606); ctx.lineTo(1700, 592); ctx.stroke();
  [[990, 664, '#35d8cc'], [1004, 664, '#35d8cc'], [1018, 664, '#ffb454'], [990, 680, '#ffb454'], [1004, 680, '#1d5560'], [1140, 660, '#35d8cc'], [1160, 658, '#1d5560'], [1180, 656, '#ffb454']].forEach(([x, y, col]) => { ctx.fillStyle = col; ctx.fillRect(x, y, 8, 5); A.glow(ctx, x + 4, y + 2, 16, 12, col, 0.5); });
  ctx.fillStyle = ink; ctx.fillRect(40, 654, 330, 9); ctx.fillRect(52, 654, 9, 70); ctx.fillRect(350, 654, 9, 70); ctx.fillStyle = edge; ctx.globalAlpha = 0.45; ctx.fillRect(40, 654, 330, 1.5); ctx.globalAlpha = 1; ctx.restore();
};
// Arjun on the comm screen: his portrait in the screen's own light, with scan lines (a picture w by h units)
OPENART.commFace = (K) => {
  const A = OPENART, c = A.INT.comm, cv = A.mk(c.w * K, c.h * K), x = cv.getContext('2d'); x.scale(K, K);
  const g = x.createLinearGradient(0, 0, 0, c.h); g.addColorStop(0, '#0c3a44'); g.addColorStop(1, '#06202a'); x.fillStyle = g; x.fillRect(0, 0, c.w, c.h);
  A.glow(x, c.w * 0.5, c.h * 0.55, 120, 80, '#2ad6c8', 0.35);
  const S = 0.62; x.save(); x.translate(c.w / 2 - 110 * S, c.h - 232 * S); CREWLOOK.portrait(x, CREWLOOK.TOONS9[1], CREWLOOK.BYID.arjun, 0, 0, S); x.restore();
  x.globalCompositeOperation = 'multiply'; x.fillStyle = '#9fe6e0'; x.fillRect(0, 0, c.w, c.h); x.globalCompositeOperation = 'source-over';
  for (let y = 0; y < c.h; y += 3) { x.fillStyle = 'rgba(0,8,12,0.22)'; x.fillRect(0, y, c.w, 1); }
  x.fillStyle = 'rgba(190,255,250,0.85)'; x.font = '600 8px ui-monospace,Menlo,monospace'; x.fillText('BRIDGE', 7, 12); x.fillStyle = '#ffb454'; x.fillRect(c.w - 14, 7, 6, 6);
  return cv;
};

// ================= OUTSIDE =================
// the cruiser side-on, her nose to the right, in her own units: 1160 by 420, the hull from x 40 to 1120. win: the viewport the camera goes in through
OPENART.SHIP = { w: 1160, h: 420, win: { x: 642, y: 186, w: 36, h: 20.25, r: 5 }, noz: [[66, 158, 15], [58, 203, 19], [66, 248, 15]] };
OPENART.hullPath = c => { c.beginPath(); c.moveTo(72, 140); c.lineTo(150, 132); c.lineTo(186, 100); c.lineTo(332, 100); c.lineTo(378, 134); c.lineTo(560, 142); c.quadraticCurveTo(900, 156, 1086, 204); c.lineTo(1120, 216); c.quadraticCurveTo(1010, 252, 820, 264); c.lineTo(520, 272); c.lineTo(470, 290); c.lineTo(250, 290); c.lineTo(214, 270); c.lineTo(72, 266); c.closePath(); };
OPENART.ship = (ctx, bare) => { // bare: without her seams (the stage draws them as thin lines when the camera is near: OPENART.shipSeams)
  const A = OPENART, S = A.SHIP, glow = A.glow;
  // fins and the mast go behind the hull
  ctx.fillStyle = '#3c4d5e'; ctx.beginPath(); ctx.moveTo(392, 138); ctx.lineTo(430, 96); ctx.lineTo(486, 96); ctx.lineTo(520, 142); ctx.fill(); ctx.beginPath(); ctx.moveTo(590, 266); ctx.lineTo(626, 312); ctx.lineTo(712, 312); ctx.lineTo(736, 264); ctx.fill();
  ctx.strokeStyle = '#6b7f92'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(250, 102); ctx.lineTo(250, 52); ctx.moveTo(272, 102); ctx.lineTo(272, 74); ctx.stroke(); ctx.fillStyle = '#8fa3b5'; ctx.beginPath(); ctx.ellipse(296, 84, 15, 6, -0.5, 0, 7); ctx.fill();
  // the engine block and its three bells
  ctx.fillStyle = '#1d2a37'; A.rr(ctx, 56, 136, 40, 134, 8); ctx.fill();
  S.noz.forEach(([x, y, r]) => { const g = ctx.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, '#59697a'); g.addColorStop(0.5, '#2a3644'); g.addColorStop(1, '#141c26'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + 22, y - r * 0.7); ctx.lineTo(x - 18, y - r); ctx.lineTo(x - 18, y + r); ctx.lineTo(x + 22, y + r * 0.7); ctx.fill(); ctx.fillStyle = '#ffd9a0'; ctx.beginPath(); ctx.ellipse(x - 18, y, 4, r * 0.86, 0, 0, 7); ctx.fill(); });
  // the hull: light from above and ahead, the planet's teal from below
  ctx.save(); A.hullPath(ctx); ctx.clip();
  let g = ctx.createLinearGradient(0, 96, 0, 292); g.addColorStop(0, '#d3e0ea'); g.addColorStop(0.3, '#9fb3c4'); g.addColorStop(0.58, '#62788c'); g.addColorStop(0.8, '#35475a'); g.addColorStop(1, '#1b2836'); ctx.fillStyle = g; ctx.fillRect(0, 0, S.w, S.h);
  g = ctx.createLinearGradient(40, 0, 1120, 0); g.addColorStop(0, 'rgba(6,12,22,0.55)'); g.addColorStop(0.35, 'rgba(6,12,22,0.16)'); g.addColorStop(0.75, 'rgba(6,12,22,0)'); g.addColorStop(1, 'rgba(235,245,255,0.18)'); ctx.fillStyle = g; ctx.fillRect(0, 0, S.w, S.h);
  // the lower hull is a darker plate; a pod along the side
  ctx.fillStyle = 'rgba(10,20,34,0.34)'; ctx.beginPath(); ctx.moveTo(60, 214); ctx.lineTo(560, 220); ctx.quadraticCurveTo(900, 226, 1120, 216); ctx.lineTo(1120, 300); ctx.lineTo(60, 300); ctx.fill();
  g = ctx.createLinearGradient(0, 222, 0, 258); g.addColorStop(0, '#8ea2b4'); g.addColorStop(1, '#3a4c5e'); ctx.fillStyle = g; A.rr(ctx, 548, 224, 250, 30, 15); ctx.fill(); ctx.fillStyle = 'rgba(4,10,18,0.5)'; ctx.fillRect(560, 254, 240, 5);
  // seams: long strakes and plate joints
  if (!bare) OPENART.shipSeams(ctx, 1.2, 1);
  if (bare === 'never') { ctx.strokeStyle = 'rgba(8,16,28,0.5)'; ctx.lineWidth = 1.2; [[150, 168, 1010, 190], [100, 196, 1060, 208], [120, 240, 900, 246]].forEach(([x1, y1, x2, y2]) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); });
  ctx.strokeStyle = 'rgba(235,245,255,0.2)'; [[150, 169.4, 1010, 191.4], [100, 197.4, 1060, 209.4]].forEach(([x1, y1, x2, y2]) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); });
  ctx.strokeStyle = 'rgba(8,16,28,0.38)'; for (let x = 130; x < 1080; x += 58 + (A.rnd(x) * 30 | 0)) { ctx.beginPath(); ctx.moveTo(x, 100); ctx.lineTo(x - 6, 292); ctx.stroke(); } }
  // the stripe, the number
  ctx.fillStyle = '#2fd8cc'; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.moveTo(140, 210); ctx.lineTo(1000, 214); ctx.lineTo(1040, 212); ctx.lineTo(1000, 218.5); ctx.lineTo(140, 214.5); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(12,24,38,0.8)'; ctx.font = '700 20px ui-monospace,Menlo,monospace'; ctx.fillText('07', 944, 204); ctx.fillStyle = '#ffb454'; ctx.fillRect(160, 190, 30, 5);
  // the sheen along her back, the teal from under
  g = ctx.createLinearGradient(0, 138, 0, 172); g.addColorStop(0, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(378, 134); ctx.lineTo(560, 142); ctx.quadraticCurveTo(900, 156, 1086, 204); ctx.lineTo(1086, 216); ctx.quadraticCurveTo(900, 172, 560, 160); ctx.lineTo(378, 152); ctx.fill();
  ctx.save(); ctx.filter = 'blur(5px)'; ctx.strokeStyle = 'rgba(70,230,215,0.75)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(1120, 219); ctx.quadraticCurveTo(1010, 255, 820, 267); ctx.lineTo(520, 275); ctx.lineTo(470, 293); ctx.lineTo(250, 293); ctx.lineTo(214, 273); ctx.lineTo(72, 269); ctx.stroke(); ctx.restore();
  // the bridge's windows, two decks of ports, the docking bay's light at the stern
  ctx.fillStyle = '#0d1824'; A.rr(ctx, 200, 110, 124, 13, 4); ctx.fill(); ctx.fillStyle = '#fff0c8'; for (let x = 204; x < 318; x += 15) ctx.fillRect(x, 113, 11, 7);
  for (let x = 420, i = 0; x < 880; x += 21, i++) { if (Math.abs(x - 650) < 34) continue; const on = A.rnd(i + 3) > 0.28; ctx.fillStyle = on ? (A.rnd(i) > 0.7 ? '#ffd9a0' : '#bffcf6') : '#122030'; ctx.fillRect(x, 176 + (x - 420) * 0.027, 9, 4.5); }
  for (let x = 300, i = 0; x < 520; x += 19, i++) { ctx.fillStyle = A.rnd(i + 40) > 0.4 ? '#bffcf6' : '#122030'; ctx.fillRect(x, 232, 8, 4); }
  ctx.fillStyle = '#0a121c'; A.rr(ctx, 262, 272, 196, 13, 4); ctx.fill(); g = ctx.createLinearGradient(262, 0, 458, 0); g.addColorStop(0, '#ffb454'); g.addColorStop(1, '#ffe2b0'); ctx.fillStyle = g; ctx.fillRect(268, 275, 184, 7);
  ctx.restore();
  glow(ctx, 360, 282, 150, 34, '#ffb454', 0.5); glow(ctx, 262, 116, 90, 26, '#fff0c8', 0.35);
  // her edge: a bright line along the top, the viewport's frame
  ctx.strokeStyle = 'rgba(245,250,255,0.6)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(150, 132); ctx.lineTo(186, 100); ctx.lineTo(332, 100); ctx.lineTo(378, 134); ctx.lineTo(560, 142); ctx.quadraticCurveTo(900, 156, 1086, 204); ctx.stroke();
};
// her seams, as lines lw wide (her units): baked into her far picture, drawn thin over her bare picture when the camera is near
OPENART.shipSeams = (ctx, lw, a) => {
  const A = OPENART; ctx.save(); A.hullPath(ctx); ctx.clip(); ctx.globalAlpha = a; ctx.lineWidth = lw;
  ctx.strokeStyle = 'rgba(8,16,28,0.5)'; [[150, 168, 1010, 190], [100, 196, 1060, 208], [120, 240, 900, 246]].forEach(([x1, y1, x2, y2]) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); });
  ctx.strokeStyle = 'rgba(235,245,255,0.2)'; [[150, 168 + lw * 1.15, 1010, 190 + lw * 1.15], [100, 196 + lw * 1.15, 1060, 208 + lw * 1.15]].forEach(([x1, y1, x2, y2]) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); });
  ctx.strokeStyle = 'rgba(8,16,28,0.38)'; for (let x = 130; x < 1080; x += 58 + (A.rnd(x) * 30 | 0)) { ctx.beginPath(); ctx.moveTo(x, 100); ctx.lineTo(x - 6, 292); ctx.stroke(); }
  ctx.restore();
};
// rivets round the viewport, drawn each frame so they stay sharp however near the camera is (her units)
OPENART.shipNear = (ctx, a) => {
  const A = OPENART, w = A.SHIP.win, cx = w.x + w.w / 2, cy = w.y + w.h / 2; ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(8,16,28,0.4)'; for (let i = 0; i < 26; i++) { const x = cx - 56 + A.rnd(i + 70) * 112, y = cy - 28 + A.rnd(i + 90) * 58; if (Math.abs(x - cx) < 24 && Math.abs(y - cy) < 15) continue; ctx.beginPath(); ctx.arc(x, y, 0.22, 0, 7); ctx.fill(); }
  ctx.restore();
};
// the viewport: its frame and its glass (the room is drawn under it by the stage). glass: 1 = a window seen from far, 0 = we are through it
OPENART.shipWindow = (ctx, glass) => {
  const A = OPENART, w = A.SHIP.win;
  ctx.save(); ctx.beginPath(); if (ctx.roundRect) { ctx.roundRect(w.x - 3.2, w.y - 3.2, w.w + 6.4, w.h + 6.4, w.r + 2.6); ctx.roundRect(w.x, w.y, w.w, w.h, w.r); } const g = ctx.createLinearGradient(0, w.y - 4, 0, w.y + w.h + 4); g.addColorStop(0, '#e2edf5'); g.addColorStop(0.5, '#7d92a5'); g.addColorStop(1, '#2c3d4e'); ctx.fillStyle = g; ctx.fill('evenodd'); ctx.strokeStyle = 'rgba(6,12,20,0.7)'; ctx.lineWidth = 0.3; A.rr(ctx, w.x, w.y, w.w, w.h, w.r); ctx.stroke();
  for (let i = 0; i < 14; i++) { const t = i / 14 * 6.283, bx = w.x + w.w / 2 + Math.cos(t) * (w.w / 2 + 1.5), by = w.y + w.h / 2 + Math.sin(t) * (w.h / 2 + 1.5); ctx.fillStyle = 'rgba(10,18,28,0.7)'; ctx.beginPath(); ctx.arc(bx, by, 0.32, 0, 7); ctx.fill(); }
  if (glass > 0.001) { A.rr(ctx, w.x, w.y, w.w, w.h, w.r); ctx.clip(); ctx.globalAlpha = 0.34 * glass; ctx.fillStyle = '#2ad6c8'; ctx.fillRect(w.x, w.y, w.w, w.h); ctx.globalAlpha = 0.16 * glass; ctx.fillStyle = '#f2fffd'; ctx.beginPath(); ctx.moveTo(w.x + 4, w.y); ctx.lineTo(w.x + 11, w.y); ctx.lineTo(w.x + 2, w.y + w.h); ctx.lineTo(w.x - 5, w.y + w.h); ctx.fill(); ctx.beginPath(); ctx.moveTo(w.x + 15, w.y); ctx.lineTo(w.x + 17.5, w.y); ctx.lineTo(w.x + 8.5, w.y + w.h); ctx.lineTo(w.x + 6, w.y + w.h); ctx.fill(); }
  ctx.restore();
};
// her engines: a flickering plume from each bell (her units; t in seconds)
OPENART.shipBurn = (ctx, t) => {
  const A = OPENART;
  for (let i = 0; i < 9; i++) { const x = 420 + 21 * ((A.rnd(i + 300) * 21) | 0), ph = A.rnd(i + 320) * 40, on = Math.sin(t * (0.25 + A.rnd(i + 340) * 0.5) + ph) > 0.2; if (Math.abs(x - 650) < 34) continue; ctx.fillStyle = on ? (i % 3 ? '#bffcf6' : '#ffd9a0') : '#122030'; ctx.fillRect(x, 176 + (x - 420) * 0.027, 9, 4.5); } // a few ports go on and off: people live here
  A.SHIP.noz.forEach(([x, y, r], i) => { const f = (0.8 + 0.12 * Math.sin(t * 1.3 + i * 0.7)) * (0.9 + 0.1 * Math.sin(t * 9 + i * 2.1) * Math.sin(t * 5.3 + i)) + 0.08, len = (84 + r * 3) * f, mx = x - 18;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; let g = ctx.createLinearGradient(mx, 0, mx - len, 0); g.addColorStop(0, 'rgba(255,236,200,0.95)'); g.addColorStop(0.16, 'rgba(255,176,84,0.7)'); g.addColorStop(0.5, 'rgba(255,120,60,0.22)'); g.addColorStop(1, 'rgba(255,90,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(mx, y - r * 0.8); ctx.quadraticCurveTo(mx - len * 0.5, y - r * 0.5, mx - len, y); ctx.quadraticCurveTo(mx - len * 0.5, y + r * 0.5, mx, y + r * 0.8); ctx.fill(); ctx.restore();
    A.glow(ctx, mx - 6, y, r * 3.2, r * 2.2, '#ffb454', 0.5 * f); A.glow(ctx, mx - 2, y, r * 1.1, r * 0.9, '#fff6e0', 0.9 * f); });
  A.glow(ctx, 20, 203, 190, 120, '#ff9a3a', 0.2);
  const b = (Math.sin(t * 2.4) > 0.86) ? 1 : 0.12; A.glow(ctx, 250, 52, 12, 12, '#ffffff', 0.9 * b); A.glow(ctx, 1118, 216, 9, 9, '#7dffc0', 0.5 + 0.4 * Math.sin(t * 1.7)); ctx.fillStyle = 'rgba(255,90,70,' + (0.5 + 0.5 * Math.sin(t * 3.1)) + ')'; ctx.fillRect(626, 310, 4, 3);
};
// a small patrol craft far off: a dart, its engine, a thin trail (drawn at its place, heading right when dir is 1)
OPENART.craft = (ctx, x, y, k, dir, a) => { const A = OPENART; ctx.save(); ctx.translate(x, y); ctx.scale(k * dir, k); ctx.globalAlpha = a; const g = ctx.createLinearGradient(-70, 0, -8, 0); g.addColorStop(0, 'rgba(120,230,255,0)'); g.addColorStop(1, 'rgba(120,230,255,0.55)'); ctx.fillStyle = g; ctx.fillRect(-70, -0.8, 62, 1.6); ctx.fillStyle = '#93a8ba'; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -3.2); ctx.lineTo(-3, 0); ctx.lineTo(-6, 3.2); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#dfeaf2'; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -3.2); ctx.lineTo(-3, -0.4); ctx.closePath(); ctx.fill(); ctx.restore(); A.glow(ctx, x - 6 * k * dir, y, 7 * k, 5 * k, '#9fefff', 0.8 * a); };
// the sky's ground: deep blue, two faint clouds (1280 by 720); the stars: a tile that repeats; the planet: a big lit limb at the lower left
OPENART.sky = ctx => { const A = OPENART; const g = ctx.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, '#02040b'); g.addColorStop(0.6, '#050d1c'); g.addColorStop(1, '#071626'); ctx.fillStyle = g; ctx.fillRect(-400, 0, 2080, 720); A.glow(ctx, 980, 190, 520, 260, '#173a6a', 0.38); A.glow(ctx, 1120, 120, 300, 160, '#5a2a78', 0.2); A.glow(ctx, 260, 120, 420, 220, '#0e3c58', 0.3); A.glow(ctx, 700, 420, 620, 220, '#0c2a4a', 0.25); };
OPENART.stars = (ctx, n, seed, big) => { const A = OPENART; for (let i = 0; i < n; i++) { const a = A.rnd(i + seed), b = A.rnd(i + seed + 500), s = A.rnd(i + seed + 900); ctx.fillStyle = 'rgba(' + (190 + s * 60 | 0) + ',' + (220 + s * 35 | 0) + ',255,' + (0.3 + s * 0.7) + ')'; ctx.beginPath(); ctx.arc(a * 1024, b * 1024, (s > 0.95 ? 1.8 : 0.45 + s * 0.7) * big, 0, 7); ctx.fill(); if (s > 0.975) A.glow(ctx, a * 1024, b * 1024, 9 * big, 9 * big, '#bfe6ff', 0.5); } };
OPENART.planet = ctx => { // drawn in a box 1500 by 520 whose top left is at (-580, 330) on the screen
  const A = OPENART, cx = 700, cy = 1010, r = 900;
  ctx.save(); ctx.filter = 'blur(14px)'; ctx.strokeStyle = 'rgba(80,235,220,0.55)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(cx, cy, r + 4, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip(); const g = ctx.createRadialGradient(cx + 430, cy - 850, 40, cx + 200, cy - 500, r + 200); g.addColorStop(0, '#bff3ea'); g.addColorStop(0.1, '#3fa9a6'); g.addColorStop(0.3, '#17607a'); g.addColorStop(0.6, '#0c3350'); g.addColorStop(1, '#051224'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1500, 520);
  ctx.filter = 'blur(7px)'; ctx.strokeStyle = '#e6fffa'; for (let i = 0; i < 14; i++) { const rr = r - 26 - i * 30 - A.rnd(i) * 14, a0 = Math.PI * (1.36 + A.rnd(i + 20) * 0.2), a1 = a0 + Math.PI * (0.1 + A.rnd(i + 30) * 0.2); ctx.lineWidth = 7 + A.rnd(i + 2) * 12; ctx.globalAlpha = 0.05 + A.rnd(i + 3) * 0.09; ctx.beginPath(); ctx.arc(cx, cy, rr, a0, a1); ctx.stroke(); } ctx.restore();
  ctx.save(); ctx.filter = 'blur(3px)'; ctx.strokeStyle = 'rgba(190,255,245,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 1.3, Math.PI * 1.86); ctx.stroke(); ctx.restore();
};
