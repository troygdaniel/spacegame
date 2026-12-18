// ---------- The characters' exchanges: the moments the content card fires itself (card space-game-chatter-content; the engine is src/campxchat.js, the rows src/campxchatdata.js) ----------
// The engine fires the moments it can read from the sim's events itself (a kill, a hit, a stick taken or given, a wave, the computer's line, the hull, a quiet stretch). The page's exchanges also wait for moments the engine has no name for:
//   'arrive'     the cruiser comes to the mission's place (3.1 and 3.3 open on it)           'guardseen'  the first guard of the mission comes into sight (2.1's guarded cache)       'runner'  the guard that runs to call the group starts to run (2.2)
//   'scout'      a fighter has revealed the wave of a scan ring (3.1, src/campscout.js)       'towerlock'  a tower turns on a pilot's fighter that nobody flies { who } (3.2)         'towerdown'  a tower falls to a pilot's fighter { who } (3.3)
//   'near'       a hostile shot passes close to a pilot's fighter and does not hit it { who } (1.3 and 2.3)
// The hooks only READ the sim (C) and write the engine's own state (S, under S.hk): never the sim, never its random numbers, so which exchange is drawn cannot change a fight. Everything is behind the engine's switch: with ?chatter=1 off, chatxOn() is false and nothing here does anything.
//   campXchatHears(S, C, e)   one sim event (the scene calls it beside chatxHear): the arrival and a tower's fall          campXchatWatch(S, C)   once a frame (beside chatxTick): the guard seen, the runner, the scout, a tower's lock, a near miss
const CHATXH = {
  near: { reach: 58, floor: 16 },   // px: a shot that comes within `reach` of a pilot's fighter and is not within `floor` of it (that would be a hit) as it moves away is a near miss. The fighter's own size is about 12 px, a shot's 4
  quietAfter: 0                    // (nothing: the engine's own quiet stretch is the budget)
};
const chatxhState = S => S.hk || (S.hk = { lock: {}, bullets: typeof WeakMap === 'function' ? new WeakMap() : null, seen: {}, said: {} });
// the role (hale, noor, pim) of a fighter of yours that a pilot flies, '' for anything else
function chatxhRole(C, id) { const u = id && C && C.by ? C.by[id] : null; return u && u.team === 'earth' && u.kind === 'fighter' && u.squad && typeof chatxRoleOf === 'function' ? chatxRoleOf(u.squad) : ''; }

function campXchatHears(S, C, e) {
  if (!S || !C || !e || typeof chatxOn !== 'function' || !chatxOn() || typeof chatxFire !== 'function') return;
  S.C = C; S.now = C.t;
  if (e.type === 'arrived') chatxFire(S, 'arrive', {});
  else if (e.type === 'boom' && e.team === 'alien' && e.kind === 'tower') { const w = chatxhRole(C, e.by); if (w) chatxFire(S, 'towerdown', { who: w }); }
}

