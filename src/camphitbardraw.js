// ---------- HE SEES AN ENEMY GOING DOWN AS HE HITS IT: the picture (Troy, 22 Dec 2026: he "wants to SEE an enemy going down as he hits it (hull bar on hit, smoke, damage)") ----------
// WHAT is shown is src/camphitbar.js's answer (pure, tests/hitbar.mjs); this file only draws it, as one of the feel pieces (src/campjuice.js: it hears the sim's events and is called once a frame, after the
// ships' pictures are in place):
//   ONE Graphics of its own for every bar (not the pieces' shared one: that one adds its light to what is under it, and a bar wants a dark track), made when the first bar is wanted and cleared only on the
//   frames a bar is up or has just gone. A bar is three or four thick flat lines: a dark track, the hull that is left in its colour, the white piece the last hit took, and over them a thinner cool blue
//   line for a shield. The same size on the screen at every zoom, and it stands screen-up of the ship whichever way the view is turned.
//   the PICTURE of a hostile near death, rocked a few degrees and shuddered a pixel (the scene puts every picture back at its ship's own place and heading each frame, so nothing is left to undo),
//   and on the pieces' shared Graphics (ADD, cleared every frame by the hook) one small flame on the ember of a pirate that wears its solid picture (src/campnicefoes.js).
// THE HITS are the sim's own 'hit' and 'boom' events, the ones src/camppunchdraw.js throws its sparks for: `by` says who fired, C.tgt is the hostile he picked with Tab. The event carries no number, so the
// piece keeps each hostile's hull share as it saw it last frame, and the drop from it is the bite.
// THE PICTURE ONLY: the events and the ships' hull, shield, place and size are read; nothing of the sim is written and none of its random numbers is read. Nothing is made per frame: the bars are the
// `cap` records of the rule's memory, the oldest used again, and the shares are kept in two Maps that lose a ship when it dies. The clock is the look's own (src/campmoments.js campMomentsNow: the
// battle's, which stands still under a pause).
// Switch: CAMP.flags.hitbar, ?hitbar=0, and ?juice=0 with the rest of the feel pieces. A battle started again: the reset destroys the Graphics of the last one and makes new records.
const campHitBarClock = s => (typeof campMomentsNow === 'function' ? campMomentsNow(s) : s && s.camp ? s.camp.t : 0);
const CAMPHITBAR_A = {}, CAMPHITBAR_W = {};
const campHitBarNot = u => !u || u.team !== 'alien' || (CAMP.hitbar.not || []).indexOf(u.kind) >= 0;
const campHitBarSh = u => (u && u.rival && u.rival.shMax > 0 ? Math.max(0, Math.min(1, u.rival.sh / u.rival.shMax)) : -1); // the shield of a hostile that has one (src/camprival.js), as a share; -1: none
function campHitBarG(s, Q) { // the bars' own Graphics, made when first needed
  if (Q.g && (Q.g.active !== false || Q.g.scene)) return Q.g;
  if (!s || !s.add || typeof s.add.graphics !== 'function') return null;
  const g = s.add.graphics(); if (!g || typeof g.lineBetween !== 'function') return null;
  if (typeof g.setDepth === 'function') g.setDepth(CAMPJUICE.depth + 0.05);
  Q.g = g; s.hitbarG = g; return g;
}
function campHitBarQuiet(s, Q) { // off: nothing of it is left on the screen
  if (!Q || Q.quiet) return; Q.quiet = true;
  for (let i = 0; i < Q.S.bars.length; i++) campHitBarBlank(Q.S.bars[i]);
  Q.was.clear(); Q.wasSh.clear();
  if (Q.g && Q.drawn && typeof Q.g.clear === 'function') Q.g.clear();
  Q.drawn = 0; Q.count = 0; Q.rocked = 0; Q.fires = 0;
}
campJuicePart({
  id: 'hitbar', flag: 'hitbar',
  reset(s) {
    const old = s.hitbarG; try { if (old && old.active !== false && typeof old.destroy === 'function') old.destroy(); } catch (e) { /* it went with its scene */ } s.hitbarG = null;
    s.juice.hitbar = { S: campHitBarNew(), was: new Map(), wasSh: new Map(), g: null, drawn: 0, quiet: false, count: 0, rocked: 0, fires: 0 }; // count, rocked, fires: what the last frame drew, rocked and lit (a test reads them)
  },
  event(s, e, me) {
    const Q = s.juice.hitbar; if (!Q || !campHitBarOn() || s.mode !== 'play') return;
    const C = s.camp, now = campHitBarClock(s), still = campJuiceStill();
    if (e.type === 'hit') {
      if (e.tender || (me && e.id === me.id)) return;
      const u = C.by && C.by[e.id]; if (campHitBarNot(u) || !(u.maxHp > 0)) return; // a hostile ship (a torpedo has no ship record, and no bar)
      const after = campHitBarFrac(u.hp, u.maxHp), sh1 = campHitBarSh(u), before = Q.was.has(e.id) ? Q.was.get(e.id) : after, sh0 = Q.wasSh.has(e.id) ? Q.wasSh.get(e.id) : sh1;
      const show = campHitBarShows(!!me && e.by === me.id, e.side === 'own', !!C.tgt && C.tgt === e.id) && !(typeof campSeen === 'function' && !campSeen(C, u));
      const b = campHitBarHit(Q.S, now, e.id, before, after, sh0, sh1, show, still);
      if (b) { b.x = u.x; b.y = u.y; b.len = typeof slookMarkLen === 'function' ? slookMarkLen(s, u) : 2 * (u.r || 12); }
      Q.was.set(e.id, after); if (sh1 >= 0) Q.wasSh.set(e.id, sh1); // (a second hit in the same step: the first had the whole drop)
      return;
    }
    if (e.type === 'boom') { if (e.team === 'alien') { campHitBarKill(Q.S, now, e.id, still); Q.was.delete(e.id); Q.wasSh.delete(e.id); } }
  },
  frame(s, dt, me, jg) {
    const Q = s.juice.hitbar; if (!Q) return;
    if (!campHitBarOn()) { campHitBarQuiet(s, Q); return; }
    Q.quiet = false;
    const C = s.camp, K = CAMP.hitbar, now = campHitBarClock(s), still = campJuiceStill(), cam = s.cameras && s.cameras.main, zoom = cam && cam.zoom > 0 ? cam.zoom : 1, play = s.mode === 'play';
    Q.rocked = 0; Q.fires = 0;
    // every hostile: its share is remembered for the next hit's bite; a bar that is up follows its ship; near death its picture rocks
    if (C.ships) for (let i = 0; i < C.ships.length; i++) {
      const u = C.ships[i]; if (campHitBarNot(u) || !(u.hp > 0) || !(u.maxHp > 0)) continue;
      const f = campHitBarFrac(u.hp, u.maxHp), sh = campHitBarSh(u);
      Q.was.set(u.id, f); if (sh >= 0) Q.wasSh.set(u.id, sh);
      const b = campHitBarFind(Q.S, u.id);
      if (b && b.deadAt < -1e8 && campHitBarAlpha(b, now, still) > 0) {
        if (f !== b.frac || sh !== b.sh) campHitBarHit(Q.S, now, u.id, b.frac, f, b.sh, sh, false, still); // the hull moved with no hit of his (a wingman's shot, a mend, a shield coming back): the bar is true, and is kept up no longer for it
        b.x = u.x; b.y = u.y; b.len = typeof slookMarkLen === 'function' ? slookMarkLen(s, u) : 2 * (u.r || 12);
      }
      if (play && K.wobble && f < K.wobble.under && !(typeof campSeen === 'function' && !campSeen(C, u))) {
        const sp = s.sp && s.sp[u.id]; if (!sp || sp._l3 === true || typeof sp.setRotation !== 'function' || (K.wobble.not || []).indexOf(u.kind) >= 0) continue;
        const n = u.id ? String(u.id).length * 17 + String(u.id).charCodeAt(String(u.id).length - 1) : i, W = campHitBarWobble(f, now, n, still, CAMPHITBAR_W);
        if (W.rot || W.dx || W.dy) { sp.setRotation((u.rot || 0) + W.rot); if (typeof sp.setPosition === 'function') sp.setPosition(u.x + W.dx / zoom, u.y + W.dy / zoom); Q.rocked++; }
        // the fire on a pirate that wears its solid picture: that picture has an ember only a few px wide and src/camppunchdraw.js leaves its own two fires off it, so near death it showed almost nothing; one small flame, on the ember, on the pieces' shared light
        const nf = jg && typeof jg.fillCircle === 'function' && typeof niceFoesPick === 'function' ? niceFoesPick(u) : '', em = nf && typeof NICEFOES === 'object' && NICEFOES.kinds[nf] ? NICEFOES.kinds[nf].ember : null, F = em ? campHitBarFire(f, now, n, still, CAMPHITBAR_A) : null;
        if (F && F.a > 0) {
          const L = (typeof slookMarkLen === 'function' ? slookMarkLen(s, u) : 2 * (u.r || 12)) * 0.9, rot = (u.rot || 0) + W.rot, c = Math.cos(rot), sn = Math.sin(rot), x = u.x + (c * em[0] - sn * em[1]) * L + W.dx / zoom, y = u.y + (sn * em[0] + c * em[1]) * L + W.dy / zoom, col = K.fire.colors;
          jg.fillStyle(col.glow, F.a * 0.28); jg.fillCircle(x, y, L * F.r * 1.9); jg.fillStyle(col.glow, F.a * 0.6); jg.fillCircle(x, y, L * F.r); jg.fillStyle(col.hot, F.a); jg.fillCircle(x, y, L * F.r * 0.45);
          Q.fires++;
        }
      }
    }
    // the bars
    let live = 0; for (let i = 0; i < Q.S.bars.length; i++) if (campHitBarAlpha(Q.S.bars[i], now, still) > 0) live++; else if (Q.S.bars[i].id) campHitBarBlank(Q.S.bars[i]);
    Q.count = 0;
    if (!live && !Q.drawn) return;
    const g = campHitBarG(s, Q); if (!g) return;
    if (typeof g.clear === 'function') g.clear();
    Q.drawn = 0;
    if (!live || s.mp) return; // (the Tab map is over the view: no bars under it)
    const r = cam && typeof cam.rotation === 'number' ? cam.rotation : 0, rx = Math.cos(r) / zoom, ry = -Math.sin(r) / zoom, ux = -Math.sin(r) / zoom, uy = -Math.cos(r) / zoom; // one screen px to the right and one screen px up, in the world
    for (let i = 0; i < Q.S.bars.length; i++) {
      const b = Q.S.bars[i], A = campHitBarAt(b, now, still, CAMPHITBAR_A); if (!(A.a > 0)) continue;
      const lenPx = b.len * zoom, w = campHitBarWidth(lenPx), up = lenPx * K.up + K.gap + K.h / 2, cx = b.x + ux * up, cy = b.y + uy * up, x0 = cx - rx * w / 2, y0 = cy - ry * w / 2;
      const seg = (f0, f1, h, col, a, off) => { if (!(f1 > f0)) return; const ox = ux * off, oy = uy * off; g.lineStyle(h / zoom, col, a); g.lineBetween(x0 + rx * w * f0 + ox, y0 + ry * w * f0 + oy, x0 + rx * w * f1 + ox, y0 + ry * w * f1 + oy); };
      g.lineStyle((K.h + 2) / zoom, K.colors.back, K.back * A.a); g.lineBetween(x0 - rx, y0 - ry, x0 + rx * (w + 1), y0 + ry * (w + 1)); // the dark track, a pixel wider all round
      seg(0, A.frac, K.h, A.color, A.a, 0);
      seg(A.frac, A.top, K.h, K.colors.bite, A.a, 0);
      if (A.sh >= 0) {
        const off = K.h / 2 + K.shield.gap + K.shield.h / 2;
        g.lineStyle((K.shield.h + 2) / zoom, K.colors.back, K.back * A.a); g.lineBetween(x0 - rx + ux * off, y0 - ry + uy * off, x0 + rx * (w + 1) + ux * off, y0 + ry * (w + 1) + uy * off);
        seg(0, A.sh, K.shield.h, K.colors.shield, A.a, off);
        seg(A.sh, A.shTop, K.shield.h, K.colors.bite, A.a, off);
      }
      Q.count++;
    }
    Q.drawn = Q.count;
  },
  idle(s) { const Q = s.juice && s.juice.hitbar; if (Q) campHitBarQuiet(s, Q); }
});
