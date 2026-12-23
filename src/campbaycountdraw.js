// ---------- THE BAY'S COUNTDOWN, drawn: Hale's row on the left (Troy, 22 Dec 2026: "the left side.. thats where the timer should show.. bay countdown.. for hale") ----------
// What it says is src/campbaycount.js campBayCountRow (pure). This file only shows it: one small panel of the page HUD (.ph-p.ph-bay, src/campbaycount.css) on the LEFT, right under the panel of the ship he
// flies (.ph-ship) when that panel is up, and in that panel's own place when it is not (on the play page W and E order the wing and the panel is there only for a picked ship): "HALE  Repairs 7", the
// number ticking down, and smaller beside it how to leave when he may. Only while he is aboard and the battle is being played. A page with no page HUD (?pagehud=0) has no row.
// Nothing of the battle is written. Switch: the countdown's own (CAMP.flags.baycount, ?baycount=0).
function campBayCountHide(s) { const V = s && s.juice && s.juice.baycount; if (V && V.el && V.shown) { V.shown = false; campPageHudSet(V.el, 'display', 'none'); } }
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'baycount', flag: 'baycount',
  reset(s) { s.juice.baycount = { root: null, el: null, shown: false }; },
  idle(s) { campBayCountHide(s); },
  frame(s) {
    const V = s.juice.baycount, C = s.camp, R = s.pageHud; if (!V) return;
    const M = C && R && R.root && s.mode === 'play' && !s.mp && typeof campBayCountRow === 'function' && typeof campPageHudEl === 'function' ? campBayCountRow(C) : null;
    if (!M) { campBayCountHide(s); return; }
    const doc = R.root.ownerDocument || (typeof document !== 'undefined' ? document : null); if (!doc) return;
    if (V.root !== R.root) { V.root = R.root; V.el = campPageHudEl(doc, 'div', 'ph-p ph-bay', R.root); V.who = campPageHudEl(doc, 'span', 'ph-lab', V.el); V.line = campPageHudEl(doc, 'b', 'ph-bayline', V.el); V.note = campPageHudEl(doc, 'span', 'ph-baynote', V.el); V.shown = false; }
    const set = campPageHudSet, ship = R.ship && R.ship.el, up = !!ship && ship.offsetHeight > 0; // under the ship's panel when it is up; else in its place
    set(V.el, 'top', up ? Math.round(ship.offsetTop + ship.offsetHeight + 8) + 'px' : '');
    set(V.el, 'cls', 'ph-p ph-bay' + (!up && R.we ? ' ph-we' : '') + (M.id === 'fix' ? ' hold' : ''));
    set(V.who, 'text', M.who); set(V.line, 'text', M.line); set(V.note, 'text', M.note); set(V.note, 'display', M.note ? '' : 'none');
    if (!V.shown) { V.shown = true; set(V.el, 'display', ''); }
  }
});