function campXchatWatch(S, C) {
  if (!S || !C || typeof chatxOn !== 'function' || !chatxOn() || typeof chatxFire !== 'function' || C.result) return;
  S.C = C; S.now = C.t; const H = chatxhState(S);
  // the first guard of the mission in sight (2.1's guarded cache): once
  if (!H.said.guardseen && typeof campAliens === 'function' && typeof campSeen === 'function' && campAliens(C).some(u => u.guard && u.hp > 0 && campSeen(C, u))) { H.said.guardseen = true; chatxFire(S, 'guardseen', {}); }
  // the guard that runs has started to run (2.2): once
  if (!H.said.runner && C.runner && C.runner.id) { H.said.runner = true; chatxFire(S, 'runner', {}); }
  // a fighter has revealed a scan ring's wave (3.1): once for each ring
  if (typeof campScoutReveals === 'function') campScoutReveals(C).forEach(r => { if (!H.seen['scout' + r.k]) { H.seen['scout' + r.k] = true; chatxFire(S, 'scout', { k: r.k }); } });
  const pilots = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked && !u.gone && chatxhRole(C, u.id));
  // a tower turns on a pilot's fighter that nobody flies (3.2): the tower's own choice is the nearest ship of yours in its range (campTowerAI); a flown fighter is the player's, not a pilot's to talk about
  const towers = C.ships.filter(u => u.kind === 'tower' && u.hp > 0);
  if (towers.length && typeof campNearest === 'function') {
    const fl = typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null;
    towers.forEach(u => {
      const tgt = fl && campDist(fl, u) <= CAMP.tower.range ? fl : campNearest(C.ships.filter(s => s.team === 'earth' && s.hp > 0), u, CAMP.tower.range);
      const id = tgt && tgt !== fl ? tgt.id : null;
      if (id && H.lock[u.id] !== id) { H.lock[u.id] = id; const w = chatxhRole(C, id); if (w) chatxFire(S, 'towerlock', { who: w }); } else if (!id) H.lock[u.id] = null;
    });
  }
  // a near miss: a hostile shot that came within reach of a pilot's fighter, not close enough to hit it, and is moving away now
  if (H.bullets && pilots.length) {
    const K = CHATXH.near;
    C.bullets.forEach(b => {
      if (b.team !== 'alien' || b.dead) return;
      let m = H.bullets.get(b); if (m === undefined) { m = { d: 1e9, id: '', gone: false }; H.bullets.set(b, m); }
      if (m.gone) return;
      pilots.forEach(u => { const d = Math.hypot(b.x - u.x, b.y - u.y); if (d < K.reach && d < m.d) { m.d = d; m.id = u.id; } });
      if (m.id) { const u = C.by[m.id], d = u ? Math.hypot(b.x - u.x, b.y - u.y) : 1e9; if (d > m.d + 1) { m.gone = true; if (m.d > K.floor) { const w = chatxhRole(C, m.id); if (w) chatxFire(S, 'near', { who: w }); } } }
    });
  }
}

// ---- the screens that are not a mission: the title's line and the ready room's exchange (pure: they read the save, P) ----
// the last mission the save has flown, '1.1' to '3.3' ('' when none): the title's line is for it
function chatxhLastMission(P) { const r = (P && P.results) || {}, f = typeof campFlownKey === 'function' ? campFlownKey() : ''; if (f && r[f]) return f; /* the mission flown last in this visit, a replay too (src/campaign.js; Troy, 18 Dec 2026); a page opened cold: the furthest one, as before */ const keys = Object.keys(r).filter(k => /^[123]\.[123]$/.test(k)).sort(); return keys.length ? keys[keys.length - 1] : ''; }
// what happened last, for the ready room: 'lostpilot' (a ship lost), 'loss' (it took more than one try), 'perfect' (nothing lost, one try, two bonuses at least), else 'win'; '' with nothing flown yet (no exchange on a first visit)
function chatxhLast(P) { const k = chatxhLastMission(P); if (!k) return ''; const r = P.results[k] || {}; if ((r.lost | 0) > 0) return 'lostpilot'; if ((r.tries | 0) > 1) return 'loss'; return (r.bonuses || []).length >= 2 ? 'perfect' : 'win'; }
// the title's one changing line: { who, name, text } for the last mission flown, or null (switch off, nothing flown, chatter Off)
function chatxhTitle(P) {
  if (typeof chatxOn !== 'function' || !chatxOn() || typeof chatxPick !== 'function') return null; const m = chatxhLastMission(P); if (!m) return null;
  const r = chatxPick(chatxNew(), 'title', { mission: m }), l = r ? chatxLines(r)[0] : null; return l ? { who: l.who, name: l.name, text: l.text } : null;
}
// the ready room's exchange: the lines [{ who, name, text, ... }] for what happened last, or null
function chatxhReady(P) {
  if (typeof chatxOn !== 'function' || !chatxOn() || typeof chatxPick !== 'function') return null; const last = chatxhLast(P); if (!last) return null;
  if (typeof storyfixAfter11 === 'function' && storyfixAfter11(P)) return null; // THE STORY FIXES (src/storyfix.js): no "Clean run. Nobody scratched." when mission 1.1 of the new story has just been won (Blake died): the room's own line says it
  if (typeof storyfixAfter12 === 'function' && storyfixAfter12(P)) return null; // (and none of the cheerful ones when 1.2 has just been won: the room is quiet)
  if (typeof storyjoinQuiet === 'function' && storyjoinQuiet(P)) return null; // (nor after Missions 3 and 4 of the joined story: src/storyjoin.js)
  const r = chatxPick(chatxNew(), 'ready', { ev: 'ready', last, mission: '*' }); return r ? chatxLines(r) : null;
}
