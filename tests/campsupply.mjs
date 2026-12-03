// smoke: the Campaign's supply ship, a mobile outpost in other systems (plain Node, no Chrome)
// Card space-game-campaign-supply-ship (src/campsupply.js; CAMP.supply and the `supply` row of a level in src/campaign.js; the design lines are docs/CAMPAIGN.md "The supply ship").
//   A. the data: the table of numbers, the levels that have a supply row (2 and 3; not Sol), the words
//   B. the call: the order's rules and reasons (Sol, inbound, on station, repairing, resupplying, docked, over), dry runs change nothing
//   C. the arrival: after 20 s it warps in 600 px from the carrier with two guards, a shield of 800 and a hull of 500
//   D. the dock: the outposts' own dock (campDockables), range, build and repair docked and refused undocked, the same ore costs, aliens keep the door shut
//   E. the protection: the shield first, it never dies, it withdraws under 35 percent, the cooldown, the next call comes back whole
//   F. the stay: it leaves after 240 s, the next call waits 180 s more; it does not follow the carrier
//   G. docked while it withdraws: the pilot is launched at once, with a line
//   H. the guards and the guns: they are not the wing, a loss of one is not a lost ship, the tender's point defence shoots an alien in reach
//   I. the default is today's battle: with no call a 120 s battle ends in the very state main ends in
// Run: node tests/campsupply.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const src = f => readFileSync(ROOT + '/' + f, 'utf8');
g.run(`window.N = (lv, techs) => { window.C = campNew(lv, techs || [], { seed: 1 }); C.ships = C.ships.filter(u => u.team !== 'alien'); C.waves.forEach(w => { w.started = true; }); C.convoys.forEach(c => { c.started = true; }); return C; };
  window.__go = secs => { for (let i = 0; i < Math.round(secs * 30); i++) { campStep(C, 1 / 30); __ev.push(...C.events); C.events.length = 0; } }; window.__ev = [];
  window.__at = (x, y) => { C.carrier.x = x; C.carrier.y = y; C.carrier.vx = 0; C.carrier.vy = 0; };
  window.__say = key => __ev.filter(e => e.type === 'say' && e.key === key).length;
  window.__call = () => { C.input.thrust = 0; return campOrder(C, 'supply', '', 'key'); };
  window.__tender = () => C.by.tender || null;
  window.__hurt = (u, d) => { campHurt(C, u, d, 'a'); __ev.push(...C.events); C.events.length = 0; };`);
const K = J('CAMP.supply');

// ---- 0. the switch (CAMP.flags.supply): OFF by default, and off it is not in the game ----
check('0  the switch CAMP.flags.supply is off by default', J('CAMP.flags.supply') === false);
g.run(`N(3);`);
check('0  off: the alien home world has no supply row (campSupplyRow null), the order is not known, the words are not an act, no HUD line, no dock', J('campSupplyRow(C)') === null && J(`campCheck(C, 'supply', '').code`) === 'what' && J(`campIntent('call supply')`) === null && J('campSupplyHud(C)') === null && J('campDockables(C).length') === 0, JSON.stringify(J(`campCheck(C, 'supply', '')`)));
check('0  off: an order given anyway changes nothing and no tender comes', (g.run(`campOrder(C, 'supply', '', 'key'); __go(25);`), J('C.supply.state') === 'idle' && J('__tender()') === null));
check('0  the N panel has the row (a switch of the systems group)', J(`campTuneRow('supply') && campTuneRow('supply').kind === 'flag' && campTuneRow('supply').flag === 'supply'`) === true);
g.run(`CAMP.flags.supply = true;`); // the rest of the test is the system with the switch on
check('0  on: the words are the act fleet_supply', J(`campIntent('call supply').act`) === 'fleet_supply');

