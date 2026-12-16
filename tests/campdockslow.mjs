// smoke: the cruiser slows for fighters he calls home (Troy, 16 Dec 2026; src/campdockslow.js): off in the table and then nothing changes; on, a crawl as he calls, nearly still on their last stretch, held until the last is in, then her trip and her speed again; his hand or another order ends it; a fighter lost on the way does not leave her slow; a mend does not slow her; her station in 1.1 and a trip with a ship he protects are left alone
// Run: node tests/campdockslow.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
// the story's 1.2 with nothing hostile in it, Hale and two pilots out, the cruiser on a trip to a far waypoint at full cruise
function mk(on = true, mission = 1, far = 1500) {
  const g = nodeGame({ m1story: 'table', store: new Map() }), J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; CAMP.flags.dockslow = ${on};
    const C = window.C = campNew(1, [], { seed: 3, mission: ${mission} }); campCockpitStartPilot(C); C.god = true; const c = window.c = C.carrier;
    window.__tick = (s, f) => { for (let i = 0; i < Math.round(s * 60); i++) { campStep(C, 1 / 60); if (${mission}) C.ships = C.ships.filter(u => u.team !== 'alien'); C.events.length = 0; if (f) f(i / 60); } };
    window.sp = () => Math.hypot(c.vx, c.vy); __tick(6); window.F = C.by[C.cockpit.id];
    ${mission ? `C.m1 = null; campWpSet(C, c.x + 60000, c.y); campNavGo(C, campWpRow(C), false); __tick(5);` : ''}
    window.WG = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u !== F); [F].concat(WG).forEach((u, i) => { u.x = c.x - ${far}; u.y = c.y + 300 + i * 100; u.vx = c.vx; u.vy = c.vy; }); window.V0 = sp();
    window.inn = u => u.docked || C.ships.indexOf(u) < 0 || (u === F && campDock0OnPad(C)); window.lot = () => C.ships.filter(u => u.kind === 'fighter' && u.team === 'earth').length; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}

console.log('A. the switch');
{ const g = nodeGame({}); check('OFF in the table, with its row in the N panel', g.run('CAMP.flags.dockslow') === false && g.run("CAMP_TUNE.rows.some(r => r.id === 'dockslow' && r.flag === 'dockslow') && uiText('camp.ui.tune.row.dockslow') === 'Slow to dock'") === true);
  const src = readFileSync(ROOT + '/src/campdockslow.js', 'utf8'); check('ON where Troy plays, and both pages load it', /if \(typeof campLanePage === 'function' && campLanePage\(\)\) CAMP\.flags\.dockslow = true;/.test(src) && ['index.html', 'cruiser-options.html'].every(f => readFileSync(ROOT + '/' + f, 'utf8').includes('src/campdockslow.js')));
  const a = mk(false); a.run('campWingOrder(C, "all", "recall", null, "key"); window.lo = 1e9; __tick(6, () => { lo = Math.min(lo, sp()); });'); check('off: a recall does not slow her', a.J('[V0 > 150, lo > V0 * 0.97, !C.dockslow]').join() === 'true,true,true', JSON.stringify(a.J('[V0, lo]')));
  a.run('campFleetQDo(C, "dock", "key");'); check('off: Q 4 ends the trip, as it did', a.J('C.nav') === null); }

