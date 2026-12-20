// ---------- MISSION 1: A TORPEDO BOAT FLASHES AND SOUNDS BEFORE IT FIRES (Troy, 19 Dec 2026, night change 18). PRIVATE: PLAY LANE ONLY, like the nest (src/m1deploy.js) ----------
// Before: a boat of the nest lobbed its torpedo with no sign (the boats that run in at the transport arm for 1.2 s with a glow at the tube; the nest's did not arm at all), so a torpedo simply appeared.
// Now every launch of a nest boat is told M1WARN.ms before it comes: the boat ARMS (u.arming, the game's own word for it: the glow at its tube, the growl, the ring on the map), it holds still while it does
// (a boat's own rule, and src/m1boats.js keeps it), and the picture adds a quick white-pink flash over its hull and two short pips. So there is something to answer: kill it while it flashes and it fires
// nothing, or be on the torpedo's line the moment it leaves. A boat that is dodging does not arm; it arms when it has stopped, and its torpedo never leaves without the warning.
// The rule is pure (m1warnStep, each tick from m1deployStep): it starts the warning when a boat's next torpedo is due within `ms`, sets that torpedo to leave exactly `ms` later, and sends the game's own
// event { type: 'torpedo', stage: 'arming', warn: true }. No torpedo is added and none is taken away: the first of each boat leaves up to `ms` later than before, the rest at the same beat.
// The picture is a piece of the feel hook (src/campjuice.js), so the scene's code is not changed; it flashes any boat that arms in this battle.
// Only in the battle the game's page makes (a pace mode: C.fightOn). Switch: CAMP.flags.m1warn (ON; set here), ?m1warn=0 in the address; ?juice=0 takes the flash and the pips with the other feel pieces.
//   m1warnOn(C)         is it on for this battle        m1warnStep(C, D)   the rule        m1warnFlash(C, u, now)   PURE: how bright the flash is on boat u at the clock `now` (0 to 1)
const M1WARN = { ms: 900, beat: 150, color: 0xffd0e0, r: [10, 26], pip: { f: 1320, gap: 0.11, dur: 0.05, vol: 0.05, n: 2 } };   // ms of warning before the torpedo; ms of one flash; its colour; its radius beyond the hull, from and to (screen px); the pips
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.m1warn === undefined) CAMP.flags.m1warn = true;
function m1warnAddrOff() { try { return typeof location === 'object' && !!location && /[?&]m1warn=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const m1warnOn = C => !!C && !!C.fightOn && typeof CAMP === 'object' && !!CAMP.flags && CAMP.flags.m1warn === true && !m1warnAddrOff() && typeof m1deployOn === 'function' && m1deployOn(C);
function m1warnStep(C, D) {
  if (!m1warnOn(C) || !D || !D.lurk) return;
  const f = C.by['freighter-t1'], K = M1WARN;
  D.lurk.forEach(id => { const u = C.by[id], h = u && u.hp > 0 ? u.m1hold : null; if (!h || h.kind !== 'lurk') { if (u && u.m1warnAt != null) { u.m1warnAt = null; u.arming = 0; } return; }
    if (u.m1warnAt != null) { if (C.t > u.arming + 250) { u.m1warnAt = null; u.arming = 0; } return; }   // (the torpedo has left: the warning is over)
    if (!f || !(f.hp > 0) || C.m1.hail !== 'wait') return;
    if (u.m1dodge && C.t - (u.m1dodgeAt || 0) < 100) { if (h.next < C.t + K.ms) h.next = C.t + K.ms; return; }   // (it is being driven about, src/m1boats.js: no torpedo leaves without its warning, and the warning starts when it has stopped)
    if (h.next - C.t > K.ms) return;
    u.m1warnAt = C.t; h.next = C.t + K.ms; u.arming = h.next; D.warns = (D.warns | 0) + 1;
    C.events.push({ type: 'torpedo', stage: 'arming', id: u.id, from: u.id, target: f.id, x: u.x, y: u.y, warn: true });
  });
}
function m1warnFlash(C, u, now) {
  if (!u || !u.boat || !(u.hp > 0) || !(u.arming > C.t)) return 0;
  const K = M1WARN, ph = (now % K.beat) / K.beat; return ph < 0.5 ? 1 : 0.25;
}
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'm1warn', flag: 'm1warn',
  event(s, e) {
    if (!e || e.type !== 'torpedo' || e.stage !== 'arming' || !s.camp || !m1warnOn(s.camp)) return; const P = M1WARN.pip;
    if (typeof campJuiceSound === 'function' && typeof tone === 'function') campJuiceSound(t => { for (let i = 0; i < P.n; i++) tone(t + i * P.gap, 'square', P.f, P.f, P.dur, P.vol); });
  },
  frame(s) {
    const C = s.camp; if (!C || !C.ships || !m1warnOn(C) || s.mode !== 'play') return; const g = campJuiceG(s); if (!g) return;
    const K = M1WARN, un = campJuiceUnit(s), still = campJuiceStill();
    C.ships.forEach(u => { const a = m1warnFlash(C, u, still ? 0 : C.t); if (!(a > 0)) return;
      g.fillStyle(K.color, 0.55 * a).fillCircle(u.x, u.y, (u.r || 8) + K.r[0] * un); g.lineStyle(2 * un, K.color, 0.9 * a).strokeCircle(u.x, u.y, (u.r || 8) + K.r[1] * un); });
  }
});
