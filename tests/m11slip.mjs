// smoke: Mission 1.1 opens with a slip jump (src/m11slip.js, CAMP.flags.m11slip; Troy, 27 Dec 2026): the spool, the go, the party carried down the same road as one body, the stop short of the ambush's cue, the stick taken and given back, the ambush a beat after the stop with the same three fighters and the same lines, coming in from ahead (M11SLIP.foes), Enter skips it; off, ?m11slip=0 and any other battle are as they were
// Run: node tests/m11slip.mjs   (exit code 1 on a failed check; about 30 s: six flights of a minute with nobody at the stick)
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 700) + ')' : ''}`); } };
const page = (o = {}) => nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map(), quickroad: 'table', duel: 'table', m11lean: 'table' }, o));
// one flight of `secs` seconds from the mission's start, nobody at the stick; `mid` is run once at `at` s. What comes back: the times of the jump's parts, the party's speed, a hash of every ship's place each tick
const FLY = (secs, at = -1, mid = '') => `(() => { try {
  location = { search: '?lab=1&preview=1' + (typeof ADDR === 'string' ? ADDR : ''), pathname: '/play/index.html' };
  const C = campNew(1, [], { seed: 1, pace: CAMP.pace.start }); campCockpitStartPilot(C); const stick0 = C.cockpit ? C.cockpit.id : '';
  const R = { stick0, spool: null, go: null, out: null, back: null, amb: null, vmax: 0, jerk: 0, said: [], during: [], foes: '', roadOut: null, form0: null, form1: null, fx: [], hash: 0, cineAt: [], fire: [], open: '' };
  let v0 = 0, midDone = false; const road = () => m11leanRoad(C), off = () => { const f = C.by['freighter-t1']; return f ? C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter').concat([C.carrier]).map(u => [Math.round(u.x - f.x), Math.round(u.y - f.y)]) : null; };
  for (let i = 0; i < 60 * ${secs}; i++) {
    if (!midDone && ${at} >= 0 && C.t >= ${at} * 1000) { midDone = true; ${mid} }
    campStep(C, 1 / 60); C.events.length = 0; const O = C.m1.open, t = +(C.t / 1000).toFixed(2), busy = m11slipBusy(C);
    C.ships.concat([C.carrier]).forEach(u => { R.hash = (R.hash * 31 + Math.round(u.x * 10) + 7 * Math.round(u.y * 10)) | 0; });
    if (R.spool == null && C.cues.m11slipspool != null) { R.spool = t; R.cineAt.push(!!(C.m1cine && C.m1cine.on), !C.cockpit, !!C.ceasefire, !!(C.m1fx && C.m1fx.kind === 'slip')); }
    if (R.go == null && C.cues.m11slipgo != null) { R.go = t; R.form0 = off(); R.ids = O.ids.slice(); R.V = Math.round(O.plan.V); R.total = O.plan.total; }
    if (R.out == null && C.cues.m11slipout != null) { R.out = t; R.roadOut = Math.round(road()); R.form1 = off(); R.fx.push(C.m1fx == null); }
    if (R.out != null && R.back == null && !busy) { R.back = t; R.cineAt.push(!!(C.m1cine && C.m1cine.on), C.cockpit ? C.cockpit.id : '', !!C.ceasefire, C.m1cam == null); }
    if (R.amb == null && C.cues.m1ambush != null) { R.amb = t; R.foes = C.ships.filter(u => u.team === 'alien' && u.hp > 0).map(u => u.kind).sort().join(); R.roadAmb = Math.round(road()); { const f = C.by['freighter-t1'], Rd = m1rocksRoad(C), me = C.by[stick0], turn = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))); R.foeAt = C.ships.filter(u => u.team === 'alien' && u.hp > 0).map(u => [Math.round((u.x - f.x) * Rd.ux + (u.y - f.y) * Rd.uy), Math.round((u.y - f.y) * Rd.ux - (u.x - f.x) * Rd.uy), me ? Math.round(Math.hypot(u.x - me.x, u.y - me.y)) : -1, +turn(u.rot, Math.atan2(f.y - u.y, f.x - u.x)).toFixed(2), u.maxHp, Math.round(Math.hypot(u.vx, u.vy))]); R.meAt = me ? [Math.round((me.x - f.x) * Rd.ux + (me.y - f.y) * Rd.uy), Math.round((me.y - f.y) * Rd.ux - (me.x - f.x) * Rd.uy)] : null; } }
    if (R.amb != null && R.shotAt == null && C.bullets.some(b => b.team === 'alien')) R.shotAt = t;
    if (R.amb != null && t - R.amb <= 3 && C.by[stick0]) R.near3 = Math.min(R.near3 == null ? 1e9 : R.near3, ...C.ships.filter(u => u.team === 'alien' && u.hp > 0).map(u => Math.round(Math.hypot(u.x - C.by[stick0].x, u.y - C.by[stick0].y))));
    if (O && O.phase === 'run') { const v = Math.hypot(C.carrier.vx, C.carrier.vy); R.vmax = Math.max(R.vmax, v); R.jerk = Math.max(R.jerk, Math.abs(v - v0)); v0 = v; }
    if (C.m1scene && R.said.indexOf(C.m1scene.id) < 0) { R.said.push(C.m1scene.id); if (busy) R.during.push(C.m1scene.id); if (C.m1scene.id === 'ambush') R.lines = C.m1scene.lines.map(l => l.text).join(' | '); }
    if (busy && C.bullets && C.bullets.length) R.fire.push(t);
  }
  R.open = C.m1.open ? C.m1.open.phase : ''; R.t = C.t; R.result = C.result || ''; R.hail = C.m1.hail; R.easy = m11easyIs(C) || !!(C.m1 && C.m1.lean);
  return JSON.stringify(R); } catch (x) { return JSON.stringify({ THROWS: x.message + ' ' + String(x.stack).slice(0, 300) }); } })()`;
const fly = (g, secs, at, mid) => JSON.parse(g.run(FLY(secs, at, mid)));

console.log('A. off: the mission as it was');
const gOff = page(), off = fly(gOff, 45);
check('a suite that does not ask for the switch has it off, and nothing of the jump is made: no spool, no go, the ambush where it was (34.4 s, 4,190 px of road)', off.spool == null && off.go == null && off.open === 'off' && Math.abs(off.amb - 34.4) < 0.3 && Math.abs(off.roadAmb - 4190) < 12, off);
const gAddr = page({ m11slip: 'table' }); gAddr.run("var ADDR = '&m11slip=0'"); const addr = fly(gAddr, 45);
check('?m11slip=0 with the switch on in the table is that same flight, place for place every tick', addr.hash === off.hash && addr.amb === off.amb && addr.open === 'off', [addr.hash, off.hash]);
const gFat = nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map(), quickroad: 'table', duel: 'table', m11slip: 'table' })), fat = fly(gFat, 12);
check('the switch on but the lean 1.1 off: no jump (it is a change of the lean mission only)', fat.spool == null && fat.open === 'off', fat);

console.log('B. on: the jump');
const gOn = page({ m11slip: 'table' }), on = fly(gOn, 45), K = JSON.parse(gOn.run('JSON.stringify(M11SLIP)')), cue = JSON.parse(gOn.run('JSON.stringify(M1ROCKS.cue)'));
check('the table has the switch on, and it reads on with the lean 1.1', gOn.run('CAMP.flags.m11slip === true && m11slipOn()') === true);
check('the drive spools ' + K.wait + ' s into the flight: the stick is taken, the bars are down, nobody fires, the old picture is told (C.m1fx, kind slip)', Math.abs(on.spool - K.wait) < 0.05 && on.cineAt.slice(0, 4).every(Boolean), on);
check('the go is when the transport is out (4.0 s): he is in the run within five seconds of the mission starting', on.go >= K.wait + K.spool - 0.05 && on.go <= 5, on.go);
check('the party is the cruiser, the transport and the three pilots', on.ids && on.ids.length === 5 && on.ids.indexOf('freighter-t1') >= 0, on.ids);
check('the run takes ' + (K.up + K.hold + K.down) + ' s, tops at the plan\'s speed and never jumps (under 25 px/s between two ticks)', Math.abs(on.out - on.go - on.total) < 0.06 && Math.abs(on.total - (K.up + K.hold + K.down)) < 1e-9 && Math.abs(on.vmax - on.V) < 2 && on.V > 600 && on.V < 1100 && on.jerk < 25, [on.out - on.go, on.vmax, on.V, on.jerk]);
check('she stops ' + K.short + ' px of road short of the ambush\'s cue, and the old picture is over', Math.abs(on.roadOut - (cue - K.short)) <= 3 && on.fx[0] === true, on.roadOut);
check('the party is one body: every ship is where it was beside the transport, to the pixel', JSON.stringify(on.form0) === JSON.stringify(on.form1) && on.form0.length === 4, [on.form0, on.form1]);
check('the bars lift and the SAME fighter\'s stick is back ' + K.settle + ' s after the stop, the fire is let go, the camera goes home', Math.abs(on.back - on.out - K.settle) < 0.06 && on.cineAt[4] === false && on.cineAt[5] === on.stick0 && on.stick0 !== '' && on.cineAt[6] === false && on.cineAt[7] === true, on.cineAt);
check('nobody fired a shot during it', on.fire.length === 0, on.fire.slice(0, 5));
check('the ambush comes a beat after the stop (1.5 to 4 s), by the SAME rule (4,190 px of road flown), not ' + off.amb + ' s in', on.amb - on.out >= 1.5 && on.amb - on.out <= 4 && Math.abs(on.roadAmb - cue) < 12, [on.amb, on.out, on.roadAmb]);
check('it is the same ambush: the same three fighters, the same lines', on.foes === off.foes && on.foes === 'skiff,skiff,skiff' && on.lines === off.lines && /Contacts in the rocks/.test(on.lines || ''), [on.foes, on.lines]);
check('no radio scene began during the jump, and the launch\'s three lines (the bay\'s talk) are not said after a jump', on.during.length === 0 && on.said.indexOf('launch') < 0 && on.said.indexOf('ambush') >= 0, on.said);
check('the jump is over for good: its state is done, the mission\'s own slip to Ceres has not been touched', on.open === 'done' && gOn.run('typeof M1ACTS.acts.jump === "object" && M1ACTS.slip.up === 4') === true);

console.log('C. Enter skips it');
const sk1 = fly(page({ m11slip: 'table' }), 45, 5.2, 'R.skip = m11slipKey({ camp: C, mode: "play" }, { code: "Enter", repeat: false }); R.skipT = C.t / 1000;');
check('Enter in the run: the party is at once where it would have stopped, the bars are up and his stick is back', sk1.skip === true && Math.abs(sk1.roadOut - on.roadOut) <= 3 && sk1.out <= 5.3 && sk1.back <= 5.3 && sk1.cineAt[5] === sk1.stick0 && sk1.cineAt[4] === false && sk1.form0.every((o, i) => Math.abs(o[0] - sk1.form1[i][0]) <= 3 && Math.abs(o[1] - sk1.form1[i][1]) <= 3), sk1);
check('and the ambush comes a beat after, the same three', sk1.amb - sk1.out >= 1.5 && sk1.amb - sk1.out <= 4 && sk1.foes === 'skiff,skiff,skiff', [sk1.amb, sk1.out]);
const sk2 = fly(page({ m11slip: 'table' }), 45, 2, 'R.skip = m11slipSkip(C); R.cineSkip = !!(C.m1cine && C.m1cine.on); R.stickSkip = C.cockpit ? C.cockpit.id : "";');
check('Enter while it spools, before the transport is out: there is no jump, the stick is back at once, and the road is flown as it was (the ambush at ' + off.amb + ' s)', sk2.skip === true && sk2.cineSkip === false && sk2.stickSkip === sk2.stick0 && sk2.go == null && Math.abs(sk2.amb - off.amb) < 0.3, sk2);
check('any other key is not taken, and Enter is not taken when no jump is on', gOn.run('(() => { const C = campNew(1, [], { seed: 2, pace: CAMP.pace.start }); campCockpitStartPilot(C); for (let i = 0; i < 120; i++) campStep(C, 1 / 60); const a = m11slipKey({ camp: C, mode: "play" }, { code: "KeyQ" }), b = m11slipBusy(C); for (let i = 0; i < 60 * 14; i++) campStep(C, 1 / 60); return a === false && b === true && m11slipKey({ camp: C, mode: "play" }, { code: "Enter" }) === false; })()') === true);

console.log('E. after a jump the ambush comes in from ahead (M11SLIP.foes; Troy, 27 Dec 2026)');
{
  const Kf = K.foes, deg = a => Math.atan2(Math.abs(a[1]), a[0]) * 180 / Math.PI, A = on.foeAt || [];
  check('the table has it on, with a place for each of the three', !!Kf && Kf.on === true && Kf.ahead >= 1200 && Kf.ahead <= 2400 && Kf.places.length === 3, Kf);
  check('the three are made AHEAD of the party: each 1,300 to 2,100 px up the road from the transport and within 10 degrees of the heading the party arrived on', A.length === 3 && A.every(a => a[0] >= 1300 && a[0] <= 2100 && deg(a) <= 10), A);
  check('none is within 1,200 px of his fighter as it appears (it was 65 px), and none comes within 900 px of him in the first 3 s if he sits still', A.every(a => a[2] >= 1200) && on.near3 >= 900, [A.map(a => a[2]), on.near3]);
  check('a loose group, not a single file: both sides of the road (at least 250 px across), and one behind another (at least 300 px deep)', A.some(a => a[1] < -40) && A.some(a => a[1] > 40) && Math.max(...A.map(a => a[1])) - Math.min(...A.map(a => a[1])) >= 250 && Math.max(...A.map(a => a[0])) - Math.min(...A.map(a => a[0])) >= 300, A);
  check('his fighter is beside the transport (within 150 px), so ahead of her is ahead of him; each of them appears at rest with its nose to the transport', !!on.meAt && Math.hypot(on.meAt[0], on.meAt[1]) <= 150 && A.every(a => a[3] <= 0.05 && a[5] <= 30), [on.meAt, A]);
  check('each has a hiding rock of the strand within its reach (M1ROCKS.hide px): "Contacts in the rocks" is still true', gOn.run(`(() => { const C = campNew(1, [], { seed: 1, pace: CAMP.pace.start }); campCockpitStartPilot(C); m1rocksField(C); for (let i = 0; i < 60 * 14 && C.cues.m1ambush == null; i++) { campStep(C, 1 / 60); m1rocksField(C); } const F = m1rocksField(C), L = C.ships.filter(u => u.team === 'alien' && u.hp > 0); return !!F && L.length === 3 && L.every(u => m1rocksNear(F, u.x, u.y).d <= M1ROCKS.hide); })()`) === true);
  check('the fight still starts promptly: a player who sits still is shot at 3 to 7 s after the ambush comes', on.shotAt - on.amb >= 3 && on.shotAt - on.amb <= 7, [on.shotAt, on.amb]);
  const gOld = page({ m11slip: 'table' }); gOld.run('M11SLIP.foes.on = false'); const old = fly(gOld, 45);
  check('one value (M11SLIP.foes.on = false) is the old places: the three beside the transport where they were on this seed, the same jump and the same ambush', JSON.stringify((old.foeAt || []).map(a => [a[0], a[1]])) === '[[278,19],[42,20],[401,138]]' && old.amb === on.amb && old.out === on.out && old.lines === on.lines, old.foeAt);
  check('only their places are new: the same three hulls either way, and nothing else of the jump moved', JSON.stringify(A.map(a => a[4])) === JSON.stringify(old.foeAt.map(a => a[4])) && old.roadOut === on.roadOut && old.back === on.back && JSON.stringify(old.form1) === JSON.stringify(on.form1), [A, old.foeAt]);
  check('Enter in the run: they come in from ahead too; Enter before the go (no jump): the old ambush, 300 px up the road from her', (sk1.foeAt || []).length === 3 && sk1.foeAt.every(a => a[0] >= 1300 && a[2] >= 1200) && (sk2.foeAt || []).length === 3 && sk2.foeAt.every(a => Math.hypot(a[0], a[1]) <= 750), [sk1.foeAt, sk2.foeAt]);
  check('with the switch off they are where they always were (300 px up the road, 300 either way)', (off.foeAt || []).length === 3 && off.foeAt.every(a => Math.hypot(a[0] - 300, a[1]) <= 450), off.foeAt);
}

console.log('D. only where it belongs');
check('Mission 1.2 has no opening jump', gOn.run('(() => { const C = campNew(1, [], { seed: 1, mission: 1, pace: CAMP.pace.start }); for (let i = 0; i < 300; i++) campStep(C, 1 / 60); return !!C.m1 && !!C.m1.m2 && (!C.m1.open || C.m1.open.phase === "off") && !(C.m1cine && C.m1cine.on && C.cues.m11slipspool != null); })()') === true);
check('a picture can ask for the run: m11slipState is null before the spool and has the curve\'s three times after the go', gOn.run('(() => { const C = campNew(1, [], { seed: 3, pace: CAMP.pace.start }); campCockpitStartPilot(C); campStep(C, 1 / 60); const a = m11slipState(C); for (let i = 0; i < 60 * 5; i++) campStep(C, 1 / 60); const s = m11slipState(C); return a === null && !!s && s.go != null && s.up === M11SLIP.up && s.hold === M11SLIP.hold && s.down === M11SLIP.down && s.ids.length === 5 && s.open === true; })()') === true);
check('the start line ("1 Fly to the goal") and the stay-with-the-transport hint are not shown before the ambush of a mission that opens with a jump, and are as they were with the switch off', gOn.run('(() => { const C = campNew(1, [], { seed: 4, pace: CAMP.pace.start }); campCockpitStartPilot(C); let hush = 0, n = 0; for (let i = 0; i < 60 * 12; i++) { campStep(C, 1 / 60); n++; if (m11slipHush(C)) hush++; } CAMP.flags.m11slip = false; const D = campNew(1, [], { seed: 4, pace: CAMP.pace.start }); for (let i = 0; i < 300; i++) campStep(D, 1 / 60); CAMP.flags.m11slip = true; return hush === n && m11slipHush(D) === false; })()') === true);
const look = fly(page({ m11slip: 'table', cinema: 'table', cineslip: 'table' }), 45);
check('the cinematic look (cinema, cineslip) on or off: the same flight, place for place every tick (the picture writes nothing)', look.hash === on.hash && look.amb === on.amb && look.out === on.out, [look.hash, on.hash]);
check('nothing was said on the error console', gOn.errors.length === 0 && gOff.errors.length === 0, gOn.errors.concat(gOff.errors).join(' | '));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
