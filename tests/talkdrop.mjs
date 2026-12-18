// smoke: the speaker's box over the flight sits lower by M1SCENE_DROP when the goal panel has its hint line, as before without it, never in a cinematic; ?talkdrop=0 keeps it (src/m1scene.js m1sceneSubYNow; plain Node, no Chrome)
// Run: node tests/talkdrop.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
g.run(`location = { search: '?talkfoot=0' }`); // (17 Dec 2026: over the flight the box stands at the foot of the screen now, tests/talkfoot.mjs; these checks are of its old place at the top, which ?talkfoot=0 keeps)
const hintOn = 'campPageHudHint = () => ({ text: "Stay with the transport", tone: "warn" })', hintOff = 'campPageHudHint = () => null';
check('no hint: the box is where it was', J(`(() => { ${hintOff}; return m1sceneSubYNow({ camp: {} }, { low: false, sy: 134 }); })()`) === 134);
check('with the hint line: lower by the drop', J(`(() => { ${hintOn}; return m1sceneSubYNow({ camp: {} }, { low: false, sy: 134 }); })()`) === 134 + J('M1SCENE_DROP') && J('M1SCENE_DROP') > 0);
check('a cinematic (low) keeps its own place', J(`(() => { ${hintOn}; return m1sceneSubYNow({ camp: {} }, { low: true, sy: 500 }); })()`) === 500);
check('?talkdrop=0 keeps the box where it was, with the hint up', J(`(() => { ${hintOn}; location = { search: '?talkdrop=0&talkfoot=0' }; const y = m1sceneSubYNow({ camp: {} }, { low: false, sy: 134 }); location = { search: '?talkfoot=0' }; return y; })()`) === 134);
// h28 (13 Dec 2026): the hint row comes up a moment after the first line has begun: the box that is up goes down with it, whole, its words kept
{
  const R = J(`(() => { ${hintOff}; const o = (x, y) => ({ x, y, alpha: 1, setPosition(a, b) { this.x = a; this.y = b; return this; }, setAlpha() { return this; } });
    const L0 = avbLayout(W, H, 134), S = { low: false, sy: 134, cur: null, band: o(L0.band.x, L0.band.y), name: o(L0.name.x, L0.name.y), txt: o(L0.words.x, L0.words.y) };
    S.av = { on: true, L: L0, role: o(400, L0.role.y), img: o(L0.portrait.x, L0.portrait.y), g: o(0, 0), gy: L0.band.y, shown: 5, len: 5 };
    const sc = { camp: {} }, same = avbFollow(sc, S), y0 = S.band.y; ${hintOn}; const moved = avbFollow(sc, S), again = avbFollow(sc, S);
    const out = { same, y0, moved, again, band: S.band.y, name: S.name.y - L0.name.y, txt: S.txt.y - L0.words.y, role: S.av.role.y - L0.role.y, rx: S.av.role.x, img: S.av.img.y - L0.portrait.y, g: S.av.g.y, sy: S.sy, shown: S.av.shown };
    ${hintOff}; avbFollow(sc, S); out.back = S.band.y; out.gback = S.av.g.y; S.low = true; ${hintOn}; out.low = avbFollow(sc, S); return out; })()`), D = J('M1SCENE_DROP');
  check('h28 a box that is up when the hint row comes goes down by the drop, every piece together (band, name, words, role, portrait and its frame), once; the words typed so far stay; it goes back when the row has gone; never in a cinematic', R.same === false && R.y0 === 134 && R.moved === true && R.again === false && R.band === 134 + D && [R.name, R.txt, R.role, R.img, R.g].every(v => v === D) && R.rx === 400 && R.sy === 134 + D && R.shown === 5 && R.back === 134 && R.gback === 0 && R.low === false, JSON.stringify(R));
  check('h28 it is asked every frame (avbFrame), and the drop clears the goal panel with its hint row (the panel ends about 110 px down: the box\'s top is under it)', /function avbFrame\(scene, S, dt\) \{\n  const A = S && S\.av; if \(!A\) return false;\n  avbFollow\(scene, S\);/.test(readFileSync(ROOT + '/src/avatarboxdraw.js', 'utf8')) && 134 + D - J('AVBOX.band.h') / 2 >= 110);
}
check('the box layout is asked with that place at each line', /S\.sy = \(typeof m1sceneSubYNow/.test(readFileSync(ROOT + '/src/avatarboxdraw.js', 'utf8')));
check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\n${failed} FAILED` : '\nall ok'); process.exit(failed ? 1 : 0);