// ---- A. the data ----
check('A  the table of numbers is CAMP.supply: eta 20, arrive 600, range, shield 800, hull 500, withdraw 0.35, stay 240, repairCool 90, cool 180, two guards', K && K.eta === 20 && K.arrive === 600 && K.shield === 800 && K.hull === 500 && K.withdraw === 0.35 && K.stay === 240 && K.repairCool === 90 && K.cool === 180 && K.guards === 2 && ['range', 'r', 'guardHull', 'gunRange', 'gunRate', 'gunDmg', 'hud'].every(k => typeof K[k] === 'number'), JSON.stringify(K));
check('A  the levels with a supply row are 2 and 3 (another solar system); Sol (the belt, the Earth level) has none', J('!!CAMP.levels[2].supply && !!CAMP.levels[3].supply && !CAMP.levels[1].supply && !CAMP.levels.home.supply'));
check('A  a level row may override a number (supply: { stay: 300 }): the tender reads the merged row', (() => { g.run(`N(2); CAMP.levels[2].supply.stay = 300;`); const v = J('campSupplyRow(C).stay'); g.run(`delete CAMP.levels[2].supply.stay`); return v === 300 && J('campSupplyRow(campNew(2, [], { seed: 1 })).stay') === 240; })());
check('A  campOutposts(level) is still the level\'s real outposts: none for the alien home world, the gate and the relay for Alpha Centauri', J('campOutposts(3).length') === 0 && J('campOutposts(2).map(o => o.id).join()') === 'proxima,alpha-cen-b');

// ---- B. the call ----
g.run(`N(1);`);
let r = J(`campCheck(C, 'supply', '')`);
check('B  in Sol the call is refused with the reason "Outposts are near."', !r.ok && r.code === 'supplysol' && r.say === 'Outposts are near.', JSON.stringify(r));
g.run(`N('home');`);
check('B  the Earth level is Sol too', J(`campCheck(C, 'supply', '').say`) === 'Outposts are near.');
g.run(`N(3);`);
r = J(`campCheck(C, 'supply', '')`);
check('B  at the alien home world the call can be made (dry: nothing changes): "Supply ship inbound: 20 s."', r.ok && r.say === 'Supply ship inbound: 20 s.' && J('C.supply.state') === 'idle' && J('campSupplyHud(C)') === null, JSON.stringify(r));
r = J(`__call()`);
check('B  the call is made: the state is inbound, the line is said, and a second call says so', r.ok && J('C.supply.state') === 'inbound' && J(`campCheck(C, 'supply', '').say`) === 'Supply ship is inbound.' && J(`campCheck(C, 'supply', '').code`) === 'supplyinbound');
check('B  the HUD line counts down: "Supply ship inbound: 20 s", then 10 s after ten seconds', J('campSupplyHud(C).line') === 'Supply ship inbound: 20 s' && (g.run('__go(10)'), J('campSupplyHud(C).line') === 'Supply ship inbound: 10 s'), J('campSupplyHud(C)'));
g.run(`N(3); C.result = 'won';`);
check('B  a level with a result takes no call', J(`campCheck(C, 'supply', '').ok`) === false);

// ---- C. the arrival ----
g.run(`N(3); __ev.length = 0; __call(); __go(19.8);`);
check('C  before the 20 s are up there is no tender', J('__tender()') === null && J('C.supply.state') === 'inbound');
g.run(`__go(0.5);`);
const T = J('__tender()');
check('C  after 20 s the tender is on station: a unit of the Earth side, kind tender, shield 800, hull 500', T && T.kind === 'tender' && T.team === 'earth' && T.shield === 800 && T.hp === 500 && J('C.supply.state') === 'on', JSON.stringify(T && { kind: T.kind, team: T.team, shield: T.shield, hp: T.hp }));
check('C  it is 600 px from the carrier, ahead of its nose, and holds still', T && Math.abs(J('campDist(__tender(), C.carrier)') - 600) < 1 && T.vx === 0 && T.vy === 0, J('campDist(__tender(), C.carrier)'));
check('C  two guards, of the Earth side, near it; the scene is told of the warp (event tenderwarp) and the radio line is said', J(`C.ships.filter(u => u.kind === 'guard').length`) === 2 && J(`C.ships.filter(u => u.kind === 'guard').every(u => u.team === 'earth' && campDist(u, __tender()) < 400)`) && J(`__ev.filter(e => e.type === 'tenderwarp').length`) === 1 && J(`__say('camp.say.tenderon')`) === 1);
check('C  a call while it is here says so: "Supply ship is on station."', J(`campCheck(C, 'supply', '').say`) === 'Supply ship is on station.' && J(`campCheck(C, 'supply', '').code`) === 'supplyon');
check('C  the HUD shows its shield and how long it stays while it is near', J('campSupplyHud(C).shield') === 800 && J('campSupplyHud(C).stay') <= 240 && /^SUPPLY SHIP/.test(J('campSupplyHud(C).line')), J('campSupplyHud(C)'));

