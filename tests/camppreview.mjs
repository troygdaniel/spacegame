// smoke: the preview lane's new-version pill (plain Node, no Chrome): only a lane page with ?preview=1 polls; a new commit shows a small pill and NEVER reloads by itself; a tap or R (out of a flight) reloads; the same commit, a failed ask and a normal page do nothing
// Card space-game-preview-lane (step 3; src/camppreview.js). The poll runs against a fake page: no network, no timer left running.
// Run: node tests/camppreview.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0; const check = (name, ok, extra) => { n++; if (!ok) failed++; console.log((ok ? '  ok   ' : '  FAIL ') + name + (ok || extra === undefined ? '' : '  (' + extra + ')')); };
const g = nodeGame(); const J = e => JSON.parse(g.run(`(() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })()`));
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
g.run(`window.__env = (path, search, answers) => { const e = { calls: [], reloads: 0, strips: [], timers: [], location: { pathname: path, search, reload() { e.reloads++; } },
  pills: [], document: { createElement: () => { const el = { setAttribute() {}, set textContent(t) { el.t = t; }, set onclick(f) { el.c = f; e.pillClick = f; }, }; return el; }, body: { appendChild(el) { (el.c ? e.pills : e.strips).push(el.t); } } },
  fetch: u => { e.calls.push(u); const a = answers.shift(); return a instanceof Error ? Promise.reject(a) : Promise.resolve({ json: () => Promise.resolve(a) }); },
  setInterval: (f) => { e.timers.push(f); return e.timers.length; }, clearInterval() {}, onKey: f => { e.keyfn = f; }, setTimeout: (f) => { e.later = f; return 1; } }; return e; };`);
