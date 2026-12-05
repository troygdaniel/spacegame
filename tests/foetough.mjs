// smoke: the hostile fighters are tougher and nimbler (card space-game-enemies-tougher-nimbler; Troy 5 Dec 2026: "a little harder to kill.. and a little more manoeuvrable")
// A. the table and the two N rows (Enemy toughness, Enemy agility), B. a raider, drone, skiff and cutter spawn with the hull and the turn times the rows, a gunship, a tower and the wing's fighter do not, C. 1 is as before, D. the strafe uses the agility
// Run: node tests/foetough.mjs
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
check('the table: toughness 1.25, agility 1.2, four fighter kinds', J('[CAMP.alien.toughness, CAMP.alien.agility, CAMP.alien.foeKinds]').join() === '1.25,1.2,raider,drone,skiff,cutter');
check('the two rows are on the N panel in the foes group, next battle', /id: 'enemytough', group: 'foes'/.test(readFileSync(ROOT + '/src/camptune.js', 'utf8')) && /id: 'enemyagile', group: 'foes'/.test(readFileSync(ROOT + '/src/camptune.js', 'utf8')));
g.run(`window.__s = (kind, t, a) => { CAMP.alien.toughness = t; CAMP.alien.agility = a; const C = campNew('home', [], { seed: 1, god: true }); const u = campSpawn(C, kind, C.carrier.x + 900, C.carrier.y); return { hp: u.hp, turn: u.turn, base: u.base && u.base.turn, agile: u.agile || 1, hpS: C.hpS }; };`);
for (const k of ['raider', 'drone', 'skiff', 'cutter']) {
  const a = J(`__s('${k}', 1, 1)`), b = J(`__s('${k}', 1.25, 1.2)`);
  check(`${k}: hull x1.25, turn x1.2, strafe share 1.2 (pace scales the turn after)`, Math.abs(b.hp / a.hp - 1.25) < 1e-9 && Math.abs(b.turn / a.turn - 1.2) < 1e-9 && b.agile === 1.2 && a.agile === 1, JSON.stringify([a, b]));
}
for (const k of ['gunship', 'fighter']) { const a = J(`__s('${k}', 1, 1)`), b = J(`__s('${k}', 1.25, 1.2)`); check(`${k}: untouched`, a.hp === b.hp && a.turn === b.turn && b.agile === 1, JSON.stringify([a, b])); }
const t1 = J(`__s('tower', 1, 1)`), t2 = J(`__s('tower', 1.25, 1.2)`); check('a tower is untouched', t1.hp === t2.hp);
const d = readFileSync(ROOT + '/src/campdogfight.js', 'utf8'); check('the sideways push is times the ship\'s agile share', /K\.side \* \(u\.agile \|\| 1\)/.test(d));
console.log(failed ? `\nFOE TOUGH FAIL: ${failed} of ${n}` : `\nFOE TOUGH PASS: ${n} checks`); process.exit(failed ? 1 : 0);
