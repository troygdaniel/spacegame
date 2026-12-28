// ---------- A LANDMARK, AN OLD WRECK IN THE BELT: the picture (the rules and every number are src/oldwreck.js) ----------
// Once a frame (src/lookworld.js), in a battle of the level that has the belt, with the cinematic backdrop up, and only while the wreck is in or near the view. The two halves
// are painted ONCE for the page, the first time the wreck comes near: the cruiser's painted hull at its worst damage, clipped along the break (plain masking), then turned grey
// pixel by pixel INSIDE its own paint (no blend mode, no overlay: a clear pixel stays clear, so nothing can tint the space round it). After that a frame only moves two Images,
// redraws four thin cables, and places the sparks (small added lights in the break) and the plates (one small picture, turned and shaded by its tint).
// With the switch off (?oldwreck=0, or cinebg or cinema off) nothing is made, and what was made is put away.
//   oldWreckFrame(scene, dt)     once a frame
const OLDWRECKD = { p: [0, 0], h: [0, 0, 0], b: [0, 0, 0, 0], pts: [], sp: [], half: 'oldwreck-half-', plate: 'oldwreck-plate' };
function oldWreckArt(scene) { // the two halves and the plate, once for the page; false when there is no painter or no canvas
  const K = OLDWRECK, D = OLDWRECKD, T = scene.textures;
  if (T.exists(D.half + 0) && T.exists(D.half + 1) && T.exists(D.plate)) return true;
  if (typeof paintShipsDraw !== 'function' || typeof paintShipsHeadStep !== 'function') return false;
  const L = K.hull.L, w = Math.ceil(L * 1.3 / 2) * 2, pic = cineBgCanvas(w, w); if (!pic) return false;
  if (!paintShipsDraw(pic.getContext('2d'), w, K.hull.kind, { pilot: null, side: 'neutral', leader: false, ace: false, head: paintShipsHeadStep(K.hull.head), bank: 0, dmg: K.hull.dmg, tstep: 0, L })) return false;
  const cut = oldWreckCut(w);
  for (let h = 0; h < 2; h++) {
    const c = cineBgCanvas(w, w), x = c.getContext('2d'), far = h === 0 ? w / 2 : -w / 2;      // (the bow half is what lies forward of the break)
    x.save(); x.translate(w / 2, w / 2); x.beginPath(); x.moveTo(far, -w / 2); for (let j = 0; j < cut.length; j++) x.lineTo(cut[j][0], cut[j][1]); x.lineTo(far, w / 2); x.closePath(); x.clip(); x.drawImage(pic, -w / 2, -w / 2); x.restore();
    try { const im = x.getImageData(0, 0, w, w); oldWreckBurn(im.data); x.putImageData(im, 0, 0); } catch (e) { /* a canvas that will not give its pixels keeps the hull's own colours */ }
    if (!T.exists(D.half + h)) T.addCanvas(D.half + h, c);
  }
  if (!T.exists(D.plate)) { const c = cineBgCanvas(40, 14), x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 40, 14); x.strokeStyle = K.bits.ink; x.lineWidth = 2; x.strokeRect(1, 1, 38, 12); T.addCanvas(D.plate, c); }
  return true;
}
function oldWreckIdle(Q) { if (!Q.shown) return; Q.shown = false; placeKitHide(Q.halves); placeKitHide(Q.bitIm); placeKitHide(Q.gl); if (Q.g) { Q.g.clear(); Q.g.setVisible(false); } }
function oldWreckFrame(scene, dt) {
  const hud = scene && scene.hud; if (!hud) return;
  let Q = hud.oldwreck; const C = scene.camp, D = OLDWRECKD, at = C ? oldWreckAt(C, D.p) : null;
  const on = !!at && oldWreckOn() && typeof cineBgSt === 'function' && !!cineBgSt(scene) && !!scene.add && !!scene.cameras && !!scene.textures && typeof cineBgCanvas === 'function' && !!cineBgCanvas(1, 1);
  if (!on) { if (Q) oldWreckIdle(Q); return; }
  const K = OLDWRECK, V = placeKitView(scene), hx = at[0], hy = at[1];
  if (Math.abs(hx - V.mx) > V.cw / 2 / V.z + K.cull || Math.abs(hy - V.my) > V.ch / 2 / V.z + K.cull) { if (Q) oldWreckIdle(Q); return; }   // far from the view: nothing is drawn, and nothing has been painted yet
  if (!Q) Q = hud.oldwreck = { halves: [], bits: oldWreckBits(), bitIm: [], gl: [], g: null, shown: false, art: false };
  if (!Q.art) { Q.art = oldWreckArt(scene); if (!Q.art) return; }
  Q.shown = true;
  const still = typeof cineBgReduced === 'function' && cineBgReduced(), t = still ? 0 : C.t / 1000;
  for (let i = 0; i < 2; i++) { const h = oldWreckHalf(i, t, D.h), im = placeKitIm(Q.halves, i, scene, D.half + i, K.depth.hull, false, false); im.x = hx + h[0]; im.y = hy + h[1]; im.rotation = h[2]; }
  // the torn cables through the break
  const Cb = K.cable; if (!Q.g) Q.g = scene.add.graphics().setDepth(K.depth.cable); const g = Q.g; g.clear(); g.setVisible(true); g.lineStyle(Cb.w, Cb.ink, Cb.a);
  for (let j = 0; j < Cb.n; j++) { const p = oldWreckCable(j, t, Cb.pts, D.pts); g.beginPath(); g.moveTo(hx + p[0], hy + p[1]); for (let i = 1; i <= Cb.pts; i++) g.lineTo(hx + p[i * 2], hy + p[i * 2 + 1]); g.strokePath(); }
  // the loose plates, turning in the sun
  for (let i = 0; i < Q.bits.length; i++) { const b = Q.bits[i], q = oldWreckBit(b, t, D.b), im = placeKitIm(Q.bitIm, i, scene, D.plate, K.depth.bits, false, false);
    im.x = hx + q[0]; im.y = hy + q[1]; im.rotation = q[2]; im.setTint(oldWreckShade(q[3])); if (!im._sized) { im._sized = true; im.setDisplaySize(b.s * 2, b.s * 2 * K.bits.thin); } }
  // sparks in the break
  const n = still ? 0 : oldWreckSparks(t, D.sp), key = placeKitGlow(scene, K.sparks.color, true);
  for (let i = 0; i < n; i++) { const s = D.sp[i], im = placeKitIm(Q.gl, i, scene, key, K.depth.sparks, false, true); im.x = hx + s.x; im.y = hy + s.y; im.setDisplaySize(s.r * 2, s.r * 2); im.alpha = s.a; }
  placeKitHide(Q.gl, n);
}
placeKitJoin('oldWreckFrame');
