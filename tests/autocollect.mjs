// smoke: idle fighters fetch wreck ore by themselves when not under fire (card space-game-fighters-auto-collect-ore; Troy 5 Dec 2026)
// A. the rule (src/campautocollect.js): a guarding fighter picks the nearest wreck within range of itself and of the cruiser; none when an enemy is near, when it was just hit, when the range is 0, when the bay is full, for the flown fighter, for ore near an enemy; one fighter per wreck
// B. in the sim: the fighter flies over the wreck, the ore total rises as when Troy takes it, and it goes back to its slot; fire on the trip breaks it off; an attack order wins
// Run: node tests/autocollect.mjs
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
g.run(`CAMP.alien.toughness = 1; CAMP.alien.agility = 1;
window.__w = () => { window.C = campNew('home', [], { seed: 1, god: true }); C.waves.forEach(w => { w.started = true; }); C.convoys.forEach(c => { c.started = true; }); C.ore = 100; const c = C.carrier; const f = campSpawn(C, 'fighter', c.x + 120, c.y); f.order = { type: 'guard', at: { kind: 'carrier' } }; window.F = f; window.WK = { id: 'wreck-t', kind: 'wreck', x: c.x + 400, y: c.y, ore: 12, born: C.t }; C.pickups.push(WK); return 1; };
window.__aliens = () => campFoes(C);`);
console.log('A. the rule');
J('__w()');
check('the table: range 900, threat 600, calm 3', J('[CAMP.autoCollect.range, CAMP.autoCollect.threat, CAMP.autoCollect.calm]').join() === '900,600,3');
check('a quiet fighter is sent to the wreck within range of it and of the cruiser', J('(() => { const p = campAutoCollect(C, F, __aliens(), C.carrier); return p && p.id; })()') === 'wreck-t');
J('__w()'); g.run('CAMP.autoCollect.range = 0;');
check('range 0 turns it off', J('campAutoCollect(C, F, __aliens(), C.carrier)') === null); g.run('CAMP.autoCollect.range = 900;');
J('__w()'); g.run('WK.x = C.carrier.x + 1500;');
check('a wreck beyond the range of the cruiser is not fetched (the trip limit)', J('campAutoCollect(C, F, __aliens(), C.carrier)') === null);
J('__w()'); g.run("campSpawn(C, 'raider', C.carrier.x + 300, C.carrier.y + 300);");
check('an enemy within the threat range: no errand', J('campAutoCollect(C, F, __aliens(), C.carrier)') === null);
J('__w()'); g.run("campSpawn(C, 'raider', WK.x + 400, WK.y + 200);");
check('ore with an enemy close to it is left alone', J('campAutoCollect(C, F, __aliens(), C.carrier)') === null);
J('__w()'); g.run('campAutoCollectWatch(C, F); F.hp -= 3; campAutoCollectWatch(C, F);');
check('a fighter that was just hit goes on no errand', J('campAutoCollect(C, F, __aliens(), C.carrier)') === null);
g.run('C.t += 3500;');
check('and goes again after the calm seconds', J('campAutoCollect(C, F, __aliens(), C.carrier)') !== null);
J('__w()'); g.run('C.cockpit = { id: F.id };');
check('the fighter Troy flies is never sent', J('campAutoCollect(C, F, __aliens(), C.carrier)') === null);
J('__w()'); g.run('C.ore = CAMP.ore.cap;');
check('a full ore bay sends no one', J('campAutoCollect(C, F, __aliens(), C.carrier)') === null);
J('__w()'); g.run("const f2 = campSpawn(C, 'fighter', C.carrier.x + 130, C.carrier.y); campAutoCollect(C, F, __aliens(), C.carrier); window.F2 = f2;");
check('one wreck, one fighter: the second is not sent to a wreck the first holds', J('campAutoCollect(C, F2, __aliens(), C.carrier)') === null);

console.log('B. in the sim');
J('__w()'); g.run('C.pickups = C.pickups.filter(p => p === WK); const o0 = C.ore; window.__o0 = o0; for (let i = 0; i < 30 * 40 && C.pickups.length; i++) campStep(C, 1 / 30);');
check('the fighter flew over the wreck and the ore went into the same store (+12)', J('C.ore - __o0') === 12 && J('C.pickups.length') === 0, J('[C.ore, __o0, C.pickups.length]'));
g.run('for (let i = 0; i < 30 * 25; i++) campStep(C, 1 / 30);');
check('and it is back beside the cruiser (guarding, within 400 px)', J('Math.hypot(F.x - C.carrier.x, F.y - C.carrier.y) < 400'), J('Math.hypot(F.x - C.carrier.x, F.y - C.carrier.y)'));
J('__w()'); g.run("F.order = { type: 'guard', at: { kind: 'carrier' } }; for (let i = 0; i < 20; i++) campStep(C, 1 / 30); const r = campSpawn(C, 'raider', F.x + 350, F.y); r.hp = r.maxHp = 1e6; r.hold = true; window.__hit = J_dist = Math.hypot(F.x - WK.x, F.y - WK.y);");
check('fire (an enemy close) on the trip breaks it off: it is no longer sent', J('campAutoCollect(C, F, __aliens(), C.carrier)') === null);
import { readFileSync } from 'node:fs';
const camp = readFileSync(new URL('../src/campaign.js', import.meta.url), 'utf8');
check('only the guard branch of the pilots\' AI asks (attack, escort, fetch, mine and come-here orders win), and the flown fighter is skipped in the rule', (camp.match(/campAutoCollect\(C, u, aliens, p\)/g) || []).length === 1 && /C\.cockpit && C\.cockpit\.id === u\.id/.test(readFileSync(new URL('../src/campautocollect.js', import.meta.url), 'utf8')));
console.log(failed ? `\nAUTO COLLECT FAIL: ${failed} of ${n}` : `\nAUTO COLLECT PASS: ${n} checks`); process.exit(failed ? 1 : 0);
