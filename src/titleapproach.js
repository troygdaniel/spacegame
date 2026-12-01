// THE TITLE AND THE APPROACH (card space-game-walkin-title-approach; Troy, 1 Dec 2026: "the title screen is your carrier in space; on Enter the camera glides toward her, in through a lit window, and you are at the
// ready room door", no words). The carrier is DRAWN here in the game's own look (no outside art): a long hull with a lit window row, hanging behind the title's panels and drifting very slowly. On Enter (the
// Campaign door: the key, K, or a click) the panels go, and for TITLE_APPROACH.glide ms the camera falls toward one window (she grows until the window fills the view), a low hum rises, the picture becomes the wall
// of the ready room's door, and the door slides open on the light: that last frame is the hand-over (the ready room scene fades in from it). Enter, Space or Esc skips at once. Pictures and sequence only: no
// simulation number is read or changed. The carrier's name comes from content (camp.map.carrier); nothing here is baked in. The walk-in switch: ?walkin=0 (also off, no, false) turns this off, and the title then
// does what it always did (a sequencer, when it lands, can also answer titleApproachOn).
const TITLE_APPROACH = { glide: 6000, door: 1300, hold: 250, scale0: 0.55, scale1: 96, anchor: { x: 640, y: 360 }, win: { x: 120, y: 20, w: 16, h: 10 }, drift: 1.6, hum: [58, 7.4, 150] };
const TITLE_APPROACH_OFF = ['0', 'off', 'no', 'false'];
function titleApproachOn() { // the one switch (address walkin=0|off|no|false); on for everybody else
  try { if (typeof walkinOn === 'function') return !!walkinOn(); } catch (e) { /* a sequencer that is not there yet */ }
  try { const m = /[?&]walkin=([^&#]*)/i.exec(typeof location !== 'undefined' ? location.search || '' : ''); if (m && TITLE_APPROACH_OFF.indexOf(decodeURIComponent(m[1]).toLowerCase()) >= 0) return false; } catch (e) { /* no address */ }
  return true;
}
// the carrier's lines in her own units (1000 long, the origin at her middle): hull, bridge, engines, and the window rows (the lit one the glide falls into is TITLE_APPROACH.win)
function titleApproachHull() { return [[-500, 12], [-440, -38], [-300, -46], [260, -46], [420, -22], [500, 10], [430, 50], [-450, 50]]; }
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
  g.fillStyle(0x24394d, 1); g.fillRect(-300, -46, 560, 14); g.fillRect(150, -92, 130, 46); g.fillStyle(0x0f1b27, 1); g.fillRect(-440, 40, 880, 10); // upper deck, bridge, keel shadow
  g.fillStyle(0x38e1ff, 0.5); g.fillRect(168, -80, 94, 6); // the bridge's glass
  g.fillStyle(0x38e1ff, 0.35); g.fillRect(-520, -2, 36, 28); g.fillStyle(0xbff6ff, 0.8); g.fillRect(-506, 6, 22, 12); // the engines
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
  const A = TITLE_APPROACH, nm = typeof uiText === 'function' ? uiText('camp.map.carrier') : '';
  if (nm && s.add.text) s.carrierName = s.add.text(A.anchor.x, A.anchor.y + 70, nm, { fontFamily: 'monospace', fontSize: '13px', color: '#7fb4cc' }).setOrigin(0.5).setAlpha(0.7).setDepth(3);
  return s.carrier;
}
function titleApproachDrift(s, time) { // the slow drift of the title (her scale and place barely change)
  if (!s.carrier || s.approach) return;
  const t = (time - (s.carrierT0 || 0)) / 1000, v = titleApproachView(0);
  s.carrier.setPosition(v.x + Math.sin(t / 9) * TITLE_APPROACH.drift * 6, v.y + Math.cos(t / 13) * TITLE_APPROACH.drift * 3);
  if (s.carrierName) s.carrierName.setPosition(v.x + Math.sin(t / 9) * TITLE_APPROACH.drift * 6, TITLE_APPROACH.anchor.y + 70);
}
function titleApproachPlay(s, done) { // Enter on the Campaign door: the glide; done() is the ready room (once, however it ended)
  if (s.approach || s.leaving) return false;
  if (!s.carrier || typeof performance === 'undefined') { done(); return true; }
  const T = TITLE_APPROACH, now = () => performance.now(), A = s.approach = { t0: now(), done, fin: false };
  (s.scrParts || []).forEach(p => typeof scrHostSet === 'function' && scrHostSet(p, 'visibility', 'hidden'));
  if (s.scrHost && s.scrHost.root && s.scrHost.root.style) s.scrHost.root.style.visibility = 'hidden';
  if (s.carrierName) s.carrierName.setVisible(false);
  A.wall = s.add.graphics().setDepth(40); A.door = s.add.graphics().setDepth(41);
  A.hint = s.add.text(W / 2, H - 28, typeof uiText === 'function' ? uiText('scr.title.approach.skip') : '', { fontFamily: 'monospace', fontSize: '13px', color: '#5b7a92' }).setOrigin(0.5).setDepth(42).setAlpha(0.8);
  try { beep(T.hum[0], T.hum[1], 'sine', 0.05, T.hum[2]); beep(T.hum[0] * 2, T.hum[1], 'triangle', 0.015, T.hum[2] * 2); } catch (e) { /* silent is acceptable */ }
  return true;
}
function titleApproachFinish(s, whole) { // the end (whole: the door is open and its light stays up until the scene goes), or a skip: one hand-over
  const A = s.approach; if (!A || A.fin) return; A.fin = true;
  const d = A.done; if (!whole) { if (A.wall) A.wall.destroy(); if (A.door) A.door.destroy(); } if (A.hint) A.hint.destroy();
  d();
}
function titleApproachKey(s, e) { // a key during the glide: Enter, Space and Esc skip; nothing else does anything (and nothing traps)
  if (!s.approach || !e || e.repeat) return false;
  if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space' || e.code === 'Escape') titleApproachFinish(s);
  return true;
}
function titleApproachTick(s, time) { // every frame: the fall, the wall, the door
  if (!s.approach) { titleApproachDrift(s, time); return; }
  if (s.approach.fin) return;
  const T = TITLE_APPROACH, A = s.approach, el = performance.now() - A.t0, p = Math.min(1, el / T.glide), v = titleApproachView(p);
  s.carrier.setScale(v.scale).setPosition(v.x, v.y);
  if (s.s1) { s.s1.tilePositionY -= 0.02; s.s2.tilePositionY -= 0.05; } // the stars slip a little
  const w = A.wall; w.clear();
  if (v.wall > 0) { w.fillStyle(0x16202c, v.wall); w.fillRect(0, 0, W, H); w.fillStyle(0x23374a, v.wall * 0.8); w.fillRect(0, H - 150, W, 150); } // the wall of the corridor
  const dg = A.door; dg.clear();
  if (p >= 1) { // the door: a frame, two leaves that slide apart on the light of the ready room
    const k = Math.min(1, (el - T.glide) / T.door), open = k * k * (3 - 2 * k), dw = 220, dh = 400, x0 = W / 2 - dw / 2, y0 = H / 2 - dh / 2 - 20, half = dw / 2, slide = half * open;
    dg.fillStyle(0xffd98a, 1); dg.fillRect(x0, y0, dw, dh); dg.fillStyle(0xfff3d0, 0.9 * open); dg.fillRect(x0 + half - slide, y0, slide * 2, dh);
    dg.fillStyle(0x3a5068, 1); dg.fillRect(x0 - slide, y0, half, dh); dg.fillRect(x0 + half + slide, y0, half, dh); dg.fillStyle(0x0b1520, 1); dg.fillRect(x0 - 10, y0 - 10, dw + 20, 10); // lintel
    if (!A.sounded && k > 0.05) { A.sounded = true; try { beep(220, 0.35, 'sawtooth', 0.025, -120); } catch (e) { /* silent */ } }
    if (el >= T.glide + T.door + T.hold) titleApproachFinish(s, true);
  }
}
