// smoke: Mission won as a comic page (src/feat_woncomic.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-woncomic.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ woncomic: 'table', cinema: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.woncomic') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('woncomic') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.woncomic')") === 'Mission won as a comic page' && J("campTuneDefault('woncomic')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?woncomic=0' }"); const a = J("campFeatureOn('woncomic')"); g.run("location = { search: '?woncomic=1' }"); const b = J("campFeatureOn('woncomic')"); g.run("location = { search: '' }"); return a === false && b === J("campFeatureOn('cinema')"); })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.woncomic') === false);
// ---- the page itself (src/woncomic.js, with src/comickit.js and src/cinestill.js) ----
const gs = nodeGame({ woncomic: 'table', cinema: 'table', screens: 'table', chatter: 'table' }), S = e => JSON.parse(gs.run(`JSON.stringify(${e}) ?? 'null'`));
gs.run(`
  window.__words = n => { const out = []; (function w(x) { if (!x || typeof x !== 'object') return; if (x.k === 'text' && x.text) out.push(x.text); if (x.k === 'chip') out.push(x.cap); if (x.k === 'pill') out.push(x.text); if (x.k === 'ring') out.push(x.text); if (x.k === 'stat') { out.push(x.label); out.push(x.value); } (x.kids || []).forEach(w); })(n); return out.map(String).filter(Boolean); };
  window.__C = campNew(1, [], { seed: 5, mission: 0 }); __C.t = 61000;
  window.__sc = Object.assign({}, campScore(__C), { score: 1234, t: 252, shipsLost: 1, flown: true, ownKills: 7, bonuses: [{ type: 'time', secs: 300, ok: true, points: 100 }, { type: 'nolost', ok: false, points: 100 }] });
  window.__chat = [{ who: 'noor', name: 'Noor', text: 'That was close.' }, { who: 'hale', name: 'Hale', text: 'Clean enough. Home.' }, { who: 'pim', name: 'Pim', text: 'Drinks?' }];
  window.__o = { sc: __sc, title: 'The Escort', replay: null, tuned: false, mdone: false, chat: __chat, extra: { rows: [scrRowN([scrStatN('Hits', '62%'), scrPillN('Time to beat 4:12', null)])], keys: [scrKeyWordN('restart', 'Again')], lines: [] } };
  window.__P = { techs: [], results: {} };
  window.__M = wonComicModel(__C, __P, __o);
  window.__flat = M => [M.head, M.title, M.score].concat(M.stats.map(r => [r.label, r.value]).flat(), M.stars.map(b => b.text), M.notes, M.rank ? [M.rank.n, M.rank.label, M.rank.name] : [], M.said ? [M.said.name, M.said.text] : [], M.more.map(l => [l.name, l.text]).flat(), M.keys.map(k => [k.cap, k.word]).flat()).map(String);
  // a context that keeps what was written and answers every other call
  window.__ctx = () => { const texts = [], any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any }), own = { texts, measureText: s => ({ width: String(s).length * 9 }), fillText: s => { texts.push(String(s)); }, createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }) };
    return new Proxy(own, { get: (t, k) => (k in t ? t[k] : any), set: (t, k, v) => { if (k !== 'texts') t['_' + String(k)] = v; return true; } }); };
`);
check('the page says every word, number and key of the card (nothing is lost, nothing is added)', (() => {
  const card = S('__words(scrWonModel(__C, __P, __o))'), page = S('__flat(__M)').join(' \u0001 '), miss = card.filter(w => page.indexOf(w) < 0);
  const extra = S('__flat(__M)').filter(w => w && card.join(' \u0001 ').indexOf(w) < 0);
  if (miss.length || extra.length) console.log('    missing: ' + miss.join(' | ') + '   added: ' + extra.join(' | ')); return card.length > 15 && miss.length === 0 && extra.length === 0;
})());
check('its heading, title and score are the card\'s; the keys are the card\'s, in its order, the extra key first', S('[__M.head, __M.title, __M.score]').join('|') === 'Mission complete|The Escort|1,234' && S('__M.keys.map(k => k.id)').join() === 'restart,pick,close' && S('__M.keys[1].cap') === S("scrChip('pick').k"));
check('a star a bonus objective: gold when it was met, not when it was missed; a bonus is not also a note', S('__M.stars.map(b => b.ok)').join() === 'true,false' && S('__M.stars.every(b => __M.notes.indexOf(b.text) < 0)') === true && S('__M.notes.indexOf("Time to beat 4:12") >= 0') === true);
check('Hale\'s line is the bubble when he has one; the others are kept as captions; no exchange: no bubble', S('[__M.said.who, __M.said.text, __M.more.map(l => l.name).join()]').join('|') === 'hale|Clean enough. Home.|Noor,Pim' && S('wonComicModel(__C, __P, Object.assign({}, __o, { chat: null })).said') === null && S('wonComicModel(__C, __P, Object.assign({}, __o, { chat: [__chat[0]] })).said.who') === 'noor');
check('nothing has landed when the page opens; the panels land in order, each larger than life then its own size', (() => {
  const p = t => S(`wonComicPlan(__M, ${t})`), a = p(0), b = p(0.25), c = p(1.0), d = p(1.55), e = p(9);
  return a.p1 === 0 && a.p2 === 0 && a.p3 === 0 && a.keys === 0 && a.live === true && b.p1 > 1 && b.p1 <= 1.3 && b.p2 === 0 && c.p1 === 1 && c.p2 > 1 && c.p3 === 0 && d.p3 > 1 && d.rows.every(k => k === 0)
    && e.p1 === 1 && e.p2 === 1 && e.p3 === 1 && e.cap === 1 && e.say === 1 && e.keys === 1 && e.rows.every(k => k === 1) && e.stars.every(k => k === 1) && e.live === false && e.glide === 1;
})());
check('the rows are stamped one after another and are all in before the stars; the stars one after another', (() => {
  const at = S('__M.stats.map((r, i) => wonComicRowAt(__M, i)).concat([wonComicRowAt(__M, __M.stats.length)])'), A = S('WONCOMIC.at');
  return at.every((v, i) => i === 0 || v > at[i - 1]) && at[0] === A.rows && at[at.length - 1] <= A.rowsBy + 1e-9 && A.rowsBy < A.stars && S('wonComicPlan(__M, WONCOMIC.at.stars + 0.1).stars').join() === S('[comicSlam(0.1), 0]').join();
})());
check('the keys\' captions are up within two seconds, and the page stops drawing by itself', S('WONCOMIC.at.keys') <= 2 && S('wonComicPlan(__M, WONCOMIC.at.end).live') === false && S('wonComicPlan(__M, WONCOMIC.at.end - 0.01).live') === true);
check('no motion wanted: the whole page at once, and it is drawn once', (() => { const q = S('wonComicPlan(__M, 0, true)'); return q.p1 === 1 && q.p3 === 1 && q.keys === 1 && q.rows.every(k => k === 1) && q.live === false; })());
check('the results panel grows with its rows and stands on the page (two columns past four rows)', (() => {
  const a = S('wonComicLayout(__M)'), b = S('wonComicLayout(wonComicModel(null, __P, { sc: { score: 5, bonuses: [], t: 10 }, title: "x" }))');
  return a.two === true && a.h >= b.h && a.y + a.h <= 700 && b.h === S('WONCOMIC.p3.minH') && a.x + a.w <= 1280 && a.y > 0;
})());
check('drawn at its end the page shows the card\'s words; drawn as it opens it shows none', (() => {
  const end = S('(() => { const c = __ctx(); wonComicDraw(c, __M, 9, null); return c.texts; })()').join(' \u0001 ').toUpperCase(), open = S('(() => { const c = __ctx(); wonComicDraw(c, __M, 0, null); return c.texts; })()');
  const need = S('[__M.head, __M.title, __M.score, __M.said.text.split(" ")[0], __M.keys[1].word].concat(__M.stats.map(r => r.label), __M.stats.map(r => r.value), __M.stars.map(b => b.text), __M.notes.slice(0, 1), [__M.rank ? __M.rank.name : ""])').filter(Boolean), miss = need.filter(w => end.indexOf(String(w).toUpperCase()) < 0);
  if (miss.length) console.log('    not drawn: ' + miss.join(' | ')); return open.length === 0 && miss.length === 0;
})());
check('the slam: nothing before it lands, 1.3 as it lands, 1 after; the wrap keeps every word', S('[comicSlam(-1), comicSlam(0), comicSlam(0.0001) > 1.29, comicSlam(0.09) > 1 && comicSlam(0.09) < 1.3, comicSlam(0.18), comicSlam(5)]').join() === '0,0,true,true,1,1' && S("comicWrapBy('one two three four five', 9, s => s.length)").join('|') === 'one two|three|four five' && S("comicWrapBy('', 9, s => s.length)").length === 0);
check('in node (no page) the scene\'s hook answers false and touches nothing: the card is drawn as ever', S("(() => { const s = { camp: __C, P: __P, level: 1 }; const r = wonComicShow(s, __o); return [r, Object.keys(s).length, wonComicSync(s), wonComicSync({ wonComic: () => 1 })]; })()").join() === 'false,3,false,false');
check('on a page that can paint, the page goes up in place of the card: its picture, the paper under it, and hideCard takes both away', (() => {
  const r = S(`(() => {
    const canvas = () => ({ width: 0, height: 0, getContext: () => __ctx() }); document = { createElement: () => canvas() }; CINESTILL.ok = null; CINESTILL.sky = null;
    const made = [], gone = [], obj = n => { const o = { n, setScrollFactor() { return o; }, setDepth(d) { o.d = d; return o; }, destroy() { gone.push(n); } }; made.push(o); return o; };
    let fresh = 0; const tex = { getContext: () => __ctx(), refresh() { fresh++; } };
    const s = { camp: __C, P: __P, level: 1, time: { now: 1000 }, textures: { exists: () => false, createCanvas: () => tex }, add: { image: () => obj('page'), rectangle: () => obj('paper') }, hideCard() { if (this.card) this.card.forEach(x => x.destroy()); this.card = null; }, toasts: [] };
    const up = wonComicShow(s, __o), first = fresh; s.time.now = 2000; wonComicSync(s); const mid = fresh; s.time.now = 9000; wonComicSync(s); const last = fresh; wonComicSync(s); wonComicSync(s); const after = fresh;
    const where = s.wonComic.M.where && s.wonComic.M.where.id, convoy = s.wonComic.M.convoy, depth = made.map(o => o.n + o.d).join();
    s.hideCard(); const out = { up, first, mid, last, after, where, convoy, depth, panel: s.panel, gone: gone.join(), left: s.wonComic };
    document = undefined; CINESTILL.ok = null; CINESTILL.sky = null; CINESTILL.worlds = {}; CINESTILL.ships = {}; CINESTILL.glows = {}; WONCOMIC.faces = null;
    return out; })()`);
  if (!(r && r.up)) console.log('    ' + JSON.stringify(r) + ' ' + gs.errors.join(' | '));
  return r.up === true && r.first === 1 && r.mid === 2 && r.last === 3 && r.after === 3 && r.where === 'ceres' && r.convoy === true && r.depth === 'paper200,page201' && r.panel === true && r.gone === 'paper,page' && r.left === null;
})());
check('with the switch off the hook answers false before it looks at anything', (() => { gs.run("location = { search: '?woncomic=0' }"); const r = gs.run("wonComicShow(null, null)"); gs.run("location = { search: '' }"); return r === false; })());
check('nothing was said on the error console (the page\'s game)', gs.errors.length === 0, gs.errors.join(' | '));
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
