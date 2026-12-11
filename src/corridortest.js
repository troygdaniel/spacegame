// THE OPENING CORRIDOR, TWO WAYS (card space-game-opening-corridor-test; lane only, not for main).
// One scene, the long corridor seen side-on, built as (A) a 3D-rendered still with the Q crew put in front of it and (B) layers drawn in 2D.
// The crew never move; the camera may drift. The rendered picture is NOT in the repo: the page reads it from corridor-art/ (left out of git).
const CORR = {
  W: 1280, H: 720, M: 140, WALLB: 554, CEIL: 147, FEET: 600, TALL: 300, DRIFT: 34,
  crew: [{ id: 'hale', x: 296, pose: 'point' }, { id: 'pim', x: 760, pose: 'stand', flip: true }, { id: 'noor', x: 884, pose: 'hip', flip: true }, { id: 'arjun', x: 1096, pose: 'pad', flip: true, dy: -8, k: 0.97 }],
  // what lights each person: [left rim, right rim, tint]. The window is between Hale and the pair, the briefing door is behind Arjun.
  light: { hale: ['#2fd8cc', '#8ff4ec', '#b9d6d8'], pim: ['#7fece4', '#ffb866', '#c9d2cc'], noor: ['#48cfc6', '#ffb050', '#d2cdc0'], arjun: ['#ffb24a', '#ffc978', '#c8a888'] },
  win: { x: 410, y: 212, w: 270, h: 210, r: 46 }, door: { x: 1012, y: 232, w: 168 }, doorA: { x: 58, y: 250, w: 150 }, ribs: [-110, 236, 716, 944, 1232], lamps: [70, 545, 835, 1100]
};
CORR.mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
CORR.rr = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
CORR.glow = (c, x, y, rx, ry, col, a) => { c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore(); };
CORR.rnd = n => { const x = Math.sin(n * 127.1 + 11.3) * 43758.5453; return x - Math.floor(x); };

