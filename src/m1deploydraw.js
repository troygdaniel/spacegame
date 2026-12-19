// ---------- Mission 1's deploying: the pictures (Troy, 18 Dec 2026; the rules are src/m1deploy.js) ----------
// Two pieces of the feel pass's hook (src/campjuice.js), so the scene's code is not changed; both on with CAMP.flags.m1deploy, off with ?m1deploy=0. The pictures only: no rule reads them.
//   deprocks   the nest's rock field (C.m1.dep.rocks), with the story rocks' own painted pictures (src/m1rocks.js m1rocksTexture), in the world under the ships; they stay to the battle's end (they are solid)
//   dephint    the key hint of the moment (m1deployHint): one row of key caps and words in the key strip's look, in the middle of the screen, above the speech box, in the page HUD's own root; it takes no pointer. NOT DRAWN while the hint chips are on (CAMP.flags.hintchip, src/hintchip.js: Troy, 18 Dec 2026, "a long line that gets in the way of the gameplay"): the chips in the corner say it; ?hintchip=0 is this row again. With no page HUD, no root, a root with no style or no canvas (a stand-in scene of a node suite) it draws nothing and does not throw
const M1DEPLOYDRAW = { depth: 3, y: 0.615 }; // the rocks' depth (under the ships); how far down the canvas the hint's row stands
campJuicePart({
  id: 'deprocks', flag: 'm1deploy',
  reset(s) { const V = s.juice.deprocks; if (V && V.ims) V.ims.forEach(im => { if (im && im.destroy) im.destroy(); }); s.juice.deprocks = { ims: [], of: null }; },
  frame(s) {
    const C = s.camp, V = s.juice.deprocks, R = C && C.m1 && C.m1.dep ? C.m1.dep.rocks : null; if (!V || !s.add || !s.textures || typeof m1rocksTexture !== 'function') return;
    if (R !== V.of) { V.ims.forEach(im => im.destroy()); V.ims.length = 0; V.of = R; }
    if (!R) return;
    while (V.ims.length < R.length) { const q = R[V.ims.length], key = m1rocksTexture(s, q.v % 14); if (!key) return; const im = s.add.image(q.x, q.y, key).setDepth(M1DEPLOYDRAW.depth); im.setScale(q.r / M1ROCKS.tex.r).setRotation((q.v * 1.7) % 6.28); V.ims.push(im); }
  }
});
function m1deployHintHide(s) { const V = s && s.juice && s.juice.dephint; if (V && V.el && V.shown) { V.shown = false; campPageHudSet(V.el, 'display', 'none'); } }
campJuicePart({
  id: 'dephint', flag: 'm1deploy',
  reset(s) { s.juice.dephint = { el: null, root: null, shown: false, chips: [] }; },
  idle(s) { m1deployHintHide(s); },
  frame(s) {
    const C = s.camp, R = s.pageHud, V = s.juice.dephint, doc = typeof document !== 'undefined' ? document : null, canvas = s.game && s.game.canvas; if (!V) return;
    const H = doc && R && R.root && !(R.root.style && R.root.style.display === 'none') && canvas && typeof canvas.getBoundingClientRect === 'function' && s.mode === 'play' && !s.leaving && typeof m1deployHint === 'function' && !(typeof hintChipOn === 'function' && hintChipOn()) && !(typeof campPanelOpen === 'function' && campPanelOpen(s.pn)) ? m1deployHint(C) : null;
    if (!H || !H.chips.length) { m1deployHintHide(s); return; }
    const mk = campPageHudEl, set = campPageHudSet;
    if (!V.el || V.root !== R.root) { V.el = mk(doc, 'div', 'ph-p dep-hint'); V.root = R.root; V.chips = []; R.root.appendChild(V.el); V.shown = false; }
    while (V.chips.length < H.chips.length) { const c = mk(doc, 'span', 'dep-chip', V.el); V.chips.push({ el: c, cap: mk(doc, 'span', 'ph-k', c), word: mk(doc, 'span', 'dep-word', c) }); }
    V.chips.forEach((c, i) => { const h = H.chips[i]; set(c.el, 'display', h ? '' : 'none'); if (h) { set(c.cap, 'display', h.k ? '' : 'none'); set(c.cap, 'text', h.k); set(c.word, 'text', h.t); } });
    const r = canvas.getBoundingClientRect(), k = r.width / (typeof campPageW === 'function' ? campPageW() : W); if (!(k > 0)) return;
    set(V.el, 'display', ''); V.shown = true; set(V.el, 'fontSize', Math.round(k * 1000) / 100 + 'px'); set(V.el, 'top', Math.round(r.height * M1DEPLOYDRAW.y) + 'px');
  }
});
