// smoke: Pim gives them room (src/m1room.js, card space-game-pim-gives-room-ships-differ): in the story's mission 1.1, when Hale's "Give him room." is said, Pim's place in the formation moves 130 px further out, AWAY FROM HALE AND THE TRANSPORT under every order (Q 1, Q 2, Q 3, a guard's place), he eases there with no overshoot and holds it, he fights when sent and comes back to the wider place; on Hale's later "Tighten up." he eases back in and stays in (switch pimtighten); the switch off is the old place
// Run: node tests/m1room.mjs   (exit code 1 on a failed check)
// Troy, 12 Dec 2026, on a picture of 1.1 just after the launch: "after hale asks pim to give him room move him". The line is in the scene on the road (src/m1flow.js): it was only words.
// Seen in the browser the same day: under Q 1 with the transport abreast of the cruiser on Pim's side and Hale between them, "further out from the cruiser" was toward Hale (156 px from him against 190 with the switch off). Part A flies that picture.
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };

// mission 1.1 as the lane page plays it (the new story, the fleet orders), Hale just launched and left alone. o.order: the Q order given six seconds in ('' none: the lane starts on order 1, and Hale drifts; 'go': Q 1, Hale flies to his
// place beside the transport). o.abreast: the browser's picture, the cruiser put abreast of the transport, on her left, six seconds in. o.pin: Hale is held in his own place of the order every tick (Q 3: his place on the ring).
// o.nominer: the miner's call, which sends Pim away about 10 s after the scene, is left out, so that he is in formation 30 s on. Flown until the line and o.secs (30) more. Every tick: Pim's place in the frame of what he forms on
// (the cruiser, or Hale under order 2: rt px to its right, fw px ahead), how far he is from the place he has with the switch off (out), from Hale (dH), from the transport's middle (dT), and from the nearest other hull (clr)
function fly(seed, o = {}) {
  const g = nodeGame({ m1story: 'table', store: new Map() }), order = o.order || '', secs = o.secs || 30;
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${o.tune || ''}
    const C = window.C = campNew(1, [], { seed: ${seed} }); campCockpitStartPilot(C); window.__rec = []; window.__said = -1;
    const pim = () => C.ships.find(u => u.pilot === 'apollo' && u.hp > 0 && !u.docked), noor = () => C.ships.find(u => u.pilot === 'kara' && u.hp > 0 && !u.docked), tr = () => C.ships.find(u => u.kind === 'freighter' && u.hp > 0);
    window.__pim = pim; window.__noor = noor; window.__tr = tr; window.__hale = () => C.by[C.cockpit.id];
    const rel = (u, o) => { const a = o.rot, dx = u.x - o.x, dy = u.y - o.y; return { fw: dx * Math.cos(a) + dy * Math.sin(a), rt: -dx * Math.sin(a) + dy * Math.cos(a) }; };
    window.__ref = () => (C.fq.mode === 'with' ? __hale() : C.carrier);
    window.__old = (p, P) => { const was = CAMP.flags.pimroom; CAMP.flags.pimroom = false; const q = campFlightSlot(C, p, P); CAMP.flags.pimroom = was; return q; }; // the place he has with the switch off
    window.__tick = k => { for (let i = 0; i < k; i++) {
      ${o.pin ? "{ const h = __hale(), q = campFleetQSlotAt(C, 'hale', 0); if (h && q) { h.x = q.x; h.y = q.y; h.vx = q.vx; h.vy = q.vy; } }" : ''}
      campStep(C, 1 / 60); const p = pim(), q = noor(), P = __ref(), h = __hale(), t = tr(); if (__said < 0 && C.m1.room) __said = __rec.length;
      const od = p ? __old(p, P) : null, was = __rec.length ? __rec[__rec.length - 1].out : 0, out = p ? Math.hypot(p.x - od.x, p.y - od.y) : 0;
      __rec.push({ t: C.t, p: p ? rel(p, P) : null, q: q ? rel(q, P) : null, v: p ? Math.hypot(p.vx - P.vx, p.vy - P.vy) : 0, out, lv: (out - was) * 60,
        dH: p && h ? Math.hypot(p.x - h.x, p.y - h.y) : -1, dT: p && t ? Math.hypot(p.x - t.x, p.y - t.y) : -1,
        clr: p ? Math.min(...C.ships.filter(u => u !== p && u.hp > 0 && !u.docked).map(u => Math.hypot(u.x - p.x, u.y - p.y) - (u.r || 0) - (p.r || 0))) : -1 }); } };
    __tick(360);
    ${o.abreast ? "{ const c = C.carrier, t = tr(), h = Math.atan2(t.vy, t.vx), fw = -13, rt = 264; c.x = t.x - (Math.cos(h) * fw - Math.sin(h) * rt); c.y = t.y - (Math.sin(h) * fw + Math.cos(h) * rt); c.vx = t.vx; c.vy = t.vy; c.rot = h; }" : ''}
    ${order ? `campFleetQDo(C, '${order}', 'key');` : ''}
    for (let i = 0; i < 90 * 60 && __said < 0 && !(C.m1.flow && C.m1.flow.endAt && C.m1.flow.endAt.road != null); i++) __tick(1);
    for (let i = 0; i < ${secs} * 60; i++) { if (${o.nominer ? 'true' : 'false'} && C.m1.flow && C.m1.flow.endAt && C.m1.flow.endAt.road != null) C.m1.flow.done.miner = true; __tick(1); } // (the miner's call left out, if asked)
  }`);
  const R = J('__rec'), said = J('__said');
  return { R, said, g, J, errors: g.errors, before: said > 0 ? R[said - 1] : null, end: R[R.length - 1], after: said >= 0 ? R.slice(said) : [], at: s => R[Math.min(R.length - 1, said + s * 60)] };
}
const r1 = x => +x.toFixed(1);
// the smoothness of the move out (the standard of tests/campfleetqsmooth.mjs): `out` is how far he is from his old place
function smooth(name, a, gap = 130) {
  const outs = a.after.map(r => r.out), peak = Math.max(...outs), back = outs.reduce((m, x, i) => (i ? Math.max(m, outs[i - 1] - x) : 0), 0), lv = a.after.map(r => r.lv);
  let flips = 0; for (let i = 2; i < lv.length; i++) { const d0 = lv[i - 1] - lv[i - 2], d1 = lv[i] - lv[i - 1]; if (Math.abs(d0) > 0.02 && Math.abs(d1) > 0.02 && Math.sign(d0) !== Math.sign(d1)) flips++; }
  const there = a.after.findIndex(r => r.out > gap - 8) / 60;
  check(`${name}: he eases out: never past the place by 3 px, never a step back toward the old one`, peak < gap + 3 && back < 0.05, JSON.stringify({ peak: r1(peak), back: +back.toFixed(3) }));
  check(`${name}: one push out and one easing off (the speed out rises once and falls once: at most 2 turns), never fast (under 110 px/s), there in 2 to 6 s`, flips <= 2 && Math.max(...lv) < 110 && there > 2 && there < 6, JSON.stringify({ flips, top: r1(Math.max(...lv)), there: r1(there) }));
  const last = a.R.slice(-300);
  check(`${name}: then he holds it: within 4 px of ${gap} px from his old place and at the formation's speed within 3 px/s for the last five seconds`, last.every(r => Math.abs(r.out - gap) < 4 && r.v < 3), JSON.stringify(last[0]));
}
// the switch on against the switch off, the same flight: how much FURTHER from Hale and from the transport Pim is, 10 s and 30 s after the line
function gain(name, on, off, needH, needT) {
  const d = [10, 30].map(s => ({ s, H: on.at(s).dH - off.at(s).dH, T: on.at(s).dT - off.at(s).dT, onH: on.at(s).dH, offH: off.at(s).dH, onT: on.at(s).dT, offT: off.at(s).dT }));
  console.log(`       ${name}: from Hale off ${d.map(x => r1(x.offH)).join(' / ')}  on ${d.map(x => r1(x.onH)).join(' / ')};  from the transport off ${d.map(x => r1(x.offT)).join(' / ')}  on ${d.map(x => r1(x.onT)).join(' / ')}  (10 s / 30 s after the line)`);
  if (needH != null) check(`${name}: with the room on, Pim is at least ${needH} px further from Hale than with it off, 10 s and 30 s after the line`, on.said > 0 && off.said > 0 && d.every(x => x.H >= needH), JSON.stringify(d.map(x => r1(x.H))));
  if (needT != null) check(`${name}: and at least ${needT} px further from the transport`, d.every(x => x.T >= needT), JSON.stringify(d.map(x => r1(x.T))));
  check(`${name}: he is over no ship: 60 px or more clear of every other hull from the line on`, Math.min(...on.after.map(r => r.clr)) >= 60, r1(Math.min(...on.after.map(r => r.clr))));
}
const OFF = 'CAMP.flags.pimroom = false;';
const on0 = t => t.J(`(() => { const r = C.m1.room, F = C.m1.flow, e = F.endAt.fight3; C.m1.room = null; F.endAt.road = F.endAt.road == null ? 1 : F.endAt.road; delete F.endAt.fight3; const a = m1roomK(C); F.endAt.fight3 = 1; const b = m1roomK(C); if (e == null) delete F.endAt.fight3; else F.endAt.fight3 = e; C.m1.room = r; return [a, b]; })()`).join() === '1,0';

