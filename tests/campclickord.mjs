// smoke: click orders for Hale's fighter and the cruiser (card space-game-hale-click-orders): click your ship, click a target, and it does what that target means (attack, mine, guard, dock, go there); any flight key gives Hale's stick back; the cruiser's order is a trip of her autopilot and the story's keeper takes her back after it
// Run: node tests/campclickord.mjs   (exit code 1 on a failed check)
// Troy, 12 Dec 2026: "clicking my ship .. and clicking a target.. let it auto-'do' the thing. just like it would when i instruct my ships to fire on targets, mine.. guard etc. only thing differs.. is that if i start to fly, i take control."
// and "including the cruiser. i want to select it.. and have it guard me on demand, or other ships..etc". The real rules (campStep at 60 a second) on the lane's missions 1.1 and 1.2 (a page whose address says ?preview=1).
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
// (card space-game-left-select-right-act, 12 Dec 2026: the two left clicks are what the game does with ?rclick=0, the new switch's way back, and this suite pins them there: every game here is made with it. With the switch on
// a left click selects and a right click orders through the same campClickOrdGive: tests/camprclick.mjs.)
function mk(mission = 0, addr = '?preview=1&rclick=0', tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ CAMP.flags.m1deploy = false; }`);   // THIS SUITE PINS THE ROWS AS THEY ARE WITH THE SWITCH OF 18 DEC 2026 OFF (?m1deploy=0, src/m1deploy.js): tests/m1deploy-guard.mjs pins Mission 1's cruiser as she is with that switch on (sent to a spot she holds there)
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${tune}
    const C = window.C = campNew(1, [], { seed: 3, mission: ${mission} }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    window.click = (x, y, z) => campClickOrdClick(C, x, y, z || 1, 'left');
    window.hale = () => (C.clickord && C.clickord.hale ? C.clickord.hale.kind : '');
    window.dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    __tick(360); window.F = C.cockpit ? C.by[C.cockpit.id] : null; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}

console.log('A. the pick: one of your own two ships, by a left click');
{ const { g, J, run } = mk();
  check('it is the lane: fleet orders and click orders on, mission 1.1, Hale is flown', J('[campFleetQOn(C), campClickOrdOn(C), C.L.id, !!F]').join() === 'true,true,escort,true');
  check('a click on empty space, on a friend or (later) a hostile with nothing picked is the old click\'s (not used)', J('[click(F.x + 900, F.y + 900).used, click(C.by["freighter-t1"].x, C.by["freighter-t1"].y).used]').join() === 'false,false');
  check('a click on Hale\'s fighter picks him; the picture is told', J('(() => { const r = click(F.x + 3, F.y - 2), v = campClickOrdShow(C); return [r.used, r.ok, C.clickord.sel, v.sel, v.selUnit === F, r.say.length > 0]; })()').join() === 'true,true,hale,hale,true,true');
  check('a second click on him lets the pick go, and gives no order', J('(() => { const r = click(F.x, F.y); return [r.used, C.clickord.sel, hale()]; })()').join() === 'true,,');
  check('a click on the cruiser picks her (the fighter on top of her has the click first)', J('(() => { const r = click(C.carrier.x, C.carrier.y - (C.carrier.r || 0) * 0.5); return [r.used, C.clickord.sel]; })()').join() === 'true,cruiser');
  run('click(C.carrier.x, C.carrier.y - (C.carrier.r || 0) * 0.5);');
  check('a pick with no second click is let go after ten seconds', J('(() => { click(F.x, F.y); __tick(60 * 10 + 6); const v = campClickOrdShow(C).sel, r = click(F.x + 900, F.y + 900); return [v, r.used]; })()').join() === ',false');
  check('zoomed out, the click circle grows with the view (a click 60 px off at zoom 0.3 still picks him)', J('(() => { const r = click(F.x + 60, F.y, 0.3); const s = C.clickord.sel; click(F.x, F.y); return [r.used, s]; })()').join() === 'true,hale');
  check('a right click is never a click order', J('campClickOrdClick(C, F.x, F.y, 1, "right").used') === false);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('B. Hale: a hostile is attacked, by the pilots\' own attack');
{ const { g, J, run } = mk();
  run('window.R = campSpawn(C, "raider", F.x + 900, F.y + 200); R.hp = R.maxHp = 150; click(F.x, F.y); window.__r = click(R.x, R.y);');
  check('the order is given: attack, the hostile named in his order as a pilot\'s is, and it is the target held (the bracket)', J('[__r.ok, __r.verb, hale(), F.order.type, F.order.target === R.id, C.tgt === R.id, C.clickord.sel]').join() === 'true,attack,attack,attack,true,true,', JSON.stringify(J('[__r, F.order]')));
  check('the sentence is the order line\'s words: who, attack, the hostile', /\S+ {2}attack {2}Raider \d+/.test(J('__r.say')), J('__r.say'));
  run('window.__shots = 0; window.__d0 = dist(F, R); window.__ended = -1; window.__keys = 0; for (let i = 0; i < 60 * 30 && R.hp > 0; i++) { __tick(1); const I = C.cockpit.input; if (I.thrust || I.turn || I.brake || I.fire || I.boost) __keys++; } window.__tk = C.t;');
  check('he flies at it and hits it: it is dead inside 30 s, and no key of his stick was ever written', J('[R.hp > 0, __keys]').join() === 'false,0', JSON.stringify(J('[R.hp, __keys, __d0, dist(F, R)]')));
  run('__tick(2);');
  check('with the hostile dead the order is over, the fighter is the flown one again and the pilot\'s own order is put back', J('[hale(), F.cockpit, F.order && F.order.type, C.cockpit.id === F.id, F.hp > 0]').join() === ',true,guard,true,true', JSON.stringify(J('[hale(), F.order]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('C. Hale: taking the stick back');
for (const key of ['thrust', 'turn', 'brake', 'boost', 'fire', 'strafe', 'reverse', 'zv']) {
  const { g, J, run } = mk();
  run('window.T = C.by["freighter-t1"]; click(F.x, F.y); click(T.x, T.y); __tick(240); window.__v0 = [F.vx, F.vy, F.rot, F.x, F.y];');
  const before = J('[hale(), Math.hypot(F.vx, F.vy)]');
  run(`C.cockpit.input.${key} = ${key === 'turn' || key === 'thrust' || key === 'strafe' ? 1 : true}; campStep(C, 1 / 60); window.__ev = C.events.slice(-6).map(e => e.type + ':' + (e.why || e.code || e.stage || ''));`);
  const a = J('[hale(), Math.hypot(F.vx - __v0[0], F.vy - __v0[1]), Math.abs(F.rot - __v0[2]), Math.hypot(F.x - __v0[3], F.y - __v0[4]), Math.hypot(F.vx, F.vy), C.cockpit.vmax, __ev]');
  check(`${key}: the order ends on that very tick, and he flies on as he was (velocity within one tick's push, heading within one tick's turn, no jump of place)`, before[0] === 'guard' && a[0] === '' && a[1] < 14 && a[2] < 0.08 && a[3] < before[1] / 60 + 4 && a[5] >= a[4] - 1e-6 && a[6].indexOf('clickord:stick') >= 0 && a[6].indexOf('ctl:take') >= 0 && g.errors.length === 0, JSON.stringify([before, a, g.errors]));
}
{ const { g, J, run } = mk();
  run('window.T = C.by["freighter-t1"]; C.cockpit.input.thrust = 1; click(F.x, F.y); click(T.x, T.y); __tick(30);');
  check('a key held down as the order is given does not end it', J('hale()') === 'guard');
  run('C.cockpit.input.thrust = 0; __tick(30);');
  check('letting it go does not end it either', J('hale()') === 'guard');
  run('C.cockpit.input.thrust = 1; __tick(1);');
  check('the next press does', J('hale()') === '');
  run('C.cockpit.input.thrust = 0; __tick(5); click(F.x, F.y); click(T.x, T.y); __tick(60); C.input.turn = 1; C.input.fire = true; __tick(30);');
  check('the cruiser\'s own input (no flight key of his) does not end it', J('hale()') === 'guard');
  run('C.input.turn = 0; C.input.fire = false; click(F.x, F.y); window.__r = click(F.x + 1200, F.y - 300);');
  check('a new click order replaces the old one', J('[hale(), F.order.type, __r.verb]').join() === 'go,hold,go');
  run('campFleetQDo(C, "defend", "key"); __tick(2);');
  check('a Q order that flies him (3) replaces a click order', J('[hale(), C.fq.home]').join() === ',defend');
  run('click(F.x, F.y); click(F.x + 1200, F.y - 300); __tick(2);');
  check('and a click order replaces that', J('[hale(), C.fq.home]').join() === 'go,');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('D. Hale: a ship of yours is guarded; empty space is flown to and held; the cruiser is docked at');
{ const { g, J, run } = mk();
  run('window.T = C.by["freighter-t1"]; click(F.x, F.y); window.__r = click(T.x, T.y); __tick(60 * 15);');
  check('guard the transport: beside it at its speed after 15 s, the order standing', J('[__r.verb, hale(), dist(F, T) < 400, Math.abs(Math.hypot(F.vx, F.vy) - Math.hypot(T.vx, T.vy)) < 3, F.order.at.id]').join() === 'guard,guard,true,true,freighter-t1', JSON.stringify(J('[dist(F, T), Math.hypot(F.vx, F.vy), Math.hypot(T.vx, T.vy)]')));
  run('window.R = campSpawn(C, "raider", T.x + 500, T.y + 100); R.hp = R.maxHp = 120; for (let i = 0; i < 60 * 30 && R.hp > 0; i++) __tick(1);');
  check('a hostile that comes at the transport is met and killed, and he is still on his guard', J('[R.hp > 0, hale()]').join() === 'false,guard', JSON.stringify(J('[R.hp, hale()]')));
  run('window.N = C.by["fighter-6"]; click(F.x, F.y); window.__r = click(N.x, N.y);');
  check('a wing pilot is a ship of yours too: guard, and WHO (the W pick) is not changed by it', J('[__r.verb, hale(), F.order.at.id, C.sel || "all"]').join() === 'guard,guard,fighter-6,all', JSON.stringify(J('[__r, C.sel]')));
  run('window.P = { x: F.x + 1500, y: F.y - 400 }; click(F.x, F.y); window.__r = click(P.x, P.y); __tick(60 * 15);');
  check('empty space: he flies there and holds (the pilots\' Hold), within 60 px and still, until a key', J('[__r.verb, hale(), F.order.type, dist(F, P) < 60, Math.hypot(F.vx, F.vy) < 5]').join() === 'go,go,hold,true,true', JSON.stringify(J('[dist(F, P), Math.hypot(F.vx, F.vy)]')));
  run('click(F.x, F.y); window.__r = click(C.carrier.x, C.carrier.y - 5); window.__h = [hale(), C.fq.home]; for (let i = 0; i < 60 * 40 && campDock0State(C) !== "deck"; i++) __tick(1); __tick(3);');
  check('the cruiser: he docks, by the Q list\'s own way home, on the flight deck (src/campdock0.js); there, the order is over', J('[__r.verb, __h.join(), campDock0State(C) === "deck" && !C.fq.docked, hale(), /dock$/.test(__r.say)]').join() === 'dock,dock,dock,true,,true', JSON.stringify(J('[__r, __h, C.fq.docked, hale()]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const { g, J, run } = mk();
  run('F.x += 1500; click(F.x, F.y); click(C.carrier.x, C.carrier.y - 5); __tick(60); C.cockpit.input.turn = 1; __tick(2);');
  check('a flight key on the way to the bay ends the dock order, as it ends the Q list\'s', J('[hale(), C.fq.home, C.fq.docked]').join() === ',,false');
}

{ const { g, J, run } = mk(); // Troy, 17 Dec 2026: in a fight the cruiser is GUARDED, not docked at
  run('F.x = C.carrier.x + 900; F.y = C.carrier.y; window.R = campSpawn(C, "raider", C.carrier.x + 1800, C.carrier.y + 300); R.hp = R.maxHp = 1e6; click(F.x, F.y); window.__r = click(C.carrier.x, C.carrier.y - 5); window.__h = [hale(), C.fq.home]; __tick(60 * 5);');
  check('a raider near: a click on the cruiser is guard her; he stays out, and the words say so', J('[__r.verb, __h.join(), hale(), F.order.at.kind, campDock0State(C) !== "deck" && !C.fq.docked, /guard/i.test(__r.say)]').join() === 'guard,guard,,guard,carrier,true,true', JSON.stringify(J('[__r, __h, hale(), F.order]')));
  run('R.running = true; window.__a = campClickOrdFight(C, F); R.running = false; R.x = C.carrier.x + 9000; window.__b = campClickOrdFight(C, F); R.hp = 0; click(F.x, F.y); window.__r = click(C.carrier.x, C.carrier.y - 5);');
  check('one that runs, or is far away, is no fight; with the fight over the same click docks him', J('[__a, __b, __r.verb, hale()]').join() === 'false,false,dock,dock', JSON.stringify(J('[__a, __b, __r]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('E. Hale: a rock is mined (mission 1.2)');
{ const { g, J, run } = mk(1);
  run('window.RK = C.rocks.slice().sort((a, b) => dist(a, F) - dist(b, F))[0]; window.__ore = C.ore; window.__hp = RK.hp; click(F.x, F.y); window.__r = click(RK.x, RK.y); for (let i = 0; i < 60 * 60 && C.rocks.indexOf(RK) >= 0 && RK.hp > 0; i++) __tick(1); __tick(60 * 8);');
  check('the order is the pilots\' Mine, on that rock; its field is the target held', J('[__r.verb, C.L.mid, /mine/.test(__r.say), /^field-/.test(C.fsel)]').join() === 'mine,envoy,true,true', JSON.stringify(J('[__r, C.fsel, C.L.mid]')));
  check('the rock is cut to nothing and its ore is in the store', J('[RK.hp > 0, C.ore > __ore]').join() === 'false,true', JSON.stringify(J('[RK.hp, __hp, C.ore, __ore]')));
  check('he goes on to the next rock (the pilots\' Mine does), until a key', J('hale()') === 'mine');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('F. the cruiser: guard, attack, go there, mine');
{ const { g, J, run } = mk();
  run('F.x += 2500; click(C.carrier.x, C.carrier.y); window.__r = click(F.x, F.y);');
  check('click her, click Hale: she guards him (a trip of her autopilot to his fighter, the one "Cruiser, come to me" flies); no steering-key line is said', J('[__r.verb, C.nav.id === "ship:" + F.id, C.nav.moving, C.nav.click, C.clickord.cruiser.kind, C.events.some(e => e.type === "nav")]').join() === 'guard,true,true,true,guard,false', JSON.stringify(J('[__r, C.nav]')));
  check('the sentence: Cruiser, guard, his name', /^Cruiser {2}guard {2}\S+/.test(J('__r.say')), J('__r.say'));
  run('__tick(60 * 25);');
  check('25 s later she is alongside him (inside 450 px) and the order stands', J('[dist(F, C.carrier) < 450, C.clickord.cruiser && C.clickord.cruiser.kind]').join() === 'true,guard', String(J('dist(F, C.carrier)')));
  run('F.x += 1500; F.y -= 900; __tick(60 * 25);');
  check('he flies off: she follows (still guarding, alongside again)', J('[dist(F, C.carrier) < 450, C.clickord.cruiser && C.clickord.cruiser.kind]').join() === 'true,guard', String(J('dist(F, C.carrier)')));
  run('window.T = C.by["freighter-t1"]; click(C.carrier.x, C.carrier.y); window.__r = click(T.x, T.y);');
  check('another ship of yours: guard it (the convoy\'s own row of the map)', J('[__r.verb, C.nav.ref, C.nav.click, C.clickord.cruiser.target]').join() === 'guard,freighter-t1,true,freighter-t1', JSON.stringify(J('[__r, C.nav]')));
  run('window.R = campSpawn(C, "gunship", C.carrier.x + 1800, C.carrier.y + 300); R.hp = R.maxHp = 300; R.hold = true; click(C.carrier.x, C.carrier.y); window.__r = click(R.x, R.y); window.__hp = R.hp; for (let i = 0; i < 60 * 60 && R.hp > 0; i++) __tick(1); __tick(3);');
  check('a hostile: she closes on it, her guns kill it, and with it dead the order and the trip are over', J('[__r.verb, R.hp > 0, C.clickord.cruiser, C.nav]').join() === 'attack,false,,', JSON.stringify(J('[__r, R.hp, C.clickord.cruiser, C.nav && C.nav.id]')));
  run('window.P = { x: C.carrier.x + 2600, y: C.carrier.y + 900 }; click(C.carrier.x, C.carrier.y); window.__r = click(P.x, P.y); window.__n = [C.nav.kind, C.nav.click, !!C.wp]; for (let i = 0; i < 60 * 60 && C.nav; i++) __tick(1);');
  check('empty space: the waypoint flag is set there and she flies to it; arrived, the flag, the trip and the order are gone', J('[__r.verb, __n.join(), dist(C.carrier, P) < 160, C.nav, C.wp, C.clickord.cruiser]').join() === 'go,wp,true,true,true,,,', JSON.stringify(J('[__r, __n, dist(C.carrier, P), C.clickord.cruiser]')));
  run('click(C.carrier.x, C.carrier.y); click(F.x, F.y); campFleetQDo(C, "go", "key"); __tick(2);');
  check('a Q order (1) replaces her click order', J('[C.clickord.cruiser, !!C.nav, !!(C.nav && C.nav.click)]').join() === ',true,false');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const { g, J, run } = mk(1);
  run('window.RK = C.rocks.slice().sort((a, b) => dist(a, C.carrier) - dist(b, C.carrier))[0]; click(C.carrier.x, C.carrier.y); window.__r = click(RK.x, RK.y);');
  check('a rock: she flies to it (the map\'s own row for a rock: her lasers cut what is in their reach)', J('[__r.verb, C.nav.kind, C.nav.ref === RK.id, C.nav.click]').join() === 'mine,rock,true,true', JSON.stringify(J('[__r, C.nav]')));
}

console.log('G. the story comes first: mission 1.1\'s keeper and the cruiser\'s click order');
{ const { g, J, run } = mk();
  run('window.T = C.by["freighter-t1"]; __tick(60 * 20); window.__g0 = dist(C.carrier, T);');
  check('before any order the story keeps her behind the transport (about 405 px)', J('__g0') > 340 && J('__g0') < 470, String(J('__g0')));
  run('window.P = { x: C.carrier.x + 900, y: C.carrier.y - 1500 }; click(C.carrier.x, C.carrier.y); click(P.x, P.y); __tick(60 * 4); window.__g1 = dist(C.carrier, T); for (let i = 0; i < 60 * 60 && C.nav; i++) __tick(1); window.__g2 = dist(C.carrier, T);');
  check('a click order takes her off it (the keeper stands aside for any trip of the autopilot, as it does for Q 1)', J('__g2') > 900, JSON.stringify(J('[__g1, __g2]')));
  run('__tick(60 * 60); for (let i = 0; i < 60 * 60 && !(dist(C.carrier, T) > 250 && dist(C.carrier, T) < 470); i++) __tick(1);'); // (a minute on the ambush is being fought, and she crosses from one side of the transport to the other as the hostiles do: the one tick a minute on fell in such a crossing, 238 px, once Pim's wider place changed how the fight went (src/m1room.js). What is asked is that she comes back to her station, so it is waited for, up to a minute more)
  check('and with the trip over the story has her again: within two minutes she is back at her station by the transport (behind it, or on the side a hostile comes from)', J('[C.clickord.cruiser, C.nav]').join() === ',' && J('dist(C.carrier, T)') > 250 && J('dist(C.carrier, T)') < 470, String(J('dist(C.carrier, T)')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('H. the switch: off, every click is what it was; on with no click, the mission is the one it was');
{ const off = mk(0, '?preview=1&rclick=0&clickord=0');
  check('?clickord=0: not on, a click on Hale and on the cruiser is not used, nothing is kept', off.J('[campClickOrdOn(C), click(F.x, F.y).used, click(C.carrier.x, C.carrier.y).used, C.clickord === undefined]').join() === 'false,false,false,true');
  const fl = mk(0, '?preview=1&rclick=0', 'CAMP.flags.clickord = false;');
  check('the N panel\'s switch off: the same', fl.J('[campClickOrdOn(C), click(F.x, F.y).used, C.clickord === undefined]').join() === 'false,false,true');
  const plain = mk(0, '', 'CAMP.cockpit.fleetq = 0;');
  check('a page without the fleet orders (the shipped game): not on', plain.J('[campFleetQOn(C), campClickOrdOn(C), click(C.carrier.x, C.carrier.y).used]').join() === 'false,false,false');
  const sum = 'JSON.stringify(C.ships.map(u => [u.id, Math.round(u.x * 100), Math.round(u.y * 100), Math.round(u.hp * 100)])) + C.t + (C.result || "")';
  const on = mk(); on.run('__tick(60 * 100);'); off.run('__tick(60 * 100);');
  check('100 s of mission 1.1 with no click: every ship is where it is with the switch off, to the hundredth of a pixel', on.J(sum) === off.J(sum));
  check('the N panel has its row and the row has its words', on.J('[CAMP_TUNE.rows.some(r => r.id === "clickord" && r.flag === "clickord"), uiText("camp.ui.tune.row.clickord")]').join() === 'true,Click my ship, then its target', JSON.stringify(on.J('[typeof CAMP_TUNE, uiText("camp.ui.tune.row.clickord")]')));
}

console.log('I. the picture\'s rule and the exhaust');
{ const { g, J, run } = mk();
  run('window.T = C.by["freighter-t1"]; click(F.x, F.y); click(T.x, T.y); __tick(30);');
  check('while the order flies him the picture has the line: from his fighter to the transport', J('(() => { const v = campClickOrdShow(C); return [v.list.length, v.list[0].who, v.list[0].unit === F, Math.round(v.list[0].to.x) === Math.round(T.x), v.sel]; })()').join() === '1,hale,true,true,');
  check('and his exhaust is worked out from his speed, as a wing pilot\'s is (null), not from a key', J('[campClickOrdFlying(C), look3dPush(C, C.cockpit.input)]').join() === 'true,');
  run('C.cockpit.input.thrust = 1; __tick(1);');
  check('the stick back: the line is gone and the exhaust is his key\'s again', J('[campClickOrdShow(C).list.length, campClickOrdFlying(C), look3dPush(C, C.cockpit.input)]').join() === '0,false,1');
  check('the dashes of a line: they start and stop short of the two ships, and there are never more than 60', J('(() => { const d = campClickOrdDashes(0, 0, 100, 0, 10, 8, 20, 20), far = campClickOrdDashes(0, 0, 90000, 0, 10, 8, 20, 20); return [d.length, d[0][0], d[d.length - 1][2] <= 80, far.length <= 60, campClickOrdDashes(0, 0, 0, 0, 10, 8, 0, 0).length]; })()').join() === '4,20,true,true,0', JSON.stringify(J('campClickOrdDashes(0, 0, 100, 0, 10, 8, 20, 20)')));
}

console.log('J. the order sentence names who was ordered (card space-game-tidy-12dec-afternoon: it read "All pilots  guard  Transport" when only Hale was sent)');
{ const { g, J, run } = mk();
  run(`window.line = () => { const L = campOrderLineNow(C, null); return L ? [L.who.t, L.who.ghost ? 'grey' : 'white', L.verb.t, L.target.t, L.tip.text].join('|') : ''; }; window.T = C.by['freighter-t1'];`);
  const me = J('campClickOrdName(C, "hale")');
  check('the old click on the transport (nothing of yours picked) is the Enter\'s sentence, as it was: All pilots, grey', J('(() => { campFriShip(C, campClickHit(C, T.x, T.y, 1).id); return line(); })()') === 'All pilots|grey|guard|Transport|All pilots will guard', J('line()'));
  run('C.fsel = ""; window.__others = Object.values(C.by).filter(u => u.squad && u !== F); window.__was = __others.map(u => u.order); click(F.x, F.y); window.__r = click(T.x, T.y);');
  check('Hale alone sent to guard the transport: the sentence and the tip name him, in white, in the click\'s own words; the other two pilots keep the orders they had (neither was sent to the transport)', J('__r.say') === me + '  guard  Transport' && J('line()') === [me, 'white', 'guard', 'Transport', me + ' will guard'].join('|') && J('__others.length') === 2 && J('__others.every((u, i) => u.order === __was[i] && !(u.order && u.order.tg && u.order.tg.id === T.id))') === true && J('[F.order.type, F.order.tg.id === T.id]').join() === 'guard,true', J('[__r.say, line()]').join(' / '));
  check('a pilot picked with the who key is the Enter\'s sentence again (that pilot would be sent)', J('(() => { const p = Object.values(C.by).find(u => u.squad && u !== F && u.hp > 0); C.sel = CAMP_SELPILOT + p.squad; const l = line(); C.sel = "all"; return [l.split("|")[0] !== ' + JSON.stringify(me) + ', l.split("|")[1], line().split("|")[0]]; })()').join() === 'true,white,' + me, J('line()'));
  check('his hand on the stick ends the order, and the sentence is the Enter\'s again (All pilots, grey) or gone: it never names him for an order that is over', J('(() => { __tick(30); C.cockpit.input.thrust = 1; __tick(2); C.cockpit.input.thrust = 0; const l = line(); return [hale(), l === "" || /^All pilots\\|grey\\|/.test(l)]; })()').join() === ',true', J('line()'));
  run('window.R = campSpawn(C, "raider", F.x + 900, F.y + 200); R.hp = R.maxHp = 400; click(F.x, F.y); click(R.x, R.y);');
  check('Hale alone sent at a hostile: he attacks, and the sentence says so', new RegExp('^' + me + '\\|white\\|attack\\|Raider \\d+\\|' + me + ' will attack$').test(J('line()')), J('line()'));
  check('the cruiser sent alone holds no target, so the sentence says nothing of the pilots', (run('C.cockpit.input.thrust = 1; __tick(2); C.cockpit.input.thrust = 0; C.tgt = ""; C.fsel = ""; __tick(600); click(C.carrier.x, C.carrier.y - (C.carrier.r || 0) * 0.5); window.__c = click(T.x, T.y);'), J('[__c.ok, __c.verb, line()]').join()) === 'true,guard,', J('[__c, line()]').join(' / '));
  check('no new word: the name and the verb are the click order\'s own', !/uiText\('camp\.(?!corner\.)/.test(g.run('String(campOrderLine)')) && J('campClickOrdWord("guard")') === 'guard');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
