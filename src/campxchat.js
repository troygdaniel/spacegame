// ---------- The characters' exchanges: a SHOWN-ONLY dialogue layer (card space-game-chatter-engine; BRIEF 19 of the cloud session, the design is docs/characters.html; Troy, 28 Nov 2026) ----------
// Three pilots and the cruiser's voice talk to the Commander a few words at a time, in exchanges of one to three lines. This file is the pure half (no Phaser; tests/campxchat.mjs runs it in Node): the switch, the budget that decides when an
// exchange may start and when it is dropped, the pool of exchanges a mission draws from, and the hooks that turn what happens in the fight into a moment. src/campxchatdata.js holds the exchanges (the rows the content card fills), content/text/campxchat.md
// their words, src/campxchatdraw.js draws them (the radio mark over the speaker, the words in the radio strip at the top centre, the speaker's number in the W row lit). Everything is behind ONE switch, ON by default since card space-game-chatter-look3d-default-on (Troy, 29 Nov 2026): CAMP.flags.chatter in the table, ?chatter=0 in the address for off (?chatter=1 for on); the Settings row Chatter (On, Quiet, Off: src/campchatter.js) is the player's: Off shows none. With the switch off, every function here answers
// null or false and the game is what it was. SHOWN ONLY: no audio, no text-to-speech, nothing in the voice pack for these lines; today's short spoken calls (src/campchatter.js) stay as they are and never start while an exchange is up.
// The engine only READS the sim (C): it never writes to it and never uses its random numbers, so which exchange is drawn cannot change a fight (the draw is a hash of the mission and the count, in this file). Its clock is the sim's (C.t, ms).
//
//   THE BUDGET (docs/characters.html, as rules the game keeps): one exchange at a time; never while a voiced line, a warning or another exchange is up; a triggered exchange that cannot start within 3 s is DROPPED, not queued; at least 30 s between two
//   (the gap runs from the end of one; 45 s in 1.1); none while the cruiser's hull is falling fast or within 5 s of a wave, unless the exchange's own trigger is that moment; no line over 12 words, no exchange over 3 lines, about 2.5 s a line; each exchange
//   once a mission; nothing pauses play. The Settings row for chatter (On, Quiet, Off: src/campchatter.js chatterMode) covers them: Quiet doubles the gap (half as many), Off shows none.
//
//   THE ROWS (src/campxchatdata.js CHATX_EXCHANGES): { id (unique), mission ('1.1' to '3.3', or '*'), surface ('flight' by default; 'won' | 'lost' | 'ending' | 'ready' | 'title': drawn by their own screens, not by the flight's budget), on: { ev, ...fields }, lines: [[who, text key], ...] }, who: 'hale' | 'noor' | 'pim' | 'arjun'
//   THE MOMENTS (on.ev): 'quiet' { secs: 30 }  no hostile seen for that long, from the start or the last exchange       'kill' { who, nth }  that pilot's nth kill of the mission       'hit' { who, nth }  his fighter is hit
//     'take' { who } / 'give' { who }  you take / hand back his stick       'wave' { i }  a wave comes out of the dark (i: its place in the mission's row; none: any)       'say' { key }  after the computer says that line
//     'hull' { below }  the cruiser's hull share falls under it (0.6, 0.3...)       and any other name, fired by a hook of your own: chatxFire(S, 'near', { who: 'noor' }) and a row with on: { ev: 'near', who: 'noor' }
//   THE CALLS: chatxOn() / chatxSet(on)  the switch      chatxNew()  a fresh state (once a mission)      chatxHear(S, C, e)  one sim event (the scene calls it for every one)      chatxFire(S, name, ctx)  a moment of your own
//     chatxTick(S, C, busy)  once a frame: the exchange up now, { id, i, n, who, name, squad, ship, text, t0 } or null (busy: a voiced line or one of today's calls is up)      chatxUp(S)  is an exchange up      chatxName(role) / chatxNameOf(squad)  the characters' names
//     chatxPick(S, surface, ctx)  for a screen that is not the flight: the row for that surface and mission (ctx.mission, else the state's), once a mission, no budget; chatxLines(row)  its lines as they are shown
//     chatxCheck(rows)  the problems of a table of rows (the test and the load use it)      chatxMission(C)  '1.1'
const CHATX = {
  addr: 'chatter', value: '1',               // the address's name for the switch and the one value that turns it on (?chatter=1)
  memo: { s: null, v: null },                // the page's address (null: no word of it), read again only when it changed
  view: null,                                // the exchange's line that is up now (chatxTick sets it): what the screens that draw a speaker read (chatxSpeaking)
  forced: null,                              // chatxSet: true or false whatever the address says; null: the address
  gap: 30000, gapFirst: 45000, firstMission: '1.1', // ms from the end of one exchange to the start of the next; the first mission's
  quietK: 2,                                 // Quiet doubles the gap: half as many exchanges (On: as designed; Off: none)
  wait: 3000,                                // ms a triggered exchange may wait for a clear moment: then it is dropped
  hold: 2500,                                // ms of quiet after the computer says a line (a warning, a wave, the story): the radio's own hold (src/campchatter.js CHATTER.hold)
  waveHold: 5000,                            // ms after a wave comes out in which none starts, unless its moment is that wave
  fast: { drop: 0.05, secs: 4 },             // "the cruiser's hull is falling fast": this share of her hull lost within this many seconds (my reading of the page's words: 30 of 600 in 4 s)
  quiet: 30,                                 // s with no hostile seen that make a quiet stretch (a row's secs may say more)
  lineMs: 2500, maxWords: 12, maxLines: 3,   // about 2.5 s a line; no line over 12 words, no exchange over 3 lines
  cast: {                                    // who speaks: the name's text key (shown), and the squad whose fighter it is ('' for the cruiser's voice). Names are Troy's of 28 Nov 2026; they show only under ?chatter=1 until he approves the dialogue
    hale: { key: 'camp.xc.name.hale', squad: 'red' },      // flight lead: today's Wedge
    noor: { key: 'camp.xc.name.noor', squad: 'green' },    // second seat: today's Kara
    pim: { key: 'camp.xc.name.pim', squad: 'yellow' },     // the new one: today's Apollo
    arjun: { key: 'camp.xc.name.arjun', squad: '' }         // the cruiser's own computer
  },
  events: ['quiet', 'kill', 'hit', 'take', 'give', 'wave', 'say', 'hull']   // the moments the engine fires itself; any other name is a hook's own
};

