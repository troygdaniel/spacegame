// smoke: Q expands the crew tabs in place, it does not hide them (Troy, 18 Dec 2026: "i want q to not hide the left side.. but expand/collapse"; src/campcrewtabs.js campCrewTabsStay, campCrewTabsQOpen, campCrewTabsOrders): the tabs stay drawn while the Q list is open, grown, with the fleet orders and their digits under them; ?qexpand=0: Q hides them as before (plain Node, no Chrome)
// Run: node tests/qexpand.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`{ JSON.stringify((() => { ${e} })()) ?? 'null' }`));
g.run(`{ window.__at = (q, f) => { const keep = location; location = { search: q }; try { return f(); } finally { location = keep; } }; }`);
console.log('A. the rule');
check('1 the switch is on in the table; ?qexpand=0 turns it off', J(`return [CAMP.flags.qexpand, __at('', campCrewTabsQOn), __at('?qexpand=0', campCrewTabsQOn), __at('?x=1&qexpand=off', campCrewTabsQOn)];`).join() === 'true,true,false,false');
check('2 no list open: the tabs are drawn, not expanded by Q', J(`return [campCrewTabsStay('', false), campCrewTabsQOpen('', false)];`).join() === 'true,false');
check('3 the Q list open: the tabs STAY drawn and are expanded', J(`return [campCrewTabsStay('cruiser', false), campCrewTabsQOpen('cruiser', false)];`).join() === 'true,true');
check('4 Q closed again (Q, Esc, an order given, the fade): drawn, folded', J(`const C = campNew(1, [], { seed: 3 }), P = campPanelNew(); campPanelGo(P, C, 'cruiser'); const a = campCrewTabsQOpen(campPanelOpen(P), !!P.pick); campPanelKey(P, C, 'Escape', 1000); const b = [campCrewTabsStay(campPanelOpen(P), !!P.pick), campCrewTabsQOpen(campPanelOpen(P), !!P.pick)]; return [a].concat(b);`).join() === 'true,true,false');
check('5 another list (the W pick, the E pick), or a target sub-list of Q: hidden as before', J(`return [campCrewTabsStay('fleet', false), campCrewTabsStay('friends', false), campCrewTabsStay('cruiser', true), campCrewTabsQOpen('cruiser', true)];`).join() === 'false,false,false,false');
check('6 the switch off (?qexpand=0): Q hides the tabs, as before', J(`return __at('?qexpand=0', () => [campCrewTabsStay('cruiser', false), campCrewTabsQOpen('cruiser', false), campCrewTabsStay('', false)]);`).join() === 'false,false,true');
console.log('B. the orders under the tiles');
{ const r = J(`const d = campPanelDef('cruiser'), old = d.rows; d.rows = campFleetQRows(); try { const C = campNew(1, [], { seed: 3 }), P = campPanelNew(); campPanelGo(P, C, 'cruiser'); const rows = campCrewTabsOrders(campPageHudListModel(P, C, 1000));
    const k = campPanelKey(P, C, 'Digit0', 1200); return { rows: rows.map(r => r.num + ' ' + r.label + (r.zero ? ' z' : '')), n: rows.length, key: k.row || '', most: CAMPCREWTABS.orders }; } finally { d.rows = old; }`);
  check('7 the fleet orders, each with its digit, in the list\'s order: 1 Fly to the goal, 2 With me, 3 Defend the cruiser, 0 Dock (marked for its gap); there is room for every row', r.rows.join('|') === '1 Fly to the goal|2 With me|3 Defend the cruiser|0 Dock z' && r.most >= 6, JSON.stringify(r));
  check('8 the digits work while it is expanded: 0 gives the Dock row (the list\'s own key code: nothing of it is changed)', r.key === 'fq4', JSON.stringify(r)); }
check('9 not the Q list (no list, the W pick, a sub-list): no rows', J(`return [campCrewTabsOrders(null).length, campCrewTabsOrders({ id: 'fleet', rows: [{ id: 'a' }] }).length, campCrewTabsOrders({ id: 'cruiser', pick: true, rows: [{ id: 'a' }] }).length];`).join() === '0,0,0');
console.log('C. the view');
{ const d = src('src/campcrewtabsdraw.js'), c = src('src/campcrewtabs.css');
  check('10 the view asks the rule (it no longer hides for every open list), grows the tiles while Q has them expanded, and paints the orders under them', /campCrewTabsStay\(typeof campPanelOpen === 'function' \? campPanelOpen\(s\.pn\) : '', !!\(s\.pn && s\.pn\.pick\)\)/.test(d) && !/&& !\(typeof campPanelOpen === 'function' && campPanelOpen\(s\.pn\)\);/.test(d) && /grown = qopen \|\| campCrewTabsGrown\(/.test(d) && /campCrewTabsOrdersPaint\(V\.view, qopen && /.test(d));
  check('11 a click on a tile is still taken while it is expanded (the press asks only where the tabs are), and the block has its style with the gap over 0 Dock', /const q = campCrewTabsPointer\(s\), id = q \? campCrewTabsHit\(s\.crewTabsGeo, q\.x, q\.y\) : ''; if \(!id\) return;/.test(d) && /\.crt-orders \{/.test(c) && /\.crt-or\.zero \{ margin-top:/.test(c));
  check('12 where W and E order the wing the page opens no second Q panel beside it (the strip at the top is the Q orders\' own)', /campPageHudQrowPaint\(R, R\.we \? null : QR, fa, flown\);/.test(src('src/camppagehud.js'))); }
console.log(failed ? `\nQEXPAND FAIL: ${failed} of ${n} checks failed` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
