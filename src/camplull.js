// ---------- RADIO CHATTER IN THE DEAD AIR of a story mission (Troy, 18 Dec 2026, by voice). PRIVATE: PLAY LANE ONLY, like the story it belongs to ----------
// Troy: "I'm open to also revising the corridor conversations and making that either replace some of the chatter in the ships... at the end or in the middle of a mission, it just sits there. It's kind of dead air."
// So the pilots, the cruiser, the escorts and Deck Control TALK in the quiet stretches of a story mission, a few short lines at a time, in the radio strip at the top centre (src/campxchatdraw.js). Two kinds of row (src/camplulldata.js):
//   react   a line or two about what just happened, said in the first calm moment after it (a pilot's hull was hit, a kill, the runner caught or away, the transport left exposed, a mend beside the cruiser, the rocks, the last hostile down)
//   beat    a character moment of two to four lines in a long lull (what each wants, small history between them), drawn from the corridor scenes (src/corrscripts.js): each belongs to one part of its mission (`phase`)
// TEXT ONLY: nothing is recorded and nothing is spoken. A line is shown the way a wingman's bark is (src/campbarks.js: the view carries bark: true, so the voice is never asked for a recording). The words are content/text/camplull.md (camp.lull.*).
// THE RULES (the scheduler, campLullTick):
//   1  only in the calm: no line while a hostile ship is within CAMPLULL.range px of the fighter he flies, the cruiser, the transport or a pilot who speaks in the row, or a torpedo is flying, and none while anything else is speaking: a scene of the story on stage or waiting, the hail, a
//      cinematic, an act, a voiced line or a short call (the scene's `busy`), a key hint that asks for a key now (the others for their first CAMPLULL.hint.fresh ms)
//   2  it never holds the story up: a row starts only when ALL of it fits before the next scene of the story is due, as far as that can be read ahead (campLullRoom reads the flow's own table and clock; a scene that waits
//      on the fight or a place on the road cannot be, and cuts the row: rule 5)
//   3  at least CAMPLULL.gap ms from the end of one to the start of the next, and CAMPLULL.settle ms of calm first
//   4  each row once a mission (so each line at most once); a row that was cut is not said again
//   5  cut AT ONCE when rule 1 breaks (a fight starts, the story speaks): the strip is empty on that tick
//   6  no light line for CAMPLULL.sober ms after one of ours is lost (a row marked light: true)
// It only READS the battle (C): it never writes to it, never uses its random numbers and has no clock but the battle's (C.t), so a fight, a bot table and the economy are the same with it on or off (tests/camplull.mjs pins that).
// Which row is next is its place in the table: nothing is drawn by chance.
// THE SWITCH: CAMP.flags.lullchat (ON), ?lullchat=0 in the address for off. It is shown in the characters' radio strip, so their switch (CAMP.flags.chatter, ?chatter=0) and the Settings row Chatter: Off turn it off too.
//   campLullOn(C)            is it on for this battle          campLullNew()            a fresh state, once a mission (the scene keeps it in the exchanges' state: src/campxchat.js chatxNew, S.lull)
//   campLullHear(L, C, e)    one sim event (a kill, a loss)     campLullTick(L, C, busy)  once a frame: the line up now { id, i, n, who, name, squad, ship, text, t0, ms, bark, lull } or null
//   campLullCalm(L, C, busy) '' when a line may be said, else why not ('fight', 'story', 'voice', 'hint', 'over')          campLullRoom(C)   seconds until the story's next scene is due (Infinity: none known)
//   campLullPhase(C)         the part of the mission (Mission 1: 'out', 'pimaway', 'ambush', 'hush', 'mercs', 'end'; 2: the scene that ended last; 3: its own phase)   campLullMission(C)   'm1' | 'm2' | 'm3' | ''
//   campLullCheck(rows, text)  the problems of the table, as strings (the test and the load use it)                       campLullDur(row)   ms a row takes
const CAMPLULL = {
  addr: 'lullchat', memo: { s: null, v: null }, forced: null,   // the address's name for the switch; the address read once per change; forced: a test's true or false (null: the address, then the table)
  gap: 12000, settle: 500, margin: 100,                         // ms from the end of one row to the start of the next; ms of calm before one starts; ms a row must end before the story's next scene
  range: 1800,                                                  // px: a hostile ship this near any ship of ours is a fight
  fresh: 25000,                                                 // ms a moment waits for a calm stretch: older, it is not "what just happened" and is dropped
  sober: 60000,                                                 // ms after one of ours is lost in which no light row is said
  line: { base: 1100, word: 170 }, maxWords: 14, maxLines: 4,   // ms a line is up: a base and a share for each word; no line over 14 words, no row over 4 lines
  hurt: { me: 0.6, again: 20000 }, freighter: 0.6, mend: 3,     // the share of his hull under which the fighter he flies is spoken of; ms before the same pilot's hit is a moment again; the transport's hull share; s he has been mended beside the cruiser
  rock: { pass: 45, clear: 140, speed: 200 },                   // a close pass: within this many px of a rock's edge at this speed or more and no hit, noted when he is this far clear of it
  hint: { now: ['pim', 'run', 'heal', 'nest', 'cruiser'], fresh: 5000 },   // key hints that ask for a key now (no line while one is up); any other holds the radio for its first ms
  cast: {                                                       // who speaks. The four of the exchanges (src/campxchat.js CHATX.cast) keep their names and ships; the rest are named here: key (their shown name), unit (the story's name for their ship)
    vance: { key: 'camp.lull.name.vance', unit: 'Vance' }, deck: { key: 'camp.lull.name.deck', ship: true }
  }
};

