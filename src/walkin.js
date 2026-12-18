// ---------- The walk-in: the order of the scenes between the title and the cockpit (card space-game-walkin-spine; Troy, 1 Dec 2026: "just like X-Wing") ----------
// THE ORDER, every time the game starts: TITLE (the existing Title scene, the carrier in space) > APPROACH > READY ROOM (stays until the player chooses the briefing) > BRIEFING > LAUNCH from the seat > the mission.
// After a WIN: LANDING > READY ROOM > BRIEFING > LAUNCH > the next mission. After a LOSS: Retry > LAUNCH (its short form) > the mission. This file is the SEQUENCER: pure rules, no Phaser, tested in plain Node (tests/walkin.mjs).
// The Phaser scene that shows it is src/walkinscene.js (the scene 'WalkIn'); each walk scene is its own file with one shape and registers itself:
//   walkRegister({ id, enter(w, h), update(w, h, dt), skip(w, h), done(w, h) -> bool, leave(w, h)? })
//     w  the walk: { event, steps, i, t (ms in this scene), ctx, done, target, log }       h  the host: what a scene draws on (the WalkIn scene's helpers; a plain object in a test)
//   h.handOff(sceneKey, data)  a LAST scene (the launch) may give the screen to a Phaser scene of its own: the host starts it with data (walkTarget(w) is the mission's start data) and the walk is over without starting the Campaign itself: the scene starts it (w.handedOff)
//   enter  the scene starts (draw it);  update  every frame, dt in ms;  skip  the skip key was pressed (finish quickly: the sequencer goes on at once; return 'stay' to keep the scene on screen, a scene that steps on each press: the briefing's beats);  done  true when the scene is over by itself;  leave  optional, as it ends.
// A scene that is not registered is skipped (logged), so the walk never stops on a missing piece; every scene has a STUB (walkStub) that shows its name and is done after WALKIN.stubMs.
// THE SKIP KEY: Enter or Space ends the scene on screen; Esc ends the walk and flies. THE SWITCH: walkinOn(): ?walkin=0 (0, off, no, false) turns the whole walk off, so does the N panel's row (CAMP.flags.walkin);
// off, the ready room (src/camphubscene.js) and the briefing are what they were. ON for every browser, a driven one too (since 1 Dec 2026, 17:15: the player-looks Chrome batch must run on what Troy plays); the node harness (nodeGame) has it off unless it asks for the table's.
// The hand-over INTO the mission is walkTarget(w): the data the Campaign scene starts with, via 'retry' (straight to the flight: no story card, no mission card: the walk was the story). Docs: docs/WALKIN.md.
const WALKIN = {
  addr: 'walkin',                                  // the address's name for the switch: ?walkin=0 (0, off, no, false) is off, ?walkin=1 (1, on, yes, true) is on
  order: {                                         // the scenes of each way in, by id
    start: ['approach', 'readyroom', 'briefing', 'launch'],     // the game starts (the title's Campaign door)
    won: ['landing', 'readyroom', 'briefing', 'launch'],        // a mission is won: home, a reaction, the next briefing, the next launch
    room: ['readyroom', 'briefing', 'launch'],          // back in the ready room with no win (a lost mission left, K on the pause card, a new level): the room, then as after any room (walkRoomWay, below)
    retry: ['launch']                              // a mission is lost (or restarted): straight back to the cockpit, the launch in its short form (w.ctx.short is true)
  },
  skip: ['Enter', 'NumpadEnter', 'Space'],         // the keys that end the scene on screen
  all: ['Escape'],                                 // the key that ends the whole walk
  grace: 250,                                      // ms at the start of a scene in which a skip key does nothing (the press that began the walk must not skip its first scene)
  stubMs: 1000,                                    // how long a stub shows its name
  forced: null, memo: { s: null, v: null },        // a test's walkinSet; the address, read once
  scenes: {}                                       // id -> the scene (walkRegister)
};

