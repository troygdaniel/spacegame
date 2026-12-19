// smoke: "3 With me" (Troy, 18 Dec 2026; src/campfleetq.js campFleetQWithMe3, switch CAMP.flags.withme3): where With me is the W key the Q list has it again as row 3, "With me (or W)", 0 Dock last; the row and the W key give the same order; ?withme3=0 and the flag off are the rows as they were
// Run: node tests/withme3.mjs   (exit code 1 on a failed check; about 5 s)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1', tune = '', mission = 0) {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; CAMP.flags.m1deploy = false; ${tune}
    campFleetQInstall(false); campWeInstall(false);
    const C = window.C = campNew(1, [], { seed: 3, mission: ${mission} }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); }; __tick(360);
    window.F = C.cockpit ? C.by[C.cockpit.id] : null; window.W2 = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u !== F && u.hp > 0);
    window.ord = u => { const o = u.order || {}; return [o.type || '', o.target || (o.at && (o.at.id || o.at.kind)) || ''].join(':'); };
    window.snap = () => JSON.stringify([C.fq.mode, W2.map(ord), !!(C.nav && C.nav.on), C.nav ? C.nav.ref || '' : '', C.orders.guard | 0]); }`);
  return { g, J };
}
const VIEW = `(() => { const P = campPanelNew(); campPanelGo(P, C, 'cruiser'); const V = campPanelView(P, C); return V.rows.map(r => r.num + ' ' + r.label + (r.zero ? ' z' : '')); })()`;
console.log('A. the rows');
{ const m = mk();
  check('1 the switch is on in the table and on this page', m.J('[CAMP.flags.withme3, campFleetQWithMe3()]').join() === 'true,true');
  check('2 the list reads 1 Fly to the goal, 2 Defend the cruiser, 3 With me (or W), 0 Dock (Dock last, on 0)', m.J(VIEW).join('|') === '1 Fly to the goal|2 Defend the cruiser|3 With me (or W)|0 Dock z', JSON.stringify(m.J(VIEW)));
  check('3 the crew tabs\' expanded Q shows the same four rows with their digits', m.J(`(() => { const P = campPanelNew(); campPanelGo(P, C, 'cruiser'); return campCrewTabsOrders(campPageHudListModel(P, C, 1000)).map(r => r.num + ' ' + r.label); })()`).join('|') === '1 Fly to the goal|2 Defend the cruiser|3 With me (or W)|0 Dock', JSON.stringify(m.J(`(() => { const P = campPanelNew(); campPanelGo(P, C, 'cruiser'); return campCrewTabsOrders(campPageHudListModel(P, C, 1000)).map(r => r.num + ' ' + r.label); })()`)));
  check('4 the words that name a key: Dock is still 0, the goal still 1', m.J('[campKeyVar("digitgoal"), campKeyVar("digitdock")]').join() === '1,0');
}
console.log('B. 3 and W give the same order');
{ const key = mk().J(`(() => { F.x += 1500; const P = campPanelNew(); campPanelGo(P, C, 'cruiser'); const k = campPanelKey(P, C, 'Digit3', 100000); __tick(120); return { row: k.row || '', ok: !!k.used && C.fq.mode === 'with', snap: snap() }; })()`);
  const bare = mk().J(`(() => { F.x += 1500; const P = campPanelNew(); const k = campPanelKey(P, C, 'Digit3', 100000); return { used: k.used, row: k.row || '' }; })()`);
  const w = mk().J(`(() => { F.x += 1500; const r = campWeKey(C, 'KeyW', null, 1); __tick(120); return { ok: !!(r && r.used), snap: snap() }; })()`);
  check('1 with the list open 3 is the With me row, and the order is given', key.row === 'fq2' && key.ok, JSON.stringify(key));
  check('2 it is the order W gives, exactly: the fleet\'s With me, each pilot\'s order, the cruiser\'s trip to Hale, the count of guards', key.snap === w.snap && /^\["with"/.test(key.snap) && w.ok, key.snap + ' / ' + w.snap);
  check('3 a bare 3 (no list open) is the row too, as a bare 1 and 0 are', bare.row === 'fq2', JSON.stringify(bare));
  const one = mk().J(`(() => { campSelHold(C, W2[0].squad); const a = campPanelRun(C, campPanelList(C, 'cruiser').find(x => x.we === 'form'), 'key'); const s1 = [C.fq.mode, W2.map(ord).join()].join('|'); return [a.ok, s1]; })()`);
  const oneW = mk().J(`(() => { campSelHold(C, W2[0].squad); const a = campWeForm(C, 'key'); return [a.ok, [C.fq.mode, W2.map(ord).join()].join('|')]; })()`);
  check('4 with one pilot picked the row does what W does then too (that pilot forms on Hale; the fleet\'s order is not changed)', one.join() === oneW.join() && one[0] === true, JSON.stringify([one, oneW]));
}
console.log('C. the switch off');
{ const a = mk('?preview=1&withme3=0'), b = mk('?preview=1', 'CAMP.flags.withme3 = false;'), c = mk('?preview=1&wemouse=0');
  check('1 ?withme3=0: the rows as they were (1 Fly to the goal, 2 Defend the cruiser, 0 Dock), and 3 is nothing', a.J(VIEW).join('|') === '1 Fly to the goal|2 Defend the cruiser|0 Dock z' && a.J(`(() => { const P = campPanelNew(); campPanelGo(P, C, 'cruiser'); return campPanelKey(P, C, 'Digit3', 100000).row || ''; })()`) === '', JSON.stringify(a.J(VIEW)));
  check('2 the flag off: the same', b.J(VIEW).join('|') === '1 Fly to the goal|2 Defend the cruiser|0 Dock z');
  check('3 where W is not the wing\'s key (?wemouse=0) the list is the old four rows, With me second, with no "(or W)"', c.J(VIEW).join('|') === '1 Fly to the goal|2 With me|3 Defend the cruiser|0 Dock z', JSON.stringify(c.J(VIEW)));
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
