// smoke: left click selects, right click orders (card space-game-left-select-right-act): a left click on Hale's fighter, the cruiser or a wing pilot selects it and never orders; the selection stays for several orders; a right click (or Control + left) gives the selected ship its order by what is under the pointer through the click orders' own door; nothing selected, the right click is the old one; a flight key ends Hale's order; ?rclick=0 is the two left clicks again
// Run: node tests/camprclick.mjs   (exit code 1 on a failed check)
// Troy, 12 Dec 2026: "left click right click.. not clear what does what. the left click should be select right click.. act." The real rules (campStep at 60 a second) on the lane's missions 1.1 and 1.2.
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
function mk(mission = 0, addr = '?preview=1', tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ CAMP.flags.m1deploy = false; }`);   // THIS SUITE PINS THE ROWS AS THEY ARE WITH THE SWITCH OF 18 DEC 2026 OFF (?m1deploy=0, src/m1deploy.js): tests/m1deploy-rclick.mjs pins the right click as it is with that switch on (it orders only who is picked)
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${tune}
    const C = window.C = campNew(1, [], { seed: 3, mission: ${mission} }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    window.L = (x, y, z) => campClickOrdClick(C, x, y, z || 1, 'left');
    window.R = (x, y, z) => campClickOrdClick(C, x, y, z || 1, 'right');
    window.hale = () => (C.clickord && C.clickord.hale ? C.clickord.hale.kind : '');
    window.cru = () => (C.clickord && C.clickord.cruiser ? C.clickord.cruiser.kind : '');
    window.dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    __tick(360); window.F = C.cockpit ? C.by[C.cockpit.id] : null; window.c = C.carrier; window.T = C.by["freighter-t1"];
    window.N = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u !== F && u.hp > 0); }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}

console.log('A. the switch');
{ const { g, J } = mk();
  check('1 ON in the table, on the N panel (Systems) beside the click orders\' row, with its words', J('CAMP.flags.rclick') === true && J(`(() => { const i = CAMP_TUNE.rows.findIndex(r => r.id === 'clickord'), r = CAMP_TUNE.rows[i + 1]; return r.id === 'rclick' && r.kind === 'flag' && r.flag === 'rclick' && r.group === 'systems'; })()`) && J(`uiText('camp.ui.tune.row.rclick')`) === 'Left click selects, right click orders');
  check('2 on where the click orders are (the lane), and it is the lane: mission 1.1, Hale flown, a wing pilot out', J('[campRClickOn(C), campClickOrdOn(C), C.L.id, !!F, !!N]').join() === 'true,true,escort,true,true');
  check('3 off by ?rclick=0, by the flag, with the click orders off and on a page with no fleet orders', [mk(0, '?preview=1&rclick=0').J('campRClickOn(C)'), mk(0, '?preview=1', 'CAMP.flags.rclick = false;').J('campRClickOn(C)'), mk(0, '?preview=1&clickord=0').J('campRClickOn(C)'), mk(0, '', 'CAMP.cockpit.fleetq = 0;').J('campRClickOn(C)')].join() === 'false,false,false,false');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('B. LEFT selects, and never orders');
{ const { g, J, run } = mk();
  check('1 a left click on Hale\'s fighter selects him: no order, the ring is told, and the first selection says how to order (a trackpad: two fingers or Control + click)', J('(() => { const r = L(F.x + 2, F.y - 2), v = campClickOrdShow(C); return [r.used, r.ok, C.clickord.sel, v.sel, v.selUnit === F, hale(), /Control \\+ click/.test(r.say)]; })()').join() === 'true,true,hale,hale,true,,true');
  run('__tick(60 * 25);');
  check('2 25 s later he is still selected (no clock lets the selection go)', J('[C.clickord.sel, campClickOrdShow(C).sel]').join() === 'hale,hale');
  check('3 a left click on empty space with him selected: no order, no flag, nothing said, and the selection stands', J('(() => { const r = L(F.x + 900, F.y + 900); return [r.used, r.say, C.clickord.sel, hale(), !!C.wp, !!C.nav]; })()').join() === 'true,,hale,,false,false');
  check('4 a left click on a ship you protect or on a hostile is the old click\'s (it is held as the target), gives no order and keeps the selection', J('(() => { const X = campSpawn(C, "raider", F.x + 700, F.y); const a = L(T.x, T.y), b = L(X.x, X.y); X.hp = 0; return [a.used, b.used, C.clickord.sel, hale()]; })()').join() === 'false,false,hale,');
  check('5 a left click on the cruiser selects her instead; the words are "Cruiser selected"', J('(() => { const r = L(c.x, c.y - c.r * 0.5); return [r.used, C.clickord.sel, r.say, cru()]; })()').join() === 'true,cruiser,Cruiser selected,');
  check('6 a left click on the selected ship lets it go', J('(() => { const r = L(c.x, c.y - c.r * 0.5); return [r.used, C.clickord.sel]; })()').join() === 'true,');
  check('7 a left click on a wing pilot: Hale is let go and the click is the old one\'s, which makes that pilot WHO (the W key\'s own pick)', J('(() => { L(F.x, F.y); const r = L(N.x, N.y), h = campClickHit(C, N.x, N.y, 1); campClickAct(null, C, h, "left", 0); const s = campRClickSel(C); return [r.used, C.clickord.sel, h.kind, C.sel === CAMP_SELPILOT + N.squad, s.who, s.unit === N]; })()').join() === 'false,,pilot,true,pilot,true');
  check('8 selecting Hale puts WHO back on All pilots: there is one selection', J('(() => { L(F.x, F.y); const s = campRClickSel(C); return [C.sel === CAMP_SELALL, s.who, s.unit === F]; })()').join() === 'true,hale,true');
  check('9 the W key picking a pilot lets Hale go: the pilot is the selection', J('(() => { campSelHold(C, N.squad); const s = campRClickSel(C); return [C.clickord.sel, s.who]; })()').join() === ',pilot');
  check('10 campRClickClear: nothing is selected', J('(() => { const had = campRClickClear(C); return [had, campRClickSel(C), campRClickClear(C)]; })()').join() === 'true,,false');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('B2. the escorts of 1.1 can be guarded');
{ const { g, J } = mk();
  check('a wing pilot picked, a right click on either escort: he guards that one, by name, and flies with him', J(`(() => { campSelHold(C, N.squad); return C.ships.filter(u => u.kind === 'bodyguard').map(b => { const r = R(b.x, b.y), o = N.order; __tick(600); return [r.ok, r.verb, / (Vance|Blake)$/.test(r.say), o.type, o.at.id === b.id, dist(N, b) < 500].join(); }); })()`).join('|') === 'true,guard,true,guard,true,true|true,guard,true,guard,true,true');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('C. RIGHT orders Hale, and the selection stays');
{ const { g, J, run } = mk();
  check('1 nothing selected: a right click is not a click order (the old right click has it)', J('[R(T.x, T.y).used, R(F.x + 900, F.y + 900).used, hale()]').join() === 'false,false,');
  run('L(F.x, F.y); window.__r = R(T.x, T.y);');
  check('2 Hale selected, right on the transport: guard, in the order line\'s words; he is still selected', J('[__r.used, __r.ok, __r.verb, hale(), F.order.type, C.clickord.sel]').join() === 'true,true,guard,guard,guard,hale' && /\S+ {2}guard {2}Transport/.test(J('__r.say')), JSON.stringify(J('__r')));
  run('window.X = campSpawn(C, "raider", F.x + 900, F.y + 200); X.hp = X.maxHp = 150; window.__r = R(X.x, X.y);');
  check('3 a second order at once, with no new selection: right on a hostile is attack (the pilots\' own), and it is the target held', J('[__r.verb, hale(), F.order.type, F.order.target === X.id, C.tgt === X.id, C.clickord.sel]').join() === 'attack,attack,attack,true,true,hale');
  run('window.__keys = 0; for (let i = 0; i < 60 * 30 && X.hp > 0; i++) { __tick(1); const I = C.cockpit.input; if (I.thrust || I.turn || I.brake || I.fire || I.boost) __keys++; } __tick(2);');
  check('4 he kills it with no key of his stick written; the order is over and he is STILL selected', J('[X.hp > 0, __keys, hale(), C.clickord.sel]').join() === 'false,0,,hale');
  run('window.__r = R(F.x + 1500, F.y - 600); __tick(30);');
  check('5 right on empty space: he flies to the point (go)', J('[__r.verb, hale(), !!C.clickord.hale.to, C.clickord.sel]').join() === 'go,go,true,hale');
  run('C.cockpit.input.thrust = 1; __tick(1); window.__ev = C.events.slice(-8).map(e => e.type + ":" + (e.why || e.stage || "")); C.cockpit.input.thrust = 0;');
  check('6 a flight key ends his order on that tick ("Flying Hale"); he stays selected for the next one', J('[hale(), __ev.indexOf("clickord:stick") >= 0, C.clickord.sel]').join() === ',true,hale');
  check('7 right on himself: no order fits, nothing happens', J('(() => { const r = R(F.x, F.y); return [r.used, r.ok, hale()]; })()').join() === 'true,false,');
  run('window.__r = R(N.x, N.y);');
  check('8 right on a wing pilot: Hale guards that pilot', J('[__r.verb, hale(), C.clickord.hale.target === N.id]').join() === 'guard,guard,true');
  run('F.x = c.x + 1500; F.y = c.y; window.__r = R(c.x, c.y - 5); window.__h = C.fq.home; for (let i = 0; i < 60 * 40 && campDock0State(C) !== "deck"; i++) __tick(1);');
  check('9 right on the cruiser: he docks (the Q list\'s own way home), on the flight deck (src/campdock0.js), where the panel does not say he has the stick', J('[__r.verb, __h, campDock0State(C), C.fq.docked, campRClickDoing(C, campRClickSel(C) || { who: "hale" })]').join() === 'dock,dock,deck,false,');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const { g, J, run } = mk(1);
  run('window.RK = C.rocks.slice().sort((a, b) => dist(a, F) - dist(b, F))[0]; L(F.x, F.y); window.__r = R(RK.x, RK.y);');
  check('10 mission 1.2, right on a rock: he mines it (the pilots\' Mine), its field is held', J('[__r.verb, hale(), /^field-/.test(C.fsel), C.clickord.sel]').join() === 'mine,mine,true,hale', JSON.stringify(J('__r')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('D. RIGHT orders the cruiser');
{ const { g, J, run } = mk();
  run('F.x += 2500; L(c.x, c.y); window.__r = R(F.x, F.y);');
  check('1 the cruiser selected, right on Hale: she guards him (her autopilot\'s trip to his fighter); she is still selected', J('[__r.verb, cru(), C.nav.id === "ship:" + F.id, C.nav.click, C.clickord.sel]').join() === 'guard,guard,true,true,cruiser' && /^Cruiser {2}guard {2}\S+/.test(J('__r.say')));
  run('window.__r = R(T.x, T.y);');
  check('2 then right on the transport, no new selection: she guards it', J('[__r.verb, C.nav.ref, C.clickord.cruiser.target, C.clickord.sel]').join() === 'guard,freighter-t1,freighter-t1,cruiser');
  run('window.X = campSpawn(C, "gunship", c.x + 1800, c.y + 300); X.hp = X.maxHp = 300; X.hold = true; window.__r = R(X.x, X.y);');
  check('3 right on a hostile: attack (she closes to turret range)', J('[__r.verb, cru(), C.clickord.cruiser.target === X.id]').join() === 'attack,attack,true');
  run('X.hp = 0; __tick(3); window.P = { x: c.x + 2600, y: c.y + 900 }; window.__r = R(P.x, P.y);');
  check('4 right on empty space: the flag is set there and she flies to it (go)', J('[__r.verb, cru(), C.nav.kind, !!C.wp]').join() === 'go,go,wp,true');
  check('5 right on herself: nothing', J('(() => { const r = R(c.x, c.y); return [r.used, r.ok, cru()]; })()').join() === 'true,false,go');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const { g, J, run } = mk(1);
  run('window.RK = C.rocks.slice().sort((a, b) => dist(a, c) - dist(b, c))[0]; L(c.x, c.y); window.__r = R(RK.x, RK.y);');
  check('6 mission 1.2, right on a rock: she flies to it (mine)', J('[__r.verb, C.nav.kind, C.nav.ref === RK.id]').join() === 'mine,rock,true', JSON.stringify(J('__r')));
}

console.log('D2. RIGHT on empty space with a WING PILOT selected: go there');
{ const { g, J, run } = mk();
  run('campSelHold(C, N.squad); window.M = C.ships.find(u => u.team === "earth" && u.kind === "fighter" && u !== F && u !== N && u.hp > 0); window.P = { x: N.x + 900, y: N.y - 500 }; window.__o = JSON.stringify(M.order); window.__r = R(P.x, P.y);');
  check('1 the pilot picked by the W key, right on empty space: he is sent to that spot by the pilots\' own Hold (the order Hale\'s go is), and only he', J('[__r.used, __r.ok, __r.verb, N.order.type, N.order.at.x === Math.round(P.x), N.order.at.y === Math.round(P.y), JSON.stringify(M.order) === __o, hale()]').join() === 'true,true,go,hold,true,true,true,', JSON.stringify(J('[__r, N.order]')));
  check('2 the toast names him and the point, as Hale\'s go does; he stays the selection', /^\S+ {2}\S+/.test(J('__r.say')) && J('__r.say').indexOf(J('campRClickSel(C).name')) === 0 && J('campRClickSel(C).unit === N'), J('__r.say'));
  check('3 the picture: the same dashed line and cross as a go (one row of the click orders\' own list, kind go, from him to the point)', J('(() => { const l = campClickOrdShow(C).list; return [l.length, l[0].who, l[0].kind, l[0].unit === N, l[0].to.x === N.order.at.x, l[0].to.r, l[0].at === C.t]; })()').join() === '1,pilot,go,true,true,0,true');
  run('for (let i = 0; i < 60 * 25; i++) __tick(1);');
  check('4 he flies there and holds: within 160 px of the spot 25 s on, slow (under 40 px/s), the order and its line still standing', J('[dist(N, P) < 160, Math.hypot(N.vx, N.vy) < 40, N.order.type, campClickOrdShow(C).list.length]').join() === 'true,true,hold,1', JSON.stringify(J('[dist(N, P), Math.hypot(N.vx, N.vy)]')));
  run('window.P2 = { x: N.x - 700, y: N.y + 300 }; window.__r = R(P2.x, P2.y);');
  check('5 a second right click, no new selection: the new spot replaces the old (one line)', J('[__r.verb, N.order.at.x === Math.round(P2.x), campClickOrdShow(C).list.length, campClickOrdShow(C).list[0].to.x === Math.round(P2.x)]').join() === 'go,true,1,true');
  run('window.X = campSpawn(C, "gunship", N.x + 600, N.y); X.hp = X.maxHp = 1e6; X.hold = true; window.__r = R(X.x, X.y);');
  check('6 right on a THING with a pilot selected keeps its meaning: not a click order (the old order key\'s click), and no go', J('[__r.used, N.order.type]').join() === 'false,hold');
  run("campFleetQDo(C, 'go', 'key'); __tick(2);");
  check('7 another order (the fleet re-formed by Q 1) ends it: he guards the cruiser again and the line is gone', J('[N.order.type, campClickOrdShow(C).list.length, Object.keys(C.clickord.wing).length]').join() === 'guard,0,0');
  run('campSelClear(C); window.__a = R(P.x, P.y);');
  check('8 nobody selected: a right click on empty space is the old click, as before', J('[__a.used, N.order.type]').join() === 'false,guard');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
  const off = mk(0, '?preview=1&winggo=0'), fl = mk(0, '?preview=1', 'CAMP.flags.winggo = false;');
  check('9 ?winggo=0 and the flag off: the right click with a pilot selected is the old order key\'s, exactly (not used, no order written)', [off, fl].map(m => m.J('(() => { campSelHold(C, N.squad); const o = JSON.stringify(N.order), r = R(N.x + 900, N.y - 500); return [r.used, JSON.stringify(N.order) === o, !C.clickord.wing]; })()').join()).join(' ') === 'false,true,true false,true,true');
  check('10 ON in the table (CAMP.flags.winggo)', J('CAMP.flags.winggo') === true);
}

console.log('E. Control + left is the right click; the browser\'s menu; the old way back');
{ const drag = readFileSync(ROOT + '/src/campdrag.js', 'utf8'), scene = readFileSync(ROOT + '/src/campaignscene.js', 'utf8');
  check('1 the pointer code turns a Control + left press into the right click, at once and with no drag, only while the switch is on', /if \(p\.event && p\.event\.ctrlKey && typeof campRClickOn === 'function' && campRClickOn\(s\.camp\) && campDragCanStart\(s, campPX\(p\), campPY\(p\)\)\) \{ shipClick\(campPX\(p\), campPY\(p\), 'right'\); return; \}/.test(drag));
  check('2 the browser\'s menu is off for the game (the right click is the order)', /s\.input\.mouse\.disableContextMenu\(\)/.test(drag));
  check('3 the scene hands every click, left or right, to the click orders first', /campClickOrdClick\(C, w\.x, w\.y, cam\.zoom, button\)/.test(scene));
  const off = mk(0, '?preview=1&rclick=0');
  check('4 ?rclick=0: two left clicks give the order and the pick is over; a right click is never a click order; a pick ends after ten seconds', off.J('(() => { L(F.x, F.y); const a = R(T.x, T.y).used, r = L(T.x, T.y), s = C.clickord.sel; L(F.x, F.y); __tick(60 * 10 + 6); return [a, r.verb, hale(), s, campClickOrdShow(C).sel]; })()').join() === 'false,guard,guard,,');
  check('5 ?rclick=0: nothing is selected for the panel', off.J('campRClickSel(C)') === null);
}

console.log('F. the words');
{ const { J } = mk();
  check('1 the key table\'s mouse row and the Controls tab say it short: left selects, right orders', J(`controlsGroup('campaign').rows.some(r => r.k.join() === 'Click' && r.t === 'Left click: select. Right click: order.')`) && J(`uiText('scr.ctl.campaign.10')`) === 'Left: select. Right: order');
  check('2 the hint names the trackpad\'s two ways', /two fingers, or Control \+ click/.test(J(`uiText('camp.sel.hint')`)));
}

console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
