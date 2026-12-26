// ---------- MISSION 1.1, LEAN (Troy, 26 Dec 2026). PRIVATE: PLAY LANE ONLY, like the story it belongs to (src/m1story.js) ----------
// Troy: "time to reduce the noise. remove the escorts from mission 1.1. have vance as a bodyguard, no need for blake.. or a replacement. remove the miner for protection.. thats distracting, not adding to the
// game. that should cut out the lines at the start of the mission to speed up the start.. move faster with the ships to get to the asteroids. vance still says to us that we protect it with our lives. this
// revises the mission briefing as well."
// WHAT IS DIFFERENT while the switch is on (CAMP.flags.m11lean, on; the address ?m11lean=0 is the mission as it was, to the letter):
//   NO ESCORT SHIP  (Troy, 26 Dec, later: "vance should be out. just a body guard with the pres.. no ship.") the two escort ships (Vance and Blake) are not in the mission. Blake is not in it at all. Vance is a
//                   bodyguard ABOARD the transport: he speaks by radio from her (m1storyUnit gives the transport as his ship, so the camera and the speech pointer go to her), and his role reads "Bodyguard".
//                   The torpedo Blake died stopping (the cost, src/m1acts.js) is not played: the fight goes straight to the slip drive, as the acts already did when there was no Blake to lose.
//   NO MINER        the miner off the road, the two pirates that fell on him, Pim's errand to him, the bonus for keeping him alive and every line about him are not in the mission. Pim flies with the wing
//                   from the launch.
//   FEWER LINES     the scenes that were about the escorts, Blake or the miner are not said (M11LEAN.cut), nor the lines of the hail and of the President that were (M11LEAN.lines). What is left of the
//                   road is the launch's three lines, then the rocks. Vance's "We hold this ship with our lives." is untouched, with its recording.
//   A QUICK ROAD    the transport flies `roadK` times the quick road's speed (src/campquickroad.js: 108 px a second becomes 135) until the first hostile is near, and the ambush comes out of the rocks
//                   when she has flown the road the rocks were foretold at (M1ROCKS.cue px, src/m1rocks.js) and not on the clock of scenes that are no longer said.
//   THE BRIEFING    three of its lines spoke of two escorts: they speak of one bodyguard (M11LEAN.brief). Their recordings are of the old words, so these three are TEXT ONLY until Troy records them.
//   AFTER IT        nobody died, so the won card and the ready room say the mission's own lines again, not the sober ones written for Blake's death (src/storyfix.js), and Pim's "I can't believe Blake..."
//                   is not the first line of the bookend (src/open13.js).
// Nothing here writes a number of a fight: no ship's hull, gun or speed in a fight is touched. Pure: no Phaser.
//   m11leanOn()               the switch                                   m11leanIs(C)            this battle is the lean 1.1
//   m11leanRow(B)             the bodyguards' row (none: n 0)               m11leanLevel(L)         the level's rows without the miner, his pirates, his cue and his bonus
//   m11leanTable(T)           the scene table without the cut scenes       m11leanHail(lines)      the hail without the lines of Pim's errand
//   m11leanAct(id, lines)     an act's lines (the President's first)       m11leanBrief(lines)     the briefing's lines
//   m11leanWalkSkip(id, key)  a stop of the map briefing that is the miner's
//   m11leanRoadK(C)           the road's extra speed                       m11leanRoad(C)          px of road the transport has flown
const M11LEAN = {
  guards: { names: [], n: 0 },   // no escort ship at all
  role: 'Bodyguard',   // Vance's role under his name (it was "Escort lead")
  aboard: 'freighter-t1',   // the ship Vance speaks from
  miner: { traffic: 'dm', beat: 'distress', cue: 'distress', bonus: 'miner' },   // the rows of the level that were the miner's: his traffic row, the wave of his pirates, the cue of his call, the bonus for losing no neutral
  cut: ['road', 'miner', 'safe', 'minerlost', 'minergone', 'fight1', 'fight2'],   // scenes not said: the escorts' introduction (5 lines), the miner's call (6), Pim's two reports of him (2 and 3), Arjun's (1), Blake's boat (2), Blake's thanks (1, and its cooler twin)
  when: { unmanned: { fight: true, secs: 9, test: 'unmanned' }, fight3: { fight: true, secs: 16 } },   // the two scenes of the fight that came "after" a cut one: now so many seconds into the fight (they were 9 s and about 16 s in)
  lines: {   // single lines not said, found by their words
    hail: ['Pim. Drop it and get back here.', 'On my way back.', "The hold's empty. It was a decoy."],   // Pim was away at the miner: he is not
    scene: ['Stay out of our line, contractor.'],   // Vance, of the ambush: a line from a cockpit (his formation), and he has none
    president: ['This is President Reyes. One of mine died for me today. I will not forget it.'] },   // nobody died
  reword: [['More of them, astern! They are on me!', 'More of them, astern! They are on us!']],   // a caption of the deploying (text only, src/m1deploy.js) that he said of his own ship
  brief: [   // the briefing: the old words -> the new (TEXT ONLY until recorded: a recording is found by its exact words, src/m1scene.js)
    ['Pirates were reported near the route, so two escorts ride with us until we are safely on our way.', 'Pirates were reported near the route, so a bodyguard rides aboard her until we are safely on our way.'],
    ['Two escorts? For ore?', 'A bodyguard? For ore?'],
    ['Those are not hire ships, Hal. You smell it too.', 'That is no hired guard, Hal. You smell it too.']],
  walk: { '1.1': ['w4', 's3', 'b3'] },   // the stops of 1.1's map briefings that were the miner's (camp.bf.1.1.w4 "A miner is jumped on the way. Send the pilots.", camp.bf.1.1.s3 "A distress call may come.", walkin.brief.1.1.b3 "Off the road, a miner may call for help."): skipped, as the pirate leader's are (src/storyfix.js storyfixWalkSkip)
  roadK: 1.25,   // times the quick road's speed until first contact (108 px a second is 135; the cruiser can do 210 and the bodyguard 300, so they keep her pace)
  bookend: 'open.hook.back.pim1'   // the bookend's line that is not said
};
function m11leanOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.m11lean === true;
  try { if (on && typeof location === 'object' && location && /[?&]m11lean=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on && (typeof m1storyOn !== 'function' || m1storyOn());
}
const m11leanIs = C => !!(C && C.m1 && C.m1.lean);
function m11leanRow(B) { return m11leanOn() ? { names: M11LEAN.guards.names.slice(), row: Object.assign({}, B.row, { n: M11LEAN.guards.n }) } : B; }
function m11leanLevel(L) { // the level's rows (traffic, waves, cues, bonus) without the miner's; the rows themselves are not written
  if (!m11leanOn() || !L) return L; const K = M11LEAN.miner;
  return Object.assign({}, L, { traffic: (L.traffic || []).filter(t => t.id !== K.traffic), waves: (L.waves || []).filter(w => w.beat !== K.beat), cues: (L.cues || []).filter(c => !c || c.name !== K.cue), bonus: (L.bonus || []).filter(b => b.id !== K.bonus) });
}
const m11leanDrop = (lines, cut) => (lines || []).filter(l => !l || cut.indexOf(l.text) < 0);
function m11leanTable(T) { // the scene table: a copy without the cut scenes, the two fight scenes on the fight's own clock, and the ambush fired by the road flown
  if (!T || !T.scenes) return T; const K = M11LEAN, road = typeof M1ROCKS === 'object' && M1ROCKS.cue > 0 ? M1ROCKS.cue : 4190;
  const fix = a => (a ? m11leanDrop(a, K.lines.scene).map(l => { const r = l && K.reword.find(b => b[0] === l.text); return r ? Object.assign({}, l, { text: r[1] }) : l; }) : a);
  const scenes = T.scenes.filter(sc => K.cut.indexOf(sc.id) < 0 && sc.needs !== 'pim').map(sc => Object.assign({}, sc, K.when[sc.id] ? { when: Object.assign({}, K.when[sc.id]) } : {}, { lines: fix(sc.lines) }, sc.cold ? { cold: fix(sc.cold) } : {}));
  const fires = (T.fires || []).map(f => (f.id === 'ambush' ? Object.assign({}, f, { when: { road } }) : f));
  return Object.assign({}, T, { scenes, fires });
}
function m11leanHail(lines, C) { return m11leanIs(C) ? m11leanDrop(lines, M11LEAN.lines.hail).filter(l => !l || l.do !== 'pimback') : lines; }
function m11leanAct(C, id, lines) { return m11leanIs(C) && M11LEAN.lines[id] ? m11leanDrop(lines, M11LEAN.lines[id]) : lines; }
function m11leanBrief(lines) { // the briefing's lines, as many as there were and in their places (a line's number is its key and its camera): three with new words
  if (!m11leanOn()) return lines;
  return lines.map(l => { const r = M11LEAN.brief.find(b => b[0] === l.text); return r ? Object.assign({}, l, { text: r[1], lean: true }) : l; });
}
const m11leanWalkSkip = (id, key) => m11leanOn() && !!M11LEAN.walk[id] && M11LEAN.walk[id].indexOf(key) >= 0;
const m11leanVance = C => (m11leanIs(C) && C.by ? C.by[M11LEAN.aboard] || null : undefined);   // the ship Vance speaks from in the lean 1.1 (the transport), or undefined in any other battle
const m11leanRole = (id, role) => (id === 'vance' && m11leanOn() ? M11LEAN.role : role);
const m11leanRoadK = C => (m11leanIs(C) && +M11LEAN.roadK > 0 ? +M11LEAN.roadK : 1);
function m11leanRoad(C) { const f = C && C.by ? C.by['freighter-t1'] : null; return f && f.lane > 0 && typeof m1flowLane === 'function' ? m1flowLane(C) * f.lane : 0; }
