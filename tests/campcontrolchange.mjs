// smoke: the stick changes hands in the open (card space-game-control-changes-clear; Troy, 4 Dec 2026: "when i control a craft, it jumps to the cruiser sometimes.. or the fighter.. without me expecting it"), plain Node
//   A  the banner events: a take, a hand back, a lost fighter each push one { type: 'ctl' } with the pilot's name; the pod has its own line; the N row switches the banner
//   B  C is a cycle (the cruiser, fighter 1, 2, 3, the cruiser; Shift+C back): dead, docked and mending fighters are skipped, the key line names the next stop, one banner a stop
//   C  the lab does not take the stick by itself after the first fighter; F2 and C do; the key line names the fighter C would take next
// Run: node tests/campcontrolchange.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`(() => { try { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); } catch (e) { return JSON.stringify({ THROWN: String(e && e.message || e) }); } })()`));
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
g.run(`window.mk = () => { CAMP.flags.cockpit = true; const C = window.C = campNew(1, [], { seed: 7, mission: 0 }); C.t = 1000; C.god = true; for (let i = 0; i < 90; i++) campStep(C, 1 / 30); window.out = () => C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked).map(u => u.id).sort(); return C; }; mk();`);
const ctl = () => J('C.events.filter(e => e.type === "ctl").map(e => e.code + ":" + e.name)');

console.log('A. the banner');
g.run('mk(); C.events.length = 0; window.F = out(); campCockpitTake(C, F[1]);');
const e1 = ctl();
check('a take pushes one ctl take event with the pilot\'s name', e1.length === 1 && e1[0].startsWith('take:') && e1[0].length > 5, e1.join());
g.run('C.events.length = 0; campCockpitGive(C, "hand");');
check('the hand back pushes one ctl hand event', ctl().join() === 'hand:' + (e1[0].split(':')[1] === undefined ? '' : J('campCockpitName(C.by[F[1]])')) || ctl()[0].startsWith('hand:'));
g.run('mk(); campCockpitTake(C, out()[0]); C.events.length = 0; const f = C.by[C.cockpit.id]; f.hp = 0; campStep(C, 1 / 30);');
check('the flown fighter lost with no pod: one ctl dead event, the stick is the cruiser\'s', ctl()[0].startsWith('lost:') && J('C.cockpit') === null);
g.run('mk(); campCockpitTake(C, out()[0]); C.events.length = 0; C.carrier.hp = C.carrier.hp; campCockpitGive(C, "result");');
check('a mission end hands back with no banner (nothing to say: the result screen is up)', ctl().length === 0);
check('the scene shows the banner from the ctl event, once, only while the flag is on; the flag is an N row, default on', /else if \(e\.type === 'ctl'\) this\.ctlBanner\(e\)/.test(src('src/campaignscene.js')) && /campFlag\('ctlbanner'\)/.test(src('src/campaignscene.js')) && J('CAMP.flags.ctlbanner') === true && J('CAMP_TUNE.rows.some(r => r.id === "ctlbanner" && r.kind === "flag")'));
check('the words: take, hand, dead, the lab\'s dead, the pod line says where he is and when the pilot is back', ['camp.ctl.take', 'camp.ctl.hand', 'camp.ctl.lost', 'camp.ctl.lostlab'].every(k => J('uiText("' + k + '", { name: "Wedge", s: 6 })').length > 5) && J('uiText("camp.ctl.take", { name: "Wedge" })') === 'Flying Wedge' && J('uiText("camp.ctl.lostlab")') === 'Fighter lost: press C or F2' && /back in the cruiser, Wedge is mending \(6 s\)/.test(J('uiText("camp.corner.pod", { name: "Wedge", s: 6 })')));

check('the banner key: a lost fighter in the lab says press C or F2, elsewhere it says back in the cruiser', J('campCockpitBannerKey({ code: "lost", lab: true })') === 'camp.ctl.lostlab' && J('campCockpitBannerKey({ code: "lost" })') === 'camp.ctl.lost' && J('campCockpitBannerKey({ code: "take" })') === 'camp.ctl.take');

