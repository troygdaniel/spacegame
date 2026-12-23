// smoke: the number keys (Troy, 19 Dec 2026; src/campnumkeys.js, switch CAMP.flags.numkeys): 8 9 0 pick Hale, Pim and Noor (Troy, 22 Dec 2026; the cruiser has no key, a click picks her) and 0 never docks; 1 2 3 order the picked ship, or with nobody picked every fighter but Hale's and not the cruiser; 8 then an order flies Hale until a flight key; the rows of the key pages; off, the digits as before
// Run: node tests/numkeys.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1', install = true) {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1;
    campFleetQInstall(false); campWeInstall(false); ${install ? 'campNumKeysInstall(false);' : ''}
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) { campStep(C, 1 / 60); C.events.length = 0; } };
    __tick(360); window.F = campCockpitFlown(C); window.c = C.carrier;
    window.P = sq => C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.squad === sq && u.hp > 0 && !u.docked);
    window.O = u => { const o = u && u.order; return !o ? '' : o.type + ':' + (o.at ? o.at.kind + (o.at.id ? '=' + o.at.id : '') : o.target || ''); };
    window.K = d => campNumKey(C, 'Digit' + d, false); window.CR = () => campNumPick(C, 'cruiser'); }`); // (CR: the cruiser has no key since 22 Dec 2026; a click picks her, which is this same pick)
  return { g, J };
}
console.log('A. the picks');
{ const { J } = mk();
  check('1 on here; the three pilots are out and Hale is the one flown', J(`[campNumKeysOn(C), !!F, F.squad, !!P('yellow'), !!P('green')]`).join() === 'true,true,red,true,true');
  check('2 9 picks Pim, 0 Noor, 8 Hale (Troy, 22 Dec 2026): each is the one selection; 7 does nothing now, and a click\'s pick of the cruiser is the same selection', J(`[9, 0, 8].map(d => { const r = K(d); return [r.used, r.ok, r.pick, campNumWho(C)].join(); }).concat([(r => r.used + ',' + r.ok + ',' + campNumWho(C))(K(7)), (CR(), campNumWho(C))])`).join('|') === 'true,true,pim,pim|true,true,noor,noor|true,true,hale,hale|true,false,hale|cruiser');
  check('3 they are the mouse\'s own selections: the crew tabs show Pim picked, the cruiser selected', J(`(() => { K(9); const a = campCrewTabsModel(C).picked; CR(); const b = campCrewTabsModel(C).tiles.find(t => t.id === 'cruiser').sel; K(8); return [a, b, C.clickord.sel, campRClickSel(C).who]; })()`).join() === 'pim,true,hale,hale');
  check('4 the same key again lets go: the orders go to the wing', J(`(() => { K(9); K(9); const a = campNumWho(C); K(0); K(0); return [a, campNumWho(C), C.clickord.sel]; })()`).join() === ',,');
  check('5 0 does not dock him: no way home is started and he keeps the stick', J(`(() => { K(0); __tick(30); return [C.fq.home, C.fq.docked, !!campCockpitFlown(C), C.dock0 && C.dock0.st || '']; })()`).join() === ',false,true,');
  check('6 aboard, 0 is key 0\'s own (it launches him): the number keys leave it', J(`(() => { C.fq.docked = true; const r = K(0); C.fq.docked = false; return r.used; })()`) === false);
  check('7 4, 5 and 6 do nothing; a list open, or a modifier, leaves every digit alone', J(`[K(4).used, K(4).ok, campNumKey(C, 'Digit1', true).used, campNumKey(C, 'Digit8', true).used, campNumKey(C, 'KeyW', false).used]`).join() === 'true,false,false,false,false');
}
console.log('B. the orders');
{ const { J } = mk();
  const a = J(`(() => { const nav0 = JSON.stringify(C.nav), r = K(2); return [r.ok, r.who, r.ids.length, O(P('yellow')), O(P('green')), C.clickord.hale, JSON.stringify(C.nav) === nav0, C.events.filter(e => e.type === 'numord').length]; })()`);
  check('1 nobody picked, 2: Pim and Noor guard the cruiser; Hale and the cruiser get no order', a.join() === 'true,,2,guard:carrier,guard:carrier,,true,1', a.join());
  const b = J(`(() => { const r = K(3); return [r.ok, O(P('yellow')), O(P('green')), F.id]; })()`);
  check('2 nobody picked, 3: they fly to Hale and guard him', b[0] && b[1] === 'guard:friend=' + b[3] && b[2] === b[1], b.join());
  const cc = J(`(() => { const g = campNumGoal(C), r = K(1), o = P('yellow').order; return [r.ok, !!g, o.type, g && g.unit ? g.unit.id : '', o.at ? o.at.id || o.at.kind : o.target || '', O(P('green')) === O(P('yellow'))]; })()`);
  check('3 nobody picked, 1: they go to the goal (guard the ship it is, attack a hostile one, or go to the place)', cc[0] && cc[1] && ['guard', 'attack', 'hold'].indexOf(cc[2]) >= 0 && cc[5], cc.join());
  const d = J(`(() => { K(2); K(9); const r = K(3); return [r.ok, r.who, r.ids.length, O(P('yellow')), O(P('green')), campNumWho(C)]; })()`);
  check('4 9 then 3: Pim alone flies to Hale, Noor keeps her order, and Pim stays picked', d[0] && d[1] === 'pim' && d[2] === 1 && /^guard:friend=/.test(d[3]) && d[4] === 'guard:carrier' && d[5] === 'pim', d.join());
  const e = J(`(() => { CAMPNUMKEYS.haleAuto = true; F.x = c.x + 1800; F.y = c.y + 200; K(8); const r = K(2), H = C.clickord.hale, d0 = campDist(F, c); __tick(240); const d1 = campDist(F, c), on = !!C.clickord.hale; C.cockpit.input.turn = 1; __tick(3); return [r.ok, H && H.kind, H && H.target === c.id, d1 < d0 - 300, on, !!C.clickord.hale, K(3).ok]; })()`);
  check('5 8 then 2: Hale flies to the cruiser to guard her with nobody at the stick, a flight key takes it back; 8 then 3 is himself, refused', e.join() === 'true,guard,true,true,true,false,false', e.join());
  const e2 = J(`(() => { CAMPNUMKEYS.haleAuto = false; C.cockpit.input.turn = 0; if (campNumWho(C) !== 'hale') K(8); const py = O(P('yellow')), pg = O(P('green')), r = K(2), m = campCrewTabsModel(C); return [campNumWho(C), r.ok, !!C.clickord.hale, O(P('yellow')) === py && O(P('green')) === pg, m.goto.name === m.tiles.find(t => t.self).name, m.goto.one, m.tiles.filter(t => t.wing).length]; })()`);
  check('5b Troy 20 Dec: 8 selects Hale alone (his key since 22 Dec): the line says him, no pilot is marked as the wing; 8 then 2 is refused (no autopilot, the wing keeps its orders)', e2.join() === 'hale,false,false,true,true,true,0', e2.join());
  const f = J(`(() => { C.nav = null; CR(); const a = K(1), n1 = !!(C.nav && C.nav.on), py = O(P('yellow')); const b = K(2), n2 = C.nav; F.x = c.x + 2600; const d = K(3), n3 = C.nav && C.nav.ref; return [a.ok, n1, b.ok, n2, d.ok, n3 === F.id, O(P('yellow')) === py]; })()`);
  check('6 the cruiser clicked, then 1: the cruiser\'s autopilot to the goal; 2: she holds; 3: she comes to Hale; the pilots keep their orders', f[0] === f[1] && f[2] === true && f[3] === null && f[4] === true && f[5] === true && f[6] === true, f.join());
  const h = J(`(() => { if (campNumWho(C) === 'cruiser') CR(); campFleetQDo(C, 'with'); __tick(40); K(9); K(2); __tick(80); return [C.fq.mode, O(P('yellow'))]; })()`);
  check('7 an order of the keys outlasts the fleet orders\' "with me" upkeep', h.join() === 'go,guard:carrier', h.join());
}
console.log('C. the key pages, and off');
{ const { J } = mk();
  const rows = J(`CONTROLS.find(g => g.id === 'campaign').rows.filter(r => r.tk && /nk/.test(r.tk)).map(r => r.k.join('') + '|' + r.t + '|' + uiText(r.tk))`);
  check('1 the H page and Settings have a row for the picks (in key 0\'s place) and one for the orders, each under 44 letters', rows.length === 2 && rows.every(r => r.split('|')[1].length <= 43 && r.split('|')[2].length > 3) && J(`CONTROLS.find(g => g.id === 'campaign').rows.some(r => /docks/.test(r.t))`) === false, rows.join(' / '));
  check('2 the keys page has their two rows with the table\'s caps', J(`scrKeysModel().groups.find(g => g.id === 'fleet').rows.slice(0, 2).map(r => r.chips[0].k + ':' + r.t)`).join('|') === '1 2 3:Goal, cruiser, to me|8 9 0:Hale, Pim, Noor');
  check('3 a hint that names a row of the Q list says the list\'s key first', J(`[campKeyVar('digitgoal'), campKeyVar('digitdock')]`).join() === 'Q 1,Q 0');
}
{ const off = mk('?preview=1&numkeys=0'), bare = mk('?preview=1', false);
  check('4 ?numkeys=0: no key is ours and nothing is installed', off.J(`[campNumKeysOn(C), K(8).used, K(1).used, CAMP_NUMKEYS.on, campKeyVar('digitgoal')]`).join() === 'false,false,false,false,1');
  check('5 the table as it stands has no number rows (a page without the fleet orders is as it was)', bare.J(`[CONTROLS.find(g => g.id === 'campaign').rows.some(r => r.tk && /nk/.test(r.tk)), !!CAMP_KEYS.numord]`).join() === 'false,false');
}
{ const { J } = mk();
  check('6 the hint chip that said 0 docks says Q 0 now', J(`[typeof HINTCHIP === 'object' ? HINTCHIP.list.heal.map(h => h[0]).join('+') : '+Q 0', M1DEPLOY_HINTS.heal.map(h => h[0]).join('+')]`).join() === '+Q 0,+Q 0');
}
{ // night fix 9 (19 Dec 2026): the orders line at the top left read "0 Dock", and a bare 0 picks the cruiser and never docks
  const { J } = mk();
  const r = J(`(() => { const el = () => ({ style: {} }), R = { qamb: { el: el(), cap: el(), chips: [0, 1, 2, 3, 4].map(() => ({ el: el(), cap: el(), label: el() })) } }, AM = { key: 'Q', rows: [{ id: 'fq1', num: '1', ok: true, label: 'Fly to the goal' }, { id: 'fq3', num: '2', ok: true, label: 'Defend the cruiser' }, { id: 'fq2', num: '3', ok: true, label: 'With me (or W)' }, { id: 'fq0', num: '0', zero: true, ok: true, label: 'Dock' }] };
    const line = nk => { campPageHudQambPaint(R, AM, false, true, nk); return R.qamb.chips.filter(o => o.el.style.display !== 'none').map(o => o.cap.textContent + '=' + o.label.textContent).join(' | '); };
    return [line(campNumKeysOn(C)), line(false), campNumKeysOn(C), campPageHudQambCap({ zero: true, num: '0' }, 'Q', true), campPageHudQambCap({ num: '2' }, 'Q', true)]; })()`);
  check('21 the orders line at the top left: with the number keys on the dock is "Q 0" (a bare 0 picks the cruiser); 1, 2 and 3 keep their digit; without those keys it is "0" as before', r[2] === true && /^1=.*\| 2=.*\| 3=.*\| Q 0=/.test(r[0]) && /\| 0=[^|]*$/.test(r[1]) && !/Q 0/.test(r[1]) && r[3] === 'Q 0' && r[4] === '2', r.join(' ; '));
  const src = readFileSync(ROOT + '/src/camppagehud.js', 'utf8');
  check('22 the page hands the line whether the number keys are on in this battle', /campPageHudQambPaint\([^\n]*campNumKeysOn\(C\)\)/.test(src));
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
