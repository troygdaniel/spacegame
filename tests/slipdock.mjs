// smoke: the fighters go aboard the cruiser before every slip and come out as she stops (src/slipdock.js; Troy, 15 Dec 2026), in 1.1 and 1.2: seen going in before the count, not in the run, out in time, hull, shield and pulses as they were, nobody left behind by a skip at any moment; ?slipdock=0 is the game as it was
// Run: node tests/slipdock.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
// the game as the lane pages play it, at a part of m1jump.html or m2jump.html; __go(seconds, opt) flies it and plays the scenes' lines as src/m1scene.js does (a line with no recording is held as long as it takes to read)
function mk(ms, beat, { addr = '?preview=1', tune = '', replace = {} } = {}) {
  const g = nodeGame({ m1story: 'table', storyfix: 'table', ceresfar: 'table', slipdock: 'table', store: new Map(), replace });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`)), run = s => g.run(`{ ${s} }`);
  run(`location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${tune}
    window.C = campNew(1, [], { seed: 1, mission: ${ms - 1} }); campCockpitStartPilot(C);
    if ('${beat}') { campQuickAddr('?lab=1&quick=1&beat=${beat}'); campQuickApply(C, CAMPQUICK.beats.findIndex(b => b.id === '${beat}')); }
    window.log = []; window.E = { d: null, i: -1, t: 0, n: 0 }; window.wing = () => ['Hale', 'Noor', 'Pim'].map(w => C.by[ids[w]]); window.ids = {}; window.cut = 0;
    window.named = () => { ['Hale', 'Noor', 'Pim'].forEach(w => { const u = m1storyUnit(C, w); if (u && !ids[w]) ids[w] = u.id; }); };
    window.__tick = dt => { campStep(C, dt); C.events.length = 0; const d = C.m1scene; if (!d || d.done) return; if (E.d !== d) { E.d = d; E.i = -1; E.t = 0; E.n = 0.2; } E.t += dt; if (E.t < E.n) return;
      E.i++; const L = d.lines[E.i]; if (!L) { d.done = true; return; } d.now = L; d.i = E.i; E.t = 0; const x = d.lines[E.i + 1]; E.n = L.pause != null ? L.pause : m1sceneRead(L) + (x && x.gap != null ? x.gap : 0.15); log.push({ t: C.t / 1000, id: d.id || '', who: L.who || '', do: L.do || '', shot: L.shot || '' }); };
    window.st = () => { const M = C.m1, D = M.dock, S = M.slip; return { t: C.t / 1000, act: M.act || '', dock: D ? D.st : '', slip: S ? S.phase : '', cock: C.cockpit ? C.cockpit.id : '', n: C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter').length }; };
    window.marks = {}; window.mark = k => { if (marks[k] == null) marks[k] = C.t / 1000; };
    window.__go = (sec, stop, each) => { for (let i = 0; i < sec * 60 && !C.result; i++) { __tick(1 / 60); named(); const s = st(); if (s.dock) mark('dock:' + s.dock); if (s.slip) mark('slip:' + s.slip); if (s.act) mark('act:' + s.act); if (s.dock && s.cock) mark('stick'); if (each) each(s); if (stop && stop(s)) return true; } return false; };
    // everybody out, alive, whole in the books: one entry in the list, its own again, near her, no state left over
    window.sound = () => { const c = C.carrier, bad = []; ['Hale', 'Noor', 'Pim'].forEach(w => { const id = ids[w], u = C.by[id]; if (!id) return; if (!u) { bad.push(w + ' gone'); return; } if (u.docked) { bad.push(w + ' docked'); return; } if (C.ships.filter(x => x === u).length !== 1) bad.push(w + ' listed ' + C.ships.filter(x => x === u).length); if (u.slipin) bad.push(w + ' held'); const d = campDist(u, c); if (!(d < 2500)) bad.push(w + ' at ' + Math.round(d)); if (![u.x, u.y, u.vx, u.vy, u.rot, u.hp].every(Number.isFinite)) bad.push(w + ' NaN'); }); if (slipdockAction(C)) bad.push('still on'); if (slipdockSprites(C).length) bad.push('sprites'); return bad; };`);
  return { g, J, run };
}
const settled = `s => C.m1.slip && C.m1.slip.phase === 'done' && !slipdockAction(C)`;
const quiet = m => check('nothing was thrown', m.g.errors.length === 0, m.g.errors.join(' | '));

console.log('A. the switch');
{ const on = mk(1, 'slip'), off = mk(1, 'slip', { tune: 'CAMP.flags.slipdock = false;' }), addr = mk(1, 'slip', { addr: '?preview=1&slipdock=0' }), back = mk(1, 'slip', { addr: '?preview=1&slipdock=1', tune: 'CAMP.flags.slipdock = false;' });
  check('1 ON in the table; off by the flag or ?slipdock=0, on again by ?slipdock=1', [on, off, addr, back].map(m => m.J('slipdockOn()')).join() === 'true,false,false,true');
  [off, addr].forEach((m, i) => { m.run(`__go(40, ${settled});`); check(`${i ? '3 ?slipdock=0' : '2 the flag off'}: no boarding, no new silence, and the wing flies in the run, as before`, m.J('[!C.m1.dock, log.filter(l => l.id === "jump").length, C.m1.slip.ids.length]').join() === 'true,5,' + off.J('C.m1.slip.ids.length') && m.J('C.m1.slip.ids.length') >= 5, JSON.stringify(m.J('[!C.m1.dock, log, C.m1.slip && C.m1.slip.ids]'))); });
  // the trace: with the switch off every number of the battle is the one of a game that has no slipdock.js at all
  const none = { 'src/slipdock.js': '', 'src/slipdockdraw.js': '' }, trace = (ms, beat, o) => { const m = mk(ms, beat, { ...o, tune: 'window.TR = []; window.slipdockAction = window.slipdockAction || (() => false); window.slipdockSprites = window.slipdockSprites || (() => []);' }); m.run(`__go(75, null, s => { TR.push([C.t, C.shield, C.ore, C.missiles, C.kills, s.act, s.slip, s.cock, C.cockpit && C.cockpit.lock ? C.cockpit.lock.ch : 0, C.ships.map(u => [u.id, u.x, u.y, u.rot, u.vx, u.vy, u.hp, u.fsh])]); });`); return m.g.run('JSON.stringify([TR, log])'); };
  [[1, 'blake'], [1, 'slip'], [2, 'm2mayday']].forEach(([ms, beat], i) => { const a = trace(ms, beat, { addr: '?preview=1&slipdock=0' }), b = trace(ms, beat, { replace: none }); check(`${4 + i} ?slipdock=0 from ${beat}: 75 s, every ship to the last digit as with no slipdock.js`, a === b && a.length > 1e5, a.length + ' ' + b.length); });
  quiet(on);
}

console.log('B. mission 1.1, from Blake\'s torpedo to the President');
{ const m = mk(1, 'blake'); m.run(`window.seen = { max: 0, run: null, far: 0, spr: 0, ring: null };
    __go(80, s => s.act === 'president' && log.some(l => l.id === 'president' && l.shot === 'hale'), s => { if (s.dock === 'in') { seen.spr = Math.max(seen.spr, slipdockSprites(C).length); } if (s.slip === 'run' && !seen.run) seen.run = { ids: C.m1.slip.ids.slice(), n: s.n, hale: m1storyUnit(C, 'Hale'), at: m1storyAt(C, 'noor') === C.carrier }; if (s.slip === 'done' && !seen.end) seen.end = { hale: C.ships.includes(wing()[0]) && !wing()[0].slipin }; });`);
  const k = m.J('marks'), L = m.J('log'), by = f => L.find(f), hale = by(l => l.do === 'board'), spool = by(l => l.do === 'spool');
  check('1 they start for her on Hale\'s "All wing, on me", after the silence for Blake and Vance\'s last word', !!hale && hale.who === 'Hale' && Math.abs(k['dock:in'] - hale.t) < 0.1 && L.filter(l => l.t < hale.t && l.who === 'Vance').length >= 2, JSON.stringify([hale, k]));
  check('2 about five seconds from the first turn home to the last one in (4.5 to 5.3)', k['dock:aboard'] - k['dock:in'] > 4.5 && k['dock:aboard'] - k['dock:in'] < 5.3, k['dock:aboard'] - k['dock:in']);
  check('3 all are aboard before Arjun\'s count, and the count comes before the go', k['dock:aboard'] <= spool.t && spool.t < k['slip:run'], JSON.stringify([k, spool]));
  check('4 in the run: no fighter in space, none in her party; the cruiser, the transport and the escort that is left go', m.J('[seen.run.n, seen.run.ids.includes(C.carrier.id), seen.run.ids.includes("freighter-t1"), Object.values(ids).some(id => seen.run.ids.includes(id))]').join() === '0,true,true,false', JSON.stringify(m.J('seen')));
  check('5 a voice from the hull has no ship to ring, and a shot of one of them looks at the cruiser', m.J('[seen.run.hale, seen.run.at]').join() === ',true');
  check('6 each was drawn going in (small on her, fading into the hull)', m.J('seen.spr') >= 2);
  const shot = by(l => l.id === 'president' && l.shot === 'hale');
  check('7 Hale is out as she stops, and all are out before the President speaks, well before the shot of Hale', m.J('seen.end.hale') && k['dock:done'] < k['act:president'] && k['dock:done'] < shot.t - 3, JSON.stringify([k, shot]));
  check('8 out, alive, their own again, beside her', m.J('sound()').length === 0, m.J('sound()').join());
  quiet(m);
  const p = [mk(1, 'blake'), mk(1, 'blake', { addr: '?preview=1&slipdock=0' })].map(x => { x.run(`__go(80, s => s.act === 'president');`); return x.J('marks')['act:president']; });
  check('9 the scene is no longer by it when Hale\'s line has room for the boarding (within 0.3 s)', Math.abs(p[0] - p[1]) < 0.3, p.join());
}

console.log('C. mission 1.2, the mayday');
{ const m = mk(2, 'm2mayday'), o = mk(2, 'm2mayday', { addr: '?preview=1&slipdock=0' }); [m, o].forEach(x => x.run(`window.seen = {}; window.was = null; __go(80, s => log.some(l => l.who === 'Vance' && s.slip === 'done' && s.cock), s => { if (s.act === 'm2burn' && was == null) was = s.t; if (s.slip === 'run' && !seen.run) seen.run = { n: s.n, ids: C.m1.slip.ids.slice() }; if (s.slip === 'done' && seen.stick == null && s.cock) { seen.stick = s.t - marks['slip:done']; seen.who = s.cock === ids.Hale; seen.gap = campDist(C.by[s.cock], C.carrier); } }); __go(6);`));
  const k = m.J('marks'), k0 = o.J('marks');
  check('1 they go aboard first: about five seconds (4.5 to 5.3), then the engines, then the go', k['dock:aboard'] - k['dock:in'] > 4.5 && k['dock:aboard'] - k['dock:in'] < 5.3 && k['slip:spool'] >= k['dock:aboard'] && k['slip:run'] > k['slip:spool'], JSON.stringify(k));
  check('2 the cruiser goes alone', m.J('[seen.run.n, seen.run.ids.join() === C.carrier.id]').join() === '0,true', JSON.stringify(m.J('seen')));
  check('3 the stick is back in Hale\'s hand as she stops, as soon as it ever was (within 0.1 s), and he is out beside her', m.J('seen.stick') <= o.J('seen.stick') + 0.1 && m.J('[seen.who, seen.gap > 60 && seen.gap < 400]').join() === 'true,true', JSON.stringify([m.J('seen'), o.J('seen')]));
  check('4 the scene is longer by the boarding and no more (4.5 to 5.3 s)', (d => d > 4.5 && d < 5.3)(k['slip:done'] - k0['slip:done']), k['slip:done'] - k0['slip:done']);
  check('5 all out, alive, their own again', m.J('sound()').length === 0, m.J('sound()').join()); quiet(m);
  const run = x => { x.run(`window.r0 = C.by[C.cockpit.id].rot; C.cockpit.input.turn = 1; __go(0.5); C.cockpit.input.turn = 0;`); return x.J('Math.abs(C.by[C.cockpit.id].rot - r0) > 0.3'); };
  check('6 and the stick flies him', run(m));
}

console.log('D. not a repair');
[[1, 'slip'], [2, 'm2mayday']].forEach(([ms, beat]) => {
  const m = mk(ms, beat); m.run(`__go(60, s => s.dock === 'in'); window.T = wing().filter(Boolean); T.forEach((u, i) => { u.hp = u.maxHp * (0.35 + i * 0.2); }); C.m1.dock.list.forEach(L => { const u = C.by[L.id]; L.hp = u.hp / u.maxHp; u.fsh = L.fsh = 3 + L.i; });
    if (C.m1.kept) { C.m1.kept.ch = 2; C.m1.kept.trickle = 1.25; } window.b4 = T.map(u => [u.hp / u.maxHp, u.fsh]); window.mis = C.missiles; window.bay = JSON.stringify(C.bay); __go(60, s => s.slip === 'run'); window.mid = T.map(u => [u.hp / u.maxHp, u.fsh]); __go(60, s => s.slip === 'done'); window.aft = T.map(u => [u.hp / u.maxHp, u.fsh]);`);
  const a = m.J('[b4, mid, aft]'), same = (x, y, e) => x.length >= 2 && x.every((r, i) => Math.abs(r[0] - y[i][0]) < 1e-6 && Math.abs((r[1] ?? 99) - (y[i][1] ?? 99)) <= e);
  check(`${ms === 1 ? 1 : 3} ${beat}: hull and shield are what they were, aboard and as she stops`, same(a[0], a[1], 1e-9) && same(a[0], a[2], 0.6), JSON.stringify(a));
  check(`${ms === 1 ? 2 : 4} ${beat}: the cruiser's missiles and her bay are untouched, and nothing was mended or built`, m.J('[C.missiles === mis, JSON.stringify(C.bay) === bay, C.mended | 0]').join() === 'true,true,0', JSON.stringify(m.J('[C.missiles, mis, C.bay, bay]')));
});
{ const m = mk(2, 'm2mayday'); m.run(`__go(60, s => { if (s.cock && C.m1.burn !== 'done' && C.cockpit.lock) { C.cockpit.lock.ch = 2; C.cockpit.lock.trickle = 0; } return s.dock === 'in'; }); __go(60, s => s.slip === 'done' && s.cock);`);
  check('5 his pulses: two when the stick was taken, two when it is given back (a new take has them full)', m.J('[C.cockpit.lock.ch, C.m1.kept == null]').join() === '2,true', JSON.stringify(m.J('[C.cockpit.lock, C.m1.kept]')));
}

console.log('E. a fighter that is far off, in the bay, being mended, on the deck, or dead');
{ const m = mk(1, 'slip', { tune: '' }); m.run(`named(); const u = wing()[2] || wing()[1]; u.x += 9000; window.FAR = u; window.vmax = 0; __go(20, s => s.dock === 'aboard');`); // (the boarding began with the act: this one is put far off before its first tick)
  const t = mk(1, 'blake'); t.run(`__go(60, s => { named(); if (!window.FAR && log.some(l => l.id === 'cost' && l.who === 'Vance')) { window.FAR = wing()[1]; FAR.x = C.carrier.x + 9000; FAR.y = C.carrier.y; } return s.dock === 'aboard'; });`); const k = t.J('marks');
  check('1 one 9000 px away is aboard in the same five seconds', k['dock:aboard'] - k['dock:in'] < 5.3, JSON.stringify(k)); t.run(`__go(60, ${settled});`); check('2 and comes out with the others', t.J('sound()').length === 0, t.J('sound()').join()); quiet(t);
}
{ const m = mk(1, 'blake'); m.run(`__go(24.5); window.P = wing()[2] || wing()[1]; CAMP.flags.repair = true; P.hp = P.maxHp * 0.2; P.x = C.carrier.x; P.y = C.carrier.y; campRepairRun(C, P, 0); window.docked = P.docked; __tick(1 / 60); __go(60, s => s.dock === 'in'); window.inlist = C.m1.dock.list.some(L => L.id === P.id); window.thrown = 0; __go(60, ${settled}, s => { if (s.dock && s.dock !== 'done') thrown = Math.max(thrown, C.ships.filter(u => u.kind === 'fighter' && u.team === 'earth').length); });`);
  check('3 one in the bay being mended when the slip comes is not part of it and is not thrown out during it', m.J('[docked, inlist, thrown <= 2]').join() === 'true,false,true', JSON.stringify(m.J('[docked, inlist, thrown]')));
  m.run('window.back0 = C.ships.filter(u => u.kind === "fighter" && u.team === "earth").length; __go(60, s => C.ships.filter(u => u.kind === "fighter" && u.team === "earth").length > back0);'); check('3b and once the trip is over the bay sends him out whole, as it does after any mend', m.J('C.ships.filter(u => u.kind === "fighter" && u.team === "earth").length === back0 + 1'), JSON.stringify(m.J('[back0, C.repairs, C.bay, st()]'))); quiet(m); }
{ const m = mk(1, 'blake'); m.run(`__go(4); window.P = wing()[1]; P.hp = 0; __go(60, s => s.slip === 'run'); window.mid = !C.by[ids.Noor]; __go(60, ${settled}); __go(4);`);
  check('4 a dead one stays dead', m.J('[mid, !C.by[ids.Noor], C.ships.filter(u => u.id === ids.Noor).length]').join() === 'true,true,0', JSON.stringify(m.J('[mid, ids]'))); quiet(m); }
{ const m = mk(1, 'blake'); m.run(`__go(60, s => s.dock === 'in'); __go(1); wing()[1].hp = 0; __go(60, ${settled});`);
  check('5 one shot down on its way in is gone, and the trip goes on', m.J('[!C.by[ids.Noor], C.m1.slip.phase, C.ships.includes(wing()[0])]').join() === 'true,done,true'); quiet(m); }
{ const m = mk(2, 'm2mayday'); m.run(`__go(60, s => { named(); return s.act === '' && log.some(l => l.id === 'mayday'); }); window.H0 = C.by[C.cockpit.id]; H0.x = C.carrier.x; H0.y = C.carrier.y; __go(60, ${settled}); __go(1);`);
  check('6 Hale right on top of her when it begins: in, out, and the stick is his', m.J('sound().length === 0 && C.cockpit.id === ids.Hale'), JSON.stringify(m.J('[sound(), st()]'))); quiet(m); }
{ const m = mk(1, 'slip'); m.run(`C.ships = C.ships.filter(u => !(u.team === 'earth' && u.kind === 'fighter') || (delete C.by[u.id], false)); C.m1.dock = null; C.m1.stick = ''; __go(60, ${settled});`);
  check('7 nobody out at all: she goes without a wait, and it ends', m.J('C.m1.slip.phase') === 'done', JSON.stringify(m.J('st()'))); quiet(m); }

{ // Hale by key 0: on his way home or on the deck as the cinematic takes the stick; down in the hangar (hurt), the two others still out
  const go = (where, addr) => { const m = mk(2, 'm2mayday', { addr }); m.run(`__go(60, s => log.some(l => l.id === 'mayday' && l.who === 'Arjun')); __go(${where === 'home' ? 3 : 2.5}); window.F = C.by[C.cockpit.id]; F.x = C.carrier.x + ${where === 'home' ? 1500 : 60}; F.y = C.carrier.y; F.vx = F.vy = 0;
      ${where === 'hangar' ? "__go(1.6); F.hp = F.maxHp * 0.4; F.x = C.carrier.x; C.fq.mode = 'dock'; C.fq.home = 'dock'; campDock0S(C); campFleetQDocked(C, F);" : "campDock0OneKey(C, 'Digit0', false);"} window.b4 = ''; __go(60, s => { if (!s.act && !marks['act:m2burn']) b4 = C.dock0.st; return s.slip === 'done' && !slipdockAction(C) && C.m1.burn === 'done'; }); __go(3);`); return m; };
  const home = go('home', '?preview=1'), deck = go('deck', '?preview=1'), low = go('hangar', '?preview=1'), old = go('hangar', '?preview=1&slipdock=0');
  check('8 flying home by key 0 when it begins: in with the others, out, the stick his, no docking left half done', home.J('[b4, C.cockpit && C.cockpit.id === ids.Hale, sound().length, C.fq.home, C.dock0.st]').join() === 'flying,true,0,,', JSON.stringify(home.J('[b4, st(), sound(), C.fq.home, C.dock0.st]')));
  check('9 on the flight deck when it begins: the same', deck.J('[["landing", "deck"].includes(b4), C.cockpit && C.cockpit.id === ids.Hale, sound().length]').join() === 'true,true,0', JSON.stringify(deck.J('[b4, st(), sound()]')));
  const q = `[C.fq.docked, C.fq.mode, C.dock0.st, !!C.cockpit, C.bay.fighters, C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter').length]`;
  low.run('__go(8);'); old.run('__go(8);');
  check('10 down in the hangar when it begins: he stays there with his Dock order, as with the switch off, and no ship flies without a pilot', low.J(q).join() === old.J(q).join() && low.J('C.fq.docked') === true, low.J(q).join() + ' | ' + old.J(q).join());
  low.run('campFleetQOut(C); __go(2);'); check('11 and his next key launches him', low.J('[C.fq.docked, !!C.cockpit]').join() === 'false,true', low.J(q).join()); [home, deck, low].forEach(quiet); }

console.log('F. Enter, at any moment');
[[1, 'blake'], [1, 'slip'], [2, 'm2mayday']].forEach(([ms, beat]) => {
  const bad = [], g = mk(ms, beat); g.run(`__go(0.1); window.SAVE = campQuickClone(C, new Map()); window.ids0 = JSON.stringify(ids);`); let tried = 0;
  for (let at = 0.25; at < (beat === 'blake' ? 56 : beat === 'slip' ? 24 : 48); at += 0.85) { tried++;
    g.run(`window.C = campQuickClone(SAVE, new Map()); log = []; marks = {}; E = { d: null }; window.M0 = C.t; __go(${at}); window.h0 = wing().map(u => u ? u.hp / u.maxHp : 0); window.where = JSON.stringify(st()); if (C.m1scene && !C.m1scene.done) { C.m1scene.skipped = true; C.m1scene.done = true; E.d = C.m1scene; }
      for (let j = 0; j < 8 && C.m1.act && C.m1.act !== 'done' && C.m1.burn !== 'done'; j++) { __go(0.05); if (C.m1scene && !C.m1scene.done) { C.m1scene.skipped = true; C.m1scene.done = true; } } __go(${ms === 1 ? 1 : 45}, s => ${ms === 1 ? 'false' : "C.m1.burn === 'done' && !slipdockAction(C)"}); __go(0.5);`);
    const b = g.J(`(() => { const b = sound(); if (C.result === 'lost') b.push('lost'); ${ms === 2 ? "if (!C.cockpit || C.cockpit.id !== ids.Hale) b.push('no stick'); if (C.m1.burn !== 'done') b.push('burn ' + C.m1.burn);" : "if (C.m1.act !== 'done') b.push('act ' + C.m1.act); if (!C.cockpit && !C.result) b.push('no stick');"} if (C.m1cine && C.m1cine.on) b.push('cine'); return b; })()`);
    if (b.length) bad.push(at.toFixed(2) + ' ' + g.J('where') + ': ' + b.join(', '));
  }
  check(`${beat}: skipped at ${tried} moments from its start to its end, everybody is out, beside her, and the stick is his`, bad.length === 0, bad.slice(0, 4).join(' || ') + ' (' + bad.length + ')'); quiet(g);
});

console.log('G. the pause\'s arrow keys, a save, the other way in');
{ const m = mk(2, 'm2mayday'); m.run(`__go(60, s => s.dock === 'in'); __go(1); const d = C.m1scene, L = d.lines[d.lines.length - 1]; C.m1.nowSeen = L; d.now = L; d.i = d.lines.length - 1; E.i = d.i; E.t = 0; E.n = 3; __go(20, s => C.m1.burn === 'done'); __go(2);`);
  check('1 1.2, stepped over the count and the go while they were going in: the trip still ends at the fight, all out, the stick his', m.J('[C.m1.burn, C.m1.slip.phase, C.cockpit && C.cockpit.id === ids.Hale, sound().length]').join() === 'done,done,true,0', JSON.stringify(m.J('[st(), sound(), C.m1.burn]'))); quiet(m); }
{ const m = mk(1, 'slip'); m.run(`__go(1.5); const d = C.m1scene; const i = d.lines.findIndex(l => l.who === 'Noor'); E.i = i - 1; E.t = 9; E.n = 0; __go(20, s => s.act === 'president'); __go(1);`);
  check('2 1.1, the same: the next act has everybody out at Ceres', m.J('[C.m1.act, C.m1.slip.phase, sound().length]').join() === 'president,done,0', JSON.stringify(m.J('[st(), sound()]'))); quiet(m); }
{ const m = mk(1, 'slip'); const bad = []; [1, 3, 4.7, 7, 12, 20, 21].forEach(at => { m.run(`window.C = campNew(1, [], { seed: 1, mission: 0 }); campCockpitStartPilot(C); campQuickApply(C, CAMPQUICK.beats.findIndex(b => b.id === 'slip')); E = { d: null }; __go(${at}); window.KEPT = campQuickClone(C, new Map()); const e = { ...E }; __go(8); window.C = campQuickClone(KEPT, new Map()); E = { ...e, d: C.m1scene }; __go(40, ${settled});`); const b = m.J('sound()'); if (b.length) bad.push(at + ': ' + b.join()); });
  check('3 saved (G) and brought back (B) in the boarding, the count, the run and the way out: it plays to its end from there', bad.length === 0, bad.join(' | '));
  m.run(`window.C = campNew(1, [], { seed: 1, mission: 0 }); campCockpitStartPilot(C); E = { d: null }; ids = {}; __go(5);`); check('4 the part started again: a clean battle, no trace of a trip', m.J('[!(C.m1 && C.m1.dock), sound().length]').join() === 'true,0', JSON.stringify(m.J('sound()'))); quiet(m); }
{ const m = mk(1, 'fight'); m.run(`__go(3); window.H0 = C.cockpit && C.cockpit.id; m1storySlip(C, 0); window.s1 = st(); __go(60, ${settled}); __go(1);`);
  check('5 the go with no act round it (m1storySlip): he is flown in from his own hands, and has the stick again at the end', m.J('[!!H0, s1.dock, s1.cock, C.m1.slip.phase, C.result || (C.cockpit && C.cockpit.id === H0)]').join() === 'true,in,,done,true' && m.J('C.result ? [] : sound()').length === 0, JSON.stringify(m.J('[H0, s1, st(), C.result, sound()]'))); quiet(m); }
[['president'], ['wreck']].forEach(([b], i) => { const m = mk(1, b); m.run('__go(6);'); check(`${6 + i} the ${b} link, past the slip: they are out, there is no boarding`, m.J('[!C.m1.dock, sound().length]').join() === 'true,0', JSON.stringify(m.J('[st(), sound()]'))); });
['m2swoop', 'm2safe', 'm2runner'].forEach((b, i) => { const m = mk(2, b); m.run('__go(6);'); check(`${8 + i} the ${b} link, past the burn: they are out, the stick is his`, m.J('[!slipdockAction(C), !!C.cockpit, sound().length]').join() === 'true,true,0', JSON.stringify(m.J('[st(), sound()]'))); });

console.log('H. how it looks, in numbers, and what is never drawn');
{ const m = mk(1, 'blake'); m.run(`window.j = { step: 0, turn: 0, deck: 0, al: 1, bad: 0, puff: 0 }; window.P = {}; __go(80, ${settled}, s => { const c = C.carrier; if (!s.dock || s.dock === 'done') return; C.m1.dock.list.forEach(L => { const u = C.by[L.id], p = P[L.id], q = { x: u.x - c.x, y: u.y - c.y, r: u.rot - c.rot, st: L.st }; if (p && L.st !== 'out' && p.st === L.st && L.st !== 'aboard') { j.step = Math.max(j.step, Math.hypot(q.x - p.x, q.y - p.y)); j.turn = Math.max(j.turn, Math.abs(campAimWrap(q.r - p.r))); } P[L.id] = q; });
      const now = {}; slipdockSprites(C).forEach(S => { now[S.id] = S; const w = (window.W || {})[S.id]; if (w) { j.deck = Math.max(j.deck, Math.abs(w.deck - S.deck)); j.al = Math.max(j.al === 1 ? 0 : j.al, Math.abs(w.alpha - S.alpha)); } if (S.id === c.id) j.bad++; }); window.W = now; slipdockPuffs(C).forEach(p => { j.puff++; if (!C.m1.dock.list.some(L => Math.hypot(C.by[L.id].x - p.x, C.by[L.id].y - p.y) < 40)) j.bad++; }); });`); const j = m.J('j');
  check('1 no jump: no ship moves over 40 px or turns over 0.11 rad in a frame on the way in or out, and size and fade change by small steps', j.step < 40 && j.turn < 0.11 && j.deck < 0.1 && j.al < 0.1, JSON.stringify(j));
  check('2 gas jets leave the fighters\' hulls only; nothing is drawn for the cruiser', j.puff > 0 && j.bad === 0, JSON.stringify(j));
  const src = readFileSync(ROOT + '/src/slipdockdraw.js', 'utf8'), pure = readFileSync(ROOT + '/src/slipdock.js', 'utf8'), page = readFileSync(ROOT + '/index.html', 'utf8');
  check('3 the rules are pure (no Phaser, no sound, no words), the picture only reads them; both are on the page, after the docking they borrow from', !/Phaser|campSay|\bsfx|uiText|toast/i.test(pure.replace(/\/\/.*$/gm, '')) && !/fillCircle|strokeCircle|add\./.test(src) && page.indexOf('src/campdock0draw.js') < page.indexOf('src/slipdock.js') && page.indexOf('src/slipdock.js') < page.indexOf('src/slipdockdraw.js'));
}
{ // ON HER: the first version set two of the three down off her nose and astern of her (seen on the screen, 15 Dec 2026), because its spots were shares of the dock distance and no check held them against the hull
  const m = mk(1, 'blake'), sizes = [['1.1, the big cruiser of the story', 180, 114], ['1.2', 92, 70], ['the table of 2 Dec', 32, 40]];
  sizes.forEach(([name, len, dock], k) => { m.run(`campSizeSet('cruiser', ${len}); window.HQ = [0, 1, 2].map(i => { C.carrier.rot = 0.7; const q = slipdockSpot(C, i), h = C.carrier.rot; return [Math.cos(h) * q.x + Math.sin(h) * q.y, -Math.sin(h) * q.x + Math.cos(h) * q.y]; });`);
    const q = m.J('HQ'), half = 0.1 * len; // (a fighter on her is drawn a fifth of her picture at most: half of that each way)
    check(`${5 + k} ${name}: all three spots are on the hull with room for the whole fighter, and apart (hull ${len} px, dock distance ${dock})`, m.J('[CAMP.size.carrier.len, CAMP.bay.dockAt]').join() === [len, dock].join() && q.every(p => Math.abs(p[0]) + half <= len / 2 && Math.abs(p[1]) < 0.02 * len) && q.every((p, i) => q.every((r, j) => i === j || Math.abs(p[0] - r[0]) > 0.2 * len)), JSON.stringify(q)); });
  // flown in both missions: where each is while it sinks, where the jets are, what is near as they come out
  [[1, 'blake', 180], [2, 'm2mayday', 180]].forEach(([ms, beat, len], k) => { const m = mk(ms, beat); m.run(`window.V = { len: 0, out: 0, n: 0, jet: 0, jets: 0, near: 1e9, who: '', z: [], seen: {} };
      __go(90, s => C.m1.slip && C.m1.slip.phase === 'done' && !slipdockAction(C), s => { const c = C.carrier, D = C.m1.dock, L = CAMP.size.carrier.len, h = c.rot, at = (x, y) => [Math.cos(h) * (x - c.x) + Math.sin(h) * (y - c.y), -Math.sin(h) * (x - c.x) + Math.cos(h) * (y - c.y)]; V.len = L; if (!D) return;
        slipdockSprites(C).forEach(S => { if (S.sink > 0) { const u = C.by[S.id], p = at(u.x, u.y); V.n++; if (D.st === 'in' && (Math.abs(p[0]) > L * 0.42 || Math.abs(p[1]) > L * 0.05)) V.out++; } });
        slipdockPuffs(C).forEach(p => { V.jets++; [[p.x, p.y], [p.x + Math.cos(p.a) * p.len, p.y + Math.sin(p.a) * p.len]].forEach(e => { const q = at(e[0], e[1]); if (Math.abs(q[0]) < L * 0.5 && Math.abs(q[1]) < L * 0.3) V.jet++; }); });
        if (slipdockAction(C)) campTurnJetsList(C).filter(u => u.slipin).forEach(u => { V.turn = (V.turn || 0) + 1; campTurnJetsShapes(u.x, u.y, u.rot, CAMP.size.fighter.len, 2.4, 1).concat(campTurnJetsShapes(u.x, u.y, u.rot, CAMP.size.fighter.len, -2.4, 1)).forEach(o => { for (let i = 0; i < 6; i += 2) { const q = at(o.pts[i], o.pts[i + 1]); if (Math.abs(q[0]) < L * 0.5 && Math.abs(q[1]) < L * 0.3) V.jet++; } }); });
        D.list.forEach(l => { if (l.st !== 'out' || V.seen[l.id]) return; V.seen[l.id] = 1; const u = C.by[l.id]; C.ships.forEach(o => { if (o === u || o === c || (o.team === 'earth' && o.kind === 'fighter')) return; const d = campDist(o, u) - (o.r || 0); if (d < V.near) { V.near = d; V.who = o.kind; } }); }); });`);
    const v = m.J('V');
    check(`${8 + 2 * k} ${beat}: while it sinks every fighter is over her hull (${len} px), and no jet begins or ends on her, the settling jets or the game's own turn jets at a full turn`, v.len === len && v.n > 60 && v.out === 0 && v.jets > 0 && v.turn > 0 && v.jet === 0, JSON.stringify(v));
    check(`${9 + 2 * k} ${beat}: each comes out over 100 px clear of every other ship (the transport, the Guard, the President's)`, v.near > 100, JSON.stringify(v)); });
  const z = mk(1, 'blake'); z.run(`window.Z = []; __go(90, s => s.act === 'president' && log.some(l => l.id === 'president' && l.shot === 'hale'), s => { if (C.m1.dock && (C.m1.dock.st === 'out' || C.m1.dock.st === 'done') && C.m1cam) Z.push(C.m1cam.z); }); __go(1);`);
  check('12 1.1: from the first one out to the shot of Hale the camera only goes nearer, gently: never out again for the President', z.J('Z.length > 300 && Z.every((v, i) => !i || v >= Z[i - 1] - 1e-9) && Z[Z.length - 1] < 0.75 && Z[0] < 0.45'), JSON.stringify(z.J('[Z[0], Math.max(...Z), Z[Z.length - 1], Z.findIndex((v, i) => i && v < Z[i - 1] - 1e-9)]')));
  const y = mk(2, 'm2mayday'); y.run(`window.SH = []; __go(90, s => C.m1.burn === 'done', s => { if (C.m1.dock && C.m1.dock.st === 'out') SH.push(C.m1.shot); });`); check('13 1.2: its launch camera is as it was', y.J('SH.length > 10 && SH.every(x => x === "arrive")'));
}
{ // the picture itself, on stand-in sprites that are made and destroyed as the scene's sync() does (one for each ship in the list)
  const m = mk(1, 'blake'); m.run(`const SP = (w, h, d, sc) => ({ width: w, height: h, depth: d, scaleX: sc, scaleY: sc, alpha: 1, active: true, setDepth(v) { this.depth = v; return this; }, setScale(x, y) { this.scaleX = x; this.scaleY = y == null ? x : y; return this; }, setAlpha(v) { this.alpha = v; return this; } });
      window.part = CAMPJUICE.parts.find(p => p.id === 'slipdock'); window.S = { camp: C, sp: {}, juice: {}, cameras: { main: { zoom: 1 } } }; part.reset(S); window.V = { small: 1, over: 0, faint: 1, lines: 0, her: true, own: 0, left: '' };
      const G = { lineStyle() {}, lineBetween(x0, y0, x1, y1) { if (![x0, y0, x1, y1].every(Number.isFinite)) V.own = -1e9; V.lines++; } };
      __go(80, ${settled}, () => { const on = {}; C.ships.forEach(u => { on[u.id] = 1; if (!S.sp[u.id]) S.sp[u.id] = u === C.carrier ? SP(400, 200, 5, 0.5) : SP(64, 64, 4, 0.5); }); Object.keys(S.sp).forEach(k => { if (!on[k]) { S.sp[k].active = false; delete S.sp[k]; } });
        part.frame(S, 16, null, G); const h = S.sp[C.carrier.id]; if (h.scaleX !== 0.5 || h.alpha !== 1 || h.depth !== 5) V.her = false;
        Object.values(ids).forEach(id => { const p = S.sp[id]; if (!p) return; V.small = Math.min(V.small, p.scaleX / 0.5); V.faint = Math.min(V.faint, p.alpha); if (p.depth > 5) V.over++; }); });
      C.ships.forEach(u => { if (!S.sp[u.id]) S.sp[u.id] = SP(64, 64, 4, 0.5); }); part.frame(S, 16, null, G); V.left = Object.values(ids).map(id => S.sp[id]).filter(p => p.scaleX !== 0.5 || p.alpha !== 1 || p.depth !== 4).length; V.n = Object.keys(S.juice.slipdock).length;`);
  const v = m.J('V'); check('4 the drawing, on stand-in sprites: the fighters shrink and fade over her picture, the jets are lines with real places, the cruiser\'s own picture is never touched, and every sprite is given back as it was', v.small < 0.7 && v.faint < 0.15 && v.over > 60 && v.lines > 10 && v.own === 0 && v.her && v.left === 0 && v.n === 0, JSON.stringify(v)); quiet(m);
}
console.log(failed ? `${failed} of ${n} FAILED` : `all ${n} passed`); process.exit(failed ? 1 : 0);