// ---- D. the dock ----
check('D  the tender is a dock of campDockables(C) and not of campOutposts (the level\'s data): id tender, kind tender, name Supply ship', J(`campDockables(C).map(o => o.id).join()`) === 'tender' && J(`campOutposts(C.level).length`) === 0 && J(`campDockables(C)[0].kind`) === 'tender' && J(`campDockables(C)[0].name`) === 'Supply ship');
check('D  out of range: "No outpost in range. Supply ship is ... km away." (the nearest dock by its edge)', (() => { const r = J(`campOrder(C, 'dock', '')`); return !r.ok && /^No outpost in range\. Supply ship is [\d,]+ km away\.$/.test(r.say); })(), J(`campOrder(C, 'dock', '').say`));
check('D  building is refused undocked: "Dock at an outpost to build."', J(`campCheck(C, 'build', 'fighter').ok`) === false);
g.run(`C.carrier.x = __tender().x - 200; C.carrier.y = __tender().y; C.carrier.vx = 0; C.carrier.vy = 0;`);
check('D  in range of its edge the dock order docks at the tender: C.docked is tender, the scene hears "docked" named Supply ship', (() => { g.run('__ev.length = 0'); const r = J(`campOrder(C, 'dock', '')`); return r.ok && r.say === 'Docking at Supply ship.' && J('C.docked') === 'tender' && J(`__ev.concat(C.events).some(e => e.type === 'docked' && e.id === 'tender' && e.name === 'Supply ship')`); })());
check('D  docked: the build order says what it says everywhere now (nothing builds ships: card space-game-repair-with-ore), the same as at an outpost', J(`campCheck(C, 'build', 'fighter').code`) === 'nobuild');
check('D  docked: repair is the dock\'s own, instant and at the dock\'s share of the price (campMendQuote), the same as at an outpost', (() => { g.run(`C.carrier.hp = C.carrier.maxHp / 2; C.ore = 500; C.cash = 0; window.__q = campMendQuote(C); window.__o1 = C.ore;`); const r = J(`campOrder(C, 'repair', '', 'key')`); return r.ok && J('C.carrier.hp === C.carrier.maxHp') && J('__o1 - C.ore') === J('__q.cost') && J('__q.cost') === Math.max(J('CAMP.mend.min'), Math.ceil(J('CAMP.mend.hullOre') * 0.5 * J('CAMP.mend.dockShare'))); })(), JSON.stringify(J('[__q, __o1 - C.ore, C.carrier.hp, C.carrier.maxHp]')));
g.run(`campUndock(C); N(3); __call(); __go(20.5); C.carrier.x = __tender().x - 200; C.carrier.y = __tender().y; C.ships.push({ id: 'a1', team: 'alien', kind: 'raider', x: C.carrier.x + CAMP.outpost.clear - 50, y: C.carrier.y, hp: 50, r: 10, vx: 0, vy: 0 });`);
check('D  aliens within CAMP.outpost.clear keep the door shut: "Enemies too close to dock at Supply ship, pilot."', (() => { const r = J(`campOrder(C, 'dock', '')`); return !r.ok && r.say === 'Enemies too close to dock at Supply ship, pilot.'; })());