// ---------- the crew: one lit picture each, with the light of the place on it ----------
CORR.person = (who, K) => {
  const st = CREWLOOK.TOONS9[1], p = CREWLOOK.BYID[who.id], Hh = CORR.TALL * (who.k || 1), b = CREWBODY.box(p, Hh), c = CORR.mk(b.w * K, b.h * K), x = c.getContext('2d'), L = CORR.light[who.id];
  x.scale(K, K); CREWBODY.draw(x, st, p, b.ox, b.oy, Hh, { pose: who.pose, flip: who.flip }); x.setTransform(1, 0, 0, 1, 0, 0);
  const sil = col => { const t = CORR.mk(c.width, c.height), tx = t.getContext('2d'); tx.drawImage(c, 0, 0); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = col; tx.fillRect(0, 0, t.width, t.height); return [t, tx]; };
  // the place's colour over the flat colours, darker toward the floor
  const [tint, tx] = sil(L[2]); const g = tx.createLinearGradient(0, c.height * 0.3, 0, c.height); g.addColorStop(0, 'rgba(10,28,38,0)'); g.addColorStop(1, 'rgba(10,28,38,0.55)'); tx.globalCompositeOperation = 'source-atop'; tx.fillStyle = g; tx.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'multiply'; x.drawImage(tint, 0, 0); x.globalCompositeOperation = 'source-over';
  // a rim of light on each side, the colour of what is on that side
  [[-1, L[0]], [1, L[1]]].forEach(([sd, col]) => { const [r, rx] = sil(col); rx.globalCompositeOperation = 'destination-out'; rx.drawImage(c, -sd * 2.6 * K, 1.2 * K); x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.62; x.drawImage(r, 0, 0); x.restore(); });
  return { c, b, who, K };
};
CORR.people = K => CORR.crew.map(w => CORR.person(w, K));
// the crew on a layer: a soft shadow at the feet, the picture, and the same picture upside down in the floor
CORR.putCrew = (ctx, people, o) => {
  o = o || {};
  people.forEach(P => { const { b, who, K } = P, fx = who.x, fy = CORR.FEET + (who.dy || 0);
    ctx.save(); ctx.filter = 'blur(7px)'; ctx.globalAlpha = o.refl == null ? 0.3 : o.refl; ctx.translate(fx, fy + 3); ctx.scale(1, -0.8); const m = CORR.mk(P.c.width, P.c.height), mx = m.getContext('2d'); mx.drawImage(P.c, 0, 0); mx.globalCompositeOperation = 'destination-in'; const mg = mx.createLinearGradient(0, m.height * 0.45, 0, m.height); mg.addColorStop(0, 'rgba(0,0,0,0)'); mg.addColorStop(1, 'rgba(0,0,0,1)'); mx.fillStyle = mg; mx.fillRect(0, 0, m.width, m.height); ctx.drawImage(m, -b.ox, -b.oy, b.w, b.h); ctx.restore();
    ctx.save(); ctx.filter = 'blur(5px)'; ctx.fillStyle = 'rgba(1,5,9,0.78)'; ctx.beginPath(); ctx.ellipse(fx, fy + 1, 62, 9, 0, 0, 7); ctx.fill(); ctx.filter = 'blur(12px)'; ctx.fillStyle = 'rgba(1,5,9,0.4)'; ctx.beginPath(); ctx.ellipse(fx + (o.cast || 0), fy + 10, 84, 15, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.drawImage(P.c, fx - b.ox, fy - b.oy, b.w, b.h);
  });
};

// ---------- B: the layers ----------
CORR.far = ctx => { // space, seen through the window
  const g = ctx.createLinearGradient(0, 150, 0, 480); g.addColorStop(0, '#02060d'); g.addColorStop(1, '#071a2a'); ctx.fillStyle = g; ctx.fillRect(200, 120, 760, 400);
  for (let i = 0; i < 260; i++) { const a = CORR.rnd(i), b = CORR.rnd(i + 500), s = CORR.rnd(i + 900); ctx.fillStyle = 'rgba(' + (190 + s * 60 | 0) + ',' + (225 + s * 30 | 0) + ',255,' + (0.25 + s * 0.7) + ')'; ctx.beginPath(); ctx.arc(200 + a * 760, 120 + b * 400, s > 0.93 ? 1.7 : 0.5 + s * 0.6, 0, 7); ctx.fill(); }
  CORR.glow(ctx, 430, 250, 240, 120, '#1c5a8a', 0.35); CORR.glow(ctx, 700, 330, 200, 90, '#7a3a8a', 0.16);
  // a planet's lit edge low in the window
  ctx.save(); ctx.beginPath(); ctx.arc(640, 760, 400, 0, 7); ctx.clip(); const pg = ctx.createRadialGradient(520, 330, 40, 640, 760, 430); pg.addColorStop(0, '#bff6ee'); pg.addColorStop(0.12, '#3fb8b4'); pg.addColorStop(0.3, '#17566a'); pg.addColorStop(0.6, '#0a2436'); pg.addColorStop(1, '#040b14'); ctx.fillStyle = pg; ctx.fillRect(200, 340, 900, 200);
  ctx.globalAlpha = 0.25; ctx.strokeStyle = '#d8fff8'; ctx.lineWidth = 7; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(640 - 60 + CORR.rnd(i + 40) * 160, 380 + i * 11, 120 + CORR.rnd(i + 7) * 130, 3 + CORR.rnd(i) * 3, -0.05, 0, 7); ctx.globalAlpha = 0.05 + CORR.rnd(i + 3) * 0.12; ctx.stroke(); } ctx.restore();
  ctx.save(); ctx.filter = 'blur(5px)'; ctx.strokeStyle = 'rgba(140,255,240,0.75)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(640, 760, 402, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.restore();
  CORR.glow(ctx, 520, 372, 150, 46, '#dffff8', 0.5);
};
CORR.wall = ctx => {
  const C = CORR, L = -C.M, R = C.W + C.M, w = C.win, d = C.door, a = C.doorA, panel = (x, y, ww, hh, col, r) => { C.rr(ctx, x, y, ww, hh, r == null ? 10 : r); ctx.fillStyle = col; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(160,240,235,0.10)'; ctx.fillRect(x, y, ww, 3); ctx.fillStyle = 'rgba(0,6,12,0.35)'; ctx.fillRect(x, y + hh - 4, ww, 4); ctx.fillRect(x + ww - 3, y, 3, hh); ctx.restore(); };
  // the wall itself
  let g = ctx.createLinearGradient(0, C.CEIL, 0, C.WALLB); g.addColorStop(0, '#12333f'); g.addColorStop(0.45, '#0f2a36'); g.addColorStop(1, '#081820'); ctx.fillStyle = g; ctx.fillRect(L, C.CEIL, R - L, C.WALLB - C.CEIL);
  // the ceiling, seen from under: dark, with cross beams and lamps
  g = ctx.createLinearGradient(0, 0, 0, C.CEIL); g.addColorStop(0, '#02070b'); g.addColorStop(1, '#0a1d26'); ctx.fillStyle = g; ctx.fillRect(L, 0, R - L, C.CEIL);
  for (let x = L + 20; x < R; x += 96) { ctx.fillStyle = '#050e14'; ctx.beginPath(); ctx.moveTo(x, C.CEIL); ctx.lineTo(x + 16, C.CEIL); ctx.lineTo(640 + (x + 16 - 640) * 1.5, 0); ctx.lineTo(640 + (x - 640) * 1.5, 0); ctx.closePath(); ctx.fill(); }
  // panels between the ribs: an upper row, a band, a lower row of vents
  for (let x = L + 8; x < R; x += 120) { panel(x, 206, 108, 96, '#143644'); panel(x, 312, 108, 78, '#11303d'); panel(x, 436, 108, 104, '#0c232e', 6); for (let k = 0; k < 6; k++) { ctx.fillStyle = 'rgba(0,5,9,0.55)'; ctx.fillRect(x + 14, 452 + k * 13, 80, 5); ctx.fillStyle = 'rgba(120,220,215,0.07)'; ctx.fillRect(x + 14, 457 + k * 13, 80, 1); } }
  // the conduit band with small amber marks, and the pipes under the ceiling
  ctx.fillStyle = '#09202a'; ctx.fillRect(L, 398, R - L, 30); ctx.fillStyle = 'rgba(150,240,235,0.16)'; ctx.fillRect(L, 398, R - L, 2); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(L, 424, R - L, 4);
  for (let x = L + 30; x < R; x += 60) { ctx.fillStyle = (x / 60 | 0) % 4 === 0 ? '#ffb454' : '#1b4a56'; ctx.fillRect(x, 410, 14, 5); }
  [[170, 13, '#1d4350'], [186, 9, '#173844'], [197, 6, '#225564']].forEach(([y, hh, col]) => { ctx.fillStyle = col; ctx.fillRect(L, y, R - L, hh); ctx.fillStyle = 'rgba(190,255,250,0.22)'; ctx.fillRect(L, y + 1, R - L, 1.5); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(L, y + hh - 2, R - L, 2); });
  for (let x = L + 50; x < R; x += 174) { ctx.fillStyle = '#0a1c24'; ctx.fillRect(x, 164, 10, 44); }
  // the teal light strip under the ceiling and the amber guide line at the floor
  ctx.fillStyle = '#baffF6'; ctx.fillRect(L, 152, R - L, 5); C.lamps.forEach(x => { C.glow(ctx, x, 156, 330, 190, '#2ad6c8', 0.34); C.glow(ctx, x, 150, 120, 30, '#d8fffa', 0.8); });
  ctx.save(); ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(70,240,225,0.5)'; ctx.fillRect(L, 148, R - L, 14); ctx.restore();
  ctx.fillStyle = '#ffb454'; ctx.globalAlpha = 0.75; ctx.fillRect(L, C.WALLB - 9, R - L, 3); ctx.globalAlpha = 1; ctx.save(); ctx.filter = 'blur(5px)'; ctx.fillStyle = 'rgba(255,170,70,0.35)'; ctx.fillRect(L, C.WALLB - 16, R - L, 14); ctx.restore();
  // the ribs: deep frames that stand out of the wall, lit on one edge
  C.ribs.forEach(x => { g = ctx.createLinearGradient(x, 0, x + 44, 0); g.addColorStop(0, '#1f5262'); g.addColorStop(0.16, '#143845'); g.addColorStop(1, '#06141b'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 26, C.CEIL); ctx.quadraticCurveTo(x, C.CEIL + 26, x, C.CEIL + 70); ctx.lineTo(x, C.WALLB); ctx.lineTo(x + 44, C.WALLB); ctx.lineTo(x + 44, C.CEIL + 70); ctx.quadraticCurveTo(x + 44, C.CEIL + 26, x + 70, C.CEIL); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(170,255,245,0.35)'; ctx.fillRect(x, C.CEIL + 70, 2, C.WALLB - C.CEIL - 70); for (let y = 250; y < 540; y += 72) { ctx.fillStyle = '#0a1f28'; ctx.beginPath(); ctx.arc(x + 22, y, 5, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(160,240,235,0.3)'; ctx.beginPath(); ctx.arc(x + 21, y - 1, 2, 0, 7); ctx.fill(); } ctx.save(); ctx.filter = 'blur(8px)'; ctx.fillStyle = 'rgba(0,4,8,0.5)'; ctx.fillRect(x + 44, C.CEIL + 40, 22, C.WALLB - C.CEIL - 40); ctx.restore(); });
  // a shut door on the left
  const doorFrame = (x, y, ww, lit) => { C.rr(ctx, x - 16, y - 18, ww + 32, C.WALLB - y + 18, 16); ctx.fillStyle = '#1b4756'; ctx.fill(); ctx.fillStyle = 'rgba(180,255,248,0.3)'; ctx.fillRect(x - 12, y - 18, ww + 24, 2.5); C.rr(ctx, x - 5, y - 6, ww + 10, C.WALLB - y + 6, 10); ctx.fillStyle = '#040c11'; ctx.fill(); ctx.fillStyle = lit; ctx.fillRect(x + ww * 0.2, y - 14, ww * 0.6, 4); };
  doorFrame(a.x, a.y, a.w, '#35d8cc'); g = ctx.createLinearGradient(a.x, 0, a.x + a.w, 0); g.addColorStop(0, '#163a47'); g.addColorStop(0.5, '#1d4c5b'); g.addColorStop(1, '#122f3a'); ctx.fillStyle = g; ctx.fillRect(a.x, a.y, a.w, C.WALLB - a.y); ctx.fillStyle = '#040c11'; ctx.fillRect(a.x + a.w / 2 - 1.5, a.y, 3, C.WALLB - a.y);
  [0.25, 0.75].forEach(k => { panel(a.x + a.w * k - 26, a.y + 30, 52, 86, '#102c37', 8); panel(a.x + a.w * k - 26, a.y + 140, 52, 130, '#0e2731', 8); }); ctx.fillStyle = '#35d8cc'; ctx.fillRect(a.x + a.w / 2 - 20, a.y + 128, 40, 4); C.glow(ctx, a.x + a.w / 2, a.y - 12, 90, 40, '#35d8cc', 0.45);
  ctx.fillStyle = 'rgba(190,255,250,0.55)'; ctx.font = '600 13px ui-monospace,Menlo,monospace'; ctx.textAlign = 'center'; ctx.fillText('C-02  STORES', a.x + a.w / 2, a.y - 26);
  // the briefing room: an open door, warm light inside
  doorFrame(d.x, d.y, d.w, '#ffc46a'); g = ctx.createLinearGradient(0, d.y, 0, C.WALLB); g.addColorStop(0, '#ffcf7e'); g.addColorStop(0.5, '#f59a3c'); g.addColorStop(1, '#8a4214'); ctx.fillStyle = g; ctx.fillRect(d.x, d.y, d.w, C.WALLB - d.y);
  ctx.save(); ctx.beginPath(); ctx.rect(d.x, d.y, d.w, C.WALLB - d.y); ctx.clip(); C.glow(ctx, d.x + d.w / 2, d.y + 90, 150, 150, '#fff0c8', 0.75); ctx.fillStyle = 'rgba(96,40,10,0.55)'; ctx.fillRect(d.x, C.WALLB - 96, d.w, 16); ctx.fillRect(d.x + 20, C.WALLB - 80, 12, 80); ctx.fillRect(d.x + d.w - 34, C.WALLB - 80, 12, 80); ctx.fillStyle = 'rgba(120,54,14,0.5)'; ctx.fillRect(d.x + 34, d.y + 40, d.w - 68, 74); ctx.fillStyle = 'rgba(255,236,190,0.5)'; ctx.fillRect(d.x + 44, d.y + 50, d.w - 88, 54); ctx.fillStyle = '#12303a'; ctx.fillRect(d.x, d.y, 14, C.WALLB - d.y); ctx.fillRect(d.x + d.w - 14, d.y, 14, C.WALLB - d.y); ctx.restore();
  C.glow(ctx, d.x + d.w / 2, d.y + 160, 330, 300, '#ff9a3a', 0.34); C.glow(ctx, d.x + d.w / 2, d.y - 12, 130, 46, '#ffc46a', 0.6);
  ctx.fillStyle = '#ffd9a0'; ctx.fillText('BRIEFING', d.x + d.w / 2, d.y - 26);
  // the window: a deep frame, the hole, bolts
  C.rr(ctx, w.x - 26, w.y - 26, w.w + 52, w.h + 52, w.r + 22); ctx.fillStyle = '#1d4c5b'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(190,255,250,0.28)'; ctx.fillRect(w.x - 26, w.y - 26, w.w + 52, 4); ctx.fillStyle = 'rgba(0,6,12,0.4)'; ctx.fillRect(w.x - 26, w.y + w.h + 16, w.w + 52, 10); ctx.restore();
  C.rr(ctx, w.x - 9, w.y - 9, w.w + 18, w.h + 18, w.r + 8); ctx.fillStyle = '#061219'; ctx.fill();
  for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2, bx = w.x + w.w / 2 + Math.cos(t) * (w.w / 2 + 16) * (Math.abs(Math.cos(t)) > 0.7 ? 1 : 1.02), by = w.y + w.h / 2 + Math.sin(t) * (w.h / 2 + 16); ctx.fillStyle = '#0a1f28'; ctx.beginPath(); ctx.arc(bx, by, 3.4, 0, 7); ctx.fill(); }
  ctx.save(); ctx.globalCompositeOperation = 'destination-out'; C.rr(ctx, w.x, w.y, w.w, w.h, w.r); ctx.fill(); ctx.restore();
  ctx.save(); C.rr(ctx, w.x, w.y, w.w, w.h, w.r); ctx.clip(); ctx.globalAlpha = 0.07; ctx.fillStyle = '#dffffb'; ctx.beginPath(); ctx.moveTo(w.x + 30, w.y); ctx.lineTo(w.x + 90, w.y); ctx.lineTo(w.x + 10, w.y + w.h); ctx.lineTo(w.x - 50, w.y + w.h); ctx.fill(); ctx.beginPath(); ctx.moveTo(w.x + 120, w.y); ctx.lineTo(w.x + 140, w.y); ctx.lineTo(w.x + 60, w.y + w.h); ctx.lineTo(w.x + 40, w.y + w.h); ctx.fill(); ctx.restore();
  C.glow(ctx, w.x + w.w / 2, w.y + w.h / 2 + 30, 300, 220, '#2a9ac0', 0.2);
  // darker toward the ends and the floor, so the middle holds the eye
  g = ctx.createLinearGradient(0, 300, 0, C.WALLB); g.addColorStop(0, 'rgba(2,8,12,0)'); g.addColorStop(1, 'rgba(2,8,12,0.42)'); ctx.fillStyle = g; ctx.fillRect(L, 300, R - L, C.WALLB - 300);
};
CORR.floorRefl = (wall, far) => { // the wall, the window's light and the door's light upside down in a polished floor
  const C = CORR, c = C.mk(wall.width, C.H - C.WALLB), x = c.getContext('2d'), K = wall.height / C.H;
  x.save(); x.filter = 'blur(' + 5 * K + 'px)'; x.translate(0, 0); x.scale(1, -0.62); x.drawImage(far, 0, 0, far.width, C.WALLB * K, 0, -C.WALLB * K, far.width, C.WALLB * K); x.drawImage(wall, 0, 0, wall.width, C.WALLB * K, 0, -C.WALLB * K, wall.width, C.WALLB * K); x.restore();
  x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(0, 0, 0, c.height); g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(0.55, 'rgba(0,0,0,0.32)'); g.addColorStop(1, 'rgba(0,0,0,0.05)'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
  return c;
};
CORR.fore = ctx => { // what is nearest the camera: dark shapes with a thin lit edge, a little out of focus
  const C = CORR, L = -C.M, R = C.W + C.M, ink = '#03080c', edge = 'rgba(90,230,220,0.5)', amb = 'rgba(255,176,84,0.55)';
  // a bulkhead frame at the left edge
  ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(L, 0); ctx.lineTo(96, 0); ctx.quadraticCurveTo(22, 40, 10, 150); ctx.lineTo(-6, 600); ctx.quadraticCurveTo(0, 680, 60, 720); ctx.lineTo(L, 720); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(96, 0); ctx.quadraticCurveTo(22, 40, 10, 150); ctx.lineTo(-6, 600); ctx.stroke();
  [200, 330, 460].forEach(y => { ctx.fillStyle = '#0a1a22'; ctx.beginPath(); ctx.arc(-22, y, 8, 0, 7); ctx.fill(); });
  // pipes and a cable tray overhead, cables hanging
  ctx.fillStyle = ink; ctx.fillRect(L, 0, R - L, 34); ctx.fillRect(L, 44, R - L, 13); ctx.fillStyle = edge; ctx.globalAlpha = 0.5; ctx.fillRect(L, 56, R - L, 1.6); ctx.fillRect(L, 33, R - L, 1.2); ctx.globalAlpha = 1;
  ctx.strokeStyle = ink; ctx.lineCap = 'round'; [[330, 520, 96, 7], [380, 640, 120, 4], [900, 1090, 104, 7], [1130, 1300, 90, 5]].forEach(([x1, x2, sag, lw]) => { ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x1, 50); ctx.quadraticCurveTo((x1 + x2) / 2, sag * 1.7 - 50, x2, 50); ctx.stroke(); });
  [240, 700, 1150].forEach(x => { ctx.fillStyle = ink; ctx.fillRect(x, 0, 26, 70); ctx.fillStyle = edge; ctx.globalAlpha = 0.4; ctx.fillRect(x, 69, 26, 1.5); ctx.globalAlpha = 1; });
  // a console at the lower right, its screen turned away: only its edge and a few lamps show
  ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(930, 720); ctx.lineTo(962, 640); ctx.lineTo(1006, 622); ctx.lineTo(1236, 606); ctx.lineTo(R, 600); ctx.lineTo(R, 720); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(962, 640); ctx.lineTo(1006, 622); ctx.lineTo(1236, 606); ctx.lineTo(R, 600); ctx.stroke();
  ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(1060, 618); ctx.lineTo(1074, 548); ctx.lineTo(1216, 540); ctx.lineTo(1226, 607); ctx.closePath(); ctx.fill(); ctx.strokeStyle = amb; ctx.beginPath(); ctx.moveTo(1074, 548); ctx.lineTo(1216, 540); ctx.stroke();
  [[990, 664, '#35d8cc'], [1004, 664, '#35d8cc'], [1018, 664, '#ffb454'], [990, 680, '#ffb454'], [1004, 680, '#1d5560'], [1140, 660, '#35d8cc'], [1160, 658, '#1d5560'], [1180, 656, '#ffb454']].forEach(([x, y, col]) => { ctx.fillStyle = col; ctx.fillRect(x, y, 8, 5); C.glow(ctx, x + 4, y + 2, 16, 12, col, 0.5); });
  // a low rail at the left
  ctx.fillStyle = ink; ctx.fillRect(40, 650, 330, 9); ctx.fillRect(52, 650, 9, 70); ctx.fillRect(350, 650, 9, 70); ctx.fillStyle = edge; ctx.globalAlpha = 0.45; ctx.fillRect(40, 650, 330, 1.5); ctx.globalAlpha = 1;
};
CORR.haze = ctx => { // the air: light hanging under the lamps and around the door, mist at the far wall's foot
  const C = CORR, L = -C.M, R = C.W + C.M;
  C.lamps.forEach(x => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, 150, 0, 600); g.addColorStop(0, 'rgba(70,235,220,0.16)'); g.addColorStop(1, 'rgba(70,235,220,0)'); ctx.fillStyle = g; ctx.filter = 'blur(18px)'; ctx.beginPath(); ctx.moveTo(x - 60, 150); ctx.lineTo(x + 60, 150); ctx.lineTo(x + 190, 610); ctx.lineTo(x - 190, 610); ctx.closePath(); ctx.fill(); ctx.restore(); });
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(20px)'; const d = C.door; let g = ctx.createLinearGradient(0, d.y, 0, 700); g.addColorStop(0, 'rgba(255,168,70,0.2)'); g.addColorStop(1, 'rgba(255,168,70,0.02)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.w, d.y); ctx.lineTo(d.x + d.w + 150, 720); ctx.lineTo(d.x - 190, 720); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; g = ctx.createLinearGradient(0, 430, 0, 620); g.addColorStop(0, 'rgba(40,150,160,0)'); g.addColorStop(0.6, 'rgba(40,150,160,0.13)'); g.addColorStop(1, 'rgba(40,150,160,0)'); ctx.fillStyle = g; ctx.fillRect(L, 430, R - L, 190); ctx.restore();
};
CORR.pools = ctx => { // light lying on the floor
  const C = CORR; C.lamps.forEach(x => C.glow(ctx, x, C.WALLB + 60, 260, 46, '#2ad6c8', 0.2)); C.glow(ctx, C.door.x + C.door.w / 2, C.WALLB + 54, 250, 70, '#ff9a3a', 0.5); C.glow(ctx, C.win.x + C.win.w / 2, C.WALLB + 40, 240, 40, '#3fb0d8', 0.2);
};

