// smoke: W and E order the wing and the mouse says at what (Troy, 17 Dec 2026; src/campwemouse.js): E on an enemy attacks, on a ship of yours guards, on empty space flies there and holds, with no mouse goes for Hale's target or the nearest enemy; W forms the wing on Hale (the fleet's With me); a click on one fighter narrows the next order to that pilot; the story's pilots are not taken off their job; the Q list is three rows
// Run: node tests/wemouse.mjs   (exit code 1 on a failed check)
// The real rules (campStep at 60 a second) on the game page's mission 1.1 (a lane address: the fleet orders are on).
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1', tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${tune}
    campFleetQInstall(false); campWeInstall(false);
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    window.Ek = m => campWeKey(C, 'KeyE', m || null, 1);
    window.Wk = () => campWeKey(C, 'KeyW', null, 1);
    window.ord = u => { const o = u.order || {}; return [o.type || '', o.target || (o.at && (o.at.id || o.at.kind)) || ''].join(':'); };
    __tick(360); window.F = C.cockpit ? C.by[C.cockpit.id] : null; window.c = C.carrier; window.T = C.by["freighter-t1"];
    window.N = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u !== F && u.hp > 0);
    window.M = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u !== F && u !== N && u.hp > 0);
    window.foe = (dx, dy) => { const u = campSpawn(C, "skiff", F.x + dx, F.y + dy); u.vmax = 0; u.accel = 0; return u; }; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}

console.log('A. the switch and the tables');
{ const { J } = mk();
  check('1 on in the table and on this page; Hale, two wing pilots, the cruiser and the transport are there', J('[CAMP.flags.wemouse, campWeStatic(), campWeOn(C), !!F, !!N, !!M, !!T]').join() === 'true,true,true,true,true,true,true');
  check('2 the key table: W is formup, E is wingorder; the two picks have no key and no code', J('[CAMP_KEYS.formup.k, CAMP_KEYS.formup.codes.join(), CAMP_KEYS.wingorder.k, CAMP_KEYS.wingorder.codes.join(), CAMP_KEYS.who.codes.length, CAMP_KEYS.friendlies.codes.length, CAMP_PANELS.panels.filter(p => p.id === "fleet" || p.id === "friends").map(p => p.key + p.code).join("")]').join('|') === 'W|KeyW|E|KeyE|0|0|');
  check('3 THE Q LIST: Fly to the goal, Defend the cruiser, With me (or W) as row 3 (18 Dec 2026, CAMP.flags.withme3: tests/withme3.mjs), Dock last', J('campPanelList(C, "cruiser").map(r => r.label)').join('|') === 'Fly to the goal|Defend the cruiser|With me (or W)|Dock', JSON.stringify(J('campPanelList(C, "cruiser").map(r => r.label)')));
  check('4 the H page: the W and E rows say the new orders, each within 43 characters; no row says a pick', (() => { const r = J('CONTROLS.find(g => g.id === "campaign").rows.filter(r => r.k.join() === "W" || r.k.join() === "E").map(r => r.k.join() + " " + r.t)'); return r.length === 2 && /form on me/.test(r[0]) && /at the mouse/.test(r[1]) && r.every(x => x.length <= 43 + 4); })());
  check('5 the keys page (the new screens): its Fleet group has formup and wingorder, with their own words', J('scrKeysModel().groups.find(g => g.id === "fleet").rows.slice(0, 2).map(r => r.chips[0].k + ":" + r.t)').join('|') === 'W:Wing: form on me|E:Wing: order at the mouse', JSON.stringify(J('scrKeysModel().groups.find(g => g.id === "fleet").rows.slice(0, 2)')));
  check('6 a key that is not W or E is not taken', J('[campWeKey(C, "KeyQ", null, 1).used, campWeKey(C, "Enter", null, 1).used]').join() === 'false,false');
  const off = mk('?preview=1&wemouse=0');
  check('7 ?wemouse=0: off; W and E are the two picks, the Q list has With me, the key is not taken', off.J('[campWeStatic(), campWeOn(C), CAMP_KEYS.who.k, CAMP_KEYS.friendlies.k, campPanelList(C, "cruiser").length, campWeKey(C, "KeyE", null, 1).used]').join() === 'false,false,W,E,4,false', JSON.stringify(off.J('[campWeStatic(), campWeOn(C), CAMP_KEYS.who.k, CAMP_KEYS.friendlies.k, campPanelList(C, "cruiser").length]')));
  const fl = mk('?preview=1', 'CAMP.flags.wemouse = false;');
  check('8 the flag off: the same', fl.J('[campWeOn(C), campPanelList(C, "cruiser").length, campWeKey(C, "KeyW", null, 1).used]').join() === 'false,4,false');
}

