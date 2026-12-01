// ---------- Campaign: the drawing of the ancient gates (card space-game-ancient-gates-quiet-zone; the rules are src/campgate.js) ----------
// Calm and readable, nothing bright: a thin ring at the quiet zone's edge that breathes slowly, a very faint haze inside it, and at the centre the gate itself: eight chevrons on a slow turn round a dark core.
// A shot or a missile that died at the ring leaves a small spark that fades. Drawn with the graphics' own calls (no shader, no texture); the scene clears and draws it once a frame (src/campaignscene.js).
//   campGateDraw(g, C, view, now)   g: a Phaser Graphics in world space; view: the camera's world view ({ x, y, width, height }); now: ms
function campGateDraw(g, C, view, now) {
  const G = C && C.gates; if (!G || !G.length) return;
  G.forEach(gt => {
    if (view && (gt.x + gt.r < view.x || gt.x - gt.r > view.x + view.width || gt.y + gt.r < view.y || gt.y - gt.r > view.y + view.height)) return; // the whole ring is off the screen
    const br = 0.5 + 0.5 * Math.sin(now / 2600), t = now / 14000;
    g.fillStyle(0x9fd8d0, 0.035).fillCircle(gt.x, gt.y, gt.r); // the haze: the quiet inside
    g.lineStyle(2, 0x9fd8d0, 0.16 + 0.1 * br).strokeCircle(gt.x, gt.y, gt.r); // the edge
    g.lineStyle(1, 0x9fd8d0, 0.08).strokeCircle(gt.x, gt.y, gt.r * 0.97);
    g.fillStyle(0x0b1418, 0.9).fillCircle(gt.x, gt.y, 46); g.lineStyle(2, 0xbfeee6, 0.55).strokeCircle(gt.x, gt.y, 46); // the core
    const hold = typeof campGateHold === 'function' ? campGateHold(C) : 0; // the jump back out: while the cruiser holds at the centre a bright arc fills round the core
    if (hold > 0) { g.lineStyle(5, 0xdff8f3, 0.55 + 0.4 * hold).beginPath(); g.arc(gt.x, gt.y, 58, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * hold); g.strokePath(); }
    for (let i = 0; i < 8; i++) { // the chevrons of the old ring
      const a = i / 8 * 2 * Math.PI + t, r0 = 74, r1 = 98, w = 0.13, x0 = gt.x + Math.cos(a) * r1, y0 = gt.y + Math.sin(a) * r1;
      g.lineStyle(3, 0xbfeee6, 0.5).beginPath(); g.moveTo(gt.x + Math.cos(a - w) * r0, gt.y + Math.sin(a - w) * r0); g.lineTo(x0, y0); g.lineTo(gt.x + Math.cos(a + w) * r0, gt.y + Math.sin(a + w) * r0); g.strokePath();
    }
  });
  (C.gateSparks || []).forEach(s => { const k = 1 - (C.t - s.at) / CAMP.gate.sparkMs; if (k <= 0) return; g.lineStyle(2, 0xdff8f3, 0.8 * k).strokeCircle(s.x, s.y, 8 + 22 * (1 - k)); });
}
