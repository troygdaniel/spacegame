// smoke: the avatar box and meet-the-crew (play lane only): who has a face, the box's rectangles, the plain text reveal, and the four cards of the intro with their keys
// Card space-game-meet-the-crew (src/avatarbox.js the rules; Troy, 10 Dec 2026: "top-down is not enough", the crew should be seen).
//   A. who: the eight people have a portrait and a role, a voice with no face (the miner, the mercenaries) has none, the intro is the four aboard and not the President
//   B. the box: its rectangles sit on the 1280 by 720 picture for both heights of the band, the portrait is a square at the left, the words are right of it and inside the band
//   C. the reveal: a line's words are all up before its voice ends, never slower than the floor, never a flash, and a shown prefix is a prefix
//   D. the intro: the four cards in order, Enter finishes a card's words then goes on, Left goes back, Esc skips, the last Enter ends it, a finished moment ignores keys
//   E. files: the pure half has no Phaser and no page, it has its own script tag, the flags are in the table
// Run: node tests/avatarbox.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const srcOf = f => readFileSync(ROOT + '/' + f, 'utf8');
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. who');
const ids = ['Hale', 'Noor', 'Pim', 'Arjun', 'Vance', 'Sato', 'Blake', 'President'];
const who = J(`(${JSON.stringify(ids)}).map(w => { const id = avbWho(w), p = id && avbPerson(id); return [w, id, p && p.name, p && p.role, p && p.color, p && p.intro, !!(id && CREWLOOK.BYID[id])]; })`);
check('the eight people each have an id, a name, a role and a colour', who.every(r => r[1] && r[2] && r[3] && /^#[0-9a-f]{6}$/i.test(r[4])), JSON.stringify(who));
check('every one of them is drawn by the crew look module (a portrait exists)', who.every(r => r[6]));
check('the colours are the radio scenes\' own', J(`${JSON.stringify(ids)}.every(w => avbPerson(avbWho(w)).color === M1SCENE.color[w])`));
const nofaces = J(`['Miner', 'Mercs', 'Foreman', 'Ceres', 'Raider', '', null, undefined, 'hale', 'toString', '__proto__'].map(avbWho)`);
check('a voice with no face (and a name spelt wrong, and a name from Object) has none', nofaces.every(v => v === null), JSON.stringify(nofaces));
check('the intro is the four aboard, in order: Hale, Noor, Pim, Arjun; the President is not in it', JSON.stringify(who.filter(r => r[5]).map(r => r[0])) === JSON.stringify(['Hale', 'Noor', 'Pim', 'Arjun']));
check('the four of the intro have one short line each; the others have none (they are met when they speak)', J(`AVBOX.intro.every(i => avbPerson(i).line.length > 8 && avbPerson(i).line.length <= 70) && ['vance', 'sato', 'blake', 'president'].every(i => avbPerson(i).line === '')`));
check('the President is not named in the first mission\'s intro, nor is her role told (the turn of Mission 1)', !J(`AVBOX.intro.some(i => /president/i.test(avbPerson(i).line + avbPerson(i).role))`));

console.log('B. the box');
const lays = J(`[134, 700 - 60 - 8 - 48].map(sy => avbLayout(1280, 720, sy))`);
check('every rectangle is inside the picture for the high band and the low one', lays.every(L => L.band.x - L.band.w / 2 >= 0 && L.band.x + L.band.w / 2 <= 1280 && L.band.y - L.band.h / 2 >= 0 && L.band.y + L.band.h / 2 <= 720), JSON.stringify(lays[1].band));
check('the portrait is a square at the left of the band, inside it', lays.every(L => L.portrait.size > 60 && L.portrait.x - L.portrait.size / 2 >= L.band.x - L.band.w / 2 && L.portrait.x + L.portrait.size / 2 <= L.band.x + L.band.w / 2 && Math.abs(L.portrait.y - L.band.y) <= L.band.h / 2 - L.portrait.size / 2 + 1));
check('the name, the role and the words start right of the portrait, and the words end inside the band', lays.every(L => L.name.x > L.portrait.x + L.portrait.size / 2 && L.words.x > L.portrait.x + L.portrait.size / 2 && L.words.x + L.words.w <= L.band.x + L.band.w / 2 && L.words.w > 400));
check('the words sit under the name inside the band', lays.every(L => L.words.y > L.name.y && L.words.y < L.band.y + L.band.h / 2));

console.log('C. the reveal');
const rate = J(`({ short: avbRate(10, 5), long: avbRate(200, 2), mid: avbRate(60, 4), nodur: avbRate(30, 0), zero: avbRate(0, 3), junk: avbRate('x', null) })`);
check('a short line over a long voice goes at the floor, a long line over a short voice at the ceiling, never a flash', rate.short === 26 && rate.long === 90, JSON.stringify(rate));
check('a middle line is all up before its voice ends (82% of its time)', 60 / rate.mid <= 4 * 0.83, JSON.stringify(rate));
check('no duration, no length and a bad value give a number inside the floor and the ceiling', [rate.nodur, rate.zero, rate.junk].every(v => v >= 26 && v <= 90));
const sh = J(`({ a: avbShown('Hello there', 5), b: avbShown('Hello', 99), c: avbShown('Hello', -3), d: avbShown(null, 4), e: avbShown('Hello', 2.9), f: avbShown('Hello', 'x') })`);
check('a shown prefix is a prefix; too many is all; none or less is nothing; a fraction rounds down', sh.a === 'Hello' && sh.b === 'Hello' && sh.c === '' && sh.d === '' && sh.e === 'He' && sh.f === '', JSON.stringify(sh));

console.log('D. the intro');
g.run(`window.__i = avbIntroNew()`);
const I = e => J(`(() => { const st = window.__i; ${e} })()`);
check('four cards in order, on the first, nothing done', JSON.stringify(I(`return { c: st.cards.map(c => c.id), i: st.i, done: st.done }`)) === JSON.stringify({ c: ['hale', 'noor', 'pim', 'arjun'], i: 0, done: null }));
check('a card whose words are not all up: Enter puts them all up, and does not move on', (() => { const r = I(`avbIntroStep(st, 0.1); const k = avbIntroKey(st, 'Enter'); return { k, i: st.i, full: avbIntroN(st) >= avbIntroCard(st).line.length }`); return r.k.used && !r.k.moved && r.i === 0 && r.full; })());
check('then Enter goes to the next card and its clock starts again', (() => { const r = I(`const k = avbIntroKey(st, 'Enter'); return { k, i: st.i, t: st.t }`); return r.k.moved && r.i === 1 && r.t === 0; })());
check('Left goes back with the card\'s words all up; Left on the first stays', (() => { const r = I(`const a = avbIntroKey(st, 'ArrowLeft'); const i1 = st.i; const b = avbIntroKey(st, 'ArrowLeft'); return { a, i1, b, i: st.i, full: avbIntroN(st) >= avbIntroCard(st).line.length }`); return r.a.moved && r.i1 === 0 && !r.b.moved && r.i === 0 && r.full; })());
check('the clock is held to a tenth of a second a frame (a stall does not skip the words)', I(`st.t = 0; avbIntroStep(st, 5); return st.t`) <= 0.1 + 1e-9);
check('Enter through every card (finish the words, then go on) ends the moment with "end"', (() => { const r = I(`for (let k = 0; k < 20 && !st.done; k++) avbIntroKey(st, 'Enter'); return { done: st.done, i: st.i }`); return r.done === 'end' && r.i === 3; })());
check('a finished moment ignores every key', (() => { const r = I(`const k = avbIntroKey(st, 'Enter'), e = avbIntroKey(st, 'Escape'); return { k, e, done: st.done, i: st.i }`); return !r.k.used && !r.e.used && r.done === 'end' && r.i === 3; })());
g.run(`window.__i = avbIntroNew()`);
check('Esc skips the whole moment with "skip" from any card, and a stray key is not used', (() => { const r = I(`const s = avbIntroKey(st, 'KeyQ'); avbIntroKey(st, 'Enter'); avbIntroKey(st, 'Enter'); const e = avbIntroKey(st, 'Escape'); return { s, e, done: st.done }`); return !r.s.used && r.e.used && r.done === 'skip'; })());
check('a moment with no one in it (no ids, or ids nobody knows) has no cards and every key does nothing', (() => { const r = J(`(() => { const st = avbIntroNew(['nobody', 'vance']); const k = avbIntroKey(st, 'Enter'); return { n: st.cards.length, used: k.used, done: st.done }; })()`); return r.n === 0 && !r.used && r.done === null; })());
check('a bad state is no state: every call is safe', J(`(() => { try { avbIntroKey(null, 'Enter'); avbIntroStep(undefined, 1); return avbIntroDone(null) === false && avbIntroCard(null) === null && avbIntroN(null) === 0; } catch (e) { return false; } })()`));

console.log('E. files and switches');
const src = srcOf('src/avatarbox.js'), html = srcOf('index.html');
check('the pure half names no Phaser and no scene, no document and no window', !/\bPhaser\b|\bscene\b|\bdocument\b|\bwindow\b|\.add\./.test(src.replace(/\/\/.*$/gm, '')));
check('it has its own script tag, after the radio scenes', /<script src="src\/m1scene\.js"><\/script>\s*<script src="src\/avatarbox\.js"><\/script>/.test(html));
check('the two switches are in the table of the play lane, on, with a comment', J(`CAMP.flags.avatarbox === true && CAMP.flags.meetcrew === true`) && /avatarbox: true, .*PLAY LANE ONLY/.test(srcOf('src/campaign.js')) && /meetcrew: true, .*PLAY LANE ONLY/.test(srcOf('src/campaign.js')));
check('the switch is the box\'s gate: off, no box', J(`(() => { CAMP.flags.avatarbox = false; const off = avbOn(); CAMP.flags.avatarbox = true; return off === false && avbOn() === true; })()`));
check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\nAVATARBOX FAIL (${failed} of ${n})` : `\nAVATARBOX PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