console.log('A. Q 1 (the V on the cruiser, Hale beside the transport): the order the mission starts on');
for (const seed of [3, 7, 11, 19]) {
  const a = fly(seed, { order: 'go', nominer: 1 }), off = fly(seed, { order: 'go', nominer: 1, tune: OFF }), b = a.before, e = a.end;
  check(`seed ${seed}: the line is said on the road, and gives the order once`, a.said > 0 && a.J('C.cues.pimroom') > 0 && a.J('m1roomGive(C)') === false && a.errors.length === 0, a.said + ' ' + a.errors.join(' | '));
  check(`seed ${seed}: before it Pim holds the V's own place: 100 px to the cruiser's right`, b && Math.abs(b.p.rt - 100) < 6 && b.out < 3, JSON.stringify(b));
  gain(`seed ${seed}, Q 1`, a, off, 100, 100);
  check(`seed ${seed}: Noor's place is the one she had`, Math.abs(e.q.rt - b.q.rt) < 3 && Math.abs(e.q.fw - b.q.fw) < 3, JSON.stringify([b.q, e.q]));
  if (seed === 3 || seed === 7) smooth(`seed ${seed}`, a);
}
console.log('A2. Q 1 as it was seen in the browser: the transport abreast of the cruiser on Pim\'s side, Hale between them (the old way out went TOWARD them)');
for (const seed of [3, 7, 11, 19]) {
  const a = fly(seed, { order: 'go', nominer: 1, abreast: 1 }), off = fly(seed, { order: 'go', nominer: 1, abreast: 1, tune: OFF }), t = a.J('(() => { const r = __tr(), c = C.carrier, dx = r.x - c.x, dy = r.y - c.y; return -dx * Math.sin(c.rot) + dy * Math.cos(c.rot); })()');
  check(`seed ${seed}: the picture: the transport is over 150 px to the cruiser's right, Hale between her and the cruiser's line`, t > 150 && off.at(10).dH < 260, JSON.stringify([r1(t), r1(off.at(10).dH)]));
  gain(`seed ${seed}, Q 1 abreast`, a, off, 100, 100);
  if (seed === 3 || seed === 7) smooth(`seed ${seed} abreast`, a);
}
console.log('A3. the mission untouched (no key at all: Hale drifts astern, thousands of px off, the transport ahead): room from the transport, which is the near one, and smooth');
{ const a = fly(3, { nominer: 1 }), off = fly(3, { nominer: 1, tune: OFF }); gain('no key', a, off, null, 100); smooth('no key', a); }

