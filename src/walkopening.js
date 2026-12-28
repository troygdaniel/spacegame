// ---------- THE OPENING on the screen (card space-game-amazing-opening; Troy, 11 Dec 2026; owner 9-GEN; the talk is 7-GEN's src/opentalk.js). PLAY LANE ONLY, NOT FOR MAIN ----------
// The title is the cruiser side-on with four doors (Campaign, Training, Single Mission, Options); the Campaign door starts ONE shot with no cut and no dip to black: the camera goes in through a viewport,
// we are at the airlock, close on Hale, and the ship says "Welcome aboard, Captain Hale" from a panel on the bulkhead (src/openpanel.js; ?airlockclose=0: the empty airlock, as before), it tracks down the corridor to the ready room where Pim and Noor are talking, the comm screen lights with Arjun, Hale gives the order,
// the camera goes on to the briefing door and into its light, and the centre screen (the missions, then the briefing: src/briefscreendraw.js) comes up. The crew are still pictures; only the camera, the stars and the engines move.
// The pictures and the camera are src/openart.js and src/openstage.js (no Phaser); this file puts the stage's canvas on the screen, reads the keys and runs the beats.
//   THE TALK   window.OPENTALK = { enter(h, beat), update(dtMs), done(), key(code) -> used, leave() } (7-GEN). At each beat, once the camera is there: enter; then update each frame; when done() the camera moves on.
//              OPENING.at(who) is where a speaker's head is on the screen now ('hale', 'pim', 'noor', 'arjun'). Without OPENTALK each beat simply holds a moment.
//   KEYS       title: Left/Right (or the pointer) choose, Enter goes in; K Campaign, T Training, S Options, H the keys page. In the shot: Enter or Space hurry the camera (or are the talk's), Esc (on the title too) goes straight to the mission board: a clean cut, and the voice stops.
//   VOICES     src/openvoice.js: each line's recording starts with its box and the box waits for it; a line with no file is shown for its own time (card space-game-opening-voices-and-esc).
//   SWITCH     CAMP.flags.opening (on), ?opening=0 puts the old title and walk back. Off wherever the walk-in is off.
var OPENING = { can: null, key: 'openstage', beats: ['airlock', 'room', 'seen', 'comm', 'order'], hold: 1500, fade: 700, at: who => OPENSTAGE.at(who) };
function openingOn() {
  if (typeof document === 'undefined' || typeof OPENSTAGE !== 'object' || typeof OPENART !== 'object' || typeof CREWBODY !== 'object' || typeof CREWLOOK !== 'object') return false;
  { try { const c = document.createElement('canvas'), x = c && c.getContext && c.getContext('2d'); OPENING.can = !!(x && typeof x.createRadialGradient === 'function' && typeof x.drawImage === 'function' && typeof x.setTransform === 'function'); } catch (e) { OPENING.can = false; } } // the pictures are drawn: no real canvas (a test's page), no opening
  if (!OPENING.can) return false;
  try { const m = /[?&]opening=([^&]*)/.exec(location.search); if (m) return !/^(0|off|no|false)$/i.test(m[1]); } catch (e) {}
  if (typeof walkinOn === 'function' && !walkinOn()) return false;
  return typeof campFlag === 'function' && campFlag('opening');
}
// the stage's canvas as a picture in a scene: the 1280 by 720 frame and what is beside it (a window wider than 16:9 shows more of the same picture)
function openingMount(s) {
  const S = OPENSTAGE, w = Math.round((1280 + 2 * S.OX) * S.K), h = Math.round(720 * S.K);
  const tex = s.textures.exists(OPENING.key) ? s.textures.get(OPENING.key) : s.textures.createCanvas(OPENING.key, w, h);
  const img = s.add.image(-S.OX, 0, OPENING.key).setOrigin(0).setDisplaySize(1280 + 2 * S.OX, 720).setDepth(1);
  return { tex, img, ctx: tex.context || tex.getContext('2d') };
}
function openingPaint(m, dt) {
  const S = OPENSTAGE; S.vx = typeof fillOx === 'function' ? Math.max(0, +fillOx() || 0) : 0;
  S.build(1); S.tick(dt); S.draw(m.ctx); m.tex.refresh();
}
// ---- the title ----
function openingTitleMount(s) {
  const S = OPENSTAGE; if (typeof schoolDoors === 'function') schoolDoors(); /* FLIGHT SCHOOL (src/schoolmenu.js, CAMP.flags.school): the Training door is its door while its switch is on */ if (typeof theatreDoors === 'function') theatreDoors(); /* THE THEATRE (src/theatre.js, CAMP.flags.theatre): a fifth door, CUTSCENES, while its switch is on */ S.reset(); S.build(3);
  const m = openingMount(s), at = p => S.pickAt(p.worldX != null ? p.worldX : p.x, p.worldY != null ? p.worldY : p.y);
  const xy = p => [p.worldX != null ? p.worldX : p.x, p.worldY != null ? p.worldY : p.y], th = (fn, p) => typeof fn === 'function' && fn(s, ...xy(p)); // (the theatre's list is over the doors: the pointer is its own while it is up)
  m.move = p => { if (s.leaving || S.st.phase !== 'title' || th(typeof theatreMove === 'function' ? theatreMove : null, p)) return; const i = at(p); if (i >= 0) S.st.sel = i; if (s.input.setDefaultCursor) s.input.setDefaultCursor(i >= 0 ? 'pointer' : 'default'); };
  m.down = p => { if (s.leaving || S.st.phase !== 'title' || th(typeof theatreDown === 'function' ? theatreDown : null, p)) return; const i = at(p); if (i >= 0) { S.st.sel = i; openingPick(s, S.DOORS[i].id); } };
  s.input.on('pointermove', m.move); s.input.on('pointerdown', m.down);
  if (s.events && s.events.once) s.events.once('shutdown', () => { s.input.off('pointermove', m.move); s.input.off('pointerdown', m.down); if (s.input.setDefaultCursor) s.input.setDefaultCursor('default'); });
  return m;
}
function openingPick(s, id) { // a door of the title
  if (s.leaving || performance.now() - s.born < 500) return;
  if (id === 'options') { if (typeof settingsOpen === 'function') settingsOpen(s, 'sound'); return; }
  if (id === 'theatre') { if (typeof theatreOpen === 'function') theatreOpen(s); return; } // CUTSCENES: the list of the films, over this picture (src/theatre.js)
  if (typeof beep === 'function') { beep(520, 0.12, 'triangle', 0.05, 300); beep(780, 0.2, 'triangle', 0.04, 200); }
  if (id === 'campaign') { campaignStart(s); return; }
  if (id === 'skip') { walkGo(s, 'start', Object.assign(walkCtxFor(typeof campProgressLoad === 'function' ? campProgressLoad() : null), { openSkip: true, openCut: true })); return; } // Esc on the title: the mission board at once, no shot
  if (id === 'single') { walkGo(s, 'start', Object.assign(walkCtxFor(typeof campProgressLoad === 'function' ? campProgressLoad() : null), { openSkip: true })); return; } // straight to the centre screen: pick one and fly
  if (id === 'training' && typeof schoolMenuOpen === 'function' && schoolMenuOpen(s)) return; // FLIGHT SCHOOL (src/schoolmenu.js, ?school=0): its screen of three entries; the lab is its Sim Deck
  if (id === 'training') { if (typeof campLabEnsure === 'function') campLabEnsure(); go(s, 'Campaign', { level: 'lab', techs: [], via: 'retry' }); } // the flight lab
}
function openingTitleKey(s, e) {
  const S = OPENSTAGE, st = S.st; if (!e || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !st || st.phase !== 'title') return;
  if (performance.now() - (s.focusAt == null ? -1e9 : s.focusAt) < TITLE_KEYS.grace) return;
  const n = S.DOORS.length, c = e.code;
  if (c === 'ArrowLeft' || c === 'ArrowUp') st.sel = (st.sel + n - 1) % n; else if (c === 'ArrowRight' || c === 'ArrowDown') st.sel = (st.sel + 1) % n;
  else if (c === 'Escape') openingPick(s, 'skip');
  else if (TITLE_KEYS.enter.indexOf(c) >= 0) openingPick(s, S.DOORS[st.sel].id);
  else if (c === 'KeyK') { st.sel = 0; openingPick(s, 'campaign'); } else if (c === 'KeyT') { st.sel = 1; openingPick(s, 'training'); } else if (c === 'KeyS') { st.sel = Math.max(0, S.DOORS.findIndex(d => d.id === 'options')); openingPick(s, 'options'); }
  else if (c === 'KeyH') { if (typeof campKeysToggle === 'function') campKeysToggle(s); } else if (c === 'KeyV') voiceOpenSetup(s); else if (c === 'KeyC') chatOpenSetup(s); else if (c === 'KeyO') modsOpenSetup(s);
}
function openingTitleUpdate(s, dt) { if (typeof schoolMenuFrame === 'function') schoolMenuFrame(s); if (s.openTitle && openingOn()) { if (typeof theatreFrame === 'function' && theatreFrame(s, dt)) return; /* the theatre has the picture: its list, or a film */ openingPaint(s.openTitle, dt); } } // (still on: a test turns the switch off after the title was made)

