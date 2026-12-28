// ---------- THE FLOW of Mission 1's new story: which radio scene is spoken when (cards space-game-night-8dec, 7-GEN; Troy, 8 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// The script (the story notes, mission-1-script.md) is cut into scenes; a scene is a list of lines as DATA (who, text, gap, shot, do: the engine of src/m1scene.js plays them with the recorded voices through the radio) and a `when`: the moment it is due. A radio scene
// is spoken over the flight: nothing is held, he keeps the stick, Enter skips it. The cinematic ones (the hail, src/m1story.js; Blake's torpedo, the jump, the President, the ship, the wreck) take the stick and have bars. Scenes are spoken ONE AT A TIME, in the order they came due; one
// that comes due while another is on stage waits its turn (a queue), and none is begun while the hail's quiet or its cinematic is running, and one on stage when the hail begins is let go (the hail takes the screen). A game begun late (the quick loop's beats, a save) skips what is already past: the first look marks every scene that is due then as done, unspoken.
// THE TIMELINE (card space-game-m1-timing; Troy, 8 Dec 2026): nothing hostile comes by the road or the clock. The two waves of the mission (the miner's pirates, the ambush) start on CUES that this file fires (`go` on a scene: at its first line; `fires`: between scenes), so every fight begins on a line or on the end of one, and none begins
// while a scene is on stage or on top of a fight that is not over. A line may give an ORDER (`do`: pim, bite, escort: the miner's errand, src/m1story.js); an order whose line was never reached (a scene cut short) is given when the scene ends.
//   when: { t: s }  the battle's clock     { lane: x }  the share of the road the transport has flown     { beat: 'distress' } / { ambush: true }  a wave of the level's row has started     { after: 'id' }  the scene named has ended     { fight: true }  the hail is over
//   a scene with `trust: 'kills'` has a cooler version (`cold`, lines with no recording yet) for a game in which no hostile has been destroyed since the fight began: the escorts' warmth is what the pilots have done for them
//        { pimFar: px, pimWait: s } Pim is that far from the transport (or that many seconds have passed)    { clear: true } no hostile is alive    a scene's `needs: 'pim'` is spoken only while Pim is on his errand, `gate: 'hail'` holds the hail till it is said
//   plus  secs: s   that long after it (the wave's start, the scene's end, the fight's start; the clock for t)
//   m1flowStep(C, dt)        each tick, from m1storyStep (only in a battle the overlay marked, C.m1)       m1flowBusy(C)       a scene is on stage or the hail has the radio           m1flowSilence(C, key)    true for the one-line radio events the scenes replace (campSay asks)
//   m1flowDue(C, F, sc)      PURE: is this scene due                                                      m1flowRow(C, w)     the index of the wave of the level's row a `when` names (-1 when there is none)
const M1FLOW = {
  tests: { unmanned: C => C.ships.some(u => u.unmanned && u.hp > 0 && !u.farContact) },
  silence: ['camp.say.patrolleave', 'camp.say.distress', 'camp.say.rimambush', 'camp.say.transport', 'camp.say.miner.short', 'camp.say.miner.all', 'camp.say.miner.bait', 'camp.say.thanks', 'camp.say.sight', 'camp.say.pirate.run'],   // the old one-line events the script's scenes replace (the new escorts never turn back; the miner's call, the ambush and the miner's thanks are spoken; the old "under way", "away at the miner", "the call was bait", contact-call and "a pirate is running" lines are out of place or say what the scenes say)
  fires: [ { id: 'ambush', cue: 'm1ambush', wave: { ambush: true }, when: { after: 'miner', secs: 5, pimFar: 1500, pimWait: 25 } } ],   // the ambush comes out of the rocks when the miner's scene is over and Pim is well away (or, at the latest, 25 s on): never while a scene is on stage
  scenes: [
    { id: 'launch', pos: 0, when: { t: 3 }, bay: true, lines: [{ who: 'Noor', text: 'Wing is clear.' }, { who: 'Pim', text: 'Clear and beautiful. You see that exit?', gap: 0.15 }, { who: 'Hale', text: 'You nearly clipped the clamp.', gap: 0.3 }] },
    { id: 'road', pos: 0.05, when: { after: 'launch', secs: 12 }, lines: [{ who: 'Pim', text: 'Look at the drives on those escorts.' }, { who: 'Noor', text: 'Military plating. Repainted. Badly.', gap: 0.3 }, { who: 'Vance', text: 'Escort lead to cruiser. Keep your fighters off our flank.', gap: 0.9 }, { who: 'Pim', text: 'Friendly.', gap: 0.3 }, { who: 'Hale', text: 'He is paid to be careful. Give him room.', gap: 0.5, do: 'room' }] },
    { id: 'miner', pos: 0.31, when: { after: 'road', secs: 6 }, wave: { beat: 'distress' }, go: 'distress', lines: [{ who: 'Arjun', text: 'Distress call. Pirates closing on a miner nearby.' }, { who: 'Vance', text: "Not my problem. We're staying with the freighter.", gap: 0.7 }, { who: 'Hale', text: 'Fine. Stay with the freighter. Pim, think you can handle this alone? Noor is still waking up.', gap: 0.6, do: 'pim' }, { who: 'Pim', text: 'Alone? Finally.', gap: 0.3 }, { who: 'Miner', text: 'They are cutting into my hull! Hurry!', gap: 0.5, do: 'bite' }, { who: 'Pim', text: 'Hold on, miner. I have got you.', gap: 0.3 }] },
    { id: 'ambush', pos: 0.52, when: { ambush: true, secs: 1 }, wave: { ambush: true }, lines: [{ who: 'Arjun', text: 'Contacts in the rocks. Torpedo boats among them.' }, { who: 'Hale', text: 'Boats first. Noor, stay on me.', gap: 0.4 }, { who: 'Vance', text: 'Stay out of our line, contractor.', gap: 0.5 }, { who: 'Noor', text: 'Odd. The pirates are holding formation.', gap: 0.9 }] }
    ,
    { id: 'safe', pos: 0.5, when: { after: 'ambush', clear: true, secs: 1.5 }, needs: 'pim', skip: 'minerdied', gate: 'hail', lines: [{ who: 'Pim', text: "Miner's safe. I'm walking him back toward Earth.", do: 'escort' }, { who: 'Hale', text: 'Good. Take your time.', gap: 0.5 }] },   // (the last pirate is down, Pim's too: he walks the miner home, and stays with him until Hale calls him in the hail)
    { id: 'minerlost', when: { cue: 'minerdied', secs: 2.5 }, needs: 'pim', noRec: true, lines: [{ who: 'Pim', text: "Hale... the miner didn't make it." }, { who: 'Pim', text: "Noor, come out here and fly with me. I'll lead.", gap: 1.1, do: 'pair' }, { who: 'Noor', text: "On your wing. I'll tell you when you're wrong.", gap: 0.7 }] },   // (the miner is dead, while Pim is on his errand: he says so at once, then asks Noor to fly beside him with him in the lead; Troy, 11 Dec 2026: "the crew should react in character")
    { id: 'fight1', when: { fight: true, secs: 5 }, lines: [{ who: 'Blake', text: 'Escort two, I have a boat on me!' }, { who: 'Hale', text: 'Pim, go. Get that boat off Blake.', gap: 0.5 }] },
    { id: 'unmanned', when: { after: 'fight1', secs: 4, test: 'unmanned' }, noRec: true, lines: [{ who: 'Pim', text: "That one's not talking. The rest won't shut up." }] },   // (the one ship of the mercenaries' nine with nobody in it, while it is still there to be seen: src/m1story.js `unmanned`; it looks like the rest; Arjun's scan at the end finds only that its metal is odd)
    { id: 'fight2', when: { after: 'fight1', secs: 10 }, trust: 'kills', lines: [{ who: 'Blake', text: 'Nice shot, kid. I owe you.' }],   // (the thanks are for a pilot who has helped; one who has not been seen to fire gets a cooler word, which has no recording yet)
      cold: [{ who: 'Blake', text: 'Thanks, contractor. Stay close.' }] },
    { id: 'fight3', when: { after: 'fight2', secs: 8 }, trust: 'kills', lines: [{ who: 'Vance', text: 'Contractor, can you take our left?' }, { who: 'Pim', text: 'Contractor. He asked nicely. We are practically family.', gap: 0.4 }, { who: 'Hale', text: 'Left is ours. Tighten up.', gap: 0.4, do: 'tighten' }],
      cold: [{ who: 'Vance', text: 'Contractor, hold our left.' }, { who: 'Pim', text: 'He did not even say please.', gap: 0.4 }, { who: 'Hale', text: 'Left is ours. Tighten up.', gap: 0.4, do: 'tighten' }] }
  ]
};
const m1flowT = C => (C && C.m1 && C.m1.table) || M1FLOW;   // the scene table of the mission that is on: Mission 1's, or the one a mission of the story hands the flow (Mission 2: src/m2story.js)
const m1flowClock = C => typeof campMissionClock === 'function' ? campMissionClock(C) : C.t / 1000; // seconds on the mission's clock (from the cruiser's arrival at the place, which a quick beat moves back: a jump is seen as one)
function m1flowLane(C) { // how far the transport has flown (a quick beat puts her down the road before the lane has been worked out)
  const f = C.by && C.by['freighter-t1'], k = typeof campLane === 'function' ? campLane(C, 't1') : 0; if (!f || !f.dest || !(f.lane > 0)) return k;
  return Math.max(k, Math.max(0, Math.min(1, 1 - (Math.hypot(f.dest.x - f.x, f.dest.y - f.y) - 90) / f.lane)));
}
const m1flowSilence = (C, key) => !!(C && C.m1 && m1flowT(C).silence.indexOf(key) >= 0);
function m1flowRow(C, w) { // the wave of the level's row that a `when` names: the miner's call (beat: 'distress') or the ambush (ambush: true)
  const ws = (C && C.L && C.L.waves) || [];
  return w.beat ? ws.findIndex(x => x.beat === w.beat) : w.ambush ? ws.findIndex(x => x.ambush) : -1;
}
function m1flowStarted(C, sc) { const w = sc.wave || sc.when || {}, i = w.beat || w.ambush ? m1flowRow(C, w) : -1, st = i >= 0 && C.waves ? C.waves[i] : null; return !!(st && st.started); } // the wave a scene is for has already come out when the game is put there
function m1flowDue(C, F, sc) {
  const w = sc.when || {}, sec = m1flowClock(C), M = C.m1, wait = (w.secs || 0) * (typeof campQuickRoadGap === 'function' ? campQuickRoadGap(C) : 1); let from = 0;   // (wait: the scene's own `secs`; THE ROAD TO THE FIGHT IS QUICK, src/campquickroad.js, CAMP.flags.quickroad: a share of it until first contact. A scene still never starts before the one it comes after has ended)
  if (w.after != null) { if (F.endAt[w.after] == null) return false; from = F.endAt[w.after]; }
  if (w.beat || w.ambush) { const i = m1flowRow(C, w), st = i >= 0 && C.waves ? C.waves[i] : null; if (!st || !st.started) return false; from = st.at; } // (a wave's own clock is the mission's)
  if (w.lane != null && (w.of ? (typeof campLane === 'function' ? campLane(C, w.of) : 0) : m1flowLane(C)) < w.lane) return false;   // (of: the convoy whose road it is; the transport's by default)
  if (w.road != null && !((typeof m11leanRoad === 'function' ? m11leanRoad(C) : 0) >= w.road)) return false;   // (px of road the transport has flown: the lean 1.1's ambush, src/m11lean.js)
  if (w.cue) { const at = C.cues && C.cues[w.cue]; if (at == null) return false; from = Math.max(from, (at - (C.arrivedAt || 0)) / 1000); }   // a cue the story or the level has fired
  if (w.kills != null && (C.kills || 0) < w.kills) return false;
  if (w.test) { const T = m1flowT(C).tests, fn = T && T[w.test]; if (!fn || !fn(C)) return false; }   // a condition of the mission's own, by name (Mission 2's: src/m2story.js)
  if (w.fight) { if (!M || M.hail !== 'fight' || M.fightAt == null) return false; from = M.fightAt; }
  if (w.t != null && sec < w.t) return false;
  if (w.clear && (m1flowT(C).hostiles || m1flowHostiles)(C)) return false;
  if (w.pimFar != null && sec < from + wait + (w.pimWait || 0) && !(typeof m1storyPimFar === 'function' && m1storyPimFar(C, w.pimFar))) return false; // (Pim is far, or the wait is over)
  return sec >= from + wait;
}
const m1flowHostiles = C => C.ships.some(u => u.team === 'alien' && u.hp > 0 && !u.farContact); // a hostile ship is alive (the mercenaries far off the hail's stage do not count)
function m1flowReady(C) { // the scenes that gate the hail ('safe': Pim's report) have been said (or skipped), and none is on stage or waiting
  const F = C && C.m1 && C.m1.flow; if (!F) return true;
  return m1flowT(C).scenes.every(sc => !sc.gate || (F.done[sc.id] && F.cur !== sc.id && F.q.indexOf(sc.id) < 0));
}
// the orders a line gives (its `do`): the miner's errand, in src/m1story.js
function m1flowDo(C, line) {
  if (!line || !line.do) return;
  if (C.m1 && C.m1.m5) { m5storyDo(C, line); return; }   // (Mission 5's)
  if (C.m1 && C.m1.m4) { m4storyDo(C, line); return; }   // (Mission 4's)
  if (C.m1 && C.m1.m3) { if (typeof m3storyDo === 'function') m3storyDo(C, line); return; }   // (Mission 3's)
  if (C.m1 && C.m1.m2) { if (typeof m2storyDo === 'function') m2storyDo(C, line); return; }   // (Mission 2's orders are its own)
  if (line.do === 'pim' && typeof m1deployPimAsk === 'function' && m1deployPimAsk(C)) { /* Mission 1's deploying (src/m1deploy.js): the PLAYER sends Pim; he goes by himself a few seconds on if not */ } else if (line.do === 'pim' && typeof m1storyPimGo === 'function') m1storyPimGo(C); else if (line.do === 'bite' && typeof m1storyBite === 'function') m1storyBite(C); else if (line.do === 'escort' && typeof m1storyPimEscort === 'function') m1storyPimEscort(C); else if (line.do === 'pair' && typeof m1storyPair === 'function') m1storyPair(C);
  else if (line.do === 'sfsave' && typeof storyfixSave === 'function') storyfixSave(C);   // (THE STORY FIXES, src/storyfix.js fix 4: Hale's "Get that boat off Blake." is an order: a boat is on Blake and Pim goes for it)
  else if (line.do === 'tighten' && typeof m1roomTighten === 'function') m1roomTighten(C);   // (Hale's "Tighten up.": Pim comes back in from the wider place, src/m1room.js)
  else if (line.do === 'room' && typeof m1roomGive === 'function') m1roomGive(C);   // (Hale's "Give him room.": Pim's place in a formation is further out from now on, src/m1room.js)
}
function m1flowGive(C, d) { // the orders of the line that is up now, once each; with `all`, those of lines not yet reached (the scene is over, cut short or not)
  if (!d) return; const did = d.did || (d.did = {});
  if (d.now && !did[d.now.text || d.i]) { did[d.now.text || d.i] = true; m1flowDo(C, d.now); }
}
function m1flowFlush(C, d) { if (!d) return; const did = d.did || (d.did = {}); (d.lines || []).forEach((l, k) => { if (l.do && !did[l.text || k]) { did[l.text || k] = true; m1flowDo(C, l); } }); }
const m1flowWarm = C => !!C.m1 && (C.kills || 0) - (C.m1.kills0 || 0) >= 1; // the escorts are warm to a pilot who has shot down a hostile since the fight began
function m1flowBusy(C) { // a scene is on stage, or the hail has the radio (its quiet before, its cinematic)
  const M = C && C.m1; if (!M) return false;
  if (typeof m11slipBusy === 'function' && m11slipBusy(C)) return true;   // (the opening jump of the lean 1.1, src/m11slip.js: no radio scene and no wave begins while it is on)
  return (!!C.m1scene && !C.m1scene.done) || M.hail === 'scene' || M.hail === 'charge';
}
function m1flowEst(lines) { return (lines || []).reduce((a, l) => a + (l.pause != null ? l.pause : (typeof m1sceneRead === 'function' ? m1sceneRead(l) : 3) + (l.gap != null && l.gap > 0 ? l.gap : 0.15) + 0.6), 0); } // about how long a scene takes, read
function m1flowWatch(C) { // a scene the engine never ends (no engine in a headless run, a recording that never loaded) is ended by the battle after twice its time and ten seconds: the story is never stuck
  const d = C.m1scene; if (!d || d.done) return;
  if (d.born == null) { d.born = C.t; d.est = m1flowEst(d.lines); }
  const k = C.m1engine ? [2, 10] : [1, 0.5]; // (with the engine in the page it has its own time, which a slow recording can stretch; with none, in a headless run, the scene takes the time it reads in)
  if ((C.t - d.born) / 1000 > d.est * k[0] + k[1]) d.done = true;
}
function m1flowSim(C, dt) { // no engine in the page (a headless run: the bots, the node tests): the battle tells the scene line by line itself, each line for the time it reads in, so every order a line gives (the torpedo, Blake, the slip) is given
  const d = C.m1scene; if (!d || d.done || (C.m1engine && !d.rvFast)) return;   // (rvFast, src/rvstick.js: a seen cinematic is the clock's, though the flight scene has an engine)
  if (d.simT == null) { d.simT = 0; d.simI = -1; d.simAt = 0.2; }
  d.simT += dt; if (d.simT < d.simAt) return;
  d.simI++; if (d.simI >= d.lines.length) { d.done = true; return; }
  const l = d.lines[d.simI]; d.now = l; d.i = d.simI; d.simAt = d.simT + (l.pause != null ? l.pause + 0.3 : (typeof m1sceneRead === 'function' ? m1sceneRead(l) : 3) + (l.gap != null && l.gap > 0 ? l.gap : 0.15) + 0.4);
}
function m1flowStep(C, dt) {
  const M = C && C.m1; if (!M) return;
  m1flowSim(C, dt); m1flowWatch(C);
  const F = M.flow || (M.flow = { done: {}, endAt: {}, fired: {}, q: [], cur: '', def: null, last: 0 }), sec = m1flowClock(C);
  const T = m1flowT(C);
  if (sec - F.last > 2) T.scenes.forEach(sc => { if (!F.done[sc.id] && (m1flowDue(C, F, sc) || (sc.pos != null && m1flowLane(C) >= sc.pos) || m1flowStarted(C, sc))) { F.done[sc.id] = true; F.endAt[sc.id] = sec; } }); // (a game begun late, or put somewhere (the quick loop's beats), does not speak what is past: the clock jumped between two looks; a scene whose place on the road is behind is past too)
  F.last = sec;
  if (F.cur && C.m1scene && C.m1scene.id === F.cur) m1flowGive(C, C.m1scene); // (the order of the line that is up, once)
  if (F.cur && (!C.m1scene || C.m1scene.id !== F.cur || C.m1scene.done)) { m1flowFlush(C, F.def); F.endAt[F.cur] = sec; F.cur = ''; F.def = null; } // (ended, or taken over by the hail: the orders of the lines not reached are given now)
  T.fires.forEach(fr => { // a wave comes on a cue the story fires between its scenes: never while a scene is on stage or waits, never while the hail has the radio
    if (F.fired[fr.id]) return; const wi = m1flowRow(C, fr.wave); if (wi >= 0 && C.waves[wi] && C.waves[wi].started) { F.fired[fr.id] = true; return; } // (it has come: a game put on past it)
    if (F.cur || F.q.length || m1flowBusy(C) || M.hail === 'quiet') return;
    if (m1flowDue(C, F, fr)) { F.fired[fr.id] = true; if (typeof campCue === 'function') campCue(C, fr.cue); }
  });
  T.scenes.forEach(sc => { if (!F.done[sc.id] && m1flowDue(C, F, sc)) { F.done[sc.id] = true; if (sc.bay && ((typeof startoutOn === 'function' && startoutOn()) || (typeof m11slipIs === 'function' && m11slipIs(C)))) F.endAt[sc.id] = sec + m1flowEst(sc.lines); else F.q.push(sc.id); } }); // (a scene with `bay` is the pilots' talk of the launch they have just flown ("You see that exit?", "You nearly clipped the clamp."). NO LAUNCH AT A MISSION'S START, src/startout.js, Troy, 23 Dec 2026: with that on there was no launch, so it is not said; it counts as ended when it would have been read out, so the scene that comes after it comes when it did)
  if (typeof m1scenePrep === 'function' && sec - (F.prepAt || -9) >= 1) { F.prepAt = sec; T.scenes.filter(sc => !F.done[sc.id]).slice(0, 2).forEach(sc => m1scenePrep(sc.lines)); } // (the recordings of the next two scenes are fetched and decoded ahead, once each: the first line of a scene is not waited for)
  if (F.cur || !F.q.length || m1flowBusy(C) || M.hail === 'quiet') return;
  if (typeof rvstickHold === 'function' && rvstickHold(C, F, sec)) return;   // (review A3, src/rvstick.js: not while he is being hit: 1.5 calm seconds, 8 at most)
  let sc = null; while (F.q.length && !sc) { const qid = F.q.shift(), x = T.scenes.find(v => v.id === qid); if (!x) continue; if ((x.needs === 'pim' && !(M.pim && M.pim.st === 'away')) || (x.skip && C.cues && C.cues[x.skip] != null)) { F.endAt[x.id] = sec; continue; } sc = x; } // (a scene about Pim's errand is not said when he is not on it)
  if (!sc) return;
  const lines = (typeof m1duelSceneLines === 'function' && m1duelSceneLines(C, sc)) || (typeof storyfixSceneLines === 'function' && storyfixSceneLines(C, sc)) || (sc.trust === 'kills' && sc.cold && !m1flowWarm(C) ? sc.cold : sc.lines);   // (THE STORY FIXES, src/storyfix.js: a scene's lines for what happened in this battle; else the scene's own, warm or cold)
  C.m1scene = { id: sc.id, lines: lines.slice(), done: false, cold: lines === sc.cold }; F.cur = sc.id; F.def = C.m1scene;
  if (sc.go === 'distress' && typeof campCue === 'function' && typeof M1STORY === 'object') campCue(C, M1STORY.timing.distressCue); // the miner's call: his pirates come out of the dark with the first line
  else if (sc.go && typeof campCue === 'function') campCue(C, sc.go); // (a mission of its own: the cue is named by the scene, Mission 2's raid and ambush)
  if (typeof m1scenePrep === 'function') m1scenePrep(lines);
}
