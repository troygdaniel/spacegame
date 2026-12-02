// ---------- The walk-in scene 'approach' (card space-game-walkin-spine, card space-game-walkin-title-approach; owner: 9-GEN) ----------
// Troy, 1 Dec 2026: on Enter there are NO words: the camera glides toward the carrier for about six seconds, she grows until one lit window fills the view, and the picture becomes the ready room's door, which slides open.
// The picture is the title's own (src/titleapproach.js draws her and says where the camera is at each moment; the title hangs her at the same place, so the cut from the title is the same picture). The walk's sequencer
// (src/walkin.js) owns the skip key (Enter or Space: the door stays shut, the walk goes on at once), the switch and the hand-over; the last frame is the open door's light, where the ready room (src/walkreadyroom.js) begins.
// Sound: a low hum that rises (the game's own beep), a door note as the leaves part; silent is acceptable.
const WALKAPPR = { glide: 6000, door: 1300, hold: 300 }; // hold: the last 300 ms fade to black over the open door, where the ready room (a camera that fades in over 300 ms) joins without a pop
function walkApproachDoor(g, open) { // the door of the ready room: the frame, the light behind, and two leaves that slide apart (open 0..1)
  const dw = TITLE_APPROACH.doorW, dh = TITLE_APPROACH.doorH, x0 = W / 2 - dw / 2, y0 = H / 2 - dh / 2 - 20, half = dw / 2, slide = half * open;
  g.fillStyle(0x0b1520, 1); g.fillRect(x0 - 10, y0 - 12, dw + 20, 12); g.fillRect(x0 - 10, y0 - 12, 10, dh + 12); g.fillRect(x0 + dw, y0 - 12, 10, dh + 12); // lintel and posts
  g.fillStyle(0xffd98a, 1); g.fillRect(x0, y0, dw, dh); g.fillStyle(0xfff3d0, 0.9 * open); g.fillRect(x0 + half - slide, y0, slide * 2, dh); // the light behind
  g.fillStyle(0x3a5068, 1); g.fillRect(x0 - slide, y0, half, dh); g.fillRect(x0 + half + slide, y0, half, dh); // the two leaves (they slide into the wall)
  g.fillStyle(0x23374a, 1); g.fillRect(x0 - dw, y0 - 12, dw, dh + 12); g.fillRect(x0 + dw, y0 - 12, dw, dh + 12); // wall panels beside it hide the leaves
}
walkRegister({
  id: 'approach',
  enter(w, h) {
    const s = h.scene, st = w.st = { wall: null, door: null, sounded: false };
    const sg = w.st.stars = s.add.graphics().setDepth(-20); let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648; // the stars are drawn here, not tiled: a tile sprite of the title's sky drew OVER the station in Chrome (the fill-the-window backdrop)
    for (let i = 0; i < 170; i++) { const x = rnd() * W, y = rnd() * H, big = rnd() < 0.08; sg.fillStyle(rnd() < 0.2 ? 0xffd9b0 : 0xcfe6ff, 0.35 + rnd() * 0.6); sg.fillRect(x, y, big ? 3 : 2, big ? 3 : 2); }
    h.layer.add(sg);
    const c = w.st.carrier = titleApproachBuild(s); if (c) h.layer.add(c);
    st.wall = s.add.graphics().setDepth(20); st.door = s.add.graphics().setDepth(21); h.layer.add([st.wall, st.door]);
    try { const T = TITLE_APPROACH; beep(T.hum[0], T.hum[1], 'sine', 0.05, T.hum[2]); beep(T.hum[0] * 2, T.hum[1], 'triangle', 0.015, T.hum[2] * 2); } catch (e) { /* silent is acceptable */ }
  },
  update(w, h, dt) {
    const st = w.st; if (!st) return;
    const el = w.t, p = Math.min(1, el / WALKAPPR.glide), v = titleApproachView(p);
    if (st.carrier) st.carrier.setScale(v.scale).setPosition(v.x, v.y);
    st.wall.clear(); if (v.wall > 0) { st.wall.fillStyle(0x16202c, v.wall); st.wall.fillRect(-W, -H, W * 3, H * 3); st.wall.fillStyle(0x23374a, v.wall * 0.8); st.wall.fillRect(-W, H - 150, W * 3, H); } // the corridor's wall comes in the last tenth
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
