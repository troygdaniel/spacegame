// smoke: Z volley and Face target (card space-game-z-volley): tap Z one homing pulse, hold Z locks up to 6, release fires one each; charge meter and costs; no slow-motion; the ship faces a picked target
// Run: node tests/campzvolley.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
import { readFileSync } from 'node:fs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const near = (a, b, e) => Math.abs(a - b) <= e;
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
g.run(`{
  window.__mk = (steer, forgive) => { window.__cl = 0; Object.assign(CAMP.cockpit, { zvCap: 24, zvTrickle: 1.5, hpK: 1, damageK: 0.5, rateK: 3, turrets: 'off', aimCone: 0, aimK: 0.07, assist: 1, boltSteer: 0, forgive: 0, lockMode: 0, zvolley: steer, faceTarget: 0 }); CAMP.flags.cockpitauto = true; const C = window.C = campNew(1, [], { seed: 3 }); CAMP.flags.cockpit = true; for (let i = 0; i < 90; i++) campStep(C, 1 / 30); C.events.length = 0; C.ships = C.ships.filter(u => u.team !== 'alien'); C.by = {}; C.ships.forEach(u => { C.by[u.id] = u; }); C.waves.forEach(w => { w.started = true; });
    const f = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked); campCockpitTake(C, f.id); f.x = 0; f.y = 0; f.vx = 0; f.vy = 0; f.rot = 0; C.carrier.x = -9000; C.carrier.y = 0; window.__f = f; campSeen = () => true; return C; };
  window.__foe = (x, y, vx, vy) => { if (!window.__cl) { window.__cl = 1; C.ships = C.ships.filter(u => u.team !== 'alien'); } const u = campSpawn(C, 'raider', x, y); u.vx = vx || 0; u.vy = vy || 0; u.hp = u.maxHp = 30; u.hold = true; u.run = null; return u; };
  window.__tick = k => { for (let i = 0; i < k; i++) { C.ships.forEach(u => { if (u.team === 'alien') { u.vx = 0; u.vy = 0; } }); campStep(C, 1 / 30); } };
}`);



