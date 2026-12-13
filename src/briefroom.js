// ---------- THE ROOM AFTER THE BRIEFING: THE RULES (card space-game-roll-in-12dec-evening; Troy, 12 Dec 2026, playing Mission 1.1's briefing: "the arjun private channel.. think.. zoom out to the room.. with just hale talking to arjun .. in that room"). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Mission 1.1's briefing (src/m1brief.js) ends with two lines after the others have left: Arjun, then Hale. They were typed over the briefing map with the note "private channel". With this switch on they are NOT beats of the map:
// when the last shared line has been read the picture PULLS BACK from the map, which is the briefing room's centre screen (the same screen the opening's camera pushed into: src/openroom.js), into the room: the table, pushed-back empty chairs,
// the lamps, and only Hale and Arjun standing in it, who say the two lines to each other. Then the launch, as ever.
// NOTHING NEW IS DRAWN BY A SECOND ENGINE: the scene is a corridor scene (src/corrscene.js: its clock, its keys, its people, its talk box and the lines that wait for Enter) in a ROOM instead of on the strip (corrNew's `room`), and the room
// is the opening's own painter (openRoomDraw) seen from inside. This file is PURE (no Phaser, no canvas): the switch, which lines are the room's, the scene as data, the walk's step, and where the camera and the two people are.
// THE LINES ARE M1BRIEF'S OWN: the same words, the same keys (m1.brief.9 and m1.brief.10: their place in the script) and the same recordings (m1voices/, found by `Speaker|words` and played by m1briefBeat, plain: they are in the room).
// SWITCH  CAMP.flags.briefroom (on), ?briefroom=0: the two lines over the map with the note, exactly as before. A page that cannot draw the room (no real canvas: a test's) is as before too, so no line is ever lost.
//   briefRoomOn()                      the address, then the table's switch
//   briefRoomCan()                     the room can be drawn here (a test says so with BRIEFROOM.forced)
//   briefRoomSplit(lines)              the index of the first of the trailing lines that carry the note: the room's lines start there
//   briefRoomDue(level, i)             this mission's briefing ends in the room
//   briefRoomLines(lines, level, i)    the briefing's own lines: all of them, or all but the room's (m1briefPlan's one line)
//   briefRoomScene()                   the scene, in the corridor scenes' shape, or null
//   briefRoomSteps(ev, steps, ctx)     the walk's scenes with the room's step after the one that holds the briefing (walkNew's one line)
//   briefRoomHead(st, m) / briefRoomKeep(st)   for the speech bubble: the real head, and the wall screen it stays off
//   briefRoomView(cam)                 what the room is seen with (openRoomView, from inside)      briefRoomSpot(v, who) -> { x, y, q, a } the feet on the frame, the scale, how much they show      briefRoomWhere(st, m) -> the head, for the talk box's tail
const BRIEFROOM = {
  addr: 'briefroom',
  step: 'briefroom',                     // the walk scene's id
  id: 'm1.brief',                        // the talk's id; a line's key is this, a dot and its place in M1BRIEF.lines
  level: 1, mission: 0,                  // Mission 1.1
  note: 'private channel',               // the lines of the script that are the room's: the trailing ones with this note
  after: ['briefing', 'opening', 'oneshot'], // the walk scenes that hold the briefing: the room's step goes right after the first of these
  cam: { cc: 0.42, lift: 46, inMs: 3600, hurryMs: 700 }, // cc: where the pull-back ends, the camera's distance in front of the door's wall (openroom's units: 1 is where the opening stands before its push); lift: the picture is raised so the feet clear the talk box; inMs: the pull-back (Enter: hurryMs)
  cast: [                                // X: from the room's middle, k: how deep behind the door's wall (the table starts at 0.5: both stand in front of it, a step apart, facing each other, the wall screen between them)
    { who: 'hale', X: -168, k: 0.4, face: 'right', pose: 'stand' },
    { who: 'arjun', X: 168, k: 0.4, face: 'left', pose: 'pad' }
  ],
  show: [0.3, 0.62],                     // one of them comes up as the camera backs past: from and to, the camera's distance to them (nearer, they would be a blur across the frame)
  light: ['#ffb86a', '#ffc98a', '#f1e4d0'], // the room's lamps on them (src/openart.js person: a rim each side, the place's colour)
  chairs: [                              // the empty chairs: X, k, turn (how far it is pushed back from the table, in X) and side (-1 left of the table, 1 right)
    { X: -292, k: 0.66, side: -1 }, { X: -330, k: 0.84, side: -1 }, { X: -288, k: 1.0, side: -1 },
    { X: 300, k: 0.62, side: 1 }, { X: 286, k: 0.8, side: 1 }, { X: 338, k: 0.97, side: 1 }
  ],
  chair: { w: 46, dk: 0.045, seat: 508, top: 428 }, // a chair: its width (toward the table), half its depth, the seat's y and the back's top (the room's y: the table's top is 474, the floor 554)
  forced: null, memo: { s: null, v: null }
};
function briefRoomOn() { // the address (?briefroom=0 or =1), then the table's switch
  try {
    const s = typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '', M = BRIEFROOM.memo;
    if (M.s !== s) { const m = /[?&]briefroom=([^&#]*)/.exec(s); M.s = s; M.v = m && typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; }
    if (M.v !== null && M.v !== undefined) return M.v;
  } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag(BRIEFROOM.addr);
}
function briefRoomCan() { if (BRIEFROOM.forced !== null) return !!BRIEFROOM.forced; return typeof briefRoomDrawCan === 'function' && !!briefRoomDrawCan(); } // (src/briefroomdraw.js: the opening's pictures on a real canvas)
function briefRoomSplit(lines) { let n = Array.isArray(lines) ? lines.length : 0; while (n > 0 && lines[n - 1] && lines[n - 1].note === BRIEFROOM.note) n--; return n; }
const briefRoomStory = () => typeof m1briefOn === 'function' && m1briefOn() && typeof M1BRIEF === 'object' && typeof corrNew === 'function' && typeof OPENROOM === 'object';
function briefRoomDue(level, i) { return level === BRIEFROOM.level && i === BRIEFROOM.mission && briefRoomOn() && briefRoomStory() && briefRoomCan() && !!briefRoomScene(); }
function briefRoomLines(lines, level, i) { return briefRoomDue(level, i) ? lines.slice(0, briefRoomSplit(lines)) : lines; }
function briefRoomCam() { // the room, as corrNew takes it: the pull-back ends at the push `d` where the camera stands cc in front of the door's wall
  const K = BRIEFROOM.cam;
  return { at: 0, cx: 640, cy: OPENROOM.EYE, d: (1 - K.cc) / (1 - openRoomEnd()), lift: K.lift, inMs: K.inMs, hurryMs: K.hurryMs, where: briefRoomWhere, head: briefRoomHead, keep: briefRoomKeep };
}
function briefRoomScene() { // the two lines as a corridor scene: each said to the other one, with its own key and the script's own speaker (for the recording)
  if (typeof M1BRIEF !== 'object' || typeof OPENROOM !== 'object') return null;
  const L = M1BRIEF.lines, n0 = briefRoomSplit(L), K = BRIEFROOM, ids = K.cast.map(c => c.who); if (n0 >= L.length || n0 < 1) return null;
  const beats = L.slice(n0).map((l, j) => { const who = String(l.who).toLowerCase(); return { who, to: ids.find(x => x !== who) || null, text: l.text, key: K.id + '.' + (n0 + j), say: l.who }; });
  if (beats.some(b => ids.indexOf(b.who) < 0)) return null; // (a line of someone who is not in the room: the lines stay over the map)
  return { id: K.id, place: 'briefroom', room: briefRoomCam(), cast: K.cast.map(c => ({ who: c.who, x: c.X, face: c.face, pose: c.pose })), beats };
}
// walkNew's one line: the room's step goes right after the scene that holds the briefing. Which mission is briefed is only known when the briefing is over (the ready room and the board pick it): the step passes at once for any other
function briefRoomSteps(ev, steps, ctx) {
  try {
    if (!Array.isArray(steps) || steps.indexOf(BRIEFROOM.step) >= 0 || !briefRoomOn() || !briefRoomStory() || !briefRoomCan()) return steps;
    const id = BRIEFROOM.after.find(a => steps.indexOf(a) >= 0); if (!id) return steps; // (a retry has no briefing)
    const out = steps.slice(); out.splice(out.indexOf(id) + 1, 0, BRIEFROOM.step); return out;
  } catch (e) { return steps; } // (the walk never stops on a broken piece)
}
// the step plays: the mission briefed is Mission 1.1 and its briefing was read to its end (Esc in the briefing skips its private lines too, as it always did)
function briefRoomPlays(w) { const c = (w && w.ctx) || {}, how = w ? (w.briefHow || w.briefDone || '') : ''; return how !== 'skip' && how !== 'none' && briefRoomDue(c.level, c.mission); }
// ---- where things are ----
const briefRoomView = cam => Object.assign(openRoomView(cam, 640, 640), { inside: true }); // (the door's middle and the screen's are the frame's: the camera stands on the room's axis)
function briefRoomSpot(v, who) {
  const c = BRIEFROOM.cast.find(q => q.who === who), p = c ? openRoomProj(v, c.X, OPENROOM.FLOOR, c.k) : null; if (!p) return null;
  const S = BRIEFROOM.show, a = Math.max(0, Math.min(1, (v.cc + c.k - S[0]) / (S[1] - S[0])));
  return { x: p.x, y: p.y, q: p.q, a: a * a * (3 - 2 * a) };
}
function briefRoomWhere(st, m) { // the head on the frame now, for the talk box's tail (never far above the box, as the corridor's); null until they show
  const p = briefRoomSpot(briefRoomView(st.cam), m.who), tall = typeof OPENART === 'object' ? OPENART.TALL : 312; if (!p || p.a < 0.5) return null;
  return { x: p.x, y: Math.max(p.y - tall * 0.9 * p.q, 532) };
}
// for the speech bubble (src/talkbubble.js): the head where it really is on the frame (null until they show), and what a bubble stays off: the wall screen between the two, which has the map on it
function briefRoomHead(st, m) {
  const p = briefRoomSpot(briefRoomView(st.cam), m.who), tall = typeof OPENART === 'object' ? OPENART.TALL : 312; if (!p || p.a < 0.5 || typeof tbHead !== 'function') return null;
  return tbHead(p.x, p.y, tbTall(m.who, tall * p.q)); // (the room's view has the lift in it)
}
function briefRoomKeep(st) { try { const r = openRoomScreenRect(briefRoomView(st.cam)); return r ? [{ x: r.x - 10, y: r.y - 10, w: r.w + 20, h: r.h + 20 }] : []; } catch (e) { return []; } }
