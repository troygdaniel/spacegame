// smoke: Thrust builds while UP is held (card space-game-thrust-builds-speed-bar): lab only, a tap is a nudge, letting go resets, the shipped game is as before
// Run: node tests/campbuild.mjs
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame(), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
g.run(`window.__hold = (lab, secs) => { const C = { lab }, S = {}; let m = 1; for (let i = 0; i < Math.round(secs * 60); i++) m = campBuildThrust(C, S, 1, 1 / 60); return m; };`);
check('the defaults: build-up 1.6 s from a 0.2 start', J('[CAMP.thrustBuild.time, CAMP.thrustBuild.start]').join() === '1.6,0.2');
check('shipped game: UP is full push at once', J('__hold(false, 0.05)') === 1);
check('lab: a tap (0.05 s) is a small nudge, near the start share', J('__hold(true, 0.05)') < 0.3);
check('lab: it builds the longer UP is held (0.5 s < 1 s < 1.6 s)', J('__hold(true, 0.5)') < J('__hold(true, 1)') && J('__hold(true, 1)') < J('__hold(true, 1.7)'));
check('lab: held for the whole time, the full push', Math.abs(J('__hold(true, 2)') - 1) < 1e-9);
check('lab: letting go starts it again from the start share', (g.run('window.__S = {}; window.__C = { lab: true }; for (let i = 0; i < 120; i++) campBuildThrust(__C, __S, 1, 1 / 60); campBuildThrust(__C, __S, 0, 1 / 60);'), J('campBuildThrust(__C, __S, 1, 1 / 60)') < 0.3));
check('the row 0 turns it off in the lab', (g.run('CAMP.thrustBuild.time = 0;'), J('__hold(true, 0.05)') === 1) && (g.run('CAMP.thrustBuild.time = 1.6;'), true));
g.run(`window.__grip = (lab, turn, secs) => { const C = { lab }, u = { vx: 400, vy: 0, rot: 1.0 }; for (let i = 0; i < Math.round(secs * 60); i++) campTurnGrip(C, u, turn, 1 / 60); return { sp: Math.hypot(u.vx, u.vy), ang: Math.atan2(u.vy, u.vx) }; };`);
check('turn grip: the shipped game never changes the drift', J('__grip(false, 1, 1)').sp === 400 && J('__grip(false, 1, 1)').ang === 0);
check('turn grip: in the lab a full turn swings the path toward the nose and bleeds speed', J('__grip(true, 1, 1)').ang > 0.3 && J('__grip(true, 1, 1)').ang < 1.0 && J('__grip(true, 1, 1)').sp < 395);
check('turn grip: no turn, nothing changes; a half turn does half as much', J('__grip(true, 0, 1)').sp === 400 && J('__grip(true, 0.5, 1)').ang < J('__grip(true, 1, 1)').ang);
check('turn grip rows exist, each with words', ['gripull', 'gripbleed'].every(id => J(`CAMP_TUNE.rows.some(r => r.id === '${id}')`) && !/^camp\./.test(J(`uiText('camp.ui.tune.row.${id}')`))));
check('the rows exist, each with words', ['buildtime', 'buildstart'].every(id => J(`CAMP_TUNE.rows.some(r => r.id === '${id}')`) && !/^camp\./.test(J(`uiText('camp.ui.tune.row.${id}')`))));
console.log(failed ? `\nFAILED ${failed}` : '\nCAMPBUILD PASS'); process.exit(failed ? 1 : 0);
