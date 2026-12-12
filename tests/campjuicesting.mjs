// smoke: the sting as the win or the lost card comes up (src/campjuicesting.js, night card space-game-night-round4-12dec): the game's own sound once as the card of a mission that just ended appears, the card rises, none for a card with no mission ended, none with the switch off, ?cardsting=0 or ?juice=0; no level of its own; nothing of the sim written (plain Node, no Chrome)
// Run: node tests/campjuicesting.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the switch and the rule');
check('1 the switch is ON in the table, on the N panel (Systems) with its words', J('CAMP.flags.cardsting') === true && J(`CAMP_TUNE.rows.some(r => r.id === 'cardsting' && r.kind === 'flag' && r.flag === 'cardsting' && r.group === 'systems')`) && J(`uiText('camp.ui.tune.row.cardsting')`) === 'Sting as the win or lost card comes up');
check('2 the rule: a win stings as the debrief (or the level\'s card) comes up, a loss as the lost card does; not on a card that is already up, not on another mode, not with no result', J(`(() => { const f = campJuiceStingFor; return [f('won', 'debrief', 'play'), f('won', 'won', 'play'), f('lost', 'lost', 'play'), f('won', 'won', 'debrief'), f('won', 'debrief', 'debrief'), f('lost', 'lost', 'lost'), f('won', 'lost', 'play'), f('lost', 'debrief', 'play'), f('won', 'pause', 'play'), f('', 'debrief', 'play'), f(undefined, 'lost', 'play')].join(); })()`) === 'won,won,lost,,,,,,,,');
check('3 the two sounds are sounds the game already has', J(`typeof SFX === 'object' && typeof SFX[CAMPJSTING.won] === 'function' && typeof SFX[CAMPJSTING.lost] === 'function'`) === true);

console.log('B. in a battle');
g.run(`window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2);
  window.snd = []; window.sfx0 = sfx; sfx = (n, a) => { snd.push(n); }; window.anim = [];
  window.S = { camp: C, mode: 'play', add: {}, cameras: { main: { zoom: 1, shake() {} } }, scrCard: null }; campJuiceReset(S);
  window.card = () => { S.scrCard = { el: { animate(k, o) { anim.push([k, o]); } } }; };
  window.fr = () => campJuiceFrame(S, 16); window.end = r => campJuiceEvent(S, { type: 'end', result: r, why: 'x' });`);
const snap = g.run('JSON.stringify(C)');
check('4 the mission is won: nothing while the flight goes on; as the debrief comes up the bells play once and the card rises', (g.run(`fr(); end('won'); fr(); fr(); window.a0 = snd.length; S.mode = 'debrief'; card(); fr(); fr(); fr();`), J('a0') === 0 && J('snd.join()') === J('CAMPJSTING.won') && J('anim.length') === 1 && J('anim[0][1].duration') === J('CAMPJSTING.rise.ms') && J('anim[0][0][0].opacity') === 0 && J('anim[0][0][1].opacity') === 1));
check('5 the level\'s card after the debrief has no second sting', (g.run(`S.mode = 'won'; card(); fr(); fr();`), J('snd.length') === 1 && J('anim.length') === 1));
check('6 a new battle, lost: the falling tone once; a card with no element (the classic card) still sounds', (g.run(`snd.length = 0; anim.length = 0; S.mode = 'play'; S.scrCard = null; campJuiceReset(S); fr(); end('lost'); fr(); S.mode = 'lost'; fr(); fr();`), J('snd.join()') === J('CAMPJSTING.lost') && J('anim.length') === 0));
check('7 a card with no mission ended has none: a level resumed at its won card, the pause card', (g.run(`snd.length = 0; S.mode = 'play'; campJuiceReset(S); S.mode = 'won'; card(); fr(); S.mode = 'pause'; fr(); S.mode = 'play'; fr();`), J('snd.length') === 0 && J('anim.length') === 0));
check('8 none with the switch off, with ?cardsting=0 or ?juice=0', (g.run(`window.r4go = () => { S.mode = 'play'; campJuiceReset(S); fr(); end('won'); S.mode = 'debrief'; card(); fr(); fr(); }; CAMP.flags.cardsting = false; r4go(); CAMP.flags.cardsting = true; location = { search: '?cardsting=0' }; r4go(); location = { search: '?juice=0' }; r4go(); location = { search: '' };`), J('snd.length') === 0 && J('anim.length') === 0));
check('9 switched on again while the card is already up: no late sting', (g.run(`S.mode = 'play'; campJuiceReset(S); fr(); end('won'); CAMP.flags.cardsting = false; S.mode = 'debrief'; fr(); CAMP.flags.cardsting = true; fr(); fr();`), J('snd.length') === 0));
check('10 the sim is not written by any of it', g.run('JSON.stringify(C)') === snap);
const code = readFileSync(ROOT + '/src/campjuicesting.js', 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
check('11 the file sets no level and builds no sound of its own (only sfx with the game\'s own names)', !/\btone\(|\bburst\(|\bswell\(|\.gain\b|volume|FX\.vol/.test(code) && /sfx\(CAMPJSTING\[k\]\)/.test(code));
check('12 the piece is alive (it never threw) and no error was logged', (g.run('sfx = sfx0;'), J(`!CAMPJUICE.parts.find(p => p.id === 'cardsting').dead`) === true && g.errors.length === 0), JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
