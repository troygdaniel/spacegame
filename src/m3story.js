// ---------- MISSION 3 OF THE NEW STORY: Poor Noor (Troy, 16 Dec 2026, of the draft script: "think i need to play the mission to know if its right"). A TRY-OUT: the whole mission, flown start to finish, with rough art. PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// SWITCH  CAMP.flags.m3story (OFF in the table). The address ?mission3=1 turns it on for the page AND takes him straight to it (src/title.js): the talk in the ready room, the launch, the flight, the talk after. A flight made that way is never
// written to the save. With the switch off this file changes nothing. It stands where the old 1.3, Haulers home, stood.
// The lines are the script's, word for word, as data in the scene table (src/m1flow.js plays it, as it does Missions 1 and 2): text only, nothing is recorded. The flight is a chain of PHASES (C.m1.ph); each has a goal on the map, words for the goal
// panel, and a way on that needs nobody: a clock, or the autopilot that takes him along when his hand has been off the stick (M3STORY.idle). So it can never stick.
//   ring1    follow Noor through the ice of Saturn's rings       hide     a patrol passes twice: behind the big ice, engines cut (being seen: a warning, then a short fight)      ring2    on, to the station
//   station  lights on, nobody there                             lane     behind it: a line of ships with no cockpits loading and leaving between green lights, watched from the ice
//   call     the cinematic: the voice, Noor's drift, the trap, Hale's silence      plan  three marks in order, under the trap      trap  the ambush bursts out facing the wrong way
//   choice   save her or follow the ore, by FLYING to one (or an order that sends a ship there)      save / ore   the branch      exit  back through the ice, chased      slip  the slip run, and the mission is won
//   m3storyOn() m3storyTry()          the switch; the try-out's address       m3storyMissions(level, ms)  the level's missions with 1.3 replaced       m3storyApply(C)  at campNew       m3storyStep(C, dt)  each tick
//   m3storyHold(C, u, dt)             a ship the story flies (u.m3hold)       m3storyGoal(C) m3storyAt(C, id) m3storyRows(C)  the goal, where it is, the marks of the map       m3storyWords(C)   the goal panel's line
//   m3storyDo(C, line) m3storyUnit(C, who) m3storySpot(C, at)   a line's order, who speaks, where a shot looks       m3storyWalk(ev, steps, ctx) m3storyTalk(w)   the walk's steps, and the talk a corridor step plays
// The voice on the radio is only ever called 'Voice'. WHO SHE IS IS NOT SAID ANYWHERE ON THE SCREEN.
const M3STORY = {
  addr: 'mission3', level: 1, at: 2,
  off: [1500, -2600],                                        // the station, px from Saturn's middle. Every point below is px from the STATION
  path1: [[-16300, 60], [-14900, -340], [-13500, 240], [-12100, -380], [-10700, 260], [-9300, -320], [-7900, 220], [-6600, -260], [-5300, -130]],   // Noor's way through the ice, to the hiding place
  path2: [[-5300, -130], [-4100, -420], [-2900, 120], [-1700, -260], [-760, -80]],                                  // and on to the station
  exit: [[-700, -900], [-1900, -420], [-3000, -950]],      // the quick way out (Troy, 17 Dec 2026: "now we're flying .. and ther is just silence for too long. feels like a bug": it went on to -6600, 45 s with nobody speaking)
  exitore: [[4300, 1500], [3000, 500], [1900, -700], [700, -1300]],   // the same after the ore: he is at the far end of the lane then, and the old way out was 80 s long
  big: [[-14880, 60, 180], [-13450, 640, 150], [-12050, 10, 190], [-10650, 640, 180], [-9250, 60, 170], [-7900, 620, 200], [-4050, -40, 180], [-2850, 510, 170], [-1650, 130, 150],     // the big ones: always on your right (she said keep left of them): x, y, r
    [-5300, 190, 235], [-7000, 330, 230],                                                                           // the one he hides behind (hide.rock), and the cruiser's. Any of the big ones hides him, and any that size
    [1390, -10, 85], [1180, -30, 60], [1020, -240, 70], [1480, -300, 80],                                           // the ice he watches the lane from
    [2900, -1020, 150], [3220, -920, 120], [2640, -1240, 130], [3380, -1250, 110]],                                 // the ice the ambush waits in
  hide: { at: [-5300, -130], rock: 9, cover: 230, least: 150, slow: 190, wait: 24, see: 1050, grace: 0.9, carrier: [-7000, -20], line: [[-1700, 900], [-9300, 860]], speed: 520, n: 3, fight: 40 },
  station: { r: 340, near: 900 }, lookout: [1250, -190],
  lane: { pts: [[420, 80], [1300, 170], [2600, 640], [4200, 1500], [5800, 2400]], n: 9, gap: 680, speed: 120, side: 105, lights: 340 },
  voice: { from: [-330, -420], to: [3300, -1700], v2: [3000, -3150], speed: 330, home: 230 },
  under: [[2200, -240], [3450, -460], [4350, -1150]],        // the three marks, in order
  noise: [1500, -2300], trap: [3000, -1130], foes: { skiff: 3, cutter: 2 },
  near: { path: 520, mark: 400, look: 430, choose: 820, ore: 1000 },
  carrier: { look: [780, -760], meet: [900, -1900], ore: [2400, -300] },
  slip: [-15000, -2600],
  pause: 4.5,                                                // s of nothing before Hale answers (line 37)
  idle: 18,                                                  // s with no hand on the stick, and the goal far: the autopilot takes him along
  wait: { ring1: 170, ring2: 100, station: 60, lane: 60, plan: 120, trap: 60, choice: 34, save: 45, home: 60, ore: 55, exit: 80 },   // s: the most each part may take before the story goes on by itself
  lead: { ahead: 330, top: 400, quick: 760 },
  words: {                                                   // the goal panel (short, plain, no full stop needed)
    ring1: 'Follow Noor through the ice', hide: 'Get behind the big ice and cut your engines', hid: 'Stay hidden. Engines off', seen: 'Seen. Deal with them', ring2: 'Follow Noor through the ice', station: 'Fly to the station', look: 'Look round the station',
    lane: 'Hide in the ice behind the station', watch: 'Stay in the ice and watch', call: 'Listen', plan: 'Go under the trap: fly to mark {n} of 3', trap: 'Hit them from behind', choice: 'Fly to her, or fly to the ore. You cannot do both',
    save: 'Get them off her', home: 'Walk her back to the Long Haul', ore: 'Stay on the last ore ship', exit: 'Follow Noor out, fast', slip: 'Slip', over: 'Away'
  },
  marks: { hide: 'Hide here', station: 'The station', look: 'Watch from here', k: 'Mark {n}', her: 'SAVE HER', ore: 'FOLLOW THE ORE', home: 'The Long Haul', way: 'Noor\'s way' },
  color: { Voice: '#ffc2d1', 'Traffic control': '#7dffb0' }
};
M3STORY.row = {
  id: 'poornoor', kind: 'escort', par: 480, hpScale: 1, dmgScale: 1, place: 'm3start', dock: '', start: 'm3start', startAt: [0, 0], m3: true,
  rocks: [], convoys: [], objectives: [{ type: 'story', n: 1 }], bonus: [{ id: 'hull', type: 'hull', pct: 60 }], traffic: [], cues: [], waves: []
};
// ---------- the scene table: the script's lines ----------
M3STORY.flow = {
  silence: ['camp.say.sight', 'camp.say.pirate.run', 'camp.say.pirate.break', 'camp.say.transport', 'camp.say.convoy', 'camp.say.thanks', 'camp.say.arrived'], fires: [],
  hostiles: C => m3storyFoes(C).length > 0,
  tests: {
    deep: C => C.m1.prog > 0.34 || m3storyAge(C) > 45 || C.m1.ph !== 'ring1', gone: C => !!C.m1.f.gone, station: C => !!C.m1.f.station, lane: C => !!C.m1.f.lane, plan: C => C.m1.ph === 'plan', burst: C => !!C.m1.f.burst,
    choice: C => !!C.m1.f.choice, saved: C => !!C.m1.f.saved, ore: C => C.m1.ph === 'ore', slipped: C => !!C.m1.f.slipped, exit: C => C.m1.ph === 'exit'
  },
  scenes: [
    { id: 'rings1', when: { t: 3 }, lines: [{ who: 'Pim', text: 'Wow. Okay. Wow.' }, { who: 'Noor', text: "Stay on my tail. Don't chase the pretty ones.", gap: 0.8 }] },
    { id: 'rings2', when: { after: 'rings1', test: 'deep', secs: 4 }, lines: [{ who: 'Pim', text: 'How do you know this route?' }, { who: 'Noor', text: 'I read.', gap: 0.8 }, { who: 'Pim', text: 'What book has this in it?', gap: 0.5 }, { who: 'Hale', text: 'Eyes on the ice, Pim.', gap: 0.6 }] },
    { id: 'gone', when: { after: 'rings2', test: 'gone' }, lines: [{ who: 'Pim', text: "They're gone. Can we go?" }, { who: 'Noor', text: 'Wait. They always come by twice.', gap: 0.7 }] },
    { id: 'station', when: { after: 'gone', test: 'station', secs: 1 }, lines: [{ who: 'Arjun', text: 'No answer on any channel.' }, { who: 'Pim', text: "Maybe they're out.", gap: 0.9 }, { who: 'Vance', text: 'All of them?', gap: 0.6 }, { who: 'Arjun', text: 'No damage. No bodies. And no ore.', gap: 1.4 }, { who: 'Hale', text: 'Like Ceres.', gap: 0.9 }] },
    { id: 'lane', when: { after: 'station', test: 'lane', secs: 1 }, lines: [{ who: 'Pim', text: 'No cockpits. None of them.' }, { who: 'Traffic control', text: 'Lane three, you are clear. Safe passage.', gap: 1.2 }, { who: 'Vance', text: "Somebody's talking to them.", gap: 0.9 }, { who: 'Hale', text: "Somebody's letting them in.", gap: 0.6 }, { who: 'Vance', text: "Those clearance codes are United Planets. This week's.", gap: 1.2 }, { who: 'President', text: "That isn't possible.", gap: 0.9 }, { who: 'Arjun', text: "No, ma'am. But I'm reading it.", gap: 0.6 }] },
    { id: 'plan', when: { after: 'lane', test: 'plan', secs: 0.5 }, lines: [{ who: 'Arjun', text: "They want us coming straight in. So don't." }, { who: 'Arjun', text: 'Pim, Noor, make noise up top. Hale, go under.', gap: 0.5 }, { who: 'Pim', text: 'Noise I can do.', gap: 0.3 }] },
    { id: 'now', when: { after: 'plan', test: 'burst', secs: 0.8 }, lines: [{ who: 'Arjun', text: 'Now.' }] },
    { id: 'choice', when: { after: 'now', test: 'choice', secs: 0.6 }, lines: [{ who: 'Arjun', text: 'One pass, Hal. Her, or the ore.' }, { who: 'President', text: 'I need to know where that ore goes.', gap: 0.5 }, { who: 'Noor', text: 'She asked for help.', gap: 0.8 }] },
    { id: 'save', when: { after: 'choice', test: 'saved', secs: 2 }, lines: [{ who: 'Voice', text: 'Your pilot on the left. Who taught her to fly?' }, { who: 'Noor', text: "Nobody you'd know.", gap: 1.4 }] },
    { id: 'ore1', when: { after: 'choice', test: 'ore', secs: 4 }, lines: [{ who: 'Voice', text: "They're at the airlock. Tell the President..." }, { pause: 1.8 }, { who: 'Hale', text: "We'll come back for her, Noor." }, { who: 'Noor', text: "You don't know that.", gap: 0.9 }] },
    { id: 'ore2', when: { after: 'ore1', test: 'slipped', secs: 0.8 }, lines: [{ who: 'Arjun', text: 'I have their heading. Uranus.' }] },
    { id: 'exit', when: { after: 'choice', test: 'exit', secs: 2 }, lines: [{ who: 'Noor', text: 'Left. Left again. Trust me.' }] }
  ]
};
// the three cinematics (the bars, the stick not his, fire held): Hale looks over at Noor; the call; the slip
M3STORY.acts = {
  m3look: { shot: 'm3noor', lines: [{ pause: 0.6, shot: 'm3haleNoor' }, { pause: 2.6, shot: 'm3noor' }] },
  m3call: { shot: 'm3voice', lines: [{ who: 'Voice', text: 'Anyone out there. They know I talked. Please.', shot: 'm3voice' }, { pause: 1.5, do: 'drift', shot: 'm3noor' }, { who: 'Pim', text: "Noor? You're drifting.", shot: 'm3noor' }, { who: 'Noor', text: "I'm fine.", gap: 0.9, shot: 'm3noor' }, { who: 'Arjun', text: 'Hal. This is a trap.', gap: 1.0, shot: 'm3voice' },
    { pause: M3STORY.pause, shot: 'm3hale' }, { who: 'Hale', text: "Then it's your call. Tell me where to fly.", shot: 'm3hale' }, { who: 'Pim', text: 'Did Stenton just ask for orders?', gap: 0.8, shot: 'm3three' }, { who: 'Vance', text: 'Fly, kid.', gap: 0.5, shot: 'm3three' }] },
  m3slip: { shot: 'spool', launch: 'launch', lines: [{ who: 'Arjun', text: 'Slip drive is hot. Three. Two. One.', shot: 'spool', do: 'spool' }, { pause: 0.3, do: 'slip', shot: 'rush' }, { pause: 60, shot: 'arrive' }] }
};
M3STORY.shots = {
  m3noor: { at: 'noor', z: [0.9, 1.1], t: 5, pan: 3 }, m3hale: { at: 'hale', z: [0.95, 1.3], t: 7, pan: 2.2 }, m3haleNoor: { at: 'm3two', z: [0.8, 0.85], t: 3, pan: 3 }, m3three: { at: 'm3two', z: [0.8, 0.7], t: 6, pan: 2 }, m3voice: { at: 'm3voice', z: [0.5, 0.62], t: 6, pan: 2.4 }
};
// ---------- the talks in the ready room (src/corrscene.js plays them; `eyes`: everyone turns to one of them) and the corridor's last moment (`play`: no words) ----------
M3STORY.talks = {
  before: { id: 'm3.before', after: '1.2', before: '1.3', place: 'lockers',
    cast: [{ who: 'pim', x: 130, face: 'right', pose: 'stand' }, { who: 'noor', x: 290, face: 'right', pose: 'hip' }, { who: 'hale', x: 470, face: 'right', pose: 'stand' }, { who: 'arjun', x: 640, face: 'right', pose: 'pad' }, { who: 'president', x: 880, face: 'left', pose: 'stand' }, { who: 'vance', x: 1060, face: 'left', pose: 'stand' }],
    beats: [{ who: 'arjun', to: 'hale', text: "The President still wants her meeting. It's on a station at Saturn." }, { who: 'vance', to: 'president', text: 'In this ship?' }, { who: 'president', to: 'vance', text: 'Nobody looks twice at this ship, Vance.' }, { who: 'pim', to: 'president', text: 'Thank you. I think.' },
      { who: 'hale', to: 'president', text: 'Who are we meeting?' }, { who: 'president', to: 'hale', text: 'Someone who asked me to come alone.' }, { who: 'hale', to: 'president', text: "And you're not." }, { who: 'president', to: 'hale', text: 'I tried alone. You were there.' },
      { who: 'arjun', to: 'hale', text: 'Patrols watch the open road. That leaves the rings.' }, { who: 'pim', to: 'arjun', text: 'Through them?' }, { who: 'noor', to: 'pim', text: "It's not so bad. Keep left of the big ones." }, { who: 'noor', eyes: 'noor', text: 'Probably.' }] },
  after: { id: 'm3.after', after: '1.3', before: '1.4', place: 'lockers',
    cast: [{ who: 'noor', x: 380, face: 'left', pose: 'stand' }, { who: 'pim', x: 640, face: 'left', pose: 'stand' }, { who: 'hale', x: 920, face: 'left', pose: 'stand' }],
    beats: [{ who: 'pim', to: 'noor', text: 'Did you see that place?' }, { who: 'pim', to: 'noor', text: 'Tape on the airlocks. Who\'d live in a place like that?' }, { who: 'noor', to: 'pim', text: 'People live there, Pim.' }, { who: 'pim', to: 'hale', text: 'What did I say?', act: { who: 'noor', do: 'walk', to: -240 } }, { who: 'hale', to: 'pim', text: 'Give her some room.' }] },
  door: { id: 'm3.door', after: '1.3', before: '1.4', place: 'stores', cast: [{ who: 'noor', x: -160, face: 'right', pose: 'stand', off: true }], beats: [], play: m3storyDoor }
};
function m3storyDoor(st, dt) { // she comes along the corridor, stops outside the shut door, and goes on. true: it is over
  const m = corrMember(st, 'noor'), go = x => { m.tx = x; m.face = 'right'; m.moving = true; st.dirty = true; }; if (!m) return true;
  if (!st.m3) { st.m3 = 1; go(600); return false; }
  if (st.m3 === 1) { if (!m.moving) { st.m3 = 2; st.m3t = 0; } return false; }
  if (st.m3 === 2) { st.m3t += dt; if (st.m3t >= 2900) { st.m3 = 3; go(1480); } return false; }
  return !m.moving;
}
// ---------- the switch, the row, the places, the words ----------
function m3storyTry() { // the try-out: the page was opened with ?mission3=1
  try { const m = typeof location !== 'undefined' && location && /[?&]mission3(?:=([^&#]*))?(?:[&#]|$)/i.exec(String(location.search || '')); return !!m && (typeof addrSwitch === 'function' ? addrSwitch(m[1] == null ? '' : m[1]) === true : true); } catch (e) { return false; }
}
function m3storyJoined() { // JOINED ON (Troy, 16 Dec 2026, "yes" to "add that ending and join mission 3 on, so it plays straight through"): on the play link (?preview=1) Mission 3 follows Mission 2 by itself; CAMP.flags.m3join, or ?mission3=0, takes it off
  try { const q = typeof location !== 'undefined' && location ? String(location.search || '') : ''; return typeof campFlag === 'function' && !!campFlag('m3join') && /[?&]preview=1(?:&|$)/.test(q) && !/[?&]mission3=(?:0|off|no|false)(?:&|$)/i.test(q); } catch (e) { return false; }
}
const m3storyOn = () => (typeof campFlag === 'function' && !!campFlag('m3story')) || m3storyTry() || m3storyJoined();
// THE BOARD IS THE STORYBOARD (Troy, 16 Dec 2026: "lets change this board.. so we are aligned on names.. and it lines up to the storyboard"): the story's nine missions by their storyboard names and numbers, in its three rows, each under
// its question. The ones not made yet are there, dim, and cannot be picked; the older missions are off the board, not out of the game (?mission3=0 shows the board as it was). The storyboard itself is private: keep the two the same by hand
M3STORY.board = { soon: 'to come', rows: [['Who is after her?', ['The Escort', 'The Envoy', 'Poor Noor']], ['Who opened the door?', ['The Hidden Moon', 'The Door', 'Ceres, Again']], ['What are they?', ['Ours', 'Through', 'The Long Haul']]] };
const m3storyState = r => (r.state === 'next' && r.tries > 0 ? 'done' : r.state);   // (Mission 3 flown is flown, though nothing is after it yet)
function m3storyBoard(P) { // src/storyfix.js storyfixBoard asks first: the layout in bscrLayout's shape, or null: not joined on
  if (!m3storyJoined() || typeof campHubBoard !== 'function' || typeof campHubSelectable !== 'function') return null;
  const K = BSCR, T = (typeof boardComicTile === 'function' && boardComicTile()) || K.tile, B = M3STORY.board, wide = 3 * T.w + 2 * T.gap, x0 = Math.round((K.W - wide) / 2), rows = campHubBoard(P).filter(r => !r.head && r.level === M3STORY.level), sel = campHubSelectable(P), heads = [], tiles = [];
  B.rows.forEach(([ask, names], row) => {
    const y0 = K.top + row * K.pitchMax; heads.push({ level: row + 1, name: ask, label: ask, x: x0, y: y0, rule: wide });
    names.forEach((title, k) => {
      const no = row * 3 + k + 1, r = row === 0 || (typeof storyjoinOnBoard === 'function' && storyjoinOnBoard(no)) ? rows.find(q => q.n === no) : null;   // (the first row, and the missions joined on after it: src/storyjoin.js)
      tiles.push({ level: r ? r.level : 0, i: r ? r.i : -1, n: no, no: String(no), id: r ? r.level + '.' + r.n : 'm' + no, title, state: r ? m3storyState(r) : 'soon', note: r ? '' : B.soon, score: r ? r.score | 0 : 0, x: x0 + k * (T.w + T.gap), y: y0 + T.headGap, w: T.w, h: T.h, cur: r ? sel.findIndex(s => s.level === r.level && s.i === r.i) : -1, soon: !r });
    });
  });
  return { heads, tiles, sf: true };
}
function m3storyBoardCur(P, H) { // a save that is further on, in the older missions: the list's cursor stands on a mission that is on the board
  const L = H && m3storyBoard(P); if (!L) return; const can = L.tiles.filter(t => t.cur >= 0); if (can.length && !can.some(t => t.cur === (H.cur | 0))) H.cur = can[can.length - 1].cur;
}
function m3storyStays(P, C) { // Mission 3 won in the joined story: the older campaign's level story, pick and next level do not follow it. true: the level is not over
  if (C && C.L && (C.L.m4 || C.L.m5)) return typeof storyjoinStays === 'function' && storyjoinStays(P, C);   // (Missions 4 and 5 fly on this mission's engine and carry its word: won, they must not put the save back on Mission 3. src/storyjoin.js)
  if (!P || !C || !C.L || C.L.m3 !== true || !m3storyJoined()) return false; P.levelDone = 0; P.level = M3STORY.level; P.mission = M3STORY.at; return true;
}
M3STORY.text = {
  'camp.m.1.1.title': 'The Escort', 'sf.board.say': 'The story so far ends here. More to come.',
  'camp.m.1.3.title': 'Poor Noor', 'camp.m.1.3.b1': 'Take the President to a station at Saturn.', 'camp.m.1.3.b2': 'Patrols watch the open road. Go through the rings.', 'scr.m.1.3.goal': 'Take the President to a station at Saturn.', 'camp.o.story': 'Follow Noor.'
};
function m3storyText(on) { // the words of the mission that stands where 1.3 stood, put on and taken off as Mission 2's are (src/m2story.js m2storyText)
  if (typeof UI_TEXT !== 'object' || !UI_TEXT) return; on = !!on; if (!!M3STORY.textOn === on) return;
  if (on) { M3STORY.was = {}; Object.keys(M3STORY.text).forEach(k => { M3STORY.was[k] = Object.prototype.hasOwnProperty.call(UI_TEXT, k) ? UI_TEXT[k] : undefined; UI_TEXT[k] = M3STORY.text[k]; }); }
  else Object.keys(M3STORY.was || {}).forEach(k => { if (M3STORY.was[k] === undefined) delete UI_TEXT[k]; else UI_TEXT[k] = M3STORY.was[k]; });
  M3STORY.textOn = on;
}
function m3storyKind() { // the place the mission starts at (hidden: no picture, no name on the map), the acts, the shots and the colours; made when the mission is asked for
  const L = CAMP.levels[M3STORY.level], pl = L && L.places; if (!pl) return false;
  const S = campPlaces(M3STORY.level).saturn || { x: 14009, y: 24826 }, T = M3STORY.T = { x: S.x + M3STORY.off[0], y: S.y + M3STORY.off[1] }, s = M3STORY.path1[0];
  pl.m3start = { x: T.x + s[0], y: T.y + s[1], name: "Saturn's rings", hidden: true, kind: 'rock', seed: 5, r: 24 };
  if (typeof m1storyKind === 'function') m1storyKind(); if (typeof m2storyLook === 'function') m2storyLook();
  if (typeof M1ACTS === 'object') { Object.assign(M1ACTS.shots, M3STORY.shots); Object.assign(M1ACTS.acts, M3STORY.acts); }
  if (typeof M1SCENE === 'object' && M1SCENE.color) Object.assign(M1SCENE.color, M3STORY.color);
  return true;
}
function m3storyMissions(level, ms) {
  if (level !== M3STORY.level) return ms; const on = m3storyOn(); m3storyText(on);
  if (!on || !ms || !ms[M3STORY.at] || ms[M3STORY.at].m3 || !m3storyKind()) return ms; const out = ms.slice(); out[M3STORY.at] = M3STORY.row; return out;
}
function m3storyApply(C) {
  if (!C || !C.L || !C.L.m3 || !m3storyOn()) return false; m3storyKind();
  C.m1 = { m3: true, table: M3STORY.flow, hail: 'off', t: 0, act: '', ph: 'ring1', phAt: 0, prog: 0, f: {}, mark: 0, choice: '', keyAt: 0, hs: '', seen: 0, see: 0, spawned: {}, T: Object.assign({}, M3STORY.T), ore: m3storyOreNew(), log: [] };
  if (typeof m1storySizes === 'function') m1storySizes(true);                  // (the bigger cruiser of Missions 1 and 2)
  if (C.carrier) C.carrier.deathless = true;                                   // (a try-out is not lost: she shows her hits and lives)
  C.ore = Math.max(C.ore || 0, 120);                                           // (what Hale's Z volley reloads with)
  return true;
}
// ---------- where things are ----------
const m3P = (C, p) => ({ x: C.m1.T.x + p[0], y: C.m1.T.y + p[1] });
const m3D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const m3storyAge = C => (C.t - C.m1.phAt) / 1000;
const m3storyFlown = C => (typeof campCockpitFlown === 'function' && campCockpitFlown(C)) || null;
const m3storyHale = C => m3storyFlown(C) || (C.m1.act ? m1storyUnit(C, 'Hale') : null) || C.carrier;   // the ship the player flies: Hale's, or (he has handed the stick back) the cruiser
const m3storyVoice = C => { const u = C.m1.voice && C.by[C.m1.voice]; return u && u.hp > 0 ? u : null; };
const m3storyFoes = C => C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.sfQuiet && !u.running);
function m3Line(pts, s) { // the point s px along a line of points, and its heading
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= d || i === pts.length - 1) { const k = Math.max(0, Math.min(1, s / d)); return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, rot: Math.atan2(b[1] - a[1], b[0] - a[0]) }; } s -= d; }
  return { x: pts[0][0], y: pts[0][1], rot: 0 };
}
const m3Len = pts => pts.reduce((a, p, i) => a + (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
function m3Along(C, pts, u) { // how far along the line the ship is (the nearest point of it), px
  let best = Infinity, at = 0, run = 0; const x = u.x - C.m1.T.x, y = u.y - C.m1.T.y;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (d * d))), e = Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k); if (e < best) { best = e; at = run + k * d; } run += d; }
  return at;
}
const m3storyPath = C => (C.m1.ph === 'ring1' || C.m1.ph === 'hide' ? M3STORY.path1 : C.m1.ph === 'exit' || C.m1.ph === 'slip' ? m3storyOut(C) : M3STORY.path2);
const m3storyOut = C => (C.m1.choice === 'ore' ? M3STORY.exitore : M3STORY.exit);
// the ships of the lane: not ships of the battle (nothing can shoot at them or be shot by them): a place along the lane each. The last one, in the choice, is the one to follow
function m3storyOreNew() { const K = M3STORY.lane, out = []; for (let i = 0; i < K.n; i++) out.push({ s: i * K.gap, last: false, gone: 0 }); return out; }
const m3storyOreAt = (C, o) => { const p = m3Line(M3STORY.lane.pts, o.s); return { x: C.m1.T.x + p.x, y: C.m1.T.y + p.y, rot: p.rot }; };
const m3storyLast = C => { const o = C.m1.ore.find(q => q.last); return o ? Object.assign(m3storyOreAt(C, o), { o }) : null; };
function m3storyAt(C, id) { // where a goal is now: { x, y, r }, or null
  const M = C && C.m1; if (!M || M.m3 !== true) return null; const K = M3STORY, k = String(id).replace(/^place:m3/, ''), at = (p, r) => Object.assign(m3P(C, p), { r });   // (m3 is 'm4' or 'm5' in the missions that fly on this engine: they have marks of their own, and none of this mission's places)
  if (/^w\d+$/.test(k)) { const p = m3storyPath(C)[+k.slice(1)]; return p ? at(p, 60) : null; }
  if (/^k[1-3]$/.test(k)) return at(K.under[+k.slice(1) - 1], 60);
  if (k === 'hide') return at(K.hide.at, 40); if (k === 'station') return at([0, 0], K.station.r); if (k === 'look') return at(K.lookout, 40); if (k === 'trap') return at(K.trap, 200);
  if (k === 'her') { const v = m3storyVoice(C); return v ? { x: v.x, y: v.y, r: 60 } : null; }
  if (k === 'ore') { const o = m3storyLast(C); return o ? { x: o.x, y: o.y, r: 60 } : null; }
  if (k === 'home') return C.carrier ? { x: C.carrier.x, y: C.carrier.y, r: 120 } : null;
  if (k === 'post') return m3storyPost(C);
  return null;
}
const m3Goal = (C, k, name) => { const p = m3storyAt(C, 'place:m3' + k); return p ? { id: 'place:m3' + k, kind: 'place', name, x: p.x, y: p.y, r: p.r } : null; };
function m3storyGoal(C) { // what Q then 1, the arrow and the goal's distance take
  const M = C && C.m1, W = M3STORY.marks; if (!M || M.m3 !== true || C.result) return null; const ph = M.ph;   // (Missions 4 and 5 have a 'lane' and a 'choice' of their own: asked here with no goal of theirs, they were given this mission's, and Mission 5 has no ore ships to look for)
  if (ph === 'ring1' || ph === 'ring2' || ph === 'exit') {
    const pts = m3storyPath(C), h = m3storyHale(C), s = m3Along(C, pts, h); let run = 0, i = 1; for (; i < pts.length - 1; i++) { run += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (run > s + 260) break; }
    if (ph === 'exit' && m3D(h, m3P(C, pts[0])) > 700 && s < 10) i = 0;
    return m3Goal(C, 'w' + i, ph === 'ring2' && i === pts.length - 1 ? W.station : W.way);
  }
  if (ph === 'hide') return m3Goal(C, 'hide', W.hide); if (ph === 'station') return m3Goal(C, 'station', W.station); if (ph === 'lane' || ph === 'call') return m3Goal(C, 'look', W.look);
  if (ph === 'plan') return m3Goal(C, 'k' + (M.mark + 1), W.k.replace('{n}', M.mark + 1)); if (ph === 'trap') return m3Goal(C, 'trap', 'The trap');
  if (ph === 'save') return m3Goal(C, 'her', W.her); if (ph === 'home') return m3Goal(C, 'home', W.home); if (ph === 'ore') return m3Goal(C, 'ore', W.ore);
  if (ph === 'choice') { // the one his nose is nearer to
    const h = m3storyHale(C), q = ['her', 'ore'].map(k => m3Goal(C, k, W[k])).filter(Boolean), off = p => { const a = Math.atan2(p.y - h.y, p.x - h.x) - (h.rot || 0); return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); }; return q.sort((a, b) => off(a) - off(b))[0] || null;
  }
  return m3Goal(C, 'home', W.home);
}
function m3storyRows(C) { // the marks of the map besides the goal: the three marks of the plan, the two of the choice
  const M = C && C.m1, W = M3STORY.marks; if (!M || !M.m3 || M.m4 || M.m5 || C.result) return [];   // (Missions 4 and 5 use this mission's engine and have a 'choice' of their own, with no ore ships: their marks are m4storyRows and m5storyRows. It froze Mission 5, 17 Dec 2026)
 
  const out = M.ph === 'plan' ? [1, 2, 3].filter(n => n > M.mark).map(n => m3Goal(C, 'k' + n, W.k.replace('{n}', n))) : M.ph === 'choice' ? [m3Goal(C, 'her', W.her), m3Goal(C, 'ore', W.ore)] : [];
  return out.filter(Boolean).map(g => Object.assign(g, { group: 'places' }));
}
function m3storyWords(C) {
  const M = C && C.m1, W = M3STORY.words; if (!M || M.m3 !== true) return ''; const ph = M.ph;   // (this mission's words are never the answer in Mission 4 or 5, which have a 'lane', a 'choice' and an 'over' too)
  if (ph === 'hide') return M.hs === 'fight' ? W.seen : M.hid || M.hs === 'end' ? W.hid : W.hide;
  if (ph === 'station') return M.f.station ? W.look : W.station; if (ph === 'lane') return M.f.lane ? W.watch : W.lane; if (ph === 'plan') return W.plan.replace('{n}', M.mark + 1);
  return W[ph] || '';
}
// ---------- who speaks, where a shot looks, what a line orders ----------
function m3storyUnit(C, who) { // null: a voice with no ship on the screen; undefined: the engine's own rule
  if (who === 'Voice') return m3storyVoice(C); if (who === 'Traffic control') return null;
  if (who === 'President' || who === 'Vance') return C.carrier || null;        // (aboard the Long Haul, with Arjun)
  return undefined;
}
function m3storySpot(C, at) { // a shot of this mission's own: between Hale and Noor, or the small ship (the station's far side before she is there)
  if (at === 'm3two') { const a = m1storyUnit(C, 'Hale'), b = m1storyUnit(C, 'Noor'); return a && b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } : a || b; }
  if (at === 'm3voice') return m3storyVoice(C) || m3P(C, M3STORY.voice.from);
  return null;
}
function m3storyDo(C, line) { if (line && line.do === 'drift') { const u = m1storyUnit(C, 'Noor'); if (u && u.m3hold) { u.m3hold.slide = C.t; C.m1.f.drift = C.t; } } }
// ---------- the ships the story flies ----------
function m3storySet(u, h, v) { if (!u) return; if (u.m3v0 == null) u.m3v0 = u.vmax; u.m3hold = h; u.m3v = v || 0; }
function m3storyFree(u) { if (!u || !u.m3hold) return; u.m3hold = null; if (u.m3v0 != null) { u.vmax = u.m3v0; u.m3v0 = null; } }
const m3storyGone = (C, u) => { u.hp = 0; u.gone = true; };                     // (off the screen: no blast, no kill)
function m3storyHold(C, u, dt) {
  const h = u.m3hold, M = C.m1; if (!h || !M || !M.m3 || u.hp <= 0) { u.m3hold = null; return false; }
  if (u.repair) return false;                                                  // (hurt, on the way home to be mended: that is his own flying)
  const to = (x, y, v, face) => { u.vmax = v || u.m3v || u.m3v0 || u.vmax; campSeek(u, x, y, dt, face); };
  if (h.kind === 'lead') { // Noor, ahead of him on her way: she waits when he is slow, and is quicker when he is close behind
    const pts = h.pts, hale = m3storyHale(C), L = m3Len(pts), s = m3Along(C, pts, hale), me = m3Along(C, pts, u), K = M3STORY.lead, want = Math.min(L, s + K.ahead), top = h.quick ? K.quick : K.top;
    const q = m3Line(pts, Math.min(want, me + 260)), p = m3P(C, [q.x, q.y]), far = m3D(u, m3P(C, (z => [z.x, z.y])(m3Line(pts, me)))) > 500;
    to(p.x, p.y, far ? Math.max(top, 520) : Math.max(60, Math.min(want - me > 500 ? Math.max(top, 560) : top, (want - me) * 1.6)), want - me < 30 ? q.rot : undefined); return true;
  }
  if (h.kind === 'form') { // a place by a ship (in that ship's own frame, or the world's), with Noor's slide out of it and back
    const r = h.ref === 'hale' ? m3storyFlown(C) || m1storyUnit(C, 'Hale') : C.by[h.ref] || C.carrier; if (!r || r === u) return false; let ox = h.ox, oy = h.oy;
    if (h.slide != null) { const a = (C.t - h.slide) / 1000, k = a < 0.45 ? a / 0.45 : a < 1.0 ? 1 : Math.max(0, 1 - (a - 1.0) / 0.6); oy += (oy < 0 ? -1 : 1) * 150 * k * k * (3 - 2 * k); ox += 45 * k; if (a > 1.7) h.slide = null; }
    const a0 = h.world ? h.world : 0, g = h.world != null ? a0 : r.rot || 0, c = Math.cos(g), s = Math.sin(g), x = r.x + ox * c - oy * s, y = r.y + ox * s + oy * c, d = Math.hypot(x - u.x, y - u.y);
    to(x, y, Math.max(u.m3v0 || 430, Math.min(760, Math.hypot(r.vx || 0, r.vy || 0) * 1.25 + 80)), d < 90 ? g : undefined); return true;
  }
  if (h.kind === 'fly') { to(h.x, h.y, h.v); if (h.gone && Math.hypot(h.x - u.x, h.y - u.y) < 160) m3storyGone(C, u); return true; }                     // the patrol: to the end of its line, and off
  if (h.kind === 'noise') { const p = m3P(C, M3STORY.noise), a = C.t / 1000 * 1.5 + h.ph; to(p.x + Math.cos(a) * 420, p.y + Math.sin(a) * 300, 560); return true; }   // round and round, to be looked at
  if (h.kind === 'burst') { h.t += dt; to(u.x + Math.cos(h.a) * 600, u.y + Math.sin(h.a) * 600, 300); if (h.t >= h.secs) m3storyFree(u); return true; }              // out of the ice, the wrong way
  if (h.kind === 'harry' || h.kind === 'tow') { const v = m3storyVoice(C); if (!v) { m3storyGone(C, u); return true; } const a = h.kind === 'tow' ? (v.rot || 0) + (h.i ? -2.3 : 2.3) : C.t / 1000 * 0.9 + h.i * 2.1, r = h.kind === 'tow' ? 70 : 260; to(v.x + Math.cos(a) * r, v.y + Math.sin(a) * r, 420, Math.atan2(v.y - u.y, v.x - u.x)); return true; }
  if (h.kind === 'voice') { // the small ship
    const c = C.carrier; if (h.st === 'run' || h.st === 'bolt') { const p = m3P(C, h.st === 'run' ? M3STORY.voice.to : M3STORY.voice.v2); to(p.x, p.y, M3STORY.voice.speed); } else if (h.st === 'home') to(c.x, c.y, M3STORY.voice.home); else if (h.st === 'in') { const k = Math.min(1, dt * 1.9); u.rot = Math.atan2(c.y - u.y, c.x - u.x); u.x += (c.x - u.x) * k + (c.vx || 0) * dt; u.y += (c.y - u.y) * k + (c.vy || 0) * dt; u.vx = u.vy = 0; } else if (h.st === 'taken') to(u.x + 800, u.y - 500, 150); else to(u.x, u.y, 60);
    return true;
  }
  return false;
}
// the wing: a place the story gives Noor or Pim, unless the PLAYER has given that pilot something else to do (then the pilot does that)
const m3storyOwn = (C, u) => { const o = u.order, h = m3storyHale(C); if (!o || o.m3) return false; if (o.type === 'guard' || o.type === 'escort') { const a = o.at || {}, id = a.id || o.target || ''; return !(a.kind === 'carrier' || (id && (id === (h && h.id) || id === (C.carrier && C.carrier.id)))); } return true; };
function m3storyWing(C, who, key, h) { const u = m1storyUnit(C, who); if (!u || u === C.carrier || u.cockpit || u.docked || !(u.hp > 0)) return; u.deathless = true; if (!h || m3storyOwn(C, u)) { m3storyFree(u); return; } if (!u.m3hold || u.m3hold.key !== key) m3storySet(u, Object.assign({ key }, h)); }
// in a fight the story's order is the plain "go and attack"; the pilot's own order comes back after it
function m3storyFight(C, on) { m3storyHaleIn(C, on); ['Noor', 'Pim'].forEach(w => { const u = m1storyUnit(C, w); if (!u || u === C.carrier || u.cockpit) return; if (on) { if (u.order && u.order.m3) return; m3storyWing(C, w, '', null); if (m3storyOwn(C, u)) return; u.m3was = u.order || null; u.order = { type: 'attack', m3: true }; } else if (u.order && u.order.m3) { if (u.m3was) u.order = u.m3was; else delete u.order; u.m3was = null; } }); }
// HALE GOES IN WITH THEM when the fleet code is flying him (Q 1, or the story's own autopilot), as he does in Mission 2's raid (src/m2story.js m2storyWing). He kept his place by the cruiser, which waits while they fight: "Hit them from behind" stood there for
// 50 s with him 1,300 px off, and the same on the way out. Once a fight, and only while the way of Q 1 or 3 has him: his own hand, a click, With me or Dock stands, and a Q order given in the fight is the player's (but Q 1, Fly to the goal, is
// the fight itself while one is on: the story goes no further until it is over). The fight over, he is back under the order he had
function m3storyHaleIn(C, on) {
  const M = C.m1, S = C.fq, f = m3storyHale(C), O = C.clickord && C.clickord.hale, H = M.hin; if (!S || typeof campClickOrdGive !== 'function') return;
  if (!on) { if (!H) return; M.hin = null; if (H.ord && O === H.ord && !S.docked) { campClickOrdEnd(C, 'hale', 'done'); S.home = H.was; S.wrote = ''; } return; }
  if (H) { if (H.ord && O !== H.ord) H.ord = null; if (H.ord || S.home !== 'go') return; }
  if (O || !C.cockpit || !f || f.id !== C.cockpit.id || S.docked || (S.home !== 'go' && S.home !== 'defend')) return;
  const t = campNearest(m3storyFoes(C), f); if (!t) return; const was = S.home, r = campClickOrdGive(C, 'hale', { kind: 'hostile', id: t.id, unit: t, x: t.x, y: t.y, name: typeof campClickOrdUnitName === 'function' ? campClickOrdUnitName(t) : t.id });
  if (r && r.ok) M.hin = { was, ord: C.clickord.hale }; else if (!S.home) S.home = was;
}
const m3Form = (ox, oy) => ({ kind: 'form', ref: 'hale', ox, oy });
// ---------- the cruiser: she flies herself behind him, from post to post; an order of the player's (With me, a click) stands ----------
function m3storyPost(C) {
  const M = C.m1, K = M3STORY, P = p => Object.assign(m3P(C, p), { r: 0 }), ph = M.ph;
  if (ph === 'ring1' || ph === 'ring2') { const pts = m3storyPath(C), q = m3Line(pts, Math.max(0, m3Along(C, pts, m3storyHale(C)) - 950)); return ph === 'ring2' && q.x < K.hide.carrier[0] ? P(K.hide.carrier) : P([q.x, q.y]); }
  if (ph === 'hide') return P(K.hide.carrier); if (ph === 'station') return P([-900, -620]); if (ph === 'save' || ph === 'home') return P(K.carrier.meet); if (ph === 'ore') return P(K.carrier.ore); if (ph === 'exit' || ph === 'slip') return P(m3storyOut(C).slice(-1)[0]);
  return P(K.carrier.look);
}
function m3storyCarrier(C) {
  const M = C.m1, c = C.carrier, S = C.fq, N = C.nav; if (!c || !(c.hp > 0) || M.act || M.ph === 'choice' || M.ph === 'trap') return; const out = M.ph === 'exit';
  if (M.turned) { if (N && N.on && (out ? N.id === 'place:m3post' : /^place:m3/.test(String(N.id)) && !N.click) && typeof campNavClear === 'function') { campNavClear(C, 'story'); c.park = true; } return; }   // (the chase is being fought: she waits. A far trip of hers takes the wing along at her speed, orders or not, 9,000 px from the fight)
  if (!out && ((S && (S.mode === 'with' || S.docked)) || (N && N.on && !/^place:m3/.test(String(N.id))) || (N && N.on && N.click))) return;
  if (!C.cockpit && C.input && (C.input.thrust || C.input.turn || C.input.brake)) M.steerAt = C.t; if (M.steerAt != null && C.t - M.steerAt < 8000) return;   // (he steers her himself)
  const auto = !out && ((S && S.home === 'go') || !C.cockpit) && M.ph !== 'hide', g = auto ? m3storyGoal(C) : null, id = g ? g.id : 'place:m3post', p = m3storyAt(C, id); if (!p) return;
  const d = m3D(c, p); if (N && N.on && N.id === id) return; if (d < (g ? 330 : 300) + p.r) return;
  const n0 = C.events.length; campNavGo(C, { id, kind: 'place', name: g ? g.name : 'Story', x: p.x, y: p.y, r: p.r }, out || d > 3200);
  for (let i = C.events.length - 1; i >= n0; i--) if (C.events[i].type === 'nav') C.events.splice(i, 1);   // (her own flying: no line says it)
}
// ---------- his hand off the stick: the autopilot takes him along ----------
function m3storyIdle(C) {
  const M = C.m1, S = C.fq, I = C.cockpit && C.cockpit.input; if (!I || M.act || typeof campFleetQDo !== 'function') return; const own = S && (S.home || S.docked || (C.clickord && C.clickord.hale));
  if (own || (typeof CAMPFLEETQKEYS === 'function' && CAMPFLEETQKEYS(I))) { M.keyAt = C.t; return; }
  if (['call', 'trap', 'choice', 'slip', 'over'].indexOf(M.ph) >= 0 || M.turned) return; const g = m3storyGoal(C), h = m3storyHale(C);
  if (!g || m3D(g, h) < 600 + (g.r || 0)) { if (M.ph !== 'save') M.keyAt = Math.max(M.keyAt, C.t - 6000); return; }
  if (C.t - M.keyAt < M3STORY.idle * 1000) return; M.keyAt = C.t; const n0 = C.events.length, r = campFleetQDo(C, 'go', 'key');
  for (let i = C.events.length - 1; i >= n0; i--) if (C.events[i].type === 'nav') C.events.splice(i, 1);
  if (r && r.ok) { M.auto = (M.auto || 0) + 1; m3storySay(C, 'The autopilot has the stick. Touch a key to fly'); } else if (S && C.carrier) { S.mode = 'go'; S.home = 'go'; S.wrote = ''; M.auto = (M.auto || 0) + 1; }
}
const m3storySay = (C, t) => { C.m1.say = t; C.m1.sayAt = C.t; };               // (a short note on the screen, not a line of the story: m3storyFrame shows it once)
// ---------- the phases ----------
function m3storyGo(C, ph) { const M = C.m1; M.log.push([ph, Math.round(C.t / 100) / 10]); M.ph = ph; M.phAt = C.t; M.keyAt = Math.max(M.keyAt, C.t - 8000); C.events.push({ type: 'm3', ph }); }
const m3storySaid = (C, id, secs) => { const F = C.m1.flow, at = F && F.endAt[id]; return at != null && m1flowClock(C) - at >= (secs || 0); };
// `wave`: the ships of one fight belong together, as a wave's do in Missions 1 and 2: Hale sent at one of them goes on to the rest (src/campclickord.js campClickOrdNext). With none he flew home past the ones still fighting, his first one dead
function m3storySpawn(C, kind, p, o) { const u = campSpawn(C, kind, p.x, p.y); if (u) Object.assign(u, u.team === 'alien' ? { wave: 'm3' } : null, o || {}); return u; }
const m3Quiet = { sfQuiet: true, untargetable: true, deathless: true };
// THE CHASE (Troy, 16 Dec 2026: "the fighting.. didnt seem to engage with the enemy"): on the way out Noor and Pim flew for the exit with the ships behind them still shooting. Now they turn on any that come within `on` px of one of the three, and lead
// the way out again when none is within `off`
M3STORY.chase = { on: 1500, off: 2400 };
function m3storyChased(C, hale) {
  const M = C.m1, K = M3STORY.chase, us = [hale, m1storyUnit(C, 'Noor'), m1storyUnit(C, 'Pim')].filter(u => u && u.hp > 0), far = M.turned ? K.off : K.on;
  return (M.turned = m3storyFoes(C).some(f => us.some(u => m3D(u, f) < far)));
}
// THE SHIPS ROUND HER (Troy, 16 Dec 2026, a picture from the third mark: "they dont engage"): the three that chase her were only for show until he chose her, untouchable and never shooting, with the fleet beside them. Now they turn and fight once Hale
// or the cruiser is within `harry` px (and Arjun has said his plan); true while that fight goes on (the wing attacks, the cruiser waits). Beaten early, others take their place from out of sight when the choice comes, so the choice is still one
M3STORY.harry = 1000;
function m3storyLoose(C) { C.ships.forEach(u => { if (u.m3h && u.hp > 0) { m3storyFree(u); u.sfQuiet = u.untargetable = u.deathless = false; u.hp = u.maxHp || u.hp; } }); }
// HIS GUNS ARE AN ANSWER: he fires at one of the ships round her, near it and with his nose on it, and they are real at once, whatever is still being said. (Troy's picture again: up to 16 s of his shots went through them while Arjun gave the plan, 14 s in the choice)
function m3storyShoots(C, hale) {
  const I = C.cockpit && C.cockpit.input; if (!I || !I.fire || !hale) return false;
  return C.ships.some(u => { if (!u.m3h || !(u.hp > 0) || !u.sfQuiet || m3D(hale, u) > 700) return false; const a = Math.atan2(u.y - hale.y, u.x - hale.x) - (hale.rot || 0); return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.35; });
}
function m3storyHarried(C, hale) {
  const H = C.ships.filter(u => u.m3h && u.hp > 0), us = [hale, C.carrier].filter(u => u && u.hp > 0);
  if (m3storyShoots(C, hale) || m3storySaid(C, 'plan', 0.3) && H.some(u => u.sfQuiet && us.some(x => m3D(x, u) < M3STORY.harry))) m3storyLoose(C);
  return (C.m1.turned = H.some(u => !u.sfQuiet && !u.running && us.some(x => m3D(x, u) < M3STORY.chase.off)));
}
function m3storyHarriers(C, dist) {                                          // three of them round her: the missing ones come from behind her
  const v = m3storyVoice(C); if (!v) return; const have = C.ships.filter(u => u.m3h && u.hp > 0 && u.sfQuiet).length;
  for (let i = have; i < 3; i++) { const u = m3storySpawn(C, i ? 'skiff' : 'cutter', { x: v.x - dist - i * 90, y: v.y - (have ? 300 : dist) + i * 110 }, m3Quiet); if (u) { m3storySet(u, { kind: 'harry', i }); u.m3h = true; } }
}
// SHE GOES ABOARD where he can see it (Troy, 16 Dec 2026: "after saving her.. the ship disappears.. did it explode?"): her ship was taken off the screen 190 px from the cruiser, still burning. Now the fire is out, and she flies in under the hull (her
// picture is below the cruiser's) and gets smaller on the way (src/m3storydraw.js reads v.m3in, 0 to 1). True when she is in
M3STORY.aboard = { near: 190, secs: 2.6 };
function m3storyBoards(C, v, dt, late) {
  const K = M3STORY.aboard, c = C.carrier, d = m3D(v, c); if (v.m3in == null) { if (d >= K.near) return !!late; v.m3in = 0; C.m1.burning = false; if (v.m3hold) v.m3hold.st = 'in'; }
  v.m3in = Math.min(1, v.m3in + dt / K.secs); return v.m3in >= 1;
}
function m3storyStep(C, dt) {
  const M = C.m1; if (!M || !M.m3 || C.result) return; const K = M3STORY, ph = M.ph, age = m3storyAge(C), hale = m3storyHale(C), late = age > (K.wait[ph] || 1e9);
  if (C.carrier) C.carrier.deathless = true; const own = m1storyUnit(C, 'Hale'); if (own) own.deathless = true;
  if (typeof m1flowStep === 'function') m1flowStep(C, dt);
  m3storyOreStep(C, dt); if (M.act) { m3storyActStep(C); return; }
  const path = ph === 'ring1' || ph === 'ring2' || ph === 'exit';
  const turn = ph === 'exit' && m3storyChased(C, hale);
  if (ph === 'exit') m3storyFight(C, turn);
  if (path) { const pts = m3storyPath(C); M.prog = m3Along(C, pts, hale) / m3Len(pts); if (!turn) { m3storyWing(C, 'Noor', ph, { kind: 'lead', pts, quick: ph === 'exit' }); m3storyWing(C, 'Pim', 'tail', m3Form(-170, 130)); } }
  if (ph === 'ring1') { if ((m3storySaid(C, 'rings2', 0.5) && (m3D(hale, m3P(C, K.hide.at)) < K.near.path || M.prog > 0.95)) || late) { m3storyGo(C, 'hide'); M.hs = 'in'; } }
  else if (ph === 'hide') m3storyHide(C, dt, hale, age);
  else if (ph === 'ring2') { if (m3D(hale, m3P(C, [0, 0])) < K.station.near || M.prog > 0.97 || late) m3storyGo(C, 'station'); }
  else if (ph === 'station') {
    m3storyWing(C, 'Noor', 'st', m3Form(-90, -150)); m3storyWing(C, 'Pim', 'tail', m3Form(-170, 130));
    if (!M.f.station && (m3D(hale, m3P(C, [0, 0])) < K.station.near || late)) M.f.station = C.t; if (m3storySaid(C, 'station', 1.5)) m3storyGo(C, 'lane');
  } else if (ph === 'lane') {
    m3storyWing(C, 'Noor', 'st', m3Form(-90, -150)); m3storyWing(C, 'Pim', 'tail', m3Form(-170, 130));
    if (!M.f.lane && (m3D(hale, m3P(C, K.lookout)) < K.near.look || late)) M.f.lane = C.t; if (m3storySaid(C, 'lane', 3)) m3storyCall(C);
  } else if (ph === 'plan') {
    const live = m3storyHarried(C, hale); m3storyFight(C, live); if (!live) { m3storyWing(C, 'Noor', 'noise', { kind: 'noise', ph: 0 }); m3storyWing(C, 'Pim', 'noise', { kind: 'noise', ph: 3.1 }); }
    if (M.mark < 3 && m3D(hale, m3P(C, K.under[M.mark])) < K.near.mark) { M.mark++; if (M.mark < 3) m3storySay(C, 'Mark ' + M.mark + '. Go to mark ' + (M.mark + 1)); }
    if (m3storySaid(C, 'plan', 0.5) && (M.mark >= 3 || late)) m3storyTrap(C);
  } else if (ph === 'trap') { // the wing is let go as the trap shuts on nothing: they fight as they always do
    m3storyHarried(C, hale); if (age > 2.5) m3storyFight(C, true);
    if (m3storySaid(C, 'now', 0.5) && age > 4 && (!m3storyFoes(C).length || late)) { C.ships.forEach(u => { if (u.team === 'alien' && u.hp > 0 && !u.sfQuiet && !u.running) campPirateBreakOne(C, u, 'cue'); }); m3storyFight(C, false); m3storyGo(C, 'choice'); m3storyChoiceBegin(C); }
  } else if (ph === 'choice') { m3storyWing(C, 'Noor', 'st', m3Form(-90, -150)); m3storyWing(C, 'Pim', 'tail', m3Form(-170, 130)); m3storyChoose(C, hale, late); }
  else if (ph === 'save') { if (!m3storyFoes(C).length || late) { C.ships.forEach(u => { if (u.team === 'alien' && u.hp > 0 && !u.running) campPirateBreakOne(C, u, 'cue'); }); const v = m3storyVoice(C); if (v) v.m3hold.st = 'home'; M.f.saved = C.t; m3storyFight(C, false); m3storyGo(C, 'home'); } else m3storyFight(C, true); }
  else if (ph === 'home') {
    const v = m3storyVoice(C); if (v) { m3storyWing(C, 'Noor', 'left', { kind: 'form', ref: v.id, ox: -10, oy: -120 }); m3storyWing(C, 'Pim', 'right', { kind: 'form', ref: v.id, ox: -120, oy: 110 }); }
    if (v && !M.f.aboard && m3storyBoards(C, v, dt, late)) { M.f.aboard = C.t; m3storyGone(C, v); m3storySay(C, 'She is aboard'); } if (M.f.aboard && m3storySaid(C, 'save', 1)) m3storyExit(C);
  } else if (ph === 'ore') { m3storyWing(C, 'Noor', 'st', m3Form(-90, -150)); m3storyWing(C, 'Pim', 'tail', m3Form(-170, 130)); if (m3storySaid(C, 'ore2', 1)) m3storyExit(C); }
  else if (ph === 'exit') { const c = C.carrier, e = m3P(C, m3storyOut(C).slice(-1)[0]); if (m3storySaid(C, 'exit', 0.5) && ((m3D(hale, c) < 900 && m3D(c, e) < 900 && !turn) || late)) m3storyAct(C, 'm3slip', 'slip'); }
  else if (ph === 'over') { if (age > 1.2) { C.ceasefire = false; campEnd(C, 'won', 'story'); } return; }
  if (C.m1.ph === ph || !M.act) { m3storyIdle(C); m3storyCarrier(C); }
}
// THE PATROL, twice
function m3storyPatrol(C, back) {
  const K = M3STORY.hide, a = K.line[back ? 1 : 0], b = K.line[back ? 0 : 1], M = C.m1; M.pat = [];
  for (let i = 0; i < K.n; i++) { const p = m3P(C, a), q = m3P(C, b), s = back ? -1 : 1, u = m3storySpawn(C, 'skiff', { x: p.x + s * Math.abs(i - 1) * 150, y: p.y + (i - 1) * 130 }, m3Quiet); if (!u) continue; u.rot = Math.atan2(q.y - p.y, q.x - p.x); u.m2look = 'skiff0'; m3storySet(u, { kind: 'fly', x: q.x, y: q.y + (i - 1) * 130, v: K.speed, gone: true }); M.pat.push(u.id); }
}
function m3storyHide(C, dt, hale, age) {
  const M = C.m1, K = M3STORY.hide, pat = (M.pat || []).map(id => C.by[id]).filter(u => u && u.hp > 0), st = M.hs, v = Math.hypot(hale.vx || 0, hale.vy || 0), go = s => { M.hs = s; M.hsAt = C.t; }, t = (C.t - (M.hsAt == null ? M.phAt : M.hsAt)) / 1000;
  M.hid = (C.fq && C.fq.home ? m3D(hale, m3P(C, K.carrier)) < 1000 : v < K.slow) && (!!(C.fq && C.fq.home) || M3STORY.big.some(q => q[2] >= K.least && m3D(hale, m3P(C, q)) < q[2] + K.cover));   // (the autopilot holds him at the cruiser's side, and she is behind ice of her own)
  m3storyFight(C, st === 'fight');                                                                    // (seen: Noor and Pim fight too. They sat in their hiding places beside him with the patrol shooting)
  if (st !== 'fight') { m3storyWing(C, 'Noor', 'hide', { kind: 'form', ref: 'm3none', ox: 0, oy: 0 }); m3storyWing(C, 'Pim', 'hide', { kind: 'form', ref: 'm3none', ox: 0, oy: 0 }); }
  [['Noor', -150, -150], ['Pim', 170, -90]].forEach(([w, dx, dy]) => { const u = m1storyUnit(C, w); if (u && u.m3hold && u.m3hold.key === 'hide') { const p = m3P(C, K.at); u.m3hold = { key: 'hide', kind: 'fly', x: p.x + dx, y: p.y + dy, v: 430 }; } });   // (they tuck in on each side of his place)
  C.ceasefire = st !== 'fight';                                                                       // (guns quiet while they hide)
  if (st === 'in') { if ((M.hid && t > 2) || t > K.wait) { go('p1'); m3storyPatrol(C, false); } return; }
  if (st === 'p1' || st === 'p2') {
    const near = pat.some(u => m3D(u, hale) < K.see), cover = M.hid; M.see = near && !cover ? M.see + dt : Math.max(0, M.see - dt * 0.5);
    if (M.see > K.grace) { M.see = 0; M.seen++; if (M.seen === 1) m3storySay(C, 'They slowed. Get behind the ice'); else if (M.seen === 2) { pat.slice(0, 2).forEach(u => { m3storyFree(u); u.sfQuiet = u.untargetable = u.deathless = false; }); M.hsWas = st; go('fight'); m3storySay(C, 'They saw you'); return; } }
    if (!pat.length) { if (st === 'p1') { go('gap'); M.f.gone = C.t; } else go('end'); }
    return;
  }
  if (st === 'fight') { if (!m3storyFoes(C).length || t > K.fight) { C.ships.forEach(u => { if (u.team === 'alien' && u.hp > 0 && !u.sfQuiet && !u.running) campPirateBreakOne(C, u, 'cue'); }); if (M.hsWas === 'p1') { go('gap'); M.f.gone = C.t; } else go('end'); } return; }
  if (st === 'gap') { if (m3storySaid(C, 'gone', 1.2)) { go('p2'); m3storyPatrol(C, true); } return; }
  if (st === 'end' && t > 0.6) { C.ceasefire = false; m3storyAct(C, 'm3look', 'ring2'); }
}
// THE CALL: the small ship breaks from the station's far side; the cinematic
function m3storyCall(C) {
  const M = C.m1, K = M3STORY.voice, p = m3P(C, K.from), v = m3storySpawn(C, 'miner', p, { deathless: true, m3safe: true, cname: 'Small ship' }); if (v) { M.voice = v.id; m3storySet(v, { kind: 'voice', st: 'run' }); }
  for (let i = 0; i < 3; i++) { const u = m3storySpawn(C, i ? 'skiff' : 'cutter', { x: p.x - 500 - i * 90, y: p.y + i * 110 }, m3Quiet); if (u) { m3storySet(u, { kind: 'harry', i }); u.m3h = true; } }
  ['Noor', 'Pim'].forEach((w, i) => { const u = m1storyUnit(C, w); if (u && !u.docked) { m3storyFree(u); m3storySet(u, { kind: 'form', ref: 'hale', ox: -20, oy: i ? 160 : -160, key: 'call' }); } });
  m3storyAct(C, 'm3call', 'plan');
}
// THE TRAP shuts on empty space: they come out of the ice facing the noise up top, and he is behind them
function m3storyTrap(C) {
  const M = C.m1, K = M3STORY, c = m3P(C, K.trap), n = m3P(C, K.noise), a = Math.atan2(n.y - c.y, n.x - c.x); let i = 0; M.mark = 3;
  Object.keys(K.foes).forEach(k => { for (let j = 0; j < K.foes[k]; j++, i++) { const w = (i - 2) * 150, u = m3storySpawn(C, k, { x: c.x - Math.sin(a) * w, y: c.y + Math.cos(a) * w }); if (u) { u.rot = a; m3storySet(u, { kind: 'burst', a, t: 0, secs: 2.8 }); } } });
  const v = m3storyVoice(C); if (v && v.m3hold) v.m3hold.st = 'bolt'; m3storyGo(C, 'trap'); M.f.burst = C.t;
}
// THE CHOICE: he flies to one, or sends a ship to one
// (the ships round her can be picked from here on: a right click on one, or the list, is an order to save her, m3storySent. It was a click on empty space: Noor and Pim answered "guard our fighter" and stayed)
function m3storyChoiceBegin(C) {
  const M = C.m1, L = m3Len(M3STORY.lane.pts); M.turned = false; m3storyHarriers(C, 1500); C.ships.forEach(u => { if (u.m3h && u.hp > 0) u.untargetable = false; }); M.f.choice = C.t; M.oreStop = true; M.burning = true;
  M.ore = M.ore.filter(o => o.s > L * 0.4); if (!M.ore.length) M.ore.push({ s: L * 0.45, last: false, gone: 0 }); const last = M.ore.slice().sort((a, b) => a.s - b.s)[0]; last.last = true; last.s = Math.min(last.s, L * 0.48);
  M.was = JSON.stringify(C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter').map(u => [u.id, u.order || null])); const ck = C.clickord && C.clickord.hale; M.wasHale = ck ? ck.at : null; if (C.nav && /^place:m3/.test(String(C.nav.id))) C.nav = null;
}
function m3storySent(C) { // an order given since the choice began that sends a ship of his to one of the two: 'save', 'ore' or ''
  const M = C.m1, v = m3storyVoice(C), o = m3storyLast(C), was = new Map(JSON.parse(M.was || '[]').map(x => [x[0], JSON.stringify(x[1])]));
  const which = (x, y, id) => { if (id && ((v && id === v.id) || (C.by[id] && C.by[id].m3h))) return 'save'; if (!Number.isFinite(x) || !Number.isFinite(y)) return ''; const a = v ? Math.hypot(v.x - x, v.y - y) : 1e9, b = o ? Math.hypot(o.x - x, o.y - y) : 1e9; return Math.min(a, b) > 1100 ? '' : a < b ? 'save' : 'ore'; };
  const N = C.nav; if (N && N.on) { if (N.id === 'place:m3her') return 'save'; if (N.id === 'place:m3ore') return 'ore'; if (N.click) { const r = which(N.x, N.y, N.ref); if (r) return r; } }
  const H = C.clickord && C.clickord.hale; if (H && H.at !== M.wasHale) { const r = which(H.to && H.to.x, H.to && H.to.y, H.target); if (r) return r; }
  for (const u of C.ships) { if (u.team !== 'earth' || u.kind !== 'fighter' || !u.order || was.get(u.id) === JSON.stringify(u.order)) continue; const q = u.order.tg || u.order.at || u.order, r = which(q.x, q.y, u.order.target || q.id || q.ref); if (r) return r; }
  return '';
}
function m3storyChoose(C, hale, late) {
  // AN ORDER IS READ WHEN IT IS GIVEN, the lines still going: Hale sent to the ore by a click on it stopped where it had been, it flew on, and ten seconds later, with the lines over, he was near neither: the story sent him to save her. It counts until he is sent
  // elsewhere, or takes the stick back from the order it was
  const M = C.m1, F = M.flow, H = C.clickord && C.clickord.hale, ask = m3storySent(C); if (ask) M.sent = { w: ask, hale: H && H.at !== M.wasHale ? H.at : null }; else if (M.sent && M.sent.hale != null && !(H && H.at === M.sent.hale)) M.sent = null;
  const shoots = m3storyShoots(C, hale); if (!F || !(shoots || m3storySaid(C, 'choice', 0.2))) return; const v = m3storyVoice(C), o = m3storyLast(C), by = v && m3D(hale, v) < M3STORY.near.choose ? 'save' : o && m3D(hale, o) < M3STORY.near.choose ? 'ore' : ''; if (M.by !== by) { M.byAt = M.by === undefined ? C.t + 5000 : C.t; M.by = by; }
  let w = shoots ? 'save' : by && C.t >= M.byAt ? by : M.sent ? M.sent.w : '';                          // (the fight may have left him beside one of them: then he has 5 s to fly off before it counts)
  if (!w && late) { w = 'save'; M.f.noorGoes = C.t; m3storySay(C, 'Noor has gone to her'); } if (!w) return;   // (nobody chose: Noor does)
  M.choice = w; C.m1choice = w;
  if (w === 'save') { m3storyLoose(C); if (v) for (let i = 0; i < 2; i++) m3storySpawn(C, 'skiff', { x: v.x + (i ? 900 : -900), y: v.y - 900 }); m3storyGo(C, 'save'); }
  else { let i = 0; C.ships.filter(u => u.m3h && u.hp > 0).forEach(u => { if (i > 1) m3storySet(u, { kind: 'fly', x: u.x + 3000, y: u.y - 2500, v: 420, gone: true }); else m3storySet(u, { kind: 'tow', i }); i++; }); if (v) v.m3hold.st = 'taken'; m3storyGo(C, 'ore'); }
}
function m3storyOreStep(C, dt) { // the lane goes on: each ship along it, and off in a slip at its end
  const M = C.m1, K = M3STORY.lane, L = M.oreL || (M.oreL = m3Len(K.pts));
  for (const o of M.ore) {
    if (o.gone) { if (C.t - o.gone > 900 && !M.oreStop) { o.gone = 0; o.s = 0; } continue; }
    let v = K.speed; if (o.last && M.ph === 'ore') v = 190; if (o.last && M.ph === 'choice' && o.s > L * 0.7) v = 0;                        // (the last one is not let go before he has chosen)
    const at = o.last ? m3storyOreAt(C, o) : null; if (o.last && M.ph === 'ore' && o.s > L - 900) { const wait = !m3storySaid(C, 'ore1', 0) || (m3D(m3storyHale(C), at) > M3STORY.near.ore && m3storyAge(C) < M3STORY.wait.ore); if (wait) v = Math.min(v, Math.max(0, (L - 60 - o.s) * 0.35)); }
    o.s += v * dt; if (o.s >= L) { o.s = L; o.gone = C.t; if (o.last && M.ph === 'ore') M.f.slipped = C.t; }
  }
  if (M.oreStop) M.ore = M.ore.filter(o => !o.gone || C.t - o.gone < 900);
}
// THE WAY OUT, with everything behind him
function m3storyExit(C) {
  const h = m3storyHale(C), K = M3STORY, M = C.m1, v = m3storyVoice(C), e = m3P(C, m3storyOut(C)[0]), a = Math.atan2(h.y - e.y, h.x - e.x); C.ships.forEach(u => { if (u.m3h && u.hp > 0 && u.sfQuiet) m3storyGone(C, u); }); if (v) m3storyGone(C, v); M.burning = false; M.oreStop = true;
  for (let i = 0; i < 5; i++) { const u = m3storySpawn(C, i === 2 ? 'cutter' : 'skiff', { x: h.x + Math.cos(a) * 1300 - Math.sin(a) * (i - 2) * 190, y: h.y + Math.sin(a) * 1300 + Math.cos(a) * (i - 2) * 190 }); if (u) u.rot = a + Math.PI; }
  m3storyGo(C, 'exit'); C.nav = null;
}
// ---------- the cinematics (as Mission 2's burn: src/m2story.js m2storyBurnBegin to End) ----------
function m3storyAct(C, id, next) {
  const M = C.m1; if (M.act) return; M.next = next;
  if (C.fq && C.fq.home) { M.homeWas = C.fq.home; C.fq.home = ''; C.fq.wrote = ''; } else M.homeWas = '';
  if (id === 'm3slip') M.slipOpts = { anchor: C => C.carrier, dest: C => m3P(C, M3STORY.slip), stop: 0, stay: true, party: C => [C.carrier].concat(C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked)) };
  if (id === 'm3slip') { C.nav = null; if (C.carrier) C.carrier.park = true; }   // (her own fast trip is over first: its streaks looked like the slip, with nobody aboard yet)
  if (id === 'm3slip') ['Noor', 'Pim'].forEach(w => { const u = m1storyUnit(C, w); if (u && u !== C.carrier) m3storyFree(u); });
  m3storyGo(C, id === 'm3call' ? 'call' : id === 'm3slip' ? 'slip' : M.ph); M.hail = 'scene'; m1actBegin(C, id); C.ceasefire = true;
  const h = m1storyUnit(C, 'Hale'); if (h && id !== 'm3slip' && !h.docked) { h.m3park = { x: h.x, y: h.y }; m3storySet(h, { kind: 'fly', x: h.x, y: h.y, v: 300 }); }   // (nobody is at his stick: he stays where he is)
}
function m3storyActStep(C) {
  const M = C.m1, d = C.m1scene, now = d && d.now; if (now && now !== M.nowSeen) { M.nowSeen = now; if (now.shot) { M.shot = now.shot; M.shotAt = C.t; } if (now.do === 'drift') m3storyDo(C, now); else m1actDo(C, now); }
  const v = typeof m1storyShotView === 'function' ? m1storyShotView(C) : null; if (v) C.m1cam = v;
  const S = M.slip; if (M.act === 'm3slip' && S && S.phase === 'done' && d && !d.done) d.done = true;
  if (!d || d.done) { if (M.act === 'm3slip' && !(S && S.phase === 'done')) m1actSlipSnap(C); m3storyActEnd(C); }
}
function m3storyActEnd(C) { // the bars lift and the stick comes back
  const M = C.m1, id = M.act; M.act = ''; M.hail = 'off'; C.m1cam = null; C.m1cine = { on: false }; C.ceasefire = false; C.m1fx = null;
  C.ships.forEach(u => { if (u.m3park) { u.m3park = null; m3storyFree(u); } });
  if (M.dock && M.stick) slipdockFree(C, M.stick);
  if (M.stick && !C.cockpit && !(typeof slipdockStayed === 'function' && slipdockStayed(C)) && C.by[M.stick] && C.by[M.stick].hp > 0 && typeof campCockpitTake === 'function') campCockpitTake(C, M.stick, true);   // (in the hull to the end: no stick)
  if (M.kept) slipdockPulses(C); if (id === 'm3look' || id === 'm3call') C.by[M.stick] && (M.keyAt = C.t - 6000); if (M.homeWas && C.fq && id !== 'm3slip') { C.fq.home = M.homeWas; C.fq.wrote = ''; }
  if (id === 'm3slip') M.prog = 1; m3storyGo(C, id === 'm3slip' ? 'over' : M.next);
}
// ---------- the walk: the talk before, the talk after, the corridor's last moment, and (a try-out) the end card ----------
const m3storyNext = ctx => !!ctx && (ctx.level | 0) === M3STORY.level && (ctx.mission | 0) === M3STORY.at;
function m3storyWalk(ev, steps, ctx) { // walkNew asks (through corridorSteps): the walk's steps with this mission's talks, or null: not ours
  if (!m3storyOn() || typeof CORRIDOR !== 'object') return null; const id = CORRIDOR.step, won = ev === 'won' && ctx.camp && ctx.camp.L && ctx.camp.L.m3 === true;   // (true: Mission 3 itself. Missions 4 and 5 carry the word 'm4' and 'm5')
  if (won) { const saved = ctx.camp.m1 && ctx.camp.m1.choice === 'save', L = steps.indexOf('landing') >= 0 ? ['landing'] : []; ctx.m3talks = ['after'].concat(saved ? ['door'] : []); if (!m3storyTry() && !m3storyJoined()) return L.concat(ctx.m3talks.map(() => id), steps.filter(s => s !== 'landing')); m3storyEndScene(); return L.concat(ctx.m3talks.map(() => id), ['m3end']); }
  if (!m3storyNext(ctx)) return null;
  if (ev === 'start' && ctx.m3try) { ctx.m3talks = ['before']; return [id, 'launch']; }
  if (ev === 'start' || ev === 'won') { const out = steps.filter(s => s !== 'briefing' && s !== id); const i = out.indexOf('launch'); if (i < 0) return null; ctx.m3talks = ['before']; out.splice(i, 0, id); return out; }
  return null;                                                                                        // (a retry: straight to the launch)
}
function m3storyTalk(w) { // the scene a corridor step plays, or undefined: not ours
  const c = w && w.ctx, q = c && c.m3talks; if (!q || !q.length) return undefined; if (q[0] === 'before' && !m3storyNext(c)) { q.length = 0; return null; } return M3STORY.talks[q.shift()] || null;   // (another mission was picked in the room: no talk)
}
function m3storyEndScene() { // the try-out is over: one card, then the title
  if (typeof walkRegister !== 'function' || WALKIN.scenes.m3end) return; const out = (w, h) => { if (w.m3out) return; w.m3out = true; if (h && typeof h.handOff === 'function') h.handOff('Title', {}); else w.done = true; };
  walkRegister({ id: 'm3end', enter(w, h) { if (h && typeof h.title === 'function') { if (m3storyTry()) h.title('POOR NOOR', 'The end of the try-out. Nothing was saved.  Enter: the title.  Reload the page: fly it again.'); else h.title('THE STORY SO FAR ENDS HERE', 'More to come.  Enter: the title.'); } }, update() {}, skip(w, h) { out(w, h); return 'stay'; }, done() { return false; }, leave(w, h) { out(w, h); } });
}
function m3storyStart(scene) { // the title asks, once a page (src/title.js): true when the try-out has taken the screen
  if (!m3storyTry() || typeof CAMP_ADDR !== 'object' || CAMP_ADDR.used || !scene || !scene.scene) return false; CAMP_ADDR.used = true; campMissions(M3STORY.level); scene.leaving = true;
  const P = typeof campProgressLoad === 'function' ? campProgressLoad() : null; scene.scene.start('WalkIn', { event: 'start', ctx: { level: M3STORY.level, mission: M3STORY.at, techs: P && Array.isArray(P.techs) ? P.techs.slice() : [], m3try: true } }); return true;
}
function m3storyWon(scene) { // the try-out's flight is won: nothing is written to the save, the walk after begins. false: not a try-out
  const C = scene && scene.camp; if (!C || !C.L || C.L.m3 !== true) return false;
  if (!m3storyTry() || typeof walkGo !== 'function') { if (typeof storyjoinKeep === 'function' && typeof m4storyJoined === 'function' && m4storyJoined() && C.m1) storyjoinKeep('m3', C.m1.choice); return false; }   // (joined on, with Mission 4 after it: the win is saved, and what he chose is kept for Mission 4's opening. src/storyjoin.js)
  walkGo(scene, 'won', { level: M3STORY.level, mission: M3STORY.at, techs: (scene.P && scene.P.techs) || [], camp: C, P: scene.P, replay: false }); return true;
}
