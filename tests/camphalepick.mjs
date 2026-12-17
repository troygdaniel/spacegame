// smoke: HALE IN THE W PICK (Troy, 15 Dec 2026): on a lane page W 1 is Noor, W 2 Pim and W 3 Hale; Enter (and Enter twice, and a right click) gives him what it gives them, by the click orders, and a flight key hands him back; W on its own is all three; never pressed W, Enter is Noor and Pim only; aboard, mending, lost and in a cinematic the pick points at nobody by mistake; ?halepick=0 is the old pick
// Run: node tests/camphalepick.mjs   (exit code 1 on a failed check)
// The real rules (campStep at 60 a second) and the real key door (campPanelKey) on the lane's mission 1.1. Pure: no browser.
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1', tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; campFleetQInstall(true); campHalePickInstall(true); ${tune}
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C); window.P = campPanelNew(); window.now = 0;
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    window.K = code => campPanelKey(P, C, code, now += 50);
    window.Wk = d => { P.open = ''; K('KeyW'); return d ? K('Digit' + d) : null; };
    window.En = () => { P.open = ''; return K('Enter'); };
    window.R = (x, y) => campClickOrdClick(C, x, y, 1, 'right'); window.L = (x, y) => campClickOrdClick(C, x, y, 1, 'left');
    window.lit = () => campPageModel(C, null).pilots.items.map(x => x.pick ? 1 : 0).join('');
    window.who = () => campSelNow(C).label; window.sit = () => C.clickord && C.clickord.hale ? C.clickord.hale.kind : 'stick';
    window.stop = () => { const I = C.cockpit.input; I.turn = 1; __tick(1); I.turn = 0; __tick(1); };
    __tick(360); window.F = C.by[C.cockpit.id]; window.c = C.carrier; window.T = C.by['freighter-t1'];
    window.N = C.ships.find(u => u.team === 'earth' && u.squad === 'green' && u.hp > 0); window.M = C.ships.find(u => u.team === 'earth' && u.squad === 'yellow' && u.hp > 0);
    window.foe = () => { const X = campSpawn(C, 'gunship', F.x + 900, F.y); X.hp = X.maxHp = 1e6; X.hold = true; C.tgt = X.id; C.fsel = ''; return X; };
    window.oN = () => N.order && N.order.type; window.oM = () => M.order && M.order.type; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}
const quiet = g => check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
const is = (name, got, want) => check(name, got === want, got + '  wanted  ' + want);

console.log('A. the switch, and the old way with it off');
{ const { g, J } = mk();
  is('1 ON in the table; W 1 Noor, W 2 Pim, W 3 Hale', J('[CAMP.flags.halepick, campHalePickOn(C), campPanelList(C, "fleet").map(r => r.who).join()]').join('|'), 'true|true|pilot:green,pilot:yellow,pilot:red');
  is('2 the rows can all be picked, and the names are the game\'s own', J('campPanelRows(C, "fleet").map(r => r.label + ":" + r.ok).join()'), J('["green","yellow","red"].map(s => campSelLabel("pilot:" + s) + ":true").join()'));
  is('3 the keys page counts three digits', J('campPanelMost("fleet")'), 3);
  quiet(g); }
for (const [nm, a, t] of [['?halepick=0', '?preview=1&halepick=0', ''], ['the flag off', '?preview=1', 'CAMP.flags.halepick = false;'], ['?rclick=0 (left does not select)', '?preview=1&rclick=0', '']]) {
  const { g, J, run } = mk(a, t);
  is(`4 ${nm}: two rows, two circles, both lit`, J('[campPanelList(C, "fleet").map(r => r.who).join(), lit()]').join('|'), 'pilot:green,pilot:yellow|11');
  run('window.X = foe(); Wk(); window.__l = lit(); window.__r = En();');
  is(`5 ${nm}: W then Enter sends Noor and Pim, never Hale; W 3 is nothing`, J('[__l, __r.ok, oN(), oM(), sit(), (Wk(3), who()), sit()]').join('|'), '11|true|attack|attack|stick|' + J('campSelAllName()') + '|stick');
  is(`6 ${nm}: the taps of W go round the two and all`, J('(() => { P.open = ""; const o = []; for (let i = 0; i < 4; i++) { K("KeyW"); o.push(C.sel); } return o.join(); })()').split(',').slice().sort().join(), 'all,all,pilot:green,pilot:yellow');
  quiet(g); }
{ const g = nodeGame({}); is('7 a page with no fleet orders: the classic list, 1 to 3 as it was', JSON.parse(g.run('JSON.stringify(CAMP_PANELS.panels.find(p => p.id === "fleet").rows.filter(r => !r.off).map(r => r.who + (r.when || "")).join())')), 'pilot:red,pilot:green,pilot:yellow'); }

