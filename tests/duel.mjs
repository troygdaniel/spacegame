// smoke: the duel (Troy, 20 Dec 2026): Mission 1's ambush is three fighters, not the wave; they fight the fighter he flies one at a time, break left or right when he is on their tail, come back at him firing, and take about 2.5 s of his gun (plain Node)
// Card spacegame-m1-duel-test. The rule is src/campduel.js (CAMP.duel, the switch CAMP.flags.duel, ?duel=0), called by src/campaign.js campAI, src/m1deploy.js (the row, the raid) and src/m1flow.js (the scene's lines).
//   A  the switch, the row, the words
//   B  Mission 1 on the page's configuration: three fighters with the duel on, the wave (boats, groups, the runner) with it off
//   C  the break: on its tail and close, it breaks hard, left or right; not from the front, not from far
//   D  tough enough: 2 to 3 seconds of his gun held on one (the page's gun)
//   E  one at a time: the lead comes at him and shoots him, the others circle and do not; the one he hits is the lead; the same every run
//   F  no stick: they are ordinary pirates, and anyone may shoot them
// Run: node tests/duel.mjs   (exit code 1 on a failed check)
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const mkJ = g => e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const g = nodeGame({ duel: 'table' }), J = mkJ(g); g.run('campLabEnsure();');

console.log('A. the switch, the row, the words');
check('1 CAMP.flags.duel is ON in the table, the N panel has the row (Foes group) with its words, shown only', J('CAMP.flags.duel') === true && J("CAMP_TUNE.rows.some(r => r.id === 'duel' && r.kind === 'flag' && r.group === 'foes')") && J("uiText('camp.ui.tune.row.duel')") === 'Mission 1 duel: three fighters' && J("(() => { const f = voicePackFamily('camp.ui.tune.row.duel'); return !!f && !f.voice; })()") === true);
check('2 a suite that has no word of it has it off (the harness), and ?duel=0 turns it off on the page', mkJ(nodeGame())('[CAMP.flags.duel, campDuelOn()]').join() === 'false,false' && J("(() => { const was = campDuelOn(); location = { search: '?duel=0' }; const off = campDuelOn(); location = { search: '' }; return [was, off, campDuelOn()]; })()").join() === 'true,false,true');
check('3 the numbers: three fighters, 2.5 s of his gun, the break inside 420 px', J('[CAMP.duel.n, CAMP.duel.secs, CAMP.duel.breakDist, CAMP.duel.turn, CAMP.duel.turnK, CAMP.duel.ms]').join() === '3,2.5,420,1.9,2,800');

console.log("B. Mission 1 as the page plays it: the ambush");
const m1 = on => mkJ(nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map(), duel: 'table' })))(`(() => {
  location = { search: '?lab=1&preview=1', pathname: '/play/index.html' }; CAMP.cockpit.fleetq = 1; CAMP.flags.duel = ${on}; campFleetQInstall(false); campWeInstall(false);
  const C = campNew(1, [], { seed: 1, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }); campCockpitStartPilot(C);
  for (let i = 0; i < 60 * 200 && !(C.m1.dep && C.m1.dep.raidAt != null); i++) { campStep(C, 1 / 60); C.events.length = 0; }
  for (let i = 0; i < 30; i++) { campStep(C, 1 / 60); C.events.length = 0; }
  const D = C.m1.dep || {}, amb = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.wave === C.m1.amb), sc = M1FLOW.scenes.find(s => s.id === 'ambush'), lines = (m1duelSceneLines(C, sc) || sc.lines).map(l => l.text);
  const h = C.by[C.cockpit.id];
  return { raid: D.raidAt != null, n: amb.length, skiffs: amb.filter(u => u.kind === 'skiff').length, boats: amb.filter(u => u.boat).length, duel: amb.filter(u => u.duel).length, hp: amb.map(u => u.maxHp), runner: !!D.run, groups: !!(C.m1.grp && C.m1.grp.amb), rocks: (D.rocks || []).length, lines, quiet: amb.filter(u => u.sfQuiet).length, want: +(2.5 * campDuelGunDps(C, h)).toFixed(1), slow: !!D.fv0 };
})()`);
const on1 = m1(true), off1 = m1(false);
check('1 on: the ambush is three skiffs, each a fighter of the duel; no torpedo boat, no groups, no runner; the rocks are there and the transport slows as she did', on1.raid && on1.n === 3 && on1.skiffs === 3 && on1.duel === 3 && on1.boats === 0 && !on1.runner && !on1.groups && on1.rocks > 0 && on1.slow, JSON.stringify(on1));
check('2 on: each has the hull of 2.5 s of his gun, and they are his (the cruiser and the pilots leave them alone)', on1.hp.every(h => Math.abs(h - on1.want) < 0.11) && on1.quiet === 3, JSON.stringify(on1));
check('3 on: the scene says nothing of torpedo boats or a formation (there are none)', on1.lines.length >= 1 && !on1.lines.some(t => /boats|formation/i.test(t)), JSON.stringify(on1.lines));
check('4 off (?duel=0): the wave as it was: more than twenty ships with torpedo boats, the three groups, the runner, and none is a duel fighter; the scene has its four lines', off1.raid && off1.n > 20 && off1.boats >= 4 && off1.duel === 0 && off1.runner && off1.groups && off1.lines.length === 4, JSON.stringify(off1));

