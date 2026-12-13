// ---------- PIM GIVES THEM ROOM (card space-game-pim-gives-room-ships-differ; Troy, 12 Dec 2026: "after hale asks pim to give him room move him"). PLAY LANE ONLY, like the story it belongs to (src/m1flow.js) ----------
// Mission 1.1, the scene on the road (src/m1flow.js, 'road'): Vance says "Keep your fighters off our flank.", Pim says "Friendly.", and Hale answers "He is paid to be careful. Give him room." It was only words: Pim's
// fighter stayed where it was. Now that line is an ORDER (its `do: 'room'`): from it on, the place Pim holds in a formation is M1ROOM.gap px FURTHER OUT than his own, and he keeps the wider place for the rest of the mission
// whenever he flies in formation (the V on the cruiser under Q 1, the echelon on Hale under Q 2, the ring of Q 3, a guard's place beside a ship). FURTHER OUT means further from HALE and the transport he flies beside (m1roomWay). The gap opens over M1ROOM.ease seconds, so he eases out; he is flown
// there by the same hand that holds every wingman in his place (campStation: his speed is the place's own plus a share of the way to it), so there is no tap of thrust and no overshoot.
// It is only ever a PLACE IN A FORMATION: a pilot who has a foe fights it as before (the place is asked only when there is none), and when he forms up again it is the wider place he comes back to.
// On his errand to the miner he flies as he did (the gap is not opened beside the miner). The line's words and its recording are untouched.
// Only where the FLEET ORDERS are on (src/campfleetq.js: the lab and the lane pages, which is where the story is played): a battle without them keeps every place.
// The switch: CAMP.flags.pimroom (on), and the address ?pimroom=0. Off: every place is the old one, to the px.
//   m1roomOn()                     the switch
//   m1roomGive(C)                  the line's order: from now Pim has room (once; the story's cue C.cues.pimroom)
//   m1roomTighten(C)               the later line's order ("Tighten up."): the gap closes again, for good (once; C.cues.pimtight; switch pimtighten)
//   m1roomK(C)                     PURE: how much of the gap is open, 0 to 1 (0: not asked yet, or off)
//   m1roomSlot(C, u, P, q, how)    the place q of u beside P, moved out for Pim (the old way out, how 'side': to his own side of P's nose, the V and the echelon; 'out': straight away from P, the ring and a guard's place; turned away from Hale and the transport by m1roomWay); every other ship's is q itself
const M1ROOM = { gap: 130, ease: 2.5, pilot: 'apollo', scene: null, far: 3000, clear: 80, old: 20, ways: 36, better: 25, turn: 0.5, every: 0.25 };   // gap: px further out (a fighter is 50 px long: two and a half ship lengths), THE knob; ease: s the gap takes to open; pilot: Pim's id in CAMP.pilots (the yellow squad's one ship); the way out (m1roomWay): far: px past which Hale and the transport no longer matter; clear: px he keeps from every other hull; old: px the old way out is worth; ways: the ways tried; better: px a new way must win by; turn: rad/s the way turns at; every: s between looks
function m1roomOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.pimroom === true;
  try { if (on && typeof location === 'object' && location && /[?&]pimroom=0(?:&|$)/.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
function m1roomGive(C) { const M = C && C.m1; if (!M || M.room) return false; M.room = { t: C.t }; if (C.cues) C.cues.pimroom = C.t; return true; }
// "TIGHTEN UP" (Troy, 12 Dec 2026 evening: Pim comes back in). Later in 1.1 the escort lead asks the wing to take his left and Hale says "Left is ours. Tighten up." (src/m1flow.js, scene fight3, both the warm and the
// cold wording): that line's `do: 'tighten'` closes the gap again over the same M1ROOM.ease seconds, by the same easing as it opened, and his place is the formation's own for the rest of the mission. The words and the
// recording are untouched. Its own switch: CAMP.flags.pimtighten (on), the address ?pimtighten=0. Off: he keeps the wider place to the end, as before.
function m1roomTightOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.pimtighten === true;
  try { if (on && typeof location === 'object' && location && /[?&]pimtighten=0(?:&|$)/.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
function m1roomTighten(C) { // the line's order: from now Pim closes up again (once; the story's cue C.cues.pimtight)
  const M = C && C.m1; if (!M || !m1roomTightOn() || (M.room && M.room.back != null)) return false;
  if (!M.room) M.room = m1roomK(C) > 0 ? { t: C.t - M1ROOM.ease * 1000 } : { t: C.t, never: true }; // (a game put on past the road's scene: he had his room unasked, and closes it from the whole gap; a game in which it was never opened: there is nothing to close, and none opens later)
  M.room.back = C.t; if (C.cues) C.cues.pimtight = C.t; return true;
}
function m1roomScene(C, what) { // the scene whose line gives the order (the table's own: a mission with no such line has none); what 'tighten': the scene whose line closes the gap again
  const T = typeof m1flowT === 'function' ? m1flowT(C) : null; if (!T || !T.scenes) return '';
  if (!M1ROOM.scene || M1ROOM.scene.T !== T) { const has = d => { const sc = T.scenes.find(s => (s.lines || []).concat(s.cold || []).some(l => l.do === d)); return sc ? sc.id : ''; }; M1ROOM.scene = { T, id: has('room'), tid: has('tighten') }; }
  return what === 'tighten' ? M1ROOM.scene.tid : M1ROOM.scene.id;
}
function m1roomK(C) {
  const M = C && C.m1; if (!M || !m1roomOn()) return 0;
  const E = M1ROOM.ease * 1000, sm = x => { const s = E > 0 ? Math.max(0, Math.min(1, x / E)) : 1; return s * s * (3 - 2 * s); };
  if (M.room) {
    if (M.room.never) return 0;
    if (M.room.back != null && m1roomTightOn()) return sm(M.room.back - M.room.t) * (1 - sm(C.t - M.room.back)); // closing up again: from as far out as he was, by the same easing
    return sm(C.t - M.room.t);
  }
  const F = M.flow, id = F && F.endAt ? m1roomScene(C) : ''; // (a game put on past the scene, the quick loop's beats: the line was never spoken, and he has his room all the same)
  if (!(id && F.endAt[id] != null && F.cur !== id)) return 0;
  const tid = m1roomTightOn() ? m1roomScene(C, 'tighten') : ''; // (and put on past "Tighten up.": he is back in)
  return tid && F.endAt[tid] != null && F.cur !== tid ? 0 : 1;
}
// WHICH WAY IS "OUT" (card space-game-pim-gives-room-ships-differ; seen in the browser, 12 Dec 2026: under order 1 the transport flew abreast of the cruiser on Pim's side with Hale between them, so "further out from the
// cruiser" was TOWARD Hale and the transport: he ended nearer Hale than with the switch off). The room is room for HALE and for the ship of yours he flies beside (the transport): the wider place is the one, M1ROOM.gap px from
// his own, that is furthest from Hale's fighter and from the hull of that ship, and clear (M1ROOM.clear px) of every other ship (the cruiser, Noor, the guards). With Hale and the transport far off (over M1ROOM.far px) it is the
// old way out, as it was. The way is picked from M1ROOM.ways ways round his own place, kept until another is better by M1ROOM.better px (so it does not hop), and turned to at no more than M1ROOM.turn rad/s (so the place
// never jumps): held in the frame of what he forms on, so a steady formation gives one steady place. Formed on Hale himself (order 2, a guard of Hale) the old way out is already away from Hale, and it is kept.
//   m1roomWay(C, u, P, q, base)    the way out (rad, in the world) for Pim's place q beside P; base: the old way out (rad, in the world). It keeps what it picked in C.m1.way.
function m1roomWay(C, u, P, q, base) {
  const K = M1ROOM, h = Number.isFinite(P.rot) ? P.rot : 0, hale = typeof campFleetQHale === 'function' ? campFleetQHale(C) : null;
  if (hale && hale === P) return base; // (formed on Hale: the old way out is away from him)
  const H = hale && hale !== u && hale.hp > 0 && !hale.docked ? hale : null, near = [], clear = [];
  for (const o of C.ships) {
    if (o === u || o === H || !(o.hp > 0) || o.docked || o.team === 'alien') continue;
    if (o.team === 'earth' && o.kind !== 'fighter' && o !== C.carrier) near.push(o); else clear.push(o); // a ship of yours that is no fighter and not the cruiser: the one he escorts (the transport)
  }
  const b = base - h, score = a => {
    const x = q.x + Math.cos(a + h) * K.gap, y = q.y + Math.sin(a + h) * K.gap; let d = K.far;
    if (H) d = Math.min(d, Math.hypot(x - H.x, y - H.y));
    for (const o of near) d = Math.min(d, Math.hypot(x - o.x, y - o.y) - (o.r || 0));
    let s = d + K.old * Math.cos(a - b);
    for (const o of clear) { const c = Math.hypot(x - o.x, y - o.y) - (o.r || 0) - K.clear; if (c < 0) s += 4 * c; }
    for (const o of near) { const c = Math.hypot(x - o.x, y - o.y) - (o.r || 0) - K.clear; if (c < 0) s += 4 * c; }
    return s;
  };
  const pick = () => { let best = b, bs = -1e9; for (let i = 0; i < K.ways; i++) { const a = b + i * 2 * Math.PI / K.ways, s = score(a); if (s > bs + 1e-9) { bs = s; best = a; } } return { a: best, s: bs }; };
  const key = P.id || 'place'; let W = C.m1.way;
  if (!W || W.of !== key) { const p = pick(); W = C.m1.way = { of: key, a: p.a, to: p.a, t: C.t, at: C.t }; return W.a + h; }
  if (C.t - W.at >= K.every * 1000) { W.at = C.t; const p = pick(); if (p.s > score(W.to) + K.better) W.to = p.a; }
  const dt = Math.max(0, (C.t - W.t) / 1000); W.t = C.t;
  if (dt > 0 && W.a !== W.to) { const e = Math.atan2(Math.sin(W.to - W.a), Math.cos(W.to - W.a)), m = K.turn * dt; W.a = Math.abs(e) <= m ? W.to : W.a + Math.sign(e) * m; }
  return W.a + h;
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
  const a = m1roomWay(C, u, P, q, Math.atan2(oy, ox)); // (the old way out, turned away from Hale and the transport when they are near)
  q.x += Math.cos(a) * g; q.y += Math.sin(a) * g; return q;
}