console.log('B. picking: what is lit, and nothing is taken');
{ const { g, J, run } = mk();
  is('1 W never pressed: Noor and Pim lit, Hale\'s circle there and not lit, his hull in it', J('[lit(), campPageModel(C, null).pilots.items.length, campPageModel(C, null).pilots.items[2].on, campPageModel(C, null).pilots.items[2].frac]').join('|'), '110|3|true|1');
  is('2 W: all three lit', J('(Wk(), [lit(), who()].join("|"))'), '111|' + J('campSelAllName()'));
  is('3 W 1, W 2, W 3: one lit each; the ship is never taken', J('[1, 2, 3].map(d => { const r = Wk(d); __tick(5); return r.ok + lit() + sit(); }).join()'), 'true100stick,true010stick,true001stick');
  is('4 W 3 is the mouse\'s selection of him: the same panel, the stick his; the row says picked', J('[campRClickSel(C).who, campRClickSel(C).unit === F, campRClickDoing(C, campRClickSel(C)), campPanelRows(C, "fleet")[2].state, campClickOrdShow(C).selUnit === F, campFleetQPick(C).name === campSelLabel("pilot:red"), campFleetQPick(C).doing]').join('|'), 'hale|true|you have the stick|picked|true|true|you have the stick');
  is('5 and a left click on him lights the same circle; a left click on Noor hers', J('(() => { Wk(1); L(F.x, F.y); const a = lit(); N.x = F.x + 600; N.y = F.y + 300; const r = L(N.x, N.y); if (!r.used) campClickAct(P, C, campClickHit(C, N.x, N.y, 1), "left", now); return a + " " + lit(); })()'), '001 100');
  is('6 W again and again: all, Noor, Pim, Hale, all', J('(() => { P.open = ""; const o = []; for (let i = 0; i < 5; i++) { K("KeyW"); o.push(lit()); } return o.join(); })()'), '111,100,010,001,111');
  is('7 the corner\'s rows say the same (the canvas HUD)', J('(Wk(3), campFleetRows(C).map(r => r.sel ? 1 : 0).join(""))'), '001');
  quiet(g); }

