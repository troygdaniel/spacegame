// smoke: the one-fight feel test (card space-game-one-fight-feel-test; src/camponefight.js, src/camponefightdraw.js): a bare lab fight behind ?lab=1&onefight=1 with three switches, and nothing of it outside the test
// plain Node.
//   A  off: no address, no test; with every switch flipped a seeded mission fight and a plain lab fight end exactly as with the defaults; the turrets' reach is its own
//   B  bare: Hale alone against three raiders, no wing, the cruiser far off and nobody's goal; three more after the beat; never more than four alive, even with more made by hand
//   C  wingmen: Noor and Pim guard his fighter; they do not finish the raider he is on (left at a fifth, one line), they do finish another, and his own shot kills
//   D  cruiser: beside the fight; her turrets reach half as far only with the switch on, only in the test
//   E  feedback rules: the run under 30 percent (once), the tell's hold, the hit's shove, each off with its switch; his own fighter is not lost
//   F  the scene half: the keys, the strip's words, the note, the freeze, the edge arrow's place; the words and the N panel's rows
// Run: node tests/camponefight.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`(() => { try { const v_ = (${e}); return v_ === undefined ? 'null' : JSON.stringify(v_); } catch (e) { return JSON.stringify({ THROWS: e.message }); } })()`));
const OF = ['ofwing', 'ofcruiser', 'ofyours', 'ofgun', 'ofhit', 'ofdamage', 'ofkill', 'ofrun', 'oftell', 'ofcam'];
g.run(`campLabEnsure();
  window.OF0 = {}; ${JSON.stringify(OF)}.forEach(k => { OF0[k] = CAMP.flags[k]; });
  window.flags = o => { Object.keys(OF0).forEach(k => { CAMP.flags[k] = OF0[k]; }); Object.assign(CAMP.flags, o || {}); };
  window.steps = (C, k) => { for (let i = 0; i < k; i++) campStep(C, 1 / 30); };
  window.mk = (o, seed) => { flags(o); CAMPOF.force = true; window.C = campNew('lab', [], { seed: seed || 1 }); CAMPOF.force = null; steps(C, 40); return C; }; // (40 steps: the lab has taken the stick, the first wave is not in yet)
  window.me = () => C.by[C.cockpit.id];
  window.foes = () => C.ships.filter(u => u.team === 'alien' && u.hp > 0);
  window.mates = () => C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.cockpit);
  window.sig = C => JSON.stringify([Math.round(C.t), C.kills, C.shield, C.bullets ? C.bullets.length : 0, C.ships.map(u => [u.id, +u.x.toFixed(3), +u.y.toFixed(3), +u.hp.toFixed(3), +(u.nextShot || 0).toFixed(1)])]);`);

console.log('A. off: nothing of the test outside it');
check('the address: onefight, =1, on, true, yes ask for it; =0, another name and nothing do not', ['?lab=1&onefight=1', '?onefight', '?lab=1&preview=1&ONEFIGHT=on', '?onefight=yes'].every(s => J(`campOneFightAddr(${JSON.stringify(s)})`) === true) && ['?lab=1', '?onefight=0', '?onefights=1', '', '?lab=1&onefight=no'].every(s => J(`campOneFightAddr(${JSON.stringify(s)})`) === false));
check('a lab battle with no word of it in the address is not a test, and neither is a mission', J('(() => { const a = campNew("lab", [], { seed: 1 }), b = campNew(1, [], { seed: 1 }); return !a.onefight && !b.onefight; })()'));
check('the table: the two mode switches are off and the feedback switches on, and each is a row of the N panel in the group of the test', J('!CAMP.flags.ofwing && !CAMP.flags.ofcruiser && ["ofyours","ofgun","ofhit","ofdamage","ofkill","ofrun","oftell","ofcam"].every(k => CAMP.flags[k] === true)') && OF.every(k => J(`(campTuneRow("${k}") || {}).group`) === 'onefight'));
const flip = '{ ofwing: true, ofcruiser: true, ofyours: false, ofgun: false, ofhit: false, ofdamage: false, ofkill: false, ofrun: false, oftell: false, ofcam: false }';
const fight = (lvl, pre) => J(`(() => { const run = o => { flags(o); const C = campNew(${lvl}, [], { seed: 7 }); ${pre} C.input.fire = true; steps(C, 900); return sig(C); }; const a = run(), b = run(${flip}), c = run({ ofwing: true, ofcruiser: true }); flags(); return [a === b, a === c, a.length]; })()`);
const m1 = fight('1', ''), lb = fight('"lab"', 'steps(C, 40); campLabSpawn(C, "raider", 6, "ahead");');
check('a seeded mission fight of 30 s ends exactly the same with every switch flipped as with the defaults (ships, hulls, guns, clock)', m1[0] && m1[1] && m1[2] > 100, JSON.stringify(m1));
check('and so does a plain lab fight against six raiders', lb[0] && lb[1] && lb[2] > 100, JSON.stringify(lb));
check('outside the test the turrets reach what they reached, whatever the cruiser switch says, and a hit is not touched', J('(() => { flags({ ofcruiser: true }); const C = campNew(1, [], { seed: 1 }); const r = [campReach(C), campOneFightReach(C), campOneFightHurt(C, C.carrier, 5, ""), campOneFightRun(C, C.carrier, 0.03)]; flags(); return r; })()').join() === '500,1,5,false');

