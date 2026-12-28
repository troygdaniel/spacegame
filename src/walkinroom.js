// ---------- The walk-in: the ready room as a PLACE you linger in, the pure half (card space-game-walkin-ready-room; Troy, 1 Dec 2026: "the ready room is a place you linger in: your pilots are there, one says a line, the mission board is on the wall, you choose to walk into the briefing") ----------
// What the room shows, for a save (P) and how the last run went: who is in the room, the one line one of them says as you come in (a small pool, so it is not the same line every visit), the line after a WIN that reacts
// to how it went (clean, costly or close), the mission board on the wall (the level's missions: flown, next, later) and the door to the briefing. No Phaser, no page: tests/walkinroom.mjs runs it in Node.
// Every name comes from the content (the cast's name keys of src/campxchat.js, the missions' titles of src/camphub.js) and every word from content/text/walkinroom.md: Troy may rename anyone, nothing here says a name.
// The drawing is src/walkinroomdraw.js; the room's rows (Missions, Refit, Rank, a dock's Repair and Undock) stay the hub's own (src/camphub.js), as they were.
//   wroomPilots()          the pilots in the room: [{ who, name, squad }] (the cast's pilots, in the cast's order; the cruiser's own voice is not a person in the room)
//   wroomHow(last)         how a won run went (the landing's mood, or the run's numbers): 'costly' (a ship was lost), 'close' (the cruiser came home with WROOM.close of her hull or less), 'clean', or '' (no run: you came in from the title)
//   wroomLine(o)           the one line said as you come in: { who, name, text, how }; o: { last: { hull, lost } of the run just won, or null; n: the visit's number (picks from the pool) }
//   wroomBoard(P)          the mission board: { level, name, rows: [{ id, n, title, state: 'done' | 'next' | 'later' | 'passed', score }] } for the level of the next mission
//   wroomModel(P, o)       all of it: { pilots, line, board, door, hint }
const WROOM = {
  briefLock: 400,                               // ms (real): the room's own briefing, opened on the way out for a mission with no moving briefing, takes no key for this long (wroomBriefLocked)
  hello: [                                      // as you come in from the title (or a dock): one of them looks up
    ['hale', 'scr.room.hello.1'], ['noor', 'scr.room.hello.2'], ['pim', 'scr.room.hello.3'],
    ['hale', 'scr.room.hello.4'], ['noor', 'scr.room.hello.5'], ['pim', 'scr.room.hello.6']
  ],
  after: {                                      // after a win, for how it went
    clean: [['hale', 'scr.room.clean.1'], ['pim', 'scr.room.clean.2'], ['noor', 'scr.room.clean.3']],
    costly: [['noor', 'scr.room.costly.1'], ['hale', 'scr.room.costly.2'], ['pim', 'scr.room.costly.3']],
    close: [['noor', 'scr.room.close.1'], ['pim', 'scr.room.close.2'], ['hale', 'scr.room.close.3']]
  },
  close: 0.35,                                  // a win with the cruiser's hull at or under this share of her full hull (CAMP.carrier.hull) was close
  store: 'walkin.room.visits'                   // the visit count, a key of its own beside the save (never the save): picks the line, so a new game does not open on the same one
};