console.log('B. E, by what the mouse is on');
{ const { J } = mk();
  check('1 AN ENEMY: the whole wing attacks it, the mark is a bracket on it, the order is counted (the radio answers)', J('(() => { const h = foe(700, 0), a = C.orders.attack | 0, r = Ek({ x: h.x, y: h.y }); const m = campWeMark(C); return [r.used, r.ok, r.verb, ord(N) === "attack:" + h.id, ord(M) === "attack:" + h.id, m && m.kind, m && Math.round(m.x) === Math.round(h.x), (C.orders.attack | 0) - a, !!r.say, chatterOrderDiff({ attack: a }, C.orders).join()]; })()').join() === 'true,true,attack,true,true,attack,true,1,true,copy');
  check('2 A SHIP OF YOURS (the transport): the wing guards it; the mark is a ring', J('(() => { const r = Ek({ x: T.x, y: T.y }); const m = campWeMark(C); return [r.ok, r.verb, ord(N), ord(M), m && m.kind]; })()').join() === 'true,guard,guard:freighter-t1,guard:freighter-t1,guard', JSON.stringify(J('[ord(N), ord(M)]')));
  check('3 THE CRUISER: the wing guards her', J('(() => { const r = Ek({ x: c.x, y: c.y }); return [r.ok, r.verb, ord(N), ord(M)]; })()').join() === 'true,guard,guard:carrier,guard:carrier', JSON.stringify(J('[ord(N), ord(M), F.x, F.y, c.x, c.y]')));
  check('4 EMPTY SPACE: the wing flies to that point and holds there; the mark is a chevron on the point, and it fades out in 1.5 s', J('(() => { const p = { x: F.x + 2500, y: F.y - 1800 }, h = C.orders.hold | 0, r = Ek(p); const m = campWeMark(C), d0 = Math.hypot(N.x - p.x, N.y - p.y); __tick(60); const a1 = campWeMark(C).a; __tick(60); const gone = campWeMark(C); __tick(900); return [r.ok, r.verb, N.order.type, M.order.type, m.kind, Math.round(m.x) === Math.round(p.x), m.a === 1, a1 < 1 && a1 > 0, gone === null, Math.hypot(N.x - p.x, N.y - p.y) < 400, d0 > 1000, (C.orders.hold | 0) - h, chatterOrderDiff({ hold: h }, C.orders).join()]; })()').join() === 'true,go,hold,hold,go,true,true,true,true,true,true,1,copy', JSON.stringify(J('[N.order, Math.hypot(N.x - F.x, N.y - F.y)]')));
  check('5 HALE: the wing guards him', J('(() => { const r = Ek({ x: F.x, y: F.y }); return [r.ok, r.verb, ord(N) === "guard:" + F.id, ord(M) === "guard:" + F.id]; })()').join() === 'true,guard,true,true');
  check('6 ONE OF THE WING (Noor): the other guards her, she is not ordered to guard herself', J('(() => { const was = JSON.stringify(N.order), r = Ek({ x: N.x, y: N.y }); return [r.ok, ord(M) === "guard:" + N.id, JSON.stringify(N.order) === was]; })()').join() === 'true,true,true');
}

