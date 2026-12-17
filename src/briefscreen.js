// ---------- The briefing room's CENTRE SCREEN, the pure half (card space-game-title-briefing-one-shot; Troy, 8 Dec 2026: "the first room we zoom into is the same as where the briefing will be held, with the center screen being the briefing screen") ----------
// One picture of 1280 by 720 that the title's zoom ends ON: the screen at the middle of the briefing room. It shows the MISSION LIST first (the ready room's own board: the missions done, the next one and the ones to come, click to pick, NOTHING lit
// until the first arrow or the pointer), and when a mission is picked the same screen turns into its BRIEFING (the walk's moving tactical map, src/walkinbriefdraw.js, played on this screen and not in a scene of its own). When the camera
// has come all the way in, the screen fills the frame: this picture is then exactly the window, with no cut and no second scene. The picture is placed into any rectangle the room gives it (bscrPlace: where the screen is on this frame), so it grows with the camera.
// Pure: no Phaser, no page (tests/briefscreen.mjs runs it in Node). The rules are the hub's (src/camphub.js: the board, what can be picked, the first arrow only lights; here a click or Enter opens the mission); this file only lays them out as tiles and
// answers a key or a click. The painter is src/briefscreendraw.js. Every line is a key the ready room already has (scr.room.board, scr.room.flown, scr.room.next, camp.hub.locked), but ONE of its own: the key line at the list's foot (scr.room.boardkeys, night card space-game-night-polish-12dec).
//   bscrNew(P)                  the screen's state: { P, H (the hub's board state, nothing lit), mode: 'list' | 'brief' | 'done', t, say, target, pick }
//   bscrLayout(P)               the tiles and the level headings on the 1280 by 720 picture: { heads: [{ level, name, x, y }], tiles: [{ level, i, n, id, title, state, score, x, y, w, h, cur }] } (cur: its place among the missions that can be picked, or -1)
//   bscrPlace(rect)             where a picture goes into a rectangle { x, y, w, h } of the frame: { x, y, k } (k the scale, the picture centred in the rectangle, never stretched)
//   bscrLocal(rect, px, py)     a point of the frame as a point of the picture (the inverse of bscrPlace), or null outside the picture
//   bscrKey(st, code)           a key on the list: { used, moved, back (Esc: the caller goes back), opened (a mission was chosen: the briefing is next), say }; the first arrow only lights, Enter opens the lit mission (or the next one when nothing is lit)
//   bscrClick(st, lx, ly)       a click at a point of the picture: the same answer; a click on a mission that can be picked opens its briefing at once
//   bscrHit(P, lx, ly)          the tile under a point of the picture, or null
//   bscrTileLook(st, t, hover)  how a tile is drawn: 'lit' (the arrows lit it), 'hot' (the pointer is on a mission that can be picked), 'plain' (all the others, the next mission too: NOTHING is preselected, it only carries the small word next)
//   bscrPick(st)                what the walk flies: { level, mission, via, replay } (the hub's own launch), or null before a choice
const BSCR = {
  W: 1280, H: 720,
  head: { x: 40, y: 22 },                                  // the heading's corner (as the briefing's)
  top: 112,                                                // y of the first level heading
  tile: { w: 188, h: 92, gap: 16, headGap: 26 },           // a mission tile, the gap between tiles, and the room between a level's heading and its tiles
  pitchMax: 168                                            // the most a level's row may take (fewer levels, a roomier list)
};

const bscrLevels = () => (typeof campHubLevels === 'function' ? campHubLevels() : [1]);
function bscrNew(P) {
  const H = typeof campHubNew === 'function' ? campHubNew(P, { rows: ['board'], at: 'board' }) : { row: 0, rows: ['board'], open: '', cur: 0, lit: false, pick: null };
  H.open = 'board'; H.lit = false; if (typeof m3storyBoardCur === 'function') m3storyBoardCur(P, H); // the list opens with NOTHING lit (card space-game-m1-polish): the first arrow lights the one the cursor is on
  return { P: P || {}, H, mode: 'list', t: 0, say: null, target: null, pick: null };
}

// the tiles: a row for each level, a tile for each mission of it, the row centred; the missions that can be picked carry their place in the hub's cursor list (cur)
function bscrLayout(P) {
  if (typeof storyfixBoard === 'function') { const sf = storyfixBoard(P); if (sf) return sf; }   // THE STORY FIXES (src/storyfix.js fix 11): the story's missions in a row of their own, the older missions in a section that says so; off, the list as it was
  const K = BSCR, T = K.tile, levels = bscrLevels().filter(lv => campMissions(lv).length > 0), board = typeof campHubBoard === 'function' ? campHubBoard(P) : [], sel = typeof campHubSelectable === 'function' ? campHubSelectable(P) : [];
  const pitch = Math.min(K.pitchMax, Math.floor((K.H - K.top - 70) / Math.max(1, levels.length))), heads = [], tiles = [];
  levels.forEach((lv, row) => {
    const rows = board.filter(r => !r.head && r.level === lv), n = rows.length, y0 = K.top + row * pitch, total = n * T.w + (n - 1) * T.gap, x0 = Math.round((K.W - total) / 2);
    heads.push({ level: lv, name: String((CAMP.levels[lv] && CAMP.levels[lv].name) || ''), x: x0, y: y0 });
    rows.forEach((r, k) => tiles.push({ level: lv, i: r.i, n: r.n, id: lv + '.' + r.n, title: r.title, state: r.state, score: r.score | 0, x: x0 + k * (T.w + T.gap), y: y0 + T.headGap, w: T.w, h: T.h, cur: sel.findIndex(s => s.level === lv && s.i === r.i) }));
  });
  return { heads, tiles };
}

