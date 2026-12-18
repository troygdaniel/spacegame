// ---------- DOCKSHARP: the close view of the docking, sharp and tidy (card orch-dock-sharp; Troy, 17 Dec 2026: "zoomed in docking.. doesn't look great .. fix it"; he picked A and D of the mock-ups) ----------
// A, SHARP AT ANY ZOOM: her picture and the fighters' are painted for the flight's own view (her hull about a hundred px long), and the docking's camera then goes many times closer, so the small pictures were stretched.
// While the launch or the docking plays, each of his ships is painted at the size it is SHOWN (its length in the world times the camera's zoom times the canvas px the game draws a game px with: src/fillwindow.js fillR,
// the game's own answer to a dense screen), on a ladder of sizes so a picture is made again only when the view has come a step closer, and painted a few times a second, not every frame. The fighter comes down to the size of
// its hatch, the hatch is inside her deck's own width and its doors slide under her deck, and the caption is as wide as its words.
// D, ONE HATCH: the clock is src/rearbay.js (REARBAY.sharp, rbDockFront): each fighter lands on its own berth's lift, the clamps swing in, the lift lowers him, the hatch closes, and only then the next one's opens.
// Her hull art is untouched: nothing is drawn on her but the hatch, its lamps and the clamps she had. Switch: CAMP.flags.docksharp (on), ?docksharp=0 in the address: the docking as it was, to the number.
//   dockSharpOn()                    the switch
//   dockSharpBake(base, shown, max)  PURE: the hull's length in px a picture is painted at for a hull shown `shown` px long: 0 (the game's own picture, `base` px, is enough) or a step of the ladder at least `shown`, never past `max`
//   dockSharpRes()                   canvas px for a game px (1 in a plain page, 2 where the game draws sharp)
//   dockSharpPick(scene, u, sp, dk)  for look3dSync: null (today's picture) or { L, base, bake, tag } while the launch or the docking plays      dockSharpSwap, dockSharpFree: the old pictures are given back
//   dockSharpDue(cv, kind, now)      is it time to paint this picture again      dockSharpShadow(pick, o, big)   the shadow of the game's own picture, drawn up with the bigger one (the look does not change)
//   dockSharpUp(bp, u, bk, alt, kc, kf)  the share of its flying size a fighter is drawn at: the game's own rule, or (the docking) down to its hatch's size as it lands and the berth's as the lift lowers it
//   dockSharpCapW(big, small)        PURE: the caption's width for its two lines of words
//   dockSharpLifts(g, f, P, L, K, t) the hatch, its lamps and the clamps (src/rearbaydraw.js rbayLifts calls it); dockSharpWell: the dark of the well over a fighter going down
const DOCKSHARP = {
  step: 1.5,                             // the ladder: each size is this many times the last
  keep: 1.25,                            // a picture is kept while the view asks for no more than it has and no less than a step and this under it (no flicker at a step's edge)
  max: 4096,                             // px: no canvas wider than this
  ms: { carrier: 250, fighter: 33 },     // a picture is painted again no sooner than this (her lights blink twice a second; a fighter's flame moves)
  cap: { pad: 22, max: 760, alpha: 0.82 },   // the caption: the room each side of its words, the widest it may be (what it always was), how dark
  color: { deck: 0x446288, pit: 0x060d18, edge: 0x9fe9ff, arm: 0x1b2a3d, pin: 0x8fa9c6 },
  lamp: { in: 0.011, r: 0.0038 }, ring: 0.04, arm: { x: 0.046, y: 0.049, len: 0.043, swing: 0.96 }, well: 0.72
};
function dockSharpOn() {
  try { const m = typeof location !== 'undefined' && location && /[?&]docksharp=([^&#]*)/i.exec(String(location.search || '')), v = m && typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag('docksharp');
}
function dockSharpBake(base, shown, max) {
  if (!(base > 0) || !(shown > base)) return 0;
  const K = DOCKSHARP, n = Math.ceil(Math.log(shown / base) / Math.log(K.step) - 1e-9), L = Math.round(base * Math.pow(K.step, Math.max(1, n)));
  return max > 0 ? Math.min(L, Math.floor(max)) : L;
}
const dockSharpRes = () => typeof fillR === 'function' ? fillR() : 1;
function dockSharpPick(scene, u, sp, dk) {
  if (!scene || !(scene.bayPlay || scene.dockSharpHold) || !sp || sp._l3 !== true || !dockSharpOn()) return null;
  const S = scene._l3, M = S.sharp || (S.sharp = {}), cur = M[u.id] || null, cam = scene.cameras && scene.cameras.main, zoom = cam && cam.zoom > 0 ? cam.zoom : 1;
  const base = look3dBakeL(dk), b = look3dBox(dk), have = cur ? cur.L : base, shown = Math.abs(sp.scaleX || 0) * have * zoom * dockSharpRes(), K = DOCKSHARP; // (the sprite's own scale times its picture's hull is its hull in the world, whatever drew it up or down)
  let L = cur && shown <= cur.L && shown * K.step * K.keep >= cur.L ? cur.L : dockSharpBake(base, shown, K.max / (b.x1 - b.x0));
  if (scene.dockSharpHold && cur) L = cur.L;                                            // (the docking is over and the picture goes to black: what is up stays up)
  if (!(L > base)) { M[u.id] = null; return null; }
  return M[u.id] = { L, base, bake: L / (base / (L3D.bake[dk] || 3)), tag: '-x' + L, at: cur && cur.L === L ? cur.at : -1e9 };
}
function dockSharpSwap(scene, u, key) { // after the sprite wears `key`: a bigger picture it wore before is given back
  const S = scene && scene._l3; if (!S) return; const O = S.sharpKey || (S.sharpKey = {}), old = O[u.id], base = 'l3d-' + u.id;
  if (old && old !== key) { delete S.cv[old]; try { if (scene.textures && scene.textures.exists && scene.textures.exists(old)) scene.textures.remove(old); } catch (e) { /* the scene is going */ } }
  O[u.id] = key !== base ? key : null;
}
function dockSharpFree(scene) { // the scene is going: every bigger picture is given back (textures belong to the game, not the scene)
  const S = scene && scene._l3; if (scene) scene.dockSharpHold = false; if (!S || !S.sharpKey) return;
  Object.keys(S.sharpKey).forEach(id => { const k = S.sharpKey[id]; if (!k) return; delete S.cv[k]; try { if (scene.textures && scene.textures.exists && scene.textures.exists(k)) scene.textures.remove(k); } catch (e) { /* gone */ } });
  S.sharpKey = {}; S.sharp = {};
}
function dockSharpDue(pick, cv, kind, now) { // a bigger picture is painted when it is new and then a few times a second
  if (!pick || !cv) return true; const gap = DOCKSHARP.ms[kind === 'carrier' ? 'carrier' : 'fighter'];
  if (cv.sharpAt !== undefined && now >= cv.sharpAt && now - cv.sharpAt < gap - 1) return false;
  cv.sharpAt = now; return true;
}
function dockSharpShadow(pick, o, big) { // the shadow the game's own picture has (its distance is not in step with the picture's size: look3dShadow), drawn up
  if (!pick || !o || !o.sh) return o && o.sh; const b = look3dShadow(o.head || 0, big ? 0.2 : (o.alt === undefined ? 1 : o.alt), pick.base, big), q = pick.L / pick.base;
  return { x: b.x * q, y: b.y * q, blur: b.blur * q, alpha: b.alpha, off: b.off * q };
}
function dockSharpUp(bp, u, bk, alt, kc, kf) {
  const own = bk + (1 - bk) * alt, F = bp && bp.fit ? bp.fit[u.id] : null; if (!F || typeof REARBAY !== 'object' || !REARBAY.sharp) return own;
  const fitUp = Math.min(1, Math.max(bk, bk * REARBAY.sharp.deck / L3D_FIGHTER_BERTH));  // on its lift it is as long as REARBAY.sharp.deck of her (it fits its hatch); lowered, the berth's own size
  return 1 + (fitUp - 1) * F.fit + (bk - fitUp) * F.low;
}
function dockSharpCapW(big, small) { const C = DOCKSHARP.cap, w = Math.max(+big || 0, +small || 0); return w > 0 ? Math.min(C.max, Math.ceil(w + 2 * C.pad)) : 0; }
// the hatch over each berth while docksharp is on: the dark well inside her deck's own width, the lift's ring, four small lamps inside the well, the four clamps (short arms that swing in from the well's edge: amber, green when
// they hold), and the two doors in her deck's own colour, which slide under her deck (shut, her deck is whole and nothing is drawn)
function dockSharpLifts(g, f, P, L, K, t) {
  const D = DOCKSHARP, H = rbHatchNow(), hl = H.hl, hw = H.hw, bx = REARBAY.front.lanes.map(l => l.b);
  const poly = (pts, color, a) => { g.fillStyle(color, a); g.fillPoints(pts.map(p => P(p[0], p[1])), true); }, line = (x0, y0, x1, y1, w, color, a) => { const A = P(x0, y0), B2 = P(x1, y1); g.lineStyle(w * L, color, a); g.lineBetween(A.x, A.y, B2.x, B2.y); };
  (f.hatch || []).forEach((h, i) => {
    if (h < H.shut) return; const px = bx[i], y = hw * h, pulse = 0.55 + 0.45 * Math.sin(t * 7 + i), un = (f.units || []).find(q => (q.berth === undefined ? q.slot : q.berth) === i), k = un && un.clamp > 0 ? un.clamp : 0;
    poly([[px - hl, -y], [px + hl, -y], [px + hl, y], [px - hl, y]], D.color.pit, 0.97);                                             // the well, as far as the doors have parted
    line(px - hl, -y, px + hl, -y, 0.003, D.color.edge, 0.5); line(px - hl, y, px + hl, y, 0.003, D.color.edge, 0.5);
    if (h > 0.7) {
      const rg = P(px, 0); g.lineStyle(0.003 * L, K.ring, 0.3 * h); g.strokeCircle(rg.x, rg.y, D.ring * L);                           // the lift's ring
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { const c = P(px + a * (hl - D.lamp.in), b * (hw - D.lamp.in)); g.fillStyle(K.amber, 0.35 + 0.6 * pulse); g.fillCircle(c.x, c.y, D.lamp.r * L); }); // four lamps, inside the well
      const ang = D.arm.swing * k, col = k > 0.97 ? K.ok : K.amber;                                                                    // the clamps: stowed along the well's edge, swung in onto him
      [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => { const x0 = px + a * D.arm.x, y0 = b * D.arm.y, x1 = x0 - a * D.arm.len * Math.cos(ang), y1 = y0 - b * D.arm.len * Math.sin(ang);
        line(x0, y0, x1, y1, 0.009, D.color.arm, 1); line(x0, y0, x1, y1, 0.004, col, 1); const c = P(x0, y0); g.fillStyle(D.color.pin, 1); g.fillCircle(c.x, c.y, 0.005 * L); });
    }
    if (h < 0.995) [-1, 1].forEach(sd => { const y0 = sd * y, y1 = sd * hw, lo = Math.min(y0, y1), hi = Math.max(y0, y1); poly([[px - hl, lo], [px + hl, lo], [px + hl, hi], [px - hl, hi]], D.color.deck, 1); line(px - hl, y0, px + hl, y0, 0.004, K.amber, 0.85 * Math.min(1, h * 6)); }); // the two doors: her deck's own colour, an amber edge
  });
}
function dockSharpWell(g, f, P) { // over the fighters: one that the lift takes down goes into the dark of the well
  if (!g) return; g.clear(); if (!f || !f.sharp) return; const H = rbHatchNow(), bx = REARBAY.front.lanes.map(l => l.b);
  (f.units || []).forEach(q => { const h = f.hatch[q.berth] || 0; if (!(q.low > 0.01) || h < H.shut) return; const px = bx[q.berth], y = H.hw * h; g.fillStyle(DOCKSHARP.color.pit, DOCKSHARP.well * q.low); g.fillPoints([[px - H.hl, -y], [px + H.hl, -y], [px + H.hl, y], [px - H.hl, y]].map(p => P(p[0], p[1])), true); });
}