console.log('B. Q 2 (the echelon on Hale) and Q 3 (the ring round the cruiser, Hale in his place on it)');
for (const seed of [3, 7, 11, 19]) {
  const w = fly(seed, { order: 'with', nominer: 1 }), woff = fly(seed, { order: 'with', nominer: 1, tune: OFF });
  if (seed === 3) check('with me: his place behind Hale is 130 px further to the right (140 to 270), as far back', w.said > 0 && Math.abs(w.before.p.rt - 140) < 8 && Math.abs(w.at(10).p.rt - 270) < 8 && Math.abs(w.at(10).p.fw - w.before.p.fw) < 10, JSON.stringify([w.before && w.before.p, w.at(10).p]));
  gain(`seed ${seed}, Q 2`, w, woff, 90);
  const d = fly(seed, { order: 'defend', nominer: 1, pin: 1 }), doff = fly(seed, { order: 'defend', nominer: 1, pin: 1, tune: OFF });
  gain(`seed ${seed}, Q 3`, d, doff, 100);
  if (seed === 3) smooth('Q 3', d);
}
const on = fly(3, { order: 'go', nominer: 1 });
const gd = on.J(`(() => { const p = __pim(), h = __hale(), t = __tr(), d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); return [t, h, C.ships.find(u => u.kind === 'bodyguard')].map(P => { const q = campFlightSlot(C, p, P), o = __old(p, P); return [d(q, o), d(q, h) - d(o, h), d(q, t) - d(o, t)]; }); })()`);
check('a guard\'s place beside the transport, beside Hale and beside an escort: 130 px from the old one, and further from Hale (100 px or more) and from the transport', gd.every(x => Math.abs(x[0] - 130) < 0.01 && x[1] >= 100 && x[2] > 0), JSON.stringify(gd.map(x => x.map(r1))));

