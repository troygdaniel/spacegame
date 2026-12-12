// ---------- PIM GIVES THEM ROOM (card space-game-pim-gives-room-ships-differ; Troy, 12 Dec 2026: "after hale asks pim to give him room move him"). PLAY LANE ONLY, like the story it belongs to (src/m1flow.js) ----------
// Mission 1.1, the scene on the road (src/m1flow.js, 'road'): Vance says "Keep your fighters off our flank.", Pim says "Friendly.", and Hale answers "He is paid to be careful. Give him room." It was only words: Pim's
// fighter stayed where it was. Now that line is an ORDER (its `do: 'room'`): from it on, the place Pim holds in a formation is M1ROOM.gap px FURTHER OUT than his own, and he keeps the wider place for the rest of the mission
// whenever he flies in formation (the V on the cruiser under Q 1, the echelon on Hale under Q 2, the ring of Q 3, a guard's place beside a ship). The gap opens over M1ROOM.ease seconds, so he eases out; he is flown
// there by the same hand that holds every wingman in his place (campStation: his speed is the place's own plus a share of the way to it), so there is no tap of thrust and no overshoot.
// It is only ever a PLACE IN A FORMATION: a pilot who has a foe fights it as before (the place is asked only when there is none), and when he forms up again it is the wider place he comes back to.
// On his errand to the miner he flies as he did (the gap is not opened beside the miner). The line's words and its recording are untouched.
// Only where the FLEET ORDERS are on (src/campfleetq.js: the lab and the lane pages, which is where the story is played): a battle without them keeps every place.
// The switch: CAMP.flags.pimroom (on), and the address ?pimroom=0. Off: every place is the old one, to the px.
//   m1roomOn()                     the switch
//   m1roomGive(C)                  the line's order: from now Pim has room (once; the story's cue C.cues.pimroom)
//   m1roomK(C)                     PURE: how much of the gap is open, 0 to 1 (0: not asked yet, or off)
//   m1roomSlot(C, u, P, q, how)    PURE: the place q of u beside P, moved out for Pim (how 'side': to his own side of P's nose, the V and the echelon; 'out': straight away from P, the ring and a guard's place); every other ship's is q itself
const M1ROOM = { gap: 130, ease: 2.5, pilot: 'apollo', scene: null };   // gap: px further out (a fighter is 50 px long: two and a half ship lengths); ease: s the gap takes to open; pilot: Pim's id in CAMP.pilots (the yellow squad's one ship)
function m1roomOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.pimroom === true;
  try { if (on && typeof location === 'object' && location && /[?&]pimroom=0(?:&|$)/.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
function m1roomGive(C) { const M = C && C.m1; if (!M || M.room) return false; M.room = { t: C.t }; if (C.cues) C.cues.pimroom = C.t; return true; }
function m1roomScene(C) { // the scene whose line gives the order (the table's own: a mission with no such line has none)
  const T = typeof m1flowT === 'function' ? m1flowT(C) : null; if (!T || !T.scenes) return '';
  if (!M1ROOM.scene || M1ROOM.scene.T !== T) { const sc = T.scenes.find(s => (s.lines || []).some(l => l.do === 'room')); M1ROOM.scene = { T, id: sc ? sc.id : '' }; }
  return M1ROOM.scene.id;
}
function m1roomK(C) {
  const M = C && C.m1; if (!M || !m1roomOn()) return 0;
  if (M.room) { const s = M1ROOM.ease > 0 ? Math.max(0, Math.min(1, (C.t - M.room.t) / (M1ROOM.ease * 1000))) : 1; return s * s * (3 - 2 * s); }
  const F = M.flow, id = F && F.endAt ? m1roomScene(C) : ''; // (a game put on past the scene, the quick loop's beats: the line was never spoken, and he has his room all the same)
  return id && F.endAt[id] != null && F.cur !== id ? 1 : 0;
}
function m1roomSlot(C, u, P, q, how) {
  if (!q || !u || !P || u.pilot !== M1ROOM.pilot || !C || !C.m1) return q;
  if (typeof campFleetQOn !== 'function' || !campFleetQOn(C)) return q; // (only where the fleet orders are on, which is every page that plays the story; the story run bare, as tests/m1timing.mjs runs it, flies as it did)
  const k = m1roomK(C); if (!(k > 0)) return q;
  const E = C.m1.pim; if (E && E.id === u.id && (E.st === 'away' || E.st === 'escort')) return q; // (his errand to the miner is flown as it was)
  const g = M1ROOM.gap * k, dx = q.x - P.x, dy = q.y - P.y, h = Number.isFinite(P.rot) ? P.rot : 0, d = Math.hypot(dx, dy);
  let ox = -Math.sin(h), oy = Math.cos(h); // P's right
  if (how === 'side') { if (-dx * Math.sin(h) + dy * Math.cos(h) < 0) { ox = -ox; oy = -oy; } } // the side of P's nose his place is on (on her line: her right)
  else if (d > 1e-6) { ox = dx / d; oy = dy / d; }
  q.x += ox * g; q.y += oy * g; return q;
}