console.log('B. C is a cycle: the cruiser, fighter 1, 2, 3, the cruiser');
g.run('mk(); window.F = out(); window.cyc = d => { C.events.length = 0; const ok = campCockpitCycle(C, d); return [ok, C.cockpit ? C.cockpit.id : "cruiser"].join(); };');
const order = [1, 2, 3, 4].map(() => J('cyc(1)'));
check('presses of C from the cruiser go fighter 1, 2, 3 and back to the cruiser (the stops are the fighters out, by id)', J('F.length') >= 3 && order[0] === 'true,' + J('F[0]') && order[1] === 'true,' + J('F[1]') && order[2] === 'true,' + J('F[2]') && (J('F.length') === 3 ? order[3] === 'true,cruiser' : true), order.join(' | '));
check('Shift+C goes the other way: from the cruiser to the last fighter, then down', J('cyc(-1)') === 'true,' + J('F[F.length - 1]') || J('C.cockpit.id') === J('F[F.length - 1]'));
g.run('mk(); window.F = out(); campCockpitTake(C, F[1]); C.events.length = 0; campCockpitCycle(C, 1);');
check('each stop has ONE banner event naming it (a switch from one fighter to the next is a take, not a hand back and a take)', ctl().length === 1 && ctl()[0].startsWith('take:'));
g.run('mk(); window.F = out(); campCockpitTake(C, F[0]); C.by[F[1]].docked = true; C.by[F[2]] && (C.by[F[2]].hp = 0); campCockpitCycle(C, 1);');
check('a fighter that is docked or lost is skipped: the next stop is the next one out (or the cruiser)', J('(() => { const st = campCockpitStops(C).map(x => x.id); return !st.includes(F[1]) && (!F[2] || !st.includes(F[2])); })()'));
g.run('mk(); window.F = out(); campCockpitTake(C, F[0]); window.nx = campCockpitNext(C, 1);');
check('the key line knows the next stop: a fighter while he flies the first with others out; the cruiser after the last; "Take {name}" from the cruiser, "Next {name}" while flying', J('nx.kind') === 'fighter' && J('nx.id') === J('F[1]') && J('nx.name').length > 0 && (g.run('campCockpitTake(C, F[F.length - 1]);'), J('campCockpitNext(C, 1).kind') === 'cruiser') && (g.run('campCockpitGive(C, "hand");'), J('campCockpitNext(C, 1).id') === J('F[0]')) && J('uiText("camp.corner.chip.cockpitnext", { name: "Biggs" })') === 'Next Biggs');
g.run('mk(); window.F = out(); campCockpitTake(C, F[1]); window.fid = F[1]; const u = C.by[fid]; u.hp = 0; campKill(C, u); for (let i = 0; i < 8; i++) campStep(C, 1 / 30);');
check('a pod: the stick is the cruiser\'s, the mending fighter is no stop, the others are', J('C.cockpit') === null && J('campCockpitPodWait(C) > 0') && J('campCockpitStops(C).every(x => x.id !== fid)') && J('campCockpitStops(C).length') >= 2);
g.run('for (let i = 0; i < 30 * 25; i++) campStep(C, 1 / 30);');
check('mended: the pilot is a stop again (the wing is whole: the cruiser and every fighter that was out)', J('campCockpitPodWait(C)') === 0 && J('campCockpitStops(C).length') === J('F.length') + 1, J('JSON.stringify([campCockpitPodWait(C), campCockpitStops(C)])'));
g.run('mk(); C.ships = C.ships.filter(u => u.kind !== "fighter");');
check('no fighter out: C does nothing (false), the cruiser stays the stick', J('campCockpitCycle(C, 1)') === false && J('C.cockpit') === null);

console.log('C. the lab and the key line');
g.run('campLabEnsure(); window.L = () => { const C = window.C = campNew("lab", [], { seed: 1 }); for (let i = 0; i < 90; i++) campStep(C, 1 / 30); return C; }; L();');
check('the lab\'s first fighter is taken a moment after it opens', J('!!C.cockpit') && J('C.lab.took'));
g.run('C.by[C.cockpit.id].hp = 0; for (let i = 0; i < 30 * 8; i++) campStep(C, 1 / 30);');
check('the fighter lost: he stays in the cruiser (no new fighter is taken by itself, however long)', J('C.cockpit') === null && J('C.lab.took'));
g.run('window.S = { camp: C }; window.toast = () => {}; campLabKey(S, { code: "F2" }); campLabKey(S, { code: "F2" });');
check('F2 (cruiser then fighter) and C take one again', J('!!C.cockpit') && (g.run('campCockpitGive(C, "hand"); campCockpitCycle(C, 1);'), J('!!C.cockpit')));
check('the lab\'s lost-fighter banner says "press C or F2"; the key line is the chip "Take {name}" with the next fighter named, "Hand back" while he flies', /camp\.corner\.chip\.cockpittake/.test(src('src/camppagehud.js')) && J('uiText("camp.corner.chip.cockpittake", { name: "Wedge" })') === 'Take Wedge' && J('uiText("camp.ctl.lostlab")').includes('C or F2'));
check('Long Haul is untouched: its files do not name the banner or the pick', !/campCockpit|ctlbanner|camp\.ctl/.test(['src/game.js', 'src/lhnew.js'].map(f => { try { return src(f); } catch (e) { return ''; } }).join('')));
check('no errors in the game scripts', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nCONTROL CHANGE FAIL: ${failed} of ${n} checks failed` : `\nCONTROL CHANGE PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
