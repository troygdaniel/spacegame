// THE TITLE AND THE APPROACH (card space-game-walkin-title-approach; Troy, 1 Dec 2026: "the title screen is your carrier in space; on Enter the camera glides toward her, in through a lit window, and you are at the
// ready room door", no words). This file is what the TITLE and the walk scene APPROACH (src/walkapproach.js) share: the SPACE STATION the player is docked at DRAWN in the game's own look (no outside art; Troy, 1 Dec 2026: the title and the glide go to the station whose ready room it is, not to the cruiser): a drum with a lit window row, a mast and two solar wings, which
// hangs behind the title's panels and drifts very slowly (the title, with the walk-in on: stars and the station, nothing else), and the view maths of the fall toward one window. The walk scene plays the glide (the walk's
// sequencer, src/walkin.js, owns the skip key, the switch and the hand-over). Pictures and sequence only: no simulation number is read or changed.
const TITLE_APPROACH = { glide: 6000, door: 1300, hold: 250, scale0: 0.55, scale1: 96, anchor: { x: 640, y: 360 }, win: { x: 120, y: 20, w: 16, h: 10 }, drift: 1.6, hum: [58, 7.4, 150], doorW: 220, doorH: 400 };
const titleApproachOn = () => typeof walkinOn === 'function' && !!walkinOn(); // the walk-in's one switch (src/walkin.js: ?walkin=0, the N panel row)
// the station's lines in her own units (760 across the drum, the origin at its middle): hull, bridge, engines, and the window rows (the lit one the glide falls into is TITLE_APPROACH.win)
function titleApproachHull() { return [[-380, -48], [-300, -72], [300, -72], [380, -48], [380, 48], [300, 72], [-300, 72], [-380, 48]]; } // the drum of the station
function titleApproachWindows() {
  const rows = [], A = TITLE_APPROACH.win;
  for (let i = -9; i <= 9; i++) { const x = i * 40; if (Math.abs(x - A.x) < 30) continue; rows.push({ x, y: 20, w: 9, h: 5, a: 0.55 + 0.35 * ((i * 7 + 99) % 5) / 4 }); }
  for (let i = -8; i <= 8; i++) rows.push({ x: i * 44 + 10, y: 34, w: 7, h: 3, a: 0.35 });
  return rows;
}
function titleApproachEase(p) { p = Math.min(1, Math.max(0, p)); return Math.pow(p, 1.3); } // she is slow to start, then she is on you
// where the carrier sits at progress p (0..1): the scale, and the point of her (local) that stays under the anchor
function titleApproachView(p) {
  const T = TITLE_APPROACH, e = titleApproachEase(p), sc = T.scale0 * Math.pow(T.scale1 / T.scale0, e), fx = T.win.x * e, fy = T.win.y * e;
  return { scale: sc, x: T.anchor.x - fx * sc, y: T.anchor.y - fy * sc, wall: Math.min(1, Math.max(0, (p - 0.9) / 0.1)) }; // wall: how much of the view is the ready room's wall (the last tenth of the glide)
}
function titleApproachBuild(s) { // the carrier, once, in a container behind the panels; null off the canvas (a stand-in scene without a graphics factory)
  if (!s || !s.add || !s.add.graphics || !s.add.container) return null;
  const A = TITLE_APPROACH, g = s.add.graphics(), hull = titleApproachHull();
  g.fillStyle(0x1a2b3c, 1); g.beginPath(); hull.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillPath();
  g.fillStyle(0x24394d, 1); g.fillRect(-300, -72, 600, 14); g.fillRect(-300, 58, 600, 14); // the rim plates above and below the window rows
  g.fillStyle(0x0f1b27, 1); g.fillRect(-380, -6, 760, 3); g.fillRect(-380, 46, 760, 3); // seams
  g.fillStyle(0x2b4258, 1); g.fillRect(-12, -190, 24, 118); g.fillRect(-60, -190, 120, 10); g.fillStyle(0xff7a59, 0.9); g.fillRect(-4, -200, 8, 10); // the mast, its cross-bar and its beacon
  g.fillStyle(0x1d3a55, 1); g.fillRect(-640, -60, 250, 120); g.fillRect(390, -60, 250, 120); g.fillStyle(0x2f5b86, 0.9); // the solar wings, with their cells
  for (let i = 0; i < 5; i++) { g.fillRect(-632 + i * 50, -52, 44, 104); g.fillRect(398 + i * 50, -52, 44, 104); }
  g.fillStyle(0x24394d, 1); g.fillRect(-390, -12, 10, 24); g.fillRect(380, -12, 10, 24); // the arms that hold the wings
  g.fillStyle(0x2b4258, 1); g.fillRect(-70, 72, 140, 40); g.fillStyle(0x38e1ff, 0.45); g.fillRect(-50, 96, 100, 6); // the docking arm and its bay lights
  titleApproachWindows().forEach(w => { g.fillStyle(0xffd98a, w.a); g.fillRect(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h); });
  g.fillStyle(0x0b1520, 1); g.fillRect(A.win.x - A.win.w / 2 - 2, A.win.y - A.win.h / 2 - 2, A.win.w + 4, A.win.h + 4); // the frame of the window we fall into
  g.fillStyle(0xffe6a8, 1); g.fillRect(A.win.x - A.win.w / 2, A.win.y - A.win.h / 2, A.win.w, A.win.h);
  const c = s.add.container(0, 0, [g]).setDepth(3), v = titleApproachView(0);
  c.setScale(v.scale).setPosition(v.x, v.y); return c;
}
function titleApproachMount(s) { // the title's create(): the carrier hangs in the sky (only while the walk-in is on)
  if (!titleApproachOn() || s.carrier) return null;
  s.carrier = titleApproachBuild(s); if (!s.carrier) return null;
  s.carrierT0 = (s.time && s.time.now) || 0;
  return s.carrier;
}
function titleApproachDrift(s, time) { // the slow drift of the title (her scale and place barely change)
  if (!s.carrier || s.approach) return;
  const t = (time - (s.carrierT0 || 0)) / 1000, v = titleApproachView(0);
  s.carrier.setPosition(v.x + Math.sin(t / 9) * TITLE_APPROACH.drift * 6, v.y + Math.cos(t / 13) * TITLE_APPROACH.drift * 3);
}
