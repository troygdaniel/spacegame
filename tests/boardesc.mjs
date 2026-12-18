// smoke: Esc on the mission board (the briefing room's centre screen, reached from the title) goes to the title (Troy, 18 Dec 2026: "esc - title..doesnt work .. for the mission board"; plain Node, no Chrome)
// The board's way back marked its scene as leaving and THEN called go(), which does nothing for a scene already marked: Esc did nothing, and no key worked after it. Run: node tests/boardesc.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const g = nodeGame();
const J = e => JSON.parse(g.run(`{ JSON.stringify((() => { ${e} })()) ?? 'null' }`));
g.run(`{ window.__scene = () => { const s = { leaving: false, started: [], cameras: { main: { fadeOut() {}, once(ev, f) { f(); } } }, scene: { start(k, d) { s.started.push(k); } } }; return s; }; }`);
check('1 go() fades and starts the scene, marks its own scene as leaving, and does nothing for one already marked', J(`const a = __scene(); go(a, 'Title'); const b = __scene(); b.leaving = true; go(b, 'Title'); return [a.started.join(), a.leaving, b.started.length];`).join() === 'Title,true,0');
check('2 Esc on the list is the board\'s way back (and it opens nothing)', J(`const st = bscrNew(campProgressNew()), r = bscrKey(st, 'Escape'); return [r.used, r.back, r.opened, st.mode];`).join() === 'true,true,false,list');
{ const r = J(`const keep = bscrMount, s = __scene(); let o = null; try { bscrMount = (sc, opts) => { o = opts; return { o: opts }; }; openingBoard({ op: {}, ctx: {} }, { scene: s }); o.onBack(); } finally { bscrMount = keep; } return [s.started.join(), s.leaving];`);
  check('3 the opening\'s board: its way back starts the title', r.join() === 'Title,true', JSON.stringify(r)); }
check('4 no board, and no key of the one-shot, marks its scene as leaving before it asks go() to leave', ['src/walkopening.js', 'src/walkoneshot.js'].every(f => !/s\.leaving = true; go\(s,/.test(src(f)) && /onBack: \(\) => \{ go\(s, 'Title'\); \}/.test(src(f))) && /else if \(walkAllKey\(e\.code\)\) go\(s, 'Title'\); return; \}/.test(src('src/walkoneshot.js')));
check('5 the foot of the board says what Esc does there: the title (the board is the title\'s way in; the ready room\'s own Esc is the room\'s)', /Esc\s+title/.test(J(`return uiText('scr.room.boardkeys');`)) && /bscrMount\(/.test(src('src/walkopening.js')) && /bscrMount\(/.test(src('src/walkoneshot.js')) && !/bscrMount\(/.test(src('src/camphubscene.js') + src('src/readyroomlook.js') + src('src/walkreadyroom.js')));
console.log(failed ? `\nBOARDESC FAIL: ${failed} of ${n} checks failed` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