const own = () => J('C.bullets.filter(b => b.from === __f.id).length'), pulses = () => J('C.bullets.filter(b => b.from === __f.id && b.pulse).length'), ch = () => J('C.cockpit.lock ? C.cockpit.lock.ch : -1');
const zkey = (v) => g.run(`C.cockpit.input.zv = ${v};`);
console.log('A. the Z key');
g.run(`__mk(1, 0); window.__a = __foe(300, 0); C.lab = true; C.cockpit.input.fire = true; __tick(20);`);
check('Space is the plain gun in this mode (no locks, plain bolts)', own() > 0 && pulses() === 0);
g.run(`__mk(1, 0); window.__a = __foe(300, 0); C.lab = true; __tick(2);`);
check('the charge starts full (24)', ch() === 24, ch());
zkey(true); g.run('__tick(3);'); zkey(false); g.run('__tick(3);');
check('a TAP of Z fires one homing pulse at the target near the nose and costs one charge', pulses() === 1 && ch() === 23, pulses() + ' pulses, ' + ch());
g.run(`__mk(1, 0); C.lab = true; C.ore = 1000; window.__a = __foe(300, 0); window.__b = __foe(400, 60); window.__c = __foe(500, -80); __tick(2);`);
zkey(true); g.run('__tick(45);');
check('HOLDING Z fires nothing and locks the three ships near the nose', own() === 0 && J('C.cockpit.lock.list.length') === 3, own() + ' bolts, ' + J('C.cockpit.lock.list.length') + ' locks');
zkey(false); g.run('__tick(12);');
check('releasing fires one pulse at each, three charges spent', pulses() >= 2 && ch() === 21, pulses() + ' ' + ch());
g.run('__tick(60);');
check('the pulses kill the three locked ships (30 hp each) and there is no slow-motion', J('[__a.hp, __b.hp, __c.hp].every(h => h <= 0)') && J('campLockSlowK(C)') === 1, J('[__a.hp, __b.hp, __c.hp]'));
console.log('B. the charge');
g.run(`__mk(1, 0); C.lab = true; window.__a = __foe(300, 0); __a.kind = 'gunship'; __a.hp = __a.maxHp = 1000; __tick(2);`);
zkey(true); g.run('__tick(3);'); zkey(false); g.run('__tick(3);');
check('a heavy target (gunship) costs 4 charge and the pulse hits 4 times as hard', ch() === 20 && J('C.bullets.find(b => b.pulse).dmg') === J('CAMP.fighter.damage * CAMP.cockpit.damageK * CAMP.cockpit.zvDmg * CAMP.cockpit.zvHeavyDmg * (__f.str || 1)'), ch() + ' ' + J('C.bullets.find(b => b.pulse).dmg'));
g.run(`C.cockpit.lock.ch = 0; C.bullets.length = 0;`); zkey(true); g.run('__tick(3);'); zkey(false); g.run('__tick(3);');
check('with no charge nothing is fired', pulses() === 0 && J('C.events.some(e => e.type === "zvdry")'));
g.run('C.ore = 1000; __tick(50);');   // (the trickle now costs ore, note 9)
check('the charge trickles back (1 per 1.5 s: about 1 in 50 ticks)', ch() >= 1 && ch() <= 2, ch());
g.run(`campMissileFillNow(C);`);
check('the cruiser mending him fills it at once', ch() === 24, ch());
check('the shipped defaults are capacity 10 and one charge per 4 s', /zvCap: 10, zvTrickle: 4,/.test(src('src/campaign.js')));
console.log('C. face target');
g.run(`__mk(0, 0); CAMP.cockpit.faceTarget = 1; window.__a = __foe(0, 600); __tick(1); C.tgt = __a.id; window.__r0 = __f.rot; __tick(25);`);
check('picking a target turns the nose onto it (rot 0 to 90 degrees)', J('Math.abs(Math.atan2(Math.sin(Math.PI / 2 - __f.rot), Math.cos(Math.PI / 2 - __f.rot)))') < 0.1, J('__f.rot'));
g.run(`C.tgt = ''; __tick(2); __f.rot = 0; C.cockpit.input.turn = -1; C.tgt = __a.id; __tick(10); C.cockpit.input.turn = 0;`);
check('any steering input cancels it at once (the ship does not turn toward the target)', J('__f.rot') < 0, J('__f.rot'));
g.run(`CAMP.cockpit.faceTarget = 0; C.tgt = ''; __tick(8); C.cockpit.tw = 0; __f.rot = 0; C.tgt = __a.id; __tick(25);`);
check('Face target 0: the nose stays', J('Math.abs(__f.rot)') < 1e-9);
console.log('D. rows and defaults');
const tune = src('src/camptune.js'), cont = src('src/contenttables.js'), camp = src('src/campaign.js');
check('the N rows are there with words', ['zvolley', 'facetarget', 'zvcap', 'zvtrickle', 'zvheavycost', 'zvheavydmg', 'zvdmg', 'zvspeed'].every(r => tune.includes("id: '" + r + "'") && cont.includes('camp.ui.tune.row.' + r)));
check('the shipped game keeps it off: zvShip 0 (the lab has it on)', /zvShip: 0,/.test(camp));
g.run(`__mk(1, 0); C.lab = false;`);
check('outside the lab (and zvShip 0) Z is the missile', J('campZvOn(C)') === false);
g.run(`__mk(1, 0); CAMP.cockpit.zvCap = 10; CAMP.cockpit.zvTrickle = 4; __foe(300, 0); C.lab = true; __tick(3); C.cockpit.lock.ch = 7; C.cockpit.lock.trickle = 1;`);
check('the top-right line says PULSES 7/10 and the seconds to the next charge (3 s)', J('campZvHudLine(C)') === 'PULSES  7/10   3 s', J('campZvHudLine(C)'));
check('the PAGE HUD stock panel (what a player sees) says PULSES, 7 of 10, the next pip a quarter charged, no R chip', (() => { const m = J('campPageHudStock(C).missiles'); return m.word === 'PULSES' && m.n === 7 && m.cap === 10 && m.building === true && Math.abs(m.progress - 0.25) < 0.01 && m.key === '' && m.queued === 0; })(), JSON.stringify(J('campPageHudStock(C).missiles')));
g.run('C.cockpit.lock.ch = 10;');
check('a full meter shows no timer', J('campZvHudLine(C)') === 'PULSES  10/10', J('campZvHudLine(C)'));
check('no Z volley: the page HUD keeps the missiles word', (g.run('CAMP.cockpit.zvolley = 0'), J('campPageHudStock(C).missiles.word')) !== 'PULSES');
g.run('CAMP.cockpit.zvolley = 1;');
check('no Z volley (cruiser): no pulse line, the missiles stay', (g.run('CAMP.cockpit.zvolley = 0'), J('campZvHudLine(C)')) === '');
const panel = src('src/camppanel.js'), ent = panel.slice(panel.indexOf("const ok = typeof campSelOrder === 'function' && campKeyIs('order', code)"), panel.indexOf("const pw = ['shields'")), zb = panel.slice(panel.indexOf("if (campKeyIs('missile', code)) {"), panel.indexOf("if (campKeyIs('cockpit', code)"));
check('Enter (the order) is not swallowed by the Z volley: no campZvOn in the Enter branch; the guard that keeps the missile off a flown fighter\'s Z is in the Z branch', !/campZvOn/.test(ent) && /campZvOn/.test(zb));
g.run(`__mk(1, 0); C.lab = true; __tick(3); C.cockpit.lock.ch = 10; window.__P = campPanelNew ? campPanelNew() : null;`);
check('Enter with the volley on and a fighter flown gives the order (the picked pilot guards the picked friend)', (() => { try { g.run("window.__r = null; { const P = campPanelNew(); campSelPick(C, 'pilot:green', 'key'); const fr = campFriNumbered(C).find(e => e.name === 'Miner' || e.name === 'Transport'); if (fr) campFriJump(C, fr.number, 'key'); window.__r = campPanelKey(P, C, 'Enter', 1000); }"); const r = J('__r'); return !!r && r.ran === true && r.ok === true; } catch (e) { return false; } })(), J('__r'));
console.log(failed ? `ZVOLLEY FAIL (${failed})` : 'ZVOLLEY PASS'); process.exit(failed ? 1 : 0);
