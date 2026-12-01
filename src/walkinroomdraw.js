// ---------- The walk-in: the ready room as a PLACE, the drawing (card space-game-walkin-ready-room; the pure half is src/walkinroom.js) ----------
// Over the ready room's hall (src/camphubscene.js, the new look's dimmed hangar), between the veil (depth 79) and the canvas glass (80 to 90, hidden in the new look): your pilots stand in the hall, each on a ring
// of their squad's colour with their name under them; one looks up and says a line (the speaker's name, then the words, in a bubble over them); the mission board hangs on the left wall (the level's missions:
// flown with the score, next, later); the door to the briefing is in the right wall, with Enter under it. Enter walks you through: the door slides open (the game's own uiOpen sound) and the briefing follows.
// The rows of the room (Missions, Refit, Rank; a dock's Repair and Undock) are the hub's own and stay as they were. Nothing times out: the room stays until you choose.
// Switch: only a room the walk opened (src/walkreadyroom.js, behind the walk's own switch walkinOn(): ?walkin=0 and the N panel row); a dock's room and the room with the walk off are as they were.
//   wroomOn(sc)              is the room drawn as a place for this scene
//   wroomEnter(sc)           draw it (once, in the room's create): the pilots, the line, the board, the door
//   wroomDoor(sc, then)      the walk to the briefing: the door opens, then `then()`; true when it took the walk (false: switch off, or already going)
//   wroomChose(sc)           the door is open: tell the walk which mission and that it may go on
//   wroomTick(sc, time)      once a frame: the line fades in after a beat, the speaker's ring breathes
const WROOMD = {
  depth: 79.4,                                          // over the veil (79), under the canvas glass (80 to 90) and the page panels
  pilots: { y: 612, x: [430, 550, 745], scale: 2.1, ring: 26, name: 40 }, // where they stand (in a row before the card, facing it), how big, the ring's radius, the name's drop under them
  say: { delay: 650, fade: 380, w: 380, pad: 12, up: 64 }, // ms before the line comes (you are in, then they look up), its fade, the bubble's width, its padding, how far over the speaker's head
  board: { x: 36, y: 148, w: 240, row: 46, head: 30 },  // the mission board on the left wall
  door: { x: 1150, y: 300, w: 112, h: 200, open: 520 }, // the briefing door in the right wall: its middle, size, and ms to slide open
  veil: 0.62                                            // the hangar is dimmed less: the room is a place, not a backdrop
};
function wroomOn(sc) { // the ready room was opened BY the walk (src/walkreadyroom.js passes d.walk); a dock's room, and the room the walk is off for, are as they were
  return !!(sc && sc.d && sc.d.walk && typeof sc.d.walk === 'object') && !sc.d.dock;
}
// the walk's way out of the room: the door has opened, the mission chosen is the one the walk flies (the next one, or a replay picked on the Missions grid), and the walk goes on to the briefing
function wroomChose(sc) {
  const wk = sc && sc.d && sc.d.walk; if (!wk || typeof wk !== 'object') return false;
  wk.pick = typeof campHubLaunch === 'function' ? campHubLaunch(sc.P, sc.hub) : null; wk.chose = true; return true;
}
const wroomOf = sc => (sc && sc.wroom && typeof sc.wroom === 'object' ? sc.wroom : null); // the room's drawing, or null (a stand-in scene of a test answers any name with a function: only an object counts)
const wroomHex = c => '#' + (c >>> 0).toString(16).padStart(6, '0');
function wroomEnter(sc) {
  if (!sc || !sc.add || wroomOf(sc) || !wroomOn(sc)) return false;
  const M = wroomModel(sc.P, { last: sc.d && sc.d.last ? sc.d.last : null, n: wroomVisit() }), K = WROOMD, D = K.depth, R = sc.wroom = { M, objs: [], born: null, said: false };
  const add = o => { R.objs.push(o); return o.setDepth ? o.setDepth(D) : o; }, acc = sc.accent || '#38e1ff', accHex = parseInt(String(acc).slice(1), 16) || 0x38e1ff;
  // the pilots, in a row, facing the room (up)
  R.who = {};
  M.pilots.forEach((p, i) => {
    const x = K.pilots.x[i % K.pilots.x.length], y = K.pilots.y, col = (CAMP.wing && CAMP.wing.squadColor && CAMP.wing.squadColor[p.squad]) || 0x9fe9ff;
    const ring = add(sc.add.circle(x, y, K.pilots.ring, col, 0.12).setStrokeStyle(2, col, 0.85));
    const body = add(sc.add.image(x, y, 'in-pilot0').setScale(K.pilots.scale).setRotation(-1.5708));
    const name = add(sc.add.text(x, y + K.pilots.name, p.name, uiFont(14, wroomHex(col), { fontStyle: 'bold' })).setOrigin(0.5, 0));
    R.who[p.who] = { x, y, ring, body, name };
  });
  // the line: a bubble over the speaker, hidden until they look up
  const L = M.line, sp = L && R.who[L.who];
  if (sp) {
    const bx = Math.max(K.say.w / 2 + 16, Math.min(1280 - K.say.w / 2 - 16, sp.x)), by = sp.y - K.say.up;
    R.sayT = add(sc.add.text(bx - K.say.w / 2 + K.say.pad, by, '', uiFont(15, '#e8f6ff', { wordWrap: { width: K.say.w - 2 * K.say.pad } })).setOrigin(0, 1));
    R.sayT.setText([L.name.toUpperCase(), L.text]); R.sayT.setLineSpacing(4);
    const h = R.sayT.height + 2 * K.say.pad;
    R.sayBg = add(sc.add.rectangle(bx, by - R.sayT.height / 2, K.say.w, h, 0x04101c, 0.92).setStrokeStyle(1, accHex, 0.8));
    R.sayTail = add(sc.add.triangle(sp.x, by + K.say.pad, -7, 0, 7, 0, 0, 10, 0x04101c, 0.92));
    R.sayT.setDepth(D + 0.01);
    [R.sayT, R.sayBg, R.sayTail].forEach(o => o.setAlpha(0));
  }
  // the mission board on the left wall
  const B = K.board, rows = M.board.rows, bh = B.head + rows.length * B.row + 14;
  add(sc.add.rectangle(B.x + B.w / 2, B.y + bh / 2, B.w, bh, 0x061626, 0.94).setStrokeStyle(1, accHex, 0.7));
  add(sc.add.text(B.x + 12, B.y + 9, uiText('scr.room.board').toUpperCase(), uiFont(13, acc, { letterSpacing: 2 })));
  rows.forEach((r, i) => {
    const y = B.y + B.head + i * B.row + 6, lit = r.state === 'next', done = r.state === 'done';
    if (lit) add(sc.add.rectangle(B.x + B.w / 2, y + B.row / 2 - 4, B.w - 10, B.row - 6, 0xffd37a, 0.1).setStrokeStyle(1, 0xffd37a, 0.6));
    add(sc.add.text(B.x + 12, y, r.id + '  ' + r.title, uiFont(14, lit ? '#ffffff' : done ? '#cfefff' : '#6f8aa0')));
    add(sc.add.text(B.x + 12, y + 18, done ? uiText('scr.room.flown') + '  ' + r.score : lit ? uiText('scr.room.next') : '', uiFont(12, done ? '#ffd37a' : '#ffd37a')));
  });
  // the door in the right wall: a frame, two leaves that slide apart, a strip of light between them, the name over it and the key under it
  const Dd = K.door, top = Dd.y - Dd.h / 2;
  add(sc.add.rectangle(Dd.x, Dd.y, Dd.w + 14, Dd.h + 14, 0x02060d, 0.95).setStrokeStyle(2, accHex, 0.9));
  R.light = add(sc.add.rectangle(Dd.x, Dd.y, 4, Dd.h, 0xbfefff, 0.85));
  R.leafL = add(sc.add.rectangle(Dd.x - Dd.w / 2, Dd.y, Dd.w / 2, Dd.h, 0x12263a, 1).setOrigin(0, 0.5).setStrokeStyle(1, accHex, 0.5)); // each leaf is fixed at its own edge of the frame and narrows into it
  R.leafR = add(sc.add.rectangle(Dd.x + Dd.w / 2, Dd.y, Dd.w / 2, Dd.h, 0x12263a, 1).setOrigin(1, 0.5).setStrokeStyle(1, accHex, 0.5));
  add(sc.add.text(Dd.x, top - 14, M.door.toUpperCase(), uiFont(13, acc, { letterSpacing: 2 })).setOrigin(0.5, 1));
  add(sc.add.text(Dd.x, Dd.y + Dd.h / 2 + 16, M.hint, uiFont(13, '#ffd37a', { align: 'center', wordWrap: { width: 190 } })).setOrigin(0.5, 0));
  if (sc.events && typeof sc.events.once === 'function') sc.events.once('shutdown', () => { sc.wroom = null; });
  return true;
}
function wroomTick(sc, time) {
  const R = wroomOf(sc); if (!R) return;
  if (R.born == null) R.born = time;
  const t = time - R.born, K = WROOMD.say;
  if (R.sayT) { const a = Math.max(0, Math.min(1, (t - K.delay) / K.fade)); if (a !== R.sayA) { R.sayA = a; [R.sayT, R.sayBg, R.sayTail].forEach(o => o.setAlpha(a)); } }
  if (R.going) { // the door slides open
    if (R.openAt == null) R.openAt = time;
    const Dd = WROOMD.door, k = Math.max(0, Math.min(1, (time - R.openAt) / Dd.open)), e = k * k; // eases in, like a heavy door
    R.leafL.setScale(1 - 0.96 * e, 1); R.leafR.setScale(1 - 0.96 * e, 1); R.light.setScale(1 + (Dd.w / 4 - 1) * e, 1);
    if (k >= 1 && R.then) { const f = R.then; R.then = null; f(); }
  }
  const sp = R.M.line && R.who[R.M.line.who];
  if (sp && sp.ring) sp.ring.setScale(1 + 0.06 * Math.sin(t / 260)); // the one speaking: their ring breathes
}
function wroomDoor(sc, then) {
  const R = wroomOf(sc); if (!R || R.going) return false;
  R.going = true; R.then = typeof then === 'function' ? then : null; R.openAt = null; if (typeof sfx === 'function') sfx('uiOpen'); // wroomTick slides it by the scene's own clock, and calls then() when it is open
  return true;
}
