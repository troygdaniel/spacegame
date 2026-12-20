// ---------- MISSION 5 OF THE NEW STORY: The Door (Troy, 17 Dec 2026, of Mission 4: "its good enough. build mission 5"). A TRY-OUT of the draft script, flown start to finish, with rough art. PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// SWITCH  CAMP.flags.m5story (OFF in the table). The address ?mission5=1 turns it on for the page AND takes him straight to it (src/title.js): the talk, the launch, the flight, the end card. Nothing is ever written to the save. With the switch off this
// file changes nothing: the mission has a slot of its own, after the level's others, only while it is on. It is not joined to Mission 4 and is not on the mission board.
// IT FLIES ON MISSION 3's RAILS (src/m3story.js), as Mission 4 does: C.m1.m3 is 'm5' here, so that file's helpers work as they are; whatever is this mission's own is asked of this file first, by C.m1.m5.
// The lines are the script's, word for word, as data (src/m1flow.js plays them): text only, nothing is recorded. A QUIET mission: for most of it nobody fires. The flight is a chain of PHASES (C.m1.ph); each has a goal, words for the goal panel, and a way on that needs nobody.
//   dark    out past Neptune along a thin trail of spilled ore, lights off, no music      bend   the trail bends; the clocks disagree; Pim calls into the hiss      gate   the ring of black: it hides the stars and grows (The Old Ones begins; twenty seconds of nobody speaking)
//   edge    round the ring past its three marks, the last at a year of stacked ore      (the answer, the other sky, and they come out: a cinematic)      under   their fleet passes over, enormous and silent      run    a few turn on him: out from under the ring, the big hulls for cover
//   clear   to the Long Haul      slip   everybody aboard, and the road home      choice  STEERED on the road: the lane of the Neptune relay, or the road      warn/hold  she stops, the wing comes out and holds off the chase while the warning goes      race   the road, kept, out of the red rings
//   home    the approach to Ceres, their first ships behind; black; won. Which way he chose is C.m1.choice ('warn' or 'race') and C.m1choice, for Mission 6.
// THE PLACE: every point is [u, v]: u px from the ring's middle TOWARDS THE SUN (the road home runs that way), v px to the right of that. The ring lies beyond Neptune on the line from Ceres through Neptune (m5storyKind turns the points to the map's).
//   m5storyOn() m5storyTry()   the switch, the address       m5storyMissions(level, ms) m5storyApply(C) m5storyStep(C, dt) m5storyAfter(C, dt)       m5storyGoal(C) m5storyAt(C, id) m5storyRows(C) m5storyWords(C)   the goal
//   m5storyDo(C, line) m5storySpot(C, at)   a line's order, where a shot looks       m5Hull(C, h) m5Under(C, p)  one of their ships now, is a point under one       m5storyWalk m5storyTalk m5storyStart m5storyWon   the walk, the way in, the end
const M5STORY = {
  addr: 'mission5', level: 1,
  R: 12000, far: 66000,                                      // the ring's radius; how far beyond Neptune's middle the ring's middle is
  neptune: { r: 1300 },
  dark: [[61500, 0], [56000, -260], [50500, 220], [45000, -120], [40500, 0]],                                              // the trail, out from Neptune
  bend: [[40500, 0], [38000, -500], [35800, -2200], [34000, -4300], [31600, -5100], [29300, -4500], [27000, -4000]],       // it bends, which it should not
  gate: [[27000, -4000], [21000, -4000], [15500, -4000], [11460, -4000]],                                                  // straight at the ring
  arc: { out: 160, to: 16.5, marks: [-10, 2, 14] },          // round it: px outside the rim, the last degree of the way, and where the three marks are (degrees round the ring from the line to the sun)
  ore: { from: 11.5, to: 24, deep: [330, 1650] },            // the stacked ore: degrees round the ring, px outside the rim
  way: [[11659, 3454], [14000, 4300], [16500, 2700], [19000, 4500], [21500, 3100], [24000, 4300], [26300, 3500]],          // the run, across the lanes of their ships
  post: [27300, 3300],                                       // where the cruiser waits, clear of the ring
  relay: { side: -900, beside: 400, lanes: 1000, short: 420, brake: 3400 },   // the old relay at Neptune: px to the right of the road home; how far beside it she stops; how far apart the two lanes of the choice are; px short of it she stops; the px she brakes in
  road: { stop: 1300, v1: 1400, v2: 4600, v3: 9000, steer: 420, edge: 150, brake: 5, cam: 5, z: 0.3, keep: 200, follow: 14 },   // the road home: px short of Ceres she stops; px/s to the relay, past it, and from a stop at it; px/s she slides sideways; how far outside the lanes she may; the seconds of the last braking are twice this; the camera's pan and zoom; in a cinematic on the road the camera may fall behind her by `keep` px of the screen at most (follow: the rate, per second, of the camera's own last step behind the story's point: src/m1scene.js m1camFrame). PICTURE ONLY: keep and follow
  hull: { n: 110, lanes: 13, gap: 1500, first: 4, many: 9.5, every: 1.15, sp: [330, 400], len: [2600, 5400], end: 46000, keep: 240 },   // their ships: how many, their lanes, when the ten and the many come (s after the first), px/s, px long, where they are no longer drawn, how far they keep off the cruiser's picture
  hunt: { n: 3, len: 520, wide: 150, back: 1150, v: 560, off: 420, keep: 520 },   // the few that turn: px long and wide, how far behind him they hang, px/s, px apart, px they keep off the cruiser
  fire: { r: 125, lead: 1.25, wall: 1.55, dmg: 16, knock: 150, every: [1.7, 1.0], slow: 2.6, mercy: 0.3 },   // a shot: how wide, how long its ring is seen before it lands (s), what it takes of the hull (Hale cannot die), the shove, the seconds between shots from the start of the run to its end, and in the wait after
  cut: { at: 0.28, secs: 13, pim: 2.5, back: 8, near: 900 },   // Noor is cut off this far into the run (or after this many seconds), Pim turns back this long after, they come on again this long after
  race: { r: 150, show: 1.5, ahead: 1100, every: 1.7, dmg: 6, lead: 2, hit: 0.5 },   // the road, raced: a ring's size, how long it is seen, how far ahead it starts, the seconds between them, the hull and the lead (km) one takes
  hold: { secs: 28, waves: [[1.5, 3], [12, 3]], from: 2600 },   // the relay: how long the warning takes; when the chase comes in (s), how many each time, and from how far
  near: { home: 1100, post: 900 }, idle: 18,
  wait: { dark: 95, bend: 75, gate: 80, edge: 60, under: 45, run: 85, clear: 50, choice: 60, warn: 25, hold: 75, race: 50 },   // s: the most each part may take before the story goes on by itself
  words: {                                                   // the goal panel
    dark: 'Follow the ore trail. Lights off', bend: 'Follow the trail. It bends', gate: 'Fly on to the ring', edge: 'Fly round the ring, past its three marks', open: 'Listen', under: 'Hold still. Let them pass over',
    run: 'Run. Under the big hulls: they stop the shots', clear: 'Get to the Long Haul', slip: 'Slip', choice: 'Steer {a}: stop at the relay and warn Ceres. Steer {b}: race them home', warn: 'Stopping at the relay',
    hold: 'Hold them off the relay. Warning sent: {n}%', race: 'Race them home. Steer out of the red rings', home: 'Ceres', over: 'Home'
  },
  lanes: { warn: 'WARN CERES', race: 'RACE THEM HOME', left: '\u25C0 ', right: ' \u25B6', time: 'Choose: {n}' },
  marks: { trail: 'The ore trail', ring: 'The ring', m1: 'The first mark', m2: 'The second mark', m3: 'The last mark', home: 'The Long Haul', hold: 'Hold here', run: 'Clear of the ring', relay: 'STOP AT THE RELAY', road: 'RACE THEM HOME', rel: 'The relay', ceres: 'Ceres' },
  music: 'gate',                                             // THE OLD ONES (Scott Buckley): the piece the script names is in the repo already, as the track 'gate' of src/missionmusic.js. It begins with the ring (the cue m5gate); before it there is none
  color: { "Pim's voice": '#8ff0a4' }
};
M5STORY.row = {
  id: 'thedoor', kind: 'escort', par: 600, hpScale: 1, dmgScale: 1, place: 'm5start', dock: '', start: 'm5start', startAt: [0, 0], m5: true,
  rocks: [], convoys: [], objectives: [{ type: 'story5', n: 1 }], bonus: [{ id: 'hull', type: 'hull', pct: 60 }], traffic: [], cues: [], waves: []
};
// ---------- the scene table: the script's lines ----------
M5STORY.flow = {
  silence: ['camp.say.sight', 'camp.say.pirate.run', 'camp.say.pirate.break', 'camp.say.transport', 'camp.say.convoy', 'camp.say.thanks', 'camp.say.arrived'], fires: [], hostiles: () => false,
  tests: {
    sun: C => C.m1.ph !== 'dark' || C.m1.prog > 0.45 || m3storyAge(C) > 26, bend: C => C.m1.ph !== 'dark', gate: C => (C.m1.ph === 'gate' && m3storyAge(C) > 12) || ['dark', 'bend', 'gate'].indexOf(C.m1.ph) < 0,
    ore: C => (C.m1.ph === 'edge' && (C.m1.prog > 0.4 || m3storyAge(C) > 14)) || !!C.m1.f.out, under: C => (C.m1.ph === 'under' && m3storyAge(C) > 1.2) || !!C.m1.f.turn, run: C => !!C.m1.f.turn && C.t - C.m1.f.turn > 700, back: C => !!C.m1.f.back,
    choice: C => !!C.m1.road && !C.m1.act && (C.m1.ph !== 'choice' || m3storyAge(C) > 1.2), warn: C => C.m1.ph === 'hold' && m3storyAge(C) > 1, race: C => C.m1.ph === 'race' && m3storyAge(C) > 2
  },
  scenes: [
    { id: 'dark', when: { t: 5 }, lines: [{ who: 'Pim', text: 'So. This is nice.' }] },                                                                    // (nobody laughs. A long stretch of just flying)
    { id: 'sun', when: { after: 'dark', test: 'sun', secs: 14 }, lines: [{ who: 'Hale', text: "See the bright one, behind us? That's the sun." }, { who: 'Pim', text: "That's everybody. Everybody we ever met.", gap: 1.6 }] },
    { id: 'bend', when: { after: 'sun', test: 'bend', secs: 1 }, lines: [{ who: 'Arjun', text: "Our clocks don't agree. We're four seconds apart.", do: 'clocks' }, { who: 'Vance', text: 'Meaning what?', gap: 0.8 }, { who: 'Arjun', text: "I don't know. I don't enjoy saying that.", gap: 0.9 },
      { who: 'Pim', text: 'Hello? Anyone out there?', gap: 1.3, do: 'ping' }, { pause: 5.6 }, { who: 'Noor', text: 'Hale. Some of the stars are gone.' }] },                                                        // (just hiss. He tries once more, then gives up: the second call is seen, not said: no line is said twice)
    { id: 'gate', when: { after: 'bend', test: 'gate', secs: 20 }, lines: [{ who: 'Pim', text: 'Are we allowed to be here?' }, { who: 'Noor', text: 'No.', gap: 0.7 }, { who: 'Arjun', text: "I've been trying to measure it. I've stopped.", gap: 1.4 }, { who: 'Vance', text: 'Blake should have seen this.', gap: 1.6 }] },   // (nobody speaks for twenty seconds)
    { id: 'ore', when: { after: 'gate', test: 'ore', secs: 0.6 }, lines: [{ who: 'President', text: 'That must be a year of Ceres, just sitting there.' }, { who: 'Arjun', text: "You don't need that much ore to trade.", gap: 0.9 }, { who: 'Hale', text: 'What do you need it for?', gap: 0.8 }, { who: 'Arjun', text: 'Building.', gap: 1.3 }] },
    { id: 'over', when: { after: 'ore', test: 'under', secs: 1.2 }, lines: [{ who: 'Pim', text: "They're not even shooting at us." }, { who: 'Arjun', text: "They don't need to. Two hundred. Three hundred.", gap: 0.9 }, { who: 'Hale', text: 'Where are they going?', gap: 1 }, { who: 'Arjun', text: 'In. Towards the ore.', gap: 0.8 }, { who: 'Hale', text: 'Ceres.', gap: 1.4 }] },
    { id: 'run', when: { after: 'over', test: 'run', secs: 0.8 }, lines: [{ who: 'Hale', text: 'Everybody home. Go!' }] },
    { id: 'back', when: { after: 'run', test: 'back', secs: 0.4 }, lines: [{ who: 'Noor', text: 'You came back.' }, { who: 'Pim', text: "Don't talk to me.", gap: 0.8 }] },
    { id: 'choice', when: { after: 'back', test: 'choice', secs: 1.5 }, lines: [{ who: 'Arjun', text: 'Stop and warn them, and we lose our lead.' }, { who: 'President', text: 'There are nine thousand people on Ceres.', gap: 1 }, { who: 'Arjun', text: "Don't stop, and we get there first. With no warning.", gap: 1 }] },
    { id: 'warn', when: { after: 'choice', test: 'warn', secs: 1 }, lines: [{ who: 'President', text: 'Ceres, this is Reyes. Get everyone out. Now.' }] },
    { id: 'race', when: { after: 'choice', test: 'race', secs: 2 }, lines: [{ who: 'Pim', text: "We're winning! Are we winning?" }] }
  ]
};
// the cinematics (the bars, the stick not his, fire held): it answers, the other sky, and they come out; the slip (twice when he stops at the relay); the approach to Ceres
M5STORY.acts = {
  m5open: { shot: 'm5mark', lines: [{ pause: 2.2, shot: 'm5mark', do: 'hush' }, { who: "Pim's voice", text: 'Hello? Anyone out there?', shot: 'm5mark' }, { who: 'Arjun', text: 'Pim, was that you?', gap: 1.1, shot: 'm5pim' }, { who: 'Pim', text: 'Not just now.', gap: 0.9, shot: 'm5pim' },
    { pause: 3.4, shot: 'm5ring', do: 'light' }, { who: 'Noor', text: "Those aren't our stars.", shot: 'm5sky' }, { pause: 5, shot: 'm5sky' },                                                               // (five seconds to look at another sky)
    { pause: 4.5, shot: 'm5sky', do: 'out' }, { pause: 5.5, shot: 'm5out' }, { pause: 4.5, shot: 'm5over' }] },                                                                                                  // one ship, then ten, then too many
  m5slip: { shot: 'spool', lines: [{ who: 'Arjun', text: 'Slip drive is hot. Three. Two. One.', shot: 'spool', do: 'spool' }, { pause: 0.3, do: 'slip', shot: 'rush' }, { pause: 5.5, shot: 'rush' }] },
  m5slip2: { shot: 'spool', lines: [{ pause: 3, shot: 'spool', do: 'spool' }, { pause: 0.3, do: 'slip', shot: 'rush' }, { pause: 60, shot: 'rush' }] },
  m5home: { shot: 'm5ceres', lines: [{ pause: 2.5, shot: 'm5ceres' }, { who: 'Arjun', text: "Hal. It's the same approach. Same as last time.", shot: 'm5ceres' }, { who: 'Hale', text: 'I know.', gap: 1.6, shot: 'm5ceres' }, { pause: 2.4, shot: 'm5ceres' },
    { pause: 4.2, shot: 'm5behind', do: 'arrive' }, { pause: 1.8, shot: 'm5behind', do: 'black' }] }
};
M5STORY.shots = {
  m5mark: { at: 'm5mark', z: [0.55, 0.45], t: 6, pan: 2 }, m5pim: { at: 'pim', z: [0.9, 1.05], t: 6, pan: 3 }, m5ring: { at: 'm5rim', z: [0.4, 0.22], t: 5, pan: 1.6 }, m5sky: { at: 'm5in', z: [0.24, 0.2], t: 8, pan: 1.2 }, m5out: { at: 'm5in', z: [0.2, 0.2], t: 6, pan: 1.2 },
  m5over: { at: 'hale', z: [0.5, 0.22], t: 6, pan: 2 }, m5ceres: { at: 'm5ceres', z: [0.4, 0.62], t: 9, pan: 5 }, m5behind: { at: 'carrier', z: [0.5, 0.22], t: 4, pan: 2 }
};
// ---------- the talk in the ready room (src/corrscene.js plays it). Pim has moved to the far end; Noor does not look that way. The script has no talk after this mission: it ends in the black ----------
M5STORY.talks = {
  before: { id: 'm5.before', after: '1.4', before: '1.5', place: 'lockers',
    cast: [{ who: 'noor', x: 230, face: 'right', pose: 'stand' }, { who: 'arjun', x: 430, face: 'right', pose: 'pad' }, { who: 'hale', x: 620, face: 'left', pose: 'stand' }, { who: 'vance', x: 800, face: 'right', pose: 'stand' }, { who: 'president', x: 960, face: 'left', pose: 'stand' }, { who: 'pim', x: 1230, face: 'right', pose: 'stand' }],
    beats: [{ who: 'arjun', to: 'hale', text: "The ore goes on past Neptune. There's nothing past Neptune." }, { who: 'hale', to: 'arjun', text: "Then we'll go and look at nothing." }, { who: 'vance', to: 'president', text: "Call the fleet, ma'am. Please." }, { who: 'president', to: 'vance', text: 'Those were our own codes, Vance. Who do I call?' }] }
};
// ---------- the switch, the row, the place, the words, the music ----------
function m5storyAddr() { // what ?mission5= says: true or false
  try { const m = typeof location !== 'undefined' && location && /[?&]mission5(?:=([^&#]*))?(?:[&#]|$)/i.exec(String(location.search || '')); if (!m) return false; const v = String(m[1] == null ? '' : m[1]).toLowerCase(); return typeof addrSwitch === 'function' ? addrSwitch(v) === true : true; } catch (e) { return false; }
}
const m5storyTry = () => m5storyAddr();
const m5storyIn = () => typeof m5storyJoined === 'function' && m5storyJoined();   // joined on: it follows Mission 4 by itself on the play link, and its win is saved (src/storyjoin.js)
const m5storyOn = () => (typeof campFlag === 'function' && !!campFlag('m5story')) || m5storyTry() || m5storyIn();
const m5storyIdx = () => (typeof campMissions === 'function' ? campMissions(M5STORY.level).findIndex(m => m.m5) : -1);   // its slot: after the level's others (the fourth, or the fifth with Mission 4 on too)
M5STORY.text = n => { const o = {}, b = 'Follow the ore out past Neptune.'; o['camp.m.1.' + n + '.title'] = 'The Door'; o['camp.m.1.' + n + '.b1'] = b; o['camp.m.1.' + n + '.b2'] = 'Lights off. Stay together.'; o['scr.m.1.' + n + '.goal'] = b; o['camp.o.story5'] = b; return o; };
function m5storyText(n) { // the words of the slot (n: its number, 0: off), put on with it and taken off with it; a key somebody else has written since is left alone
  if (typeof UI_TEXT !== 'object' || !UI_TEXT) return; n = n | 0; if ((M5STORY.textN | 0) === n) return; const was = M5STORY.was || {};
  if (M5STORY.textN) { const t = M5STORY.text(M5STORY.textN), w4 = typeof M4STORY === 'object' && M4STORY && M4STORY.textOn && M4STORY.was ? M4STORY.was : null; Object.keys(t).forEach(k => { if (UI_TEXT[k] !== t[k]) { if (w4 && w4[k] === t[k]) w4[k] = was[k]; return; } if (was[k] === undefined) delete UI_TEXT[k]; else UI_TEXT[k] = was[k]; }); }   // (Mission 4, put on over these words, kept them to put back: it is given what was there before them)
  M5STORY.was = {}; if (n) { const t = M5STORY.text(n); Object.keys(t).forEach(k => { M5STORY.was[k] = Object.prototype.hasOwnProperty.call(UI_TEXT, k) ? UI_TEXT[k] : undefined; UI_TEXT[k] = t[k]; }); } M5STORY.textN = n;
}
function m5storyMusic(n) { // The Old Ones from the ring on, and NO music before it (a piece that is not a track is silence: src/missionmusic.js); n: the mission's place in the level, -1: off
  if (typeof MMUSIC !== 'object' || !MMUSIC || !Array.isArray(MMUSIC.story)) return; const rows = M5STORY.rows || (M5STORY.rows = [{ level: M5STORY.level, mission: -1, cue: 'm5gate', fly: M5STORY.music, fight: M5STORY.music }, { level: M5STORY.level, mission: -1, fly: 'm5none', fight: 'm5none' }]);
  const at = MMUSIC.story.indexOf(rows[0]); if (n < 0) { if (at >= 0) MMUSIC.story.splice(at, 2); return; } rows.forEach(r => { r.mission = n; }); if (at < 0) MMUSIC.story.push(rows[0], rows[1]);
}
function m5storyKind() { // the place the mission starts at (hidden), the points on the map, the acts, the shots and the colours; made when the mission is asked for
  const K = M5STORY, L = CAMP.levels[K.level], pl = L && L.places; if (!pl || typeof M3STORY !== 'object') return false;
  if (!K.w) {
    const P = campPlaces(K.level), N = P.neptune || { x: -106078, y: 44921 }, Z = P.ceres || { x: 0, y: 0 }, d = Math.hypot(Z.x - N.x, Z.y - N.y) || 1, e = { x: (Z.x - N.x) / d, y: (Z.y - N.y) / d }, w = p => [p[0] * e.x - p[1] * e.y, p[0] * e.y + p[1] * e.x], deg = (a, r) => [Math.cos(a * Math.PI / 180) * r, Math.sin(a * Math.PI / 180) * r];
    K.e = e; K.out = Math.atan2(-e.y, -e.x); K.T = { x: N.x - e.x * K.far, y: N.y - e.y * K.far }; K.home = { x: Z.x, y: Z.y, r: Z.r || 90 };
    K.edge = [K.gate[K.gate.length - 1]]; for (let a = -15; a < K.arc.to; a += 5) K.edge.push(deg(a, K.R + K.arc.out)); K.edge.push(deg(K.arc.to, K.R + K.arc.out)); K.mk = K.arc.marks.map(a => deg(a, K.R));
    const A = K.post, zu = K.far + d - A[0], zv = -A[1], zl = Math.hypot(zu, zv), du = zu / zl, dv = zv / zl, t = (K.far - A[0]) * du - A[1] * dv; K.rel = [A[0] + du * t - dv * K.relay.side, A[1] + dv * t + du * K.relay.side];   // the relay: beside the road home where it passes Neptune
    K.w = {}; ['dark', 'bend', 'gate', 'edge', 'way', 'mk'].forEach(k => { K.w[k] = K[k].map(w); }); K.w.post = w(K.post); K.w.relay = w(K.rel); K.w.nep = w([K.far, 0]);
    K.mkAt = K.mk.map(p => { let best = 1e9, at = 0, run = 0; for (let i = 1; i < K.edge.length; i++) { const a = K.edge[i - 1], b = K.edge[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), k = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (l * l))), q = Math.hypot(p[0] - a[0] - dx * k, p[1] - a[1] - dy * k); if (q < best) { best = q; at = run + k * l; } run += l; } return at; });   // how far round the way each mark is, px
  }
  pl.m5start = { x: K.T.x + K.w.dark[0][0], y: K.T.y + K.w.dark[0][1], name: 'Neptune', hidden: true, kind: 'rock', seed: 5, r: 24 };
  if (typeof m1storyKind === 'function') m1storyKind(); if (typeof m2storyLook === 'function') m2storyLook();
  if (typeof M1ACTS === 'object') { Object.assign(M1ACTS.shots, K.shots); Object.assign(M1ACTS.acts, K.acts); }
  if (typeof M1SCENE === 'object' && M1SCENE.color) Object.assign(M1SCENE.color, K.color);
  return true;
}
function m5storyMissions(level, ms) { // the level's missions with this one after them, only while the switch is on
  if (level !== M5STORY.level) return ms; const on = m5storyOn(), L = CAMP.levels[level];
  if (!on || !ms || ms.length < 3 || !m5storyKind()) { m5storyText(0); m5storyMusic(-1); if (L && L.places) delete L.places.m5start; return ms; }
  const out = ms.some(m => m.m5) ? ms : ms.concat([M5STORY.row]), at = out.findIndex(m => m.m5); m5storyText(at + 1); m5storyMusic(at); return out;
}
function m5storyApply(C) {
  if (!C || !C.L || !C.L.m5 || !m5storyOn()) return false; m5storyKind(); const K = M5STORY, rng = campRng(5505 + ((C.rng() * 1e6) | 0)); C.L = Object.assign({}, C.L, { m3: 'm5' });   // (what asks for a mission of the story by that word, Hale's Z volley and the outposts' offers, has this one too)
  C.m1 = { m3: 'm5', m5: true, table: K.flow, hail: 'off', t: 0, act: '', ph: 'dark', phAt: 0, prog: 0, f: {}, choice: '', keyAt: 0, T: Object.assign({}, K.T), shots: [], hits: 0, stops: 0, shotN: 0, mk: 0, msg: 0, lead: K.race.lead, rr: [], rhits: 0, steer: 0, rng, fleet: m5FleetNew(rng), log: [] };
  if (typeof m1storySizes === 'function') m1storySizes(true);
  if (C.carrier) { C.carrier.deathless = true; C.carrier.rot = K.out; }
  C.ore = Math.max(C.ore || 0, 120);
  return true;
}
// ---------- where things are ----------
const m5Loc = (C, p) => { const T = C.m1.T, e = M5STORY.e, x = p.x - T.x, y = p.y - T.y; return { u: x * e.x + y * e.y, v: -x * e.y + y * e.x }; };   // a point of the map as [u, v]
const m5Map = (C, u, v) => { const T = C.m1.T, e = M5STORY.e; return { x: T.x + u * e.x - v * e.y, y: T.y + u * e.y + v * e.x }; };                // and back
const m5Len = k => M5STORY['_' + k] || (M5STORY['_' + k] = m3Len(M5STORY.w[k]));
const m5Path = C => ({ dark: 'dark', bend: 'bend', gate: 'gate', edge: 'edge', run: 'way' })[C.m1.ph] || '';   // the line of points this part is flown along
const m5Rim = (C, p) => Math.hypot(p.x - C.m1.T.x, p.y - C.m1.T.y) - M5STORY.R;                               // px from the ring's edge (less than 0: over the black)
const m5Relay = C => Object.assign(m3P(C, M5STORY.w.relay), { r: 110 });
function m5RoadMark(C) { const R = C.m1.road; if (!R) return m5Relay(C); return { x: R.A.x + R.dir.x * R.rs + R.n.x * R.race, y: R.A.y + R.dir.y * R.rs + R.n.y * R.race, r: 110 }; }   // the other lane, abreast of the relay
// THEIR SHIPS: each has a lane (v), a moment, a size and a speed, and flies straight for the sun. Not ships of the battle: nothing can be done to them. One KEEPS OFF THE CRUISER: it eases aside as it comes up to her and back when it is past, so nothing is ever drawn on her
function m5FleetNew(rng) {
  const K = M5STORY.hull, R = M5STORY.R, out = [], pick = (a, b) => a + (b - a) * rng();
  for (let i = 0; i < K.n; i++) {
    const len = i ? Math.round(pick(K.len[0], K.len[1])) : 5200, wide = Math.round(len * pick(0.22, 0.27)), lane = ((i * 5) % K.lanes) - (K.lanes - 1) / 2, v = i ? lane * K.gap + pick(-200, 200) : 0, back = i ? (i <= 10 ? pick(2400, 6000) : pick(4500, 9500)) : 0;
    out.push({ i, t: i ? (i <= 10 ? K.first + (i - 1) * 0.6 : K.many + (i - 11) * K.every) : 0, len, wide, sp: Math.round(pick(K.sp[0], K.sp[1])), v, u0: Math.sqrt(Math.max(0, R * R - v * v)) - back - len / 2 });   // (u0: its middle when it starts: behind the rim, in the black)
  }
  return out;
}
function m5Hull(C, h, at) { // one of them now (or at the time `at`, ms): { x, y, u, v, len, wide, k (how far out of the dark it is) }, or null: not out yet, or gone by
  const M = C.m1, K = M5STORY.hull, t = M.f.out == null ? -1 : ((at == null ? C.t : at) - M.f.out) / 1000 - h.t; if (t < 0) return null; const u = h.u0 + h.sp * t; if (u > K.end) return null; let v = h.v; const c = C.carrier;
  if (c) { const q = m5Loc(C, c), du = Math.abs(q.u - u), need = h.wide / 2 + K.keep - Math.abs(q.v - v); if (need > 0 && du < h.len / 2 + 1500) v += (q.v >= v ? -1 : 1) * need * (1 - m1actSS(h.len / 2 + 300, h.len / 2 + 1500, du)); }
  return Object.assign(m5Map(C, u, v), { u, v, len: h.len, wide: h.wide, k: Math.min(1, t / 2.5) });
}
function m5Under(C, p, at) { const M = C.m1; if (M.f.out == null) return false; const l = m5Loc(C, p); return M.fleet.some(h => { const q = m5Hull(C, h, at); return !!q && Math.abs(l.u - q.u) < q.len * 0.46 && Math.abs(l.v - q.v) < q.wide * 0.42; }); }   // is this point under one of them (at: at that time, as a shot's ring asks: will a hull be over it when it lands)
function m5storyAt(C, id) { // where a goal is now: { x, y, r }, or null
  const M = C && C.m1; if (!M || !M.m5) return null; const K = M5STORY, k = String(id).replace(/^place:m5/, ''), c = C.carrier;
  if (/^w\d+$/.test(k)) { const pts = K.w[m5Path(C)], p = pts && pts[+k.slice(1)]; return p ? Object.assign(m3P(C, p), { r: 60 }) : null; }
  if (k === 'home') return c ? { x: c.x, y: c.y, r: 120 } : null; if (k === 'hold') return M.hold ? { x: M.hold.x, y: M.hold.y, r: 150 } : null; if (k === 'relay') return m5Relay(C); if (k === 'road') return m5RoadMark(C); if (k === 'ceres') return { x: K.home.x, y: K.home.y, r: K.home.r }; if (k === 'post') return m5Post(C);
  return null;
}
const m5Goal = (C, k, name) => { const p = m5storyAt(C, 'place:m5' + k); return p ? { id: 'place:m5' + k, kind: 'place', name, x: p.x, y: p.y, r: p.r } : null; };
const m5Frac = C => { const R = C.m1.road; return R ? (R.side - R.race) / ((R.warn - R.race) || 1) : 0; };   // where she is between the two lanes of the choice: 0 the road, 1 the relay
function m5storyGoal(C) {
  const M = C && C.m1, W = M5STORY.marks; if (!M || !M.m5 || C.result) return null; const ph = M.ph, key = m5Path(C);
  if (key && !M.act) {
    const pts = M5STORY.w[key], h = m3storyHale(C), s = m3Along(C, pts, h); let run = 0, i = 1; for (; i < pts.length - 1; i++) { run += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (run > s + 320) break; }
    if (m3D(h, m3P(C, pts[0])) > 700 && s < 10) i = 0; return m5Goal(C, 'w' + i, ph === 'gate' ? W.ring : ph === 'edge' ? W['m' + Math.min(3, M.mk + 1)] : ph === 'run' ? W.run : W.trail);
  }
  if (ph === 'under') return m5Goal(C, 'hold', W.hold) || m5Goal(C, 'home', W.home);                    // (where he was when they came out: nothing to fly to)
  if (ph === 'choice') return m5Frac(C) > 0.5 ? m5Goal(C, 'relay', W.relay) : m5Goal(C, 'road', W.road);   // the lane she is nearer to
  if (ph === 'warn' || ph === 'hold') return m5Goal(C, 'relay', W.rel); if (ph === 'race' || ph === 'home' || ph === 'over' || M.act === 'm5slip2' || M.act === 'm5home') return m5Goal(C, 'ceres', W.ceres);
  return m5Goal(C, 'home', W.home) || m5Goal(C, 'ceres', W.ceres);
}
const m5storyRows = C => { const M = C && C.m1, W = M5STORY.marks; return M && M.m5 && !C.result && M.ph === 'choice' ? [m5Goal(C, 'relay', W.relay), m5Goal(C, 'road', W.road)].filter(Boolean).map(g => Object.assign(g, { group: 'places' })) : []; };
const m5WarnLeft = R => !R || (R.warn - R.race) * (R.sx || 1) < 0;   // is the relay's lane the one on the left of the screen
function m5storyWords(C) {
  const M = C && C.m1, W = M5STORY.words; if (!M || !M.m5) return ''; if (M.act) return M.act === 'm5open' ? W.open : M.act === 'm5home' ? W.home : W.slip;
  if (M.ph === 'choice') { const left = m5WarnLeft(M.road); return W.choice.replace('{a}', left ? 'left' : 'right').replace('{b}', left ? 'right' : 'left'); }
  if (M.ph === 'hold') return W.hold.replace('{n}', Math.round(M.msg * 100)); return W[M.ph] || W.over;
}
function m5storySpot(C, at) { // a shot of this mission's own
  const K = M5STORY, c = C.carrier; if (at === 'm5mark') return m3P(C, K.w.mk[2]); if (at === 'm5rim') return m5Map(C, K.R * 0.93, 1500); if (at === 'm5in') return m5Map(C, K.R * 0.72, 2400);
  if (at === 'm5ceres' && c) { const dx = K.home.x - c.x, dy = K.home.y - c.y, d = Math.hypot(dx, dy) || 1, k = Math.min(d / 2, 600) / d; return { x: c.x + dx * k, y: c.y + dy * k }; }
  return null;
}
function m5storyDo(C, line) { // the orders lines give
  const M = C.m1; if (!line || !line.do) return; const d = line.do;
  if (d === 'clocks') M.f.clocks = M.f.clocks || C.t; else if (d === 'ping') M.pings = [C.t + 300, C.t + 3400]; else if (d === 'hush') M.f.hush = M.f.hush || C.t; else if (d === 'light') M.f.light = M.f.light || C.t; else if (d === 'out') m5Out(C); else if (d === 'arrive') M.f.arrive = M.f.arrive || C.t; else if (d === 'black') M.f.black = M.f.black || C.t;
}
function m5Out(C) { // they begin to come out. The first passes right over him
  const M = C.m1; if (M.f.out != null) return; const q = m5Loc(C, m1storyUnit(C, 'Hale') || m3storyHale(C)), h = M.fleet[0]; h.v = q.v + 250; h.u0 = q.u - h.len / 2 - 1700; M.f.out = C.t;
}
// ---------- the cruiser: from post to post behind him ----------
function m5Post(C) {
  const M = C.m1, K = M5STORY, P = p => Object.assign(m3P(C, p), { r: 0 }), ph = M.ph, key = m5Path(C), c = C.carrier;
  if (key && ph !== 'run') { const pts = K.w[key], q = m3Line(pts, Math.max(0, m3Along(C, pts, m3storyHale(C)) - 900)); return P([q.x, q.y]); }
  if ((ph === 'run' && (M.prog > 0.08 || m3storyAge(C) > 10)) || ph === 'clear' || ph === 'slip') return P(K.w.post);
  return { x: c.x, y: c.y, r: 0 };
}
function m5Carrier(C) {
  const M = C.m1, c = C.carrier, S = C.fq, N = C.nav; if (!c || !(c.hp > 0) || M.act || M.road || M.ph === 'under') return; const last = M.ph === 'clear' || M.ph === 'run';
  if (!last && ((S && (S.mode === 'with' || S.docked)) || (N && N.on && !/^place:m5/.test(String(N.id))) || (N && N.on && N.click))) return;
  if (!C.cockpit && C.input && (C.input.thrust || C.input.turn || C.input.brake)) M.steerAt = C.t; if (M.steerAt != null && C.t - M.steerAt < 8000) return;   // (he steers her himself)
  const auto = (S && S.home === 'go') || !C.cockpit, g = auto && !last ? m5storyGoal(C) : null, id = g ? g.id : 'place:m5post', p = m5storyAt(C, id); if (!p || (N && N.on && N.id === id)) return; const d = m3D(c, p); if (d < (g ? 330 : 300) + p.r) return;
  const n0 = C.events.length; campNavGo(C, { id, kind: 'place', name: g ? g.name : 'Story', x: p.x, y: p.y, r: p.r }, last || d > 3200); m5Hush(C, n0);
}
const m5Hush = (C, n0) => { for (let i = C.events.length - 1; i >= n0; i--) if (C.events[i].type === 'nav') C.events.splice(i, 1); };   // (her own flying: no line says it)
// ---------- his hand off the stick: the autopilot takes him along (as Missions 3 and 4) ----------
function m5Idle(C) {
  const M = C.m1, S = C.fq, I = C.cockpit && C.cockpit.input; if (!I || M.act || typeof campFleetQDo !== 'function') return; const own = S && (S.home || S.docked || (C.clickord && C.clickord.hale));
  if (own || (typeof CAMPFLEETQKEYS === 'function' && CAMPFLEETQKEYS(I))) { M.keyAt = C.t; return; } if (['under', 'hold', 'slip', 'over'].indexOf(M.ph) >= 0) return;
  const g = m5storyGoal(C), h = m3storyHale(C); if (!g || m3D(g, h) < 500 + (g.r || 0)) { M.keyAt = Math.max(M.keyAt, C.t - 6000); return; }
  if (C.t - M.keyAt < M5STORY.idle * 1000) return; M.keyAt = C.t; const n0 = C.events.length, r = campFleetQDo(C, 'go', 'key'); m5Hush(C, n0);
  if (r && r.ok) { M.auto = (M.auto || 0) + 1; m3storySay(C, 'The autopilot has the stick. Touch a key to fly'); } else if (S && C.carrier) { S.mode = 'go'; S.home = 'go'; S.wrote = ''; M.auto = (M.auto || 0) + 1; }
}
const m5Hands = C => { const I = C.cockpit && C.cockpit.input; if (I) Object.assign(I, { turn: 0, thrust: 0, brake: false, boost: false }); };   // (what the autopilot left in the stick goes with it)
// ---------- the few that turn, and their shots. A shot is a place and a time: its ring is on the screen from the moment it is aimed, and whoever is out of the ring when it lands is not hit. One that lands under a big hull is STOPPED by the hull ----------
function m5Hunt(C) { const M = C.m1, K = M5STORY.hunt, e = M5STORY.e, h = m3storyHale(C); M.hunt = []; for (let i = 0; i < K.n; i++) M.hunt.push({ x: h.x - e.x * 3200 - e.y * (i - 1) * 900, y: h.y - e.y * 3200 + e.x * (i - 1) * 900, rot: Math.atan2(e.y, e.x) }); M.fireAt = C.t + 2600; }
function m5HuntStep(C, dt, hale) {
  const M = C.m1, K = M5STORY.hunt, e = M5STORY.e, c = C.carrier, back = K.back * (M.ph === 'clear' ? 1.4 : 1); if (!M.hunt) return;
  M.hunt.forEach((q, i) => {
    const tx = hale.x - e.x * back - e.y * (i - 1) * K.off, ty = hale.y - e.y * back + e.x * (i - 1) * K.off, dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy), k = d > 1 ? Math.min(1, Math.min(K.v, d * 1.6) * dt / d) : 0; q.x += dx * k; q.y += dy * k; q.rot = Math.atan2(hale.y - q.y, hale.x - q.x);
    if (c) { const cx = q.x - c.x, cy = q.y - c.y, cd = Math.hypot(cx, cy) || 1; if (cd < K.keep) { q.x = c.x + cx / cd * K.keep; q.y = c.y + cy / cd * K.keep; } }   // (never over the cruiser's picture)
  });
  if (!M.f.told && C.bullets.some(b => !b.dead && b.team === 'earth' && M.hunt.some(q => Math.hypot(b.x - q.x, b.y - q.y) < 200))) { M.f.told = C.t; m3storySay(C, 'Your guns do nothing to them. Run'); }
}
function m5Shot(C, x, y, secs, from, dmg) { const M = C.m1; M.shots.push({ x, y, r: M5STORY.fire.r, from, born: C.t, at: C.t + secs * 1000, dmg: dmg == null ? M5STORY.fire.dmg : dmg, n: ++M.shotN }); }
function m5ShotsStep(C, hale) {
  const M = C.m1, F = M5STORY.fire;
  M.shots.forEach(s => {
    if (s.done || C.t < s.at) return; s.done = C.t; if (m5Under(C, s)) { s.stopped = true; M.stops++; return; }   // (the hull over it takes it)
    C.events.push({ type: 'tboom', x: s.x, y: s.y, r: 70 }); if (hale === C.carrier || m3D(s, hale) > s.r + (hale.r || 0)) return; const a = Math.atan2(hale.y - s.y, hale.x - s.x); M.hits++; campHurt(C, hale, s.dmg, undefined, a + Math.PI); hale.vx += Math.cos(a) * F.knock; hale.vy += Math.sin(a) * F.knock;
  });
  M.shots = M.shots.filter(s => !s.done || C.t - s.done < 350);
}
function m5Fire(C, hale, run) { // the next shots at him. run: in the run, harder the farther he is; else the slow fire while he waits for her
  const M = C.m1, F = M5STORY.fire, H = M.hunt; if (!H || !H.length || hale === C.carrier || C.t < (M.fireAt || 0)) return;
  const hurt = hale.hp < (hale.maxHp || 1) * F.mercy ? 1.5 : 1, vx = hale.vx || 0, vy = hale.vy || 0, v = Math.hypot(vx, vy), a = v > 40 ? Math.atan2(vy, vx) : hale.rot || 0, at = s => [hale.x + vx * s, hale.y + vy * s], gun = k => { const q = H[k % H.length]; return [q.x, q.y]; };
  M.fireAt = C.t + (run ? F.every[0] + (F.every[1] - F.every[0]) * Math.min(1, M.prog) : F.slow) * hurt * 1000; const k = run ? (M.volley = (M.volley || 0) + 1) % 4 : 1;
  if (k === 0) { const hole = M.rng() < 0.5 ? 1 : 2, q = at(F.wall); [-1.5, -0.5, 0.5, 1.5].forEach((o, j) => { if (j !== hole) m5Shot(C, q[0] - Math.sin(a) * o * 240, q[1] + Math.cos(a) * o * 240, F.wall, gun(j)); }); return; }   // a wall across his way with one hole in it, beside his nose
  if (k === 2) { [0, 0.28, 0.56].forEach((o, j) => { const q = at(F.lead + o); m5Shot(C, q[0], q[1], F.lead + o, gun(j)); }); return; }   // three along his course
  const q = at(F.lead); m5Shot(C, q[0], q[1], F.lead, gun(0));                                              // one where he will be if he does not turn
}
// NOOR IS CUT OFF, AND PIM TURNS BACK: the story flies the two of them (unless the player has given one an order of his own: then that pilot does that)
function m5Wing(C, hale, age) {
  const M = C.m1, K = M5STORY.cut, f = M.f, noor = m1storyUnit(C, 'Noor'), pim = m1storyUnit(C, 'Pim'), tight = M.ph === 'run' || M.ph === 'clear' ? 1.5 : 1, out = u => !!u && u !== C.carrier && u.hp > 0 && !u.docked;
  if ((M.ph === 'run' || M.ph === 'clear') && !f.cut && m3storySaid(C, 'run', 0.3) && (M.ph === 'clear' || M.prog > K.at || age > K.secs)) { f.cut = C.t; if (out(noor)) { M.cutAt = { x: noor.x - M5STORY.e.x * 500, y: noor.y - M5STORY.e.y * 500 }; m3storySay(C, 'Noor is cut off behind you'); } }
  if (f.cut && !f.pim && C.t - f.cut > K.pim * 1000) { f.pim = C.t; if (out(pim) && out(noor)) m3storySay(C, 'Pim has turned back for her'); }
  if (f.cut && !f.rejoin && (C.t - f.cut > K.back * 1000 || !out(noor) || !out(pim))) f.rejoin = C.t;
  if (f.rejoin && !f.back && (C.t - f.rejoin > 7000 || [noor, pim].every(u => !out(u) || m3D(u, hale) < K.near))) f.back = C.t;
  const held = f.cut && !f.rejoin && M.cutAt;
  if (held && out(noor) && M.hunt && C.t >= (M.cutFire || 0)) { M.cutFire = C.t + 800; const a = M.rng() * 6.283, q = M.hunt[2] || M.hunt[0]; m5Shot(C, noor.x + Math.cos(a) * 300, noor.y + Math.sin(a) * 300, 1.3, [q.x, q.y]); }   // (the shots that keep her back: round her, and shown as every shot is)
  m3storyWing(C, 'Noor', held ? 'cut' : 'st' + tight, held ? { kind: 'fly', x: M.cutAt.x, y: M.cutAt.y, v: 170 } : m3Form(-90 * tight, -150 * tight));
  m3storyWing(C, 'Pim', held && f.pim && out(noor) ? 'back' : 'tail' + tight, held && f.pim && out(noor) ? { kind: 'form', ref: noor.id, ox: 60, oy: 95 } : m3Form(-170 * tight, 130 * tight));
}
// ---------- the phases ----------
const m5Said = (C, id, s) => m3storySaid(C, id, s);
function m5storyStep(C, dt) {
  const M = C.m1; if (!M || !M.m5 || C.result) return; const K = M5STORY, ph = M.ph, age = m3storyAge(C), hale = m3storyHale(C), c = C.carrier, late = age > (K.wait[ph] || 1e9), go = p => m3storyGo(C, p);
  if (c) c.deathless = true; const own = m1storyUnit(C, 'Hale'); if (own) own.deathless = true;
  if (!M.begun) { M.begun = true; if (C.cockpit) C.cockpit.settle = false; C.ships.forEach(u => { if (u.team === 'earth' && u.kind === 'fighter') { u.rot = K.out; u.vx = Math.cos(K.out) * 220; u.vy = Math.sin(K.out) * 220; } }); }
  if (typeof m1flowStep === 'function') m1flowStep(C, dt);
  const I = C.input || {}; M.steer = M.road && !C.cockpit && !(C.m1cine && C.m1cine.on) ? Math.max(-1, Math.min(1, (+I.turn || 0) + (+I.strafe || 0))) * (M.road.sx || 1) : 0;   // (on the road home the arrows, or A and D, slide the cruiser from lane to lane: read here, before the fleet's orders clear her stick, src/campfleetq.js)
  m5ShotsStep(C, hale); if (M.hunt && !M.act) m5HuntStep(C, dt, hale); if (M.act) { m5ActStep(C); return; }
  const key = m5Path(C); if (key) M.prog = m3Along(C, K.w[key], hale) / m5Len(key);
  if (!M.road) m5Wing(C, hale, age);
  C.ceasefire = ph === 'under';                                                                           // (they pass over: nobody's guns answer)
  if (M.road && M.road.on && c) { const R = M.road, l = R.v / K.road.cam + 450; C.m1cam = { on: true, x: c.x + R.dir.x * l, y: c.y + R.dir.y * l, z: K.road.z, pan: K.road.cam }; } else if (M.road && C.m1cam && !M.act) C.m1cam = null;   // (the road has no bars: the camera rides ahead of her so that what comes is seen)
  if (ph === 'dark') { if (M.prog > 0.96 || late) go('bend'); }
  else if (ph === 'bend') { if (M.prog > 0.96 || late) { C.cues.m5gate = C.t; go('gate'); } }                                                  // (the cue: The Old Ones begins)
  else if (ph === 'gate') { if (M.prog > 0.97 || late) go('edge'); }
  else if (ph === 'edge') { M.mk = K.mkAt.filter(s => M.prog * m5Len('edge') > s - 160).length; if (m5Said(C, 'ore', 0.8) && (M.prog > 0.96 || late)) m5Act(C, 'm5open', 'under'); }
  else if (ph === 'under') { if (m5Said(C, 'over', 1) || late) { M.f.turn = C.t; m5Hunt(C); go('run'); } }                                     // (then a few of them turn around)
  else if (ph === 'run') { m5Fire(C, hale, true); if (M.prog > 0.96 || late) go('clear'); }                                                    // (clear of the ring: the hard fire stops there, whoever is still behind him)
  else if (ph === 'clear') { if (!M.f.back) m5Fire(C, hale, false); if (hale.hp < (hale.maxHp || 0) && (typeof campHurtOn !== 'function' || !campHurtOn() || m3D(hale, C.carrier) <= CAMP.mend.range) /* his hull mends only beside the cruiser (src/camphurt.js; Troy, 20 Dec 2026); ?hurtguns=0: anywhere, as before */) hale.hp = Math.min(hale.maxHp, hale.hp + hale.maxHp * 0.06 * dt); if (m5Said(C, 'back', 0.5) && ((m3D(hale, c) < K.near.home && m3D(c, m3P(C, K.w.post)) < K.near.post) || late)) m5Act(C, 'm5slip', 'choice'); }
  else if (ph === 'choice') m5Choose(C, age, late);
  else if (ph === 'warn') m5Stop(C, late);
  else if (ph === 'hold') m5Hold(C, age, late);
  else if (ph === 'race') m5Race(C, age, late);
  else if (ph === 'over') { if (age > 1.2) { C.ceasefire = false; campEnd(C, 'won', 'story'); } return; }
  if (!M.act) C.ceasefire = M.ph === 'under';
  if (!M.act) { m5Idle(C); m5Carrier(C); }
}
// ---------- THE ROAD HOME. The slip engine (src/m1acts.js) counts, takes the fighters aboard (src/slipdock.js) and gives the go; from the go the road is this file's own, because it is STEERED and because it stops at the relay or does not ----------
function m5RoadGo(C) {
  const M = C.m1, S = M.slip, c = C.carrier, K = M5STORY, z = K.home, o = S.o0[c.id] || { x: 0, y: 0 }; S.phase = 'done'; M.slipped = true; M.hunt = null; M.shots = []; let R = M.road;
  if (!R) {
    const dx = z.x - c.x, dy = z.y - c.y, d = Math.hypot(dx, dy) || 1, dir = { x: dx / d, y: dy / d }, n = { x: -dir.y, y: dir.x }, rl = m5Relay(C), rs = (rl.x - c.x) * dir.x + (rl.y - c.y) * dir.y, ro = (rl.x - c.x) * n.x + (rl.y - c.y) * n.y, sg = ro > 0 ? 1 : -1, warn = ro - sg * K.relay.beside;
    R = M.road = { A: { x: c.x, y: c.y }, dir, n, ang: Math.atan2(dy, dx), D: Math.max(4000, d - K.road.stop), s: 0, v: 0, side: 0, sv: 0, rs, warn, race: warn - sg * K.relay.lanes, leg: 1, want: K.road.v1, acc: K.road.v1 / 3.3, stop: null, to: null };
    R.sx = n.x < 0 ? -1 : 1;                                                                              // LEFT IS THE LEFT OF THE SCREEN: her own left, when she flies down the screen, is the right of it
    R.dec = Math.max(2500, rs - K.relay.short - K.relay.brake);                                           // where the choice is taken: she can still stop beside the relay from here
  } else { R.leg = 2; R.want = K.road.v3; R.acc = K.road.v3 / 3; R.stop = null; R.to = null; }
  R.on = true; R.at = C.t; R.ids = S.ids.slice(); R.o0 = {}; R.ids.forEach(id => { const q = S.o0[id] || o; R.o0[id] = { x: q.x - o.x, y: q.y - o.y }; });
}
function m5RoadPut(C, dt) { // she, and who is aboard her, are where the road says
  const R = C.m1.road, c = C.carrier; if (!R || !c || !R.ids) return; const x = R.A.x + R.dir.x * R.s + R.n.x * R.side, y = R.A.y + R.dir.y * R.s + R.n.y * R.side;
  R.ids.forEach(id => { const u = id === c.id ? c : C.by[id]; if (!u || !(u.hp > 0)) return; const o = R.o0[id] || { x: 0, y: 0 }; u.x = x + o.x; u.y = y + o.y; u.vx = R.dir.x * R.v; u.vy = R.dir.y * R.v; u.rot += Math.atan2(Math.sin(R.ang - u.rot), Math.cos(R.ang - u.rot)) * Math.min(1, dt * 4); });
}
function m5HomeStop(C) { const R = C.m1.road; if (R && R.on && R.stop == null) { R.stop = R.D; R.sdec = Math.max(40, R.v * R.v / (2 * Math.max(600, R.D - R.s))); R.to = null; } }   // the approach: she slows all the way in, and stops short of Ceres
function m5storyAfter(C, dt) { // the end of each tick (src/campaign.js campTick, after the slip engine's own step): she is put where the road says
  const M = C && C.m1; if (!M || !M.m5 || C.result) return; const S = M.slip, c = C.carrier, K = M5STORY; if (!c) return; if (S && S.phase === 'run') m5RoadGo(C); const R = M.road; if (!R || !R.on) return;
  let top = R.want; if (R.stop != null) top = Math.min(top, Math.max(26, Math.sqrt(2 * R.sdec * Math.max(0, R.stop - R.s)))); R.v = Math.min(R.v + R.acc * dt, top); R.s += R.v * dt;
  if (R.stop != null && R.s >= R.stop - 1) { R.s = R.stop; R.v = 0; R.on = false; R.stopped = C.t; }
  const lo = Math.min(R.warn, R.race) - K.road.edge, hi = Math.max(R.warn, R.race) + K.road.edge; let st = M.steer || 0; if (R.to != null && !st) { const d = R.to - R.side; st = Math.abs(d) < 6 ? 0 : Math.sign(d) * Math.min(1, Math.abs(d) / 140); }
  R.sv += (st * K.road.steer - R.sv) * Math.min(1, dt * 5); if (R.v > 60) R.side = Math.max(lo, Math.min(hi, R.side + R.sv * dt));
  m5RoadPut(C, dt);
  if (!R.on) { C.m1fx = null; return; } if (!C.m1fx || C.m1fx.kind !== 'slip') C.m1fx = { kind: 'slip', at: R.at, k: 0 }; Object.assign(C.m1fx, { sp: Math.min(1, R.v / K.road.v1), s: R.s, ang: R.ang, D: R.D });
  if (C.ships.some(u => u.team === 'alien' && u.hp > 0)) m1actClear(C, C.t - R.at > 5000 ? null : (u => Math.hypot(u.x - c.x, u.y - c.y) > 2400));   // (the chase is left behind)
}
// THE CHOICE, by steering: the lane of the relay, or the road. An order to one of the two marks (the map's list) is the same choice. Nobody at the wheel: she does not stop
function m5Choose(C, age, late) {
  const M = C.m1, R = M.road, K = M5STORY, N = C.nav; if (!R) { m5Chosen(C, 'race'); return; }
  if (N && N.on) { const k = /^place:m5(relay|road)$/.exec(String(N.id)); if (k) { M.sent = k[1] === 'relay' ? 'warn' : 'race'; R.to = R[M.sent]; } C.nav = null; }
  if (M.steer) { M.sent = ''; R.to = null; }                                                             // (his hand on her again: the order is over)
  const F = M.flow, at = F && F.endAt.choice, left = at != null ? Math.max(0, 6.5 - (m1flowClock(C) - at)) : Math.max(6.5, 24 - age); R.want = Math.max(900, Math.min(2400, (R.dec - R.s) / Math.max(0.75, left)));   // (she comes to the relay when the three have said what each way costs, and a moment after)
  M.left = Math.min(M.left == null ? 99 : M.left, (R.dec - R.s) / Math.max(1, R.v));                     // s: how long is left to choose, told on the screen
  if (R.s >= R.dec || late) m5Chosen(C, M.sent || (m5Frac(C) >= 0.8 ? 'warn' : 'race'));
}
function m5Chosen(C, w) {
  const M = C.m1, R = M.road, K = M5STORY; M.choice = w; C.m1choice = w; if (!R) { m3storyGo(C, 'over'); return; }
  if (w === 'warn') { R.to = R.warn; R.stop = Math.max(R.s + 600, R.rs - K.relay.short); R.sdec = Math.max(40, R.v * R.v / (2 * (R.stop - R.s))); } else { R.to = null; R.want = K.road.v2; R.acc = K.road.v2 / 4; M.raceAt = C.t + 2600; }
  m3storyGo(C, w);
}
function m5Stop(C, late) { // she stops beside the relay; the wing comes out of her and the stick comes back
  const M = C.m1, R = M.road, D = M.dock; if (R.on && !late) return; if (R.on) { R.s = R.stop; R.v = 0; R.on = false; R.stopped = C.t; C.m1fx = null; }
  if (M.slipOpts) M.slipOpts.stay = false; if (D && D.st !== 'done' && !late) return; if (D && D.st !== 'done') slipdockFree(C);
  if (M.stick && !C.cockpit && C.by[M.stick] && C.by[M.stick].hp > 0 && C.ships.indexOf(C.by[M.stick]) >= 0 && typeof campCockpitTake === 'function') campCockpitTake(C, M.stick, true); if (M.kept) slipdockPulses(C); m5Hands(C); M.keyAt = C.t - 6000; C.m1cam = null;
  m3storyGo(C, 'hold');
}
function m5Hold(C, age, late) { // the warning goes out; the chase comes in, and is fought: ships of the battle, the wing goes at them
  const M = C.m1, K = M5STORY.hold, R = M.road, c = C.carrier; M.msg = Math.min(1, age / K.secs); M.waves = M.waves || 0;
  while (M.waves < K.waves.length && age >= K.waves[M.waves][0]) { const n = K.waves[M.waves][1], a = R.ang + Math.PI + (M.waves ? 0.5 : -0.3); for (let i = 0; i < n; i++) { const u = m3storySpawn(C, 'drone', { x: c.x + Math.cos(a) * K.from - Math.sin(a) * (i - 1) * 220, y: c.y + Math.sin(a) * K.from + Math.cos(a) * (i - 1) * 220 }, { wave: 'm5' }); if (u) u.rot = a + Math.PI; } M.waves++; }
  m3storyFight(C, C.ships.some(u => u.team === 'alien' && u.hp > 0));
  if ((M.msg >= 1 && m5Said(C, 'warn', 0.8)) || late) { M.msg = 1; m3storyFight(C, false); m5Act(C, 'm5slip2', 'home'); }
}
function m5Race(C, age, late) { // the road, kept: their shots come up the road at her, each shown before it lands; one that lands on her costs some of the lead
  const M = C.m1, R = M.road, K = M5STORY.race, c = C.carrier; M.lead = Math.min(K.lead + 1, M.lead + 0.04 / 60);
  M.rr.forEach(r => { if (r.done || C.t < r.at) return; r.done = C.t; const p = m5Ring(C, r); C.events.push({ type: 'tboom', x: p.x, y: p.y, r: 70 }); if (Math.abs(R.side - r.side) > r.r * 0.9 + 20) return; M.rhits++; M.lead = Math.max(0.3, M.lead - K.hit); if (c.hp > c.maxHp * 0.3) campHurt(C, c, K.dmg); }); M.rr = M.rr.filter(r => !r.done || C.t - r.done < 350);
  const home = R.s >= R.D - R.v * M5STORY.road.brake; if (R.on && !home && !late && C.t >= (M.raceAt || 0) && R.D - R.s > R.v * (M5STORY.road.brake + K.show + 0.4)) {
    M.raceAt = C.t + K.every * 1000; const n = (M.rvolley = (M.rvolley || 0) + 1), mid = (R.warn + R.race) / 2, add = side => M.rr.push({ side, r: K.r, born: C.t, at: C.t + K.show * 1000, n: ++M.shotN });
    if (n % 3 === 0) { const keep = Math.floor(M.rng() * 3); [-1, 0, 1].forEach((b, j) => { if (j !== keep) add(mid + b * 430); }); } else add(Math.max(mid - 560, Math.min(mid + 560, R.side + R.sv * 0.5)));   // two of the three lanes at once, or one on her
  }
  if (home || late) m5Act(C, 'm5home', 'over');
}
const m5Ring = (C, r) => { const R = C.m1.road, k = Math.max(0, Math.min(1, (C.t - r.born) / (r.at - r.born))), s = R.s + M5STORY.race.ahead * (1 - k); return { x: R.A.x + R.dir.x * s + R.n.x * r.side, y: R.A.y + R.dir.y * s + R.n.y * r.side, k }; };   // where a shot of the road is now: it comes up the road to her and lands abreast of her
// ---------- the cinematics (as Mission 4's: src/m4story.js m4Act to ActEnd) ----------
function m5Act(C, id, next) {
  const M = C.m1, slip = id === 'm5slip' || id === 'm5slip2'; if (M.act) return; M.next = next; if (C.fq && C.fq.home) { M.homeWas = C.fq.home; C.fq.home = ''; C.fq.wrote = ''; } else M.homeWas = '';
  if (slip) { C.nav = null; if (C.carrier) C.carrier.park = true; M.slip = null; M.slipOpts = { anchor: C => C.carrier, dest: () => M5STORY.home, stop: M5STORY.road.stop, stay: true, party: C => [C.carrier].concat(C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked)) }; ['Noor', 'Pim'].forEach(w => { const u = m1storyUnit(C, w); if (u && u !== C.carrier) m3storyFree(u); }); m3storyGo(C, 'slip'); }
  if (id === 'm5home') { m5HomeStop(C); M.rr = []; m3storyGo(C, 'home'); }
  M.hail = 'scene'; m1actBegin(C, id); C.ceasefire = true;
  const h = m1storyUnit(C, 'Hale'); if (h && id === 'm5open' && !h.docked) { h.m3park = true; m3storySet(h, { kind: 'fly', x: h.x, y: h.y, v: 260 }); }   // (nobody is at his stick: he stays where he is)
}
// SHE STAYS IN THE FRAME (ORCH watched it, 17 Dec 2026: in the second slip, at 9,000 px/s, she was out of the picture for about eight seconds). A shot's camera glides to its point at the shot's own pan, so it is behind a ship
// that moves by her speed over that pan: 2,800 px at the rush shot's 3.2, more than the screen at its zoom. In a cinematic on the road the point is put forward by what would leave her more than `keep` px of the screen ahead of
// the middle; a shot that already has her nearer than that is as it was (the first slip, the race's way in to Ceres). PICTURE ONLY: C.m1cam is read by the scene's camera and by nothing else
function m5CamKeep(C, v) {
  const R = C.m1.road, c = C.carrier, K = M5STORY.road; if (!v || !R || !R.on || !c || !(v.z > 0)) return v;
  const lag = R.v / (v.pan > 0 ? v.pan : 1) + R.v / K.follow, ahead = (v.x - c.x) * R.dir.x + (v.y - c.y) * R.dir.y, l = Math.max(0, lag - ahead - K.keep / v.z); v.x += R.dir.x * l; v.y += R.dir.y * l; return v;
}
function m5ActStep(C) {
  const M = C.m1, d = C.m1scene, now = d && d.now, R = M.road, slip = M.act === 'm5slip' || M.act === 'm5slip2';
  if (now && now !== M.nowSeen) { M.nowSeen = now; if (now.shot) { M.shot = now.shot; M.shotAt = C.t; } if (now.do === 'spool' || now.do === 'slip') m1actDo(C, now); else m5storyDo(C, now); }
  const v = typeof m1storyShotView === 'function' ? m1storyShotView(C) : null; if (v) C.m1cam = m5CamKeep(C, v);
  if (M.act === 'm5slip2' && R && R.on && R.leg === 2 && R.s >= R.D - Math.max(R.v, 3000) * M5STORY.road.brake && d && !d.done) d.done = true;   // (Ceres is near: the approach begins)
  if (M.act === 'm5home') m5HomeStop(C);
  if (!d || d.done) { if (slip && !(R && R.on)) { if (typeof slipdockAll === 'function' && slipdockOn()) slipdockAll(C); if (!M.slip) m1actSlipSpool(C); if (M.slip.go == null) m1actSlipGo(C); }   // (skipped before the go: everybody is aboard at once, and she goes)
    if (M.act === 'm5slip2' && d && d.skipped) { if (M.slip && M.slip.phase === 'run') m5RoadGo(C); const Q = M.road; if (Q && Q.on && Q.leg === 2) { Q.v = Math.max(Q.v, 3000); Q.s = Math.max(Q.s, Q.D - Q.v * M5STORY.road.brake); m5RoadPut(C, 1); } }   // (the long road skipped: she is at the approach)
    m5ActEnd(C); }
}
function m5ActEnd(C) { // the bars lift; what a skipped line would have done is done. After the answer the stick comes back; on the road home nobody has one: they are aboard
  const M = C.m1, id = M.act, R = M.road; M.act = ''; M.hail = 'off'; C.m1cam = null; C.m1cine = { on: false }; C.ceasefire = false; if (!(R && R.on) && !(M.slip && M.slip.phase === 'run')) C.m1fx = null;
  if (id === 'm5open') { M.f.hush = M.f.hush || C.t; M.f.light = M.f.light || C.t; m5Out(C); M.f.out = Math.min(M.f.out, C.t - 14500); }   // (skipped or not: they are over him now)
  if (id === 'm5home') { M.f.arrive = M.f.arrive || C.t; M.f.black = M.f.black || C.t; if (R && R.ids && R.s < R.D) { R.s = R.D; R.v = 0; R.on = false; m5RoadPut(C, 1); } C.m1fx = null; }   // (skipped: she is where she would have stopped)
  C.ships.forEach(u => { if (u.m3park) { u.m3park = null; m3storyFree(u); } });
  if (id === 'm5open') { const u = m1storyUnit(C, 'Hale') || C.carrier; if (u) M.hold = { x: u.x, y: u.y }; if (M.dock && M.stick) slipdockFree(C, M.stick); if (M.stick && !C.cockpit && C.by[M.stick] && C.by[M.stick].hp > 0 && typeof campCockpitTake === 'function') campCockpitTake(C, M.stick, true); if (M.kept) slipdockPulses(C); m5Hands(C); M.keyAt = C.t - 6000; if (M.homeWas && C.fq) { C.fq.home = M.homeWas; C.fq.wrote = ''; } }
  if (M.next === 'home') { M.next = 'over'; m5Act(C, 'm5home', 'over'); return; }
  m3storyGo(C, M.next);
}
// ---------- the walk: the talk before, and the end card (the script has no talk after: it ends in the black); the way in and the win, which save nothing ----------
function m5storyWalk(ev, steps, ctx) { // walkNew asks (through corridorSteps), before Missions 4 and 3: the walk's steps, or null: not ours
  if (!m5storyOn() || m5storyIn() || typeof CORRIDOR !== 'object' || !ctx) return null; const id = CORRIDOR.step;   // (joined on: the walk is the story's, src/storyjoin.js)
  if (ev === 'won' && ctx.camp && ctx.camp.L && ctx.camp.L.m5) { m5storyEndScene(); return ['m5end']; }
  if (ev === 'start' && ctx.m5try) { ctx.m5talks = ['before']; return [id, 'launch']; }
  return null;
}
function m5storyTalk(w) { const q = w && w.ctx && w.ctx.m5talks; return q && q.length ? M5STORY.talks[q.shift()] || null : undefined; }   // the scene a corridor step plays, or undefined: not ours
function m5storyEndScene() {
  if (typeof walkRegister !== 'function' || WALKIN.scenes.m5end) return; const out = (w, h) => { if (w.m5out) return; w.m5out = true; if (h && typeof h.handOff === 'function') h.handOff('Title', {}); else w.done = true; };
  walkRegister({ id: 'm5end', enter(w, h) { if (h && typeof h.title === 'function') h.title('THE DOOR', 'The end of the try-out. Nothing was saved.  Enter: the title.  Reload the page: fly it again.'); }, update() {}, skip(w, h) { out(w, h); return 'stay'; }, done() { return false; }, leave(w, h) { out(w, h); } });
}
function m5storyStart(scene) { // the title asks, once a page: true when the try-out has taken the screen
  if (!m5storyTry() || typeof CAMP_ADDR !== 'object' || CAMP_ADDR.used || !scene || !scene.scene) return false; const at = m5storyIdx(); if (at < 0) return false; CAMP_ADDR.used = true; scene.leaving = true;
  const P = typeof campProgressLoad === 'function' ? campProgressLoad() : null; scene.scene.start('WalkIn', { event: 'start', ctx: { level: M5STORY.level, mission: at, techs: P && Array.isArray(P.techs) ? P.techs.slice() : [], m5try: true } }); return true;
}
function m5storyWon(scene) { // won: nothing is written to the save, whatever turned the switch on; the end card. false: not this mission
  const C = scene && scene.camp; if (!C || !C.L || !C.L.m5) return false;
  if (m5storyIn() || typeof walkGo !== 'function') { if (m5storyIn() && typeof storyjoinKeep === 'function' && C.m1) storyjoinKeep('m5', C.m1.choice); return false; }   // (joined on: it is saved as any win is, and which way he chose is kept beside the save for Mission 6)
  walkGo(scene, 'won', { level: M5STORY.level, mission: C.mission, techs: (scene.P && scene.P.techs) || [], camp: C, P: scene.P, replay: false }); return true;
}
