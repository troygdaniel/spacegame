// smoke: the band of a radio scene's words is a panel to the place pills and the radio note (night card space-game-night-polish-12dec; plain Node, no Chrome)
//   "Luna" stood on the speaker's role and "Flying Hale" on his words at a mission's start: the pills and the note now keep clear of the band while a line is up.
// Run: node tests/polishtalkclear.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name + (detail ? '  ' + detail : '')); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e})`));

console.log('1. the band\'s rectangle');
const band = `{ x: 640, y: 134, alpha: 0.6, displayWidth: 920, displayHeight: 112 }`;
check('a line up over the flight: the band as a panel, moved by where the safe area starts', (() => { const r = J(`campPageHudTalkRect({ m1s: { low: false, band: ${band} } }, 88, 10)`); return !!r && r.x === 728 && r.y === 144 && r.w === 920 && r.h === 112; })());
check('no scene, a cinematic (the words sit low), or a band that is not showing: none', J(`[campPageHudTalkRect({}, 0, 0), campPageHudTalkRect(null, 0, 0), campPageHudTalkRect({ m1s: { low: true, band: ${band} } }, 0, 0), campPageHudTalkRect({ m1s: { low: false, band: { x: 640, y: 134, alpha: 0, displayWidth: 920, displayHeight: 112 } } }, 0, 0)]`).every(r => r === null));

console.log('2. a place\'s pill keeps clear of it');
const TR = J(`campPageHudTalkRect({ m1s: { low: false, band: ${band} } }, 0, 0)`);
const put = J(`campPageHudPlacesClear([{ name: 'Luna', x: 520, y: 100 }], [${JSON.stringify(TR)}])`)[0], z = J(`campPageHudPillSize('Luna')`);
const clear = !put || put.x + z.w / 2 <= TR.x - TR.w / 2 || put.x - z.w / 2 >= TR.x + TR.w / 2 || put.y + z.h / 2 <= TR.y - TR.h / 2 || put.y - z.h / 2 >= TR.y + TR.h / 2;
check('a pill that would stand on the band is slid off it, or dropped', clear, JSON.stringify(put));
check('with no band it stands where its place is', (() => { const p = J(`campPageHudPlacesClear([{ name: 'Luna', x: 520, y: 100 }], [])`)[0]; return !!p && p.x === 520 && p.y === 100; })());

console.log('3. the page reads it where the pills and the radio note are placed');
const src = readFileSync(ROOT + '/src/camppagehud.js', 'utf8');
check('the pills\' panels have the band among them', /const PR = campPageHudPanelRects\(R, r, k\), TR = campPageHudTalkRect\(s, [^;]*; if \(TR\) PR\.push\(TR\);/.test(src));
check('the radio note starts under the band', /const TR = campPageHudTalkRect\(s, 0, [^;]*under = TR \? [^;]*; set\(RD\.el, 'top', Math\.max\([^;]*, under\) \+ 'px'\)/.test(src));

console.log(failed ? `\nPOLISH TALK CLEAR FAIL (${failed})` : '\nPOLISH TALK CLEAR PASS');
process.exit(failed ? 1 : 0);
