// smoke: Less praise (src/feat_lesspraise.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-lesspraise.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
import { m1deployPlay } from '../tools/m1deploy-bot.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ lesspraise: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the switch');
check('the switch is in the table with its default', J('CAMP.flags.lesspraise') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('lesspraise') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.lesspraise')") === 'Less praise' && J("campTuneDefault('lesspraise')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?lesspraise=0' }"); const a = J("campFeatureOn('lesspraise')"); g.run("location = { search: '?lesspraise=1' }"); const b = J("campFeatureOn('lesspraise')"); g.run("location = { search: '' }"); return a === false && b === true; })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.lesspraise') === false);

// ---- the rule (src/lesspraise.js): what is praise, and when one may be said ----
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sw = on => g.run(`location = { search: '?lesspraise=${on ? 1 : 0}' }`);
console.log('B. what is praise');
check('a friend\'s word for a kill, on every radio, is praise of the kind "kill"', same(J("['camp.fr.noor.good.hale.1', 'camp.fr.pim.good.hale.2', 'camp.fr.hale.good.pim.3', 'camp.bark.pim.troykill.1', 'camp.bark.noor.multi.1', 'camp.chat.splash.4', 'camp.lull.m1-kill-hale.1'].map(lessPraiseKind)"), ['kill', 'kill', 'kill', 'kill', 'kill', 'kill', 'kill']));
check('thanks for a save are "save", the words at the end of a fight "clear"', same(J("['camp.fr.pim.thanks.hale.3', 'camp.fr.hale.thanks.noor.1', 'camp.fr.hale.clear.4', 'camp.bark.hale.won.1', 'camp.bark.noor.won.1'].map(lessPraiseKind)"), ['save', 'save', 'clear', 'clear', 'clear']));
check('warnings, kill calls, "one left", orders, answers and the plain clear lines are no praise', same(J("['camp.fr.noor.warn.hale.1', 'camp.fr.hale.kill.1', 'camp.fr.noor.last.1', 'camp.fr.hale.order.pim.1', 'camp.fr.noor.ackattack.1', 'camp.fr.hale.clear.1', 'camp.chat.splash.1', 'camp.chat.copy.1', 'camp.bark.pim.won.1', 'camp.bark.noor.mykill.1', 'camp.lull.m1-clear.1', 'camp.say.l2wave2'].map(lessPraiseKind)"), ['', '', '', '', '', '', '', '', '', '', '', '']));
check('every pattern of the table names a line the game has (no rule for words that are gone)', J("LESSPRAISE.lines.every(r => Object.keys(UI_TEXT).some(k => r.re.test(k)))") === true);

console.log('C. the count: the cap, the gap, the kinds that earned it');
check('the numbers are the table\'s: one a mission, 40 s apart, for a save or the clear', same(J('[LESSPRAISE.max, LESSPRAISE.gap, LESSPRAISE.earned]'), [1, 40000, ['save', 'clear']]));
check('an ordinary kill is never praised, whatever the count', same(J("[lessPraiseAllows(lessPraiseNew(), 'kill', 0), lessPraiseAllows(lessPraiseNew(), 'plain', 5e5), lessPraiseAllows(lessPraiseNew(), 'hard', 5e5)]"), [false, false, false]));
check('a save or the clear may be praised while the count is under the cap; a line that is no praise always', same(J("(() => { const P = lessPraiseNew(); const a = [lessPraiseAllows(P, 'save', 1000), lessPraiseAllows(P, 'clear', 1000)]; P.n = LESSPRAISE.max; P.lastAt = 1000; return a.concat([lessPraiseAllows(P, 'save', 9e6), lessPraiseAllows(P, 'clear', 9e6), lessPraiseAllows(P, '', 1001)]); })()"), [true, true, false, false, true]));
check('with a cap of three the gap holds the second back until 40 s have gone by', same(J("(() => { const was = LESSPRAISE.max; LESSPRAISE.max = 3; const P = lessPraiseNew(); P.n = 1; P.lastAt = 10000; const a = [lessPraiseAllows(P, 'save', 10000 + LESSPRAISE.gap - 1), lessPraiseAllows(P, 'save', 10000 + LESSPRAISE.gap)]; LESSPRAISE.max = was; return a; })()"), [false, true]));
check('the count is kept by the battle, beside it: a new battle starts at none, and nothing is written in the battle', same(J("(() => { const A = { t: 5000 }, B = { t: 0 }; lessPraiseSaid(A, 'camp.fr.pim.thanks.hale.1'); lessPraiseSaid(A, 'camp.fr.hale.kill.1'); return [lessPraiseState(A).n, lessPraiseState(A).lastAt, lessPraiseState(B).n, Object.keys(A)]; })()"), [1, 5000, 0, ['t']]));

