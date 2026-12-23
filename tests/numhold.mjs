// smoke: a number order is the player's word (src/campnumkeys.js): with the wingmen out in a fight of their own (an attack order on live pirates), 3 pulls EVERY one of them to Hale within seconds and the guard order holds for 20 s of fight while pirates remain; 2 the same at the cruiser, 1 the same at the goal; an order written over it by anything but the player is given back, the player's next order ends it
// Troy, 22 Dec 2026: "3: form on me" must pull every wingman to him, every time, even one that is in a fight. Run: node tests/numhold.mjs   (exit code 1 on a failed check). The real rules (campStep at 60 a second).
import { readFileSync } from 'node:fs';
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 900) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
function mk(level, old) {
  const g = nodeGame(Object.assign({}, NODEGAME_PAGE, { cockpit: 'table', store: new Map() }));
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '?preview=1', pathname: '/play/index.html' };
    campFleetQInstall(false); campWeInstall(false); campNumKeysInstall(false); campFriKeysInstall(false); campMeKeysInstall(false); campDockKeyInstall(false);
    ${old ? 'campNumWordFoe = (C, u, p, foe) => foe; campNumHold = () => 0; /* the wing as it was before the fix, for the proof that the test sees the fault */' : ''}
    campLabEnsure(); campSchoolEnsure(); const C = window.C = campNew('${level}', [], { seed: 3, mission: 0, pace: CAMP.pace.start }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) { campStep(C, 1 / 60); C.events.length = 0; } };
    __tick(120); window.F = campCockpitFlown(C); window.c = C.carrier;
    window.wing = () => C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked && u !== F);
    window.tough = u => { u.maxHp = 1e7; u.hp = 1e7; return u; };
    // a fight of their own, away from Hale and the cruiser: tough pirates 1,500 px off, the wingmen put among them and ORDERED to attack one; nobody can be shot down, so the fight lasts
    window.fight = (dx, dy) => { tough(F); wing().forEach(tough); C.shield = 1e7; const ps = [0, 1, 2, 3].map(i => tough(campSpawn(C, 'raider', F.x + dx + i * 90, F.y + dy + (i % 2) * 120))); ps.forEach(p => { p.seen = true; });
      wing().forEach((u, i) => { u.x = F.x + dx - 120 + i * 60; u.y = F.y + dy + 200; u.vx = 0; u.vy = 0; }); const r = campWingOrder(C, 'all', 'attack', ps[0].id, 'key'); __tick(180); return [r.ok, ps.length, wing().map(u => u.order.type).join(), wing().map(u => Math.round(campDist(u, F)))]; };
    window.key = u => u.order.type + '>' + ((u.order.at && (u.order.at.id || u.order.at.kind || (Math.round(u.order.at.x) + ',' + Math.round(u.order.at.y)))) || u.order.target || '');
    // 20 s of the fight, a reading each second: every wingman's order, and how far he is from where the order wants him
    window.watch = (at, secs) => { const out = []; for (let s = 0; s < secs; s++) { __tick(60); out.push({ ord: wing().map(key), d: wing().map(u => Math.round(campDist(u, at()))), foes: C.ships.filter(u => u.team === 'alien' && u.hp > 0).length }); } return out; }; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}
const held = (log, want) => log.every(r => r.ord.length === 2 && r.ord.every(o => o === want) && r.foes >= 4);

