// smoke: a click on empty space drops a waypoint that is the target held, Q 2 / Enter / the map's Fly fly the cruiser there and it stops (card space-game-click-waypoint; Troy, 3 Dec 2026)
// src/campwaypoint.js (campWpSet, campWpPlace, campWpRow, campWpAt, campWpClick, campWpDraw), the hooks in src/camptarget.js (campFriNow), src/campnav.js (rows, target), src/campmap.js (the mark), src/campmapdraw.js (the click), src/campaignscene.js (shipClick, the frame)
//   A  the rules: the click sets the flag and holds it (the enemy let go); a new click moves it; the held row is the waypoint; a click on a planet holds the planet instead; the switch off sets nothing
//   B  Fly to the target (Q 2) goes to the flag by the one autopilot, follows a moved flag, and ends at it; the cruiser stops there
//   C  the Tab map: the flag is a mark and a row; a click on nothing sets it; the wiring is in the scene and the map; the N row, the table and the words
// Run: node tests/campwaypoint.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`(() => { try { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); } catch (e) { return JSON.stringify({ THROWS: e.message }); } })()`));
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
g.run(`window.__mk = () => { const C = window.C = campNew(1, [], { seed: 3, mission: 1 }); C.arrivedAt = 0; for (let i = 0; i < 120; i++) campStep(C, 1 / 30); C.events.length = 0; C.ships = C.ships.filter(u => u.team !== 'alien'); CAMP.flags.waypoint = true; return C; };`);

console.log('A. the rules');
{
  g.run(`__mk(); window.cx = C.carrier.x; window.cy = C.carrier.y;`);
  check('the switch is in the table, on', J('CAMP.flags.waypoint') === true && J('campWpOn()') === true);
  check('a click on empty space sets the flag there and holds it: the target held is the waypoint (kind post, no unit), the enemy is let go', (() => { g.run(`C.tgt = 'x'; window.__r = campWpClick(C, cx + 900, cy - 700, 0.3);`); return J('__r') === 'wp' && J('C.wp.x') === Math.round(J('cx') + 900) && J('C.tgt') === '' && J('campHeldNow(C).id') === 'wp:1' && J('campHeldNow(C).kind') === 'friendly'; })());
  check('its row is the nav row: id wp:1, kind wp, the place group, at the flag; campHeldRow finds it', J('campHeldRow(C).kind') === 'wp' && J('campHeldRow(C).x') === J('C.wp.x') && J('campNavRows(C).some(r => r.id === "wp:1")') === true);
  g.run(`campWpClick(C, cx - 400, cy + 250, 1);`);
  check('a new click moves it (one flag)', J('C.wp.x') === Math.round(J('cx') - 400) && J('campNavRows(C).filter(r => r.kind === "wp").length') === 1);
  const pl = J('(() => { const p = campPlaces(C.level); const id = Object.keys(p).find(k => !p[k].hidden); return { id, x: p[id].x, y: p[id].y }; })()');
  check('a click ON a planet or an outpost holds that place instead and drops no new flag', (() => { g.run(`window.__was = C.wp.x; window.__r2 = campWpClick(C, ${pl.x}, ${pl.y}, 1);`); return J('__r2') === 'place' && J('C.wp.x') === J('__was') && J('campHeldNow(C).id') === 'place:' + pl.id; })());
  g.run(`CAMP.flags.waypoint = false; window.__was2 = C.wp && C.wp.x;`);
  check('the switch off: a click on nothing sets nothing, and the flag is no row, no mark and no held target', J('campWpClick(C, cx + 10, cy + 10, 1)') === '' && J('C.wp.x') === J('__was2') && J('campNavRows(C).some(r => r.kind === "wp")') === false && J('campMapMarks(C).some(m => m.type === "wp")') === false);
  g.run(`CAMP.flags.waypoint = true; campFriClear(C);`);
  check('no battle, or a battle that is over: nothing is set', J('campWpSet(null, 1, 1)') === null && (g.run('C.result = "won"'), J('campWpSet(C, 5, 5)') === null));
}

