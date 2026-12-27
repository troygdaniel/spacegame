// ---------- Walk-in: the briefing as a moving tactical map, the pure half (card space-game-walkin-briefing-map; Troy, 1 Dec 2026: "the briefing is a moving tactical map with the commander's voice over it, words on screen as she talks") ----------
// Troy wants the briefing to open like X-Wing: the commander talks the pilot through the mission in a few short beats, and the map DRAWS each part of the plan as she speaks: where you launch from, the route, the trouble to expect, the goal,
// the way home. About 30 seconds in all; Enter or Space goes to the next beat (and, on the last beat, leaves for the launch), Left goes back, Esc skips the whole briefing. The words are text only (the keys are laid out one per beat so that Troy can
// record them later): walkin.brief.<level>.<mission>.<beat>, the speaker's name is the content key walkin.brief.who, never a name baked into a drawing.
// NOTHING IS INVENTED: a beat is DATA about the mission's own row: where it stands is a place of the walk table's own language (src/data_briefwalk.js: { road: share }, { place }, { spot }, { rival }), the road is the convoy's own, the
// distances and the minutes are campWalkVars', and the marks are the same hints as the stepped walk's (a dashed ring "pirates may be here", never a list of ships). A pack's mission brings its own `briefmap` with the same shape; a mission with none
// has no moving briefing (walkinBriefPlan answers null and the spine goes straight on).
// This file is PURE (no Phaser, no page; tests/walkinbrief.mjs runs it in Node); src/walkinbriefdraw.js draws it.
//   walkinBriefData(level, i)          the mission's beats: its row's `briefmap`, else this table's, else null
//   walkinBriefPlan(level, i)          the beats made ready: { level, i, road, vars, places, beats: [{ n, key, text, who, view: { x0, y0, x1, y1 }, fit, marks: [{ kind, x, y, r, label }] }], secs } or null
//   walkinBriefNew(plan)               the state: { i, t, done, view0 }
//   walkinBriefNow(plan, st)           what to draw now: { view: { s, cx, cy }, beat, chars (how much of the words are typed), route (0 to 1: how far the road is drawn), home (0 to 1: the way home), marks: [{ ..., a }] }
//   walkinBriefKey(plan, st, code)     what a key does: 'next' | 'back' | 'done' | 'skip' | '' (and it moves the state)
//   walkinBriefTick(plan, st, dt)      time passes: the beats play on by themselves, the last one waits for a key
const WALKINBRIEF = {
  frame: { x: 0, y: 64, w: 1280, h: 470 },            // px: the map (the whole width, under the heading, over the words)
  pad: 0.14,                                           // the share of the area left empty round what a beat shows (campMapFit)
  move: 1.1,                                           // s: the camera eases to the next beat's view
  type: 46,                                            // characters a second: the commander's words come up as she says them
  lead: 0.5,                                           // s: the words begin this long after the beat does
  dwell: { min: 2.2, perChar: 0.028 },                 // s a beat is held after its words are all up, before the next plays by itself: at least min, and perChar for each letter (reading time)
  route: 1.6,                                          // s: the road is drawn out over this long in the route beat
  home: 1.8                                            // s: the way home is drawn over this long in the last beat
};

