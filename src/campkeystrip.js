// ---------- THE KEY STRIP: the new keys in one small line at the foot of the screen, for the first few missions (Troy, 19 Dec 2026) ----------
// Troy: "Key strip: a small strip at the bottom showing 1 2 3, 7 8 9 0, [ ], \ and Enter, for the first few missions."
// One dim line of key caps with a word each, centred just above the bottom key row: 1 2 3 order, 8 9 0 pick who (22 Dec 2026; they were 7 8 9 0), [ ] the friendly (23 Dec 2026; on 21 and 22 Dec the backslash, which still works), Tab the enemy (20 Dec 2026), Enter with what it does now (guard or attack).
// The caps are the key table's (CAMP_KEYS, src/data_controls.js), never a letter written here: a group whose keys are not on (the number keys or the friendly keys switched off) is left out, and with
// none of them the strip is not drawn. It is up in the first CAMPKEYSTRIP.missions missions of the campaign (counted through the levels: 1.1, 1.2, 1.3) and in the lab, in play only: not under a card,
// a list or the map. It takes no click.
// The picture only (a piece of src/campjuice.js, a page element in the page HUD's own root): no sim number is read but the level and the mission, none is written.
// Switch: CAMP.flags.keystrip (ON; set here), ?keystrip=0 in the address; the mission count is CAMPKEYSTRIP.missions (?keystrip=9 shows it in the first nine).
//   campKeyStripMissions()       how many missions it is up for (the table's, or the address's number)
//   campKeyStripOn(C)            is it up for this battle
//   campKeyStripModel(C)         PURE: the groups now: [{ id, k (the caps), t (the word) }]
//   campKeyStripPlace(keyTop, k, w, h, sh)   PURE: where it stands: keyTop the bottom key row's top in game px (0: not known), k screen px a game px, w and h the canvas in screen px, sh the strip's own height in screen px: { left (its centre), top }
const CAMPKEYSTRIP = { missions: 3, gap: 8, foot: 0.075, h: 30, every: 250, clear: 6, flush: true, edge: 6 }; // the first missions it is up in; game px between it and the key row; the share of the canvas's height the key row takes when it cannot be measured; the strip's height in game px when it cannot be measured; ms between two paints
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.keystrip === undefined) CAMP.flags.keystrip = true;
function campKeyStripAddr() { try { const m = typeof location !== 'undefined' && location ? /[?&]keystrip=([^&#]*)/i.exec(String(location.search || '')) : null; return m ? m[1].toLowerCase() : ''; } catch (e) { return ''; } }
function campKeyStripMissions() { const a = campKeyStripAddr(), n = /^\d+$/.test(a) ? +a : NaN; return n > 1 ? n : CAMPKEYSTRIP.missions; } // (?keystrip=1 is plain "on": the table's count)
function campKeyStripOn(C) {
  if (!C || !C.carrier || !(typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.keystrip) || ['0', 'off', 'false', 'no'].indexOf(campKeyStripAddr()) >= 0) return false;
  if (!(typeof campRClickOn === 'function' && campRClickOn(C))) return false;
  if (C.lab) return true;
  const no = typeof campMissionNoAll === 'function' ? campMissionNoAll(C.level, C.mission | 0) : (C.mission | 0) + 1;
  return no >= 1 && no <= campKeyStripMissions();
}
function campKeyStripModel(C) {
  if (!campKeyStripOn(C) || typeof CAMP_KEYS !== 'object') return [];
  const K = CAMP_KEYS, T = (key, plain) => { const t = typeof uiText === 'function' ? uiText(key) : ''; return t && t !== key ? t : plain; }, out = [], has = id => !!(K[id] && K[id].k && K[id].codes && K[id].codes.length);
  const num = typeof campNumKeysOn === 'function' && campNumKeysOn(C), fri = typeof campFriKeysOn === 'function' && campFriKeysOn(C);
  if (num && has('numord')) out.push({ id: 'ord', k: K.numord.k, t: T('camp.ks.ord', 'order') });
  if (num && has('numpick')) out.push({ id: 'who', k: K.numpick.k, t: T('camp.ks.who', 'who') });
  if (fri && has('frinext')) { out.push({ id: 'fri', k: (has('friprev') ? K.friprev.k + ' ' : '') + K.frinext.k, t: T('camp.ks.fri', 'friendly') }); if (has('hostiles')) out.push({ id: 'foe', k: K.hostiles.k, t: T('camp.ks.foe', 'enemy') }); }
  if (out.length && has('order')) { const foe = !!(C.tgt && C.by && C.by[C.tgt] && C.by[C.tgt].hp > 0); out.push({ id: 'enter', k: K.order.k, t: foe ? T('camp.ks.attack', 'attack') : T('camp.ks.guard', 'guard') }); }
  return out;
}
function campKeyStripPlace(keyTop, k, w, h, sh) {
  const K = CAMPKEYSTRIP, tall = sh > 0 ? sh : K.h * k;
  if (K.flush) return { left: Math.round(w / 2), top: Math.max(0, Math.round(h - K.edge * k - tall)) }; // Troy 20 Dec: flush to the foot of the screen, below the lab lines, where the captions come (a caption hides it while it is up)
  const floor = keyTop > 0 ? keyTop * k : h * (1 - K.foot);
  return { left: Math.round(w / 2), top: Math.max(0, Math.round(floor - K.gap * k - tall)) };
}
// IT STEPS OUT OF THE WAY OF THE STORY (night fix 1, 19 Dec 2026; a clip showed it on the speaker's name row and beside "Space pauses" on a story scene's black bar):
//   campKeyStripStory(C, bars)             PURE: a story scene has the screen (the cinematic is on, or its black bars { k } are still in): no strip
//   campKeyStripUnder(TR, at, sw, sh, k)   PURE: the speaker's box TR { x, y, w, h } (its middle, game px) lies on the strip { left (its centre), top } of sw by sh screen px (k screen px a game px), or within CAMPKEYSTRIP.clear game px of it: no strip while it does
const campKeyStripStory = (C, bars) => !!((C && C.m1cine && C.m1cine.on) || (bars && bars.k > 0));
function campKeyStripUnder(TR, at, sw, sh, k) {
  if (!TR || !at || !(TR.w > 0) || !(TR.h > 0) || !(k > 0)) return false;
  const m = (CAMPKEYSTRIP.clear || 0) * k, w = sw > 0 ? sw : 360 * k, h = sh > 0 ? sh : CAMPKEYSTRIP.h * k;
  const tx0 = (TR.x - TR.w / 2) * k - m, tx1 = (TR.x + TR.w / 2) * k + m, ty0 = (TR.y - TR.h / 2) * k - m, ty1 = (TR.y + TR.h / 2) * k + m;
  return at.left + w / 2 > tx0 && at.left - w / 2 < tx1 && at.top + h > ty0 && at.top < ty1;
}
function campKeyStripHide(s) { const V = s && s.juice && s.juice.keystrip; if (V && V.el && V.shown) { V.shown = false; campPageHudSet(V.el, 'display', 'none'); } }
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'keystrip', flag: 'keystrip',
  reset(s) { s.juice.keystrip = { el: null, root: null, shown: false, at: -1e9, cells: [], sig: '' }; },
  idle(s) { campKeyStripHide(s); },
  frame(s) {
    const C = s.camp, R = s.pageHud, V = s.juice.keystrip; if (!V) return;
    const canvas = s.game && s.game.canvas, doc = typeof document !== 'undefined' ? document : null;
    const on = !!doc && s.mode === 'play' && !s.mp && !s.leaving && !!R && !!R.root && !(R.root.style && R.root.style.display === 'none') && !!canvas && typeof canvas.getBoundingClientRect === 'function' && !(typeof campPanelOpen === 'function' && campPanelOpen(s.pn)) && typeof campPageHudEl === 'function' && typeof campPageHudSet === 'function';
    if (!on) { campKeyStripHide(s); return; }
    if (campKeyStripStory(C, typeof m1sceneState === 'function' ? m1sceneState(s).bars : null)) { campKeyStripHide(s); return; } // a story scene has the screen (night fix 1)
    const TR = typeof campPageHudTalkRect === 'function' ? campPageHudTalkRect(s, typeof fillOx === 'function' ? fillOx() : 0, typeof fillOy === 'function' ? fillOy() : 0) : null;
    if (TR && V.shown && V.el && V.rect && campKeyStripUnder(TR, V.rect.at, V.rect.w, V.rect.h, V.rect.k)) { campKeyStripHide(s); return; } // the speaker's box has come onto it: gone at once, not at the next paint
    const now = (s.time && s.time.now) || 0; if (V.shown && now - V.at < CAMPKEYSTRIP.every && now >= V.at) return; V.at = now;
    const M = campKeyStripModel(C); if (!M.length) { campKeyStripHide(s); return; }
    const mk = campPageHudEl, set = campPageHudSet;
    if (!V.el || V.root !== R.root) { V.el = mk(doc, 'div', 'ph-p keystrip'); V.cells = []; V.root = R.root; R.root.appendChild(V.el); V.shown = false; V.sig = ''; }
    while (V.cells.length < M.length) { const c = mk(doc, 'span', 'ks-g', V.el); V.cells.push({ el: c, cap: mk(doc, 'span', 'ph-k', c), word: mk(doc, 'b', '', c) }); }
    V.cells.forEach((c, i) => { const m = M[i]; set(c.el, 'display', m ? '' : 'none'); if (m) { set(c.cap, 'text', m.k); set(c.word, 'text', m.t); } });
    const r = canvas.getBoundingClientRect(), k = r.width / (typeof campPageW === 'function' ? campPageW() : 1280); if (!(k > 0)) return;
    const at = campKeyStripPlace(s.pageKeyTop || 0, k, r.width, r.height, V.el.offsetHeight || 0);
    const sw = V.el.offsetWidth || 0, sh = V.el.offsetHeight || 0;
    if (typeof campTidyStrip === 'function') { const ox = typeof fillOx === 'function' ? fillOx() : 0, oy = typeof fillOy === 'function' ? fillOy() : 0, c = campTidyStrip(at.left, at.top, sw, sh, s.pageKeyLeft > 0 ? (s.pageKeyLeft + ox) * k : 0, s.pageKeyTop > 0 ? (s.pageKeyTop + oy) * k : 0, CAMPKEYSTRIP.edge * k); if (c < 0) { campKeyStripHide(s); return; } at.left = c; } // (clear of the bottom key row when it is wide: src/camptidy.js)
    V.rect = { at, w: sw, h: sh, k };
    if (campKeyStripUnder(TR, at, sw, sh, k)) { campKeyStripHide(s); return; } // never on the speaker's box (night fix 1)
    set(V.el, 'display', ''); V.shown = true; set(V.el, 'fontSize', Math.round(k * (typeof rvbTextK === 'function' ? rvbTextK() : 1) * 1000) / 100 + 'px'); /* (review B3: the Text size choice) */ set(V.el, 'left', at.left + 'px'); set(V.el, 'top', at.top + 'px');
  }
});