// ---- D2. the dock row of the cruiser list (found on bug day, 1 Dec 2026: the alien home world has no outposts, so the list had no Dock row and the HUD's "Q  dock at Supply ship" had nothing to press) ----
g.run(`N(3); window.__idx = () => campPanelList(C, 'cruiser').map(r => r.id).indexOf('dock'); window.__row = () => campPanelRows(C, 'cruiser').find(r => r.id === 'dock');`);
const dockAt0 = J('__idx()');
check('D2 level 3 has no outposts, the switch is on: the cruiser list has the Dock row before any call (it is grey), so no digit moves when the tender comes', dockAt0 >= 0 && J('__row() && __row().ok') === false, dockAt0 + ' ' + J(`campPanelList(C, 'cruiser').map(r => r.id)`));
g.run(`__call(); __go(20.5); C.carrier.x = __tender().x - 200; C.carrier.y = __tender().y; C.carrier.vx = 0; C.carrier.vy = 0; C.carrier.hp = C.carrier.maxHp / 2;`);
check('D2 the tender on station and in reach: the HUD says "Q  dock at Supply ship" and the Dock row is in the same place and can be given', J('campDockHint(C)') === 'Q  dock at Supply ship' && J('__idx()') === dockAt0 && J('__row().ok') === true, J('campDockHint(C)') + ' ' + J('__idx()'));
check('D2 the Dock row says what it docks at (the tender), as at an outpost', J(`campPanelShortState(C, { id: 'dock' })`) === 'Supply ship');
g.run(`campOrder(C, 'dock', '', 'key');`);
check('D2 the row\'s order docks at the tender', J('C.docked') === 'tender');
g.run(`campUndock(C); CAMP.flags.supply = false; N(3);`);
check('D2 the switch off: level 3 has no Dock row, as before (nowhere to dock)', J('__idx()') === -1);
g.run(`CAMP.flags.supply = true; N(2);`);
check('D2 level 2 (outposts): the Dock row is there with the switch on or off, in the same place', J('__idx()') === 2 && (g.run(`CAMP.flags.supply = false; N(2);`), J('__idx()') === 2) && (g.run(`CAMP.flags.supply = true;`), true));

// ---- D3. the HUD line (found on bug day, 1 Dec 2026: campSupplyHud and its two words were written and pinned, and nothing showed them: the player had the radio line and no countdown, no shield, no time left) ----
g.run(`N(3); window.__hint = () => { const h = campPageHudHint(C); return h ? h.text : ''; };`);
check('D3 idle: the goal panel\'s second line says nothing of the supply ship', J('__hint()') === '');
g.run(`__call(); __go(3);`);
check('D3 inbound: the second line counts it down ("Supply ship inbound: 17 s")', J('__hint()') === 'Supply ship inbound: 17 s', J('__hint()'));
g.run(`__go(18);`);
check('D3 on station: the second line gives its shield and the time it stays', /^SUPPLY SHIP {2}shield 800 {2}stays \d+ s$/.test(J('__hint()')), J('__hint()'));
g.run(`C.carrier.x = __tender().x - 200; C.carrier.y = __tender().y; C.carrier.vx = 0; C.carrier.vy = 0; C.carrier.hp = C.carrier.maxHp / 2;`);
check('D3 hurt and in reach: the dock hint comes first, as at an outpost', J('__hint()') === 'Q  dock at Supply ship', J('__hint()'));
g.run(`CAMP.flags.supply = false; N(3); campSupplyCall(C); `);
check('D3 the switch off: the second line never mentions it', J('__hint()') === '');
g.run(`CAMP.flags.supply = true;`);

