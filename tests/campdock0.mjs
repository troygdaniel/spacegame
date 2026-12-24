// smoke: ONE BUTTON DOCKING (section O; Troy, 15 Dec 2026): 0 docks Hale, the crew does the rest, 0 or Up launches him. Sections A to N, the old way (CAMP.flags.dockone off): key 0, Hale's menu for the cruiser (Troy, 14 Dec 2026): 0 opens a menu and Enter confirms the lit row (Up, Down move it; Esc, a flight key or 0 closes it; Enter is not the order key meanwhile); on her he is drawn a fifth of her length; Request docking, the clearance, the autopilot with gas jets, the landing on the FLIGHT DECK (his shield fills there), Launch or Lower to hangar; the lift (his own sprite sinking into her hull: nothing is drawn on the cruiser); the HANGAR (the fleet's docked state) with Refuel, Rearm and repair, Raise to flight deck; the view held in through all of it and given back after the launch; the right click and the Q list's Dock land him on the same deck, and an order of the Q list out of the hangar goes by the lift and the deck; his hull is mended only in the hangar; 7 8 9 are no keys; ?dock0=0 is the old way
// Run: node tests/campdock0.mjs   (exit code 1 on a failed check)
// The real rules (campStep at 60 a second) on the lane's mission 1.1. Pure: no browser.
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1', tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; CAMP.flags.m1deploy = false; /* the switch of 18 Dec 2026 is off here (src/m1deploy.js): this suite's long walk runs through Mission 1's ambush as it was */ CAMP.flags.dockone = false; window.__zoomOn = CAMPDOCK0.zoom.on; CAMPDOCK0.zoom.on = 1; ${tune}
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    window.said = () => C.events.filter(e => e.type === 'dock0' && e.key).map(e => e.key);
    window.until = (f, max) => { let i = 0; for (; i < max && !f(); i++) __tick(1); return i; };
    window.St = () => campDock0State(C);
    window.K = code => campDock0KeyCode(C, code);
    window.menu = () => { const M = campDock0Menu(C); return M ? M.where + ':' + M.rows.map(r => r.id + (r.state === 'sel' ? '*' : r.state === 'done' ? '+' : '')).join() : ''; };
    window.Fl = () => campCockpitFlown(C);
    window.oo = () => { K('Digit0'); return K('Enter'); };
    __tick(360); window.F = C.cockpit ? C.by[C.cockpit.id] : null; window.c = C.carrier;
    window.far = d => { const f = Fl(); f.x = c.x + d; f.y = c.y + 60; f.vx = c.vx || 0; f.vy = c.vy || 0; C.events.length = 0; };
    window.land = () => { far(700); oo(); until(() => St() === 'deck', 3600); __tick(2); C.events.length = 0; }; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}

