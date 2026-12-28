// smoke: The pause page in the comic look (src/feat_lookpause.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-lookpause.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ lookpause: 'table', cinema: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.lookpause') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('lookpause') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.lookpause')") === 'The pause page in the comic look' && J("campTuneDefault('lookpause')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?lookpause=0' }"); const a = J("campFeatureOn('lookpause')"); g.run("location = { search: '?lookpause=1' }"); const b = J("campFeatureOn('lookpause')"); g.run("location = { search: '' }"); return a === false && b === J("campFeatureOn('cinema')"); })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.lookpause') === false);
// ---- the pause page (src/lookpause.js, src/lookpause.css) ----
{ const B = J('lookPauseBox(1280, 720)');
  check('the frozen picture shrinks to the mock\'s panel: 57 percent of its size, tilted, its middle up and to the left', B.k === 0.5714 && B.rot === -0.025 && B.tx === Math.round((0.3304 - 0.5) * 1280) && B.ty === Math.round((0.3929 - 0.5) * 720) && B.tx < 0 && B.ty < 0, JSON.stringify(B)); }
check('the card\'s pieces by what they are: the title, the goal row before the keys, the keys, and the rest', JSON.stringify(J('lookPauseRoles([{ title: true }, {}, { keys: true }, {}, { keys: true }, {}])')) === JSON.stringify(['title', 'goal', 'keys', 'more', 'more', 'more']) && JSON.stringify(J('lookPauseRoles([{ title: true }, { keys: true }])')) === JSON.stringify(['title', 'keys']) && J('lookPauseRoles(null).length') === 0);
check('the comic page is up only for the pause card, shown, with the switch on and Settings not over it', J('lookPauseActive({ on: true, mode: "pause", card: "pause", shown: true, covered: false })') === true && J('[{ on: false, mode: "pause", card: "pause", shown: true }, { on: true, mode: "play", card: "pause", shown: true }, { on: true, mode: "pause", card: "lost", shown: true }, { on: true, mode: "pause", card: "pause", shown: false }, { on: true, mode: "pause", card: "pause", shown: true, covered: true }, null].every(st => !lookPauseActive(st))'));
// the sync on a stand-in scene and page
g.run(`globalThis.LPT = (() => {
  const el = tag => { const e = { tag, style: { setProperty(k, v) { e.vars[k] = v; } }, vars: {}, children: [], cls: new Set(), attr: {}, parentNode: null, n: 0, shot: 0, width: 0, height: 0 };
    e.classList = { add: c => e.cls.add(c), remove: c => e.cls.delete(c), contains: c => e.cls.has(c) };
    Object.defineProperty(e, 'className', { get: () => [...e.cls].join(' '), set: v => { e.cls = new Set(String(v).split(' ').filter(Boolean)); } });
    e.appendChild = k => { if (k.parentNode) k.parentNode.children = k.parentNode.children.filter(x => x !== k); k.parentNode = e; e.children.push(k); k.ownerDocument = doc; return k; };
    e.setAttribute = (k, v) => { e.attr[k] = v; }; e.querySelector = sel => { const c = sel.slice(1), f = x => x.cls.has(c) ? x : x.children.map(f).find(Boolean) || null; return e.children.map(f).find(Boolean) || null; };
    e.getContext = () => ({ fillRect() {}, beginPath() {}, moveTo() {}, arc() {}, fill() {}, drawImage() { e.shot++; }, set fillStyle(v) {} }); e.getBoundingClientRect = () => ({ left: 100, top: 50, width: 1280, height: 720 }); e.offsetWidth = 1; e.ownerDocument = null; return e; };
  const doc = { createElement: el, documentElement: el('html'), body: el('body') };
  const card = el('div'), mk = (cls, kids) => { const c = el('span'); c.className = cls; (kids || []).forEach(k => c.appendChild(k)); card.appendChild(c); return c; };
  const k = el('span'); k.className = 'sc-k'; const k2 = el('span'); k2.className = 'sc-k';
  const title = mk('sc-t1'), goal = mk('sc-r'), keys = mk('sc-r', [k]), log = mk('sc-lab'), col = mk('sc-c', [k2]);
  doc.body.appendChild(el('div')).appendChild(card); card.ownerDocument = doc;
  const veil = { visible: true, active: true, setVisible(v) { this.visible = !!v; } }, once = {}, on = {};
  const canvas = el('canvas'); canvas.width = 1280; canvas.height = 720;
  const s = { mode: 'pause', scrCard: { el: card, id: 'pause', on: true }, scrCovered: false, card: [veil, {}], game: { canvas, events: { once: (n, f) => { once[n] = f; } } }, events: { on: (n, f) => { on[n] = f; } } };
  return { s, doc, card, title, goal, keys, log, col, veil, once, on };
})(); globalThis.document = LPT.doc; LOOKCOMIC.cls = {}`);
check('with the switch off a pause is the glass card: nothing is made, tagged or hidden', (() => { const h = nodeGame(); return h.run('(() => { const veil = { visible: true }; const s = { mode: "pause", scrCard: { el: { style: {}, parentNode: {} }, id: "pause" }, card: [veil], game: { canvas: { getBoundingClientRect() { return {}; } } } }; const r = lookPauseSync(s); return r === false && veil.visible === true && !(s.lookPause && s.lookPause.O); })()') === true; })());
g.run('LPT.talk = { strip: { _cz: 1, cameraFilter: 4, active: true }, card: { _cz: 1, cameraFilter: 2, active: true }, unsorted: { cameraFilter: 0, active: true } }; LPT.s.m1s = { pband: LPT.talk.strip, band: LPT.talk.unsorted, lk: { pimg: LPT.talk.card } }');
check('pausing: the comic page is made, the card\'s pieces are named, the dark veil is taken off the flight', J('lookPauseSync(LPT.s)') === true && J('LPT.card.cls.has("lkp-card") && LPT.title.cls.has("lkp-title") && LPT.goal.cls.has("lkp-goal") && LPT.keys.cls.has("lkp-keys")') === true && J('LPT.veil.visible') === false && J('LPT.doc.documentElement.cls.has("lookpause")') === true);
check('what else the card holds is moved onto one sheet, in its order, nothing lost', J('(() => { const m = LPT.card.children.find(c => c.cls.has("lkp-more")); return !!m && m.children.length === 2 && m.children[0] === LPT.log && m.children[1] === LPT.col && LPT.card.children.length === 4; })()') === true);
check('the frozen picture is the flight alone: for the frame that is copied the radio scene\'s card and its strip of keys are kept off the cameras (one not yet sorted is left)', J('LPT.talk.strip.cameraFilter === -1 && LPT.talk.card.cameraFilter === -1 && LPT.talk.unsorted.cameraFilter === 0') === true);
check('the page waits for the picture: hidden until a frame has been drawn', J('LPT.s.lookPause.O.el.style.display') === 'none' && J('typeof LPT.once.postrender') === 'function');
g.run('LPT.once.postrender()');
check('then the flight as it stood is copied ONCE, the page comes up, and the picture is sent to its panel', J('LPT.s.lookPause.O.pic.shot') === 1 && J('LPT.s.lookPause.O.el.style.display') === '' && J('LPT.s.lookPause.O.el.cls.has("on")') === true && J('LPT.s.lookPause.O.el.vars["--tx"]') === J('lookPauseBox(1280, 720).tx + "px"') && J('LPT.s.lookPause.O.shot.style.left') === '100px' && J('LPT.s.lookPause.O.shot.style.width') === '1280px');
g.run('lookPauseSync(LPT.s); lookPauseSync(LPT.s)');
check('and they are given back to their cameras once it is taken', J('LPT.talk.strip.cameraFilter === 4 && LPT.talk.card.cameraFilter === 2 && LPT.s.lookPause.off === null') === true);
check('nothing is done again on the frames that follow', J('LPT.s.lookPause.O.pic.shot') === 1 && J('LPT.card.children.length') === 4);
g.run('LPT.s.scrCard.el.style.display = "none"; lookPauseSync(LPT.s)');
check('the H page over the card: the comic page goes and the veil is back', J('LPT.s.lookPause.up') === false && J('LPT.s.lookPause.O.el.style.display') === 'none' && J('LPT.veil.visible') === true && J('LPT.doc.documentElement.cls.has("lookpause")') === false);
g.run('LPT.s.scrCard.el.style.display = ""; lookPauseSync(LPT.s)'); const held = J('LPT.talk.strip.cameraFilter'); g.run('LPT.on.pause()');
check('a pause dropped before its picture is taken gives them back too', held === -1 && J('LPT.talk.strip.cameraFilter') === 4);
check('Settings opens over the pause (the scene sleeps): the page goes at once', J('LPT.s.lookPause.up') === false && J('LPT.s.lookPause.O.el.style.display') === 'none');
g.run('lookPauseSync(LPT.s); LPT.once.postrender(); LPT.s.mode = "play"; LPT.s.scrCard = null; lookPauseSync(LPT.s)');
check('Esc: back in the flight, no page, the look\'s class off', J('LPT.s.lookPause.up') === false && J('LPT.s.lookPause.O.el.style.display') === 'none' && J('LPT.doc.documentElement.cls.has("lookpause")') === false);
{ const css = readFileSync(ROOT + '/src/lookpause.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), html = readFileSync(ROOT + '/index.html', 'utf8');
  const sels = []; css.replace(/@media[^{]*\{/g, '').replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '').replace(/([^{}]+)\{[^{}]*\}/g, (m, sel) => { sel.split(',').forEach(x => { if (x.trim()) sels.push(x.trim()); }); return ''; });
  check('the stylesheet is in the page, and every rule that dresses the card is under the look\'s class (off: none applies); the rest are the comic page\'s own', html.indexOf('<link rel="stylesheet" href="src/lookpause.css">') > 0 && sels.length > 20 && sels.every(x => /^html\.lookpause /.test(x) || /^\.lkp/.test(x)), sels.filter(x => !/^html\.lookpause /.test(x) && !/^\.lkp/.test(x)).join(' | '));
  check('no word of the pause is written in the look\'s files: the title, the goal and the keys are the card\'s own', !/PAUSED|Paused|RESUME|Resume|Restart|Settings'|Ready room/.test(readFileSync(ROOT + '/src/lookpause.js', 'utf8').replace(/^\/\/.*$/gm, '').replace(/\/\/.*$/gm, '') + css)); }
check('the pause card still says every key and word it said (the card is the same card)', (() => { const h = nodeGame({ lookpause: 'table', cinema: 'table' }), a = h.run('JSON.stringify(scrPauseModel(null, { mission: true }))'), b = nodeGame().run('JSON.stringify(scrPauseModel(null, { mission: true }))'); return a === b && /restart/.test(a); })());
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
