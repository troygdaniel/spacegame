// smoke: Pim gives them room (src/m1room.js, card space-game-pim-gives-room-ships-differ): in the story's mission 1.1, when Hale's "Give him room." is said, Pim's place in the formation moves 130 px further out, he eases there with no overshoot and holds it, he fights when sent and comes back to the wider place; the switch off is the old place
// Run: node tests/m1room.mjs   (exit code 1 on a failed check)
// Troy, 12 Dec 2026, on a picture of 1.1 just after the launch: "after hale asks pim to give him room move him". The line is in the scene on the road (src/m1flow.js): it was only words.
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };

// mission 1.1 as the lane page plays it (the new story, the fleet orders), Hale just launched and left alone; `order`: the Q order given six seconds in ('' none: the lane starts on order 1). Flown until the road's scene is over and 14 s more,
// Pim's place measured every tick in the frame of what he forms on (the cruiser, or Hale under order 2): rt px to its right, fw px ahead
function fly(seed, order = '', tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${tune}
    const C = window.C = campNew(1, [], { seed: ${seed} }); campCockpitStartPilot(C); window.__rec = []; window.__said = -1;
    const pim = () => C.ships.find(u => u.pilot === 'apollo' && u.hp > 0 && !u.docked), noor = () => C.ships.find(u => u.pilot === 'kara' && u.hp > 0 && !u.docked);
    window.__pim = pim; window.__noor = noor;
    const rel = (u, o) => { const a = o.rot, dx = u.x - o.x, dy = u.y - o.y; return { fw: dx * Math.cos(a) + dy * Math.sin(a), rt: -dx * Math.sin(a) + dy * Math.cos(a) }; };
    window.__ref = () => (C.fq.mode === 'with' ? C.by[C.cockpit.id] : C.carrier);
    window.__tick = k => { for (let i = 0; i < k; i++) { campStep(C, 1 / 60); const p = pim(), q = noor(), o = __ref(); if (__said < 0 && C.m1.room) __said = __rec.length;
      __rec.push({ t: C.t, p: p ? rel(p, o) : null, q: q ? rel(q, o) : null, v: p ? Math.hypot(p.vx - o.vx, p.vy - o.vy) : 0, lv: p ? -(p.vx - o.vx) * Math.sin(o.rot) + (p.vy - o.vy) * Math.cos(o.rot) : 0 }); } };
    __tick(360); ${order ? `campFleetQDo(C, '${order}', 'key');` : ''}
    for (let i = 0; i < 90 && !(C.m1.flow && C.m1.flow.endAt && C.m1.flow.endAt.road != null); i++) __tick(60);
    ${tune.includes('/*nominer*/') ? 'C.m1.flow.done.miner = true;' : ''} // (C: the miner's call, which sends Pim away 10 s later, is left out so that the fight is the only thing that moves him)
    __tick(14 * 60);
  }`);
  const R = J('__rec'), said = J('__said');
  return { R, said, g, J, errors: g.errors, before: said > 0 ? R[said - 1] : null, end: R[R.length - 1], after: said >= 0 ? R.slice(said) : [] };
}
const r1 = x => +x.toFixed(1);

console.log('A. Q 1 (the V on the cruiser), the flight of Troy\'s picture');
for (const seed of [3, 7]) {
  const a = fly(seed), b = a.before, e = a.end;
  check(`seed ${seed}: the line is said on the road, and gives the order once`, a.said > 0 && a.J('C.cues.pimroom') > 0 && a.J('m1roomGive(C)') === false && a.errors.length === 0, a.said + ' ' + a.errors.join(' | '));
  check(`seed ${seed}: before it Pim holds the V's own place: 100 px to the cruiser's right`, b && Math.abs(b.p.rt - 100) < 6, JSON.stringify(b));
  check(`seed ${seed}: after it he holds a place 130 px further out (230), as far ahead as before`, Math.abs(e.p.rt - 230) < 6 && Math.abs(e.p.fw - b.p.fw) < 8, JSON.stringify(e));
  check(`seed ${seed}: Noor's place is the one she had`, Math.abs(e.q.rt - b.q.rt) < 3 && Math.abs(e.q.fw - b.q.fw) < 3, JSON.stringify([b.q, e.q]));
  const rts = a.after.map(r => r.p.rt), peak = Math.max(...rts), back = rts.reduce((m, x, i) => (i ? Math.max(m, rts[i - 1] - x) : 0), 0), lv = a.after.map(r => r.lv);
  let flips = 0; for (let i = 2; i < lv.length; i++) { const d0 = lv[i - 1] - lv[i - 2], d1 = lv[i] - lv[i - 1]; if (Math.abs(d0) > 0.02 && Math.abs(d1) > 0.02 && Math.sign(d0) !== Math.sign(d1)) flips++; }
  const there = a.after.findIndex(r => r.p.rt > 222) / 60;
  check(`seed ${seed}: he eases out: never past the place by 3 px, never a step back toward the cruiser`, peak < 233 && back < 0.05, JSON.stringify({ peak: r1(peak), back: +back.toFixed(3) }));
  check(`seed ${seed}: one push out and one easing off (the speed out rises once and falls once: at most 2 turns), never fast (under 110 px/s), there in 2 to 6 s`, flips <= 2 && Math.max(...lv) < 110 && there > 2 && there < 6, JSON.stringify({ flips, top: r1(Math.max(...lv)), there: r1(there) }));
  const last = a.R.slice(-300);
  check(`seed ${seed}: then he holds it: within 4 px and at the cruiser's speed within 3 px/s for the last five seconds`, last.every(r => Math.abs(r.p.rt - 230) < 4 && r.v < 3), JSON.stringify(last[0]));
}