console.log('B. he calls them home');
{ const { g, J, run } = mk();
  run('window.nav0 = C.nav; campWingOrder(C, "all", "recall", null, "key"); window.maxDrop = 0; let p = sp(); window.brk = 0; __tick(4, () => { maxDrop = Math.max(maxDrop, p - sp()); p = sp(); if (C.input.brake || C.input.reverse) brk++; });');
  check('a recall: from full cruise she is down to a crawl inside 4 s, smoothly (never more than 5 px/s in a tick), the engine off and no brake pulled', J('[V0 > 150, sp() < 75, maxDrop < 5, C.input.thrust < 0.1, brk]').join() === 'true,true,true,true,0', JSON.stringify(J('[V0, sp(), maxDrop, C.input.thrust, brk]')));
  run('window.near = 1e9; window.fast = 0; let t = 0; while (t < 90 && WG.some(u => !inn(u))) { __tick(0.1); t += 0.1; if (WG.some(u => !inn(u))) { near = Math.min(near, sp()); fast = Math.max(fast, sp()); } } window.took = t;');
  check('she stays slow until the last of them is in, nearly still on their last stretch', J('[WG.every(inn), fast < 80, near < 30]').join() === 'true,true,true', JSON.stringify(J('[WG.map(inn), fast, near, took]')));
  run('__tick(6);'); check('then her trip and her speed again (the same trip)', J('[C.nav === nav0, C.nav.on, sp() > V0 * 0.97, C.dockslow]').join() === 'true,true,true,', JSON.stringify(J('[V0, sp(), C.dockslow]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | ')); }
for (const [name, order, who] of [['Q 4', 'campFleetQDo(C, "dock", "key")', '[F].concat(WG)'], ['the right click of Hale on the cruiser', 'campClickOrdGive(C, "hale", { kind: "cruiser", id: c.id, unit: c, x: c.x, y: c.y, name: "" })', '[F]'], ['Recall for one pilot', 'campWingOrder(C, WG[0].squad, "recall", null, "key")', '[WG[0]]']]) {
  const { J, run } = mk(); run(`window.nav0 = C.nav; ${order}; window.who = ${who}; __tick(4); window.s4 = sp(); let t = 4; while (t < 90 && who.some(u => !inn(u))) { __tick(0.1); t += 0.1; } window.in1 = who.every(inn); __tick(7);`);
  check(`${name}: she slows, they are in, and she flies on`, J('[s4 < 80, in1, C.nav === nav0, sp() > V0 * 0.95 && sp() < V0 * 1.1]').join() === 'true,true,true,true', JSON.stringify(J('[s4, in1, !!C.nav, V0, sp(), C.dockslow]'))); }
{ const { J, run } = mk(); run('campFleetQHaleTo(C, "cruiser"); __tick(4); window.s4 = sp(); let t = 4; while (t < 60 && C.dockslow && C.dockslow.on) { __tick(0.1); t += 0.1; } window.hold = campDist(F, c) < 350 && t < 20; __tick(7);');
  check('C (Hale to the cruiser): slow until he is beside her, then on', J('[s4 < 80, hold, sp() > V0 * 0.95]').join() === 'true,true,true', JSON.stringify(J('[s4, hold, sp(), C.dockslow]'))); }

console.log('C. what ends it');
{ const { J, run } = mk(true, 1, 4000);
  run('campWingOrder(C, "all", "recall", null, "key"); __tick(3); window.a = sp(); C.input.thrust = 1; __tick(1 / 60); __tick(5); window.b = sp(); window.out = WG.some(u => !inn(u));');
  check('his hand on her: it ends at once, and stays off for that docking', J('[a < 90, out, b > V0 * 0.95, C.dockslow && C.dockslow.off]').join() === 'true,true,true,true', JSON.stringify(J('[a, out, b, C.dockslow]'))); }
{ const { J, run } = mk(true, 1, 4000);
  run('campWingOrder(C, "all", "recall", null, "key"); __tick(3); window.a = sp(); campWpSet(C, c.x + 50000, c.y + 4000); campNavClear(C, ""); campNavGo(C, campWpRow(C), false); __tick(5); window.b = sp(); window.out = WG.some(u => !inn(u));');
  check('another order to her: the same', J('[a < 90, out, b > V0 * 0.95]').join() === 'true,true,true', JSON.stringify(J('[a, out, b, C.dockslow]'))); }
{ const { J, run } = mk(true, 1, 4000);
  run('campWingOrder(C, "all", "recall", null, "key"); __tick(3); window.a = sp(); WG.forEach(u => { u.hp = 0; }); __tick(6);');
  check('they are shot down on the way: she does not stay slow', J('[a < 90, sp() > V0 * 0.95, C.dockslow]').join() === 'true,true,', JSON.stringify(J('[a, sp(), C.dockslow]'))); }
{ const { J, run } = mk(true, 1, 4000);
  run('campWingOrder(C, "all", "recall", null, "key"); __tick(3); window.a = sp(); campWingOrder(C, "all", "guard", null, "key"); __tick(6);');
  check('the order is taken back: the same', J('[a < 90, sp() > V0 * 0.95, C.dockslow]').join() === 'true,true,', JSON.stringify(J('[a, sp(), C.dockslow]'))); }
{ const { J, run } = mk(true, 1, 4000);
  run('WG.forEach(u => { u.hp = u.maxHp * 0.1; u.repair = true; }); window.lo = 1e9; __tick(5, () => { lo = Math.min(lo, sp()); });');
  check('a fighter that goes home by itself to be mended does not slow her', J('[lo > V0 * 0.97, !C.dockslow]').join() === 'true,true', JSON.stringify(J('[V0, lo, C.dockslow]'))); }

console.log('D. left alone');
{ const fly = on => { const a = mk(on, 0); a.run('__tick(20); campWingOrder(C, "all", "recall", null, "key"); __tick(12);'); return a.J('[C.L.id, +c.x.toFixed(6), +c.y.toFixed(6), +c.vx.toFixed(6), !!C.dockslow]'); }, a = fly(true), b = fly(false);
  check('1.1, her station behind the transport: she flies exactly as with it off', a[0] === 'escort' && JSON.stringify(a) === JSON.stringify(b) && a[4] === false, JSON.stringify([a, b])); }
{ const { J, run } = mk(); run('const t = C.ships.find(u => u.team !== "alien" && u.kind !== "fighter" && u !== c); window.T = t; if (t) { campNavGo(C, { id: "ship:" + t.id, kind: "ship", ref: t.id, name: "x", moving: true, x: t.x, y: t.y }, false); campWingOrder(C, "all", "recall", null, "key"); __tick(1); }');
  check('a trip that keeps with a ship he protects is left alone', J('!T || (!C.dockslow && campDockSlowFree(C))') === true, JSON.stringify(J('[!!T, C.dockslow]'))); }
console.log(failed ? `campdockslow: ${failed} of ${n} checks FAILED` : `campdockslow: all ${n} checks passed`); process.exit(failed ? 1 : 0);
