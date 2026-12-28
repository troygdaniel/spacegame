// ---------- MINING YOU CAN WATCH: the picture (the rules and every number are src/seemining.js) ----------
// Two lines in the scene's drawing of the belt's rocks (src/campaignscene.js), both guarded:
//   seeMiningRock(scene, r, im)       for a rock as it is drawn: a rock that has been cut is written down, its red tint is taken off, and true is answered so the scene leaves out its old cracks
//   seeMiningFrame(scene, C, seen)    once a frame, after the rocks are drawn and before the scene takes away the pictures of the rocks that are gone (seen: the ids drawn this frame)
// What is drawn, all in the world, all in the PLAIN blend (an added light on the world camera's own layer leaves a dark square: src/cinebgfx.js; so a light is a soft round picture, tinted):
//   - on a rock being cut: the seam (a dark line, a hot orange one over it and a pale flickering core while the laser is on it; it cools to a thin dark crack), a warm light where each beam
//     lands and at the seam's tip, sparks and chips thrown back toward the ship, a warm light on the ship's nose
//   - when the rock breaks: its own picture cut in two along the seam (two canvases a break, painted ONCE at the break from the rock's picture, kept and used again), the halves drifting apart
//     and fading, the faces of the break glowing, a flash, and five nuggets of ore that wait where the chunk lies and glide into the ship that takes it (a small flash as each goes in)
// One Graphics for the lines, a small pool of light Images, two Images a break; all made as first needed and kept. With nothing being cut and no break in the air the frame does nothing but
// clear its one Graphics. With reduced motion: the seam and the nuggets, no sparks, chips, flicker or halves.
// THE PICTURE ONLY: the rocks, the beams, the chunks and the ships are read; nothing is written but this file's own record on the scene (scene._seemining) and the rock picture's tint.
// A PICTURE MUST NEVER STOP THE GAME: an error is told once on the console and the look is left out for the rest of the page.
const SEEMININGD = { glow: 'seemining-glow', hard: 'seemining-glow-hard', half: 'seemining-half-', bad: '', tip: [0, 0, 0], sp: {}, ch: {}, split: {}, nug: {}, pt: [0, 0] };
function seeMiningClock(scene) { return typeof cineFxClock === 'function' ? cineFxClock(scene) : scene && scene.camp ? scene.camp.t : 0; }
function seeMiningHas(scene) { const Q = scene ? scene._seemining : null; return Q && Q.on === true && Q.s === scene ? Q : null; }
function seeMiningDrop(Q) { // the record's pictures go (a new battle on the same scene, or the scene made again)
  try { if (Q.g && typeof Q.g.destroy === 'function') Q.g.destroy(); Q.glows.concat(Q.halves).forEach(im => { if (im && typeof im.destroy === 'function') im.destroy(); }); } catch (e) { /* (they went with the scene) */ }
  Q.on = false;
}
function seeMiningSt(scene) {
  if (!scene || !scene.camp || !scene.add || typeof scene.add.graphics !== 'function' || typeof scene.add.image !== 'function') return null;
  let Q = seeMiningHas(scene); if (Q && Q.C === scene.camp) return Q;
  if (Q) seeMiningDrop(Q);
  Q = scene._seemining = { on: true, s: scene, C: scene.camp, cuts: {}, nCuts: 0, breaks: [], g: null, glows: [], gi: 0, halves: [], tex: null, sparks: [], si: 0, nSpark: 0, chips: [], ci: 0, nChip: 0, frame: 0, drawn: false, n: { seams: 0, hot: 0, sparks: 0, chips: 0, nuggets: 0, faces: 0 } };
  return Q;
}
function seeMiningRock(scene, r, im) {
  if (!r || !(r.hp < r.maxHp) || SEEMININGD.bad || !seeMiningOn()) return false;
  try {
    const Q = seeMiningSt(scene); if (!Q) return false;
    let c = Q.cuts[r.id];
    if (!c) { if (Q.nCuts >= SEEMINING.caps.cuts) return false; const s = seeMiningScale(r.r); c = Q.cuts[r.id] = { id: r.id, seed: seeMiningSeed(r.id), x: r.x, y: r.y, r: r.r, R: r.r * SEEMINING.fit, s, d: seeMiningFine(s), P: null, ang: 0, pr: 0, cutAt: -1e9, lit: false, bx: 0, by: 0, tx: 0, ty: 0, sparkAt: -1e9, chipAt: -1e9 }; Q.nCuts++; }
    c.x = r.x; c.y = r.y; c.pr = Math.max(0, Math.min(1, 1 - r.hp / r.maxHp)); c.cutAt = r.cutAt;
    if (im && typeof im.clearTint === 'function') im.clearTint();   // (the scene has just reddened it: the seam says how far the cut is, the rock keeps its own colours)
    return true;
  } catch (e) { return false; }
}
function seeMiningTex(Q) { // the two round lights, white (an Image tints them), painted once
  if (Q.tex !== null) return Q.tex; const T = Q.s.textures; Q.tex = false;
  if (!T || typeof T.exists !== 'function' || typeof T.addCanvas !== 'function' || typeof cineBgGlowCanvas !== 'function' || typeof cineBgCanvas !== 'function' || !cineBgCanvas(1, 1)) return false;
  if (!T.exists(SEEMININGD.glow)) T.addCanvas(SEEMININGD.glow, cineBgGlowCanvas([255, 255, 255], true));
  if (!T.exists(SEEMININGD.hard)) T.addCanvas(SEEMININGD.hard, cineBgGlowCanvas([255, 255, 255], false));
  return (Q.tex = true);
}
function seeMiningGlow(Q, x, y, r, col, a, depth, hard) { // one soft round light in the plain blend
  if (!(a > 0.004) || !(r > 0.2) || Q.gi >= SEEMINING.caps.glows || !seeMiningTex(Q)) return;
  const key = hard ? SEEMININGD.hard : SEEMININGD.glow; let im = Q.glows[Q.gi];
  if (!im) { im = Q.glows[Q.gi] = Q.s.add.image(0, 0, key); im._k = key; im._c = -1; im._d = -1; }
  Q.gi++;
  if (im._k !== key) { im.setTexture(key); im._k = key; } if (im._c !== col) { im.setTint(col); im._c = col; } if (im._d !== depth) { im.setDepth(depth); im._d = depth; }
  im.x = x; im.y = y; im.setDisplaySize(r * 2, r * 2); im.alpha = a > 1 ? 1 : a; if (!im.visible) im.setVisible(true);
}
function seeMiningLine(g, P, x, y, n, tx, ty) { // the seam's first n whole parts from (x, y), then on to (tx, ty) when it is given
  g.beginPath(); g.moveTo(x + P[0][0], y + P[0][1]); for (let j = 1; j <= n; j++) g.lineTo(x + P[j][0], y + P[j][1]); if (tx !== undefined) g.lineTo(x + tx, y + ty); g.strokePath();
}
function seeMiningHalves(Q, br, im) { // the rock's own picture cut in two along the seam: two canvases of this break's slot, painted once; null where it cannot be done (the rock then goes as it always did)
  const s = Q.s, T = s.textures, fr = im ? im.frame : null, src = fr && fr.source ? fr.source.image : null, K = SEEMINING;
  if (!im || !src || !T || typeof T.createCanvas !== 'function' || typeof T.exists !== 'function' || !(im.scaleX > 0) || !(im.scaleY > 0)) return null;
  const w = fr.cutWidth | 0, h = fr.cutHeight | 0; if (!(w > 0) || !(h > 0)) return null;
  const rot = +im.rotation || 0, cs = Math.cos(rot), sn = Math.sin(rot), cx = w * (im.originX === undefined ? 0.5 : im.originX), cy = h * (im.originY === undefined ? 0.5 : im.originY), P = br.P, n = P.length - 1, big = br.R * 4, pt = SEEMININGD.pt;
  const to = (wx, wy) => { pt[0] = cx + (wx * cs + wy * sn) / im.scaleX; pt[1] = cy + (-wx * sn + wy * cs) / im.scaleY; return pt; };   // a place of the world (from the rock's middle) in the picture
  const out = [];
  for (let k = 0; k < 2; k++) {
    const sg = k ? 1 : -1, key = SEEMININGD.half + br.slot + '-' + k, ct = T.exists(key) ? T.get(key) : T.createCanvas(key, w, h), x = ct && typeof ct.getContext === 'function' ? ct.getContext() : null; if (!x || typeof ct.refresh !== 'function') return null;
    if ((ct.width !== w || ct.height !== h) && typeof ct.setSize === 'function') ct.setSize(w, h);
    x.clearRect(0, 0, w, h); x.save(); x.beginPath();
    let q = to(P[0][0] - br.ax * big, P[0][1] - br.ay * big); x.moveTo(q[0], q[1]);
    for (let j = 0; j <= n; j++) { q = to(P[j][0], P[j][1]); x.lineTo(q[0], q[1]); }
    q = to(P[n][0] + br.ax * big, P[n][1] + br.ay * big); x.lineTo(q[0], q[1]);
    q = to(P[n][0] + br.ax * big + br.nx * sg * big, P[n][1] + br.ay * big + br.ny * sg * big); x.lineTo(q[0], q[1]);
    q = to(P[0][0] - br.ax * big + br.nx * sg * big, P[0][1] - br.ay * big + br.ny * sg * big); x.lineTo(q[0], q[1]);
    x.closePath(); x.clip(); x.drawImage(src, fr.cutX | 0, fr.cutY | 0, w, h, 0, 0, w, h); x.restore(); ct.refresh();
    let hi = Q.halves[br.slot * 2 + k]; if (!hi) hi = Q.halves[br.slot * 2 + k] = s.add.image(0, 0, key).setDepth(K.depth.half); else hi.setTexture(key);
    hi.setRotation(rot); hi.setScale(im.scaleX, im.scaleY); hi.x = br.x; hi.y = br.y; hi.alpha = 1; hi.setVisible(true); out.push(hi);
  }
  return out;
}
function seeMiningEnd(br) { if (br.ims) br.ims.forEach(im => { if (im.visible) im.setVisible(false); }); br.ims = null; }
function seeMiningBreak(Q, c, im, now, still) { // a rock the laser cut through: the halves and the nuggets begin
  const K = SEEMINING; if (!c.P) { c.ang = seeMiningHash(c.seed + 0.5) * Math.PI * 2; c.P = seeMiningSeam(c.seed, c.ang, c.r * 0.6, c.R); }
  if (Q.breaks.length >= K.caps.breaks) seeMiningEnd(Q.breaks.shift());
  let slot = 0; while (Q.breaks.some(b => b.slot === slot)) slot++;
  const ax = Math.cos(c.ang), ay = Math.sin(c.ang), br = { t0: now, x: c.x, y: c.y, s: c.s, d: c.d, R: c.R, P: c.P, ax, ay, nx: -ay, ny: ax, taken: -1, by: null, hx: c.x, hy: c.y, slot, ims: null };
  if (!still) { try { br.ims = seeMiningHalves(Q, br, im); } catch (e) { br.ims = null; } }
  Q.breaks.push(br); return br;
}
function seeMiningIdle(Q, forget) {
  if (Q.g && Q.drawn) { Q.g.clear(); Q.drawn = false; }
  for (let i = 0; i < Q.glows.length; i++) if (Q.glows[i].visible) Q.glows[i].setVisible(false);
  if (forget) { Q.breaks.forEach(seeMiningEnd); Q.breaks.length = 0; Q.cuts = {}; Q.nCuts = 0; for (let i = 0; i < Q.sparks.length; i++) Q.sparks[i].t0 = -1e9; for (let i = 0; i < Q.chips.length; i++) Q.chips[i].t0 = -1e9; }
}
function seeMiningFrame(scene, C, seen) {
  if (SEEMININGD.bad) return;
  try { seeMiningFrame0(scene, C, seen); }
  catch (e) { SEEMININGD.bad = String(e && e.stack ? e.stack : e).slice(0, 600); const Q = seeMiningHas(scene); try { if (Q) seeMiningIdle(Q, true); } catch (e2) { /* nothing more to do */ } if (typeof console === 'object' && console && typeof console.error === 'function') console.error('seemining is left out after an error: ' + SEEMININGD.bad); }
}
function seeMiningFrame0(scene, C, seen) {
  const K = SEEMINING, D = SEEMININGD, had = seeMiningHas(scene);
  if (!C || !seeMiningOn()) { if (had) seeMiningIdle(had, true); return; }
  const Q = had && had.C === C ? had : null; if (!Q) { if (had) { seeMiningDrop(had); scene._seemining = null; } return; }   // (the record is made by the first cut rock: seeMiningRock)
  const still = typeof campJuiceStill === 'function' && !!campJuiceStill(), hide = !!scene.mp, now = seeMiningClock(scene), sim = C.t, n = Q.n;
  Q.frame++; Q.gi = 0; n.seams = n.hot = n.sparks = n.chips = n.nuggets = n.faces = 0;
  // the rocks that are gone: one the laser has just cut through breaks in two
  for (const id in Q.cuts) { if (seen && seen[id]) continue; const c = Q.cuts[id]; if (sim - c.cutAt <= K.recent) seeMiningBreak(Q, c, scene.rsp ? scene.rsp[id] : null, now, still); delete Q.cuts[id]; Q.nCuts--; }
  if (!Q.nCuts && !Q.breaks.length && !Q.live) { seeMiningIdle(Q, false); return; }
  if (!Q.g) Q.g = scene.add.graphics().setDepth(K.depth.lines);
  const g = Q.g; g.clear(); Q.drawn = true; Q.live = false;
  // the beams on the rocks: where each lands is hot, and the first one says which way the seam runs
  const B = scene.beams, real = typeof performance === 'object' && performance && typeof performance.now === 'function' ? performance.now() : 0, S = K.seam, SP = K.spark, CH = K.chip;
  for (const id in Q.cuts) Q.cuts[id].lit = false;
  if (Array.isArray(B)) for (let i = 0; i < B.length; i++) {
    const b = B[i]; if (!b || !b.mine || !(b.until > real)) continue;
    let c = null; for (const id in Q.cuts) { const q = Q.cuts[id]; if (Math.hypot(b.tx - q.x, b.ty - q.y) <= q.r + 6) { c = q; break; } } if (!c) continue;
    if (!c.P) { c.ang = Math.atan2(c.y - b.ty, c.x - b.tx); c.P = seeMiningSeam(c.seed, c.ang, Math.hypot(c.x - b.tx, c.y - b.ty), c.R); }
    c.lit = true; c.bx = b.x; c.by = b.y; c.tx = b.tx; c.ty = b.ty;
    if (hide) continue;
    const fl = still ? 1 : K.spot.flick[0] + K.spot.flick[1] * Math.sin(now * K.spot.flick[2]), l = Math.hypot(b.tx - b.x, b.ty - b.y) || 1;
    seeMiningGlow(Q, b.tx, b.ty, K.spot.r * c.d * fl, K.spot.col, K.spot.a, K.depth.glow, false);
    seeMiningGlow(Q, b.x + (b.tx - b.x) / l * K.hull.out, b.y + (b.ty - b.y) / l * K.hull.out, K.hull.r * c.d, K.hull.col, K.hull.a * fl, K.depth.hull, false);
  }
  // the seams, and what the laser throws off
  for (const id in Q.cuts) {
    const c = Q.cuts[id]; if (!c.P) { c.ang = seeMiningHash(c.seed + 0.5) * Math.PI * 2; c.P = seeMiningSeam(c.seed, c.ang, c.r * 0.6, c.R); }
    if (c.lit && !still && !hide) {
      const dir = Math.atan2(c.by - c.ty, c.bx - c.tx);
      if (now - c.sparkAt >= SP.every) { c.sparkAt = now; for (let k = 0; k < SP.n; k++) { const o = seeMiningSpark(Q.nSpark++, dir, D.sp); let p = Q.sparks[Q.si]; if (!p) p = Q.sparks[Q.si] = {}; Q.si = (Q.si + 1) % K.caps.sparks; p.t0 = now; p.life = o.life; p.x = c.tx; p.y = c.ty; p.vx = Math.cos(o.an) * o.v * c.d; p.vy = Math.sin(o.an) * o.v * c.d; p.d = c.d; } }
      if (now - c.chipAt >= CH.every) { c.chipAt = now; const o = seeMiningChip(Q.nChip, dir, D.ch); let p = Q.chips[Q.ci]; if (!p) p = Q.chips[Q.ci] = {}; Q.ci = (Q.ci + 1) % K.caps.chips; p.t0 = now; p.x = c.tx; p.y = c.ty; p.an = o.an; p.v = o.v * c.d; p.r = o.r * c.d; p.d = c.d; p.n = Q.nChip++; }
    }
    if (hide || !(c.pr > 0)) continue;
    const heat = c.lit ? 1 : seeMiningHeat(sim - c.cutAt), tip = seeMiningTip(c.P, c.pr, D.tip), ns = tip[2], tx = tip[0], ty = tip[1];
    g.lineStyle(S.dark * c.d * (heat > 0 ? 1 : S.thin), S.darkCol, S.darkA); seeMiningLine(g, c.P, c.x, c.y, ns, tx, ty); n.seams++;
    if (heat > 0) {
      g.lineStyle(S.hot * c.d, S.hotCol, S.hotA * heat); seeMiningLine(g, c.P, c.x, c.y, ns, tx, ty);
      g.lineStyle(S.core * c.d, S.coreCol, (S.coreA[0] + (still ? 0 : S.coreA[1] * Math.sin(now * S.flick))) * heat); seeMiningLine(g, c.P, c.x, c.y, ns, tx, ty); n.hot++; Q.live = true;
      if (c.lit) seeMiningGlow(Q, c.x + tx, c.y + ty, K.spot.tipR * c.d, K.spot.tipCol, K.spot.tipA, K.depth.glow, false);
    }
  }
  // the sparks and the chips in the air
  if (!hide && !still) {
    for (let i = 0; i < Q.sparks.length; i++) {
      const p = Q.sparks[i], a = now - p.t0; if (!(a >= 0) || a >= p.life) continue;
      const as = a / 1000, k = seeMiningRun(1, as, SP.drag), e = Math.exp(-SP.drag * as), x = p.x + p.vx * k, y = p.y + p.vy * k, vx = p.vx * e, vy = p.vy * e, sp = Math.hypot(vx, vy) || 1, len = SP.len[0] * p.d + sp * SP.len[1];
      g.lineStyle(SP.w * p.d, SP.col, 1 - a / p.life); g.beginPath(); g.moveTo(x, y); g.lineTo(x - vx / sp * len, y - vy / sp * len); g.strokePath(); n.sparks++; Q.live = true;
    }
    for (let i = 0; i < Q.chips.length; i++) {
      const p = Q.chips[i], a = now - p.t0; if (!(a >= 0) || a >= CH.life) continue;
      const as = a / 1000, dist = seeMiningRun(p.v, as, CH.drag) + CH.out * p.d, al = a > CH.life - CH.fade ? (CH.life - a) / CH.fade : 1, flip = as * (1.5 + p.n % 2), lit = Math.cos(flip) > 0;
      seeMiningPlate(g, p.x + Math.cos(p.an) * dist, p.y + Math.sin(p.an) * dist, p.r, as * (1 + p.n % 3), 0.25 + 0.75 * Math.abs(Math.cos(flip)), lit ? CH.col : CH.dark, al, CH.ink, p.d, lit ? CH.edge : -1); n.chips++; Q.live = true;
    }
  }
  // the rocks that broke: the halves drift apart and fade, the faces of the break glow, the ore waits where the chunk lies and goes into the ship that takes it
  const H = K.half, N = K.nugget;
  for (let bi = Q.breaks.length - 1; bi >= 0; bi--) {
    const br = Q.breaks[bi], age = now - br.t0, sp = seeMiningSplit(age, D.split);
    if (br.taken < 0) { let there = false; const pk = C.pickups || []; for (let i = 0; i < pk.length; i++) if (pk[i].kind === 'chunk' && pk[i].x === br.x && pk[i].y === br.y) { there = true; break; }
      if (!there) { br.taken = now; let best = N.take + 1e-9, by = null; const U = C.ships || []; for (let i = 0; i < U.length; i++) { const u = U[i]; if (u.team !== 'earth' || !(u.hp > 0)) continue; const d = Math.hypot(u.x - br.x, u.y - br.y) - (u.r || 0); if (d < best) { best = d; by = u; } } if (by) { br.by = by.id; br.hx = by.x; br.hy = by.y; } } }
    if (br.ims) for (let k = 0; k < 2; k++) { const sg = k ? 1 : -1, im = br.ims[k], on = sp.a > 0 && !hide;
      if (on) { im.x = br.x + (br.nx * sp.sep - br.ax * sp.slide) * sg * br.s; im.y = br.y + (br.ny * sp.sep - br.ay * sp.slide) * sg * br.s; im.alpha = sp.a; Q.live = true; }
      if (im.visible !== on) im.setVisible(on);
      if (on && sp.hot > 0) { const ox = (br.nx * sp.sep - br.ax * sp.slide) * sg * br.s + br.nx * sg * 2 * br.d, oy = (br.ny * sp.sep - br.ay * sp.slide) * sg * br.s + br.ny * sg * 2 * br.d, last = br.P.length - 1;
        g.lineStyle(H.face[0] * br.d, H.faceCol, H.faceA * sp.hot * sp.a); seeMiningLine(g, br.P, br.x + ox, br.y + oy, last); g.lineStyle(H.face[1] * br.d, H.faceCore, H.faceCoreA * sp.hot * sp.a); seeMiningLine(g, br.P, br.x + ox, br.y + oy, last); n.faces++; } }
    if (sp.flash > 0 && !hide && !still) seeMiningGlow(Q, br.x, br.y, sp.flashR * br.s, H.flashCol, sp.flash, K.depth.glow, false);
    const ship = br.by !== null && C.by ? C.by[br.by] : null; if (ship && ship.hp > 0) { br.hx = ship.x; br.hy = ship.y; }
    let left = 0;
    for (let i = 0; i < N.n; i++) {
      const since = br.taken < 0 ? -1 : now - br.taken, gl = br.by === null ? 0 : seeMiningGlide(i, since);
      if (gl >= 1) { if (gl < 2) { left++; if (!hide && !still) seeMiningGlow(Q, br.hx, br.hy, N.flashR * br.d, H.flashCol, 2 - gl, K.depth.hull, true); } continue; }   // in the hold: the small flash, then nothing
      const fade = br.taken >= 0 && br.by === null ? 1 - since / N.gone : 1; if (!(fade > 0)) continue;                                                      // taken with no ship of ours near (the store filled, a wreck's time): they fade
      left++; if (hide) continue;
      const o = seeMiningNugget(i, age, D.nug), x0 = br.x + (br.ax * o.along + br.nx * o.across) * br.s, y0 = br.y + (br.ay * o.along + br.ny * o.across) * br.s, x = x0 + (br.hx - x0) * gl, y = y0 + (br.hy - y0) * gl, r = (o.r - N.shrink * gl) * br.d;
      seeMiningGlow(Q, x, y, r * N.glowK, N.glowCol, (N.glowA[0] + (still ? 0 : N.glowA[1] * Math.max(0, Math.sin(now * N.pulse + i * 2)))) * fade, K.depth.glow, false);
      seeMiningOre(g, x, y, r, still ? i : o.spin, i, fade, br.d); n.nuggets++;
    }
    if (left) Q.live = true;
    if ((!left && br.taken >= 0 && !(sp.a > 0)) || age > N.max) { seeMiningEnd(br); Q.breaks.splice(bi, 1); }
  }
  for (let i = Q.gi; i < Q.glows.length; i++) if (Q.glows[i].visible) Q.glows[i].setVisible(false);
}
function seeMiningPlate(g, x, y, r, rot, squeeze, col, a, ink, d, edge) { // a chip of rock: a chipped four-sided piece that turns over as it tumbles
  const c = Math.cos(rot), s = Math.sin(rot), X = [-r, r * 0.7, r, -r * 0.2, -r * 0.8], Y = [-r * 0.5, -r * 0.7, r * 0.35, r * 0.75, r * 0.3];
  g.fillStyle(col, a); g.beginPath(); for (let i = 0; i < 5; i++) { const px = x + X[i] * c - Y[i] * squeeze * s, py = y + X[i] * s + Y[i] * squeeze * c; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.closePath(); g.fillPath();
  g.lineStyle(1.2 * d, ink, 0.75 * a); g.strokePath();
  if (edge >= 0) { g.lineStyle(1.3 * d, edge, 0.7 * a); g.beginPath(); g.moveTo(x + X[0] * c - Y[0] * squeeze * s, y + X[0] * s + Y[0] * squeeze * c); g.lineTo(x + X[1] * c - Y[1] * squeeze * s, y + X[1] * s + Y[1] * squeeze * c); g.strokePath(); }
}
function seeMiningOre(g, x, y, r, rot, i, a, d) { // a nugget of ore: six uneven sides, gold, an ink edge, one lit facet
  const N = SEEMINING.nugget, c = Math.cos(rot), s = Math.sin(rot);
  g.fillStyle(N.fill, a); g.beginPath(); for (let q = 0; q < 6; q++) { const an = q / 6 * Math.PI * 2 + rot, rr = r * (0.8 + 0.3 * seeMiningHash(i * 7 + q)); if (q) g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); else g.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.closePath(); g.fillPath();
  g.lineStyle(1.2 * d, N.ink, N.inkA * a); g.strokePath();
  const X = [-r * 0.7, 0, r * 0.3], Y = [-r * 0.2, -r * 0.8, -r * 0.1];
  g.fillStyle(N.lit, a); g.beginPath(); for (let q = 0; q < 3; q++) { const px = x + X[q] * c - Y[q] * s, py = y + X[q] * s + Y[q] * c; if (q) g.lineTo(px, py); else g.moveTo(px, py); } g.closePath(); g.fillPath();
}
