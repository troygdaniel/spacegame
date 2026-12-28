// ---------- Wingmen who talk back (card space-game-wingmen-talk-back; Troy, 6 Dec 2026, after Wing Commander, Star Fox and Homeworld; the sheets, the triggers and the sample lines are docs/WINGMEN.md) ----------
// Noor (calm, precise, dry) and Pim (eager, cheeky, nervous when it gets hard) say a short line about what just happened in the fight, and Hale (steady, brief) acknowledges. SHOWN ONLY, in the radio strip of the characters' exchanges
// (src/campxchatdraw.js): no recording, nothing spoken, no voice service. The words are content/text/campbarks.md, keys camp.bark.<who>.<moment>.<n>, a moment's variants numbered from 1 without a gap. This file is the pure half (no Phaser;
// tests/campbarks.mjs runs it in Node): the switch, the moments, the budget and the picker. src/campxchat.js calls it from its own once-an-event and once-a-frame doors, so a bark is shown the way an exchange is, and never over one.
// It only READS the sim (C): it never writes to it and never uses its random numbers (the variant is a hash of the mission and the count), so what is said cannot change a fight.
//
//   THE SWITCH: OFF in the shipped game until Troy says yes. CAMP.flags.wingtalk (every battle; N row 'Wingman chatter') or, in the Flight Lab only, CAMP.flags.labwings (ON; N row 'Wingman chatter (lab)'), as the target bars have their pair.
//     The address ?wingtalk=1 (or 0) says it whatever the table says. It needs the characters' switch (CAMP.flags.chatter) too, and the Settings row Chatter (src/campchatter.js): Quiet doubles the gap, Off says nothing.
//   THE MOMENTS (campBarkHear, one sim event each; a few are found by the tick): spot (a wave comes out), troykill (a kill by the fighter he flies), mykill (a kill by a wingman's own fighter), multi (two kills within 1.2 s: the Z volley),
//     hurt (a wingman's fighter is hit in the hull), cmdhurt (the fighter he flies is hit under half hull), shield (the computer says the cruiser's shields are low), dry (his fighter's pulse charge is empty), help (a wingman's hull is under 30
//     percent: a call for help, first in line), helpreply (Hale answers it), recall (the wing is called home), take / give (he takes another stick / hands it back: Hale), won / lost (the end of the mission)
//   THE BUDGET: one line at a time and at most one every 6 s (CAMPBARK.gap; Quiet 12 s), never over an exchange, a voiced line or one of today's short calls (busy); nothing in the first 8 s of a battle (the launch) or in heavy fire (five hull hits
//     on our ships within 3 s) except a call for help; a moment that cannot start within 5 s (help: 8 s) is DROPPED, not queued; a higher moment replaces a waiting lower one, a lower one never replaces; a line never repeats back to back;
//     nobody speaks for the ship he flies, or for a squad with nothing out and nothing in the bay.
//   THE CALLS: campBarkOn(C) the switch (C: the battle, for the lab's own; none: the ready room's)   campBarkNew() a fresh state, once a mission   campBarkHear(B, C, e) one sim event   campBarkTick(B, C, busy) once a frame: the line up now, or null
//     { id, i, n, who, name, squad, ship, text, t0, bark: true } (the shape of an exchange's view)   campBarkUp(B)   campBarkPool(who, moment) the lines of a moment   campBarkCheck(text) the problems of the words (the test uses it)
const CAMPBARK = {
  addr: 'wingtalk',                                   // the address's name for the switch (?wingtalk=1, 0 for off)
  memo: { s: null, v: null }, forced: null,           // the address read once per change; forced: a test's or a tool's true or false (null: the address, then the table)
  gap: 6000, quietK: 2,                               // ms between the starts of two lines; Quiet doubles it (Off says nothing)
  first: 8000,                                        // ms from the start of a battle in which only a call for help is said (the launch)
  wait: 5000, waitHelp: 8000,                         // ms a moment may wait for a clear radio before it is dropped (a call for help: longer); today's short calls hold the radio much of a fight, so it is patient
  fire: { n: 5, ms: 3000 },                           // heavy fire: this many hull hits on our ships within this many ms
  low: { help: 0.3, helpAgain: 20000, cmd: 0.5, cmdAgain: 15000, own: 8000 }, // the hull share a wingman calls for help under, and ms before he calls again; the share the flown fighter is told of, and ms before again; ms before a wingman says 'hurt' again
  multi: { n: 2, ms: 1200, again: 4000 },             // kills within ms that make a multi-kill, and ms before the next
  maxWords: 12,                                       // no line over twelve words (the radio strip's page)
  delay: { spot: 1500, troykill: 300, mykill: 300, multi: 300, hurt: 200, cmdhurt: 200, shield: 2800, dry: 300, help: 0, helpreply: 0, recall: 1500, take: 400, give: 400, won: 0, lost: 0 }, // ms from the moment to the line (the computer's own line goes first)
  prio: { help: 3, helpreply: 2, won: 2, lost: 2, spot: 1, multi: 1, hurt: 1, cmdhurt: 1, shield: 1, recall: 1, troykill: 0, mykill: 0, dry: 0, take: 0, give: 0 }, // who may replace whom while it waits
  who: {                                              // who may say a moment, in the order the one quiet longest is chosen (a moment of one wingman's own names him: ctx.who)
    spot: ['noor', 'pim'], troykill: ['noor', 'pim'], multi: ['noor', 'pim'], cmdhurt: ['noor', 'pim'], shield: ['noor', 'pim'], dry: ['noor', 'pim'], recall: ['hale', 'noor', 'pim'],
    take: ['hale'], give: ['hale'], helpreply: ['hale'], won: ['noor', 'pim', 'hale'], lost: ['noor', 'pim']
  },
  moments: ['spot', 'troykill', 'mykill', 'multi', 'hurt', 'cmdhurt', 'shield', 'dry', 'help', 'helpreply', 'recall', 'take', 'give', 'won', 'lost'] // every moment there is
};

