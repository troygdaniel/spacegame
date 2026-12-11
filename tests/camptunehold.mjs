// smoke: the N panel: a held arrow key keeps going by itself (Up and Down move through the rows, Left and Right keep changing the number), speeds up, stops on release and on close (plain Node)
// Card space-game-fluid-flight (Troy, 11 Dec 2026: "make HOLDING an arrow key work" in the settings page): src/camptunedraw.js campTuneRepeat*.
// Run: node tests/camptunehold.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 200) + ')' : ''}`); } };
const store = new Map(), g = nodeGame({ store });
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the rate');
check('no repeat before the delay (350 ms), then 9 a second, rising to 30 a second at about 2.1 s', J('[campTuneRepeatRate(0), campTuneRepeatRate(349), campTuneRepeatRate(350), Math.round(campTuneRepeatRate(1250)), campTuneRepeatRate(2150), campTuneRepeatRate(9000)]').join() === '0,0,9,20,30,30', J('[campTuneRepeatRate(0), campTuneRepeatRate(349), campTuneRepeatRate(350), Math.round(campTuneRepeatRate(1250)), campTuneRepeatRate(2150), campTuneRepeatRate(9000)]').join());
check('a half second held is under one press due (350 ms delay); two seconds is about 31 presses (a slow frame loses none)', J('[campTuneRepeatDue(0, 500, 0) < 2, Math.round(campTuneRepeatDue(0, 2000, 0)), Math.round(campTuneRepeatDue(0, 1000, 0) + campTuneRepeatDue(1000, 2000, 0))]').join() === 'true,31,31', J('[campTuneRepeatDue(0, 500, 0), campTuneRepeatDue(0, 2000, 0)]').join());

console.log('B. the panel');
const press = (code, extra) => g.run(`Campaign.prototype.onKey.call(window.__sc, ${JSON.stringify(Object.assign({ code, repeat: false }, extra || {}))})`);
const sc = e => J(`window.__sc.${e}`);
g.run(`(() => { const C = campNew(1, [], { seed: 1 }); window.__sc = { mode: 'play', leaving: false, mp: null, camp: C, add: Phaser, pn: campPanelNew(), time: { now: 0 }, openTune: Campaign.prototype.openTune, closeTune: Campaign.prototype.closeTune }; return 1; })()`);
press('KeyN');
check('the panel is open', sc('mode') === 'pause');
const row0 = sc('tp.model.cur');
press('ArrowDown');
const afterOne = sc('tp.model.cur');
check('one press of Down moves one row', afterOne !== row0);
const tick = ms => J(`campTuneRepeatTick(window.__sc, ${ms})`);
const early = tick(200);
check('held 0.2 s: nothing repeats yet', early === 0 && sc('tp.model.cur') === afterOne);
let moved = 0; for (let t = 400; t <= 2400; t += 33) moved += tick(t);
check('held on to 2.4 s: it keeps moving through the rows by itself (about forty presses)', moved >= 35 && moved <= 46, moved);
const rows = J('campTuneItems(window.__sc.tp.model).length');
check('the cursor is still on a real item (it goes round at the ends)', sc('tp.model.cur') >= 0 && sc('tp.model.cur') < rows, sc('tp.model.cur'));
check('the browser\'s own repeats of the held key are ignored while the panel\'s repeat runs (no doubling)', (() => { const c = sc('tp.model.cur'); press('ArrowDown', { repeat: true }); press('ArrowDown', { repeat: true }); return sc('tp.model.cur') === c; })());
J('(window.__sc.tp.rep && (campTuneRepeatStop(window.__sc), 1)) || 1');
check('after the key goes up (stop) nothing more repeats', (() => { const c = sc('tp.model.cur'); const n = tick(5000); return n === 0 && sc('tp.model.cur') === c && sc('tp.rep') === null; })());

// a number: go to a number row, hold Right
g.run("campTuneResetAll();");
const idx = J("campTuneItems(window.__sc.tp.model).findIndex(i => i.kind === 'row' && i.row.id === 'cruiserspeed')");
g.run(`window.__sc.tp.model.cur = ${idx}; campTunePaint(window.__sc);`);
const v0 = J("campTuneValue('cruiserspeed')");
press('ArrowRight');
const v1 = J("campTuneValue('cruiserspeed')");
let n2 = 0; for (let t = 400; t <= 1400; t += 33) n2 += tick(t);
const v2 = J("campTuneValue('cruiserspeed')");
check('Right: one press is one step; held a second it keeps adding steps by itself', v1 > v0 && n2 >= 8 && v2 > v1 + 5 * (v1 - v0), JSON.stringify([v0, v1, v2, n2]));
check('the value is held to the row\'s maximum (600) however long it is held', (() => { for (let t = 1500; t <= 30000; t += 33) tick(t); return J("campTuneValue('cruiserspeed')") <= 600; })());
press('Escape');
check('closing the panel stops the repeat', sc('tp') === null);
g.run("campTuneResetAll();");

console.log(failed ? `FAILED ${failed}` : 'PASS panel hold');
process.exit(failed ? 1 : 0);
