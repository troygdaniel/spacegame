// ---------- The walk-in scene 'oneshot': the title's cruiser to the briefing, in ONE move (card space-game-title-briefing-one-shot; owner: 9-GEN, the screen is 7-GEN's) ----------
// Troy, 8 Dec 2026: "the first room we zoom into is the same as where the briefing will be held, with the center screen being the briefing screen.. a single transition.. smoother."
// So the Campaign's door from the title does not cut to a corridor and a second room: the camera keeps pushing in (src/titlecruiser.js: the roof over the ready room goes see-through, the room is the one with the briefing table) until the table's lit glass, the CENTRE SCREEN,
// is the whole window, and on that glass the mission list is drawn (src/briefscreendraw.js: bscrMount; nothing lit, click or arrows to pick) and, once a mission is picked, its briefing plays. When the briefing is done the walk goes on to the launch. No cut, no swap: it is one picture.
// Keys: Enter or Space while the camera is still moving brings the screen up at once; Esc is the title; after that every key is the screen's own. A click on a mission tile picks it. Behind CAMP.flags.cruisertitle (the cruiser title); with it off the old order (approach, ready room, briefing) is what plays.
const WALKONE = { dur: 7500, show: [0.78, 0.97] }; // the push in takes dur ms; the screen's picture fades in between these two p
const walkOneShotOn = () => typeof titleCruiserOn === 'function' && titleCruiserOn() && typeof bscrMount === 'function' && typeof titleApproachBuild === 'function';
const walkOneShotAlpha = p => { const k = Math.max(0, Math.min(1, (p - WALKONE.show[0]) / (WALKONE.show[1] - WALKONE.show[0]))); return k * k * (3 - 2 * k); };
walkRegister({
  id: 'oneshot',
  enter(w, h) {
    const s = h.scene, O = w.one = { p: 0, over: false, pic: null, bs: null, keys: null, took: false, ptr: null };
    const pic = O.pic = typeof titleApproachBuild === 'function' ? titleApproachBuild(s) : null;
    if (typeof TITLE_SKY === 'object') { if (!TITLE_SKY.armed) { TITLE_SKY.pos = [0, 0, 0, 0]; TITLE_SKY.at = typeof titleApproachNow === 'function' ? titleApproachNow() : 0; } TITLE_SKY.armed = false; TITLE_SKY.pat = {}; TITLE_SKY.scene = s; TITLE_SKY.on = !!(pic && pic.g && pic.g.__cruiser); } // the title's stars and planet go on under her, drifting by as the camera pushes in (src/titlecruiser.js)
    if (pic && pic.g && h.layer && typeof h.layer.add === 'function') h.layer.add(pic.g);
    if (typeof bscrMount !== 'function' || !s || !s.add) { O.stub = true; return; }
    O.bs = bscrMount(s, { depth: 5, onDone: (pick, how) => { w.briefHow = how; if (pick && w.ctx) { w.ctx.level = pick.level; w.ctx.mission = pick.mission; w.ctx.replay = pick.replay === true; } O.over = true; }, onBack: () => { go(s, 'Title'); } /* (go marks the scene as leaving itself, and does nothing for one already marked: with the mark set here first Esc did nothing and no key worked after it; Troy, 18 Dec 2026) */ });
    if (s.hint && typeof s.hint.setVisible === 'function') s.hint.setVisible(false); // (the host's skip hint says Esc skips all: here Esc is the title, and the screen has its own words)
    O.keys = Object.prototype.hasOwnProperty.call(s, 'onKey') ? s.onKey : null; O.took = true;
    s.onKey = e => { // while the camera moves: Enter or Space brings the screen up at once, Esc is the title; once the screen is up every key is its own
      if (!e || s.leaving || e.repeat) return;
      if (O.p < 1) { if (walkSkipKey(e.code)) w.t = Math.max(w.t, WALKONE.dur); else if (walkAllKey(e.code)) go(s, 'Title'); return; }
      bscrKeyDown(O.bs, e.code);
    };
    if (s.input && typeof s.input.on === 'function') { O.ptr = p => { if (O.p >= WALKONE.show[0]) bscrPointer(O.bs, p.worldX != null ? p.worldX : p.x, p.worldY != null ? p.worldY : p.y); }; s.input.on('pointerdown', O.ptr); O.mv = p => { if (O.p >= WALKONE.show[0]) { const hot = bscrPointerMove(O.bs, p.worldX != null ? p.worldX : p.x, p.worldY != null ? p.worldY : p.y); if (s.input.setDefaultCursor) s.input.setDefaultCursor(hot ? 'pointer' : 'default'); } }; s.input.on('pointermove', O.mv); }
  },
  update(w, h, dt) {
    const O = w.one; if (!O || O.stub) return;
    O.p = Math.min(1, w.t / WALKONE.dur);
    const c = O.pic && O.pic.g ? titleApproachPaint(O.pic.g, O.p, W, H) : null;
    if (c && O.bs) { bscrPlaceAt(O.bs, titleCruiserScreenRect(c), walkOneShotAlpha(O.p)); bscrUpdate(O.bs, w.t, dt); }
  },
  skip(w) { return 'stay'; },
  done(w) { return !!(w.one && (w.one.over || (w.one.stub && w.t >= WALKIN.stubMs))); },
  leave(w, h) {
    const s = h && h.scene, O = w.one || {};
    if (typeof TITLE_SKY === 'object') { TITLE_SKY.on = false; TITLE_SKY.scene = null; TITLE_SKY.pat = {}; }
    if (s && s.hint && typeof s.hint.setVisible === 'function') s.hint.setVisible(true);
    if (s && O.took) { if (O.keys) s.onKey = O.keys; else delete s.onKey; O.took = false; }
    if (s && s.input && O.ptr && typeof s.input.off === 'function') { s.input.off('pointerdown', O.ptr); if (O.mv) s.input.off('pointermove', O.mv); if (s.input.setDefaultCursor) s.input.setDefaultCursor('default'); }
    if (O.bs && typeof bscrUnmount === 'function') bscrUnmount(O.bs);
    O.bs = null;
  }
});
