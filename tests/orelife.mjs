// smoke: ore is the cruiser's lifeblood (Troy, 17 Dec 2026): the shield mends free and slow always and fast on ore, the last 100 ore are the shield's reserve, missiles rebuild by themselves from the ore over it, a fighter's turn-round is fast for ore and slow for free, a level starts with 300 (plain Node, no Chrome)
// Troy, 17 Dec 2026: "think we need some ore in the cruiser to start.. i want that to be a part of the shield generating.. and missiles rebuild automatically. ships when they recharge (fighters) take ore." Running out stings, it never stops him.
// The rules: src/campaign.js (CAMP.ore.start, .reserve, .shieldFast, .shieldPer; campShieldMend, campOreSpare, campOreWarn), src/campmissilebuild.js (CAMP.missile.auto), src/camprepair.js (CAMP.repair.time, .ore, .slow; campRepairPay), src/campdock0.js (Hale's stop in the hangar).
//   A. the table: every number of the decision, and the start ore (a new campaign, a level started by itself, a level that sets its own)
//   B. the shield: free at 3 a second with no ore; 12 a second with ore, one ore for 3 points; the wait after a hit is kept; the last scrap of ore never mends slower than free and never goes under zero
//   C. the reserve: at 100 ore no missile is built (a rack at zero included) and no fighter is turned round fast, and the shield still draws on it
//   D. missiles: they rebuild by themselves while the rack is not full, one at a time, 20 ore and 10 s each; they stop at the reserve and start again when ore comes in; R still queues; auto off is the rule of before
//   E. a fighter: 15 ore over the reserve buys 4 s; without it 16 s, free, never refused; the pod's wait is its own
//   G. a goal of ore (1.2: mine 450) counts the ore that came aboard in the mission, not the 300 she starts with
//   H. a sale at a market keeps the reserve aboard (only the ore over 100 is sold) and says so; his own orders may still spend it
//   F. the computer says so: once at the reserve, once when empty; a store that starts under a line says nothing; the words are in the pack; the HUD's numbers carry the reserve
// Run: node tests/orelife.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const near = (a, b, tol) => Math.abs(a - b) <= (tol == null ? 0.05 : tol);
g.run(`
  window.__m = (ore, missiles) => { window.C = campNew('home', [], { seed: 1, god: true }); C.waves.forEach(w => { w.started = true; }); C.convoys.forEach(c => { c.started = true; }); C.ore = ore == null ? 0 : ore; if (missiles != null) C.missiles = missiles; return C; };
  window.__run = sec => { for (let i = 0; i < Math.round(sec * 30) && !C.result; i++) campStep(C, 1 / 30); };
  window.__says = key => C.events.filter(e => e.type === 'say' && e.key === key).length;
`);

