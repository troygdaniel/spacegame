// smoke: the title's one move: the walk's 'oneshot' scene (the cruiser pushes in to the centre screen, the list and the briefing are on it) replaces approach, ready room and briefing on the cruiser title (plain Node)
// Card space-game-title-briefing-one-shot (Troy, 8 Dec 2026). src/walkoneshot.js is the scene, src/titlecruiser.js the camera (titleCruiserScreenRect), src/briefscreendraw.js the screen.
//   A. the order: the cruiser title (and the screen's painter): oneshot then launch; the old order when the cruiser title is off; the win's way home and the retry are as they were
//   B. the scene: registered with one shape, the screen's picture fades in late in the push, the push is as long as it says
//   C. a host with nothing to draw on (a stand-in): the stub's way, over after a second
// Run: node tests/walkoneshot.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ walkin: 'table' }); const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
g.run(`CAMP.flags.meetcrew = false;`); // (the orders below are the walk's own; the crew's intro is one step more on the first start, tests/avatarbox.mjs)
const src = f => readFileSync(ROOT + '/' + f, 'utf8');

console.log('A. the order');
check('on the cruiser title the walk from the title is the one move, then the launch', J(`(campFlag('cruisertitle') ? walkNew('start', {}).steps : null)`).join() === 'oneshot,launch', J(`walkNew('start', {}).steps`));
check('the win\'s way home and the retry keep their order (no approach to skip, the screen is the title\'s way in only)', J(`walkNew('won', {}).steps`).join() === 'landing,readyroom,briefing,launch' && J(`walkNew('retry', {}).steps`).join() === 'launch');
g.run(`CAMP.flags.cruisertitle = false;`);
check('with the cruiser title off the old order is back: approach, ready room, briefing, launch', J(`walkNew('start', {}).steps`).join() === 'approach,readyroom,briefing,launch');
g.run(`CAMP.flags.cruisertitle = true;`);

console.log('B. the scene');
check('the scene is registered, with the one shape of a walk scene (enter, update, skip, done, leave)', J(`(() => { const s = WALKIN.scenes.oneshot; return !!s && ['enter', 'update', 'skip', 'done', 'leave'].every(k => typeof s[k] === 'function'); })()`));
check('the screen\'s picture is not there at the start, comes in late in the push and is whole at the end', J('walkOneShotAlpha(0)') === 0 && J('walkOneShotAlpha(WALKONE.show[0])') === 0 && J('walkOneShotAlpha(0.9)') > 0 && J('walkOneShotAlpha(0.9)') < 1 && J('walkOneShotAlpha(1)') === 1 && J('walkOneShotAlpha(0.5)') === 0);
check('the push in takes a few seconds (between 4 and 12) and the screen is up before the camera stops', J('WALKONE.dur') >= 4000 && J('WALKONE.dur') <= 12000 && J('WALKONE.show[1]') < 1);
check('the scene is on the page after the screen\'s painter and the cruiser, before the launch', (() => { const h = src('index.html'), at = f => h.indexOf('src/' + f); return at('walkoneshot.js') > at('briefscreendraw.js') && at('walkoneshot.js') > at('titlecruiser.js') && at('walkoneshot.js') > at('walkapproach.js') && at('walkoneshot.js') < at('walklaunch.js'); })());
check('the scene hands the picked mission to the walk (level, mission, replay), hides nothing it did not make, and puts the keys and the click back when it leaves', (() => { const t = src('src/walkoneshot.js'); return /w\.ctx\.level = pick\.level/.test(t) && /w\.ctx\.mission = pick\.mission/.test(t) && /bscrUnmount\(O\.bs\)/.test(t) && /s\.input\.off\('pointerdown'/.test(t) && /delete s\.onKey/.test(t); })());

console.log('C. a host with nothing to draw on');
check('a plain host (no Phaser behind it) gets the stub\'s way: no error, over after the stub\'s time', J(`(() => { const w = walkNew('start', {}), h = { scene: null, layer: null }; const sc = WALKIN.scenes.oneshot; w.i = 0; w.t = 0; sc.enter(w, h); const early = sc.done(w, h); w.t = WALKIN.stubMs; return !early && sc.done(w, h); })()`));
console.log(failed ? `\nWALK ONESHOT FAIL (${failed} of ${n})` : `\nWALK ONESHOT PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
