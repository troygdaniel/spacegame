// ---------- THE HINT CHIPS: a key cap and a word or two in the bottom right corner, for three seconds (Troy, 18 Dec 2026) ----------
// Troy, playing the new Mission 1, of the key hints of the moment (src/m1deploydraw.js: one row of caps and sentences across the middle of the screen, up to 16 s) and of the toast a right click with nobody picked
// made (camp.dep.rpick, a sentence over the play area): "the helper text that you have on the screen that you just added recently. I don't like it. It said like right click or escape... It's like a long line that
// gets in the way of the gameplay." So, while this switch is on:
//   NO SENTENCE over the play area. Each hint is a small chip: a key cap and at most HINTCHIP.words words ([RMB] order, [E] whole wing), stacked in the bottom right corner above the key strip
//                 (src/campkeysshort.js), never over the centre, the speech captions or the crew tabs (the left edge).
//   WHEN          the same triggers as before: the hint of the moment (m1deployHint's id, src/m1deploy.js rule 7: its rules and its state are not touched) and a right click with nobody picked
//                 (src/camprclick.js: the chip 'pick', in place of the toast).
//   HOW LONG      HINTCHIP.life ms, fading over the last HINTCHIP.fade ms; gone at once when its hint is (the key was used). The same hint is shown at most HINTCHIP.max times a mission.
//   THE WORDS     the full sentences are still on the pause card (Esc: m1deployKeys) all through the mission. The chips' words: content/text/m1deploy.md camp.dep.chip.*, shown, never said.
// THE SWITCH: CAMP.flags.hintchip (ON); ?hintchip=0 in the address is the row and the toast as they were. The picture only: no rule reads it, and no number of the fight changes.
// Pure (no Phaser) down to the piece at the end: tests/hintchip.mjs.
//   hintChipOn()                the switch
//   hintChipList(id)            the chips of a hint: [{ k (the cap; '' none), t (the words) }]
//   hintChipStep(V, C)          one frame of the view's own state V ({}): the chip to show now, { id, chips, a (0..1, the fade) }, or null
//   hintChipPageRect(s, r, k)   the shown stack's rectangle for the edge pills to keep clear of, or null
//   hintChipPlace(w, h, k, strip)   PURE: where the stack stands, { right, bottom } in screen px from the canvas's bottom right corner (w, h: the canvas in screen px; k: screen px a game px; strip: the
//                               height the key strip takes at the bottom, px, when it could be measured)
const HINTCHIP = {
  addr: 'hintchip', memo: { s: null, v: null }, life: 3000, fade: 600, max: 2, words: 3,
  edge: 14, gap: 8, strip: 0.075, box: { w: 230, row: 32 }, // game px: the margin at the right, the gap above the key strip; the share of the canvas's height the key strip takes when it cannot be measured; the room a chip may take (the widest, one row)
  list: {   // hint id: [cap ('tab' and 'rclick' are words of camp.dep.chip.cap.*, anything else is the key itself), the word's key (camp.dep.chip.*)]
    form: [['W', 'form']], pim: [['tab', 'pimtab'], ['rclick', 'pimgo']], nest: [['tab', 'pick'], ['rclick', 'one'], ['E', 'all']], heal: [['', 'mend'], ['0', 'dock']],
    cruiser: [['tab', 'cruisertab'], ['rclick', 'cruisergo']], run: [['Shift', 'boost'], ['Space', 'fire']], fleet: [['Q', 'fleet'], ['W', 'form']], pick: [['tab', 'pick']]
  }
};
function hintChipAddrOff() {
  try {
    const s = typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '', M = HINTCHIP.memo;
    if (M.s !== s) { M.s = s; M.v = /[?&]hintchip=(0|off|false|no)(?:&|#|$)/i.test(s); }
    return M.v;
  } catch (e) { return false; }
}
const hintChipOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.hintchip && !hintChipAddrOff();
function hintChipList(id) {
  if (typeof campMeKeysHints === 'function') campMeKeysHints(); // where Q W E fly him the chips of W, E, Q and 0 name the keys that do it now (src/campmekeys.js; this table is made after that file's install ran)
  const word = k => (typeof uiText === 'function' ? uiText(k) : k);
  return (HINTCHIP.list[id] || []).map(c => ({ k: c[0] === 'tab' || c[0] === 'rclick' ? word('camp.dep.chip.cap.' + c[0]) : c[0], t: word('camp.dep.chip.' + c[1]) }));
}
function hintChipStep(V, C) {
  const K = HINTCHIP; if (!V || !C || !hintChipOn()) return null;
  if (V.of !== C) { V.of = C; V.shows = {}; V.cur = null; V.last = ''; V.pick = (C.clickord && C.clickord.pickAsk) | 0; }
  const H = !C.result && typeof m1deployHint === 'function' ? m1deployHint(C) : null, id = (H && H.id) || '', P = (C.clickord && C.clickord.pickAsk) | 0;
  const start = x => { if ((V.shows[x] | 0) >= K.max || !K.list[x]) return; V.shows[x] = (V.shows[x] | 0) + 1; V.cur = { id: x, at: C.t }; };
  if (id !== V.last) { V.last = id; if (id) start(id); }
  if (P !== V.pick) { if (P > V.pick) start('pick'); V.pick = P; }
  const N = V.cur; if (!N) return null;
  const age = C.t - N.at;
  if (C.result || age < 0 || age >= K.life || (N.id !== 'pick' && N.id !== id)) { V.cur = null; return null; } // (over, or its hint is gone: the key was used)
  return { id: N.id, chips: hintChipList(N.id), a: age > K.life - K.fade ? Math.max(0, (K.life - age) / K.fade) : 1 };
}
function hintChipPlace(w, h, k, strip) {
  const K = HINTCHIP, s = strip > 0 && strip < h * 0.2 ? strip : h * K.strip; // (a strip that would lift the chips out of the corner is not believed)
  return { right: Math.round(K.edge * k), bottom: Math.round(s + K.gap * k) };
}
// THE CHIPS ARE A PANEL TO THE EDGE PILLS (night walk, 18 Dec 2026: the pill of a hostile off the right edge lay on "[Shift] catch him"): while the stack is shown, its rectangle as the page's panels give theirs
// (src/camppagehud.js campPageHudPanelRects: a centre { x, y, w, h } in the page's game px; r: the canvas's rectangle on the page, k: screen px a game px), or null. The pills then slide along the border off it.
function hintChipPageRect(s, r, k) {
  const V = s && s.juice && s.juice.hintchip; if (!V || !V.shown || !V.el || typeof V.el.getBoundingClientRect !== 'function' || !r || !(k > 0)) return null;
  const q = V.el.getBoundingClientRect(); if (!q || !(q.width > 0) || !(q.height > 0)) return null;
  return { x: (q.left - r.left + q.width / 2) / k, y: (q.top - r.top + q.height / 2) / k, w: q.width / k, h: q.height / k };
}
// THE PIECE (src/campjuice.js's hook, so the scene's code is not changed): a small column in the page HUD's own root. It takes no pointer. With no page HUD, no root, a root with no style or no canvas it draws nothing.
function hintChipHide(s) { const V = s && s.juice && s.juice.hintchip; if (V && V.el && V.shown) { V.shown = false; campPageHudSet(V.el, 'display', 'none'); } }
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'hintchip', flag: 'hintchip',
  reset(s) { s.juice.hintchip = { el: null, root: null, shown: false, chips: [], st: {} }; },
  idle(s) { hintChipHide(s); },
  frame(s) {
    const C = s.camp, R = s.pageHud, V = s.juice.hintchip, doc = typeof document !== 'undefined' ? document : null, canvas = s.game && s.game.canvas; if (!V) return;
    const H = C ? hintChipStep(V.st, C) : null; // (the three seconds run whether or not it can be drawn: a chip under a list is not owed again)
    const ok = H && H.chips.length && doc && R && R.root && !(R.root.style && R.root.style.display === 'none') && canvas && typeof canvas.getBoundingClientRect === 'function' && s.mode === 'play' && !s.leaving && !(typeof campPanelOpen === 'function' && campPanelOpen(s.pn));
    if (!ok) { hintChipHide(s); return; }
    const mk = campPageHudEl, set = campPageHudSet;
    if (!V.el || V.root !== R.root) { V.el = mk(doc, 'div', 'dep-chips'); V.root = R.root; V.chips = []; R.root.appendChild(V.el); V.shown = false; }
    while (V.chips.length < H.chips.length) { const c = mk(doc, 'span', 'dep-chip', V.el); V.chips.push({ el: c, cap: mk(doc, 'span', 'ph-k', c), word: mk(doc, 'span', 'dep-word', c) }); }
    V.chips.forEach((c, i) => { const h = H.chips[i]; set(c.el, 'display', h ? '' : 'none'); if (h) { set(c.cap, 'display', h.k ? '' : 'none'); set(c.cap, 'text', h.k); set(c.word, 'text', h.t); } });
    const r = canvas.getBoundingClientRect(), k = r.width / (typeof campPageW === 'function' ? campPageW() : W); if (!(k > 0)) return;
    const f = R.first && R.first.el, fr = f && !(f.style && f.style.display === 'none') && typeof f.getBoundingClientRect === 'function' ? f.getBoundingClientRect() : null;
    const at = hintChipPlace(r.width, r.height, k, fr && fr.height > 0 ? r.top + r.height - fr.top : 0);
    set(V.el, 'display', ''); V.shown = true; set(V.el, 'fontSize', Math.round(k * 1000) / 100 + 'px'); set(V.el, 'right', at.right + 'px'); set(V.el, 'bottom', at.bottom + 'px'); set(V.el, 'opacity', String(Math.round(H.a * 20) / 20));
    if (typeof campCapWideVeil === 'function') campCapWideVeil(s, V.el, r, k); // not shown under the speaker's box while a line is up (Troy, 23 Dec 2026; src/campspeechlow.js)
  }
});