console.log('B. Q 2 (the echelon on Hale) and Q 3 (the ring round the cruiser)');
const w = fly(3, 'with');
check('with me: his place behind Hale is 130 px further to the right (140 to 270), as far back', w.said > 0 && Math.abs(w.before.p.rt - 140) < 8 && Math.abs(w.end.p.rt - 270) < 8 && Math.abs(w.end.p.fw - w.before.p.fw) < 10, JSON.stringify([w.before && w.before.p, w.end.p]));
const dq = w.J(`(() => { C.fq.mode = 'defend'; const p = __pim(), c = C.carrier, q = campFlightSlot(C, p, c), was = CAMP.flags.pimroom; CAMP.flags.pimroom = false; const o = campFlightSlot(C, p, c); CAMP.flags.pimroom = was; C.fq.mode = 'with';
  return [Math.hypot(q.x - c.x, q.y - c.y) - Math.hypot(o.x - c.x, o.y - c.y), Math.hypot(q.x - o.x, q.y - o.y)]; })()`);
check('defend: his place on the ring is 130 px further from the cruiser, straight out', Math.abs(dq[0] - 130) < 0.01 && Math.abs(dq[1] - 130) < 0.01, JSON.stringify(dq));

console.log('C. he fights when he is sent, and comes back to the wider place');
const c = fly(3, '', '/*nominer*/');
c.g.run(`{ const p = __pim(), cr = C.carrier, foe = campSpawn(C, 'raider', p.x + 500, p.y + 300); window.__foe = foe.id;
  const tg = campWingById(C, foe.id); p.order = CAMPWING_ORDER.attack(C, p, tg, 0); p.move = null; window.__far = 0; window.__hit = false;
  for (let i = 0; i < 60 * 40 && C.by[foe.id] && C.by[foe.id].hp > 0; i++) { campStep(C, 1 / 60); const f = C.by[foe.id], q = __pim(); if (q && f) { __far = Math.max(__far, Math.hypot(q.x - cr.x, q.y - cr.y)); } if (i === 120 && f) f.hp = Math.min(f.hp, 1); }
  window.__dead = !(C.by[foe.id] && C.by[foe.id].hp > 0); p.order = { type: 'guard', at: { kind: 'carrier' } };
  window.__rec = []; __tick(60 * 14); }`);
