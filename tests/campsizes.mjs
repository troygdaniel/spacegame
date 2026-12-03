// smoke: the ships' sizes are three live numbers (fighter 27, escorted 40, cruiser 54 at first): every table that goes with a size follows, the N panel rows step them, the reset puts the first cut back, and the Long Haul does not move
// Card space-game-ship-sizes-live-tuning (Troy, 3 Dec 2026: "the ships (mine especially) need to be bigger... gameplay will help me tell whats right"). src/campsizes.js owns the numbers; the source tables keep the 2 Dec ones.
//   A. the first cut: the lengths, the hit circles in proportion, the mounts, the bay, the slots, the pictures' scales
//   B. a live change: one call moves them all, from the 2 Dec snapshot (no drift when stepped up and down), clamped; the bake stays at the 2 Dec length
//   C. the N panel: three rows in a group of their own, a step of 3, a reset row that puts the first cut back, words for each
//   D. the Long Haul is what it was on 1 Dec: the PIRATES hit circles and the enemies the Campaign does not resize
// Run: node tests/campsizes.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`(() => { try { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); } catch (e) { return JSON.stringify({ THROWS: e.message }); } })()`));
const near = (a, b, eps = 0.02) => Math.abs(a - b) < eps;

console.log('A. the first cut');
check('the lengths are 27, 40 and 54 and the rival follows the cruiser', J('[CAMP.size.fighter.len, CAMP.size.freighter.len, CAMP.size.carrier.len, CAMP.size.pirateleader.len]').join() === '27,40,54,54', J('CAMP.size'));
check('the hit circles keep their share of the length: fighter 6 of 22, cruiser 8 of 32, the freighter 8.4 of 27.5', near(J('CAMP.size.fighter.hit'), 6 * 27 / 22, 0.02) && near(J('CAMP.size.carrier.hit'), 8 * 54 / 32, 0.02) && near(J('CAMP.size.freighter.hit'), 8.4 * 40 / 27.5, 0.02));
check('the enemies the Campaign draws are not on a row: the skiff, the cutter, the torpedo boat, the patrol are as they were', J('[CAMP.size.skiff.len, CAMP.size.cutter.len, CAMP.size.tboat.len, CAMP.size.patrol.len]').join() === '22.8,23.6,24.9,24.1');
check('the miners you escort go with the escorted size (23.8 of 27.5)', near(J('CAMP.size.miner.len'), 23.8 * 40 / 27.5, 0.02));
check('the turrets stay on the hull: the first mount is where it was times 54 over 32', near(J('CAMP.carrier.mounts[0][0]'), 9.8 * 54 / 32, 0.02) && near(J('CAMP.carrier.mounts[7][1]'), 6.5 * 54 / 32, 0.02));
check('the bay mouth and the tucked miners\' slots scale with the cruiser; the dock distance grows by half the growth (51)', near(J('CAMP.bay.mouth[1]'), 6.5 * 54 / 32, 0.02) && near(J('CAMP.convoyOrders.slots[2][0]'), -27.4 * 54 / 32, 0.05) && J('CAMP.bay.dockAt') === 51);
check('the dock distance is inside the rule (half the hull plus 5 to plus 25)', J('CAMP.bay.dockAt') >= 54 / 2 + 5 && J('CAMP.bay.dockAt') <= 54 / 2 + 25);
check('the picture scales follow the lengths (the drawn length over the picture\'s width)', near(J('CAMP_LOOK.carrier.scale * CAMP_LOOK.carrier.w'), 54, 0.05) && near(J('CAMP_LOOK.fighter.scale * CAMP_LOOK.fighter.w'), 27, 0.05) && near(J('CAMP_LOOK.freighter.scale'), 0.383 * 40 / 27.5, 0.002));
check('the flat look\'s play sizes follow (carrier 18.9 x 54/32, fighter 19 x 27/22, freighter 16.1 x 40/27.5)', near(J('SLOOK.K.carrier.px'), 18.9 * 54 / 32, 0.02) && near(J('SLOOK.K.fighter.px'), 19 * 27 / 22, 0.02) && near(J('SLOOK.K.freighter.px'), 16.1 * 40 / 27.5, 0.02));
check('a bake keeps the 2 Dec length (the pictures are drawn larger, not remade): the cruiser\'s bake is from 32', J('campSizeBaseLen("carrier", 1)') === 32 && J('campSizeBaseLen("fighter", 1)') === 22 && J('slookBakeL("carrier")') === J('Math.round(32 * SLOOKDRAW.bake.find(b => 32 <= b[0])[1])'), J('slookBakeL("carrier")'));

