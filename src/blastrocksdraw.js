// ---------- BLASTS LIGHT THE ROCKS: the picture (the rules and every number are src/blastrocks.js) ----------
// Once a frame, after the painted rocks are in place (src/lookworld.js): for each blast of the cinematic look that is still alight (src/cinefxdraw.js keeps a ring of them) and each
// painted rock in its reach, the rock's facets that face the blast are drawn again in the blast's warm colour, added over the rock (one shared Graphics in the additive blend, cleared
// every frame), and a faint warm wash is laid round the blast. Nothing is made in a frame once the Graphics and the few wash Images exist; with no blast alight nothing is drawn.
// THE PICTURE ONLY: the blasts' and the rocks' places are read; nothing is written but this file's own pictures.
//   blastRocksFrame(scene, dt)     once a frame
//   blastRocksClock(scene)         the clock the blasts are timed on (the cinematic look's; a pause holds it)
const BLASTROCKSD = { l: [0, 0], glow: 'blastrocks-glow', int: 0 };
function blastRocksClock(scene) { return typeof cineFxClock === 'function' ? cineFxClock(scene) : scene && scene.camp ? scene.camp.t : 0; }
function blastRocksIdle(B) { if (B.drawn) { B.g.clear(); B.drawn = false; } B.tris = 0; for (let i = 0; i < B.glows.length; i++) if (B.glows[i].visible) B.glows[i].setVisible(false); }
function blastRocksFrame(scene, dt) {
  const hud = scene && scene.hud; if (!hud) return;
  let B = hud.blastrocks; const L = typeof touchRocksLive === 'function' ? touchRocksLive(scene) : null, Q = scene.juice ? scene.juice.cinefx : null;
  const on = !!L && L.n > 0 && !!Q && Array.isArray(Q.booms) && !scene.mp && blastRocksOn() && !!scene.add && typeof scene.add.graphics === 'function';
  if (!on) { if (B) blastRocksIdle(B); return; }
  const K = BLASTROCKS, D = BLASTROCKSD;
  if (!B) { B = hud.blastrocks = { g: scene.add.graphics().setDepth(K.depth.facets).setBlendMode('ADD'), glows: [], drawn: false, tris: 0, lit: 0 }; D.int = ((K.color[0] & 255) << 16) | ((K.color[1] & 255) << 8) | (K.color[2] & 255); }
  const now = blastRocksClock(scene), g = B.g, l = D.l, still = typeof campJuiceStill === 'function' && campJuiceStill() ? K.still : 1; let any = false, gi = 0; B.tris = 0; B.lit = 0;
  for (let b = 0; b < Q.booms.length; b++) {
    const e = Q.booms[b], k = blastRocksK(now - e.t0) * still; if (!(k > 0)) continue;
    const reach = blastRocksReach(e.z); let lit = false;
    for (let i = 0; i < L.n; i++) {
      const q = L.list[i], dx = e.x - q.x, dy = e.y - q.y, d = Math.hypot(dx, dy); if (d > q.r + reach) continue;
      const f = blastRocksFall(k, d, q.r, reach) * q.a; if (f < K.least) continue;
      if (!any) { g.clear(); any = true; } lit = true; B.lit++;
      blastRocksDir(q.rot, dx, dy, l); const c = Math.cos(q.rot) * q.s, s = Math.sin(q.rot) * q.s, T = q.g.tris;
      for (let j = 0; j < T.length; j++) { const a = blastRocksFacet(T[j], l, f); if (!a) continue; const p = T[j].p, A = p[0], P = p[1], R = p[2];
        g.fillStyle(D.int, a); g.fillTriangle(q.x + A[0] * c - A[1] * s, q.y + A[0] * s + A[1] * c, q.x + P[0] * c - P[1] * s, q.y + P[0] * s + P[1] * c, q.x + R[0] * c - R[1] * s, q.y + R[0] * s + R[1] * c); B.tris++; }
    }
    if (lit && gi < K.caps.glows && scene.textures && typeof cineBgGlowCanvas === 'function' && typeof cineBgCanvas === 'function' && cineBgCanvas(1, 1)) { // the wash round the blast
      if (!scene.textures.exists(D.glow)) scene.textures.addCanvas(D.glow, cineBgGlowCanvas(K.color, true));
      let im = B.glows[gi]; if (!im) im = B.glows[gi] = scene.add.image(0, 0, D.glow).setDepth(K.depth.glow).setBlendMode('ADD'); gi++;
      const r = K.glow.r * reach / K.reach; im.x = e.x; im.y = e.y; im.setDisplaySize(r * 2, r * 2); im.alpha = Math.min(1, K.glow.a * k); if (!im.visible) im.setVisible(true);
    }
  }
  if (!any && B.drawn) g.clear(); B.drawn = any;
  for (let i = gi; i < B.glows.length; i++) if (B.glows[i].visible) B.glows[i].setVisible(false);
}
