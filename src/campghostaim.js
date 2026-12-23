// ---------- GHOST BRACKETS: he sees which ship his guns will go for BEFORE he fires (Troy, 22 Dec 2026: "after i stop shooting.. and i point at other ships.. it would be good for me to know in advance that
// shooting will target them"; he picked option A of the mock, then: "and yes .. red corners + aim line while firing") ----------
// For the fighter HE flies only, on the one ship the game's own rule would send his next shot at:
//   NOT FIRING   thin, dim, white corners round that ship (CAMPGHOSTAIM: half as strong, 1.2 px, a little larger than the red ones, a slow gentle pulse). No line.
//   FIRING       solid red corners on it AND the red aim line from him to it (the line coming on is the sign that he is shooting). They stay CAMPGHOSTAIM.hold ms after the trigger is let go, so a burst does not flicker.
//   NOTHING his guns would go for: nothing.
// THE GHOST IS THE TRUTH. Which ship a shot is sent at is decided in ONE place, every tick, firing or not: campCockpitAim (src/campcockpitaim.js) writes C.cockpit.aim (the ship he picked if the guns can
// reach it, else the one they track, else the nearest in reach; and `steer`: is it inside the guns' arc), and the gun's own line in campCockpitStep (src/campcockpit.js) sends the shot at it when
// campCockpitShotAim(aim) says so. This file asks the SAME function (campCockpitShotUnit) and writes no rule of its own. On the page he plays the guns are turrets over CAMP.cockpit.turretArc degrees (315), so
// the ship is the marked one almost wherever his nose is; the auto target (src/campautotgt.js) moves that mark to the ship he points at while he is not firing, and the ghost goes with it.
// THE MARKS THAT WERE THERE: a ship HE marked (Tab, a click) keeps its own mark exactly as it was and gets no ghost on top (the aim line still comes on when he fires at it). A mark the GAME put on the ship
// his guns would go for (the auto target) is the ghost while he holds fire and the red corners while he fires: campTgtPaint (src/camptargetdraw.js) leaves that one mark to this file (campGhostAimHides).
// THE AIM LINE BEFORE: src/campaimline.js drew it from him to the enemy he last HIT, for 4 s after the hit, firing or not. With this switch on that piece draws nothing and the line is drawn here, to the
// ship his shots are sent at, only while he fires. With the switch off both are exactly as they were.
// A VIEW: nothing is written to the battle. Switch: CAMP.flags.ghostaim (ON; set here), ?ghostaim=0 in the address, ?juice=0 with the rest. Pure down to the piece at the end: tests/ghostaim.mjs.
//   campGhostAimOn()                 the switch
//   campGhostAimUnit(C)              the hostile his next shot would be sent at, or null (nobody flown, aboard, nothing the guns would go for)
//   campGhostAimModel(C, now, G, auto)   PURE but for G (its memory: { fireAt }): null, or { id, firing, corners: 'ghost' | 'red' | 'kept' (his own mark stands), line: is the aim line on }. auto: the id of the mark the game put on
//   campGhostAimHides(s, v)          campTgtPaint asks: is the mark on v this file's to draw
//   campGhostAimCorners(v, z, drawn, now, firing)   PURE: the four corners as rectangles [[x, y, w, h], ...] and their colour and alpha
const CAMPGHOSTAIM = { addr: 'ghostaim', flag: 'ghostaim', hold: 300, ghost: { color: 0xffffff, alpha: 0.5, line: 1.2, grow: 1.125, pulse: 1.5, rate: 5 }, red: { line: 2.4, alpha: 1 } };
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.ghostaim === undefined) CAMP.flags.ghostaim = true;
function campGhostAimAddrOff() { try { return typeof location !== 'undefined' && !!location && new RegExp('[?&]' + CAMPGHOSTAIM.addr + '=(0|off|false|no)(?:&|#|$)', 'i').test(String(location.search || '')); } catch (e) { return false; } }
const campGhostAimOn = () => typeof campJuiceOn === 'function' && campJuiceOn(CAMPGHOSTAIM.flag) && !campGhostAimAddrOff();
function campGhostAimUnit(C) {
  const S = C && C.cockpit, f = S && C.by ? C.by[S.id] : null; if (!f || !(f.hp > 0) || f.docked || C.result || typeof campCockpitShotUnit !== 'function') return null;
  if (typeof campDock0OnPad === 'function' && campDock0OnPad(C)) return null; // on the deck or the lift: his guns are not his
  return campCockpitShotUnit(C);
}
function campGhostAimModel(C, now, G, auto) {
  const I = C && C.cockpit ? C.cockpit.input : null, pull = !!(I && I.fire); if (G && pull) G.fireAt = now;
  const u = campGhostAimUnit(C); if (!u) return null;
  const firing = pull || (!!G && G.fireAt != null && now - G.fireAt <= CAMPGHOSTAIM.hold && now >= G.fireAt);
  const held = typeof campTgtNow === 'function' ? campTgtNow(C) : null, own = !!held && held.id === u.id && auto !== u.id; // HE marked it: its mark stands as it was
  return { id: u.id, firing, corners: own ? 'kept' : firing ? 'red' : 'ghost', line: firing };
}
const campGhostAimAuto = s => (s && s._autotgt && s._autotgt.mine) || ''; // the mark the game put on (src/campautotgt.js), or ''
function campGhostAimHides(s, v) {
  if (!s || !v || !campGhostAimOn() || !s.juice || !s.juice.ghostaim) return false;
  const M = s.juice.ghostaim.M; return !!M && M.id === v.id && M.corners !== 'kept';
}
function campGhostAimCorners(v, z, drawn, now, firing) { // the red ones are the size of the target's own corners (CAMPTGT); the ghost's a little larger, breathing
  const T = CAMPTGT, K = CAMPGHOSTAIM, Gh = K.ghost;
  const base = Math.max((v.r || 20) + T.pad, T.minScreen / 2 / z, drawn > 0 ? drawn / 2 + T.pad : 0), h = firing ? base : base * Gh.grow + Math.sin(now / 1000 * Gh.rate) * Gh.pulse / z;
  const a = h * T.arm, w = (firing ? K.red.line : Gh.line) / z, hw = w / 2, rects = [];
  for (let i = 0; i < 4; i++) { const sx = i === 0 || i === 3 ? -1 : 1, sy = i < 2 ? -1 : 1, x = v.x + sx * h, y = v.y + sy * h; rects.push([sx < 0 ? x : x - a, y - hw, a, w], [x - hw, sy < 0 ? y : y - a, w, a]); }
  return { rects, color: firing ? T.color : Gh.color, alpha: firing ? K.red.alpha : Gh.alpha, h };
}
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'ghostaim', flag: 'ghostaim',
  reset(s) { s.juice.ghostaim = { fireAt: null, M: null }; },
  idle(s) { if (s.juice && s.juice.ghostaim) s.juice.ghostaim.M = null; },
  frame(s, dt, me, g) {
    const C = s.camp, G = s.juice.ghostaim; if (!G) return; G.M = null;
    if (campGhostAimAddrOff() || s.mode !== 'play' || s.mp || !C || C.result || !g) return;
    const now = (C.t || 0), M = campGhostAimModel(C, now, G, campGhostAimAuto(s)); if (!M) return;
    const u = C.by[M.id], f = C.by[C.cockpit.id]; if (!u || !f || (typeof m1rocksHid === 'function' && m1rocksHid(C, u))) return;
    G.M = M;
    const zoom = s.cameras && s.cameras.main && s.cameras.main.zoom > 0 ? s.cameras.main.zoom : 1;
    if (M.corners !== 'kept' && typeof g.fillStyle === 'function' && typeof g.fillRect === 'function') { const K = campGhostAimCorners(u, zoom, typeof campTgtDrawn === 'function' ? campTgtDrawn(s, u) : 0, (s.time && s.time.now) || now, M.firing); g.fillStyle(K.color, K.alpha); K.rects.forEach(r => g.fillRect(r[0], r[1], r[2], r[3])); }
    if (M.line && typeof g.lineBetween === 'function' && typeof campClickOrdDashes === 'function' && typeof CAMPAIMLINE === 'object') { // the aim line's own look (src/campaimline.js), to the ship his shots are sent at
      const L = CAMPAIMLINE, uz = 1 / zoom, R = Math.max((typeof slookMarkLen === 'function' ? slookMarkLen(s, f) : 22) * L.k, L.min * uz);
      g.lineStyle(L.w * uz, L.color, L.a * 2);
      campClickOrdDashes(f.x, f.y, u.x, u.y, L.dot * uz, L.gap * uz, R, Math.max((u.r || 0) * 1.1, L.min * uz)).forEach(d => g.lineBetween(d[0], d[1], d[2], d[3]));
    }
  }
});
