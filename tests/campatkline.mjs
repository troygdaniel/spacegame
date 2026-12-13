// smoke: the attack line (card space-game-left-select-right-act, src/campatkline.js): a thin red dotted line from each ship of yours under an attack order to its target, thinner than the guard line and with less ink, readable at the player's size, gone when the target dies or the order ends; with a ship selected only its line is at full strength; picture only; its own switch
// Run: node tests/campatkline.mjs   (exit code 1 on a failed check)
// Troy, 12 Dec 2026: "i love the lines representing guard. attack red dotted lines would be good too maybe thinner... so not to make the scene nuts."
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
function mk(addr = '?preview=1', tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${tune}
    const C = window.C = campNew(1, [], { seed: 3 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    window.L = (x, y) => campClickOrdClick(C, x, y, 1, 'left'); window.R = (x, y) => campClickOrdClick(C, x, y, 1, 'right');
    __tick(360); window.F = C.cockpit ? C.by[C.cockpit.id] : null; window.c = C.carrier; window.T = C.by["freighter-t1"];
    window.WP = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u !== F && u.hp > 0);
    window.lines = () => campAtkLines(C).map(l => [l.from.id, l.to.id, l.strong].join(':')).sort();
    window.foe = (dx, dy) => { const X = campSpawn(C, 'gunship', F.x + dx, F.y + dy); X.hp = X.maxHp = 1e6; X.hold = true; return X; }; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}

console.log('A. the switch and the look');
{ const { g, J } = mk();
  check('1 ON in the table, on the N panel (View) with its words; on where the fleet orders are', J('CAMP.flags.atkline') === true && J(`CAMP_TUNE.rows.some(r => r.id === 'atkline' && r.kind === 'flag' && r.flag === 'atkline' && r.group === 'view')`) && J(`uiText('camp.ui.tune.row.atkline')`) === 'Thin red line to an attack target' && J('campAtkLineOn(C)') === true);
  check('2 thinner and quieter than the guard line: two thirds of its width or less, dots (shorter than its dashes, less of the way inked), less ink a pixel of the way, the others\' lines half the selected one\'s, never as bright as a selection ring', J(`(() => { const G = CAMPCLICKORDDRAW, a = campAtkLineStyle(true), b = campAtkLineStyle(false); return a.w <= G.w * 2 / 3 + 1e-9 && a.a < G.selA && b.a <= a.a / 2 + 1e-9 && b.a < G.lineA && a.dot < G.dash && a.dot / (a.dot + a.gap) < G.dash / (G.dash + G.gap) && a.w * a.a * a.dot / (a.dot + a.gap) < G.w * G.lineA * G.dash / (G.dash + G.gap); })()`));
  check('2b readable at the player\'s size (seen 12 Dec: 0.75 px at alpha 0.41 was found only in a 3x crop): a whole pixel wide, dots of 6 px or more, alpha 0.6 selected and 0.3 for the rest', J(`(() => { const a = campAtkLineStyle(true), b = campAtkLineStyle(false); return a.w >= 1 && a.dot >= 6 && a.a >= 0.55 && a.a <= 0.65 && b.a >= 0.28 && b.a <= 0.32; })()`));
  check('3 it is red, and not the hostiles\' pink', J('[CAMPATKLINE.color.toString(16), CAMPATKLINE.color !== 0xff6fa8]').join() === 'ff5a5a,true');
  check('4 no order, no line', J('lines()').length === 0);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('B. when it shows');
{ const { g, J, run } = mk();
  run('window.X = foe(900, 200); L(F.x, F.y); R(X.x, X.y);');
  check('1 Hale sent at a hostile by a right click: one line from his fighter to it, at full strength (he is the selection)', J('lines()').join() === J('[F.id, X.id, true].join(":")'));
  run('__tick(120);');
  check('2 it stands while the order stands, and follows both ships (it is read each frame, nothing is kept)', J('(() => { const l = campAtkLines(C)[0]; return l.from === F && l.to === X; })()') === true);
  run('C.cockpit.input.turn = 1; __tick(1); C.cockpit.input.turn = 0;');
  check('3 a flight key takes his stick: the order is over and the line is gone that tick', J('lines()').length === 0);
  run('R(X.x, X.y); __tick(2); X.hp = 0; __tick(2);');
  check('4 sent again, and the target dies: the line is gone', J('lines()').length === 0);
  run('window.Y = foe(700, -300); R(T.x, T.y);');
  check('5 a guard order has no red line (the mint dashes are the guard\'s)', J('[lines().length, campClickOrdShow(C).list.length]').join() === '0,1');
  run('L(c.x, c.y); R(Y.x, Y.y);');
  check('6 the cruiser sent at a hostile has one too, from her', J('lines()').join() === J('[c.id, Y.id, true].join(":")'));
  run("campRClickClear(C); campWingOrder(C, WP[0].squad, 'attack', Y.id, 'key');");
  check('7 a wing pilot sent at it by the order key: his line as well; nothing selected, each at full strength', J('lines()').join() === J('[[c.id, Y.id, true].join(":"), [WP[0].id, Y.id, true].join(":")].sort()').join(), JSON.stringify(J('[lines(), WP[0].order]')));
  run('L(c.x, c.y);');
  check('8 with the cruiser selected only her line is strong: the pilot\'s is the fainter trace, so several attackers are not a red fan', J('lines()').join() === J('[[c.id, Y.id, true].join(":"), [WP[0].id, Y.id, false].join(":")].sort()').join());
  run("campWingOrder(C, WP[0].squad, 'guard', 'freighter-t1', 'key');");
  check('9 the pilot given another order: his line is gone', J('lines()').join() === J('[c.id, Y.id, true].join(":")'));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('C. the picture only, and the switches');
{ const a = mk(), b = mk('?preview=1&atkline=0');
  const play = m => { m.run('window.X = foe(900, 200); X.hp = X.maxHp = 400; L(F.x, F.y); R(X.x, X.y); for (let i = 0; i < 600; i++) { __tick(1); campAtkLines(C); }'); return m.J('[F.x, F.y, F.vx, F.vy, F.rot, X.hp, c.x, c.y, C.t, C.events.length]').join(); };
  const pa = play(a), pb = play(b);
  check('1 ten seconds of an attack with the line read every frame and with it off: every number of the flight is the same', pa === pb, pa + ' / ' + pb);
  b.run('window.Z = foe(800, 0); L(F.x, F.y); if (C.clickord.sel !== "hale") L(F.x, F.y); R(Z.x, Z.y);');
  check('2 ?atkline=0: no line, and the click order\'s own mint line is what an attack shows again', b.J('[campAtkLineOn(C), lines().length, campClickOrdShow(C).list.length]').join() === 'false,0,1');
  check('3 off by the flag, and on a page with no fleet orders', [mk('?preview=1', 'CAMP.flags.atkline = false;').J('campAtkLineOn(C)'), mk('', 'CAMP.cockpit.fleetq = 0;').J('campAtkLineOn(C)')].join() === 'false,false');
  const src = readFileSync(ROOT + '/src/campatkline.js', 'utf8'), draw = readFileSync(ROOT + '/src/campclickorddraw.js', 'utf8');
  check('4 the painter is a piece of the feel hook with its own flag, draws only lines (no ring, no fill) and writes nothing to the sim', /campJuicePart\(\{\s*id: 'atkline', flag: 'atkline'/.test(src) && !/strokeCircle|fillCircle|fillStyle/.test(src.split('campJuicePart')[1]) && !/\b(C|u|t|o\.from|o\.to)\.[a-zA-Z.]+ = /.test(src.split('campJuicePart')[1]));
  check('5 the click orders\' picture leaves its mint line out for an attack while the red one is on', /const red = o\.kind === 'attack' && typeof campAtkLineOn === 'function' && campAtkLineOn\(C\)/.test(draw) && /if \(!red\) campClickOrdDashes\(/.test(draw));
  check('6 the dots: a 300 px line at zoom 1 is dots of 6 px every 12 px, between the two ships\' rims', a.J('(() => { const d = campClickOrdDashes(0, 0, 300, 0, CAMPATKLINE.dot, CAMPATKLINE.gap, 20, 20); return [d.length, d[0][0], Math.round((d[0][2] - d[0][0]) * 10) / 10, Math.round((d[1][0] - d[0][0]) * 10) / 10, d[d.length - 1][2] <= 280]; })()').join() === '22,20,6,12,true', JSON.stringify(a.J('campClickOrdDashes(0, 0, 300, 0, CAMPATKLINE.dot, CAMPATKLINE.gap, 20, 20).slice(0, 2)')));
}

console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
