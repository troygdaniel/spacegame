// ---------- THE CORRIDOR SCENES ON THE SCREEN: the walk scene 'corridor' (card space-game-corridor-scenes-every-mission; Troy, 12 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// The rules and the clock are src/corrscene.js, the words and who stands where are src/corrscripts.js. This file shows a scene with the OPENING's own things and no copy of them: its painter of the long strip (OPENSTAGE.drawRoom, handed
// this scene's camera and this scene's people for the length of one call, the way the ready room's look does: src/readyroomlook.js), its pictures of people (OPENART.person and putCrew: anyone of src/crewlook.js, so Arjun, Vance and the
// rest can stand in the corridor), its talk box (OPENTALK, given the lines as data) and its voices (src/openvoice.js: a recording of these exact words in the speaker's voice is played and the box waits for it; none: text only).
// People are still pictures: one who walks slides across with a small rise and fall, one who turns is drawn mirrored. Everyone but the opening's three has a small name plate over the head.
// Keys, as the opening's: Enter (the keypad's, Space, Right) hurries the camera in, then puts a line's words all up, then goes to the next line; Left goes back a line; Esc skips the scene and the briefing is next. One hint line: the talk box's own.
// A page with no real canvas (a test's), or with nothing due, passes the step at once and nothing is remembered.
const CORRDRAW = { uw: 2800, pad: 760, sprite: { w: 460, mid: 230 }, plate: { up: 30, h: 20 } }; // uw: the people's layer, this wide in the frame's units, starting `pad` left of the camera's place; sprite: one person's picture with shadow and reflection; plate: a name plate, how far over the head and how tall
function corrCan() { return typeof rrlCan === 'function' && rrlCan() && typeof openingMount === 'function'; } // the opening's pictures on a real canvas (the ready room look's own test)
function corrSprite(O, m) { // one person, lit, with shadow and reflection, facing the way they face now: made once for each way and kept
  const A = OPENART, S = OPENSTAGE, C = CORRDRAW, key = m.who + '|' + m.face, had = O.sprites[key]; if (had) return had;
  const base = A.INT.crew.find(q => q.id === m.who), who = { id: m.who, pose: m.pose, flip: m.face === 'left', light: base ? base.light : CORRIDOR.light, k: m.back ? CORRIDOR.back.k : 1, x: C.sprite.mid, dy: m.back ? CORRIDOR.back.dy : 0 };
  const P = A.person(who, S.K), cv = A.mk(C.sprite.w * S.K, 720 * S.K), x = cv.getContext('2d'); x.scale(S.K, S.K); A.putCrew(x, [{ c: P.c, b: P.b, K: P.K, who }], 0);
  return (O.sprites[key] = cv);
}
function corrCompose(O) { // the people's layer as they stand now: those against the wall first
  const S = OPENSTAGE, C = CORRDRAW, st = O.st, x = O.crewX, W = CORRIDOR.walk;
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, O.crew.width, O.crew.height); x.setTransform(S.K, 0, 0, S.K, 0, 0);
  const lit = O.lit || null; // THE SPEAKER IS LIT (src/talkbubble.js): while someone in the picture speaks, the others are drawn a little darker
  st.cast.slice().sort((a, b) => (b.back ? 1 : 0) - (a.back ? 1 : 0)).forEach(m => { const bob = m.moving ? -Math.abs(Math.sin(m.step * W.rate)) * W.bob : 0, k = lit && typeof tbSpeakerLit === 'function' ? tbSpeakerLit(m.who, lit) : 1; if (k < 1) x.filter = 'brightness(' + k + ')'; x.drawImage(corrSprite(O, m), C.pad + m.x - C.sprite.mid, bob, C.sprite.w, 720); if (k < 1) x.filter = 'none'; });
  st.dirty = false;
}
function corrPlates(O) { // a name plate over each guest, in the opening's plate style (the one over Hale there), in their own colour
  const A = OPENART, S = OPENSTAGE, C = CORRDRAW, st = O.st, c = O.m.ctx, a = 1 - st.dark, mono = '700 11px ui-monospace,Menlo,monospace'; if (a < 0.02) return;
  if (O.bubble) return; // (the speech bubble carries the speaker's name, tied to their head by its tail: no plate floats over a listener)
  S.tf(c, 1, 0, -st.cam.oy);
  st.cast.forEach(m => { if (CORRIDOR.regulars.indexOf(m.who) >= 0) return;
    const P = typeof avbPerson === 'function' ? avbPerson(m.who) : null, name = String(P ? P.name : m.who).toUpperCase(), col = P && P.color ? P.color : '#9fe9ff', px = st.at + m.x - st.cam.x, k = m.back ? CORRIDOR.back.k : 1, py = A.FEET + (m.back ? CORRIDOR.back.dy : 0) - A.TALL * k - C.plate.up, h = C.plate.h;
    if (px < -S.OX - 100 || px > 1280 + S.OX + 100) return;
    c.save(); c.globalAlpha = a; c.font = mono; const w = c.measureText(name).width + 1.5 * name.length + 22;
    A.rr(c, px - w / 2, py - h / 2, w, h, 4); c.fillStyle = 'rgba(3,10,16,0.88)'; c.fill(); c.strokeStyle = col; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = col; c.beginPath(); c.moveTo(px - 5, py + h / 2); c.lineTo(px + 5, py + h / 2); c.lineTo(px, py + h / 2 + 6); c.fill();
    A.text(c, name, px, py + 0.5, mono, '#eef6f4', 1.5); c.restore(); });
  S.tf(c, 1, 0, 0);
}
function corrPaint(O, dt) { // the opening's painter with this scene's camera and people, then the plates
  const S = OPENSTAGE, st = O.st, X = O.stage, keepSt = S.st, keepCrew = S.L.crew;
  S.vx = typeof fillOx === 'function' ? Math.max(0, +fillOx() || 0) : 0;
  X.t += dt; X.cam = st.cam; X.dark = st.dark; X.commOn = st.commOn; X.comm += ((st.commOn ? 1 : 0) - X.comm) * Math.min(1, dt / 420);
  if (O.bubble) { const lit = corrSpeaker(st); if (lit !== O.lit) { O.lit = lit; st.dirty = true; } }
  if (st.dirty) corrCompose(O);
  S.st = X; S.L.crew = O.crew;
  try { S.drawRoom(O.m.ctx); } finally { S.st = keepSt; S.L.crew = keepCrew; }
  corrPlates(O); O.m.tex.refresh();
}
walkRegister({
  id: CORRIDOR.step,
  enter(w, h) {
    const s = h && h.scene, O = w.corr = { st: null, over: false, took: false, keys: null, sprites: {}, bubble: typeof talkBubbleOn === 'function' && talkBubbleOn(), T: null, lit: null };
    O.T = (O.bubble && typeof talkBubbleTalk === 'function' && talkBubbleTalk()) || OPENTALK; // THE SPEECH BUBBLE (src/talkbubble.js, CAMP.flags.talkbubble; ?talkbubble=0: the band at the foot)
    if (!s || !corrCan()) { O.over = true; return; }                       // no real canvas: no scene, and nothing is remembered
    const S = OPENSTAGE; for (let i = 0; i < 40 && !S.build(1); i++) { /* the opening's pictures, painted now if the opening has not been seen on this page */ }
    if (!S.L.ready) { O.over = true; return; }
    const scene = corrBegin(w); if (!scene) { O.over = true; return; }     // nothing due (the room picked another mission, or every version is seen and they do not come round)
    O.st = corrNew(scene);
    O.stage = { phase: 'in', t: 0, sel: 0, lit: [0, 0, 0, 0], ui: 0, cam: O.st.cam, mv: { hold: true }, beat: 'corridor', comm: 0, commOn: false, bloom: 0, dark: 1, tag: 0, roomAt: 0 }; // a stage state of this scene's own (the opening's is not touched)
    O.crew = OPENART.mk(CORRDRAW.uw * S.K, 720 * S.K); O.crew.ox = O.st.at - CORRDRAW.pad; O.crew.uw = CORRDRAW.uw; O.crewX = O.crew.getContext('2d');
    O.m = openingMount(s); if (h.layer && typeof h.layer.add === 'function') h.layer.add(O.m.img);
    if (s.hint && typeof s.hint.setVisible === 'function') s.hint.setVisible(false); // one hint line: the talk box's
    O.keys = Object.prototype.hasOwnProperty.call(s, 'onKey') ? s.onKey : null; O.took = true;
    s.onKey = e => { if (!e || s.leaving || e.repeat) return; const r = corrKey(O.st, e.code, O.T); if (r === 'skip' && typeof openingQuiet === 'function') openingQuiet(); }; s.onKey.rvTalk = true;   // (review A2, src/rvtalk.js: Enter held is this scene's Esc)
    corrPaint(O, 0);
  },
  update(w, h, dt) {
    const O = w.corr; if (!O || O.over || !O.st) return;
    corrTick(O.st, dt, O.T, h, d => (typeof openingVoiceDt === 'function' ? openingVoiceDt(O.T, d) : d));
    if (O.st.phase === 'out' && !O.left) { O.left = true; try { O.T.leave(); } catch (e) { /* gone already */ } if (typeof openingQuiet === 'function') openingQuiet(); } // the box and the voice go as the way out begins
    corrPaint(O, dt);
    if (h.layer && h.layer.list) h.layer.list.forEach(o => { if (o && o.scrollFactorX === 0 && typeof o.setScrollFactor === 'function') o.setScrollFactor(1); }); // (as the opening does: what is in the walk's layer is placed by the layer)
    if (O.st.over) O.over = true;
  },
  skip() { return 'stay'; }, // the scene has the keys while it is up
  done(w) { return !w.corr || !!w.corr.over; },
  leave(w, h) {
    const s = h && h.scene, O = w.corr || {};
    try { if (O.st && O.T) O.T.leave(); } catch (e) { /* gone already */ }
    if (O.st && typeof openingQuiet === 'function') openingQuiet();
    if (s && O.took) { if (s.hint && typeof s.hint.setVisible === 'function') s.hint.setVisible(true); if (O.keys) s.onKey = O.keys; else delete s.onKey; O.took = false; }
    O.sprites = {}; O.crew = null; O.crewX = null;
  }
});
