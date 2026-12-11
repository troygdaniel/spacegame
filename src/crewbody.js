// THE STANDING CREW (card space-game-opening-corridor-test; lane only, not for main): a whole person seen from the front, for a side-on corridor.
// The head, collar and shoulders are the portrait of src/crewlook.js, untouched; this file adds the trunk, arms, legs and boots under it in the same
// style (the same fill, ink and light). Nothing moves: a pose is a drawing. Units are the portrait's (220 wide; the bust ends at 270; the feet are at 690).
// CREWBODY.draw(ctx, st, person, x, y, H, { pose: 'stand' | 'point' | 'hip' | 'pad', flip }): feet at (x, y), a person of size 1 is H tall.
const CREWBODY = { FEET: 641, TOP: 40 };
CREWBODY.seg = (x1, y1, w1, x2, y2, w2) => c => { // a limb: a thick line from 1 to 2 with round ends
  const a = Math.atan2(y2 - y1, x2 - x1), ux = Math.cos(a - Math.PI / 2), uy = Math.sin(a - Math.PI / 2);
  c.moveTo(x1 + ux * w1 / 2, y1 + uy * w1 / 2); c.lineTo(x2 + ux * w2 / 2, y2 + uy * w2 / 2); c.arc(x2, y2, w2 / 2, a - Math.PI / 2, a + Math.PI / 2);
  c.lineTo(x1 - ux * w1 / 2, y1 - uy * w1 / 2); c.arc(x1, y1, w1 / 2, a + Math.PI / 2, a + Math.PI * 1.5); c.closePath();
};
CREWBODY.draw = (ctx, st, p0, x, y, H, o) => {
  o = o || {};
  let p = CREWLOOK.who(st, p0); if (st.toon) p = CREWLOOK.toonP(st, p);
  const U = p.uni, bs = (st.toon && st.toon.bs) || 1, W = 88 * p.build * bs, s = H / (CREWBODY.FEET - CREWBODY.TOP) * (p.size || 1), F = (pa, col, cx, cy, r, oo) => CREWLOOK.fill(ctx, st, pa, col, cx, cy, r, oo);
  const leg = CREWLOOK.mix(U.dark, '#2a3644', 0.45), boot = '#1c2532', skin = p.skin, pose = o.pose || 'stand', S = CREWBODY.seg;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.translate(-110, -CREWBODY.FEET);
  ctx.save(); ctx.translate(0, 418); ctx.scale(1, 0.82); ctx.translate(0, -418);                                                             // (the legs are drawn long and set shorter)
  // the legs and the boots (the far leg first)
  const hipY = 418, ankY = 632, hw = W * 0.66;
  [1, -1].forEach(sd => {
    F(c => { c.moveTo(110 + sd * 2, hipY - 6); c.lineTo(110 + sd * (hw + 2), hipY - 6); c.quadraticCurveTo(110 + sd * (hw + 5), 520, 110 + sd * (hw * 0.95), ankY); c.lineTo(110 + sd * (hw * 0.16), ankY); c.quadraticCurveTo(110 + sd * 5, 540, 110 + sd * 2, hipY + 40); c.closePath(); }, leg, 110 + sd * hw * 0.5, 520, 110);
    CREWLOOK.line(ctx, st, [110 + sd * (hw * 0.62), 536, 110 + sd * (hw * 0.56), 548], CREWLOOK.shade(leg, -0.3), 2.2);                 // (a crease at the knee)
    F(c => { c.moveTo(110 + sd * (hw * 0.1), ankY - 22); c.lineTo(110 + sd * (hw * 1.0), ankY - 22); c.quadraticCurveTo(110 + sd * (hw * 1.36), 660, 110 + sd * (hw * 1.34), 686); c.lineTo(110 + sd * (hw * 0.06), 686); c.closePath(); }, boot, 110 + sd * hw * 0.7, 660, 40);
    CREWLOOK.line(ctx, st, [110 + sd * (hw * 0.08), 687, 110 + sd * (hw * 1.32), 687], '#05070b', 5);                                       // (the sole)
    CREWLOOK.line(ctx, st, [110 + sd * (hw * 0.16), ankY - 10, 110 + sd * (hw * 0.98), ankY - 10], CREWLOOK.shade(U.trim, -0.25), 2.4);       // (the boot's top band)
  });
  ctx.restore();
  // the hanging arms go behind the trunk's edge; a raised or bent one is drawn after
  const shY = 222, armW = W * 0.4, sx = sd => 110 + sd * (W - armW * 0.42);
  const hang = sd => { F(S(sx(sd), shY, armW, sx(sd) + sd * 5, 404, armW * 0.8), U.main, sx(sd), 300, 90); CREWLOOK.line(ctx, st, [sx(sd) + sd * 5 - armW * 0.36, 392, sx(sd) + sd * 5 + armW * 0.36, 392], U.trim, 3.2); F(CREWLOOK.ell(sx(sd) + sd * 6, 424, 15, 18), skin, sx(sd), 424, 18); };
  const armL = pose === 'pad' ? null : -1, armR = (pose === 'point' || pose === 'hip' || pose === 'pad') ? null : 1;
  if (armL) hang(armL); if (armR) hang(armR);
  // the trunk: the jacket from the chest to its hem, a belt
  F(c => { c.moveTo(110 - W * 0.8, 250); c.lineTo(110 + W * 0.8, 250); c.quadraticCurveTo(110 + W * 0.7, 340, 110 + W * 0.66, 432); c.quadraticCurveTo(110, 444, 110 - W * 0.66, 432); c.quadraticCurveTo(110 - W * 0.7, 340, 110 - W * 0.8, 250); c.closePath(); }, U.main, 110, 330, W * 1.15);
  if (U.cut === 'jacket') { CREWLOOK.line(ctx, st, [110, 262, 110, 438], CREWLOOK.shade(U.dark, -0.2), 2.4); [300, 350].forEach(yy => F(CREWLOOK.ell(110 + 9, yy, 3.4, 3.4), U.trim, 119, yy, 4, { lw: 1.2 })); F(c => { c.rect(110 - W * 0.56, 318, W * 0.3, 26); }, U.dark, 110 - W * 0.4, 330, 20, { lw: 1.8 }); }
  else { F(c => { c.moveTo(110 - 4, 262); c.lineTo(110 + 4, 262); c.lineTo(110 + 9, 438); c.lineTo(110 - 9, 438); c.closePath(); }, U.dark, 110, 350, 60, { lw: 1.8 }); }
  F(c => { c.moveTo(110 - W * 0.69, 386); c.lineTo(110 + W * 0.69, 386); c.lineTo(110 + W * 0.68, 404); c.lineTo(110 - W * 0.68, 404); c.closePath(); }, '#151b26', 110, 395, 60, { lw: 2 });
  F(c => { c.rect(110 - 11, 384, 22, 22); }, U.trim, 110, 395, 14, { lw: 1.8 });
  // the bent arms
  if (pose === 'point') { const ex = sx(1) + 62, ey = 286, hx = ex + 92, hy = 262; F(S(sx(1), shY + 6, armW, ex, ey, armW * 0.86), U.main, sx(1) + 30, 250, 70); F(S(ex, ey, armW * 0.84, hx, hy, armW * 0.7), U.main, ex + 40, 270, 70); CREWLOOK.line(ctx, st, [hx - 8, hy - armW * 0.36, hx - 3, hy + armW * 0.34], U.trim, 3.2); F(CREWLOOK.ell(hx + 16, hy - 4, 19, 14, -0.25), skin, hx + 14, hy - 4, 18); F(S(hx + 24, hy - 10, 9, hx + 50, hy - 18, 8), skin, hx + 36, hy - 14, 14, { lw: 2.4 }); }
  if (pose === 'hip') { const ex = sx(1) + 52, ey = 318, hx = 110 + W * 0.7, hy = 396; F(S(sx(1), shY + 6, armW, ex, ey, armW * 0.86), U.main, sx(1) + 20, 270, 70); F(S(ex, ey, armW * 0.84, hx + 8, hy - 6, armW * 0.7), U.main, ex - 20, 350, 70); F(CREWLOOK.ell(hx, hy, 16, 14), skin, hx, hy, 16); }
  // the head, the collar and the shoulders: the portrait itself, cut off above its lower edge
  ctx.save(); ctx.beginPath(); ctx.rect(-300, -200, 820, 200 + 258); ctx.clip(); CREWLOOK.portrait(ctx, st, p0, 0, 0, 1); ctx.restore();
  if (pose === 'pad') { // both forearms forward, a lit pad held at the belt
    [-1, 1].forEach(sd => { F(S(sx(sd), shY + 6, armW, sx(sd) + sd * 8, 336, armW * 0.86), U.main, sx(sd), 280, 70); F(S(sx(sd) + sd * 8, 336, armW * 0.84, 110 + sd * 34, 356, armW * 0.7), U.main, 110 + sd * 50, 346, 60); });
    F(c => { if (c.roundRect) c.roundRect(110 - 40, 326, 80, 54, 6); else c.rect(110 - 40, 326, 80, 54); }, '#10202c', 110, 352, 46, { lw: 2.4 });
    ctx.fillStyle = '#7fe9e0'; ctx.fillRect(110 - 33, 333, 66, 6); ctx.fillStyle = '#3fb9b0'; ctx.fillRect(110 - 33, 344, 44, 4); ctx.fillRect(110 - 33, 352, 56, 4); ctx.fillStyle = '#ffb454'; ctx.fillRect(110 - 33, 362, 22, 5);
    [-1, 1].forEach(sd => F(CREWLOOK.ell(110 + sd * 40, 358, 13, 16), skin, 110 + sd * 40, 358, 16));
  }
  ctx.restore();
};
// the box a figure fills, for an offscreen picture of it: { w, h, ox, oy } with the feet at (ox, oy)
CREWBODY.box = (p, H) => { const s = H / (CREWBODY.FEET - CREWBODY.TOP) * (p.size || 1); return { w: Math.ceil(520 * s), h: Math.ceil(652 * s), ox: Math.ceil(260 * s), oy: Math.ceil(643 * s) }; };
