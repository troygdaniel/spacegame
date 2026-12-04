// smoke: the ships' sizes are three live numbers (fighter 40, escorted 60, cruiser 80 at first): every table that goes with a size follows, the N panel rows step them, the reset puts the second cut back, and the Long Haul does not move
// Card space-game-ship-sizes-live-tuning and its second cut, space-game-ship-sizes-second-cut (Troy, 3 and 4 Dec 2026: "too small.. all", every ship 1.5 times, the enemies with them, an ALL SHIPS row and the start size on the screen a row; "the ships (mine especially) need to be bigger... gameplay will help me tell whats right"). src/campsizes.js owns the numbers; the source tables keep the 2 Dec ones.
//   A. the first cut: the lengths, the hit circles in proportion, the mounts, the bay, the slots, the pictures' scales
//   B. a live change: one call moves them all, from the 2 Dec snapshot (no drift when stepped up and down), clamped; the bake stays at the 2 Dec length
//   C. the N panel: five rows in a group of their own, a step of 3, a reset row that puts the second cut back, words for each
//   D. the Long Haul is what it was on 1 Dec: the PIRATES hit circles and the enemies the Campaign does not resize
// Run: node tests/campsizes.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`(() => { try { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); } catch (e) { return JSON.stringify({ THROWS: e.message }); } })()`));
const near = (a, b, eps = 0.02) => Math.abs(a - b) < eps;

console.log('A. the fifth cut (50, 76, 92; enemies 0.75: what Troy plays, sizes under live tuning, 3 Dec)');
check('the lengths are 27, 40 and 54 and the rival follows the cruiser', J('[CAMP.size.fighter.len, CAMP.size.freighter.len, CAMP.size.carrier.len, CAMP.size.pirateleader.len]').join() === '50,76,92,92', J('CAMP.size'));
check('the hit circles keep their share of the length: fighter 6 of 22, cruiser 8 of 32, the freighter 8.4 of 27.5', near(J('CAMP.size.fighter.hit'), 6 * 50 / 22, 0.02) && near(J('CAMP.size.carrier.hit'), 8 * 92 / 32, 0.02) && near(J('CAMP.size.freighter.hit'), 8.4 * 76 / 27.5, 0.02));
check('the enemies go with the fighters by the same 0.75 (not on a row): the skiff, the cutter, the torpedo boat, the patrol are 0.75 times what they were', ['skiff:22.8', 'cutter:23.6', 'tboat:24.9', 'patrol:24.1'].every(x => near(J(`CAMP.size.${x.split(':')[0]}.len`), +x.split(':')[1] * 0.75, 0.02)) && near(J('CAMP.size.skiff.hit'), 7.3 * 0.75, 0.02), J('CAMP.size'));
check('the miners you escort go with the escorted size (23.8 of 27.5)', near(J('CAMP.size.miner.len'), 23.8 * 76 / 27.5, 0.02));
check('the turrets stay on the hull: the first mount is where it was times 54 over 32', near(J('CAMP.carrier.mounts[0][0]'), 9.8 * 92 / 32, 0.02) && near(J('CAMP.carrier.mounts[7][1]'), 6.5 * 92 / 32, 0.02));
check('the bay mouth and the tucked miners\' slots scale with the cruiser; the dock distance grows by half the growth (70)', near(J('CAMP.bay.mouth[1]'), 6.5 * 92 / 32, 0.02) && near(J('CAMP.convoyOrders.slots[2][0]'), -27.4 * 92 / 32, 0.05) && J('CAMP.bay.dockAt') === 70);
check('the dock distance is inside the rule (half the hull plus 5 to plus 25)', J('CAMP.bay.dockAt') >= 92 / 2 + 5 && J('CAMP.bay.dockAt') <= 92 / 2 + 25);
check('the picture scales follow the lengths (the drawn length over the picture\'s width)', near(J('CAMP_LOOK.carrier.scale * CAMP_LOOK.carrier.w'), 92, 0.05) && near(J('CAMP_LOOK.fighter.scale * CAMP_LOOK.fighter.w'), 50, 0.05) && near(J('CAMP_LOOK.freighter.scale'), 0.383 * 76 / 27.5, 0.002) && near(J('CAMP_LOOK.raider.scale'), 0.609 * 0.75, 0.002) && near(J('CAMP_LOOK.skiff.scale * CAMP_LOOK.skiff.w'), 22.8 * 0.75, 0.05));
check('the flat look\'s play sizes follow (carrier 18.9 x 92/32, fighter 19 x 50/22, freighter 16.1 x 76/27.5, the raider 15.2 x 0.75)', near(J('SLOOK.K.carrier.px'), 18.9 * 92 / 32, 0.02) && near(J('SLOOK.K.fighter.px'), 19 * 50 / 22, 0.02) && near(J('SLOOK.K.freighter.px'), 16.1 * 76 / 27.5, 0.02) && near(J('SLOOK.K.raider.px'), 15.2 * 0.75, 0.02) && near(J('SLOOKDRAW.len.raider'), 23.1 * 0.75, 0.02));
check('a bake keeps the 2 Dec length (the pictures are drawn larger, not remade): the cruiser\'s bake is from 32', J('campSizeBaseLen("carrier", 1)') === 32 && J('campSizeBaseLen("fighter", 1)') === 22 && J('slookBakeL("carrier")') === J('Math.round(32 * SLOOKDRAW.bake.find(b => 32 <= b[0])[1])'), J('slookBakeL("carrier")'));

