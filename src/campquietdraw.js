// ---------- THE QUIET SCREEN, the view (Troy, 26 Dec 2026; the rules are src/campquiet.js, the look src/campquiet.css) ----------
// One piece of the feel hook (src/campjuice.js), the LAST in the page so that it runs after the page HUD (src/camppagehud.js campPageHudSync) and every other piece has painted. THE PICTURE ONLY: it reads the
// battle and writes nothing to it. What it does to another file's page element is two classes, never its style: `qt-on` (the element may fade: a transition) and `qt-hide` (it is not shown); a file that
// writes its element's class again loses them for a frame's part and gets them back here in the same frame. With the master off (CAMP.flags.quiet, ?quiet=0) every class is taken off again and nothing is made.
//   the keys        a key down is heard on the scene's keyboard: campQuietPress, by the scene's clock
//   the start line  one page element of its own in the page HUD's root (.qt-start): a key cap and the order's name, bottom centre, over the speaker's box when that stands at the foot
//   the numbers     one small element in each pilot's crew card (.crt-qn), made when the card is there
//   the fight       the classes on the panels, and Q.a (0 shown, 1 bare) for the marks drawn on the canvas, which ask campQuietMarks (src/campwingtag.js, src/camporderline.js, src/campkeyhintdraw.js,
//                   src/campclickorddraw.js); the selection panel's objects (src/campselpanel.js) are faded here
//   the goal        the class `qt-goal` on the goal panel while it shows a line of src/campquiet.js, and `qt-flash` for CAMPQUIET.goal.flashMs when the part changes
const campQuietStill = () => (typeof campMomentsStill === 'function' ? campMomentsStill() : false);
function campQuietCls(V, el, cls, on) { // a class of ours on an element of another file: put on, or taken off; the element is remembered so that the master off can clean it
  if (!el || !el.classList) return; if (on && V.els.indexOf(el) < 0) V.els.push(el);
  if (on !== el.classList.contains(cls)) { if (on) el.classList.add(cls); else el.classList.remove(cls); }
}
function campQuietShow(V, el, hide, ms) { // hide or show an element with a fade of ms
  if (!el || !el.classList) return; campQuietCls(V, el, 'qt-on', true);
  if (el._qtms !== ms && el.style && typeof el.style.setProperty === 'function') { el._qtms = ms; el.style.setProperty('--qt', ms + 'ms'); }
  campQuietCls(V, el, 'qt-hide', !!hide);
}
function campQuietClean(s) { // the master is off, or the flight is not on the screen: nothing of ours is left on the page
  const V = s && s.juice && s.juice.quiet; if (!V) return;
  V.els.forEach(el => { try { el.classList.remove('qt-on', 'qt-hide', 'qt-gone', 'qt-goal', 'qt-flash'); if (el.style && typeof el.style.removeProperty === 'function') el.style.removeProperty('--qt'); el._qtms = undefined; } catch (e) { /* gone */ } }); V.els = [];
  if (V.start && V.start.el && typeof campPageHudSet === 'function') campPageHudSet(V.start.el, 'display', 'none');
  Object.keys(V.nums || {}).forEach(id => { const n = V.nums[id]; if (n && n.el && typeof campPageHudSet === 'function') campPageHudSet(n.el, 'display', 'none'); });
  const P = s.juice.selpanel; if (P && V.selA !== 1) { [P.g, P.img, P.title, P.doing].forEach(o => { if (o && typeof o.setAlpha === 'function') o.setAlpha(1); }); V.selA = 1; }
  if (V.q) V.q.a = 0;
}
function campQuietStartPaint(s, V, R, L, r, k) { // the start line: made once, placed bottom centre (over the speaker's box when it stands there)
  const set = campPageHudSet, mk = campPageHudEl, doc = document;
  if (!L) { if (V.start && V.start.el) set(V.start.el, 'display', 'none'); return; }
  if (!V.start || V.start.root !== R.root) { const el = mk(doc, 'div', 'ph-p qt-start', R.root); V.start = { el, root: R.root, key: mk(doc, 'span', 'ph-k', el), word: mk(doc, 'b', '', el) }; }
  const S = V.start; set(S.key, 'text', L.key); set(S.word, 'text', L.label); set(S.el, 'display', ''); set(S.el, 'fontSize', Math.round(k * (typeof rvbTextK === 'function' ? rvbTextK() : 1) * 1000) / 100 + 'px'); /* (review B3: the Text size choice) */
  const sh = S.el.offsetHeight || 34 * k, sw = S.el.offsetWidth || 220 * k; let top = r.height - 58 * k - sh;
  const TR = typeof campPageHudTalkRect === 'function' ? campPageHudTalkRect(s, typeof fillOx === 'function' ? fillOx() : 0, typeof fillOy === 'function' ? fillOy() : 0) : null;
  if (TR && typeof campKeyStripUnder === 'function' && campKeyStripUnder(TR, { left: r.width / 2, top }, sw, sh, k)) top = (TR.y - TR.h / 2) * k - 10 * k - sh;
  set(S.el, 'left', Math.round(r.width / 2) + 'px'); set(S.el, 'top', Math.max(0, Math.round(top)) + 'px');
}
function campQuietNumsPaint(s, V, N) { // the pick key in the corner of each pilot's card
  const CT = s.juice.crewtabs, view = CT && CT.view, set = campPageHudSet; if (!view || !view.tiles) return;
  ['hale', 'pim', 'noor'].forEach(id => {
    const T = view.tiles[id]; if (!T || !T.el) return; let n = V.nums[id];
    if (!n || n.tile !== T.el) n = V.nums[id] = { tile: T.el, el: campPageHudEl(document, 'span', 'crt-qn', T.el) };
    set(n.el, 'display', N[id] ? '' : 'none'); if (N[id]) set(n.el, 'text', N[id]);
  });
}
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'quiet', flag: 'quiet',
  reset(s) { s.juice.quiet = { q: campQuietNew(), els: [], start: null, nums: {}, key: null, at: -1e9, goalId: '', flashAt: -1e9, selA: 1, last: 0 }; },
  idle(s) { campQuietClean(s); },
  frame(s, dt) {
    const V = s.juice.quiet, C = s.camp, R = s.pageHud; if (!V) return;
    const canvas = s.game && s.game.canvas, now = (s.time && s.time.now) || 0;
    const up = campQuietOn() && typeof document !== 'undefined' && s.mode === 'play' && !s.mp && !s.leaving && !!R && !!R.root && !(R.root.style && R.root.style.display === 'none') && !!canvas && typeof canvas.getBoundingClientRect === 'function' && typeof campPageHudSet === 'function';
    if (!up) { campQuietClean(s); return; }
    if (!V.key && s.input && s.input.keyboard && typeof s.input.keyboard.on === 'function') { // every key down: which group it shows
      V.key = e => { if (e && !e.repeat && s.juice && s.juice.quiet === V) campQuietPress(V.q, e.code, (s.time && s.time.now) || 0); };
      s.input.keyboard.on('keydown', V.key);
      if (typeof sceneGone === 'function') sceneGone(s, () => { try { s.input.keyboard.off('keydown', V.key); } catch (e) { /* gone */ } });
    }
    const Q = V.q, K = CAMPQUIET, still = campQuietStill(), bare = campQuietBare(Q, C), ms = V.last > 0 ? Math.max(0, Math.min(100, now - V.last)) : 0; V.last = now;
    Q.a = campQuietFade(Q.a, bare, ms, still); // (the marks on the canvas read it each frame: campQuietMarks)
    const P = s.juice.selpanel, sa = campQuietMarks(s); if (P && (sa !== 1 || V.selA !== 1)) { [P.g, P.img, P.title, P.doing].forEach(o => { if (o && typeof o.setAlpha === 'function') o.setAlpha(sa); }); V.selA = sa; }
    if (now - V.at < 100 && now >= V.at) return; V.at = now; // the page: 10 times a second, as the page HUD
    const r = canvas.getBoundingClientRect(), k = r.width / (typeof campPageW === 'function' ? campPageW() : 1280); if (!(k > 0)) return;
    // 1 and 4: the key lines, and everything a fight puts away
    const keys = campQuietRow('qkeys'), open = typeof campPanelOpen === 'function' && !!campPanelOpen(s.pn), lit = campQuietFootLit(C);
    const gone = g => keys && campQuietKeyA(Q, g, now) < 1 && now - (Q.keys[g] === undefined ? -1e9 : Q.keys[g]) >= K.keys.showMs, fm = K.fight.outMs, km = K.keys.fadeMs;
    const KS = s.juice.keystrip, M = R.last || {}, st = campQuietStart(Q, C), go = typeof campBeatGoHint === 'function' ? campBeatGoHint(C) : '';
    const opening = !!M.hint && !!go && M.hint.text === go, hint = !!M.hint && !opening; // (mission 1.1's opening hint, "Stay with the transport: ...", is not a prompt: the start line says it, and a fight puts it away)
    campQuietShow(V, R.qamb && R.qamb.el, !open && (bare || gone('orders')), bare ? fm : km);
    campQuietShow(V, KS && KS.el, bare || gone('foot'), bare ? fm : km);
    const away = bare || gone('foot'), FI = R.first, fit = M.first && M.first.items ? M.first.items : [];
    campQuietShow(V, FI && FI.el, bare || (!lit && away), bare ? fm : km); // (a fight puts the whole row away, a lit chip too)
    ((FI && FI.items) || []).forEach((it, i) => campQuietCls(V, it.el, 'qt-gone', lit && away && !(fit[i] && fit[i].lit))); // a teaching chip is lit: it stands alone, the chips beside it are taken out of the row
    campQuietShow(V, R.sent && R.sent.el, bare, fm); // the order sentence under the left panel ("All pilots  attack  Skiff 7")
    if (R.goal) campQuietCls(V, R.goal.hint, 'qt-gone', opening && (!!st || bare)); // the opening hint says what the start line says: one of them
    if (R.goal) { campQuietShow(V, R.goal.el, bare && !hint, fm); campQuietShow(V, R.goal.row, bare && hint, fm); campQuietShow(V, R.goal.meter, bare && hint, fm); } // (the goal's hint is a prompt, the dock's or the retreat's: it stays)
    campQuietShow(V, R.foes && R.foes.el, bare, fm); campQuietShow(V, R.stock && R.stock.el, bare, fm); campQuietShow(V, R.radio && R.radio.chat, bare, fm);
    const goal = bare && typeof campNumGoal === 'function' ? campNumGoal(C) : null, gid = goal && goal.unit ? goal.unit.id : '';
    (R.fedges || []).forEach((p, i) => { const f = (M.fedges || [])[i]; campQuietShow(V, p.el, bare && !!f && !f.hot && f.id !== gid, fm); });
    (R.pills || []).forEach((p, i) => { const pl = (M.places || [])[i]; campQuietShow(V, p, bare && !!pl && !pl.goal, fm); });
    const CT = s.juice.crewtabs, gt = CT && CT.view && CT.view.goto ? CT.view.goto.el : null; campQuietShow(V, gt, bare && !/(^|\s)one(\s|$)/.test(String(gt && gt.className || '')), fm); // "Orders go to: whole wing"; a picked pilot's name stays
    // 2: the start line
    campQuietStartPaint(s, V, R, typeof rvbFlyShowing === 'function' && rvbFlyShowing(s) ? null : st, r, k); // (review B2, src/rvbfly.js: the three flying prompts come first and stand in this place; the start line waits for them)
    // 3: the numbers
    campQuietNumsPaint(s, V, campQuietNums(C));
    // 5: the goal's line
    const gq = M.goal && M.goal.quiet ? String(M.goal.quiet) : '';
    if (R.goal) {
      campQuietCls(V, R.goal.el, 'qt-goal', !!gq);
      if (gq !== V.goalId) { if (gq && V.goalId) V.flashAt = now; V.goalId = gq; }
      campQuietCls(V, R.goal.el, 'qt-flash', !!gq && !still && now - V.flashAt < K.goal.flashMs);
    }
  }
});
