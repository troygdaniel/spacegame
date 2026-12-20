// ---------- The hint by the mouse: the chip (Troy, 18 Dec 2026; the rule is src/camprhint.js) ----------
// One small page element inside the page HUD's own root (src/camppagehud.js), a little below and right of the pointer: a mouse cap ("Right click") and the word of what it will do there, in the key strip's look
// (the caps of src/camppagehud.css). It takes no pointer and is hidden when nobody is picked, under a card or a list, on the crew tabs and when the mouse leaves the play area. A piece of the feel pass's hook
// (src/campjuice.js), so the scene's code is not changed: on with CAMP.flags.m1deploy, off with ?m1deploy=0 (and ?juice=0). The picture only.
//   campRHintPlace(p, k, w, h)   PURE: where the chip stands for a pointer p (game px from the canvas's corner), the scale k (screen px a game px) and the canvas's size in screen px: { left, top } (kept inside the canvas)
const CAMPRHINT = { dx: 18, dy: 20, w: 150, h: 26, every: 60 }; // game px: right of and below the pointer; the room kept for the chip at the canvas's edge; ms between two paints
function campRHintPlace(p, k, w, h) {
  const K = CAMPRHINT; let x = (p.x + K.dx) * k, y = (p.y + K.dy) * k;
  if (x + K.w * k > w) x = (p.x - K.dx) * k - K.w * k; if (y + K.h * k > h) y = (p.y - K.dy) * k - K.h * k;
  return { left: Math.max(0, Math.round(x)), top: Math.max(0, Math.round(y)) };
}
function campRHintHide(s) { const V = s && s.juice && s.juice.rhint; if (V && V.el && V.shown) { V.shown = false; campPageHudSet(V.el, 'display', 'none'); } }
campJuicePart({
  id: 'rhint', flag: 'm1deploy',
  reset(s) { s.juice.rhint = { el: null, root: null, shown: false, at: -1e9 }; },
  idle(s) { campRHintHide(s); },
  frame(s) {
    const C = s.camp, R = s.pageHud, V = s.juice.rhint; if (!V) return;
    const canvas = s.game && s.game.canvas, doc = typeof document !== 'undefined' ? document : null;
    const on = !!doc && typeof campRHintOn === 'function' && campRHintOn(C) && s.mode === 'play' && !s.mp && !s.leaving && !!R && !!R.root && !(R.root.style && R.root.style.display === 'none') && !!canvas && typeof canvas.getBoundingClientRect === 'function' && !(typeof campPanelOpen === 'function' && campPanelOpen(s.pn)) && typeof campWeMouse === 'function' && typeof campCrewTabsPointer === 'function';
    if (!on) { campRHintHide(s); return; }
    const now = (s.time && s.time.now) || 0; if (now - V.at < CAMPRHINT.every && now >= V.at) return; V.at = now;
    const w = campWeMouse(s), p = campCrewTabsPointer(s), cam = s.cameras && s.cameras.main, tabs = p && s.crewTabsGeo && typeof campCrewTabsHit === 'function' && campCrewTabsHit(s.crewTabsGeo, p.x, p.y);
    const H = w && p && !tabs ? campRHint(C, w.x, w.y, cam && cam.zoom > 0 ? cam.zoom : 1) : null;
    if (!H || (typeof campRHintFresh === 'function' && !campRHintFresh(V.fresh || (V.fresh = {}), H, now, C.clickord ? C.clickord.n | 0 : 0))) { if (!H && V.fresh) V.fresh.key = ''; campRHintHide(s); return; } // (it goes after the order, or after a few seconds: src/camprhint.js campRHintFresh)
    if (!V.el || V.root !== R.root) { const mk = campPageHudEl; V.el = mk(doc, 'div', 'ph-p dep-rhint'); V.cap = mk(doc, 'span', 'ph-k', V.el); V.word = mk(doc, 'b', '', V.el); V.root = R.root; R.root.appendChild(V.el); V.shown = false; }
    const r = canvas.getBoundingClientRect(), k = r.width / (typeof campPageW === 'function' ? campPageW() : W); if (!(k > 0)) return;
    const at = campRHintPlace(p, k, r.width, r.height), set = campPageHudSet;
    set(V.el, 'display', ''); V.shown = true; set(V.el, 'cls', 'ph-p dep-rhint dep-' + H.verb); set(V.el, 'fontSize', Math.round(k * 1000) / 100 + 'px'); set(V.el, 'left', at.left + 'px'); set(V.el, 'top', at.top + 'px');
    set(V.cap, 'text', uiText('camp.dep.rhint.cap')); set(V.word, 'text', H.word);
  }
});