const cr = c.J('__rec'), ce = cr[cr.length - 1];
check('sent at a raider he leaves his place and goes for it (over 150 px further from the cruiser than his place), and it dies', c.J('__dead') === true && c.J('__far') > 280 + 150 && c.J('!!__pim()'), JSON.stringify([c.J('__dead'), r1(c.J('__far'))]));
check('formed up again, his place is the wider one', ce.p && Math.abs(ce.p.rt - 230) < 8 && ce.v < 6, JSON.stringify(ce));
const er = c.J(`(() => { const p = __pim(), c = C.carrier, was = C.m1.pim ? Object.assign({}, C.m1.pim) : null; C.m1.pim = { st: 'away', id: p.id }; const q = campFlightSlot(C, p, c); C.m1.pim.st = 'back'; const o = campFlightSlot(C, p, c); C.m1.pim = was; return Math.hypot(q.x - o.x, q.y - o.y); })()`);
check('on his errand to the miner his place is the old one (130 px from the one he has when he is back)', Math.abs(er - 130) < 0.01, er);

console.log('D. the switch, one number, and what is left alone');
const off = fly(3, '', 'CAMP.flags.pimroom = false;');
check('CAMP.flags.pimroom off: the line is still said and Pim stays in the V\'s own place', off.said > 0 && Math.abs(off.end.p.rt - 100) < 4 && Math.abs(off.before.p.rt - 100) < 4, JSON.stringify(off.end));
const on = fly(3);
check('off is exactly the base: Noor and the cruiser are where they are with it on, to the px (nothing else reads the order)', Math.abs(on.end.q.rt - off.end.q.rt) < 1e-9 && on.J('[C.carrier.x, C.carrier.y]').join() === off.J('[C.carrier.x, C.carrier.y]').join(), JSON.stringify([on.end.q, off.end.q]));
check('the address ?pimroom=0 is the switch too', on.J(`(() => { const was = location; location = { search: '?preview=1&pimroom=0' }; const v = [m1roomOn(), m1roomK(C)]; location = was; return v.concat([m1roomOn(), m1roomK(C)]); })()`).join() === 'false,0,true,1');
const big = fly(3, '', 'M1ROOM.gap = 60;');
check('one number: M1ROOM.gap 60 puts him 60 px further out', Math.abs(big.end.p.rt - 160) < 6, JSON.stringify(big.end.p));
check('a game put on past the scene (the line never spoken): he has his room; before the scene, none', on.J(`(() => { const r = C.m1.room; C.m1.room = null; const a = m1roomK(C), e = C.m1.flow.endAt.road; delete C.m1.flow.endAt.road; const b = m1roomK(C); C.m1.flow.endAt.road = e; C.m1.room = r; return [a, b]; })()`).join() === '1,0');
check('another ship is never moved: Noor, Hale and a guard get their own place back', on.J(`(() => { const c = C.carrier, q = { x: c.x + 50, y: c.y + 80 }; return [__noor(), C.by[C.cockpit.id], C.ships.find(u => u.kind === 'bodyguard')].map(u => { const s = m1roomSlot(C, u, c, { x: q.x, y: q.y }, 'side'); return s.x === q.x && s.y === q.y; }); })()`).every(Boolean));
check('without the fleet orders (the story run bare, as tests/m1timing.mjs runs it) no place moves', on.J(`(() => { const p = __pim(), was = CAMP.cockpit.fleetq; CAMP.cockpit.fleetq = 0; const q = m1roomSlot(C, p, C.carrier, { x: 1, y: 2 }, 'out'); CAMP.cockpit.fleetq = was; return [q.x, q.y, campFleetQOn(C)]; })()`).join() === '1,2,true');
check('a mission with no such line (no story): nothing', on.J(`(() => { const p = __pim(), m = C.m1; C.m1 = null; const q = m1roomSlot(C, p, C.carrier, { x: 1, y: 2 }, 'out'); C.m1 = m; return [q.x, q.y]; })()`).join() === '1,2');

console.log(`\n${n - failed}/${n} checks passed`);
process.exit(failed ? 1 : 0);
