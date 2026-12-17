// smoke: in mission 1.2 Hale's "Noor, left. Pim, with me." is an order (src/m2story.js m2storyWing; Troy's status page, 12 Dec 2026): Noor guards a point on the left flank of the raid, Pim forms on Hale, and Hale, only while a Q order is flying him, flies to the claim and attacks the raiders by the click orders' own go and attack, so the raid is on the screen; when no raider is left at the claim the wing forms up again; with the stick in the player's hand Hale is left alone, and a flight key ends his part for good; the switch off is the old mission; the mission is still won
// Run: node tests/m2wing.mjs   (exit code 1 on a failed check)
// Before: nobody moved on the line, and with no hand on the stick the raid, 3,000 px east of the cruiser, played out off the screen for a minute and the mission was won without the player seeing a hostile until the ambush.
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
// mission 1.2 as the lane page plays it. q: 'go' presses Q 1 six seconds in (the fleet code then holds Hale in his place: no hand on the stick); '' gives no order (the stick is the player's). Flown to the line (or, with the
// switch off, to the raid's cue) with no key. Every tick: how near the nearest raider is to Hale, and whether one is on his screen (within 900 px across and 450 px up or down of him)
function mk(q = 'go', tune = '', addr = '?preview=1') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${tune}
    const C = window.C = campNew(1, [], { seed: 3, mission: 1 }); campCockpitStartPilot(C); window.F = C.by[C.cockpit.id]; window.near = 1e9; window.seen = -1; window.kills0 = 0;
    window.noor = () => m1storyUnit(C, 'Noor'); window.pim = () => m1storyUnit(C, 'Pim'); window.d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    window.raiders = () => C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.m2 && u.m2.raider);
    window.__tick = k => { for (let i = 0; i < k && !C.result; i++) { campStep(C, 1 / 60); C.events.length = 0; if (C.cockpit && F.hp > 0 && C.m1.m2t.raid != null && !C.cues.m2ambush) raiders().forEach(u => { near = Math.min(near, d(u, F)); if (seen < 0 && Math.abs(u.x - F.x) < 900 && Math.abs(u.y - F.y) < 450) seen = C.t / 1000; }); } };
    __tick(360); ${q ? `campFleetQDo(C, '${q}', 'key');` : ''}
    for (let i = 0; i < 60 * 200 && C.cues.m2raid == null; i++) __tick(1); window.tRaid = C.t / 1000;
    for (let i = 0; i < 60 * 30 && !C.m1.wing && ${/m2wing/.test(tune + addr) ? 'false' : 'true'}; i++) __tick(1); window.tLine = C.t / 1000; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}
const r0 = x => Math.round(x);