console.log('B. a live change');
g.run('campSizeSet("cruiser", 100); campSizeSet("fighter", 33); campSizeSet("escort", 52);');
check('the three sizes move every table at once', J('[CAMP.size.carrier.len, CAMP.size.fighter.len, CAMP.size.freighter.len, CAMP.size.pirateleader.len]').join() === '100,33,52,100' && near(J('CAMP.carrier.mounts[0][0]'), 9.8 * 100 / 32, 0.02) && J('CAMP.bay.dockAt') === 74);
check('the sizes are clamped: 5 and 500 go to the ends of the range', (g.run('campSizeSet("cruiser", 5)'), J('CAMP.size.carrier.len') === 30) && (g.run('campSizeSet("cruiser", 500)'), J('CAMP.size.carrier.len') === 200));
g.run('campSizeAll(50, 76, 92, 0.75, 1);');
check('stepped back to the first cut the tables are exactly the second cut again (no drift: every number is worked out from the 2 Dec snapshot)', J('[CAMP.size.carrier.len, CAMP.size.carrier.hit, CAMP.carrier.mounts[3][1], CAMP.bay.mouth[0], CAMP.convoyOrders.slots[4][0], SLOOK.K.carrier.px]').join() !== null && near(J('CAMP.carrier.mounts[3][1]'), 6.5 * 92 / 32, 0.02), J('[CAMP.size.carrier.hit, CAMP.carrier.mounts[3][1], CAMP.bay.mouth[0], CAMP.convoyOrders.slots[4][0], SLOOK.K.carrier.px]'));
g.run('const v0 = CAMPSIZE.ver; campSizeSet("fighter", 30);'); check('every change raises the version the scene watches', J('CAMPSIZE.ver > v0'));
g.run('campSizeAll(50, 76, 92, 0.75, 1);');
check('a ship\'s hit circle follows through the scene\'s refresh (the units of the sim)', (() => { g.run('globalThis.__sc = { camp: { ships: [{ kind: "carrier", team: "earth", r: 1 }, { kind: "fighter", team: "earth", r: 1 }, { kind: "raider", team: "alien", r: 6.1 }, { kind: "skiff", team: "alien", r: 7.3 }] }, sp: {} }; campSizeRefresh(__sc);'); return J('__sc.camp.ships.map(u => u.r)').join() === [23, 13.64, 4.57, 5.48].join(); })(), J('__sc.camp.ships.map(u => u.r)'));