// ---- A. the table ----
{
  const O = J('CAMP.ore'), M = J('CAMP.missile'), R = J('CAMP.repair');
  check('the store starts at 600 (doubled, Troy, 19 Dec 2026; it was 300, and 30 before), the reserve is 100, the shield mends 4 times as fast on ore at 3 points an ore', O.start === 600 && O.reserve === 100 && O.shieldFast === 4 && O.shieldPer === 3, JSON.stringify([O.start, O.reserve, O.shieldFast, O.shieldPer]));
  check('the free rate is today\'s: 3 a second after 3 s unhit (so fast is 12)', J('CAMP.power.shields.regen[2]') === 3 && J('CAMP.power.shields.regenDelay') === 3000);
  check('missiles rebuild by themselves, 20 ore and 10 s each, in a rack of 6', M.auto === true && M.cost === 20 && M.reload === 10000 && M.magazine === 6);
  check('a fighter\'s turn-round: 4 s for 15 ore, or 4 times as long (16 s) for nothing; the pod keeps its 20 s', R.time === 4 && R.ore === 15 && R.slow === 4 && R.pod === 20, JSON.stringify([R.time, R.ore, R.slow, R.pod]));
  check('a new campaign has 600 ore aboard, and level 1 started by itself has 600 too (it was an empty store)', J('campProgressNew().ore') === 600 && J('campNew(1, [], { seed: 1, mission: 0 }).ore') === 600 && J('CAMP.levels[1].startOre') === null);
  check('every level without its own number starts with 600', J('Object.keys(CAMP.levels).filter(k => CAMP.levels[k].startOre == null).every(k => campNew(isNaN(+k) ? k : +k, [], { seed: 1 }).ore === 600)'));
  check('a level that sets its own start keeps it (the Flight Lab: 0), and the ore carried in from the last mission is what it is; the carry of the scene (campCarriedOre) never starts MISSION 1.1 under the start ore (a save of before the raise holds 300), keeps more, leaves the later missions and levels alone, and CAMP.ore.startFloor false is the ore of the save as it is', J('[campCarriedOre({ ore: 300 }, 1, 0), campCarriedOre({ ore: 40 }, 1, 0), campCarriedOre({ ore: 900 }, 1, 0), campCarriedOre({ ore: 40 }, 1, 1), campCarriedOre({ ore: 40 }, 2, 0), campCarriedOre({ ore: 9999 }, 1, 0)]').join() === '600,600,900,40,40,9999' && (() => { g.run('CAMP.ore.startFloor = false;'); const v = J('campCarriedOre({ ore: 300 }, 1, 0)'); g.run('CAMP.ore.startFloor = true;'); return v === 300; })() && (() => { g.run("CAMP.levels.__own = Object.assign({}, CAMP.levels.home, { startOre: 0 });"); return J("campNew('__own', [], { seed: 1 }).ore") === 0 && J("campNew(1, [], { seed: 1, mission: 0, ore: 40 }).ore") === 40; })());
}

// ---- B. the shield ----
{
  g.run('__m(0); C.shield = 50; __run(10);');
  check('with no ore the shield mends by itself at the free rate, as it always did: 3 a second (50 to 80 in 10 s), and no ore goes under zero', near(J('C.shield'), 80, 0.2) && J('C.ore') === 0, J('[C.shield, C.ore]'));
  g.run('__m(300); C.shield = 50; __run(5);');
  check('with ore it mends 4 times as fast: 12 a second (50 to 110 in 5 s)', near(J('C.shield'), 110, 0.5), J('C.shield'));
  check('and pays one ore for 3 points: 60 points, 20 ore (280 left)', near(J('C.ore'), 280, 0.2) && near(J('C.oreShield'), 20, 0.2), J('[C.ore, C.oreShield]'));
  g.run('__run(20);');
  check('a full shield spends nothing more: 100 points for 33.3 ore in all, then the store is left alone', J('C.shield') === 150 && near(J('C.ore'), 300 - 100 / 3, 0.2) && (() => { const o = J('C.ore'); g.run('__run(10)'); return J('C.ore') === o; })(), J('[C.shield, C.ore]'));
  g.run('__m(300); C.shield = 50; C.shieldHitAt = C.t; __run(2.9);');
  check('the 3 s without a hit are kept, ore or no ore: nothing mends and nothing is paid before them', J('C.shield') === 50 && J('C.ore') === 300);
  g.run('__m(2); C.shield = 50; __run(10);');
  check('the last scrap of ore: it buys its 6 points, the rest comes at the free rate, the store ends at exactly 0', J('C.ore') === 0 && J('C.shield') > 80 && J('C.shield') < 87, J('[C.shield, C.ore]'));
  g.run('__m(300); C.shield = 50; CAMP.ore.shieldFast = 1; __run(10); CAMP.ore.shieldFast = 4;');
  check('the table\'s shieldFast at 1 is the shield of before: free, 3 a second, no ore spent', near(J('C.shield'), 80, 0.2) && J('C.ore') === 300);
}