console.log('C. he fights when he is sent, and comes back to the wider place');
const c = fly(3, { order: 'go', nominer: 1, secs: 14 });
c.g.run(`{ const p = __pim(), cr = C.carrier, foe = campSpawn(C, 'raider', p.x + 500, p.y + 300); window.__foe = foe.id; foe.hp = 1e6; // (it cannot die until he has left his place for it)
  const tg = campWingById(C, foe.id); p.order = CAMPWING_ORDER.attack(C, p, tg, 0); p.move = null; window.__far = 0; window.__hit = false;
  for (let i = 0; i < 60 * 40 && C.by[foe.id] && C.by[foe.id].hp > 0; i++) { campStep(C, 1 / 60); const f = C.by[foe.id], q = __pim(); if (q && f) { const w = campFlightSlot(C, q, cr); __far = Math.max(__far, Math.hypot(q.x - w.x, q.y - w.y)); } if (f && (__far > 200 || i > 1200)) f.hp = Math.min(f.hp, 1); }
  window.__dead = !(C.by[foe.id] && C.by[foe.id].hp > 0); p.order = { type: 'guard', at: { kind: 'carrier' } };
  window.__rec = []; __tick(60 * 14); }`);
const cr = c.J('__rec'), ce = cr[cr.length - 1];
check('sent at a raider he leaves his place and goes for it (over 150 px from the place), and it dies', c.J('__dead') === true && c.J('__far') > 150 && c.J('!!__pim()'), JSON.stringify([c.J('__dead'), r1(c.J('__far'))]));
check('formed up again, his place is the wider one: 130 px from the old one, as far from Hale as before the fight', ce.p && Math.abs(ce.out - 130) < 8 && ce.v < 6 && Math.abs(ce.dH - c.end.dH) < 25, JSON.stringify([ce, r1(c.end.dH)]));
const er = c.J(`(() => { const p = __pim(), c = C.carrier, was = C.m1.pim ? Object.assign({}, C.m1.pim) : null; C.m1.pim = { st: 'away', id: p.id }; const q = campFlightSlot(C, p, c); C.m1.pim.st = 'back'; const o = campFlightSlot(C, p, c); C.m1.pim = was; return Math.hypot(q.x - o.x, q.y - o.y); })()`);
check('on his errand to the miner his place is the old one (130 px from the one he has when he is back)', Math.abs(er - 130) < 0.01, er);

