// ---------- THE BRIEFING of Mission 1's new story: a talk in the ready room, with the voices (cards space-game-night-8dec, 7-GEN; Troy, 8 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// The walk-in's briefing (src/walkinbrief.js, src/walkinbriefdraw.js) is a moving tactical map with one commander's words typed under it, one beat at a time. For Mission 1.1, with the new story on, its beats are the script's briefing as it is said: four people (Arjun,
// Pim, Noor, Hale), twelve lines, each with its recording, and the map stays on the road and where they launch from: nothing of the trouble ahead is drawn (the pirates, the miner, the leader are not told: the cover story is two escorts "until we are safely on our way").
// The recordings are Troy's (the untracked folder m1voices/, src/m1scene.js decodes them); plain, not through the radio: they are in the room. A beat with no recording is only text. Enter goes to the next line (and stops the voice), Esc skips the briefing, as ever.
//   m1briefPlan(plan, level, i)   the plan of the walk-in's briefing with the script's lines for its beats, or null (the walk-in's own beats stand)       m1briefBeat(s, w, beat)   a beat has begun: its voice is begun, the one before it stopped       m1briefStop(s)   the voice is stopped
const M1BRIEF = {
  late: 4,                               // s: a line waits this long for a recording that is still on its way
  quick: 0.12,   // s: when the words of a line begin after Enter where the camera does not move (the map's own lead is about a second: the name stood over a blank line that long). The picture only: how long a line is held is not changed
  lines: [
    { who: 'Arjun', text: 'Today is simple. One freighter, the Meridian, Lunar Base to Ceres.', tpl: 0 },
    { who: 'Arjun', text: 'Pirates were reported near the route, so two escorts ride with us until we are safely on our way.', tpl: 1 },
    { who: 'Pim', text: 'Two escorts? For ore?', tpl: 0 },
    { who: 'Noor', text: 'For pirates. Which nobody has seen out here in four years.', tpl: 0 },
    { who: 'Hale', text: 'Then it is an easy day. I like easy days.', tpl: 0 },
    { who: 'Pim', text: 'You say that like you have had hard ones.', tpl: 0 },
    { who: 'Hale', text: 'Shut up and suit up, Pim.', tpl: 0 },
    { who: 'Hale', text: 'Noor, I hope you were not out too late last night. We will need you awake for this run.', tpl: 0 },
    { who: 'Noor', text: 'I am awake. Mostly.', tpl: 0 },
    { who: 'Arjun', text: 'Those are not hire ships, Hal. You smell it too.', tpl: 0, note: 'private channel' },   // (the others have left)
    { who: 'Hale', text: 'I smell retirement. Yours and mine. Do not spoil it.', tpl: 0, note: 'private channel' }
  ]
};
const m1briefOn = () => typeof m1storyOn === 'function' && m1storyOn();
function m1briefPlan(plan, level, i) {
  if (!m1briefOn() || level !== 1 || i !== 0 || !plan || !plan.beats || plan.beats.length < 2) return null;
  const K = WALKINBRIEF, color = typeof M1SCENE === 'object' ? M1SCENE.color : {};
  const all = typeof m11leanBrief === 'function' ? m11leanBrief(M1BRIEF.lines) : M1BRIEF.lines;   // (the lean 1.1, src/m11lean.js: one bodyguard, so three lines have new words)
  const lines = typeof briefRoomLines === 'function' ? briefRoomLines(all, level, i) : all; // (with the room after the briefing on, the last lines, the two on the private channel, are said in the ROOM, not over the map: src/briefroom.js. Their words, keys and recordings are these)
  const beats = lines.map((l, k) => {
    const t = plan.beats[Math.min(l.tpl, plan.beats.length - 1)];
    const b = { n: k, key: 'm1.brief.' + k, text: l.text, who: l.who, note: l.note || '', color: color[l.who] || '#e9b872', view: t.view, fit: t.fit, marks: t.marks.map(m => Object.assign({}, m)), hold: 0 };
    b.hold = K.move + K.lead + b.text.length / K.type + Math.max(K.dwell.min, K.dwell.perChar * b.text.length) + 0.6;
    if (k > 0 && M1BRIEF.lines[k - 1].tpl === l.tpl) b.lead = M1BRIEF.quick; // (the camera is already where this line wants it: its words begin with the voice, not a second after the name. The first line and a line the camera moves for keep the map's own lead; night card space-game-night-polish-12dec)
    return b;
  });
  if (typeof m1scenePrep === 'function') m1scenePrep(M1BRIEF.lines); // (the recordings are fetched and decoded while the first lines are typed)
  return Object.assign({}, plan, { beats, secs: beats.reduce((a, b) => a + b.hold, 0), m1: true });
}
if (typeof document !== 'undefined' && typeof setTimeout === 'function') setTimeout(() => { if (typeof m1sceneIndex === 'function' && m1briefOn()) { m1sceneIndex(); m1briefEarly(); } }, 0); // (the index of the recordings is asked for as the page loads, so it is there when the briefing opens, seconds later)
function m1briefEarly() { // the recordings of the talk are fetched and decoded as soon as the page has sound and the index (the title, the film, the ready room), so the FIRST line has its voice (Troy, 16 Dec 2026: "arjun not talking": the first two lines are his, and were asked for only as they began)
  const on = typeof window !== 'undefined' && window.M1AUDIO && typeof AC !== 'undefined' && AC && AC.state === 'running'; if (on && typeof m1scenePrep === 'function') { m1scenePrep(M1BRIEF.lines); return; }
  if (typeof M1SCENE === 'object' && M1SCENE.bad.index) return; const h = setTimeout(m1briefEarly, 500); if (h && h.unref) h.unref();
}
function m1briefStop(s) { const w = s && s.wbm; if (w) w.m1want = null; if (w && w.m1voice) { try { w.m1voice.stop(); } catch (e) { /* gone */ } w.m1voice = null; } }
function m1briefBeat(s, w, beat) { // a beat has begun: its voice (plain, no radio: they are in the room), the one before stopped
  m1briefStop(s); if (!w || !beat || !w.plan || !w.plan.m1) return;
  if (typeof m1scenePrep === 'function') m1scenePrep(M1BRIEF.lines.concat(beat)); // (this line too: Mission 2's briefing is played here. Asked again at every beat: the index may have come after the plan was made; each recording is fetched and decoded once)
  const A = typeof window !== 'undefined' ? window.M1AUDIO : null, file = A ? A[beat.who + '|' + beat.text] : null, b = file && typeof M1SCENE === 'object' ? M1SCENE.bufs[file] : null;
  const sound = typeof AC !== 'undefined' && AC && AC.state === 'running' && typeof radiofxPlay === 'function';
  if (!b && sound && !M1SCENE.bad.index && (!A || (file && !M1SCENE.bad[file]))) { // on its way: the voice begins when it is there, if this line is still the one on show; the line is held as much longer
    const want = w.m1want = { t: Date.now() }, look = () => { if (w.m1want !== want || w.over) return; const late = (Date.now() - want.t) / 1000, I = window.M1AUDIO, f = I && I[beat.who + '|' + beat.text]; if ((I && !f) || late > M1BRIEF.late) { w.m1want = null; return; } m1scenePrep([beat]); if (f && M1SCENE.bufs[f]) { if (beat.hold) beat.hold += late; m1briefBeat(s, w, beat); return; } setTimeout(look, 50); }; setTimeout(look, 50); return;
  }
  if (!b || !sound) return; // (no recording, or no sound yet: this line is only read)
  try { const fx = radiofxPlay(AC, (typeof AUD === 'object' && AUD.master) || AC.destination, b, String(beat.who).toLowerCase(), 0); w.m1voice = { stop: () => fx.stop() }; } catch (e) { w.m1voice = null; }
}
