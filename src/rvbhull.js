// ---------- REVIEW B4: A BIGGER HULL BAR (Troy said yes, 26 Dec 2026) ----------
// His own hull was a thin bar under the ship and a brief arc: easy to miss in a fight. Now a clear bar stands near the bottom centre of the window, his SHIELD over his HULL, each with its word and its percent:
//   UP      while he is under fire (a hit on the fighter he flies in the last RVBHULL.hitMs of the battle's clock) or his hull is under RVBHULL.low of whole (60 percent)
//   DOWN    it stays RVBHULL.hold ms after the last of those (3 s), then fades over RVBHULL.fade ms (a cut under reduced motion)
//   COLOUR  the shield in the HUD's shield blue; the hull green over 60 percent, amber under it, red under 30
// It is one of the things the quiet screen keeps in a fight: an element of its own that src/campquietdraw.js never hides. A fighter with no shield shows the hull alone. The cruiser: none (her bars are the HUD's).
// PICTURE ONLY (a piece of the feel hook): the battle is read, nothing is written. Switch: CAMP.flags.rvbhull under the master (src/rvb.js). The look: src/rvb.css.
//   rvbHullNew()                       the view's memory
//   rvbHullAlpha(S, t, hull, hit)      PURE: 0 to 1, how much of the bar is there at t ms of the battle's clock, his hull's share, and whether he was hit just now
//   rvbHullBand(hull)                  PURE: 'good' | 'warn' | 'foe'
const RVBHULL = { low: 0.6, crit: 0.3, hold: 3000, fade: 600, hitMs: 250, above: 132, gap: 10 }; // above: game px from the window's foot to the bar's top (over the start line and the key rows); gap: px kept clear of the speaker's box or the target's bars
const rvbHullNew = () => ({ at: -1e9 });
function rvbHullAlpha(S, t, hull, hit) {
  if (!S) return 0; const K = RVBHULL;
  if (t < S.at) S.at = -1e9; // (the battle's clock started again)
  if (hit || hull < K.low) S.at = t;
  const d = t - S.at; return d <= K.hold ? 1 : Math.max(0, 1 - (d - K.hold) / K.fade);
}
const rvbHullBand = hull => (hull < RVBHULL.crit ? 'foe' : hull < RVBHULL.low ? 'warn' : 'good');
function rvbHullHide(V) { if (V && V.el && typeof campPageHudSet === 'function') campPageHudSet(V.el, 'display', 'none'); }
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'rvbhull', flag: 'rvbhull',
  reset(s) { s.juice.rvbhull = { S: rvbHullNew(), el: null, root: null, hitAt: -1e9, id: '' }; },
  idle(s) { rvbHullHide(s.juice && s.juice.rvbhull); },
  event(s, e, me) { const V = s.juice.rvbhull; if (V && me && e.type === 'hit' && e.id === me.id) V.hitAt = s.camp.t; },
  frame(s, dt, me) {
    const V = s.juice.rvbhull, C = s.camp, R = s.pageHud, canvas = s.game && s.game.canvas; if (!V) return;
    const up = typeof rvbOn === 'function' && rvbOn('rvbhull') && typeof document !== 'undefined' && s.mode === 'play' && !s.mp && !s.leaving && !C.result && !!me && me.kind === 'fighter' && me.hp > 0 && !!R && !!R.root && !(R.root.style && R.root.style.display === 'none') && !!canvas && typeof canvas.getBoundingClientRect === 'function' && typeof campPageHudSet === 'function';
    if (!up) { rvbHullHide(V); return; }
    if (typeof lookMarksOwns === 'function' && lookMarksOwns(s)) { rvbHullHide(V); return; } /* the cleaner marks (src/lookmarks.js): his brackets' posts are the gauges */
    if (V.id !== me.id) { V.S = rvbHullNew(); V.id = me.id; V.hitAt = -1e9; } // another fighter (a new one after a pod)
    const K = RVBHULL, hull = me.maxHp > 0 ? Math.max(0, Math.min(1, me.hp / me.maxHp)) : 1, sh = typeof campOwnBarsSh === 'function' ? campOwnBarsSh(C, me) : -1;
    const hit = C.t - V.hitAt < K.hitMs || (typeof me.hurtAt === 'number' && C.t - me.hurtAt < K.hitMs) || (typeof me.fshHitAt === 'number' && C.t - me.fshHitAt < K.hitMs);
    let a = rvbHullAlpha(V.S, C.t, hull, hit); if (typeof rvbStill === 'function' && rvbStill()) a = a > 0 ? 1 : 0;
    if (!(a > 0)) { rvbHullHide(V); return; }
    const set = campPageHudSet, mk = campPageHudEl, doc = document;
    if (!V.el || V.root !== R.root) {
      const el = mk(doc, 'div', 'ph-p rvb-hull', R.root), row = id => { const r = mk(doc, 'div', 'rvb-hrow', el), w = mk(doc, 'span', 'rvb-hw', r), m = mk(doc, 'div', 'rvb-hm', r), f = mk(doc, 'i', 'rvb-hf rvb-h' + id, m), p = mk(doc, 'b', 'rvb-hp', r); return { el: r, word: w, fill: f, pct: p }; };
      V.el = el; V.root = R.root; V.sh = row('shield'); V.hull = row('hull');
    }
    const r = canvas.getBoundingClientRect(), k = r.width / (typeof campPageW === 'function' ? campPageW() : 1280); if (!(k > 0)) return;
    const tk = typeof rvbTextK === 'function' ? rvbTextK() : 1, pc = x => Math.round(x * 100) + '%';
    set(V.el, 'display', ''); set(V.el, 'opacity', String(Math.round(a * 100) / 100)); set(V.el, 'fontSize', Math.round(k * tk * 1000) / 100 + 'px');
    set(V.sh.el, 'display', sh >= 0 ? '' : 'none');
    if (sh >= 0) { set(V.sh.word, 'text', rvbText('rvb.hull.shield', null, 'Shield')); set(V.sh.fill, 'width', Math.round(sh * 1000) / 10 + '%'); set(V.sh.pct, 'text', pc(sh)); }
    set(V.hull.word, 'text', rvbText('rvb.hull.hull', null, 'Hull')); set(V.hull.fill, 'width', Math.round(hull * 1000) / 10 + '%'); set(V.hull.pct, 'text', pc(hull)); set(V.hull.fill, 'cls', 'rvb-hf rvb-hhull rvb-' + rvbHullBand(hull));
    const h = V.el.offsetHeight || 46 * k, sox = typeof fillOx === 'function' ? fillOx() : 0, soy = typeof fillOy === 'function' ? fillOy() : 0; let top = r.height - K.above * k;
    const TR = typeof campPageHudTalkRect === 'function' ? campPageHudTalkRect(s, sox, soy) : null; if (TR && typeof campPageHudTalkAtFoot === 'function' && campPageHudTalkAtFoot(TR)) top = Math.min(top, (TR.y - TR.h / 2) * k - (K.gap + 44) * k - h); // (the start line and the flying prompts stand between the speaker's box and this bar)
    const BR = typeof campPageHudBarsRect === 'function' ? campPageHudBarsRect(s, sox, soy) : null; if (BR && Math.abs(BR.x - (typeof campPageW === 'function' ? campPageW() : 1280) / 2) < BR.w / 2 + 180) top = Math.min(top, (BR.y - BR.h / 2) * k - K.gap * k - h); // the target's bars at the foot: over them
    set(V.el, 'left', Math.round(r.width / 2) + 'px'); set(V.el, 'top', Math.max(0, Math.round(top)) + 'px');
  }
});
