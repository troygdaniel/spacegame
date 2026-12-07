// smoke: the fighter he flies eases to the targeted hostile's velocity while he flies with it; towers, a steered-away nose, DOWN and no target leave it alone (plain Node, no Chrome)
// Card space-game-match-target-speed (Troy, 5 Dec 2026: "automatically match the speed of the enemy that im targeting (unless its a tower, or fixed position)"; ORCH: match speed AND direction only while he flies with it).
//   A  the table and the N rows
//   B  the match: speed and direction, thrust breaks away and it settles back, nose away lets go, tower and slow targets, DOWN, the switch, no target, the launch settle
// Run: node tests/campmatch.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the table and the rows');
check('CAMP.cockpit: matchRate 1.5, matchAngle 70, matchMin 25; the flag matchspeed is OFF (Troy 6 Dec: it confused him; the row stays)', J('[CAMP.cockpit.matchRate, CAMP.cockpit.matchAngle, CAMP.cockpit.matchMin, CAMP.flags.matchspeed]').join() === '1.5,70,25,false');
g.run('CAMP.flags.matchspeed = true;'); // the rest of the suite flies with it on
check('the N panel has the switch, the strength and the angle rows, with words', J("['matchspeed', 'matchrate', 'matchangle'].every(id => CAMP_TUNE.rows.some(r => r.id === id && r.group === 'cockpit') && uiText('camp.ui.tune.row.' + id).indexOf('camp.ui.tune.row.') !== 0)") === true);

console.log('B. the match');
// run(secs, setup, inp, tail): a flown fighter at rest-ish beside a target (a skiff flying at (tvx, tvy)), the nose at `rot`; returns his velocity at the end
const run = (secs, o) => J(`(() => { CAMP.flags.cockpit = true; ${o.pre || ''} const C = campNew(1, [], { seed: 1 }); C.god = true; C.ships = C.ships.filter(s => s.team === 'earth'); campStep(C, 2); const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0); campCockpitTake(C, u.id); u.launchAt = -1e9; C.cockpit.settle = false; u.x = 0; u.y = 0; u.rot = ${o.rot || 0}; u.vx = ${o.vx || 0}; u.vy = ${o.vy || 0};
  const t = campSpawn(C, '${o.kind || 'skiff'}', 600, 0); t.vx = ${o.tvx === undefined ? 200 : o.tvx}; t.vy = ${o.tvy || 0}; t.hp = 99999; t.maxHp = 99999; t.docked = false; ${o.notgt ? '' : 'C.tgt = t.id;'} ${o.mid || ''}
  Object.assign(C.cockpit.input, ${JSON.stringify(o.inp || {})}); const out = []; for (let i = 0; i < ${secs} * 60; i++) { t.x += t.vx / 60; t.y += t.vy / 60; t.vx = ${o.tvx === undefined ? 200 : o.tvx}; t.vy = ${o.tvy || 0}; C.t += 1000 / 60; campCockpitStep(C, 1 / 60); u.x = Math.min(u.x, t.x - 300); if (i % 60 === 59) out.push([+u.vx.toFixed(0), +u.vy.toFixed(0)]); } return { out, vx: u.vx, vy: u.vy }; })()`);
const a = run(4, { vx: 0, vy: 0 });
check('at rest, nose along the target\'s heading: in four seconds he is at its 200 px/s, in its direction', Math.abs(a.vx - 200) < 6 && Math.abs(a.vy) < 6, JSON.stringify(a));
const d = run(4, { vx: 0, vy: 0, tvx: 0, tvy: 200, rot: 0.9 });
check('a target flying at 200 px/s, his nose 52 degrees off its way (inside 70): his velocity takes its direction too (vy near 200, vx near 0), not his nose\'s', Math.abs(d.vy - 200) < 8 && Math.abs(d.vx) < 8, JSON.stringify(d));
const far = run(4, { vx: 0, vy: 0, tvx: 0, tvy: 200, rot: 0 });
check('nose 90 degrees off the way it flies (outside 70): he is flying away from it, the matching lets go: no speed gained', Math.hypot(far.vx, far.vy) < 20, JSON.stringify(far));
const th = run(1, { vx: 200, vy: 0, inp: { thrust: 1 } });
check('with the nose along it, a second of thrust takes him past the target\'s speed (the thrust wins): over 250', th.vx > 250, JSON.stringify(th));
const rel = J(`(() => { CAMP.flags.cockpit = true; const C = campNew(1, [], { seed: 1 }); C.god = true; C.ships = C.ships.filter(s => s.team === 'earth'); campStep(C, 2); const u = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0); campCockpitTake(C, u.id); u.launchAt = -1e9; C.cockpit.settle = false; u.x = 0; u.y = 0; u.rot = 0; u.vx = 200; u.vy = 0; const t = campSpawn(C, 'skiff', 900, 0); t.hp = 99999; t.maxHp = 99999; t.vx = 200; t.vy = 0; C.tgt = t.id; C.cockpit.input.thrust = 1; const f = () => { t.vx = 200; t.vy = 0; C.t += 1000 / 60; campCockpitStep(C, 1 / 60); }; for (let i = 0; i < 60; i++) f(); const peak = u.vx; C.cockpit.input.thrust = 0; for (let i = 0; i < 360; i++) f(); return { peak, end: u.vx }; })()`);
check('thrust for a second then let go: it rose above 250, and six seconds later he is back within 10 px/s of the target\'s 200', rel.peak > 250 && Math.abs(rel.end - 200) < 10, JSON.stringify(rel));
const tw = run(3, { vx: 0, vy: 0, kind: 'tower', tvx: 200 });
check('a tower (or any target under 25 px/s) is never matched', Math.hypot(tw.vx, tw.vy) < 1, JSON.stringify(tw));
const slow = run(3, { vx: 0, vy: 0, tvx: 20 });
check('a target slower than 25 px/s (fixed) is not matched', Math.hypot(slow.vx, slow.vy) < 1, JSON.stringify(slow));
const dn = run(2, { vx: 0, vy: 0, inp: { brake: true, reverse: true } });
check('DOWN held: the brake wins, he stays at zero', Math.hypot(dn.vx, dn.vy) < 1, JSON.stringify(dn));
const off = run(3, { vx: 0, vy: 0, pre: 'CAMP.flags.matchspeed = false;' }); g.run('CAMP.flags.matchspeed = true');
check('the switch off: no matching, the endless drift as before', Math.hypot(off.vx, off.vy) < 1, JSON.stringify(off));
const r0 = run(3, { vx: 0, vy: 0, pre: 'CAMP.cockpit.matchRate = 0;' }); g.run('CAMP.cockpit.matchRate = 1.5');
check('the strength 0: no matching', Math.hypot(r0.vx, r0.vy) < 1, JSON.stringify(r0));
const nt = run(3, { vx: 100, vy: 0, notgt: true, pre: 'CAMP.flags.cockpitauto = false;' }); g.run('CAMP.flags.cockpitauto = true');
check('no target (his pick none, the auto target off): his 100 px/s drifts on, unchanged (about 97 after three seconds)', nt.vx > 95 && nt.vx < 100, JSON.stringify(nt));
console.log(failed ? `\nCAMPMATCH FAIL (${failed})` : '\nCAMPMATCH PASS');
process.exit(failed ? 1 : 0);
