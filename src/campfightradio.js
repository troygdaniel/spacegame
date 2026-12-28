// ---------- THE FIGHT RADIO: quick calls in a dogfight (card orch-fight-radio; Troy, 16 Dec 2026, watching the new dogfights: "quick radio chatter would be amazing to reflect whats going on.. not long sentences") ----------
// Hale, Noor and Pim call what is happening, in two to five words, while it happens: "He's on me!"  "Got your six."  "Shook him!"  "Splash one." Shown here (src/campfightradiodraw.js); heard, once Troy has recorded them, through src/campfightvoice.js: nothing in this file speaks.
// The words are content/text/campfightradio.md (what a pilot says of himself: camp.fr.<who>.<call>.<n>) and campfightradio2.md (what they say to one another: camp.fr.<who>.<call>.<to>.<n>); Troy has the last word on them.
// TRUE OR NOT SAID. A call has a test of its own (`ok`) that is asked again in the very moment it would be shown: is the hostile still on his tail, is the friend still going for it, did the ship behind really fly past. If not, or if it is more than a second late, it is dropped; nothing
// is queued up. Left and right are said only when they are right both for the pilot and on the screen (campFrSide), else the break is called with no side.
//   THE CALLS    tail   he has sat behind a hostile for a moment          onme   a hostile has sat behind him (a call for help: it goes first)          warn   the same, seen by a friend ("Behind you, Pim.")
//                got    a friend answers: he is going for that hostile     brk    a hostile behind him and he breaks (brkl, brkr: with the side)          order  the same, called by Hale ("Pim, break left!": orderl, orderr)
//                shook  after a roll, a loop, an Immelmann or a split-S the one behind is off his tail          over   the one behind flew past and is in front of him now          near   a shot went by him very close
//                kill   he shot down a hostile          good   a friend's word for it          thanks   it was the one on the speaker's tail          last   one hostile left          clear   none left
//   THE RHYTHM   bursts and quiet: CAMPFR.gap ms between two calls (a hash of the mission and the count picks it, so it is not a clock's tick), CAMPFR.help for a call for help, an answer CAMPFR.answer ms after the call it answers; two calls never start within CAMPFR.air ms. The same words are
//                not heard again for CAMPFR.same ms, and the same pilot does not make the same call again for CAMPFR.again ms. One line up, or two while a call is answered.
//   WHO GIVES WAY this radio does, to everything: a voiced line, a radio scene of the story, an exchange, the computer (2.5 s after it speaks), today's short spoken calls. While a dogfight is on it stands in for the wingmen's longer lines (src/campbarks.js), which still come as it starts and ends.
//                Settings, Chatter: On as above; Quiet (the setting a new player has): CAMPFR.quiet times the gap; Off: nothing.
// It only READS the sim (C): it writes nothing there and uses none of its random numbers, so a fight is the same with it on and off. Its clock is the sim's (C.t, ms). Nobody speaks for the ship whose stick Troy holds, but a friend warns him.
// The switch: CAMP.flags.fightradio: false in the table, ON where Troy plays (campLanePage), the N panel's row 'Quick radio calls in a dogfight'; ?fightradio=0 or 1 in the address. It needs the characters' switch (CAMP.flags.chatter) too.
//   campFrOn()                    the switch          campFrNew()  a fresh state, once a mission          campFrHear(R, C, e)  one sim event          campFrTick(R, C, air)  once a frame: the line up now (the shape of an exchange's view, quick: true) or null
//                                 air: 0 the radio is clear, 1 something is about to be said (no new call), 2 something is being said (no new call, and what is up goes)
//   campFrRows(R, C)              the lines up now, oldest first: [{ who, name, squad, text, t0 }]          campFrFight(R, C)  is a dogfight on          campFrTalks(R)  has a call begun in the last CAMPFR.air ms
//   campFrBehind(a, b, K)         PURE: is ship a on ship b's tail, as the eye would see it          campFrSide(u, s)  PURE: 'l', 'r' or '' for a turn to s (1: clockwise) from the heading he has
//   campFrPool(who, call, to)     the keys of a call's lines          campFrCheck(text)  the problems of the words
const CAMPFR = {
  who: ['hale', 'noor', 'pim'], names: ['hale', 'noor', 'pim'],
  own: ['tail', 'onme', 'brk', 'brkl', 'brkr', 'shook', 'over', 'near', 'kill', 'got', 'last', 'clear'], to: ['warn', 'good', 'thanks'], lead: ['order', 'orderl', 'orderr'],
  show: 1800, air: 900,                   // ms a line is up; ms a call takes: the next one, an answer too, starts no sooner
  gap: [2100, 3700], help: 1500, answer: 950, rest: 900, quiet: 1.25, // ms between the starts of two calls (from, to); a call for help may come this soon; an answer comes this long after; after an answer the next gap is this much longer; Quiet: times
  late: 900,                              // ms a call may wait for a clear radio: then it is dropped
  same: 24000, again: { tail: 14000, onme: 7000, warn: 7000, brk: 6000, shook: 4000, over: 4000, near: 12000, kill: 0, good: 6000, last: 0, clear: 0 }, // ms before the same words are heard again, whoever says them; before the same pilot makes the same call again
  prio: { onme: 8, warn: 8, clear: 10, kill: 10, over: 7, shook: 7, brk: 6, last: 6, good: 5, near: 4, tail: 4 }, // who goes first when more than one thing is happening
  aid: 4, stale: { ms: 11000, less: 5 }, twice: 1, // a call for help a friend is already answering is worth this much more; the same kind of call made by anyone in the last so many ms is worth that much less (a fight is not one call over and over); so is a second call running by one pilot
  urgent: 10,                             // a call this weighty (for help, a kill, all clear; and a break, which is over in a second) may come CAMPFR.help ms after the last one
  hold: 2500,                             // ms of quiet after the computer speaks
  on: { range: 360, nose: 0.42, astern: 2.15, along: 1.35, start: 280, lost: 160 }, // ON A TAIL: within this many px, its nose within this of him (rad), it stands this far round from his nose (rad: pi is dead astern), flying about his way (rad), for this many ms; a gap this short does not end it
  off: 260,                               // ms the one behind must have been off his tail before he says he shook it
  front: { range: 290, nose: 0.95, within: 1500 }, // FLEW PAST: it is in front of him now, this near (px) and this near his nose (rad), and it was behind him this many ms ago at the most
  shakes: ['roll', 'loop', 'immel', 'split'], since: 900, // the manoeuvres that can shake one off, and ms after the end of one in which he may say so
  near: { reach: 34, floor: 12 },         // px: a shot that came this near him and no nearer than that (nearer is a hit)
  side: 0.3,                              // how far sideways on the screen the turn must carry him (the share of the way he flies in it) for left or right to be said
  turn: 950,                              // ms after a break began in which it may still be called (he is in the middle of it)
  fight: 2600                             // ms a dogfight is still on after the last sign of it
};
if (typeof campLanePage === 'function' && campLanePage()) CAMP.flags.fightradio = true; // ON on the page Troy plays, as ace flight itself is
const CAMPFR_ADDR = { s: null, v: null, forced: null };
function campFrSet(on) { CAMPFR_ADDR.forced = on === null || on === undefined ? null : !!on; return campFrOn(); } // the tests' and the tools' way
function campFrOn() {
  if (typeof chatxOn === 'function' && !chatxOn()) return false; if (CAMPFR_ADDR.forced !== null) return CAMPFR_ADDR.forced;
  try { const s = typeof location === 'object' && location && typeof location.search === 'string' ? location.search : ''; if (s !== CAMPFR_ADDR.s) { const m = /[?&]fightradio=([^&#]*)/i.exec(s); CAMPFR_ADDR.s = s; CAMPFR_ADDR.v = m ? addrSwitch(m[1]) : null; } } catch (e) { CAMPFR_ADDR.v = null; }
  return CAMPFR_ADDR.v !== null ? CAMPFR_ADDR.v : CAMP.flags.fightradio === true;
}

// ---- the words ----
const campFrKey = (who, call, to, n) => 'camp.fr.' + who + '.' + call + '.' + (to ? to + '.' : '') + n;
function campFrPool(who, call, to) { const out = [], T = typeof uiText === 'function' ? uiText : null; if (!T) return out; for (let i = 1; i < 20; i++) { const k = campFrKey(who, call, to, i); if (T(k) === k) break; out.push(k); } return out; }
function campFrCheck(text) { // every call has lines for everyone who can make it, each two to five words, no digit, no placeholder, no pool with a line twice
  const out = [], T = text || (typeof uiText === 'function' ? uiText : null); if (!T) return ['no text function'];
  const pool = (who, call, to) => { const seen = {}; let i = 1; for (; i < 20; i++) { const k = campFrKey(who, call, to, i), w = T(k); if (w === k || !w) break; const n = String(w).trim().split(/\s+/).length; if (n < 2 || n > 5) out.push(k + ': ' + n + ' words'); if (/[\d{}]/.test(w)) out.push(k + ': a digit or a placeholder'); if (seen[w]) out.push(k + ': says the same as ' + seen[w]); seen[w] = k; } if (i < 4) out.push(campFrKey(who, call, to, 'n') + ': only ' + (i - 1) + ' lines'); };
  CAMPFR.who.forEach(w => { CAMPFR.own.forEach(c => pool(w, c, '')); CAMPFR.names.filter(n => n !== w).forEach(n => { CAMPFR.to.forEach(c => pool(w, c, n)); if (w === 'hale') CAMPFR.lead.forEach(c => pool(w, c, n)); }); });
  return out;
}

// ---- who, and what is true ----
function campFrNew() { return { q: [], rows: [], now: 0, lastAt: -1e9, wait: 0, hold: -1e9, n: 0, pair: {}, mv: {}, said: {}, calls: {}, kinds: {}, spoke: {}, hit: {}, shots: typeof WeakMap === 'function' ? new WeakMap() : null, seen: 0, fightAt: -1e9, max: 0, view: null, log: [], dropped: 0, last: null, reply: null }; }
const campFrWrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const campFrPilot = u => u && u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked && typeof chatxRoleOf === 'function' ? chatxRoleOf(u.squad) : '';
const campFrHand = u => typeof campDogByHand === 'function' && campDogByHand(u);
const campFrFoe = (C, s) => !!s && s.team === 'alien' && s.hp > 0 && !s.docked && !s.hold && !s.running && CAMP.ace.kinds.indexOf(s.kind) >= 0 && (typeof campSeen !== 'function' || campSeen(C, s));
function campFrBehind(a, b, K) {
  K = K || CAMPFR.on; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (!(d > 1) || d > K.range) return false; const to = Math.atan2(dy, dx);
  return Math.abs(campFrWrap(to - a.rot)) < K.nose && Math.abs(campFrWrap(to + Math.PI - b.rot)) > K.astern && Math.abs(campFrWrap(Math.atan2(a.vy || 0, a.vx || 0) - Math.atan2(b.vy || 0, b.vx || 0))) < K.along;
}
const campFrFront = (u, s) => { const K = CAMPFR.front, d = Math.hypot(s.x - u.x, s.y - u.y); return d < K.range && Math.abs(campFrWrap(Math.atan2(s.y - u.y, s.x - u.x) - u.rot)) < K.nose; };
// a turn to s (1: clockwise, his right; -1: his left) from the heading he has: where the next two radians of it carry him across the screen. 'r' or 'l' only when that is the side the player sees too (up is up for both: the camera never turns)
function campFrSide(u, s) { if (!s) return ''; const x = s * (Math.sin(u.rot + s * 2) - Math.sin(u.rot)) / 2; return x * s > CAMPFR.side ? (s > 0 ? 'r' : 'l') : ''; }
const campFrTailed = (R, p, s, ms) => { const q = R.pair[s.id + '>' + p.id]; return !!q && q.on && R.now - q.from >= (ms === undefined ? CAMPFR.on.start : ms); };
const campFrChaser = (R, C, p) => { let b = null, bd = 1e9; R.foes.forEach(s => { if (!campFrTailed(R, p, s)) return; const d = Math.hypot(s.x - p.x, s.y - p.y); if (d < bd) { bd = d; b = s; } }); return b; };
const campFrAnyBehind = (R, C, p) => R.foes.some(s => { const q = R.pair[s.id + '>' + p.id]; return !!q && q.on; });
// is pilot q going for hostile s now: it is the one he fights, and his nose is coming on to it or he dives at it
const campFrCovers = (C, q, s) => { const A = q.ace; return !!A && C.t - A.at < 120 && A.tgt === s.id && (A.mv === 'dive' || Math.abs(campFrWrap(Math.atan2(s.y - q.y, s.x - q.x) - q.rot)) < 1.2) && Math.hypot(s.x - q.x, s.y - q.y) < 950; };
const campFrLeft = C => (C.ships || []).filter(s => s.team === 'alien' && s.hp > 0 && !s.docked && !s.running && s.kind !== 'torpedo'); // every hostile that is left, of any kind, seen or not: "All clear" must be true
const campFrCan = (C, who) => { const u = (C.ships || []).find(x => campFrPilot(x) === who); return u && !campFrHand(u) ? u : null; };
const campFrHash = (R, C, s) => { let h = 2166136261; String((typeof chatxMission === 'function' ? chatxMission(C) : '') + ':' + R.n + ':' + s).split('').forEach(ch => { h = Math.imul(h ^ ch.charCodeAt(0), 16777619); }); return (h ^ (h >>> 13)) >>> 0; }; // for the draw: never the sim's random numbers

// a call waits for a clear radio, a second at the most. o: { who, call, to, ok: () => is it true now, delay, why (for the log), then: (what may answer it) }
function campFrAdd(R, o) {
  const kind = o.kind || o.call, last = R.calls[o.who + ':' + kind]; if (last !== undefined && R.now - last < (CAMPFR.again[kind] || 0)) return false;
  if (R.q.some(q => q.who === o.who && (q.kind || q.call) === kind)) return false;
  o.kind = kind; o.prio = CAMPFR.prio[kind] || 0; o.from = R.now + (o.delay || 0); o.until = o.from + (o.wait || CAMPFR.late); R.q.push(o); return true;
}

// ---- one sim event ----
function campFrHear(R, C, e) {
  if (!R || !C || !e || !campFrOn()) return; R.now = C.t; const unit = id => (id && C.by ? C.by[id] : null);
  if (e.type === 'say') { R.hold = C.t + CAMPFR.hold; campFrHush(R); return; }                  // the computer speaks: this radio is quiet
  if (e.type === 'hit') { R.hit[e.id] = C.t; return; }
  if (e.type !== 'boom' || e.team !== 'alien' || CAMP.ace.kinds.indexOf(e.kind) < 0) return;
  const k = unit(e.by), who = campFrPilot(k), left = campFrLeft(C).filter(s => s.id !== e.id), story = !!C.m1; // (in the story's missions nobody says "All clear": what comes next is the story's to say)
  const saved = C.ships.find(p => { const w = campFrPilot(p), q = R.pair[e.id + '>' + p.id]; return w && w !== who && !campFrHand(p) && q && q.held && C.t - q.last < 1300; }); // it was on this one's tail a moment ago
  if (who && !campFrHand(k)) {
    if (!left.length && !story && R.max > 1) campFrAdd(R, { who, call: 'clear', delay: 250, ok: () => !campFrLeft(C).length, why: who + ' shot down the last hostile, ' + e.id });
    else campFrAdd(R, { who, call: 'kill', delay: 200, ok: () => true, why: who + ' shot down ' + e.id, then: { saved: saved ? campFrPilot(saved) : '', good: who } });
  } else if (who) { // his own kill, with his own hand: a friend says it
    const f = CAMPFR.who.filter(w => w !== who && campFrCan(C, w)).sort((a, b) => (R.spoke[a] || 0) - (R.spoke[b] || 0))[0]; if (f) campFrAdd(R, { who: f, call: saved && campFrPilot(saved) === f ? 'thanks' : 'good', kind: 'good', to: who, delay: 300, ok: () => true, why: who + ' (in his own hand) shot down ' + e.id });
  } else if (!left.length && !story && R.max > 1) { const f = CAMPFR.who.filter(w => campFrCan(C, w)).sort((a, b) => (R.spoke[a] || 0) - (R.spoke[b] || 0))[0]; if (f) campFrAdd(R, { who: f, call: 'clear', delay: 400, ok: () => !campFrLeft(C).length, why: 'the last hostile, ' + e.id + ', is gone' }); }
  if (left.length === 1 && !story && R.max > 2) { const f = CAMPFR.who.filter(w => w !== who && campFrCan(C, w)).sort((a, b) => (R.spoke[a] || 0) - (R.spoke[b] || 0))[0]; if (f) campFrAdd(R, { who: f, call: 'last', delay: 1900, wait: 1500, ok: () => campFrLeft(C).length === 1, why: 'one hostile left: ' + left[0].id }); }
  if (!left.length) R.max = 0;
}

// ---- what is happening: once a frame ----
function campFrWatch(R, C) {
  const t = C.t, K = CAMPFR; R.foes = (C.ships || []).filter(s => campFrFoe(C, s)); const P = C.ships.filter(u => campFrPilot(u)); R.max = Math.max(R.max, R.foes.length);
  const mark = (a, b) => { const id = a.id + '>' + b.id; let q = R.pair[id]; const is = campFrBehind(a, b); if (!is && !q) return; if (!q) q = R.pair[id] = { on: false, from: t, last: -1e9, offAt: t, held: false }; if (is) { if (!q.on) { q.on = true; q.from = t; q.held = false; } q.last = t; if (t - q.from >= K.on.start) q.held = true; } else if (q.on && t - q.last > K.on.lost) { q.on = false; q.offAt = q.last; } };
  P.forEach(p => R.foes.forEach(s => { mark(s, p); mark(p, s); }));
  if (P.some(p => (p.ace && t - p.ace.at < 200 && C.by[p.ace.tgt] && campFrFoe(C, C.by[p.ace.tgt]) && Math.hypot(C.by[p.ace.tgt].x - p.x, C.by[p.ace.tgt].y - p.y) < 1100) || (campFrHand(p) && R.foes.some(s => Math.hypot(s.x - p.x, s.y - p.y) < 800)))) R.fightAt = t;
  P.forEach(p => {
    const who = campFrPilot(p), hand = campFrHand(p), A = p.ace && t - p.ace.at < 120 ? p.ace : null, T = campFrChaser(R, C, p), M = R.mv[p.id] || (R.mv[p.id] = { mv: '', t0: 0, by: '', endAt: -1e9, told: true });
    // a manoeuvre begins, or is over
    if (A && A.mv && (A.mv !== M.mv || A.t0 !== M.t0)) {
      const by = T || R.foes.find(s => { const q = R.pair[s.id + '>' + p.id]; return q && q.held && t - q.last < 600; }); M.mv = A.mv; M.t0 = A.t0; M.dur = A.dur; M.by = by ? by.id : ''; M.endAt = 0; M.told = false;
      if (A.mv === 'break' && by && !hand) { // he breaks: said by him, or by Hale who sees it
        const s = A.side, true1 = () => { const a = p.ace; return p.hp > 0 && !!a && a.mv === 'break' && a.t0 === M.t0 && Math.sign(a.w) === s && Math.abs(a.w) > 0.5 && C.t - a.t0 < K.turn; };
        const lead = who !== 'hale' && campFrCan(C, 'hale') && campFrHash(R, C, 'lead' + p.id) % 5 < 3, sd = () => campFrSide({ rot: A.h0 }, s);
        campFrAdd(R, { who: lead ? 'hale' : who, call: lead ? 'order' : 'brk', kind: 'brk', to: lead ? who : '', side: sd(), about: who, delay: 130, ok: true1, why: who + ' breaks ' + (s > 0 ? 'right' : 'left') + ' from ' + by.id + ' (heading ' + Math.round(A.h0 * 180 / Math.PI) + ')' });
      }
    } else if (M.mv && !M.endAt && (!A || !A.mv)) M.endAt = t;
    // the one that was behind him: it flew past, or he shook it off
    const was = R.foes.find(s => { const q = R.pair[s.id + '>' + p.id]; return q && q.held && !q.on && t - q.last < K.front.within && q.overFor !== q.from && campFrFront(p, s); });
    if (was && !hand) { const q = R.pair[was.id + '>' + p.id]; q.overFor = q.from; M.told = true; campFrAdd(R, { who, call: 'over', ok: () => was.hp > 0 && campFrFront(p, was) && !campFrAnyBehind(R, C, p), why: was.id + ' was behind ' + who + ' and is in front of him now' }); }
    if (!hand && M.by && !M.told && K.shakes.indexOf(M.mv) >= 0) {
      const s = C.by[M.by], q = R.pair[M.by + '>' + p.id], done = M.endAt ? t - M.endAt : 0, far = M.endAt || t - M.t0 > 0.6 * M.dur;
      if (!s || s.hp <= 0 || done > K.since) M.told = true;
      else if (far && q && !q.on && t - q.last >= K.off && !campFrAnyBehind(R, C, p)) { M.told = true; campFrAdd(R, { who, call: 'shook', ok: () => s.hp > 0 && !campFrAnyBehind(R, C, p), why: who + ' shook ' + s.id + ' off with a ' + M.mv }); }
    }
    // someone is on his tail: he says so, or a friend who sees it
    if (T) {
      const q = R.pair[T.id + '>' + p.id];
      if (q.toldFor !== q.from) {
        const mate = CAMPFR.who.filter(w => w !== who && campFrCan(C, w)).sort((a, b) => (R.spoke[a] || 0) - (R.spoke[b] || 0)).find(w => { const m = campFrCan(C, w); return Math.hypot(m.x - p.x, m.y - p.y) < 1200; }), tell = mate && (hand || campFrHash(R, C, 'warn' + p.id) % 5 < 2);
        const ok = () => p.hp > 0 && T.hp > 0 && campFrBehind(T, p); let done = false;
        if (tell) done = campFrAdd(R, { who: mate, call: 'warn', kind: 'warn', to: who, ok, why: T.id + ' is on the tail of ' + who, then: { on: T.id, help: who } });
        else if (!hand) done = campFrAdd(R, { who, call: 'onme', ok, why: T.id + ' is on his tail', then: { on: T.id, help: who } });
        if (done) q.toldFor = q.from;
      }
    }
    // he is on one's tail
    if (!hand && !T) { const s = R.foes.find(f => { const q = R.pair[p.id + '>' + f.id]; return q && q.on && t - q.from >= 450 && q.toldFor !== q.from; }); if (s) { const q = R.pair[p.id + '>' + s.id]; q.toldFor = q.from; campFrAdd(R, { who, call: 'tail', ok: () => s.hp > 0 && campFrBehind(p, s) && !campFrAnyBehind(R, C, p), why: who + ' is behind ' + s.id }); } }
  });
  // a shot that just missed
  if (R.shots && C.bullets) C.bullets.forEach(b => {
    if (b.team !== 'alien' || b.dead) return; let m = R.shots.get(b); if (m === undefined) { m = { d: 1e9, id: '' }; R.shots.set(b, m); } if (m.gone) return;
    P.forEach(u => { const d = Math.hypot(b.x - u.x, b.y - u.y); if (d < K.near.reach && d < m.d) { m.d = d; m.id = u.id; } });
    if (!m.id) return; const d = C.by[m.id] ? Math.hypot(b.x - C.by[m.id].x, b.y - C.by[m.id].y) : 1e9; if (d <= m.d + 1) return; m.gone = true;
    // cinema (27 Dec 2026): the "near" call (a shot went by a pilot: shown as "PIM  Too close!") is suppressed — too much visual noise on screen in M1.1 (Troy). The shot-miss bookkeeping above is kept so nothing else changes; no call is raised, and the camp.fr.*.near.* lines are left in place for any later use.
  });
  if (t - (R.sweep || 0) > 5000) { R.sweep = t; Object.keys(R.pair).forEach(id => { const q = id.split('>'); if (!C.by[q[0]] || !C.by[q[1]] || C.by[q[0]].hp <= 0 || C.by[q[1]].hp <= 0) delete R.pair[id]; }); }
}

// ---- the radio ----
function campFrLine(R, C, o) { // the words: of the pool's lines the ones not heard for a while, one drawn; null when all are too fresh
  const call = o.call + (o.side && (o.call === 'brk' || o.call === 'order') ? o.side : ''), pool = campFrPool(o.who, call, o.to).map(k => ({ k, at: R.said[uiText(k)] })); if (!pool.length) return null;
  if (typeof lessPraiseMay === 'function') for (let i = pool.length - 1; i >= 0; i--) if (!lessPraiseMay(C, pool[i].k)) pool.splice(i, 1); /* less praise (src/lesspraise.js): a compliment that may not be said now is not in the draw */
  const fresh = pool.filter(p => p.at === undefined || R.now - p.at >= CAMPFR.same), list = fresh.length ? fresh : []; if (!list.length) return null;
  return list[campFrHash(R, C, o.who + call) % list.length].k;
}
function campFrSay(R, C, o) {
  const key = campFrLine(R, C, o); if (!key) return false; const t = C.t, text = uiText(key), c = CHATX.cast[o.who]; R.n++;
  if (typeof lessPraiseSaid === 'function') lessPraiseSaid(C, key); /* (counted: src/lesspraise.js) */
  R.said[text] = t; R.calls[o.who + ':' + o.kind] = t; R.kinds[o.kind === 'warn' ? 'onme' : o.kind] = t; R.spoke[o.who] = t; R.lastAt = t; R.last = o; const g = CAMPFR.gap; R.wait = g[0] + campFrHash(R, C, 'gap') % (g[1] - g[0]) + (o.answer ? CAMPFR.rest : 0);
  R.rows.push({ who: o.who, name: typeof chatxName === 'function' ? chatxName(o.who) : o.who, squad: c ? c.squad : '', text, key, t0: t, answer: !!o.answer }); if (R.rows.length > 2) R.rows.shift();
  R.log.push({ t, who: o.who, call: o.call + (o.side || ''), to: o.to || '', key, text, why: o.why || '', answer: !!o.answer, late: Math.max(0, t - o.from) }); if (R.log.length > 400) R.log.shift();
  R.reply = o.then ? { at: t + CAMPFR.answer, until: t + CAMPFR.answer + 450, then: o.then, by: o.who } : null;
  const v = R.rows[R.rows.length - 1]; R.view = { id: 'fr:' + R.n, i: 0, n: 1, who: v.who, name: v.name, squad: v.squad, ship: false, text, t0: t, bark: true, quick: true }; return true;
}
function campFrAnswer(R, C) { // the answer a call gets, if there is a true one: a friend who is going for the one behind him; the one who was saved; a word for a kill. The one in trouble breaks just then: that is the answer
  const P = R.reply, n = P.then, u = w => campFrCan(C, w);
  if (n.on) { const s = C.by[n.on], p = C.ships.find(x => campFrPilot(x) === n.help); if (!s || s.hp <= 0 || !p) return null; const br = R.q.find(o => o.kind === 'brk' && o.about === n.help && o.who !== P.by && R.now >= o.from && u(o.who) && o.ok()); if (br) { R.q.splice(R.q.indexOf(br), 1); return br; }
    const q = CAMPFR.who.filter(w => w !== n.help && w !== P.by && u(w) && campFrCovers(C, u(w), s)).sort((a, b) => Math.hypot(u(a).x - s.x, u(a).y - s.y) - Math.hypot(u(b).x - s.x, u(b).y - s.y))[0]; return q && campFrTailed(R, p, s, 0) ? { who: q, call: 'got', why: q + ' goes for ' + s.id + ', behind ' + n.help } : null; }
  if (n.saved && u(n.saved)) return { who: n.saved, call: 'thanks', to: n.good, why: 'it was on the tail of ' + n.saved };
  if (n.good && campFrHash(R, C, 'good') % 5 < 2) { const q = CAMPFR.who.filter(w => w !== n.good && u(w) && !campFrAnyBehind(R, C, u(w)) && !(R.now - (R.calls[w + ':good'] === undefined ? -1e9 : R.calls[w + ':good']) < CAMPFR.again.good)).sort((a, b) => (R.spoke[a] || 0) - (R.spoke[b] || 0))[0]; return q ? { who: q, call: 'good', to: n.good, why: 'for the kill' } : null; }
  return null;
}
function campFrWorth(R, C, q) { // what a waiting call is worth now: its kind, a friend already on the way, and how lately the like was heard
  const K = CAMPFR, at = R.kinds[q.kind === 'warn' ? 'onme' : q.kind], s = q.then && q.then.on ? C.by[q.then.on] : null, aid = !!s && K.who.some(w => { if (w === q.then.help || w === q.who) return false; const u = campFrCan(C, w); return u && campFrCovers(C, u, s); });
  return q.prio + (aid ? K.aid : 0) - (at !== undefined && R.now - at < K.stale.ms && q.kind !== 'kill' ? K.stale.less : 0) - (R.last && R.last.who === q.who ? K.twice : 0);
}
const campFrRows = (R, C) => (R && C ? R.rows.filter(r => C.t - r.t0 < CAMPFR.show && C.t >= r.t0) : []);
const campFrFight = (R, C) => !!(R && C && !C.result && campFrOn() && C.t - R.fightAt < CAMPFR.fight);
const campFrTalks = R => !!(R && R.rows.length && campFrOn() && R.now - R.lastAt < CAMPFR.air && R.now >= R.lastAt);
function campFrHush(R) { R.rows.length = 0; R.view = null; R.reply = null; R.hush = (R.hush | 0) + 1; } // (hush: how often it gave way; its voice goes with it, src/campfightvoice.js)
function campFrTick(R, C, air) {
  if (!R || !C) return null; if (!campFrOn()) { if (R.q.length || R.rows.length) { R.q.length = 0; campFrHush(R); } return null; }
  const t = R.now = C.t, mode = typeof chatterMode === 'function' ? chatterMode() : 'on'; campFrWatch(R, C);
  R.rows = campFrRows(R, C); if (!R.rows.length) R.view = null; if (air > 1 || C.result || mode === 'off') campFrHush(R);
  R.q = R.q.filter(q => { if (t <= q.until) return true; R.dropped++; return false; });      // late: dropped, never kept for later
  if (air || C.result || mode === 'off' || t < R.hold) return R.view;
  if (R.talk) { if (R.reply) { R.reply.at = Math.max(R.reply.at, t); R.reply.until = Math.max(R.reply.until, t + 450); } return R.view; } // a call is being heard (src/campfightvoice.js): none over it; its answer comes right after, if it is true then
  const k = mode === 'quiet' ? CAMPFR.quiet : 1;
  if (R.reply && t >= R.reply.at) { const a = campFrAnswer(R, C); if (a) { a.answer = true; a.kind = a.kind || (a.call === 'got' ? 'got' : 'good'); a.from = R.reply.at; a.prio = 9; const P = R.reply; if (campFrSay(R, C, a)) return R.view; R.reply = P; } if (t > R.reply.until) R.reply = null; }
  if (R.reply && R.reply.then.on && t < R.reply.until) return R.view;                          // an answer to a call for help is on its way
  const since = t - R.lastAt, list = R.q.filter(q => { if (t < q.from) return false; q.worth = campFrWorth(R, C, q); return since >= (q.prio >= CAMPFR.urgent || q.worth >= CAMPFR.urgent || q.kind === 'last' || (q.kind === 'brk' && q.worth >= CAMPFR.prio.brk) ? Math.min(CAMPFR.help, R.wait) : R.wait) * k; }).sort((a, b) => b.worth - a.worth || b.from - a.from);
  for (const o of list) { R.q.splice(R.q.indexOf(o), 1); if (!campFrCan(C, o.who) || !o.ok()) { R.dropped++; continue; } if (campFrSay(R, C, o)) break; }
  return R.view;
}