console.log('A. the key and the switch');
{ const { g, J } = mk();
  check('1 the key table: 0 (Digit0, Numpad0) and nothing else has those codes; 7, 8 and 9 are no keys of ours (no dockfuel, dockarm, docklower)', J('[CAMP_KEYS.dock0.k, CAMP_KEYS.dock0.codes.join(), Object.keys(CAMP_KEYS).filter(k => k !== "dock0" && CAMP_KEYS[k].codes.some(x => x === "Digit0" || x === "Numpad0")).length, !CAMP_KEYS.dockfuel && !CAMP_KEYS.dockarm && !CAMP_KEYS.docklower, Object.keys(CAMP_KEYS).some(k => CAMP_KEYS[k].codes.some(x => /^(Digit|Numpad)[789]$/.test(x)))]').join('|') === '0|Digit0,Numpad0|0|true|false');
  check('2 the keys page has its row, read from the table, with its short word on the Controls tab', J(`(() => { const rows = controlsGroup('campaign').rows, i = rows.findIndex(r => r.k.join() === '0'); return [i === rows.length - 1, rows[i].t.length <= 36, rows[i].sub, uiText('scr.ctl.campaign.' + i)]; })()`).join('|') === "true|true|FLY AND FIRE|Dock, launch Hale") && J(`controlsGroup('campaign').rows.some(r => r.t === "Hale's cruiser menu; Enter confirms")`);
  check('3 ON in the table (CAMP.flags.dock0) on the lane; Hale is flying', J('[CAMP.flags.dock0, campDock0On(C), !!F, St()]').join() === 'true,true,true,');
  check('4 off by ?dock0=0, by the flag, and where the fleet orders are off: the key is not used and no menu opens', [mk('?preview=1&dock0=0').J('[campDock0On(C), K("Digit0").used, campDock0MenuOpen(C)]').join(), mk('?preview=1', 'CAMP.flags.dock0 = false;').J('[campDock0On(C), K("Digit0").used]').join(), J('(() => { CAMP.cockpit.fleetq = 0; const r = [campDock0On(C), K("Digit0").used]; CAMP.cockpit.fleetq = 1; return r; })()').join()].join('|') === 'false,false,false|false,false|false,false');
  check('5 every word is in the content tables, shown only; the names are exactly Flight deck, Hangar, Lower to hangar, Raise to flight deck', J(`['ask','clear.1','clear.2','clear.3','far','lapse','cancel.stick','cancel.key','deck','hangar','raised','say.lower','say.raise','say.fuel','say.arm','say.launch','menu.request','menu.cancel','menu.keep','menu.abort','menu.launch','menu.lower','menu.fuel','menu.arm','menu.raise','head.flight','head.approach','head.deck','head.lift','head.hangar','hint.menu','hint.open','hint.asked','hint.cleared','hint.flying','hint.cancelled','hint.landing','hint.lowering','hint.raising','hint.run'].every(k => typeof UI_TEXT['dock0.' + k] === 'string' && uiText('dock0.' + k, { key: '0', step: 'x' }).indexOf('{') < 0 && !!voicePackFamily('dock0.' + k) && !!voicePackFamily('dock0.' + k).why)`) === true && J('[uiText("dock0.head.deck"), uiText("dock0.head.hangar"), uiText("dock0.menu.lower"), uiText("dock0.menu.raise")]').join('|') === 'FLIGHT DECK|HANGAR|Lower to hangar|Raise to flight deck');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('B. the menu in flight, and the request');
{ const { g, J, run } = mk();
  run('far(900); window.__r = K("Digit0");');
  check('1 0 in flight opens the menu: Request docking (lit) / Cancel; nothing is asked yet', J('[__r.used, __r.menu, menu(), St(), campDock0MenuOpen(C)]').join('|') === 'true|true|flight:request*,cancel||true');
  check('2 the panel: CRUISER, the two rows with the lit one, and the keys', J('(() => { const M = campDock0Panel(C); return [M.head, M.rows.map(r => r.text + ":" + r.state).join(), M.hint]; })()').join('|') === 'CRUISER|Request docking:sel,Cancel:open|Enter: confirm   Up, Down: choose   Esc: close');
  check('3 Down moves the highlight (and wraps), Up moves it back; the keys are used', J('(() => { const a = K("ArrowDown"); const m1 = menu(); K("ArrowDown"); const m2 = menu(); K("ArrowDown"); K("ArrowUp"); return [a.used, m1, m2, menu()]; })()').join('|') === 'true|flight:request,cancel*|flight:request*,cancel|flight:request*,cancel');
  check('4 Esc closes it (used: no pause card); with no menu Esc and the arrows are not ours', J('[K("Escape").used, menu(), K("Escape").used, K("ArrowUp").used, St()]').join('|') === 'true||false|false|');
  check('5 a flight key closes it and still flies (not used)', J('(() => { K("Digit0"); const r = K("ArrowLeft"); return [r.used, r.closed, menu()]; })()').join('|') === 'false|true|');
  check('6 Cancel confirmed: nothing happens; a menu nobody touches closes by itself', J('(() => { K("Digit0"); K("ArrowDown"); const r = K("Enter"); const a = [r.did, r.ok, St(), menu()].join(); K("Digit0"); __tick(Math.ceil(CAMPDOCK0.menuMs / 1000 * 60) + 3); return a + "|" + menu(); })()') === 'cancel,true,,|');
  run('far(5000); window.__r = oo();');
  check('7 0 then 0 too far from the cruiser: she says so and nothing starts', J('[__r.did, __r.ok, St(), said().join()]').join('|') === 'request|false||dock0.far');
  run('far(900); window.__r = oo();');
  check('8 0 then 0 near her: ASKED, in Hale\'s words; the stick is still his', J('[__r.did, __r.ok, St(), said().join(), C.fq.home, menu()]').join('|') === 'request|true|asked|dock0.ask||');
  run('__tick(50);');
  check('9 CLEARED by Arjun after CAMPDOCK0.answer ms, and with no flight key down the autopilot has him: FLYING (the fleet orders\' own way home)', J('[said().join(), St(), C.fq.home]').join('|') === 'dock0.ask,dock0.clear.1|flying|dock');
  check('10 on the way 0 opens Continue approach (lit) / Break off; 0 0 keeps going', J('(() => { K("Digit0"); const m = menu(); const r = K("Enter"); return [m, r.did, St(), C.fq.home]; })()').join('|') === 'approach:keep*,abort|keep|flying|dock');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('C. the landing on the flight deck');
{ const { g, J, run } = mk();
  run('far(900); oo(); __tick(50); window.__kinds = {}; window.__max = 0; window.__n = until(() => { const p = campDock0Puffs(C); p.forEach(q => { __kinds[q.kind] = 1; }); __max = Math.max(__max, p.length); return St() === "landing"; }, 3600);');
  check('1 the way home ends in a LANDING, not in the bay: he is alive, in his seat, not docked; the gas jets were drawn on the way (turn and settle)', J('[St(), C.fq.docked, Fl() === F, F.hp > 0, !F.docked, C.fq.home, !!__kinds.turn, !!__kinds.settle, __max <= 10, __n < 3600]').join() === 'landing,false,true,true,true,,true,true,true,true', JSON.stringify(J('[St(), __kinds, __n]')));
  check('2 the deck spot is on the cruiser\'s hull, a little aft of her middle, turned with her; it is a place, not a picture (no size, no lamp, no door)', J('(() => { const P = campDock0Pad(C), dx = P.x - c.x, dy = P.y - c.y, fw = dx * Math.cos(c.rot) + dy * Math.sin(c.rot), rt = -dx * Math.sin(c.rot) + dy * Math.cos(c.rot); return [fw < 0 && fw > -CAMP.bay.dockAt, Math.abs(rt) < 1e-6, P.rot === c.rot, P.on, P.sink, Object.keys(P).sort().join("/")]; })()').join() === 'true,true,true,true,0,id/on/rot/sink/x/y');
  run('window.__j = 0; window.__n = until(() => { __j = Math.max(__j, campDock0Puffs(C).filter(q => q.kind === "settle").length); return St() === "deck"; }, 200); __tick(2);');
  check('3 he is eased onto the pad in CAMPDOCK0.landMs with the four corner jets: ON THE DECK, on the pad, at her speed, his nose with hers; Arjun says so', J('(() => { const P = campDock0Pad(C); return [St(), __n <= Math.ceil(CAMPDOCK0.landMs / 1000 * 60) + 2, __j, Math.hypot(F.x - P.x, F.y - P.y) < 0.01, Math.abs(F.vx - c.vx) < 1e-6, Math.abs(campAimWrap(F.rot - c.rot)) < 1e-6, said().slice(-1)[0], C.fq.docked]; })()').join() === 'deck,true,4,true,true,true,dock0.deck,false', JSON.stringify(J('[St(), __n, __j, said()]')));
  run('C.cockpit.input.thrust = 1; C.cockpit.input.turn = 1; C.cockpit.input.fire = true; window.__b = C.bullets.length; __tick(60);');
  check('4 on the deck the stick does nothing: a second of thrust, turn and fire and he is still on the pad, carried by the cruiser', J('(() => { const P = campDock0Pad(C); return [St(), Math.hypot(F.x - P.x, F.y - P.y) < 0.01, Math.abs(campAimWrap(F.rot - c.rot)) < 1e-6]; })()').join() === 'deck,true,true');
  run('C.cockpit.input.thrust = 0; C.cockpit.input.turn = 0; C.cockpit.input.fire = false;');
  check('5 the panel on the deck: FLIGHT DECK and "0: options"', J('(() => { const M = campDock0Panel(C); return [M.head, M.rows.length, M.hint]; })()').join('|') === 'FLIGHT DECK|0|0: options');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('D. the stick back on the way in');
{ const { g, J, run } = mk();
  run('far(1500); oo(); __tick(50); __tick(30);');
  run('C.cockpit.input.turn = C.cockpit.input.turn > 0 ? -1 : 1; __tick(2);');
  check('1 a flight key while it flies him: CANCELLED, the way home is over, Arjun says the stick is his', J('[St(), C.fq.home, C.fq.docked, said().slice(-1)[0], campDock0Puffs(C).length]').join('|') === 'cancelled||false|dock0.cancel.stick|0');
  run('C.cockpit.input.turn = 0; __tick(120);'); check('2 a moment later nothing stands, and 0 0 asks again', J('St()') === '' && J('(() => { oo(); return St(); })()') === 'asked');
  run('C.cockpit.input.thrust = 1; __tick(60);');
  check('3 cleared with a flight key held: the autopilot WAITS for his hand to leave the stick', J('[St(), C.fq.home]').join('|') === 'cleared|');
  run('C.cockpit.input.thrust = 0; __tick(2);'); check('4 the key let go: it has him', J('[St(), C.fq.home]').join('|') === 'flying|dock');
  run('K("Digit0"); K("ArrowDown"); window.__r = K("Enter");');
  check('5 the menu\'s Break off: cancelled in Hale\'s words, the stick his', J('[__r.did, __r.ok, St(), C.fq.home, said().slice(-1)[0]]').join('|') === 'abort|true|cancelled||dock0.cancel.key');
  run('__tick(120); far(1200); oo(); C.cockpit.input.thrust = 1; __tick(60); __tick(Math.ceil(CAMPDOCK0.release / 1000 * 60) + 5);');
  check('6 a key held past CAMPDOCK0.release: the clearance lapses', J('[said().slice(-1)[0], C.fq.home, C.fq.docked]').join('|') === 'dock0.lapse||false');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('E. the deck: his shield fills, and Launch');
{ const { g, J, run } = mk();
  check('1 his fighter carries the small shield here (the lane)', J('[campFShieldOn(C, F), CAMP.fshield.max > 0, CAMPDOCK0.deck.shield > 1]').join() === 'true,true,true');
  run('F.fsh = 0; F.fshHitAt = C.t; __tick(60); window.__air = F.fsh; land(); F.fsh = 0; F.fshHitAt = C.t; F.hp = F.maxHp * 0.5; window.__hp = F.hp; __tick(60); window.__deck = F.fsh;');
  check('2 ON THE DECK HIS SHIELD FILLS: with no wait after a hit, at CAMPDOCK0.deck.shield times its rate in flight (a second on the deck gives what the table says; a second in flight just after a hit gave none)', J('[__air, Math.abs(__deck - Math.min(campFShieldMax(C, F), CAMP.fshield.rate * CAMPDOCK0.deck.shield)) < 0.5, __deck > 0]').join() === '0,true,true', JSON.stringify(J('[__air, __deck, CAMP.fshield]')));
  check('3 the deck gives the shield and nothing else: the benefit leaves his hull as it is (the hull and the guns need the hangar; the old slow mend beside the cruiser is its own rule, untouched), and the shield stops at its top', J('(() => { F.fsh = 0; const h = F.hp; campDock0DeckBenefit(C, F, 1); const same = F.hp === h; __tick(600); return [same, F.fsh === campFShieldMax(C, F)]; })()').join() === 'true,true', JSON.stringify(J('[F.hp, __hp, F.fsh]')));
  check('4 the benefit is one function, called only on the deck: a full shield takes nothing', J('(() => { F.fsh = campFShieldMax(C, F); return campDock0DeckBenefit(C, F, 1); })()') === 0);
  run('C.events.length = 0; window.__r1 = K("Digit0"); window.__m = menu(); window.__r2 = K("Enter"); __tick(1);');
  check('5 0 on the deck: Launch (lit) / Lower to hangar; 0 again LAUNCHES: he is out, moving off along her nose, the stick his, Arjun says so', J('(() => { const sp = (F.vx - c.vx) * Math.cos(c.rot) + (F.vy - c.vy) * Math.sin(c.rot); return [__m, __r2.did, __r2.ok, St(), sp > 60, C.fq.docked, Fl() === F, said().join()]; })()').join('|') === 'deck:launch*,lower|launch|true|out|true|false|true|dock0.say.launch');
  check('6 the jets of the lift-off: the four corner jets first, and two from his tail', J('(() => { const k = {}; for (let i = 0; i < 25; i++) { campDock0Puffs(C).forEach(q => { k[q.kind] = (k[q.kind] || 0) + 1; }); __tick(1); } return [k.settle > 0, k.out > 0]; })()').join() === 'true,true');
  run('C.cockpit.input.thrust = 1; __tick(120);');
  check('7 two seconds on the stick flies him, nothing stands, no jet, no panel', J('(() => { const P = campDock0Pad(C); return [St(), Math.hypot(F.x - P.x, F.y - P.y) > 60, campDock0Puffs(C).length, campDock0Panel(C)]; })()').join('|') === '|true|0|');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('F. the lift and the hangar');
{ const { g, J, run } = mk();
  run('land(); window.__sh0 = C.shield; K("Digit0"); K("ArrowDown"); window.__r = K("Enter"); __tick(1);');
  check('1 Lower to hangar: LOWERING, he is still on the pad and alive; no menu opens while the lift moves', J('[__r.did, __r.ok, St(), F.hp > 0, C.fq.docked, K("Digit0").ok, menu(), said().join()]').join('|') === 'lower|true|lowering|true|false|false||dock0.say.lower');
  check('2 one top-down shot, nothing drawn on her: HE sinks into her hull, his own sprite smaller and fading, kept over her picture', J('(() => { const a = campDock0Sprite(C); __tick(Math.round(CAMPDOCK0.sinkMs / 1000 * 60 / 2)); const b = campDock0Sprite(C), bs = campDock0Pad(C).sink; __tick(Math.round(CAMPDOCK0.sinkMs / 1000 * 60 / 2) - 3); const c2 = campDock0Sprite(C); return [a.id === F.id, a.lift > 0.98 && a.alpha > 0.98 && a.over, bs > 0.3 && bs < 0.7, b.lift < a.lift && b.alpha < a.alpha && b.alpha > 0.2, c2.lift < b.lift && c2.alpha < 0.1 && c2.lift >= 1 - CAMPDOCK0.pad.shrink - 1e-9, St()]; })()').join() === 'true,true,true,true,true,lowering');
  run('window.__n = until(() => St() === "hangar", 200); __tick(2);');
  check('3 then he is in the HANGAR, which is the fleet\'s docked state: the fighter aboard, his sprite no longer ours, the deck says so; the lift took sinkMs', J('(() => { const P = campDock0Pad(C); return [St(), C.fq.docked, F.docked, !C.cockpit, P.sink, campDock0Sprite(C), P.on, said().slice(-1)[0], campDock0Holds(C), __n <= 10]; })()').join() === 'hangar,true,true,true,1,,false,dock0.hangar,true,true', JSON.stringify(J('[St(), __n, said()]')));
  run('C.shield = 1; C.carrier.hp = C.carrier.maxHp * 0.5; __tick(60);');
  check('4 what the docked state did hangs off the hangar: the cruiser\'s shield and hull refill there', J('[C.shield > 1, C.carrier.hp > C.carrier.maxHp * 0.5]').join() === 'true,true');
  run('C.input.thrust = 1; C.input.turn = 1; C.input.fire = true; __tick(30); C.input.thrust = 0; C.input.turn = 0; C.input.fire = false; __tick(2);');
  check('5 a flight key (and the gun) does not launch him from the hangar', J('[C.fq.docked, !C.cockpit]').join() === 'true,true');
  run('C.events.length = 0; K("Digit0"); window.__m = menu();');
  check('6 0 in the hangar: Refuel (lit) / Rearm and repair / Raise to flight deck; the panel says HANGAR', J('[__m, campDock0Panel(C).head, campDock0Panel(C).rows.map(r => r.text).join()]').join('|') === 'hangar:fuel*,arm,raise|HANGAR|Refuel,Rearm and repair,Raise to flight deck');
  run('window.__r = K("Enter"); window.__busy = K("Digit0").ok; window.__k = until(() => C.dock0.did.fuel, 120); __tick(1);');
  check('7 0 again refuels (under a second; 0 during it opens nothing); the deck says so; then 0 lights Rearm and repair, Refuel ticked', J('(() => { K("Digit0"); return [__r.did, __busy, __k < 60, said().join(), menu()]; })()').join('|') === 'fuel|false|true|dock0.say.fuel|hangar:fuel+,arm*,raise');
  run('K("Enter"); until(() => C.dock0.did.arm, 120); __tick(1); K("Digit0"); window.__m = menu(); K("Escape");');
  check('8 rearmed: 0 now lights Raise to flight deck; with the menu shut the panel still shows both ticked', J('[__m, campDock0Panel(C).rows.map(r => r.text + ":" + r.state).join(), campDock0Panel(C).hint]').join('|') === 'hangar:fuel+,arm+,raise*|Refuel:done,Rearm and repair:done|0: options');
  run('C.events.length = 0; window.__r = oo(); __tick(1);');
  check('9 0 0: RAISING. He is out of the docked state, alive at the deck spot, down in the hull (faded out); he comes up: bigger and clearer', J('(() => { const f = Fl(), a = campDock0Pad(C), onPad = Math.hypot(f.x - a.x, f.y - a.y) < 0.01, sa = campDock0Sprite(C); __tick(Math.round(CAMPDOCK0.sinkMs / 1000 * 60 / 2)); const sb = campDock0Sprite(C); return [__r.did, St(), C.fq.docked, !!f && f.hp > 0, onPad, a.sink > 0.95 && sa.alpha < 0.05, sb.alpha > 0.3 && sb.alpha < 0.7 && sb.lift > sa.lift, sb.id === f.id, said()[0]]; })()').join() === 'raise,raising,false,true,true,true,true,true,dock0.say.raise', JSON.stringify(J('[St(), campDock0Pad(C), said()]')));
  run('until(() => St() === "deck", 200); __tick(1);');
  check('10 and he is on the FLIGHT DECK again with its menu; 0 then Enter launches him', J('(() => { const P = campDock0Pad(C); K("Digit0"); const m = menu(); const r = K("Enter"); __tick(1); return [said().slice(-1)[0] === "dock0.say.launch", P.sink, campDock0Sprite(C).sink, m, r.did, St(), !!Fl(), C.fq.docked]; })()').join('|') === 'true|0|0|deck:launch*,lower|launch|out|true|false');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('G. the view: in on the dock, held through all of it, and back after the launch');
{ const { g, J, run } = mk();
  check('0 as it ships the close view is off: the simple docking, his own zoom all the way (Troy, 16 Dec 2026)', J('__zoomOn') === 0 && J('(() => { const a = C.dock0; C.dock0 = { st: "deck" }; CAMPDOCK0.zoom.on = 0; const z = campDock0Zoom(C, 0.3); CAMPDOCK0.zoom.on = 1; C.dock0 = a; return z; })()') === 0);
  check('1 nothing asked: the view is his own', J('campDock0Zoom(C, 0.3)') === 0);
  run('far(2000); oo(); __tick(50); window.__z0 = campDock0Zoom(C, 0.05); window.__zo = campDock0Zoom(C, 0.9); F.x = c.x + 300; F.y = c.y; window.__z1 = campDock0Zoom(C, 0.05);');
  check('2 while the autopilot flies him in: closer as he nears, never further out than his own zoom', J('[St() === "flying", __z0 > 0.05 && __z0 < __z1, __z1 <= CAMPDOCK0.zoom.max, __zo]').join() === 'true,true,true,0', JSON.stringify(J('[__z0, __z1, __zo]')));
  check('3 HELD at the closest through the landing, the deck, the lift down, the hangar, the lift up and the deck again; through the launch until he is clear; then his own', J('(() => { const Z = () => campDock0Zoom(C, 0.3), out = []; until(() => St() === "landing", 3600); out.push(St() + Z()); until(() => St() === "deck", 200); out.push(St() + Z()); K("Digit0"); K("ArrowDown"); K("Enter"); __tick(5); out.push(St() + Z()); until(() => St() === "hangar", 200); __tick(30); out.push(St() + Z()); K("Digit0"); K("ArrowUp"); K("Enter"); __tick(5); out.push(St() + Z()); until(() => St() === "deck", 200); out.push(St() + Z()); oo(); __tick(30); out.push(St() + Z()); __tick(120); out.push(St() + Z()); return out; })()').join() === 'landing1.3,deck1.3,lowering1.3,hangar1.3,raising1.3,deck1.3,out1.3,0');
  check('4 the ease: from his zoom toward the dock\'s, most of the way in a second, never past it', J('(() => { const Z = {}; let w = 0.335, at1 = 0; for (let i = 0; i < 120; i++) { w = campDock0ZoomEase(Z, 1.3, w, 1000 / 60); if (i === 59) at1 = w; } return [Z.back, at1 > 1.2 && at1 < 1.3, w <= 1.3 && w > 1.29]; })()').join() === '0.335,true,true');
  check('5 after the launch it eases back and ends on his own zoom exactly, then leaves the camera alone', J('(() => { const Z = {}; let w = 0.5; for (let i = 0; i < 90; i++) w = campDock0ZoomEase(Z, 1.3, w, 1000 / 60); let k = 0, r = w; while (Z.on && k < 600) { r = campDock0ZoomEase(Z, 0, w, 1000 / 60); if (r != null) w = r; k++; } return [w, Z.on, k < 240, campDock0ZoomEase(Z, 0, w, 16)]; })()').join('|') === '0.5|false|true|');
  check('6 a zoom key he presses meanwhile is his: the view is let go at once and nothing is put back after', J('(() => { const Z = {}; let w = 0.5; for (let i = 0; i < 30; i++) w = campDock0ZoomEase(Z, 1.3, w, 1000 / 60); const a = campDock0ZoomEase(Z, 1.3, 0.8, 16), b = campDock0ZoomEase(Z, 1.3, 0.8, 16), c2 = campDock0ZoomEase(Z, 0, 0.8, 16); return [a, b, c2, Z.on]; })()').join('|') === '|||false');
  check('7 with ?dock0=0 there is no view of ours', mk('?preview=1&dock0=0').J('(() => { C.dock0 = { st: "deck" }; return campDock0Zoom(C, 0.3); })()') === 0);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('I. the picture: nothing on the cruiser, and the panel clear of his bars');
{ const { g, J, run } = mk();
  check('1 no pad, no door: the file has no such drawing (no campDock0Doors, no pad or lift layer), and what it draws in the world is a list of jets only', J('[typeof campDock0Doors, typeof campDock0DrawList, Object.keys(CAMPDOCK0DRAW).filter(k => /pad(Depth)?$|door|plate|rim|lamp|seam|lift/i.test(k) && k !== "pad").join()]').join('|') === 'undefined|function|');
  run('window.__shapes = {}; window.__see = () => campDock0DrawList(C).forEach(q => { __shapes[q.shape] = 1; }); far(700); oo(); until(() => { __see(); return St() === "deck"; }, 3600); for (let i = 0; i < 30; i++) { __tick(1); __see(); } window.__deck = campDock0DrawList(C).length; K("Digit0"); K("ArrowDown"); K("Enter"); until(() => { __see(); return St() === "hangar"; }, 300); for (let i = 0; i < 30; i++) { __tick(1); __see(); } window.__hang = campDock0DrawList(C).length; K("Digit0"); K("ArrowUp"); K("Enter"); until(() => { __see(); return St() === "deck"; }, 300); oo(); for (let i = 0; i < 120; i++) { __tick(1); __see(); }');
  check('2 through the whole of it (approach, landing, deck, lift down, hangar, lift up, launch) every shape drawn in the world is a gas jet on his hull; sitting on the deck and in the hangar NOTHING is drawn', J('[Object.keys(__shapes).join(), __deck, __hang, St()]').join('|') === 'jet|0|0|');
  check('3 the panel stands above the bar block of the ship he flies (and the target\'s bars under it) and never touches either, at every bar size and with 0 to 4 rows', J('(() => { const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h, bad = [], was = CAMP.healthbars.size; [0.5, 1, 1.4, 2].forEach(sz => { CAMP.healthbars.size = sz; const G = campHealthGeom(sz, "left"), B = { x: G.x - 4, y: G.y - 4, w: G.w + 8, h: G.h + 8 }, T = typeof campTBarsGeom === "function" ? campTBarsGeom(sz) : null; [0, 1, 2, 3, 4].forEach(n => { const R = campDock0PanelRect(n); if (hit(R, B) || (T && hit(R, T)) || R.y + R.h > G.y - 8 || R.y < 0 || R.x < 0 || R.x + R.w > W) bad.push(sz + ":" + n); }); }); CAMP.healthbars.size = was; return bad.join(); })()') === '');
  check('3b the box is wide enough for the line of keys of the menu (13 px monospace, 8 px a letter) and for its padding', J('campDock0PanelRect(3).w - 2 * (CAMPDOCK0DRAW.pad + 4) >= 8 * uiText("dock0.hint.menu", { key: "0" }).length'), J('[campDock0PanelRect(3).w, uiText("dock0.hint.menu", { key: "0" }).length]'));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('J. Enter confirms, 0 does not; Enter is not the order key while the menu is up; he is drawn small on her');
{ const { g, J, run } = mk();
  run('far(900); K("Digit0"); window.__a = menu(); window.__z = K("Digit0");');
  check('1 0 opens the menu; 0 again does NOT confirm: it closes it, and nothing is asked', J('[__a, __z.used, __z.closed, __z.did === undefined, menu(), St(), said().length]').join('|') === 'flight:request*,cancel|true|true|true|||0');
  check('2 Enter with no menu is not ours (it is the order key, as ever); with the menu up it is used by the menu, so the scene gives no order', J('(() => { const a = K("Enter").used, b = K("NumpadEnter").used; K("Digit0"); const r = K("Enter"); return [a, b, r.used, r.did, r.ok, St(), menu()]; })()').join('|') === 'false|false|true|request|true|asked|');
  check('3 the scene asks key 0 before the lists and the order key, and the key table still has Enter as the order and Z as the missile', J('[CAMP_KEYS.order.codes.join(), CAMP_KEYS.missile.codes.join()]').join('|') === 'Enter,NumpadEnter|KeyZ' && (() => { const src = g.run('{ String(Campaign.prototype.onKey) }'); const a = src.indexOf('campDock0KeyCode'), b = src.indexOf('campPanelKey(this.pn, C, c, now)'); return a > 0 && b > a; })());
  check('4 the panel says it: "0: options" shut, "Enter: confirm" open', J('(() => { until(() => St() === "deck", 3600); const a = campDock0Panel(C).hint; K("Digit0"); const b = campDock0Panel(C).hint; K("Escape"); return [a, b]; })()').join('|') === '0: options|Enter: confirm   Up, Down: choose   Esc: close');
  check('5 ON THE DECK HIS PICTURE IS A FIFTH OF HERS (CAMPDOCK0.deckLen 0.2, one number): whatever the two pictures\' own lengths, never bigger than his own', J('(() => { const S = campDock0Sprite(C); return [CAMPDOCK0.deckLen, S.deck, S.over, Math.abs(campDock0SpriteScale(S, 60, 100) - 1 / 3) < 1e-9, Math.abs(campDock0SpriteScale(S, 100, 100) - 0.2) < 1e-9, campDock0SpriteScale(S, 10, 100), campDock0SpriteScale(null, 60, 100)]; })()').join('|') === '0.2|1|true|true|true|1|1');
  check('6 the picture only: his hit circle and the rules are as they were', J('[F.r === CAMP.size.fighter.hit * (F.r / CAMP.size.fighter.hit), F.r > 0, campDock0Sprite(C).id === F.id]').join() === 'true,true,true' && J('(() => { const r = F.r; __tick(30); return F.r === r; })()') === true);
  check('7 the lift goes on from the deck\'s size: lowering he is smaller still and fading', J('(() => { K("Digit0"); K("ArrowDown"); K("Enter"); __tick(Math.round(CAMPDOCK0.sinkMs / 1000 * 60 / 2)); const S = campDock0Sprite(C), k = campDock0SpriteScale(S, 100, 100); return [St(), S.deck, k < 0.2 && k > 0.2 * (1 - CAMPDOCK0.pad.shrink) - 1e-9, S.alpha < 1 && S.alpha > 0]; })()').join() === 'lowering,1,true,true');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const { g, J, run } = mk();
  run('far(2000); oo(); __tick(50); window.__far = campDock0Sprite(C); window.__ds = []; until(() => { const S = campDock0Sprite(C); __ds.push(S ? S.deck : 0); return St() === "landing"; }, 3600);');
  check('8 NO POP on the way in: far out he is his own size (nothing of ours), over the last CAMPDOCK0.deckNear px it eases to the deck\'s size, never stepping more than a little a frame, and is there as he lands', J('(() => { let mx = 0; for (let i = 1; i < __ds.length; i++) mx = Math.max(mx, Math.abs(__ds[i] - __ds[i - 1])); const last = __ds[__ds.length - 2]; return [__far, __ds[0], last > 0.97, mx < 0.08, campDock0Sprite(C).deck]; })()').join('|') === '|0|true|true|1', JSON.stringify(J('[__ds.slice(-5), __ds.length]')));
  run('until(() => St() === "deck", 300); oo(); window.__o = []; for (let i = 0; i < 100; i++) { __tick(1); const S = campDock0Sprite(C); __o.push(S ? S.deck : 0); }');
  check('9 and back out as he clears her after the launch: from the deck\'s size to his own over CAMPDOCK0.outMs, smoothly, then nothing of ours', J('(() => { let mx = 0, down = true; for (let i = 1; i < __o.length; i++) { mx = Math.max(mx, Math.abs(__o[i] - __o[i - 1])); if (__o[i] > __o[i - 1] + 1e-9) down = false; } return [__o[0] > 0.97, down, mx < 0.05, __o[__o.length - 1], campDock0Sprite(C)]; })()').join('|') === 'true|true|true|0|');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('H. the old way');
{ const { g, J, run } = mk();
  check('1 7, 8 and 9 do nothing of ours anywhere', J('(() => { __tick(120); const a = ["Digit7", "Digit8", "Digit9", "Numpad7"].map(k => K(k).used).join(); return [a, menu(), St()]; })()').join('|') === 'false,false,false,false||');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const { g, J, run } = mk('?preview=1&dock0=0');
  run('far(600); campClickOrdHaleGive(C, { kind: "cruiser", id: c.id, unit: c, x: c.x, y: c.y, name: "" }); until(() => C.fq.docked, 3600); __tick(2); window.__d = C.fq.docked; C.input.thrust = 1; __tick(3);');
  check('2 with ?dock0=0: the dock is the bay and a flight key launches him from it at once, as before; no state, no pad, no jets, no panel, no line of ours', J('[__d, C.fq.docked, !!C.cockpit, !C.dock0 || !C.dock0.st, campDock0Pad(C), campDock0Puffs(C).length, campDock0Panel(C), C.events.some(e => e.type === "dock0"), campDock0Sprite(C), campDock0DrawList(C).length]').join('|') === 'true|false|true|true||0||false||0');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('K. every way in lands on the flight deck: the right click and the Q list\'s Dock, as 0 does');
const RIGHT = 'campClickOrdHaleGive(C, { kind: "cruiser", id: c.id, unit: c, x: c.x, y: c.y, name: "" })', QDOCK = 'campFleetQDo(C, "dock", "key")', HELP = `
  window.wing = () => C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked && !u.cockpit).length;
  window.trail = (f, max) => { const out = []; let last = null; for (let i = 0; i < max; i++) { const s = St(); if (s !== last) { out.push(s); last = s; } if (f()) break; __tick(1); } return out.join('>'); };
  window.calm = () => { C.ships.filter(u => u.team === 'alien').forEach(u => { u.hp = 0; u.docked = true; }); C.ships = C.ships.filter(u => u.team !== 'alien'); C.waves.forEach(w => { w.started = true; }); C.bullets.length = 0; };`;
[['the right click on the cruiser', RIGHT], ['the Q list\'s Dock', QDOCK]].forEach(([name, order], i) => {
  const { g, J, run } = mk(); run(HELP + `far(3600); window.__r = ${order}; __tick(2);`);
  check(`${i + 1}a ${name}, from further out than 0's request reaches: FLYING at once (the order is the request), Arjun clears him, the panel says DOCKING, no "too far"`, J('[__r.ok, St(), C.fq.home, said().join(), campDock0Panel(C).head]').join('|') === 'true|flying|dock|dock0.clear.3|DOCKING', JSON.stringify(J('[__r, St(), C.fq.home, said()]')));
  run('window.__j = 0; window.__z = 0; window.__t = trail(() => { __j += campDock0Puffs(C).length; __z = Math.max(__z, campDock0Zoom(C, 0.05)); return St() === "deck"; }, 7200); __tick(3);');
  check(`${i + 1}b the same way in: the jets, the view eased in, the landing, the FLIGHT DECK; he is not in the bay`, J('[__t, __j > 0, __z > 1, C.fq.docked, Fl() === F, campDock0Sprite(C).deck, said().slice(-1)[0], C.clickord ? !!C.clickord.hale : false]').join('|') === 'flying>landing>deck|true|true|false|true|1|dock0.deck|false', JSON.stringify(J('[__t, __j, __z, said()]')));
  check(`${i + 1}c with its menu: Launch / Lower to hangar; the lift takes him to the HANGAR; Raise and Launch bring him out`, J('(() => { K("Digit0"); const m = menu(); K("ArrowDown"); K("Enter"); const a = trail(() => St() === "hangar", 300); const dk = C.fq.docked; K("Digit0"); K("ArrowUp"); K("Enter"); __tick(1); const b = trail(() => St() === "deck", 300); oo(); const d = trail(() => St() === "", 300); return [m, a, dk, b, d, !!Fl(), C.fq.docked, C.fq.mode === "dock"]; })()').join('|') === 'deck:launch*,lower|lowering>hangar|true|raising>deck|out>|true|false|false');
  run(`__tick(60); far(1500); ${order}; __tick(40); C.cockpit.input.turn = C.cockpit.input.turn > 0 ? -1 : 1; __tick(2);`);
  check(`${i + 1}d a flight key on the way hands the stick back, and says so`, J('[St(), C.fq.home, C.fq.docked, said().slice(-1)[0]]').join('|') === 'cancelled||false|dock0.cancel.stick');
  run(`C.cockpit.input.turn = 0; __tick(120); C.events.length = 0; ${order}; __tick(30); campFleetQDo(C, "defend", "key"); __tick(2);`);
  check(`${i + 1}e another order on the way flies him instead: no "your stick", nothing of ours stands`, J('[St(), C.fq.home, said().join()]').join('|') === '|defend|dock0.clear.3', JSON.stringify(J('[St(), C.fq.home, said()]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
});
{ const { g, J, run } = mk(); run(HELP + `calm(); far(300); window.__w0 = wing(); ${QDOCK}; __tick(2); window.__rec = campFleetQPilots(C).every(u => u.order && u.order.type === 'recall'); C.carrier.hp = C.carrier.maxHp * 0.3; C.shield = 0; until(() => St() === "deck" && wing() === 0, 7200); __tick(300);`);
  check('3 the Q list\'s Dock: the rest is as it was: the pilots are recalled and go into the bay, and the cruiser\'s shield and hull refill with him on the deck', J('[__w0, __rec, wing(), C.bay.fighters, St(), C.fq.docked, C.carrier.hp >= C.carrier.maxHp - 0.5, C.shield >= campShieldMax(C) - 0.5]').join() === '2,true,0,2,deck,false,true,true', JSON.stringify(J('[__w0, __rec, wing(), C.bay.fighters, St(), C.carrier.hp, C.shield]')));
  run(`${QDOCK}; __tick(30);`); check('4 told to dock again where he sits: he sits there, no second landing', J('[St(), C.fq.home]').join('|') === 'deck|');
  run('campNavGo(C, campNavFind(C, "the objective").row, false); window.__x = c.x; window.__y = c.y; __tick(120);');
  check('5 a spot picked on the map is flown in a burn, as it was, and the cruiser carries him on the deck', J('(() => { const P = campDock0Pad(C); return [C.nav && C.nav.fast, Math.hypot(c.x - __x, c.y - __y) > 50, St(), Math.hypot(F.x - P.x, F.y - P.y) < 0.01]; })()').join() === 'true,true,deck,true', JSON.stringify(J('[C.nav, St()]')));
  run('C.nav = null; __tick(60); oo(); __tick(240);');
  check('6 Launch off the deck ends the Dock order: the pilots come out of the bay with him and are not called in again', J('[wing(), C.fq.mode, !!Fl(), campFleetQPilots(C).every(u => u.order && u.order.type === "guard")]').join() === '2,go,true,true', JSON.stringify(J('[wing(), C.fq.mode, C.bay.fighters]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('L. every way out of the hangar is the lift and the deck: the orders of the Q list');
[['go', 'go'], ['with', ''], ['defend', 'defend']].forEach(([mode, home], i) => {
  const { g, J, run } = mk(); run(HELP + `calm(); far(300); ${QDOCK}; until(() => St() === "deck" && wing() === 0, 7200); __tick(5); K("Digit0"); K("ArrowDown"); K("Enter"); until(() => St() === "hangar", 300); __tick(30); C.events.length = 0; C.nav = null; window.__r = campFleetQDo(C, '${mode}', 'key'); window.__w = wing(); window.__d0 = C.fq.docked;`);
  check(`${i + 1}a "${mode}" from the hangar: the pilots leave the bay at once, as they did; Hale is on the lift, not out in space`, J('[__r.ok, __w, __d0, St(), campDock0Pad(C).on, campDock0Pad(C).sink > 0.95]').join() === 'true,2,false,raising,true,true', JSON.stringify(J('[__r, __w, __d0, St()]')));
  run('window.__t = trail(() => St() === "out", 300); window.__h = C.fq.home; window.__k = campDock0Puffs(C).length;');
  check(`${i + 1}b he comes up, stands on the flight deck a moment and lifts off BY HIMSELF (no 0, no Enter); ${home ? 'the order flies him from there' : 'the stick is his'}`, J('[__t, __h, C.fq.mode, C.fq.docked, !!Fl(), said().join()]').join('|') === `raising>deck>out|${home}|${mode}|false|true|dock0.say.raise,dock0.say.launch`, JSON.stringify(J('[__t, __h, C.fq.mode, said()]')));
  run('__tick(150);');
  check(`${i + 1}c then nothing of ours stands, he is clear of her, whole, the wing is out`, J('(() => { const P = campDock0Pad(C), f = Fl(); return [St(), Math.hypot(f.x - P.x, f.y - P.y) > 60, f.hp === f.maxHp, wing(), C.dock0.go]; })()').join('|') === '|true|true|2|false', JSON.stringify(J('[St(), wing(), C.dock0]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
});
{ const { g, J, run } = mk(); run(HELP + `calm(); land(); campFleetQDo(C, 'defend', 'key'); window.__t = trail(() => St() === 'out', 300);`);
  check('4 the same order as he sits on the DECK lifts him off', J('[__t, C.fq.home]').join('|') === 'deck>out|defend', JSON.stringify(J('[__t, C.fq.home]')));
  run(`__tick(120); land(); K('Digit0'); K('ArrowDown'); K('Enter'); __tick(30); window.__s0 = campDock0Pad(C).sink; campFleetQDo(C, 'defend', 'key'); window.__s1 = campDock0Pad(C).sink; window.__t = trail(() => St() === 'out', 300);`);
  check('5 half way down the lift turns round where it is (no jump) and he leaves', J('[__s0 > 0.2 && __s0 < 0.8, Math.abs(__s0 - __s1) < 1e-6, __t]').join('|') === 'true|true|raising>deck>out', JSON.stringify(J('[__s0, __s1, __t]')));
  run(`__tick(120); far(700); oo(); until(() => St() === 'landing', 3600); campFleetQDo(C, 'defend', 'key'); window.__t = trail(() => St() === 'out', 300);`);
  check('6 given as he lands: he lands, then leaves', J('__t') === 'landing>deck>out', J('__t'));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const { g, J, run } = mk(); run(HELP + `calm(); land(); K('Digit0'); K('ArrowDown'); K('Enter'); until(() => St() === 'hangar', 300); __tick(2); oo(); campFleetQDo(C, 'defend', 'key'); __tick(3); ${QDOCK}; until(() => St() === 'deck', 300); __tick(120);`);
  check('7 an order in the middle of Refuel does not wait for it; and Dock again before he is up keeps him on the deck', J('[St(), C.dock0.go, C.fq.mode]').join() === 'deck,false,dock', JSON.stringify(J('[St(), C.dock0, C.fq, said()]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('M. beside her in flight the slow mend runs, without the rack; on the deck nothing mends; the hangar does it all');
{ const { g, J, run } = mk(); run(HELP + `calm(); window.heal = k => { const f = Fl(); f.hp = f.maxHp * 0.5; const h = f.hp; __tick(k); return [+(Fl().hp - h).toFixed(6), C.cockpit.mending || 0]; };`);
  check('1 the cruiser\'s slow mend has a number above 0 and a reach, so these checks see something', J('[CAMP.cockpit.mend > 0, CAMP.mend.range]').join() === 'true,700');
  check('2 beside her in flight: the slow mend runs (Troy, 27 Nov 2026), with its tether', J('(() => { far(300); const r = heal(60); return [r[0] > 0, r[1] > 0]; })()').join() === 'true,true');
  check('2b and it does not load the rack when he is whole: that is the hangar\'s', J('(() => { far(300); C.magazine = Math.max(1, C.magazine || 0); C.missiles = 0; C.reloadAt = 1e12; C.ore = 500; const f = Fl(); f.hp = f.maxHp - 0.05; __tick(60); return [Fl().hp >= Fl().maxHp - 1e-6, C.missiles, C.ore]; })()').join() === 'true,0,500', JSON.stringify(J('[Fl().hp, Fl().maxHp, C.missiles, C.ore]')));
  run('land();'); check('3 on the flight deck: no mend, no tether; his shield still fills', J('(() => { F.fsh = 0; const r = heal(60); return r.concat([F.fsh > 0]); })()').join() === '0,0,true');
  check('4 nor does the repair field tech reach him there (it does a pilot beside her, and him in flight)', J('(() => { C.techs.push("repair"); const p = campFleetQPilots(C)[0]; p.x = c.x + 50; p.y = c.y; p.hp = p.maxHp * 0.5; F.hp = F.maxHp * 0.5; const h = F.hp, q = p.hp; campRepair(C, 1); const a = [F.hp === h, p.hp > q]; const st = C.dock0.st; C.dock0.st = ""; campRepair(C, 1); a.push(F.hp > h); C.dock0.st = st; C.techs.pop(); return a; })()').join() === 'true,true,true');
  check('5 in the HANGAR he is made whole: hurt on the deck, down the lift, Rearm and repair (the rack loads, for its ore), up again', J('(() => { F.hp = F.maxHp * 0.3; C.magazine = Math.max(1, C.magazine || 0); C.missiles = 0; C.reloadAt = 0; C.ore = 500; K("Digit0"); K("ArrowDown"); K("Enter"); until(() => St() === "hangar", 300); const before = C.missiles; K("Digit0"); K("ArrowDown"); K("Enter"); until(() => C.dock0.did.arm, 120); const after = C.missiles; K("Digit0"); K("ArrowUp"); K("ArrowUp"); while (campDock0Menu(C).rows.find(r => r.state === "sel").id !== "raise") K("ArrowDown"); K("Enter"); until(() => St() === "deck", 300); const f = Fl(); return [before, after === Math.min(C.magazine, CAMP.missile.max), C.ore < 500 || campMissileCost() <= 0, f.hp === f.maxHp]; })()').join() === '0,true,true,true', JSON.stringify(J('[C.missiles, C.magazine, C.ore, St()]')));
  check('6 one number takes the mend out of flight too (it is never on the deck)', J('(() => { const a = campDock0Mends(C); CAMPDOCK0.mendBeside = 0; oo(); __tick(120); far(300); const b = heal(60)[0] > 0; CAMPDOCK0.mendBeside = 1; return [a, b]; })()').join() === 'false,false');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const { g, J } = mk('?preview=1&dock0=0');
  check('7 with ?dock0=0 the cruiser mends him beside her, as before', J('(() => { far(300); const f = Fl(); f.hp = f.maxHp * 0.5; const h = f.hp; C.ships = C.ships.filter(u => u.team !== "alien"); __tick(60); return f.hp > h; })()') === true);
}

console.log('N. nothing gets stuck: shot at, shot down, the story\'s films, the end');
{ const { g, J, run } = mk(); run(HELP + `calm(); far(900); ${QDOCK}; __tick(30); F.hp = 0; __tick(3);`);
  check('1 shot down on the way in: nothing of ours stands, nobody flies a wreck', J('[St(), !!Fl(), C.fq.docked, campDock0Menu(C), campDock0Panel(C)]').join('|') === '|false|false||');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
['deck', 'lowering', 'raising'].forEach((at, i) => { const { g, J, run } = mk();
  run(HELP + `calm(); land(); ${at === 'deck' ? '' : `K('Digit0'); K('ArrowDown'); K('Enter'); __tick(20);`} ${at === 'raising' ? `campFleetQDo(C, 'defend', 'key'); __tick(2);` : ''} window.__at = St(); window.__pod = campHurt(C, F, 1e6); __tick(3); window.__s = [St(), C.dock0.go, !!C.cockpit, C.result || '']; __tick(60 * 25); if (!C.cockpit) campCockpitTake(C, null); __tick(2);`);
  check(`${i + 2} shot down on her (${at}): he is lost as anywhere, nothing of ours stands; the stick taken again later can ask to dock`, J('(() => { const a = [__at, __s.join()]; if (!Fl()) return a.concat(["no pilot"]); far(700); oo(); until(() => St() === "deck", 3600); return a.concat([St()]); })()').join('|') === `${at}|,false,false,|deck`, JSON.stringify(J('[__at, __s, !!Fl(), St(), C.result]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
});
{ const { g, J, run } = mk(); run(HELP + `calm(); land(); window.__id = F.id; campCockpitGive(C, 'cine'); __tick(120); window.__s = St(); campCockpitTake(C, __id, true); __tick(2);`);
  check('5 a film of the story takes the stick as he sits on the deck and gives it back: he is in flight, the stick his, and 0 asks again', J('[__s, Fl() === F, St(), oo().ok, St()]').join('|') === '|true||true|asked');
  run(`until(() => St() === 'deck', 3600); C.result = 'won'; __tick(5);`);
  check('6 the mission ends with him on the deck: no menu, no panel, nothing thrown', J('[campDock0Panel(C), campDock0Pad(C), K("Digit0").used]').join('|') === '||false');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('O. ONE BUTTON (Troy, 15 Dec 2026: "too many buttons to push"): 0 docks, the crew does the rest, 0 or Up launches');
const ONE = 'CAMP.flags.dockone = true;', mk1 = (addr) => { const m = mk(addr, ONE); m.run(HELP); return m; };
{ const { g, J, run } = mk1();
  run('calm(); far(3600); F.hp = F.maxHp * 0.4; window.__r = K("Digit0"); window.__m = campDock0MenuOpen(C); __tick(2);');
  check('1 ONE press, from further out than the old request reached: the autopilot has him, no menu, no question', J('[campDock0One(C), __r.used, __r.did, __m, St(), C.fq.home, said().join(), campDock0Panel(C).head]').join('|') === 'true|true|dock|false|flying|dock|dock0.clear.3|DOCKING');
  run('window.__t0 = C.t; window.__seen = {}; window.__t = trail(() => { const P = campDock0Panel(C); if (P) __seen[P.head + ":" + P.hint] = 1; if (St() === "landing" && !window.__l) window.__l = C.t; return St() === "deck" && !!window.__l && C.dock0.svc === "" && !!C.cockpit; }, 7200); window.__secs = (C.t - __l) / 1000; __tick(120);');
  check('2 with no other press he lands, is lowered, fuelled, armed, mended and raised, and sits on the deck READY, whole, in under 5 s from the landing', J('[__t, __secs < 5, Fl().hp >= Fl().maxHp, St(), C.fq.docked, campDock0Panel(C).hint]').join('|') === 'flying>landing>deck>lowering>hangar>raising>deck|true|true|deck|false|0 or Up: launch', JSON.stringify(J('[__t, __secs, Fl() && Fl().hp, St()]')));
  check('3 it says three lines, not nine: cleared, on the deck, guns loaded and hull sound', J('said().join()') === 'dock0.clear.3,dock0.deck,dock0.say.arm', J('said().join()'));
  run('window.__r = K("Digit0");');
  check('4 ONE press launches him at once, the stick his: no order flies him', J('[__r.did, __r.ok, St(), C.fq.home, Fl().launchAt === C.t, said().slice(-1)[0]]').join('|') === 'launch|true|out||true|dock0.say.launch', JSON.stringify(J('[__r, St(), C.fq.home]')));
  run('__tick(200);'); check('5 and he is clear and flying, nothing of ours left on', J('[St(), C.fq.home, C.fq.docked, !!campDock0Panel(C), !!C.cockpit]').join('|') === '||false|false|true');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const { g, J, run } = mk1();
  run(`window.hold = (o, k) => { for (let i = 0; i < k; i++) { const I = C.cockpit && C.cockpit.input; if (I) { I.turn = o.turn || 0; I.thrust = o.thrust || 0; I.brake = false; I.boost = false; I.strafe = 0; I.fire = !!o.fire; I.reverse = false; } campStep(C, 1 / 60); } };
    calm(); far(2500); hold({ thrust: 1 }, 5); K("Digit0"); hold({ thrust: 1 }, 60);`);
  check('6 0 pressed with the thrust still held: the dock goes on (it used to wait, then give up)', J('[St(), C.fq.home]').join('|') === 'flying|dock');
  run('hold({}, 20);'); check('7 the thrust let go: still flying him home', J('St()') === 'flying');
  run('hold({ thrust: 1 }, 2);'); check('8 pressed again: the stick is his', J('[St(), C.fq.home]').join('|') === 'cancelled|');
  run('hold({}, 120); far(2500); campClickOrdHaleGive(C, { kind: "cruiser", id: c.id, unit: c, x: c.x, y: c.y, name: "" }); hold({ turn: 1 }, 1);');
  run('hold({ turn: 1 }, 30);'); check('9 the right click with a turn key held: the same, it is not cancelled', J('[St(), C.fq.home]').join('|') === 'flying|dock', JSON.stringify(J('[St(), C.fq.home]')));
  run('hold({ turn: -1 }, 2);'); check('10 the other way: the stick is his', J('St()') === 'cancelled');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const { g, J, run } = mk1();
  run('calm(); far(2500); K("Digit0"); __tick(6); window.__a = K("Digit0"); window.__b = K("Enter"); __tick(6); window.__s = St(); __tick(120); window.__c = K("Enter").used; window.__d = K("Digit0"); __tick(2);');
  check('11 0 twice fast is one press, and Enter straight after it is swallowed (the old 0 then Enter does no harm); later Enter is the order key again and 0 breaks off', J('[__a.used, __a.ok, __b.used, __s, __c, __d.did, St(), C.fq.home]').join('|') === 'true|false|true|flying|false|abort|cancelled|', JSON.stringify(J('[__a, __b, __s, __c, __d, St()]')));
  run('__tick(120); K("Digit0"); __tick(3);'); check('12 and 0 docks him again', J('St()') === 'flying');
  run('until(() => St() === "landing", 7200); window.__u = K("ArrowUp").used; __tick(2);');
  check('13 Up as he lands is not a launch', J('[__u, !!C.dock0.go, St()]').join('|') === 'false|false|landing');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
['landing', 'deck', 'lowering', 'hangar', 'raising'].forEach((at, i) => ['Digit0', 'ArrowUp'].forEach(code => { if (at === 'landing' && code === 'ArrowUp') return;
  const { g, J, run } = mk1(); run(`calm(); far(700); F.hp = F.maxHp * 0.5; K("Digit0"); until(() => St() === "${at}", 7200); __tick(8); window.__at = St(); window.__r = K("${code}"); window.__two = K("${code}").used; window.__t0 = C.t; until(() => St() === "out", 600); window.__s = (C.t - __t0) / 1000; __tick(150);`);
  check(`${14 + i} ${code === 'Digit0' ? '0' : 'Up'} while ${at}: he leaves by himself in under 2 s, the stick his, and is not taken down again`, J('[__at, __r.did, __two, __s < 2, St(), C.fq.docked, C.fq.home, !!C.cockpit, Fl().hp > 0]').join('|') === `${at}|launch|${J('__two')}|true||false||true|true`, JSON.stringify(J('[__at, __r, __s, St(), C.fq.docked, C.fq.home, !!C.cockpit]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | ')); }));
{ const { g, J, run } = mk1();
  run('calm(); C.missiles = C.magazine; far(700); K("Digit0"); window.__t = trail(() => St() === "deck", 7200); __tick(300);');
  check('19 whole and full already: no trip below, he is ready on the deck at once', J('[__t, St(), C.fq.docked, campDock0Panel(C).hint]').join('|') === '>flying>landing>deck|deck|false|0 or Up: launch', JSON.stringify(J('[__t, St()]')));
  check('20 an open list keeps its Up: no launch', J('[campDock0KeyCode(C, "ArrowUp", true).used, St()]').join('|') === 'false|deck');
  run('C.carrier.hp = C.carrier.maxHp * 0.3; C.shield = 0; __tick(300);');
  check('21 the cruiser mends herself while he is aboard, on the deck too', J('[C.carrier.hp >= C.carrier.maxHp - 0.5, C.shield >= campShieldMax(C) - 0.5]').join() === 'true,true');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const { g, J, run } = mk1();
  run(`calm(); far(700); F.hp = F.maxHp * 0.5; window.__w0 = wing(); ${QDOCK}; window.__t = trail(() => St() === 'deck' && C.dock0.svc === '' && Fl() && Fl().hp >= Fl().maxHp, 7200); __tick(600);`);
  check('22 the Q list\'s Dock: everyone comes in; the crew raises him and the others stay in the bay, the order stands', J('[__w0, wing(), C.fq.mode, St()]').join('|') === '2|0|dock|deck', JSON.stringify(J('[__w0, wing(), C.fq.mode, St(), __t]')));
  run('K("Digit0"); __tick(240);'); check('23 0: he launches and they come out with him; the stick is his', J('[wing(), C.fq.mode, C.fq.home, St()]').join('|') === '2|go||', JSON.stringify(J('[wing(), C.fq.mode, C.fq.home, St()]')));
  run(`far(700); F = Fl(); F.hp = F.maxHp * 0.5; K("Digit0"); until(() => St() === 'hangar', 7200); campFleetQDo(C, 'defend', 'key'); until(() => St() === 'out', 600); __tick(2);`);
  check('24 a Q order from the hangar still sends him where it says', J('[St(), C.fq.home, C.fq.mode]').join('|') === 'out|defend|defend', JSON.stringify(J('[St(), C.fq.home, C.fq.mode]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
['lowering', 'hangar', 'raising', 'deck'].forEach((at, i) => { const { g, J, run } = mk1();
  run(`calm(); far(700); F.hp = F.maxHp * 0.5; K("Digit0"); until(() => St() === "${at}", 7200); __tick(5); ${at === 'hangar' ? 'C.carrier.hp = 0;' : 'campHurt(C, Fl(), 1e6);'} __tick(60); K("Digit0"); K("ArrowUp"); __tick(60);`);
  check(`25 ${at === 'hangar' ? 'the cruiser lost with him in the hangar' : 'shot down while ' + at}: nothing thrown, nothing of ours stuck`, g.errors.length === 0 && (at === 'hangar' || !J('C.dock0.go')), g.errors.join(' | ') + JSON.stringify(J('[St(), C.dock0.go, C.result]'))); });
{ const { J } = mk('?preview=1&dockone=0', ONE); check('26 ?dockone=0 is the menu again', J('[campDock0One(C), K("Digit0").menu]').join() === 'false,true'); }

console.log(`\n${n - failed}/${n} checks passed`);
process.exit(failed ? 1 : 0);
