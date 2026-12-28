// ---------- THE READY ROOM AFTER A MISSION, IN THE OPENING'S LOOK (card space-game-ready-room-new-look; Troy, 12 Dec 2026, with a picture of the room after 1.1: "change this view to fit the new look"). PLAY LANE ONLY, NOT FOR MAIN. ----------
// The room the walk opens (src/walkreadyroom.js, drawn by src/walkinroomdraw.js) was a cold flat room of its own: its own lockers, its own door, its own slanted mission board, and a page card floating over its ceiling with a
// second list (the next mission, Missions, Refit, Rank). The opening (src/openart.js, src/openstage.js, src/openroom.js) has since painted the SHIP: the teal ready room with its lamps and polished floor, Hale, Noor and Pim as
// people, the BRIEFING door with the warm briefing room behind it, and that room's centre screen, which is the mission board. With this file the room after a mission IS that picture:
//   THE ROOM   the opening's own painter (OPENSTAGE.drawRoom), with the camera where the opening leaves it: in front of the briefing door (OPENART.INT.camO). Same wall, same lamps, same floor, same door, same room behind it.
//   THE CREW   the opening's own pictures of the three (OPENART.person), standing left of the door; each has a small name plate in the opening's plate style (the one over Hale there), in their own colour.
//   THE BOARD  ONE screen on the wall right of the door, in the frame of the briefing room's centre screen (the same teal bezel, dark glass, cyan heading, tiles): the level's missions as the opening board's tiles (flown and its score,
//              next), and under them what the page card said: the next mission, Enter BRIEFING, 1 Missions, 2 Refit, 3 Rank. The card is the SAME page card (src/scrhub.js: every word, every state, every click as it was), laid on
//              the glass by src/readyroomlook.css instead of floating over the ceiling. So there is one mission list, and it is in the room.
//   THE TALK   the line a pilot says is in the opening's talk band at the foot (src/opentalk.js's box: the portrait, the name in their colour, their role, the words), not a red box in the middle of the floor.
//   THE DOOR   Enter, L or Space: the camera goes THROUGH the briefing door toward the centre screen (the opening's own push, short), then the walk's briefing follows, as before.
// Drawing and layout only: no key, no word, no rule and no number of the game is read differently; the room's model is src/walkinroom.js's, the card's is src/scrhub.js's. A page with no real canvas (a test's), or with the
// opening's pictures missing, draws the room as it was.
// SWITCH  CAMP.flags.readyroom (on), ?readyroom=0 puts the old room back. It only matters in a room the walk opened (walkinOn()).
//   readyRoomOn()            the address, then the table's switch
//   rrlLayout(M)             PURE: where everything is on the 1280 by 720 frame for a room's model (tests/readyroomlook.mjs)
//   rrlPush(k)               PURE: the camera at the share k of the walk through the door
//   rrlBubble(L, line, col)  PURE: the line's speech bubble as data (src/talkbubble.js; CAMP.flags.talkbubble)
//   rrlEnter(sc)             draw it for a room the walk opened (called first thing by wroomEnter): true when it did, false when the old room must
//   rrlTick(sc, R, time)     once a frame (called by wroomTick for a room this file drew)
const RRLOOK = {
  addr: 'readyroom',
  key: 'rrlstage',                                  // the canvas texture (its own: the title's is the opening's)
  depth: 79.4,                                      // where the old room was drawn (over the veil, under the page panels)
  lift: 46,                                         // the picture is lifted this much so the feet clear the talk band (the opening's `room` beat does the same: OPENSTAGE.BEATS.room.oy)
  crew: { pim: 92, noor: 232, hale: 414 },          // where each stands: the feet's x on the frame (Pim and Noor are where the opening leaves them; Hale has come to the door)
  spare: [330, 20, 500],                            // ... and anyone else the cast gains
  glass: { dx: 12, y: 186, h: 304, b: 9, pad: 14 }, // the wall screen: its gap to the bay's frames, its top and height ON THE WALL (before the lift), its bezel, its inner margin
  head: { y: 22, rule: 31 },                        // the heading's line and its short rule, from the glass's top
  place: { y: 44 },                                 // the line that says where you are (the card's bar), from the glass's top
  tiles: { y: 60, h: 56, gap: 8 },                  // the level's missions
  card: { y: 128 },                                 // the page card starts here, under a rule
  plate: { up: 38, h: 20 },                         // a name plate: how far over the head, how tall
  band: { w: 920, h: 112, foot: 96 },               // the talk band when the opening's own (otGeo) is not there
  say: { delay: 650, fade: 380 },                   // ms before the line comes, and its fade (the old room's own numbers)
  hint: { y: 700 },                                 // the walk's key, under the band
  door: { ms: 900, d: 0.7, z: 1.5 },                // the walk through the door: its ms, how far the opening's push goes (0 to 1), and with no room behind the door (?openroom=0) how near the camera comes
  ground: '#010408', edge: 18,                      // the dark ground under and round the picture, and how far the picture's top and bottom fade into it
  dim: 0.8                                          // how dark the room is behind an open page (Missions, Refit, Rank)
};
function readyRoomOn() { // the address (?readyroom=0 or =1), then the table's switch
  try { const m = typeof location !== 'undefined' && location && /[?&]readyroom=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) {}
  return typeof campFlag === 'function' && !!campFlag(RRLOOK.addr);
}
function rrlCan() { // the opening's pictures are drawn on a real canvas: a page with none (a test's), or without the opening's files, has the old room
  if (typeof document === 'undefined' || typeof OPENSTAGE !== 'object' || typeof OPENART !== 'object' || typeof CREWBODY !== 'object' || typeof CREWLOOK !== 'object' || typeof OPENSTAGE.drawRoom !== 'function') return false;
  try { const c = document.createElement('canvas'), x = c && c.getContext && c.getContext('2d'); c.width = 7; const m = x && typeof x.measureText === 'function' ? x.measureText('a') : null; return !!(x && c.width === 7 && m && typeof m.width === 'number' && typeof x.createRadialGradient === 'function' && typeof x.drawImage === 'function' && typeof x.setTransform === 'function'); /* (a stand-in page answers any name with a function: a real canvas keeps a number and measures a letter) */ } catch (e) { return false; }
}
const rrlEase = p => { p = Math.max(0, Math.min(1, +p || 0)); return p * p * (3 - 2 * p); };
const rrlWallX = wx => wx - OPENART.FW * OPENART.INT.camO; // a thing of the far wall, on the frame, with the camera in front of the briefing door
function rrlCam() { return { x: OPENART.INT.camO, z: 1, cx: 640, cy: 360, oy: RRLOOK.lift, d: 0 }; }
function rrlPush(k) { // the walk through the door: the picture comes down to the opening's height and the camera goes in (the opening's own push, d), or with no room behind the door it nears the door's light
  const K = RRLOOK, c = rrlCam(), e = rrlEase(k), e2 = rrlEase(Math.min(1, 2 * Math.max(0, +k || 0))), room = typeof OPENSTAGE === 'object' && typeof OPENSTAGE.roomOn === 'function' && OPENSTAGE.roomOn();
  c.oy = K.lift * (1 - e2); c.cy = 360 + ((typeof OPENROOM === 'object' ? OPENROOM.EYE : 400) - 360) * e2;
  if (room) c.d = K.door.d * e; else c.z = 1 + (K.door.z - 1) * e;
  return c;
}
function rrlLayout(M) {
  const K = RRLOOK, A = OPENART, I = A.INT, G = K.glass, d = I.door;
  const door = { x0: rrlWallX(d.x), x1: rrlWallX(d.x + d.w) };
  const ribs = I.ribs.map(rrlWallX).filter(x => x >= door.x1 - 2).sort((a, b) => a - b), rw = I.ring.w; // the frames right of the door: the board hangs in the bay between the first two
  const bx0 = ribs[0] + rw + G.dx, bx1 = ribs[1] - G.dx, glass = { x: bx0, y: G.y, w: bx1 - bx0, h: G.h };
  const rows = (M && M.board && M.board.rows) || [], n = Math.max(1, rows.length), T = K.tiles, tw = (glass.w - 2 * G.pad - (n - 1) * T.gap) / n;
  const tiles = rows.map((r, i) => ({ x: glass.x + G.pad + i * (tw + T.gap), y: glass.y + T.y, w: tw, h: T.h, id: r.id, title: r.title, state: r.state, score: r.score | 0 }));
  let sp = 0; const crew = ((M && M.pilots) || []).map(p => { const look = I.crew.find(q => q.id === p.who) || null, x = K.crew[p.who] != null ? K.crew[p.who] : K.spare[sp++ % K.spare.length]; return { who: p.who, name: p.name, squad: p.squad, x, look, head: A.FEET - A.TALL }; });
  const card = { x: glass.x + G.pad, y: glass.y + K.card.y - K.lift, w: glass.w - 2 * G.pad, h: glass.h - K.card.y - 8 }; // on the frame (lifted): where the page card lies
  return { cam: rrlCam(), door, glass, screen: { x: glass.x, y: glass.y - K.lift, w: glass.w, h: glass.h }, tiles, crew, card, place: { x: glass.x + G.pad, y: glass.y + K.place.y - K.lift }, feet: A.FEET - K.lift };
}
// ---- the painter (a real canvas) ----
function rrlCrewLayer(L, S, lit, alt) { // the three on a layer of their own, as the opening's (OPENART.putCrew), where this room has them; lit: the one who speaks in a bubble (the others a little darker), or nobody; alt: { who: a picture of them } in place of the opening's (one who has turned)
  const A = OPENART, I = A.INT, ox = I.camR - 140, ppl = [];
  L.crew.forEach(c => { if (!c.look) return; let P = (alt && alt[c.who]) || (S.L.people || []).find(q => q.who && q.who.id === c.who); if (!P) return; ppl.push({ c: P.c, b: P.b, K: P.K, who: Object.assign({}, P.who, { x: I.camO + c.x }) }); });
  const cv = A.mk(1560 * S.K, 720 * S.K), x = cv.getContext('2d'); x.scale(S.K, S.K);
  if (!lit || typeof tbSpeakerLit !== 'function') A.putCrew(x, ppl, ox);
  else ppl.forEach(p => { const k = tbSpeakerLit(p.who.id, lit); x.filter = k < 1 ? 'brightness(' + k + ')' : 'none'; A.putCrew(x, [p], ox); x.filter = 'none'; });
  return cv;
}
// one of them turns to face AWAY from another (the story fixes' beat after 1.2, src/storyfix.js: Noor turns from Pim): their picture is painted again mirrored when it faces that one now, and the layer is made again. True when they turned
function rrlTurn(R, who, from) {
  try {
    const X = R && R.rrl, S = OPENSTAGE, L = X && X.L, me = L && L.crew.find(p => p.who === who), him = L && L.crew.find(p => p.who === from), P = (S.L.people || []).find(q => q.who && q.who.id === who); if (!me || !him || !P || !me.look) return false;
    const faces = d => (P.who.flip ? -1 : 1) * d > 0, away = me.x > him.x ? 1 : -1; // (the figure faces +x unmirrored: CREWBODY draws a flip as a mirror about the feet)
    if (faces(away)) return false; // (already facing away)
    X.alt = Object.assign({}, X.alt, { [who]: OPENART.person(Object.assign({}, P.who, { flip: !P.who.flip }), P.K) });
    X.crew = rrlCrewLayer(L, S, X.lit || null, X.alt); return true;
  } catch (e) { return false; }
}
function rrlText(c, s, x, y, font, col, w) { c.font = font; c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'middle'; if (w) c.fillText(s, x, y, w); else c.fillText(s, x, y); }
function rrlBoardPaint(c, L, t) { // the wall screen, in the frame of the briefing room's centre screen (src/openroom.js): the bezel, its top edge's light, the lit tab under it, the dark glass; then the heading and the level's tiles as the board's own (src/briefscreendraw.js)
  const A = OPENART, K = RRLOOK, g = L.glass, b = K.glass.b, pad = K.glass.pad, mono = 'ui-monospace,Menlo,monospace', word = k => (typeof uiText === 'function' ? uiText(k) : k);
  A.glow(c, g.x + g.w / 2, g.y + g.h / 2, g.w * 0.8, g.h * 0.75, '#2ad6c8', 0.2);
  A.rr(c, g.x - b, g.y - b, g.w + 2 * b, g.h + 2 * b, 6); c.fillStyle = '#0d2a33'; c.fill(); c.fillStyle = 'rgba(170,250,244,0.4)'; c.fillRect(g.x - b + 5, g.y - b, g.w + 2 * b - 10, 1.2);
  c.fillStyle = '#35d8cc'; c.fillRect(g.x + g.w / 2 - 18, g.y + g.h + b * 0.42, 36, 1.6);
  c.fillStyle = '#040a12'; c.fillRect(g.x, g.y, g.w, g.h); c.fillStyle = '#07131f'; c.fillRect(g.x, g.y + K.place.y + 9, g.w, g.h - K.place.y - 9);
  c.fillStyle = 'rgba(42,88,115,0.9)'; c.fillRect(g.x, g.y + K.place.y + 9, g.w, 1); c.fillRect(g.x + pad, g.y + K.card.y - 6, g.w - 2 * pad, 1);
  rrlText(c, word('scr.room.board').toUpperCase(), g.x + pad, g.y + K.head.y, '700 12px ' + mono, '#7fe9ff'); c.fillStyle = 'rgba(127,233,255,0.5)'; c.fillRect(g.x + pad, g.y + K.head.rule, 44, 1.4);
  L.tiles.forEach(q => {
    const live = q.state === 'done' || q.state === 'passed' || q.state === 'next', next = q.state === 'next';
    c.fillStyle = live ? (q.state === 'done' ? '#0b2236' : '#081a2b') : '#07131f'; c.fillRect(q.x, q.y, q.w, q.h); c.strokeStyle = live ? 'rgba(77,122,150,0.7)' : 'rgba(28,59,82,0.7)'; c.lineWidth = 1; c.strokeRect(q.x, q.y, q.w, q.h);
    rrlText(c, q.id, q.x + 7, q.y + 12, '700 11px ' + mono, next ? '#ffd37a' : live ? '#7fe9ff' : '#4d6a86');
    rrlText(c, q.title, q.x + 7, q.y + 28, '11px ' + mono, q.state === 'end' ? '#ffd37a' : live ? '#e8f6ff' : '#6f8aa0', q.w - 12);   // ('end': the story fixes' tile at the story's end, src/storyfix.js)
    const sub = q.state === 'done' ? word('scr.room.flown') + '  ' + q.score : next ? word('scr.room.next') : ''; if (sub) rrlText(c, sub, q.x + 7, q.y + q.h - 11, '10px ' + mono, '#ffd37a', q.w - 12);
  });
  const sh = c.createLinearGradient(g.x, g.y, g.x + g.w * 0.7, g.y + g.h); sh.addColorStop(0, 'rgba(160,255,250,0.05)'); sh.addColorStop(0.5, 'rgba(160,255,250,0)'); c.fillStyle = sh; c.fillRect(g.x, g.y, g.w, g.h); // a sheen on the glass
}
function rrlPlatesPaint(c, L, R, a) { // a name plate over each of them, in the opening's plate style (OPENSTAGE.drawTag): dark, a thin edge in their colour, a small mark under it
  const A = OPENART, K = RRLOOK, mono = '700 11px ui-monospace,Menlo,monospace';
  L.crew.forEach(p => { if (!p.look) return;
    const name = String(p.name || '').toUpperCase(), col = R.col[p.who] || '#9fe9ff', py = p.head - K.plate.up; c.font = mono; const w = c.measureText(name).width + 1.5 * name.length + 22, h = K.plate.h;
    c.save(); c.globalAlpha = a; A.rr(c, p.x - w / 2, py - h / 2, w, h, 4); c.fillStyle = 'rgba(3,10,16,0.88)'; c.fill(); c.strokeStyle = col; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = col; c.beginPath(); c.moveTo(p.x - 5, py + h / 2); c.lineTo(p.x + 5, py + h / 2); c.lineTo(p.x, py + h / 2 + 6); c.fill();
    A.text(c, name, p.x, py + 0.5, mono, '#eef6f4', 1.5); c.restore(); });
}
function rrlPaint(sc, R, time) { // the opening's painter with this room's camera and crew, then what hangs on its wall
  const S = OPENSTAGE, X = R.rrl, st = X.st, keepSt = S.st, keepCrew = S.L.crew, pg = typeof wpgPaint === 'function' ? X.pg || 0 : 0; let Z = 1, deep = false; // pg: how far the camera is into the wall screen for an open page (src/wallpages.js; 0 with ?wallpages=0)
  if (pg >= 1) { S.tf(X.ctx, 1, 0, 0); wpgPaint(X.ctx, R, 1); rrlEdges(X.ctx); X.tex.refresh(); return; } // a page is the whole glass: the room behind it is not drawn
  S.st = st; S.L.crew = X.crew;
  try { S.drawRoom(X.ctx); const RV = S.roomOn() ? S.roomView(st.cam.x) : null; deep = !!RV && openRoomDeep(RV); Z = RV && st.cam.d > 0 ? 1 / Math.max(RV.cc, OPENROOM.near) : st.cam.z; } finally { S.st = keepSt; S.L.crew = keepCrew; }
  if (deep) { X.tex.refresh(); return; }
  const c = X.ctx, cam = st.cam; S.tf(c, Z, cam.cx - Z * cam.cx, cam.cy - Z * cam.cy - (cam.oy || 0)); // (as the wall is drawn: what hangs on it goes with it as the camera goes in)
  rrlBoardPaint(c, X.L, st.t / 1000); rrlPlatesPaint(c, X.L, R, (1 - X.go) * (1 - Math.min(1, pg * 3)));
  S.tf(c, 1, 0, 0); if (pg > 0) wpgPaint(c, R, pg); rrlEdges(c);
  if (R.going && st.dark > 0.001 && c.canvas) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = Math.min(1, st.dark); c.fillStyle = '#02070b'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); } // (leaving for a corridor scene: the board and the name plates, painted after the room, go dark with it)
  X.tex.refresh();
}
function rrlEdges(c) { // a window taller than 16:9 shows a little over and under the frame (src/fillwindow.js): the picture's top and bottom go to the dark ground laid under it, with no hard edge
  const S = OPENSTAGE, K = RRLOOK, x = -S.OX, w = 1280 + 2 * S.OX;
  [[0, K.edge, 1], [720, 720 - K.edge, -1]].forEach(([y0, y1]) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, K.ground); g.addColorStop(1, 'rgba(1,4,8,0)'); c.fillStyle = g; c.fillRect(x, Math.min(y0, y1), w, K.edge); });
}
// PURE: what the line's speech bubble is made from (src/talkbubble.js tbShow): the speaker's head and everyone's, and what it stays off: every name plate, the wall screen with its bezel, the key line at the foot, the poster on the lockers
function rrlBubble(L, Ln, col) {
  const K = RRLOOK, P = typeof avbPerson === 'function' ? avbPerson(Ln.who) : null, hd = p => tbHead(p.x, L.feet, tbTall(p.who, OPENART.TALL)), ppl = L.crew.filter(p => p.look), pw = p => String(p.name || '').length * 8.2 + 30, me = ppl.find(p => p.who === Ln.who);
  const keep = ppl.map(p => ({ x: p.x - pw(p) / 2, y: p.head - K.lift - K.plate.up - K.plate.h / 2 - 4, w: pw(p), h: K.plate.h + 14 })).concat([{ x: L.screen.x - K.glass.b - 4, y: L.screen.y - K.glass.b - 4, w: L.screen.w + 2 * K.glass.b + 8, h: L.screen.h + 2 * K.glass.b + 8 }, { x: 640, y: K.hint.y - 14, w: 640, h: 28 }]);
  try { if (typeof openHookPosterRect === 'function' && typeof openHookOn === 'function' && openHookOn()) { const r = openHookPosterRect(); keep.push({ x: rrlWallX(r.x) - 6, y: r.y - K.lift - 6, w: r.w + 12, h: r.h + 12 }); } } catch (e) { /* no poster */ } // (the poster on the lockers, src/openhook.js)
  return { who: Ln.who, person: { name: Ln.name, role: P ? P.role : '', color: col || (P && P.color) || '#9fe9ff', id: Ln.who }, text: Ln.text, head: me ? hd(me) : null, heads: ppl.map(hd), keep, plates: ppl.map(p => p.who) };
}
// ---- the scene ----
function rrlEnter(sc) {
  if (!sc || !sc.add || !sc.textures || !readyRoomOn() || !rrlCan()) return false;
  const S = OPENSTAGE, K = RRLOOK, D = K.depth, made = [];
  try {
    for (let i = 0; i < 40 && !S.build(1); i++) { /* the opening's pictures, painted now if the opening has not been seen on this page */ }
    if (!S.L.ready || !S.L.people) return false;
    const M = wroomModel(sc.P, { last: sc.d && sc.d.last ? sc.d.last : null, n: wroomVisit() }), L = rrlLayout(M);
    const hookBack = typeof openHookBackDue === 'function' && openHookBackDue(sc.P); if (hookBack) M.line = null; // THE HOOK'S BOOKEND (src/openhook.js): once, after 1.1 is won, the ship greets him as what he is and Pim answers, in place of the pilot's line
    const sf12 = !hookBack && typeof storyfixRoom12Due === 'function' && storyfixRoom12Due(sc.P); if (sf12) M.line = null; // THE STORY FIXES (src/storyfix.js): once, after 1.2 is won, Pim asks and Noor does not answer, in place of the pilot's line (never on a visit the bookend below is due)
    const w = Math.round((1280 + 2 * S.OX) * S.K), h = Math.round(720 * S.K), tex = sc.textures.exists(K.key) ? sc.textures.get(K.key) : sc.textures.createCanvas(K.key, w, h);
    const R = { M, objs: made, born: null, said: false, who: {}, col: {}, rrl: { L, tex, ctx: tex.context || tex.getContext('2d'), crew: null, go: 0, st: { phase: 'in', t: 0, sel: 0, lit: [0, 0, 0, 0], ui: 0, cam: rrlCam(), mv: { hold: true }, beat: 'after', comm: 0, commOn: false, bloom: 0, dark: 0, tag: 0, roomAt: 0 } } };
    L.crew.forEach(p => { const P = typeof avbPerson === 'function' ? avbPerson(p.who) : null, sq = typeof CAMP === 'object' && CAMP.wing && CAMP.wing.squadColor ? CAMP.wing.squadColor[p.squad] : null; R.col[p.who] = P && P.color ? P.color : sq != null ? '#' + (sq >>> 0).toString(16).padStart(6, '0') : '#9fe9ff'; R.who[p.who] = { x: p.x, y: L.feet, top: p.head - K.lift }; });
    const put = (o, d) => { made.push(o); return o.setDepth(D + d); };
    put(sc.add.rectangle(640, 360, 1280 + 2 * S.OX + 2000, 720 + 2000, parseInt(K.ground.slice(1), 16), 1), -0.001);
    put(sc.add.image(-S.OX, 0, K.key).setOrigin(0).setDisplaySize(1280 + 2 * S.OX, 720), 0);
    R.rrl.dim = put(sc.add.rectangle(640, 360, 1280 + 2 * S.OX + 2000, 720 + 2000, 0x02060a, K.dim), 0.32).setVisible(false);
    // the line: the opening's talk band at the foot (the portrait, the name in their colour, their role, the words), hidden until they look up
    const Ln = M.line, sp = Ln && R.who[Ln.who], bubble = !!sp && typeof talkBubbleOn === 'function' && talkBubbleOn() && typeof tbMake === 'function';
    if (bubble) { // THE SPEECH BUBBLE (src/talkbubble.js, CAMP.flags.talkbubble): the line is beside the speaker's head, its tail at the head; it stays off the heads, the name plates and the wall screen. ?talkbubble=0: the band below
      const B = tbMake(sc, { depth: D + 0.3, step: 0.005, free: true, hint: false });
      if (B) { B.all.forEach(o => made.push(o)); tbShow(B, rrlBubble(L, Ln, R.col[Ln.who])); tbWords(B, null); R.rrl.bubble = B; R.rrl.say = tbAll(B); R.rrl.say.forEach(o => o.setAlpha(0)); R.rrl.lit = Ln.who; }
    }
    if (sp && !R.rrl.bubble) {
      const P = typeof avbPerson === 'function' ? avbPerson(Ln.who) : null, key = P && typeof avbFaceKey === 'function' ? avbFaceKey(sc, Ln.who) : null, col = parseInt(String(R.col[Ln.who]).slice(1), 16);
      const b = K.band, G = typeof otGeo === 'function' ? otGeo(!!key) : { x0: 640 - b.w / 2, y0: 720 - b.foot - b.h / 2, w: b.w, h: b.h, portrait: null, name: { x: 640 - b.w / 2 + 20, y: 720 - b.foot - b.h / 2 + 17 }, words: { x: 640 - b.w / 2 + 20, y: 720 - b.foot - b.h / 2 + 33, w: b.w - 30 } };
      const g = put(sc.add.graphics(), 0.3), bx = Math.max(G.x0 + 24, Math.min(G.x0 + G.w - 24, sp.x)), ax = bx + Math.max(-70, Math.min(70, sp.x - bx)); // (the tail leans toward one who stands past the band's end)
      g.fillStyle(0x02060d, 0.86).fillRect(G.x0, G.y0, G.w, G.h); g.lineStyle(2, col, 0.9).strokeRect(G.x0, G.y0, G.w, G.h);
      g.fillStyle(0x02060d, 0.86).fillTriangle(bx - 9, G.y0, bx + 9, G.y0, ax, G.y0 - 14); g.lineStyle(2, col, 0.9).lineBetween(bx - 9, G.y0, ax, G.y0 - 14).lineBetween(bx + 9, G.y0, ax, G.y0 - 14); // a short tail toward the one who speaks
      if (key && G.portrait) { const f = G.portrait, p = 3; g.fillStyle(0x02060d, 1).fillRect(f.x - f.w / 2 - p, f.y - f.h / 2 - p, f.w + p * 2, f.h + p * 2); g.lineStyle(2, col, 1).strokeRect(f.x - f.w / 2 - p, f.y - f.h / 2 - p, f.w + p * 2, f.h + p * 2); R.sayImg = put(sc.add.image(f.x, f.y, key).setDisplaySize(f.w, f.h), 0.31); }
      R.sayBg = g;
      R.sayName = put(sc.add.text(G.name.x, G.name.y, String(Ln.name).toUpperCase(), uiFont(15, R.col[Ln.who], { fontStyle: 'bold', stroke: '#02060d', strokeThickness: 3 })).setOrigin(0, 0.5), 0.31);
      R.sayRole = P && P.role ? put(sc.add.text(G.name.x + R.sayName.width + 12, G.name.y + 1, P.role, uiFont(13, '#8fb3cc', { stroke: '#02060d', strokeThickness: 3 })).setOrigin(0, 0.5), 0.31) : null;
      R.sayT = put(sc.add.text(G.words.x, G.words.y, Ln.text, uiFont(20, '#e8f6ff', { wordWrap: { width: G.words.w }, stroke: '#02060d', strokeThickness: 3 })).setOrigin(0, 0), 0.31);
      R.rrl.say = [R.sayBg, R.sayImg, R.sayName, R.sayRole, R.sayT].filter(Boolean); R.rrl.say.forEach(o => o.setAlpha(0)); R.rrl.bandR = G.x0 + G.w;
    }
    R.rrl.crew = rrlCrewLayer(L, S, R.rrl.lit || null); // (with a bubble up, the speaker is lit: the others are drawn a little darker)
    // the walk's key, under the band at its right end: the key as a chip, then what it does (the old room's own words)
    const hint = String(M.hint || ''), cut = hint.indexOf('  '), hx = R.rrl.bandR || 1100, hy = K.hint.y;
    R.hintT = put(sc.add.text(hx, hy, cut > 0 ? hint.slice(cut).trim() : hint, uiFont(14, '#ffd37a')).setOrigin(1, 0.5), 0.33);
    R.rrl.keys = [R.hintT]; if (cut > 0) R.rrl.keys.push(put(sc.add.text(hx - R.hintT.width - 10, hy, hint.slice(0, cut), uiFont(14, '#02101c', { fontStyle: 'bold' })).setOrigin(1, 0.5).setPadding(6, 2, 6, 2).setBackgroundColor('#ffd37a'), 0.33));
    if (hookBack) R.hookBack = { t: 0 };
    if (sf12) R.sf12 = { t: 0 };
    sc.wroom = R; rrlPaint(sc, R, 0);
    if (sc.events && typeof sc.events.once === 'function') sc.events.once('shutdown', () => { rrlDom(sc, false); sc.wroom = null; });
    return true;
  } catch (e) { made.forEach(o => { try { o.destroy(); } catch (x) {} }); if (sc.wroom && sc.wroom.rrl) sc.wroom = null; if (typeof console !== 'undefined') console.warn('ready room look: ' + (e && e.message)); return false; }
}
// the page card (src/scrhubdraw.js) laid on the glass: the screen gets the class the stylesheet reads (src/readyroomlook.css) and the card and the bar get their places; off: as the page made them
function rrlDom(sc, on) {
  const el = sc && sc.scrHub && sc.scrHub.on === true && sc.scrHub.el, R = wroomOf(sc); if (!el || !el.classList || !R || !R.rrl) return false;
  const want = !!on && sc.scrHub.id === 'ready'; if (el.classList.contains('rrl-on') !== want) el.classList.toggle('rrl-on', want);
  if (!want || el.rrlSet) return want;
  const L = R.rrl.L, pc = (v, of) => (100 * v / of).toFixed(3) + '%', kids = Array.prototype.slice.call(el.children || []), card = kids.find(k => k.classList && k.classList.contains('sc-p')), bar = kids.find(k => k.classList && !k.classList.contains('sc-p'));
  if (card) { card.style.left = pc(L.card.x, 1280); card.style.top = pc(L.card.y, 720); card.style.width = pc(L.card.w, 1280); card.style.right = 'auto'; }
  if (bar) { bar.style.setProperty('--rrl-px', pc(L.place.x, 1280)); bar.style.setProperty('--rrl-py', pc(L.place.y, 720)); bar.style.setProperty('--rrl-pw', pc(L.card.w, 1280)); bar.style.setProperty('--rrl-ky', pc(RRLOOK.hint.y, 720)); bar.style.setProperty('--rrl-kx', pc((R.rrl.bandR || 1100) - RRLOOK.band.w, 1280)); }
  el.rrlSet = true; return true; // (a paint makes a new element: it is placed once)
}
function rrlTick(sc, R, time) {
  const K = RRLOOK, X = R.rrl; if (R.born == null) R.born = time;
  const t = time - R.born, open = !!(sc.hub && sc.hub.open); X.st.t = t;
  if (R.going) { // the camera goes through the briefing door, then the walk goes on
    if (R.openAt == null) R.openAt = time;
    const fade = typeof corrRoomExit === 'function' && corrRoomExit(sc.d && sc.d.walk && typeof sc.d.walk === 'object' ? sc.d.walk.next : null); // a corridor scene is next: the room goes dark where it stands (the scene comes out of the dark, and it is in the corridor, not behind the door)
    const k = Math.max(0, Math.min(1, (time - R.openAt) / (fade ? CORRIDOR.roomFadeMs : K.door.ms)));
    if (fade) { X.st.dark = k; X.go = Math.min(1, k * 2); }
    else { X.st.cam = rrlPush(k); X.go = Math.min(1, k * 5); if (!OPENSTAGE.roomOn()) X.st.bloom = rrlEase(k) * 0.9; }
    if (k >= 1 && R.then) { const f = R.then; R.then = null; f(); }
  }
  const pg = typeof wpgTick === 'function' ? wpgTick(sc, R, time, open) : 0, wall = pg > 0 || (open && typeof wallPagesOn === 'function' && wallPagesOn()); // the pages on the wall screen (card space-game-pages-on-wall-screen, src/wallpages.js; ?wallpages=0: the panels over the dimmed room)
  const brief = typeof campBriefIsOpen === 'function' && campBriefIsOpen(sc) === true; // the room's own briefing is up (src/scrbriefdraw.js): the room's key line and its line said are not seen through it (Troy, 27 Dec 2026)
  const a = (1 - X.go) * (open || brief ? 0 : 1) * (1 - Math.min(1, pg * 3)), sa = a * Math.max(0, Math.min(1, (t - K.say.delay) / K.say.fade));
  if (X.say && sa !== X.sayA) { X.sayA = sa; X.say.forEach(o => o.setAlpha(sa)); }
  if (X.say && typeof openVoiceSay === 'function') { if (!X.voiced && sa > 0.2) { X.voiced = true; openVoiceSay(R.M.line); } else if (X.voiced === true && R.going) { X.voiced = 'over'; openVoiceEnd(); } }   // (its recording, as the words come up; cut when he leaves the room)
  if (R.hookBack && typeof openHookBackTick === 'function') openHookBackTick(sc, R, time, a);
  if (R.sf12 && typeof storyfixRoom12Tick === 'function') storyfixRoom12Tick(sc, R, time, a);
  if (a !== X.keyA) { X.keyA = a; X.keys.forEach(o => o.setAlpha(a)); }
  if (X.dim && X.dim.visible !== (open && !wall)) X.dim.setVisible(open && !wall);
  rrlDom(sc, !R.going); if (R.going && sc.scrHub && sc.scrHub.el && sc.scrHub.el.style) sc.scrHub.el.style.opacity = String(Math.max(0, 1 - X.go));
  rrlPaint(sc, R, time);
}
