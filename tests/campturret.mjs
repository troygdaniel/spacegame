// smoke: fighter guns as turrets (card space-game-fighter-guns-as-turrets; Troy, 6 Dec 2026): inside CAMP.cockpit.turretArc degrees (total, on the nose) a shot at the target always lands; outside it flies straight with no help; the lead ring is lit inside the arc
import { nodeGame } from './nodegame.mjs';
import { readFileSync } from 'node:fs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
g.run(`{
  window.__mk = arc => { Object.assign(CAMP.cockpit, { hpK: 1, damageK: 0.5, rateK: 3, turrets: 'off', aimCone: 90, aimReach: 0.85, aimAhead: 1, aimK: 1, aimOn: 4, leadSize: 1, aimMark: 30, assist: 1, boltSteer: 0, forgive: 0, turretArc: arc }); CAMP.flags.cockpitauto = true; const C = window.C = campNew(1, [], { seed: 3 }); CAMP.flags.cockpit = true; for (let i = 0; i < 90; i++) campStep(C, 1 / 30); C.events.length = 0; C.ships = C.ships.filter(u => u.team !== 'alien'); C.by = {}; C.ships.forEach(u => { C.by[u.id] = u; }); C.waves.forEach(w => { w.started = true; });
    const f = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked); campCockpitTake(C, f.id); f.x = 0; f.y = 0; f.vx = 0; f.vy = 0; f.rot = 0; C.carrier.x = -9000; C.carrier.y = 0; window.__f = f; campSeen = () => true; return C; };
  window.__foe = (x, y, vx, vy) => { const u = campSpawn(C, 'raider', x, y); u.vx = vx || 0; u.vy = vy || 0; u.hp = u.maxHp = 1e9; u.hold = true; u.run = null; return u; };
  window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 30); };
  window.__run = (arc, deg, turn) => { __mk(arc); const r = 500, a = deg * Math.PI / 180; window.__a = __foe(r * Math.cos(a), r * Math.sin(a), 0, 0); window.__h = 0; window.__n = 0; window.__tn = 0; window.__seen = new Set(); if (!window.__hw) { window.__hw = true; const oh = campHurt; campHurt = function (C2, u, d, from) { if (from === __f.id) window.__h++; return oh.apply(this, arguments); }; }
    C.cockpit.input.fire = true; let ang = a + Math.PI / 2; for (let i = 0; i < 30 * 20; i++) { ang += turn / 30; __a.vx = 140 * Math.cos(ang); __a.vy = 140 * Math.sin(ang); __f.rot = 0; __f.vx = 0; __f.vy = 0; __f.hp = __f.maxHp || 1e6; __tick(1); for (const b of C.bullets) if (b.from === __f.id && !__seen.has(b)) { __seen.add(b); __n++; if (b.turretId) window.__tn = (window.__tn||0)+1; }  if (i === 30 * 17) window.__n17 = __n; }
    return { shots: __n17, hits: __h, tn: __tn }; };
}`);
const inside = J('(() => { const r = __run(75, 30, 1.2); return { shots: r.shots, hits: r.hits, tn: r.tn }; })()');
const outside = J('(() => { const r = __run(75, 60, 1.2); return { shots: r.shots, hits: r.hits, tn: r.tn }; })()');
console.log(`      inside the arc (30 deg off): ${inside.hits}/${inside.shots} hits | outside (60 deg off): ${outside.hits}/${outside.shots}`);
check('inside the 75 degree arc, a turning target is hit by (nearly) every turret shot (the target wanders out of the arc now and then; those shots fly straight)', inside.tn > 10 && inside.hits >= inside.tn * 0.9, JSON.stringify(inside));
check('outside the arc nothing helps: shots go straight and (nearly) all miss', outside.hits <= outside.tn + 1, JSON.stringify(outside));
g.run('__mk(75); window.__a = __foe(500, 100, 0, 0); __tick(2);'); 
check('the lead ring is lit (aim.on) inside the arc', J('C.cockpit.aim && C.cockpit.aim.turret === true && C.cockpit.aim.on === true'));
g.run('__mk(75); window.__a = __foe(300, 400, 0, 0); C.tgt = __a.id; __tick(2);');
check('a picked target outside the arc is tracked but the ring is dim and no turret shot', J('C.cockpit.aim === null || (C.cockpit.aim.turret === false && C.cockpit.aim.on === false)'));
g.run('__mk(315); window.__a = __foe(-433, 250, 0, 0); __tick(2);'); // 150 deg off the nose: nearly behind, still covered
check('wide arc: a target 150 deg off the nose is a lit turret target', J('C.cockpit.aim && C.cockpit.aim.turret === true && C.cockpit.aim.on === true'));
g.run('__mk(315); window.__a = __foe(-492, 87, 0, 0); __tick(2);'); // 170 deg off: inside the 45 deg blind wedge
check('wide arc: a target 170 deg off (the blind wedge) is dim, no turret shot', J('C.cockpit.aim === null || (C.cockpit.aim.turret === false && C.cockpit.aim.on === false)'));
check('the shipped default leaves a 45 degree blind wedge behind (arc 315)', /turretArc: 315,/.test(readFileSync(new URL('../src/campaign.js', import.meta.url), 'utf8')));
// the pulses of the Z volley still home with the arc on (card space-game-z-pulses-miss): turret mode returned before the pulse homing, so pulses flew straight and missed a moving fighter
g.run('__mk(315); Object.assign(CAMP.cockpit, { zvolley: 1, zvCap: 24, zvTrickle: 1.5, lockMode: 0 }); C.lab = true; window.__a = __foe(450, 0, 0, 260); __a.hp = __a.maxHp = 1000; C.tgt = __a.id; C.cockpit.input.zv = true; __tick(3); C.cockpit.input.zv = false; __tick(60);');
check('a Z pulse homes with the turret arc on: it hits a fighter crossing at 260 px/s', J('__a.hp < __a.maxHp'), J('[__a.hp, C.bullets.filter(b => b.pulse).length]'));
check('arc 0 is the older gun (no turretId on a shot)', (g.run('__mk(0); __foe(500, 50, 0, 0); C.cockpit.input.fire = true; __tick(4);'), J('C.bullets.filter(b => b.from === __f.id).every(b => !b.turretId)')));
check('the N row and the bot pin exist', /turretarc/.test(readFileSync(new URL('../src/camptune.js', import.meta.url), 'utf8')) && /turretArc = 0/.test(readFileSync(new URL('../tools/campaign-bot.mjs', import.meta.url), 'utf8')));
console.log(failed ? `${failed} FAILED` : 'all ok'); process.exit(failed ? 1 : 0);
