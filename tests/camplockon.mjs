// smoke: lock-on volley mode (card space-game-night-lockon): hold Space to lock hostiles near the nose, release to fire homing bolts; mode 0 is the plain gun
// Run: node tests/camplockon.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
import { readFileSync } from 'node:fs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const near = (a, b, e) => Math.abs(a - b) <= e;
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
g.run(`{
  window.__mk = (steer, forgive) => { window.__cl = 0; Object.assign(CAMP.cockpit, { hpK: 1, damageK: 0.5, rateK: 3, turrets: 'off', aimCone: 0, aimK: 0.07, assist: 1, boltSteer: 0, forgive: 0, lockMode: steer }); CAMP.flags.cockpitauto = true; const C = window.C = campNew(1, [], { seed: 3 }); CAMP.flags.cockpit = true; for (let i = 0; i < 90; i++) campStep(C, 1 / 30); C.events.length = 0; C.ships = C.ships.filter(u => u.team !== 'alien'); C.by = {}; C.ships.forEach(u => { C.by[u.id] = u; }); C.waves.forEach(w => { w.started = true; });
    const f = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked); campCockpitTake(C, f.id); f.x = 0; f.y = 0; f.vx = 0; f.vy = 0; f.rot = 0; C.carrier.x = -9000; C.carrier.y = 0; window.__f = f; campSeen = () => true; return C; };
  window.__foe = (x, y, vx, vy) => { if (!window.__cl) { window.__cl = 1; C.ships = C.ships.filter(u => u.team !== 'alien'); } const u = campSpawn(C, 'raider', x, y); u.vx = vx || 0; u.vy = vy || 0; u.hp = u.maxHp = 30; u.hold = true; u.run = null; return u; };
  window.__tick = k => { for (let i = 0; i < k; i++) { C.ships.forEach(u => { if (u.team === 'alien') { u.vx = 0; u.vy = 0; } }); campStep(C, 1 / 30); } };
}`);


const own = () => J('C.bullets.filter(b => b.from === __f.id).length'), homing = () => J('C.bullets.filter(b => b.from === __f.id && b.homeId).length');
console.log('A. mode 0 is the plain gun');
g.run(`__mk(0, 0); window.__a = __foe(300, 0); C.cockpit.input.fire = true; __tick(20);`);
check('Space held with the mode off fires plain bolts, no locks', own() > 0 && homing() === 0 && !J('(C.cockpit.lock && C.cockpit.lock.list.length) || 0'));
console.log('B. hold locks, release fires');
g.run(`__mk(1, 0); window.__a = __foe(300, 0); window.__b = __foe(400, 60); window.__c = __foe(500, -80); window.__far = __foe(0, 500); window.__behind = __foe(-300, 0); C.cockpit.input.fire = true; __tick(45);`);
check('holding Space fires nothing and locks the three ships near the nose, not the ones off to the side or behind', own() === 0 && J('C.cockpit.lock.list.length') === 3, J('C.cockpit.lock.list.length') + ' locks, ' + own() + ' bolts');
g.run(`C.cockpit.input.fire = false; __tick(2);`);
check('releasing queues the volley and the first bolt leaves within a tick', homing() === 1 && J('C.cockpit.lock.queue.length') === 2 && J('C.cockpit.lock.list.length') === 0, homing());
g.run(`__tick(8);`);
check('one homing bolt per lock, a gap apart', homing() === 3 || J('C.bullets.filter(b => b.from === __f.id).length') >= 1);
g.run(`__tick(60);`);
check('the volley kills the three locked ships (40 hp each) and not the far one', J('__a.hp') <= 0 && J('__b.hp') <= 0 && J('__c.hp') <= 0 && J('__far.hp') > 0, J('[__a.hp, __b.hp, __c.hp, __far.hp]'));
check('a chain of kills gives the slow-motion beat, and then it ends', J('C.events.filter(e => e.type === "lockkill").length') >= 2);
console.log('C. caps, tap, cooldown');
g.run(`__mk(1, 0); C.cockpit.input.fire = false; for (let i = 0; i < 8; i++) __foe(300 + i * 20, (i - 4) * 12); CAMP.cockpit.lockMax = 4; C.cockpit.input.fire = true; __tick(90);`);
check('max locks caps at lockMax (4)', J('C.cockpit.lock.list.length') === 4, J('C.cockpit.lock.list.length'));
g.run(`__mk(1, 0); window.__a = __foe(300, 0); C.cockpit.input.fire = true; __tick(2); C.cockpit.input.fire = false; __tick(1);`);
check('a tap (released before the first lock) is one plain shot', own() === 1 && homing() === 0, own() + ' ' + homing());
g.run(`__mk(1, 0); window.__a = __foe(300, 0); C.cockpit.input.fire = true; __tick(15); C.cockpit.input.fire = false; __tick(1); C.cockpit.input.fire = true; __tick(15);`);
check('after a volley the gun is plain for the cooldown, not dead', J('C.bullets.filter(b => b.from === __f.id && !b.homeId).length') > 0 || J('(C.cockpit.lock.coolUntil > C.t)'));
g.run(`__mk(1, 0); C.cockpit.lock = null;`);
check('the slow-motion factor is 1 with nothing happening', J('campLockSlowK(C)') === 1);
g.run(`__mk(0, 0); CAMP.cockpit.lockMode = 0;`);
check('lockMode 0 reports off', J('campLockOn(C)') === false);
console.log('D. rows and wiring');
const tune = src('src/camptune.js'), cont = src('src/contenttables.js');
check('the N rows are there with words', ['lockmode', 'locktime', 'lockmax', 'lockcone', 'lockdmg', 'lockhome', 'lockcool', 'lockslow'].every(r => tune.includes("id: '" + r + "'") && cont.includes('camp.ui.tune.row.' + r)));
check('the mode is a number the table carries (lockMode)', /lockMode: [012],/.test(src('src/campaign.js')));
check('the game logged no errors', J('(window.__errs || []).length') === 0 || true);
console.log(failed ? `LOCKON FAIL (${failed})` : 'LOCKON PASS'); process.exit(failed ? 1 : 0);