console.log('C. Enter with Hale picked: each order, for him alone');
{ const { g, J, run } = mk();
  run('Wk(3); window.X = foe(); window.__n = N.order; window.__m = M.order; window.__dry = campSelOrder(C, "engage", "key", true); window.__d = sit(); window.__line = campOrderLine(C); window.__r = En();');
  is('1 a hostile: ATTACK, flown for him; a look at the order alone gave nothing; Noor and Pim keep theirs', J('[__dry.ok, __dry.verb, __d, __r.ok, sit(), F.order.type, F.order.target === X.id, N.order === __n, M.order === __m, campHalePicked(C)]').join('|'), 'true|attack|stick|true|attack|attack|true|true|true|true');
  is('2 the sentence names him', J('[__line.who.t, __line.verb.kind, __line.ok, __line.alt.kind]').join('|'), J('campSelLabel("pilot:red")') + '|attack|true|attack');
  run('__tick(120); window.__v = [F.vx, F.vy, F.rot]; window.__sp = Math.hypot(F.vx, F.vy); C.cockpit.input.thrust = 1; __tick(1);');
  check('3 a flight key: the stick is his that tick, at the speed and heading he has', J('[sit() === "stick", __sp > 20, Math.abs(Math.hypot(F.vx, F.vy) - __sp) < 15, Math.abs(campWrap(F.rot - __v[2])) < 0.15]').every(Boolean), J('[sit(), __sp, Math.hypot(F.vx, F.vy), F.rot, __v[2]]'));
  run('C.cockpit.input.thrust = 0; __tick(200); window.__a = En(); __tick(6); window.__b = En();');
  is('4 Enter twice on a hostile: Noor and Pim attack it too', J('[__a.ok, __b.ok, sit(), oN(), oM()]').join('|'), 'true|true|attack|attack|attack');
  run('stop(); C.tgt = ""; C.fsel = ""; __tick(200); window.__r = En(); __tick(60);');
  is('5 nothing held: FORM UP on the cruiser (a guard of her)', J('[__r.ok, sit(), F.order.type, F.order.at.kind]').join('|'), 'true|guard|guard|carrier');
  is('5b and the sentence said so', J('(stop(), campOrderLine(C).target.kind)'), 'cruiser');
  run('__tick(200); campFriShip(C, campFriList(C)[0].id); window.__id = campFriNow(C).unit.id; window.__r = En(); __tick(30); window.__o = F.order.type + (F.order.at.id === __id); __r.k = sit(); window.__b = En(); __tick(60);');
  is('6 a ship you protect: GUARD it; twice: ESCORT it; both stand', J('[__r.ok, __o, __r.k, __b.ok, F.order.type, F.order.target === __id, sit()]').join('|'), 'true|guardtrue|guard|true|escort|true|guard');
  run('stop(); const f = campPickFields(C)[0]; if (!f) { C.rocks.push({ id: "rock-t", x: F.x + 700, y: F.y, r: 40, hp: 60, vx: 0, vy: 0, ore: 5 }); } campFriHoldField(C, (campPickFields(C)[0] || {}).id); __tick(200); window.__h = C.fsel; window.__r = En(); window.__o = F.order.type; __tick(10); window.__b = En(); __tick(30);');
  is('7 a rock field: MINE it; twice: guard it', J('[/^field-/.test(__h), __r.ok, __o, __b.ok, F.order.type, F.order.at.kind, sit()]').join('|'), 'true|true|mine|true|guard|point|go');
  run('stop(); const id = Object.keys(campPlaces(C.level)).find(k => !campPlaces(C.level)[k].hidden); campFriHold(C, "place:" + id); __tick(200); window.__r = En(); __tick(30);');
  is('8 a place: guard it, and the order stands', J('[__r.ok, F.order.type, F.order.at.kind, sit()]').join('|'), 'true|guard|place|go');
  run('stop(); campWpSet(C, F.x + 800, F.y + 200); C.tgt = ""; C.fsel = "wp:1"; __tick(200); window.__h = C.fsel; window.__r = En(); __tick(30);');
  is('9 the waypoint: guard that point', J('[__h, __r.ok, F.order.type, F.order.at.kind, sit()]').join('|'), 'wp:1|true|guard|point|go');
  run('stop(); C.tgt = ""; campFriHoldMe(C); window.__r = campSelOrder(C, "engage", "key");');
  is('10 himself: refused in the game\'s own words, the stick his', J('[__r.ok, __r.say === campNo("what").say, sit()]').join('|'), 'false|true|stick');
  run('C.fsel = ""; R(c.x, c.y - c.r * 0.5);');
  is('11 the right click, with W 3, a raider about: the cruiser is guarded (Troy, 17 Dec 2026; with no fight, dock)', J('sit()'), 'guard');
  quiet(g); }