// ---- the switch ----
function walkinAddrVal(search) { // what the address says (addrSwitch, src/common.js): null when ?walkin is not there or says nothing known, true for on, false for off; the last one counts
  try {
    const own = typeof search !== 'string', s = own ? (typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '') : search, M = WALKIN.memo;
    if (own && M.s === s) return M.v;
    let v = null;
    s.replace(/^[?#]/, '').split('&').forEach(p => { const eq = p.indexOf('='), k = (eq < 0 ? p : p.slice(0, eq)).trim().toLowerCase(); if (k === WALKIN.addr) v = addrSwitch(eq < 0 ? '' : p.slice(eq + 1)); });
    if (own) { M.s = s; M.v = v; }
    return v;
  } catch (e) { return null; }
}
function walkinSet(on) { WALKIN.forced = on === null || on === undefined ? null : !!on; return walkinOn(); } // the tests' and the tools' way
function walkinOn() { // a test's walkinSet, then the address (?walkin=0 or =1), then the table's switch (CAMP.flags.walkin, ON)
  if (WALKIN.forced !== null) return WALKIN.forced;
  const a = walkinAddrVal(); if (a !== null) return a;
  return typeof campFlag === 'function' && !!campFlag('walkin');
}

// ---- the scenes ----
function walkRegister(scene) { if (scene && typeof scene.id === 'string') WALKIN.scenes[scene.id] = scene; return scene; }
// a stub: the scene's name (content text walk.<id>.name) on the screen, over by itself after WALKIN.stubMs, a skip key ends it. Each scene's file registers its stub until its owner replaces it.
function walkStub(id) {
  return {
    id, stub: true,
    enter(w, h) { if (h && h.title) h.title(uiText('walk.' + id + '.name'), uiText('walk.step', { n: w.i + 1, m: w.steps.length })); },
    update() {}, skip() {}, done(w) { return w.t >= WALKIN.stubMs; }, leave() {}
  };
}

// ---- the walk ----
// event: 'start', 'won' or 'retry' (anything else is 'start'); ctx: what the mission needs: { level, mission, techs, replay }; the ready room and the briefing read ctx too (ctx.reaction: how the last mission went, for a pilot's line)
function walkNew(event, ctx) {
  const ev = WALKIN.order[event] ? event : 'start', c = Object.assign({ level: 1, mission: 0, techs: [], replay: false }, ctx || {});
  if (ev === 'retry') c.short = true; // the launch in its short form (about 5 s instead of about 12)
  let steps = WALKIN.order[ev].slice(); if (c.noLanding) steps = steps.filter(id => id !== 'landing'); // the landing was shown by a Phaser scene of its own before the walk (5-GEN's WalkLand: it starts walkGo(scene, 'won', { noLanding: true, reaction }) when it is done)
  if (ev === 'start' && typeof walkOneShotOn === 'function' && walkOneShotOn()) steps = ['oneshot', 'launch']; // the cruiser title: one move from her roof to the centre screen (src/walkoneshot.js) in place of the approach, the ready room and the briefing
  const opening = ev === 'start' && typeof openingOn === 'function' && openingOn(); if (opening) steps = ['opening', 'launch']; // THE OPENING (src/walkopening.js; play lane only): one shot from the title's cruiser to the centre screen, the crew met on the way
  if (ev === 'start' && !opening && typeof walkCrewDue === 'function' && walkCrewDue(c) && steps.indexOf('launch') >= 0) steps.splice(steps.indexOf('launch'), 0, 'crew'); // MEET THE CREW (src/walkcrew.js; card space-game-meet-the-crew, play lane only): once, after the briefing and before the launch
  if (typeof corridorSteps === 'function') steps = corridorSteps(ev, steps, c); // A CORRIDOR SCENE AT A MISSION CHANGE (src/corrscene.js; play lane only): after a win, where one is due, its step goes in before the briefing; nothing due, the same steps
  if (typeof briefRoomSteps === 'function') steps = briefRoomSteps(ev, steps, c); // THE ROOM AFTER THE BRIEFING (src/briefroom.js; play lane only): Mission 1.1's two private lines are said in the briefing room, before the launch; off, or on a page that cannot draw it, the same steps
  return { event: ev, steps, i: -1, t: 0, ctx: c, done: false, target: null, log: [] };
}
const walkCur = w => (w && !w.done && w.i >= 0 && w.i < w.steps.length ? WALKIN.scenes[w.steps[w.i]] || null : null);
const walkId = w => (w && !w.done && w.i >= 0 && w.i < w.steps.length ? w.steps[w.i] : '');
// the data the Campaign scene is started with when the walk is over
const walkTarget = w => Object.assign({ level: w.ctx.level, mission: w.ctx.mission, techs: Array.isArray(w.ctx.techs) ? w.ctx.techs.slice() : [], via: 'retry', replay: w.ctx.replay === true, walkin: true }, w.ctx.bay ? { bay: w.ctx.bay } : {}); // walkin: true tells the Campaign scene the walk brought it here (no story card, no mission card)
function walkLeave(w, h) { const s = walkCur(w); if (s && typeof s.leave === 'function') { try { s.leave(w, h); } catch (e) { w.log.push('leave ' + walkId(w) + ' threw: ' + String(e && e.message || e).slice(0, 80)); } } }
// go on to the next scene that is there (a scene that is not registered, or that throws as it starts, is passed over); at the end the walk is done and has its target
function walkNext(w, h) {
  if (w.done) return w;
  walkLeave(w, h);
  for (;;) {
    w.i++; w.t = 0;
    if (w.i >= w.steps.length) { w.done = true; w.target = walkTarget(w); w.log.push('done'); return w; }
    const id = w.steps[w.i], s = WALKIN.scenes[id];
    if (!s) { w.log.push('missing ' + id); continue; }
    if (h && typeof h.reset === 'function') h.reset(id);
    try { s.enter(w, h); w.log.push('enter ' + id); return w; } catch (e) { w.log.push('enter ' + id + ' threw: ' + String(e && e.message || e).slice(0, 80)); }
  }
}
// every frame: time goes on in the scene, it updates, and when it says it is done the next one starts
function walkTick(w, h, dt) {
  if (w.done) return w;
  if (w.i < 0) return walkNext(w, h);
  const s = walkCur(w); if (!s) return walkNext(w, h);
  w.t += Math.max(0, +dt || 0);
  let over = false;
  try { if (typeof s.update === 'function') s.update(w, h, dt); over = !!s.done(w, h); } catch (e) { w.log.push('update ' + walkId(w) + ' threw: ' + String(e && e.message || e).slice(0, 80)); over = true; } // a scene that breaks ends itself: the walk goes on
  return over ? walkNext(w, h) : w;
}
// the skip key: the scene on screen ends now (after its grace); true when it did
function walkSkip(w, h) {
  if (w.done || w.i < 0 || w.t < WALKIN.grace) return false;
  const s = walkCur(w); let r = null; if (s && typeof s.skip === 'function') { try { r = s.skip(w, h); } catch (e) { w.log.push('skip ' + walkId(w) + ' threw'); } }
  if (r === 'stay') { w.log.push('stay ' + walkId(w)); return true; } // the scene used the press itself (a step of its own) and stays; its time goes on
  w.log.push('skip ' + walkId(w)); walkNext(w, h); return true;
}
// Esc: the whole walk ends now and the mission starts
function walkSkipAll(w, h) {
  if (w.done) return false;
  walkLeave(w, h); w.log.push('skipall'); w.i = w.steps.length; w.done = true; w.target = walkTarget(w); return true;
}
const walkSkipKey = code => WALKIN.skip.indexOf(code) >= 0;
const walkAllKey = code => WALKIN.all.indexOf(code) >= 0;

// ---- the ways in (the scenes of the game call these) ----
// what the walk needs from the save: the mission that is next, its techs, how the last one went
function walkCtxFor(P) {
  const nx = typeof campHubNext === 'function' ? campHubNext(P) : { level: 1, i: 0 };
  return { level: nx.level, mission: nx.i, techs: P && Array.isArray(P.techs) ? P.techs.slice() : [], replay: false };
}
// THE WAY TO THE READY ROOM IS THE WALK'S ROOM (Troy, 18 Dec 2026: "takes us to the ready room .. but its the old one. remove?"): with the walk-in and the room's new look on (CAMP.flags.readyroom, ?readyroom=0), a scene that goes to
// the ready room outside a win (a lost mission's Esc, K on the pause card, the start of a new level) goes to the walk's room, not to the old card over the hangar (the scene 'CampHub' with no walk). The old card is not gone: with
// either switch off it is the room as before, and a dock at a station keeps its own.
const walkRoomWay = () => typeof walkinOn === 'function' && walkinOn() && typeof readyRoomOn === 'function' && readyRoomOn();
// start the walk from a scene of the game (the title's Campaign door, the won card's way home): the scene fades out and the WalkIn scene starts
function walkGo(scene, event, ctx) {
  if (event === 'start' && typeof campFlownClear === 'function') campFlownClear(); // coming in from the title: no mission was just flown (src/campaign.js), so the ctx a caller made before this stands
  const c = ctx || walkCtxFor(typeof campProgressLoad === 'function' ? campProgressLoad() : null);
  if (event === 'won' && c.camp && typeof slipdockStayed === 'function' && slipdockStayed(c.camp)) c.noLanding = true; // the three were in the hull when it ended (src/slipdock.js): no docking to show
  if (event === 'won' && !c.reaction && c.camp && typeof walkLandReaction === 'function') c.reaction = walkLandReaction(c.camp); // how the win went, for the ready room's pilot: the landing scene told it on entering, and the rear dock now plays that step (noLanding), so it is told here, before the walk starts
  if (event === 'won' && !c.noLanding && scene && scene.camp && typeof bayViewStart === 'function' && bayViewStart(scene, 'dock', c)) return; // the rendered bay (src/bayview.js): the three come home into it, then the walk goes on
  if (event === 'won' && !c.noLanding && scene && scene.camp && typeof rbayStart === 'function') { if (typeof scene.hideCard === 'function') scene.hideCard(); if (rbayStart(scene, 'dock', () => walkGo(scene, 'won', Object.assign({}, c, { noLanding: true })))) return; } // the landing step is played by the flight's own scene (card space-game-rear-dock-topdown, src/rearbaydraw.js): the pilots dock at the cruiser's stern, then the walk goes on at the ready room
  if (event === 'start' && scene && scene.openTitle && scene.scene && typeof scene.scene.start === 'function' && typeof openingOn === 'function' && openingOn()) { scene.leaving = true; OPENSTAGE.startZoom(!!c.openSkip); scene.scene.start('WalkIn', { event, ctx: c, cut: true }); return; } // the opening's title into its shot: the same picture goes on, no fade (src/walkopening.js)
  if (event === 'start' && scene && scene.carrier && scene.scene && typeof scene.scene.start === 'function' && typeof walkOneShotOn === 'function' && walkOneShotOn()) { scene.leaving = true; if (typeof TITLE_SKY === 'object' && scene.s1 && scene.s2) { TITLE_SKY.pos = [scene.s1.tilePositionX, scene.s1.tilePositionY, scene.s2.tilePositionX, scene.s2.tilePositionY]; TITLE_SKY.at = typeof titleApproachNow === 'function' ? titleApproachNow() : 0; TITLE_SKY.armed = true; } scene.scene.start('WalkIn', { event, ctx: c, cut: true }); return; } // the title's Campaign door into the one-shot push-in: the same cruiser, the same clock, so no fade out and no fade in (a black dip read as a page refresh; card space-game-polish-title-to-room)
  go(scene, 'WalkIn', { event, ctx: c });
}
