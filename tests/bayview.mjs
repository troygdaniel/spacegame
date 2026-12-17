// smoke: launch and docking through the rendered bay: the path, the plans and the switch (plain Node; the scene itself is looked at in a browser)
// Card space-game-bay-launch-dock (Troy, 8 Dec 2026). src/bayview.js is the timeline and the scene, src/artpics.js the pictures' table.
//   A. the path: the fighter goes from the back wall out past the stern, only ever nearer the viewer and bigger
//   B. the plans: three lanes, one after another, each inside the plan; the short form is shorter; the docking is the launch played back
//   C. the switch: off with no pictures (a Node page), and the docking asks nothing of a scene when it is off
// Run: node tests/bayview.mjs   (exit code 1 on a failed check)
import { readFileSync, existsSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ walkin: 'table' }); const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the path');
const P = J(`[0, 0.25, 0.5, 0.75, 1].map(q => bayViewPath(q))`);
check('it starts at the back wall and ends past the stern', P[0].y < P[4].y && P[0].y === 78.2 && P[4].y === 95);
check('it only ever comes nearer: down the picture and wider', P.every((p, i) => i === 0 || (p.v > P[i - 1].v && p.w > P[i - 1].w)));
check('a place outside 0..1 is held at the ends', J(`bayViewPath(-1).y`) === 78.2 && J(`bayViewPath(2).y`) === 95);
check('the pictures are where the table says (and small enough to be a picture, not a film)', ['bay-rear', 'bay-fighter-out', 'bay-fighter-in'].every(f => existsSync(ROOT + '/art/' + f + '.png') && readFileSync(ROOT + '/art/' + f + '.png').length < 2.5e6));

console.log('B. the plans');
const plans = J(`['launch', 'short', 'dock'].map(f => bayViewPlan(f))`);
check('three fighters, one after another, each inside the plan', plans.every(p => p.lanes.length === 3 && p.lanes.every((l, i) => l.at + l.dur <= p.total - p.fade[1] + 1 && (i === 0 || l.at > p.lanes[i - 1].at))));
check('the short form (after a loss) is shorter', plans[1].total < plans[0].total / 1.5);
check('the launch gathers speed and goes: 0 before its start, 1 after its end, only ever more in between', J(`(() => { const p = bayViewPlan('launch'), L = p.lanes[0]; let ok = bayViewQ(p, 0, 0) === 0 && bayViewQ(p, 0, L.at + L.dur + 1) === 1, last = -1; for (let t = L.at; t <= L.at + L.dur; t += 100) { const q = bayViewQ(p, 0, t); ok = ok && q >= last; last = q; } return ok; })()`));
check('the docking is the launch played back: 1 before, 0 after', J(`(() => { const p = bayViewPlan('dock'), L = p.lanes[1]; return bayViewQ(p, 1, 0, true) === 1 && bayViewQ(p, 1, L.at + L.dur + 1, true) === 0; })()`));

console.log('C. the switch');
check('with no pictures the bay is off (a Node page has none)', J(`bayViewOn()`) === false);
check('the docking asks nothing of a scene while it is off', J(`bayViewStart({ scene: { start() { throw new Error('should not start'); } } }, 'dock', {})`) === false);
check('the side view is OFF unless the address asks for it, pictures or not (Troy, 16 Dec 2026): the launch is the top-down one', J(`(() => { const was = globalThis.location; const at = q => { globalThis.location = { search: q }; return bayViewAsked(); }; const v = [at(''), at('?preview=1&intro=1'), at('?bayview=1')]; globalThis.location = was; return v; })()`).join() === 'false,false,true' && /bayViewOn = \(\) => bayViewAsked\(\) &&/.test(readFileSync(ROOT + '/src/bayview.js', 'utf8')));
check('?bayview=0 is the way back to the old launch', /bayview=\(0\|off\|false\|no\)/.test(readFileSync(ROOT + '/src/bayview.js', 'utf8')));
check('the launch and the way home ask the bay first (and keep the old way when it is off)', /bayViewOn\(\)\) \{ h\.handOff\('BayView'/.test(readFileSync(ROOT + '/src/walklaunch.js', 'utf8')) && /bayViewStart\(scene, 'dock', c\)\) return;/.test(readFileSync(ROOT + '/src/walkin.js', 'utf8')));

console.log(failed ? `\nBAYVIEW FAIL (${failed})` : `\nBAYVIEW PASS (${n} checks)`); process.exit(failed ? 1 : 0);