// a flown fighter at the origin, nose along +x, in the lab; no other hostile; the wing sent away
g.run(`{ window.__mk = (seed) => { CAMP.flags.cockpit = true; const C = campNew('lab', [], { seed: seed || 3 }); campStep(C, 2); C.ships = C.ships.filter(s => s.team !== 'alien'); C.bullets.length = 0;
    const f = C.ships.find(s => s.team === 'earth' && s.kind === 'fighter' && s.hp > 0); campCockpitTake(C, f.id); C.ships = C.ships.filter(s => s === f || s === C.carrier); f.x = 0; f.y = 0; f.vx = 0; f.vy = 0; f.rot = 0;
    C.carrier.x = -9000; C.carrier.y = -9000; C.carrier.vx = 0; C.carrier.vy = 0; window.__f = f; return C; };
  window.__foe = (C, x, y, rot) => { const u = campDuelMake(C, campSpawn(C, 'skiff', x, y)); u.rot = rot || 0; u.vx = Math.cos(u.rot) * 150; u.vy = Math.sin(u.rot) * 150; return u; }; }`);

console.log('C. the break');
check('1 on its tail (PURE): behind it, close, nose on it: yes; too far, in front of it, or his nose off it: no', J(`(() => { const C = __mk(), f = __f, u = __foe(C, 250, 0, 0); const a = campDuelTailed(u, f); u.x = 600; const far = campDuelTailed(u, f); u.x = 250; u.rot = Math.PI; const front = campDuelTailed(u, f); u.rot = 0; f.rot = 1.2; const off = campDuelTailed(u, f); return [a, far, front, off]; })()`).join() === 'true,false,false,false');
const brk = seed => J(`(() => { const C = __mk(${seed}), f = __f, u = __foe(C, 250, 0, 0), r0 = u.rot; let mode = '', maxTurn = 0, shots = 0, first = null;
  for (let i = 0; i < 48; i++) { f.x = u.x - 250 * Math.cos(r0); f.y = u.y - 250 * Math.sin(r0); f.rot = Math.atan2(u.y - f.y, u.x - f.x); f.vx = 0; f.vy = 0; campStep(C, 1 / 60); if (i === 3) mode = u.duelMode; const d = campWrap(u.rot - r0); if (Math.abs(d) > Math.abs(maxTurn)) maxTurn = d; if (first == null && Math.abs(d) > 1) first = i; shots += C.bullets.filter(b => b.from === u.id).length; C.bullets.length = 0; C.events.length = 0; }
  return { mode, maxTurn: +maxTurn.toFixed(2), n: C.duelBreaks | 0, shots, first, side: u.duelBreak.side }; })()`);
const bs = [1, 2, 3, 4, 5, 6, 7, 8].map(brk);
check('2 with him 250 px behind it and on it, it breaks at once: a hard turn of more than a radian in under half a second, no shot while it breaks', bs.every(b => b.mode === 'duelbreak' && Math.abs(b.maxTurn) > 1 && b.first != null && b.first < 30 && b.n >= 1 && b.shots === 0), JSON.stringify(bs));
check('3 left on some seeds and right on others', bs.some(b => b.maxTurn > 1) && bs.some(b => b.maxTurn < -1), JSON.stringify(bs.map(b => b.maxTurn)));
check('4 it does not break when he is in front of it, and with the switch off a marked ship is flown by the pirates as before', J(`(() => { const C = __mk(), f = __f, u = __foe(C, 300, 0, Math.PI); for (let i = 0; i < 20; i++) { campStep(C, 1 / 60); C.events.length = 0; } const a = C.duelBreaks | 0; CAMP.flags.duel = false; const flew = campDuelAI(C, u, 1 / 60); CAMP.flags.duel = true; return [a, flew]; })()`).join() === '0,false');

console.log('D. tough enough');
const tough = mkJ(nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map(), duel: 'table' })))(`(() => {
  location = { search: '?lab=1&preview=1', pathname: '/play/index.html' }; CAMP.cockpit.fleetq = 1; campFleetQInstall(false); campWeInstall(false);
  const C = campNew(1, [], { seed: 1, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }); campCockpitStartPilot(C);
  for (let i = 0; i < 120; i++) campStep(C, 1 / 60);
  const h = C.by[C.cockpit.id], s = campDuelMake(C, campSpawn(C, 'skiff', h.x, h.y)), hp = s.maxHp; s.duel = false; s.sfQuiet = true; let first = null, dead = null;
  for (let i = 0; i < 60 * 8 && dead == null; i++) { C.cockpit.input.fire = true; s.x = h.x + Math.cos(h.rot) * 250; s.y = h.y + Math.sin(h.rot) * 250; s.vx = h.vx; s.vy = h.vy; s.nextShot = C.t + 1e6; campStep(C, 1 / 60); C.events.length = 0; if (first == null && s.hp < hp) first = C.t; if (s.hp <= 0) dead = C.t; }
  return { hp, secs: dead == null ? null : +((dead - first) / 1000).toFixed(2), plain: +(16 * C.hpS).toFixed(1) };
})()`);
check('1 on the page his gun, held on a duel fighter, takes it down in 2 to 3 seconds (not one shot, not a sponge)', tough.secs != null && tough.secs >= 2 && tough.secs <= 3, JSON.stringify(tough));
check('2 the hull follows his gun: with twice the damage a shot it is twice the hull (his gun is never changed)', J(`(() => { const C = __mk(), a = campDuelHp(C), k = CAMP.cockpit.damageK; CAMP.cockpit.damageK = k * 2; const b = campDuelHp(C); CAMP.cockpit.damageK = k; return [a > 0, Math.abs(b / a - 2) < 0.05, CAMP.cockpit.damageK === k]; })()`).join() === 'true,true,true');

