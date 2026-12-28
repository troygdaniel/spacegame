// smoke: Alerts and pointers in the comic look (src/feat_lookalerts.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-lookalerts.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ lookalerts: 'table', cinema: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.lookalerts') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('lookalerts') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.lookalerts')") === 'Alerts and pointers in the comic look' && J("campTuneDefault('lookalerts')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?lookalerts=0' }"); const a = J("campFeatureOn('lookalerts')"); g.run("location = { search: '?lookalerts=1' }"); const b = J("campFeatureOn('lookalerts')"); g.run("location = { search: '' }"); return a === false && b === J("campFeatureOn('cinema')"); })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.lookalerts') === false);
// ---- the alerts and pointers (src/lookalerts.js, src/lookalerts.css) ----
check('an alert is a line in the hostiles\' reds and pinks; the ambers, golds and blues of an order or a radio line are not', J("['#ff4d6d', '#ff5c7a', '#ff6fa8', '#ff6a5a', '#FF4D6D'].every(lookAlertsHot)") && J("['#ffb454', '#ffd37a', '#9fe9ff', '#ffc857', '#ffffff', '', null, 'red'].every(c => !lookAlertsHot(c))"));
check('the burst stands on the side the trouble is on: where his ship was hit; else where the hostiles\' pointer is; else the left', J('lookAlertsSide(100, 500, NaN)') === 'l' && J('lookAlertsSide(900, 500, 10)') === 'r' && J('lookAlertsSide(NaN, 640, 1200)') === 'r' && J('lookAlertsSide(NaN, 640, 40)') === 'l' && J('lookAlertsSide(NaN, 640, NaN)') === 'l');
// the piece on a stand-in scene and page: elements that remember their class, their words and their place
g.run(`globalThis.LAT = (() => {
  const el = () => { const e = { style: {}, kids: [], cls: new Set(), attr: {}, textContent: '', offsetWidth: 1 }; e.classList = { add: c => e.cls.add(c), remove: c => e.cls.delete(c), contains: c => e.cls.has(c) }; e.appendChild = k => { e.kids.push(k); return k; }; e.setAttribute = (k, v) => { e.attr[k] = v; }; return e; };
  const doc = { createElement: el, documentElement: el() }, root = el(); root.ownerDocument = doc; const radio = el();
  const me = { id: 'f1', team: 'earth' }, foe = { id: 'x1', team: 'alien' };
  const s = { juice: { ok: true }, mode: 'play', time: { now: 1000 }, camp: { t: 5000, by: { f1: me, x1: foe } }, cameras: { main: { scrollX: 0, width: 1280 } }, pageHud: { root, radio: { el: radio }, last: null }, radioToast: null };
  const p = CAMPJUICE.parts.find(q => q.id === 'lookalerts'); p.reset(s);
  return { s, p, root, radio, doc };
})(); globalThis.document = LAT.doc; LOOKCOMIC.cls = {}; LOOKCOMIC.bursts = {}`);
check('the piece is one of the feel hook\'s, behind its own switch', J('!!LAT.p && LAT.p.flag === "lookalerts"') === true);
g.run('LAT.p.frame(LAT.s)');
check('on: the look\'s class is on the page, and with no alert no burst is made', J('LAT.doc.documentElement.cls.has("lookalerts")') === true && J('LAT.root.kids.length') === 0);
g.run('LAT.s.radioToast = { msg: "Docked.", lines: ["Docked."], color: "#9fe9ff", until: 3000 }; LAT.p.frame(LAT.s)');
check('a plain radio line stays a line of the panel: no burst', J('LAT.root.kids.length') === 0 && J('LAT.radio.cls.has("lk-hot")') === false);
g.run('LAT.p.event(LAT.s, { type: "hit", id: "x1", x: 100 }); LAT.p.event(LAT.s, { type: "hit", id: "f1", x: 900 }); LAT.s.radioToast = { msg: "Transport under fire", lines: ["Transport under fire"], color: "#ff4d6d", until: 3000 }; LAT.p.frame(LAT.s)');
check('an alert: one burst with the alert\'s own words, slammed in on the side his ship was hit (a hit on a hostile says nothing), and the panel leaves the line out', J('LAT.root.kids.length') === 1 && J('LAT.s.juice.lookalerts.text.textContent') === 'Transport under fire' && J('LAT.root.kids[0].attr["data-side"]') === 'r' && J('LAT.root.kids[0].cls.has("on")') === true && J('LAT.radio.cls.has("lk-hot")') === true && J('LAT.root.kids[0].style.opacity') === '1');
g.run('LAT.s.time.now = 3300; LAT.p.frame(LAT.s)');
check('it fades with the line it stands for', J('LAT.root.kids[0].style.opacity') === '0.5' && J('LAT.root.kids.length') === 1);
g.run('LAT.s.time.now = 3700; LAT.p.frame(LAT.s)');
check('and is gone with it: hidden, and the panel has its lines again', J('LAT.root.kids[0].style.display') === 'none' && J('LAT.radio.cls.has("lk-hot")') === false);
g.run('LAT.s.time.now = 1000; LAT.s.radioToast = { msg: "Again", lines: ["Again"], color: "#ff4d6d", until: 3000 }; LAT.p.frame(LAT.s); LAT.p.idle(LAT.s)');
check('switched off (the hook calls idle): the class is off the page and the burst is hidden', J('LAT.doc.documentElement.cls.has("lookalerts")') === false && J('LAT.root.kids[0].style.display') === 'none' && J('LAT.radio.cls.has("lk-hot")') === false);
check('with the switch off the piece is not run by the hook', nodeGame().run('campJuiceOn("lookalerts")') === false);
{ const css = readFileSync(ROOT + '/src/lookalerts.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), html = readFileSync(ROOT + '/index.html', 'utf8');
  const sels = []; css.replace(/@media[^{]*\{/g, '').replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '').replace(/([^{}]+)\{[^{}]*\}/g, (m, sel) => { sel.split(',').forEach(x => { if (x.trim()) sels.push(x.trim()); }); return ''; });
  check('the stylesheet is in the page, and every rule that dresses the game\'s own elements is under the look\'s class (off: none applies); the rest are the burst\'s own', html.indexOf('<link rel="stylesheet" href="src/lookalerts.css">') > 0 && sels.length > 20 && sels.every(x => /^html\.lookalerts /.test(x) || /^\.lk-alert/.test(x)), sels.filter(x => !/^html\.lookalerts /.test(x) && !/^\.lk-alert/.test(x)).join(' | '));
  check('the removed callouts are not brought back: no words of an alert are written in the look\'s files', !/UNDER ATTACK|ON YOUR TAIL|TOO CLOSE/i.test(readFileSync(ROOT + '/src/lookalerts.js', 'utf8').replace(/^\/\/.*$/gm, '') + css)); }
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