// THE BEATS (data in, picture out). view: what the camera shows ('road' the whole way; { fit: [places], margin } all of them with margin px round; { on: place, span } span px of the world about the place), in the place language of
// src/data_briefwalk.js. show: what the beat draws and keeps drawn: { kind: 'start' | 'route' | 'help' | 'threat' | 'goal' | 'home', at, r, label }. A beat's words are walkin.brief.<level>.<mission>.<key>.
const WALKINBRIEFS = {
  '1.1': {
    convoy: 't1',
    beats: [
      { key: 'b1', view: { on: { road: 0 }, span: 5200 }, show: [{ kind: 'start', at: { road: 0 }, label: 'walkin.brief.lbl.start' }] },                                                  // where you launch from: the base the transport leaves
      { key: 'b2', view: 'road', show: [{ kind: 'route' }] },                                                                                                                         // the road to Ceres, drawn out
      { key: 'b3', view: { fit: [{ road: 0.31 }, { spot: 'dm' }], margin: 1500 }, show: [{ kind: 'help', at: { spot: 'dm' }, r: 420, label: 'camp.bw.m.help' }] },                       // a miner off the road may call
      { key: 'b4', view: { on: { road: 0.56 }, span: 6200 }, show: [{ kind: 'threat', at: { road: 0.56 }, r: 1500, label: 'camp.bw.m.threat' }] },                                       // the ambush, somewhere along the middle
      { key: 'b5', view: { fit: [{ road: 0.75 }, { rival: 'leader' }, { place: 'ceres' }], margin: 900 }, show: [{ kind: 'threat', at: { rival: 'leader' }, r: 1000, label: 'camp.bw.m.leader' }, { kind: 'goal', at: { place: 'ceres' }, r: 260, label: 'camp.bw.m.goal' }] }, // the leader near the goal, and the goal
      { key: 'b6', view: 'road', show: [{ kind: 'home', label: 'walkin.brief.lbl.home' }] }                                                                                           // the way home
    ]
  }
};

function walkinBriefData(level, i) {
  const n = typeof campMissions === 'function' ? campMissions(level).length : 0; if (!(i >= 0 && i < n)) return null;
  const L = campMissionRow(level, i), D = (L && L.briefmap) || WALKINBRIEFS[level + '.' + (i + 1)];
  return D && Array.isArray(D.beats) && D.beats.length ? D : null;
}

function walkinBriefPlan(level, i) {
  const D = walkinBriefData(level, i); if (!D && typeof m2briefPlan === 'function') { const T = m2briefPlan(level, i); if (T) return T; } // (the Envoy, which stands where 1.2 stood, is briefed as a talk with a map of its own: src/m2brief.js, play lane only)
  if (!D || typeof campWalkRoad !== 'function') return null;
  const road = campWalkRoad(level, i, { convoy: D.convoy }); if (!road) return null;
  const ctx = { L: campMissionRow(level, i), pl: campPlaces(level), road }, vars = campWalkVars(road), K = WALKINBRIEF, F = K.frame, who = uiText('walkin.brief.who'), beats = [];
  for (const b of D.beats) {
    if (typeof storyfixWalkSkip === 'function' && storyfixWalkSkip(level, i, b.key)) continue; // a beat the story does not have (src/storyfix.js: 1.1's pirate leader)
    const key = 'walkin.brief.' + level + '.' + (i + 1) + '.' + b.key; if (!Object.prototype.hasOwnProperty.call(UI_TEXT, key)) return null; // a beat with no words: no moving briefing
    const marks = []; for (const m of (b.show || [])) {
      if (m.kind === 'route' || m.kind === 'home') { marks.push({ kind: m.kind, x: road.a.x, y: road.a.y, r: 0, label: m.label || '' }); continue; }
      const p = campWalkWhere(m.at, ctx); if (!p) return null; // a mark that is nowhere: no moving briefing (never a guess)
      marks.push({ kind: String(m.kind), x: p.x, y: p.y, r: +m.r || 300, label: m.label || '' });
    }
    const view = campWalkBounds(b.view, ctx, road.a); // the same area rule as the stepped walk's stops
    beats.push({ n: beats.length, key, text: uiText(typeof rvwordsKey === 'function' ? rvwordsKey(key) : key, vars), who, view, fit: campMapFit(view, F, K.pad), marks, hold: 0 }); // (hold is filled below)
  }
  beats.forEach(b => { b.hold = WALKINBRIEF.move + WALKINBRIEF.lead + b.text.length / WALKINBRIEF.type + Math.max(WALKINBRIEF.dwell.min, WALKINBRIEF.dwell.perChar * b.text.length); });
  const secs = beats.reduce((a, b) => a + b.hold, 0);
  const plan = { level, i, road, vars, places: ctx.pl, beats, secs };
  return (typeof m1briefPlan === 'function' && m1briefPlan(plan, level, i)) || plan; // (Mission 1.1 of the new story is briefed as a talk: src/m1brief.js, play lane only)
}