console.log('C. no mouse');
{ const { J } = mk();
  check('1 nothing hostile and no mouse: refused in words, no order', J('(() => { C.ships.filter(u => u.team === "alien").forEach(u => { u.hp = 0; }); C.ships = C.ships.filter(u => u.hp > 0); C.tgt = ""; const was = ord(N), r = Ek(null); return [r.used, r.ok, r.code, !!r.say, ord(N) === was, campWeMark(C)]; })()').join() === 'true,false,nofoe,true,true,');
  check('2 no target held: the nearest enemy to Hale', J('(() => { const far = foe(1500, 0), near = foe(0, 600); const r = Ek(null); return [r.ok, r.verb, ord(N) === "attack:" + near.id, ord(M) === "attack:" + near.id, far.id !== near.id]; })()').join() === 'true,attack,true,true,true');
  check('3 a target held (Hale\'s): it, not the nearest', J('(() => { const far = C.ships.filter(u => u.team === "alien" && u.hp > 0).sort((a, b) => Math.hypot(b.x - F.x, b.y - F.y) - Math.hypot(a.x - F.x, a.y - F.y))[0]; C.tgt = far.id; const r = Ek(null); return [r.ok, ord(N) === "attack:" + far.id, ord(M) === "attack:" + far.id]; })()').join() === 'true,true,true');
}

console.log('D. W: form on me');
{ const { J } = mk();
  check('1 the whole wing: the fleet\'s own With me (the mode), the pilots guard Hale after the upkeep, the mark is a ring on him, the order is counted', J('(() => { Ek({ x: F.x + 2500, y: F.y }); __tick(30); const g = C.orders.guard | 0, r = Wk(); __tick(60); const m = C.wemark; return [r.used, r.ok, r.verb, C.fq.mode, ord(N) === "guard:" + F.id, ord(M) === "guard:" + F.id, m.kind, m.id === F.id, (C.orders.guard | 0) - g]; })()').join() === 'true,true,form,with,true,true,form,true,1', JSON.stringify(J('[C.fq.mode, ord(N), ord(M), F.id]')));
  check('2 and they keep station on him: both within 400 px of Hale 15 s later', J('(() => { __tick(900); return [Math.hypot(N.x - F.x, N.y - F.y) < 400, Math.hypot(M.x - F.x, M.y - F.y) < 400]; })()').join() === 'true,true', JSON.stringify(J('[Math.hypot(N.x - F.x, N.y - F.y), Math.hypot(M.x - F.x, M.y - F.y)]')));
  check('3 an E order given under With me stands (the upkeep does not take it back)', J('(() => { const p = { x: F.x + 3000, y: F.y + 500 }; Ek(p); __tick(120); return [N.order.type, M.order.type, C.fq.mode]; })()').join() === 'hold,hold,with');
}

console.log('E. one pilot: a click first');
{ const { J } = mk();
  check('1 a left click on Noor, then E on empty space: only Noor goes; the pick is over after the order', J('(() => { const was = JSON.stringify(M.order); campClickAct({}, C, campClickHit(C, N.x, N.y, 1), "left", 0); const one = campWeWho(C).one, r = Ek({ x: F.x + 2000, y: F.y + 2000 }); return [one, r.ok, N.order.type, JSON.stringify(M.order) === was, campWeWho(C).one, C.sel]; })()').join() === 'true,true,hold,true,false,all', JSON.stringify(J('[C.sel, N.order, M.order]')));
  check('2 a click on Pim, then W: only Pim forms on Hale (the pilots\' own Guard), the fleet\'s mode is not changed, Noor keeps her order', J('(() => { const mode = C.fq.mode; campSelHold(C, M.squad); const r = Wk(); return [r.ok, r.verb, ord(M) === "guard:" + F.id, N.order.type, C.fq.mode === mode, campWeWho(C).one]; })()').join() === 'true,form,true,hold,true,false');
  check('3 the pick is let go by campWeUnpick (Esc, a click on empty space): true once, then nothing to let go', J('(() => { campSelHold(C, N.squad); return [campWeWho(C).one, campWeUnpick(C), campWeWho(C).one, campWeUnpick(C)]; })()').join() === 'true,true,false,false');
  check('4 a pick on himself: E on the picked pilot gives no order', J('(() => { campSelHold(C, N.squad); const was = JSON.stringify(N.order), r = Ek({ x: N.x, y: N.y }); return [r.used, r.ok, JSON.stringify(N.order) === was]; })()').join() === 'true,false,true');
}

