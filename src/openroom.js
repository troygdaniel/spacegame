// THE BRIEFING ROOM BEYOND THE DOOR (card space-game-title-briefing-one-shot; Troy, 8 Dec 2026: "zooming into the briefing room.. have that be a single transition.. with the center screen being the briefing screen. want the transition to be smoother"). PLAY LANE ONLY, NOT FOR MAIN.
// The opening's shot (src/openstage.js, src/walkopening.js) ended in a wash of white light at the briefing door and the mission board faded up over a dark ground: two pictures and a cover between them. With this file the door has a ROOM behind it:
// a warm-lit briefing room with a table and, on its far wall, the CENTRE SCREEN. The camera does not stop at the door: it goes through it, over the table and on to that screen until its glass is the whole frame, and the mission board
// (src/briefscreendraw.js) is drawn ON that glass from the moment it can be read. One move, no wash, no fade, no second picture.
// HOW IT IS SEEN: a pinhole camera. The door's wall is the plane at depth 0, where the opening's pictures are drawn at scale 1 when the camera stands 1 away (the stage's zoom z is 1). A thing at depth k behind that wall is drawn at scale 1 / (c + k),
// c the camera's distance to the wall: 1 before the push, 0 as it passes the door, negative inside the room. The push is the camera's `d` (0 to 1): c = 1 + (cEnd - 1) * d, and cEnd is where the screen (SW wide on the far wall) is 1280 wide.
// Pure numbers first (tests/openroom.mjs runs them in Node), the painter after. Drawn with paths and gradients on the stage's own canvas: no image, no word (the board's words are the board's own), and no simulation number is read or changed.
// SWITCH  CAMP.flags.openroom (on), ?openroom=0 puts the wash of light and the fade back. It only matters where the opening is on.
const OPENROOM = {
  addr: 'openroom',
  L: 1.6,                                // how deep the room is: the far wall is this many camera-distances behind the door's wall
  SW: 330, SH: 330 * 9 / 16,             // the centre screen on the far wall, in the door wall's units (16:9, as the board's 1280 by 720)
  RW: 1100, CEIL: 150, FLOOR: 554,       // the room: its width, the ceiling's y and the floor's y (the floor is the corridor's own: OPENART.WALLB)
  EYE: 400, END: 360,                    // the camera's height in the push (the stage's cy for the beat `out`), and where the screen's middle must be when it is the whole frame
  JAMB: 14,                              // the door's jambs, inside its opening (src/openart.js paints them)
  near: 0.06,                            // nothing nearer to the camera than this is drawn, and with the door's wall nearer than this the corridor is no longer drawn at all
  show: [480, 1000],                     // the real board comes up on the glass while the glass is between these widths on the frame (smaller, its words are a shimmer)
  table: { x: 210, y: 474, k0: 0.5, k1: 1.08, lip: 16 },   // half its width, its top's y, where it starts and ends in depth, how thick its top is
  lamps: [[0.28, 0.5], [0.92, 1.14]],    // two lamp panels in the ceiling: from and to in depth
  ribs: [0.4, 0.8, 1.2],                 // frames round the room, in depth
  sides: [1040, 1280]                    // the dark sides (wallSidesOn): what is outside the glass goes dark while the glass grows between these widths on the frame
};
function openRoomOn() { // the address (?openroom=0 or =1), then the table's switch
  try { const m = typeof location !== 'undefined' && location && /[?&]openroom=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) {}
  return typeof campFlag === 'function' && !!campFlag('openroom');
}
const openRoomEnd = () => OPENROOM.SW / 1280 - OPENROOM.L;                       // the camera's distance to the door's wall when the screen is the frame (negative: it is inside)
const openRoomC = d => 1 + (openRoomEnd() - 1) * Math.max(0, Math.min(1, +d || 0)); // ... and at the push's d
const openRoomScreenY = () => OPENROOM.EYE - (OPENROOM.EYE - OPENROOM.END) * OPENROOM.SW / 1280; // the screen's middle on the far wall, so that it is at END when the screen is the frame
// what the room is seen with: cam is the stage's camera { z, cx, cy, oy, d }, doorX the middle of the door on the frame as the wall is drawn at scale 1, endX the same when the camera is in front of the door (the screen's middle is the frame's then)
function openRoomView(cam, doorX, endX) {
  const z = cam && cam.z > 0 ? cam.z : 1;
  return { cc: openRoomC(cam && cam.d) / z, cx: cam ? +cam.cx || 0 : 640, cy: cam ? +cam.cy || 0 : 360, oy: cam ? +cam.oy || 0 : 0, X0: +doorX || 0, sx: 640 - (endX == null ? 640 : +endX), d: cam ? +cam.d || 0 : 0 };
}
// a point of the room on the frame: X from the door's middle, Y as the corridor's y, k its depth behind the door's wall; null when it is not in front of the camera
function openRoomProj(v, X, Y, k) {
  const den = v.cc + k; if (!(den >= OPENROOM.near * 0.999)) return null;
  const q = 1 / den; return { x: v.cx + (v.X0 + X - v.cx) * q, y: v.cy + (Y - v.cy) * q - v.oy, q };
}
// the centre screen's glass on the frame: { x, y, w, h }; exactly the frame when the push is over
function openRoomScreenRect(v) {
  const R = OPENROOM; if (v.d >= 0.9999) return { x: 0, y: 0, w: 1280, h: 720 };
  const p = openRoomProj(v, v.sx, openRoomScreenY(), R.L); if (!p) return { x: 0, y: 0, w: 1280, h: 720 };
  return { x: p.x - R.SW * p.q / 2, y: p.y - R.SH * p.q / 2, w: R.SW * p.q, h: R.SH * p.q };
}
const openRoomAlpha = w => { const S = OPENROOM.show, k = Math.max(0, Math.min(1, (w - S[0]) / (S[1] - S[0]))); return k * k * (3 - 2 * k); }; // how much of the real board shows on a glass this wide
const openRoomDeep = v => v.cc < OPENROOM.near; // the camera is at the door's wall or past it: only the room is seen
// DARK SIDES BESIDE THE SCREEN (card space-game-wall-dark-sides; Troy, 12 Dec 2026): when the glass is the frame, a window wider than 16:9 showed the room's brown wall and the screen's teal bezel in a strip on each side of the board.
// As the glass grows over its last part (OPENROOM.sides: from and to, its width on the frame) everything outside it goes to the dark ground the board stands on, so the board ends with plain dark sides. Picture only.
// SWITCH  CAMP.flags.wallsides (on), ?wallsides=0 shows the wall and the bezel beside the board as before.
function wallSidesOn() { // the address (?wallsides=0 or =1), then the table's switch
  try { const m = typeof location !== 'undefined' && location && /[?&]wallsides=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) {}
  return typeof campFlag === 'function' && !!campFlag('wallsides');
}
const openRoomSides = w => { const S = OPENROOM.sides, k = Math.max(0, Math.min(1, (w - S[0]) / (S[1] - S[0]))); return k * k * (3 - 2 * k); }; // how dark the sides are beside a glass this wide (0 none, 1 the ground itself)
function openRoomSidesDraw(ctx, sc, x0, x1) { // everything outside the glass sc, from x0 to x1 of the frame's units, toward the dark ground
  const a = wallSidesOn() ? openRoomSides(sc.w) : 0; if (!(a > 0)) return false;
  ctx.fillStyle = 'rgba(2,6,10,' + a + ')';
  if (sc.x > x0) ctx.fillRect(x0, -60, sc.x - x0, 840);
  if (sc.x + sc.w < x1) ctx.fillRect(sc.x + sc.w, -60, x1 - sc.x - sc.w, 840);
  if (sc.y > -60) ctx.fillRect(sc.x, -60, sc.w, sc.y + 60);
  if (sc.y + sc.h < 780) ctx.fillRect(sc.x, sc.y + sc.h, sc.w, 780 - sc.y - sc.h);
  return true;
}