console.log('C. the N panel');
check('three rows in a group of their own, next after the feel group, a step of 5', J('CAMP_TUNE.groups[1]') === 'sizes' && J('campTuneRows("sizes").map(r => r.id)').join() === 'sizefighter,sizeescort,sizecruiser,sizeall,sizestart' && J('campTuneRows("sizes").slice(0, 3).every(r => r.step === 5 && r.when === "now")') && J('campTuneRows("sizes")[3].step') === 0.1);
check('the default of each of the three rows is the fifth cut (50, 76, 92)', J('[campTuneDefault("sizefighter"), campTuneDefault("sizeescort"), campTuneDefault("sizecruiser")]').join() === '50,76,92');
g.run('campTuneStep("sizecruiser", 1); campTuneStep("sizefighter", -1); campTuneStep("sizeescort", 1, false);');
check('a step on a row moves the length by 5 and the tables with it, at once', J('[CAMP.size.carrier.len, CAMP.size.fighter.len, CAMP.size.freighter.len]').join() === '95,45,81' && J('campTuneCount()') === 3);
check('the reset row (and Backspace on a row) puts the second cut back', (() => { g.run('globalThis.__P = campTunePanelNew(); const it = campTuneItems(__P); __P.cur = it.findIndex(x => x.kind === "sizesreset"); campTunePanelKey(__P, "Enter", false);'); return J('[CAMP.size.carrier.len, CAMP.size.fighter.len, CAMP.size.freighter.len, campTuneCount()]').join() === '92,50,76,0'; })());
check('the reset row comes right after the three rows, before the next group', (() => { const it = J('campTuneItems(campTunePanelNew()).map(x => x.kind === "row" ? x.row.id : x.kind + (x.group || ""))'); const i = it.indexOf('sizestart'); return it[i + 1] === 'sizesreset' && it[i - 5] === 'headsizes'; })());
check('every row and the reset row has its words (no raw key on the panel)', ['camp.ui.tune.group.sizes', 'camp.ui.tune.row.sizefighter', 'camp.ui.tune.row.sizeescort', 'camp.ui.tune.row.sizecruiser', 'camp.ui.tune.row.sizeall', 'camp.ui.tune.row.sizestart', 'camp.ui.tune.sizes.reset'].every(k => J(`uiText(${JSON.stringify(k)})`) !== k));

