// smoke: the short key row (Troy, 18 Dec 2026; src/campkeysshort.js): the bottom key row of the flight says M Map (it was Tab until 20 Dec 2026) and Esc More, and beside them only a chip that is his to act on now (a lit teaching chip, Enter while a target is picked); ?keysshort=0 is the full row; the pause card Esc opens names its keys and its H page has them all (plain Node, no Chrome)
// Troy: "the below keys.. too many. tab, and esc to get more options". Run: node tests/keysshort.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '', opts = { keysshort: 'table' }) {
  const g = nodeGame(opts);
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/index.html' };
    window.__mk = (mi, sec) => { const C = window.C = campNew(1, [], { seed: 1, mission: mi || 0 }); C.arrivedAt = 0; C.t = (sec == null ? 1 : sec) * 1000; return C; };
    window.row = () => { const f = campPageHudFirst(C); return f ? f.items.map(i => i.id + ':' + i.key + ':' + i.word + (i.lit ? '*' : '')) : null; };
    window.__idle = sec => { for (let i = 0; i < sec * 30; i++) campStep(C, 1 / 30); }; __mk(0, 1); }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}
const on = mk(), full = mk('?keysshort=0');

console.log('A. the switch');
check('1 on in the table; ?keysshort=0 and the flag false are off; a plain Node game has the full row', on.J('[CAMP.flags.keysshort, campKeysShortOn()]').join() === 'true,true' && full.J('campKeysShortOn()') === false && mk('', {}).J('[CAMP.flags.keysshort, campKeysShortOn()]').join() === 'false,false');

console.log('B. the row at rest');
{ const r = on.J('row()'), f = full.J('row()');
  check('2 two chips: M Map, then Esc More, their caps the key table\'s', r.join() === 'map:M:Map,more:Esc:More' && on.J('[CAMP_KEYS.map.k, CAMP_KEYS.pause.k]').join() === 'M,Esc', JSON.stringify(r));
  check('3 ?keysshort=0: the full row as it was (fly, fire, boost, missile first), with no Esc chip', f.slice(0, 4).map(x => x.split(':')[0]).join() === 'fly,fire,boost,missile' && f.length >= 4 && !f.some(x => /^more:/.test(x)), JSON.stringify(f));
  check('4 a key moved in the table moves its chip; a key with no cap has no chip', on.J(`(() => { const a = CAMP_KEYS.map.k, b = CAMP_KEYS.pause.k; try { CAMP_KEYS.map.k = 'M'; CAMP_KEYS.pause.k = ''; return row(); } finally { CAMP_KEYS.map.k = a; CAMP_KEYS.pause.k = b; } })()`).join() === 'map:M:Map');
  check('5 the hints off, or the battle over: no row, as the full one', on.J('(() => { CAMP.flags.hints = false; try { return campPageHudFirst(C); } finally { CAMP.flags.hints = true; } })()') === null && on.J('(() => { C.result = { won: true }; try { return campPageHudFirst(C); } finally { C.result = null; } })()') === null);
  check('6 no letter is written in the file: the caps are asked of the key table and the words of the text', !/'(Tab|Esc|Map|More)'/.test(readFileSync(new URL('../src/campkeysshort.js', import.meta.url), 'utf8')) && on.J('uiText("camp.corner.chip.more")') === 'More'); }

