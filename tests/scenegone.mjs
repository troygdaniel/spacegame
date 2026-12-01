// smoke: a scene that restarts does not collect 'destroy' listeners: sceneGone runs a hook once on shutdown or destroy and takes the other off (plain Node, no Chrome)
// Found by the 30-minute soak of bug day (1 Dec 2026, card space-game-bugday-firstrun-sound-soak): the Campaign registered `once('shutdown', off); once('destroy', off)` in five places each time it started.
// A restarting scene shuts down, it is never destroyed, so the 'destroy' listeners piled up (160 after 40 restarts), each keeping its closure and the text objects it saw alive: about 0.12 MB a mission start,
// in a straight line (heap 9.5 MB -> 24.4 MB over 100 restarts).
//   A. sceneGone: the hook runs once, on whichever comes first; the other listener is taken off; a hundred restarts leave none behind
//   B. the five places use it, and none of them registers a 'destroy' listener of its own beside the 'shutdown' one
//   C. the modules that return an `off` (the Tab map's key, the drag, the lists) still take their own listeners off when the scene shuts down, and a hundred starts leave nothing on the scene
// Run: node tests/scenegone.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const src = f => readFileSync(ROOT + '/' + f, 'utf8');
// a stand-in for the Phaser scene's EventEmitter, made inside the game's own context: on, once, off, emit, eventNames, listenerCount
g.run(`window.__mkScene = () => { const L = {}; const e = { on(n, f) { (L[n] = L[n] || []).push({ f, once: false }); }, once(n, f) { (L[n] = L[n] || []).push({ f, once: true }); }, off(n, f) { L[n] = (L[n] || []).filter(x => x.f !== f); },
    emit(n) { (L[n] || []).slice().forEach(x => { if (x.once) e.off(n, x.f); x.f(); }); }, eventNames: () => Object.keys(L).filter(k => L[k].length), listenerCount: n => (L[n] || []).length }; return { events: e }; };
  window.__total = s => s.events.eventNames().reduce((a, k) => a + s.events.listenerCount(k), 0);
  window.__fakeWin = { listeners: [], addEventListener(n, f) { this.listeners.push(n); }, removeEventListener(n, f) { const i = this.listeners.indexOf(n); if (i >= 0) this.listeners.splice(i, 1); } };`);
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. sceneGone');
{
  check('it is a function of the game (src/common.js)', g.run(`typeof sceneGone`) === 'function');
  if (g.run(`typeof sceneGone`) === 'function') {
    g.run(`window.__run = (cycles, how) => { const s = __mkScene(); let ran = 0; for (let i = 0; i < cycles; i++) { sceneGone(s, () => { ran++; }); s.events.emit(how); } return { ran, left: __total(s), destroy: s.events.listenerCount('destroy'), shutdown: s.events.listenerCount('shutdown') }; };`);
    const a = J(`__run(1, 'shutdown')`), b = J(`__run(1, 'destroy')`), c = J(`__run(100, 'shutdown')`);
    check('a shutdown runs the hook once and leaves no listener behind (the destroy one is taken off)', a.ran === 1 && a.left === 0, JSON.stringify(a));
    check('a destroy runs the hook once and leaves no listener behind (the shutdown one is taken off)', b.ran === 1 && b.left === 0, JSON.stringify(b));
    check('a scene that restarts a hundred times (shutdown each time) has none left, and the hook ran a hundred times', c.ran === 100 && c.left === 0 && c.destroy === 0, JSON.stringify(c));
    check('and it runs once, not again when the other event comes after', J(`(() => { const s = __mkScene(); let ran = 0; sceneGone(s, () => { ran++; }); s.events.emit('shutdown'); s.events.emit('shutdown'); s.events.emit('destroy'); return ran; })()`) === 1);
    check('a scene with no events (a stand-in) and no scene at all are left alone', J(`(() => { try { sceneGone({}, () => {}); sceneGone(null, () => {}); return true; } catch (e) { return false; } })()`) === true);
  }
}

console.log('B. the places that listened for both');
{
  const files = ['src/campanelsdraw.js', 'src/campdrag.js', 'src/campmapdraw.js', 'src/camppagehud.js', 'src/scrhost.js'];
  files.forEach(f => { const t = src(f).split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n'); check(f + ' asks sceneGone and registers no once(\'destroy\') of its own', /sceneGone\(/.test(t) && !/events\.once\('destroy'/.test(t), (t.match(/events\.once\('destroy'/g) || []).length + ' left'); });
  check('the helper is in common.js, which loads before them', /function sceneGone\(/.test(src('src/common.js')) && src('index.html').indexOf('src/common.js') < src('index.html').indexOf('src/campmapdraw.js'));
}

console.log('C. the modules that return an off');
{
  g.run(`window.__cycle = cycles => { const s = __mkScene(); __fakeWin.listeners.length = 0; for (let i = 0; i < cycles; i++) { campMapInstall(s, __fakeWin); s.events.emit('shutdown'); } return { scene: __total(s), win: __fakeWin.listeners.length }; };`);
  const r = J('__cycle(100)');
  check('the Tab map: a hundred starts and shutdowns leave no listener on the scene and none on the window', r.scene === 0 && r.win === 0, JSON.stringify(r));
  const r1 = J(`(() => { const s = __mkScene(); __fakeWin.listeners.length = 0; campMapInstall(s, __fakeWin); return { scene: __total(s), win: __fakeWin.listeners.length }; })()`);
  check('and while the scene is up it holds its key on the window (so the shutdown is what takes it off)', r1.win === 1 && r1.scene >= 1, JSON.stringify(r1));
}
check('no errors in the game scripts', g.errors.length === 0, g.errors.join(' | '));
console.log(`\n${n - failed}/${n} checks passed`);
process.exit(failed ? 1 : 0);