console.log('B. bare');
g.run('mk();');
check('the test is on, he has the stick, and before the first wave there is nobody else: no wingman, no raider', J('!!C.onefight && !!C.cockpit && mates().length === 0 && foes().length === 0'));
check('the cruiser is parked far away (60,000 px) and stays there', J('campDist(C.carrier, me())') > 59000 && (g.run('steps(C, 60);'), J('campDist(C.carrier, me())') > 59000 && J('Math.hypot(C.carrier.vx, C.carrier.vy)') === 0));
check('the first wave is three real raiders, ahead of his nose, marked as the test\'s', J('foes().length') === 3 && J('foes().every(u => u.kind === "raider" && u.of && u.def === PIRATES.raider || u.def.key === "raider")') && J('C.onefight.wave') === 1);
check('a raider of the test fights his fighter, never the far cruiser (it closes on him)', (() => { const d0 = J('Math.min(...foes().map(u => campDist(u, me())))'); g.run('steps(C, 60);'); const r = J('[Math.min(...foes().map(u => campDist(u, me()))), foes().every(u => u.hitBy === me().id)]'); return r[0] < d0 && r[1]; })());
g.run('window.t1 = null; foes().forEach(u => campHurt(C, u, 1e6, me().id)); steps(C, 1); window.tk = C.t;');
check('the three dead: nothing for the beat (2.5 s), then three more; the kills are his', J('foes().length') === 0 && (g.run('steps(C, 60);'), J('foes().length') === 0) && (g.run('steps(C, 20);'), J('foes().length') === 3 && J('C.onefight.wave') === 2) && J('campOneFightStatus(C)').mine === 3);
check('the cap: with a fourth made by hand there are four; with eight more made by hand there are still four, and no kill was counted for the ones taken out', (g.run('campLabSpawn(C, "raider", 1, "ahead"); steps(C, 1);'), J('foes().length') === 4) && (g.run('window.k0 = C.kills; campLabSpawn(C, "raider", 8, "around"); steps(C, 1);'), J('foes().length') === 4 && J('C.kills === k0')));
check('over five minutes of an endless fight (every raider shot by him as it comes) there are never more than four alive, and the waves go on', J('(() => { let most = 0; for (let i = 0; i < 9000; i++) { if (i % 150 === 0) foes().forEach(u => campHurt(C, u, 1e6, me().id)); campStep(C, 1 / 30); most = Math.max(most, foes().length); } return [most <= 4, C.onefight.wave >= 20, C.result === null]; })()').every(Boolean));

check('the lab\'s own reset (Shift+Home) brings the cruiser to the field: the test parks her far off again at the next tick', (g.run('campLabReset(C); steps(C, 1);'), J('campDist(C.carrier, me())') > 59000));