// ---- the switch ----
function campBarkAddrVal(search) { // what the address says: null when ?wingtalk is not there, true for 1, on, yes, true or a bare ?wingtalk, false for 0, off, no, false; the last one counts
  try {
    const own = typeof search !== 'string', s = own ? (typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '') : search, M = CAMPBARK.memo;
    if (own && M.s === s) return M.v;
    let v = null;
    s.replace(/^[?#]/, '').split('&').forEach(p => { const eq = p.indexOf('='), k = (eq < 0 ? p : p.slice(0, eq)).trim().toLowerCase(); if (k === CAMPBARK.addr) v = addrSwitch(eq < 0 ? '' : p.slice(eq + 1)); });
    if (own) { M.s = s; M.v = v; }
    return v;
  } catch (e) { return null; } // an address nobody can read says nothing: the table decides
}
function campBarkSet(on) { CAMPBARK.forced = on === null || on === undefined ? null : !!on; return campBarkOn(); } // the tests' and the tools' way
function campBarkOn(C) { // a test's campBarkSet, then the address, then the table: wingtalk (every battle), or labwings in the Flight Lab; the characters' own switch must be on too
  if (typeof chatxOn === 'function' && !chatxOn()) return false;
  if (CAMPBARK.forced !== null) return CAMPBARK.forced;
  const a = campBarkAddrVal(); if (a !== null) return a;
  return typeof campFlag === 'function' && (campFlag('wingtalk') || (!!C && !!C.lab && campFlag('labwings')));
}

// ---- the words ----
const campBarkKey = (who, moment, n) => 'camp.bark.' + who + '.' + moment + '.' + n;
function campBarkPool(who, moment) { // the keys of a moment's lines for one wingman, from 1 up to the first gap
  const out = [], T = typeof uiText === 'function' ? uiText : null; if (!T) return out;
  for (let i = 1; i < 30; i++) { const k = campBarkKey(who, moment, i); if (T(k) === k) break; out.push(k); }
  return out;
}
// the problems of the words, as strings: [] when every key of the family is in a pool, no line is over the limit, no wingman says one line twice and no pool has a gap (text: the function that gives a key's words)
function campBarkCheck(text) {
  const out = [], T = text || (typeof uiText === 'function' ? uiText : null); if (!T) return ['no text function'];
  const words = t => String(t || '').trim().split(/\s+/).filter(Boolean).length;
  ['noor', 'pim', 'hale'].forEach(who => {
    const seen = {};
    CAMPBARK.moments.forEach(m => {
      let gap = false;
      for (let i = 1; i < 30; i++) {
        const k = campBarkKey(who, m, i), w = T(k), has = w !== k && !!w;
        if (!has) { gap = true; continue; }
        if (gap) out.push(k + ': a variant after a gap (the pool stops at the gap)');
        if (words(w) > CAMPBARK.maxWords) out.push(k + ': ' + words(w) + ' words, at most ' + CAMPBARK.maxWords);
        if (seen[w]) out.push(k + ': says the same as ' + seen[w]); seen[w] = k;
      }
    });
  });
  return out;
}

// ---- the state: once a mission ----
function campBarkNew() {
  return { q: null, cur: null, view: null, now: 0, startAt: null, lastStart: -1e9, lastKey: '', spoke: { noor: -1e9, pim: -1e9, hale: -1e9 }, last: {}, n: 0, shown: 0, dropped: 0, said: [],
    hits: [], kills: [], why: {}, multiAt: -1e9, helpAt: {}, hurtAt: {}, cmdAt: -1e9, replyAt: 0, orders: null, count: {} };
}
const campBarkUp = B => !!(B && B.cur);
const campBarkHash = s => { let h = 2166136261; String(s).split('').forEach(ch => { h = Math.imul(h ^ ch.charCodeAt(0), 16777619); }); return h >>> 0; }; // for the draw: the same mission and count give the same pick, never the sim's random numbers
const campBarkMission = C => (typeof chatxMission === 'function' ? chatxMission(C) : '') || '';

// is the character here to speak: a fighter of his squad is out (or in the bay), he is not the ship the Commander flies, and he has lines for the moment
function campBarkCan(C, who, moment) {
  if (!campBarkPool(who, moment).length) return false;
  const c = typeof CHATX === 'object' ? CHATX.cast[who] : null, sq = c ? c.squad : ''; if (!sq) return false;
  const fl = C && C.cockpit && C.by ? C.by[C.cockpit.id] : null; if (fl && fl.squad === sq) return false; // nobody speaks for the ship the Commander flies
  return typeof chatxHere === 'function' ? chatxHere(C, who) : true;
}
// the wingman a unit belongs to ('hale' | 'noor' | 'pim'), or '' for anything else
const campBarkRole = u => u && u.team === 'earth' && u.kind === 'fighter' && typeof chatxRoleOf === 'function' ? chatxRoleOf(u.squad) : '';

// a moment: it waits for a clear radio (campBarkTick). A moment while another waits is dropped unless it is the higher one. true when it is waiting
function campBarkFire(B, C, moment, ctx) {
  if (!B || !C || CAMPBARK.moments.indexOf(moment) < 0) return false;
  const prio = CAMPBARK.prio[moment] | 0, delay = CAMPBARK.delay[moment] | 0, t = B.now, help = moment === 'help' || moment === 'helpreply';
  B.count[moment] = (B.count[moment] | 0) + 1;
  if (B.q && B.q.prio >= prio) { B.dropped++; return false; }
  if (B.q) B.dropped++; // a higher moment takes its place
  B.q = { moment, prio, who: ctx && ctx.who || '', from: t + delay, until: t + delay + (help ? CAMPBARK.waitHelp : CAMPBARK.wait) };
  return true;
}

// one sim event -> the moments
function campBarkHear(B, C, e) {
  if (!B || !C || !e || !campBarkOn(C)) return;
  B.now = C.t; if (B.startAt === null) B.startAt = C.t;
  const t = C.t, K = CAMPBARK, unit = id => (id && C.by ? C.by[id] : null), flown = id => !!(C.cockpit && C.cockpit.id === id);
  if (e.type === 'wave') campBarkFire(B, C, 'spot');
  else if (e.type === 'boom' && e.team === 'alien') {
    B.kills.push(t); while (B.kills.length && t - B.kills[0] > K.multi.ms) B.kills.shift();
    const k = unit(e.by), r = campBarkRole(k);
    if (B.kills.length >= K.multi.n && t - B.multiAt >= K.multi.again) { B.multiAt = t; campBarkFire(B, C, 'multi'); }
    else if (flown(e.by)) campBarkFire(B, C, 'troykill');
    else if (r && r !== 'hale') campBarkFire(B, C, 'mykill', { who: r });
  } else if (e.type === 'hit' && e.hull) {
    const u = unit(e.id); if (!u || u.team !== 'earth') return;
    B.hits.push(t); while (B.hits.length && t - B.hits[0] > K.fire.ms) B.hits.shift();
    const r = campBarkRole(u), share = u.maxHp > 0 ? u.hp / u.maxHp : 1;
    if (flown(u.id)) { if (share < K.low.cmd && t - B.cmdAt >= K.low.cmdAgain) { B.cmdAt = t; campBarkFire(B, C, 'cmdhurt'); } }
    else if (r && r !== 'hale') {
      if (share < K.low.help && t - (B.helpAt[r] === undefined ? -1e9 : B.helpAt[r]) >= K.low.helpAgain) { B.helpAt[r] = t; campBarkFire(B, C, 'help', { who: r }); }
      else if (share >= K.low.help && t - (B.hurtAt[r] === undefined ? -1e9 : B.hurtAt[r]) >= K.low.own) { B.hurtAt[r] = t; campBarkFire(B, C, 'hurt', { who: r }); }
    }
  } else if (e.type === 'cockpit') {
    if (e.stage === 'dry') campBarkFire(B, C, 'dry');
    else if (e.stage === 'take' && e.start !== true && campBarkRole(unit(e.id)) !== 'hale') campBarkFire(B, C, 'take'); // he took Noor's or Pim's stick (the start take is not a moment)
    else if (e.stage === 'give' && e.why === 'hand') campBarkFire(B, C, 'give');
  } else if (e.type === 'say' && e.key === 'camp.say.shieldlow') campBarkFire(B, C, 'shield');
  else if (e.type === 'end') campBarkFire(B, C, e.result === 'won' ? 'won' : 'lost');
}

// the orders given since the last look (C.orders counts each one that was carried out): a recall brings the 'recall' moment (the first look is the baseline)
function campBarkOrders(B, C) {
  const o = C.orders || {}, seen = B.orders; B.orders = Object.assign({}, o);
  if (seen && (o.recall | 0) > (seen.recall | 0)) campBarkFire(B, C, 'recall');
}
// heavy fire: this many hull hits on our ships within the window
const campBarkHeavy = (B, t) => B.hits.filter(h => t - h <= CAMPBARK.fire.ms).length >= CAMPBARK.fire.n;

// what keeps the waiting moment from starting now, by the budget: '' when nothing does, else 'off' (Chatter Off), 'busy' (a voiced line, a short call or an exchange), 'over' (the battle is over), 'gap', 'launch' or 'fire'
function campBarkBlock(B, C, t, busy, q) {
  const mode = typeof chatterMode === 'function' ? chatterMode() : 'on', help = q.moment === 'help';
  if (mode === 'off') return 'off';
  if (busy) return 'busy';
  if (C.result && q.moment !== 'won' && q.moment !== 'lost') return 'over';
  if (t - B.lastStart < CAMPBARK.gap * (mode === 'quiet' ? CAMPBARK.quietK : 1)) return 'gap';
  if (!help && B.startAt !== null && t - B.startAt < CAMPBARK.first) return 'launch';
  if (!help && campBarkHeavy(B, t)) return 'fire';
  return '';
}

// the one who says it and the line: the candidates (the moment's own wingman, or those who may), the one quiet longest first; a variant that is not the last he said of it, and never the line that was said last
function campBarkPick(B, C, q) {
  const cands = (q.who ? [q.who] : (CAMPBARK.who[q.moment] || [])).filter(w => campBarkCan(C, w, q.moment)).sort((a, b) => B.spoke[a] - B.spoke[b]);
  for (let ci = 0; ci < cands.length; ci++) {
    const who = cands[ci], pool = campBarkPool(who, q.moment), lastIdx = B.last[who + ':' + q.moment];
    const ok = pool.map((k, i) => i).filter(i => pool[i] !== B.lastKey && (pool.length < 2 || i !== lastIdx));
    if (typeof lessPraiseMay === 'function') for (let j = ok.length - 1; j >= 0; j--) if (!lessPraiseMay(C, pool[ok[j]])) ok.splice(j, 1); // less praise (src/lesspraise.js): a compliment that may not be said now is not in the draw
    if (!ok.length) continue;
    const i = ok[campBarkHash(campBarkMission(C) + ':' + B.n + ':' + who + q.moment) % ok.length];
    return { who, key: pool[i], idx: i };
  }
  return null;
}

// once a frame: the line up now, or null. busy: a voiced line, one of today's short calls or an exchange is up or waiting
function campBarkTick(B, C, busy) {
  if (!B || !C || !campBarkOn(C)) { if (B) { B.view = null; B.cur = null; B.q = null; } return null; }
  const t = B.now = C.t; if (B.startAt === null) B.startAt = t;
  campBarkOrders(B, C);
  if (B.cur) { if (t - B.cur.t0 >= (typeof CHATX === 'object' ? CHATX.lineMs : 2500)) { B.cur = null; B.view = null; } else return B.view; } // the line is up for the radio strip's own time
  if (B.replyAt && t >= B.replyAt) { if (!B.q && t - B.replyAt < CAMPBARK.waitHelp) campBarkFire(B, C, 'helpreply'); B.replyAt = 0; } // Hale answers a call for help once the call is out
  const q = B.q; if (!q) return null;
  if (t > q.until) { B.q = null; B.dropped++; B.why[q.block || 'wait'] = (B.why[q.block || 'wait'] | 0) + 1; return null; } // it could not start in time: dropped, not queued (why: the last thing in its way, for the lane's notes)
  if (t < q.from) return null;
  const block = campBarkBlock(B, C, t, busy, q); if (block) { q.block = block; return null; }
  const pick = campBarkPick(B, C, q); B.q = null;
  if (!pick) { B.dropped++; return null; }                                       // nobody can say it (the speaker was lost, he is the ship flown): dropped
  if (typeof lessPraiseSaid === 'function') lessPraiseSaid(C, pick.key);          // (counted: src/lesspraise.js)
  const text = typeof uiText === 'function' ? uiText(pick.key) : pick.key, c = typeof CHATX === 'object' ? CHATX.cast[pick.who] : null;
  B.n++; B.shown++; B.lastStart = t; B.lastKey = pick.key; B.spoke[pick.who] = t; B.last[pick.who + ':' + q.moment] = pick.idx; B.said.push({ t, who: pick.who, moment: q.moment, key: pick.key });
  if (B.said.length > 40) B.said.shift();
  if (q.moment === 'help' && campBarkCan(C, 'hale', 'helpreply')) B.replyAt = t + CAMPBARK.gap; // Hale's answer follows when the gap allows
  B.cur = { t0: t, who: pick.who, key: pick.key, moment: q.moment };
  B.view = { id: 'bark:' + B.n, i: 0, n: 1, who: pick.who, name: typeof chatxName === 'function' ? chatxName(pick.who) : pick.who, squad: c ? c.squad : '', ship: false, text, t0: t, bark: true };
  return B.view;
}
