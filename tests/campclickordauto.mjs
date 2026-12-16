// smoke: Hale stays on auto after a click attack (Troy, 16 Dec 2026), and settles in his place: with ace flight on the kill leads to the next hostile, then to the ore of wrecks, then home beside the cruiser nose first; a new one wakes him; a flight key, a Q order or the mission's end ends it; past his place he curves round, never backwards; with ace flight off all of it is as it was
// Run: node tests/campclickordauto.mjs   (exit code 1 on a failed check)
// The rules: src/campclickord.js (campClickOrdAutoStep), src/campfleetq.js (campFleetQHome, "past his place"), src/campautocollect.js. The lane's mission 1.1 at 60 steps a second, its own hostiles taken out so each scene is its own.
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(ace = true) {
  const g = nodeGame({ m1story: 'table', store: new Map() }), J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; CAMP.flags.aceflight = ${ace};
    const C = window.C = campNew(1, [], { seed: 3 }); campCockpitStartPilot(C); window.dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); window.mine = []; window.ev = [];
    window.foe = (x, y, hp, kind) => { const u = campSpawn(C, kind || 'raider', x, y); u.hp = u.maxHp = hp || 40; u.goal = 'carrier'; u.at0 = [x, y]; mine.push(u); return u; }; // (a target that sits where it was put: these scenes are about what he does next, not about the duel)
    const c = C.carrier; window.still = true; // the cruiser is held where she is, and the mission's own hostiles and wrecks are taken away: each scene is its own
    window.__tick = (k, f) => { for (let i = 0; i < k; i++) { const at = [c.x, c.y, c.rot]; campStep(C, 1 / 60); C.ships = C.ships.filter(u => u.team !== 'alien' || mine.indexOf(u) >= 0); mine.forEach(u => { u.x = u.at0[0]; u.y = u.at0[1]; u.vx = u.vy = 0; }); if (still) { c.x = at[0]; c.y = at[1]; c.rot = at[2]; c.vx = c.vy = 0; C.nav = null; } C.events.forEach(e => ev.push(e)); C.events.length = 0; C.result = null; if (f) f(i); } };
    __tick(360); window.F = C.by[C.cockpit.id]; C.pickups.length = 0; C.fq.home = ''; C.fq.wrote = '';
    window.put = (fw, rt) => { const h = c.rot; F.x = c.x + Math.cos(h) * fw - Math.sin(h) * rt; F.y = c.y + Math.sin(h) * fw + Math.cos(h) * rt; F.vx = F.vy = 0; F.rot = h; };
    window.by = (fw, rt) => ({ x: c.x + Math.cos(c.rot) * fw - Math.sin(c.rot) * rt, y: c.y + Math.sin(c.rot) * fw + Math.cos(c.rot) * rt });
    window.attack = t => campClickOrdGive(C, 'hale', { kind: 'hostile', id: t.id, unit: t, x: t.x, y: t.y, name: 'x' });
    window.O = () => C.clickord && C.clickord.hale; window.slot = () => campFleetQSlotAt(C, 'hale', 0);
    window.wing = on => C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u !== F).forEach(u => { if (!on) { u.x = c.x - 9000; u.y = c.y; u.order = { type: 'hold', at: { x: u.x, y: u.y } }; } }); }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}

