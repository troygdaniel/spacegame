// ---------- THE QUIET SCREEN: less on the screen while he flies (Troy, 26 Dec 2026). THE RULES HALF: pure, no Phaser, no page; the view is src/campquietdraw.js, the look src/campquiet.css ----------
// Troy: "im thinking - that less noise on the UI as well... the start of a mission .. hit '1' to fly to the goal - have the left side have 8,9,0 as indicators for the left to click... or maybe the 123 on the
// top left only show up when i click 1.. same with the bottom.. if i click one of those keys they show up". He picked five; each is a row of the N panel under ONE master row, CAMP.flags.quiet ("Quiet screen"):
//   1 qkeys    KEY HINTS ONLY WHEN PRESSED  the order keys' line at the top left (1 2 3, the dock key) and the key rows at the foot (the key strip, the Map and More chips) are not shown in flight. A press of a
//              key of a group shows that group for CAMPQUIET.keys.showMs, each press starting the time again; then it fades over fadeMs. A chip that is LIT (a teaching chip at its moment) keeps the foot row up,
//              and the prompts of a thing to do NOW (the hint chips, the dock hint, "LET GO TO COLLECT", "ON YOUR TAIL", the story's Enter) are not this file's and are never hidden.
//   2 qstart   THE START OF A MISSION: ONE LINE  bottom centre, the key cap of order 1 and its real name ("1  Fly to the goal": the key table's, src/data_controls.js CAMP_NUMKEYS and the list's own row), from the
//              moment he has the stick until he presses it, or arrives within CAMPQUIET.start.reach px of the goal (having been farther: a goal he starts beside is not reached), or the first fight starts. Not shown where order 1 cannot be given (no number keys, no goal).
//   3 qnums    THE CREW CARDS: a small dim number in the corner of each pilot's card: the pick keys of the key table (8 Hale, 9 Pim, 0 Noor: src/campnumkeys.js CAMPNUMKEYS.picks). While he is ABOARD the cruiser
//              0 does not pick Noor (it launches him: src/campdock0.js) and 8 is refused ("Hale is aboard"), so those two cards show no number then: a card only shows a key that does what the card says.
//   4 qfight   IN A FIGHT: BARE  "the guns are busy" while, in the last CAMPQUIET.fight.busyMs of the battle's clock, he fired (the gun or the volley), his fighter was hit, or a hostile was within
//              CAMPQUIET.fight.near px of it (the sim has no in-fight flag of its own to reuse: C.fightOn is the pace mode). Then only his own bars, the crew cards, one radio line, the sparks chip and the must-act warnings stay: the goal box, the hostiles panel, the ore and missiles,
//              the key lines, the wing's chatter, the selection panel, "Orders go to: whole wing", the place pills and the pills of friends that are neither the goal nor under attack fade out over outMs, and
//              so do the marks on his own ship (the wing's tag "Guard", the tip "Hale will attack", the Enter badge, the pick ring; his shield bubble and hull ring stay). They come back backMs after calm.
//   5 qgoal    THE GOAL BOX SAYS WHAT TO DO NOW  a short verb line for each part of the lean Missions 1.1 and 1.2 (src/m11lean.js, src/m12lean.js), from the mission's own state; it flashes once when the part
//              changes; a count is a small second line only where it helps. Any other mission: the goal's own text, untouched.
// A VIEW'S RULES: nothing here writes to the battle (C), and the sim never reads this file. What the view remembers is its own object Q (campQuietNew), kept on the scene.
// The switch: CAMP.flags.quiet (ON), ?quiet=0 in the address; a node suite that has no word of it runs with it off (tests/nodegame.mjs). With the master off every function gives back what it was given.
//   campQuietOn()                  the master                              campQuietRow(id)             the master and that row
//   campQuietNew()                 the view's memory                       campQuietCodes(group)        the key codes of a group ('orders' | 'foot')
//   campQuietPress(Q, code, t)     a key went down at t ms: the groups it shows ([]: none)
//   campQuietKeyA(Q, group, t)     0 to 1: how much of a group is shown at t
//   campQuietSignals(C)            { fire, hit, near }: the three things that make the guns busy, now
//   campQuietBare(Q, C)            one look at the battle: is the screen bare now (it remembers the last busy moment, on the battle's clock)
//   campQuietFade(a, bare, ms, still)   the fade's next value (0 everything shown, 1 bare) after ms more; still (reduced motion): a cut
//   campQuietStart(Q, C)           the start line now: { key, label } or null
//   campQuietNums(C)               the number on each pilot's card: { hale, pim, noor } ('' none)
//   campQuietLine(C)               the part of a lean mission now: { id, text, sub } or null
//   campQuietGoal(C, g)            the page HUD's goal with the line in it (src/camppagehud.js campPageHudGoal asks), or g itself
//   campQuietFootLit(C)            is a chip of the foot row lit now (a teaching chip at its moment): the row stays
//   campQuietMarks(scene)          1 to 0: how much of the marks on his own ship is drawn now (the canvas labels ask)
const CAMPQUIET = {
  rows: ['qkeys', 'qstart', 'qnums', 'qfight', 'qgoal'],
  keys: { showMs: 5000, fadeMs: 500 },                       // a pressed group stays this long, then fades over this
  start: { reach: 450 },                                     // px: this near the goal he has reached it
  fight: { near: 760, busyMs: 3000, backMs: 2000, outMs: 400, inMs: 400 }, // px a hostile is "near" (about 600; 760 so that the duel's fighters, which circle him 700 px out, keep the guns busy); the guns are busy this long after the last sign; calm this long before things return; the fade out and back
  goal: { flashMs: 700, words: 9 },                          // the flash of a new line; the most a number is said as a word ("nine"), above it the count is the second line
  fighters: ['skiff', 'cutter', 'brute', 'raider', 'ace'],   // the kinds the lines call fighters
  memo: { s: null, v: null }
};
function campQuietAddr() { // ?quiet=0 (off, false, no) or ?quiet=1 (on, true, yes): false or true; null when the address says nothing
  try {
    const s = typeof location === 'object' && location && typeof location.search === 'string' ? location.search : '', M = CAMPQUIET.memo; if (M.s === s) return M.v;
    const m = /[?&]quiet=([^&#]*)/i.exec(s), v = m ? String(m[1]).toLowerCase() : null;
    M.s = s; M.v = v === null ? null : ['0', 'off', 'false', 'no'].indexOf(v) >= 0 ? false : ['', '1', 'on', 'true', 'yes'].indexOf(v) >= 0 ? true : null;
    return M.v;
  } catch (e) { return null; }
}
function campQuietOn() { const a = campQuietAddr(); return a === null ? typeof campFlag === 'function' && campFlag('quiet') : a; }
const campQuietRow = id => campQuietOn() && typeof campFlag === 'function' && campFlag(id);
const campQuietNew = () => ({ keys: {}, sigAt: -1e9, fought: false, pressed: false, away: false, reached: false, a: 0 });
const campQuietText = (key, vars, plain) => { const t = typeof uiText === 'function' ? uiText(key, vars) : ''; return t && t !== key ? t : plain; };
const campQuietFlown = C => (C && typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null) || null;
const campQuietAboard = C => !!C && typeof campNumAboard === 'function' && !!campNumAboard(C);

// ---- 1: the keys ----
function campQuietCodes(group) {
  const K = typeof CAMP_KEYS === 'object' && CAMP_KEYS ? CAMP_KEYS : {}, of = id => (K[id] && Array.isArray(K[id].codes) ? K[id].codes : []);
  const ord = of('numord').length ? of('numord') : ['Digit1', 'Numpad1', 'Digit2', 'Numpad2', 'Digit3', 'Numpad3'];
  const dock = typeof CAMP_DOCKKEY === 'object' && CAMP_DOCKKEY && CAMP_DOCKKEY.on && CAMP_DOCKKEY.key ? CAMP_DOCKKEY.key.codes : [];
  if (group === 'orders') return ord.concat(dock);
  if (group === 'foot') return ord.concat(of('numpick'), of('dock0'), of('frinext'), of('friprev'), of('hostiles'), of('order'), of('map'));
  return [];
}
function campQuietPress(Q, code, t) {
  if (!Q || !code) return [];
  const out = ['orders', 'foot'].filter(g => campQuietCodes(g).indexOf(code) >= 0);
  out.forEach(g => { Q.keys[g] = t; });
  if (campQuietOrderKey().codes.indexOf(code) >= 0) Q.pressed = true; // order 1's own key: the start line has done its job
  return out;
}
function campQuietKeyA(Q, group, t) {
  const at = Q && Q.keys ? Q.keys[group] : undefined; if (typeof at !== 'number') return 0;
  const K = CAMPQUIET.keys, d = t - at; if (d < 0) return 1;
  return d <= K.showMs ? 1 : Math.max(0, 1 - (d - K.showMs) / K.fadeMs);
}
function campQuietFootLit(C) {
  if (!C || typeof campTeachChips !== 'function') return false;
  try { return campTeachChips(C).length > 0 || (typeof campTeachLights === 'function' && Object.keys(campTeachLights(C) || {}).length > 0); } catch (e) { return false; }
}

// ---- 2: the start line ----
function campQuietOrderKey() { // the key that flies HIM to the goal: Q where his own three keys are on (CAMP_MEKEYS, src/data_controls.js; Troy, 26 Dec 2026: "fix the line", since 1 sends the wing and Q flies Hale); else order 1's key as the key table has it: { cap, codes }
  if (typeof CAMP_MEKEYS === 'object' && CAMP_MEKEYS && CAMP_MEKEYS.on && CAMP_MEKEYS.keys && CAMP_MEKEYS.keys.megoal) { const m = CAMP_MEKEYS.keys.megoal; return { cap: String(m.k), codes: m.codes.slice() }; }
  const N = typeof CAMP_NUMKEYS === 'object' && CAMP_NUMKEYS && CAMP_NUMKEYS.rows && CAMP_NUMKEYS.rows.orders ? CAMP_NUMKEYS.rows.orders.k : null, cap = N && N.length ? String(N[0]) : '';
  return { cap, codes: /^[0-9]$/.test(cap) ? ['Digit' + cap, 'Numpad' + cap] : [] };
}
function campQuietOrderName() { const r = typeof campKeyRowAs === 'function' ? campKeyRowAs('goal') : null; return r && r.label ? String(r.label) : ''; } // the row the list calls the goal's (src/data_controls.js, src/campfleetq.js)
function campQuietStart(Q, C) {
  if (!Q || !C || C.result || !campQuietRow('qstart') || Q.pressed || Q.fought || Q.reached) return null;
  if (!(typeof campNumKeysOn === 'function' && campNumKeysOn(C))) return null;
  if (typeof m11slipHush === 'function' && m11slipHush(C)) return null;   // the lean 1.1 that opens with a jump (src/m11slip.js): nothing to fly to before the ambush
  const f = campQuietFlown(C); if (!f || campQuietAboard(C) || (C.m1cine && C.m1cine.on)) return null;
  const g = typeof campNumGoal === 'function' ? campNumGoal(C) : null, k = campQuietOrderKey(), label = campQuietOrderName(); if (!g || !k.cap || !label) return null;
  const at = g.unit || g, near = Math.hypot(at.x - f.x, at.y - f.y) <= CAMPQUIET.start.reach + (g.unit ? g.unit.r || 0 : 0); // REACHED is an arrival: a goal he starts beside (the transport of 1.1, which then leaves) is not reached until he has been away from it
  if (!near) Q.away = true; else if (Q.away) { Q.reached = true; return null; }
  return { key: k.cap, label };
}

// ---- 3: the numbers on the cards ----
function campQuietNums(C) {
  const out = { hale: '', pim: '', noor: '' };
  if (!C || !campQuietRow('qnums') || !(typeof campNumKeysOn === 'function' && campNumKeysOn(C)) || typeof CAMPNUMKEYS !== 'object') return out;
  const aboard = campQuietAboard(C);
  Object.keys(CAMPNUMKEYS.picks).forEach(d => { const who = CAMPNUMKEYS.picks[d]; if (!(who in out)) return; if (aboard && (who === 'hale' || String(d) === '0')) return; out[who] = String(d); });
  return out;
}

// ---- 4: the guns are busy ----
function campQuietSignals(C) {
  const f = campQuietFlown(C), none = { fire: false, hit: false, near: false }; if (!C || !f || !(f.hp > 0) || campQuietAboard(C)) return none;
  const inp = C.cockpit && C.cockpit.input, K = CAMPQUIET.fight, ago = at => (typeof at === 'number' ? C.t - at : Infinity);
  return { fire: !!(inp && (inp.fire || inp.zv)), hit: Math.min(ago(f.hurtAt), ago(f.fshHitAt)) < 250,
    near: (C.ships || []).some(u => u.team === 'alien' && u.hp > 0 && !u.docked && Math.hypot(u.x - f.x, u.y - f.y) - (u.r || 0) <= K.near) };
}
function campQuietBare(Q, C) {
  if (!Q || !C) return false; const S = campQuietSignals(C), K = CAMPQUIET.fight;
  if (C.t < Q.sigAt) Q.sigAt = -1e9; // (the battle's clock started again)
  if (S.fire || S.hit || S.near) { Q.sigAt = C.t; Q.fought = true; }
  return campQuietRow('qfight') && !C.result && C.t - Q.sigAt < K.busyMs + K.backMs;
}
function campQuietFade(a, bare, ms, still) {
  const K = CAMPQUIET.fight, to = bare ? 1 : 0; if (still) return to; if (!(ms > 0)) return a;
  const step = ms / (bare ? K.outMs : K.inMs); return to > a ? Math.min(to, a + step) : Math.max(to, a - step);
}
function campQuietMarks(scene) { const Q = scene && scene.juice ? scene.juice.quiet : null; return Q && Q.q && campQuietRow('qfight') ? Math.max(0, Math.min(1, 1 - Q.q.a)) : 1; }

// ---- 5: the goal box says what to do now ----
// THE PARTS, read from the mission's own state (nothing is kept here):
//   lean 1.1 (src/m1story.js C.m1.hail: wait, quiet, scene, charge, fight)
//     road     before the rocks, nothing hostile                         Stay with the transport
//     boats    the ambush, a torpedo boat alive (the duel off)           Kill the torpedo boats   · n left
//     ambush   the ambush, fighters only                                 Kill the three fighters  (the count as a word; the last one: Kill the last fighter)
//     hail     the mercenaries talk: the fire is held on all sides       Hold your fire
//     fight    they charge the transport                                 Guard the transport      · n left
//     slip     the field is clear, the slip drive is coming              Stay with the transport
//   lean 1.2 (src/m2story.js, the scenes said: C.m1.flow.done)
//     claim    before the raid                                           Guard the miners
//     raid     raiders on the east claim                                 Drive off the raiders    · n left
//     hold     the claim is clear, the envoy leaves                      Stay with the miners
//     mayday   her mayday, he is not there yet                           Get to the envoy
//     swoop    the ambush round her                                      Save the envoy           · n left
//     safe     the field is clear                                        Stay with the envoy
const CAMPQUIET_LINES = {
  'm11.road': 'Stay with the transport', 'm11.boats': 'Kill the torpedo boats', 'm11.ambush': 'Kill the {n} fighters', 'm11.last': 'Kill the last fighter', 'm11.many': 'Kill the fighters',
  'm11.hail': 'Hold your fire', 'm11.fight': 'Guard the transport', 'm11.slip': 'Stay with the transport',
  'm12.claim': 'Guard the miners', 'm12.raid': 'Drive off the raiders', 'm12.hold': 'Stay with the miners', 'm12.mayday': 'Get to the envoy', 'm12.swoop': 'Save the envoy', 'm12.safe': 'Stay with the envoy'
};
const CAMPQUIET_NUM = ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
function campQuietLine(C) {
  if (!C || !C.m1 || C.result || !campQuietRow('qgoal')) return null;
  const m = C.m1, lean12 = typeof m12leanIs === 'function' && m12leanIs(C), lean11 = !lean12 && !m.m2 && typeof m11leanIs === 'function' && m11leanIs(C); if (!lean11 && !lean12) return null;
  const foes = (C.ships || []).filter(u => u.team === 'alien' && u.hp > 0), n = foes.length; // (the ones still in their rocks count: the line says how many there are to kill, not how many are out)
  const T = (id, vars) => campQuietText('camp.quiet.line.' + id, vars, String(CAMPQUIET_LINES[id] || '').replace('{n}', vars && vars.n != null ? vars.n : '')), left = k => (k > 0 ? campQuietText('camp.quiet.left', { n: k }, k + ' left') : '');
  const mk = (id, sub, textId, vars) => ({ id, text: T(textId || id, vars), sub: sub || '' });
  if (lean11) {
    const h = String(m.hail || '');
    if (h === 'quiet' || h === 'scene' || h === 'charge') return mk('m11.hail');
    if (h === 'fight') return n > 0 ? mk('m11.fight', left(n)) : mk('m11.slip');
    if (!n) return mk('m11.road');
    const boats = foes.filter(u => u.kind === 'tboat').length; if (boats > 0) return mk('m11.boats', left(boats));
    if (!foes.every(u => CAMPQUIET.fighters.indexOf(u.kind) >= 0) || n > CAMPQUIET.goal.words) return mk('m11.ambush', left(n), 'm11.many');
    return n === 1 ? mk('m11.ambush', '', 'm11.last') : mk('m11.ambush', '', 'm11.ambush', { n: campQuietText('camp.quiet.num.' + n, null, CAMPQUIET_NUM[n]) });
  }
  const done = id => !!(m.flow && m.flow.done && m.flow.done[id]);
  if (done('swoop1')) return n > 0 ? mk('m12.swoop', left(n)) : mk('m12.safe');
  if (done('mayday')) return mk('m12.mayday');
  if (done('raid')) return n > 0 ? mk('m12.raid', left(n)) : mk('m12.hold');
  return n > 0 ? mk('m12.raid', left(n)) : mk('m12.claim');
}
function campQuietGoal(C, g) {
  const L0 = g ? campQuietLine(C) : null, L = typeof m11wavesLine === 'function' ? m11wavesLine(C, L0) : L0; if (!L || !L.text) return g;   /* (src/m11waves.js: "Wave 2 of 3" in the box's small line while the mercenaries of 1.1 come in waves) */
  return Object.assign({}, g, { label: L.text, value: L.sub, frac: null, ghost: null, quiet: L.id });
}