// ---- the switch ----
function campLullAddrVal() {
  try {
    const s = typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '', M = CAMPLULL.memo; if (M.s === s) return M.v;
    let v = null; s.replace(/^[?#]/, '').split('&').forEach(p => { const eq = p.indexOf('='), k = (eq < 0 ? p : p.slice(0, eq)).trim().toLowerCase(); if (k === CAMPLULL.addr) v = typeof addrSwitch === 'function' ? addrSwitch(eq < 0 ? '' : p.slice(eq + 1)) : !/^(0|off|no|false)$/i.test(p.slice(eq + 1)); });
    M.s = s; M.v = v; return v;
  } catch (e) { return null; }
}
function campLullSet(on) { CAMPLULL.forced = on === null || on === undefined ? null : !!on; }   // the tests' and the tools' way
function campLullFlag() {
  if (CAMPLULL.forced !== null) return CAMPLULL.forced;
  const a = campLullAddrVal(); if (a !== null) return a;
  return typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.lullchat === true;
}
function campLullMission(C) {   // the story's missions only
  const M = C && C.m1; if (!M) return '';
  if (M.m4 || M.m5) return '';
  if (M.m2) return 'm2'; if (M.m3) return 'm3';
  return C.level === 1 && C.L && C.L.id === 'escort' ? 'm1' : '';
}
const campLullOn = C => campLullFlag() && typeof chatxOn === 'function' && chatxOn() && !(typeof chatterMode === 'function' && chatterMode() === 'off') && campLullMission(C) !== '';

// ---- the rows ----
const campLullRows = () => (typeof CAMPLULL_ROWS !== 'undefined' && Array.isArray(CAMPLULL_ROWS) ? CAMPLULL_ROWS : []);
const campLullWords = t => String(t || '').trim().split(/\s+/).filter(Boolean).length;
const campLullText = key => (typeof uiText === 'function' ? uiText(key) : key);
const campLullLineMs = text => CAMPLULL.line.base + CAMPLULL.line.word * campLullWords(text);
const campLullDur = row => (row.lines || []).reduce((a, l) => a + campLullLineMs(campLullText(l[1])), 0);
const campLullRole = who => (typeof CHATX === 'object' && CHATX.cast[who]) || CAMPLULL.cast[who] || null;
function campLullCheck(rows, text) {
  const out = [], T = text || campLullText, seen = {}, keys = {};
  (rows || []).forEach((r, k) => {
    const id = r && r.id ? String(r.id) : '#' + k, bad = m => out.push(id + ': ' + m);
    if (!r || !r.id || !/^[a-z0-9-]+$/.test(r.id)) bad('id must be lower case letters, digits and dashes');
    if (seen[id]) bad('id used twice'); seen[id] = true;
    if (!r || ['m1', 'm2', 'm3'].indexOf(r.mission) < 0) bad('mission must be m1, m2 or m3');
    if (r && r.kind === 'react') { if (!r.on || typeof r.on.ev !== 'string' || !r.on.ev) bad('a react row needs on.ev'); if (r.phases !== undefined && !Array.isArray(r.phases)) bad('phases must be a list'); }
    else if (r && r.kind === 'beat') { if (typeof r.phase !== 'string' || !r.phase) bad('a beat needs its phase'); if (!r.lines || r.lines.length < 1) bad('a beat needs lines'); }
    else bad('kind must be react or beat');
    if (!r || !Array.isArray(r.lines) || !r.lines.length) { bad('has no lines'); return; }
    if (r.lines.length > CAMPLULL.maxLines) bad('has ' + r.lines.length + ' lines, at most ' + CAMPLULL.maxLines);
    r.lines.forEach((l, i) => {
      if (!Array.isArray(l) || l.length !== 2) { bad('line ' + (i + 1) + ' must be [who, key]'); return; }
      if (!campLullRole(l[0])) bad('line ' + (i + 1) + ': nobody is called ' + l[0]);
      if (l[1] !== 'camp.lull.' + r.id + '.' + (i + 1)) bad('line ' + (i + 1) + ': its key must be camp.lull.' + r.id + '.' + (i + 1));
      if (keys[l[1]]) bad('line ' + (i + 1) + ': the key ' + l[1] + ' is used twice'); keys[l[1]] = true;
      const w = T(l[1]); if (!w || w === l[1]) bad('line ' + (i + 1) + ': no words for ' + l[1]); else if (campLullWords(w) > CAMPLULL.maxWords) bad('line ' + (i + 1) + ' has ' + campLullWords(w) + ' words, at most ' + CAMPLULL.maxWords);
    });
  });
  return out;
}

// ---- who is here to speak ----
function campLullHere(C, who) {
  if (typeof CHATX === 'object' && CHATX.cast[who]) return who === 'arjun' ? !!(C.carrier && C.carrier.hp > 0) : (typeof chatxHere === 'function' ? chatxHere(C, who) : true);
  const c = CAMPLULL.cast[who]; if (!c) return false;
  if (c.ship) return !!(C.carrier && C.carrier.hp > 0);
  const u = typeof m1storyUnit === 'function' ? m1storyUnit(C, c.unit) : null; return !!u && u.hp > 0;
}
const campLullCast = (C, row) => row.lines.every(l => campLullHere(C, l[0]));
function campLullNeeds(C, need) {   // a row's own condition, by name
  const M = C.m1 || {}, P = M.pim;
  if (need === 'pimaway') return !!P && P.st === 'away';
  if (need === 'pimhere') return !P || P.st !== 'away';
  if (need === 'guarding') return !(M.dep && M.dep.exposed);   // the cruiser is back on the transport
  if (need === 'nearcruiser') { const me = C.cockpit && C.by ? C.by[C.cockpit.id] : null, c = C.carrier; return !!me && !!c && c.hp > 0 && typeof M1DEPLOY === 'object' && Math.hypot(me.x - c.x, me.y - c.y) <= M1DEPLOY.heal.range; }
  return true;
}

// ---- the calm ----
// THE FIGHT: a torpedo in flight, or a hostile ship within range of the fighter he flies, the cruiser or the transport (the ones the player is with; her escorts fly wide of her, and one of the miner's pirates passing them is not his fight), or of a pilot who speaks in the row (`row`: a pilot in a fight of
// his own far away, Pim at the miner, does not chat; the others may)
function campLullSpeakerShips(C, row) {
  const out = []; if (!row) return out;
  row.lines.forEach(l => { const x = typeof CHATX === 'object' && CHATX.cast[l[0]], c = CAMPLULL.cast[l[0]];
    if (x && x.squad) C.ships.forEach(u => { if (u.team === 'earth' && u.kind === 'fighter' && u.squad === x.squad && u.hp > 0 && !u.docked && out.indexOf(u) < 0) out.push(u); });
    else if (c && c.unit && typeof m1storyUnit === 'function') { const u = m1storyUnit(C, c.unit); if (u && u.hp > 0 && out.indexOf(u) < 0) out.push(u); } });
  return out;
}
function campLullOurs(C, row) {
  const me = C.cockpit && C.by ? C.by[C.cockpit.id] : null, out = C.ships.filter(u => u.hp > 0 && !u.docked && (u === me || u.kind === 'freighter'));
  if (C.carrier && C.carrier.hp > 0 && out.indexOf(C.carrier) < 0) out.push(C.carrier);
  campLullSpeakerShips(C, row).forEach(u => { if (out.indexOf(u) < 0) out.push(u); });
  return out;
}
function campLullFight(C, row) {
  const R = CAMPLULL.range, ours = campLullOurs(C, row);
  if ((C.torpedoes || []).some(t => t && t.hp > 0)) return true;
  return C.ships.some(u => u.team === 'alien' && u.hp > 0 && !u.farContact && ours.some(o => Math.hypot(u.x - o.x, u.y - o.y) < R));
}
function campLullStory(C) {   // the story is speaking, or about to: a scene on stage or waiting its turn, the hail and its quiet, a cinematic, an act
  const M = C.m1; if (!M) return false;
  if ((C.m1scene && !C.m1scene.done) || (C.m1cine && C.m1cine.on) || C.ceasefire) return true;
  if (M.hail === 'quiet' || M.hail === 'scene' || M.hail === 'charge') return true;
  if (M.act && M.act !== 'done') return true;
  if (M.burn === 'run') return true;
  const F = M.flow; return !!F && (!!F.cur || F.q.length > 0);
}
function campLullHint(C) {   // a key hint of Mission 1's deploying is up (src/m1deploy.js): one that asks for a key now holds the radio; another, for its first seconds
  const D = C.m1 && C.m1.dep, H = D && D.hint; if (!H) return false;
  return CAMPLULL.hint.now.indexOf(H.id) >= 0 || C.t - H.at < CAMPLULL.hint.fresh;
}
function campLullCalm(L, C, busy) {
  if (C.result) return 'over';
  if (campLullStory(C)) return 'story';
  if (busy) return 'voice';
  if (campLullFight(C, L && L.cur ? L.cur.row : null)) return 'fight';
  if (campLullHint(C)) return 'hint';
  return '';
}
// seconds until the story's next scene (or the wave a scene's end brings) is due, as far as the flow's own table says: a row starts only when all of it fits. Infinity when nothing known is coming
function campLullRoom(C) {
  const M = C.m1, F = M && M.flow; if (!F || typeof m1flowT !== 'function' || typeof m1flowClock !== 'function') return Infinity;
  const T = m1flowT(C), sec = m1flowClock(C), hostile = (T.hostiles || (typeof m1flowHostiles === 'function' ? m1flowHostiles : () => false))(C); let room = Infinity;   // (hostile: the flow's own word for "not clear")
  const look = (sc, done) => {
    if (done) return; const w = sc.when || {}; let from = 0;
    if (w.after != null) { if (F.endAt[w.after] == null) return; from = F.endAt[w.after]; }
    if (w.beat || w.ambush) { const i = typeof m1flowRow === 'function' ? m1flowRow(C, w) : -1, st = i >= 0 && C.waves ? C.waves[i] : null; if (!st || !st.started) return; from = st.at; }
    if (w.lane != null || w.kills != null || w.test) return;   // (a place on the road, a count, a test of the mission's own: not a time anyone can read ahead)
    if (w.cue) { const at = C.cues && C.cues[w.cue]; if (at == null) return; from = Math.max(from, (at - (C.arrivedAt || 0)) / 1000); }
    if (w.fight) { if (M.hail !== 'fight' || M.fightAt == null) return; from = M.fightAt; }
    if (w.clear && hostile) return;
    if (w.after == null && !w.beat && !w.ambush && !w.cue && !w.fight && w.t == null) return;
    room = Math.min(room, Math.max(from + (w.secs || 0), w.t != null ? w.t : -Infinity) - sec);
  };
  (T.scenes || []).forEach(sc => look(sc, !!F.done[sc.id])); (T.fires || []).forEach(fr => look(fr, !!F.fired[fr.id]));
  if (M.hail === 'fight' && !M.act && M.fightAt != null && typeof M1ACTS === 'object' && !M.m2 && !M.m3) {   // Mission 1's cost: a few seconds after the last mercenary is down, or by its clock (src/m1long.js m1longCost)
    const K = typeof M1LONG === 'object' && typeof m1longOn === 'function' && m1longOn(C) ? M1LONG.mercs : null, Lg = M.long;
    room = Math.min(room, M.fightAt + (K ? K.costAt : M1ACTS.costAt) - sec);
    if (K && Lg && Lg.clearAt != null) room = Math.min(room, K.lull - (C.t - Lg.clearAt) / 1000);
  }
  return room;
}
// the part of the mission the beats belong to
function campLullPhase(C) {
  const M = C.m1, mis = campLullMission(C); if (!M) return '';
  if (M.act && M.act !== 'done') return 'end';
  if (mis === 'm1') {
    if (M.act === 'done') return 'end';
    if (M.hail === 'fight') return 'mercs';
    if (M.hail === 'quiet' || M.hail === 'scene' || M.hail === 'charge') return 'hush';
    if (M.amb >= 0 && C.waves && C.waves[M.amb] && C.waves[M.amb].started) return 'ambush';
    return M.flow && M.flow.done.miner ? 'pimaway' : 'out';
  }
  if (mis === 'm2') { const F = M.flow, T = typeof m1flowT === 'function' ? m1flowT(C) : null; let ph = '', at = -1; if (F && T) (T.scenes || []).forEach(sc => { const e = F.endAt[sc.id]; if (e != null && e >= at) { at = e; ph = sc.id; } }); return ph; }   // Mission 2: the scene of the story that ended last ('ceres', 'leaves'...)
  if (mis === 'm3') return String(M.ph || '');   // Mission 3: its own phases (src/m3story.js: ring1, hide, ring2, station...)
  return '';
}

// ---- the state, and what just happened ----
function campLullNew() { return { used: {}, cur: null, view: null, lastEnd: -1e9, calmAt: null, pend: [], soberAt: -1e9, w: { hp: {}, hurtAt: {}, run: '', exposed: false, healed: 0, rocks: 0, near: null, fr: false, foes: 0 }, log: [], cuts: 0, why: '' }; }
const campLullNote = (L, C, ev, who) => { L.pend = L.pend.filter(m => !(m.ev === ev && m.who === (who || ''))); L.pend.push({ ev, who: who || '', at: C.t }); };
const campLullRoleOf = (C, id) => { const u = id && C.by ? C.by[id] : null; return u && u.team === 'earth' && u.kind === 'fighter' && u.squad && typeof chatxRoleOf === 'function' ? chatxRoleOf(u.squad) : ''; };
function campLullHear(L, C, e) {
  if (!L || !C || !e || !campLullOn(C)) return;
  if (e.type === 'boom' && e.team === 'alien') { const w = campLullRoleOf(C, e.by); if (w) campLullNote(L, C, 'kill', w); }
  else if (e.type === 'boom' && (e.team === 'earth' || e.kind === 'bodyguard' || e.kind === 'freighter' || e.kind === 'miner')) { L.soberAt = C.t; L.pend = []; }   // one of ours is lost: nothing light for a while, and what was waiting to be said is not said
}
function campLullWatch(L, C) {   // the moments nobody sends an event for, read from the battle each tick
  const W = L.w, K = CAMPLULL, t = C.t, me = C.cockpit && C.by ? C.by[C.cockpit.id] : null, M = C.m1 || {}, D = M.dep || null;
  const rocked = !!D && (D.rockHits | 0) > W.rocks;
  C.ships.forEach(u => {   // a pilot's hull was hit
    if (u.team !== 'earth' || u.kind !== 'fighter' || !(u.hp > 0) || !u.squad) return; const was = W.hp[u.id]; W.hp[u.id] = u.hp;
    if (was === undefined || u.hp >= was - 0.01 || (rocked && u === me)) return; const who = campLullRoleOf(C, u.id); if (!who) return;
    if (u === me && u.hp >= (u.maxHp || u.hp) * K.hurt.me) return;   // (the one he flies: only when it is bad; he can see his own hull)
    if (t - (W.hurtAt[who] === undefined ? -1e9 : W.hurtAt[who]) < K.hurt.again && L.pend.some(m => m.ev === 'hurt' && m.who === who)) { L.pend.forEach(m => { if (m.ev === 'hurt' && m.who === who) m.at = t; }); return; }
    W.hurtAt[who] = t; campLullNote(L, C, 'hurt', who);
  });
  if (!W.miner && C.cues && C.cues.minerdied != null) { W.miner = true; L.soberAt = t; L.pend = []; }   // (the miner Pim went for is dead)
  const foes = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.farContact).length;
  if (W.foes > 0 && foes === 0 && campLullPhase(C) === 'mercs') campLullNote(L, C, 'clear', '');   // the last of them is down
  W.foes = foes;
  const f = C.by ? C.by['freighter-t1'] : null; if (f && f.hp > 0 && !W.fr && f.hp < (f.maxHp || f.hp) * K.freighter) { W.fr = true; campLullNote(L, C, 'freighter', ''); }
  if (!D) return;
  if (rocked) { W.rocks = D.rockHits | 0; W.near = null; campLullNote(L, C, 'rockhit', ''); }
  const st = D.run ? D.run.st : ''; if (st !== W.run) { if (st === 'caught' || st === 'gone') campLullNote(L, C, st === 'caught' ? 'runcaught' : 'rungone', ''); W.run = st; }
  if (D.exposed) { W.exposed = true; campLullNote(L, C, 'exposed', ''); } else if (W.exposed) W.exposed = false;   // (while she is away the moment stays new: it is said when she is back, or in the first calm)
  if ((D.healedMe || 0) > W.healed) { if ((D.healedMe || 0) >= K.mend) campLullNote(L, C, 'mend', ''); W.healed = D.healedMe || 0; }
  if (me && me.kind === 'fighter' && me.hp > 0 && D.rocks && D.rocks.length) {   // a close pass through the rocks: near one at speed, then clear of it with no hit
    let best = 1e9; for (const q of D.rocks) { const d = Math.hypot(me.x - q.x, me.y - q.y) - q.r - (me.r || 12); if (d < best) best = d; }
    const sp = Math.hypot(me.vx || 0, me.vy || 0);
    if (best < K.rock.pass && sp >= K.rock.speed) W.near = t; else if (W.near != null && best > K.rock.clear) { if (t - W.near < 4000) campLullNote(L, C, 'rockpass', ''); W.near = null; }
  }
}

// ---- the scheduler ----
function campLullPick(L, C) {
  const mis = campLullMission(C), t = C.t, room = campLullRoom(C) * 1000 - CAMPLULL.margin, sober = t - L.soberAt < CAMPLULL.sober, rows = campLullRows(), ph = campLullPhase(C);
  const ok = r => !(typeof lessPraiseLull === 'function' && lessPraiseLull(C, r)) && !(typeof m12leanLull === 'function' && m12leanLull(r)) && r.mission === mis && !L.used[r.id] && !(sober && r.light) && (!r.phases || r.phases.indexOf(ph) >= 0) && (!r.needs || campLullNeeds(C, r.needs)) && campLullCast(C, r) && campLullDur(r) <= room && !campLullFight(C, r);
  L.pend = L.pend.filter(m => t - m.at <= CAMPLULL.fresh);
  for (let k = L.pend.length - 1; k >= 0; k--) {   // what just happened first, the newest first
    const m = L.pend[k], row = rows.find(r => r.kind === 'react' && r.on.ev === m.ev && (!r.on.who || r.on.who === m.who) && ok(r));
    if (row) { L.pend.splice(k, 1); return row; }
  }
  return rows.find(r => r.kind === 'beat' && r.phase === ph && ok(r)) || null;
}
function campLullLines(row) {
  return row.lines.map(l => { const x = typeof CHATX === 'object' && CHATX.cast[l[0]], c = CAMPLULL.cast[l[0]], text = campLullText(l[1]);
    return { who: l[0], key: l[1], name: x ? (typeof chatxName === 'function' ? chatxName(l[0]) : l[0]) : campLullText(c.key), squad: x ? x.squad : null, ship: x ? l[0] === 'arjun' : !!c.ship, text, ms: campLullLineMs(text) }; });
}
function campLullTick(L, C, busy) {
  if (!L) return null;
  if (!C || !campLullOn(C)) { L.cur = null; L.view = null; return null; }
  campLullWatch(L, C);
  const t = C.t, why = campLullCalm(L, C, !!busy); L.why = why;
  if (why) L.calmAt = null; else if (L.calmAt === null) L.calmAt = t;
  if (L.cur && why) { L.cur = null; L.view = null; L.lastEnd = t; L.cuts++; L.log.push({ t, cut: why }); return null; }   // cut at once
  if (L.cur) {
    let a = L.cur.t0, i = 0; const Ls = L.cur.lines; while (i < Ls.length && t >= a + Ls[i].ms) { a += Ls[i].ms; i++; }
    if (i >= Ls.length) { L.cur = null; L.view = null; L.lastEnd = t; return null; }
    if (i !== L.cur.i) { L.cur.i = i; L.log.push({ t, id: L.cur.row.id, i, who: Ls[i].who, key: Ls[i].key }); }
    const l = Ls[i]; return (L.view = { id: 'lull-' + L.cur.row.id, i, n: Ls.length, who: l.who, name: l.name, squad: l.squad, ship: l.ship, text: l.text, t0: a, ms: l.ms, bark: true, lull: true });
  }
  L.view = null;
  if (why || t - L.calmAt < CAMPLULL.settle || t - L.lastEnd < CAMPLULL.gap) return null;
  const row = campLullPick(L, C); if (!row) return null;
  if (typeof lessPraiseSaid === 'function') row.lines.forEach(l => lessPraiseSaid(C, l[1])); // (counted: src/lesspraise.js)
  const Ls = campLullLines(row), l = Ls[0]; L.used[row.id] = true; L.cur = { row, t0: t, lines: Ls, i: 0 }; L.log.push({ t, id: row.id, i: 0, who: l.who, key: l.key });
  return (L.view = { id: 'lull-' + row.id, i: 0, n: Ls.length, who: l.who, name: l.name, squad: l.squad, ship: l.ship, text: l.text, t0: t, ms: l.ms, bark: true, lull: true });
}