console.log('A. the kill leads to the next one, then home');
{ const { g, J, run } = mk();
  run('wing(false); put(700, 0); window.a = foe(...Object.values(by(1100, 0)), 30); window.b = foe(...Object.values(by(1300, 500)), 200); b.vmax = 40; ev.length = 0; window.__r = attack(a); window.__seen = []; window.__gap = 0; for (let i = 0; i < 60 * 40 && a.hp > 0; i++) __tick(1);');
  check('the order is given and the first is dead', J('[__r.ok, a.hp > 0]').join() === 'true,false');
  run('__tick(3);');
  check('within three ticks the order stands at the next one, and the picture and the red line show that one', J('[O() && O().kind, O() && O().target === b.id, campClickOrdFlying(C), campClickOrdShow(C).list.filter(e => e.who === "hale").map(e => Math.round(Math.hypot(e.to.x - b.x, e.to.y - b.y))).join(), campAtkLines(C).filter(l => l.from === F).map(l => l.to === b).join()]').join('|') === 'attack|true|true|0|true', JSON.stringify(J('[O(), campClickOrdShow(C)]')));
  check('the selection panel says so too', /^attacking/.test(J('campRClickDoing(C, { who: "hale", unit: F })')));
  run('for (let i = 0; i < 60 * 60 && b.hp > 0; i++) __tick(1); C.pickups.length = 0;');
  check('he kills that one as well, with no order in between', J('b.hp > 0') === false, JSON.stringify(J('[b.hp, O()]')));
  run('C.pickups.length = 0; window.__back = 0; __tick(60 * 25, () => { C.pickups.length = 0; const s = slot(), v = Math.hypot(F.vx, F.vy); if (v > 30 && Math.abs(campWrap(Math.atan2(F.vy, F.vx) - F.rot)) > 1.6 && dist(F, s) > 80) __back++; });');
  check('none left: he is in his place by the cruiser, still, his nose on her heading, still flown for him', J('[dist(F, slot()) < 30, Math.hypot(F.vx, F.vy) < 8, Math.abs(campWrap(F.rot - slot().face)) < 0.15, campClickOrdFlying(C), O().kind, C.fq.home]').join() === 'true,true,true,true,guard,auto', JSON.stringify(J('[dist(F, slot()), F.vx, F.vy, O(), C.fq.home]')));
  check('he did not fly home tail first', J('__back') < 30, J('__back'));
  check('the panel says he guards the cruiser; no ring or line is drawn on her', /^guarding/.test(J('campRClickDoing(C, { who: "hale", unit: F })')) && J('campClickOrdShow(C).list.filter(e => e.who === "hale").length') === 0);
  check('the events: one order given, none ended, none for a new target or for the way home', J('[ev.filter(e => e.type === "clickord" && e.who === "hale").length, ev.filter(e => e.type === "fqhome").length]').join() === '1,0', JSON.stringify(J('ev.filter(e => e.type === "clickord" || e.type === "fqhome")')));
  run('window.d = foe(...Object.values(by(600, 300)), 20); __tick(3);');
  check('a new hostile near the cruiser wakes him', J('[O().kind, O().target === d.id, C.fq.home]').join() === 'attack,true,', JSON.stringify(J('[O(), C.fq.home]')));
  run('for (let i = 0; i < 60 * 40 && d.hp > 0; i++) __tick(1);'); check('and he kills it', J('d.hp > 0') === false, J('[d.hp, dist(F, d), O(), F.ace, F.hp]') && JSON.stringify(J('[d.hp, dist(F, d), dist(d, C.carrier), O(), F.ace.mode, F.hp, C.by[d.id] === d]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('B. the ore of wrecks, by the wing\'s own rule');
{ const { g, J, run } = mk();
  run('wing(false); put(500, 0); C.ore = 0; window.a = foe(...Object.values(by(800, 0)), 20); attack(a); for (let i = 0; i < 60 * 40 && a.hp > 0; i++) { __tick(1); } C.pickups.length = 0; const p = by(150, 600); window.P = { id: "wreck-t", kind: "wreck", x: p.x, y: p.y, vx: 0, vy: 0, ore: 30, born: C.t + 1e9 }; C.pickups.push(P); __tick(30);');
  run('window.__mid = [O().kind, P.acBy === F.id, campRClickDoing(C, { who: "hale", unit: F })]; for (let i = 0; i < 60 * 20 && C.pickups.indexOf(P) >= 0; i++) __tick(1);');
  check('on auto, no hostile about: he goes for it (claimed by him, the panel says so) and takes it', J('[__mid[0], __mid[1], __mid[2], C.pickups.indexOf(P) < 0]').join() === 'fetch,true,fetching ore,true', JSON.stringify(J('[__mid, dist(F, P), C.pickups.length]')));
  run('__tick(60 * 20);'); check('then back to his place', J('dist(F, slot()) < 30 && C.fq.home === "auto"'), JSON.stringify(J('[dist(F, slot()), O()]')));
  run('const p = by(150, -600); P = Object.assign({}, P, { x: p.x, y: p.y, acBy: null, acAt: 0 }); C.pickups.push(P); __tick(40); window.__a = O().kind; window.d = foe(...Object.values(by(300, 500)), 4000); __tick(3);');
  check('a hostile comes first: the errand is dropped', J('[__a, O().kind, O().target === d.id]').join() === 'fetch,attack,true', JSON.stringify(J('[__a, O()]')));
  run('C.ships = C.ships.filter(u => u !== d); delete C.by[d.id]; C.ore = CAMP.ore.cap; __tick(60 * 5);'); check('a full bay: he leaves it', J('O().kind') === 'guard' && J('C.pickups.indexOf(P) >= 0'), JSON.stringify(J('O()')));
  run('C.ore = 0; __tick(30); window.__b = O().kind; C.cockpit.input.thrust = 1; __tick(1); window.__c = [!!O(), C.fq.home]; C.cockpit.input.thrust = 0; const p = { x: F.x + 400, y: F.y + 300 }; P.x = p.x; P.y = p.y; P.acBy = null; F.vx = F.vy = 0; window.__x = [F.x, F.y]; __tick(60 * 6);');
  check('a key ends the errand, and with the stick his he is never sent on one', J('[__b, __c[0], __c[1], C.pickups.indexOf(P) >= 0, Math.hypot(F.x - __x[0], F.y - __x[1]) < 20, P.acBy !== F.id]').join() === 'fetch,false,,true,true,true', JSON.stringify(J('[__b, __c, P.acBy, F.x - __x[0], F.y - __x[1]]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('C. his hand, a Q order, a target lost, the end');
{ const { g, J, run } = mk();
  const sc = 'wing(false); mine.length = 0; C.ships = C.ships.filter(u => u.team !== "alien"); C.pickups.length = 0; C.fq.home = ""; C.fq.wrote = ""; campClickOrdLift(C); put(500, 0); ';
  run(sc + 'window.a = foe(...Object.values(by(800, 0)), 20); window.b = foe(...Object.values(by(900, 400)), 4000); attack(a); for (let i = 0; i < 60 * 40 && a.hp > 0; i++) __tick(1); __tick(30); window.__w = O().target === b.id; window.__v = [F.vx, F.vy, F.rot]; C.cockpit.input.turn = 1; ev.length = 0; __tick(1);');
  check('a flight key in the chase of the next one: the stick is his the same tick, his speed and heading kept', J('[__w, !O(), campClickOrdFlying(C), C.cockpit.id === F.id, Math.hypot(F.vx - __v[0], F.vy - __v[1]) < 25, Math.abs(campWrap(F.rot - __v[2])) < 0.12, ev.filter(e => e.type === "clickord").map(e => e.why).join()]').join() === 'true,true,false,true,true,true,stick', JSON.stringify(J('[O(), __v, F.vx, F.vy, F.rot, ev.map(e => e.type)]')));
  run('C.cockpit.input.turn = 0; __tick(60);'); check('and it stays his', J('!O() && C.fq.home === ""'));
  run(sc + 'window.a = foe(...Object.values(by(800, 0)), 20); attack(a); for (let i = 0; i < 60 * 40 && a.hp > 0; i++) { __tick(1); } C.pickups.length = 0; __tick(60 * 2, () => { C.pickups.length = 0; }); window.__h = C.fq.home; window.__v = [F.vx, F.vy, F.rot]; C.cockpit.input.thrust = 1; __tick(1);');
  check('a key on the way home: the same', J('[__h, !O(), C.fq.home, Math.hypot(F.vx - __v[0], F.vy - __v[1]) < 25]').join() === 'auto,true,,true', JSON.stringify(J('[__h, O(), C.fq.home, __v, F.vx, F.vy]')));
  run('C.cockpit.input.thrust = 0; __tick(60);');
  run(sc + 'window.a = foe(...Object.values(by(800, 0)), 20); attack(a); for (let i = 0; i < 60 * 40 && a.hp > 0; i++) __tick(1); C.pickups.length = 0; __tick(30, () => { C.pickups.length = 0; }); campFleetQDo(C, "defend", "key"); __tick(3);');
  check('a Q order on the way home takes its place', J('[!O(), C.fq.home, C.fq.mode]').join() === 'true,defend,defend', JSON.stringify(J('[O(), C.fq.home, C.fq.mode]')));
  run(sc + 'C.fq.mode = "go"; window.a = foe(...Object.values(by(800, 0)), 20); window.b = foe(...Object.values(by(900, 400)), 4000); attack(a); for (let i = 0; i < 60 * 40 && a.hp > 0; i++) __tick(1); __tick(30); campFleetQDo(C, "go", "key"); C.fq.home = "go"; __tick(3);');
  check('a Q order in the fight too', J('[!O(), C.fq.home]').join() === 'true,go', JSON.stringify(J('[O(), C.fq.home]')));
  run(sc + 'window.a = foe(...Object.values(by(800, 0)), 4000); attack(a); __tick(60); a.docked = true; __tick(2); window.__k = O() && O().kind; a.docked = false; C.ships = C.ships.filter(u => u !== a); delete C.by[a.id]; __tick(2);');
  check('the target docked, or gone from the battle: home, and nothing throws', J('[__k, O() && O().kind, C.fq.home]').join() === 'guard,guard,auto', JSON.stringify(J('[__k, O(), C.fq.home]')));
  run(sc + 'window.a = foe(...Object.values(by(800, 0)), 4000); attack(a); a.running = true; const q = by(3600, 0); F.x = q.x; F.y = q.y; a.at0 = [q.x + 300, q.y]; a.x = q.x + 300; a.y = q.y; __tick(3);');
  check('a runner past the leash: he turns for home, and is not sent out again at it', J('[O() && O().kind, C.fq.home]').join() === 'guard,auto' && (run('__tick(60);'), J('O().kind')) === 'guard', JSON.stringify(J('[O(), C.fq.home]')));
  run(sc + 'window.a = foe(...Object.values(by(800, 0)), 20); attack(a); for (let i = 0; i < 60 * 40 && a.hp > 0; i++) __tick(1); C.pickups.length = 0; __tick(20); C.result = "won"; window.__q = [F.x, F.y]; for (let i = 0; i < 5; i++) campStep(C, 1 / 60);');
  check('the mission ends: nothing flies him any more, no new order is taken, and nothing is drawn for one', J('[F.x - __q[0], F.y - __q[1], attack(a).ok, campAtkLines(C).length, campClickOrdShow(C).list.filter(e => e.who === "hale").length]').join() === '0,0,false,0,0', JSON.stringify(J('[F.x - __q[0], F.y - __q[1], attack(a), campAtkLines(C).length, C.result]')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('D. only then: the story\'s own orders, the other orders, and ace flight off');
{ const { J, run } = mk();
  run('wing(false); put(500, 0); window.a = foe(...Object.values(by(800, 0)), 20); campClickOrdHaleGive(C, { kind: "hostile", id: a.id, unit: a, x: a.x, y: a.y, name: "x" }); for (let i = 0; i < 60 * 40 && a.hp > 0; i++) __tick(1); __tick(2);');
  check('an attack the story gives him ends with the kill, as it did', J('[a.hp > 0, !O()]').join() === 'false,true');
  const off = mk(false); off.run('wing(false); put(500, 0); window.a = foe(...Object.values(by(800, 0)), 20); window.b = foe(...Object.values(by(900, 400)), 4000); attack(a); for (let i = 0; i < 60 * 40 && a.hp > 0; i++) __tick(1); __tick(2);');
  check('ace flight off: the kill ends the order and the stick is free', off.J('[a.hp > 0, !O(), C.fq.home]').join() === 'false,true,');
}

console.log('E. he settles: past his place he curves round, nose first');
for (const [ahead, side, speed] of [[120, 0, 0], [200, 60, 60], [300, -100, 150], [90, 20, 100]]) {
  const { J, run } = mk();
  run(`wing(false); C.fq.mode = 'go'; const q = slot(), cs = Math.cos(q.face), sn = Math.sin(q.face); F.x = q.x + cs * ${ahead} - sn * ${side}; F.y = q.y + sn * ${ahead} + cs * ${side}; F.rot = q.face; F.vx = cs * ${speed}; F.vy = sn * ${speed}; C.fq.home = 'go'; C.fq.wrote = ''; C.cockpit.settle = false;
    window.__at = null; window.__off = 0; window.__rev = 0; __tick(60 * 14, i => { const s = slot(), d = dist(F, s), v = Math.hypot(F.vx, F.vy), o = v > 25 ? Math.abs(campWrap(Math.atan2(F.vy, F.vx) - F.rot)) : 0; if (d > 75 && o > 1.2) __off++; if (C.cockpit.input.reverse) __rev++; if (d < 25 && v < 12) { if (__at == null) __at = i / 60; } else __at = null; });`);
  check(`${ahead} px past it, ${side} px to the side, at ${speed} px/s: in his place and still inside 10 s, his nose always the way he flies, no reversing`, J('__at') != null && J('__at') < 10 && J('[__off, __rev]').join() === '0,0', JSON.stringify(J('[__at, __off, __rev, dist(F, slot())]')));
}
console.log(failed ? `campclickordauto: ${failed} of ${n} checks FAILED` : `campclickordauto: all ${n} checks passed`); process.exit(failed ? 1 : 0);