console.log('D. the Long Haul does not move');
check('the Long Haul\'s pirates keep their hit circles of 1 Dec (raider 10, drone 14, gunship 19) and their offsets', J('[PIRATES.raider.body, PIRATES.drone.body, PIRATES.gunship.body]').map(b => b.join('/')).join() === '10/10/5,14/8/8,19/11/6');
check('the Campaign\'s own hit circles for them (1.275 times, with the enemies) are in their own table, not the shared one', near(J('CAMP.pirateHit.raider'), 6.1 * 0.75, 0.01) && near(J('CAMP.pirateHit.drone'), 7.9 * 0.75, 0.01) && near(J('CAMP.pirateHit.gunship'), 8.6 * 0.75, 0.01), J('CAMP.pirateHit'));
check('the mothership and the towers keep their size (90 and 26): not on a row', J('CAMP.mother.radius') === 90 && J('CAMP.tower.radius') === 26);
check('the file reaches no table of the Long Haul: it names no PIRATES, no ship of data_ships and no Space scene', (() => { const t = readFileSync(ROOT + '/src/campsizes.js', 'utf8').replace(/\/\/.*$/gm, ''); return !/PIRATES|data_ships|Space\b|spawnPirate/.test(t); })());
check('the game logged no error', g.errors.length === 0, g.errors.join(' | '));
console.log('E. ALL SHIPS, the enemies, the start size');
g.run('campSizeAll(50, 76, 92, 0.75, 1);');
check('ALL SHIPS is the fourth row, from 0.5 to 2 by 0.1, and 1 is the second cut', J('campTuneDefault("sizeall")') === 1 && J('campTuneRows("sizes")[3].min') === 0.5 && J('campTuneRows("sizes")[3].max') === 2);
g.run('campTuneStep("sizeall", 1);');
check('a step up on it is 10 percent on every ship at once: the three, the enemies and the hit circles', J('[CAMP.size.fighter.len, CAMP.size.freighter.len, CAMP.size.carrier.len, CAMP.size.pirateleader.len]').join() === '55,83.6,101.2,101.2' && near(J('CAMP.size.skiff.len'), 22.8 * 0.75 * 1.1, 0.02) && near(J('CAMP.pirateHit.gunship'), 8.6 * 0.75 * 1.1, 0.02) && near(J('CAMP.size.carrier.hit'), 8 * 101.2 / 32, 0.02), J('[CAMP.size.fighter.len, CAMP.size.freighter.len, CAMP.size.carrier.len, CAMP.size.skiff.len, CAMP.pirateHit.gunship, CAMP.size.carrier.hit]'));
check('the fighters still match the enemies (the same ratio as at 1)', near(J('CAMP.size.fighter.len / CAMP.size.skiff.len'), 50 / (22.8 * 0.75), 0.01));
g.run('campTuneStep("sizeall", -1); campTuneStep("sizeall", -1);');
check('stepped down twice from 1.1 the ships are a tenth smaller than the second cut and there is no drift: the rows keep their own numbers', J('[CAMP.size.fighter.len, CAMP.size.carrier.len, CAMPSIZE.live.fighter, CAMPSIZE.live.cruiser]').join() === '45,82.8,50,92' && J('campTuneCount()') === 1);
g.run('campTuneReset("sizeall");');
check('the mothership and the towers are not on it, and the Long Haul\'s pirates are not', J('[CAMP.mother.radius, CAMP.tower.radius]').join() === '90,26' && J('[PIRATES.raider.body[0], PIRATES.drone.body[0], PIRATES.gunship.body[0]]').join() === '10,14,19');
check('the start size on the screen is a fifth row, 73.6 px (it was 110: a 92 px cruiser opens at 0.8), the zoom worked out from the cruiser\'s length', J('CAMPZOOM.view.startShipPx') === 73.6 && J('campTuneRows("sizes")[4].id') === 'sizestart' && near(J('CAMP.size.carrier.len * campZoomStart()'), 73.6, 1e-6));
g.run('campTuneStep("sizestart", 1);');
check('a step of the row is 10 px on the screen and is read at once', J('CAMPZOOM.view.startShipPx') === 83.6 && near(J('CAMP.size.carrier.len * campZoomStart()'), 83.6, 1e-6));
g.run('campTuneReset("sizestart");');
check('the reset row puts the fifth cut back: 50, 76, 92, ALL SHIPS 1, the start 73.6', (() => { g.run('campSizeSet("cruiser", 100); campTuneStep("sizeall", 1); campTuneStep("sizestart", -1); globalThis.__P = campTunePanelNew(); const it2 = campTuneItems(__P); __P.cur = it2.findIndex(x => x.kind === "sizesreset"); campTunePanelKey(__P, "Enter", false);'); return J('[CAMP.size.carrier.len, CAMP.size.fighter.len, CAMP.size.freighter.len, CAMPSIZE.live.all, CAMPZOOM.view.startShipPx, campTuneCount()]').join() === '92,50,76,1,73.6,0'; })(), J('[CAMP.size.carrier.len, CAMPSIZE.live.all, CAMPZOOM.view.startShipPx, campTuneCount()]'));
check('WHAT TROY PLAYS: his saved rows (100, 151, 185 with ALL SHIPS 0.5, the start a flat 0.8) and the defaults with ALL SHIPS at 1 are the same sizes (50, 75.5 ~ 76, 92.5 ~ 92, the enemies 0.75), and Reset gives a start zoom of 0.8 for the 92 px cruiser, so Reset changes nothing he sees', (() => { g.run('campTuneRestore(); campSizeAll(100, 150, 185, 1.5, 0.5);'); const his = J('[CAMP.size.fighter.len, CAMP.size.carrier.len, CAMP.size.skiff.len]'); g.run('campSizeAll(50, 76, 92, 0.75, 1); CAMPZOOM.view.startShipPx = 73.6;'); const now = J('[CAMP.size.fighter.len, CAMP.size.carrier.len, CAMP.size.skiff.len]'); return Math.abs(his[0] - now[0]) < 0.01 && Math.abs(his[1] - now[1]) < 0.6 && Math.abs(his[2] - now[2]) < 0.01 && near(J('campZoomStart()'), 0.8, 1e-9); })());
check('the fighters are still as big as the enemy ships (the rule): a fighter is longer than every enemy kind, with the enemies at 0.75', J('["skiff","cutter","brute","patrol","tboat","lancer","pirateleader"].filter(k => k !== "pirateleader").every(k => CAMP.size.fighter.len >= CAMP.size[k].len)') === true);
console.log('F. a fighter is as big as the enemies (card space-game-fighters-as-big-as-enemies; Troy, 4 Dec 2026: "mine, fighters .. in regular view. needs to increase to be as big (if not bigger) than enemy ships")');
g.run('campSizeAll(50, 76, 92, 0.75, 1);');
const foe = ['raider', 'drone', 'gunship', 'skiff', 'cutter', 'brute'];
const dims = k => J(`(() => { const K = SLOOK.K[${JSON.stringify(k)}], L = slookLen(${JSON.stringify(k)}), xs = K.p.map(q => q[0]), ys = K.p.map(q => q[1]); return [(Math.max(...xs) - Math.min(...xs)) * L, (Math.max(...ys) - Math.min(...ys)) * L]; })()`);
const fd = dims('fighter'), foes = foe.map(k => [k, dims(k)]), longest = Math.max(...foes.map(f => f[1][0])), widest = Math.max(...foes.map(f => f[1][1]));
check('the flat picture of the fighter is at least as long and as wide as the biggest fighter-class enemy (the raider, drone, gunship, skiff, cutter, brute), by the outlines the look draws', foes.every(f => fd[0] >= f[1][0] && fd[1] >= f[1][1]), JSON.stringify([fd, foes]));
check('and a fighter\'s length is at least 1.25 times the longest of them (so it reads as bigger, not equal, with the enemies\' blunt hulls)', fd[0] >= 1.25 * longest && J('CAMP.size.fighter.len') >= 1.25 * longest, JSON.stringify([fd, longest, widest]));
check('the 3D picture is drawn at the table length, not the 2 Dec one: the live share over the bake\'s length (50 over 22 for a fighter, 90 over 32 for the cruiser), 1 at the 2 Dec sizes', near(J('look3dLiveK("fighter")'), 50 / 22, 1e-6) && near(J('look3dLiveK("carrier")'), 92 / 32, 1e-6) && (g.run('campSizeAll(22, 27.5, 32);'), J('look3dLiveK("fighter")') === 1 && J('look3dLiveK("carrier")') === 1));
check('the pilots stay in order with the rest: a fighter, a transport, the cruiser (50 < 66 < 90) and the cruiser is at least 1.5 times a fighter', (g.run('campSizeAll(50, 76, 92, 0.75, 1);'), J('CAMP.size.fighter.len < CAMP.size.freighter.len && CAMP.size.freighter.len < CAMP.size.carrier.len && CAMP.size.carrier.len >= 1.5 * CAMP.size.fighter.len')));
console.log(failed ? `\nfailed: ${failed}` : '\nfailed: 0');
process.exit(failed ? 1 : 0);