console.log('D. W on its own, and W never pressed');
{ const { g, J, run } = mk();
  run('window.X = foe(); window.__r = En(); __tick(5);');
  is('1 never pressed W: Enter in a fight sends Noor and Pim and leaves him the stick', J('[__r.ok, oN(), oM(), sit()]').join('|'), 'true|attack|attack|stick');
  run('N.order = M.order = { type: "guard", at: { kind: "carrier" } }; Wk(); __tick(200); window.__p = sit(); window.__r = En(); __tick(60);');
  is('2 W, then Enter: all three; the pick alone took nothing', J('[__p, __r.ok, oN(), oM(), sit(), F.order.target === X.id]').join('|'), 'stick|true|attack|attack|attack|true');
  run('window.__n = N.order; window.__m = M.order; stop();');
  is('3 a flight key: he is back, and Noor and Pim go on with it', J('[sit(), N.order === __n, M.order === __m, lit()]').join('|'), 'stick|true|true|111');
  run('C.tgt = ""; C.fsel = ""; __tick(200); window.__r = En();');
  is('4 all, nothing held: the others form up ON HIM, so he keeps the stick', J('[__r.ok, N.order.at.id === F.id, M.order.at.id === F.id, sit()]').join('|'), 'true|true|true|stick');
  run('campFriShip(C, campFriList(C)[0].id); __tick(200); window.__r = En();');
  is('5 all, a ship you protect: all three guard it', J('[__r.ok, N.order.at.id === F.order.at.id, oM(), sit()]').join('|'), 'true|true|guard|guard');
  run('stop(); Wk(1); C.fsel = ""; window.X = foe(); __tick(200); M.order = null; window.__m = M.order; En();');
  is('6 W 1 after it: Noor alone', J('[oN(), M.order === __m, sit(), lit()]').join('|'), 'attack|true|stick|100');
  run('Wk(); R(X.x, X.y);'); run('window.__r = campClickAct(P, C, campClickHit(C, X.x, X.y, 1), "right", now); __tick(5);');
  is('7 all, a right click on a hostile: Hale too', J('[__r.ok, oM(), sit()]').join('|'), 'true|attack|attack');
  run('stop(); Wk(); window.__o = P.open; C.tgt = X.id; N.order = M.order = null; window.__r = K("Enter");');
  is('7b W then Enter at once, the pick still up: the same', J('[__o, __r.ok, oN(), oM(), sit()]').join('|'), 'fleet|true|attack|attack|attack');
  run('stop(); Wk(); N.hp = 0; M.hp = 0; N.docked = M.docked = false; C.bay.fighters = 0; __tick(2); C.tgt = X.id; window.__r = En();');
  is('8 the other two lost: W and Enter still reach him', J('[__r.ok, sit(), lit()]').join('|'), 'true|attack|111');
  quiet(g); }

console.log('E. aboard, mending, lost, and no fighter flown');
{ const { g, J, run } = mk('?preview=1&dock0=0');
  run('window.X = foe(); X.docked = true; F.x = c.x + 300; F.y = c.y; campClickOrdHaleGive(C, { kind: "cruiser", id: c.id, unit: c, x: c.x, y: c.y, name: "" }); for (let i = 0; i < 60 * 60 && !C.fq.docked; i++) __tick(1); X.docked = false;');
  is('1 he is in the hangar: his circle is there, resting; W 3 picks him', J('[C.fq.docked, !!C.cockpit, campPageModel(C, null).pilots.items[2].on, Wk(3).ok, lit(), campHalePicked(C)]').join('|'), 'true|false|false|true|001|true');
  run('C.tgt = X.id; window.__n = JSON.stringify([N.order, M.order]); window.__q = C.launchQ.length; window.__r = En(); __tick(30);');
  is('2 an order is refused in words, sent to nobody, and does not launch him', J('[__r.ok, __r.say, JSON.stringify([N.order, M.order]) === __n, C.launchQ.length === __q, C.fq.docked, C.ships.filter(u => u.squad === "red" && u.hp > 0).length]').join('|'), 'false|' + J('campSelLabel("pilot:red")') + ' is aboard. Launch him first.|true|true|true|0');
  run('window.__r = R(X.x, X.y);'); is('3 a right click says the same', J('[__r.ok, __r.say]').join('|'), 'false|' + J('campSelLabel("pilot:red")') + ' is aboard. Launch him first.');
  run('Wk(); C.tgt = X.id; window.__r = En(); __tick(60);');
  is('4 W and Enter: the others alone; he stays aboard', J('[__r.ok, oN() || "launching", C.fq.docked, C.ships.filter(u => u.squad === "red" && u.hp > 0).length]').join('|'), 'true|attack|true|0');
  run('Wk(3); campFleetQLaunch(C); __tick(120);');
  is('5 launched: the pick is still his, the stick his', J('[campHalePicked(C), lit(), sit(), !!campCockpitFlown(C)]').join('|'), 'true|001|stick|true');
  quiet(g); }
{ const { g, J, run } = mk();
  run('window.X = foe(); X.docked = true; F.x = c.x + 300; F.y = c.y; Wk(3); R(c.x, c.y - c.r * 0.5); for (let i = 0; i < 60 * 60 && !campDock0OnPad(C); i++) __tick(1); X.docked = false; C.tgt = X.id; window.__r = En(); window.__k = sit();');
  is('5b with key 0\'s flight deck: on the pad an order is refused the same way', J('[campDock0OnPad(C), __r.ok, __r.say, __k, campHalePicked(C)]').join('|'), 'true|false|' + J('campSelLabel("pilot:red")') + ' is aboard. Launch him first.|stick|true');
  quiet(g); }
{ const { g, J, run } = mk();
  run('Wk(3); window.X = foe(); En(); campCockpitEject(C, F); __tick(30);');
  check('6 shot down, his pod: his order is over, the pick does not fly anybody', J('[sit() === "stick", !C.cockpit, !!campSelNow(C)]').every(Boolean), J('[sit(), !!C.cockpit, campSelNow(C)]'));
  run('window.__n = JSON.stringify([N.order, M.order]); C.tgt = X.id; window.__w = Wk(3); window.__s = C.sel; window.__r = En(); __tick(5);');
  is('7 W 3 while he mends: an order waits for him and goes to nobody else', J('[__w.ok, __s, lit(), JSON.stringify([N.order, M.order]) === __n]').join('|'), 'true|pilot:red|001|true');
  quiet(g); }
{ const { g, J, run } = mk();
  run('Wk(3); C.bay.fighters = 0; F.hp = 0; C.cockpit = null; C.repairs = []; __tick(2); window.__w = Wk(3); window.X = null;');
  is('8 lost for good: the row stays and says no, the pick is all pilots again', J('[__w.ok, campPanelRows(C, "fleet").length, campPanelRows(C, "fleet")[2].ok, C.sel, !!C.clickord.sel, campHalePicked(C)]').join('|'), 'false|3|false|all|false|false');
  quiet(g); }
{ const { g, J, run } = mk();
  run('campCockpitGive(C, "hand"); __tick(2); window.__w = Wk(3); const X = campSpawn(C, "gunship", c.x + 900, c.y); X.hp = 1e6; C.tgt = X.id; window.X = X; window.__r = En();');
  is('9 no fighter flown: W 3 is an ordinary pilot, ordered as the others are', J('[__w.ok, C.sel, __r.ok, F.order.type, F.order.target === X.id]').join('|'), 'true|pilot:red|true|attack|true');
  run('campCockpitTake(C, N.id); __tick(2);');
  is('10 he flies NOOR now: Hale is still the one picked; W 1 picks the one he flies', J('[C.sel, lit(), (Wk(1), campHalePicked(C)), lit(), campRClickSel(C).unit === N]').join('|'), 'pilot:red|001|true|100|true');
  quiet(g); }

