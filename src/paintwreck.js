// ---------- WRECKAGE IN THE SHIP'S OWN PAINT (Troy, 28 Dec 2026: look mock 2): a kill breaks the ship's own picture into pieces ----------
// Before: a ship that died left five grey triangles with an edge in its side's colour (src/campjuicewreck.js).
// Now the dead ship's OWN PICTURE, as it was drawn the moment it died (its paint, its damage, its heading), is cut into five jagged pieces along lines from its middle (eight for the cruiser or
// the mothership). The pieces fly apart along the killing shot and tumble; they char to near black in about a second; their broken edges glow orange, white hot at first, then flicker as
// embers; each trails grey smoke and throws a few embers; one large piece goes slower, lasts longer and keeps a small ember.
// The mock is the measure: its sizes are the mock's own pixels for a 96 px ship, scaled by the dead ship's length over that.
// HOW: the wreck record, its clock and how far a piece has gone are src/campjuicewreck.js's own (with the punch look, src/camppunchdraw.js, it still goes up when that look says). When that
// file makes a wreck it hands it here (paintWreckTake): the ship's picture is copied ONCE into one of four kept canvases, cut into pieces (each piece plain, charred, and its glowing edges:
// plain masking and source-atop on that canvas only), and from then on each piece is three plain Images moved by its age. Nothing is painted per frame; the grey triangles are left out for
// a wreck that has its pieces. A ship with no picture to cut (a stand-in scene, a ship off the list) keeps the grey triangles.
// THE PICTURE ONLY: nothing of the sim is read here but what the wreck record already holds; nothing is written; no random number of the sim or the page is read (a piece's cut and spin come
// from the wreck's own seed). With reduced motion there are no wrecks at all (src/campjuicewreck.js makes none).
// Switch: CAMP.flags.paintwreck (src/feat_paintwreck.js; under 'cinema'), ?paintwreck=0, and ?juice=0 with the rest of the feel pieces. It needs 'Wreckage' (CAMP.flags.wreckage) on: with
// that off no ship leaves wreckage. Off: exactly the game without this file.
// THE HOOKS in src/campjuicewreck.js (each one line):
//   paintWreckTake(s, e, w)            a wreck was made from the boom e: cut the dead ship's picture for it (true when it was)
//   paintWreckOwns(s, w, age)          are this wreck's pieces this piece's picture now (the grey triangles are left out)
//   paintWreckSpun(s, S, w)            the way the punch look's breaking picture of that ship heads now (the pieces start from it), or null
//   paintWreckCuts(seed, n, R, out)    PURE: the cuts: n pieces round the middle of a picture, each { mid (its middle's way), cen [x, y] (the point it turns about), poly [[x, y]...] (its outline), edge [[...], [...]] (its two broken edges, from the middle out), big }
//   paintWreckAt(w, cut, i, age, sr, out)   PURE: the piece i at an age in s for a ship that headed sr: { x, y, rot, a, char, hot, ember, q }, or null when it is over
//   paintWreckEmber(seed, i, k, age, out)   PURE: the k-th ember a piece throws: { x, y (from the piece), a }, or null
const PAINTWRECK = {
  ref: 96,                                   // the mock's ship is 96 px long
  n: 5, big: 8,                              // pieces of a small ship; of the cruiser or the mothership
  slots: 4, cell: 128, cols: 6, rows: 4,     // four wrecks keep their pictures at once (the oldest gives its canvas up); a canvas is 24 cells of 128 px: 8 pieces, each plain, charred and its edges
  cut: { reach: 0.62, tip: 1.2, steps: 4, jag: 0.28, sway: 0.5, cen: 0.12 }, // a cut line runs out to `reach` of the picture's width in `steps` points, each off its line by up to `jag` rad; the piece's outer point is `tip` of that; the lines sway by up to `sway` rad; the piece turns about a point `cen` of the width out
  char: { rgb: [16, 9, 8], a: 0.62, s: 1.1 }, // the char laid on the piece's own picture, and the s it takes to come
  edge: { rgb: [255, 140, 50], w: 3.2, core: [255, 236, 190], coreW: 1.1, coreA: 0.9, hotA: 0.85, emberA: 0.25, hz: 23 }, // the broken edges: orange, with a pale core, bright while hot, then a flicker
  life: [2.3, 0.4], bigLife: 3.4, fade: 0.6, bigClock: 0.55, // a piece lasts 2.3 to 2.7 s, the large one 3.4; it fades over the last 40 percent; the large piece's flight runs at 0.55 of the clock
  far: [0.9, 0.6], k: 1.6, lead: 0.7,        // how far it goes: this share of the grey wreck's own distance (src/campjuicewreck.js, at a life of 1.6), the large one less; the shot's way counts 0.7 against the piece's own way out
  spin: [4.5, 1.2],                          // rad/s, up to half of this either way; the large one
  hot: 0.95, ember: [2, 3.2],                // s the edges are white hot; s they glow as embers (the large one longer)
  glow: { r: [14, 10], a: 0.7, rgb: [255, 196, 120] }, // the hot light on a piece
  bigEmber: { after: 0.6, off: 6, r: 7, a: 0.5, hz: 17, rgb: [255, 176, 96] }, // the large piece keeps a small ember
  embers: { n: 3, gap: 0.25, lead: 0.1, ms: 900, r: 2.6, far: [8, 70], fall: 10, rgb: [255, 176, 96] }, // each piece throws three embers, a quarter of a second apart
  smoke: { every: 0.12, ms: 1400, r: [4, 16], a: 0.3, rgb: [120, 116, 112], cap: 150 }, // its trail: a puff left every 0.12 s where the piece was
  depth: { piece: 6.9, smoke: 6.85 },        // the pieces where the grey ones were (over the ships, under the kill's shards); their smoke just under
  keep: 2800                                 // ms the grey pieces of a small wreck last at most (CAMPJWRECK.life[1]): this look holds the record at least that long, and as long as its own large piece, so no grey triangle shows after its pieces are gone
};
const PAINTWRECK_M = {}, PAINTWRECK_T = {}, PAINTWRECK_O = { x: 0, y: 0, rot: 0, a: 0, char: 0, hot: 0, ember: 0, q: 0 }, PAINTWRECK_W = {}, PAINTWRECK_P = {};
function paintWreckCuts(seed, n, R, out) {
  const K = PAINTWRECK.cut, H = hurtKitHash, TAU = Math.PI * 2, a0 = H(seed + 0.3) * TAU, cuts = out || [];
  const line = b => a0 + b / n * TAU + (H(b * 3 + seed) - 0.5) * K.sway;                                            // the b-th cut line's way
  const jag = b => { const a = line(b), pts = []; for (let j = 1; j <= K.steps; j++) { const d = R * j / K.steps, off = (H(b * 17 + j * 5 + seed) - 0.5) * K.jag; pts.push([Math.cos(a + off) * d, Math.sin(a + off) * d]); } return pts; };
  cuts.length = 0;
  for (let i = 0; i < n; i++) {
    const aa = line(i), ab = i === n - 1 ? line(0) + TAU : line(i + 1), mid = (aa + ab) / 2, e1 = jag(i), e2 = jag((i + 1) % n), poly = [[0, 0]];
    for (let j = 0; j < e1.length; j++) poly.push(e1[j]); poly.push([Math.cos(mid) * R * K.tip, Math.sin(mid) * R * K.tip]); for (let j = e2.length - 1; j >= 0; j--) poly.push(e2[j]);
    cuts.push({ mid, cen: [Math.cos(mid) * R / K.reach * K.cen, Math.sin(mid) * R / K.reach * K.cen], poly, edge: [e1, e2], big: i === 0 });
  }
  return cuts;
}
function paintWreckAt(w, cut, i, age, sr, out) {
  const K = PAINTWRECK, H = hurtKitHash, big = !!cut.big, life = (big ? K.bigLife : K.life[0] + K.life[1] * H(i)) * (w.k > 1 ? 1.3 : 1); if (!(age >= 0) || age >= life) return null;
  const W = PAINTWRECK_W; W.x = w.x; W.y = w.y; W.dir = w.dir; W.r = w.r; W.k = K.k; W.seed = w.seed;
  const p = typeof campJuiceWreckPiece === 'function' ? campJuiceWreckPiece(W, i, age * 1000 * (big ? K.bigClock : 1), PAINTWRECK_P) : null, d = p ? Math.hypot(p.x - w.x, p.y - w.y) * K.far[big ? 1 : 0] : 0;
  const own = cut.mid + sr, lead = w.dir === null || w.dir === undefined || !isFinite(w.dir) ? 0 : K.lead, bd = Math.atan2(Math.sin(w.dir || 0) * lead + Math.sin(own), Math.cos(w.dir || 0) * lead + Math.cos(own)), q = age / life, o = out || {};
  o.x = w.x + Math.cos(bd) * d; o.y = w.y + Math.sin(bd) * d; o.rot = sr + (H(i * 9 + w.seed) - 0.5) * K.spin[big ? 1 : 0] * age;
  o.q = q; o.a = q < K.fade ? 1 : 1 - (q - K.fade) / (1 - K.fade); o.char = Math.min(1, age / K.char.s); o.hot = Math.max(0, 1 - age / K.hot); o.ember = Math.max(0, 1 - age / K.ember[big ? 1 : 0]);
  return o;
}
function paintWreckEmber(seed, i, k, age, out) {
  const E = PAINTWRECK.embers, ea = age - k * E.gap - E.lead, life = E.ms / 1000; if (!(ea >= 0) || ea > life) return null;
  const an = hurtKitHash(i * 31 + k + seed) * Math.PI * 2, dd = E.far[0] + E.far[1] * ea, o = out || {};
  o.x = Math.cos(an) * dd; o.y = Math.sin(an) * dd + E.fall * ea * ea; o.a = 1 - ea / life; return o;
}
function paintWreckCanvas(s, S) { // a slot's canvas, made once for the page; null where no canvas can be made
  const T = s && s.textures, K = PAINTWRECK; if (!T || typeof T.exists !== 'function' || typeof T.createCanvas !== 'function') return null;
  const had = PAINTWRECK_T[S.key]; if (had && T.exists(S.key)) return had;
  if (T.exists(S.key) && typeof T.remove === 'function') T.remove(S.key);
  const ct = T.createCanvas(S.key, K.cols * K.cell, K.rows * K.cell), x = ct && typeof ct.getContext === 'function' ? ct.getContext() : null; if (!x || typeof x.drawImage !== 'function' || typeof ct.add !== 'function') return null;
  for (let i = 0; i < K.cols * K.rows; i++) ct.add('c' + i, 0, (i % K.cols) * K.cell, Math.floor(i / K.cols) * K.cell, K.cell, K.cell);
  return (PAINTWRECK_T[S.key] = ct);
}
function paintWreckPaint(S, img, fr, ox, oy) { // the picture, cut: for each piece three cells (plain, charred, its edges), the picture's middle at each cell's middle
  const K = PAINTWRECK, c = S.ct.getContext(), w = fr.cutWidth, h = fr.cutHeight, sc = Math.min(1, K.cell / Math.max(w, h)), mx = ox * w, my = oy * h;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, K.cols * K.cell, K.rows * K.cell); c.restore();
  const cell = (k, draw) => { c.save(); c.setTransform(1, 0, 0, 1, (k % K.cols) * K.cell, Math.floor(k / K.cols) * K.cell); c.beginPath(); c.rect(0, 0, K.cell, K.cell); c.clip(); c.translate(K.cell / 2, K.cell / 2); c.scale(sc, sc); draw(); c.restore(); };
  const path = pts => { c.beginPath(); for (let j = 0; j < pts.length; j++) { if (j) c.lineTo(pts[j][0], pts[j][1]); else c.moveTo(pts[j][0], pts[j][1]); } };
  for (let i = 0; i < S.cuts.length; i++) {
    const P = S.cuts[i], piece = () => { c.save(); path(P.poly); c.closePath(); c.clip(); c.drawImage(img, fr.cutX, fr.cutY, w, h, -mx, -my, w, h); c.restore(); };
    cell(i * 3, piece);
    cell(i * 3 + 1, () => { piece(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = hurtKitCss(K.char.rgb, K.char.a); c.fillRect(-w, -h, 2 * w, 2 * h); c.globalCompositeOperation = 'source-over'; });
    cell(i * 3 + 2, () => { const u = S.unit; c.lineJoin = 'round'; c.lineCap = 'round'; for (let e = 0; e < 2; e++) { path([[0, 0]].concat(P.edge[e])); c.strokeStyle = hurtKitCss(K.edge.rgb, 1); c.lineWidth = K.edge.w * u; c.stroke(); c.strokeStyle = hurtKitCss(K.edge.core, K.edge.coreA); c.lineWidth = K.edge.coreW * u; c.stroke(); } });
  }
  if (typeof S.ct.refresh === 'function') S.ct.refresh();
  S.sc = sc;
}
function paintWreckTake(s, e, w) {
  const Q = s && s.juice && s.juice.paintwreck, K = PAINTWRECK; if (!Q || Q.on !== true || !w || !e) return false;
  const sp = s.sp ? s.sp[e.id] : null, fr = sp && sp.frame, img = fr && fr.source ? fr.source.image : null; if (!img || !(fr.cutWidth > 0) || !(fr.cutHeight > 0) || !(sp.scaleX > 0)) return false;
  let S = null; for (let i = 0; i < Q.slots.length; i++) { const T = Q.slots[i]; if (!T.w) { S = T; break; } if (!S || T.at < S.at) S = T; } // a free slot, else the oldest wreck's
  S.ct = paintWreckCanvas(s, S); if (!S.ct) return false;
  const pw = fr.cutWidth, ph = fr.cutHeight, ox = typeof sp.originX === 'number' ? sp.originX : 0.5, oy = typeof sp.originY === 'number' ? sp.originY : 0.5;
  S.len = hurtKitLen(s, { id: e.id, kind: e.kind }); S.unit = S.len / K.ref / sp.scaleX;    // unit: the mock's px in the picture's own px
  S.cuts = paintWreckCuts(w.seed, w.k > 1 ? K.big : K.n, Math.max(pw, ph) * K.cut.reach, S.cuts);
  try { paintWreckPaint(S, img, fr, ox, oy); } catch (err) { S.w = null; return false; } // (a picture that cannot be copied: the grey pieces are drawn)
  S.src = sp.texture && sp.texture.key ? sp.texture.key : ''; S.fix = true;
  S.w = w; S.at = ++Q.n; S.sr = typeof sp.rotation === 'number' ? sp.rotation : 0; S.sx = sp.scaleX; S.sy = sp.scaleY > 0 ? sp.scaleY : sp.scaleX; S.tint = sp.isTinted === true && typeof sp.tintTopLeft === 'number' ? sp.tintTopLeft : 0xffffff;
  Q.made++; return true;
}
function paintWreckSpun(s, S, w) { // the punch look (src/camppunchdraw.js) turns the dead ship's picture while it breaks, before the blast: the way that picture heads now, or null when there is none
  const L = s && s.punchIms; if (!L || !S.src) return null; let best = null, bd = S.len * S.len * 2.25;
  for (let i = 0; i < L.length; i++) { const im = L[i]; if (!im || !im.scene || !im.texture || im.texture.key !== S.src || typeof im.rotation !== 'number') continue; const d = (im.x - w.x) * (im.x - w.x) + (im.y - w.y) * (im.y - w.y); if (d < bd) { bd = d; best = im; } }
  return best ? best.rotation : null;
}
function paintWreckSlotOf(Q, w) { for (let i = 0; i < Q.slots.length; i++) if (Q.slots[i].w === w) return Q.slots[i]; return null; }
const paintWreckKeep = w => Math.max(PAINTWRECK.bigLife * (w.k > 1 ? 1.3 : 1) * 1000, PAINTWRECK.keep * (w.k > 0 ? w.k : 1)); // ms this look holds a wreck's record: its own longest piece, and the grey pieces' longest
function paintWreckOwns(s, w, age) { const Q = s && s.juice && s.juice.paintwreck; return !!Q && Q.on === true && !!w && !!paintWreckSlotOf(Q, w) && !(age >= paintWreckKeep(w)); }
function paintWreckIm(s, S, k) { // a slot's k-th Image (a piece's plain picture, its char, its edges), made when first needed
  let im = S.ims[k]; if (im && im.scene) return im;
  im = s.add.image(0, 0, S.key, 'c' + k); if (!im) return null;
  im.setDepth(PAINTWRECK.depth.piece + (k % 3) * 0.001); if (k % 3 === 2) im.setBlendMode('ADD'); im.setVisible(false); S.ims[k] = im; return im;
}
function paintWreckHide(S) { for (let k = 0; k < S.ims.length; k++) if (S.ims[k] && S.ims[k].visible) S.ims[k].setVisible(false); }
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'paintwreck', flag: 'paintwreck',
  reset(s) {
    const K = PAINTWRECK, old = s._paintWreckIms || [], slots = [];
    old.forEach(im => { try { if (im && im.active !== false && im.scene && typeof im.destroy === 'function') im.destroy(); } catch (e) { /* it went with its scene */ } });
    for (let i = 0; i < K.slots; i++) slots.push({ key: 'paintwreck-' + i, ct: null, w: null, at: 0, cuts: [], ims: [], sr: 0, sx: 1, sy: 1, sc: 1, len: 22, unit: 1, tint: 0xffffff, src: '', fix: false });
    const Q = s.juice.paintwreck = { on: false, slots, n: 0, made: 0, smoke: hurtKitPool(s, 'paintwreck-smoke', K.smoke.cap), lights: hurtKitPool(s, 'paintwreck-lights', 90), count: { wrecks: 0, pieces: 0, puffs: 0, embers: 0 } };
    s._paintWreckIms = []; Q.on = Q.smoke.live && hurtKitSwitch(PAINTWRECK_M, 'paintwreck');
  },
  frame(s, dt, me, g) {
    const Q = s.juice.paintwreck, C = s.camp, K = PAINTWRECK; if (!Q) return;
    Q.on = Q.smoke.live && hurtKitSwitch(PAINTWRECK_M, 'paintwreck');
    const N = Q.count; N.wrecks = 0; N.pieces = 0; N.puffs = 0; N.embers = 0;
    const list = s.juice.wreck && s.juice.wreck.list, F = HURTKIT.F, W = 0xffffff, o = PAINTWRECK_O, D = HURTKIT.depth.light;
    for (let j = 0; j < Q.slots.length; j++) {
      const S = Q.slots[j], w = S.w; if (!w) continue;
      if (!Q.on || !list || list.indexOf(w) < 0 || s.mp) { paintWreckHide(S); if (!Q.on || !list || list.indexOf(w) < 0) S.w = null; continue; } // the wreck's record is gone (or the look is off): its pieces go
      const now = w.late === true && typeof campPunchClock === 'function' ? campPunchClock(s) : C.t, age = (now - w.t0) / 1000, u = S.len / K.ref; let live = 0;
      if (S.fix && age >= 0) { S.fix = false; const r = w.late === true ? paintWreckSpun(s, S, w) : null; if (r !== null) S.sr = r; } // a kill that broke first: the pieces start as its breaking picture was turned
      for (let i = 0; i < S.cuts.length; i++) {
        const P = S.cuts[i], a0 = paintWreckIm(s, S, i * 3), a1 = paintWreckIm(s, S, i * 3 + 1), a2 = paintWreckIm(s, S, i * 3 + 2), p = age >= 0 ? paintWreckAt(w, P, i, age, S.sr, o) : null;
        if (!p || !a0 || !a1 || !a2) { if (a0) a0.setVisible(false); if (a1) a1.setVisible(false); if (a2) a2.setVisible(false); continue; }
        live++; N.pieces++;
        const cs = Math.cos(S.sr), sn = Math.sin(S.sr), px = p.x + (cs * P.cen[0] * S.sx - sn * P.cen[1] * S.sy), py = p.y + (sn * P.cen[0] * S.sx + cs * P.cen[1] * S.sy), ox = 0.5 + P.cen[0] * S.sc / K.cell, oy = 0.5 + P.cen[1] * S.sc / K.cell;
        const flick = 0.6 + 0.4 * Math.sin(now / 1000 * K.edge.hz + i), ea = (K.edge.hotA * p.hot + K.edge.emberA * p.ember * flick) * p.a, al = [p.a, p.a * p.char, ea > 1 ? 1 : ea], ims = [a0, a1, a2];
        for (let k = 0; k < 3; k++) { const im = ims[k]; if (!(al[k] > 0.004)) { im.setVisible(false); continue; } im.setOrigin(ox, oy); im.x = px; im.y = py; im.rotation = p.rot; im.scaleX = S.sx / S.sc; im.scaleY = S.sy / S.sc; im.alpha = al[k]; if (k === 0 && im._t !== S.tint) { im.setTint(S.tint); im._t = S.tint; } im.setVisible(true); }
        if (s._paintWreckIms.indexOf(a0) < 0) s._paintWreckIms.push(a0, a1, a2);
        // its smoke: a puff where the piece was, every 0.12 s of its flight
        const SM = K.smoke; for (let m = Math.floor(age / SM.every); m >= 0; m--) { const te = m * SM.every, pa = age - te; if (pa > SM.ms / 1000) break; const b = paintWreckAt(w, P, i, te, S.sr, PAINTWRECK_M.o || (PAINTWRECK_M.o = {})); if (!b) continue;
          if (hurtKitPut(Q.smoke, F.soft, hurtKitInt(SM.rgb), b.x, b.y, (SM.r[0] + SM.r[1] * pa) * u, (SM.r[0] + SM.r[1] * pa) * u, SM.a * (1 - pa / (SM.ms / 1000)) * (1 - p.q), 0, false, K.depth.smoke)) N.puffs++; }
        // the heat: a hot light while it is white hot, the large piece's ember, and the embers it throws
        if (p.hot > 0) hurtKitPut(Q.lights, hurtKitHard(K.glow.rgb), W, px, py, (K.glow.r[0] + K.glow.r[1] * p.hot) * u, (K.glow.r[0] + K.glow.r[1] * p.hot) * u, K.glow.a * p.hot * p.a, 0, true, D);
        if (P.big && age > K.bigEmber.after) { const B = K.bigEmber; hurtKitPut(Q.lights, hurtKitHard(B.rgb), W, px + Math.cos(p.rot) * B.off * u, py + Math.sin(p.rot) * B.off * u, B.r * u, B.r * u, B.a * p.ember * (0.6 + 0.4 * Math.sin(now / 1000 * B.hz)) * p.a, 0, true, D); }
        for (let k = 0; k < K.embers.n; k++) { const E = paintWreckEmber(w.seed, i, k, age, PAINTWRECK_M.e || (PAINTWRECK_M.e = {})); if (E && hurtKitPut(Q.lights, hurtKitHard(K.embers.rgb), W, px + E.x * u, py + E.y * u, K.embers.r * u, K.embers.r * u, E.a * p.a, 0, true, D)) N.embers++; }
      }
      if (live) N.wrecks++; else if (age >= 0) paintWreckHide(S);
    }
    hurtKitEnd(Q.smoke); hurtKitEnd(Q.lights);
  },
  idle(s) { const Q = s.juice && s.juice.paintwreck; if (!Q) return; Q.on = false; for (let j = 0; j < Q.slots.length; j++) { paintWreckHide(Q.slots[j]); Q.slots[j].w = null; } hurtKitHide(Q.smoke); hurtKitHide(Q.lights); }
});
