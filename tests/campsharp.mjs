// smoke: campsharp pins the wider start view (lab and lane only; the shipped game keeps its start zoom)
import { nodeGame } from './nodegame.mjs';
const g = nodeGame(), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
let bad = 0; const check = (n, c, d = '') => { if (c) console.log('  ok   ' + n); else { bad++; console.log('  FAIL ' + n + ' ' + d); } };
check('the defaults: on 1, 2 steps', J('[CAMP.sharp.on, CAMP.sharp.wide]').join() === '1,2');
check('the shipped game (no lab address): 0 extra steps, the start zoom is as before', J('campSharpWide()') === 0);
const base = J('campZoomDefault()');
check('forced on (on 2): two presses further out, 1.2 each', (() => { g.run('CAMP.sharp.on = 2'); const z = J('campZoomDefault()'); g.run('CAMP.sharp.on = 1'); return Math.abs(z - base / 1.44) < 1e-6; })(), String(base));
check('wide 0 is the old view even when on', (() => { g.run('CAMP.sharp.on = 2; CAMP.sharp.wide = 0'); const z = J('campZoomDefault()'); g.run('CAMP.sharp.on = 1; CAMP.sharp.wide = 2'); return z === base; })());
check('the rows exist', ['sharpon', 'sharpwide'].every(id => J(`CAMP_TUNE.rows.some(r => r.id === '${id}')`)));
console.log(bad ? `FAILED ${bad}` : 'CAMPSHARP PASS'); process.exit(bad ? 1 : 0);
