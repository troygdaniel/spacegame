// ---------- REVIEW B8: SMALL SCREEN BUGS (Troy said yes, 26 Dec 2026) ----------
// Six small things of the flight's screen, one switch (CAMP.flags.rvbfix under the master, src/rvb.js). Picture and words only: nothing here is read by the sim.
//   1 THE HOSTILES' BOX CUT ITS NAMES ("5 Cutters, 3 Br...")    the box with a picture kept its two lines on one row each and cut them; they wrap now (src/rvb.css, under body.rvb-fix)
//   2 AN EDGE PILL DREW ITS ARROW OVER ITS NUMBER ("333▸km")   in a pill too narrow for its words the arrow's and the digit's boxes were squeezed to nothing and their ink lay over the words; they keep their
//                                                              width now and only the words are cut (src/rvb.css)
//   3 "SPARES" AND "CRUISER AUTO" FLOATED IN OPEN SPACE         the spares line (src/camphurthud.js) stood over his own bars at the foot, which the crew cards carry now, and the CRUISER AUTO tag
//                                                              (src/campcockpitcam.js) stood under the cruiser or at the screen's edge. Both stand under the crew cards now, left, one under the other
//   4 A PILL SAID "Cruiser · 30 km" WITH THE CRUISER ON SCREEN  the pill asked where her MIDDLE is; she is long, and half of her was on the screen. No pill while any of her hull is on it
//   5 THE KEY LINE SAID "turrets" FOR A FIGHTER                 the canvas's key line (camp.ui.keys, seen only with the page HUD off) says guns
//   6 FAR FROM THE FIGHT THE NUDGE WAS A KEY RECIPE              "Meridian is 180 km off, alone. Shift+Q 1: "Fly to the goal"." Where Q flies HIM to the goal (CAMP_MEKEYS) the radio line names that one
//                                                              key; and when the fighter he flies is RVBFIX.far px or more from the goal with no hostile near him, one line stands bottom centre, the
//                                                              key and its name: "Q  Fly back to the goal". It goes when he is within RVBFIX.near of it.
//   rvbFixOn()                                   the switch
//   rvbFixSync()                                 the body's class (the two stylesheet fixes)
//   rvbFixCruiserSeen(len, sx, sy, W, H, z)      PURE: is any of a hull len world px long, its middle at (sx, sy) on a W by H screen at zoom z, on the screen
//   rvbFixHurt(s, H, r, Wd)                      the spares line placed under the crew cards (true: placed; false: the old place)
//   rvbFixAuto(s)                                is the CRUISER AUTO word carried by that line now (the canvas tag is then not drawn)
//   rvbFixKeys()                                 the content key of the canvas's key line
//   rvbFixStrayKey(C)                            the content key of the left-behind radio line, and its key cap: { key, vars } or null (the old line)
//   rvbFixBack(B, C)                             PURE: the line that flies him back now: { key, label } or null
const RVBFIX = { cls: 'rvb-fix', put: null, far: 3000, near: 1500, foe: 1500, gap: 6, left: 8 }; // far, near: px from the goal at which the way-back line comes and goes (300 km and 150 km on the HUD); foe: no line while a hostile is this near him; gap, left: game px under the crew cards and from the window's left edge
const rvbFixOn = () => typeof rvbOn === 'function' && rvbOn('rvbfix');
function rvbFixSync() {
  try {
    if (typeof document === 'undefined' || !document.body || !document.body.classList) return false;
    const on = rvbFixOn(); if (RVBFIX.put === on) return on; RVBFIX.put = on;
    if (on) document.body.classList.add(RVBFIX.cls); else document.body.classList.remove(RVBFIX.cls);
    return on;
  } catch (e) { return false; }
}
function rvbFixCruiserSeen(len, sx, sy, W_, H_, z) {
  const half = (len > 0 ? len : 0) / 2 * (z > 0 ? z : 1);
  return sx > -half && sx < W_ + half && sy > -half && sy < H_ + half;
}
function rvbFixCrewEl(s) { const CT = s && s.juice && s.juice.crewtabs, el = CT && CT.view ? CT.view.el : null; return el && !(el.style && el.style.display === 'none') && el.offsetHeight > 0 ? el : null; }
function rvbFixAutoWant(s) { const C = s && s.camp; return !!C && !!C.cockpit && (typeof campCockpitOn !== 'function' || campCockpitOn()) && !!C.carrier && C.carrier.hp > 0 && s.mode === 'play' && !s.mp; }
function rvbFixHurt(s, H, r, Wd) {
  const set = typeof campPageHudSet === 'function' ? campPageHudSet : null; if (!set || !H || !H.el) return false;
  const crew = rvbFixOn() ? rvbFixCrewEl(s) : null;
  if (!crew || !r || !(r.width > 0)) { if (H.el._ph && H.el._ph.cls === 'ph-hurt rvb-att') { set(H.el, 'cls', 'ph-hurt'); set(H.el, 'left', ''); } if (H.auto) set(H.auto, 'display', 'none'); return false; }
  const k = r.width / (Wd > 0 ? Wd : 1280);
  set(H.el, 'cls', 'ph-hurt rvb-att'); set(H.el, 'left', Math.round(RVBFIX.left * k) + 'px'); set(H.el, 'top', Math.round(crew.offsetTop + crew.offsetHeight + RVBFIX.gap * k) + 'px');
  if (!H.auto && typeof campPageHudEl === 'function') H.auto = campPageHudEl(document, 'span', 'rvb-auto', H.el);
  const auto = rvbFixAutoWant(s); if (H.auto) { set(H.auto, 'display', auto ? '' : 'none'); if (auto) set(H.auto, 'text', rvbText('camp.hud.cruiserauto', null, 'CRUISER AUTO')); }
  return true;
}
function rvbFixAuto(s) { const H = s && s.pageHud ? s.pageHud.hurt : null; return rvbFixOn() && !!H && !!H.el && !!H.el._ph && H.el._ph.cls === 'ph-hurt rvb-att' && H.el._ph.display !== 'none' && !!H.auto; }
const rvbFixKeys = () => (rvbFixOn() && typeof UI_TEXT === 'object' && UI_TEXT && UI_TEXT['rvb.keys'] ? 'rvb.keys' : 'camp.ui.keys');
function rvbFixMeKey() { const M = typeof CAMP_MEKEYS === 'object' && CAMP_MEKEYS && CAMP_MEKEYS.on && CAMP_MEKEYS.keys ? CAMP_MEKEYS.keys.megoal : null; return M && M.k ? String(M.k) : ''; } // the key that flies HIM to the goal, where his own three keys are on
function rvbFixStrayKey(C) {
  const cap = rvbFixOn() && C && typeof rvbFlown === 'function' && rvbFlown(C) ? rvbFixMeKey() : ''; if (!cap) return null;
  return { key: 'rvb.stray', vars: { key: cap } };
}
const rvbFixBackNew = () => ({ on: false });
function rvbFixBack(B, C) {
  if (!B || !C || C.result || !rvbFixOn()) { if (B) B.on = false; return null; }
  const f = typeof rvbFlown === 'function' ? rvbFlown(C) : null, cap = rvbFixMeKey(), g = f && cap && typeof campNumGoal === 'function' ? campNumGoal(C) : null;
  if (!f || !(f.hp > 0) || f.docked || !g || (C.m1cine && C.m1cine.on) || (typeof campNumAboard === 'function' && campNumAboard(C))) { B.on = false; return null; }
  const at = g.unit || g, d = Math.hypot(at.x - f.x, at.y - f.y), K = RVBFIX;
  if ((C.ships || []).some(u => u.team === 'alien' && u.hp > 0 && !u.docked && Math.hypot(u.x - f.x, u.y - f.y) <= K.foe)) { B.on = false; return null; } // a fight where he is: he is not lost
  B.on = B.on ? d > K.near : d >= K.far;
  return B.on ? { key: cap, label: rvbText('rvb.back', null, 'Fly back to the goal') } : null;
}
function rvbFixBackHide(V) { if (V && V.el && typeof campPageHudSet === 'function') campPageHudSet(V.el, 'display', 'none'); if (V) V.up = false; }
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'rvbfix', flag: 'rvbfix',
  reset(s) { s.juice.rvbfix = { B: rvbFixBackNew(), el: null, root: null, up: false, at: -1e9 }; },
  idle(s) { rvbFixSync(); rvbFixBackHide(s.juice && s.juice.rvbfix); },
  frame(s) {
    rvbFixSync();
    const V = s.juice.rvbfix, C = s.camp, R = s.pageHud, canvas = s.game && s.game.canvas, now = (s.time && s.time.now) || 0; if (!V) return;
    const ok = rvbFixOn() && typeof document !== 'undefined' && s.mode === 'play' && !s.mp && !s.leaving && !!R && !!R.root && !(R.root.style && R.root.style.display === 'none') && !!canvas && typeof canvas.getBoundingClientRect === 'function' && typeof campPageHudSet === 'function';
    if (!ok) { rvbFixBackHide(V); return; }
    if (now - V.at < 100 && now >= V.at) return; V.at = now; // 10 times a second, as the page HUD
    const busy = (typeof rvbFlyShowing === 'function' && rvbFlyShowing(s)) || !!(s.juice.quiet && s.juice.quiet.start && s.juice.quiet.start.el && s.juice.quiet.start.el.style.display !== 'none'); // the flying prompts and the start line have this place first
    const L = busy ? null : rvbFixBack(V.B, C); if (!L) { rvbFixBackHide(V); return; }
    const set = campPageHudSet, mk = campPageHudEl, doc = document;
    if (!V.el || V.root !== R.root) { V.el = mk(doc, 'div', 'ph-p rvb-fly rvb-back', R.root); V.root = R.root; V.key = mk(doc, 'span', 'ph-k', V.el); V.word = mk(doc, 'b', '', V.el); }
    const r = canvas.getBoundingClientRect(), k = r.width / (typeof campPageW === 'function' ? campPageW() : 1280); if (!(k > 0)) return;
    set(V.key, 'text', L.key); set(V.word, 'text', L.label); set(V.el, 'display', ''); set(V.el, 'fontSize', Math.round(k * (typeof rvbTextK === 'function' ? rvbTextK() : 1) * 1000) / 100 + 'px'); V.up = true;
    const sh = V.el.offsetHeight || 34 * k, sw = V.el.offsetWidth || 260 * k; let top = r.height - 58 * k - sh;
    const TR = typeof campPageHudTalkRect === 'function' ? campPageHudTalkRect(s, typeof fillOx === 'function' ? fillOx() : 0, typeof fillOy === 'function' ? fillOy() : 0) : null;
    if (TR && typeof campKeyStripUnder === 'function' && campKeyStripUnder(TR, { left: r.width / 2, top }, sw, sh, k)) top = (TR.y - TR.h / 2) * k - 10 * k - sh;
    set(V.el, 'left', Math.round(r.width / 2) + 'px'); set(V.el, 'top', Math.max(0, Math.round(top)) + 'px');
  }
});
