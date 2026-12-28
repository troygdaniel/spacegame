// ---------- ALERTS AND POINTERS IN THE COMIC LOOK (look mock 20; Troy kept it, 28 Dec 2026) ----------
// Three things of the flight's page HUD (src/camppagehud.js) are drawn in the intro film's comic style. No word, key or rule of them changes; the stylesheet is src/lookalerts.css.
//   THE CREW RAIL      the tabs at the left edge (src/campcrewtabsdraw.js) are ROUND FACES at rest: the portrait in a circle with an ink line and a ring in the pilot's colour, and one small
//                      round badge on it: a star on the one you fly, a pink ! while it is being hit, an amber ! while its hull is low, a shield otherwise. The one who takes your orders has a
//                      white ring. Your own name stands beside your face as a yellow caption. When the mouse comes near, the tabs grow into the full tiles as before, with every word and bar.
//   THE EDGE POINTERS  the pills at the screen's edge (the hostiles off the screen, the ships you protect, the cruiser) lose their glass: a PAINTED ARROW with an ink line and a soft light
//                      under it, pink for hostiles and amber for yours, and the same words beside it in that colour.
//   AN ALERT           a line of the radio panel in the hostiles' red (lookAlertsHot) is not a line in the glass panel: it SLAMS IN as a pink comic burst with the same words, at the left or
//                      the right of the screen, on the side the trouble is (where one of your ships was last hit; else the hostiles' pointer; else the left). The words are no larger than the
//                      panel's own line.
// PICTURE ONLY (a piece of the feel hook, src/campjuice.js): the sim's 'hit' event and the page HUD's toast are read; nothing is written to the battle. The burst is painted once.
// Switch: campFeatureOn('lookalerts') (src/feat_lookalerts.js), ?lookalerts=0; off in the node harness. Off: <html> has no class, no rule of the stylesheet applies, no burst is made.
//   lookAlertsHot(color)                 PURE: is a toast of this colour ('#rrggbb') an alert: the hostiles' reds and pinks, not the ambers and golds
//   lookAlertsSide(hitX, midX, edgeX)    PURE: 'l' or 'r': the side of the screen the trouble is on
const LOOKALERTS = {
  cls: 'lookalerts', check: 30,                          // the class on <html>; the switch (the address is read) is asked every so many frames
  hot: { r: 0xe0, g: 0x90, b: 0xc0 },                    // an alert's colour: at least this red, at most this green and blue
  burst: { w: 300, h: 150, hitMs: 2500 }                 // the burst's picture, px; a hit on one of his ships this long ago still says where the trouble is
};
function lookAlertsHot(color) {
  const m = /^#([0-9a-f]{6})$/i.exec(String(color || '')); if (!m) return false;
  const v = parseInt(m[1], 16), K = LOOKALERTS.hot; return (v >> 16) >= K.r && ((v >> 8) & 255) <= K.g && (v & 255) <= K.b;
}
const lookAlertsSide = (hitX, midX, edgeX) => isFinite(hitX) && hitX !== null ? (hitX < midX ? 'l' : 'r') : isFinite(edgeX) && edgeX !== null ? (edgeX < midX ? 'l' : 'r') : 'l';
function lookAlertsHide(V, R) {
  if (V && V.el && V.shown) { try { V.el.style.display = 'none'; } catch (e) { /* gone */ } }
  if (V) V.shown = null;
  if (V && V.lit) { try { V.lit.classList.remove('lk-hot'); } catch (e) { /* gone */ } V.lit = null; }
}
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'lookalerts', flag: 'lookalerts',
  reset(s) { s.juice.lookalerts = { on: false, n: 0, el: null, text: null, root: null, shown: null, lit: null, hitX: NaN, hitAt: -1e9 }; },
  idle(s) { const V = s.juice && s.juice.lookalerts; if (typeof lookComicClass === 'function') lookComicClass(LOOKALERTS.cls, false); if (V) { V.on = false; V.n = 0; lookAlertsHide(V); } },
  event(s, e) {
    const V = s.juice.lookalerts, C = s.camp; if (!V || e.type !== 'hit' || !C || !C.by) return;
    const u = C.by[e.id]; if (u && u.team === 'earth' && isFinite(e.x)) { V.hitX = e.x; V.hitAt = C.t; }
  },
  frame(s) {
    const V = s.juice.lookalerts; if (!V || typeof lookComicClass !== 'function') return;
    if (V.n++ % LOOKALERTS.check === 0) { V.on = typeof campFeatureOn === 'function' && campFeatureOn('lookalerts'); lookComicClass(LOOKALERTS.cls, V.on); }
    if (!V.on) { lookAlertsHide(V); return; }
    const R = s.pageHud, T = s.radioToast, K = typeof TOAST === 'object' ? TOAST : null, now = s.time && typeof s.time.now === 'number' ? s.time.now : 0, left = T && K ? T.until + K.fade - now : 0;
    const hot = !!T && left > 0 && s.mode === 'play' && !s.mp && !!R && !!R.root && typeof R.root.appendChild === 'function' && !!R.radio && lookAlertsHot(T.color);
    if (!hot) { lookAlertsHide(V); return; }
    if (!V.el || V.root !== R.root) { // made once for a page HUD
      const doc = R.root.ownerDocument || document, el = doc.createElement('div'), pic = lookComicBurst(LOOKALERTS.burst.w, LOOKALERTS.burst.h, LOOKCOMIC.pink), t = doc.createElement('div');
      el.className = 'lk-alert'; t.className = 'lk-alert-t'; if (pic) el.appendChild(pic); el.appendChild(t); R.root.appendChild(el); V.el = el; V.text = t; V.root = R.root; V.shown = null;
    }
    if (V.shown !== T) { // another alert: its words, its side, and it slams in again
      const C = s.camp, cam = s.cameras && s.cameras.main, mid = cam ? cam.scrollX + cam.width / 2 : 0, L = R.last, W_ = typeof campPageW === 'function' ? campPageW() : 1280;
      const side = C.t - V.hitAt < LOOKALERTS.burst.hitMs ? lookAlertsSide(V.hitX, mid, NaN) : lookAlertsSide(NaN, W_ / 2, L && L.edge ? L.edge.x : NaN);
      V.text.textContent = (T.lines || [T.msg]).join('\n'); V.el.setAttribute('data-side', side); V.el.style.display = '';
      V.el.classList.remove('on'); void V.el.offsetWidth; V.el.classList.add('on'); V.shown = T;
    }
    V.el.style.opacity = String(Math.round(Math.min(1, left / K.fade) * 100) / 100);
    if (V.lit !== R.radio.el) { if (V.lit) V.lit.classList.remove('lk-hot'); V.lit = R.radio.el; V.lit.classList.add('lk-hot'); } // (the glass panel leaves the line out while the burst says it)
  }
});
