// smoke: Mission 1's deploying, rule 1 (src/m1deploy.js, switch CAMP.flags.m1deploy; Troy, 18 Dec 2026): the cruiser's job is the transport; an order takes her off it and the transport is then exposed; on a spot she holds, on the transport she is back on her job, after an enemy she goes back by herself; she is slow on an order; W calls the wing, not her; the story wins; the switch off is the mission as it was
// Run: node tests/m1deploy-guard.mjs   (exit code 1 on a failed check; about 15 s)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const LANE = `location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1;`;   // mission 1.1 as the lane page plays it (the fleet orders on)
const mk = () => { const g = nodeGame({ m1story: 'table', store: new Map() }); return { g, J: e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`)) }; };
// a battle 20 s in (the transport is under way, the cruiser on station astern of her), and the helpers a check uses
// (every check ends before the ambush, 84 s in: its own rules are tests/m1deploy-fights.mjs)
const SETUP = `${LANE} const C = campNew(1, [], { seed: 1 }); campCockpitStartPilot(C); const run = s => { for (let i = 0; i < 60 * s && !C.result; i++) { campStep(C, 1 / 60); C.events.length = 0; } };
  run(20); const c = C.carrier, f = C.by['freighter-t1'], D = () => C.m1.dep, gap = () => Math.round(campDist(c, f)), give = (x, y) => campClickOrdGive(C, 'cruiser', campClickOrdHit(C, x, y, 1));`;

console.log('A. the switch');
{ const m = mk();
  check('1 ON in the table; on in the lane; off by the address ?m1deploy=0; off where the fleet orders are not (the story run bare); off in Mission 2', m.J(`(() => { ${LANE} const C = campNew(1, [], { seed: 1 }), v = [CAMP.flags.m1deploy, m1deployOn(C)]; const was = location; location = { search: '?preview=1&m1deploy=0', pathname: was.pathname }; v.push(m1deployOn(C)); location = was; CAMP.cockpit.fleetq = 0; v.push(m1deployOn(C)); CAMP.cockpit.fleetq = 1; C.m1.m2 = true; v.push(m1deployOn(C)); return v.join(); })()`) === 'true,true,false,false,false');
  check('2 on, the story\'s scene table has the captions (text only: no recording is asked for) and the story\'s own scenes are all there, in their order; off, the table is the story\'s own', m.J(`(() => { ${LANE} const C = campNew(1, [], { seed: 1 }), T = C.m1.table, own = M1FLOW.scenes.map(s => s.id).join(), dep = T.scenes.filter(s => s.dep); CAMP.flags.m1deploy = false; const C2 = campNew(1, [], { seed: 1 }), T2 = C2.m1.table || M1FLOW; CAMP.flags.m1deploy = true;
    return [T.scenes.filter(s => !s.dep && !s.sf).map(s => s.id).join() === own, dep.length >= 2, dep.every(s => s.noRec && s.when.cue === s.id && s.lines.every(l => l.who && l.text)), T2.scenes.some(s => s.dep), M1FLOW.scenes.some(s => s.dep)]; })()`).join() === 'true,true,true,false,false');
}

console.log('B. her job, and an order that takes her off it');
{ const m = mk();
  const r = m.J(`(() => { ${SETUP} const o = {}; run(0.1);
    o.start = [D().job, D().exposed, gap() < 700, m1deployCruiserWord(C)];
    const p = { x: c.x - 1500, y: c.y + 900 }, g = give(p.x, p.y); o.give = [g.ok, g.verb]; let vmax = 0; for (let i = 0; i < 60 * 25; i++) { campStep(C, 1 / 60); C.events.length = 0; vmax = Math.max(vmax, Math.hypot(c.vx, c.vy)); if (i === 60) o.going = [D().job, !!C.clickord.cruiser]; }
    o.hold = [D().job, !!D().hold, Math.round(Math.hypot(c.vx, c.vy)) < 8, Math.hypot(c.x - p.x, c.y - p.y) < 400, D().exposed, gap() > 700, m1deployCruiserWord(C)]; o.vmax = Math.round(vmax);
    const at = [c.x, c.y]; run(8); o.stays = Math.hypot(c.x - at[0], c.y - at[1]) < 60;
    const g2 = give(f.x, f.y); run(0.1); o.back = [g2.ok, g2.verb, D().job, !C.clickord.cruiser, !D().hold]; run(28); o.home = [gap() < 700, D().exposed, D().orders];
    return o; })()`);
  check('1 at rest her job is the transport: within reach of her, not exposed, and the crew tab says so', r.start.join() === 'freighter,false,true,guarding the freighter', r.start.join());
  check('2 sent to a spot (the click orders\' own order) she goes, then HOLDS there: at rest near the spot, off her job, and the keeper does not take her back', r.give.join() === 'true,go' && r.going.join() === 'go,true' && r.hold.slice(0, 4).join() === 'hold,true,true,true' && r.stays, JSON.stringify(r));
  check('3 the transport is then EXPOSED (she is more than 700 px away) and the tab says it', r.hold.slice(4).join() === 'true,true,away: freighter exposed', r.hold.join());
  check('4 she is slow on an order: never over about 150 px/s (her top speed is 210; a tick of her engine on top of the cap)', r.vmax <= 158 && r.vmax > 100, r.vmax);
  check('5 ordered onto the transport she is on her job again: the click order is over, the keeper has her, and she is back beside the transport and not exposed', r.back.join() === 'true,guard,freighter,true,true' && r.home.slice(0, 2).join() === 'true,false', JSON.stringify([r.back, r.home]));
  check('6 the orders that took her away are counted (one: guarding the transport is not one)', r.home[2] === 1, r.home[2]);
}
{ const m = mk();
  const r = m.J(`(() => { ${SETUP} const o = {}; const s = campSpawn(C, 'skiff', c.x - 1300, c.y + 1300); s.hp = s.maxHp = 50000; s.m1hold = { kind: 'station', ox: -1500, oy: 1500, weave: 0, w: 1, ph: 0 }; run(0.1);
    const g = give(s.x, s.y); run(1); o.atk = [g.ok, g.verb, D().job, m1deployCruiserWord(C)]; run(15); o.said = [D().exposed, C.cues.depexposed != null];
    s.hp = 0; s.gone = true; run(1); o.after = [D().job, !!D().hold, !C.clickord.cruiser]; run(40); o.home = [gap() < 700, D().exposed];
    return o; })()`);
  check('7 on an enemy she closes with it (the tab says so); away with a hostile about, Arjun says the transport is uncovered (the caption\'s cue)', r.atk.join() === 'true,attack,attack,closing with a hostile' && r.said.join() === 'true,true', JSON.stringify(r));
  check('8 when it is dead or gone she goes back to the transport by herself, and does not hold', r.after.join() === 'freighter,false,true' && r.home.join() === 'true,false', JSON.stringify(r));
}
{ const m = mk();
  const w = flag => m.J(`(() => { CAMP.flags.m1deploy = ${flag}; ${SETUP} const h = campCockpitFlown(C); h.x += 1800; h.y -= 900; const r = campWeForm(C, 'key'); run(3); const v = [r.ok, C.fq.mode, !!(C.nav && C.nav.on && C.nav.ref === h.id)]; CAMP.flags.m1deploy = true; return v; })()`);
  check('9 W (form on me) calls the wing and NOT the cruiser in this mission (with the switch off it brings her too, as before)', w(true).join() === 'true,with,false' && w(false).join() === 'true,with,true', JSON.stringify([w(true), w(false)]));
  const r = m.J(`(() => { ${SETUP} give(c.x - 1500, c.y + 900); run(2); const a = [D().job, !!C.clickord.cruiser]; C.m1cine = { on: true }; run(0.1); const b = [D().job, !C.clickord.cruiser, !C.nav]; C.m1cine = { on: false }; return a.concat(b); })()`);
  check('10 the story wins: a cinematic ends her order and the keeper has her', r.join() === 'go,true,freighter,true,true', r.join());
  const off = m.J(`(() => { CAMP.flags.m1deploy = false; ${SETUP} const g = give(c.x - 1500, c.y + 900); run(40); const v = [g.ok, C.m1.dep === undefined, m1deployCruiserWord(C), gap() < 700]; CAMP.flags.m1deploy = true; return v; })()`);
  check('11 the switch off: no state of this file, no word on the tab, and after a trip to a spot the keeper takes her back to the transport (as it always did)', off.join() === 'true,true,,true', off.join());
}

console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