console.log('A. the switch and the line');
{ const { g, J } = mk();
  check('1 ON in the table; on where the fleet orders are', J('CAMP.flags.m2wing') === true && J('m2storyWingOn(C)') === true);
  check('2 the line is Hale\'s, in the raid\'s scene, words unchanged, and it gives the order', J(`(() => { const l = M2STORY.flow.scenes.find(s => s.id === 'raid').lines[1]; return [l.who, l.text, l.do]; })()`).join('|') === 'Hale|Noor, left. Pim, with me.|wing');
  check('3 it is given on the line, seconds after the raid\'s cue (the Foreman\'s line first), once', J('!!C.m1.wing') && J('tLine - tRaid') > 0.5 && J('tLine - tRaid') < 12 && J('C.cues.m2wing') > 0 && J('m2storyWing(C)') === false, JSON.stringify(J('[tRaid, tLine]')));
  const W = J('C.m1.wing'), rel = J(`(() => { const W = C.m1.wing, c = C.carrier, a = Math.atan2(W.cl.y - c.y, W.cl.x - c.x), dx = W.at.x - W.cl.x, dy = W.at.y - W.cl.y; return { fw: dx * Math.cos(a) + dy * Math.sin(a), left: dx * Math.sin(a) - dy * Math.cos(a), far: d(W.cl, c) }; })()`);
  check('4 NOOR, LEFT: she guards a point on the LEFT flank of the raid: abreast of the miners\' claim as the wing looks at it from the cruiser, 420 px to its left (the pilots\' own Guard of a point)', J('JSON.stringify(noor().order)') === JSON.stringify({ type: 'guard', at: { kind: 'point', x: W.at.x, y: W.at.y } }) && Math.abs(rel.left - 420) < 40 && Math.abs(rel.fw) < 120 && rel.far > 300, JSON.stringify(rel));
  check('5 PIM, WITH ME: he guards Hale (the order "With me" gives a pilot)', J('JSON.stringify(pim().order)') === J('JSON.stringify({ type: "guard", at: { kind: "ship", id: F.id } })'));
  check('6 HALE, with a Q order flying him: he goes too, by the click orders\' own orders (a go to the claim, or an attack when a raider is already there: the pilots\' Hold or Attack flies him; the Q order\'s hand is lifted; the order\'s line shows)', J('[C.m1.wing.hale, C.fq.home, ["go", "attack"].indexOf(C.clickord.hale.kind) >= 0, ["hold", "attack"].indexOf(F.order.type) >= 0, campClickOrdShow(C).list.length, C.m1.wing.was]').join() === 'true,,true,true,1,go', JSON.stringify(J('[C.m1.wing.hale, C.fq.home, C.clickord.hale && C.clickord.hale.kind]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('B. the raid comes on the screen, and the wing forms up after it');
{ const on = mk(), off = mk('go', 'CAMP.flags.m2wing = false;');
  on.run('window.tSeen = -1; window.kinds = {}; window.pimFar = 0; window.pimNear = 1e9; window.bad = 0; window.lastTg = ""; window.noorNear = 1e9; for (let i = 0; i < 60 * 90 && !C.m1.wing.done; i++) { __tick(1); const O = C.clickord.hale; if (O) { kinds[O.kind] = 1; if (O.kind === "attack" && O.target !== lastTg) { lastTg = O.target; if (d(C.by[O.target], C.m1.wing.cl) > M2STORY.wing.chase + 60) bad++; } } pimFar = Math.max(pimFar, d(pim(), F)); pimNear = Math.min(pimNear, d(pim(), F)); noorNear = Math.min(noorNear, d(noor(), C.m1.wing.at)); } window.tDone = C.t / 1000;');
  off.run('for (let i = 0; i < 60 * 90 && !(C.m1.raiders > 0 && !raiders().length); i++) __tick(1);');
  check('1 with the order: a raider is on Hale\'s screen within 15 s of the line and he gets within 500 px of one; without it he stays in his place beside the cruiser, farther from them than with it (since 16 Dec 2026 she stands by the claim, so the raid is on the screen either way)', on.J('seen') > 0 && on.J('seen - tLine') < 15 && on.J('near') < 500 && off.J('near') > on.J('near'), JSON.stringify([on.J('[seen - tLine, near]').map(r0), off.J('[seen, near]').map(r0)]));
  check('2 Hale went at the raiders at the claim (attack), by click orders only, and each raider he was sent at was at the claim (within the chase line) when he was sent', on.J('kinds.attack') === 1 && on.J('Object.keys(kinds).every(k => k === "go" || k === "attack")') && on.J('bad') === 0, JSON.stringify(on.J('[kinds, bad]')));
  check('3 Noor reached her flank (within 300 px of her point); Pim formed on Hale (within 500 px of him at some time) and never left him by more than the pilots\' own leash', on.J('noorNear') < 300 && on.J('pimNear') < 500 && on.J('pimFar <= CAMP.flight.leash + 400'), JSON.stringify(on.J('[noorNear, pimNear, pimFar]').map(r0)));
  check('4 no raider left at the claim: the wing forms up: Noor and Pim guard the cruiser again, Hale\'s click order is over and the Q order that had him has him again', on.J('[C.m1.wing.done, noor().order.type, noor().order.at.kind, pim().order.at.kind, !!C.clickord.hale, C.fq.home]').join() === 'true,guard,carrier,carrier,false,go' && on.J('tDone - tLine') < 80, JSON.stringify(on.J('[tDone - tLine, C.fq.home]')));
  on.run('__tick(60 * 30);');
  check('5 30 s on Hale is back in his place of the order (within 40 px of it), held there', on.J('(() => { const q = campFleetQSlotAt(C, "hale", 0); return [d(F, q) < 40, C.fq.home]; })()').join() === 'true,go', JSON.stringify(on.J('d(F, campFleetQSlotAt(C, "hale", 0))')));
  on.run('__tick(60 * 420);'); off.run('__tick(60 * 420);');
  check('6 the mission goes on to its end and is won, with the order and without; every scene of the story was spoken in its order', on.J('C.result') === 'won' && off.J('C.result') === 'won' && on.J('M2STORY.flow.scenes.map(s => s.id).every(id => C.m1.flow.endAt[id] != null)') === true, JSON.stringify([on.J('C.result'), off.J('C.result'), on.J('Object.keys(C.m1.flow.endAt)')]));
  check('nothing was thrown', on.g.errors.length === 0 && off.g.errors.length === 0, on.g.errors.concat(off.g.errors).join(' | '));
}

console.log('C. the stick is the player\'s');
{ const hand = mk('');
  check('1 no Q order flying him (the player has the stick): Hale is given nothing, no click order, no way home; Noor and Pim still obey the line', hand.J('[C.m1.wing.hale, !!C.clickord && !!C.clickord.hale, C.fq.home, noor().order.at.kind, pim().order.at.kind]').join() === 'false,false,,point,ship');
  const key = mk();
  key.run('__tick(120); C.cockpit.input.thrust = 1; __tick(1); window.a = [!!C.clickord.hale, C.m1.wing.hale, C.fq.home]; C.cockpit.input.thrust = 0; for (let i = 0; i < 60 * 90 && !C.m1.wing.done; i++) { __tick(1); if (C.clickord.hale) window.again = true; }');
  check('2 a flight key on the way: his order ends that tick, and the line never takes him again (no new order while raiders are at the claim, and no Q order put back when the wing forms up)', key.J('a').join() === 'false,false,' && key.J('window.again === undefined') && key.J('[C.m1.wing.done, C.fq.home]').join() === 'true,');
  const own = mk();
  own.run('noor().order = { type: "hold", at: { x: F.x + 100, y: F.y } }; for (let i = 0; i < 60 * 90 && !C.m1.wing.done; i++) __tick(1);');
  check('3 an order the player gave a pilot since stands when the wing forms up (Noor holds where he put her); Pim, still on the line\'s order, guards the cruiser', own.J('[C.m1.wing.done, noor().order.type, pim().order.at.kind]').join() === 'true,hold,carrier');
  check('nothing was thrown', hand.g.errors.concat(key.g.errors, own.g.errors).length === 0);
}

console.log('D. the switch off, and what is left alone');
{ const off = mk('go', 'CAMP.flags.m2wing = false;'), addr = mk('go', '', '?preview=1&m2wing=0');
  [off, addr].forEach((m, i) => { m.run('__tick(60 * 12);');
    check(`${i ? '2 ?m2wing=0' : '1 the flag off'}: the line is only words: nobody is ordered, Hale is held in his place by Q 1 as before`, m.J('[m2storyWingOn(C), C.m1.wing === undefined, noor().order.at.kind, pim().order.at.kind, C.fq.home, !!(C.clickord && C.clickord.hale)]').join() === 'false,true,carrier,carrier,go,false'); });
  check('3 the story run bare (no fleet orders, as tests/m2story.mjs runs it): the order is never given', off.J('(() => { CAMP.flags.m2wing = true; const was = CAMP.cockpit.fleetq; CAMP.cockpit.fleetq = 0; const v = [m2storyWingOn(C), m2storyWing(C)]; CAMP.cockpit.fleetq = was; CAMP.flags.m2wing = false; return v; })()').join() === 'false,false');
  const src = readFileSync(ROOT + '/src/m2story.js', 'utf8');
  check('4 nothing new is flown: Noor and Pim get the pilots\' own Guard, Hale the click orders\' own give (go and attack), and the code is in the story\'s file alone', /type: 'guard', at: \{ kind: 'point'/.test(src) && /type: 'guard', at: \{ kind: 'ship', id: hale\.id \}/.test(src) && src.split('campClickOrdHaleGive(C, {').length === 3 && !/campSeek\(f|campMove\(f|f\.vx|f\.rot =/.test(src.slice(src.indexOf('function m2storyWingHale'), src.indexOf('function m2storyAmbushHold'))));
}

console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
