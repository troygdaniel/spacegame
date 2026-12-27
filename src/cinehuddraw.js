// ---------- THE CINEMATIC HUD, the canvas half (src/cinehud.js has the tokens and the switch; Troy, 27 Dec 2026) ----------
// What Phaser draws over the flight, in the same look as the page's panels. All of it reads CINEHUD.canvas; with the switch off each function says "not mine" and the old drawing runs.
//   THE PANEL     src/hud.js's hudPanel (the N panel, the briefing card, the old keys card, the canvas strips) asks cineHudPanel first: a round plate of dark glass, a hairline of light, one line
//                 of sheen at its top; no cut corners, no glow, no corner brackets. An edge that is not the HUD's own cyan (red: full, gold: money, amber) keeps its colour, as a hairline.
//                 The canvas cannot frost what is behind it, so the plate is nearly solid (CINEHUD.canvas.glassA).
//   HIS BRACKETS  the review's own-ship brackets (src/rvbmark.js) keep their place, size and rule (nearly white, never the gold of a spark or the amber of a warning): the line is drawn
//                 again a warm white with a soft wide glow under it. Same Graphics, same depth (RVBMARK.depth 7.9).
//   THE HULL BAR  a known overlap, fixed here: his hull and shield bar (src/rvbhull.js, bottom centre) could lie on the pill of a ship off the screen (the Transport's, at the foot), most at
//                 Text size Larger; the start line and the flying prompts (.qt-start, .rvb-fly) could too. While one of them is up and a pill's box meets it, it stands just over that pill;
//                 and two such pills that meet each other (Cruiser and Transport at Larger) are stacked, the later over the earlier
//                 (CSS translate; src/cinehud.css eases it, a cut under reduced motion).
// PICTURE ONLY: the battle is read for where his fighter is, nothing is written. A piece of the feel hook (src/campjuice.js), after the review's pieces, so it draws over theirs,
// and before the quiet screen's, which must stay the last piece and the last script of the page (tests/campquiet.mjs).
//   cineHudPanel(g, x, y, w, ht, cut, alpha, edge)    true when it drew the plate (the look is on)
//   cineHudLift(bar, pill, gap)                        PURE: px the bar goes up so that it clears the pill (boxes { left, right, top, bottom }); 0 when they do not meet
function cineHudPanel(g, x, y, w, ht, cut, alpha, edge) {
  if (typeof CINEHUD !== 'object' || !CINEHUD.on || !g || typeof g.fillRoundedRect !== 'function') return false;
  const K = CINEHUD.canvas, r = Math.max(2, Math.min(K.radius, ht / 2 - 1, w / 2 - 1)), own = edge === undefined || edge === null || (typeof CYAN !== 'undefined' && edge === CYAN);
  g.fillStyle(0x000000, K.shadowA * Math.min(1, alpha)); g.fillRoundedRect(x - 1, y + 2, w + 2, ht + 2, r + 1);
  g.fillStyle(K.glass, Math.min(1, alpha) * K.glassA); g.fillRoundedRect(x, y, w, ht, r);
  g.lineStyle(1, 0xffffff, K.sheenA); g.beginPath(); g.moveTo(x + r, y + 1.5); g.lineTo(x + w - r, y + 1.5); g.strokePath();
  g.lineStyle(1, own ? K.line : edge, own ? K.lineA : K.edgeA); g.strokeRoundedRect(x + 0.5, y + 0.5, w - 1, ht - 1, r);
  return true;
}
function cineHudLift(bar, pill, gap) {
  if (!bar || !pill) return 0; const m = gap > 0 ? gap : 0;
  if (pill.right <= bar.left - m || pill.left >= bar.right + m || pill.bottom <= bar.top - m || pill.top >= bar.bottom + m) return 0;
  return Math.max(0, bar.bottom + m - pill.top);
}
function cineHudUnlift(V) { if (!V || !V.el || !V.lift) return; try { [V.el, V.pills].forEach(L => { for (let k = 0; L && k < L.length; k++) if (L[k].cineLift) { L[k].style.translate = ''; L[k].cineLift = 0; } }); } catch (e) { /* gone */ } V.lift = 0; }
const CINEHUDDRAW = { gap: 8, pillGap: 4, every: 3, max: 160, sel: '.rvb-hull, .qt-start, .rvb-fly', box: { left: 0, right: 0, top: 0, bottom: 0 } }; // px kept clear between the bar and a pill; the boxes are read every so many frames; the most the bar is ever lifted, px
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'cinehud', flag: 'cinehud',
  reset(s) { s.juice.cinehud = { n: 0, lift: 0, el: null }; },
  idle(s) { cineHudUnlift(s.juice && s.juice.cinehud); },
  frame(s, dt, me) {
    const V = s.juice.cinehud; if (!V) return;
    const on = typeof cineHudSync === 'function' && cineHudSync();
    if (!on) { cineHudUnlift(V); return; }
    // his brackets, again, in the look
    const M = s.juice.rvbmark, g = s.rvbMarkG;
    if (M && M.drawn && g && me && typeof RVBMARK === 'object' && typeof rvbMarkHalf === 'function' && s.cameras && s.cameras.main) {
      const K = RVBMARK, C = CINEHUD.canvas, z = s.cameras.main.zoom > 0 ? s.cameras.main.zoom : 1, len = typeof campShipMarkHull === 'function' ? campShipMarkHull(me) : 22;
      const u = 1 / z, half = rvbMarkHalf((len > 0 ? len : 22) * z), h = half * u, t = half * K.tall * u, f = half * K.foot * u, x = me.x, y = me.y;
      g.clear();
      for (let p = 0; p < 2; p++) {
        if (p === 0) g.lineStyle(C.markGlowW / z, C.markGlow, C.markGlowA); else g.lineStyle(K.w / z, C.mark, K.a);
        g.beginPath();
        g.moveTo(x - h + f, y - t); g.lineTo(x - h, y - t); g.lineTo(x - h, y + t); g.lineTo(x - h + f, y + t);
        g.moveTo(x + h - f, y - t); g.lineTo(x + h, y - t); g.lineTo(x + h, y + t); g.lineTo(x + h - f, y + t);
        g.strokePath();
      }
    }
    // the bottom-centre plates clear of a pill at the foot
    if (++V.n % CINEHUDDRAW.every) return;
    const R = s.pageHud, root = R && R.root; if (!root || typeof root.querySelectorAll !== 'function' || typeof document !== 'object' || typeof document.querySelectorAll !== 'function') return;
    const els = document.querySelectorAll(CINEHUDDRAW.sel), pills = root.querySelectorAll('.ph-edge'); V.el = els; V.pills = pills; V.lift = 0;
    // two pills that meet: the later one stands over the earlier (their script places each alone)
    for (let i = 0; i < pills.length; i++) {
      const p = pills[i], was = p.cineLift | 0; let lift = 0;
      if (i > 0 && p.style.display !== 'none') {
        const b = p.getBoundingClientRect(), A = CINEHUDDRAW.box; A.left = b.left; A.right = b.right; A.top = b.top + was; A.bottom = b.bottom + was;
        if (b.width > 0) for (let j = 0; j < i; j++) { const o = pills[j]; if (o.style.display === 'none') continue; const q = o.getBoundingClientRect(); if (q.width > 0) lift = Math.max(lift, cineHudLift(A, q, CINEHUDDRAW.pillGap)); }
      }
      lift = Math.min(CINEHUDDRAW.max, Math.round(lift)); if (lift) V.lift = 1;
      if (lift !== was) { p.style.translate = lift ? '0 ' + (-lift) + 'px' : ''; p.cineLift = lift; }
    }
    for (let k = 0; k < els.length; k++) {
      const el = els[k], was = el.cineLift | 0; let lift = 0;
      if (el.style.display !== 'none' && pills.length) {
        const b = el.getBoundingClientRect();
        if (b.width > 0) { const bar = CINEHUDDRAW.box; bar.left = b.left; bar.right = b.right; bar.top = b.top + was; bar.bottom = b.bottom + was;
          for (let i = 0; i < pills.length; i++) { const p = pills[i]; if (p.style.display === 'none') continue; const q = p.getBoundingClientRect(); if (q.width > 0) lift = Math.max(lift, cineHudLift(bar, q, CINEHUDDRAW.gap)); } }
      }
      lift = Math.min(CINEHUDDRAW.max, Math.round(lift)); if (lift) V.lift = 1;
      if (lift !== was) { el.style.translate = lift ? '0 ' + (-lift) + 'px' : ''; el.cineLift = lift; }
    }
  }
});
