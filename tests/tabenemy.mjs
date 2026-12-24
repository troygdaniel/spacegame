// smoke: Tab is the next enemy (Troy, 20 Dec 2026; src/camptabkey.js, src/camptgtarrow.js, src/camptarget.js): Tab walks the enemies and Shift+Tab walks back, the backslash is the nearest on every press, Enter still sends the wing after the mark; the window's listener (only in the battle); the count is from the fighter he flies; an arrow at the screen's edge points at a mark that is off the screen, and its switch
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
  check('1 the key table gives Tab to the enemy walk, and ] [ and the backslash are the friendlies\' (23 Dec 2026; the nearest enemy has no key of its own); four enemies ahead of him, nearest first', J(`[campTabKeyOn(), CAMP_KEYS.hostiles.k, campKeyCodes('hostiles').join(), campKeyCodes('near').join(), campKeyCodes('frinext').join(), campKeyCodes('friprev').join()]`).join() === 'true,Tab,Tab,,BracketRight,Backslash,BracketLeft' && list.join() === R.join(), list.join());
  const a = J(`(() => { C.tgt = ''; C.tgtAt = -1; const a = []; for (let i = 0; i < 5; i++) { const r = campTabKey(C, false); a.push(r.used && r.ok ? r.tgt : '?'); } return a; })()`);
  check('2 Tab: the nearest, then the next on each press, round at the end', a.join() === R.concat([R[0]]).join(), a.join());
  const b = J(`(() => { const b = []; for (let i = 0; i < 3; i++) { campTabKey(C, true); b.push(C.tgt); } return b; })()`);
  check('3 Shift+Tab: the one before, round at the start', b.join() === [R[3], R[2], R[1]].join(), b.join());
  check('4 Shift+Tab with nothing marked takes the last; the next Tab steps on from it (round to the nearest)', J(`(() => { C.tgt = ''; C.tgtAt = -1; campTabKey(C, true); const x = C.tgt; campTabKey(C, false); return [x, C.tgt]; })()`).join() === [R[3], R[0]].join());
  check('5 the backslash is no enemy key (21 Dec 2026: it is the friendlies\'): the mark stays through it in the lists\' key code, and in the friendly key\'s own code it lets the mark go', J(`(() => { const P0 = campPanelNew(); C.tgt = R[2]; const a = []; for (let i = 0; i < 3; i++) { campPanelKey(P0, C, 'Backslash', 1000 + i * 200); a.push(C.tgt); } const r = campFriKey(C, 'Backslash', false, false); return a.concat([r.used, r.ok ? C.tgt === '' : C.tgt === R[2]]); })()`).join() === [R[2], R[2], R[2], true, true].join());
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
    const flown = campTgtList(C).map(u => u.id); C.tgt = ''; C.tgtAt = -1; campTabKey(C, false); const tab = C.tgt; C.tgtAt = -1; campTabKey(C, false); const bs = C.tgt;
    const keep = C.cockpit; C.cockpit = null; const ship = campTgtList(C).map(u => u.id); C.cockpit = keep;
    return [flown[0] === nearHim.id, tab === nearHim.id, bs === nearHim.id, ship[0] === nearShip.id, campEye(C) === F]; })()`);
  check('1 flying a fighter: the first of the list and of Tab (and of Tab again after a pause) is the enemy nearest HIM, not the one beside the cruiser', o[0] && o[1] && o[2] && o[4], o.join());
  check('2 not flying: nearest the cruiser first, as it was', o[3] === true, o.join());
}
console.log('D. the arrow at the edge of the screen');
{ const { g, J } = mk();
  const R = J('R');
  g.run(`{ window.W_ = 1280; window.H_ = 720; window.sc = { x: F.x - W_ / 2, y: F.y - H_ / 2 }; window.A = z => campTgtArrow(C, sc, W_, H_, z); }`);
  check('1 the switch is on as shipped; no mark, no arrow', J(`(() => { C.tgt = ''; return [CAMP.flags.tgtarrow, campTgtArrowOn(), A(1)]; })()`).join() === 'true,true,');
  check('2 a mark that is on the screen has none', J(`(() => { C.tgt = R[0]; return A(1); })()`) === null);
  const a = J(`(() => { C.tgt = R[1]; return A(1); })()`);
  check('3 a mark off the right edge: the arrow sits at that edge, level with it, and points right', !!a && a.id === R[1] && Math.abs(a.x - (1280 - J('CAMPTGTARROW.margin'))) < 1e-6 && Math.abs(a.y - 360) < 1e-6 && Math.abs(a.angle) < 1e-9 && a.tx > 1280 && Math.abs(a.dist - 800) < 1, JSON.stringify(a));
  check('4 zoomed out far enough to see it, the arrow goes', J(`(() => { C.tgt = R[1]; return A(0.5); })()`) === null);
  const b = J(`(() => { const u = C.by[R[3]]; u.x = F.x - 300; u.y = F.y - 5000; C.tgt = u.id; return A(1); })()`);
  check('5 a mark above: the arrow is on the top edge, inside the screen, pointing up', !!b && Math.abs(b.y - J('CAMPTGTARROW.margin')) < 1e-6 && b.x > 0 && b.x < 640 && b.angle < -1.4 && b.angle > -1.75, JSON.stringify(b));
  check('6 a mark that dies has none', J(`(() => { const u = C.by[R[1]]; C.tgt = u.id; const hp = u.hp; u.hp = 0; const r = A(1); u.hp = hp; return r; })()`) === null);
  g.run(`{ window.__calls = []; const mkg = () => { const o = { visible: false, setScrollFactor(v) { o.sf = v; return o; }, setDepth(d) { o.depth = d; return o; }, setVisible(v) { o.visible = v; return o; }, clear() { return o; }, lineStyle(w, col, al) { __calls.push(['line', w, col, al]); return o; }, strokePoints(p) { __calls.push(['pts', p]); return o; } }; window.__g = o; return o; };
    window.S = { camp: C, mode: 'play', mp: null, juice: {}, cameras: { main: { zoom: 1, scrollX: sc.x, scrollY: sc.y, width: W_, height: H_ } }, time: { now: 200 }, add: { graphics: mkg } };
    window.__P = CAMPJUICE.parts.find(p => p.id === 'tgtarrow'); __P.reset(S); C.tgt = R[1]; __P.frame(S); }`);
  const calls = J('__calls'), pts = calls.filter(c => c[0] === 'pts');
  check('7 the picture: an arrowhead fixed to the screen, in the mark\'s own colour, its point toward the mark', J('__P.flag') === 'tgtarrow' && J('__g.visible && __g.sf === 0') && calls.some(c => c[0] === 'line' && c[2] === J('CAMPTGT.color')) && pts.length === 2 && pts[0][1].length === 3 && pts[0][1][1].x > pts[0][1][0].x && pts[0][1][1].x > pts[0][1][2].x && pts[0][1][1].x < 1280, JSON.stringify(pts[0]));
  check('8 over the map, on a mark that is on the screen, or with the switch off, nothing shows', J(`(() => { const a = []; S.mp = {}; __P.frame(S); a.push(__g.visible); S.mp = null; C.tgt = R[0]; __P.frame(S); a.push(__g.visible); C.tgt = R[1]; __P.frame(S); a.push(__g.visible); CAMP.flags.tgtarrow = false; __P.idle(S); a.push(__g.visible); CAMP.flags.tgtarrow = true; return a; })()`).join() === 'false,false,true,false');
  check('9 ?tgtarrow=0 in the address: none', J(`(() => { const was = location; location = { search: '?preview=1&tgtarrow=0', pathname: was.pathname }; const on = campTgtArrowOn(); __P.frame(S); const v = __g.visible; location = was; return [on, v]; })()`).join() === 'false,false');
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
