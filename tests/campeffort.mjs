// smoke: Heavier brake and turn-and-burn effort (card space-game-heavier-brake-and-turn-effort): off in the shipped game, on in the lab, no meter
// Run: node tests/campeffort.mjs
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame(), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
g.run(`window.__stop = (lab, kind) => { const C = { lab }, u = { kind: kind || 'fighter', vx: 600, vy: 0, rot: 0 }; const top = 600, inp = { reverse: true, brake: true, thrust: 0 }; u.efBrake = campEffortBrake(C, u); let t = 0; while (t < 10 && (u.vx || u.vy)) { campStrafeStep(u, inp, 720, 1 / 60, top); t += 1 / 60; } return t; };
window.__burn = (lab, off, turn) => { const C = { lab }, u = { kind: 'fighter', vx: 400 * Math.cos(off), vy: 400 * Math.sin(off), rot: 0 }; let m = 1; for (let i = 0; i < 40; i++) m = campEffortThrust(C, u, turn, 1 / 60); return m; };`);
console.log('A. the brake');
const shipped = J('__stop(false)'), lab = J('__stop(true)');
check('shipped game: a full-speed stop takes today 0.75 s', Math.abs(shipped - 0.75) < 0.05, shipped);
check('lab: the same stop takes about 1.5 s', lab > 1.4 && lab < 1.7, lab);
check('bigger hulls brake even weaker (cruiser slower than fighter)', J('__stop(true, "cruiser")') > lab * 1.5);
check('the rows scale it (brake effort 1 is as before)', (g.run('CAMP.effort.brake = 1;'), Math.abs(J('__stop(true)') - 0.75) < 0.05) && (g.run('CAMP.effort.brake = 0.5;'), true));
console.log('B. turn and burn');
check('shipped game: thrust is never cut', J('__burn(false, 3, 1)') === 1);
check('lab: flying straight, full thrust', J('__burn(true, 0, 0)') > 0.99);
check('lab: nose far from the way he goes, thrust cut by about the penalty or more', J('__burn(true, 3, 0)') < 0.75);
check('lab: a hard turn cuts thrust too', J('__burn(true, 0, 1)') < 0.75);
check('lab: it never goes to nothing (no meter, no stall)', J('__burn(true, 3, 1)') >= 0.2);
check('the spool comes back after a turn (about 0.3 s)', (g.run('window.__u = { vx: 400, vy: 0, rot: 0 }; window.__C = { lab: true }; for (let i = 0; i < 30; i++) campEffortThrust(__C, __u, 1, 1 / 60);'), J('__u.efSp') < 0.2) && (g.run('for (let i = 0; i < 24; i++) campEffortThrust(__C, __u, 0, 1 / 60);'), J('__u.efSp') > 0.95));
check('the rows exist, each with words', ['effortbrake', 'effortsize', 'effortpenalty', 'effortspool', 'efforton'].every(id => J(`CAMP_TUNE.rows.some(r => r.id === '${id}')`) && !/^camp\./.test(J(`uiText('camp.ui.tune.row.${id}')`))));
console.log(failed ? `\nFAILED ${failed}` : '\nCAMPEFFORT PASS'); process.exit(failed ? 1 : 0);