// ---------- the painter ----------
// ctx is in the frame's units (the stage's S.tf(ctx, 1, 0, 0)); t in seconds; lay is the board's layout (bscrLayout: the tiles are drawn on the glass before the real board comes up); wide: the frame's left edge and width as the window shows it
function openRoomDraw(ctx, v, t, lay, wide) {
  const R = OPENROOM, A = OPENART, I = A.INT, hw = R.RW / 2, T = R.table, kn = k => Math.max(k, R.near - v.cc), P = (X, Y, k) => openRoomProj(v, X, Y, k);
  const poly = (pts, fill) => { if (pts.some(p => !p)) return false; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); return true; };
  const grad = (a, b, c0, c1) => { const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; };
  const VL = wide ? wide.x : 0, VW = wide ? wide.w : 1280, deep = openRoomDeep(v) || v.inside === true, d = I.door, k0 = kn(0); // (inside: a view that is never through the door's opening, whatever its distance: the room after the briefing, src/briefroom.js)
  ctx.save();
  if (!deep) { const a = P(-d.w / 2 + R.JAMB, d.y, 0), b = P(d.w / 2 - R.JAMB, R.FLOOR, 0); ctx.beginPath(); ctx.rect(a.x, a.y, b.x - a.x, b.y - a.y); ctx.clip(); } // before the door, the room is what the opening shows of it
  ctx.fillStyle = '#1c110b'; ctx.fillRect(VL - 10, -60, VW + 20, 840);
  const bl = P(-hw, R.CEIL, R.L), br = P(hw, R.FLOOR, R.L), sc = openRoomScreenRect(v), scx = sc.x + sc.w / 2, scy = sc.y + sc.h / 2, q = bl.q;
  // the far wall: warm panels, darker toward the floor
  { const g = ctx.createLinearGradient(0, bl.y, 0, br.y); g.addColorStop(0, '#8a5a2e'); g.addColorStop(0.45, '#6a4324'); g.addColorStop(1, '#38220f'); ctx.fillStyle = g; ctx.fillRect(bl.x, bl.y, br.x - bl.x, br.y - bl.y);
    ctx.fillStyle = 'rgba(20,10,4,0.5)'; for (let i = -4; i <= 4; i++) { const p = P(i * 122 + 61, R.CEIL, R.L); ctx.fillRect(p.x - q, bl.y, 2 * q, br.y - bl.y); } [0.2, 0.74].forEach(f => ctx.fillRect(bl.x, bl.y + (br.y - bl.y) * f - q, br.x - bl.x, 2 * q));
    ctx.fillStyle = 'rgba(255,214,150,0.16)'; ctx.fillRect(bl.x, bl.y + (br.y - bl.y) * 0.74 + q, br.x - bl.x, 1.2 * q);
    [-1, 1].forEach(sd => { const p = P(sd * 300, openRoomScreenY() - 4, R.L); ctx.fillStyle = '#ffe6b8'; A.rr(ctx, p.x - 7 * q, p.y - 62 * q, 14 * q, 124 * q, 6 * q); ctx.fill(); A.glow(ctx, p.x, p.y, 120 * q, 190 * q, '#ffb050', 0.5); }); } // two lamps on the wall, either side of the screen
  // the ceiling, the floor, the two walls: from the far wall toward the camera
  { const far = R.L, c = [P(-hw, R.CEIL, k0), P(hw, R.CEIL, k0), P(hw, R.CEIL, far), P(-hw, R.CEIL, far)], f = [P(-hw, R.FLOOR, k0), P(hw, R.FLOOR, k0), P(hw, R.FLOOR, far), P(-hw, R.FLOOR, far)];
    if (c.every(Boolean)) { poly(c, grad({ x: 0, y: c[0].y }, { x: 0, y: c[2].y }, '#241509', '#5b3a1e')); poly(f, grad({ x: 0, y: f[0].y }, { x: 0, y: f[2].y }, '#120a06', '#4a2f19'));
      poly([c[0], c[3], f[3], f[0]], grad({ x: c[0].x, y: 0 }, { x: c[3].x, y: 0 }, '#2a190d', '#5e3c20')); poly([c[1], c[2], f[2], f[1]], grad({ x: c[1].x, y: 0 }, { x: c[2].x, y: 0 }, '#2a190d', '#5e3c20')); }
    // seams in the floor, running to the far wall, and the screen's light lying on it
    ctx.lineWidth = Math.max(1, 1.4 * q); ctx.strokeStyle = 'rgba(8,4,2,0.55)'; for (let i = -4; i <= 4; i++) { const a = P(i * 125, R.FLOOR, k0), b = P(i * 125, R.FLOOR, far); if (a && b) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }
    const fl = P(v.sx, R.FLOOR, R.L - 0.16); if (fl) { A.glow(ctx, fl.x, fl.y, 300 * fl.q, 30 * fl.q, '#2ad6c8', 0.42); A.glow(ctx, fl.x, fl.y, 470 * fl.q, 46 * fl.q, '#ff9a3a', 0.2); } }
  // the frames round the room, and the lamp panels in the ceiling
  R.ribs.slice().reverse().forEach(k => { const a = P(-hw, R.CEIL, k), b = P(hw, R.FLOOR, k); if (!a || !b) return; const w = 26 * a.q; ctx.fillStyle = '#1d1109'; ctx.fillRect(a.x, a.y, w, b.y - a.y); ctx.fillRect(b.x - w, a.y, w, b.y - a.y); ctx.fillRect(a.x, a.y, b.x - a.x, w * 0.7);
    ctx.fillStyle = 'rgba(255,196,120,0.22)'; ctx.fillRect(a.x + w, a.y + w * 0.7, 2 * a.q, b.y - a.y - w * 0.7); ctx.fillRect(b.x - w - 2 * a.q, a.y + w * 0.7, 2 * a.q, b.y - a.y - w * 0.7); ctx.fillRect(a.x + w, a.y + w * 0.7, b.x - a.x - 2 * w, 2 * a.q); });
  R.lamps.forEach(([ka, kb]) => { const a = kn(ka); if (a >= kb) return; const pts = [P(-150, R.CEIL + 1, a), P(150, R.CEIL + 1, a), P(150, R.CEIL + 1, kb), P(-150, R.CEIL + 1, kb)]; if (!poly(pts, '#fff0d0')) return; const m = P(0, R.CEIL + 1, (a + kb) / 2); A.glow(ctx, m.x, m.y + 30 * m.q, 330 * m.q, 150 * m.q, '#ffb050', 0.4); });
  // the centre screen: a frame, the dark glass, its light on the wall
  { const b = 15 * q, g = sc.w / 1280, wa = 1 - openRoomAlpha(sc.w); // wa: the bars that stand for words go as the real words come
    A.glow(ctx, scx, scy, sc.w * 0.95, sc.h * 1.05, '#2ad6c8', 0.34);
    A.rr(ctx, sc.x - b, sc.y - b, sc.w + 2 * b, sc.h + 2 * b, 9 * q); ctx.fillStyle = '#0d2a33'; ctx.fill(); ctx.fillStyle = 'rgba(170,250,244,0.4)'; ctx.fillRect(sc.x - b + 8 * q, sc.y - b, sc.w + 2 * b - 16 * q, Math.max(1, 1.6 * q));
    ctx.fillStyle = '#35d8cc'; ctx.fillRect(scx - 30 * q, sc.y + sc.h + b * 0.42, 60 * q, Math.max(1, 2.2 * q));
    ctx.fillStyle = '#040a12'; ctx.fillRect(sc.x, sc.y, sc.w, sc.h);
    // the board as it will be, without its words: the same bands and tiles the real one draws (src/briefscreendraw.js bscrListPaint), so the real one comes up on its own picture
    ctx.save(); ctx.beginPath(); ctx.rect(sc.x, sc.y, sc.w, sc.h); ctx.clip(); ctx.translate(sc.x, sc.y); ctx.scale(g, g);
    const comic = typeof boardComicCanvas === 'function' ? boardComicCanvas(lay) : null;   // the comic's contents page (src/boardcomic.js): the board's own picture, so it is on the glass from the door
    if (comic) ctx.drawImage(comic, 0, 0, 1280, 720); else {
    ctx.fillStyle = '#07131f'; ctx.fillRect(0, 64, 1280, 586); ctx.fillStyle = 'rgba(42,88,115,0.9)'; ctx.fillRect(0, 63.5, 1280, 1.4); ctx.fillRect(0, 649.5, 1280, 1.4); ctx.fillStyle = 'rgba(127,233,255,' + 0.75 * wa + ')'; ctx.fillRect(40, 26, 130, 12); ctx.fillStyle = 'rgba(127,233,255,0.5)'; ctx.fillRect(40, 53, 80, 2);
    if (lay && lay.tiles) { lay.heads.forEach(h => { ctx.fillStyle = 'rgba(159,179,200,' + 0.6 * wa + ')'; ctx.fillRect(h.x, h.y + 3, 120, 9); ctx.fillStyle = 'rgba(42,88,115,0.7)'; ctx.fillRect(h.x, h.y + 20, 200, 1.2); });
      lay.tiles.forEach(tl => { const live = tl.state === 'done' || tl.state === 'passed' || tl.state === 'next'; ctx.fillStyle = live ? (tl.state === 'done' ? '#0b2236' : '#081a2b') : '#07131f'; ctx.fillRect(tl.x, tl.y, tl.w, tl.h); ctx.strokeStyle = live ? 'rgba(77,122,150,0.7)' : 'rgba(28,59,82,0.7)'; ctx.lineWidth = 1.2; ctx.strokeRect(tl.x, tl.y, tl.w, tl.h);
        ctx.globalAlpha = wa; ctx.fillStyle = tl.state === 'next' ? 'rgba(255,211,122,0.8)' : live ? 'rgba(127,233,255,0.7)' : 'rgba(77,106,134,0.6)'; ctx.fillRect(tl.x + 12, tl.y + 13, 26, 8); ctx.fillStyle = live ? 'rgba(232,246,255,0.7)' : 'rgba(111,138,160,0.5)'; ctx.fillRect(tl.x + 12, tl.y + 34, Math.min(tl.w - 24, 30 + String(tl.title || '').length * 8), 10); ctx.globalAlpha = 1; }); } }
    ctx.restore();
    const sh = ctx.createLinearGradient(sc.x, sc.y, sc.x + sc.w * 0.6, sc.y + sc.h); sh.addColorStop(0, 'rgba(160,255,250,' + (0.1 * (1 - openRoomAlpha(sc.w))) + ')'); sh.addColorStop(0.5, 'rgba(160,255,250,0)'); ctx.fillStyle = sh; ctx.fillRect(sc.x, sc.y, sc.w, sc.h); } // a sheen on the glass, gone when the board is read
  // the table: a foot, the edge toward the camera, its top with the screen's light along the far edge. The camera goes over it
  { const a = kn(T.k0); if (a < T.k1) { const m = (T.k0 + T.k1) / 2, ft = P(-34, T.y, Math.max(a, m)), fb = P(34, R.FLOOR, Math.max(a, m)); if (ft && fb && Math.max(a, m) === m) { ctx.fillStyle = '#0d0704'; ctx.fillRect(ft.x, ft.y, fb.x - ft.x, fb.y - ft.y); }
      const tp = [P(-T.x, T.y, a), P(T.x, T.y, a), P(T.x * 0.94, T.y, T.k1), P(-T.x * 0.94, T.y, T.k1)];
      if (tp.every(Boolean)) { if (a === T.k0) { const e0 = P(-T.x, T.y + T.lip, a), e1 = P(T.x, T.y + T.lip, a); poly([tp[0], tp[1], e1, e0], '#0b0603'); }
        poly(tp, grad({ x: 0, y: tp[0].y }, { x: 0, y: tp[2].y }, '#2b1a0f', '#3c2a1c')); const e = P(-T.x * 0.94, T.y, T.k1 - 0.1), e2 = P(T.x * 0.94, T.y, T.k1 - 0.1); if (e && e2) poly([e, e2, tp[2], tp[3]], 'rgba(60,220,205,0.13)');
        [-0.5, 0, 0.5].forEach(u => { const p = P(u * T.x * 1.2, T.y, a + (T.k1 - a) * 0.45); if (p) { ctx.fillStyle = 'rgba(255,190,110,0.5)'; ctx.fillRect(p.x - 16 * p.q, p.y - 1.5 * p.q, 32 * p.q, 3 * p.q); } }); } } }
  // the air: warm under the lamps
  { const m = P(0, R.CEIL + 120, Math.max(k0, R.L * 0.5)); if (m) A.glow(ctx, m.x, m.y, 520 * m.q, 260 * m.q, '#ffa850', 0.16); }
  if (deep) openRoomSidesDraw(ctx, sc, VL - 10, VL + VW + 10); // the dark sides beside the glass as it becomes the frame (card space-game-wall-dark-sides; ?wallsides=0: the wall and the bezel, as before)
  ctx.restore();
}
