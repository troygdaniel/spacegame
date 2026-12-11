// smoke: the hangar before the launch: its switch (on in the table, off in the node harness), its clock in order, where it joins the top-down launch, the hooks in the launch's player (plain Node)
// Card space-game-undocking-polish (Troy, 11 Dec 2026). The pictures are src/hangarart.js (a canvas; not drawn here), the player src/hangarplay.js. PLAY LANE ONLY.
// Run: node tests/bayside.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({}); const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const src = f => readFileSync(ROOT + '/' + f, 'utf8');
check('the switch is on in the table and off in the node harness (a node test sees the launch as it was)', /\n    hangar: true,/.test(src('src/campaign.js')) && J('CAMP.flags.hangar') === false && J('hangarOn()') === false);
const T = J('BAYSIDE.T');
check('the clock is in order: the line, the warning lights, the ceiling, the lift, the engines, the light, the join, the end', T.line < T.warn[0] && T.warn[0] < T.doors[0] && T.doors[0] < T.doors[1] && T.lift[0] < T.lift[1] && T.lift[1] <= T.go && T.go < T.bloom[0] && T.bloom[0] < T.join && T.join <= T.bloom[1] && T.bloom[1] < T.end, JSON.stringify(T));
check('the ceiling is open before the lift is half way up, and the wing\'s lifts begin after Hale goes (a staggered launch)', T.doors[1] < (T.lift[0] + T.lift[1]) / 2 + 0.2 && T.wing > T.go);
check('three fighters stand in the bay; Hale\'s is the middle one, the nearest and the biggest', J('BAYSIDE.ships.length') === 3 && J('BAYSIDE.ships[0].s > BAYSIDE.ships[1].s && BAYSIDE.ships[0].back === 0 && BAYSIDE.ships[0].x === 640'));
const F = J('REARBAY.front'), tGo = F.lift.start + F.lift.dur;
check('the top-down launch goes on from after the last fighter has left its lift (all three are flying), before its end, and is held before its own first cue', J('HANGARPLAY.join') > F.lift.start + 2 * F.lift.gap + F.lift.dur && J('HANGARPLAY.join') < F.total - 1 && J('HANGARPLAY.hold') >= 0.25 && J('HANGARPLAY.hold') < 0.6, tGo);
check('each fighter has its own lift and goes after it is up, one after the other: Hale first', T.lifts.length === 3 && T.goes.every((g, i) => g >= T.lifts[i][1] && (i === 0 || g > T.goes[i - 1] + 0.8)) && T.goes[2] < T.bloom[0]);
check('a held launch is the launch\'s own first moment: nobody has moved, no lift has begun', J(`rbLaunch(HANGARPLAY.hold, 'long', { zEnd: 0.8 }).units.every(u => u.sit && u.alt === 0)`));
const d = src('src/rearbaydraw.js');
check('the launch\'s player calls the hangar for the long form only, waits under it, places it after the camera, and a skip or the end takes it away', /form === 'long' && typeof hangarStart === 'function'/.test(d) && /hangarFrame\(scene, B, ms\)\) ms = 0/.test(d) && /hangarPost\(scene, B\)/.test(d) && (d.match(/hangarEnd\(scene, B\)/g) || []).length >= 2);
check('with the switch off the player is not started (rbayStart goes on as it did)', J(`hangarStart({ textures: {} }, { said: {} })`) === false);
const html = src('index.html');
check('the two files have their script tags after the launch\'s player and the opening\'s painter', /src\/openart\.js[^]*src\/rearbaydraw\.js"><\/script>\s*<script src="src\/hangarart\.js"><\/script>\s*<script src="src\/hangarplay\.js"><\/script>/.test(html));
console.log(failed ? `BAYSIDE FAIL (${failed} of ${n})` : `BAYSIDE PASS (${n} checks)`); process.exit(failed ? 1 : 0);