// ---- the shot: the walk-in scene 'opening' ----
function openingTalk() { // THE SPEECH BUBBLE (src/talkbubble.js, CAMP.flags.talkbubble): a line is by the speaker's head, the ship's at its panel; ?talkbubble=0: the band at the foot (OPENTALK), as before
  const B = typeof talkBubbleOn === 'function' && talkBubbleOn() && typeof talkBubbleTalk === 'function' ? talkBubbleTalk() : null; if (B && typeof B.enter === 'function') return B;
  return typeof window !== 'undefined' && window.OPENTALK && typeof window.OPENTALK.enter === 'function' ? window.OPENTALK : null; }
function openingVoiceDt(T, dt) { // the voice of the line on show (src/openvoice.js): it starts with the box, and the box waits for it; no voice file, no wait
  if (typeof openVoiceStep !== 'function' || typeof T.now !== 'function') return dt;
  try { return openVoiceStep(T.now(), dt, performance.now()); } catch (e) { return dt; }
}
function openingQuiet() { if (typeof openVoiceEnd === 'function') { try { openVoiceEnd(); } catch (e) {} } }
function openingSkip(w, h) { // Esc, anywhere in the shot: the voice is cut, the camera is at its end and the mission board is up, all in this frame (no fade, no black)
  const O = w.op; if (!O || O.phase === 'brief') return;
  O.skip = true; openingQuiet(); OPENSTAGE.cut(); openingBrief(w, h); O.fadeT = OPENING.fade; O.bloom0 = 0;
}
function openingBeat(w, h) { // the camera goes to the next beat; after the last one, to the briefing door
  const O = w.op, T = openingTalk(); O.bi++; O.talk = false; O.held = 0;
  openingQuiet(); // (Enter past a beat's last line: its voice does not run on over the camera's move)
  if (O.bi >= O.seq.length) { if (T && T.leave) { try { T.leave(); } catch (e) {} } OPENSTAGE.setBeat('out'); O.phase = 'out'; return; }
  OPENSTAGE.setBeat(O.seq[O.bi]); if (typeof openHookMove === 'function') openHookMove(OPENSTAGE.st);
}
function openingBrief(w, h) { // the centre screen comes up over the picture as it is now
  const O = w.op, s = h.scene, T = openingTalk(); if (O.phase === 'brief') return;
  if (!O.skip && typeof rvtalkMark === 'function') rvtalkMark();   // (review A2, src/rvtalk.js: watched to its end: the Campaign door does not play it again)
  if (T && T.leave) { try { T.leave(); } catch (e) {} }
  openingQuiet();
  O.phase = 'brief'; O.fadeT = 0; O.bloom0 = OPENSTAGE.st ? OPENSTAGE.st.bloom : 0;
  if (typeof bscrMount !== 'function') { O.over = true; return; }
  openingBoard(w, h);
  if (openingScreen(true)) O.fadeT = OPENING.fade; // (the camera is ON the centre screen: the board is that screen, there is nothing to fade)
}
function openingBoard(w, h) { // the mission board, made once (hidden until it is placed)
  const O = w.op, s = h.scene; if (O.bs || typeof bscrMount !== 'function') return O.bs;
  O.bs = bscrMount(s, { depth: 5, onDone: (pick, how) => { w.briefHow = how; if (pick && w.ctx) { w.ctx.level = pick.level; w.ctx.mission = pick.mission; w.ctx.replay = pick.replay === true; } O.over = true; }, onBack: () => { go(s, 'Title'); } /* (go marks the scene as leaving itself, and does nothing for one already marked: with the mark set here first Esc did nothing and no key worked after it; Troy, 18 Dec 2026) */ });
  return O.bs;
}
// THE ROOM BEYOND THE BRIEFING DOOR (src/openroom.js, card space-game-title-briefing-one-shot): where the centre screen's glass is on the frame now and how much of the real board shows on it; null without the room, or before the camera has started in.
// end: only when the camera has come all the way (the glass is the frame)
function openingScreen(end) {
  const S = OPENSTAGE, st = S.st; if (!st || typeof S.screenRect !== 'function' || !(st.cam.d > 0) || (end && st.cam.d < 0.9999)) return null;
  const rect = S.screenRect(); return rect ? { rect, a: typeof openRoomAlpha === 'function' ? openRoomAlpha(rect.w) : 1 } : null;
}
walkRegister({
  id: 'opening',
  enter(w, h) {
    const s = h.scene, S = OPENSTAGE, O = w.op = { phase: 'zoom', bi: -1, talk: false, held: 0, skip: !!(w.ctx && w.ctx.openSkip), bs: null, over: false, fadeT: 0, took: false, keys: null, m: null };
    O.seq = typeof openHookBeats === 'function' ? openHookBeats(OPENING.beats) : OPENING.beats; // THE HOOK (src/openhook.js, CAMP.flags.openhook): the camera stops at the corridor's window on its way to the ready room; off, the five beats
    O.map = typeof openMapStart === 'function' ? openMapStart(w, O) : null; // THE MAP INTRO (src/openmap.js, CAMP.flags.openmap): a new game sees the solar system's map first; off, or not due, null and the shot as ever
    O.film = typeof introFilmStart === 'function' ? introFilmStart(w, O) : null; // THE INTRO FILM (src/introfilm.js, CAMP.flags.intro): a new campaign sees the timeline's cards first, in the map intro's place; off, null and nothing is touched
    if (typeof genieIntroStart === 'function') genieIntroStart(w, O); // THE VIDEO OPENING, an experiment (src/genieintro.js, CAMP.flags.genieintro, OFF; ?genieintro=1): a generated video in the place of the film's pictures, riding on the film's state; off, nothing
    if (!S.st || S.st.phase === 'in') S.reset();
    if (S.st.phase === 'title') { if (!w.fromTitle) S.st.ui = 0; S.startZoom(O.skip); }
    O.m = openingMount(s); if (h.layer && typeof h.layer.add === 'function') h.layer.add(O.m.img);
    if (s.hint && typeof s.hint.setVisible === 'function') s.hint.setVisible(false);
    O.keys = Object.prototype.hasOwnProperty.call(s, 'onKey') ? s.onKey : null; O.took = true;
    s.onKey = e => {
      if (!e || s.leaving || e.repeat) return;
      if (e.held && O.phase === 'brief') return;   // (a held Enter skips a talk, never the board)
      if (e.code === 'Escape') { const now = performance.now(), soon = O.phase === 'brief' && typeof rvtalkGrace === 'function' && rvtalkGrace(O.escAt, now); if (O.phase !== 'brief') O.escAt = now; if (soon) return; }   // (review A2, src/rvtalk.js: the board's Esc is "back to the title": the second Esc of a skip is not taken)
      if (typeof genieIntroKey === 'function' && genieIntroKey(O, e.code)) return; // the video opening's keys (the film's own table); false when no video is up
      if (O.film && typeof introFilmKey === 'function' && introFilmKey(O.film, e.code)) return; // the intro film's keys: Enter, Space or Right the next card, Left the one before, Esc the whole film (not the shot)
      if (O.map && typeof openMapKey === 'function' && openMapKey(O.map, e.code)) return; // the map intro's keys: Enter the next line, Esc the whole intro (not the shot)
      if (O.phase === 'brief') { if (O.bs && O.fadeT >= OPENING.fade * 0.6) bscrKeyDown(O.bs, e.code); return; }
      if (walkAllKey(e.code)) { openingSkip(w, h); return; } // Esc: straight to the mission board, a clean cut, the voice stops
      const T = openingTalk(); if (O.talk && T && typeof T.key === 'function') { try { if (T.key(e.code)) return; } catch (x) {} }
      if (walkSkipKey(e.code)) { if (O.talk && !T) O.held = OPENING.hold; else S.hurry(); }
    };
    s.onKey.rvTalk = true;   // (review A2: Enter held is this screen's Esc)
    if (s.input && typeof s.input.on === 'function') {
      const xy = p => [p.worldX != null ? p.worldX : p.x, p.worldY != null ? p.worldY : p.y];
      O.ptr = p => { if (O.phase === 'brief' && O.bs) bscrPointer(O.bs, ...xy(p)); }; O.mv = p => { if (O.phase === 'brief' && O.bs) { const hot = bscrPointerMove(O.bs, ...xy(p)); if (s.input.setDefaultCursor) s.input.setDefaultCursor(hot ? 'pointer' : 'default'); } };
      s.input.on('pointerdown', O.ptr); s.input.on('pointermove', O.mv);
    }
    if (w.ctx && w.ctx.openCut) openingSkip(w, h); // (Esc on the title: no shot at all)
  },
  update(w, h, dt) {
    const O = w.op, S = OPENSTAGE, st = S.st, T = openingTalk(); if (!O || !st) return;
    if (typeof genieIntroFrame === 'function' && genieIntroFrame(O, dt)) return; // the video opening has the frame; when it ends it runs the film's own ending, and when it falls back the film plays
    if (O.film && typeof introFilmFrame === 'function' && introFilmFrame(O, dt)) return; // the intro film has the frame: the stage's clock stands still until it is over
    if (O.map && typeof openMapFrame === 'function' && openMapFrame(O, dt)) return; // the map intro has the frame: the stage's clock stands still until it is over
    if (O.phase === 'brief') { O.fadeT += dt; const k = Math.min(1, O.fadeT / OPENING.fade), R = openingScreen(true);
      if (R) { st.dark = 0; st.bloom = 0; if (O.bs) { bscrPlaceAt(O.bs, R.rect, 1); bscrUpdate(O.bs, w.t, dt); } } // the board is the room's centre screen: no dark ground, no fade
      else { st.dark = k; st.bloom = O.bloom0 * (1 - k); if (O.bs) { bscrPlaceAt(O.bs, { x: 0, y: 0, w: W, h: H }, k); bscrUpdate(O.bs, w.t, dt); } } }
    if (st.close && typeof openPanelSay === 'function') { let now = null; try { now = T && !O.broken && typeof T.now === 'function' ? T.now() : null; } catch (e) { now = null; } openPanelSay(st, O.phase === 'beats' && O.talk && O.seq[O.bi] === 'airlock', now, !!(T && !O.broken)); } // the panel by the airlock is awake only while the ship's welcome is up (src/openpanel.js)
    openingPaint(O.m, dt);
    if (h.layer && h.layer.list) h.layer.list.forEach(o => { if (o && o.scrollFactorX === 0 && typeof o.setScrollFactor === 'function') o.setScrollFactor(1); }); // (the talk's box is in the walk's layer: what is in a layer is not seen by the window fill, src/fillwindow.js fillSeen, so a thing fixed to the screen there would sit half a screen off)
    if (O.phase === 'zoom') { if (st.phase === 'in') { if (O.skip) openingBrief(w, h); else { O.phase = 'beats'; openingBeat(w, h); } } return; }
    if (O.phase === 'beats') {
      if (O.skip) { openingBrief(w, h); return; }
      if (!O.talk) { if (S.settled()) { O.talk = true; O.held = 0; if (T) { try { T.enter(h, O.seq[O.bi]); } catch (e) { O.broken = true; } } } return; }
      O.held += dt; let over = false;
      if (T && !O.broken) { try { T.update(openingVoiceDt(T, dt)); over = !!T.done(); } catch (e) { over = true; } } else over = O.held >= OPENING.hold;
      if (over) openingBeat(w, h);
      return;
    }
    if (O.phase === 'out') {
      if (O.skip || S.settled()) { openingBrief(w, h); return; }
      const R = openingScreen(false); if (R && R.a > 0 && openingBoard(w, h)) { bscrPlaceAt(O.bs, R.rect, R.a); bscrUpdate(O.bs, w.t, dt); } // going in: the real board comes up ON the glass as it grows, at the glass's own place and size
    }
  },
  skip() { return 'stay'; },
  done(w) { return !!(w.op && w.op.over); },
  leave(w, h) {
    const s = h && h.scene, O = w.op || {}, T = openingTalk();
    if (T && T.leave) { try { T.leave(); } catch (e) {} }
    openingQuiet();
    if (typeof genieIntroLeave === 'function') genieIntroLeave(O); // (the video opening lets go of its file)
    if (s && s.hint && typeof s.hint.setVisible === 'function') s.hint.setVisible(true);
    if (s && O.took) { if (O.keys) s.onKey = O.keys; else delete s.onKey; O.took = false; }
    if (s && s.input && O.ptr && typeof s.input.off === 'function') { s.input.off('pointerdown', O.ptr); s.input.off('pointermove', O.mv); if (s.input.setDefaultCursor) s.input.setDefaultCursor('default'); }
    if (O.bs && typeof bscrUnmount === 'function') bscrUnmount(O.bs);
    O.bs = null; if (OPENSTAGE.st) OPENSTAGE.reset();
  }
});
