// smoke: Tab is the next enemy (Troy, 20 Dec 2026; src/camptabkey.js, src/camptarget.js): Tab walks the enemies and Shift+Tab walks back, the backslash is the nearest on every press, Enter still sends the wing after the mark; the window's listener (only in the battle); the count is from the fighter he flies
// Run: node tests/tabenemy.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1;
    campFleetQInstall(false); campWeInstall(false); campNumKeysInstall(false); campFriKeysInstall(false);
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) { campStep(C, 1 / 60); C.events.length = 0; } };
    __tick(360); window.F = campCockpitFlown(C); window.c = C.carrier;
    campAliens(C).forEach(u => { u.hp = 0; }); __tick(1); F.rot = 0; F.vx = F.vy = 0;
    window.R = [400, 800, 1200, 1600].map(d => { const u = campSpawn(C, 'raider', F.x + d, F.y); u.vmax = 0; u.ai = null; return u.id; }); }`);
  return { g, J };
}
console.log('A. the walk');
{ const { J } = mk();
  const R = J('R'), list = J('campTgtList(C).map(u => u.id)');
  check('1 the key table gives Tab to the enemy walk and the backslash to the nearest; four enemies ahead of him, nearest first', J(`[campTabKeyOn(), CAMP_KEYS.hostiles.k, campKeyCodes('hostiles').join(), campKeyCodes('near').join()]`).join() === 'true,Tab,Tab,Backslash' && list.join() === R.join(), list.join());
  const a = J(`(() => { C.tgt = ''; C.tgtAt = -1; const a = []; for (let i = 0; i < 5; i++) { const r = campTabKey(C, false); a.push(r.used && r.ok ? r.tgt : '?'); } return a; })()`);
  check('2 Tab: the nearest, then the next on each press, round at the end', a.join() === R.concat([R[0]]).join(), a.join());
  const b = J(`(() => { const b = []; for (let i = 0; i < 3; i++) { campTabKey(C, true); b.push(C.tgt); } return b; })()`);
  check('3 Shift+Tab: the one before, round at the start', b.join() === [R[3], R[2], R[1]].join(), b.join());
  check('4 Shift+Tab with nothing marked takes the last; the next Tab steps on from it (round to the nearest)', J(`(() => { C.tgt = ''; C.tgtAt = -1; campTabKey(C, true); const x = C.tgt; campTabKey(C, false); return [x, C.tgt]; })()`).join() === [R[3], R[0]].join());
  check('5 the backslash is the nearest on every press, whatever was marked', J(`(() => { const P0 = campPanelNew(); C.tgt = R[2]; const a = []; for (let i = 0; i < 3; i++) { campPanelKey(P0, C, 'Backslash', 1000 + i * 200); a.push(C.tgt); } return a; })()`).join() === [R[0], R[0], R[0]].join());
  check('6 a mark lets the friendly go (one thing is held)', J(`(() => { C.fsel = 'me'; campTabKey(C, false); return [C.fsel, !!C.tgt]; })()`).join() === ',true');
  check('7 Enter still sends the wing after the mark', J(`(() => { C.tgt = ''; C.tgtAt = -1; campTabKey(C, false); campTabKey(C, false); const t = C.tgt, r = campSelOrder(C, 'engage', 'key', true); return [t === R[1], r.verb, !!r.ok]; })()`).join() === 'true,attack,true');
  check('8 no enemy in sight: Tab is used, marks nothing and says so; a battle that is over takes no Tab', J(`(() => { const keep = C.ships.filter(u => u.team === 'alien').map(u => [u, u.hp]); keep.forEach(([u]) => { u.hp = 0; }); C.tgt = ''; const r = campTabKey(C, false); keep.forEach(([u, hp]) => { u.hp = hp; }); C.result = 'won'; const o = campTabKey(C, false).used; C.result = null; return [r.used, r.ok, r.tgt, r.say.length > 0, o]; })()`).join() === 'true,false,,true,false');
}
console.log('B. the listener on the window');
{ const { g, J } = mk();
  g.run(`{ window.__L = {}; const W = { addEventListener(n, f) { __L[n] = f; }, removeEventListener(n, f) { if (__L[n] === f) delete __L[n]; } };
    window.S = { camp: C, mode: 'play', leaving: false, panel: null, docked: false, mp: null, pn: campPanelNew(), events: { once() {} }, sys: { events: { once() {} } } };
    window.__off = campTabKeyInstall(S, W);
    window.key = (o) => { const e = Object.assign({ code: 'Tab', repeat: false, shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, target: { tagName: 'CANVAS' } }, o || {}); C.tgt = ''; C.tgtAt = -1; if (__L.keydown) __L.keydown(e); return C.tgt; }; }`);
  const R = J('R');
  check('1 Tab on the window marks the nearest enemy; Shift+Tab the last', J(`[key(), key({ shiftKey: true })]`).join() === [R[0], R[3]].join());
  check('2 not while a word is typed into a box, not a held key, not with Ctrl, Cmd or Alt, not another key', J(`[key({ target: { tagName: 'INPUT' } }), key({ repeat: true }), key({ ctrlKey: true }), key({ metaKey: true }), key({ altKey: true }), key({ code: 'KeyM' })]`).join('') === '');
  check('3 only in the battle: not paused, not over the map, a card, the dock, a scene that is leaving, or an open list', J(`(() => { const a = []; S.mode = 'pause'; a.push(key()); S.mode = 'play'; S.mp = {}; a.push(key()); S.mp = null; S.panel = {}; a.push(key()); S.panel = null; S.docked = true; a.push(key()); S.docked = false; S.leaving = true; a.push(key()); S.leaving = false; campPanelKey(S.pn, C, CAMP_PANELS.panels[0].code, 0); const open = !!campPanelOpen(S.pn); a.push(key()); campPanelClose(S.pn); a.push(key() ? 'ok' : 'no'); return [open].concat(a); })()`).join() === 'true,,,,,,,ok');
  const scene = readFileSync(ROOT + '/src/campaignscene.js', 'utf8');
  check('5 the scene makes the listener once, in create, and its own key code leaves the walk\'s key to it (never taken twice); M is not that key', (scene.match(/campTabKeyInstall\(this\)/g) || []).length === 1 && /campTabKeyIs\(c\)\) return;/.test(scene) && J(`[campTabKeyIs('Tab'), campTabKeyIs('KeyM'), campTabKeyIs('BracketRight')]`).join() === 'true,false,false');
  check('4 the listener is taken off with the scene', J(`(() => { __off(); return [typeof __L.keydown, key()]; })()`).join() === 'undefined,');
}
console.log('C. the count is from the fighter he flies');
{ const { J } = mk();
  const o = J(`(() => { campAliens(C).forEach(u => { u.hp = 0; }); __tick(1); F.x = c.x + 3000; F.y = c.y; F.rot = 0;
    const nearShip = campSpawn(C, 'raider', c.x - 300, c.y), nearHim = campSpawn(C, 'raider', F.x + 500, F.y); [nearShip, nearHim].forEach(u => { u.vmax = 0; });
    const flown = campTgtList(C).map(u => u.id); C.tgt = ''; C.tgtAt = -1; campTabKey(C, false); const tab = C.tgt; const P0 = campPanelNew(); campPanelKey(P0, C, 'Backslash', 0); const bs = C.tgt;
    const keep = C.cockpit; C.cockpit = null; const ship = campTgtList(C).map(u => u.id); C.cockpit = keep;
    return [flown[0] === nearHim.id, tab === nearHim.id, bs === nearHim.id, ship[0] === nearShip.id, campEye(C) === F]; })()`);
  check('1 flying a fighter: the first of the list, of Tab and of the backslash is the enemy nearest HIM, not the one beside the cruiser', o[0] && o[1] && o[2] && o[4], o.join());
  check('2 not flying: nearest the cruiser first, as it was', o[3] === true, o.join());
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