// the picture in a rectangle of the frame: the biggest uniform scale that fits, the picture in the rectangle's middle
function bscrPlace(rect) {
  const w = Math.max(0, +rect.w || 0), h = Math.max(0, +rect.h || 0), k = Math.min(w / BSCR.W, h / BSCR.H);
  return { x: (+rect.x || 0) + (w - BSCR.W * k) / 2, y: (+rect.y || 0) + (h - BSCR.H * k) / 2, k };
}
function bscrLocal(rect, px, py) {
  const p = bscrPlace(rect); if (!(p.k > 0)) return null;
  const x = (px - p.x) / p.k, y = (py - p.y) / p.k;
  return x >= 0 && x <= BSCR.W && y >= 0 && y <= BSCR.H ? { x, y } : null;
}

const bscrOut = () => ({ used: false, moved: false, back: false, opened: false, say: null });
// the mission under the cursor is chosen: the hub's own rule (a mission done is a replay, the next one is the road), then the briefing is next
function bscrOpen(st, res) {
  const H = st.H, P = st.P, go = campHubBoardGo(H, P, { used: true, moved: false, action: '', changed: false, ok: true, say: null }); // (sets H.pick for a replay)
  if (go && go.say) res.say = go.say;
  if (!go || go.ok === false || go.action !== CAMP_HUB.act.board) return res;
  st.target = campHubTarget(P, H); st.pick = campHubLaunch(P, H); st.mode = 'brief'; st.t = 0; res.opened = true; return res;
}
function bscrKey(st, code) {
  const res = bscrOut(); if (!st || st.mode !== 'list') return res;
  const H = st.H, P = st.P, enter = code === 'Enter' || code === 'NumpadEnter', dir = campHubLeft(code) ? 'left' : campHubRight(code) ? 'right' : campHubUp(code) ? 'up' : campHubDown(code) ? 'down' : '';
  if (code === 'Escape') { res.used = res.back = true; return res; }
  if (!enter && !dir) return res;
  res.used = true; st.say = null;
  if (enter && H.lit === false && typeof storyfixEnded === 'function' && storyfixEnded(P)) { H.lit = true; res.moved = true; res.say = { key: 'sf.board.say', vars: {} }; st.say = res.say; return res; }   // (THE STORY FIXES, fix 11: with the story so far flown, Enter on a list with nothing lit does not fall into an older mission: it lights it and says where the story ends; Enter again opens it)
  if (enter) { H.lit = true; bscrOpen(st, res); if (res.say) st.say = res.say; return res; } // Enter opens the mission the cursor is on (the lit one, or the next one when nothing was lit: Troy's board, 8 Dec: Return did nothing)
  if (H.lit === false) { H.lit = true; res.moved = true; return res; } // the first ARROW only lights the mission the cursor is on
  const sfm = typeof storyfixBoardMove === 'function' ? storyfixBoardMove(P, H, dir) : null; if (sfm !== null) { res.moved = sfm; return res; }   // (THE STORY FIXES, fix 11: the arrows go by where the tiles are drawn, now that a level's older missions are a row of their own)
  res.moved = campHubGridMove(P, H, dir);
  if (!res.moved) { const lk = campHubGridLocked(P, H, dir); if (lk) { res.say = { key: 'camp.hub.locked', vars: { title: lk.title } }; st.say = res.say; } } // a locked tile in that direction says why
  return res;
}
const bscrHit = (P, lx, ly) => bscrLayout(P).tiles.find(q => lx >= q.x && lx <= q.x + q.w && ly >= q.y && ly <= q.y + q.h) || null;
function bscrTileLook(st, t, hover) { // (Troy, 8 Dec 2026: a bright border on 1.1 read as preselected: a box lights only on an arrow, a click or the pointer)
  if (!st || !t || t.cur < 0) return 'plain';
  if (st.H.lit !== false && t.cur === (st.H.cur | 0)) return 'lit';
  return hover && hover === t.id ? 'hot' : 'plain';
}
function bscrClick(st, lx, ly) {
  const res = bscrOut(); if (!st || st.mode !== 'list' || !(lx >= 0)) return res;
  const t = bscrHit(st.P, lx, ly); if (!t) return res;
  res.used = true; st.say = null;
  if (t.cur < 0) { const nx = bscrLayout(st.P).tiles.find(q => q.state === 'next'); if (nx) { res.say = { key: 'camp.hub.locked', vars: { title: nx.title } }; st.say = res.say; } return res; } // a later mission: not yet (Fly {the next one} first)
  st.H.cur = t.cur; st.H.lit = true; res.moved = true; // a click on a mission that can be picked chooses it and opens its briefing at once (Troy's board, 8 Dec: a click that only lit a box read as nothing)
  bscrOpen(st, res); if (res.say) st.say = res.say; return res;
}
const bscrPick = st => (st && st.pick ? { level: st.pick.level, mission: st.pick.mission, via: st.pick.via, replay: !!st.pick.replay } : null);