// ---- C. the reserve ----
{
  check('the spare ore is the whole ore over the reserve: 0 at 100, 0 at 60, 19 at 119.9, 200 at 300', J('[100, 60, 119.9, 300].map(o => campOreSpare({ ore: o }))').join() === '0,0,19,200');
  g.run('__m(100, 3); __run(40);');
  check('at 100 ore the missiles stop: three in the rack, none built in 40 s, nothing building, the 100 untouched', J('C.missiles') === 3 && J('C.reloadAt') === 0 && J('C.ore') === 100 && J(`C.events.filter(e => e.type === 'mbuilt').length`) === 0);
  check('and the state says why: no ore (the HUD\'s reason)', J('campMissileState(C).state') === 'noore');
  g.run('__m(100, 0); __run(40);');
  check('a rack at zero is not built from the reserve either: it stays empty (the rack empties as he fires)', J('C.missiles') === 0 && J('C.ore') === 100);
  g.run('__m(100, 3); C.shield = 30; __run(8);');
  check('the shield still draws on the reserve: it mends fast (12 a second after the 3 s, here from the start) and the store goes under 100', J('C.shield') > 120 && J('C.ore') < 100 - 29 && J('C.missiles') === 3, J('[C.shield, C.ore]'));
  g.run('__m(119, 3); __run(15);');
  check('119 ore: 19 to spare is not a missile; none is built', J('C.missiles') === 3 && J('C.ore') === 119);
  g.run('__m(120, 3); __run(25);');
  check('120 ore: exactly one is built, the store is at the reserve and the builds stop there', J('C.missiles') === 4 && J('C.ore') === 100 && J('C.reloadAt') === 0, J('[C.missiles, C.ore]'));
  check('a fighter\'s fast turn-round is not paid from the reserve: at 114 ore (14 to spare) it is the free slow one and the ore stays', J('(() => { const X = { ore: 114 }; return [campRepairPay(X), X.ore]; })()').join() === 'false,114');
}

// ---- D. missiles rebuild by themselves ----
{
  g.run('__m(300, 4); campStep(C, 1 / 30);');
  check('a rack that is not full starts a build at once, by itself: 20 ore paid as it starts, one at a time', J('C.reloadAt') > 0 && J('C.ore') === 280 && J('C.missiles') === 4 && J('campMissileState(C).state') === 'building');
  g.run('__run(9);');
  check('9 s later it is not done (a build takes 10 s)', J('C.missiles') === 4);
  g.run('__run(1.1);');
  check('after 10 s it is in the rack and the next build has started (260 left)', J('C.missiles') === 5 && J('C.reloadAt') > 0 && J('C.ore') === 260, J('[C.missiles, C.ore]'));
  g.run('__run(10.1);');
  check('after 20 s the rack is full: six, nothing building, 40 ore spent in all, and it stays so', J('C.missiles') === 6 && J('C.reloadAt') === 0 && J('C.ore') === 260 && J('campMissileState(C).state') === 'full' && (() => { g.run('__run(30)'); return J('C.missiles') === 6 && J('C.ore') === 260; })());
  g.run('C.missiles = 5; __run(10.2);');
  check('a missile fired is built again without a key', J('C.missiles') === 6 && J('C.ore') === 240);
  g.run('__m(150, 0); __run(60);');
  check('a long fight: 150 ore builds two (50 to spare) and stops at 110; the rack does not fill', J('C.missiles') === 2 && J('C.ore') === 110 && J('C.reloadAt') === 0, J('[C.missiles, C.ore]'));
  g.run('C.ore += 40; __run(10.2);');
  check('ore comes in (a rock, a wreck: 40 more, 50 to spare): the builds start again by themselves; one lands and the next is under way', J('C.missiles') === 3 && J('C.ore') === 110 && J('C.reloadAt') > 0, J('[C.missiles, C.ore]'));
  g.run('__m(300, 3); window.__r1 = campOrder(C, "reload", "", "key"); __run(0.1);');
  check('R is gone (Troy, 27 Dec 2026): "reload" is no order, nothing is queued, and the rack builds one at a time by itself; under the reserve it simply does not (110 ore: nothing builds, nothing is said)', J('__r1.ok') === false && J('campMissileState(C).pending') === 1 && J('C.queued') === 0 && (() => { g.run('__m(110, 3); C.events.length = 0; __run(30);'); return J('C.missiles') === 3 && J('C.reloadAt') === 0 && J('C.ore') === 110 && J('campMissileState(C).state') === 'noore' && J('C.events.filter(e => e.type === "say" && /rack|reload|missile/i.test(e.key || "")).length') === 0; })(), J('[__r1.code, C.missiles, C.ore]'));
  g.run('CAMP.missile.auto = false; __m(300, 3); __run(30); window.__a = [C.missiles, C.ore]; __m(300, 0); __run(10.2); window.__b = [C.missiles, C.ore]; CAMP.missile.auto = true;');
  check('with CAMP.missile.auto off it is the rule of before: nothing is built with three left, one is built at zero', J('__a').join() === '3,300' && J('__b').join() === '1,280', J('[__a, __b]'));
}

