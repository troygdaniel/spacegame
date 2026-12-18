// ---------- THE HANGAR BEAT of Mission 2, the picture (the rules and the words are src/m2refuse.js; Troy, 17 Dec 2026: "its in the hanger waiting for him"). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// The wing has gone down into the cruiser for the slip. For about six seconds the picture is her bay from the side: THE BAY OF THE LAUNCH ITSELF (src/hangarart.js BAYSIDE, held at one quiet moment: the ceiling shut, the three fighters on their
// lifts), and two things of this beat drawn on it: Vance's ship, standing nearer the camera at the right under a light of its own, darker than the wing's, and Hale on foot. He comes in from the left, stops at his old ship (the middle one) while
// Arjun's line is said, and then walks past it to hers. The picture goes as the engines spool. It is drawn on the HUD's camera under the scene's words and bars, as the wreck's still is (src/m1fx.js); Enter skips it with the act, Space holds it
// (its clock is the battle's). Nothing here is read by the rules. Without the bay's painter (a Node test, the hangar's pictures not there) nothing is drawn and the beat is only its line.
//   m2refuseFrame(scene, dt)   from the Campaign scene's update      m2refusePaint(ctx, st, t)   Vance's ship and Hale, onto the bay's canvas (st: m2refuseStage's)
const M2RDRAW = {
  key: 'm2hangarstage', depth: 55,       // (the wreck's still is at 55 too; the scene's words are at 58 and over)
  at: 0.6,                               // the moment of the launch's picture that is held: before the warning lights (BAYSIDE.T.warn)
  vance: { x: 1150, dy: 58, s: 1.16, dark: 0.5, rim: 0.3, light: 0.5 },   // her ship: where her wheels are across the frame and below the deck's line, her scale, how dark her paint, her warm rim, the light over her
  hale: { tall: 168, dy: 60, bob: 3, rate: 9 }   // Hale: his height, his feet below the deck's line (a little nearer than the old ship), the rise and fall of a step
};
function m2refusePaint(ctx, st, t) {
  const H = BAYSIDE, A = OPENART, K = H.K, L = H.L, V = M2RDRAW.vance, P = M2RDRAW.hale; if (!L || !L.ready || !st) return;
  ctx.setTransform(K, 0, 0, K, K * H.OX, 0);
  // Vance's ship: the same hull, a newer mark: dark paint, a warm edge, a light of her own from above
  const by = H.DECK + V.dy;
  A.glow(ctx, V.x, by - 70 * V.s, 300 * V.s, 150 * V.s, '#ffd9a0', V.light * 0.5); A.glow(ctx, V.x, by + 4, 230 * V.s, 26, '#ffb454', V.light * 0.45);
  ctx.save(); ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(1,5,9,0.75)'; ctx.beginPath(); ctx.ellipse(V.x, by + 2, 150 * V.s, 10 * V.s, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(V.x, by); ctx.scale(V.s, V.s); ctx.drawImage(L.ship, -170, -126, 340, 140); ctx.globalAlpha = V.dark; ctx.drawImage(L.shipDark, -170, -126, 340, 140);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = V.rim; ctx.drawImage(L.shipAmber, -170, -126, 340, 140); ctx.restore();
  // Hale, on foot
  if (typeof CREWBODY === 'object' && typeof CREWLOOK === 'object' && CREWLOOK.BYID && CREWLOOK.BYID.hale && CREWLOOK.TOONS9) {
    const fy = H.DECK + P.dy - (st.walk ? Math.abs(Math.sin(t * P.rate)) * P.bob : 0);
    ctx.save(); ctx.filter = 'blur(4px)'; ctx.fillStyle = 'rgba(1,5,9,0.7)'; ctx.beginPath(); ctx.ellipse(st.x, H.DECK + P.dy + 2, 30, 6, 0, 0, 7); ctx.fill(); ctx.restore();
    CREWBODY.draw(ctx, CREWLOOK.TOONS9[1], CREWLOOK.BYID.hale, st.x, fy, P.tall, { pose: 'stand', flip: st.face === 'left' });
  }
}
function m2refuseEnd(scene) { const G = scene && scene.m2hg; if (!G) return; scene.m2hg = null; try { if (G.img && G.img.destroy) G.img.destroy(); } catch (e) { /* the scene is going */ } }
function m2refuseFrame(scene, dt) {
  const C = scene && scene.camp, st = C && !C.result && typeof m2refuseStage === 'function' ? m2refuseStage(C) : null;
  if (!st) { m2refuseEnd(scene); return; }
  if (typeof document === 'undefined' || typeof BAYSIDE !== 'object' || typeof OPENART !== 'object' || !scene.textures || !scene.add) return;
  try {
    let G = scene.m2hg;
    if (!G) {
      BAYSIDE.build(99);
      const w = Math.round((1280 + 2 * BAYSIDE.OX) * BAYSIDE.K), h = Math.round(720 * BAYSIDE.K), tex = scene.textures.exists(M2RDRAW.key) ? scene.textures.get(M2RDRAW.key) : scene.textures.createCanvas(M2RDRAW.key, w, h);
      G = scene.m2hg = { tex, ctx: tex.context || tex.getContext('2d'), img: scene.add.image(W / 2, H / 2, M2RDRAW.key).setScrollFactor(0).setDepth(M2RDRAW.depth), t: 0 };
    }
    G.t += Math.max(0, Math.min(100, +dt || 0)) / 1000;
    BAYSIDE.draw(G.ctx, M2RDRAW.at, null); m2refusePaint(G.ctx, st, st.s); G.tex.refresh();
    const oy = typeof fillOy === 'function' ? fillOy() : 0;
    G.img.setPosition(W / 2, H / 2).setDisplaySize(1280 + 2 * BAYSIDE.OX, Math.max(720, H + 2 * oy + 8)).setAlpha(st.a);   // (a window taller than 16:9: the picture is stretched the few px it takes to cover it, as the launch's is)
  } catch (e) { m2refuseEnd(scene); }
}