// ---- the radios: the same calls made with the switch on and off ----
// one call on a fresh fight radio at C.t: was it said, and what
const FR = `(o, t, C) => { const R = campFrNew(); C = C || { t: t || 60000, ships: [] }; R.now = C.t; const ok = campFrSay(R, C, Object.assign({ kind: o.call }, o)); return [ok, ok ? R.rows[0].key.split('.').slice(0, 4).join('.') : '']; }`;
console.log('D. the fight radio (src/campfightradio.js)');
sw(true);
check('on: "Good kill, Hale." is not said, by Noor or by Pim, to Hale or to one another', same(J(`[{ who: 'noor', call: 'good', to: 'hale' }, { who: 'pim', call: 'good', to: 'hale' }, { who: 'hale', call: 'good', to: 'pim' }].map(o => (${FR})(o)[0])`), [false, false, false]));
check('on: the calls that are no praise are said as ever (a warning, a kill call, one left, an order)', same(J(`[{ who: 'noor', call: 'warn', to: 'hale' }, { who: 'hale', call: 'kill' }, { who: 'pim', call: 'last' }, { who: 'hale', call: 'order', to: 'pim' }].map(o => (${FR})(o))`), [[true, 'camp.fr.noor.warn'], [true, 'camp.fr.hale.kill'], [true, 'camp.fr.pim.last'], [true, 'camp.fr.hale.order']]));
check('on: the pilot he saved thanks him once in a mission; the second save has no thanks, and a kill call is still made', same(J(`(() => { const C = { t: 60000, ships: [] }, f = ${FR}; const a = f({ who: 'pim', call: 'thanks', to: 'hale' }, 0, C); C.t = 200000; const b = f({ who: 'noor', call: 'thanks', to: 'hale' }, 0, C); const c = f({ who: 'hale', call: 'kill' }, 0, C); return [a, b[0], c[0], lessPraiseState(C).n]; })()`), [[true, 'camp.fr.pim.thanks'], false, true, 1]));
check('on: "Clear. Good work." is in the draw of the clear call only while no praise was said; the call itself is always made', same(J(`(() => { const R = campFrNew(), C = { t: 60000, ships: [] }; const pool = () => { const seen = {}; for (let n = 0; n < 60; n++) { R.n = n; const k = campFrLine(R, C, { who: 'hale', call: 'clear' }); seen[k] = 1; } return Object.keys(seen).sort(); }; const a = pool(); lessPraiseSaid(C, 'camp.fr.pim.thanks.hale.1'); return [a.length, pool()]; })()`), [4, ['camp.fr.hale.clear.1', 'camp.fr.hale.clear.2', 'camp.fr.hale.clear.3']]));
sw(false);
check('off: every one of them is said, as before, and nothing is counted', same(J(`(() => { const C = { t: 60000, ships: [] }, f = ${FR}; const a = [{ who: 'noor', call: 'good', to: 'hale' }, { who: 'pim', call: 'good', to: 'hale' }, { who: 'pim', call: 'thanks', to: 'hale' }, { who: 'noor', call: 'thanks', to: 'hale' }].map(o => f(o, 0, C)[0]); return [a, lessPraiseState(C).n]; })()`), [[true, true, true, true], 0]));