console.log('C. what is his to do now');
const pure = items => on.J(`campKeysShortRow(${JSON.stringify(items)}).map(i => i.id + (i.lit ? '*' : ''))`).join();
const base = [{ id: 'fly', key: 'Arrows', word: 'Fly' }, { id: 'fire', key: 'Space', word: 'Fire' }, { id: 'boost', key: 'Shift', word: 'Boost' }, { id: 'missile', key: 'Z', word: 'Missile' }];
check('7 nothing lit, Enter only forms up, C: none of them is shown', pure(base.concat([{ id: 'enter', key: 'Enter', word: 'Do it', verb: 'formup' }, { id: 'cockpit', key: 'C', word: 'Next Noor' }])) === 'map,more');
check('8 Enter while a target is picked (attack, guard, mine) is shown, left of M and Esc', ['attack', 'guard', 'mine'].every(v => pure(base.concat([{ id: 'enter', key: 'Enter', word: 'Do it', verb: v }])) === 'enter,map,more'));
check('9 a chip of the full row that is lit (a teaching moment) is shown while it is lit, and gone after', pure(base.map(x => x.id === 'boost' ? Object.assign({ lit: true, note: 'catch up' }, x) : x)) === 'boost*,map,more' && pure(base) === 'map,more');
check('10 a teaching chip added to the row is shown; the teaching map chip is the map\'s chip while it lasts (one M, not two)', pure([{ id: 'q', key: 'Q', word: 'Cruiser', note: '1: stay with her', lit: true }].concat(base)) === 'q*,map,more' && pure([{ id: 'tab', key: 'M', word: 'Map', note: 'wave off screen', lit: true }].concat(base)) === 'tab*,more');
{ // the game's own: 1.1 at 6 s teaches Q (tests/campteach.mjs A); a hostile picked gives Enter
  on.run('__mk(0, 6);'); const r = on.J('row()');
  check('11 in the game: at 6 s of mission 1.1 the Q chip is lit at the left end, then M and Esc', r.length === 3 && /^q:.*\*$/.test(r[0]) && r.slice(1).join() === 'map:M:Map,more:Esc:More', JSON.stringify(r));
  const e = on.J(`(() => { __mk(0, 1); const F = campPageHudEnterNow; try { campPageHudEnterNow = () => ({ key: 'Enter', word: 'Attack', verb: 'attack' }); const a = row(); campPageHudEnterNow = () => ({ key: 'Enter', word: 'Form up', verb: 'formup' }); const b = row(); campPageHudEnterNow = () => null; return [a, b, row()]; } finally { campPageHudEnterNow = F; } })()`);
  check('12 in the game: a hostile picked shows Enter Do it; nothing picked (form up) or no order to give: M and Esc alone', e[0].join() === 'enter:Enter:Do it,map:M:Map,more:Esc:More' && e[1].join() === 'map:M:Map,more:Esc:More' && e[2].join() === e[1].join(), JSON.stringify(e)); }

console.log('D. Esc is where the rest is');
{ const sc = readFileSync(new URL('../src/campaignscene.js', import.meta.url), 'utf8'), paused = on.J('uiText("camp.ui.paused")');
  check('13 Esc pauses, and the pause card names the map, the pickers and the fire keys', /else this\.showPause\(\); return; \}/.test(sc) && /showCard\(uiText\('camp\.ui\.pausetitle'\), \[uiText\('camp\.ui\.pausegoal'[^\n]*uiText\('camp\.ui\.pausemap'\), uiText\('camp\.ui\.pausepanels'\)\]\.concat\(\[uiText\('camp\.ui\.pausehelp'\)\]/.test(sc));
  check('14 its foot says H is the keys, and H on the pause card opens the page of every key', /\bH\s+keys\b/.test(paused) && on.J('CAMP_KEYS.help.k') === 'H' && /if \(this\.mode === 'pause'\) \{[^\n]*else if \(c === 'KeyH'\) this\.openKeys\(\);/.test(sc), paused);
  check('15 the file is on the page and the row asks it', /<script src="src\/campkeysshort\.js"><\/script>/.test(readFileSync(new URL('../index.html', import.meta.url), 'utf8')) && /campKeysShortOn\(\)\) \{ const short = campKeysShortRow\(items\);/.test(readFileSync(new URL('../src/camppagehud.js', import.meta.url), 'utf8'))); }

console.log(failed ? `\nKEYSSHORT FAIL: ${failed} of ${n} checks failed` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