console.log('C2. "Left is ours. Tighten up.": Pim comes back in, as smoothly as he went out, and stays in');
{ const t = fly(3, { order: 'go', nominer: 1, secs: 14 }), J = t.J;
  check('the line is in the story with its order, in both wordings (warm and cold), words unchanged; nothing else in the table gives it', J(`(() => { const sc = M1FLOW.scenes.find(s => s.id === 'fight3'), a = sc.lines[sc.lines.length - 1], b = sc.cold[sc.cold.length - 1]; return [a.who, a.text, a.do, b.who, b.text, b.do, M1FLOW.scenes.filter(s => (s.lines || []).concat(s.cold || []).some(l => l.do === 'tighten')).length]; })()`).join('|') === 'Hale|Left is ours. Tighten up.|tighten|Hale|Left is ours. Tighten up.|tighten|1', JSON.stringify(J(`typeof M1FLOW`)));
  check('before it he holds the wider place (130 px out)', Math.abs(t.end.out - 130) < 4 && J('m1roomK(C)') === 1);
  t.g.run(`{ window.__rec = []; window.__gave = [m1flowDo(C, { do: 'tighten' }), C.cues.pimtight === C.t, m1roomTighten(C)]; __tick(60 * 12); }`);
  const R = J('__rec'), outs = R.map(r => r.out), lv = R.map(r => r.lv), up = outs.reduce((m, x, i) => (i ? Math.max(m, x - outs[i - 1]) : 0), 0), home = outs.findIndex(x => x < 8) / 60;
  let flips = 0; for (let i = 2; i < lv.length; i++) { const d0 = lv[i - 1] - lv[i - 2], d1 = lv[i] - lv[i - 1]; if (Math.abs(d0) > 0.02 && Math.abs(d1) > 0.02 && Math.sign(d0) !== Math.sign(d1)) flips++; }
  check('the line gives the order once (the story\'s cue pimtight)', J('__gave[1]') === true && J('__gave[2]') === false);
  check('he eases back in: never a step back out, never past his own place, one push and one easing off (at most 2 turns), never fast (under 110 px/s), home in 2 to 6 s', up < 0.05 && Math.min(...outs) > -0.01 && flips <= 2 && Math.min(...lv) > -110 && home > 2 && home < 6, JSON.stringify({ up: +up.toFixed(3), flips, top: r1(Math.min(...lv)), home: r1(home) }));
  const last = R.slice(-300);
  check('then he holds the formation\'s own place: within 4 px of it at its speed (within 3 px/s) for the last five seconds, 100 px to the cruiser\'s right again', last.every(r => r.out < 4 && r.v < 3) && Math.abs(last[last.length - 1].p.rt - 100) < 6, JSON.stringify(last[0]));
  t.g.run('{ __tick(60 * 20); }');
  check('and stays in for the rest of the mission (20 s on, and the room is not given a second time)', J('__rec[__rec.length - 1].out') < 4 && J('m1roomK(C)') === 0 && J('m1roomGive(C)') === false);
  const o = fly(3, { order: 'go', nominer: 1, secs: 14, tune: 'CAMP.flags.pimtighten = false;' }); o.g.run(`{ m1flowDo(C, { do: 'tighten' }); window.__rec = []; __tick(60 * 12); }`);
  check('CAMP.flags.pimtighten off: the line is only words, as before: he keeps the wider place', o.J('__rec.every(r => Math.abs(r.out - 130) < 4)') === true && o.J('C.cues.pimtight === undefined') === true);
  check('the address ?pimtighten=0 is the switch too', o.J(`(() => { CAMP.flags.pimtighten = true; const was = location; location = { search: '?preview=1&pimtighten=0' }; const v = [m1roomTightOn(), m1roomTighten(C)]; location = was; return v.concat([m1roomTightOn()]); })()`).join() === 'false,false,true');
  check('a game put on past that scene (the line never spoken): he is in; past the road only: he has his room', on0(t));
}