const walkinBriefEase = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
function walkinBriefNew(plan) {
  const wide = campMapFit(campWalkBounds('road', { L: {}, pl: plan.places, road: plan.road }, plan.road.a), WALKINBRIEF.frame, WALKINBRIEF.pad * 2.4); // the opening shot: the whole road from far out, then in to the first beat
  const st = { i: 0, t: 0, done: false, v0: { s: wide.s * 0.55, cx: wide.cx, cy: wide.cy } };
  if (typeof briefwideNew === 'function') briefwideNew(plan, st); // (the map opens on the whole system and closes in: src/briefwide.js; off, or a level that is not Sol: as above)
  return st;
}
function walkinBriefNow(plan, st) {
  const b = plan.beats[st.i], K = WALKINBRIEF, k = walkinBriefEase(st.t / K.move), v0 = st.v0, f = b.fit;
  const view = (st.wide && typeof briefwideView === 'function' && briefwideView(plan, st)) || { s: Math.exp(Math.log(v0.s) + (Math.log(f.s) - Math.log(v0.s)) * k), cx: v0.cx + (f.cx - v0.cx) * k, cy: v0.cy + (f.cy - v0.cy) * k }; // (the opening on the whole system has its own camera until it is in: src/briefwide.js)
  const chars = Math.max(0, Math.min(b.text.length, Math.floor((st.t - (b.lead != null ? b.lead : K.move * 0.5 + K.lead)) * K.type))); // (a beat may say when its own words begin: a line of a talk that the camera does not move for, src/m1brief.js)
  const rb = plan.beats.findIndex(x => x.marks.some(m => m.kind === 'route')), hb = plan.beats.findIndex(x => x.marks.some(m => m.kind === 'home'));
  const grow = (idx, secs) => idx < 0 || st.i < idx ? 0 : st.i > idx ? 1 : walkinBriefEase((st.t - K.move * 0.5) / secs);
  const marks = []; plan.beats.slice(0, st.i + 1).forEach(bb => bb.marks.forEach(m => marks.push(Object.assign({ now: bb.n === st.i, a: bb.n === st.i ? walkinBriefEase((st.t - K.move * 0.4) / 0.6) : 0.55 }, m))));
  return { view, beat: b, chars, route: grow(rb, K.route), home: grow(hb, K.home), marks };
}
function walkinBriefGo(plan, st, i) {
  i = Math.max(0, Math.min(plan.beats.length - 1, i | 0)); if (i === st.i) return false;
  if (st.wide && typeof briefwideEnd === 'function') briefwideEnd(plan, st); // (a key during the opening's close-in finishes it at once: the next beat is flown to from the first beat's own view)
  const n = walkinBriefNow(plan, st); st.v0 = n.view; st.i = i; st.t = 0; return true; // the next beat is flown to from where the camera is
}
function walkinBriefKey(plan, st, code) {
  if (st.done) return '';
  const last = plan.beats.length - 1;
  if (code === 'Escape') { st.done = true; return 'skip'; }
  if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space' || code === 'ArrowRight') {
    if (st.i >= last) { if (code === 'ArrowRight') return ''; st.done = true; return 'done'; } // a stray Right on the last beat does not leave
    walkinBriefGo(plan, st, st.i + 1); return 'next';
  }
  if (code === 'ArrowLeft') return walkinBriefGo(plan, st, st.i - 1) ? 'back' : '';
  return '';
}
function walkinBriefTick(plan, st, dt) {
  if (st.done) return false;
  st.t += Math.max(0, Math.min(0.1, dt || 0));
  const b = plan.beats[st.i]; if (st.i >= plan.beats.length - 1 || st.t < (st.wide && typeof briefwideHold === 'function' ? briefwideHold(st, b) : b.hold)) return false;
  return walkinBriefGo(plan, st, st.i + 1);
}
