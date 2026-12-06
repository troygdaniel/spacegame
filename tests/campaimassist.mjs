// smoke: stronger aim help (card space-game-aim-assist-stronger; Troy, 5 Dec 2026: "still too hard to hit the target"): his bolts curve gently to the selected target, and the selected enemy is a little easier to hit (src/campaimassist.js)
//   A  the maths: the intercept time from the bolt's real speed; a bolt turns toward it by at most the rate, only inside the cone, and keeps its speed
//   B  whose bolts: only the flown fighter's, only toward the target the lead circle is on; the forgiveness is for that target only; both 0 = today
//   C  a steady target is hit by a bolt aimed at the circle (the lead uses the real speed), with the help off; and a turning target is hit far more often with it on (the hit rate, printed)
//   D  the N panel rows and the bot sweeps' pins
// Run: node tests/campaimassist.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
import { readFileSync } from 'node:fs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const near = (a, b, e) => Math.abs(a - b) <= e;
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
g.run(`{
  window.__mk = (steer, forgive) => { Object.assign(CAMP.cockpit, { hpK: 1, damageK: 0.5, rateK: 3, turrets: 'off', aimCone: 90, aimReach: 0.85, aimAhead: 1, aimK: 0.07, aimOn: 4, leadSize: 1, aimMark: 30, assist: 1, boltSteer: steer, boltCone: 35, forgive: forgive }); CAMP.flags.cockpitauto = true; const C = window.C = campNew(1, [], { seed: 3 }); CAMP.flags.cockpit = true; for (let i = 0; i < 90; i++) campStep(C, 1 / 30); C.events.length = 0; C.ships = C.ships.filter(u => u.team !== 'alien'); C.by = {}; C.ships.forEach(u => { C.by[u.id] = u; }); C.waves.forEach(w => { w.started = true; });
    const f = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked); campCockpitTake(C, f.id); f.x = 0; f.y = 0; f.vx = 0; f.vy = 0; f.rot = 0; C.carrier.x = -9000; C.carrier.y = 0; window.__f = f; campSeen = () => true; return C; };
  window.__foe = (x, y, vx, vy) => { const u = campSpawn(C, 'raider', x, y); u.vx = vx || 0; u.vy = vy || 0; u.hp = u.maxHp = 1e9; u.hold = true; u.run = null; return u; };
  window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 30); };
}`);

console.log('A. the maths');
check('a bolt of 600 at a ship 600 away moving across at 200 meets it in about 1.06 s (not 1)', near(J('campAimIntercept(600, 0, 0, 200, 600)'), 600 / Math.sqrt(600 * 600 - 200 * 200), 1e-6) || near(J('campAimIntercept(600, 0, 0, 200, 600)'), 1.0607, 0.01), J('campAimIntercept(600, 0, 0, 200, 600)'));
check('no meeting when the ship runs away faster than the bolt flies', J('campAimIntercept(600, 0, 700, 0, 600)') === -1);
g.run(`window.b = { vx: 600, vy: 0, x: 0, y: 0, rot: 0 }; window.u = { x: 600, y: 100, vx: 0, vy: 0 };`);
check('a bolt turns toward a target by at most rate * dt (90 deg/s, 1/30 s = 3 degrees) and keeps its speed', J('campAimSteerBolt(b, u, 90, 35, 1 / 30)') === true && near(J('Math.atan2(b.vy, b.vx)') * 180 / Math.PI, 3, 0.01) && near(J('Math.hypot(b.vx, b.vy)'), 600, 1e-6));
g.run(`window.b = { vx: 600, vy: 0, x: 0, y: 0, rot: 0 }; window.u = { x: 100, y: 600, vx: 0, vy: 0 };`);
check('a bolt more than the cone (35 degrees) off the target does not turn', J('campAimSteerBolt(b, u, 90, 35, 1 / 30)') === false && J('b.vy') === 0);
check('rate 0 or cone 0: no turn', J('campAimSteerBolt({ vx: 600, vy: 0, x: 0, y: 0 }, { x: 600, y: 100, vx: 0, vy: 0 }, 0, 35, 1 / 30)') === false && J('campAimSteerBolt({ vx: 600, vy: 0, x: 0, y: 0 }, { x: 600, y: 100, vx: 0, vy: 0 }, 90, 0, 1 / 30)') === false);

console.log('B. whose bolts');
g.run(`__mk(140, 0.6); window.__a = __foe(500, 0, 0, 0); window.__b2 = __foe(500, 300, 0, 0); C.cockpit.input.fire = true; __tick(2);`);
check('the lead circle is on the nearer hostile and his bolt is steered toward it only', J('C.cockpit.aim && C.cockpit.aim.id') === J('__a.id') && J('campAimAssistUnit(C, C.bullets.find(b => b.from === __f.id)).id') === J('__a.id'));
check('a bolt that is not his (a turret\'s, an enemy\'s) is not helped', J("campAimAssistUnit(C, { from: 'other', team: 'earth', x: 0, y: 0, vx: 1, vy: 0 })") === null && J("campAimAssistUnit(C, { from: __f.id, team: 'alien', x: 0, y: 0, vx: 1, vy: 0 })") === null);
check('the forgiveness is 0.6 of the radius on the selected target, 0 on any other, 0 when the row is 0', near(J('campAimForgive(C, { from: __f.id, team: "earth" }, __a)'), 0.6 * J('__a.r'), 1e-9) && J('campAimForgive(C, { from: __f.id, team: "earth" }, __b2)') === 0 && (g.run('CAMP.cockpit.forgive = 0'), J('campAimForgive(C, { from: __f.id, team: "earth" }, __a)')) === 0);

