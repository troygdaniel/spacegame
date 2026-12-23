// smoke: Q W E fly the fighter he flies (Troy, 22 Dec 2026; src/campmekeys.js, switch CAMP.flags.mekeys): Q to the goal, W to the cruiser, E to his target, each on the pilots' own flying until a flight key; refused aboard and with no goal, cruiser or target; a list open, a modifier or a press that brought the view home leaves the fighter alone; the key table, the key pages and the hints say the new keys; off, W and E order the wing as before
// Run: node tests/mekeys.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1', install = true) {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1;
    campFleetQInstall(false); campWeInstall(false); campNumKeysInstall(false); campFriKeysInstall(false); ${install ? 'campMeKeysInstall(false);' : ''}
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) { campStep(C, 1 / 60); C.events.length = 0; } };
    __tick(360); window.F = campCockpitFlown(C); window.c = C.carrier;
    window.HA = () => { const h = C.clickord && C.clickord.hale; return h ? h.kind + ':' + (h.target || (h.to ? 'point' : '')) : ''; };
    window.K = (code, busy, back) => campMeKey(C, code, !!busy, !!back); }`);
  return { g, J };
}
console.log('A. the three keys');
{ const { g, J } = mk();
  check('1 on here, with the number keys; the keys are the key table\'s own (Q goal, W cruiser, E target)', J(`[campMeKeysOn(C), campNumKeysOn(C), campMeWhat('KeyQ'), campMeWhat('KeyW'), campMeWhat('KeyE'), campMeWhat('KeyR'), Object.keys(CAMP_MEKEYS.keys).map(i => CAMP_MEKEYS.keys[i].k + '=' + CAMP_MEKEYS.keys[i].what).join(' ')]`).join() === 'true,true,goal,cruiser,target,,Q=goal W=cruiser E=target');
  const q = J(`(() => { const goal = campNumGoal(C), r = K('KeyQ'); return [r.used, r.ok, r.what, r.say, HA(), goal && goal.unit ? goal.unit.id : 'point']; })()`);
  check('2 Q: his fighter flies itself to the goal (the ship the goal is, or the place), and the toast says so', q[0] === true && q[1] === true && q[2] === 'goal' && q[3] === 'You: fly to the goal' && (q[4] === 'guard:' + q[5] || q[4] === 'attack:' + q[5] || /:point$/.test(q[4])), q.join());
  const fl = J(`(() => { const a = !!C.clickord.hale; C.cockpit.input.turn = 1; __tick(3); const b = !!C.clickord.hale; C.cockpit.input.turn = 0; return [a, b]; })()`);
  check('3 any flight key takes the stick back', fl.join() === 'true,false', fl.join());
  const w = J(`(() => { F.x = c.x + 1800; F.y = c.y + 200; const r = K('KeyW'), h = HA(), d0 = campDist(F, c); __tick(240); return [r.ok, r.what, r.say, h, campDist(F, c) < d0 - 300, !!C.clickord.hale]; })()`);
  check('4 W: he flies to the cruiser with nobody at the stick, and is still on it 4 s later', w[0] === true && w[1] === 'cruiser' && w[2] === 'You: fly to the cruiser' && w[3] === 'guard:' + J('c.id') && w[4] === true && w[5] === true, w.join());
  const e0 = J(`(() => { C.cockpit.input.turn = 1; __tick(3); C.cockpit.input.turn = 0; C.tgt = ''; const r = K('KeyE'); return [r.used, r.ok, r.say, HA()]; })()`);
  check('5 E with no target: refused in words that name the enemy key of the table, and nothing flies him', e0[0] === true && e0[1] === false && e0[2] === 'No target. Point at one, or ' + J('CAMP_KEYS.hostiles.k') + '.' && e0[3] === '', e0.join());
  const e1 = J(`(() => { const u = campSpawn(C, 'raider', F.x + 600, F.y); __tick(2); const held = !!campTgtHold(C, u.id), r = K('KeyE'); return [held, r.ok, r.what, /^You: fly to /.test(r.say), HA(), u.id]; })()`);
  check('6 E with a target: he flies at it (the pilots\' own attack run on his ship)', e1[0] === true && e1[1] === true && e1[2] === 'target' && e1[3] === true && e1[4] === 'attack:' + e1[5], e1.join());
  const no = J(`(() => { C.cockpit.input.turn = 1; __tick(3); C.cockpit.input.turn = 0; C.fq.docked = true; const a = K('KeyQ'); C.fq.docked = false; return [a.used, a.ok, a.say, HA()]; })()`);
  check('7 aboard: each key is his and is refused (it never opens the old list under him)', no.join() === 'true,false,You are aboard.,', no.join());
  const busy = J(`[K('KeyQ', true).used, K('KeyW', true).used, K('KeyE', true).used, K('KeyR').used, K('Digit1').used, HA()]`);
  check('8 a list open or a modifier held leaves all three alone; no other key is taken', busy.join() === 'false,false,false,false,false,', busy.join());
  const back = J(`(() => { const r = K('KeyQ', false, true); return [r.used, r.ok, r.what, r.say, HA()]; })()`);
  check('9 the press that brought the view home does only that: Q is taken, nothing is said and the fighter is not sent', back.join() === 'true,true,view,,', back.join());
  check('10 a mission that is over takes no key', J(`(() => { C.result = 'won'; const r = K('KeyQ'); C.result = null; return r.used; })()`) === false);
  check('11 no error', g.errors.length === 0, g.errors.join(' | '));
}
console.log('B. the tables of the page');
{ const { J } = mk();
  const k = J(`['megoal', 'mecruiser', 'metarget', 'formup', 'wingorder', 'zoomreset'].map(i => i + '=' + CAMP_KEYS[i].k + ':' + CAMP_KEYS[i].codes.join('+'))`);
  check('1 the key table: his three have their names, and W and E are no longer the wing\'s two orders (a key is under one name)', k.join(' ') === 'megoal=Q:KeyQ mecruiser=W:KeyW metarget=E:KeyE formup=: wingorder=: zoomreset=Q:KeyQ', k.join(' '));
  const rows = J(`CONTROLS.find(g => g.id === 'campaign').rows.filter(r => r.tk && /^scr\\.ctl\\.(me|we)\\./.test(r.tk)).map(r => r.k.join('') + '|' + r.t + '|' + uiText(r.tk))`);
  check('2 the H page and Settings: a row each for Q, W and E in words under 37 letters, and the two wing rows are gone', rows.length === 3 && rows.map(r => r.split('|')[0]).sort().join('') === 'EQW' && rows.every(r => r.split('|')[1].length <= 36 && r.split('|')[2].length > 5 && /^You: /.test(r.split('|')[2])), rows.join(' / '));
  const pg = J(`scrKeysModel().groups.map(g => g.id + ':' + g.rows.map(r => r.chips[0].k).join(','))`);
  check('3 the keys page of three columns: Q W E with what flies the ship; no wing row for W or E, and no list row for Q', /^fly:.*Q,W,E/.test(pg[0]) && !/W|E|Q/.test(pg[1].replace('Enter', '')) && !/Q/.test(pg[2]), pg.join(' | '));
  check('4 no key cap stands on that page twice', J(`(() => { const caps = scrKeysModel().groups.reduce((l, g) => l.concat(g.rows.map(r => r.chips[0].k)), []); return caps.length === new Set(caps).size; })()`) === true);
  check('5 W does not form the wing and E does not order it at the mouse: 3 and the right click do', J(`[campWeKey(C, 'KeyW', null, 1).used, campWeKey(C, 'KeyE', null, 1).used, campNumKey(C, 'Digit3', false).ok]`).join() === 'false,false,true');
  check('6 a hint that names the cruiser\'s list says Shift first (plain Q flies him)', J(`[campKeyVar('digitgoal'), campKeyVar('digitdock'), campKeyVar('cruiserkey'), uiText('camp.nav.wp.place')]`).join('|') === 'Shift+Q 1|Shift+Q 0|Shift+Q|Held. Shift+Q 2 flies there.');
  const hints = J(`[M1DEPLOY_HINTS.form, M1DEPLOY_HINTS.fleet, M1DEPLOY_HINTS.nest, M1DEPLOY_HINTS.heal, hintChipList('fleet').map(h => h.k), hintChipList('heal').map(h => h.k), M1DEPLOY_CARD.card.map(h => h[0])].map(x => JSON.stringify(x))`);
  check('7 the key hints: 3 forms the wing, Down docks, and no chip says W, E or Q', hints[0] === '[["3","form"]]' && hints[1] === '[["3","form"]]' && !/"E"/.test(hints[2]) && /\["Down","dock"\]/.test(hints[3]) && hints[4] === '["3"]' && hints[5] === '["","Down"]' && !/"[WEQ0]"/.test(hints[6]), hints.join(' '));
  check('8 the words that taught "press E at the mouse" are not used: the pick-then-Enter words are', J(`(() => { const t = campBeatHint(C, 'tuck'); return [campWeOn(C), /press E|press \\./.test(t), t.length > 10]; })()`).join() === 'true,false,true', J(`campBeatHint(C, 'tuck')`));
  check('9 the list\'s third row is "With me": W is not its second key now', J(`campPanelList(C, 'cruiser').map(r => r.label)`).join('|') === 'Fly to the goal|Defend the cruiser|With me|Dock', J(`campPanelList(C, 'cruiser').map(r => r.label)`).join('|'));
  const line = J(`(() => { const el = () => ({ style: {} }), R = { qamb: { el: el(), cap: el(), chips: [0, 1, 2, 3, 4].map(() => ({ el: el(), cap: el(), label: el() })) } }, AM = { id: 'cruiser', key: 'Q', rows: [{ id: 'fq1', num: '1', ok: true, label: 'Fly to the goal' }, { id: 'fq3', num: '2', ok: true, label: 'Defend the cruiser' }, { id: 'fq2', num: '3', ok: true, label: 'With me' }, { id: 'fq0', num: '0', zero: true, ok: true, label: 'Dock' }] };
    campPageHudQambPaint(R, AM, false, true, true); return [R.qamb.cap.textContent, R.qamb.cap.style.display, R.qamb.chips.filter(o => o.el.style.display !== 'none').map(o => o.cap.textContent).join(' ')]; })()`);
  check('10 the orders line at the top left leads with no key (1 2 3 are bare) and Dock shows Down, the key that docks him beside her', line.join('|') === '|none|1 2 3 Down', line.join('|'));
  const row = J(`(() => { C.arrivedAt = 0; C.t = 6000; const a = campPageHudFirst(C).items.filter(i => i.lit).map(i => [i.id, i.key, i.word, i.note].join('|')); C.nav = Object.assign(C.nav || {}, { on: true }); const b = campTeachChips(C).length; C.nav.on = false; C.keysUsed = { cruiser: true }; const c = campTeachChips(C).length; C.keysUsed = {}; return [a.join(' / '), b, c]; })()`);
  check('11 the bottom key row in 1.1 says the truth: the cruiser by a click and then 1 (or Shift and her list\'s key, then 1), and Q W E fly you; no cap says plain Q beside Cruiser; quiet once she is on her way or her list was opened', row[0] === 'q|Click|Cruiser|1: stay with her, or Shift+Q 1 / me|Q W E|You|fly to goal, cruiser, target' && row[1] === 0 && row[2] === 0, row.join(' ; '));
  check('12 the opening hint of 1.1 (the goal panel\'s second line) names the cruiser\'s way and says that Q flies you to the goal, with no brace left', J(`campBeatHint(C, 'go')`) === 'Stay with the transport: Shift+Q 1. Q flies you to the goal.', J(`campBeatHint(C, 'go')`));
}
console.log('C. off');
{ const off = mk('?preview=1&mekeys=0'), bare = mk('?preview=1', false);
  check('1 ?mekeys=0: no key is his, nothing is installed, and W and E order the wing', off.J(`[campMeKeysOn(C), campMeKeysStatic(), K('KeyQ').used, K('KeyW').used, CAMP_MEKEYS.on, !!CAMP_KEYS.megoal, CAMP_KEYS.formup.k, CAMP_KEYS.wingorder.k, campWeKey(C, 'KeyW', null, 1).used, campKeyVar('digitdock')]`).join() === 'false,false,false,false,false,false,W,E,true,Q 0');
  check('2 the table as it stands (no install) keeps the wing\'s W and E and the list\'s row', bare.J(`[CAMP_MEKEYS.on, CAMP_KEYS.formup.k, scrKeysModel().groups.find(g => g.id === 'cruiser').rows.some(r => r.chips[0].k === 'Q'), M1DEPLOY_HINTS.form[0][0]]`).join() === 'false,W,true,W');
  check('4 the bottom key row keeps its old chip where Q still opens her list: Q, Cruiser, "1: stay with her", and no chip for his three', [off, bare].map(o => o.J(`(() => { C.arrivedAt = 0; C.t = 6000; return campTeachChips(C).map(i => [i.id, i.key, i.word, i.note].join('|')).join(' / '); })()`)).join(' ; ') === 'q|Q|Cruiser|1: stay with her ; q|Q|Cruiser|1: stay with her');
  check('5 and the opening hint keeps its old words there: the list\'s key and its row', [off, bare].map(o => o.J(`campBeatHint(C, 'go')`)).join(' ; ') === 'Stay with the transport: Q 1, "Fly to the goal". ; Stay with the transport: Q 1, "Fly to the goal".');
  check('3 CAMP.flags.mekeys off: the same', (() => { const o = mk(); return o.J(`(() => { CAMP.flags.mekeys = false; const r = [campMeKeysOn(C), K('KeyQ').used]; CAMP.flags.mekeys = true; return r; })()`).join(); })() === 'false,false');
}
console.log('D. the scene');
{ const src = readFileSync(ROOT + '/src/campaignscene.js', 'utf8'), zoom = readFileSync(ROOT + '/src/campzoom.js', 'utf8');
  check('1 the scene asks his keys before the number keys, with the list, the modifiers and the view\'s way home', /campMeKey\(C, c, listOpen \|\| e\.shiftKey \|\| e\.ctrlKey \|\| e\.metaKey \|\| e\.altKey, this\.viewBack === true\)[^\n]*\n[^\n]*campNumKey\(C, c,/.test(src));
  check('2 the reset key says whether it brought the view home, and each press starts from no', /s\.viewBack = typeof campViewRecentre === 'function' && campViewRecentre\(s\) === true/.test(zoom) && /onKey\(e\) \{[\s\S]{0,400}this\.viewBack = false;/.test(src));
  const html = readFileSync(ROOT + '/index.html', 'utf8');
  check('3 the file is on the page after the number keys', html.indexOf('src/campmekeys.js') > html.indexOf('src/campnumkeys.js') && html.indexOf('src/campnumkeys.js') > 0);
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
