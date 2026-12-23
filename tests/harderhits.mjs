// smoke: the pirates' shots hurt more (Troy, 22 Dec 2026): a pirate fighter's shot takes more off the fighter he flies, off a fighter of the wing and off the cruiser, by one number each; the ship he guards, a torpedo boat's and an alien's shot are as they were; ?harderhits=0 is every hit exactly as it was
// The rule is src/campharderhits.js (campHarderOn, campHarderDmg), asked by src/campaign.js campBullets; the numbers are CAMP.harderhits; the switch is CAMP.flags.harderhits.
// Run: node tests/harderhits.mjs   (exit code 1 on a failed check)
// The real rules on the lane's mission 1.1 (the cruiser, the transport beside her, three pilots). Pure: no browser.
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const near = (a, b) => Math.abs(a - b) < 1e-6;
function mk(harderhits = 'table', addr = '?preview=1', more = {}) {
  const g = nodeGame({ m1story: 'table', harderhits, store: new Map(), ...more });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; campSizeApply(); CAMP.flags.m1deploy = false;
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C); for (let i = 0; i < 360; i++) campStep(C, 1 / 60);
    const F = window.F = C.by[C.cockpit.id]; window.wing = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u !== F && u.hp > 0 && !u.docked); window.T = C.ships.find(u => u.kind === 'freighter' && u.hp > 0);
    const hurt0 = campHurt; window.got = []; campHurt = (C2, u, d, ...a) => { got.push([u.id, Math.round(d * 1e6) / 1e6]); return hurt0(C2, u, d, ...a); };   /* what a hit was worth, as campBullets handed it on */
    window.sk = campSpawn(C, 'skiff', F.x - 3000, F.y); window.cu = campSpawn(C, 'cutter', F.x - 3000, F.y + 50); window.br = campSpawn(C, 'brute', F.x - 3000, F.y + 100);
    window.shoot = (tg, from, fac) => { C.bullets.length = 0; got.length = 0; campBullet(C, { x: tg.x - (tg.r || 10) - 30, y: tg.y, vx: 0, vy: 0, id: (from || sk).id }, 0, 600, 5, 1800, 'alien', 0, fac === null ? {} : { fac: 'pirate' }); for (let i = 0; i < 20 && !got.length; i++) campBullets(C, 1 / 60); return got.length && got[0][0] === tg.id ? got[0][1] : -1; }; }`);
  return { g, J };
}
const on = mk('table'), off = mk(false), addr = mk('table', '?preview=1&harderhits=0'), K = on.J('CAMP.harderhits');

console.log('A. the numbers and the switch');
check('1 the table: the skiff, the cutter and the brute; more on him, on the wing and on the cruiser, each its own number over 1', K.kinds.join() === 'skiff,cutter,brute' && K.hale > 1 && K.wing > 1 && K.cruiser > 1 && K.hale <= 2 && K.wing <= 2 && K.cruiser <= 2, JSON.stringify(K));
check('2 ON in the table, and the rule says so; ?harderhits=0 turns it off with the flag still on; the harness with no word of it has the flag off', on.J('[CAMP.flags.harderhits, campHarderOn()]').join() === 'true,true' && addr.J('[CAMP.flags.harderhits, campHarderOn()]').join() === 'true,false' && off.J('[CAMP.flags.harderhits, campHarderOn()]').join() === 'false,false' && nodeGame({ store: new Map() }).run('CAMP.flags.harderhits') === false);

console.log('B. a pirate fighter\'s shot of 5');
{ const { J } = on;
  check('3 on the fighter he flies: 5 times `hale`', near(J('shoot(F)'), 5 * K.hale), J('shoot(F)'));
  check('4 on a fighter of the wing that flies itself: 5 times `wing`', near(J('shoot(wing[0])'), 5 * K.wing), J('shoot(wing[0])'));
  check('5 on the cruiser: 5 times `cruiser`', near(J('shoot(C.carrier)'), 5 * K.cruiser), J('shoot(C.carrier)'));
  check('6 a cutter\'s and a brute\'s shot the same', near(J('shoot(F, cu)'), 5 * K.hale) && near(J('shoot(wing[0], br)'), 5 * K.wing));
  check('7 on the transport he guards: 5, as before', J('shoot(T)') === 5, J('shoot(T)'));
  check('8 a shot that is not a pirate fighter\'s (an alien\'s, with no mark) is 5 on all of them', J('[shoot(F, sk, null), shoot(wing[0], sk, null), shoot(C.carrier, sk, null)]').join() === '5,5,5');
  check('9 a marked shot from a ship that is not a pirate fighter (a torpedo boat) is 5', (on.g.run(`window.boat = C.ships.find(u => u.boat) || (() => { const b = campSpawn(C, 'skiff', F.x - 3000, F.y - 200); b.kind = 'torpboat'; return b; })();`), J('[shoot(F, boat), shoot(C.carrier, boat)]')).join() === '5,5');
  check('10 the shooter is dead by the time the shot lands: still a pirate fighter\'s shot', (on.g.run(`window.dead = campSpawn(C, 'skiff', F.x - 3000, F.y - 300); window.deadId = dead.id; dead.hp = 0; C.ships = C.ships.filter(u => u.hp > 0); delete C.by[deadId];`), near(J('shoot(F, { id: deadId })'), 5 * K.hale)));
  check('11 a number that is zero or missing is 1, never nothing', (on.g.run('CAMP.harderhits.hale = 0; CAMP.harderhits.wing = undefined;'), J('[shoot(F), shoot(wing[0])]').join() === '5,5') && (on.g.run(`CAMP.harderhits.hale = ${K.hale}; CAMP.harderhits.wing = ${K.wing};`), true));
}

console.log('C. on top of the others, and off');
{ const both = mk('table', '?preview=1', { toughpirates: 'table', hardfight: 'table' });
  const T = both.J('[CAMP.toughpirates.dmg, CAMP.hardfight.dmg]');
  check('12 with the pirates as his equals and the hard fight on too, his fighter takes all three: 5 x 1.3 x 1 x `hale`; the wing and the cruiser only this rule\'s', near(both.J('shoot(F)'), 5 * T[0] * T[1] * K.hale) && near(both.J('shoot(wing[0])'), 5 * K.wing) && near(both.J('shoot(C.carrier)'), 5 * K.cruiser), JSON.stringify([both.J('shoot(F)'), T]));
  check('13 the flag off: 5 on all of them', off.J('[shoot(F), shoot(wing[0]), shoot(C.carrier), shoot(T)]').join() === '5,5,5,5');
  check('14 ?harderhits=0: 5 on all of them', addr.J('[shoot(F), shoot(wing[0]), shoot(C.carrier), shoot(T)]').join() === '5,5,5,5');
  const fly = (h, a) => { const g = mk(h, a || '?preview=1'); g.g.run(`{ campHurt = campHurt; for (let i = 0; i < 60 * 45; i++) campStep(C, 1 / 60); }`); return g.J('[C.t, C.ships.map(u => [u.id, u.hp, u.x, u.y])]'); };
  check('15 the battle is the same ship for ship with the flag off and with ?harderhits=0 (45 s of mission 1.1)', JSON.stringify(fly(false)) === JSON.stringify(fly('table', '?preview=1&harderhits=0')));
}

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
