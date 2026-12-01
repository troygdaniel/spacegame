// smoke: closing the H page or the tuning panel never puts a won or lost card back to play mode (plain Node)
// Bug day, card space-game-bugday-lose-retry-stuck (1 Dec 2026, 7-GEN). The lose card comes 1.2 s after the battle ends (the won card 1.8 s). H (the keys page) or N (the tuning panel) pressed in that gap
// paused the scene (mode 'pause', keysPaused / tunePaused) and the card came up under it with mode 'lost'; closing the page then set the mode back to 'play', so the lose card was on screen and its keys
// (Enter AGAIN, Esc READY ROOM, T TITLE) did nothing: Enter was "do it" in a battle that was over. Seen in Chrome. The page and the panel now give the mode back only if it is still the pause they made.
//   A. closeKeys and closeTune: a card's mode stays; the pause they made goes back to play
//   B. the scene source says it (the same guard in both)
// Run: node tests/camplostkeys.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame(); const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
g.run(`campKeysClose = () => {}; campTuneClose = () => {}; window.__after = (fn, mode, flag) => { const s = { mode, keysPaused: flag === 'keys', tunePaused: flag === 'tune' }; Campaign.prototype[fn].call(s); return s.mode; };`);
for (const mode of ['lost', 'won', 'debrief', 'refit', 'pick']) {
  check(`the keys page closed while the scene is in ${mode} mode leaves ${mode}`, J(`__after('closeKeys', '${mode}', 'keys')`) === mode);
  check(`the tuning panel closed while the scene is in ${mode} mode leaves ${mode}`, J(`__after('closeTune', '${mode}', 'tune')`) === mode);
}
check('the pause the page made (mode pause, keysPaused) goes back to play', J(`__after('closeKeys', 'pause', 'keys')`) === 'play');
check('the pause the panel made (mode pause, tunePaused) goes back to play', J(`__after('closeTune', 'pause', 'tune')`) === 'play');
check('a page opened from the pause card (keysPaused off) leaves the pause card as it was', J(`__after('closeKeys', 'pause', '')`) === 'pause');
const src = readFileSync(ROOT + '/src/campaignscene.js', 'utf8');
check('the scene gives the mode back only while it is still the pause (one guard in each close)', /closeKeys\(\) \{[^}]*this\.mode === 'pause'/.test(src) && /closeTune\(\) \{[^}]*this\.mode === 'pause'/.test(src));
check('no console errors', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nCAMP LOST KEYS FAIL: ${failed} of ${n}` : `\nCAMP LOST KEYS PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