// ---- the switch ----
function chatxAddrVal(search) { // what the address says (addrSwitch, src/common.js): null when ?chatter is not there or says nothing known, true for 1, on, yes, true or a bare ?chatter, false for 0, off, no, false; the last one counts
  try {
    const own = typeof search !== 'string', s = own ? (typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '') : search, M = CHATX.memo;
    if (own && M.s === s) return M.v;
    let v = null;
    s.replace(/^[?#]/, '').split('&').forEach(p => { const eq = p.indexOf('='), k = (eq < 0 ? p : p.slice(0, eq)).trim().toLowerCase(); if (k === CHATX.addr) v = addrSwitch(eq < 0 ? '' : p.slice(eq + 1)); }); // the last one counts
    if (own) { M.s = s; M.v = v; }
    return v;
  } catch (e) { return null; } // an address nobody can read says nothing: the table decides
}
const chatxAddr = search => chatxAddrVal(search) === true;   // ?chatter=1 (or on, yes, true) asks for it
function chatxSet(on) { CHATX.forced = on === null || on === undefined ? null : !!on; return chatxOn(); }   // the tests' and the tools' way
function chatxOn() { // a test's chatxSet, then the address (?chatter=1 or =0), then the table's switch (ON)
  if (CHATX.forced !== null) return CHATX.forced;
  const a = chatxAddrVal(); if (a !== null) return a;
  return typeof campFlag === 'function' && !!campFlag('chatter');
}

// ---- who ----
const chatxRoles = () => Object.keys(CHATX.cast);
const chatxRoleOf = squad => chatxRoles().find(r => squad && CHATX.cast[r].squad === squad) || '';           // 'red' -> 'hale'
const chatxName = role => { const c = CHATX.cast[role]; return c && typeof uiText === 'function' ? uiText(c.key) : ''; };        // 'hale' -> 'Hale'
const chatxNameOf = squad => { if (!chatxOn()) return ''; const r = chatxRoleOf(squad); return r ? chatxName(r) : ''; };       // 'red' -> 'Hale' with the switch on, '' off: a caller that shows a pilot's name asks this first
const chatxMission = C => C && C.level ? C.level + '.' + ((C.mission | 0) + 1) : '';

// ---- the rows ----
const chatxRows = () => (typeof CHATX_EXCHANGES !== 'undefined' && Array.isArray(CHATX_EXCHANGES) ? CHATX_EXCHANGES.filter(r => r.wing !== true || (typeof campBarkOn === 'function' && campBarkOn())) : []); // (a row of the wingmen's own, wing: true, exists only while their switch is on: src/campbarks.js)
const chatxWords = t => String(t || '').trim().split(/\s+/).filter(Boolean).length;
const CHATX_SURFACES = ['flight', 'won', 'lost', 'ending', 'ready', 'title'];
const chatxSurface = r => (r && r.surface) || 'flight';
// the problems of a table of rows, as strings: [] when every row keeps the page's rules (text is the function that gives a key's words: uiText)
function chatxCheck(rows, text) {
  const out = [], T = text || (typeof uiText === 'function' ? uiText : null), seen = {}, mis = /^([123]\.[123]|\*)$/;
  (rows || []).forEach((r, k) => {
    const id = r && r.id ? String(r.id) : '#' + k, bad = m => out.push(id + ': ' + m);
    if (!r || !r.id || !/^[a-z0-9-]+$/.test(r.id)) bad('id must be lower case letters, digits and dashes');
    if (seen[id]) bad('id used twice'); seen[id] = true;
    if (!mis.test(String(r && r.mission))) bad('mission must be 1.1 to 3.3 or *');
    const sf = chatxSurface(r); if (CHATX_SURFACES.indexOf(sf) < 0) bad('surface must be one of ' + CHATX_SURFACES.join(', '));
    if (sf === 'flight' && (!r || !r.on || typeof r.on.ev !== 'string' || !r.on.ev)) bad('on.ev (the moment) is missing');
    else if (r && r.on && r.on.ev !== undefined && (typeof r.on.ev !== 'string' || !/^[a-z][a-z0-9-]*$/.test(r.on.ev))) bad('on.ev is not a name');
    if (r && r.on && r.on.who && !CHATX.cast[r.on.who]) bad('on.who is not hale, noor, pim or arjun');
    if (!r || !Array.isArray(r.lines) || r.lines.length < 1) { bad('has no lines'); return; }
    if (r.lines.length > CHATX.maxLines) bad('has ' + r.lines.length + ' lines, at most ' + CHATX.maxLines);
    r.lines.forEach((l, i) => {
      if (!Array.isArray(l) || l.length !== 2) { bad('line ' + (i + 1) + ' must be [who, key]'); return; }
      if (!CHATX.cast[l[0]]) bad('line ' + (i + 1) + ': who ' + l[0] + ' is not hale, noor, pim or arjun');
      if (T) { const w = T(l[1]); if (w === l[1] || !w) bad('line ' + (i + 1) + ': no words for ' + l[1]); else if (chatxWords(w) > CHATX.maxWords) bad('line ' + (i + 1) + ' has ' + chatxWords(w) + ' words, at most ' + CHATX.maxWords); }
    });
  });
  return out;
}

// ---- the state: once a mission ----
function chatxNew() {
  return { fr: typeof campFrNew === 'function' ? campFrNew() : null, air: 0, bark: typeof campBarkNew === 'function' ? campBarkNew() : null, lull: typeof campLullNew === 'function' ? campLullNew() : null, used: {}, q: null, cur: null, view: null, lastEnd: -1e9, hold: -1e9, waveAt: -1e9, startAt: null, hostileAt: -1e9, quietAt: -1e9, drawn: 0, dropped: 0, shown: 0, count: { kill: {}, hit: {}, take: {}, give: {} }, hull: [], hullSeen: {}, C: null, now: 0 };
}
const chatxUp = S => !!(S && (S.cur || (S.fr && typeof campFrTalks === 'function' && campFrTalks(S.fr)))); // (a quick call of a dogfight just begun holds today's short calls too: src/campfightradio.js)
const chatxSpeaking = () => (chatxOn() && CHATX.view ? CHATX.view.squad : ''); // the squad whose fighter speaks now ('' for the cruiser's voice or nobody): the W row and the page HUD's ring light for it (src/campcorner.js, src/camppagehud.js)
// a hash for the draw: the same mission and the same count give the same pick, and the sim's random numbers are never used
function chatxHash(s) { let h = 2166136261; String(s).split('').forEach(ch => { h = Math.imul(h ^ ch.charCodeAt(0), 16777619); }); return h >>> 0; }

// does a row's moment fit what happened: ev is the name; the other fields of `on` are equal to the context's, except nth (the count), secs (a quiet stretch at least that long) and below (the hull share crossed)
function chatxMatch(on, name, ctx) {
  if (!on || on.ev !== name) return false;
  ctx = ctx || {};
  return Object.keys(on).every(k => {
    if (k === 'ev') return true;
    if (k === 'nth') return ctx.n === on.nth;
    if (k === 'secs') return (+ctx.for || 0) >= on.secs;
    return ctx[k] === on[k];
  }) && (name !== 'quiet' || (+ctx.for || 0) >= (on.secs || CHATX.quiet));
}

// is the character here to speak: a pilot has a fighter of his squad out (or the one the player flies), or one waiting in the bay or being mended; the cruiser's voice (no squad) always is. A pilot who was lost and has nothing in the bay to take his place does not
// speak (the game already drops him from the W list): bug day, 1 Dec 2026, "Pim to Hale. Ring two has four waiting." was shown and voiced with Pim shot down. With no battle behind the call (the title, the ready room) nobody is asked.
function chatxHere(C, who) {
  const c = CHATX.cast[who], sq = c ? c.squad : ''; if (!sq || !C || !C.ships || typeof campWingShips !== 'function') return true;
  const fl = C.cockpit && C.by ? C.by[C.cockpit.id] : null; if (fl && fl.squad === sq) return true;
  return campWingShips(C, sq).length > 0 || (typeof campWingDocked === 'function' && campWingDocked(C, sq).length > 0);
}
const chatxCast = (C, ex) => (ex.lines || []).every(l => chatxHere(C, l[0]));

// a moment: the rows that fit it, unused this mission, for this mission; one is drawn and waits for a clear moment (CHATX.wait) to start. Nothing already waiting or up is queued behind: the moment is dropped. Returns the row's id, or null
function chatxFire(S, name, ctx, delay) {
  const C = S && S.C; if (!S || !C || !chatxOn() || S.q || S.cur) return null;
  const mis = chatxMission(C), fits = chatxRows().filter(r => chatxSurface(r) === 'flight' && !S.used[r.id] && (r.mission === '*' || r.mission === mis) && chatxMatch(r.on, name, ctx) && chatxCast(C, r));
  if (!fits.length) return null;
  const row = fits[fits.length === 1 ? 0 : chatxHash(mis + ':' + S.drawn) % fits.length]; S.drawn++;
  const at = S.now + (delay | 0);
  S.q = { ex: row, at, from: at };
  return row.id;
}

// one sim event -> the moments the game fires: a kill by a pilot's fighter, a hit on one, the stick taken or given back, a wave, a line of the computer's (which also holds the radio)
function chatxHear(S, C, e) {
  if (!S || !C || !e || !chatxOn()) return;
  if (S.lull && typeof campLullHear === 'function') campLullHear(S.lull, C, e); // the chatter of the dead air in a story mission (src/camplull.js): a kill, a loss
  const fr = S.fr && typeof campFrHear === 'function' ? S.fr : null, quick = !!fr && campFrFight(fr, C); if (fr) campFrHear(fr, C, e); if (fr && typeof campOrdAckHear === 'function') campOrdAckHear(fr, C, e); /* (the pilot's own answer to an order: src/campordack.js) */ // the quick calls of a dogfight (src/campfightradio.js): while one is on they stand in for the wingmen's longer lines, but for those of its start and its end
  if (S.bark && typeof campBarkHear === 'function' && !(quick && e.type !== 'wave' && e.type !== 'end')) campBarkHear(S.bark, C, e); // the wingmen's own moments (src/campbarks.js): off unless their switch is on
  S.C = C; S.now = C.t;
  const squadOf = id => { const u = id && C.by ? C.by[id] : null; return u && u.team === 'earth' && u.kind === 'fighter' && u.squad ? chatxRoleOf(u.squad) : ''; };
  const bump = (k, who) => { S.count[k][who] = (S.count[k][who] | 0) + 1; return S.count[k][who]; };
  if (e.type === 'boom' && e.team === 'alien') { const w = squadOf(e.by); if (w) chatxFire(S, 'kill', { who: w, n: bump('kill', w) }); }
  else if (e.type === 'hit' && e.hull) { const w = squadOf(e.id); if (w) chatxFire(S, 'hit', { who: w, n: bump('hit', w) }); }
  else if (e.type === 'cockpit' && (e.stage === 'take' || e.stage === 'give')) { const w = squadOf(e.id); if (w) chatxFire(S, e.stage, { who: w, n: bump(e.stage, w) }); }
  else if (e.type === 'wave') { S.waveAt = C.t; chatxFire(S, 'wave', { i: e.i }); }
  else if (e.type === 'say') { S.hold = C.t + CHATX.hold; chatxFire(S, 'say', { key: e.key }, CHATX.hold); } // the computer's line first: the radio is held, and the moment's 3 s begin when the hold is over
}

// a screen that is not the flight (the won card, the lost card, the ending, the ready room, the title) draws its own exchange: the row for that surface and mission that fits ctx ({ mission: '1.1', ev, ...fields }), unused this mission, drawn by the same hash and marked used. No budget: the screen has no other radio to
// keep clear of. null when the switch is off, nothing fits, or the mode is Off. A row's `on` is optional there; when it has one, its fields (and ev, when the context gives one) must equal the context's.
function chatxPick(S, surface, ctx) {
  if (!S || surface === 'flight' || !chatxOn() || (typeof chatterMode === 'function' && chatterMode() === 'off')) return null; // (the flight has its budget: its rows come through chatxFire)
  ctx = ctx || {}; const mis = ctx.mission || chatxMission(S.C);
  const fits = chatxRows().filter(r => chatxSurface(r) === surface && !S.used[r.id] && (r.mission === '*' || r.mission === mis) && (!r.on || (r.on.ev === undefined || ctx.ev === undefined || r.on.ev === ctx.ev) && Object.keys(r.on).every(k => k === 'ev' || ctx[k] === r.on[k])) && chatxCast(S.C, r));
  if (!fits.length) return null;
  const row = fits[fits.length === 1 ? 0 : chatxHash(mis + ':' + surface + ':' + S.drawn) % fits.length]; S.drawn++; S.used[row.id] = true; S.shown++;
  return row;
}

// may the exchange start now, by the budget
function chatxCanStart(S, C, t, busy, ex) {
  const mode = typeof chatterMode === 'function' ? chatterMode() : 'on', first = chatxMission(C) === CHATX.firstMission;
  if (mode === 'off' || busy || C.result || t < S.hold) return false;
  if (!chatxCast(C, ex)) return false; // a pilot of the exchange was shot down while it waited: it is dropped after CHATX.wait, not said
  if (t - S.lastEnd < (first ? CHATX.gapFirst : CHATX.gap) * (mode === 'quiet' ? CHATX.quietK : 1)) return false;
  if (t - S.waveAt < CHATX.waveHold && ex.on.ev !== 'wave') return false;
  if (chatxHullFast(S, t) && ex.on.ev !== 'hull') return false;
  return true;
}
// has the cruiser lost CHATX.fast.drop of her hull within the last CHATX.fast.secs
function chatxHullFast(S, t) {
  const K = CHATX.fast, now = S.hull.length ? S.hull[S.hull.length - 1].v : 1;
  return S.hull.some(h => t - h.t <= K.secs * 1000 && h.v - now >= K.drop);
}
// the lines of a row as they are shown: [{ who, name, squad, ship, text }]
const chatxLines = ex => ex.lines.map(l => ({ who: l[0], name: chatxName(l[0]), squad: CHATX.cast[l[0]] ? CHATX.cast[l[0]].squad : '', ship: l[0] === 'arjun', text: typeof uiText === 'function' ? uiText(l[1]) : l[1] }));

// once a frame: the exchange up now, or null. It also keeps the watches the moments need (the cruiser's hull, a hostile seen, a quiet stretch) and starts the exchange that waits when the budget allows
function chatxTick(S, C, busy) { // an exchange first; when none is up, a wingman's own line (src/campbarks.js), which waits while an exchange is up or waiting and keeps an exchange waiting while it is up
  const fr = S && S.fr && typeof campFrTick === 'function' ? S.fr : null, air = fr ? Math.max(S.air | 0, busy && !S.airKnown ? 2 : 0) : 0; // (air: what else is on the radio, from the scene: campFrAir, src/campfightradiodraw.js)
  if (C && C.m1) { if (S) { S.view = null; S.q = null; } const q = fr ? campFrTick(fr, C, typeof m1flowBusy === 'function' && (m1flowBusy(C) || C.m1.hail === 'quiet' || (C.m1.flow && C.m1.flow.q.length)) ? 2 : air) : null;
    const lv = S && S.lull && typeof campLullTick === 'function' ? campLullTick(S.lull, C, !!busy || !!q || air > 0 || (!!fr && (fr.rows.length > 0 || campFrFight(fr, C)))) : null;   // THE CHATTER OF THE DEAD AIR (src/camplull.js, CAMP.flags.lullchat): text only, in the calm, never over a quick call or anything spoken
    return (CHATX.view = q || lv); } // (the quick calls give way to every scene of it) // Mission 1's new story (play lane, C.m1) has its own talk, on its own timeline (src/m1flow.js, card space-game-m1-timing): no cross-chat and no wingman's bark comes in it
  const bk = S && S.bark && typeof campBarkTick === 'function' ? S.bark : null;
  let v = chatxTick0(S, C, busy || (!!bk && campBarkUp(bk)) || (!!fr && fr.rows.length > 0));
  if (fr) { const q = campFrTick(fr, C, v || (bk && campBarkUp(bk)) ? 2 : air); if (!v) v = q; }
  if (!v && bk) v = campBarkTick(bk, C, busy || chatxUp(S) || !!S.q || (!!fr && campFrFight(fr, C)));
  CHATX.view = v; return v;
}
function chatxTick0(S, C, busy) {
  if (!S || !C || !chatxOn()) { if (S) S.view = null; return null; }
  S.C = C; const t = S.now = C.t; if (S.startAt === null) S.startAt = t;
  if (S.cur) { // an exchange is up: line by line, then done (the gap runs from here)
    const i = Math.floor((t - S.cur.t0) / CHATX.lineMs), L = S.cur.lines;
    if (i >= L.length) { S.lastEnd = t; S.cur = null; S.view = null; return null; }
    const l = L[i]; S.view = { id: S.cur.ex.id, i, n: L.length, who: l.who, name: l.name, squad: l.squad, ship: l.ship, text: l.text, t0: S.cur.t0 + i * CHATX.lineMs };
    return S.view;
  }
  S.view = null;
  if (C.carrier && C.carrier.maxHp > 0) { // the hull watch: a few seconds of history, and the first time it falls under a share a row asks for
    const v = Math.max(0, C.carrier.hp / C.carrier.maxHp); S.hull.push({ t, v }); while (S.hull.length && t - S.hull[0].t > 8000) S.hull.shift();
    chatxRows().forEach(r => { const b = chatxSurface(r) === 'flight' && r.on && r.on.ev === 'hull' ? +r.on.below : 0; if (b > 0 && v < b && !S.hullSeen[b]) { S.hullSeen[b] = true; chatxFire(S, 'hull', { below: b }); } });
  }
  if (typeof campAliens === 'function' && campAliens(C).some(u => !u.hold && !u.docked && (typeof campSeen !== 'function' || campSeen(C, u)))) S.hostileAt = t; // a hostile in sight breaks a quiet stretch
  const since = t - Math.max(S.startAt, S.hostileAt, S.lastEnd), tail =  chatxRows().some(r => chatxSurface(r) === 'flight' && r.on && r.on.ev === 'quiet');
  if (!S.q && tail && since >= CHATX.quiet * 1000 && t - S.quietAt >= 5000) { S.quietAt = t; chatxFire(S, 'quiet', { for: since / 1000 }); }
  if (S.q) {
    if (t - S.q.at > CHATX.wait) { S.q = null; S.dropped++; }            // it could not start in time: dropped, not queued
    else if (t >= S.q.from && chatxCanStart(S, C, t, busy, S.q.ex)) {
      const ex = S.q.ex; S.q = null; S.used[ex.id] = true; S.shown++; S.cur = { ex, t0: t, lines: chatxLines(ex) };
      const l = S.cur.lines[0]; S.view = { id: ex.id, i: 0, n: S.cur.lines.length, who: l.who, name: l.name, squad: l.squad, ship: l.ship, text: l.text, t0: t };
    }
  }
  return S.view;
}
