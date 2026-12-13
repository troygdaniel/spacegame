// ---------- THE EVENING'S LAYOUT FIXES (card space-game-roll-in-12dec-evening; Troy, 12 Dec 2026: "ok roll all that into the game"). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Rough spots two browser walks listed (docs/night/critic3-12dec-afternoon.md and the walk of 12 Dec, about 17:00), each a matter of where a thing is drawn. PURE: the switch and the numbers; the scenes ask in one line each.
//   1. THE BRIEFING'S LAUNCH MARK sat on the place's name (LUNA in 1.1, CERES in 1.2): the name of a place a launch mark stands on is drawn under the mark's ring (src/walkinbriefdraw.js).
// SWITCH  CAMP.flags.tidy12 (on); the address ?tidy12=0 is every one of these as it was.
const TIDY12 = {
  addr: 'tidy12',
  brief: { near: 22, ring: 16, gap: 13 }       // a launch mark within `near` px of a place's dot stands on it; the mark's ring at its widest (13 and a pulse of 3); from the ring's edge to the middle of the name
};
function tidy12On() {
  try { const m = typeof location !== 'undefined' && location && /[?&]tidy12=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag(TIDY12.addr);
}
// 1. how far under a place's dot (radius r, px) the middle of its name is: r + 12 as ever; with a launch mark on the place, clear of the mark's ring
function tidyBriefNameDy(r, onStart) { const d = (+r || 0) + 12; return onStart && tidy12On() ? Math.max(d, TIDY12.brief.ring + TIDY12.brief.gap) : d; }
function tidyBriefOnStart(q, marks, pt) { // a launch mark of the beats so far stands on the place drawn at q (the map's own px)
  return (marks || []).some(m => { if (!m || m.kind !== 'start') return false; const p = pt(m.x, m.y); return Math.hypot(p.x - q.x, p.y - q.y) <= TIDY12.brief.near; });
}
