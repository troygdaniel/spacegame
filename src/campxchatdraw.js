// ---------- The characters' exchanges, drawn (card space-game-chatter-engine; icon option 2 of docs/characters.html; the engine is src/campxchat.js) ----------
// Behind ?chatter=1 only. A line of an exchange is shown three ways, all in the player's own pale blue where the page says so, and none of them stops play or asks for a key:
//   the RADIO MARK, a small dot with two arcs, over the ship that is speaking (a pilot's fighter, or the cruiser for the ship's voice), for as long as the line is up
//   the RADIO STRIP at the top centre, under the toasts: the same mark, the speaker's name in pale blue, and the words
//   the speaker's number in the W row lit (src/campcorner.js campFleetLine) and his ring in the page HUD (src/camppagehud.js): both read chatxSpeaking()
// campxchatSync(scene) is called by the Campaign scene once a frame; with the switch off, or nothing said, it hides what it made. The numbers are CHATXDRAW.
const CHATXDRAW = {
  pale: 0xcfe6ff, paleCss: '#cfe6ff', ink: '#e6edf7', // the player's pale blue (the page's mine), and the words' ink
  strip: { w: 340, h: 58, y: 142, pad: 14, markX: 22, nameX: 40, nameY: 12, textY: 31, r: 12 }, // the box: wide, high, its top (the toasts stand above it, from y 58 to about 130), and where the mark, the name and the words sit in it
  mark: { sz: 15, line: 1.6, dy: 20, dot: 0.18, arcs: [0.5, 0.85], from: -0.78 * Math.PI, to: -0.22 * Math.PI }, // the mark: its size on the screen, the stroke, how far above the ship, the dot's share, the arcs' shares and their angles (the page's own drawing)
  fade: 220, depth: { strip: 102, ship: 9.5 }       // ms a line fades in and out; over the ships' tags (6), the target square (8) and the aim ring (9)
};
// the ship a line is said by: the flown or first fighter of its squad that is out, or the cruiser for the ship's voice; null when there is none (the strip still shows the words)
function chatxSpeakerShip(C, v) {
  if (!C || !v) return null;
  if (v.ship) return C.carrier && C.carrier.hp > 0 ? C.carrier : null;
  return (C.ships || []).find(u => u.team === 'earth' && u.kind === 'fighter' && u.squad === v.squad && u.hp > 0 && !u.docked) || null;
}
// the mark itself, drawn at (x, y) in a Graphics; k scales it (1 / the camera's zoom for the world, 1 on the screen), a is its alpha
function chatxMarkDraw(g, x, y, k, a) {
  const M = CHATXDRAW.mark, sz = M.sz * k;
  g.fillStyle(CHATXDRAW.pale, a).fillCircle(x, y, sz * M.dot);
  g.lineStyle(M.line * k, CHATXDRAW.pale, a);
  M.arcs.forEach(r => { g.beginPath(); g.arc(x, y, sz * r, M.from, M.to, false); g.strokePath(); });
}
function chatxSyncMake(s) {
  const K = CHATXDRAW.strip, d = CHATXDRAW.depth;
  const bg = s.add.graphics().setScrollFactor(0).setDepth(d.strip), mark = s.add.graphics().setScrollFactor(0).setDepth(d.strip + 0.1), ship = s.add.graphics().setDepth(d.ship);
  const name = s.add.text(0, 0, '', uiFont(11, CHATXDRAW.paleCss, { fontStyle: 'bold' })).setScrollFactor(0).setDepth(d.strip + 0.1), text = s.add.text(0, 0, '', uiFont(14, CHATXDRAW.ink, { wordWrap: { width: K.w - K.nameX - K.pad } })).setScrollFactor(0).setDepth(d.strip + 0.1);
  return { bg, mark, ship, name, text, id: '', t0: 0 };
}
function chatxHide(V) { [V.bg, V.mark, V.ship].forEach(g => { if (g && g.visible) { g.clear(); g.setVisible(false); } }); [V.name, V.text].forEach(t => { if (t && t.visible) t.setVisible(false); }); }
function campxchatSync(s) {
  if (!s || !s.hud || !s.add) return;
  const v = typeof chatxOn === 'function' && chatxOn() && s.chx && s.mode === 'play' && !s.mp && !(CHATX.view && CHATX.view.quick) ? CHATX.view : null; // (a quick call of a dogfight has its own place and look: src/campfightradiodraw.js)
  // not on a card, in the pause or with the Tab map open
  let V = s.hud.chx; if (!v) { if (V) chatxHide(V); return; }
  if (!V) V = s.hud.chx = chatxSyncMake(s);
  const K = CHATXDRAW.strip, C = s.camp, cam = s.cameras && s.cameras.main, z = cam && cam.zoom > 0 ? cam.zoom : 1, now = C ? C.t : 0;
  if (V.id !== v.id + ':' + v.i) { V.id = v.id + ':' + v.i; V.t0 = now; } // a new line: its fade starts now
  const age = now - V.t0, left = (v.ms > 0 ? v.ms : CHATX.lineMs) - age, a = Math.max(0, Math.min(1, age / CHATXDRAW.fade, left / CHATXDRAW.fade + (v.i < v.n - 1 ? 1 : 0))); // in over a moment; out only after the last line
  const x0 = (typeof W === 'number' ? W : 1280) / 2 - K.w / 2, y0 = K.y;
  V.bg.setVisible(true).clear().fillStyle(0x0e1624, 0.9 * a).fillRoundedRect(x0, y0, K.w, K.h, K.r).lineStyle(1, 0x8caad2, 0.2 * a).strokeRoundedRect(x0, y0, K.w, K.h, K.r);
  V.mark.setVisible(true).clear(); chatxMarkDraw(V.mark, x0 + K.markX, y0 + K.textY - 6, 1, a);
  V.name.setVisible(true).setText(String(v.name || '').toUpperCase()).setPosition(x0 + K.nameX, y0 + K.nameY).setAlpha(a);
  V.text.setVisible(true).setText(v.text).setPosition(x0 + K.nameX, y0 + K.textY - 8).setAlpha(a);
  V.ship.setVisible(true).clear(); const u = chatxSpeakerShip(C, v); if (u) chatxMarkDraw(V.ship, u.x, u.y - ((u.r || 14) + CHATXDRAW.mark.dy) / z, 1 / z, a); // over the speaker, in the world
}