console.log('E. one at a time, and they shoot him');
const fight = `(() => { const C = __mk(5), f = __f, us = [__foe(C, 900, 0, Math.PI), __foe(C, 900, 500, Math.PI), __foe(C, 900, -500, Math.PI)], hp0 = f.hp; f.maxHp = f.hp;
  const fired = {}, hits = {}; let leads = {}, ringSum = 0, ringN = 0, ringMin = 1e9, passes = 0, near = false, modes = {};
  for (let i = 0; i < 40 * 60; i++) { f.x = 0; f.y = 0; f.vx = 0; f.vy = 0; f.rot = Math.PI / 2; campStep(C, 1 / 60); f.hp = Math.max(f.hp, 20);
    const lead = C.by[C.duel.lead]; leads[lead.id] = 1; C.bullets.forEach(b => { if (b.team === 'alien' && !b.seen) { b.seen = 1; fired[b.from] = (fired[b.from] || 0) + 1; } });
    modes[lead.duelMode] = (modes[lead.duelMode] || 0) + 1; const d = Math.hypot(lead.x, lead.y); if (d < 160 && !near) { near = true; passes++; } if (d > 400) near = false;
    if (i > 600) us.forEach(u => { if (u !== lead && u.duelMode === 'circle') { const r = Math.hypot(u.x, u.y); ringSum += r; ringN++; ringMin = Math.min(ringMin, r); } }); C.events.length = 0; }
  return { lost: +(hp0 - f.hp).toFixed(1), leads: Object.keys(leads).length, shooters: Object.keys(fired), leadId: C.duel.lead, shots: Object.values(fired).reduce((a, b) => a + b, 0), ring: Math.round(ringSum / ringN), ringMin: Math.round(ringMin), passes, modes: Object.keys(modes).sort().join(), end: us.map(u => [Math.round(u.x), Math.round(u.y)]).join(';') }; })()`;
const f1 = J(fight), f2 = J(fight);
check('1 one of the three comes at him: runs in, passes, flies out and comes back (at least 4 passes in 40 s)', f1.leads === 1 && f1.passes >= 4 && /out/.test(f1.modes) && /run/.test(f1.modes), JSON.stringify(f1));
check('2 it shoots him and it hurts: a fighter that sits still loses more than a quarter of its hull in 40 s; only the lead fires', f1.shots >= 10 && f1.lost > 0.25 * 72 && f1.shooters.length === 1 && f1.shooters[0] === f1.leadId, JSON.stringify(f1));
check('3 the other two circle him out of the fight (about 700 px out, never inside 450) and do not shoot', f1.ring > 550 && f1.ring < 850 && f1.ringMin > 450, JSON.stringify(f1));
check('4 the same every run', JSON.stringify(f1) === JSON.stringify(f2), JSON.stringify(f2));
check('5 the one he hits becomes the lead; when the lead dies the nearest of the rest takes its place', J(`(() => { const C = __mk(5), f = __f, us = [__foe(C, 500, 0, Math.PI), __foe(C, 900, 500, Math.PI), __foe(C, 900, -500, Math.PI)]; campStep(C, 1 / 60); const a = C.duel.lead === us[0].id;
  campHurt(C, us[1], 1, f.id); campStep(C, 1 / 60); const b = C.duel.lead === us[1].id; campHurt(C, us[1], 1e6, f.id); campStep(C, 1 / 60); campStep(C, 1 / 60); const c = C.duel.lead !== us[1].id && !!C.by[C.duel.lead] && C.by[C.duel.lead].hp > 0; return [a, b, c]; })()`).join() === 'true,true,true');

console.log('F. no stick');
check('1 while he flies they are his alone (sfQuiet); the stick given back, they are ordinary pirates that anyone may shoot, and the duel AI stands aside', J(`(() => { const C = __mk(5), f = __f, u = __foe(C, 700, 0, Math.PI); campStep(C, 1 / 60); const a = u.sfQuiet === true && !!u.duelMode; campCockpitGive(C); campStep(C, 1 / 60); return [a, u.sfQuiet, campDuelAI(C, u, 1 / 60)]; })()`).join() === 'true,false,false');

console.log(failed ? `\n${failed} FAILED` : '\nall ok');
process.exit(failed ? 1 : 0);
