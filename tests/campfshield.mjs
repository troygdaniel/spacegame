// smoke: Fighter shields (card space-game-thrust-builds-speed-bar): the wing's fighters in the lab, small, absorbs first, recharges unhit
// Run: node tests/campfshield.mjs
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame(), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
g.run(`window.__mk = lab => ({ lab, t: 0, ships: [], by: {} }); window.__fi = () => ({ team: 'earth', kind: 'fighter', squad: 1, hp: 36 });`);
check('the defaults: 15 hit points, 4 s, 5 a second', J('[CAMP.fshield.max, CAMP.fshield.delay, CAMP.fshield.rate]').join() === '15,4,5');
check('the shipped game: no shield, the hit goes through', J('campFShieldHurt(__mk(false), __fi(), 10)') === 10);
check('the lab: the shield takes a hit first, the rest goes through', J('(() => { const C = __mk(true), u = __fi(); const a = campFShieldHurt(C, u, 10), b = campFShieldHurt(C, u, 10); return [a, b, u.fsh]; })()').join() === '0,5,0');
check('only the wing\'s fighters: an alien or an escort has none', J('campFShieldHurt(__mk(true), { team: "alien", kind: "fighter", squad: 1 }, 10)') === 10 && J('campFShieldHurt(__mk(true), { team: "earth", kind: "escort", squad: 1 }, 10)') === 10 && J('campFShieldHurt(__mk(true), { team: "earth", kind: "fighter" }, 10)') === 10);
check('it fills again 4 s after the last hit, not before', J('(() => { const C = __mk(true), u = __fi(); C.ships = [u]; campFShieldHurt(C, u, 15); C.t = 3000; campFShieldStep(C, 1); const a = u.fsh; C.t = 5000; for (let i = 0; i < 60; i++) campFShieldStep(C, 1 / 20); return [a, u.fsh > 4.5]; })()').join() === '0,true');
check('the HUD fraction', J('campFShieldFrac({ fsh: 7.5 })') === 0.5 && J('campFShieldFrac({})') === 1);
check('the rows exist, each with words', ['fshieldmax', 'fshielddelay'].every(id => J(`CAMP_TUNE.rows.some(r => r.id === '${id}')`) && !/^camp\./.test(J(`uiText('camp.ui.tune.row.${id}')`))));
check('the picked ship panel shows a wing fighter\'s shield (not only the cruiser\'s)', /campFShieldOn\(C, u\) \? campFShieldFrac\(u\)/.test(g.run('campFleetQPick.toString()')));
check('the bottom block and target card read it: campTdispShield gives a wing fighter its shield in the lab, none in the shipped game', J('(() => { const u = __fi(); const a = campTdispShield(__mk(false), u), b = campTdispShield(__mk(true), u); return [a, b && b.now, b && b.max]; })()').join() === ',15,15');
console.log(failed ? `\nFAILED ${failed}` : '\nCAMPFSHIELD PASS'); process.exit(failed ? 1 : 0);
