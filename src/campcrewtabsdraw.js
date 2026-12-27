// ---------- The crew tabs at the left edge: the view (Troy, 17 Dec 2026; the rules are src/campcrewtabs.js, the look src/campcrewtabs.css) ----------
// Page elements inside the page HUD's own root (src/camppagehud.js: over the canvas, hidden with it under a card, taken away with it), so they are drawn in its look and need no canvas text. The faces are the
// game's own portraits (CREWLOOK.portrait, src/crewlook.js, in the room's style: one small canvas each, drawn once) and the cruiser is the ships' own picture (slookPicSvg, src/shiplookpic.js): no image files.
// The root takes no pointer (the canvas has every press), so a click on a tab is found by where the tabs stand (s.crewTabsGeo, in game px from the canvas's top left corner), as the open Q list's rows are:
// the scene's pointer is asked on a press, and src/campdrag.js starts no drag and no ship click there (campCrewTabsOver). The picture only: nothing is written to the sim but the pick the click makes.
// A piece of the feel pass's hook (src/campjuice.js), so the scene's code is not changed: on with CAMP.flags.crewtabs, off with ?crewtabs=0 (and ?juice=0).
//   campCrewTabsOver(s, x, y)     is a point of the safe area (the pointer's campPX, campPY) on the tabs now
//   campCrewTabsEats(s, code)     the key is E and the mouse is on the tabs: no order is given (nothing is under the mouse to order at)
//   campCrewTabsBuild(doc)        the elements, made once: { el, tiles: { id: {...refs} }, goto: {...} }
//   campCrewTabsPaint(V, M)       writes the model into them: only what changed (campPageHudSet)
const campCrewTabsPointer = s => { // the pointer's place in game px from the canvas's top left corner, or null (it has never moved)
  const p = s && s.input && s.input.activePointer; if (!p || (!(p.moveTime > 0) && !(p.downTime > 0))) return null;
  const x = (typeof campPX === 'function' ? campPX(p) : p.x) + (typeof fillOx === 'function' ? fillOx() : 0), y = (typeof campPY === 'function' ? campPY(p) : p.y) + (typeof fillOy === 'function' ? fillOy() : 0);
  return isFinite(x) && isFinite(y) ? { x, y } : null;
};
const campCrewTabsOver = (s, x, y) => !!(s && s.crewTabsGeo && campCrewTabsHit(s.crewTabsGeo, x + (typeof fillOx === 'function' ? fillOx() : 0), y + (typeof fillOy === 'function' ? fillOy() : 0)));
function campCrewTabsEats(s, code) {
  if (!s || !s.crewTabsGeo || typeof campKeyIs !== 'function' || !campKeyIs('wingorder', code)) return false;
  const p = campCrewTabsPointer(s); return !!p && !!campCrewTabsHit(s.crewTabsGeo, p.x, p.y);
}
function campCrewTabsFace(doc, id, box) { // the game's portrait on a small canvas of its own; false where there is none (?crew=0, a page with no canvas): the initial is shown instead
  try {
    const st = typeof crewLookStyle === 'function' ? crewLookStyle() : null, p = typeof CREWLOOK === 'object' && CREWLOOK && CREWLOOK.BYID ? CREWLOOK.BYID[id] : null; if (!st || !p) return false;
    const cv = doc.createElement('canvas'); if (!cv || typeof cv.getContext !== 'function') return false;
    cv.width = CREWLOOK.W; cv.height = CREWLOOK.H; const ctx = cv.getContext('2d'); if (!ctx) return false;
    ctx.fillStyle = st.toon ? (st.id === 'toon2' ? '#f2b632' : '#2f8fe0') : '#1c2a40'; ctx.fillRect(0, 0, CREWLOOK.W, CREWLOOK.H); // (the ground the selection panel's face stands on: src/avatarboxdraw.js)
    CREWLOOK.portrait(ctx, st, p, 0, 0, 1);
    cv.className = 'crt-face'; box.appendChild(cv); return true;
  } catch (e) { return false; }
}
function campCrewTabsBuild(doc) {
  const mk = campPageHudEl, el = mk(doc, 'div', 'ph-p crt-crew'), V = { el, tiles: {}, goto: null };
  CAMPCREWTABS.order.forEach(id => {
    const t = mk(doc, 'div', 'crt-tile crt-' + id, el), T = V.tiles[id] = { el: t, edge: mk(doc, 'i', 'crt-edge', t), chip: mk(doc, 'span', 'crt-chip', t) };
    const pic = mk(doc, 'span', 'crt-pic', t);
    if (id === 'cruiser') { const b = mk(doc, 'span', 'crt-face crt-ship', pic); b.innerHTML = typeof slookPicSvg === 'function' ? slookPicSvg('carrier', 'friend') : ''; }
    else if (!campCrewTabsFace(doc, id, pic)) T.ini = mk(doc, 'span', 'crt-face crt-ini', pic);
    T.cd = mk(doc, 'span', 'crt-cd', pic); T.cdRing = mk(doc, 'span', 'crt-cdr', T.cd); T.cdN = mk(doc, 'b', '', T.cdRing); // the countdown over the face: a ring that drains and the seconds (src/campcrewtabs.js campCrewTabsCount)
    const mini = mk(doc, 'span', 'crt-mini', pic), info = mk(doc, 'span', 'crt-info', t), hd = mk(doc, 'span', 'crt-hd', info);
    T.name = mk(doc, 'span', 'crt-nm', hd); T.state = mk(doc, 'span', 'crt-stt', hd); T.sub = mk(doc, 'span', 'crt-sub', hd); // the name, the one line of what he is doing, and a second small line (the cruiser's: repairing 1)
    const row = (key, cls, fill) => { const r = mk(doc, 'span', 'crt-row' + cls, info), lab = mk(doc, 'em', '', r), bar = mk(doc, 'span', 'crt-bar', r), o = { el: r, lab, bar, fill: mk(doc, 'b', fill, bar), n: mk(doc, 'u', '', r), mi: mk(doc, 'i', '', mini) }; o.mfill = mk(doc, 'b', fill, o.mi); o.key = key; return o; };
    T.shield = row('camp.crewtabs.s', '', 'crt-fs'); T.hull = row('camp.crewtabs.h', '', 'crt-fh');
    if (id === 'cruiser') { T.ore = row('camp.cruiser.ore', ' crt-o', 'crt-fo'); T.res = mk(doc, 'i', 'crt-res', T.ore.bar); T.resl = mk(doc, 'span', 'crt-resl', info); }
  });
  const g = mk(doc, 'span', 'crt-goto', el); V.goto = { el: g, label: mk(doc, 'span', '', g), name: mk(doc, 'b', '', g) };
  const od = mk(doc, 'div', 'crt-orders', el); V.orders = { el: od, rows: [] }; // the fleet orders under the tiles while Q has them expanded (src/campcrewtabs.js campCrewTabsOrders)
  for (let i = 0; i < CAMPCREWTABS.orders; i++) { const r = mk(doc, 'span', 'crt-or', od); V.orders.rows.push({ el: r, num: mk(doc, 'b', '', r), label: mk(doc, 'span', '', r) }); }
  return V;
}
function campCrewTabsPaint(V, M) {
  const set = campPageHudSet, pc = f => Math.round(Math.max(0, Math.min(1, f)) * 1000) / 10 + '%';
  Object.keys(V.tiles).forEach(id => set(V.tiles[id].el, 'display', M.tiles.some(t => t.id === id) ? '' : 'none'));   // (a card the model leaves out, the one-fight test's wingmen while they are off, is not shown)
  M.tiles.forEach(t => {
    const T = V.tiles[t.id]; if (!T) return;
    const c = t.count || null, cdOn = !!c && c.n > 0, left = campCrewTabsDrain(V.drain || (V.drain = {}), t.id, c); // (the ring's share: the sim's where it knows the whole, else of the most this count has shown)
    set(T.el, 'cls', 'crt-tile crt-' + t.id + (t.tone ? ' ' + t.tone : '') + (t.sel ? ' sel' : '') + (t.tgt ? ' tgt' : '') + (t.wing ? ' wing' : '') + (t.out || c ? '' : ' off') + (c ? ' cd' : '') + (t.ore && t.ore.low ? ' orelow' : ''));
    if (T.cd) { set(T.cd, 'display', cdOn ? '' : 'none'); if (cdOn) { set(T.cdRing, '--v', String(Math.round(left * 100))); set(T.cdN, 'text', String(c.n)); } }
    set(T.el, '--c', t.color); set(T.edge, 'background', t.color); // one solid colour a pilot (Troy 18 Dec: 'the 2-tone color of the left bar.. dont like it.. keep it solid')
    set(T.name, 'text', t.you ? t.name + ' \u00b7 ' + t.you : t.name); set(T.state, 'text', t.line || (c && c.word ? c.word : t.state)); if (T.sub) { set(T.sub, 'text', t.sub || ''); set(T.sub, 'display', t.sub ? '' : 'none'); } set(T.chip, 'text', t.chip);
    if (T.ini) set(T.ini, 'text', String(t.name).charAt(0).toUpperCase());
    [['shield', t.shield], ['hull', t.hull], ['ore', t.ore]].forEach(q => {
      const B = T[q[0]], d = q[1]; if (!B) return;
      set(B.el, 'display', d ? '' : 'none'); set(B.mi, 'display', d ? '' : 'none'); if (!d) return;
      set(B.lab, 'text', typeof uiText === 'function' ? uiText(B.key) : ''); set(B.fill, 'width', pc(d.frac)); set(B.mfill, 'width', pc(d.frac)); set(B.n, 'text', String(d.n));
    });
    if (t.ore && T.res) { set(T.res, 'left', pc(t.ore.at)); set(T.resl, 'text', t.ore.line); }
  });
  set(V.goto.el, 'cls', 'crt-goto' + (M.goto.one ? ' one' : '')); set(V.goto.label, 'text', M.goto.label); set(V.goto.name, 'text', M.goto.name);
}
function campCrewTabsOrdersPaint(V, rows) { // rows: campCrewTabsOrders' ([]: the block is not there)
  const set = campPageHudSet, O = V.orders; if (!O) return;
  set(O.el, 'display', rows.length ? '' : 'none');
  O.rows.forEach((o, i) => { const r = rows[i]; set(o.el, 'display', r ? '' : 'none'); if (!r) return; set(o.el, 'cls', 'crt-or' + (r.ok ? '' : ' no') + (r.lit ? ' lit' : '') + (r.zero ? ' zero' : '')); set(o.num, 'text', r.num); set(o.label, 'text', r.label); });
}
function campCrewTabsHide(s) { const V = s && s.juice && s.juice.crewtabs; if (s) s.crewTabsGeo = null; if (V && V.view && V.shown) { V.shown = false; campPageHudSet(V.view.el, 'display', 'none'); } }
// "Orders go to: whole wing" stands over the tiles, outside the tabs' own rectangle, so the page's edge pills did not know it (night walk, 18 Dec 2026: the cruiser's pill stood under it and the transport's on it):
// its rectangle while the tabs are shown, as a page panel gives its own (a centre { x, y, w, h } in the page's game px; r: the canvas's rectangle on the page, k: screen px a game px), or null.
function campCrewTabsGotoRect(s, r, k) {
  const V = s && s.juice && s.juice.crewtabs, g = V && V.shown && V.view && V.view.goto ? V.view.goto.el : null; if (!g || typeof g.getBoundingClientRect !== 'function' || !r || !(k > 0) || (g.style && g.style.display === 'none')) return null;
  const q = g.getBoundingClientRect(); if (!q || !(q.width > 0) || !(q.height > 0)) return null;
  return { x: (q.left - r.left + q.width / 2) / k, y: (q.top - r.top + q.height / 2) / k, w: q.width / k, h: q.height / k };
}
campJuicePart({
  id: 'crewtabs', flag: 'crewtabs',
  reset(s) { s.juice.crewtabs = { view: null, root: null, shown: false, grown: false, at: -1e9, press: null }; s.crewTabsGeo = null; },
  idle(s) { campCrewTabsHide(s); },
  frame(s) {
    const C = s.camp, R = s.pageHud, V = s.juice.crewtabs, K = CAMPCREWTABS; if (!V) return;
    const canvas = s.game && s.game.canvas, doc = typeof document !== 'undefined' ? document : null;
    const on = !!doc && campCrewTabsOn(C) && s.mode === 'play' && !s.mp && !s.leaving && !!R && !!R.root && R.root.style.display !== 'none' && !!canvas && typeof canvas.getBoundingClientRect === 'function' && campCrewTabsStay(typeof campPanelOpen === 'function' ? campPanelOpen(s.pn) : '', !!(s.pn && s.pn.pick)); // (a list open hides them; Q's own, with the switch, expands them: src/campcrewtabs.js)
    if (!on) { campCrewTabsHide(s); return; }
    if (!V.press && s.input && typeof s.input.on === 'function') { // a press on a tab is the tab's (left button only; the drag and the ship click stand aside: src/campdrag.js campDragCanStart)
      V.press = p => {
        if (!s.crewTabsGeo || (typeof p.leftButtonDown === 'function' && !p.leftButtonDown()) || (p.event && p.event.ctrlKey)) return;
        const q = campCrewTabsPointer(s), id = q ? campCrewTabsHit(s.crewTabsGeo, q.x, q.y) : ''; if (!id) return;
        const r = campCrewTabsClick(s.camp, id); V.at = -1e9; // (painted at the next frame, not a tenth of a second later)
        if (r.used && r.say && typeof toast === 'function') toast(s, r.say, '#7af0c8');
        if (r.used && typeof campTabCamClick === 'function') campTabCamClick(s, r.pick); // the camera swings to that ship, or back to Hale (src/camptabcam.js, ?tabcam=0)
      };
      s.input.on('pointerdown', V.press);
      if (typeof sceneGone === 'function') sceneGone(s, () => { try { s.input.off('pointerdown', V.press); } catch (e) { /* gone */ } });
    }
    if (!V.view || V.root !== R.root) { V.view = campCrewTabsBuild(doc); V.root = R.root; R.root.appendChild(V.view.el); V.at = -1e9; V.shown = false; } // (the page HUD was made again: so are these)
    const r = canvas.getBoundingClientRect(), k = r.width / (typeof campPageW === 'function' ? campPageW() : W); if (!(k > 0)) return;
    const M = campCrewTabsModel(C); if (!M) { campCrewTabsHide(s); return; }
    const qopen = campCrewTabsQOpen(typeof campPanelOpen === 'function' ? campPanelOpen(s.pn) : '', !!(s.pn && s.pn.pick)); // Q has them expanded: the tiles are grown and the orders stand under them
    const p = campCrewTabsPointer(s), grown = qopen || campCrewTabsGrown(V.grown, p ? p.x : null, M.hold), set = campPageHudSet, now = (s.time && s.time.now) || 0;
    const strip = R.qamb && R.qamb.el && R.qamb.el.style.display !== 'none' && typeof R.qamb.el.getBoundingClientRect === 'function' ? R.qamb.el.getBoundingClientRect() : null, sb = strip && strip.bottom > r.top ? (strip.bottom - r.top) / k + K.gap : 0;
    const snt = R.sent && R.sent.el && R.sent.el.style.display !== 'none' && typeof R.sent.el.getBoundingClientRect === 'function' ? R.sent.el.getBoundingClientRect() : null, gq = V.view.goto && V.view.goto.el && typeof V.view.goto.el.getBoundingClientRect === 'function' ? V.view.goto.el.getBoundingClientRect() : null;
    const sn = snt && snt.height > 0 && snt.bottom > r.top ? (snt.bottom - r.top) / k + K.gap + (gq && gq.height > 0 ? gq.height / k : 24) + K.gap : 0; // Troy 20 Dec: the order sentence under the left panel (src/camppagehud.js R.sent) stood under "Orders go to:"; the tabs, and the line over them, go below it
    const cmp = campCrewTabsCompact(), G = s.crewTabsGeo = campCrewTabsGeo(grown, Math.max(campCrewTabsSize().top, sb > 0 && cmp ? sb + K.compact.pill : sb, sn), r.height / k); // (compact: right under the orders row, with room for the "Orders go to" plate between)
    if (grown !== V.grown || !V.shown || qopen !== V.qopen) { V.grown = grown; V.qopen = qopen; V.at = -1e9; }
    if (now - V.at < CAMP_PAGEHUD.every && now >= V.at) return; // 10 a second at most, as the page HUD
    V.at = now; V.shown = true;
    const el = V.view.el; set(el, 'display', '');
    set(el, 'cls', 'ph-p crt-crew' + (grown ? ' crt-open' : '') + (qopen ? ' crt-q' : '') + (cmp ? ' crt-compact' : '')); set(el, 'fontSize', Math.round(k * (typeof rvbTextK === 'function' ? rvbTextK() : 1) * 1000) / 100 + 'px'); /* (review B3: the Text size choice) */ set(el, 'top', Math.round(G.y * k) + 'px'); // (1em of the tabs is 10 game px)
    K.order.forEach(id => set(V.view.tiles[id].el, 'height', G.tile / 10 + 'em'));
    campCrewTabsPaint(V.view, M);
    campCrewTabsOrdersPaint(V.view, qopen && typeof campPageHudListModel === 'function' ? campCrewTabsOrders(campPageHudListModel(s.pn, C, now)) : []);
  }
});
