// smoke: the Long Haul's bottom key line is short enough to stop before the "Tab map / H help" tags in the bottom right corner (plain Node, no Chrome)
// Bug day 1 Dec 2026 (card space-game-bugday-longhaul-ui): the 138-letter line at 14 px monospace was 1168 px wide, from x 24 to 1192, and its last words ("Z fly by click") ran under the tags that start at x 1095.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (extra ? '  ' + extra : '')); if (!ok) bad++; };
const src = readFileSync(resolve(ROOT, 'src/space.js'), 'utf8');
const m = /this\.keyLine = this\.add\.text\(24, H - 44, '([^']+)', \{\s*fontFamily: 'monospace', fontSize: '(\d+)px'/.exec(src);
check('the key line is in src/space.js', !!m);
const text = m ? m[1] : '', size = m ? +m[2] : 14, width = text.length * size * 0.6;   // monospace: a letter is 0.6 of its size
check('the line, from x 24, ends before the corner tags at x 1095 (with 20 px to spare)', 24 + width <= 1075, text.length + ' letters at ' + size + ' px end at ' + Math.round(24 + width));
check('it is still readable: 12 px or more', size >= 12, size + ' px');
console.log(bad ? `FAIL: ${bad}` : 'lhkeyline: all ok');
process.exit(bad ? 1 : 0);
