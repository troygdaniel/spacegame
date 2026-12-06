// smoke: Enemy flight (hostile fighters fly with the engine along the nose), Enemy count and the lane defaults (night card space-game-enemies-fly-like-me)
// Run: node tests/campenemyfly.mjs
import { nodeGame } from './nodegame.mjs';
import { readFileSync } from 'node:fs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
console.log('A. defaults');
check('off and 1x in node and on main (the lane page turns them on with ?preview=1)', J('[CAMP.enemyFly.on, CAMP.alien.count, CAMP.alien.toughness]').join() === '0,1,1.25' && /preview=1/.test(readFileSync(new URL('../src/campenemyfly.js', import.meta.url), 'utf8')));
check('the three rows exist', J('["enemyfly","enemycount","enemytough"].every(id => !!campTuneRow(id))'));
console.log('B. count');
check('count 1: a wave of 3 raiders is 3', J('campEnemyCount("raider", 3)') === 3);
g.run('CAMP.alien.count = 2;');
check('count 2: 3 raiders become 6, a tower and a mothership stay as they are', J('campEnemyCount("raider", 3)') === 6 && J('campEnemyCount("tower", 2)') === 2 && J('campEnemyCount("mother", 1)') === 1);
check('capped: a wave of 12 gets 6 more at most', J('campEnemyCount("raider", 12)') === 18);
console.log('C. flight');
g.run(`window.__mk = () => { const C = window.C = campNew(1, [], { seed: 5, mission: 0 }); C.god = true; campStep(C, 1); return C; };`);
J('(__mk(), 0)');
g.run(`window.__side = () => { const u = campSpawn(C, 'raider', 0, 0); u.rot = 0; u.vx = 0; u.vy = 0; u.agile = 1; const m = { ang: Math.PI / 2, face: 0, thrust: 1, snap: false }; for (let i = 0; i < 30; i++) campDogMove(C, u, m, 1 / 30); return u; };`);
g.run('CAMP.enemyFly.on = 0; CAMP.dog.side = 0.35; window.U0 = __side();');
g.run('CAMP.enemyFly.on = 1; window.U1 = __side();');
check('a push at right angles to the nose slides far less with Enemy flight on', J('Math.abs(U1.vy)') < J('Math.abs(U0.vy)') * 0.5, J('[U0.vy, U1.vy]'));
g.run('CAMP.enemyFly.on = 1; CAMP.alien.count = 1;');
J('(__mk(), 0)'); g.run("for (let i = 0; i < 900; i++) campStep(C, 1 / 30);");
check('a battle with it on runs 30 seconds with every ships place and speed a real number', J('C.ships.every(u => Number.isFinite(u.x) && Number.isFinite(u.y) && Number.isFinite(u.vx || 0))'));
check('the lane flag helper reads ?preview=1 only', /campLanePage/.test(readFileSync(new URL('../src/campenemyfly.js', import.meta.url), 'utf8')));
console.log(failed ? `${failed} FAILED` : 'all passed');
process.exit(failed ? 1 : 0);
