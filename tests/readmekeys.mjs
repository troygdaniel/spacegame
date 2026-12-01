// smoke: the README's zoom and look-at rows name the key the game really uses (the zoom reset is Q, not S) (plain Node, no Chrome)
// Bug day 1 Dec 2026 (card space-game-bugday-longhaul-ui): the README said S resets the zoom and lets F's camera go, after the key moved to Q (card space-game-keys5-qwe).
// The in-game H page was right; the README was the one that lied.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFileSync(resolve(ROOT, f), 'utf8');
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (extra ? '  ' + extra : '')); if (!ok) bad++; };
const keys = read('src/data_controls.js'), readme = read('README.md');
const reset = (/zoomreset: \{ k: '(\w)'/.exec(keys) || [])[1];
check('the key table names a zoom reset key', !!reset, String(reset));
const zoomRow = readme.split('\n').find(l => /^\| `-` `=` /.test(l)) || '';
check('the README zoom row names that key (' + reset + ')', zoomRow.indexOf('`' + reset + '`') > 0, zoomRow.slice(0, 40));
check('the README zoom row does not name S for the reset', !/^\| `-` `=` `S`/.test(zoomRow));
const lookRow = readme.split('\n').find(l => /^\| `F` \| \*\*look at the selected ship/.test(l)) || '';
check('the README look-at row lets go with that key, not S', lookRow.indexOf('`' + reset + '` (or a drag)') > 0 && !/`S` \(or a drag\)/.test(lookRow));
const addr = readme.split('\n').find(l => /^On the title screen, \*\*K\*\*/.test(l)) || '';
check('the README\'s address options say ?look3d=0 and ?chatter=0 turn the two default-on switches off', addr.includes('`?look3d=0`') && addr.includes('`?chatter=0`'), addr.slice(0, 40));
check('the README no longer says the 3D look needs ?look3d=1', !/`\?look3d=1` draws/.test(addr));
const escRow = readme.split('\n').find(l => /^\| `Esc`, `H`/.test(l)) || '';
check('the README\'s Esc and H row does not give M a mute in the Campaign (M does nothing in a battle)', /^\| `Esc`, `H` \|/.test(escRow) && !/`M`,/.test(escRow.slice(0, 20)), escRow.slice(0, 30));
check('the README does not say Enter starts Long Haul (on the default title the Campaign is lit first and Enter starts the lit game)', !/\*\*Enter\*\* starts Long Haul/.test(addr) && /\*\*Enter\*\* starts the lit game/.test(addr));
const kt = readFileSync(resolve(ROOT, 'src/data_controls.js'), 'utf8');
check('the key table\'s Title row for Enter does not say Start Long Haul', !/k: \['Enter'\], t: 'Start Long Haul/.test(kt));
console.log(bad ? `FAIL: ${bad}` : 'readmekeys: all ok');
process.exit(bad ? 1 : 0);
