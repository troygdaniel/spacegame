// smoke: the "Hale selected" panel (card space-game-left-select-right-act, src/campselpanel.js): the selected ship's pilot portrait, "<Name> selected" and one line of what it is doing, at the bottom left; the cruiser shows Arjun; nothing selected, no panel; it never lies over the speaker's box
// Run: node tests/campselpanel.mjs   (exit code 1 on a failed check)
// Troy, 12 Dec 2026: "selecting a ship.. maybe have the avatar and name show up as 'Hale selected'."
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
function mk(addr = '?preview=1', tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${tune}
    const C = window.C = campNew(1, [], { seed: 3 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    window.L = (x, y) => campClickOrdClick(C, x, y, 1, 'left'); window.R = (x, y) => campClickOrdClick(C, x, y, 1, 'right');
    __tick(360); window.F = C.cockpit ? C.by[C.cockpit.id] : null; window.c = C.carrier; window.T = C.by["freighter-t1"];
    window.WP = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u !== F && u.hp > 0);
    window.M = () => { const m = campSelPanelModel(C); return m ? [m.who, m.title, m.face, m.doing].join('|') : null; }; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}

console.log('A. what it shows');
{ const { g, J, run } = mk();
  const hn = J('campClickOrdName(C, "hale")'), pn = J('campPilotName(WP[0])');
  check('1 nothing selected: no panel', J('M()') === null);
  run('L(F.x, F.y);');
  check('2 Hale selected: his name and the word, his own face when the crew look has one for that name, his colour, and that the stick is yours', J('M()') === ['hale', hn + ' selected', J(`avbWho(${JSON.stringify(hn)})`) || '', 'you have the stick'].join('|') && J('campSelPanelModel(C).color') === (J(`avbWho(${JSON.stringify(hn)})`) ? J(`avbPerson(avbWho(${JSON.stringify(hn)})).color`) : J('CAMPSELPANEL.plain')), JSON.stringify(J('campSelPanelModel(C)')));
  run('R(T.x, T.y);');
  check('3 sent to guard the transport: the line says so', /^hale\|.* selected\|[a-z]*\|guarding Transport/.test(J('M()')), J('M()'));
  run('window.X = campSpawn(C, "gunship", F.x + 900, F.y + 200); X.hp = X.maxHp = 1e6; X.hold = true; R(X.x, X.y);');
  check('4 sent at a hostile: attacking it, by its name', J('campSelPanelModel(C).doing') === 'attacking ' + J('campTdispWho(C, X)'), J('M()'));
  run('R(F.x + 1500, F.y - 500);');
  check('5 sent to a point: flying to the point', J('campSelPanelModel(C).doing') === 'flying to the point');
  run('C.cockpit.input.turn = 1; __tick(1); C.cockpit.input.turn = 0;');
  check('6 a flight key: the stick is yours again, and he is still the one selected', J('campSelPanelModel(C).doing') === 'you have the stick');
  run('L(c.x, c.y);');
  check('7 the cruiser selected: "Cruiser selected" with Arjun\'s face (he runs the ship and is her voice) and his colour; no line while she has no click order', J('M()') === 'cruiser|Cruiser selected|arjun|' && J('campSelPanelModel(C).color') === J('avbPerson("arjun").color'));
  run('R(F.x, F.y);');
  check('8 the cruiser sent to guard Hale: guarding him, by name', J('campSelPanelModel(C).doing') === 'guarding ' + hn, J('M()'));
  run('L(c.x, c.y); campSelHold(C, WP[0].squad);');
  check('9 a wing pilot picked (the W key\'s pick, or a left click on his ship): his name, the word, and the target display\'s own line of what he is doing', J('M()') === ['pilot', pn + ' selected', J(`avbWho(${JSON.stringify(pn)})`) || '', J('campTdispDoing(C, WP[0])')].join('|'), J('M()'));
  run('campRClickClear(C);');
  check('10 cleared: no panel', J('M()') === null);
  check('11 the model\'s key changes only when what is shown changes (the painter draws again only then)', J('(() => { L(F.x, F.y); const a = campSelPanelModel(C).key; __tick(30); const b = campSelPanelModel(C).key; R(T.x, T.y); return [a === b, campSelPanelModel(C).key !== a]; })()').join() === 'true,true');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const ch = mk('?preview=1&chatter=1');
  const hn = ch.J('campClickOrdName(C, "hale")');
  if (ch.J('typeof CREWLOOK === "object"') && hn === 'Hale') { ch.run('L(F.x, F.y);'); check('12 with the characters\' names on, Hale has Hale\'s face', ch.J('M()') === 'hale|Hale selected|hale|you have the stick', ch.J('M()')); }
  else check('12 (the characters\' names are not on in this harness: the name shown is ' + hn + ')', true);
}

console.log('B. where it is');
{ const { J } = mk();
  const over = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const band = sy => { const L = J(`avbLayout(W, H, ${sy})`).band; return { x: L.x - L.w / 2, y: L.y - L.h / 2, w: L.w, h: L.h }; };
  const R0 = J('campSelPanelRect(0, 0)'), R1 = J('campSelPanelRect(149, 46)');
  check('1 the bottom left of the 1280 by 720 view: 16 px in from the left and from the foot, 250 by 66', JSON.stringify(R0) === JSON.stringify({ x: 16, y: 720 - 16 - 66, w: 250, h: 66 }), JSON.stringify(R0));
  check('2 in a larger window it goes out to the window\'s own corner', R1.x === 16 - 149 && R1.y === 720 + 46 - 16 - 66);
  const ys = [J('m1sceneSubY(false)'), J('m1sceneSubY(false) + M1SCENE_DROP'), J('m1sceneSubY(true)')];
  check('3 it never lies over the speaker\'s box: high under the goal panel, dropped 26 px under the goal\'s hint, or low in a scene with bars', ys.every(sy => !over(R0, band(sy)) && !over(R1, band(sy))), JSON.stringify([R0, ys.map(band)]));
  check('4 the portrait fits inside it with the crew look\'s own shape (220 by 270)', J('(() => { const K = CAMPSELPANEL; return K.faceH + 2 * K.pad <= K.h && Math.abs(K.faceW / K.faceH - 220 / 270) < 0.02; })()'));
}

console.log('C. the switch, and the painter');
{ check('1 ?rclick=0 and the flag off: no panel, whoever is picked', [mk('?preview=1&rclick=0'), mk('?preview=1', 'CAMP.flags.rclick = false;')].every(m => { m.run('L(F.x, F.y); campSelHold(C, WP[0].squad);'); return m.J('M()') === null; }));
  const src = readFileSync(ROOT + '/src/campselpanel.js', 'utf8'), part = src.split('campJuicePart')[1];
  check('2 the painter is under the selection\'s own switch, is hidden when it is off, shows only in play with the corner panels, and uses the radio box\'s faces', /id: 'selpanel', flag: 'rclick'/.test(part) && /idle\(s\)/.test(part) && /s\.mode === 'play' && \(typeof campTdispOn !== 'function' \|\| campTdispOn\(s\)\)/.test(part) && /avbFaceKey\(s, M\.face\)/.test(part));
  check('3 it writes nothing to the battle', !/\bC\.[a-zA-Z.]+ = /.test(part));
  const g = nodeGame({ m1story: 'table', store: new Map() });
  check('4 its words are in the content and fall under the selection\'s silent rule of the voice pack', ['camp.sel.picked', 'camp.sel.do.guard', 'camp.sel.do.go', 'camp.sel.do.dock', 'camp.sel.do.stick', 'camp.sel.hint'].every(k => JSON.parse(g.run(`JSON.stringify(uiText('${k}', { name: 'A', who: 'B' }))`)).indexOf('camp.sel') < 0));
}

{ // the pills at the edge keep clear of the panel (seen in a browser, 12 Dec 2026: the Miner's pill lay on it at the foot of a small window)
  const g = nodeGame({ m1story: 'table', store: new Map() }), J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  console.log('E. the edge pills keep clear of it');
  const on = J(`campSelPanelPageRect({ juice: { selpanel: { on: true } } }, 0)`), K = J('CAMPSELPANEL'), HH = J('H');
  check('1 while it is up it is a panel of the page: its own rectangle at the window\'s bottom left, as a centre; not up, none', on && on.w === K.w && on.h === K.h && on.x === K.x + K.w / 2 && on.y === HH - K.bottom - K.h / 2 && J(`[campSelPanelPageRect({ juice: { selpanel: { on: false } } }, 0), campSelPanelPageRect({ juice: {} }, 0), campSelPanelPageRect(null, 0)]`).every(v => v === null), JSON.stringify(on));
  check('2 in a taller window (the safe area starts lower) it is still at the window\'s foot', J(`campSelPanelPageRect({ juice: { selpanel: { on: true } } }, 40)`).y === HH + 80 - K.bottom - K.h / 2);
  const M = `{ edge: null, fedges: [{ x: 90, y: ${HH} - 24, tx: 60, ty: ${HH} + 900, angle: 1.5, text: '2 Miner \u00b7 310 km' }] }`, z = J(`campPageHudPillSize('2 Miner \u00b7 310 km')`);
  const bare = J(`campPageHudEdgesClear(${M}, [])`).fedges[0], put = J(`campPageHudEdgesClear(${M}, [campSelPanelPageRect({ juice: { selpanel: { on: true } } }, 0)])`).fedges[0];
  const hits = q => Math.abs(q.x - on.x) < (z.w + on.w) / 2 && Math.abs(q.y - on.y) < (z.h + on.h) / 2;
  check('3 a pill for a ship off the bottom left stood on the panel; given the panel it is slid clear of it', hits(bare) && !hits(put), JSON.stringify({ bare, put, on, z }));
  check('4 the page HUD hands the panel to the pills each time it places them', /const SR = typeof campSelPanelPageRect === 'function' \? campSelPanelPageRect\(s, soy\) : null; if \(SR\) PR\.push\(SR\);/.test(readFileSync(ROOT + '/src/camppagehud.js', 'utf8')));
}

console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
