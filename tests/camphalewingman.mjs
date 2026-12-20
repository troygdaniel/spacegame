// smoke: while an order flies Hale the hostile fighters fight him like a wingman (card space-game-skiffs-treat-hale-as-wingman): under a click order or a Q order his fighter is a dogfighter to them (paired, the duel's moves, none of the rules against the stick); a key of the stick and they fly at his hand as before
// Run: node tests/camphalewingman.mjs   (exit code 1 on a failed check)
// Troy, 12 Dec 2026: "skiffs treat Hale like a wingman while an order flies him" (he took 3 to 12 s a skiff against Noor's 2); "hard jinking stays while Troy has the stick". The real rules (campStep at 60 a second) on the lane's mission 1.1.
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
function mk(seed = 3, tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  g.run('CAMP.flags.foedog = false'); // (Troy 20 Dec turned the hostile fighters\' dogfight on in the game; these checks are of the old ring steer: tests/campfoedog.mjs has the dogfight)
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${tune}
    const C = window.C = campNew(1, [], { seed: ${seed} }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    window.click = (x, y) => campClickOrdClick(C, x, y, 1, C.clickord && C.clickord.sel ? 'right' : 'left'); // (left selects, the right click is the order: src/camprclick.js)
    __tick(360); window.F = C.by[C.cockpit.id];
    window.skiff = (dx, dy) => { const R = campSpawn(C, 'skiff', F.x + dx, F.y + dy); R.hold = false; return R; };
    window.sendAt = R => { click(F.x, F.y); return click(R.x, R.y); };
    window.kill = (R, secs) => { const t0 = C.t; for (let i = 0; i < 60 * secs && R.hp > 0; i++) __tick(1); return R.hp > 0 ? Infinity : (C.t - t0) / 1000; }; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}

console.log('A. a click order flies him at a skiff: to the skiff he is a pilot of the wing');
{ const { g, J, run } = mk();
  check('it is the lane: fleet orders and click orders on, Hale is flown, and the rule is on', J('[campFleetQOn(C), campClickOrdOn(C), !!F, F.cockpit, CAMP.dog.byOrder]').join() === 'true,true,true,true,true');
  run('window.R = skiff(700, 250); __tick(2);');
  check('before the order: he is the stick\'s, no dogfighter to it, and it does not duel him', J('[!!F.byOrder, campDogByHand(F), campDogIs(F), campDogOn(C, R, F)]').join() === 'false,true,false,false', JSON.stringify(J('[F.byOrder, campDogIs(F)]')));
  run('window.__r = sendAt(R); __tick(40);');
  check('the order stands (attack), and now he is marked: a dogfighter, and the skiff duels him', J('[__r.verb, !!(C.clickord && C.clickord.hale), F.cockpit, F.byOrder, campDogByHand(F), campDogRole(F), campDogOn(C, R, F)]').join() === 'attack,true,true,true,false,fighter,true', JSON.stringify(J('[__r, F.byOrder, campDogRole(F)]')));
  run('campFleetQPilots(C).forEach(u => { u.x += 9000; }); C.ships.forEach(u => { u.mate = null; }); C.dogPairAt = 0; campDogPair(C);'); // (the two pilots out of the pairing's reach: he is the one fighter near it)
  check('the pairing takes him: he and the skiff are a pair, one on one, as a wingman and a skiff are', J('[F.mate === R.id, R.mate === F.id]').join() === 'true,true', JSON.stringify(J('[F.mate, R.mate]')));
  run('R.hp = R.maxHp = 500; R.x = F.x - Math.cos(F.rot) * -200; R.y = F.y - Math.sin(F.rot) * -200; R.rot = F.rot; R.hp = 100; R.extend = null; const m = { ang: 1, face: 1, fire: true }; window.__same = campBreakSteer(C, R, m) === m; window.__ext = !!R.extend;');
  check('the rules against the stick stand aside: a hurt skiff with him near does not run out from him (the extend), its steering is left as it was', J('[__same, __ext]').join() === 'true,false');
  run('C.cockpit.input.turn = 1; __tick(2);');
  check('a key of the stick: the order is over, the mark is gone THAT tick, the pair is let go, and it flies at his hand again', J('[!!(C.clickord && C.clickord.hale), !!F.byOrder, campDogByHand(F), campDogIs(F), campDogOn(C, R, F), F.mate || "", R.mate || ""]').join() === 'false,false,true,false,false,,', JSON.stringify(J('[F.byOrder, F.mate, R.mate]')));
  run('R.hp = 100; R.extend = null; const m = { ang: 1, face: 1, fire: true }; window.__same = campBreakSteer(C, R, m) === m; window.__ext = !!R.extend;');
  check('and the rules against the stick are back: the hurt skiff runs out from him', J('[__same, __ext]').join() === 'false,true');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('B. how long a skiff lasts against him under the order (six seeds; the sim is seeded, so these repeat)');
{ const seeds = [3, 7, 11, 19, 23, 31], t = tune => seeds.map(s => { const { J, run } = mk(s, tune); run('window.R = skiff(700, 250); sendAt(R); window.__k = kill(R, 40);'); return J('__k === Infinity ? 999 : __k'); });
  const now = t(''), was = t('CAMP.dog.byOrder = false;'), sum = a => a.reduce((x, y) => x + y, 0), med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
  check('every skiff dies, the middle one inside 3.5 s and none takes over 8 s (they were 1.9, 2.8, 15.9, 3.3, 6.7 and 27.5 s; now 1.7, 1.9, 1.9, 2.4, 5.3, 2.0)', now.every(x => x < 8) && med(now) < 3.5, JSON.stringify(now));
  check('with the rule off (CAMP.dog.byOrder false) it is as it was: over twice as long in all', sum(was) > 2 * sum(now), JSON.stringify([was, now]));
}

console.log('C. a Q order that flies him marks him too; the stick unmarks him');
{ const { g, J, run } = mk();
  run('window.R = skiff(900, 300); campFleetQDo(C, "go", "key"); __tick(30);');
  check('Q 1 flies him: marked, a dogfighter to the skiff', J('[C.fq.home, F.byOrder, campDogOn(C, R, F)]').join() === 'go,true,true', JSON.stringify(J('[C.fq.home, F.byOrder]')));
  run('C.cockpit.input.thrust = 1; __tick(2);');
  check('a key: the stick is his, the mark is gone', J('[C.fq.home, !!F.byOrder, campDogOn(C, R, F)]').join() === ',false,false', JSON.stringify(J('[C.fq.home, F.byOrder]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('D. the switch');
{ const { J, run } = mk(3, 'CAMP.dog.byOrder = false;');
  run('window.R = skiff(700, 250); sendAt(R); __tick(40);');
  check('CAMP.dog.byOrder false: the order still flies him, and he is never marked', J('[!!(C.clickord && C.clickord.hale), !!F.byOrder, campDogIs(F), campDogOn(C, R, F)]').join() === 'true,false,false,false');
}

console.log(`\n${n - failed}/${n} checks passed`);
process.exit(failed ? 1 : 0);
