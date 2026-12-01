// smoke: a Retry (a restarted Campaign scene) does not keep the last mission's world labels (plain Node)
// Bug day, card space-game-bugday-lose-retry-stuck (1 Dec 2026, 7-GEN). The Campaign scene instance is reused when a mission restarts (Retry, Restart, the next mission), so a list the scene keeps on itself
// is still there in the next run unless init() empties it. The world labels (label() in src/common.js pushes each into scene._wl) and the place names (scene.placeLabels) were never emptied: six
// destroyed Text objects a mission stayed on the scene for ever (found with a heap snapshot after three Retries: _wl 24 where 6 were live), and the zoom loop walked them every frame.
//   A. init() of a restarted scene empties both lists
//   B. a first run (no lists yet) is fine
// Run: node tests/campretrylists.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame(); const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
// (the test's Scene stand-in answers any unset field with a function, so only an array counts)
g.run(`window.__init = (wl, pl) => { const s = Object.create(Campaign.prototype); if (wl) s._wl = wl; if (pl) s.placeLabels = pl; s.init({ level: 1, via: 'retry' }); return { wl: Array.isArray(s._wl) ? s._wl.length : 0, pl: Array.isArray(s.placeLabels) ? s.placeLabels.length : 0 }; };`);
let r = J(`__init([{ active: false }, { active: false }, { active: true }], [{ active: false }, { active: false }])`);
check('a restarted scene starts with no world labels and no place labels (the last mission\'s are gone)', r.wl === 0 && r.pl === 0, JSON.stringify(r));
r = J(`__init(null, null)`);
check('a first run (no lists yet) is fine: nothing is kept and nothing throws', r.wl === 0 && r.pl === 0, JSON.stringify(r));
check('no console errors', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nCAMP RETRY LISTS FAIL: ${failed} of ${n}` : `\nCAMP RETRY LISTS PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
