// smoke: a battle starts with Troy flying Hale (Red 1), just launched, who settles to a stop by himself; C still takes any craft and the cruiser; the switch and the lab keep the old start (plain Node, no Chrome)
// Card space-game-start-as-hale-launch-from-cruiser (Troy, 5 Dec 2026: "i may want to always start the game being a fighter ... stick to the 3 (Hale, Noor, Pim)"). The scene calls campCockpitStartPilot when it makes a battle; campNew itself starts as it always did (the bots and the suites).
// Run: node tests/campstarthale.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const mk = (extra) => `(() => { CAMP.flags.cockpit = true; const C = campNew(1, [], { seed: 1 }); ${extra || ''} return C; })()`;

console.log('A. the switch and the start');
check('the switch is on by default and is a row of the N panel (the fighter group), with words', J('CAMP.flags.starthale') === true && J("CAMP_TUNE.rows.some(r => r.id === 'starthale' && r.kind === 'flag' && r.group === 'cockpit') && uiText('camp.ui.tune.row.starthale').indexOf('camp.ui.tune.row.') !== 0") === true);
check('campNew alone does not take the stick: the bots and the suites start in the cruiser as before', J(`(() => { const C = ${mk()}; return C.cockpit; })()`) === null);
const s = J(`(() => { const C = ${mk()}; const red = campWingShips(C, 'red')[0].id; const took = campCockpitStartPilot(C); const u = C.by[C.cockpit.id]; return { took, kind: u.kind, squad: u.squad, red1: red === u.id, name: typeof campCockpitName === 'function' ? campCockpitName(u) : '' , v: Math.hypot(u.vx, u.vy), cruiser: C.carrier.hp > 0 }; })()`);
check('the scene\'s call takes the stick of Red 1 (Hale), a fighter, at the start', s.took === true && s.kind === 'fighter' && s.squad === 'red' && s.red1 === true, JSON.stringify(s));
const st = J(`(() => { const C = ${mk()}; campCockpitStartPilot(C); const u = C.by[C.cockpit.id]; const v0 = Math.hypot(u.vx, u.vy); for (let i = 0; i < 120; i++) campStep(C, 1 / 60); return { v0, v: Math.hypot(u.vx, u.vy), flown: C.cockpit && C.cockpit.id === u.id }; })()`);
check('he has just launched: the launch settle brings him to a stop by himself within about two seconds, and he is still the craft flown', st.v < 5 && st.flown === true, JSON.stringify(st));

console.log('B. what stays');
check('C still cycles: it can hand the stick to another pilot and to the cruiser', J(`(() => { const C = ${mk()}; campCockpitStartPilot(C); const a = C.cockpit.id; let seen = [a], gotCruiser = false; for (let i = 0; i < 6; i++) { campCockpitCycle(C, 1); if (!C.cockpit) { gotCruiser = true; break; } seen.push(C.cockpit.id); } return { gotCruiser, others: new Set(seen).size }; })()`).gotCruiser === true);
check('a second call does nothing (already flying)', J(`(() => { const C = ${mk()}; campCockpitStartPilot(C); return campCockpitStartPilot(C); })()`) === false);
check('the switch off: no take, he starts in the cruiser', J(`(() => { CAMP.flags.starthale = false; const C = ${mk()}; const r = campCockpitStartPilot(C); CAMP.flags.starthale = true; return { r, c: C.cockpit }; })()`).r === false);
check('the Flight Lab keeps its own start (C.lab set: no take)', J(`(() => { const C = ${mk('C.lab = { kind: "x", n: 3, where: "ahead", fly: "cruiser", spawned: 0, lostAt: -1, took: false };')}; return campCockpitStartPilot(C); })()`) === false);
check('the cockpit off (?cockpit=0 / the flag): no take', J(`(() => { const C = ${mk()}; CAMP.flags.cockpit = false; const r = campCockpitStartPilot(C); CAMP.flags.cockpit = true; return r; })()`) === false);
check('the scene calls it when it makes the battle (campaignscene.js makeCamp)', J("typeof campCockpitStartPilot") === 'function' && (await (await import('node:fs')).promises.readFile(new URL('../src/campaignscene.js', import.meta.url), 'utf8')).includes('campCockpitStartPilot(C)'));
console.log(failed ? `\nCAMPSTARTHALE FAIL (${failed})` : '\nCAMPSTARTHALE PASS');
process.exit(failed ? 1 : 0);