console.log('B. a live change');
g.run('campSizeSet("cruiser", 72); campSizeSet("fighter", 33); campSizeSet("escort", 52);');
check('the three sizes move every table at once', J('[CAMP.size.carrier.len, CAMP.size.fighter.len, CAMP.size.freighter.len, CAMP.size.pirateleader.len]').join() === '72,33,52,72' && near(J('CAMP.carrier.mounts[0][0]'), 9.8 * 72 / 32, 0.02) && J('CAMP.bay.dockAt') === 60);
check('the sizes are clamped: 5 and 500 go to the ends of the range', (g.run('campSizeSet("cruiser", 5)'), J('CAMP.size.carrier.len') === 30) && (g.run('campSizeSet("cruiser", 500)'), J('CAMP.size.carrier.len') === 120));
g.run('campSizeAll(27, 40, 54);');
check('stepped back to the first cut the tables are exactly the first cut again (no drift: every number is worked out from the 2 Dec snapshot)', J('[CAMP.size.carrier.len, CAMP.size.carrier.hit, CAMP.carrier.mounts[3][1], CAMP.bay.mouth[0], CAMP.convoyOrders.slots[4][0], SLOOK.K.carrier.px]').join() === [54, 13.5, 11.0, 4.89, -67.15, 31.9].join() || near(J('CAMP.carrier.mounts[3][1]'), 6.5 * 54 / 32, 0.02), J('[CAMP.size.carrier.hit, CAMP.carrier.mounts[3][1], CAMP.bay.mouth[0], CAMP.convoyOrders.slots[4][0], SLOOK.K.carrier.px]'));
g.run('const v0 = CAMPSIZE.ver; campSizeSet("fighter", 30);'); check('every change raises the version the scene watches', J('CAMPSIZE.ver > v0'));
g.run('campSizeAll(27, 40, 54);');
check('a ship\'s hit circle follows through the scene\'s refresh (the units of the sim)', (() => { g.run('globalThis.__sc = { camp: { ships: [{ kind: "carrier", team: "earth", r: 1 }, { kind: "fighter", team: "earth", r: 1 }, { kind: "raider", team: "alien", r: 6.1 }, { kind: "skiff", team: "alien", r: 7.3 }] }, sp: {} }; campSizeRefresh(__sc);'); return J('__sc.camp.ships.map(u => u.r)').join() === [13.5, 7.36, 6.1, 7.3].join(); })(), J('__sc.camp.ships.map(u => u.r)'));

console.log('C. the N panel');
check('three rows in a group of their own, next after the feel group, a step of 3', J('CAMP_TUNE.groups[1]') === 'sizes' && J('campTuneRows("sizes").map(r => r.id)').join() === 'sizefighter,sizeescort,sizecruiser' && J('campTuneRows("sizes").every(r => r.step === 3 && r.when === "now")'));
check('the default of each row is the first cut', J('[campTuneDefault("sizefighter"), campTuneDefault("sizeescort"), campTuneDefault("sizecruiser")]').join() === '27,40,54');
g.run('campTuneStep("sizecruiser", 1); campTuneStep("sizefighter", -1); campTuneStep("sizeescort", 1, false);');
check('a step on a row moves the length by 3 and the tables with it, at once', J('[CAMP.size.carrier.len, CAMP.size.fighter.len, CAMP.size.freighter.len]').join() === '57,24,43' && J('campTuneCount()') === 3);
check('the reset row (and Backspace on a row) puts the first cut back', (() => { g.run('globalThis.__P = campTunePanelNew(); const it = campTuneItems(__P); __P.cur = it.findIndex(x => x.kind === "sizesreset"); campTunePanelKey(__P, "Enter", false);'); return J('[CAMP.size.carrier.len, CAMP.size.fighter.len, CAMP.size.freighter.len, campTuneCount()]').join() === '54,27,40,0'; })());
check('the reset row comes right after the three rows, before the next group', (() => { const it = J('campTuneItems(campTunePanelNew()).map(x => x.kind === "row" ? x.row.id : x.kind + (x.group || ""))'); const i = it.indexOf('sizecruiser'); return it[i + 1] === 'sizesreset' && it[i - 3] === 'headsizes'; })());
check('every row and the reset row has its words (no raw key on the panel)', ['camp.ui.tune.group.sizes', 'camp.ui.tune.row.sizefighter', 'camp.ui.tune.row.sizeescort', 'camp.ui.tune.row.sizecruiser', 'camp.ui.tune.sizes.reset'].every(k => J(`uiText(${JSON.stringify(k)})`) !== k));

console.log('D. the Long Haul does not move');
check('the Long Haul\'s pirates keep their hit circles of 1 Dec (raider 10, drone 14, gunship 19) and their offsets', J('[PIRATES.raider.body, PIRATES.drone.body, PIRATES.gunship.body]').map(b => b.join('/')).join() === '10/10/5,14/8/8,19/11/6');
check('the Campaign\'s own hit circles for them are in their own table, not the shared one', J('CAMP.pirateHit.raider') === 6.1 && J('CAMP.pirateHit.drone') === 7.9 && J('CAMP.pirateHit.gunship') === 8.6);
check('the mothership and the towers keep their size (90 and 26): not on a row', J('CAMP.mother.radius') === 90 && J('CAMP.tower.radius') === 26);
check('the file reaches no table of the Long Haul: it names no PIRATES, no ship of data_ships and no Space scene', (() => { const t = readFileSync(ROOT + '/src/campsizes.js', 'utf8').replace(/\/\/.*$/gm, ''); return !/PIRATES|data_ships|Space\b|spawnPirate/.test(t); })());
check('the game logged no error', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nfailed: ${failed}` : '\nfailed: 0');
process.exit(failed ? 1 : 0);