// ---- E. a fighter's turn-round ----
{
  check('15 ore over the reserve buys the fast one: paid, 285 left, 4 s', J('(() => { const X = { ore: 300 }; return [campRepairPay(X), X.ore, campRepairMs(true)]; })()').join() === 'true,285,4000');
  check('with none to spare it is free and slow, never refused: nothing paid, 16 s', J('(() => { const X = { ore: 0 }; return [campRepairPay(X), X.ore, campRepairMs(false)]; })()').join() === 'false,0,16000');
  g.run(`window.__wing = ore => { window.C = campNew(1, [], { seed: 5, mission: 0, ore }); C.god = false; campOrder(C, 'launch'); for (let i = 0; i < 8; i++) campStep(C, 1); C.ore = ore; C.shield = campShieldMax(C); C.missiles = C.magazine; C.events.length = 0; };
    window.__land = () => { const u = campWing(C, 'fighter')[0]; u.hp = u.maxHp * 0.2; for (let i = 0; i < 900 && C.repairs.length === 0; i++) campStep(C, 1 / 30); window.__LANDED = C.t; };`);
  g.run('__wing(300); __land();');
  check('a hurt fighter that lands with ore aboard: 15 ore, whole again in 4 s', J('C.repairs.length') === 1 && near(J('C.repairs[0].until - __LANDED'), 4000, 60) && J('C.repairs[0].paid') === true && near(J('C.ore'), 285, 0.01), J('[C.repairs.length, C.repairs[0] && C.repairs[0].until - __LANDED, C.ore]'));
  g.run('__wing(0); __land();');
  check('with no ore: nothing paid, whole again in 16 s', J('C.repairs.length') === 1 && near(J('C.repairs[0].until - __LANDED'), 16000, 60) && J('C.repairs[0].paid') === false && J('C.ore') === 0, J('[C.repairs.length, C.repairs[0] && C.repairs[0].until - __LANDED, C.ore]'));
  g.run('__wing(100); __land();');
  check('at the reserve: slow and free, the 100 stay the shield\'s', near(J('C.repairs[0].until - __LANDED'), 16000, 60) && J('C.ore') === 100);
  check('the ring of a pilot being turned round fills over its own time (4 s or 16 s)', J('(() => { const X = { t: 8000, repairs: [{ squad: "red", until: 16000, total: 16000, paid: false }] }; return campRepairProgress(X, "red"); })()') === 0.5);
}

// ---- F. the computer says so, and the HUD's numbers ----
{
  g.run('__m(130, 6); C.shield = 0; __run(30);');
  check('the store comes down to the reserve: "Ore at reserve. Missiles holding.", once', J(`__says('camp.say.orelow')`) === 1 && J('C.ore') <= 100, J(`[__says('camp.say.orelow'), C.ore]`));
  g.run('C.ore = 8; C.shield = 0; __run(20);');
  check('and it runs out: "Ore out. Shields mend slow.", once; the shield goes on at the free rate', J(`__says('camp.say.oreout')`) === 1 && J('C.ore') === 0 && J('C.shield') > 50, J(`[__says('camp.say.oreout'), C.ore, C.shield]`));
  g.run('__m(0, 6); C.shield = 0; __run(20);');
  check('a store that starts empty says neither (nothing changed)', J(`__says('camp.say.oreout')`) === 0 && J(`__says('camp.say.orelow')`) === 0);
  check('the two lines are in the pack, curt (12 words at most)', J(`['camp.say.orelow', 'camp.say.oreout'].map(k => uiText(k))`).every(t => t && !/^camp\./.test(t) && t.split(/\s+/).length <= 12), J(`['camp.say.orelow', 'camp.say.oreout'].map(k => uiText(k))`).join(' | '));
  g.run('__m(300, 6);');
  check('the status numbers carry the reserve, and the page HUD\'s ore meter marks it (100 of 2,500: 4 percent)', J('campCruiserStatus(C).ore.reserve') === 100 && J('campCruiserStatus(C).ore.low') === false && near(J('campPageHudStock(C).ore.reserve'), 0.04, 1e-9) && J('campPageHudStock(C).ore.low') === false);
  g.run('__m(100, 3);');
  check('down to the reserve the meter says low and the missiles say hold (why they stopped)', J('campPageHudStock(C).ore.low') === true && J('campPageHudStock(C).missiles.hold') === true && J('campCruiserMissileWhy(campCruiserStatus(C))') === J(`uiText('camp.cruiser.noore')`));
}