console.log('E. the wingmen\'s lines, the older radio and the calm (src/campbarks.js, src/campchatter.js, src/camplull.js)');
const BARK = `(m, C) => { const B = campBarkNew(), p = campBarkPick(B, C || { t: 60000 }, { moment: m, who: '' }); return p ? p.key : null; }`;
sw(true);
check('on: a kill by his hand and a double kill get no line from a wingman', same(J(`['troykill', 'multi', 'give'].map(m => (${BARK})(m))`), [null, null, null]));
check('on: the other moments are said (contacts, he is hit, the pulse is dry)', J(`['spot', 'cmdhurt', 'dry'].map(m => (${BARK})(m)).every(k => typeof k === 'string')`) === true);
check('on: the won line may be the praise ("Tidy work, everyone."), unless the mission\'s one was said: then it is Pim\'s plain one', same(J(`(() => { const C = { t: 60000 }, a = (${BARK})('won', C); lessPraiseSaid(C, 'camp.fr.pim.thanks.hale.1'); return [a, (${BARK})('won', C)]; })()`), ['camp.bark.noor.won.1', 'camp.bark.pim.won.1']));
check('on: the older radio\'s kill call is never "Good kill."; its other calls are whole', same(J("[chatterPool('splash'), chatterPool('copy').length, chatterPool('hit').length]"), [['Splash one.', 'Got him.', 'Target down.'], 4, 4]));
check('on: the calm after a kill has no "Clean shooting, Hale."; the other rows of the calm are not held back', same(J("(() => { const C = { t: 60000 }, R = campLullRows(); return [R.filter(r => lessPraiseLull(C, r)).map(r => r.id).sort(), R.length > 20]; })()"), [['m1-kill-hale', 'm1-kill-noor', 'm1-runcaught', 'm2-kill-hale'], true]));
sw(false);
check('off: the wingmen, the older radio and the calm are as they were', same(J(`[['troykill', 'multi', 'give'].map(m => (${BARK})(m)).every(k => typeof k === 'string'), chatterPool('splash'), campLullRows().filter(r => lessPraiseLull({ t: 60000 }, r)).length]`), [true, ['Splash one.', 'Got him.', 'Target down.', 'Good kill.'], 0]));
g.run("location = { search: '' }");

// ---- Mission 1.1 as a player meets it, flown by the middling bot (he shoots every one of them with his own hand): the same fight, the radio beside it ----
console.log('F. Mission 1.1 flown by hand, the switch off and on');
const PLAYED = { quickroad: 'table', duel: 'table', toughpirates: 'table', hardfight: 'table', restless: 'table', wary: 'table', harderhits: 'table', press: 'table', m11lean: 'table', fightfeel: 'table', sparks: 'table', quiet: 'table', m11waves: 'table' };
const BOT = { page: true, duel: true, tough: true, hard: true, restless: true, wary: true, harder: true, press: true, quick: true, tune: 'CAMP.flags.fightradio = true;' };
const WATCH = { pre: `const SX = chatxNew(); X = { calls: {}, kills: 0, n: 0, lull: [] };`,
  each: `C.events.forEach(e => { chatxHear(SX, C, e); if (e.type === 'boom' && e.team === 'alien') X.kills++; }); { const v = chatxTick(SX, C, false); if (v && v.lull && v.i === 0 && v.t0 === C.t) X.lull.push(v.id); } while (X.n < SX.fr.log.length) { const l = SX.fr.log[X.n++]; X.calls[l.call] = (X.calls[l.call] | 0) + 1; } X.praise = lessPraiseState(C).n;` };
const fly = on => m1deployPlay(2, 'middling', Object.assign({}, BOT, WATCH, { game: Object.assign({}, PLAYED, on ? { lesspraise: 'table' } : {}) }));
const off = fly(false), on = fly(true), fight = r => JSON.stringify(Object.assign({}, r, { x: null }));
console.log(`     off: ${off.result} at ${off.t} s, ${off.x.kills} kills, calls ${JSON.stringify(off.x.calls)}, calm ${off.x.lull.join(' ')}`);
console.log(`     on:  ${on.result} at ${on.t} s, ${on.x.kills} kills, calls ${JSON.stringify(on.x.calls)}, calm ${on.x.lull.join(' ')}, praise counted ${on.x.praise}`);
check('the fight is the same fight, to the last number the bot prints', fight(off) === fight(on) && off.result === 'won' && off.x.kills === on.x.kills && off.x.kills >= 20, fight(off) + ' / ' + fight(on));
check('off: the wingmen praise him over and over (five times or more in one win)', (off.x.calls.good | 0) >= 5, JSON.stringify(off.x.calls));
check('on: not once for a kill, and at most one line of praise in the mission', !(on.x.calls.good | 0) && on.x.praise <= 1 && (on.x.calls.thanks | 0) <= 1, JSON.stringify(on.x.calls));
check('on: the calm after the fight has no "Clean shooting, Hale."', on.x.lull.indexOf('lull-m1-kill-hale') < 0, on.x.lull.join(' '));
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
