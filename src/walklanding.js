// ---------- The walk-in scene 'landing': coming home after a win (card space-game-walkin-landing-and-loss, on the spine of card space-game-walkin-spine; Troy, 1 Dec 2026) ----------
// About ten seconds after a win, SEEN FROM ABOVE like the flight and the launch (Troy: "the 2d top down view would be better.. so the transition and mental model holds"): the carrier comes in on the lane toward the lit mouth of the station's bay,
// the flight-control line, the guided glide in with the lane's lights running past, the pad, the clamps swinging in and latching, the engines winding down, the bridge lighting and the ready room's door in the bay's back wall opening on its light.
// Drawn with shapes only (no pictures), in the game's own colours. The bay is src/walkbay.js (the launch's picture, played backwards); the rules and every number are src/walkland.js (pure). The spine's skip key, hint and switch are the spine's (src/walkin.js, docs/WALKIN.md).
// the order, the skip key (Enter or Space), the hint and the switch are the spine's (src/walkin.js, docs/WALKIN.md); this file is the one shape the spine asks of a scene (enter, update, skip, done, leave).
// What the ready room is told: w.ctx.reaction (walkLandReaction: mood clean, losses or close), set by the Campaign scene when it starts the walk (homeAfterWin).
//   walkLandDraw(g, st, vars, t)   draws one frame of the landing into a Phaser Graphics: st is walkLandAt(ms), t the clock in ms (the lights' beat)
// the picture is 3-GEN's and 9-GEN's (src/walkslotpaint.js paints the bay, the station and the ship from the frame walkLandSlot gives, the launch's own painter, played the other way); this file adds what only the landing has: the door of the ready
// room in the bay's right wall near the pad, two halves that slide apart on a warm light. Drawn after the painter, with its camera (the same maths: wslCam, wslProject), and only while the eye is inside the bay.
const WALK_LAND_DOOR = { x0: -16.7, x1: -15.6, y: -0.847, h: 0.62 }; // L: the door in the wall beside the pad (the wall at y = -half; the ship's nose stands at -15.5)
function walkLandQuad(ctx, cam, pts, fill, w, h) { const q = pts.map(p => wslProject(cam, p, w / 2, h / 2)); if (q.some(a => !a)) return; ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) ctx.lineTo(q[i][0], q[i][1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
function walkLandDoor(ctx, f, door, o) { // door 0 (shut) to 1 (open)
  const cm = f.cam, cam = wslCam(cm.T, cm.theta, cm.phi, cm.dist0 + (wslEndDist(o.endPx) - cm.dist0) * cm.e); if (cam.C[0] >= WALKLAUNCH.bay.slot) return;
  const D = WALK_LAND_DOOR, xm = (D.x0 + D.x1) / 2, hw = (D.x1 - D.x0) / 2, y = D.y, H = D.h, span = hw * door, w = o.w, h = o.h;
  walkLandQuad(ctx, cam, [[D.x0 - 0.04, y, 0.01], [D.x1 + 0.04, y, 0.01], [D.x1 + 0.04, y, H + 0.04], [D.x0 - 0.04, y, H + 0.04]], '#6585a6', w, h); // the frame
  walkLandQuad(ctx, cam, [[D.x0, y + 0.003, 0.02], [D.x1, y + 0.003, 0.02], [D.x1, y + 0.003, H], [D.x0, y + 0.003, H]], door > 0 ? 'rgb(' + Math.round(150 + 105 * door) + ',' + Math.round(130 + 100 * door) + ',' + Math.round(90 + 78 * door) + ')' : '#1d2a3a', w, h); // the light in the doorway
  walkLandQuad(ctx, cam, [[D.x0, y + 0.006, 0.02], [xm - span, y + 0.006, 0.02], [xm - span, y + 0.006, H], [D.x0, y + 0.006, H]], '#39485a', w, h); walkLandQuad(ctx, cam, [[xm + span, y + 0.006, 0.02], [D.x1, y + 0.006, 0.02], [D.x1, y + 0.006, H], [xm + span, y + 0.006, H]], '#39485a', w, h); // the two halves
  if (door > 0) wslGlow(ctx, cam, [xm, y + 0.05, 0.05], 0.55, '255,226,168', 0.5 * door, { w, h }, { faces: 0, glows: 0 }, 0.6); // the light on the deck
}
function walkLandDraw(ctx, st, o) { // one frame of the landing into the canvas context (transparent where nothing is drawn); st is walkLandAt(ms)
  walkSlotPaint(ctx, st.fr, { plan: { clamp: null }, w: o.w, h: o.h, endPx: o.endPx, cr: o.cr || null });
  walkLandDoor(ctx, st.fr, st.door, o);
}


// the scene, in the spine's one shape
walkRegister({
  id: 'landing',
  enter(w, h) {
    if (w.ctx && !w.ctx.reaction && w.ctx.camp) w.ctx.reaction = walkLandReaction(w.ctx.camp); // how the win went, for the ready room's pilot (ctx.camp is the battle that was won: the spine's homeAfterWin)
    if (!h || !h.scene || !h.scene.add || !h.layer) { w.land = { plain: true }; return; } // a host with no Phaser (the spine's node tests): nothing is drawn
    const sc = h.scene, L = w.land = { said: [], seen: {}, vars: walkLandVars(w.ctx && w.ctx.camp ? w.ctx.camp : { level: w.ctx && w.ctx.level, L: { mission: w.ctx && w.ctx.mission } }, null) };
    L.calls = walkLandCalls(L.vars);
    const stars = sc.add.graphics(); for (let i = 0; i < 150; i++) { stars.fillStyle(Math.random() < 0.15 ? 0xffd9a0 : 0xdfefff, 0.5 + Math.random() * 0.4); stars.fillCircle(Math.random() * W, Math.random() * H, 0.6 + Math.random() * 1.2); } // (not part of the simulation: the stars need no seed)
    if (sc.textures.exists('walkslotland')) sc.textures.remove('walkslotland'); // a landing played again makes its canvas anew
    L.cv = sc.textures.createCanvas('walkslotland', W, H); L.ctx = L.cv.getContext('2d'); L.pic = sc.add.image(0, 0, 'walkslotland').setOrigin(0);
    L.endPx = typeof walkBayShipLen === 'function' && typeof walkBayZc === 'function' ? walkBayShipLen(walkBayZc(1)) : 110; // the pixels a ship length is at the flight's start zoom: where the landing starts (and the launch ends)
    L.cr = null; if (typeof walkCruiserOn === 'function' && walkCruiserOn('landing') && typeof walkCruiserGeo === 'function') { const g = walkCruiserGeo(typeof campZoomStart === 'function' ? campZoomStart() : 0.8); L.endPx *= g.hf > 0 ? g.hf : 0.54; L.cr = walkCruiserBody(g); } // (the cruiser's landing, card space-game-cruiser-from-intro: the flown fighter comes home into the cruiser's side bay: a ship length is its)
    L.black = sc.add.rectangle(W / 2, H / 2, W + 40, H + 40, 0x000000, 1).setAlpha(0);
    [stars, L.pic, L.black].forEach(o => h.layer.add(o));
    sc.cameras.main.setBackgroundColor('#02040a');
  },
  update(w, h, dt) {
    const L = w.land; if (!L || L.plain || !L.ctx) return;
    const st = walkLandAt(w.t); L.at = st;
    walkLandDraw(L.ctx, st, { w: W, h: H, endPx: L.endPx, cr: L.cr }); L.cv.refresh(); L.black.setAlpha(st.fade);
    L.calls.forEach((c, i) => { if (w.t >= c.at && !L.said[i]) { L.said[i] = true; if (h.say) h.say(c.text); if (typeof shipcompSay === 'function') shipcompSay(c.text, null, { traffic: true }); } });
    const once = (k, fn) => { if (!L.seen[k]) { L.seen[k] = true; fn(); } }; // the landing's sounds (the game's own): thrusters, a chime on guidance, the pad's tick, the clamps' heavy latch, the engines winding down, the canopy's hiss, the door
    if (st.id === 'approach') once('a', () => sfx('thrusters'));
    if (st.id === 'glide') once('g', () => { beep(880, 0.08, 'sine', 0.04, 240); beep(1320, 0.1, 'sine', 0.03, 0); });
    if (st.id === 'pad') once('p', () => { sfx('thrusters'); sfx('tick'); });
    if (st.id === 'clamps') { once('c0', () => beep(220, 0.9, 'sawtooth', 0.03, -150)); if (st.p > 0.4) once('c1', () => { sfx('dock'); h.scene.cameras.main.shake(180, 0.004); }); } // the thud, and the hull shakes once
    if (st.id === 'canopy') once('k', () => beep(300, 0.4, 'triangle', 0.03, 260));
    if (st.id === 'door') once('d', () => { sfx('dash'); beep(600, 0.1, 'sine', 0.03, 0); });
  },
  skip() { }, // the sequencer goes on at once: the landing ends where it is
  done(w) { return w.t >= walkLandPlan().total; },
  leave(w) { w.land = null; } // the layer is emptied by the host (h.reset): nothing of this landing stays
});