// ---- G. a goal of ore counts this mission's ore, not what she started with ----
{
  g.run('window.C = campNew(1, [], { seed: 3, mission: 1 }); campStep(C, 1 / 30);');
  check('1.2 started with 600 aboard: "Mine ore" reads 0 of 450 (the start ore is not on the goal)', J('C.ore') === 600 && J('campObjectives(C)[0].type') === 'ore' && J('campObjectives(C)[0].got') === 0 && J('campObjectives(C)[0].need') === 450);
  g.run('C.pickups.push({ id: "rock-x", kind: "chunk", x: C.carrier.x + 40, y: C.carrier.y, ore: 20, born: C.t }); for (let i = 0; i < 6; i++) campStep(C, 1 / 30);');
  check('a chunk taken aboard counts: 20 of 450, 620 in the store', J('campObjectives(C)[0].got') === 20 && J('Math.round(C.ore)') === 620 && J('C.oreIn') === 20);
  g.run('C.ore = 150; campStep(C, 1 / 30);');
  check('ore spent afterwards (the shield, missiles) does not take it off the goal', J('campObjectives(C)[0].got') === 20);
}

// ---- H. a sale keeps the shield's reserve ----
{
  g.run(`window.__sale = ore => { window.C = campNew(1, [], { seed: 3, mission: 1, ore }); campStep(C, 1 / 30); C.events.length = 0; const r = campSell(C, campOutposts(1).find(o => o.market)); return { r, ore: C.ore, cash: C.cash, sold: C.sold, says: C.events.filter(e => e.type === 'say').map(e => e.text || uiText(e.key, e.vars)) }; };`);
  const a = J('__sale(464)');
  check('464 aboard at the Works: 364 are sold (1,092 credits at 3 an ore) and 100 stay aboard for the shield', a.r && a.r.ore === 364 && a.r.cash === 1092 && a.ore === 100 && a.sold === 364, JSON.stringify(a));
  check('and the line says so: "Sold 364 ore for 1092 credits. 100 kept for the shield."', J(`uiText('camp.say.soldkept', { ore: 364, cash: 1092, keep: 100 })`) === 'Sold 364 ore for 1092 credits. 100 kept for the shield.' && a.says.some(t => /100 kept for the shield/.test(t)), JSON.stringify(a.says));
  const b = J('__sale(100)'), c = J('__sale(60)');
  check('at the reserve or under it nothing is sold and nothing is said', b.r === null && b.ore === 100 && c.r === null && c.ore === 60 && b.says.length === 0);
  g.run('window.C = campNew(1, [], { seed: 3, mission: 1, ore: 260 }); campStep(C, 1 / 30);');
  check('the sale goal\'s "aboard" is what a dock would sell: 160 of 260', J('campObjectives(C).find(o => o.type === "cashin").aboard') === 160);
  check('his own orders may still spend the reserve: a hull mend at 60 ore is taken', (() => { g.run('__m(60, 6); C.docked = null; C.carrier.hp = C.carrier.maxHp / 2; window.__hm = campOrder(C, "repair", "", "key");'); return J('__hm.ok') === true && J('C.ore') < 60; })(), J('[__hm.code, C.ore]'));
}

console.log(failed ? `ORELIFE FAIL (${failed} of ${n})` : `ORELIFE OK (${n} checks)`);
process.exit(failed ? 1 : 0);