console.log('C. wingmen');
g.run('mk({ ofwing: true }); steps(C, 60);');
check('the switch on: two wingmen beside him, the wing\'s own pilots, guarding HIS fighter (not the cruiser)', J('mates().length') === 2 && J('mates().every(u => u.order && u.order.type === "guard" && u.order.at.id === me().id && u.pilot && campDist(u, me()) < 1200)'));
g.run('window.r = foes()[0]; window.w = mates()[0]; campHurt(C, r, 2, me().id); C.events.length = 0;');
check('the raider he last hit: a wingman\'s shots take it down to a fifth of its hull and no further, however many', (v => Array.isArray(v) && v.every(Boolean))(J(`(() => { for (let i = 0; i < 40; i++) campHurt(C, r, 9, w.id); return [r.hp > 0, Math.abs(r.hp - r.maxHp * 0.2) < 1e-6]; })()`)), J('[r.hp, r.maxHp]'));
check('and one line says so, once: "He\'s smoking. He\'s yours."', J('C.events.filter(e => e.type === "ofsay" && e.key === "camp.of.yours").length') === 1 && J('uiText("camp.of.yours")') === "He's smoking. He's yours.");
check('his own shot finishes it, and the kill is his', (g.run('window.m0 = C.ownKills | 0; campHurt(C, r, 1e6, me().id);'), J('r.hp <= 0 && (C.ownKills | 0) === m0 + 1')));
check('a raider he is NOT on is the wingman\'s to kill', (g.run('window.r2 = foes().find(u => u.id !== C.onefight.last && !(C.cockpit.aim && C.cockpit.aim.id === u.id) && C.tgt !== u.id); campHurt(C, r2, 1e6, w.id);'), J('r2.hp <= 0')));
check('the raider his guns track (the auto-target) is his too, before he has hit it', J('(() => { const r3 = foes()[0]; C.onefight.last = ""; C.cockpit.aim = { id: r3.id }; campHurt(C, r3, 1e6, w.id); const ok = r3.hp > 0; C.cockpit.aim = null; return ok; })()'));
check('with "Wingmen leave your target" off a wingman kills what he was on', (g.run('mk({ ofwing: true, ofyours: false }); steps(C, 60); window.r = foes()[0]; campHurt(C, r, 2, me().id); campHurt(C, r, 1e6, mates()[0].id);'), J('r.hp <= 0')));
check('with no cruiser to be mended at, a wingman is never taken under 35 percent of his hull (so he does not fly off to a cruiser that is not there)', (g.run('mk({ ofwing: true }); steps(C, 60); window.w = mates()[0]; w.fsh = 0; for (let i = 0; i < 50; i++) campHurt(C, w, 20, foes()[0].id);'), J('w.hp > 0 && w.hp >= w.maxHp * 0.35 - 1e-6')));
check('the switch off again: the wingmen are gone and none comes back', (g.run('flags({ ofwing: false }); steps(C, 90);'), J('mates().length') === 0));

console.log('D. cruiser');
g.run('mk({ ofcruiser: true }); steps(C, 60);');
check('the switch on: the cruiser is beside the fight (700 px behind where he was), still, and whole', J('campDist(C.carrier, me())') < 1600 && J('C.carrier.hp > 0'));
check('her turrets reach half as far, only with the switch on and only in the test (250 against 500)', J('campReach(C)') === 250 && (g.run('flags({ ofcruiser: false });'), J('campReach(C)') === 500) && J('(() => { flags({ ofcruiser: true }); const r = campReach(campNew(1, [], { seed: 1 })); flags({ ofcruiser: true }); return r; })()') === 500);
check('a raider 400 px from her is out of her guns\' reach here (no turret picks it), one 150 px from her is not', J('(() => { foes().forEach(u => { u.hp = 0; }); steps(C, 1); const c = C.carrier, far = campSpawn(C, "raider", c.x + 400, c.y); campTurrets(C); const a = C.turrets.some(t => t.target === far.id); far.x = c.x + 150; campTurrets(C); const b = C.turrets.some(t => t.target === far.id); return [a, b]; })()').join() === 'false,true');
check('the raiders still come for his fighter, not for her', (g.run('mk({ ofcruiser: true }); steps(C, 90);'), J('foes().length === 3 && foes().every(u => u.hitBy === me().id)')));

