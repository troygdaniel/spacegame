// ---------- The walk-in scene 'landing': coming home after a win (card space-game-walkin-landing-and-loss, on the spine of card space-game-walkin-spine; Troy, 1 Dec 2026) ----------
// About ten seconds after a win, SEEN FROM ABOVE like the flight and the launch (Troy: "the 2d top down view would be better.. so the transition and mental model holds"): the carrier comes in on the lane toward the lit mouth of the station's bay,
// the flight-control line, the guided glide in with the lane's lights running past, the pad, the clamps swinging in and latching, the engines winding down, the bridge lighting and the ready room's door in the bay's back wall opening on its light.
// Drawn with shapes only (no pictures), in the game's own colours. The bay is src/walkbay.js (the launch's picture, played backwards); the rules and every number are src/walkland.js (pure). The spine's skip key, hint and switch are the spine's (src/walkin.js, docs/WALKIN.md).
// the order, the skip key (Enter or Space), the hint and the switch are the spine's (src/walkin.js, docs/WALKIN.md); this file is the one shape the spine asks of a scene (enter, update, skip, done, leave).
// What the ready room is told: w.ctx.reaction (walkLandReaction: mood clean, losses or close), set by the Campaign scene when it starts the walk (homeAfterWin).
//   walkLandDraw(g, st, vars, t)   draws one frame of the landing into a Phaser Graphics: st is walkLandAt(ms), t the clock in ms (the lights' beat)
// the picture is src/walkbay.js (the station's bay from above, the one the launch uses: 3-GEN); this file adds what only the landing has: the door of the ready room in the bay's back wall, opening on its light
function walkLandDoor(g, st, d) { // world px: the back wall of the bay is at x = hull.back + 60; the door is in it, two halves that slide apart on a warm light that spills onto the floor
  if (d <= 0) return; const B = WALKBAY, wx = B.hull.back + 60, A = st.alpha === undefined ? 1 : st.alpha;
  walkBayRect(g, st, wx - 8, -26, wx + 2, 26, 0xfff0c8, A * (0.5 + 0.5 * d)); // the light in the doorway
  walkBayRect(g, st, wx + 2, -22 * d - 4, wx + 2 + 70 * d, 22 * d + 4, 0xffe2a8, A * 0.22 * d); // the light on the floor
  walkBayRect(g, st, wx - 8, -26, wx + 2, -26 + 26 * (1 - d), 0x39485a, A); walkBayRect(g, st, wx - 8, 26 - 26 * (1 - d), wx + 2, 26, 0x39485a, A); // the two halves, closing the doorway as they slide
  walkBayRect(g, st, wx - 9, -28, wx + 3, -26, 0x8fa3b5, A); walkBayRect(g, st, wx - 9, 26, wx + 3, 28, 0x8fa3b5, A); // the frame
}
function walkLandDraw(g, st, vars, t, stars, host) {
  if (host) { st.scene = host.scene; st.layer = host.layer; }
  g.clear(); const T = st.td, o = { scene: st.scene, layer: st.layer, ease: T.zoom, shipAlpha: 1 - st.fade, camX: T.camX, zoom: T.zoom * walkBayFit(), cx: W / 2, cy: H / 2, mouthX: T.mouthX, lit: T.lit, clamp: T.clamp, beat: t, alpha: 1, flash: T.flash, craftX: T.craftX, speed: T.speed };
  g.fillStyle(0x02060d, 1); g.fillRect(-20, -20, W + 40, H + 40);
  walkBayStars(g, o, stars); walkBayDraw(g, o); walkLandDoor(g, o, st.door); walkBayCraft(g, o);
  if (st.canopy > 0) { const x = walkBayX(o, T.craftX), y = walkBayY(o, 0); g.fillStyle(0xbfeeff, 0.35 * st.canopy); g.fillCircle(x + WALKBAY.craft.len * 0.2 * o.zoom, y, 14 * o.zoom * st.canopy); } // the bridge's light comes up as the engines are off: the cockpit opens
  if (st.fade > 0) { g.fillStyle(0x000000, st.fade); g.fillRect(-20, -20, W + 40, H + 40); }
}


// the scene, in the spine's one shape
walkRegister({
  id: 'landing',
  enter(w, h) {
    if (w.ctx && !w.ctx.reaction && w.ctx.camp) w.ctx.reaction = walkLandReaction(w.ctx.camp); // how the win went, for the ready room's pilot (ctx.camp is the battle that was won: the spine's homeAfterWin)
    if (!h || !h.scene || !h.scene.add || !h.layer) { w.land = { plain: true }; return; } // a host with no Phaser (the spine's node tests): nothing is drawn
    const sc = h.scene, L = w.land = { said: [], seen: {}, vars: walkLandVars(w.ctx && w.ctx.camp ? w.ctx.camp : { level: w.ctx && w.ctx.level, L: { mission: w.ctx && w.ctx.mission } }, null) };
    L.calls = walkLandCalls(L.vars);
    L.stars = []; for (let i = 0; i < 150; i++) L.stars.push({ x: Math.random() * 1280, y: Math.random() * 720, w: 0.6 + Math.random() * 1.2, c: Math.random() < 0.15 ? 0xffd9a0 : 0xdfefff });
    L.g = sc.add.graphics();
    L.cap = sc.add.text(W / 2, 40, '', { fontFamily: 'monospace', fontSize: '22px', color: '#ffb454' }).setOrigin(0.5, 0).setShadow(0, 0, '#ffb454', 8, false, true).setPadding(10, 8, 10, 8);
    [L.g, L.cap].forEach(o => h.layer.add(o));
    sc.cameras.main.setBackgroundColor('#02040a');
  },
  update(w, h, dt) {
    const L = w.land; if (!L || L.plain || !L.g) return;
    const st = walkLandAt(w.t); L.at = st;
    walkLandDraw(L.g, st, L.vars, w.t, L.stars, h);
    L.calls.forEach((c, i) => { if (w.t >= c.at && !L.said[i]) { L.said[i] = true; if (h.say) h.say(c.text); if (typeof shipcompSay === 'function') shipcompSay(c.text, null, { traffic: true }); } }); // the radio, said once each
    L.cap.setText(uiText('walk.land.cap.' + st.id, L.vars));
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
