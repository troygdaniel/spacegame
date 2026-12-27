// ---------- THE ROOM AFTER THE BRIEFING ON THE SCREEN: the walk scene 'briefroom' (card space-game-roll-in-12dec-evening; Troy, 12 Dec 2026: "zoom out to the room.. with just hale talking to arjun .. in that room"). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// The rules are src/briefroom.js; the clock, the keys and the lines that wait for Enter are the corridor scenes' (src/corrscene.js: corrNew, corrTick, corrKey); the talk box is the opening's (OPENTALK).
// The picture is the opening's briefing room (openRoomDraw, src/openroom.js) seen from inside, on the opening's canvas (openingMount), and the people are the opening's pictures of the crew (OPENART.person) in the room's lamp light.
// THE MAP STAYS ON THE GLASS: the briefing's own picture (walkinBriefOpen, into a container, as the centre screen plays it) is made again where the briefing left it, without its words, and is placed on the room's centre screen each frame:
// at the first frame the glass is the whole frame (the same picture the briefing ended on), then it shrinks to the screen on the far wall as the camera pulls back. Two things are added to the room: empty chairs, pushed back from the table.
// THE VOICES are the briefing's own (m1briefBeat: the recording of `Speaker|words` in m1voices/, plain, the line before stopped); a line with no recording is only read.
// Keys, as the corridor's: Enter (the keypad's, Space, Right) hurries the pull-back, then puts a line's words all up, then goes to the next line; Left goes back a line; Esc skips the scene: the launch is next.
function briefRoomDrawCan() { return typeof corrCan === 'function' && corrCan() && typeof openRoomDraw === 'function' && typeof bscrPlace === 'function' && typeof walkinBriefOpen === 'function'; }
function briefRoomSprite(O, m) { // one of the two, lit by the room's lamps, facing the way they face now: made once for each way and kept
  const A = OPENART, key = m.who + '|' + m.face, had = O.sprites[key]; if (had) return had;
  return (O.sprites[key] = A.person({ id: m.who, pose: m.pose, flip: m.face === 'left', light: BRIEFROOM.light, k: 1, x: 0, dy: 0 }, OPENSTAGE.K));
}
function briefRoomTablePath(c, v) { // the table as the painter draws it (its top and the edge toward the camera): what is behind it must not be drawn over it
  const R = OPENROOM, T = R.table, a = Math.max(T.k0, R.near - v.cc), P = (X, Y, k) => openRoomProj(v, X, Y, k); if (a >= T.k1) return false;
  const tp = [P(-T.x, T.y, a), P(T.x, T.y, a), P(T.x * 0.94, T.y, T.k1), P(-T.x * 0.94, T.y, T.k1)]; if (!tp.every(Boolean)) return false;
  const lip = a === T.k0 ? [P(T.x, T.y + T.lip, a), P(-T.x, T.y + T.lip, a)] : null, pts = lip && lip.every(Boolean) ? [tp[3], tp[2], tp[1], lip[0], lip[1], tp[0]] : [tp[3], tp[2], tp[1], tp[0]];
  pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.closePath(); return true;
}
function briefRoomChairs(c, v, VL, VW) { // the empty chairs along the table's sides, the far ones first; each pushed back a little differently, as people leave them
  const R = OPENROOM, K = BRIEFROOM, H = K.chair, P = (X, Y, k) => openRoomProj(v, X, Y, k);
  const quad = (pts, fill) => { if (pts.some(p => !p)) return; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.closePath(); c.fillStyle = fill; c.fill(); };
  c.save(); c.beginPath(); c.rect(VL - 10, -60, VW + 20, 840); if (briefRoomTablePath(c, v)) c.clip('evenodd'); else { c.beginPath(); c.rect(VL - 10, -60, VW + 20, 840); c.clip(); }
  K.chairs.slice().sort((a, b) => b.k - a.k).forEach(ch => {
    const k0 = ch.k - H.dk, k1 = ch.k + H.dk; if (v.cc + k0 < 0.12) return; // (the camera is beside it or past it)
    const xo = ch.X + ch.side * H.w / 2, xi = ch.X - ch.side * H.w / 2, f = P(ch.X, R.FLOOR, ch.k), q = f.q;
    c.fillStyle = 'rgba(6,3,2,0.5)'; c.beginPath(); c.ellipse(f.x, f.y, 34 * q, 7 * q, 0, 0, 7); c.fill();                                   // its shadow on the floor
    c.strokeStyle = '#120a06'; c.lineWidth = Math.max(1, 3.2 * q); [[xi, k0], [xo, k0], [xi, k1], [xo, k1]].forEach(([X, k]) => { const a = P(X, H.seat, k), b = P(X, R.FLOOR, k); if (a && b) { c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); } }); // four legs
    quad([P(xo, H.top, k1), P(xo, H.top, k0), P(xo, H.seat, k0), P(xo, H.seat, k1)], '#2a180d');                                          // the back: a panel on the side away from the table, seen nearly edge on
    quad([P(xi, H.seat, k1), P(xo, H.seat, k1), P(xo, H.seat, k0), P(xi, H.seat, k0)], '#4a2e19');                                       // the seat, lit by the lamps
    quad([P(xi, H.seat, k0), P(xo, H.seat, k0), P(xo, H.seat + 9, k0), P(xi, H.seat + 9, k0)], '#1c100a');                               // its edge toward the camera
    const t0 = P(xo, H.top, k0), t1 = P(xo, H.top, k1); if (t0 && t1) { c.strokeStyle = 'rgba(255,196,120,0.4)'; c.lineWidth = Math.max(1, 1.6 * q); c.beginPath(); c.moveTo(t0.x, t0.y); c.lineTo(t1.x, t1.y); c.stroke(); } // the lamps along the back's top
  });
  c.restore();
}
function briefRoomPeople(O, c, v) { // the two, in front of the table: a soft shadow at the feet, then the picture, at the room's scale where they stand
  const A = OPENART;
  const lit = O.bubble && typeof corrSpeaker === 'function' ? corrSpeaker(O.st) : null; // THE SPEAKER IS LIT (src/talkbubble.js): the one who listens is drawn a little darker
  O.st.cast.forEach(m => { const p = briefRoomSpot(v, m.who); if (!p || p.a < 0.01) return; const S = briefRoomSprite(O, m), b = S.b, q = p.q; const lk = lit && typeof tbSpeakerLit === 'function' ? tbSpeakerLit(m.who, lit) : 1;
    c.save(); c.globalAlpha = p.a; c.filter = 'blur(' + (5 * q).toFixed(1) + 'px)'; c.fillStyle = 'rgba(8,4,2,0.8)'; c.beginPath(); c.ellipse(p.x, p.y + 2 * q, 62 * q, 9 * q, 0, 0, 7); c.fill(); c.filter = 'none';
    if (lk < 1) c.filter = 'brightness(' + lk + ')'; c.drawImage(S.c, p.x - b.ox * q, p.y - b.oy * q, b.w * q, b.h * q); c.restore(); });
  O.st.dirty = false;
}
function briefRoomPaint(O, dt) { // one frame: the room from where the camera is, the chairs, the two, the edges' dark, the way out's dark; then the map's picture is put on the glass
  const S = OPENSTAGE, st = O.st, c = O.m.ctx, VL = -S.OX, VW = 1280 + 2 * S.OX, v = briefRoomView(st.cam);
  S.vx = typeof fillOx === 'function' ? Math.max(0, +fillOx() || 0) : 0; O.t += dt;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#02060a'; c.fillRect(0, 0, VW * S.K, 720 * S.K); S.tf(c, 1, 0, 0);
  openRoomDraw(c, v, O.t / 1000, null, { x: VL, w: VW });
  briefRoomChairs(c, v, VL, VW); briefRoomPeople(O, c, v);
  const g = c.createRadialGradient(640, 330, 320, 640, 360, 860); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(4,2,1,0.62)'); c.fillStyle = g; c.fillRect(VL, 0, VW, 720);
  if (st.dark > 0.001) { c.save(); c.globalAlpha = st.dark; c.fillStyle = '#02060a'; c.fillRect(VL, 0, VW, 720); c.restore(); }
  S.roomEnd(c, VL, VW); O.m.tex.refresh();
  if (O.box) { const r = openRoomScreenRect(v), p = bscrPlace(r), a = 1 - st.dark; O.rect = r; O.box.setPosition(p.x, p.y).setScale(p.k > 0 ? p.k : 0.0001).setAlpha(a).setVisible(a > 0.01); if (O.cut) { O.cut.clear(); O.cut.fillStyle(0xffffff, 1).fillRect(r.x, r.y, r.w, r.h); } } // (the map's road runs on past its frame: off the window in the briefing, across the room's wall here, so the picture is cut to the glass)
}
function briefRoomMap(O, s, w) { // the briefing's map, made again as the briefing left it (its last line read, the camera at rest), with no words, no speaker and no key line: the picture for the glass
  const box = s.add.container(0, 0), mute = typeof G === 'object' && G ? G.muted : null;
  try { if (mute !== null) G.muted = true; if (!walkinBriefOpen(s, w.ctx.level, w.ctx.mission, () => {}, box)) { box.destroy(true); return null; } } finally { if (mute !== null) G.muted = mute; } // (no blip for a briefing that is not beginning)
  if (typeof m1briefStop === 'function') m1briefStop(s); // (nor the voice of its first line)
  const b = s.wbm; b.st.i = b.plan.beats.length - 1; b.st.t = 1e4; b.lastBeat = b.st.i;
  [b.who, b.words, b.hint, b.avFace, b.avRole, b.avFrame].forEach(o => { if (o && o.setVisible) o.setVisible(false); });
  walkinBriefUpdate(s, 0, 0);
  return box;
}
function briefRoomSay(O) { // the line on show is said: the briefing's own player and recordings, by the script's speaker and the exact words
  const st = O.st, b = st.phase === 'talk' ? st.scene.beats[st.line] : null;
  if (!b) { if (O.said !== -1) { O.said = -1; if (typeof m1briefStop === 'function') m1briefStop(O.vs); } return; }
  if (O.said === st.line) return; O.said = st.line;
  if (typeof m1briefBeat === 'function') m1briefBeat(O.vs, O.vs.wbm, { who: b.say, text: b.text, key: b.key });
}
walkRegister({
  id: BRIEFROOM.step,
  enter(w, h) {
    const s = h && h.scene, O = w.broom = { st: null, over: false, took: false, keys: null, sprites: {}, t: 0, said: -1, box: null, cut: null, vs: { wbm: { plan: { m1: true }, m1voice: null } } };
    O.bubble = typeof talkBubbleOn === 'function' && talkBubbleOn(); O.T = (O.bubble && typeof talkBubbleTalk === 'function' && talkBubbleTalk()) || OPENTALK; // THE SPEECH BUBBLE (src/talkbubble.js, CAMP.flags.talkbubble; ?talkbubble=0: the band at the foot)
    const plays = briefRoomPlays(w); w.briefHow = '';
    if (!s || !s.add || !plays) { O.over = true; return; }                  // another mission, a briefing that was skipped, the switch off, or no real canvas: the launch at once
    const S = OPENSTAGE; for (let i = 0; i < 40 && !S.build(1); i++) { /* the opening's pictures, painted now if the opening has not been seen on this page */ }
    const scene = S.L.ready ? briefRoomScene() : null; if (!scene) { O.over = true; return; }
    O.st = corrNew(scene);
    O.m = openingMount(s); if (h.layer && typeof h.layer.add === 'function') h.layer.add(O.m.img);
    try { O.box = briefRoomMap(O, s, w); } catch (e) { O.box = null; }      // (without it the glass shows the board's bands: the room is still the room)
    if (O.box) { O.box.setDepth(5); try { if (s.make && typeof s.make.graphics === 'function') { O.cut = s.make.graphics({ x: 0, y: 0, add: false }); O.box.setMask(O.cut.createGeometryMask()); } } catch (e) { O.cut = null; } } // (on the scene, over the walk's layer, as the opening's board is: a picture inside the layer cannot be cut to the glass. It never meets the talk box: the glass is high on the far wall when the talk begins)
    if (s.hint && typeof s.hint.setVisible === 'function') s.hint.setVisible(false); // one hint line: the talk box's
    O.keys = Object.prototype.hasOwnProperty.call(s, 'onKey') ? s.onKey : null; O.took = true;
    s.onKey = e => { if (!e || s.leaving || e.repeat) return; corrKey(O.st, e.code, O.T); briefRoomSay(O); }; s.onKey.rvTalk = true;   // (review A2, src/rvtalk.js: Enter held is this talk's Esc)
    briefRoomPaint(O, 0);
  },
  update(w, h, dt) {
    const O = w.broom, s = h && h.scene; if (!O || O.over || !O.st) return;
    corrTick(O.st, dt, O.T, h);
    briefRoomSay(O);
    if (O.st.phase === 'out' && !O.left) { O.left = true; try { O.T.leave(); } catch (e) { /* gone already */ } }
    if (O.box && s && typeof walkinBriefIsOpen === 'function' && walkinBriefIsOpen(s)) walkinBriefUpdate(s, 0, Math.max(0, Math.min(100, dt || 0)) / 1000); // (the map is alive on the glass: its scan line, its road)
    briefRoomPaint(O, dt);
    if (h.layer && h.layer.list) h.layer.list.forEach(o => { if (o && o.scrollFactorX === 0 && typeof o.setScrollFactor === 'function') o.setScrollFactor(1); }); // (as the opening does: what is in the walk's layer is placed by the layer)
    if (O.st.over) O.over = true;
  },
  skip() { return 'stay'; }, // the scene has the keys while it is up
  done(w) { return !w.broom || !!w.broom.over; },
  leave(w, h) {
    const s = h && h.scene, O = w.broom || {};
    try { if (O.st && O.T) O.T.leave(); } catch (e) { /* gone already */ }
    if (O.vs && typeof m1briefStop === 'function') m1briefStop(O.vs);
    if (s && O.box) { try { if (typeof walkinBriefClose === 'function') walkinBriefClose(s); } catch (e) { /* gone already */ } try { O.box.clearMask(true); } catch (e) { /* no mask */ } try { O.box.destroy(true); } catch (e) { /* gone already */ } O.box = null; if (O.cut) { try { O.cut.destroy(); } catch (e) { /* gone already */ } O.cut = null; } }
    if (s && O.took) { if (s.hint && typeof s.hint.setVisible === 'function') s.hint.setVisible(true); if (O.keys) s.onKey = O.keys; else delete s.onKey; O.took = false; }
    O.sprites = {};
  }
});