// ---- E. the protection ----
g.run(`N(3); __ev.length = 0; __call(); __go(20.5); window.__x0 = __tender().x; window.__y0 = __tender().y;`);
g.run(`__hurt(__tender(), 300);`);
check('E  a hit takes the shield first: 800 to 500, the hull still 500', J('__tender().shield') === 500 && J('__tender().hp') === 500);
g.run(`__hurt(__tender(), 230);`);
check('E  still on station at 270 shield of 800 is under 35 percent: it withdraws (the line is said, the unit and its guards are gone, the state is away)', J('__tender()') === null && J('C.supply.state') === 'away' && J(`__say('camp.say.tenderwithdraw')`) === 1 && J(`C.ships.filter(u => u.kind === 'guard' || u.kind === 'tender').length`) === 0 && J(`__ev.filter(e => e.type === 'tenderwarp' && e.out).length`) === 1);
check('E  it did not die: no lost ship, no result, no boom of a tender', J('C.lostShips') === 0 && !J('C.result') && J(`__ev.filter(e => e.type === 'boom' && e.kind === 'tender').length`) === 0);
check('E  a call at once says it is repairing: "Supply ship is repairing: 90 s." (the cooldown of 90 s)', J(`campCheck(C, 'supply', '').say`) === 'Supply ship is repairing: 90 s.' && J(`campCheck(C, 'supply', '').code`) === 'supplyrepair', J(`campCheck(C, 'supply', '').say`));
g.run(`__go(60);`);
check('E  60 s later 30 s are left', J(`campCheck(C, 'supply', '').say`) === 'Supply ship is repairing: 30 s.');
g.run(`__go(30.5);`);
check('E  after the 90 s a call is accepted again, and the tender that comes is whole (shield 800)', J(`campCheck(C, 'supply', '').ok`) && (g.run(`__call(); __go(20.5);`), J('__tender().shield') === 800 && J('__tender().hp') === 500));
check('E  an enormous hit (9,000) does not kill it: it withdraws, hp stays above zero, nothing is lost', (() => { g.run(`__hurt(__tender(), 9000);`); return J('__tender()') === null && J('C.lostShips') === 0 && !J('C.result'); })());

// ---- F. the stay ----
g.run(`N(3); __ev.length = 0; __call(); __go(20.5); window.__x0 = __tender().x; window.__y0 = __tender().y; C.carrier.x += 3000; __go(100);`);
check('F  the tender does not follow the carrier: it is where it came (x, y)', J('__tender() && __tender().x') === J('__x0') && J('__tender().y') === J('__y0'));
g.run(`__go(135);`);
check('F  it is still there after 235 s on station, and the HUD counts what is left to stay', J('__tender() !== null') && J('campSupplyHud(C).stay') <= 10);
g.run(`__go(10);`);
check('F  after 240 s it leaves: "Supply ship departing." (said once), the unit and its guards go, the state is cooling', J('__tender()') === null && J(`__say('camp.say.tenderleave')`) === 1 && J('C.supply.state') === 'away' && J(`C.ships.filter(u => u.kind === 'guard').length`) === 0);
check('F  the next call waits 180 s from its leaving (a few seconds have passed): "Supply ship is resupplying: 17x s."', /^Supply ship is resupplying: (1[7-8]\d) s\.$/.test(J(`campCheck(C, 'supply', '').say`)) && J(`campCheck(C, 'supply', '').code`) === 'supplycool', J(`campCheck(C, 'supply', '').say`));
g.run(`__go(180.5);`);
check('F  and then it can be called again', J(`campCheck(C, 'supply', '').ok`));

