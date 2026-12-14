// smoke: key 0 (Troy, 14 Dec 2026): in flight near the cruiser Hale asks to dock, Arjun clears him, the autopilot flies him into the bay with small gas jets and any flight key hands the stick back; docked, the checks each have a key in any order (7 refuel, 8 rearm, 9 lower, 0 launch, which needs 9); the view eases in on the dock and back and a flight key no longer launches him; ?dock0=0 is the old way
// Run: node tests/campdock0.mjs   (exit code 1 on a failed check)
// The real rules (campStep at 60 a second) on the lane's mission 1.1. Pure: no browser.
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1', tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${tune}
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    window.said = () => C.events.filter(e => e.type === 'dock0' && e.key).map(e => e.key);
    window.until = (f, max) => { let i = 0; for (; i < max && !f(); i++) __tick(1); return i; };
    window.St = () => campDock0State(C);
    __tick(360); window.F = C.cockpit ? C.by[C.cockpit.id] : null; window.c = C.carrier;
    window.far = d => { F.x = c.x + d; F.y = c.y + 60; F.vx = c.vx || 0; F.vy = c.vy || 0; C.events.length = 0; }; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}

console.log('A. the key and the switch');
{ const { g, J } = mk();
  check('1b the checks\' keys in the bay are the table\'s: 7 refuel, 8 rearm, 9 lower', J('[CAMP_KEYS.dockfuel.k, CAMP_KEYS.dockarm.k, CAMP_KEYS.docklower.k, CAMP_KEYS.dockfuel.codes.join()]').join('|') === '7|8|9|Digit7,Numpad7');
  check('1 the key table: 0 (Digit0, Numpad0), and no other key of the Campaign has those codes', J('[CAMP_KEYS.dock0.k, CAMP_KEYS.dock0.codes.join(), Object.keys(CAMP_KEYS).filter(k => k !== "dock0" && CAMP_KEYS[k].codes.some(x => x === "Digit0" || x === "Numpad0")).length, CAMP_PANELS.panels.some(p => p.code === "Digit0")]').join('|') === '0|Digit0,Numpad0|0|false');
  check('2 the keys page has its row, read from the table, with its short word on the Controls tab', J(`(() => { const rows = controlsGroup('campaign').rows, i = rows.findIndex(r => r.k.join() === '7,8,9,0'); return [i === rows.length - 1, rows[i].t.length <= 36, rows[i].sub, uiText('scr.ctl.campaign.' + i)]; })()`).join('|') === 'true|true|FLY AND FIRE|Dock, launch checks');
  check('3 ON in the table (CAMP.flags.dock0) on the lane; Hale is flying', J('[CAMP.flags.dock0, campDock0On(C), !!F, St()]').join() === 'true,true,true,');
  check('4 off by ?dock0=0, by the flag, and where the fleet orders are off (a plain node battle): the key is not used', [mk('?preview=1&dock0=0').J('[campDock0On(C), campDock0Press(C).used]').join(), mk('?preview=1', 'CAMP.flags.dock0 = false;').J('[campDock0On(C), campDock0Press(C).used]').join(), J('(() => { CAMP.cockpit.fleetq = 0; const r = [campDock0On(C), campDock0Press(C).used]; CAMP.cockpit.fleetq = 1; return r; })()').join()].join('|') === 'false,false|false,false|false,false');
  check('5 every word is in the content tables, and none is spoken yet (a shown-only rule)', J(`['ask','clear.1','clear.2','clear.3','far','lapse','cancel.stick','cancel.key','docked','need.lower','say.fuel','say.arm','say.lower','say.launch','row.fuel','row.arm','row.lower','row.launch','panel.dock','panel.checks','hint.asked','hint.cleared','hint.flying','hint.cancelled','hint.next','hint.run'].every(k => typeof UI_TEXT['dock0.' + k] === 'string' && uiText('dock0.' + k, { key: '0', step: 'x', lower: '9' }).indexOf('{') < 0 && !!voicePackFamily('dock0.' + k) && !!voicePackFamily('dock0.' + k).why)`) === true);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('B. the request: asked, cleared, flying, docked');
{ const { g, J, run } = mk();
  run('far(5000); window.__r = campDock0Press(C);');
  check('1 too far from the cruiser: she says so and nothing starts', J('[__r.used, __r.ok, St(), said().join()]').join('|') === 'true|false||dock0.far');
  run('far(900); window.__r = campDock0Press(C);');
  check('2 near her: ASKED, in Hale\'s words; the stick is still his (no way home yet)', J('[__r.used, __r.ok, St(), said().join(), C.fq.home, C.events.find(e => e.type === "dock0").who]').join('|') === 'true|true|asked|dock0.ask||hale');
  run('__tick(30);'); check('3 half a second on she has not answered', J('St()') === 'asked');
  run('__tick(20);');
  check('4 after CAMPDOCK0.answer ms: CLEARED, in Arjun\'s words, and with no flight key down the autopilot has him at once: FLYING, by the fleet orders\' own way home (and the click orders\' own dock order)', J('[said().join(), St(), C.fq.home, !!C.clickord && !!C.clickord.hale && C.clickord.hale.kind]').join('|') === 'dock0.ask,dock0.clear.1|flying|dock|dock', JSON.stringify(J('[said(), St(), C.fq.home]')));
  run('window.__d0 = Math.hypot(F.x - c.x, F.y - c.y); window.__kinds = {}; window.__max = 0; window.__n = until(() => { const p = campDock0Puffs(C); p.forEach(q => { __kinds[q.kind] = 1; }); __max = Math.max(__max, p.length); return C.fq.docked; }, 60 * 60);');
  check('5 he flies into the bay by himself: DOCKED within a minute, the fighter aboard, Arjun says so', J('[C.fq.docked, St(), F.docked, said().slice(-1)[0], __n < 3600]').join() === 'true,docked,true,dock0.docked,true', JSON.stringify(J('[__n, St(), __d0]')));
  check('6 on the way the gas jets were drawn: the turn\'s and the settle\'s at least, never more than a handful at once', J('[!!__kinds.turn, !!__kinds.settle, __max >= 2 && __max <= 10]').join() === 'true,true,true', JSON.stringify(J('[__kinds, __max]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('C. the jets (the list the picture draws)');
{ const { g, J, run } = mk();
  run('far(900); campDock0Press(C); __tick(50); window.I = C.cockpit.input;');
  check('1 with nothing asked there is none; each jet is { x, y, a, len, w, alpha, kind } on his hull', J('St()') === 'flying' && J('(() => { C.dock0.st = ""; const none = campDock0Puffs(C).length; C.dock0.st = "flying"; C.t = 0; I.turn = 1; I.brake = false; I.strafe = 0; const p = campDock0Puffs(C); return [none, p.length, p.every(q => ["x","y","a","len","w","alpha"].every(k => Number.isFinite(q[k])) && q.kind === "turn" && Math.hypot(q.x - F.x, q.y - F.y) <= (F.r || 14) + 1 && q.len > 0 && q.len <= 30)]; })()').join() === '0,2,true');
  check('2 a turn to the right: the nose jet goes to his LEFT and the tail jet to his right (a couple); to the left, mirrored', J('(() => { const side = q => Math.sign(Math.sin(q.a - F.rot)), fw = q => Math.sign((q.x - F.x) * Math.cos(F.rot) + (q.y - F.y) * Math.sin(F.rot)); C.t = 0; I.turn = 1; const a = campDock0Puffs(C).map(q => fw(q) + ":" + side(q)).sort().join(); I.turn = -1; const b = campDock0Puffs(C).map(q => fw(q) + ":" + side(q)).sort().join(); return a + "|" + b; })()') === '-1:1,1:-1|-1:-1,1:1');
  check('3 the brake: two jets forward from the nose; a slide: two jets from the side away from the slide', J('(() => { const fwd = q => Math.cos(q.a - F.rot) > 0.8; C.t = 0; I.turn = 0; I.brake = true; C.t = CAMPDOCK0.puff.beat - 60; const b = campDock0Puffs(C); I.brake = false; I.strafe = 1; C.t = CAMPDOCK0.puff.beat - 120; const s = campDock0Puffs(C); return [b.length, b.every(q => q.kind === "brake" && fwd(q)), s.length, s.every(q => q.kind === "slide" && Math.sin(q.a - F.rot) < -0.9)]; })()').join() === '2,true,2,true');
  check('4 they are short bursts: on for part of each beat, off for the rest', J('(() => { I.strafe = 0; I.turn = 1; F.x = c.x + 2000; let on = 0; for (let t = 0; t < CAMPDOCK0.puff.beat; t += 10) { C.t = t; if (campDock0Puffs(C).length) on++; } return on > 4 && on < CAMPDOCK0.puff.beat / 10; })()') === true);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('D. the stick back');
{ const { g, J, run } = mk();
  run('far(1500); campDock0Press(C); __tick(50); __tick(30);');
  run('C.cockpit.input.turn = C.cockpit.input.turn > 0 ? -1 : 1; __tick(2);');
  check('1 a flight key while it flies him: CANCELLED, the way home is over, Arjun says the stick is his; he is not docked', J('[St(), C.fq.home, C.fq.docked, said().slice(-1)[0], campDock0Puffs(C).length]').join('|') === 'cancelled||false|dock0.cancel.stick|0', JSON.stringify(J('[St(), C.fq.home, said()]')));
  run('C.cockpit.input.turn = 0; __tick(120);'); check('2 a moment later nothing stands, and he can ask again', J('St()') === '' && J('(() => { campDock0Press(C); return St(); })()') === 'asked');
  run('C.cockpit.input.thrust = 1; __tick(60);');
  check('3 cleared with a flight key held: the autopilot WAITS for his hand to leave the stick', J('[St(), C.fq.home]').join('|') === 'cleared|');
  run('C.cockpit.input.thrust = 0; __tick(2);'); check('4 the key let go: it has him', J('[St(), C.fq.home]').join('|') === 'flying|dock');
  run('window.__r = campDock0Press(C);');
  check('5 0 again while it flies him: cancelled in Hale\'s words, the stick his', J('[__r.used, __r.cancel, St(), C.fq.home, said().slice(-1)[0]]').join('|') === 'true|true|cancelled||dock0.cancel.key');
  run('__tick(120); far(1200); campDock0Press(C); C.cockpit.input.thrust = 1; __tick(60); __tick(Math.ceil(CAMPDOCK0.release / 1000 * 60) + 5);');
  check('6 a key held past CAMPDOCK0.release: the clearance lapses', J('[said().slice(-1)[0], C.fq.home, C.fq.docked]').join('|') === 'dock0.lapse||false', JSON.stringify(J('[St(), said()]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('E. docked: the checks before the launch, each its own key, in any order');
{ const { g, J, run } = mk();
  run('far(500); campDock0Press(C); until(() => C.fq.docked, 3600); __tick(2); window.ids = () => campDock0Checks(C).map(r => r.key + r.id + ":" + r.state).join(); window.K = code => { const w = campDock0Code(C, code); return w ? campDock0Press(C, w) : { used: false }; };');
  check('1 docked: four checks, each with its key (7 8 9 0); the first three are open, Launch waits for the bay', J('ids()') === '7fuel:open,8arm:open,9lower:open,0launch:wait', J('ids()'));
  run('C.input.thrust = 1; C.input.turn = 1; C.input.fire = true; __tick(30); C.input.thrust = 0; C.input.turn = 0; C.input.fire = false; __tick(2);');
  check('2 a flight key (and the gun) no longer launches him: he is still aboard', J('[C.fq.docked, !C.cockpit, campDock0Holds(C)]').join() === 'true,true,true');
  run('C.events.length = 0; window.__r = K("Digit0"); __tick(40);');
  check('3 0 before the bay is lowered: one line of the deck that names 9, and nothing happens', J('[__r.used, __r.ok, __r.need, ids(), said().join(), C.fq.docked, uiText("dock0.need.lower", C.events.find(e => e.key === "dock0.need.lower").vars)]').join('|') === 'true|false|lower|7fuel:open,8arm:open,9lower:open,0launch:wait|dock0.need.lower|true|Deck. Not yet. Lower to the launch bay first: 9.', JSON.stringify(J('[__r, ids(), said()]')));
  run('C.events.length = 0; window.__r = K("Digit8");');
  check('4 any order: 8 first. It is being done (one press), and another key during it is dropped', J('[__r.ok, __r.step, ids(), K("Digit7").ok, ids()]').join('|') === 'true|arm|7fuel:open,8arm:run,9lower:open,0launch:wait|false|7fuel:open,8arm:run,9lower:open,0launch:wait');
  run('window.__k = until(() => campDock0Checks(C)[1].state === "done", 120);');
  check('5 it is done in under a second and stays ticked; the deck says so; 8 again does nothing', J('[__k < 60, ids(), said().join(), K("Digit8").ok]').join('|') === 'true|7fuel:open,8arm:done,9lower:open,0launch:wait|dock0.say.arm|false', JSON.stringify(J('[__k, ids(), said()]')));
  run('window.__s2 = K("Numpad9").step; __tick(10); window.__p = campDock0Puffs(C).map(q => q.kind).join(); __tick(30);');
  check('6 9 lowers him to the launch bay (gas at the cruiser\'s door); Launch is open now, with Refuel never done: 7 and 8 are his to leave', J('[__s2, __p, ids(), C.fq.docked]').join('|') === 'lower|bay,bay|7fuel:open,8arm:done,9lower:done,0launch:open|true', JSON.stringify(J('[__s2, __p, ids()]')));
  check('7 the panel: PRE-LAUNCH CHECKS, four rows with their keys, and the hint is the way out', J('(() => { const M = campDock0Panel(C); return [M.head, M.rows.length, M.rows[0].text, M.rows[3].text, M.rows[3].state, M.hint]; })()').join('|') === 'PRE-LAUNCH CHECKS|4|7  Refuel|0  Launch|open|0: Launch');
  run('window.__s4 = K("Digit0").step; __tick(40);');
  check('8 0 is LAUNCH: Hale is out with the stick, Arjun says the door is open, and the jets of the way out are drawn', J('[__s4, C.fq.docked, !!C.cockpit, St(), said().slice(-1)[0], campDock0Checks(C)]').join('|') === 'launch|false|true|out|dock0.say.launch|' && J('(() => { let k = 0; for (let i = 0; i < 20; i++) { k = Math.max(k, campDock0Puffs(C).filter(q => q.kind === "out").length); __tick(1); } return k; })()') === 2, JSON.stringify(J('[__s4, C.fq.docked, St(), said()]')));
  check('9 in flight 7, 8 and 9 are not ours (the friends pick and the lists keep them); 0 is', J('[campDock0Code(C, "Digit7"), campDock0Code(C, "Digit8"), campDock0Code(C, "Digit9"), campDock0Code(C, "Digit0"), campDock0Press(C, "fuel").used]').join('|') === '|||launch|false');
  run('__tick(120);'); check('10 a moment later nothing stands and no jet is drawn; the panel is gone', J('[St(), campDock0Puffs(C).length, campDock0Panel(C)]').join('|') === '|0|');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('G. the view: in on the dock, and back to his own zoom');
{ const { g, J, run } = mk();
  check('1 nothing asked: the view is his own', J('campDock0Zoom(C, 0.3)') === 0);
  run('far(2000); campDock0Press(C); __tick(50); window.__z0 = campDock0Zoom(C, 0.05); window.__zo = campDock0Zoom(C, 0.9); F.x = c.x + 300; F.y = c.y; window.__z1 = campDock0Zoom(C, 0.05); F.x = c.x + 20; window.__z2 = campDock0Zoom(C, 0.3);');
  check('2 while the autopilot flies him in: closer as he nears (the way left to the bay stays on the screen), up to CAMPDOCK0.zoom.max at the bay; never further out than his own zoom', J('[St() === "flying", __z0 > 0.05 && __z0 < __z1, __z1 < __z2, __z2 === CAMPDOCK0.zoom.max, __zo]').join() === 'true,true,true,true,0', JSON.stringify(J('[__z0, __z1, __z2, __zo]')));
  run('until(() => C.fq.docked, 3600); __tick(2);');
  check('3 docked: his own again, until the bay is lowered; from then, through Launch and until he is clear, close in; then his own', J('(() => { const a = campDock0Zoom(C, 0.3); campDock0Press(C, "lower"); const b = campDock0Zoom(C, 0.3); __tick(40); const c2 = campDock0Zoom(C, 0.3); campDock0Press(C, "launch"); __tick(40); const d = [St(), campDock0Zoom(C, 0.3)]; __tick(120); return [a, b, c2, d.join(":"), St(), campDock0Zoom(C, 0.3)]; })()').join('|') === '0|1.3|1.3|out:1.3||0');
  check('4 the ease: from his zoom toward the dock\'s, most of the way in a second, never past it', J('(() => { const Z = {}; let w = 0.335, at1 = 0; for (let i = 0; i < 120; i++) { w = campDock0ZoomEase(Z, 1.3, w, 1000 / 60); if (i === 59) at1 = w; } return [Z.back, at1 > 1.2 && at1 < 1.3, w <= 1.3 && w > 1.29]; })()').join() === '0.335,true,true');
  check('5 the dock over: it eases back and ends on his own zoom exactly, then leaves the camera alone', J('(() => { const Z = {}; let w = 0.5; for (let i = 0; i < 90; i++) w = campDock0ZoomEase(Z, 1.3, w, 1000 / 60); let n = 0, r = w; while (Z.on && n < 600) { r = campDock0ZoomEase(Z, 0, w, 1000 / 60); if (r != null) w = r; n++; } return [w, Z.on, n < 240, campDock0ZoomEase(Z, 0, w, 16)]; })()').join('|') === '0.5|false|true|');
  check('6 a zoom key he presses meanwhile is his: the view is let go at once and nothing is put back after', J('(() => { const Z = {}; let w = 0.5; for (let i = 0; i < 30; i++) w = campDock0ZoomEase(Z, 1.3, w, 1000 / 60); const a = campDock0ZoomEase(Z, 1.3, 0.8, 16), b = campDock0ZoomEase(Z, 1.3, 0.8, 16), c2 = campDock0ZoomEase(Z, 0, 0.8, 16); return [a, b, c2, Z.on]; })()').join('|') === '|||false');
  check('7 with ?dock0=0 there is no view of ours', mk('?preview=1&dock0=0').J('(() => { C.dock0 = { st: "flying" }; return campDock0Zoom(C, 0.3); })()') === 0);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('F. the other ways into and out of the bay, and the others');
{ const { g, J, run } = mk();
  run('far(600); __tick(2); window.__r = campClickOrdHaleGive(C, { kind: "cruiser", id: c.id, unit: c, x: c.x, y: c.y, name: "" }); until(() => C.fq.docked, 3600); __tick(2);');
  check('1 docked by the right click\'s own order: the checks are the way out all the same', J('[__r.ok, C.fq.docked, St(), campDock0Checks(C)[0].state]').join() === 'true,true,docked,open');
  run('campFleetQDo(C, "with", "key"); __tick(2);');
  check('2 an order of the Q list that sends the fleet out still launches him, as it did', J('[C.fq.docked, !!C.cockpit, St()]').join() === 'false,true,out');
  check('3 the panel while it flies him: DOCKING and how to take the stick back', J('(() => { __tick(120); const f = C.by[C.cockpit.id]; f.x = c.x + 900; f.y = c.y; C.cockpit.input.turn = 0; C.cockpit.input.thrust = 0; campDock0Press(C); __tick(50); const M = campDock0Panel(C); return [St(), M.head, M.rows.length, M.hint]; })()').join('|') === 'flying|DOCKING|0|Autopilot. 0 or any flight key: your stick');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const { g, J, run } = mk('?preview=1&dock0=0');
  run('far(600); campClickOrdHaleGive(C, { kind: "cruiser", id: c.id, unit: c, x: c.x, y: c.y, name: "" }); until(() => C.fq.docked, 3600); __tick(2); window.__d = C.fq.docked; C.input.thrust = 1; __tick(3);');
  check('4 with ?dock0=0: a flight key launches him from the bay at once, as before; no state, no jets, no panel, no line of ours', J('[__d, C.fq.docked, !!C.cockpit, !C.dock0 || !C.dock0.st, campDock0Puffs(C).length, campDock0Panel(C), C.events.some(e => e.type === "dock0")]').join('|') === 'true|false|true|true|0||false');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log(`\n${n - failed}/${n} checks passed`);
process.exit(failed ? 1 : 0);