// ---------- the two pictures ----------
// make(canvas, kind, img): kind 'b' the layers, 'a' the rendered still; returns { draw(t) }
CORR.make = (cv, kind, img, meta) => {
  const C = CORR, K = cv.width / C.W, LW = C.W + 2 * C.M, layer = fn => { const c = C.mk(LW * K, C.H * K), x = c.getContext('2d'); x.scale(K, K); x.translate(C.M, 0); fn(x); return c; };
  const ctx = cv.getContext('2d'), people = C.people(K), put = (c, f, cam) => ctx.drawImage(c, (-C.M - cam * f) * K, 0);
  const grain = C.mk(256, 256), gx = grain.getContext('2d'), gd = gx.createImageData(256, 256); for (let i = 0; i < gd.data.length; i += 4) { const v = 128 + (C.rnd(i * 0.37) - 0.5) * 255; gd.data[i] = gd.data[i + 1] = gd.data[i + 2] = v; gd.data[i + 3] = 255; } gx.putImageData(gd, 0, 0);
  const motes = Array.from({ length: 46 }, (_, i) => ({ x: C.rnd(i + 1) * LW - C.M, y: 170 + C.rnd(i + 60) * 400, r: 0.6 + C.rnd(i + 90) * 1.3, s: 3 + C.rnd(i + 120) * 7, ph: C.rnd(i + 150) * 6.3, warm: C.rnd(i + 180) > 0.7 }));
  const finish = (t, cam) => {
    ctx.save(); ctx.scale(K, K); ctx.globalCompositeOperation = 'lighter'; motes.forEach(m => { const x = ((m.x + t * m.s + C.M) % LW) - C.M - cam * 1.3, y = m.y + Math.sin(t * 0.3 + m.ph) * 9; ctx.globalAlpha = 0.16 + 0.2 * (0.5 + 0.5 * Math.sin(t * 0.7 + m.ph)); ctx.fillStyle = m.warm ? '#ffcf8a' : '#aef6ee'; ctx.beginPath(); ctx.arc(x, y, m.r, 0, 7); ctx.fill(); }); ctx.restore();
    ctx.save(); ctx.scale(K, K); const v = ctx.createRadialGradient(640, 350, 300, 640, 360, 800); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,2,5,0.78)'); ctx.fillStyle = v; ctx.fillRect(0, 0, C.W, C.H); ctx.globalAlpha = 0.05; ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(0, 0, C.W, C.H); ctx.restore();
  };
  if (kind === 'b') {
    const far = layer(C.far), wall = layer(C.wall), refl = C.floorRefl(wall, far), crew = layer(x => C.putCrew(x, people, { refl: 0.34 })), haze = layer(C.haze), pools = layer(C.pools), fore = layer(x => { x.filter = 'blur(1.6px)'; C.fore(x); });
    return { draw: (t, on) => { const cam = on ? Math.sin(t * 0.2) * C.DRIFT : 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#02060a'; ctx.fillRect(0, 0, cv.width, cv.height);
      put(far, 0.12, cam); put(wall, 0.62, cam);
      ctx.save(); ctx.scale(K, K); const g = ctx.createLinearGradient(0, C.WALLB, 0, C.H); g.addColorStop(0, '#0b222c'); g.addColorStop(0.4, '#07161d'); g.addColorStop(1, '#02070a'); ctx.fillStyle = g; ctx.fillRect(0, C.WALLB, C.W, C.H - C.WALLB); ctx.restore();
      ctx.drawImage(refl, (-C.M - cam * 0.62) * K, C.WALLB * K);
      ctx.save(); ctx.scale(K, K); ctx.strokeStyle = 'rgba(0,4,8,0.6)'; ctx.lineWidth = 1.6; for (let X = -700; X < 2000; X += 150) { const x1 = X - cam * 0.62, x2 = 640 + (X - 640) * 2.3 - cam * 2.0; ctx.beginPath(); ctx.moveTo(x1, C.WALLB); ctx.lineTo(x2, C.H); ctx.stroke(); ctx.strokeStyle = 'rgba(120,230,225,0.05)'; ctx.beginPath(); ctx.moveTo(x1 + 2, C.WALLB); ctx.lineTo(x2 + 5, C.H); ctx.stroke(); ctx.strokeStyle = 'rgba(0,4,8,0.6)'; } [572, 598, 640, 700].forEach(y => { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(C.W, y); ctx.stroke(); }); ctx.restore();
      put(pools, 0.9, cam); put(crew, 1, cam); put(haze, 0.9, cam); put(fore, 2.0, cam); finish(t, cam); } };
  }
  // A: the rendered still, wider than the view so it can drift; the crew stand at the depth the camera was set for
  const crewA = layer(x => C.putCrew(x, people, { refl: 0.42, cast: 0 })), air = layer(x => { const g = x.createLinearGradient(0, 430, 0, 640); g.addColorStop(0, 'rgba(40,150,160,0)'); g.addColorStop(0.55, 'rgba(40,150,160,0.07)'); g.addColorStop(1, 'rgba(40,150,160,0)'); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(-C.M, 430, LW, 210); });
  const fg = meta && meta.fg;
  return { draw: (t, on) => { const cam = on ? Math.sin(t * 0.2) * C.DRIFT : 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#02060a'; ctx.fillRect(0, 0, cv.width, cv.height);
    if (img && img.width) { const sw = img.width / LW; ctx.drawImage(img, 0, 0, img.width, img.height, (-C.M - cam * (fg ? 0.8 : 1)) * K, 0, LW * K, img.height / sw * K); }
    else { ctx.fillStyle = '#9fb3c8'; ctx.font = (20 * K) + 'px system-ui'; ctx.textAlign = 'center'; ctx.fillText('The rendered still is not here yet (corridor-art/corridor3d.jpg).', cv.width / 2, 120 * K); }
    put(crewA, 1, cam); put(air, 1, cam);
    if (fg && fg.width) { const sw = fg.width / LW, z = 1.9; ctx.drawImage(fg, 0, 0, fg.width, fg.height, (-C.M - cam * z) * K, 0, LW * K, fg.height / sw * K); }
    finish(t, cam); } };
};