// ---- G. docked while it withdraws ----
g.run(`N(3); __ev.length = 0; __call(); __go(20.5); C.carrier.x = __tender().x - 200; C.carrier.y = __tender().y; campOrder(C, 'dock', ''); __ev.length = 0; C.events.length = 0; campHurt(C, __tender(), 600, 'a'); __go(0.1);`);
check('G  docked when it withdraws: the carrier is free again at once (C.docked empty) and the scene is told (undocked, forced) with a line', J('C.docked') === '' && J(`__ev.some(e => e.type === 'undocked' && e.id === 'tender' && e.forced === true)`) && J(`__say('camp.say.tenderlaunch')`) === 1, JSON.stringify(J('__ev.map(e => e.type + (e.forced ? "!" : ""))')));
g.run(`N(3); __call(); __go(20.5); C.carrier.x = __tender().x - 200; C.carrier.y = __tender().y; campOrder(C, 'dock', ''); __ev.length = 0; __go(240);`);
check('G  docked when it leaves (the 240 s are up): launched too', J('C.docked') === '' && J(`__say('camp.say.tenderlaunch')`) === 1);
g.run(`N(3); __call(); __go(20.5); C.carrier.x = __tender().x - 200; C.carrier.y = __tender().y; campOrder(C, 'dock', '');`);
check('G  no call while docked: "You are docked."', J(`campCheck(C, 'supply', '').code`) === 'supplydocked');

// ---- H. the guards and the guns ----
g.run(`N(3); __ev.length = 0; __call(); __go(20.5);`);
check('H  the guards are not the wing: campWing(C) has none of them and is as long as before the call', J(`campWing(C).every(u => u.kind !== 'guard' && u.kind !== 'tender')`) && J('campWing(C).length') === J('campWing(campNew(3, [], { seed: 1 })).length'));
check('H  a guard killed is not a lost ship of the player (C.lostShips stays)', (() => { g.run(`campHurt(C, C.ships.find(u => u.kind === 'guard'), 9999, 'a'); __go(0.1);`); return J('C.lostShips') === 0 && J(`C.ships.filter(u => u.kind === 'guard').length`) === 1; })());
g.run(`N(3); __call(); __go(20.5); const t = __tender(); const ar = campSpawn(C, 'raider', t.x + 400, t.y); ar.id = 'ar'; C.by.ar = ar; ar.hp = ar.maxHp = 40; ar.goal = 'carrier'; C.carrier.x = t.x - 5000; __go(60);`); // (8 s became 60 with card space-game-cruiser-shorter, Troy 2 Dec 2026: the raider is a smaller target in proportion and the point defence needs longer)
check('H  the tender\'s point defence shoots an alien in its reach: a raider of 40 hit points 400 px away is dead within 60 s (8 before the proportion rule)', J(`C.ships.filter(u => u.id === 'ar').length`) === 0 && J('C.kills') >= 1, J('C.kills'));
g.run(`N(3); __call(); __go(20.5); const t2 = __tender(); C.carrier.x = t2.x - 6000; C.carrier.y = t2.y; for (let k = 0; k < 6; k++) { const u = campSpawn(C, 'gunship', t2.x + 500 + k * 30, t2.y + k * 20); u.goal = 'carrier'; } __go(6);`);
check('H  the aliens target the tender like any ship of yours: six gunships near it, the carrier far away, its shield is hit', J('__tender() === null || __tender().shield < 800'), J('__tender() && __tender().shield'));

