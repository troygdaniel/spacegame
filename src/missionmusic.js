// ---------- MUSIC IN A MISSION (card run-mission-music; Troy, 16 Dec 2026: "now, what about music during a mission?", then, having heard four: "2. Machina for flying , for fighting 4. Juggernaut") ----------
// The battles of the Campaign had no music at all (src/music.js plays in the old game's space only). Now two recorded pieces: one under the flying, and one that comes up when a fight starts and goes a while after it ends.
// THE CREDIT IS THE PRICE: 'Machina', 'Juggernaut', 'The Fury', 'Decoherence', 'The Old Ones', 'Starfire' and 'Eyes In The Void' by Scott Buckley, CC BY 4.0, www.scottbuckley.com.au: named in the game under the intro film's first picture (intro.music.credit), in music/README.md and in THIRD-PARTY.md. Keep all three.
//   fly    Machina's first 3:15, before its drums: it plays on from where it was, from battle to battle, so it is not the same first minute every time
//   fight  Juggernaut from the bar where the strings dig in, to its end. A fight that starts within MMUSIC.again s of the last one goes on where that one was; else it starts on its first bar
// A FIGHT is: a hostile fighter he could see within MMUSIC.near px of one of his own ships that flies (a fighter or the cruiser), for MMUSIC.start s; it is over MMUSIC.stay s after the last such moment, so a pass that goes wide does not stop it.
// Both step back for a voice (the story, the computer, an exchange), a little for the quick calls, and to a murmur for the pause. Honoured: Settings, Sound, the Music row (the switch and the volume), the game's volume and the mute.
// It only READS the battle, twice a second or so, on the page's own clock: a fight is the same with it on and off.
// The switch: CAMP.flags.missionmusic: false in the table, ON where Troy plays (campLanePage), the N panel's row; ?missionmusic=0 or 1 in the address. A file that does not load: silence, as before.
//   missionMusicOn()            the switch          missionMusicFight(C)   PURE: is a hostile that near now          missionMusicSense(M, C, now)  the fight, with its start and its stay
//   missionMusicLevel(id, o)    PURE: how loud a track should be; o: { fight, duck }          missionMusicFrame(scene)  once a frame          missionMusicStop()  the battle is left
const MMUSIC = {
  addr: 'missionmusic',
  tracks: {
    fly: { file: 'music/machina-flying.mp3', level: 0.23, up: 1.6, down: 1.1 },      // (Troy, 16 Dec, on 0.5 and 0.62: "a bit too loud"; on 0.34 and 0.4: "sounds great.. a little too loud") up, down: s (time constants) to come up and to go when the other takes over
    fight: { file: 'music/juggernaut-fight.mp3', level: 0.27, up: 0.35, down: 2.2 },
    fury: { file: 'music/the-fury-fight.mp3', level: 0.28, up: 0.35, down: 2.2 },     // the second fight piece: see fights
    // the four pieces with a place of their own in the story (below): Decoherence, The Old Ones, Starfire, Eyes In The Void
    sad: { file: 'music/decoherence-sad.mp3', level: 0.27, up: 2.5, down: 1.5, story: true },
    gate: { file: 'music/the-old-ones-gate.mp3', level: 0.3, up: 1.6, down: 1.1, story: true },
    hope: { file: 'music/starfire-hope.mp3', level: 0.24, up: 1.2, down: 1.1, story: true },
    stakes: { file: 'music/eyes-in-the-void-stakes.mp3', level: 0.25, up: 0.8, down: 2.2, story: true }
  },
  fights: ['fight', 'fury'], from3: 2, is: 'fight', turn: 0,                          // the fight pieces, which take turns from the third mission of the campaign on (Troy, 16 Dec 2026: The Fury "as an option to mix things up"; missions 1 and 2 may repeat)
  // WHERE THE STORY HAS ITS OWN MUSIC (Troy, 16 Dec 2026): Decoherence "maybe for a sad mission", The Old Ones "when we first discover the stargate", Starfire "when we are looking foreward with some measure of positive energy, joy or hope",
  // Eyes In The Void "when its an anticpatory fight/battle.. where the stake are high .. maybe the final battle". level and mission (from 0; none: every mission of it), cue: only from that moment of the battle; fly, fight: the piece in place of the usual one
  story: [
    { level: 1, mission: 0, cue: 'blakedead', fly: 'sad', fight: 'sad' },             // 1.1 from Blake's death on
    { level: 2, mission: 0, fly: 'hope' },                                            // 2.1: the first flight at another star
    { level: 2, mission: 2, fly: 'gate' },                                            // 2.3: the relic's ring, until it answers
    { level: 3, mission: 2, fly: 'stakes', fight: 'stakes' },                         // 3.3: the last battle, from its first second
    { level: 'home', fly: 'stakes', fight: 'stakes' }                                 // Home: the mothership
  ],
  near: 1000, start: 0.5, stay: 8, again: 25,
  duck: { pause: 0.3, voice: 0.42, call: 0.75 }, dive: 0.15, rise: 0.8,               // what is left under each; s to go under, and to come back
  first: 0.12, note: 'camp.ui.clicksound',                                            // s to come up the very first time; the words of the note
  look: 150,                                                                         // ms between two looks
  bad: {}, on: {}, fight: false, seen: -1e9, from: null, over: -1e9, lookAt: -1e9, scene: null, duckAt: 1, timer: null
};
if (typeof campLanePage === 'function' && campLanePage()) CAMP.flags.missionmusic = true; // ON on the page Troy plays
function missionMusicOn() {
  try { const m = typeof location !== 'undefined' && location && /[?&]missionmusic=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = addrSwitch(m[1]); if (v !== null) return v; } } catch (e) { /* no address */ }
  return CAMP.flags.missionmusic === true;
}
function missionMusicFight(C) {
  if (!C || C.result || !C.ships) return false; const N = MMUSIC.near, mine = C.ships.filter(u => u && u.team === 'earth' && u.hp > 0 && !u.docked && u.kind === 'fighter'); if (C.carrier && C.carrier.hp > 0) mine.push(C.carrier);
  return C.ships.some(s => campFrFoe(C, s) && mine.some(u => Math.hypot(u.x - s.x, u.y - s.y) < N));
}
function missionMusicSense(M, C, now) { // now: s
  if (!C || C.result) { if (M.fight) M.over = now; M.fight = false; M.from = null; return false; }
  if (missionMusicFight(C)) { if (M.from === null) M.from = now; M.seen = now; if (!M.fight && now - M.from >= M.start) M.fight = true; }
  else { M.from = null; if (M.fight && now - M.seen > M.stay) { M.fight = false; M.over = now; } }
  return M.fight;
}
const missionMusicStory = C => (C ? MMUSIC.story.find(r => String(r.level) === String(C.level) && (r.mission === undefined || r.mission === C.mission) && (!r.cue || (C.cues && C.cues[r.cue] != null))) : null) || {}; // the story's own music now: { fly, fight }, or {}
// which fight piece: the one of the last fight when this one follows it closely, else the next in turn; before the third mission always the first
function missionMusicPick(M, C, now) {
  const late = !!C && ((C.level | 0) > 1 || (C.mission | 0) >= M.from3); if (!late) return (M.is = M.fights[0]);
  if (now - M.over > M.again) M.is = M.fights[M.turn++ % M.fights.length]; return M.is;
}
const missionMusicLevel = (id, o) => ((o.fight ? o.is || 'fight' : o.fly || 'fly') === id ? MMUSIC.tracks[id].level * (o.duck === undefined ? 1 : o.duck) : 0);
function missionMusicDuck(s) {
  const D = MMUSIC.duck; if ((typeof AUD === 'object' && AUD.ducked) || (s && s.mode === 'pause')) return D.pause;
  if ((typeof voiceSpeaking === 'function' && voiceSpeaking()) || (s && s.m1s)) return D.voice;
  return typeof CAMPFRV === 'object' && CAMPFRV.now ? D.call : 1;
}
function missionMusicMake(id) {
  const M = MMUSIC, el = new Audio(M.tracks[id].file), g = AC.createGain(); el.preload = 'auto'; el.loop = true; g.gain.value = 0.0001; AC.createMediaElementSource(el).connect(g); g.connect(AUD.master);
  el.onerror = () => { M.bad[id] = true; }; return (M.on[id] = { el, g, to: 0, off: 0 });
}
function missionMusicSet(id, to, tc) { // bring a track to a level; a track at nothing is stopped once it has faded
  const M = MMUSIC; let m = M.on[id]; if (M.bad[id]) return; if (!m) m = missionMusicMake(id); if (Math.abs(to - m.to) < 1e-4) return; const now = AC.currentTime;
  if (to > 0 && m.to === 0) { clearTimeout(m.off); m.off = 0; if (id !== 'fly' && M.clock() - M.over > M.again && m.el.currentTime > 0) { try { m.el.currentTime = 0; } catch (e) { /* not loaded yet */ } } const p = m.el.paused ? m.el.play() : null; if (p && p.catch) p.catch(() => { m.to = 0; }); }   // (the browser refused: the next look asks again)
  m.g.gain.cancelScheduledValues(now); m.g.gain.setTargetAtTime(Math.max(0.0001, to), now, tc); m.to = to;
  if (to === 0) { clearTimeout(m.off); m.off = setTimeout(() => { try { m.el.pause(); } catch (e) { /* gone */ } }, tc * 5000); }
}
MMUSIC.clock = () => performance.now() / 1000;
function missionMusicTick() { // the levels now; also while the battle stands still under a page of its own (the timer)
  const M = MMUSIC, s = M.scene; if (!s || typeof Audio !== 'function') return false;
  if (!missionMusicOn() || !musicUsable() || (typeof document === 'object' && document.hidden)) { missionMusicNote(false); Object.keys(M.on).forEach(id => missionMusicSet(id, 0, 0.3)); return false; }
  missionMusicNote(!AUD.gesture); if (!AUD.gesture || !audioReady() || AC.state !== 'running') return false;
  const was = M.fight, fight = missionMusicSense(M, s.camp, M.clock()), duck = missionMusicDuck(s), moved = duck !== M.duckAt; if (fight && !was) missionMusicPick(M, s.camp, M.clock()); const tcD = duck < M.duckAt ? M.dive : M.rise; M.duckAt = duck;
  const own = missionMusicStory(s.camp), soon = MMUSIC.story.filter(r => s.camp && String(r.level) === String(s.camp.level) && (r.mission === undefined || r.mission === s.camp.mission));   // (soon: this battle's own pieces, loaded at its start)
  Object.keys(M.tracks).forEach(id => { if (M.tracks[id].story && !M.on[id] && !soon.some(r => r.fly === id || r.fight === id)) return; const K = M.tracks[id], to = missionMusicLevel(id, { fight, duck, is: own.fight || M.is, fly: own.fly }) * MUSIC.vol, m = M.on[id], flip = !m || was !== fight || (to > 0) !== (m.to > 0); missionMusicSet(id, to, flip ? (to > 0 ? (M.begun ? K.up : M.first) : K.down) : moved ? tcD : 0.3); }); M.begun = true;
  return true;
}
// A browser lets no page sound before the first click or key (Troy, 16 Dec 2026: "why do i need to lick first?"). A battle that starts by itself (the dogfight to watch) says so, small, until it has one
function missionMusicNote(on) {
  const M = MMUSIC; if (typeof document !== 'object' || !document.createElement || !document.body || !document.body.appendChild) return; if (!on) { if (M.tag) { M.tag.remove(); M.tag = null; } return; } if (M.tag) return;
  const e = M.tag = document.createElement('div'); e.textContent = uiText(M.note); e.style.cssText = 'position:fixed;left:50%;top:16%;transform:translateX(-50%);padding:8px 18px;border-radius:18px;background:rgba(8,16,26,.82);border:1px solid #3d6a86;color:#cfeaff;font:600 16px system-ui,sans-serif;pointer-events:none;z-index:20'; document.body.appendChild(e);
}
function missionMusicFrame(scene) { // src/campaignscene.js, once a frame
  const M = MMUSIC; if (typeof Audio !== 'function') return false;
  if (M.scene !== scene) { M.scene = scene; M.fight = false; M.from = null; M.seen = -1e9; scene.events.once('shutdown', () => { if (M.scene === scene) missionMusicStop(); }); if (!M.timer) M.timer = setInterval(missionMusicTick, M.look); }
  return true;
}
function missionMusicStop() { const M = MMUSIC; clearInterval(M.timer); M.timer = null; M.scene = null; missionMusicNote(false); if (M.fight) M.over = M.clock(); M.fight = false; M.from = null; Object.keys(M.on).forEach(id => { if (AC) missionMusicSet(id, 0, 0.5); }); }
if (typeof window !== 'undefined') window.MMUSIC = MMUSIC;
