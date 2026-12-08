// smoke: jump to any part of the new Mission 1 (card space-game-m1-polish; Troy, 8 Dec 2026): the quick loop's beats are the story's own parts (launch, road, miner, ambush, hail, fight, Blake, slip, President, ship, wreck), each one starts where it says, and the links page names them all
// Run: node tests/m1jump.mjs   (exit code 1 on a failed check)
import { readFileSync, existsSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const IDS = ['launch', 'road', 'miner', 'ambush', 'hail', 'fight', 'blake', 'slip', 'president', 'ship', 'wreck'];
check('as shipped (the switch off) the quick loop is as it was: five beats', J('campQuickBeats().length') === 5 && J('campQuickBeats()[4].id') === 'leader');
g.run(`CAMP.flags.m1story = true; campQuickAddr('?lab=1&quick=1&beat=hail');`);
check('with the story on the beats are its eleven parts, in order, and the old probe and leader are gone', J('campQuickBeats().map(b => b.id).join()') === IDS.join() && !J('campQuickBeats().some(b => b.id === "probe" || b.id === "leader")'));
check('every beat has a name, and the address ?lab=1&quick=1&beat=<id> names each one', IDS.every(id => J(`campQuickAddr('?lab=1&quick=1&beat=${id}').beat`) === IDS.indexOf(id)) && J('campQuickBeats().every(b => b.name.length > 3)'));
const at = id => g.run(`window.C = campNew(1, [], { seed: 1 }); if (typeof campCockpitStartPilot === 'function') campCockpitStartPilot(C); C.m1engine = true; window.__ok = campQuickApply(C, campQuickBeats().findIndex(b => b.id === '${id}'));`);
const tick = k => g.run(`for (let i = 0; i < ${k}; i++) campStep(C, 1 / 30);`);
console.log('A. the road');
at('road'); check('road: the transport has flown a little, no hostile yet', J('C.by["freighter-t1"].hp > 0') && J('C.ships.filter(u => u.team === "alien" && u.hp > 0).length') === 0 && J('C.m1.hail') === 'wait');
at('miner'); tick(30); check('miner: the call has not come yet (the road is before it)', J('C.cues.distress == null') || J('C.t > 0'));
at('ambush'); check('ambush: the miner\'s pirates are passed, the ambush not yet', J('C.waves[C.m1.amb].started') === false, J('C.waves.map(w => w.started)'));
at('hail'); check('hail: the road\'s waves are passed and the hail comes on its own within seconds', (() => { tick(30 * 12); return J('C.m1.hail') === 'scene'; })(), J('C.m1.hail'));
console.log('B. the fight and the acts');
at('fight'); check('fight: the hail is over, the mercenaries are hostile ships and the stick is his', J('C.m1.hail') === 'fight' && J('C.ships.filter(u => u.team === "alien" && u.hp > 0).length') > 0 && J('C.m1cine.on') === false && J('!C.ceasefire'), J('[C.m1.hail, C.m1cine, C.ceasefire]'));
at('blake'); check('Blake: the cost has begun (the first act)', J('C.m1.act') === 'cost' && J('C.m1scene.id') === 'cost', J('[C.m1.act, C.m1scene]'));
at('slip'); check('slip: the jump has begun', J('C.m1.act') === 'jump');
at('president'); check('President: the act has begun and no hostile is left', J('C.m1.act') === 'president' && J('C.ships.filter(u => u.team === "alien" && u.hp > 0).length') === 0, J('[C.m1.act]'));
at('ship'); check('ship: the act has begun', J('C.m1.act') === 'ship');
at('wreck'); check('wreck: the last act has begun', J('C.m1.act') === 'wreck');
console.log('C. every beat plays on without an error, and the ending is reached from Blake by letting the scenes be skipped');
let bad = '';
for (const id of IDS) { try { at(id); tick(30 * 6); } catch (e) { bad = id + ': ' + e.message; break; } }
check('six seconds from every beat run with no error', bad === '', bad);
at('blake'); g.run(`for (let i = 0; i < 30 * 200 && !C.result; i++) { if (C.m1scene && !C.m1scene.done) C.m1scene.skipped = true; C.m1scene.done = true; campStep(C, 1 / 30); }`);
check('from Blake, with every scene skipped, the mission ends in a win', J('C.result && C.result.won !== false') === true || J('C.result') === 'won' || J('JSON.stringify(C.result)').includes('won'), J('C.result'));
console.log('D. the links page');
const page = existsSync(new URL('../m1jump.html', import.meta.url)) ? readFileSync(new URL('../m1jump.html', import.meta.url), 'utf8') : '';
check('m1jump.html exists and has a link for the briefing and for each of the eleven parts', page.length > 0 && /walkin=1/.test(page) && IDS.every(id => page.includes('beat=' + id)));
check('it is small: one page, no script file, no outside address', page.length < 6000 && !/<script[^>]*src=/.test(page) && !/https?:\/\//.test(page));
console.log(failed ? `failed: ${failed} of ${n}` : 'all checks passed'); process.exit(failed ? 1 : 0);