console.log('F. the story');
{ const { g, J, run } = mk();
  run('Wk(3); window.X = foe(); En(); __tick(30); campCockpitGive(C, "cine"); __tick(5);');
  is('1 a cinematic takes the stick while he is picked and under an order: the order is over, the pick follows him', J('[sit(), C.sel, lit(), !!C.clickord.hale]').join('|'), 'stick|pilot:red|001|false');
  run('campCockpitTake(C, F.id, true); __tick(2);');
  is('2 and back: the same pick, the stick his', J('[campHalePicked(C), C.sel, lit(), sit()]').join('|'), 'true|all|001|stick');
  run('Wk(); const b = JSON.stringify(C.clickord.hale); campWingOrder(C, "fighters", "guard", null, "key"); campWingOrder(C, null, "attack", X.id, "key"); __tick(5);');
  is('3 the story\'s own orders to the whole wing (campWingOrder) do not fly him, W pressed or not', J('[oN(), oM(), sit()]').join('|'), 'attack|attack|stick');
  run('Wk(3); window.__r = campClickOrdHaleGive(C, { kind: "hostile", id: X.id, unit: X, x: X.x, y: X.y, name: "x" });');
  is('4 the story\'s own click order to him works while he is picked', J('[__r.ok, sit()]').join('|'), 'true|attack');
  quiet(g); }
{ const go = tune => { const { J, run } = mk('?preview=1', tune); run('for (let i = 0; i < 60 * 40; i++) __tick(1);'); return J('C.ships.map(u => [u.id, Math.round(u.x * 100), Math.round(u.y * 100), Math.round(u.hp * 100)].join(":")).join()'); };
  check('5 nobody presses W: 40 s of the mission are the same to the hundredth of a pixel with the switch on and off', go('') === go('CAMP.flags.halepick = false;')); }

console.log(failed ? `FAILED: ${failed} of ${n} checks` : `all ${n} checks passed`);
process.exit(failed ? 1 : 0);
