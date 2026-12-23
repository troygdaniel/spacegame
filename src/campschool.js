// ---------- FLIGHT SCHOOL: FIRST FLIGHT, the rules (Troy, 22 Dec 2026: "create a new tutorial section.. using the "h" keys section as a starting point. have the ships look and feel as they do.. walk the pilot through the basics.. bring up either the full or small version of the keyboard and mapping.. step by step.. to train them") ----------
// His answers: Flight School is the home, on the title screen; it holds the lab ("training becomes lab or virtual training"), the key mapping and a quick tutorial; hands-on practice of the basics; the SMALL
// keyboard; six steps: fly and brake, fire, Tab target and missile, Q W E shortcuts, order the wing with 1 2 3 and Enter, dock with D. He approved the mock ("looks good").
// FIRST FLIGHT IS A BATTLE OF THE REAL GAME. Its level ('school') is made like the Flight Lab's (src/camplab.js: lazily, so no table that walks CAMP.levels sees it) and the battle is a lab battle (C.lab: nothing
// ends it, nothing is saved, no spare is lost, the cruiser is never lost) with C.school on top. Hale, Pim, Noor and the cruiser are the game's own ships with their own handling, guns, missile, autopilot, wing
// orders and docking: NOTHING OF THE FLIGHT IS WRITTEN HERE. What is here: the six steps, the practice drones, and the checks.
// A PRACTICE DRONE is a pirate hull (CAMPSCHOOL.drone.kind) with a small hull of its own (CAMPSCHOOL.drone.hp: about a second of his gun, or one missile) whose AI is the three lines of campSchoolDroneAI: it holds its place, or drifts round it, and never fires (campAI asks before any pilot's rule).
// EVERY TASK IS TICKED FROM WHAT HAPPENED, read from the battle's own state each tick, never from a key: the fighter gained speed under thrust, its nose turned, it came through the ring, it stopped under the
// brake; its gun fired; the drone it hit is gone; the mark is on a drone; a homing shot of his is in flight at one; the order that flies him is the goal's and he is there (to his target: the order is his and the ship has begun to close on it, no arrival asked); the wing's orders are what 1, 2, 3 or
// Enter give; he is aboard. A drone that something else destroyed (the cruiser's turrets, a pilot before he was asked) is put out again, so the task is still his.
// When every task of a step is ticked the step waits CAMPSCHOOL.good ms ("Good.") and the next begins; after the last the lesson is done (S.done) and the battle idles under the end card.
// THE KEYS of a step are ROLES, read from the key tables when they are asked for (campSchoolKey: CAMP_KEYS in src/data_controls.js as the page's installs left it, CAMPNUMKEYS.orders for the wing's three
// digits): no letter is written here, so a key that moves moves on the strip and in the words (the task lines and Noor's lines take the caps as {up}, {fire}, {megoal} and so on).
// Switch: CAMP.flags.school (ON; set here), ?school=0 in the address: no Flight School anywhere, the title's Training door as before. Only on a page that has the whole mapping the lesson teaches (campDockKeyStatic:
// D docks, Q W E fly him, 1 2 3 order: the page he plays, the lab, a lane). Pure (no Phaser, no page): tests/school.mjs. The picture is src/campschooldraw.js, the title's screen src/schoolmenu.js, the words content/text/school.md.
//   schoolOn()                      the switch, for this page
//   campSchoolEnsure()              the level is in CAMP.levels.school (made once); returns it
//   campSchoolNew(C)                called by campNew for that level: a lab battle with C.school = { step, ok, acc, goodAt, done, drones, goal, ring, wing, n }
//   campSchoolBegin(C, i)           step i begins: the last step's drones go, its own are put out, the goal is set; past the last step the lesson is done
//   campSchoolSkip(C)               the Skip step button: the next step begins (nothing is ticked)
//   campSchoolTick(C, dt)           once a tick: the checks, "Good." and the next step
//   campSchoolDroneAI(C, u, dt)     a practice drone's whole AI: true when u is one
//   campSchoolOneMissile(C)         is the missile key one missile a press in this battle (First Flight: yes; src/camplockon.js asks)
//   campSchoolGoal(C)               the goal of the step as the autopilot's row (campNavGoal asks first), or null
//   campSchoolKey(role, step)           a key of the tables: { role, k (the caps as the page shows them), codes, group, tone, t (its word on the strip) } or null where the page has no such key
//   campSchoolKeys(i)               the keys of step i, in the strip's order (a role the page has not is left out)
//   campSchoolModel(C)              PURE: what the card, the strip and the end card show, or null out of the lesson
const CAMPSCHOOL = {
  level: 'school', addr: 'school', flag: 'school', who: 'noor',
  good: 1400,                                                    // ms a finished step says "Good." before the next begins
  drone: { kind: 'skiff', hp: 4, drift: [90, 60], rate: 0.6, back: 600 }, // the practice drone: a pirate hull; a drifting one swings this far round its place (px), at this pace (rad/s); back: ms before one that was not his kill is put out again
  // hp: THE DRONE'S OWN SMALL HULL (Troy, 23 Dec 2026, playing it: "the practice drone takes too long to kill"). It had the mission skiff's hull (30) and the missions' harder fight (CAMP.hardfight: every hit worth half): 84 of the
  // hits his aim help sends (0.36 each), 15 s of his gun held on it. Now 4, and the harder fight leaves a practice drone alone (src/camphardfight.js campHardNot): 6 of those hits (0.71 each), about one second of his gun, or one
  // missile, or one shot he lands with no help. A mission's skiff is as it was.
  missile: { one: true },                                        // MISSILES ARE NORMAL (Troy, 23 Dec 2026, playing it: "missiles should be normal.. not many at once"): in First Flight one press of the missile key is ONE homing missile at the marked drone, the moment
                                                                 // it is pressed. Holding it locks nothing and a release fires nothing (in a mission the same key held locks several and the release fires one at each: src/camplockon.js, which asks campSchoolOneMissile). false: as a mission
  need: { thrust: 0.5, speed: 40, turn: 1.2, ring: 110, stop: 30, shots: 5, goal: 260, cruiser: 560, target: 520, fly: 0.5, closed: 60 }, // s of thrust with the ship moving; px/s that is "moving"; rad the nose must turn; px from the ring's middle; px/s that is "stopped"; shots of his gun; px from the goal, the cruiser and the target that is "there"; fly, closed: s the order that flies him at his target must hold, and px he must have closed on it since, for that task (no arrival is asked)
  // where things are, px from where the cruiser starts (she lies still, nose to the right; he leaves her to the right)
  steps: [
    { id: 'fly', keys: ['up', 'turn', 'down', 'boost'], tasks: ['thrust', 'turn', 'ring', 'stop'], ring: [1150, -330] },
    { id: 'guns', keys: ['fire', 'up', 'turn'], tasks: ['fire', 'kill'], drones: [[1500, 260, 0]] },
    { id: 'missile', keys: ['enemy', 'missile', 'fire'], tasks: ['mark', 'missile', 'clear'], drones: [[1650, -420, 1], [1750, 520, 1]] },
    { id: 'auto', keys: ['megoal', 'mecruiser', 'metarget', 'up'], tasks: ['goal', 'cruiser', 'target'], goal: [1500, -900], drones: [[1700, 800, 0]], mark: true },
    { id: 'wing', keys: ['ordgoal', 'ordcruiser', 'ordme', 'enemy', 'order'], tasks: ['form', 'wgoal', 'attack'], goal: [1300, -800], drones: [[1900, 600, 1]], wing: true },
    { id: 'dock', keys: ['medock'], tasks: ['dock'], wing: true }
  ]
};
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.school === undefined) CAMP.flags.school = true;
function schoolAddrOff() { try { return typeof location !== 'undefined' && !!location && new RegExp('[?&]' + CAMPSCHOOL.addr + '=(0|off|false|no)(?:&|#|$)', 'i').test(String(location.search || '')); } catch (e) { return false; } }
const schoolOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags[CAMPSCHOOL.flag] && !schoolAddrOff() && typeof campDockKeyStatic === 'function' && campDockKeyStatic() && typeof CAMP_DOCKKEY === 'object' && !!CAMP_DOCKKEY.on;
const campSchoolText = (key, vars, plain) => { const t = typeof uiText === 'function' ? uiText(key, vars) : ''; return t && t !== key ? t : (plain === undefined ? key : plain); };
function campSchoolEnsure() {
  if (CAMP.levels[CAMPSCHOOL.level]) return CAMP.levels[CAMPSCHOOL.level];
  const places = { field: { x: 0, y: 0, name: campSchoolText('school.place.field', null, 'Training field'), kind: 'rock', seed: 7, r: 40, hidden: true } };
  CAMPSCHOOL.steps.forEach(st => { if (st.goal) places['goal' + st.id] = { x: st.goal[0], y: st.goal[1], name: campSchoolText('school.goal', null, 'Goal'), kind: 'rock', seed: 7, r: 0, hidden: true }; }); // a step's goal is a place of the level that nothing draws (the autopilot's rows know a place): the picture is src/campschooldraw.js
  CAMP.levels[CAMPSCHOOL.level] = {
    name: campSchoolText('school.first.name', null, 'First Flight'), start: 'field', startAt: [0, 0], earth: false, startOre: 0, moons: [], docks: {}, outposts: {}, places, rocks: [], anomalies: [],
    missions: [{ id: 'school', kind: 'lab', par: 0, waves: [], convoys: [] }]
  };
  return CAMP.levels[CAMPSCHOOL.level];
}
function campSchoolNew(C) {
  if (typeof campLabNew === 'function') campLabNew(C); // a lab battle: no goal of the mission's, no score, nothing ends it, nothing is saved (src/camplab.js)
  C.school = { step: -1, ok: [], acc: {}, goodAt: 0, done: false, drones: [], goal: null, ring: null, wing: false, n: 0, skipped: 0 };
  return C.school;
}
const campSchoolOneMissile = C => !!(C && C.school) && !!CAMPSCHOOL.missile && !!CAMPSCHOOL.missile.one; // asked by campLockTick (src/camplockon.js): the missile key is one missile a press here
const campSchoolFlown = C => (typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null);
const campSchoolAboard = C => !!(C.fq && C.fq.docked) || (typeof campDock0OnPad === 'function' && campDock0OnPad(C));
const campSchoolWing = C => { const f = campSchoolFlown(C); return C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked && u !== f); };
const campSchoolDrones = C => (C.school ? C.school.drones.map(d => C.by[d.id]).filter(u => u && u.hp > 0) : []);
function campSchoolDrone(C, at) { // one practice drone: [x, y, drifts] from where the cruiser started
  const K = CAMPSCHOOL.drone, p = campPlaces(C.level).field, x = p.x + at[0], y = p.y + at[1], u = campSpawn(C, K.kind, x, y); if (!u) return null;
  u.school = { x0: x, y0: y, move: !!at[2], ph: 0 }; u.rot = Math.PI; u.vx = 0; u.vy = 0; u.seen = true; u.hold = true; u.cname = campSchoolText('school.drone', null, 'Practice drone');
  if (K.hp > 0) u.hp = u.maxHp = K.hp; // its own small hull: the bar is full at spawn and empties as he hits it (the bar is hp over maxHp: src/camphitbar.js)
  const d = { id: u.id, at, by: "", wing: false, u }; C.school.drones.push(d); return d;
}
function campSchoolDroneAI(C, u, dt) {
  const D = u && u.school; if (!D) return false;
  if (!D.move) { u.vx = 0; u.vy = 0; u.x = D.x0; u.y = D.y0; return true; }
  const K = CAMPSCHOOL.drone, x = D.x0 + Math.cos(D.ph) * K.drift[0], y = D.y0 + Math.sin(D.ph * 1.3) * K.drift[1]; D.ph += dt * K.rate;
  const nx = D.x0 + Math.cos(D.ph) * K.drift[0], ny = D.y0 + Math.sin(D.ph * 1.3) * K.drift[1];
  u.vx = dt > 0 ? (nx - x) / dt : 0; u.vy = dt > 0 ? (ny - y) / dt : 0; u.x = nx; u.y = ny; if (u.vx || u.vy) u.rot = Math.atan2(u.vy, u.vx);
  return true;
}
function campSchoolClear(C) { // the step's drones go (no kill is counted, nothing is left behind)
  const S = C.school, gone = {}; S.drones.forEach(d => { gone[d.id] = 1; }); S.drones = [];
  C.ships = C.ships.filter(u => !(u.school && gone[u.id])); Object.keys(gone).forEach(id => { delete C.by[id]; if (C.tgt === id) C.tgt = ''; });
}
function campSchoolBegin(C, i) {
  const S = C && C.school; if (!S) return false;
  campSchoolClear(C); S.n++; S.goodAt = 0; S.acc = {}; S.goal = null; S.ring = null;
  if (i >= CAMPSCHOOL.steps.length) { S.step = CAMPSCHOOL.steps.length; S.ok = []; S.done = true; S.wing = true; return true; }
  const st = CAMPSCHOOL.steps[Math.max(0, i)], p = campPlaces(C.level).field; S.step = Math.max(0, i); S.done = false; S.ok = st.tasks.map(() => false); S.wing = !!st.wing;
  if (st.ring) S.ring = { x: p.x + st.ring[0], y: p.y + st.ring[1], r: CAMPSCHOOL.need.ring };
  if (st.goal) S.goal = { x: p.x + st.goal[0], y: p.y + st.goal[1], place: 'goal' + st.id };
  (st.drones || []).forEach(at => campSchoolDrone(C, at));
  const O = C.clickord && C.clickord.hale; if (O && O.kind !== 'dock' && typeof campClickOrdEnd === 'function') campClickOrdEnd(C, 'hale', 'done'); // an order that was flying him is over: the new step starts with the stick in his hand
  if (st.id !== 'dock' && campSchoolAboard(C) && typeof campDock0Leave === 'function') campDock0Leave(C); // he went aboard early: the deck sends him out again
  if (!st.wing) campSchoolWing(C).forEach(u => { u.order = { type: 'guard', at: { kind: 'carrier' } }; }); // the wing waits by the cruiser until its own step
  if (st.mark && S.drones[0] && typeof campTgtHold === 'function') campTgtHold(C, S.drones[0].id); // the step that flies him to his target begins with one marked
  return true;
}
function campSchoolSkip(C) { const S = C && C.school; if (!S || S.done) return false; S.skipped++; return campSchoolBegin(C, Math.max(0, S.step) + 1); }
function campSchoolGoal(C) { // the autopilot's row for the step's goal: what Q flies him to and 1 sends the wing to
  const S = C && C.school, g = S && !S.done ? S.goal : null; if (!g) return null;
  return { id: 'place:' + g.place, kind: 'place', name: campSchoolText('school.goal', null, 'Goal'), x: g.x, y: g.y, r: 0 };
}
const campSchoolOk = (S, id) => { const st = CAMPSCHOOL.steps[S.step], i = st ? st.tasks.indexOf(id) : -1; if (i >= 0 && !S.ok[i]) { S.ok[i] = true; return true; } return false; };
const campSchoolHas = (S, id) => { const st = CAMPSCHOOL.steps[S.step], i = st ? st.tasks.indexOf(id) : -1; return i >= 0 && !!S.ok[i]; };
function campSchoolTick(C, dt) {
  const S = C && C.school; if (!S || S.done) return;
  if (S.step < 0) { if (!campSchoolFlown(C)) return; campSchoolBegin(C, 0); } // the lesson begins when he has the stick (the lab hands it to him a moment after the battle opens)
  if (S.goodAt) { if (C.t >= S.goodAt) campSchoolBegin(C, S.step + 1); return; }
  const N = CAMPSCHOOL.need, st = CAMPSCHOOL.steps[S.step], A = S.acc, f = campSchoolFlown(C), I = C.cockpit && C.cockpit.input, c = C.carrier, ok = id => campSchoolOk(S, id);
  const sp = f ? Math.hypot(f.vx || 0, f.vy || 0) : 0, O = C.clickord && C.clickord.hale && f && C.clickord.hale.id === f.id ? C.clickord.hale : null, near = (a, b, d) => !!a && !!b && Math.hypot(a.x - b.x, a.y - b.y) <= d;
  // the drones: who hit each last, and one that went without his doing is put out again after a moment
  const live = {}; S.drones.forEach(d => { const u = C.by[d.id] || d.u; if (u && !d.gone) { d.u = u; d.by = u.killer || u.hitBy || d.by; if (u.hp > 0 && C.by[d.id] === u) live[d.id] = 1; } });
  S.drones.forEach(d => { if (!live[d.id] && !d.gone) { d.gone = true; d.u = null; d.mine = !!f && d.by === f.id; d.wingKill = !!d.wing; d.goneAt = C.t; } });
  if (st.id === 'fly' && f && I) {
    if (I.thrust > 0 && sp > N.speed) { A.thrust = (A.thrust || 0) + dt; A.moved = true; } if (A.thrust >= N.thrust) ok('thrust');
    if (A.rot !== undefined && I.turn) A.turn = (A.turn || 0) + Math.abs(Math.atan2(Math.sin(f.rot - A.rot), Math.cos(f.rot - A.rot))); A.rot = f.rot; if (A.turn >= N.turn) ok('turn');
    if (S.ring && near(f, S.ring, S.ring.r) && sp > N.speed) ok('ring');
    if (I.brake && A.moved && campSchoolHas(S, 'thrust') && sp < N.stop) ok('stop');
  } else if (st.id === 'guns') {
    if (f && C.cockpit) { if (A.shot !== undefined && C.cockpit.nextShot > A.shot && I && I.fire) A.shots = (A.shots || 0) + 1; A.shot = C.cockpit.nextShot; } if (A.shots >= N.shots) ok('fire');
    if (S.drones.length && S.drones.every(d => d.gone && d.mine)) ok('kill');
  } else if (st.id === 'missile') {
    const mine = id => !!live[id], tg = C.tgt && mine(C.tgt) ? C.tgt : '';
    if (tg) ok('mark');
    if (campSchoolHas(S, 'mark') && f && ((C.rockets || []).some(m => mine(m.target)) || (C.bullets || []).some(b => b.homeId && mine(b.homeId) && !b.dead))) ok('missile');
    if (S.drones.length && S.drones.every(d => d.gone && d.mine)) ok('clear');
  } else if (st.id === 'auto' && f) {
    if (O && O.kind === 'go' && O.to && near(O.to, S.goal, 40) && near(f, S.goal, N.goal)) ok('goal');
    if (O && O.kind === 'guard' && c && O.target === c.id && near(f, c, N.cruiser)) ok('cruiser');
    // E ticks when he SETS OFF, not on arrival (Troy, 23 Dec 2026: "e fly to your target.. doesnt matter if i get all the way there"): the order that flies him at the live drone has held for N.fly s and the ship has
    // closed N.closed px on it since the order began (or is already beside it). Any moment the order is not his (the stick taken back, the drone gone) starts the count again.
    const t = O && O.kind === 'attack' && live[O.target] ? C.by[O.target] : null;
    if (t) { const d = Math.hypot(f.x - t.x, f.y - t.y); if (!(A.fly > 0)) A.from = d; A.fly = (A.fly || 0) + dt; if (A.fly >= N.fly && (A.from - d >= N.closed || d <= N.target)) ok('target'); } else A.fly = 0;
  } else if (st.id === 'wing' && f) {
    const W = campSchoolWing(C), all = fn => W.length > 0 && W.every(u => !!u.order && fn(u.order));
    if (all(o => o.type === 'guard' && !!o.at && o.at.id === f.id)) ok('form');
    if (S.goal && all(o => o.type === 'hold' && !!o.at && near(o.at, S.goal, 40))) ok('wgoal');
    S.drones.forEach(d => { if (live[d.id] && W.some(u => u.order && u.order.type === 'attack' && (u.order.target === d.id || (u.order.tg && u.order.tg.id === d.id)))) d.wing = true; });
    if (S.drones.length && S.drones.every(d => d.gone && d.wingKill)) ok('attack');
  } else if (st.id === 'dock') {
    if (campSchoolAboard(C)) ok('dock');
  }
  // a drone that went and was not the task's kill: a new one in its place
  const want = st.id === 'wing' ? d => d.wingKill : d => d.mine;
  S.drones.slice().forEach(d => { if (d.gone && !want(d) && C.t - d.goneAt >= CAMPSCHOOL.drone.back) { S.drones.splice(S.drones.indexOf(d), 1); campSchoolDrone(C, d.at); } });
  if (S.ok.length && S.ok.every(Boolean)) S.goodAt = C.t + CAMPSCHOOL.good;
}
// ---- the keys of a step, from the key tables ----
function campSchoolCap(code, plain) { // the cap as the drawn keyboard of the Keys page shows it (an arrow is its arrow), else the table's own word
  const B = typeof SCRKB === 'object' && SCRKB ? SCRKB : null; let cap = '';
  if (B) { (B.rows || []).forEach(r => r.forEach(k => { if (k[0] === code) cap = k[1]; })); (B.arrows || []).forEach(r => r.forEach(k => { if (k[0] === code) cap = k[1]; })); }
  return cap || plain || '';
}
function campSchoolKey(role, step) { // step: the id of the step whose strip asks (a key may have its own word there: school.k.<step>.<role>)
  if (typeof CAMP_KEYS !== 'object' || !CAMP_KEYS) return null;
  const K = CAMP_KEYS, has = id => !!(K[id] && K[id].codes && K[id].codes.length); let codes = null, k = '';
  if (role === 'turn') { if (!has('fly')) return null; const not = (has('up') ? K.up.codes : []).concat(has('down') ? K.down.codes : []); codes = K.fly.codes.filter(c => not.indexOf(c) < 0); k = codes.map(c => campSchoolCap(c, '')).join(' '); }
  else if (role === 'enemy') { if (!has('hostiles')) return null; codes = K.hostiles.codes.slice(); k = K.hostiles.k; }
  else if (/^ord(me|goal|cruiser)$/.test(role)) { const N = typeof CAMPNUMKEYS === 'object' && CAMPNUMKEYS ? CAMPNUMKEYS.orders : null, d = N ? Object.keys(N).find(x => N[x] === role.slice(3)) : null; if (!d || !has('numord') || K.numord.codes.indexOf('Digit' + d) < 0) return null; codes = ['Digit' + d]; k = String(d); }
  else { if (!has(role)) return null; codes = K[role].codes.slice(); k = role === 'up' || role === 'down' ? campSchoolCap(codes[0], K[role].k) : K[role].k; }
  if (!codes || !codes.length) return null;
  let group = 'fly', tone = ''; // its group and colour are the Keys page's own (src/scrkeysmap.js), found by the key itself
  try { const M = typeof scrKeysMapModel === 'function' ? scrKeysMapModel() : null, id = M ? codes.map(c => M.byCode[c]).find(Boolean) : '', it = id ? M.items.find(x => x.id === id) : null; if (it) { group = it.g; tone = it.tone || ''; } } catch (e) { /* the plain colour */ }
  return { role, k, codes, group, tone, t: (step && campSchoolText('school.k.' + step + '.' + role, null, '')) || campSchoolText('school.k.' + role, null, '') };
}
function campSchoolKeys(i) { // the strip's keys. THE WING'S DIGITS STAND IN THE KEYBOARD'S ORDER, 1 2 3 (Troy, 23 Dec 2026: "the 312 .. bottom strip.. should be 123"): the digit keys of a step are put in rising order in the places they hold, whatever
  const st = CAMPSCHOOL.steps[i], K = st ? st.keys.map(r => campSchoolKey(r, st.id)).filter(Boolean) : []; // order the table names them in and wherever the digits move to. The TASKS on the card keep their own order (form on me first): they are another list
  const dig = k => /^Digit\d$/.test(k.codes[0] || ''), ds = K.filter(dig).sort((a, b) => +a.k - +b.k); let n = 0;
  return K.map(k => (dig(k) ? ds[n++] : k));
}
function campSchoolVars() { // every cap the words may name
  const v = {}; ['up', 'down', 'turn', 'boost', 'fire', 'enemy', 'missile', 'megoal', 'mecruiser', 'metarget', 'ordme', 'ordgoal', 'ordcruiser', 'order', 'medock', 'help'].forEach(r => { const k = campSchoolKey(r); v[r] = k ? k.k : ''; });
  v.name = campSchoolText('school.name', null, 'Flight School'); v.first = campSchoolText('school.first.name', null, 'First Flight'); v.sim = campSchoolText('school.sim.name', null, 'Sim Deck'); v.keys = campSchoolText('school.keys.name', null, 'Key Chart'); // the four working names, each one string
  return v;
}
function campSchoolModel(C) {
  const S = C && C.school; if (!S) return null;
  const n = CAMPSCHOOL.steps.length, V = campSchoolVars(), T = (k, vars, plain) => campSchoolText(k, Object.assign({}, V, vars || {}), plain), help = campSchoolKey('help');
  const bar = { back: V.name, skip: T('school.bar.skip', null, 'Skip step'), keys: T('school.bar.keys', null, 'all keys'), esc: (CAMP_KEYS.pause || {}).k || '', help: help ? help.k : '' };
  if (S.done) return { done: true, step: n, of: n, bar, end: { title: T('school.end.title', null, 'You\'re cleared to fly.'), sub: T('school.end.sub', null, ''), again: T('school.end.again', null, 'Fly it again'), back: V.name, againKey: (CAMP_KEYS.pick || {}).k || '', backKey: bar.esc } };
  if (S.step < 0) return { done: false, wait: true, step: 0, of: n, bar };
  const st = CAMPSCHOOL.steps[S.step];
  return { done: false, step: S.step, of: n, id: st.id, head: T('school.step', { n: S.step + 1, of: n }, 'Step ' + (S.step + 1) + ' of ' + n), name: T('school.s.' + st.id + '.name'), who: T('school.who', null, 'NOOR'), say: T('school.s.' + st.id + '.say'),
    tasks: st.tasks.map((id, i) => ({ id, ok: !!S.ok[i], t: T('school.t.' + st.id + '.' + id) })), dots: CAMPSCHOOL.steps.map((x, i) => (i < S.step ? 'done' : i === S.step ? 'cur' : '')),
    keys: campSchoolKeys(S.step), good: S.goodAt > 0, goodWord: T('school.good', null, 'Good.'), bar,
    ring: S.ring ? Object.assign({ word: T('school.ring', null, 'FLY THROUGH') }, S.ring) : null, goal: S.goal ? Object.assign({ word: T('school.goal', null, 'Goal') }, S.goal) : null };
}
