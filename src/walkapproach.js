// ---------- The walk-in scene 'approach' (card space-game-walkin-spine, card space-game-walkin-title-approach; owner: 9-GEN) ----------
// Troy, 1 Dec 2026: on Enter there are NO words: the camera glides toward the carrier for about six seconds, she grows until one lit window fills the view, and the picture becomes the ready room's door, which slides open.
// The picture is the title's own (src/titleapproach.js draws her and says where the camera is at each moment; the title hangs her at the same place, so the cut from the title is the same picture). The walk's sequencer
// (src/walkin.js) owns the skip key (Enter or Space: the door stays shut, the walk goes on at once), the switch and the hand-over; the last frame is the open door's light, where the ready room (src/walkreadyroom.js) begins.
// Sound: a low hum that rises (the game's own beep), a door note as the leaves part; silent is acceptable.
const WALKAPPR = { glide: TITLE_APPROACH.glide, door: 1300, hold: 300 }; // hold: the last 300 ms fade to black over the open door, where the ready room (a camera that fades in over 300 ms) joins without a pop
function walkApproachDoor(g, open) { // the corridor and its door in one-point perspective (open 0..1): walls, ceiling and floor running away, a frame with thickness, two leaves that slide into the wall, light that spills over the floor, and a slow push in
  const k = open * open * (3 - 2 * open), sc = 1 + 0.45 * k, vx = W / 2, vy = H / 2 - 40, fw = 210 * sc, fh = 235 * sc, fy1 = vy + fh * 0.88, fx0 = vx - fw, fx1 = vx + fw, fy0 = vy - fh * 1.12; // the far wall (the door's wall): its box grows as the camera moves in
  const nx0 = -W, nx1 = W * 2, ny0 = -H, ny1 = H * 2, quad = (col, a, p) => { g.fillStyle(col, a); g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fillPath(); };
  const lerp = (a, b, t) => a + (b - a) * t;
  quad(0x1f2f40, 1, [nx0, ny0, fx0, fy0, fx0, fy1, nx0, ny1]); quad(0x192737, 1, [nx1, ny0, fx1, fy0, fx1, fy1, nx1, ny1]); quad(0x111b27, 1, [nx0, ny0, nx1, ny0, fx1, fy0, fx0, fy0]); quad(0x16212d, 1, [nx0, ny1, nx1, ny1, fx1, fy1, fx0, fy1]); // left wall, right wall, ceiling, floor
  quad(0x2b4056, 1, [fx0, fy0, fx1, fy0, fx1, fy1, fx0, fy1]); // the door's wall
  for (let i = 1; i <= 5; i++) { const t = 1 - 1 / (1 + i * 0.9), ax = lerp(fx0, nx0, t * 0.5), bx = lerp(fx1, nx1, t * 0.5), ay = lerp(fy0, ny0, t * 0.5), by = lerp(fy1, ny1, t * 0.5); // seams across the walls, ceiling and floor: they run away toward the door
    g.lineStyle(2, 0x4d6a86, 0.45); g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax, by); g.moveTo(bx, ay); g.lineTo(bx, by); g.moveTo(ax, by); g.lineTo(bx, by); g.moveTo(ax, ay); g.lineTo(bx, ay); g.strokePath(); }
  for (let i = 0; i < 2; i++) { const t0 = 0.12 + i * 0.3, t1 = t0 + 0.1, ya = lerp(fy0, ny0, t0), yb = lerp(fy0, ny0, t1), xa0 = lerp(vx - 70, vx - 230, t0), xa1 = lerp(vx + 70, vx + 230, t0), xb0 = lerp(vx - 70, vx - 230, t1), xb1 = lerp(vx + 70, vx + 230, t1); quad(0xcfe9ff, 0.55, [xa0, ya, xa1, ya, xb1, yb, xb0, yb]); } // two light panels in the ceiling
  g.lineStyle(3, 0x38e1ff, 0.45); g.beginPath(); g.moveTo(lerp(fx0, nx0, 0.35), lerp(fy1, ny1, 0.35)); g.lineTo(fx0, fy1); g.moveTo(lerp(fx1, nx1, 0.35), lerp(fy1, ny1, 0.35)); g.lineTo(fx1, fy1); g.strokePath(); // the floor's guide strips
  const dw = 78 * sc, dh = 190 * sc, dx0 = vx - dw, dx1 = vx + dw, dy1 = fy1, dy0 = dy1 - dh, fr = 12 * sc; // the door in its wall
  quad(0x0b1520, 1, [dx0 - fr, dy0 - fr, dx1 + fr, dy0 - fr, dx1 + fr, dy1, dx0 - fr, dy1]); // the frame, with thickness
  quad(0xffd98a, 1, [dx0, dy0, dx1, dy0, dx1, dy1, dx0, dy1]); quad(0xfff3d0, 0.9 * open, [vx - dw * open, dy0, vx + dw * open, dy0, vx + dw * open, dy1, vx - dw * open, dy1]); // the light behind
  const slide = dw * open; quad(0x4a6179, 1, [dx0 - slide, dy0, vx - slide, dy0, vx - slide, dy1, dx0 - slide, dy1]); quad(0x3a5068, 1, [vx + slide, dy0, dx1 + slide, dy0, dx1 + slide, dy1, vx + slide, dy1]); // the two leaves (they slide into the wall: the wall panels beside the door cover them)
  quad(0x2b4056, 1, [dx0 - fr - dw, dy0 - fr, dx0 - fr, dy0 - fr, dx0 - fr, dy1, dx0 - fr - dw, dy1]); quad(0x2b4056, 1, [dx1 + fr, dy0 - fr, dx1 + fr + dw, dy0 - fr, dx1 + fr + dw, dy1, dx1 + fr, dy1]);
  quad(0x07101a, 1, [dx0 - fr, dy0 - fr, dx0, dy0, dx0, dy1, dx0 - fr, dy1]); quad(0x07101a, 1, [dx1 + fr, dy0 - fr, dx1, dy0, dx1, dy1, dx1 + fr, dy1]); // the reveal: the frame's inner sides, which have thickness
  if (open > 0) { for (let i = 0; i < 4; i++) { const f = 1 - i * 0.22; quad(0xffc86a, 0.2 * open, [dx0, dy1, dx1, dy1, dx1 + 190 * open * f, dy1 + 230 * open * f, dx0 - 190 * open * f, dy1 + 230 * open * f]); } quad(0xffe6a8, 0.10 * open, [dx0 - 60, dy0 - 40, dx1 + 60, dy0 - 40, dx1 + 60, dy1, dx0 - 60, dy1]); } // light spills over the floor, and a glow round the door
}
walkRegister({
  id: 'approach',
  enter(w, h) {
    const s = h.scene, st = w.st = { g: null, wall: null, door: null, sounded: false };
    const pic = typeof titleApproachBuild === 'function' ? titleApproachBuild(s) : null; st.g = pic && pic.g ? pic.g : s.add.graphics().setDepth(3); st.wall = s.add.graphics().setDepth(20); st.door = s.add.graphics().setDepth(21); h.layer.add([st.g, st.wall, st.door]); // the cruiser (src/titlecruiser.js) or the station (src/orbstdraw.js) is painted into the same picture the title hangs
    try { const T = TITLE_APPROACH; beep(T.hum[0], T.hum[1], 'sine', 0.05, T.hum[2]); beep(T.hum[0] * 2, T.hum[1], 'triangle', 0.015, T.hum[2] * 2); } catch (e) { /* silent is acceptable */ }
  },
  update(w, h, dt) {
    const st = w.st; if (!st) return;
    const el = w.t, p = Math.min(1, el / WALKAPPR.glide), wall = Math.min(1, Math.max(0, (p - 0.975) / 0.025)); // a hard cut from the window's light to the corridor (no slow cross-fade: it went to mud)
    titleApproachPaint(st.g, p, W, H);
    st.wall.clear(); if (wall > 0) { st.wall.fillStyle(0x16202c, wall); st.wall.fillRect(-W, -H, W * 3, H * 3); st.wall.fillStyle(0x23374a, wall * 0.8); st.wall.fillRect(-W, H - 150, W * 3, H); } // the corridor's wall cuts in at the end, over the window's light
    st.door.clear();
    if (p >= 1) {
      const k = Math.min(1, (el - WALKAPPR.glide) / WALKAPPR.door), open = k * k * (3 - 2 * k);
      walkApproachDoor(st.door, open);
      const tail = el - WALKAPPR.glide - WALKAPPR.door; if (tail > 0) { st.door.fillStyle(0x000000, Math.min(1, tail / WALKAPPR.hold)); st.door.fillRect(-W, -H, W * 3, H * 3); }
      if (!st.sounded && k > 0.05) { st.sounded = true; try { beep(220, 0.35, 'sawtooth', 0.025, -120); } catch (e) { /* silent */ } }
    }
  },
  skip(w, h) { w.st = null; },
  done(w, h) { return !w.st || w.t >= WALKAPPR.glide + WALKAPPR.door + WALKAPPR.hold; },
  leave(w, h) { w.st = null; }
});