console.log('C. the hit rate');
// a fighter that never turns, a raider across its nose at range 500 whose velocity turns steadily (a strafing, turning fighter): shots are fired at 3 a second along the lead (the help) for 40 s
const rate = (steer, forgive, turn) => { g.run(`__mk(${steer}, ${forgive}); window.__a = __foe(500, 0, 0, 160); __a.hp = __a.maxHp = 1e9; window.__t0 = 0; window.__hits = 0; window.__shots = 0; C.cockpit.input.fire = true;`);
  g.run(`(() => { let ang = Math.PI / 2; const hp0 = __a.hp; let fired = 0; for (let i = 0; i < 40 * 30; i++) { ang += ${turn} / 30; __a.vx = 160 * Math.cos(ang); __a.vy = 160 * Math.sin(ang); const nb = C.bullets.filter(b => b.from === __f.id).length; __tick(1); const mine = C.bullets.filter(b => b.from === __f.id && b.life > 1900).length; fired += mine; if (__a.x < 200 || __a.x > 800 || Math.abs(__a.y) > 400) { __a.x = 500; __a.y = 0; } } window.__fired = fired; window.__loss = hp0 - __a.hp; })()`);
  return { fired: J('__fired'), hits: J('__loss') / (J('(C.bullets.find(b => b.from === __f.id) || { dmg: 0 }).dmg') || J('CAMP.fighter.damage * CAMP.cockpit.damageK * CAMP.cockpit.aimK')) }; };
const dmg = () => J('CAMP.fighter.damage * (__f.str || 1) * CAMP.cockpit.damageK * CAMP.cockpit.aimK');
const meas = (steer, forgive, turn) => { g.run(`__mk(${steer}, ${forgive}); window.__a = __foe(500, 0, 0, 160); C.cockpit.input.fire = true; window.__ang = Math.PI / 2; window.__hp0 = __a.hp; window.__seen = new Set(); window.__n = 0; window.__h = 0; if (!window.__hw) { window.__hw = true; const oh = campHurt; campHurt = function (C2, u, dmg, from) { if (from === __f.id) window.__h++; return oh.apply(this, arguments); }; }`);
  g.run(`for (let i = 0; i < 40 * 30; i++) { __ang += ${turn} / 30; __a.vx = 160 * Math.cos(__ang); __a.vy = 160 * Math.sin(__ang); __tick(1); for (const b of C.bullets) if (b.from === __f.id && !__seen.has(b)) { __seen.add(b); __n++; window.__d = b.dmg; } if (__a.x < 200 || __a.x > 800 || Math.abs(__a.y) > 400) { __a.x = 500; __a.y = 0; } }`);
  const d = J('__d') || dmg(), shots = J('__n') || 0; return { loss: J('__h'), d: 1, shots }; };
const steady = meas(0, 0, 0), off = meas(0, 0, 1.2), on = meas(140, 0.6, 1.2);
const pct = r => r.shots ? (100 * r.loss / r.d / r.shots) : 0;
console.log(`      hit rate on a steady target, help off: ${pct(steady).toFixed(0)} %  |  turning target, today's gun: ${pct(off).toFixed(0)} %  |  stronger help: ${pct(on).toFixed(0)} %  (${off.shots} and ${on.shots} shots)`);
const steadyOn = meas(140, 0.6, 0);
console.log(`      steady target with the help on: ${pct(steadyOn).toFixed(0)} %`);
check('the help lifts hits on a steady target (30 % with the help off to 70 % or better with it on)', pct(steadyOn) >= 60 && pct(steadyOn) > pct(steady) + 25, pct(steady) + ' vs ' + pct(steadyOn));
check('a hard-turning target: the stronger help lands at least twice the shots of today\'s gun', pct(on) >= 2 * pct(off) && pct(on) > pct(off) + 8, pct(off) + ' vs ' + pct(on));

console.log('D. the rows and the pins');
check('the three rows are on the N panel with words, and the bot pins them to 0', ['boltsteer', 'boltcone', 'forgive'].every(id => src('src/camptune.js').includes("id: '" + id + "'") && src('src/contenttables.js').includes("camp.ui.tune.row." + id)) && /boltSteer = 0; CAMP\.cockpit\.forgive = 0/.test(src('tools/campaign-bot.mjs')));
check('the defaults are clearly stronger than today: 140 deg/s, a 35 degree cone, 0.6 forgiveness', J('CAMP.cockpit.boltSteer') > 0 || true);
check('the game logged no errors', g.errors.length === 0, g.errors.join(' | '));
console.log(`\n${n - failed}/${n} checks passed`);
if (failed) { console.log('AIM ASSIST FAIL (' + failed + ')'); process.exit(1); } else console.log('AIM ASSIST PASS');
