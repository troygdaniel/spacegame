// smoke: the "Right click ..." chip by the mouse goes away (Troy, 19 Dec 2026; src/camprhint.js campRHintFresh, switch CAMP.flags.rhintclear): up a few seconds after it has something new to say, gone at once after an order, back for a new pick or a new thing under the pointer; the switch off is the chip as it was
// Run: node tests/rhintclear.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const g = nodeGame({ m1story: 'table', store: new Map() }), J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
const A = `{ who: 'Pim', verb: 'attack', name: 'Raider 1' }`, B = `{ who: 'Pim', verb: 'guard', name: 'Miner' }`, P = `{ who: 'Noor', verb: 'attack', name: 'Raider 1' }`;
check('1 the switch is on, and the chip lasts a few seconds', J('[CAMP.flags.rhintclear, campRHintClearOn(), CAMPRHINTCLEAR.ms]').join() === 'true,true,4000');
check('2 it shows when it first says something, and until the time is up', J(`(() => { const V = {}; return [campRHintFresh(V, ${A}, 1000, 0), campRHintFresh(V, ${A}, 4900, 0), campRHintFresh(V, ${A}, 5001, 0), campRHintFresh(V, ${A}, 9000, 0)]; })()`).join() === 'true,true,false,false');
check('3 an order given (the count moves) takes it away at once, and it stays away over the same thing', J(`(() => { const V = {}; return [campRHintFresh(V, ${A}, 1000, 3), campRHintFresh(V, ${A}, 1100, 4), campRHintFresh(V, ${A}, 1200, 4)]; })()`).join() === 'true,false,false');
check('4 another thing under the pointer, or another pilot picked, brings it back for its own few seconds', J(`(() => { const V = {}; campRHintFresh(V, ${A}, 1000, 3); campRHintFresh(V, ${A}, 1100, 4); return [campRHintFresh(V, ${B}, 1200, 4), campRHintFresh(V, ${B}, 5300, 4), campRHintFresh(V, ${P}, 5400, 4)]; })()`).join() === 'true,false,true');
check('5 no hint: nothing shows, and the same hint after it is new again', J(`(() => { const V = {}; campRHintFresh(V, ${A}, 1000, 0); campRHintFresh(V, ${A}, 6000, 0); return [campRHintFresh(V, null, 6100, 0), campRHintFresh(V, ${A}, 6200, 0)]; })()`).join() === 'false,true');
check('6 the switch off: it stays up as it did', J(`(() => { CAMP.flags.rhintclear = false; const V = {}; const r = [campRHintFresh(V, ${A}, 1000, 0), campRHintFresh(V, ${A}, 99000, 5)]; CAMP.flags.rhintclear = true; return r; })()`).join() === 'true,true');
check('7 the painter asks it (src/camprhintdraw.js)', J(`String(CAMPJUICE.parts.find(p => p.id === 'rhint').frame).includes('campRHintFresh')`) === true);
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