console.log('E. the feedback rules');
g.run('mk(); steps(C, 60); window.r = foes()[0]; r.hp = r.maxHp * 0.25; window.d0 = campDist(r, me()); C.events.length = 0; steps(C, 45);');
check('a raider under 30 percent of its hull runs: 1.5 s on it is farther off, its nose is away from him, and a line says so once', J('campDist(r, me()) > d0 + 150') && J('Math.abs(campWrap(Math.atan2(r.y - me().y, r.x - me().x) - r.rot)) < 0.5') && J('campOneFightRunning(C, r)'), J('[d0, campDist(r, me())]'));
check('it runs for 4 s, then comes back and does not run a second time', (g.run('steps(C, 90);'), J('!campOneFightRunning(C, r) && r.hp > 0')) && (g.run('window.d1 = campDist(r, me()); steps(C, 60);'), J('campDist(r, me()) < d1')));
check('with the switch off it does not run', (g.run('mk({ ofrun: false }); steps(C, 60); window.r = foes()[0]; r.hp = r.maxHp * 0.25; steps(C, 30);'), J('!r.ofRun')));
g.run('mk(); steps(C, 60); window.r = foes()[0]; window.put = () => { const m = me(); r.x = m.x + 300; r.y = m.y; r.vx = r.vy = 0; r.rot = Math.PI; r.ofOn = null; r.nextShot = C.t; }; put(); campOneFightTick(C, 1 / 30);');
check('the tell: a ready gun whose nose has just come onto him waits 0.3 s (the glint\'s whole swell), once for that pass', J('Math.round(r.nextShot - C.t)') === 300 && (g.run('r.nextShot = C.t; campOneFightTick(C, 1 / 30);'), J('r.nextShot === C.t')));
check('and the glint of the feel pass reads that wait: nothing yet, then growing to the shot', J('(() => { put(); campOneFightTick(C, 1 / 30); const a = campJuiceTellOf(C, r, me()); r.nextShot = C.t + 100; const b = campJuiceTellOf(C, r, me()); return a < 0.05 && b > 0.6; })()'));
check('with the switch off the gun does not wait', (g.run('flags({ oftell: false }); put(); campOneFightTick(C, 1 / 30);'), J('r.nextShot === C.t')));
g.run('mk(); steps(C, 60); window.r = foes()[0]; r.vx = r.vy = 0; r.nextShot = C.t; window.dir = Math.atan2(r.y - me().y, r.x - me().x); campHurt(C, r, 1, me().id);');
check('his hit shoves the raider 45 px/s along the shot and holds its gun 140 ms; a second hit at once does not shove again', Math.abs(J('Math.hypot(r.vx, r.vy)') - 45) < 1e-6 && J('Math.abs(campWrap(Math.atan2(r.vy, r.vx) - dir)) < 1e-6') && J('Math.round(r.nextShot - C.t)') === 140 && (g.run('campHurt(C, r, 1, me().id);'), Math.abs(J('Math.hypot(r.vx, r.vy)') - 45) < 1e-6));
check('his gun bites: each of his hits takes an eighth of a raider\'s hull, so the eighth kills; with the switch off a hit takes what the game\'s gun takes; a wingman\'s hit is never raised', (g.run('mk(); steps(C, 60); window.r = foes()[0]; window.h0 = r.hp; campHurt(C, r, 0.71, me().id);'), Math.abs(J('h0 - r.hp') - J('r.maxHp / 8')) < 1e-6) && (g.run('for (let i = 0; i < 7; i++) campHurt(C, r, 0.71, me().id);'), J('r.hp <= 0')) && (g.run('mk({ ofgun: false }); steps(C, 60); window.r = foes()[0]; window.h0 = r.hp; campHurt(C, r, 0.71, me().id);'), Math.abs(J('h0 - r.hp') - 0.71) < 1e-6) && (g.run('mk({ ofwing: true }); steps(C, 60); window.r = foes()[1]; window.h0 = r.hp; campHurt(C, r, 0.71, mates()[0].id);'), Math.abs(J('h0 - r.hp') - 0.71) < 1e-6));
check('with the switch off his hit only hurts', (g.run('mk({ ofhit: false }); steps(C, 60); window.r = foes()[0]; r.vx = r.vy = 0; r.nextShot = C.t; campHurt(C, r, 1, me().id);'), J('r.vx === 0 && r.vy === 0 && r.nextShot === C.t')));
check('his own fighter is not lost in the test: the hit that would kill him mends him whole, is counted, and says so', (g.run('mk(); steps(C, 60); me().fsh = 0; C.events.length = 0; campHurt(C, me(), 1e6, foes()[0].id);'), J('!!C.cockpit && me().hp === me().maxHp && C.onefight.downs === 1 && C.events.some(e => e.type === "ofsay" && e.key === "camp.of.down")')));

console.log('F. the scene half and the words');
g.run(`mk(); steps(C, 60); window.toasts = []; window.toast = (s, t) => { toasts.push(t); };
  window.S = { camp: C, mode: 'play', ofHold: 0 };`);
