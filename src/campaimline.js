// ---------- THE AIM LINE: a faint red dotted line from the fighter you fly to the enemy you last hit (Troy, 22 Dec 2026, after flying a mock where the nose turned by itself: "doesnt feel right ...
// instead of starting to point to it.. have a line faint red one.. simliar to the one used to identify the attack.. to the target") ----------
// Nothing steers: the line only shows which enemy your shots last landed on, the look of the attack line (src/campatkline.js) and fainter. It reads the hull bars' own record of your hits
// (src/camphitbardraw.js, s.juice.hitbar), so it follows the same rule of who counts, and it goes when that enemy dies or CAMP.aimline.hold ms pass with no new hit.
// Switch: CAMP.flags.aimline, ?aimline=0 in the address, ?juice=0 with the rest. Tested: tests/autotgt.mjs (its record of the last hit).
const CAMPAIMLINE = { color: 0xff5a5a, w: 1, a: 0.32, dot: 5, gap: 8, k: 0.95, min: 17, hold: 4000, fade: 700 };
function campAimLineAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]aimline=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
function campAimLineTarget(S, now, hold) { // PURE: the record of the last enemy hit that is still fresh and alive, or null
  if (!S || !S.bars) return null; let best = null;
  for (let i = 0; i < S.bars.length; i++) { const b = S.bars[i]; if (!b.id || b.deadAt > -1e8 || now - b.hitAt > hold) continue; if (!best || b.hitAt > best.hitAt) best = b; }
  return best;
}
campJuicePart({
  id: 'aimline', flag: 'aimline',
  frame(s, dt, me, g) {
    if (typeof campGhostAimOn === 'function' && campGhostAimOn()) return; // the ghost brackets draw the line now, only while he fires, to the ship his shots are sent at (src/campghostaim.js; ?ghostaim=0: this line as it was)
    const C = s.camp, Q = s.juice && s.juice.hitbar; if (s.mode !== 'play' || !C || C.result || !Q || !g || typeof g.lineBetween !== 'function' || typeof campClickOrdDashes !== 'function' || campAimLineAddrOff()) return;
    const K = (typeof CAMP === 'object' && CAMP.aimline) || CAMPAIMLINE, hold = +K.hold > 0 ? +K.hold : CAMPAIMLINE.hold, now = campHitBarClock(s), b = campAimLineTarget(Q.S, now, hold); if (!b) return;
    const t = C.by ? C.by[b.id] : null, u = (C.ships || []).find(x => x && x.cockpit && x.hp > 0 && !x.docked); if (!t || !(t.hp > 0) || t.gone || !u) return;
    const z = campJuiceUnit(s), left = hold - (now - b.hitAt), al = CAMPAIMLINE.a * Math.max(0, Math.min(1, left / CAMPAIMLINE.fade));
    const R = Math.max((typeof slookMarkLen === 'function' ? slookMarkLen(s, u) : 22) * CAMPAIMLINE.k, CAMPAIMLINE.min * z);
    g.lineStyle(CAMPAIMLINE.w * z, CAMPAIMLINE.color, al);
    campClickOrdDashes(u.x, u.y, t.x, t.y, CAMPAIMLINE.dot * z, CAMPAIMLINE.gap * z, R, Math.max((t.r || 0) * 1.1, CAMPAIMLINE.min * z)).forEach(d => g.lineBetween(d[0], d[1], d[2], d[3]));
  }
});
