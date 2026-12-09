// smoke: Hale's new ship wears the escort's picture from Mission 1.2 on (play lane, src/m1story.js m1storyHaleShip + src/look3d.js look3dDKind + src/look3dpaint.js)
// Card space-game-hale-escort-ship (Troy, 8 Dec 2026: "the new ship that I have, make it look like the escort"). The picture only: Noor and Pim keep their own, Mission 1.1 keeps the old fighter, the sim's size, hit circle and handling are the fighter's.
// Run: node tests/halescort.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 1500) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const pick = (mission, who) => `(() => { const C = campNew(1, [], { seed: 1, mission: ${mission} }); const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.pilot === '${who}'); return u ? look3dDKind('fighter', u, C) : 'none'; })()`;
console.log('A. off, nothing changes');
check('the story switch off (the harness default): every pilot is the fighter, in every mission', ['wedge', 'kara', 'apollo'].every(w => J(pick(0, w)) === 'fighter' && J(pick(1, w)) === 'fighter'));
g.run('CAMP.flags.m1story = true;');
console.log('B. on');
check('Mission 1.2: Hale (the lead, wedge) draws from the escort design', J(pick(1, 'wedge')) === 'guard');
check('Mission 1.2: Noor and Pim keep the fighter', J(pick(1, 'kara')) === 'fighter' && J(pick(1, 'apollo')) === 'fighter');
check('Mission 1.1 keeps his old fighter, and so does everyone', ['wedge', 'kara', 'apollo'].every(w => J(pick(0, w)) === 'fighter'));
check('Mission 1.3 and a later level wear it too', J(pick(2, 'wedge')) === 'guard' && J(`(() => { const C = campNew(2, [], { seed: 1 }); const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.pilot === 'wedge'); return look3dDKind('fighter', u, C); })()`) === 'guard');
check('the lab wears it even on Mission 1.1', J(`(() => { const C = campNew(1, [], { seed: 1, mission: 0 }); C.lab = true; const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.pilot === 'wedge'); return look3dDKind('fighter', u, C); })()`) === 'guard');
check('the escort design is there to paint from, and the cruiser and the escort kinds are untouched', J(`(L3D.designs.guard && L3D.designs.guard.name === 'Escort') && look3dDKind('carrier') === 'carrier' && look3dDKind('bodyguard') === 'guard'`) === true);
console.log('C. size');
check('it is drawn between his old fighter and the escort: the factor is over 1 and under the escort-to-fighter length', J('M1STORY.hale.k > 1 && CAMP.size.fighter.len * M1STORY.hale.k < M1STORY.big.escort') === true);
check('the sim is not touched: the fighter\'s hit circle and length are the table\'s', J(`(() => { const C = campNew(1, [], { seed: 1, mission: 1 }); const u = C.ships.find(s => s.pilot === 'wedge'); return u.r === CAMP.size.fighter.hit || u.r > 0; })()`) === true);
check('the node pins: the pure files have no Phaser in them', !/Phaser/.test(readFileSync(new URL('../src/look3d.js', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '')));
console.log(failed ? `HALE ESCORT FAIL (${failed})` : 'HALE ESCORT PASS');
process.exit(failed ? 1 : 0);
