// ---------- MISSION 4 OF THE NEW STORY: The Hidden Moon (Troy, 16 Dec 2026: "if u have time.. build out the next mission"). A TRY-OUT of the draft script, flown start to finish, with rough art. PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// SWITCH  CAMP.flags.m4story (OFF in the table). The address ?mission4=1 turns it on for the page AND takes him straight to it (src/title.js): the talk, the launch, the flight, the talk after. Nothing is ever written to the save. ?mission4=ore is the same
// mission after the OTHER end of Mission 3 (he followed the ore, so she was taken): another talk before it, and a small ship to let out at dock six. With the switch off this file changes nothing: the mission has a slot of its own, the fourth of level 1,
// only while it is on. It is not joined to Mission 3 and is not on the mission board.
// IT FLIES ON MISSION 3's RAILS (src/m3story.js): C.m1.m3 is 'm4' here, so that file's helpers (the line along points, the ships the story flies, the wing's places, the goal's marks) work as they are; whatever is this mission's own is asked of this file first, by C.m1.m4.
// The lines are the script's, word for word, as data (src/m1flow.js plays them): text only, nothing is recorded. The flight is a chain of PHASES (C.m1.ph); each has a goal, words for the goal panel, and a way on that needs nobody.
//   drift   past Uranus, cold, between the searchlights (a light on him too long: a warning, then two warning shots)      moon    the moon has come round, its domes lit
//   lane    (after the challenge) in between the lights, nothing to shoot      docks   the ore is loaded, calmly (then the visitors' ship passes over)      berth   on to dock one (then the Commander)
//   choice  hit the power or run the guns, by FLYING to one (or an order)      power   shoot the station      dark   out, under dead guns, as the domes go out one by one      guns   the run: every shot shows where it will land before it does
//   past    beyond the guns, the cruiser comes up      slip   the run out, and the mission is won          (after the ore: dock six is on the way out of either)
//   m4storyOn() m4storyTry() m4storyOpening()   the switch, the address, 'saved' or 'ore'       m4storyMissions(level, ms) m4storyApply(C) m4storyStep(C, dt)       m4storyGoal(C) m4storyAt(C, id) m4storyRows(C) m4storyWords(C)   the goal
//   m4storyDo(C, line) m4storySpot(C, at)   a line's order, where a shot looks       m4Dome(C, i)  how lit a dome is       m4Shots(C)  the shots on their way       m4storyWalk m4storyTalk m4storyStart m4storyWon   the walk, the way in, the end
const M4STORY = {
  addr: 'mission4', level: 1, at: 3,
  off: [13400, -2200],                                       // the moon's middle, px from Uranus on the level's map. Every point below is px from the MOON'S MIDDLE
  uranus: { at: [-13400, 2200], r: 2400 },
  moon: { r: 1750, from: [-13300, 2500], secs: 7 },          // where it is hidden (behind Uranus), and how long it takes to come round
  path1: [[-20000, -600], [-18200, -760], [-16400, -560], [-14600, -760], [-12800, -580]],   // the drift past Uranus
  lane: [[-6800, -350], [-4800, -450], [-2800, -150], [-1200, -300], [300, 0], [700, 150]],                 // lane one
  docks: [900, 620], berth: [1500, -250], six: [1150, 1000], power: [-700, -1250],
  way: [[2300, -150], [3900, -350], [5300, 350], [6800, -400], [7900, -1600], [9500, -1700], [10700, -600], [12200, -200], [13500, -1200], [14500, -2400], [16100, -2700], [17600, -2000], [19200, -2200]],   // the only way out, between the guns
  end: [19700, -2250], post: { end: [19300, -2000], wait: [1700, 1000], docks: [-500, 800] }, slip: [36000, -3800],
  guns: { n: 30, first: 500, gap: 640, side: 430, reach: 2100, r: 62, hp: 60, quietAt: 0.68, quietGap: 650 },
  fire: { r: 125, lead: 1.25, wall: 1.55, dmg: 20, knock: 150, every: [1.5, 0.95], choice: 3.4, mercy: 0.3 },     // a shot: how wide, how long its ring is seen before it lands (s), what it takes of the hull (Hale cannot die), the shove, the seconds between shots from the start of the run to its end
  lights: { from: -18800, gap: 1050, n: 6, reach: 1700, half: 0.11, swing: 0.75, rate: 0.5, grace: 0.75, hot: 300 },   // the red searchlights: half their width (radians), how long one may hold him, the speed over which the engines are hot
  slow: 290,                                                 // px/s: the most anybody flies over the moon, a guest in the lane
  drift: 250,                                                // px/s: what carries him in with the engines off
  visit: { len: 5200, wide: 1300, v: 430 },                  // the visitors' ship
  dark: { every: 250 },                                      // ms between one dome and the next
  near: { mark: 480, end: 900, choose: 820, six: 420 }, idle: 18, silence: 3.8,
  wait: { drift: 110, moon: 60, lane: 75, docks: 45, berth: 50, choice: 40, power: 60, dark: 110, guns: 110, past: 55 },   // s: the most each part may take before the story goes on by itself
  words: {                                                   // the goal panel
    drift: 'Drift in. Engines low, out of the red lights', lit: 'The light has you. Get out of it', moon: 'Go on to the moon, slowly', hail: 'Listen', lane: 'Fly the lane in, slowly', docks: 'Go to the docks', berth: 'Go to dock one', choice: 'Hit the power, or run the guns',
    power: 'Shoot the power station', dark: 'Fly out. The guns are dead', guns: 'Run the guns. Keep out of the red rings', quiet: 'They are letting you go. Fly', six: 'Get her out: go to dock six', past: 'Wait for the Long Haul', slip: 'Slip', over: 'Away'
  },
  marks: { drift: 'Past Uranus', moon: 'The moon', lane: 'Lane one', docks: 'The docks', berth: 'Dock one', power: 'HIT THE POWER', run: 'RUN THE GUNS', station: 'The power station', six: 'Dock six', way: 'The way out', past: 'The Long Haul' },
  color: { 'Moon control': '#7dffb0', Commander: '#ffd9a0', Voice: '#ffc2d1' }
};
M4STORY.row = {
  id: 'hiddenmoon', kind: 'escort', par: 480, hpScale: 1, dmgScale: 1, place: 'm4start', dock: '', start: 'm4start', startAt: [0, 0], m4: true,
  rocks: [], convoys: [], objectives: [{ type: 'story4', n: 1 }], bonus: [{ id: 'hull', type: 'hull', pct: 60 }], traffic: [], cues: [], waves: []
};
// ---------- the scene table: the script's lines ----------
M4STORY.flow = {
  silence: ['camp.say.sight', 'camp.say.pirate.run', 'camp.say.pirate.break', 'camp.say.transport', 'camp.say.convoy', 'camp.say.thanks', 'camp.say.arrived'], fires: [], hostiles: () => false,
  tests: {
    moon: C => C.m1.ph === 'moon', lane: C => C.m1.ph === 'lane', docks: C => C.m1.ph === 'docks', choice: C => C.m1.ph === 'choice', dark: C => !!C.m1.darkAt, past: C => C.m1.ph === 'past',
    hit: C => C.m1.ph === 'guns' && (C.m1.prog > 0.2 || m3storyAge(C) > 14), quiet: C => !!C.m1.f.quiet
  },
  scenes: [
    { id: 'drift', when: { t: 4 }, lines: [{ who: 'Pim', text: "It's lying on its side." }, { who: 'Noor', text: 'So would you be, this far out.', gap: 0.8 }, { who: 'Arjun', text: 'Engines low. Let her carry us in.', gap: 1.2 }] },
    { id: 'moon', when: { after: 'drift', test: 'moon', secs: 0.5 }, lines: [{ who: 'Arjun', text: "Forty domes. That's forty thousand people." }, { who: 'President', text: 'And nobody told me.', gap: 0.9 }, { who: 'Vance', text: "Settlers didn't build that. Look at the plating.", gap: 0.8 }, { who: 'Hale', text: 'Same as the ships with no cockpits.', gap: 0.6 }, { who: 'Noor', text: "There's a playground.", gap: 1.4 }] },
    { id: 'lane', when: { after: 'moon', test: 'lane', secs: 2 }, lines: [{ who: 'Pim', text: 'Commander of what?' }, { who: 'Vance', text: "The Free Guard. She's one of them.", gap: 0.8 }, { who: 'Pim', text: "Noor. Tell him he's wrong.", gap: 0.7 }, { who: 'Noor', text: "I can't.", gap: 1.3 }, { who: 'Pim', text: 'He went after me, and you let him.', gap: 0.9 }, { who: 'Noor', text: 'I know.', gap: 0.9 },
      { who: 'Hale', text: 'She just saved all of us. Fly your ships.', gap: 0.9 }, { who: 'Hale', text: 'Noor. Tell me later. Or never. Your choice.', gap: 1.4 }] },
    { id: 'docks', when: { after: 'lane', test: 'docks', secs: 0.8 }, lines: [{ who: 'Arjun', text: "They're not being raided. They're trading." }, { who: 'President', text: 'Trading ore for what?', gap: 0.7 }, { who: 'Arjun', text: 'All of this. The domes. The heat. The air.', gap: 0.8 }] },
    { id: 'choice', when: { after: 'docks', test: 'choice', secs: 0.5 }, lines: [{ who: 'Arjun', text: 'Hit the power and every gun goes dark.' }, { who: 'Noor', text: 'So does everything else.', gap: 0.8 }, { who: 'Arjun', text: "Or we run it. I don't like the numbers.", gap: 0.8 }] },
    { id: 'hit', when: { after: 'choice', test: 'hit' }, lines: [{ who: 'Pim', text: "I'm hit. I'm fine. I'm hit again.", do: 'pimhit' }] },
    { id: 'quiet', when: { after: 'hit', test: 'quiet', secs: 1 }, lines: [{ who: 'Moon control', text: 'Noor. Go. Before he sees.' }] },
    { id: 'past', when: { after: 'choice', test: 'past', secs: 2 }, lines: [{ who: 'Arjun', text: "The ore isn't staying here. It's going farther out." }, { who: 'President', text: "There's nothing past Neptune.", gap: 0.9 }, { who: 'Arjun', text: "That's what we said about Uranus.", gap: 0.8 }] }
  ]
};
// the cinematics (the bars, the stick not his, fire held): the moon comes round (no words); the challenge, with its count; the visitors pass over; the Commander; the slip. `count`: the number on the screen goes down to this, one at a time
M4STORY.acts = {
  // THE LIGHTS GO OUT, seen (17 Dec 2026, the first flight looked at on screen: he flew off while the domes went dark behind him, off the picture). The whole moon for as long as it takes, with the two lines the script has there
  m4dark: { shot: 'm4rise', lines: [{ pause: 1.6, shot: 'm4rise' }, { who: 'Arjun', text: "Guns are down. You're clear.", shot: 'm4rise' }, { pause: 5, shot: 'm4rise' }, { who: 'Moon control', text: "Noor, the air's gone off. What did you do?", shot: 'm4rise' }, { pause: 2.6, shot: 'm4rise' }] },
  m4rise: { shot: 'm4rise', lines: [{ pause: M4STORY.moon.secs - 0.8, shot: 'm4rise' }] },
  m4hail: { shot: 'm4lights', lines: [{ pause: 1.3, shot: 'm4lights', do: 'lights' }, { who: 'Moon control', text: 'Unknown ships. Ten seconds. Say who your people are.', shot: 'm4lights', count: 10 }, { who: 'Arjun', text: 'Guns on us. A lot of them.', shot: 'm4lights', count: 8 }, { who: 'Hale', text: 'Ideas?', gap: 0.3, shot: 'm4hale', count: 7 }, { who: 'Arjun', text: 'I have nothing, Hal.', gap: 0.3, shot: 'm4hale', count: 6 },
    { who: 'Vance', text: 'We run. Now.', gap: 0.2, shot: 'm4hale', count: 5 }, { who: 'Noor', text: 'Nobody move.', gap: 0.2, shot: 'm4noor', count: 4 }, { pause: 0.9, shot: 'm4noor', count: 3 }, { who: 'Noor', text: "Moon control, this is the Commander's daughter. I'm coming home.", shot: 'm4noor', count: 3 }, { pause: 3.2, shot: 'm4noorout', count: 3 },
    { who: 'Moon control', text: '...Noor? They told us you were dead.', shot: 'm4noorout', count: 0 }, { who: 'Moon control', text: 'Lane one. Come in.', gap: 1, shot: 'm4lights', do: 'letin' }] },
  m4visit: { shot: 'm4look', lines: [{ who: 'Moon control', text: 'Make way, please. The visitors are leaving.', shot: 'm4look' }, { pause: 4, shot: 'm4under', do: 'visit' }, { pause: 7.5, shot: 'm4over' }, { who: 'Pim', text: 'Who builds something like that?', shot: 'm4over' }, { who: 'Arjun', text: 'Nobody we know.', gap: 1.2, shot: 'm4over' }, { pause: 1.2, shot: 'm4over' }] },
  m4father: { shot: 'm4domes', lines: [{ pause: 0.6, shot: 'm4domes' }, { who: 'Commander', text: 'You sound like your mother.', shot: 'm4domes' }, { who: 'Noor', text: 'Where does the ore go, Dad?', gap: 1, shot: 'm4noor' }, { who: 'Commander', text: 'To the ones who kept us alive when Earth forgot us.', gap: 0.6, shot: 'm4domes' }, { who: 'Noor', text: 'They tried to kill the President.', gap: 0.6, shot: 'm4noor' },
    { who: 'Commander', text: 'No. They gave me their word. Nobody gets hurt.', gap: 0.8, shot: 'm4domes' }, { who: 'Hale', text: 'Then somebody lied to you.', gap: 0.9, shot: 'm4hale' }, { pause: M4STORY.silence, shot: 'm4domes' }, { who: 'Commander', text: 'I know that voice.', shot: 'm4domes' }, { who: 'Hale', text: 'Yes. You do.', gap: 0.9, shot: 'm4hale' },
    { who: 'Commander', text: 'Stenton. All guns. Now.', gap: 1.1, shot: 'm4hale', do: 'guns' }, { pause: 1.2, shot: 'm4mouth' }] },
  m4slip: { shot: 'spool', launch: 'launch', lines: [{ pause: 3, shot: 'spool', do: 'spool' }, { pause: 0.3, do: 'slip', shot: 'rush' }, { pause: 60, shot: 'arrive' }] }
};
M4STORY.shots = {
  m4rise: { at: 'm4moon', z: [0.25, 0.25], t: 7, pan: 3 }, m4lights: { at: 'hale', z: [0.75, 0.5], t: 7, pan: 2.4 }, m4hale: { at: 'hale', z: [0.95, 1.2], t: 8, pan: 2.2 }, m4noor: { at: 'noor', z: [1, 1.3], t: 7, pan: 3 }, m4noorout: { at: 'noor', z: [1.2, 0.6], t: 6, pan: 2 },
  m4look: { at: 'm4docks', z: [0.8, 0.7], t: 5, pan: 2 }, m4under: { at: 'hale', z: [1, 0.8], t: 4, pan: 2 }, m4over: { at: 'hale', z: [0.8, 0.26], t: 9, pan: 2 }, m4domes: { at: 'm4domes', z: [0.6, 0.75], t: 8, pan: 2.4 }, m4mouth: { at: 'm4mouth', z: [0.45, 0.4], t: 3, pan: 4 }
};
// ---------- the talks in the ready room (src/corrscene.js plays them) ----------
// The woman he rescued is HEARD and not drawn: nobody has a picture of her, and none is made up here. Both ways into the mission end with the same five lines
M4STORY.shared = [{ who: 'arjun', text: 'The charts say nobody lives past Saturn.' }, { who: 'hale', to: 'arjun', text: 'Charts only know what people tell them.' }, { who: 'vance', text: "It's the New Rim. It's always the New Rim." }, { who: 'pim', to: 'vance', text: 'You said that about me.' }, { who: 'vance', to: 'pim', text: 'I did. I was wrong about you.' }];
M4STORY.talks = {
  saved: { id: 'm4.saved', after: '1.3', before: '1.4', place: 'lockers',
    cast: [{ who: 'pim', x: 150, face: 'left', pose: 'stand' }, { who: 'hale', x: 340, face: 'left', pose: 'stand' }, { who: 'arjun', x: 520, face: 'left', pose: 'pad' }, { who: 'vance', x: 720, face: 'left', pose: 'stand' }, { who: 'noor', x: 1200, face: 'left', pose: 'stand' }],
    beats: [{ who: 'Voice', text: "There's a moon at Uranus that isn't on your charts." }, { who: 'pim', text: 'How did you get out of there?' }, { who: 'Voice', text: 'One of you flies very well.', act: { who: 'noor', do: 'turn', to: 'right' } }].concat(M4STORY.shared) },
  ore: { id: 'm4.ore', after: '1.3', before: '1.4', place: 'lockers',
    cast: [{ who: 'noor', x: 130, face: 'right', pose: 'stand' }, { who: 'pim', x: 310, face: 'right', pose: 'stand' }, { who: 'hale', x: 500, face: 'right', pose: 'stand' }, { who: 'arjun', x: 680, face: 'right', pose: 'pad' }, { who: 'president', x: 900, face: 'left', pose: 'stand' }, { who: 'vance', x: 1080, face: 'left', pose: 'stand' }],
    beats: [{ who: 'arjun', to: 'president', text: 'The ore went to Uranus. To a moon with no name.' }, { who: 'president', to: 'arjun', text: "Then that's where they took her." }, { who: 'noor', to: 'president', text: "She's alive." }, { who: 'pim', to: 'noor', text: 'How do you know?' }, { who: 'noor', to: 'pim', text: "I don't." }].concat(M4STORY.shared) },
  after: { id: 'm4.after', after: '1.4', before: '1.5', place: 'lockers',
    cast: [{ who: 'noor', x: -160, face: 'right', pose: 'stand', off: true }, { who: 'pim', x: 620, face: 'left', pose: 'stand' }, { who: 'hale', x: 840, face: 'left', pose: 'stand' }, { who: 'vance', x: 1060, face: 'left', pose: 'stand' }],
    beats: [{ who: 'noor', to: 'pim', text: 'I left because I thought they were wrong.', act: { who: 'noor', do: 'walk', to: 400 } }, { who: 'pim', to: 'noor', text: "You could've told me that." }, { who: 'noor', to: 'pim', text: 'I was going to.' }, { who: 'pim', to: 'noor', text: 'When?' },
      { who: 'vance', to: 'noor', text: "I wouldn't have let you aboard.", act: { who: 'pim', do: 'walk', to: -240 } }, { who: 'noor', to: 'vance', text: "I know. That's why I never said." }, { who: 'hale', to: 'noor', text: 'I had a brother.', act: { who: 'vance', do: 'walk', to: 1460 } }, { who: 'noor', to: 'hale', text: 'You never said.', act: { who: 'hale', do: 'walk', to: 530 } }, { who: 'hale', to: 'noor', text: 'No.' }] }
};
// ---------- the switch, the row, the place, the words ----------
function m4storyAddr() { // what ?mission4= says: 'saved', 'ore' or '' (off)
  try {
    const m = typeof location !== 'undefined' && location && /[?&]mission4(?:=([^&#]*))?(?:[&#]|$)/i.exec(String(location.search || '')); if (!m) return ''; const v = String(m[1] == null ? '' : m[1]).toLowerCase();
    if (v === 'ore') return 'ore'; return v === 'saved' || (typeof addrSwitch === 'function' ? addrSwitch(v) === true : true) ? 'saved' : '';
  } catch (e) { return ''; }
}
const m4storyTry = () => !!m4storyAddr();
const m4storyIn = () => typeof m4storyJoined === 'function' && m4storyJoined();   // joined on: it follows Mission 3 by itself on the play link, and its win is saved (src/storyjoin.js)
const m4storyOn = () => (typeof campFlag === 'function' && !!campFlag('m4story')) || m4storyTry() || m4storyIn();
const m4storyOpening = () => m4storyAddr() || (typeof storyjoinOpening === 'function' && storyjoinOpening()) || 'saved';   // (the try-out: what the address says; joined on: what he chose in Mission 3)
M4STORY.text = {
  'camp.m.1.4.title': 'The Hidden Moon', 'camp.m.1.4.b1': 'Follow the ore to a moon at Uranus.', 'camp.m.1.4.b2': 'Go in quietly. Keep out of the lights.', 'scr.m.1.4.goal': 'Follow the ore to a moon at Uranus.', 'camp.o.story4': 'Follow the ore to a moon at Uranus.'
};
function m4storyText(on) { // the words of the slot, put on with it and taken off with it
  if (typeof UI_TEXT !== 'object' || !UI_TEXT) return; on = !!on; if (!!M4STORY.textOn === on) return; const was = M4STORY.was || (M4STORY.was = {});
  Object.keys(M4STORY.text).forEach(k => { if (on) { was[k] = Object.prototype.hasOwnProperty.call(UI_TEXT, k) ? UI_TEXT[k] : undefined; UI_TEXT[k] = M4STORY.text[k]; } else if (was[k] === undefined) delete UI_TEXT[k]; else UI_TEXT[k] = was[k]; }); M4STORY.textOn = on;
}
function m4storyKind() { // the place the mission starts at (hidden), the acts, the shots and the colours; made when the mission is asked for
  const L = CAMP.levels[M4STORY.level], pl = L && L.places; if (!pl || typeof M3STORY !== 'object') return false;
  const U = campPlaces(M4STORY.level).uranus || { x: -83211, y: 42551 }, T = M4STORY.T = { x: U.x + M4STORY.off[0], y: U.y + M4STORY.off[1] }, s = M4STORY.path1[0];
  pl.m4start = { x: T.x + s[0], y: T.y + s[1], name: 'Uranus', hidden: true, kind: 'rock', seed: 5, r: 24 };
  if (typeof m1storyKind === 'function') m1storyKind(); if (typeof m2storyLook === 'function') m2storyLook();
  if (typeof M1ACTS === 'object') { Object.assign(M1ACTS.shots, M4STORY.shots); Object.assign(M1ACTS.acts, M4STORY.acts); }
  if (typeof M1SCENE === 'object' && M1SCENE.color) Object.assign(M1SCENE.color, M4STORY.color);
  return true;
}
function m4storyMissions(level, ms) { // the level's missions with this one after them, only while the switch is on
  if (level !== M4STORY.level) return ms; const on = m4storyOn(); m4storyText(on); if (!on && CAMP.levels[level] && CAMP.levels[level].places) delete CAMP.levels[level].places.m4start;
  if (!on || !ms || ms.length < M4STORY.at || ms.some(m => m.m4) || !m4storyKind()) return ms; const out = ms.slice(0, M4STORY.at); out.push(M4STORY.row); return out;
}
function m4storyApply(C) {
  if (!C || !C.L || !C.L.m4 || !m4storyOn()) return false; m4storyKind(); C.L = Object.assign({}, C.L, { m3: 'm4' });   // (what asks for a mission of the story by that word, Hale's Z volley and the outposts' offers, has this one too)
  C.m1 = { m3: 'm4', m4: true, table: M4STORY.flow, hail: 'off', t: 0, act: '', ph: 'drift', phAt: 0, prog: 0, f: {}, choice: '', keyAt: 0, seen: 0, see: 0, T: Object.assign({}, M4STORY.T), opening: m4storyOpening(), ore: [], shots: [], off: {}, hits: 0, shotN: 0, rng: campRng(4404), log: [] };
  if (typeof m1storySizes === 'function') m1storySizes(true);
  if (C.carrier) { C.carrier.deathless = true; C.carrier.rot = 0; }
  C.ore = Math.max(C.ore || 0, 120);
  return true;
}
// ---------- where things are ----------
const m4Len = k => M4STORY['_' + k] || (M4STORY['_' + k] = m3Len(M4STORY[k]));
const m4Path = C => ({ drift: 'path1', lane: 'lane', dark: 'way', guns: 'way' })[C.m1.ph] || '';   // the line of points this part is flown along
const m4Gun = i => { const K = M4STORY.guns, s = K.first + i * K.gap, q = m3Line(M4STORY.way, s), d = (i % 2 ? 1 : -1) * (K.side + (i % 3) * 60); return { x: q.x - Math.sin(q.rot) * d, y: q.y + Math.cos(q.rot) * d, s }; };   // px from the moon's middle
const m4GunOn = (C, i) => { const M = C.m1; return !!M.f.guns && !M.darkAt && !(M.off[i] <= C.t); };
const M4LIGHT = i => { const K = M4STORY.lights, x = K.from + i * K.gap, up = i % 2, q = m3Line(M4STORY.path1, Math.max(0, x - M4STORY.path1[0][0])); return { x, y: q.y + (up ? 830 : -950), a: up ? -Math.PI / 2 : Math.PI / 2, ph: i * 1.9 }; };   // the searchlights of the drift, over and under his way
function m4Light(C, i) { // one now: where it stands (px from the moon's middle), and where it points
  const K = M4STORY.lights, L = M4LIGHT(i), M = C.m1; let a = L.a + K.swing * Math.sin(C.t / 1000 * K.rate * 2 * Math.PI / 2.6 + L.ph);
  if (M.litAt && C.t - M.litAt < 2600 && M.litBy === i) { const h = m3storyHale(C); a = Math.atan2(h.y - M.T.y - L.y, h.x - M.T.x - L.x); }   // (it has him: it follows him for a moment)
  return { x: L.x, y: L.y, a };
}
function m4Moon(C) { // where the moon's picture is now: behind Uranus, coming round, in its place
  const M = C.m1, K = M4STORY.moon, k = M.f.rise ? Math.max(0, Math.min(1, (C.t - M.f.rise) / (K.secs * 1000))) : 0, e = k * k * (3 - 2 * k); return { x: M.T.x + K.from[0] * (1 - e), y: M.T.y + K.from[1] * (1 - e) - Math.sin(e * Math.PI) * 900, k };
}
// THE FORTY DOMES: [x, y, r], none on the lane, the docks, the power station or dock one. The first is the one with the playground, beside the lane where he comes in over the moon
M4STORY.domes = (() => {
  const r = campRng(40), out = [[-1330, -60, 120]], K = M4STORY, keep = [[K.docks, 330], [K.berth, 190], [K.power, 260], [K.six, 190]];
  const lane = (x, y) => { let d = 1e9; for (let i = 1; i < K.lane.length; i++) { const a = K.lane[i - 1], b = K.lane[i], dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); d = Math.min(d, Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k)); } return d; };
  for (let n = 0; n < 9000 && out.length < 40; n++) { const a = r() * 6.2832, d = Math.sqrt(r()) * (K.moon.r - 170), x = Math.round(Math.cos(a) * d), y = Math.round(Math.sin(a) * d), q = Math.round(62 + r() * 60); if (lane(x, y) > q + 130 && keep.every(([p, w]) => Math.hypot(x - p[0], y - p[1]) > w + q) && out.every(o => Math.hypot(x - o[0], y - o[1]) > o[2] + q + 16)) out.push([x, y, q]); }
  return out;
})();
M4STORY.order = (() => { const P = M4STORY.power, o = []; M4STORY.domes.map((d, i) => [Math.hypot(d[0] - P[0], d[1] - P[1]), i]).sort((a, b) => a[0] - b[0]).forEach((q, k) => { o[q[1]] = k; }); return o; })();   // the order they go dark in: outward from the power station, across the moon
const m4Dome = (C, i) => { const M = C.m1; if (!M.darkAt) return 1; const t = C.t - M.darkAt - 900 - M4STORY.order[i] * M4STORY.dark.every; return t <= 0 ? 1 : t < 260 ? 0.35 : t < 420 ? 0.8 : t < 700 ? 0.25 : 0; };   // (each gutters once before it is out)
const m4VisitAt = C => { const V = C.m1.visit; if (!V) return null; const s = -M4STORY.visit.len / 2 - 700 + (C.t - V.at) / 1000 * M4STORY.visit.v; return { x: V.x + Math.cos(V.a) * s, y: V.y + Math.sin(V.a) * s, a: V.a, gone: s > M4STORY.visit.len + 5000 }; };
function m4storyAt(C, id) { // where a goal is now: { x, y, r }, or null
  const M = C && C.m1; if (!M || !M.m4) return null; const K = M4STORY, k = String(id).replace(/^place:m4/, ''), at = (p, r) => Object.assign(m3P(C, p), { r });
  if (/^w\d+$/.test(k)) { const pts = K[m4Path(C)], p = pts && pts[+k.slice(1)]; return p ? at(p, 60) : null; }
  if (k === 'moon') return at(K.lane[0], 120); if (k === 'docks') return at(K.lane[K.lane.length - 1], 80); if (k === 'berth') return at(K.berth, 60); if (k === 'power') return at(K.power, 110); if (k === 'run') return at(K.way[0], 120); if (k === 'six') return at(K.six, 70); if (k === 'end') return at(K.end, 80);
  if (k === 'post') return m4Post(C);
  return null;
}
const m4Goal = (C, k, name) => { const p = m4storyAt(C, 'place:m4' + k); return p ? { id: 'place:m4' + k, kind: 'place', name, x: p.x, y: p.y, r: p.r } : null; };
const m4Six = C => C.m1.opening === 'ore' && !C.m1.f.six && (C.m1.ph === 'dark' || C.m1.ph === 'guns');   // she is still at dock six
function m4storyGoal(C) {
  const M = C && C.m1, W = M4STORY.marks; if (!M || !M.m4 || C.result) return null; const ph = M.ph; if (m4Six(C)) return m4Goal(C, 'six', W.six);
  const key = m4Path(C); if (key) {
    const pts = M4STORY[key], h = m3storyHale(C), s = m3Along(C, pts, h); let run = 0, i = 1; for (; i < pts.length - 1; i++) { run += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (run > s + 320) break; }
    if (m3D(h, m3P(C, pts[0])) > 700 && s < 10) i = 0; return m4Goal(C, 'w' + i, ph === 'drift' ? W.drift : ph === 'lane' ? W.lane : W.way);
  }
  if (ph === 'moon') return m4Goal(C, 'moon', W.moon); if (ph === 'docks') return m4Goal(C, 'docks', W.docks); if (ph === 'berth') return m4Goal(C, 'berth', W.berth); if (ph === 'power') return m4Goal(C, 'power', W.station);
  if (ph === 'choice') { const h = m3storyHale(C), off = p => Math.abs(campWrap(Math.atan2(p.y - h.y, p.x - h.x) - (h.rot || 0))); return [m4Goal(C, 'power', W.power), m4Goal(C, 'run', W.run)].sort((a, b) => off(a) - off(b))[0]; }   // the one his nose is nearer to
  return m4Goal(C, 'end', ph === 'past' ? W.way : W.past);
}
const m4storyRows = C => { const M = C && C.m1, W = M4STORY.marks; return M && M.m4 && !C.result && M.ph === 'choice' ? [m4Goal(C, 'power', W.power), m4Goal(C, 'run', W.run)].map(g => Object.assign(g, { group: 'places' })) : []; };
function m4storyWords(C) {
  const M = C && C.m1, W = M4STORY.words; if (!M || !M.m4) return ''; if (M.act && M.act !== 'm4slip') return W.hail;
  if (M.ph === 'drift' && M.inLight) return W.lit; if (m4Six(C)) return W.six; if (M.ph === 'guns' && M.f.quiet) return W.quiet; return W[M.ph] || '';
}
function m4storySpot(C, at) { // a shot of this mission's own
  if (at === 'm4moon') return m4Moon(C); const K = M4STORY, p = { m4docks: K.docks, m4domes: [500, -500], m4mouth: [3200, -250] }[at]; return p ? m3P(C, p) : null;
}
function m4storyDo(C, line) { // the orders lines give
  const M = C.m1; if (!line || !line.do) return; const d = line.do;
  if (d === 'lights') M.f.lights = C.t; else if (d === 'letin') M.f.letin = C.t; else if (d === 'visit') m4Visit(C); else if (d === 'guns') M.f.guns = C.t; else if (d === 'pimhit') M.pimAt = [C.t + 200, C.t + 2100];
}
function m4Visit(C) { // the visitors' ship begins to pass: over Hale, from behind him; it keeps off the cruiser when she is close beside him (it goes over him near its own edge then)
  const M = C.m1, h = m3storyHale(C), c = C.carrier, a = -0.12, half = M4STORY.visit.wide / 2; if (M.visit) return; let o = 0;
  if (c) { const p = -(c.x - h.x) * Math.sin(a) + (c.y - h.y) * Math.cos(a), clear = half + 160; if (Math.abs(p) < clear) o = -Math.sign(p || 1) * Math.min(half - 70, clear - Math.abs(p)); }
  M.visit = { at: C.t, a, x: h.x - Math.sin(a) * o, y: h.y + Math.cos(a) * o };
}
// ---------- the cruiser: from post to post behind him; she WAITS while there is shooting (M3STORY.chase says why) ----------
function m4Post(C) {
  const M = C.m1, K = M4STORY, P = p => Object.assign(m3P(C, p), { r: 0 }), ph = M.ph;
  if (ph === 'drift' || ph === 'lane') { const pts = K[m4Path(C)], s = m3Along(C, pts, m3storyHale(C)) - 800; if (s < 0 && ph === 'lane') return P([K.lane[0][0] - 500, K.lane[0][1] + 60]); const q = m3Line(pts, Math.max(0, s)); return P([q.x, q.y]); }
  if (ph === 'guns' && M.f.quiet) return P(K.post.end);                                                  // (not before: a far trip of hers drags the wing)
  if (ph === 'moon') return P([K.lane[0][0] - 700, K.lane[0][1] + 60]); if (ph === 'docks' || ph === 'berth') return P(K.post.docks);
  return (ph === 'dark' && (M.prog > 0.12 || m3storyAge(C) > 40)) || ph === 'past' || ph === 'slip' ? P(K.post.end) : P(K.post.wait);
}
function m4Carrier(C) {
  const M = C.m1, c = C.carrier, S = C.fq, N = C.nav; if (!c || !(c.hp > 0) || M.act || M.ph === 'choice') return; const last = M.ph === 'past';
  if (!last && ((S && (S.mode === 'with' || S.docked)) || (N && N.on && !/^place:m4/.test(String(N.id))) || (N && N.on && N.click))) return;
  if (!C.cockpit && C.input && (C.input.thrust || C.input.turn || C.input.brake)) M.steerAt = C.t; if (M.steerAt != null && C.t - M.steerAt < 8000) return;   // (he steers her himself)
  const auto = (S && S.home === 'go') || !C.cockpit, g = auto && !last ? m4storyGoal(C) : null, id = g ? g.id : 'place:m4post', p = m4storyAt(C, id); if (!p || (N && N.on && N.id === id)) return; const d = m3D(c, p); if (d < (g ? 330 : 300) + p.r) return;
  const n0 = C.events.length; campNavGo(C, { id, kind: 'place', name: g ? g.name : 'Story', x: p.x, y: p.y, r: p.r }, last || M.ph === 'dark' || M.ph === 'guns' || d > 3200); m4Hush(C, n0);
}
const m4Hush = (C, n0) => { for (let i = C.events.length - 1; i >= n0; i--) if (C.events[i].type === 'nav') C.events.splice(i, 1); };   // (her own flying: no line says it)
// ---------- his hand off the stick: the autopilot takes him along (as Mission 3's). In the drift with the engines off it leaves him alone: that IS the way to fly it ----------
function m4Idle(C) {
  const M = C.m1, S = C.fq, I = C.cockpit && C.cockpit.input; if (!I || M.act || typeof campFleetQDo !== 'function') return; const own = S && (S.home || S.docked || (C.clickord && C.clickord.hale));
  if (own || (typeof CAMPFLEETQKEYS === 'function' && CAMPFLEETQKEYS(I))) { M.keyAt = C.t; return; } if (['choice', 'slip', 'over'].indexOf(M.ph) >= 0) return;
  const g = m4storyGoal(C), h = m3storyHale(C); if (!g || m3D(g, h) < 500 + (g.r || 0)) { M.keyAt = Math.max(M.keyAt, C.t - 6000); return; }
  if (M.ph === 'drift' && Math.hypot(h.vx || 0, h.vy || 0) > 120 && Math.abs(campWrap(Math.atan2(h.vy, h.vx) - Math.atan2(g.y - h.y, g.x - h.x))) < 1) return;
  if (C.t - M.keyAt < M4STORY.idle * 1000) return; M.keyAt = C.t; const n0 = C.events.length, r = campFleetQDo(C, 'go', 'key'); m4Hush(C, n0);
  if (r && r.ok) { M.auto = (M.auto || 0) + 1; m3storySay(C, 'The autopilot has the stick. Touch a key to fly'); } else if (S && C.carrier) { S.mode = 'go'; S.home = 'go'; S.wrote = ''; M.auto = (M.auto || 0) + 1; }
}
// ---------- the searchlights of the drift ----------
function m4Lights(C, dt, hale) {
  const M = C.m1, K = M4STORY.lights, I = C.cockpit && C.cockpit.input, v = Math.hypot(hale.vx || 0, hale.vy || 0); if (C.fq && C.fq.home) { M.inLight = false; return; }   // (the autopilot goes in cold at the cruiser's side)
  let by = -1; for (let i = 0; i < K.n && by < 0; i++) { const L = m4Light(C, i), dx = hale.x - M.T.x - L.x, dy = hale.y - M.T.y - L.y; if (Math.hypot(dx, dy) < K.reach && Math.abs(campWrap(Math.atan2(dy, dx) - L.a)) < K.half) by = i; }
  M.inLight = by >= 0; const hot = !!I && (I.boost || (I.thrust > 0.2 && v > K.hot)); M.see = by >= 0 ? M.see + dt * (hot ? 2.4 : 0.3) : Math.max(M.seen ? -2 : 0, M.see - dt * 0.6);
  if (by >= 0 && M.see > K.grace) { M.see = -1.5; M.seen++; M.litAt = C.t; M.litBy = by; m3storySay(C, M.seen === 1 ? 'The light has you. Get out of it' : 'Warning shots. Get out of the light'); if (M.seen > 1) for (let i = 0; i < 2; i++) m4Shot(C, hale.x + (hale.vx || 0) * 1.4 + (i ? 190 : -190), hale.y + (hale.vy || 0) * 1.4 + (i ? -150 : 150), 1.4 + i * 0.3, [m4Light(C, by).x, m4Light(C, by).y], 6); }
}
// ---------- the guns. A shot is a place and a time: its ring is on the screen from the moment the gun has aimed, and whoever is out of the ring when it lands is not hit ----------
const m4Shots = C => C.m1.shots;
function m4Shot(C, x, y, secs, from, dmg) { const M = C.m1; M.shots.push({ x, y, r: M4STORY.fire.r, from, born: C.t, at: C.t + secs * 1000, dmg: dmg == null ? M4STORY.fire.dmg : dmg, n: ++M.shotN }); }
function m4ShotsStep(C, hale) {
  const M = C.m1, F = M4STORY.fire;
  M.shots.forEach(s => {
    if (s.done || C.t < s.at) return; s.done = C.t; C.events.push({ type: 'tboom', x: s.x, y: s.y, r: 70 });
    if (hale === C.carrier || m3D(s, hale) > s.r + (hale.r || 0)) return; const a = Math.atan2(hale.y - s.y, hale.x - s.x); M.hits++; campHurt(C, hale, s.dmg, undefined, a + Math.PI); hale.vx += Math.cos(a) * F.knock; hale.vy += Math.sin(a) * F.knock;
  });
  M.shots = M.shots.filter(s => !s.done || C.t - s.done < 350);
  if (M.pimAt && M.pimAt.length && C.t >= M.pimAt[0]) { M.pimAt.shift(); const p = m1storyUnit(C, 'Pim'); if (p) { C.events.push({ type: 'tboom', x: p.x + 14, y: p.y - 10, r: 46 }); p.vx += 60; p.vy -= 170; } }   // ("I'm hit. I'm fine. I'm hit again.": seen on his ship as he says it)
}
function m4Fire(C, hale, run) { // the next shots. run: in the run, harder the farther he is; else the slow fire of the choice
  const M = C.m1, F = M4STORY.fire, K = M4STORY.guns; if (hale === C.carrier || C.t < (M.fireAt || 0)) return;
  const list = []; for (let i = 0; i < K.n; i++) if (m4GunOn(C, i)) { const g = m4Gun(i), x = g.x + M.T.x, y = g.y + M.T.y; list.push({ i, g, d: Math.hypot(x - hale.x, y - hale.y), x, y }); }
  list.sort((a, b) => a.d - b.d); if (!list.length || (run && list[0].d > K.reach)) return; const gun = k => { const q = list[k % Math.min(3, list.length)]; return [q.g.x, q.g.y]; };   // (the nearest three take turns)
  const p = Math.min(1, M.prog / K.quietAt), hurt = hale.hp < (hale.maxHp || 1) * F.mercy ? 1.5 : 1, vx = hale.vx || 0, vy = hale.vy || 0, v = Math.hypot(vx, vy), a = v > 40 ? Math.atan2(vy, vx) : hale.rot || 0, at = s => [hale.x + vx * s, hale.y + vy * s];
  M.fireAt = C.t + (run ? F.every[0] + (F.every[1] - F.every[0]) * p : F.choice) * hurt * 1000; const k = run ? (M.volley = (M.volley || 0) + 1) % 4 : 1;
  if (k === 0) { const hole = M.rng() < 0.5 ? 1 : 2, q = at(F.wall); [-1.5, -0.5, 0.5, 1.5].forEach((o, j) => { if (j !== hole) m4Shot(C, q[0] - Math.sin(a) * o * 240, q[1] + Math.cos(a) * o * 240, F.wall, gun(j)); }); return; }   // a wall across his way with one hole in it, beside his nose
  if (k === 2) { [0, 0.28, 0.56].forEach((o, j) => { const q = at(F.lead + o); m4Shot(C, q[0], q[1], F.lead + o, gun(j)); }); return; }   // three along his course
  const q = at(F.lead); m4Shot(C, q[0], q[1], F.lead, gun(0));                                            // one where he will be if he does not turn
}
function m4GunHits(C) { // a gun is not only scenery: the fleet's shots hit it, and one shot out stays out
  const M = C.m1, K = M4STORY.guns; if (!C.bullets.length) return; const hp = M.gunHp || (M.gunHp = {});
  for (let i = 0; i < K.n; i++) { if (!m4GunOn(C, i)) continue; const g = m4Gun(i), x = g.x + M.T.x, y = g.y + M.T.y; C.bullets.forEach(b => { if (b.dead || b.team !== 'earth' || Math.hypot(b.x - x, b.y - y) > K.r) return; b.dead = true; hp[i] = (hp[i] == null ? K.hp : hp[i]) - b.dmg; C.events.push({ type: 'hit', x: b.x, y: b.y, id: 'm4gun' + i, hull: true, side: 'own', a: 0 }); if (hp[i] <= 0 && !(M.off[i] <= C.t)) { M.off[i] = C.t; M.shotOut = (M.shotOut || 0) + 1; C.events.push({ type: 'tboom', x, y, r: 90 }); } }); }
}
function m4Quiet(C, hale) { // somebody down there turns them off, one by one, the nearest first
  const M = C.m1, K = M4STORY.guns; if (M.f.quiet) return; M.f.quiet = C.t; const d = i => { const g = m4Gun(i); return Math.hypot(g.x + M.T.x - hale.x, g.y + M.T.y - hale.y); };
  Array.from({ length: K.n }, (_, i) => i).sort((a, b) => d(a) - d(b)).forEach((i, k) => { if (M.off[i] == null) M.off[i] = C.t + 300 + (Math.min(k, 7) + Math.max(0, k - 7) * 0.4) * K.quietGap; });
}
// ---------- the phases ----------
const m4Said = (C, id, s) => m3storySaid(C, id, s);
function m4storyStep(C, dt) {
  const M = C.m1; if (!M || !M.m4 || C.result) return; const K = M4STORY, ph = M.ph, age = m3storyAge(C), hale = m3storyHale(C), late = age > (K.wait[ph] || 1e9), to = (p, r) => m3D(hale, m3P(C, p)) < r;
  if (C.carrier) C.carrier.deathless = true; const own = m1storyUnit(C, 'Hale'); if (own) own.deathless = true;
  if (!M.begun) { M.begun = true; if (C.cockpit) C.cockpit.settle = false; C.ships.forEach(u => { if (u.team === 'earth' && u.kind === 'fighter') { u.rot = 0; u.vx = K.drift; u.vy = 0; } }); }
  if (typeof m1flowStep === 'function') m1flowStep(C, dt);
  m4ShotsStep(C, hale); if (M.f.guns && !M.act) m4GunHits(C); if (M.act) { m4ActStep(C); return; }
  if (C.fq && (ph === 'choice' || ph === 'guns' || (ph === 'power' && age < 14))) C.fq.mAt = C.t + 1500;   // (the cruiser fires no missile of her own at the station: the choice is his)
  const key = m4Path(C); if (key) M.prog = m3Along(C, K[key], hale) / m4Len(key);
  if (ph !== 'power' || age < 14) { const tight = ph === 'guns' ? 1.5 : 1; m3storyWing(C, 'Noor', 'st' + tight, m3Form(-90 * tight, -150 * tight)); m3storyWing(C, 'Pim', 'tail' + tight, m3Form(-170 * tight, 130 * tight)); }
  C.ceasefire = ['moon', 'lane', 'docks', 'berth'].indexOf(ph) >= 0;                                      // (guests: nobody's guns work here)
  if (ph === 'moon' || ph === 'lane') { const v = Math.hypot(hale.vx || 0, hale.vy || 0); if (v > K.slow && hale !== C.carrier) { const k = Math.max(K.slow / v, 1 - dt * 4); hale.vx *= k; hale.vy *= k; } }
  if (ph === 'drift') {
    m4Lights(C, dt, hale); const I = C.cockpit && C.cockpit.input, v = Math.hypot(hale.vx || 0, hale.vy || 0); if (I && !(I.thrust > 0) && !I.brake && !I.reverse && !(C.fq && C.fq.home) && v > 60 && v < K.drift) { const k = 1 + dt * 0.8; hale.vx *= k; hale.vy *= k; }   // ("Let her carry us in.": the engines off, he is carried)
    if (m4Said(C, 'drift', 0.6) && (M.prog > 0.96 || late)) { M.f.rise = C.t; m4Act(C, 'm4rise', 'moon'); }
  } else if (ph === 'moon') { if (m4Said(C, 'moon', 0.8) && (to(K.lane[0], K.near.end) || late)) m4Act(C, 'm4hail', 'lane'); }
  else if (ph === 'lane') { if (m4Said(C, 'lane', 0.6) && (M.prog > 0.9 || late)) m3storyGo(C, 'docks'); }
  else if (ph === 'docks') { if (m4Said(C, 'docks', 0.8) && (to(K.lane[K.lane.length - 1], K.near.mark) || late)) m4Act(C, 'm4visit', 'berth'); }
  else if (ph === 'berth') { if (age > 2 && (to(K.berth, K.near.mark) || late)) m4Act(C, 'm4father', 'choice'); }
  else if (ph === 'choice') m4Choose(C, hale, late);
  else if (ph === 'power') {
    m4Fire(C, hale, false); const s = C.by[M.station]; if (age > 14) m3storyFight(C, true); if (s && s.hp > 0 && late) campHurt(C, s, 1e6);   // (he has not done it: after 14 s the wing does)
    if (!s || !(s.hp > 0)) { m3storyFight(C, false); M.shots = []; M.darkAt = C.t; m4Act(C, 'm4dark', 'dark'); }
  } else if (ph === 'dark') { m4SixStep(C, hale, age); if (m4Said(C, 'dark', 1) && (M.prog > 0.96 || late)) m3storyGo(C, 'past'); }
  else if (ph === 'guns') {
    m4SixStep(C, hale, age); if (!m4Six(C) || age > 4) m4Fire(C, hale, !m4Six(C)); if (!m4Six(C) && m4Said(C, 'hit', 0.5) && (M.prog > K.guns.quietAt || age > K.wait.guns - 30)) m4Quiet(C, hale);
    if (m4Said(C, 'quiet', 0.8) && (M.prog > 0.96 || late)) m3storyGo(C, 'past');
  } else if (ph === 'past') { const c = C.carrier, v = m3storyVoice(C); if (v && !v.gone && (m3D(v, c) < 260 || late)) m3storyGone(C, v); if (hale.hp < (hale.maxHp || 0) && (typeof campHurtOn !== 'function' || !campHurtOn() || m3D(hale, C.carrier) <= CAMP.mend.range) /* his hull mends only beside the cruiser (src/camphurt.js; Troy, 20 Dec 2026); ?hurtguns=0: anywhere, as before */) hale.hp = Math.min(hale.maxHp, hale.hp + hale.maxHp * 0.08 * dt); if (m4Said(C, 'past', 0.8) && ((m3D(hale, c) < 1100 && m3D(c, m3P(C, K.post.end)) < 900) || late)) m4Act(C, 'm4slip', 'over'); }
  else if (ph === 'over') { if (age > 1.2) { C.ceasefire = false; campEnd(C, 'won', 'story'); } return; }
  if (!M.act) { m4Idle(C); m4Carrier(C); }
}
function m4SixStep(C, hale, age) { // after the ore: she is in a small ship at dock six, and follows him out
  const M = C.m1; if (!m4Six(C)) return; if (m3D(hale, m3P(C, M4STORY.six)) > M4STORY.near.six && age < 50) return; M.f.six = C.t; const v = m3storyVoice(C); if (v) m3storySet(v, m3Form(-250, -30)); m3storySay(C, 'She is out');
}
// THE CHOICE: he flies to one, or sends a ship to one (as Mission 3's: src/m3story.js m3storyChoose, m3storySent)
function m4ChoiceBegin(C) {
  const M = C.m1, p = m3P(C, M4STORY.power), s = m3storySpawn(C, 'tower', p, { cname: 'Power station', r: 75, sfQuiet: true }); if (s) { s.hp = s.maxHp = 150; M.station = s.id; m3storySet(s, { kind: 'fly', x: p.x, y: p.y, v: 1 }); }   // (a tower the story holds: it never fires, but it is REAL from the moment the guns open: it can be picked and shot, and shooting it out is a choice made; only the cruiser's own turrets and missiles leave it alone, so that nobody but him chooses. Troy, 16 Dec 2026, of ships that were only for show: "they dont engage")
  if (M.opening === 'ore') { const q = m3P(C, M4STORY.six), v = m3storySpawn(C, 'miner', q, { deathless: true, m3safe: true, cname: 'Small ship' }); if (v) { M.voice = v.id; m3storySet(v, { kind: 'fly', x: q.x, y: q.y, v: 40 }); } }
  M.f.guns = M.f.guns || C.t; M.f.choice = C.t; M.fireAt = C.t + 2500; M.was = JSON.stringify(C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter').map(u => [u.id, u.order || null])); const ck = C.clickord && C.clickord.hale; M.wasHale = ck ? ck.at : null; if (C.nav && /^place:m4/.test(String(C.nav.id))) C.nav = null;
  if (C.fq && C.fq.home) { C.fq.home = ''; C.fq.wrote = ''; } m4Hands(C);
}
function m4Hands(C) { const I = C.cockpit && C.cockpit.input; if (I) Object.assign(I, { turn: 0, thrust: 0, brake: false, boost: false }); }   // (what the autopilot left in the stick goes with it)
function m4Sent(C) { // an order given since the choice began that sends a ship of his to one of the two: 'power', 'guns' or ''
  const M = C.m1, a = m4storyAt(C, 'place:m4power'), b = m4storyAt(C, 'place:m4run'), was = new Map(JSON.parse(M.was || '[]').map(x => [x[0], JSON.stringify(x[1])]));
  const which = (x, y, id) => { if (id && id === M.station) return 'power'; if (!Number.isFinite(x) || !Number.isFinite(y)) return ''; const p = Math.hypot(a.x - x, a.y - y), q = Math.hypot(b.x - x, b.y - y); return Math.min(p, q) > 900 ? '' : p < q ? 'power' : 'guns'; };
  const N = C.nav; if (N && N.on) { if (N.id === 'place:m4power') return 'power'; if (N.id === 'place:m4run') return 'guns'; if (N.click) { const r = which(N.x, N.y, N.ref); if (r) return r; } }
  const H = C.clickord && C.clickord.hale; if (H && H.at !== M.wasHale) { const r = which(H.to && H.to.x, H.to && H.to.y, H.target); if (r) return r; }
  for (const u of C.ships) { if (u.team !== 'earth' || u.kind !== 'fighter' || !u.order || was.get(u.id) === JSON.stringify(u.order)) continue; const q = u.order.tg || u.order.at || u.order, r = which(q.x, q.y, u.order.target || q.id || q.ref); if (r) return r; }
  return '';
}
function m4Choose(C, hale, late) {
  const M = C.m1, n = M4STORY.near.choose; if (!M.f.choice) m4ChoiceBegin(C); const s = C.by[M.station], shot = !s || !(s.hp > 0); m4Fire(C, hale, false); if (!shot) { const said = m4Said(C, 'choice', 0.2); s.deathless = !said; if (!said) return; }   // (it takes the hits, and goes out once they have said what it costs)
  const by = m3D(hale, m4storyAt(C, 'place:m4power')) < n ? 'power' : m3D(hale, m4storyAt(C, 'place:m4run')) < n ? 'guns' : ''; if (M.by !== by) { M.byAt = M.by === undefined ? C.t + 5000 : C.t; M.by = by; }
  let w = shot ? 'power' : by && C.t >= M.byAt ? by : m4Sent(C); if (!w && late) w = 'guns'; if (!w) return;                // (nobody chose: they run. The lights of forty thousand people are not put out by waiting)
  M.choice = w; C.m1choice = w; if (s) { if (w === 'guns') m3storyGone(C, s); else s.sfQuiet = false; } m3storyGo(C, w);
}
// ---------- the cinematics (as Mission 3's: src/m3story.js m3storyAct to ActEnd) ----------
function m4Act(C, id, next) {
  const M = C.m1; if (M.act) return; M.next = next; if (C.fq && C.fq.home) { M.homeWas = C.fq.home; C.fq.home = ''; C.fq.wrote = ''; } else M.homeWas = '';
  if (id === 'm4slip') { C.nav = null; if (C.carrier) C.carrier.park = true; M.slipOpts = { anchor: C => C.carrier, dest: C => m3P(C, M4STORY.slip), stop: 0, stay: true, party: C => [C.carrier].concat(C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked)) }; ['Noor', 'Pim'].forEach(w => { const u = m1storyUnit(C, w); if (u && u !== C.carrier) m3storyFree(u); }); m3storyGo(C, 'slip'); }
  M.hail = 'scene'; m1actBegin(C, id); C.ceasefire = true; M.count = null;
  const h = m1storyUnit(C, 'Hale'), go = id === 'm4rise' ? 1500 : 0; if (h && id !== 'm4slip' && !h.docked) { h.m3park = true; m3storySet(h, { kind: 'fly', x: h.x + go, y: h.y + go * 0.06, v: 260 }); }   // (nobody is at his stick: he stays where he is; while the moon comes round he drifts on)
}
function m4ActStep(C) {
  const M = C.m1, d = C.m1scene, now = d && d.now;
  if (now && now !== M.nowSeen) { M.nowSeen = now; if (now.shot) { M.shot = now.shot; M.shotAt = C.t; } if (now.count != null) M.count = now.count ? { v: M.count ? M.count.v : 10, to: now.count, at: C.t + (M.count ? 0 : 1300) } : null; if (now.do === 'spool' || now.do === 'slip') m1actDo(C, now); else m4storyDo(C, now); }
  const q = M.count; if (q && q.v > q.to && C.t - q.at > (q.v - q.to > 1 ? 450 : 900)) { q.v--; q.at = C.t; }   // (it never runs ahead of the words: three is reached when Noor speaks, whatever the recordings' lengths)
  const v = typeof m1storyShotView === 'function' ? m1storyShotView(C) : null; if (v) C.m1cam = v;
  const S = M.slip; if (M.act === 'm4slip' && S && S.phase === 'done' && d && !d.done) d.done = true;
  if (!d || d.done) { if (M.act === 'm4slip' && !(S && S.phase === 'done')) m1actSlipSnap(C); m4ActEnd(C); }
}
function m4ActEnd(C) { // the bars lift and the stick comes back; what a skipped line would have done is done
  const M = C.m1, id = M.act; M.act = ''; M.hail = 'off'; M.count = null; C.m1cam = null; C.m1cine = { on: false }; C.ceasefire = false; C.m1fx = null;
  if (id === 'm4rise') M.f.rise = Math.min(M.f.rise, C.t - M4STORY.moon.secs * 1000); if (id === 'm4hail') { M.f.lights = M.f.lights || C.t; M.f.letin = M.f.letin || C.t; } if (id === 'm4father') M.f.guns = M.f.guns || C.t; if (id === 'm4dark') { if (M.flow) M.flow.endAt.dark = m1flowClock(C); M.darkAt = Math.min(M.darkAt, C.t - 60000); }   // (skipped or not: every light is out)
  C.ships.forEach(u => { if (u.m3park) { u.m3park = null; m3storyFree(u); } });
  if (M.dock && M.stick) slipdockFree(C, M.stick);
  if (M.stick && !C.cockpit && !(typeof slipdockStayed === 'function' && slipdockStayed(C)) && C.by[M.stick] && C.by[M.stick].hp > 0 && typeof campCockpitTake === 'function') campCockpitTake(C, M.stick, true);
  if (M.kept) slipdockPulses(C); m4Hands(C); if (id !== 'm4slip') { M.keyAt = C.t - 6000; if (M.homeWas && C.fq) { C.fq.home = M.homeWas; C.fq.wrote = ''; } } else M.prog = 1;
  m3storyGo(C, M.next);
}
// ---------- the walk: the talk before, the talk after, and the end card; the way in and the win, which save nothing ----------
function m4storyWalk(ev, steps, ctx) { // walkNew asks (through corridorSteps), before Mission 3's: the walk's steps, or null: not ours
  if (!m4storyOn() || m4storyIn() || typeof CORRIDOR !== 'object' || !ctx) return null; const id = CORRIDOR.step;   // (joined on: the walk is the story's, src/storyjoin.js)
  if (ev === 'won' && ctx.camp && ctx.camp.L && ctx.camp.L.m4) { ctx.m4talks = ['after']; m4storyEndScene(); return (steps.indexOf('landing') >= 0 ? ['landing'] : []).concat([id, 'm4end']); }
  if (ev === 'start' && ctx.m4try) { ctx.m4talks = [m4storyOpening()]; return [id, 'launch']; }
  return null;
}
function m4storyTalk(w) { const q = w && w.ctx && w.ctx.m4talks; return q && q.length ? M4STORY.talks[q.shift()] || null : undefined; }   // the scene a corridor step plays, or undefined: not ours
function m4storyEndScene() {
  if (typeof walkRegister !== 'function' || WALKIN.scenes.m4end) return; const out = (w, h) => { if (w.m4out) return; w.m4out = true; if (h && typeof h.handOff === 'function') h.handOff('Title', {}); else w.done = true; };
  walkRegister({ id: 'm4end', enter(w, h) { if (h && typeof h.title === 'function') h.title('THE HIDDEN MOON', 'The end of the try-out. Nothing was saved.  Enter: the title.  Reload the page: fly it again.'); }, update() {}, skip(w, h) { out(w, h); return 'stay'; }, done() { return false; }, leave(w, h) { out(w, h); } });
}
function m4storyStart(scene) { // the title asks, once a page: true when the try-out has taken the screen
  if (!m4storyTry() || typeof CAMP_ADDR !== 'object' || CAMP_ADDR.used || !scene || !scene.scene) return false; CAMP_ADDR.used = true; campMissions(M4STORY.level); scene.leaving = true;
  const P = typeof campProgressLoad === 'function' ? campProgressLoad() : null; scene.scene.start('WalkIn', { event: 'start', ctx: { level: M4STORY.level, mission: M4STORY.at, techs: P && Array.isArray(P.techs) ? P.techs.slice() : [], m4try: true } }); return true;
}
function m4storyWon(scene) { // won: nothing is written to the save, whatever turned the switch on; the walk after begins. false: not this mission
  const C = scene && scene.camp; if (!C || !C.L || !C.L.m4 || m4storyIn() || typeof walkGo !== 'function') return false;   // (joined on: it is saved as any win is)
  walkGo(scene, 'won', { level: M4STORY.level, mission: M4STORY.at, techs: (scene.P && scene.P.techs) || [], camp: C, P: scene.P, replay: false }); return true;
}
