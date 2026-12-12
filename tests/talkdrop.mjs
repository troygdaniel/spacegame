// smoke: the speaker's box over the flight sits lower by M1SCENE_DROP when the goal panel has its hint line, as before without it, never in a cinematic; ?talkdrop=0 keeps it (src/m1scene.js m1sceneSubYNow; plain Node, no Chrome)
// Run: node tests/talkdrop.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const hintOn = 'campPageHudHint = () => ({ text: "Stay with the transport", tone: "warn" })', hintOff = 'campPageHudHint = () => null';
check('no hint: the box is where it was', J(`(() => { ${hintOff}; return m1sceneSubYNow({ camp: {} }, { low: false, sy: 134 }); })()`) === 134);
check('with the hint line: lower by the drop', J(`(() => { ${hintOn}; return m1sceneSubYNow({ camp: {} }, { low: false, sy: 134 }); })()`) === 134 + J('M1SCENE_DROP') && J('M1SCENE_DROP') > 0);
check('a cinematic (low) keeps its own place', J(`(() => { ${hintOn}; return m1sceneSubYNow({ camp: {} }, { low: true, sy: 500 }); })()`) === 500);
check('?talkdrop=0 keeps the box where it was, with the hint up', J(`(() => { ${hintOn}; location = { search: '?talkdrop=0' }; const y = m1sceneSubYNow({ camp: {} }, { low: false, sy: 134 }); location = { search: '' }; return y; })()`) === 134);
check('the box layout is asked with that place at each line', /S\.sy = \(typeof m1sceneSubYNow/.test(readFileSync(ROOT + '/src/avatarboxdraw.js', 'utf8')));
check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\n${failed} FAILED` : '\nall ok'); process.exit(failed ? 1 : 0);