// ---- I. the default is today's battle ----
const run = (lvl, on) => J(`(() => { CAMP.flags.supply = ${on};
  const C = campNew(${lvl}, ['blink'], { seed: 7 }); let shots = 0;
  for (let i = 0; i < 30 * 120 && !C.result; i++) {
    const s = i / 30;
    C.input.thrust = (s % 20 < 12) ? 1 : 0; C.input.turn = Math.sin(s / 3) * 0.6; C.input.fire = s > 8; C.input.brake = (s % 20 > 17);
    if (i === 10) { for (let k = 0; k < 8; k++) { const ang = k / 8 * 6.283, u = campSpawn(C, ['raider', 'drone', 'gunship', 'raider'][k % 4], C.carrier.x + Math.cos(ang) * 700, C.carrier.y + Math.sin(ang) * 700); if (u) u.goal = 'carrier'; } } if (i === 30) campOrder(C, 'launch', '', 'key'); if (i === 60 * 30 / 2) campOrder(C, 'attack', '', 'key'); if (i % 600 === 599) campFire(C, campNearest(campAliens(C), C.carrier)); if (i === 1500) C.input.blink = true;
    campStep(C, 1 / 30); C.events.forEach(e => { if (e.type === 'turret') shots++; }); C.events.length = 0;
  }
  const c = C.carrier; return { t: Math.round(C.t), x: +c.x.toFixed(6), y: +c.y.toFixed(6), vx: +c.vx.toFixed(6), vy: +c.vy.toFixed(6), rot: +c.rot.toFixed(6), hp: +c.hp.toFixed(4), shield: +C.shield.toFixed(4), kills: C.kills, missiles: C.missiles, reloadAt: Math.round(C.reloadAt), shots, blinkAt: C.blinkAt, aliens: campAliens(C).length, ships: C.ships.length, turretAt: C.turrets.map(t => +t.at.toFixed(3)) };
})()`);
[1, 3].forEach(l => { const off = run(l, false), on = run(l, true); g.run('CAMP.flags.supply = true;'); check(`I  level ${l}: a battle of 120 s with the switch on and no call ends in the very state it ends in with the switch off (carrier, shield, kills, missiles, turrets)`, JSON.stringify(on) === JSON.stringify(off) && off.t > 0, JSON.stringify(on) + ' vs ' + JSON.stringify(off)); });

// ---- K. the switch turned OFF in the middle of a flight (found on bug day, 1 Dec 2026: the tender and its guards stayed for good, still, not a dock, nothing of the rule left) ----
g.run(`CAMP.flags.supply = true; N(3); __call(); __go(21);`);
check('K  the tender is on station with its guards (the fixture)', J('C.supply.state') === 'on' && J(`C.ships.filter(u => u.kind === 'tender' || u.kind === 'guard').length`) === 3);
g.run(`CAMP.flags.supply = false; __go(1);`);
check('K  the switch off: the tender and both guards are gone at the next step, the state is idle, no dock, no HUD line', J(`C.ships.filter(u => u.kind === 'tender' || u.kind === 'guard').length`) === 0 && J('C.supply.state') === 'idle' && J('!!C.by.tender') === false && J('campDockables(C).length') === 0 && J('campSupplyHud(C)') === null);
g.run(`__go(300);`);
check('K  and they do not come back by themselves: 300 s later nothing of it is in the battle', J(`C.ships.every(u => u.kind !== 'tender' && u.kind !== 'guard')`) && J('C.supply.state') === 'idle');
g.run(`CAMP.flags.supply = true; __go(1);`);
check('K  the switch on again: idle, no call is made for the player (nothing arrives)', J('C.supply.state') === 'idle' && J(`C.ships.every(u => u.kind !== 'tender')`));
g.run(`N(3); __call(); __go(5); CAMP.flags.supply = false; __go(30); CAMP.flags.supply = true; __go(1);`);
check('K  a call still inbound when the switch goes off is dropped: on again, no tender appears out of the old call', J('C.supply.state') === 'idle' && J(`C.ships.every(u => u.kind !== 'tender')`));
g.run(`N(3); __call(); __go(21); campHurt(C, __tender(), 1e6, 'x'); __go(1); CAMP.flags.supply = false; __go(1); CAMP.flags.supply = true;`);
check('K  a tender that withdrew (cooling down) and then the switch off: the cooldown is cleared too, a call can be made at once', J('C.supply.state') === 'idle' && J(`campCheck(C, 'supply', '').ok`) === true);
g.run(`N(3); __call(); __go(21); C.carrier.x = __tender().x - 200; C.carrier.y = __tender().y; campOrder(C, 'dock', '', 'key'); CAMP.flags.supply = false; __go(1);`);
check('K  docked at the tender when the switch goes off: the cruiser is launched (the dock is gone)', J(`C.docked`) === '' && J('C.supply.state') === 'idle');
g.run(`CAMP.flags.supply = true;`);

console.log(failed ? `CAMP SUPPLY FAIL (${failed} of ${n})` : `CAMP SUPPLY PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
