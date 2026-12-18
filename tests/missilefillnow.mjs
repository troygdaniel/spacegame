// smoke: a recharged fighter loads the missiles at once when the ore allows (card space-game-recharge-missiles-instant; Troy 5 Dec 2026: "when recharging a fighter, if there is enough ore.. give me the missiles immediately")
// A. campMissileFillNow: ore pays CAMP.missile.cost a missile, the rack fills at once; short of ore it stops where the ore does; a build under way is finished; the queue is built; a full rack spends nothing
// B. the two recharge moments call it: a mended fighter that goes out again or stays aboard (src/camprepair.js), and the flown fighter made whole by the cruiser (src/campcockpitmend.js)
// C. it does not touch the repair time or the shield
// Run: node tests/missilefillnow.mjs
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const src = f => readFileSync(ROOT + '/' + f, 'utf8');
g.run(`window.__m = (ore, missiles) => { window.C = campNew('home', [], { seed: 1, god: true }); C.ore = ore; C.missiles = missiles; C.queued = 0; C.reloadAt = 0; return { cost: CAMP.missile.cost, mag: C.magazine }; };`);

console.log('A. the fill');
let K = J('__m(500, 0)');
check('with plenty of ore the empty rack fills at once and the ore is paid at the usual price', J('(() => { const n = campMissileFillNow(C); return [n, C.missiles, C.ore]; })()').join() === [K.mag, K.mag, 500 - K.mag * K.cost].join());
check('a full rack spends nothing and adds nothing', J('(() => { const o = C.ore, n = campMissileFillNow(C); return [n, C.ore === o]; })()').join() === '0,true');
const RES = J('CAMP.ore.reserve'); // the last 100 ore are the shield's (Troy, 17 Dec 2026): the rack is filled from the ore over it only
K = J('__m(' + (RES + 45) + ', 0)');
const afford = Math.floor(45 / K.cost);
check('short of ore it fills what the ore over the reserve pays and keeps the rest (' + afford + ' of ' + K.mag + '; the reserve is not touched)', RES === 100 && J('(() => { const n = campMissileFillNow(C); return [n, C.missiles, C.ore]; })()').join() === [afford, afford, RES + 45 - afford * K.cost].join());
check('with no ore at all nothing happens', (J('__m(0, 1)'), J('campMissileFillNow(C)') === 0 && J('C.missiles') === 1));
J('__m(500, 1)'); g.run('C.reloadAt = C.t + 5000; C.queued = 1;');
check('a build under way is finished now and the queue is built now, ore only for what was not paid', J('(() => { const o = C.ore; const n = campMissileFillNow(C); return [C.reloadAt, C.queued, C.missiles, o - C.ore]; })()').join() === [0, 0, K.mag, (K.mag - 2) * K.cost].join());
check('the fill is a missile-built event for the HUD', J("C.events.some(e => e.type === 'mbuilt')") === true);

console.log('B. the recharge moments');
const rep = src('src/camprepair.js'), mend = src('src/campcockpitmend.js');
check('a mended fighter that goes out again loads the rack', /campRepairSay\(C, 'back'\); campMissileFillNow\(C\)/.test(rep));
check('a mended fighter that stays aboard loads the rack', /campRepairSay\(C, 'done'\); campMissileFillNow\(C\)/.test(rep));
check('the flown fighter made whole by the cruiser loads the rack', /u\.hp >= u\.maxHp - 1e-6 && typeof campMissileFillNow/.test(mend));
J('__m(500, 0)');
g.run(`(() => { const u = campSpawn(C, 'fighter', C.carrier.x + 50, C.carrier.y); u.hp = 1; C.cockpit = { id: u.id }; C.cockpitMendTest = 1; })()`);
const lived = J('(() => { const u = C.by[C.cockpit.id]; CAMP.cockpit.mend = 100; for (let i = 0; i < 60 && u.hp < u.maxHp; i++) campCockpitMendTick(C, 0.1); return [u.hp >= u.maxHp, C.missiles]; })()');
check('in play: a flown fighter mended whole at the cruiser fills the rack', lived[0] === true && lived[1] === K.mag, JSON.stringify(lived));
J('__m(500, 0)');
g.run(`(() => { C.repairs = [{ kind: 'fighter', until: C.t, order: null, squad: 'red', stay: true, paid: true }]; campRepairTick(C); })()`);
check('in play: a landed fighter whose mend is up fills the rack', J('C.missiles') === K.mag, J('C.missiles'));

console.log('C. what stays');
check('the repair time and the ore price of a mend are not touched', !/campMissileFillNow/.test(src('src/campmend.js')) && /CAMP\.repair\.time/.test(rep));
console.log(failed ? `\nMISSILE FILL FAIL: ${failed} of ${n}` : `\nMISSILE FILL PASS: ${n} checks`);
process.exit(failed ? 1 : 0);
