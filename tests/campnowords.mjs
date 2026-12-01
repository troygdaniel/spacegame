// smoke: every refusal the Campaign can give has words: no raw key like camp.no.there reaches the screen (plain Node)
// Bug day, card space-game-bugday-lose-retry-stuck (1 Dec 2026, 7-GEN). campNo(code) answers a refused order with the words camp.no.<code>. campCockpitCome (the Q list's "Come here", flying a fighter that is already
// beside the cruiser) answered campNo('there'), and no such words existed: the toast said "camp.no.there" on the screen (seen in Chrome). The test reads every campNo('code') in the sources, so a new refusal
// without words fails here by name, and asks the one that was missing.
// Run: node tests/campnowords.mjs   (exit code 1 on a failed check)
import { readFileSync, readdirSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame(); const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const codes = new Set();
for (const f of readdirSync(ROOT + '/src').filter(f => f.endsWith('.js'))) for (const m of readFileSync(ROOT + '/src/' + f, 'utf8').matchAll(/\bcampNo\((?:C, )?'([a-z0-9]+)'/g)) codes.add(m[1]);
const missing = [...codes].filter(c => J(`uiText('camp.no.' + ${JSON.stringify(c)}) === 'camp.no.' + ${JSON.stringify(c)}`));
check('the sources give at least thirty refusals by code (the scan finds them)', codes.size >= 30, codes.size);
check('every campNo code in the sources has words (camp.no.<code>): none would show as a raw key', missing.length === 0, missing.join(', '));
const r = J(`(() => { const C = campNew(1, [], { seed: 7, mission: 0 }); C.t = 5000; campLaunch(C); for (let i = 0; i < 400; i++) campStep(C, 1 / 30); campCockpitTake(C); const f = campCockpitFlown(C); f.x = C.carrier.x + 40; f.y = C.carrier.y; return campCockpitCome(C, 'key'); })()`);
check('"Come here" with the fighter already beside the cruiser is refused with words, not a key', r.ok === false && r.code === 'there' && r.say && !/^camp\./.test(r.say) && /beside/i.test(r.say), JSON.stringify(r));
check('no console errors', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nCAMP NO WORDS FAIL: ${failed} of ${n}` : `\nCAMP NO WORDS PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