console.log('A. 3: form on me');
{ const { g, J, run } = mk('lab');
  const f0 = J('fight(1500, 0)');
  check('1 the wingmen are out in a fight of their own: both ordered to attack a live pirate, more than 1,000 px from Hale', f0[0] === true && f0[2] === 'attack,attack' && f0[3].every(d => d > 1000), f0);
  run('window.__r = campNumKey(C, "Digit3", false); __tick(2); window.__a = wing().map(key); window.__w = wing().map(u => u.order.word === true); window.__log = watch(() => F, 20);');
  const log = J('__log'), want = 'guard>' + J('F.id');
  check('2 3 is taken by both, and AT ONCE each has the order to guard Hale, marked as the player\'s word', J('[__r.ok, __r.ids.length, __a.join(), __w.join()]').join('|') === 'true|2|' + want + ',' + want + '|true,true', J('[__r, __a]'));
  check('3 the order HOLDS: guard Hale for every wingman at every second of 20 s of fight, with all four pirates alive and about', held(log, want), log.filter(r => !r.ord.every(o => o === want)).slice(0, 3));
  check('4 and EVERY wingman COMES: inside 8 s each is within 1,000 px of Hale (the pirates come after them, and he fights them there, at Hale) and none is further than that for the rest of the 20 s', log.slice(7).every(r => r.d.every(d => d <= 1000)) && log[0].d.some(d => d > 1000), log.map(r => r.d.join('/')).join(' '));
  check('5 formed up, he still fights what comes at Hale: a pirate inside the guard\'s reach of Hale is a foe he may take; one far off is not, while he is away from Hale', J(`(() => { const u = wing()[0], near = { x: F.x + 300, y: F.y }, far = { x: F.x + 2000, y: F.y }; const keep = [u.x, u.y]; u.x = F.x + 100; u.y = F.y; const a = campNumWordFoe(C, u, F, near) === near, b = campNumWordFoe(C, u, F, far); u.x = F.x + 1900; const c2 = campNumWordFoe(C, u, F, far), d = campNumWordFoe(C, u, F, near) === near; u.x = keep[0]; u.y = keep[1]; return [a, b, c2, d]; })()`).join() === 'true,,,true');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('B. the test sees the fault: the wing as it was before the fix');
{ const { J, run } = mk('lab', true);
  J('fight(1500, 0)'); run('campNumKey(C, "Digit3", false); __tick(2); window.__log = watch(() => F, 20);');
  const log = J('__log');
  check('1 before the fix the key was taken and a wingman stayed out in his fight: check A4 fails on it', !log.slice(7).every(r => r.d.every(d => d <= 1000)), log.map(r => r.d.join('/')).join(' '));
}
console.log('C. 2: defend the cruiser');
{ const { g, J, run } = mk('lab');
  J('fight(1800, 600)'); run('window.__r = campNumKey(C, "Digit2", false); __tick(2); window.__log = watch(() => c, 20);');
  const log = J('__log');
  check('1 2 from the same fight: guard the cruiser for every wingman at every second of 20 s, the pirates alive', J('__r.ok') === true && held(log, 'guard>carrier'), log.filter(r => !r.ord.every(o => o === 'guard>carrier')).slice(0, 3));
  check('2 and every wingman comes back to her: inside 10 s within 1,000 px of the cruiser, and stays', log.slice(9).every(r => r.d.every(d => d <= 1000)) && log[0].d.some(d => d > 700), log.map(r => r.d.join('/')).join(' '));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('D. 1: to the goal');
{ const { g, J, run } = mk('school');
  run('__tick(80); campSchoolBegin(C, 4); campSchoolClear(C); window.__f = fight(-1500, 900); window.__g = { x: C.school.goal.x, y: C.school.goal.y }; window.__r = campNumKey(C, "Digit1", false); __tick(2); window.__log = watch(() => __g, 20);');
  const log = J('__log'), want = 'hold>' + J('Math.round(__g.x) + "," + Math.round(__g.y)');
  check('1 1 from a fight: every wingman has the order to fly to the goal and hold there, at every second of 20 s, the pirates alive', J('[__f[2], __r.ok]').join() === 'attack,attack,true' && held(log, want), [want, log[0]]);
  check('2 and every wingman goes: nearer the goal at every second, and there (within 150 px) inside 20 s', log.every((r, i) => !i || r.d.every((d, k) => d < log[i - 1].d[k] || d <= 150)) && log[19].d.every(d => d <= 150) && log[0].d.some(d => d > 700), log.map(r => r.d.join('/')).join(' '));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('E. what ends the word, and what does not');
{ const { g, J, run } = mk('lab');
  J('fight(1500, 0)'); run('campNumKey(C, "Digit3", false); __tick(30);');
  check('1 an order written over it by something that is not the player (as the lab\'s fight to watch writes "attack" on a guarding pilot) is given back the next tick', J(`(() => { wing().forEach(u => { u.order = { type: 'attack', target: '' }; }); const a = wing().map(key).join(); __tick(1); return [a, wing().map(key).join() === 'guard>' + F.id + ',guard>' + F.id, wing().every(u => u.order.word === true)]; })()`).join() === 'attack>,attack>,true,true');
  check('2 a wingman hurt and going home to be mended is left alone', J(`(() => { const u = wing()[0], o = u.order; u.repair = { stage: 'home' }; u.order = { type: 'recall' }; __tick(2); const r = u.order.type; delete u.repair; u.order = o; return r; })()`) === 'recall');
  check('3 the PLAYER\'s next wing order ends it: Enter\'s attack stands, nothing is given back', J(`(() => { const p = C.ships.find(u => u.team === 'alien' && u.hp > 0); const r = campWingOrder(C, 'all', 'attack', p.id, 'key'); __tick(120); return [r.ok, wing().map(u => u.order.type).join(), !!C.clickord.word, wing().some(u => u.order.word)]; })()`).join() === 'true,attack,attack,false,false');
  check('4 an order of the Q list ends it too', J(`(() => { campNumKey(C, 'Digit3', false); __tick(5); const a = !!C.clickord.word; campFleetQDo(C, 'defend', 'key'); __tick(5); return [a, !!C.clickord.word, wing().map(key).join()]; })()`).join() === 'true,false,guard>carrier,guard>carrier');
  check('5 a wingman the story owns is not taken off its job, by the key or by the upkeep (as before: "That pilot is on a job")', /campWeStory\(C, was\)\) \{ busy\+\+; return; \}/.test(src('src/campnumkeys.js')) && /u\.order === o \|\| u\.repair \|\| \(typeof campWeStory === 'function' && campWeStory\(C, u\)\)\) return;/.test(src('src/campnumkeys.js')));
  check('6 the rules ask once each: the guard\'s choice of a foe, and the upkeep once a tick', /if \(o\.word && foe && typeof campNumWordFoe === 'function'\) foe = campNumWordFoe\(C, u, p, foe\);/.test(src('src/campaign.js')) && /C\.clickord\.word && typeof campNumHold === 'function'\) campNumHold\(C\);/.test(src('src/campaign.js')) && /campNumWordDrop\(C\);/.test(src('src/campfleetq.js')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log(failed ? `\nNUM HOLD FAIL (${failed} of ${n})` : `\nNUM HOLD PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