console.log('F. the story wins');
{ const { J } = mk();
  check('1 a pilot the story is flying (m1hold) is not ordered: E reaches only the free one', J('(() => { N.m1hold = { kind: "station", ox: 0, oy: 0 }; const was = JSON.stringify(N.order || null), h = foe(700, 0), r = Ek({ x: h.x, y: h.y }); return [r.ok, JSON.stringify(N.order || null) === was, ord(M) === "attack:" + h.id, campWeStory(C, N), campWeStory(C, M)]; })()').join() === 'true,true,true,true,false');
  check('2 both held: E and W are refused in the ship\'s words, nothing is written, no mark', J('(() => { M.m1hold = { kind: "station", ox: 0, oy: 0 }; C.wemark = null; const a = JSON.stringify([N.order, M.order]), mode = C.fq.mode, e = Ek({ x: F.x + 900, y: F.y }), w = Wk(); return [e.used, e.ok, e.code, e.say === uiText("camp.no.webusy"), w.ok, w.code, JSON.stringify([N.order, M.order]) === a, C.fq.mode === mode, campWeMark(C)]; })()').join() === 'true,false,webusy,true,false,webusy,true,true,');
  check('3 the one picked pilot is held: refused; W for the free one alone is the pilots\' Guard, not the fleet\'s mode', J('(() => { M.m1hold = null; campSelHold(C, N.squad); const e = Ek({ x: F.x + 900, y: F.y }); campSelClear(C); const mode = C.fq.mode, w = Wk(); return [e.ok, e.code, w.ok, ord(M) === "guard:" + F.id, C.fq.mode === mode]; })()').join() === 'false,webusy,true,true,true');
  check('4 a cinematic: nobody is ordered', J('(() => { N.m1hold = null; C.m1cine = { on: true }; const r = Ek({ x: F.x + 900, y: F.y }), w = Wk(); C.m1cine = { on: false }; return [r.ok, r.code, w.ok]; })()').join() === 'false,webusy,false');
  check('5 Pim on his errand of Mission 1 (away): not ordered; home again: ordered', J('(() => { C.m1 = C.m1 || {}; const was = C.m1.pim; C.m1.pim = { id: M.id, st: "away" }; const a = campWeStory(C, M); C.m1.pim.st = "idle"; const b = campWeStory(C, M); C.m1.pim = was; return [a, b]; })()').join() === 'true,false');
}

console.log('G. the mark\'s shape');
{ const { J } = mk();
  check('1 a bracket for attack (8 lines, red), a ring for guard and form (mint), a chevron for fly to (4 lines)', J('[campWeMarkShape({ kind: "attack", x: 0, y: 0, r: 20, a: 1 }, 1), campWeMarkShape({ kind: "guard", x: 0, y: 0, r: 20, a: 1 }, 1), campWeMarkShape({ kind: "go", x: 0, y: 0, r: 0, a: 0.5 }, 1), campWeMarkShape({ kind: "form", x: 0, y: 0, r: 14, a: 1 }, 1)].map(s => [s.lines.length, s.ring > 0, s.color === CAMPWEDRAW.red].join(":"))').join() === '8:false:true,0:true:false,4:false:false,0:true:false');
  check('2 CAMPWE.markMs is about 1.5 s', J('CAMPWE.markMs') === 1500);
}

console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