const wroomCast = () => (typeof CHATX === 'object' && CHATX.cast ? CHATX.cast : {});
function wroomPilots() {
  const cast = wroomCast(), out = Object.keys(cast).filter(w => cast[w] && cast[w].squad).map(w => ({ who: w, name: typeof chatxName === 'function' ? chatxName(w) : w, squad: cast[w].squad }));
  if (out.length) return out;
  return (typeof CAMP === 'object' && Array.isArray(CAMP.pilots) ? CAMP.pilots : []).map(p => ({ who: p.id || p.name, name: p.name, squad: p.squad })); // no cast (a stand-in page): the pilots of the CAMP table
}
// A MISSION THE WALK HAS NO MOVING BRIEFING FOR (src/walkinbrief.js walkinBriefPlan: the older missions) is briefed in the room, on its own page, before the door (src/camphubscene.js walkOut; Troy, 18 Dec 2026: "space bar skipped mission briefing")
const wroomOwnBrief = (level, i) => typeof walkinBriefPlan === 'function' && !walkinBriefPlan(level, i);
const wroomBriefLocked = (at, now) => typeof at === 'number' && typeof now === 'number' && now >= at && now - at < WROOM.briefLock; // PURE: that page takes no key in its first WROOM.briefLock ms (real ms)
function wroomHow(last) { // last: the landing's reaction (src/walkland.js: { mood: 'clean' | 'losses' | 'close', ... }, the walk's ctx.reaction), or a run's numbers { hull, lost }
  if (!last || typeof last !== 'object') return '';
  if (last.mood === 'clean' || last.mood === 'close') return last.mood;
  if (last.mood === 'losses') return 'costly';
  if ((last.lost | 0) > 0) return 'costly';
  const full = typeof CAMP === 'object' && CAMP.carrier && CAMP.carrier.hull > 0 ? CAMP.carrier.hull : 600;
  return Number.isFinite(last.hull) && last.hull / full <= WROOM.close ? 'close' : 'clean';
}
function wroomLine(o) {
  o = o || {}; const how = wroomHow(o.last), here = wroomPilots().map(p => p.who);
  if (typeof storyfixRoomQuiet === 'function' && storyfixRoomQuiet(o.P, how)) return null; // THE STORY FIXES (src/storyfix.js): after mission 1.2 of the new story is won nobody says a cheerful line: the room is quiet
  const sf = typeof storyfixRoomPool === 'function' ? storyfixRoomPool(o.P, how) : null; // THE STORY FIXES (src/storyfix.js): the room after mission 1.1 of the new story has a sober pool of its own
  const pool = (sf || (how ? WROOM.after[how] : WROOM.hello)).filter(l => !here.length || here.indexOf(l[0]) >= 0); // only a pilot who is in the room speaks
  if (!pool.length) return null;
  const n = Math.max(0, Math.floor(Number(o.n) || 0)), l = pool[n % pool.length];
  return { who: l[0], name: typeof chatxName === 'function' ? chatxName(l[0]) : l[0], text: typeof uiText === 'function' ? uiText(l[1]) : l[1], how, key: l[1] };
}
// ONE NEXT (src/camphub.js campHubOffer): the mission the room offers after the one just flown is the wall's lit tile, the word next under it, though it has been flown before (the story's
// own wall, src/storyfix.js and src/m3story.js, shows a flown mission as flown: here the offer wins). af: campHubAfterFlown's answer, or null: the wall as it came
function wroomOfferLit(wall, af) {
  if (!af || !wall || wall.level !== af.level || typeof campFeatureOn !== 'function' || !campFeatureOn('onenext')) return wall; // (the switch: src/feat_onenext.js)
  wall.rows.forEach(r => { if (r.n === af.i + 1 && r.state === 'done') r.state = 'next'; else if (r.n !== af.i + 1 && r.state === 'next') r.state = 'later'; });
  return wall;
}
function wroomBoard(P) {
  if (typeof campHubBoard !== 'function' || typeof campHubNext !== 'function') return { level: 1, name: '', rows: [] };
  const af = typeof campHubAfterFlown === 'function' ? campHubAfterFlown(P) : null, nx = af || campHubNext(P); // (the mission after the one just flown, where the room offers that one: src/camphub.js; the wall shows its level and marks it next)
  const rows = campHubBoard(P).filter(r => !r.head && r.level === nx.level).map(r => (af && r.i === af.i ? Object.assign({}, r, { state: 'next' }) : af && r.state === 'next' ? Object.assign({}, r, { state: 'later' }) : r));
  if (typeof storyfixWall === 'function') { const sf = storyfixWall(P, nx, rows); if (sf) return wroomOfferLit(sf, af); }   // THE STORY FIXES (src/storyfix.js fix 11): the wall shows the story's missions and, when they are flown, where the story ends
  return { level: nx.level, name: String(CAMP.levels[nx.level] ? CAMP.levels[nx.level].name : ''), rows: rows.map(r => ({ id: r.level + '.' + r.n, n: r.n, title: r.title, state: r.state, score: r.score | 0 })) };
}
function wroomModel(P, o) {
  o = o || {};
  return { pilots: wroomPilots(), line: wroomLine(o.P ? o : Object.assign({ P }, o)), board: wroomBoard(P), door: typeof uiText === 'function' ? uiText('scr.room.door') : 'Briefing', hint: typeof uiText === 'function' ? uiText('scr.room.hint') : '' };
}
// the visit's number, counted once each time the room is entered (storage is optional: with none, every visit is the first)
function wroomVisit() {
  let n = 0;
  try { n = Math.max(0, parseInt(localStorage.getItem(WROOM.store), 10) || 0); localStorage.setItem(WROOM.store, String(n + 1)); } catch (e) { /* storage is optional */ }
  return n;
}
