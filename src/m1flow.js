// ---------- THE FLOW of Mission 1's new story: which radio scene is spoken when (cards space-game-night-8dec, 7-GEN; Troy, 8 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// The script (the story notes, mission-1-script.md) is cut into scenes; a scene is a list of lines as DATA (who, text, gap, shot, do: the engine of src/m1scene.js plays them with the recorded voices through the radio) and a `when`: the moment it is due. A radio scene
// is spoken over the flight: nothing is held, he keeps the stick, Enter skips it. The cinematic ones (the hail, src/m1story.js; Blake's torpedo, the jump, the President, the ship, the wreck) take the stick and have bars. Scenes are spoken ONE AT A TIME, in the order they came due; one
// that comes due while another is on stage waits its turn (a queue), and none is begun while the hail's quiet or its cinematic is running, and one on stage when the hail begins is let go (the hail takes the screen). A game begun late (the quick loop's beats, a save) skips what is already past: the first look marks every scene that is due then as done, unspoken.
//   when: { t: s }  the battle's clock     { lane: x }  the share of the road the transport has flown     { beat: 'distress' } / { ambush: true }  a wave of the level's row has started     { after: 'id' }  the scene named has ended     { fight: true }  the hail is over
//   a scene with `trust: 'kills'` has a cooler version (`cold`, lines with no recording yet) for a game in which no hostile has been destroyed since the fight began: the escorts' warmth is what the pilots have done for them
//   plus  secs: s   that long after it (the wave's start, the scene's end, the fight's start; the clock for t)
//   m1flowStep(C, dt)        each tick, from m1storyStep (only in a battle the overlay marked, C.m1)       m1flowBusy(C)       a scene is on stage or the hail has the radio           m1flowSilence(C, key)    true for the one-line radio events the scenes replace (campSay asks)
//   m1flowDue(C, F, sc)      PURE: is this scene due                                                      m1flowRow(C, w)     the index of the wave of the level's row a `when` names (-1 when there is none)
const M1FLOW = {
  silence: ['camp.say.patrolleave', 'camp.say.distress', 'camp.say.rimambush'],   // the old one-line events the script's scenes replace (the new escorts never turn back; the miner's call and the ambush are spoken)
  scenes: [
    { id: 'launch', pos: 0, when: { t: 3 }, lines: [{ who: 'Noor', text: 'Wing is clear.' }, { who: 'Pim', text: 'Clear and beautiful. You see that exit?', gap: 0.15 }, { who: 'Hale', text: 'You nearly clipped the clamp.', gap: 0.3 }] },
    { id: 'road', pos: 0.05, when: { after: 'launch', secs: 12 }, lines: [{ who: 'Pim', text: 'Look at the drives on those escorts.' }, { who: 'Noor', text: 'Military plating. Repainted. Badly.', gap: 0.3 }, { who: 'Vance', text: 'Escort lead to cruiser. Keep your fighters off our flank.', gap: 0.9 }, { who: 'Pim', text: 'Friendly.', gap: 0.3 }, { who: 'Hale', text: 'He is paid to be careful. Give him room.', gap: 0.5 }] },
    { id: 'miner', pos: 0.31, when: { beat: 'distress' }, lines: [{ who: 'Arjun', text: 'Distress call. Pirates all over a miner nearby.' }, { who: 'Vance', text: "Not my problem. We're staying with the freighter.", gap: 0.7 }, { who: 'Hale', text: 'Fine. Stay with the freighter. Pim, think you can handle this alone? Noor is still waking up.', gap: 0.6 }, { who: 'Pim', text: 'Alone? Finally.', gap: 0.3 }, { who: 'Miner', text: 'They are cutting into my hull! Hurry!', gap: 0.9 }, { who: 'Pim', text: 'Hold on, miner. I have got you.', gap: 0.4 }] },
    { id: 'ambush', pos: 0.52, when: { ambush: true, secs: 1 }, lines: [{ who: 'Arjun', text: 'Contacts in the rocks. Torpedo boats among them.' }, { who: 'Hale', text: 'Boats first. Noor, stay on me.', gap: 0.4 }, { who: 'Vance', text: 'Stay out of our line, contractor.', gap: 0.5 }, { who: 'Noor', text: 'Odd. The pirates are holding formation.', gap: 0.9 }] }
    ,
    { id: 'fight1', when: { fight: true, secs: 5 }, lines: [{ who: 'Blake', text: 'Escort two, I have a boat on me!' }, { who: 'Hale', text: 'Pim, go. Get that boat off Blake.', gap: 0.5 }] },
    { id: 'fight2', when: { after: 'fight1', secs: 10 }, trust: 'kills', lines: [{ who: 'Blake', text: 'Nice shot. I owe you.' }],   // (the thanks are for a pilot who has helped; one who has not been seen to fire gets a cooler word, which has no recording yet)
      cold: [{ who: 'Blake', text: 'Thanks, contractor. Stay close.' }] },
    { id: 'fight3', when: { after: 'fight2', secs: 8 }, trust: 'kills', lines: [{ who: 'Vance', text: 'Contractor, can you take our left?' }, { who: 'Pim', text: 'Contractor. He asked nicely. We are practically family.', gap: 0.4 }, { who: 'Hale', text: 'Left is ours. Tighten up.', gap: 0.4 }],
      cold: [{ who: 'Vance', text: 'Contractor, hold our left.' }, { who: 'Pim', text: 'He did not even say please.', gap: 0.4 }, { who: 'Hale', text: 'Left is ours. Tighten up.', gap: 0.4 }] }
  ]
};
const m1flowClock = C => typeof campMissionClock === 'function' ? campMissionClock(C) : C.t / 1000; // seconds on the mission's clock (from the cruiser's arrival at the place, which a quick beat moves back: a jump is seen as one)
function m1flowLane(C) { // how far the transport has flown (a quick beat puts her down the road before the lane has been worked out)
  const f = C.by && C.by['freighter-t1'], k = typeof campLane === 'function' ? campLane(C, 't1') : 0; if (!f || !f.dest || !(f.lane > 0)) return k;
  return Math.max(k, Math.max(0, Math.min(1, 1 - (Math.hypot(f.dest.x - f.x, f.dest.y - f.y) - 90) / f.lane)));
}
const m1flowSilence = (C, key) => !!(C && C.m1 && M1FLOW.silence.indexOf(key) >= 0);
function m1flowRow(C, w) { // the wave of the level's row that a `when` names: the miner's call (beat: 'distress') or the ambush (ambush: true)
  const ws = (C && C.L && C.L.waves) || [];
  return w.beat ? ws.findIndex(x => x.beat === w.beat) : w.ambush ? ws.findIndex(x => x.ambush) : -1;
}
function m1flowStarted(C, sc) { const w = sc.when || {}, i = w.beat || w.ambush ? m1flowRow(C, w) : -1, st = i >= 0 && C.waves ? C.waves[i] : null; return !!(st && st.started); } // the wave a scene is for has already come out when the game is put there
function m1flowDue(C, F, sc) {
  const w = sc.when || {}, sec = m1flowClock(C), M = C.m1; let from = 0;
  if (w.after != null) { if (F.endAt[w.after] == null) return false; from = F.endAt[w.after]; }
  if (w.beat || w.ambush) { const i = m1flowRow(C, w), st = i >= 0 && C.waves ? C.waves[i] : null; if (!st || !st.started) return false; from = st.at; } // (a wave's own clock is the mission's)
  if (w.lane != null && m1flowLane(C) < w.lane) return false;
  if (w.fight) { if (!M || M.hail !== 'fight' || M.fightAt == null) return false; from = M.fightAt; }
  if (w.t != null && sec < w.t) return false;
  return sec >= from + (w.secs || 0);
}
const m1flowWarm = C => !!C.m1 && (C.kills || 0) - (C.m1.kills0 || 0) >= 1; // the escorts are warm to a pilot who has shot down a hostile since the fight began
function m1flowBusy(C) { // a scene is on stage, or the hail has the radio (its quiet before, its cinematic)
  const M = C && C.m1; if (!M) return false;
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
  const d = C.m1scene; if (!d || d.done || C.m1engine) return;
  if (d.simT == null) { d.simT = 0; d.simI = -1; d.simAt = 0.2; }
  d.simT += dt; if (d.simT < d.simAt) return;
  d.simI++; if (d.simI >= d.lines.length) { d.done = true; return; }
  const l = d.lines[d.simI]; d.now = l; d.i = d.simI; d.simAt = d.simT + (l.pause != null ? l.pause + 0.3 : (typeof m1sceneRead === 'function' ? m1sceneRead(l) : 3) + (l.gap != null && l.gap > 0 ? l.gap : 0.15) + 0.4);
}
function m1flowStep(C, dt) {
  const M = C && C.m1; if (!M) return;
  m1flowSim(C, dt); m1flowWatch(C);
  const F = M.flow || (M.flow = { done: {}, endAt: {}, q: [], cur: '', last: 0 }), sec = m1flowClock(C);
  if (sec - F.last > 2) M1FLOW.scenes.forEach(sc => { if (!F.done[sc.id] && (m1flowDue(C, F, sc) || (sc.pos != null && m1flowLane(C) >= sc.pos) || m1flowStarted(C, sc))) { F.done[sc.id] = true; F.endAt[sc.id] = sec; } }); // (a game begun late, or put somewhere (the quick loop's beats), does not speak what is past: the clock jumped between two looks; a scene whose place on the road is behind is past too)
  F.last = sec;
  if (F.cur && (!C.m1scene || C.m1scene.id !== F.cur || C.m1scene.done)) { F.endAt[F.cur] = sec; F.cur = ''; } // (ended, or taken over by the hail)
  M1FLOW.scenes.forEach(sc => { if (!F.done[sc.id] && m1flowDue(C, F, sc)) { F.done[sc.id] = true; F.q.push(sc.id); } });
  if (typeof m1scenePrep === 'function' && sec - (F.prepAt || -9) >= 1) { F.prepAt = sec; M1FLOW.scenes.filter(sc => !F.done[sc.id]).slice(0, 2).forEach(sc => m1scenePrep(sc.lines)); } // (the recordings of the next two scenes are fetched and decoded ahead, once each: the first line of a scene is not waited for)
  if (F.cur || !F.q.length || m1flowBusy(C) || M.hail === 'quiet') return;
  const id = F.q.shift(), sc = M1FLOW.scenes.find(x => x.id === id); if (!sc) return;
  const lines = sc.trust === 'kills' && sc.cold && !m1flowWarm(C) ? sc.cold : sc.lines;
  C.m1scene = { id: sc.id, lines: lines.slice(), done: false, cold: lines === sc.cold }; F.cur = sc.id;
  if (typeof m1scenePrep === 'function') m1scenePrep(lines);
}