check('the keys: I flips the wingmen, O the cruiser, Y puts both off; another key and a key with Shift are not the test\'s', J('campOneFightKey(S, { code: "KeyI" }) && campFlag("ofwing")') && J('campOneFightKey(S, { code: "KeyO" }) && campFlag("ofcruiser")') && J('campOneFightKey(S, { code: "KeyY" }) && !campFlag("ofwing") && !campFlag("ofcruiser")') && J('campOneFightKey(S, { code: "KeyV" })') === false && J('campOneFightKey(S, { code: "KeyI", shiftKey: true })') === false && J('toasts.length') === 3);
check('a key in a battle that is not the test does nothing', J('campOneFightKey({ camp: campNew(1, [], { seed: 1 }), mode: "play" }, { code: "KeyI" })') === false);
check('the strip: the kills that are his, the time, the wave, the raiders alive, and the three keys with what is on', (() => { g.run('campTuneResetAll && campTuneResetAll(); flags(); mk(); steps(C, 60); campHurt(C, foes()[0], 1e6, me().id); steps(C, 1);'); const t = J('campOneFightStripText(C)'); return /^ONE FIGHT {3}kills 1 {3}time 0:0\d {3}wave 1 {3}raiders 2\nY bare {3}I wingmen off {3}O cruiser off/.test(t); })(), J('campOneFightStripText(C)'));
check('the strip is empty for a battle that is not the test', J('campOneFightStripText(campNew(1, [], { seed: 1 }))') === '');
check('his hit\'s note: the feel pass\'s own with the switch off or outside the test; with it on, 740 Hz on a whole hull rising to over double as the hull goes', J('(() => { const r = foes()[0]; r.hp = r.maxHp; const a = campOneFightHitF(C, { id: r.id }, 1180); r.hp = r.maxHp * 0.5; const b = campOneFightHitF(C, { id: r.id }, 1180); r.hp = 0.01; const c = campOneFightHitF(C, { id: r.id }, 1180); flags({ ofhit: false }); const d = campOneFightHitF(C, { id: r.id }, 1180); flags(); const e = campOneFightHitF(campNew(1, [], { seed: 1 }), { id: "x" }, 1180); return [Math.round(a), b > a && c > b, c > 1600, d, e]; })()').join() === '740,true,true,1180,1180');
check('the freeze: the sim\'s step is times 0 while it lasts and 1 otherwise', J('campOneFightHoldK({ ofHold: 40 })') === 0 && J('campOneFightHoldK({ ofHold: 0 })') === 1 && J('campOneFightHoldK({})') === 1 && J('CAMPOFD.kill.stop >= 60 && CAMPOFD.kill.stop <= 90'));
check('the arrow home: none while she is in the view; else on the view\'s edge, 40 px in, pointing at her', J('campOneFightEdge({ x: 0, y: 0, width: 1000, height: 600 }, 500, 300, 40)') === null && (() => { const e = J('campOneFightEdge({ x: 0, y: 0, width: 1000, height: 600 }, 3000, 300, 40)'), f = J('campOneFightEdge({ x: 0, y: 0, width: 1000, height: 600 }, 500, -5000, 40)'); return e.x === 960 && e.y === 300 && Math.abs(e.a) < 1e-9 && f.x === 500 && f.y === 40 && Math.abs(f.a + Math.PI / 2) < 1e-9; })());
check('the piece is one of the feel hook\'s, behind its own switch, and its frame and event do nothing in a battle that is not the test', J('CAMPJUICE.parts.some(p => p.id === "onefight" && p.flag === "onefight")') && J('(() => { const p = CAMPJUICE.parts.find(q => q.id === "onefight"), s = { camp: campNew(1, [], { seed: 1 }), juice: {}, mode: "play" }; p.reset(s); p.event(s, { type: "boom", by: "x", team: "alien" }, { id: "x" }); p.frame(s, 16, null, null); return s.ofHold === 0 && s.juice.of.pops.length === 0; })()'));
check('his kill in the test starts the freeze, kicks the view and leaves a pop; with the kill switch off none of it', J('(() => { const p = CAMPJUICE.parts.find(q => q.id === "onefight"), shakes = [], s = { camp: C, juice: {}, mode: "play", time: { now: 1000 }, cameras: { main: { zoom: 1, shake(ms, k) { shakes.push(ms); } } } }; p.reset(s); const e = { type: "boom", by: me().id, team: "alien", x: 0, y: 0 }; p.event(s, e, me()); const a = [s.ofHold, shakes.length, s.juice.of.pops.length]; flags({ ofkill: false }); p.reset(s); p.event(s, e, me()); const b = [s.ofHold, s.juice.of.pops.length]; flags(); return a.concat(b); })()').join() === '75,1,1,0,0');
check('every row and the group have their words, and the three lines are shown only (the voice pack never says them)', OF.every(k => !/^camp\./.test(J(`uiText("camp.ui.tune.row.${k}")`))) && !/^camp\./.test(J('uiText("camp.ui.tune.group.onefight")')) && ['camp.of.yours', 'camp.of.run', 'camp.of.down'].every(k => !/^camp\./.test(J(`uiText("${k}")`))));
check('a quiet game: nothing in this test wrote to the console as an error', g.errors.length === 0, g.errors.join(' | '));

console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