const tick = () => new Promise(r => setTimeout(r, 5));
console.log('A. who polls');
check('a lane page with ?preview=1 is a lane: its first folder is its name', J(`campPreviewLane('/9-GEN-x/index.html', '?lab=1&preview=1')`) === '9-GEN-x' && J(`campPreviewLane('/main/index.html', '?preview=1&lab=1')`) === 'main');
check('no ?preview=1, no lane in the path, or a bad name: not a lane page', J(`campPreviewLane('/x/index.html', '?lab=1')`) === '' && J(`campPreviewLane('/index.html', '?preview=1')`) === '' && J(`campPreviewLane('/../x/', '?preview=1')`) === '' && J(`campPreviewLane('/x/index.html', '?lab=1&preview=10')`) === '');
check('a normal page (no ?preview=1) starts nothing: no ask, no timer', J(`(() => { const e = __env('/index.html', '?lab=1', []); const s = campPreviewStart(e); return [s, e.calls.length, e.timers.length]; })()`).join() === ',0,0');
check('the node page (location is a stand-in) starts nothing', J(`campPreviewStart({ location: {}, fetch() {} })`) === null && J(`campPreviewStart(null)`) === null);
console.log('B. the pill, never a reload by itself');
{
  g.run(`window.__e1 = __env('/9-GEN-x/index.html', '?lab=1&labport=8801&preview=1', [{ head: 'aaa', mtime: 1 }, { head: 'aaa', mtime: 1 }, new Error('down'), { head: 'aaa', mtime: 99 }, { head: 'bbb', mtime: 2 }, { head: 'ccc', mtime: 3 }]); __e1.flying = false; __e1.busy = () => __e1.flying; window.__s1 = campPreviewStart(__e1);`); await tick();
  check('it asks /preview/version/<lane> at once and sets a timer of its own', J('__e1.calls[0]') === '/preview/version/9-GEN-x' && J('__e1.timers.length') === 1 && J('__s1.lane') === '9-GEN-x' && J('__s1.seen.head') === 'aaa');
  g.run(`__e1.timers[0]();`); await tick(); check('the same version: no pill', J('__e1.pills.length') === 0 && J('__e1.reloads') === 0);
  g.run(`__e1.timers[0]();`); await tick(); check('a failed ask is silent and nothing happens', J('__e1.pills.length') === 0 && J('__e1.reloads') === 0);
  g.run(`__e1.timers[0]();`); await tick(); check('a newer file time with the SAME commit is not a new version (an edited test or doc shows nothing)', J('__e1.pills.length') === 0 && J('__e1.reloads') === 0);
  g.run(`__e1.timers[0]();`); await tick(); check('a new commit shows ONE small pill "New version ready: press R or tap", and the page does not reload', J('__e1.pills.join()') === 'New version ready: press R or tap' && J('__e1.reloads') === 0 && J('__e1.strips.length') === 0 && J('typeof __e1.later') === 'undefined');
  g.run(`__e1.timers[0]();`); await tick(); check('a still newer commit shows no second pill, and nothing ever reloads by itself (no timer is set for it)', J('__e1.pills.length') === 1 && J('__e1.reloads') === 0 && J('typeof __e1.later') === 'undefined');
  g.run(`__e1.pillClick();`); check('a tap on the pill reloads the page (the address stays, so ?lab=1&labport=8801 and the settings in localStorage stay)', J('__e1.reloads') === 1 && J('__e1.location.search') === '?lab=1&labport=8801&preview=1');
}
console.log('B2. the R key');
{
  g.run(`window.__e2 = __env('/w/index.html', '?lab=1&preview=1', [{ head: 'a', mtime: 1 }, { head: 'b', mtime: 2 }]); __e2.flying = false; __e2.busy = () => __e2.flying; window.__s2 = campPreviewStart(__e2);`); await tick();
  check('R with no pill up does nothing (it is the missile key in a fighter)', J(`__e2.keyfn({ code: 'KeyR' })`) === false && J('__e2.reloads') === 0);
  g.run(`__e2.timers[0]();`); await tick();
  g.run(`__e2.flying = true;`); check('in a flight R does nothing even with the pill up: a tap only', J(`__e2.keyfn({ code: 'KeyR' })`) === false && J('__e2.reloads') === 0 && J('__e2.pills.length') === 1);
  g.run(`__e2.flying = false;`); check('Ctrl+R, Cmd+R and other keys are not his: nothing', J(`__e2.keyfn({ code: 'KeyR', metaKey: true })`) === false && J(`__e2.keyfn({ code: 'KeyT' })`) === false && J('__e2.reloads') === 0);
  check('out of a flight, R with the pill up reloads', J(`__e2.keyfn({ code: 'KeyR' })`) === true && J('__e2.reloads') === 1);
  check('campPreviewBusy: a campaign scene in play is flying; the menu, the debrief or no game is not', J(`campPreviewBusy({ scene: { getScenes: () => [{ camp: {}, mode: 'play' }] } })`) === true && J(`campPreviewBusy({ scene: { getScenes: () => [{ camp: {}, mode: 'debrief' }] } })`) === false && J(`campPreviewBusy({ scene: { getScenes: () => [{ mode: 'play' }] } })`) === false && J(`campPreviewBusy(undefined)`) === false);
}
console.log('C. the page');
check('index.html loads src/camppreview.js once, after the lab link; the poll is 2 s', (src('index.html').match(/camppreview\.js/g) || []).length === 1 && src('index.html').indexOf('camplablink.js') < src('index.html').indexOf('camppreview.js') && J('CAMPPREVIEW.pollMs') === 2000);
check('the poll goes to the page\'s own server only (a relative address), and the self-start needs ?preview=1 in a lane path', /env\.fetch\('\/preview\/version\/' \+ lane/.test(src('src/camppreview.js')) && /preview=1/.test(src('src/camppreview.js')) && !/https?:\/\//.test(src('src/camppreview.js').replace(/\/\/.*$/gm, '')));
check('the game logged no error', g.errors.length === 0, g.errors.join(' | '));
console.log('\n' + (n - failed) + '/' + n + ' checks passed'); process.exit(failed ? 1 : 0);