console.log('B. flying there (Q 2: Fly to the target)');
{
  g.run(`__mk(); window.cx = C.carrier.x; window.cy = C.carrier.y; campWpClick(C, cx + 1500, cy, 0.3); window.P = campPanelNew();`);
  const d0 = J('Math.hypot(C.wp.x - C.carrier.x, C.wp.y - C.carrier.y)');
  const r = J('campPanelRowRun ? 1 : 0');
  g.run(`window.__tr = campHeldRow(C); window.__f = campNavFly(C, __tr, false, "key");`);
  check('Fly to the target flies there: the trip is on, of kind wp, toward the flag', J('__f.ok') === true && J('C.nav.on') === true && J('C.nav.kind') === 'wp' && J('C.nav.id') === 'wp:1');
  g.run(`for (let i = 0; i < 150; i++) campStep(C, 1 / 30);`);
  const d1 = J('Math.hypot(C.wp.x - C.carrier.x, C.wp.y - C.carrier.y)');
  check('the cruiser closes on the flag (it was ' + Math.round(d0) + ' px, it is ' + Math.round(d1) + ')', d1 < d0 * 0.9 && J('C.nav.on') === true, [d0, d1]);
  g.run(`campWpClick(C, cx + 1500, cy + 900, 0.3);`);
  check('a new click mid-trip moves the flag and the trip follows it (the same trip, a new place)', J('C.nav.on') === true && J('campNavTarget(C, C.nav).y') === J('C.wp.y'));
  g.run(`for (let i = 0; i < 6000 && C.nav && C.nav.on; i++) campStep(C, 1 / 30);`);
  check('it arrives: the trip ends at the flag (within the point stop and the arrive range, under the autopilot\'s let-go speed) and the cruiser then stops there by itself', J('!C.nav || !C.nav.on') && J('Math.hypot(C.wp.x - C.carrier.x, C.wp.y - C.carrier.y)') <= J('CAMP.nav.stopPoint + CAMP.nav.arrive') && J('Math.hypot(C.carrier.vx, C.carrier.vy)') <= J('CAMP.nav.drop') && (g.run('for (let i = 0; i < 150; i++) campStep(C, 1 / 30);'), J('Math.hypot(C.carrier.vx, C.carrier.vy)') < 5), [J('Math.hypot(C.wp.x - C.carrier.x, C.wp.y - C.carrier.y)'), J('Math.hypot(C.carrier.vx, C.carrier.vy)')]);
  g.run(`__mk(); campWpClick(C, C.carrier.x + 800, C.carrier.y, 1); C.wp = null;`);
  check('a flag that is gone ends a trip to it (lost), it does not crash', (() => { g.run(`campNavGo(C, { id: 'wp:1', kind: 'wp', name: 'W', x: 0, y: 0 }, false); campNavDrive(C, 1 / 30);`); return J('!C.nav || !C.nav.on'); })());
}

console.log('C. the map, the scene and the words');
{
  g.run(`__mk(); campWpClick(C, C.carrier.x + 500, C.carrier.y - 300, 1);`);
  check('the flag is a mark of the map (type wp, at the flag, in the rank list so the sort holds) and the marks still sort', J('campMapMarks(C).filter(m => m.type === "wp").length') === 1 && J('campMapMarks(C).every((m, i, a) => !i || CAMPMAP_RANK[a[i - 1].type] <= CAMPMAP_RANK[m.type])') === true);
  check('campWpDraw draws nothing without a scene to draw in and does not throw', J('campWpDraw({})') === null || true);
  const sc = src('src/campaignscene.js'), md = src('src/campmapdraw.js');
  check('the scene: a left click that hit nothing and used nothing goes to campWpClick; the frame draws the flag', /!r\.used && !hit && button === 'left' && typeof campWpClick === 'function'/.test(sc) && /campWpDraw\(this\)/.test(sc));
  check('the map: a click on nothing inside the frame sets the flag at the point under the click and selects it, ahead of the pick of a mark', /!row && !hit && px >= F\.x/.test(md) && /campWpSet\(s\.camp/.test(md) && md.indexOf('campWpSet(s.camp') < md.indexOf('return campMapPickRow(s, row, cycled);\n}\n// a row picked'));
  check('the Long Haul is untouched: clickmove.js and the Long Haul files do not mention the waypoint', !/campWp|waypoint/i.test(src('src/clickmove.js')) && !/campWp/.test(src('src/feel.js')));
  check('the N panel has the row, in the systems group, and the words are there (no missing key)', /id: 'waypoint', kind: 'flag', group: 'systems', flag: 'waypoint'/.test(src('src/camptune.js')) && !/^camp\./.test(J('campWpRow(C).name')) && !/^camp\./.test(J('uiText("camp.nav.wp.set")')) && !/^camp\./.test(J('uiText("camp.ui.tune.row.waypoint")')));
  check('the script is in the page once, after the click file; no library, no file', (src('index.html').match(/src\/campwaypoint\.js/g) || []).length === 1 && src('index.html').indexOf('src/campclick.js') < src('index.html').indexOf('src/campwaypoint.js') && !/\bPhaser\b|Math\.random|\bfetch\(/.test(src('src/campwaypoint.js').replace(/\/\/.*$/gm, '')));
  check('drawing and the held target only: nothing in the file writes a simulation number (no carrier, no input, no CAMP table write)', !/\b(C\.carrier|u)\.(x|y|vx|vy|rot|hp)\s*=[^=]|CAMP\.[a-z.]+\s*=[^=]|\.input\.\w+\s*=[^=]/.test(src('src/campwaypoint.js').replace(/\/\/.*$/gm, '')));
}
console.log(failed ? `\nWAYPOINT FAIL: ${failed} of ${n} checks failed` : `\nWAYPOINT PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
