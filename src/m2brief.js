// ---------- THE BRIEFING of Mission 2's new story, The Envoy: a talk in the ready room (card space-game-12-briefing-in-walkin; Troy, 12 Dec 2026: "write a 1.2 briefing for the walk-in", he records the lines). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// With the new story on, mission 1.2 is The Envoy (src/m2story.js) and it had no briefing in the walk: Enter in the ready room opened the door, the screen was black for a third of a second and the launch came. This file gives it one, in the
// shape of Mission 1's (src/m1brief.js): the walk-in's moving map (src/walkinbrief.js, src/walkinbriefdraw.js) with the lines of a talk for its beats, each said by one of the crew. The map shows where they are (Ceres) and the miners' east
// claim, and nothing of what is to come: the raid, the ambush and the runner are the mission's to tell. The road to the President's rendezvous is not drawn (the place is hidden, and nobody in the room knows she will need them).
// THE LINES ARE A DRAFT FOR TROY: he records them (or rewrites them first). A line with no recording is only text; a recording is found as Mission 1's are (the untracked folder m1voices/, its index keyed 'Speaker|line'), and played plain: they are in the room.
// The words are here and not in the content files, as all of the story's are (the story is private). Enter goes to the next line, Esc skips the briefing, as ever.
// SWITCH  CAMP.flags.m2brief (on), ?m2brief=0: mission 1.2 has no briefing, as before. It only matters while the Envoy stands where 1.2 stood (m2storyOn()).
//   m2briefOn()               the address, then the table's switch, and the story's
//   m2briefPlan(level, i)     the plan of the walk-in's briefing for the Envoy, or null (any other mission, or the switch off)
const M2BRIEF = {
  addr: 'm2brief',
  views: [   // what the map shows, in the place language of src/data_briefwalk.js: where they are, then Ceres and the claim together
    { view: { on: { place: 'ceres' }, span: 5200 }, show: [{ kind: 'start', at: { place: 'ceres' }, label: 'walkin.brief.lbl.start' }] },
    { view: { fit: [{ place: 'ceres' }, { road: 1 }], margin: 1100 }, show: [{ kind: 'goal', at: { road: 1 }, r: 420, label: 'scr.bf.1.2.m1' }] }   // (the launch mark of the first line stays on the map, dim: the drawing keeps every earlier beat's marks)
  ],
  lines: [
    { who: 'Arjun', text: 'We are docked at Ceres. The President stays aboard her ship until her friends are ready for her.', tpl: 0 },
    { who: 'Arjun', text: 'Until she moves, we have a job. The miners want a guard on their east claim.', tpl: 1 },
    { who: 'Pim', text: 'Do we salute you now, Admiral?', tpl: 1 },
    { who: 'Hale', text: 'No. You fly where I tell you, same as before.', tpl: 1 },
    { who: 'Noor', text: 'Who raids a mining claim this close to Ceres?', tpl: 1 },
    { who: 'Arjun', text: 'Nobody should. That is why they asked.', tpl: 1 },
    { who: 'Arjun', text: 'Her two bodyguards stay with her. When she goes, she goes quietly.', tpl: 0 },
    { who: 'Hale', text: 'Keep it simple. Watch the claim, and keep an eye on her ship.', tpl: 1 }
  ]
};
function m2briefOn() { // the address (?m2brief=0 or =1), then the table's switch; only while the Envoy is the mission
  if (typeof m2storyOn !== 'function' || !m2storyOn()) return false;
  try { const m = typeof location !== 'undefined' && location && /[?&]m2brief=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) {}
  return typeof campFlag === 'function' && !!campFlag(M2BRIEF.addr);
}
function m2briefPlan(level, i) {
  if (level !== 1 || i !== 1 || !m2briefOn() || typeof campMissionRow !== 'function') return null;
  const L = campMissionRow(level, i), pl = typeof campPlaces === 'function' ? campPlaces(level) : null, c = pl && pl.ceres; if (!L || !L.m2 || !c || typeof M2STORY !== 'object') return null;
  const b = { x: c.x + M2STORY.claim[0], y: c.y + M2STORY.claim[1] }, len = Math.hypot(b.x - c.x, b.y - c.y) || 1;
  const road = { cv: null, from: c, to: b, a: { x: c.x, y: c.y }, b, len, ux: (b.x - c.x) / len, uy: (b.y - c.y) / len }; // from Ceres to the claim: the map's own line (never drawn: no beat shows a route)
  const ctx = { L, pl, road }, K = WALKINBRIEF, color = typeof M1SCENE === 'object' ? M1SCENE.color : {};
  const tpls = M2BRIEF.views.map(v => { const view = campWalkBounds(v.view, ctx, road.a), marks = v.show.map(m => { const p = campWalkWhere(m.at, ctx); return p ? { kind: m.kind, x: p.x, y: p.y, r: +m.r || 300, label: m.label || '' } : null; }); return marks.every(Boolean) ? { view, fit: campMapFit(view, K.frame, K.pad), marks } : null; });
  if (!tpls.every(Boolean)) return null; // a mark that is nowhere: no briefing (never a guess)
  const LINES0 = typeof storyfixBriefLines === 'function' ? storyfixBriefLines(M2BRIEF.lines) : M2BRIEF.lines, LINES = typeof m12leanBrief === 'function' ? m12leanBrief(LINES0) : LINES0;   // (THE STORY FIXES, src/storyfix.js: the talk with the fixes' lines; off, the talk as it was)
  const beats = LINES.map((l, k) => {
    const t = tpls[Math.min(l.tpl, tpls.length - 1)];
    const bt = { n: k, key: 'm2.brief.' + k, text: l.text, who: l.who, note: l.note || '', color: color[l.who] || '#e9b872', view: t.view, fit: t.fit, marks: t.marks.map(m => Object.assign({}, m)), hold: 0 };
    bt.hold = K.move + K.lead + bt.text.length / K.type + Math.max(K.dwell.min, K.dwell.perChar * bt.text.length) + 0.6;
    if (k > 0 && LINES[k - 1].tpl === l.tpl && typeof M1BRIEF === 'object') bt.lead = M1BRIEF.quick; // (the camera is already where this line wants it: its words begin at once, as in Mission 1's talk)
    return bt;
  });
  if (typeof m1scenePrep === 'function') m1scenePrep(LINES); // (a recording, once Troy has made one, is fetched and decoded while the first lines are typed)
  return { level, i, road, vars: {}, places: pl, beats, secs: beats.reduce((a, x) => a + x.hold, 0), m1: true, m2: true }; // m1: the talk's voices are played by Mission 1's player (m1briefBeat: plain, the line before stopped)
}
