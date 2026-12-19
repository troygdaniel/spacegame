// smoke: the right click orders only who is picked, and the hint by the mouse says what it will do (src/camprclick.js campRClickOne, src/camprhint.js; switch CAMP.flags.m1deploy; Troy, 18 Dec 2026): a picked pilot attacks, guards, flies to a point; nobody picked: no order to anyone; E is still the whole wing; the story's pilot is not taken; the switch off is the old click
// Run: node tests/m1deploy-rclick.mjs   (exit code 1 on a failed check; about 8 s)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const LANE = `location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1;`;
const mk = () => { const g = nodeGame({ m1story: 'table', store: new Map() }); return { g, J: e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`)) }; };
// 20 s into mission 1.1 on the lane page, a hostile put 900 px off (held there, tough), Hale, Noor and Pim out
const SETUP = `${LANE} const C = campNew(1, [], { seed: 1 }); campCockpitStartPilot(C); const run = s => { for (let i = 0; i < 60 * s && !C.result; i++) { campStep(C, 1 / 60); C.events.length = 0; } };
  run(20); const c = C.carrier, f = C.by['freighter-t1'], h = campCockpitFlown(C), w = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u !== h), noor = w[0], pim = w[1];
  const s = campSpawn(C, 'skiff', c.x - 900, c.y + 900); s.hp = s.maxHp = 50000; s.m1hold = { kind: 'station', ox: -900, oy: 1100, weave: 0, w: 1, ph: 0 }; run(0.2);
  const rc = (x, y) => campRClickClick(C, x, y, 1, 'right'), ord = u => { const o = u.order || {}; return o.type + ':' + (o.target || (o.at && (o.at.id || o.at.kind)) || ''); }, pick = u => campClickPick(C, { kind: 'pilot', squad: u.squad }), who = () => { const e = campRClickPilot(C); return e ? e.squad : ''; }, empty = { x: c.x + 1500, y: c.y - 1200 };`;

console.log('A. nobody picked: the right click orders nobody');
{ const m = mk();
  const r = m.J(`(() => { ${SETUP} const b = [ord(noor), ord(pim), C.orders.attack | 0]; const a = rc(s.x, s.y), a2 = rc(s.x, s.y), p = rc(empty.x, empty.y);
    return { used: [a.used, a.ok, a2.used, p.used, p.ok], say: [a.say, a2.say], same: [ord(noor) === b[0], ord(pim) === b[1], (C.orders.attack | 0) === b[2]], held: C.tgt === s.id, hale: !C.clickord.hale, hint: campRHint(C, s.x, s.y, 1) }; })()`);
  check('1 a right click on a hostile with nobody picked is taken and gives NO order: Noor\'s and Pim\'s orders are what they were, no attack is counted, Hale is not sent', r.used.join() === 'true,false,true,true,false' && r.same.join() === 'true,true,true' && r.hale, JSON.stringify(r));
  check('2 the hostile is held as the target (as a left click holds it), and the first time a line says how to order: pick someone first, E is the whole wing; the second time nothing is said', r.held && /Pick a pilot or the cruiser first/.test(r.say[0]) && /E orders the whole wing/.test(r.say[0]) && r.say[1] === '', JSON.stringify(r.say));
  check('3 and there is no hint by the mouse (nobody is picked)', r.hint === null, JSON.stringify(r.hint));
  const off = m.J(`(() => { CAMP.flags.m1deploy = false; ${SETUP} const a = rc(s.x, s.y); const v = [a.used, typeof campRClickOneOn === 'function' && campRClickOneOn(), campRHint(C, s.x, s.y, 1)]; CAMP.flags.m1deploy = true; return v; })()`);
  check('4 the switch off: the right click with nobody picked is the old click\'s again (not taken here), and no hint', off.join() === 'false,false,', JSON.stringify(off));
}

{ const m = mk();
  const v = m.J(`(() => { ${SETUP} const a = campRClickStoryClick(C); C.m1.m3 = true; const b = campRClickStoryClick(C), r = rc(s.x, s.y); C.m1.m3 = false; return [a, b, r.used]; })()`);
  check('5 not in the story\'s Mission 3, whose choice ("go and attack") is made with the old click: there a right click with nobody picked is the old click\'s, as before (tests/m3fights.mjs)', v.join() === 'false,true,false', v.join());
}
console.log('B. a pilot picked: his order, and only his');
{ const m = mk();
  const r = m.J(`(() => { ${SETUP} const o = {}; pick(noor); const b = ord(pim);
    o.hint = [campRHint(C, s.x, s.y, 1), campRHint(C, f.x, f.y, 1), campRHint(C, empty.x, empty.y, 1), campRHint(C, c.x, c.y, 1), campRHint(C, noor.x, noor.y, 1)].map(x => x ? x.verb + '/' + x.word : null);
    const a = rc(s.x, s.y); o.atk = [a.ok, a.verb, ord(noor), ord(pim) === b, who() === noor.squad, C.tgt === s.id, a.say];
    const g = rc(f.x, f.y); o.grd = [g.ok, g.verb, ord(noor), ord(pim) === b, who() === noor.squad];
    const p = rc(empty.x, empty.y); o.go = [p.ok, p.verb, noor.order.type, Math.round(noor.order.at.x) === Math.round(empty.x), ord(pim) === b, who() === noor.squad];
    const self = rc(noor.x, noor.y); o.self = [self.used, self.ok];
    return o; })()`);
  check('1 the hint by the mouse says what the right click will do: attack on the hostile, guard on the transport and on the cruiser, fly here on empty space, nothing on himself', JSON.stringify(r.hint) === JSON.stringify(['attack/attack', 'guard/guard', 'go/fly here', 'guard/guard', null]), JSON.stringify(r.hint));
  check('2 on the hostile: Noor attacks it by the pilots\' own order; Pim\'s order is untouched; Noor stays picked; it is the target held', r.atk.slice(0, 6).join() === 'true,attack,attack:' + r.atk[2].split(':')[1] + ',true,true,true' && /attack/.test(r.atk[6]), JSON.stringify(r.atk));
  check('3 on the transport: Noor guards her; on empty space: he flies there and holds; Pim untouched and Noor still picked each time; on himself nothing', r.grd.join() === 'true,guard,guard:freighter-t1,true,true' && r.go.join() === 'true,go,hold,true,true,true' && r.self.join() === 'true,false', JSON.stringify(r));
  const e = m.J(`(() => { ${SETUP} campSelClear(C); const g = campWeOrder(C, { x: s.x, y: s.y }, 1, 'key'); return [g.ok, ord(noor), ord(pim)]; })()`);
  check('4 E is still the whole wing\'s key: with nobody picked both pilots attack what the mouse is on', e[0] === true && /^attack:/.test(e[1]) && e[1] === e[2], JSON.stringify(e));
  const st = m.J(`(() => { ${SETUP} pick(pim); C.m1.pim = { st: 'away', id: pim.id, next: 0 }; const b = ord(pim), a = rc(s.x, s.y), hint = campRHint(C, s.x, s.y, 1); return [a.used, a.ok, a.say, ord(pim) === b, hint && hint.verb, hint && hint.word]; })()`);
  check('5 the story wins: Pim on his errand is not taken off it (the refusal is said), and the hint says he is on a job', st.join('|') === 'true|false|Negative. That pilot is on a job.|true|busy|on a job', st.join('|'));
}

console.log('C. the cruiser and Hale picked: the hint says their order');
{ const m = mk();
  const r = m.J(`(() => { ${SETUP} const S = campClickOrdState(C); S.sel = 'cruiser'; const a = [campRHint(C, s.x, s.y, 1), campRHint(C, h.x, h.y, 1), campRHint(C, empty.x, empty.y, 1), campRHint(C, c.x, c.y, 1)].map(x => x ? x.verb : null);
    S.sel = 'hale'; const b = [campRHint(C, s.x, s.y, 1), campRHint(C, f.x, f.y, 1), campRHint(C, empty.x, empty.y, 1), campRHint(C, c.x, c.y, 1), campRHint(C, h.x, h.y, 1)].map(x => x ? x.verb : null);
    s.hp = 0; s.gone = true; run(0.1); const d = campRHint(C, c.x, c.y, 1); C.m1cine = { on: true }; const cine = campRHint(C, empty.x, empty.y, 1);
    return { a, b, dock: d && d.verb, cine }; })()`);
  check('1 the cruiser picked: attack on a hostile, guard on Hale, fly here on empty space, nothing on herself', r.a.join() === 'attack,guard,go,', JSON.stringify(r.a));
  check('2 Hale picked: attack, guard the transport, fly here; on the cruiser he guards her in a fight and docks when there is none; nothing on himself', r.b.join() === 'attack,guard,go,guard,' && r.dock === 'dock', JSON.stringify(r));
  check('3 in a cinematic there is no hint', r.cine === null);
  check('4 the chip is kept inside the canvas: beside the pointer, and flipped at the right and the bottom edge', m.J(`[campRHintPlace({ x: 100, y: 100 }, 1, 1280, 720), campRHintPlace({ x: 1270, y: 715 }, 1, 1280, 720)]`).map(p => p.left + ',' + p.top).join(' ') === '118,120 1102,669', JSON.stringify(m.J(`[campRHintPlace({ x: 100, y: 100 }, 1, 1280, 720), campRHintPlace({ x: 1270, y: 715 }, 1, 1280, 720)]`)));
}
console.log('D. the cruiser picked: E is her order at the mouse, as the right click is');
{ const m = mk();
  const r = m.J(`(() => { ${SETUP.replace(LANE, LANE + ' campFleetQInstall(false); campWeInstall(false);')} const S = campClickOrdState(C), b = [ord(noor), ord(pim)]; S.sel = 'cruiser';
    const e1 = campWeKey(C, 'KeyE', { x: empty.x, y: empty.y }, 1), o1 = C.clickord.cruiser ? C.clickord.cruiser.kind : '', wing1 = [ord(noor), ord(pim)].join() === b.join(), sel1 = S.sel;
    const e2 = campWeKey(C, 'KeyE', { x: s.x, y: s.y }, 1), o2 = C.clickord.cruiser ? C.clickord.cruiser.kind + ':' + C.clickord.cruiser.target : '', wing2 = [ord(noor), ord(pim)].join() === b.join();
    const e3 = campWeKey(C, 'KeyE', null, 1);
    S.sel = ''; const e4 = campWeKey(C, 'KeyE', { x: s.x, y: s.y }, 1);
    return { e1: [e1.used, e1.ok, o1, wing1, sel1], e2: [e2.ok, o2 === 'attack:' + s.id, wing2], e3: [e3.used, e3.ok], e4: [e4.ok, ord(noor), ord(pim)] }; })()`);
  check('1 E on empty space sends HER there (the click orders\' own go); the wing\'s orders are untouched and she stays picked', r.e1.join() === 'true,true,go,true,cruiser', JSON.stringify(r));
  check('2 E on a hostile: she closes with it; the wing untouched; E with no mouse does nothing', r.e2.join() === 'true,true,true' && r.e3.join() === 'true,false', JSON.stringify(r));
  check('3 with her let go E is the whole wing\'s again', r.e4[0] === true && /^attack:/.test(r.e4[1]) && r.e4[1] === r.e4[2], JSON.stringify(r.e4));
  const off = m.J(`(() => { CAMP.flags.m1deploy = false; ${SETUP.replace(LANE, LANE + ' campFleetQInstall(false); campWeInstall(false);')} const S = campClickOrdState(C); S.sel = 'cruiser'; const e = campWeKey(C, 'KeyE', { x: s.x, y: s.y }, 1); const v = [e.ok, !C.clickord.cruiser, /^attack:/.test(ord(noor))]; CAMP.flags.m1deploy = true; return v; })()`);
  check('4 the switch off: E is the wing\'s even with her picked, as before', off.join() === 'true,true,true', off.join());
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