console.log('D. the switch, one number, and what is left alone');
const off = fly(3, { order: 'go', nominer: 1, tune: OFF });
check('CAMP.flags.pimroom off: the line is still said and Pim stays in the V\'s own place', off.said > 0 && Math.abs(off.end.p.rt - 100) < 4 && Math.abs(off.before.p.rt - 100) < 4 && off.after.every(r => r.out < 3), JSON.stringify(off.end));
check('off is exactly the base: Noor and the cruiser are where they are with it on, to the px (nothing else reads the order)', Math.abs(on.end.q.rt - off.end.q.rt) < 1e-9 && on.J('[C.carrier.x, C.carrier.y]').join() === off.J('[C.carrier.x, C.carrier.y]').join(), JSON.stringify([on.end.q, off.end.q]));
check('off: no way out is ever worked out (the new rule is not run at all)', off.J('C.m1.way === undefined') === true && on.J('!!C.m1.way') === true);
check('the address ?pimroom=0 is the switch too', on.J(`(() => { const was = location; location = { search: '?preview=1&pimroom=0' }; const v = [m1roomOn(), m1roomK(C)]; location = was; return v.concat([m1roomOn(), m1roomK(C)]); })()`).join() === 'false,0,true,1');
const big = fly(3, { order: 'go', nominer: 1, tune: 'M1ROOM.gap = 60;' });
check('one number: M1ROOM.gap 60 puts him 60 px from his old place, and further from Hale by 50 px or more', Math.abs(big.end.out - 60) < 4 && big.end.dH - off.end.dH >= 50, JSON.stringify([r1(big.end.out), r1(big.end.dH - off.end.dH)]));
check('a game put on past the scene (the line never spoken): he has his room; before the scene, none', on.J(`(() => { const r = C.m1.room; C.m1.room = null; const a = m1roomK(C), e = C.m1.flow.endAt.road; delete C.m1.flow.endAt.road; const b = m1roomK(C); C.m1.flow.endAt.road = e; C.m1.room = r; return [a, b]; })()`).join() === '1,0');
check('another ship is never moved: Noor, Hale and a guard get their own place back', on.J(`(() => { const c = C.carrier, q = { x: c.x + 50, y: c.y + 80 }; return [__noor(), C.by[C.cockpit.id], C.ships.find(u => u.kind === 'bodyguard')].map(u => { const s = m1roomSlot(C, u, c, { x: q.x, y: q.y }, 'side'); return s.x === q.x && s.y === q.y; }); })()`).every(Boolean));
check('without the fleet orders (the story run bare, as tests/m1timing.mjs runs it) no place moves', on.J(`(() => { const p = __pim(), was = CAMP.cockpit.fleetq; CAMP.cockpit.fleetq = 0; const q = m1roomSlot(C, p, C.carrier, { x: 1, y: 2 }, 'out'); CAMP.cockpit.fleetq = was; return [q.x, q.y, campFleetQOn(C)]; })()`).join() === '1,2,true');
check('a mission with no such line (no story): nothing', on.J(`(() => { const p = __pim(), m = C.m1; C.m1 = null; const q = m1roomSlot(C, p, C.carrier, { x: 1, y: 2 }, 'out'); C.m1 = m; return [q.x, q.y]; })()`).join() === '1,2');

console.log(`\n${n - failed}/${n} checks passed`);
process.exit(failed ? 1 : 0);
