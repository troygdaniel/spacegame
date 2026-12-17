// ---------- THE STORY, JOINED UP: Missions 4 and 5 follow Mission 3 by themselves (ORCH's job of 17 Dec 2026: "join Missions 4 and 5 to the story, so it runs Mission 1 to 5 without stopping"). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Mission 3 was joined on to Mission 2 on 16 Dec (src/m3story.js m3storyJoined). This file is the same join for the two missions after it, and what a story of more than one joined mission needs. ONE JOB: how the story's
// missions follow one another. It flies nothing and draws nothing: the missions are src/m3story.js, src/m4story.js and src/m5story.js, and every line said is theirs.
//
// SWITCHES  CAMP.flags.m4join and CAMP.flags.m5join, ON, and only on the play link (?preview=1), where Mission 3 is joined on. ?mission4=0 takes Missions 4 and 5 off (the story ends after Mission 3, as it did);
// ?mission5=0 takes Mission 5 off (it ends after Mission 4). A TRY-OUT ADDRESS (?mission3=1, ?mission4=1, ?mission4=ore, ?mission5=1) is a try-out as before: the join is off for that page and nothing is saved.
//
// WHAT A PLAYER SEES, joined on (each step is the walk's own scene; nothing here is a new picture but the end card):
//   Mission 3 won   the debrief, the landing (none when the three ended in the hull), Mission 3's talk after (and the shut door, when he saved her), the ready room, Mission 4's talk (the one that follows what he chose), the launch
//   Mission 4 won   the debrief, Mission 4's talk after, the ready room, Mission 5's talk, the launch
//   Mission 5 won   the debrief, then the story's end card (STORYJOIN.end), then the title. The save stays on Mission 5, shown as flown: it can be flown again
// A mission lost is flown again (the lost card's Enter: the launch in its short form, the same mission), as every mission is. A page loaded again starts at the mission the save says is next, with that mission's talk.
//
// WHAT IS KEPT besides the save (a key of its own beside it, STORYJOIN.store, as Mission 1's "did Pim save Blake" is: src/storyfix.js): what he chose in Mission 3 ('save' or 'ore': Mission 4 opens on it) and in Mission 5
// ('warn' or 'race': for Mission 6, storyjoinChoice('m5')). The choice of the LAST win counts, a replay's too.
//
//   m4storyJoined() m5storyJoined()      is the mission joined on for this page
//   storyjoinWalk(ev, steps, ctx)        src/corrscene.js corridorSteps asks first: the walk's steps after a story mission is won and on the way in to Mission 4 or 5, or null: not ours
//   storyjoinTalk(w)                     src/corrscene.js corrBegin asks first: the talk a corridor step plays; undefined: not ours
//   storyjoinStays(P, C)                 src/m3story.js m3storyStays asks: the story's last mission is won: the older campaign's level end does not follow it
//   storyjoinResume(P)                   src/campaign.js campProgressLoad asks: a save that stands on a mission of the story that is flown, with more of the story joined on since, goes on to the next
//   storyjoinKeep(k, v) storyjoinChoice(k) storyjoinOpening()   the choices kept, and the opening of Mission 4 they give
//   storyjoinStory() storyjoinOnBoard(n) storyjoinWall(P, nx, rows) storyjoinQuiet(P)   the board, the ready room's wall and its quiet (src/storyfix.js and src/m3story.js ask)
const STORYJOIN = {
  store: 'longhaul.campaign.story.choices',                    // beside the save: { m3: 'save' | 'ore', m5: 'warn' | 'race' }
  choices: { m3: ['save', 'ore'], m5: ['warn', 'race'] },
  end: { id: 'storyend', title: 'THE STORY SO FAR ENDS HERE', sub: '{n} missions flown. More to come.  Enter: the title.', n: ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'] }
};
// ---------- the switches ----------
const storyjoinOff = n => { try { return new RegExp('[?&]mission' + n + '=(?:0|off|no|false)(?:&|$)', 'i').test(typeof location !== 'undefined' && location ? String(location.search || '') : ''); } catch (e) { return false; } };
function storyjoinTryout() { return (typeof m3storyTry === 'function' && m3storyTry()) || (typeof m4storyTry === 'function' && m4storyTry()) || (typeof m5storyTry === 'function' && !!m5storyTry()); }   // a try-out page: the join is off
function m4storyJoined() { try { return typeof M4STORY === 'object' && typeof m3storyJoined === 'function' && m3storyJoined() && typeof campFlag === 'function' && !!campFlag('m4join') && !storyjoinTryout() && !storyjoinOff(4); } catch (e) { return false; } }
function m5storyJoined() { try { return typeof M5STORY === 'object' && m4storyJoined() && !!campFlag('m5join') && !storyjoinOff(5); } catch (e) { return false; } }
// which mission of the story a slot of level 1 is: 3, 4 or 5; 0: another (Missions 1 and 2 are not this file's)
function storyjoinNo(level, i) {
  if ((level | 0) !== 1 || !m4storyJoined()) return 0; i = i | 0;
  return i === M3STORY.at ? 3 : i === M4STORY.at ? 4 : m5storyJoined() && i === m5storyIdx() ? 5 : 0;
}
const storyjoinWas = C => { const L = C && C.L; return !L ? 0 : L.m5 ? 5 : L.m4 ? 4 : L.m3 ? 3 : 0; };   // the story mission a battle is (Missions 4 and 5 fly on Mission 3's engine and carry its word too: asked in this order)
// ---------- the choices kept ----------
function storyjoinKept() { try { const o = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem(STORYJOIN.store)) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
function storyjoinChoice(k) { const v = storyjoinKept()[k], ok = STORYJOIN.choices[k]; return ok && ok.indexOf(v) >= 0 ? v : ''; }
function storyjoinKeep(k, v) { // a story mission is won on a joined page: what he chose is kept (never on a try-out page: src/m3story.js m3storyWon and src/m5story.js m5storyWon ask only when the win is saved)
  const ok = STORYJOIN.choices[k]; if (!ok || ok.indexOf(v) < 0) return false;
  try { const o = storyjoinKept(), out = {}; Object.keys(STORYJOIN.choices).forEach(q => { const w = q === k ? v : o[q]; if (STORYJOIN.choices[q].indexOf(w) >= 0) out[q] = w; }); localStorage.setItem(STORYJOIN.store, JSON.stringify(out)); return true; } catch (e) { return false; }
}
const storyjoinOpening = () => (m4storyJoined() ? (storyjoinChoice('m3') === 'ore' ? 'ore' : 'saved') : '');   // Mission 4's opening in the joined story: after the end of Mission 3 he flew ('' : not joined, the try-out's own)
// ---------- the save: the story's last mission stays, and a save from before the join goes on ----------
function storyjoinStays(P, C) { // true: the level is not over (the story's last mission so far is won: no level story, no pick, no next level of the older campaign)
  if (!P || !C || !C.L || !(C.L.m4 || C.L.m5) || !m4storyJoined()) return false; P.levelDone = 0; P.level = 1; P.mission = C.mission | 0; return true;
}
function storyjoinResume(P) { // a save that stood at the story's end (Mission 3 flown, nothing after it) when Missions 4 and 5 were joined on: the next mission is the one after the last one flown
  if (!P || (P.level | 0) !== 1 || (P.levelDone | 0) || !P.results || typeof campResultKey !== 'function' || !m4storyJoined()) return false; let moved = false;
  for (let k = 0; k < 9; k++) { const i = P.mission | 0; if (!storyjoinNo(1, i) || !P.results[campResultKey(1, i)] || !storyjoinNo(1, i + 1)) break; P.mission = i + 1; moved = true; }
  return moved;
}
// ---------- the walk ----------
function storyjoinEndScene() { // the story so far is over: one card, then the title
  const E = STORYJOIN.end; if (typeof walkRegister !== 'function' || WALKIN.scenes[E.id]) return; const out = (w, h) => { if (w.sjout) return; w.sjout = true; if (h && typeof h.handOff === 'function') h.handOff('Title', {}); else w.done = true; };
  walkRegister({ id: E.id, enter(w, h) { if (h && typeof h.title === 'function') h.title(E.title, E.sub.replace('{n}', E.n[(w.ctx && w.ctx.sjend) | 0] || '')); }, update() {}, skip(w, h) { out(w, h); return 'stay'; }, done() { return false; }, leave(w, h) { out(w, h); } });
}
function storyjoinWalk(ev, steps, ctx) {
  if (!ctx || ev === 'retry' || typeof CORRIDOR !== 'object' || !m4storyJoined()) return null;   // (a retry: straight to the launch, as ever)
  const id = CORRIDOR.step, C = ctx.camp, was = ev === 'won' ? storyjoinWas(C) : 0, to = storyjoinNo(ctx.level, ctx.mission);   // the story mission just won, and the one the walk leads to
  if (!was && to < 4) return null;                                               // (the way in to Missions 1, 2 and 3 after another mission is as it was: src/corrscene.js, src/m3story.js)
  const q = ctx.sjtalks = [], land = steps.indexOf('landing') >= 0 ? ['landing'] : [], rest = steps.filter(s => s !== 'landing');
  if (was === 3) { q.push(M3STORY.talks.after); if (C.m1 && C.m1.choice === 'save') q.push(M3STORY.talks.door); } else if (was === 4) q.push(M4STORY.talks.after);   // (Mission 5 has no talk after: it ends in the black)
  const after = q.map(() => id);
  if (was && to === was) { ctx.sjend = was; storyjoinEndScene(); return land.concat(after, [STORYJOIN.end.id]); }   // the save stays on the mission just won: it is the story's last so far
  if (to < 3) return land.concat(after, rest);                                   // (won again from a save that is elsewhere: its talk, then the walk as it was)
  const way = rest.filter(s => s !== 'briefing' && s !== id), at = way.indexOf('launch'); if (at < 0) return land.concat(after, rest);
  q.push({ way: true }); way.splice(at, 0, id); return land.concat(after, way);   // the next mission's talk in place of the briefing, as Mission 3's is
}
function storyjoinTalk(w) { // the scene a corridor step plays; null: none; undefined: not ours
  const c = w && w.ctx, q = c && c.sjtalks; if (!q || !q.length) return undefined; const t = q.shift(); if (!t.way) return t;
  const n = storyjoinNo(c.level, c.mission);                                     // (the way in: the talk of the mission the walk flies NOW: another may have been picked in the ready room, and a mission flown again has its talk too)
  return n === 3 ? M3STORY.talks.before : n === 4 ? M4STORY.talks[m4storyOpening()] || null : n === 5 ? M5STORY.talks.before : null;
}
// ---------- the board, the ready room's wall, and its quiet ----------
const storyjoinStory = () => (m4storyJoined() ? ['1.' + (M4STORY.at + 1)].concat(m5storyJoined() && m5storyIdx() >= 0 ? ['1.' + (m5storyIdx() + 1)] : []) : []);   // the missions this file adds to the story so far (src/storyfix.js storyfixStory)
const storyjoinOnBoard = no => (no === 4 && m4storyJoined() && M4STORY.at === 3) || (no === 5 && m5storyJoined() && m5storyIdx() === 4);   // is the storyboard's tile `no` a mission that is made and joined on (src/m3story.js m3storyBoard)
function storyjoinWall(P, nx, rows) { // the ready room's wall, with the story joined past Mission 3: the row of the storyboard the next mission is in (three tiles, as the wall had); null: the wall as it was
  if (!m4storyJoined() || !nx || nx.level !== 1 || typeof M3STORY !== 'object' || !M3STORY.board) return null; const B = M3STORY.board, row = Math.floor((nx.i | 0) / 3); if (row < 1 || !B.rows[row]) return null;
  const out = B.rows[row][1].map((title, k) => { const no = row * 3 + k + 1, r = storyjoinOnBoard(no) ? rows.find(q => q.n === no) : null; return { id: String(no), n: no, title, state: r ? m3storyState(r) : 'soon', score: r ? r.score | 0 : 0 }; });
  return { level: 1, name: B.rows[row][0], rows: out };
}
function storyjoinQuiet(P) { // has Mission 3 or 4 of the joined story just been won (it has a result and the next one is the mission to fly)? The ready room says nothing then, as after Mission 2 (src/storyfix.js storyfixAfter12)
  if (!P || !P.results || typeof campHubNext !== 'function' || !m4storyJoined()) return false; const nx = campHubNext(P), n = storyjoinNo(nx.level, nx.i);
  return n >= 4 && !!P.results[campResultKey(1, nx.i - 1)] && !P.results[campResultKey(1, nx.i)];
}
