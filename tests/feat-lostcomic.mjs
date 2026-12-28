// smoke: Mission lost as a comic page (src/feat_lostcomic.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-lostcomic.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ lostcomic: 'table', cinema: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.lostcomic') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('lostcomic') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.lostcomic')") === 'Mission lost as a comic page' && J("campTuneDefault('lostcomic')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?lostcomic=0' }"); const a = J("campFeatureOn('lostcomic')"); g.run("location = { search: '?lostcomic=1' }"); const b = J("campFeatureOn('lostcomic')"); g.run("location = { search: '' }"); return a === false && b === J("campFeatureOn('cinema')"); })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.lostcomic') === false);
// ---- the page itself (src/lostcomic.js, with src/comickit.js and src/cinestill.js) ----
const gs = nodeGame({ lostcomic: 'table', cinema: 'table', screens: 'table', chatter: 'table' }), S = e => JSON.parse(gs.run(`JSON.stringify(${e}) ?? 'null'`));
gs.run(`
  window.__words = n => { const out = []; (function w(x) { if (!x || typeof x !== 'object') return; if (x.k === 'text' && x.text) out.push(x.text); if (x.k === 'chip' && x.cap && !/^tip/.test(String(x.id))) out.push(x.cap); if (x.k === 'pill') out.push(x.text); (x.kids || []).forEach(w); })(n); return out.map(String).filter(Boolean); };
  window.__C = campNew(1, [], { seed: 5, mission: 0 }); __C.t = 192000; __C.kills = 4;
  window.__chat = [{ who: 'hale', name: 'Hale', text: 'We go again.' }];
  window.__o = { mission: true, level: 1, chat: __chat };
  window.__M = lostComicModel(__C, 'convoy', __o);
  window.__flat = M => [M.head, M.cause, M.reached, M.tipHead, M.stamp].concat(M.stats, M.said ? [M.said.name, M.said.text] : [], M.more.map(l => [l.name, l.text]).flat(), M.keys.map(k => [k.cap, k.word]).flat()).map(String);
  window.__ctx = () => { const texts = [], any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any }), own = { texts, measureText: s => ({ width: String(s).length * 9 }), fillText: s => { texts.push(String(s)); }, createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }) };
    return new Proxy(own, { get: (t, k) => (k in t ? t[k] : any), set: (t, k, v) => { if (k !== 'texts') t['_' + String(k)] = v; return true; } }); };
`);
check('the page says every word, number and key of the lost card (nothing of the card is lost)', (() => {
  const card = S('__words(scrLostModel(__C, "convoy", __o))'), page = S('__flat(__M)').join(' \u0001 '), miss = card.filter(w => page.indexOf(w) < 0);
  if (miss.length) console.log('    missing: ' + miss.join(' | ')); return card.length >= 9 && miss.length === 0;
})());
check('its heading and cause are the card\'s; the keys are the card\'s, in its order: Enter again, Esc the ready room, T the title', S('[__M.head, __M.cause]').join('|') === S('[uiText("scr.card.missionlost"), campLoseLines(__C, "convoy")[0]]').join('|') && S('__M.keys.map(k => k.id)').join() === 'pick,close,title' && S('__M.keys[0].cap') === S("scrChip('pick').k"));
check('Arjun says the lose card\'s own tip, whole, as the voice says it; "how far" is the lose lines\' own line; the two numbers are the card\'s', S('[__M.said.who, __M.said.name, __M.said.text, __M.reached]').join('|') === S('["arjun", uiText("camp.xc.name.arjun"), campLoseLines(__C, "convoy")[2], campLoseLines(__C, "convoy")[1]]').join('|') && S('__M.stats').join('|') === S('[scrClock(192), uiText("scr.card.kills", { n: 4 })]').join('|') && S('__M.tipHead') === S('uiText("scr.card.nexttime")') && S('__M.said.text.length') > 10);
check('the wing\'s exchange is kept as captions under the bubble; a cause with no tip: its first line is the bubble, with no "Next time"; neither: no bubble', S('__M.more.map(l => l.name + l.text)').join() === 'HaleWe go again.' && (() => { const m = S('lostComicModel(__C, "debug", __o)'), n = S('lostComicModel(__C, "debug", { mission: true })'); return m.said.who === 'hale' && m.said.tip === false && m.tipHead === '' && m.more.length === 0 && n.said === null && n.cause.length > 3; })());
check('the stamp\'s words are the content\'s; the first panel shows what was lost: the transport or the cruiser burning, the cruiser whole when nothing was shot', S('__M.stamp') === 'Try again' && S('uiText("lostcomic.stamp")') === 'Try again' && S('[lostComicWhat("convoy"), lostComicWhat("carrier"), lostComicWhat("noore"), lostComicWhat("constructor")].map(w => w.kind + w.side + w.wreck)').join() === 'freighterprotecttrue,carrierfriendtrue,carrierfriendfalse,carrierfriendfalse' && S('__M.lost.kind') === 'freighter');
check('nothing has landed when the page opens; the panels land in the mock\'s order, each larger than life then its own size; the stamp last', (() => {
  const p = t => S(`lostComicPlan(__M, ${t})`), a = p(0), b = p(0.25), c = p(1.15), d = p(2.0), e = p(2.65), f = p(60);
  return a.p1 === 0 && a.p2 === 0 && a.p3 === 0 && a.keys === 0 && a.stamp === 0 && a.live === true && b.p1 > 1 && b.p1 <= 1.3 && b.p2 === 0 && c.p1 === 1 && c.p2 > 1 && c.p3 === 0 && c.say === 0 && d.p3 > 1 && d.stamp === 0 && e.stamp > 1 && e.p3 === 1
    && f.p1 === 1 && f.p2 === 1 && f.p3 === 1 && f.cap === 1 && f.cause === 1 && f.say === 1 && f.keys === 1 && f.stamp === 1 && f.more === 1 && f.live === false;
})());
check('Arjun\'s words are typed as he says them, all of them in the end; the keys\' captions are up within two seconds', (() => { const A = S('LOSTCOMIC.at'), n = S('__M.said.text.length'), p = t => S(`lostComicPlan(__M, ${t}).typed`); return p(A.say) === 0 && p(A.say + 0.5) === Math.floor(0.5 * A.type) && p(A.say + n / A.type + 0.1) === n && p(99) === n && A.keys <= 2; })());
check('the page stops drawing by itself, never before the bubble is typed and the stamp is down', (() => { const e = S('lostComicEnd(__M)'), A = S('LOSTCOMIC.at'), long = S('lostComicEnd({ said: { text: "x".repeat(600) } })'); return e >= A.end && e >= A.stamp && S(`lostComicPlan(__M, ${e}).live`) === false && S(`lostComicPlan(__M, ${e - 0.01}).live`) === true && long > A.say + 600 / A.type; })());
check('no motion wanted: the whole page at once, typed, and it is drawn once', (() => { const q = S('lostComicPlan(__M, 0, true)'); return q.p1 === 1 && q.p3 === 1 && q.keys === 1 && q.stamp === 1 && q.typed === S('__M.said.text.length') && q.burn === 0 && q.live === false; })());
check('drawn at its end the page shows the card\'s words and the stamp; drawn as it opens it shows none', (() => {
  const end = S('(() => { const c = __ctx(); lostComicDraw(c, __M, 60, null); return c.texts; })()').join(' ').toUpperCase(), open = S('(() => { const c = __ctx(); lostComicDraw(c, __M, 0, null); return c.texts; })()');
  const need = S('[__M.head, __M.cause, __M.stamp, __M.stats[0], __M.stats[1], __M.said.name, __M.tipHead, __M.keys[0].word, __M.keys[1].word, __M.keys[2].word, __M.more[0].text].concat(__M.said.text.split(" "), __M.reached.split(" ").slice(0, 3))').filter(Boolean), miss = need.filter(w => end.indexOf(String(w).toUpperCase()) < 0);
  if (miss.length) console.log('    not drawn: ' + miss.join(' | ')); return open.length === 0 && miss.length === 0;
})());
check('in node (no page) the scene\'s hook answers false and touches nothing: the card is drawn as ever', S("(() => { const s = { camp: __C, P: {}, level: 1 }; const r = lostComicShow(s, 'convoy', __o); return [r, Object.keys(s).length, lostComicSync(s), lostComicSync({ lostComic: () => 1 })]; })()").join() === 'false,3,false,false');
check('on a page that can paint, the page goes up in place of the card: its picture, the paper under it, drawn while it moves, and hideCard takes both away', (() => {
  const r = S(`(() => {
    const canvas = () => ({ width: 0, height: 0, getContext: () => __ctx() }); document = { createElement: () => canvas() }; CINESTILL.ok = null; CINESTILL.sky = null;
    const made = [], gone = [], obj = n => { const o = { n, setScrollFactor() { return o; }, setDepth(d) { o.d = d; return o; }, destroy() { gone.push(n); } }; made.push(o); return o; };
    let fresh = 0; const tex = { getContext: () => __ctx(), refresh() { fresh++; } };
    const s = { camp: __C, P: {}, level: 1, time: { now: 1000 }, textures: { exists: () => false, createCanvas: () => tex }, add: { image: () => obj('page'), rectangle: () => obj('paper') }, hideCard() { if (this.card) this.card.forEach(x => x.destroy()); this.card = null; }, toasts: [] };
    const up = lostComicShow(s, 'convoy', __o), first = fresh; s.time.now = 2000; lostComicSync(s); const mid = fresh; s.time.now = 90000; lostComicSync(s); const last = fresh; lostComicSync(s); lostComicSync(s); const after = fresh;
    const depth = made.map(o => o.n + o.d).join(), lost = s.lostComic.M.lost.kind;
    s.hideCard(); const out = { up, first, mid, last, after, depth, lost, panel: s.panel, gone: gone.join(), left: s.lostComic };
    document = undefined; CINESTILL.ok = null; CINESTILL.sky = null; CINESTILL.worlds = {}; CINESTILL.ships = {}; CINESTILL.glows = {}; LOSTCOMIC.bits = null; if (typeof WONCOMIC === 'object') WONCOMIC.faces = null;
    return out; })()`);
  if (!(r && r.up)) console.log('    ' + JSON.stringify(r) + ' ' + gs.errors.join(' | '));
  return r.up === true && r.first === 1 && r.mid === 2 && r.last === 3 && r.after === 3 && r.depth === 'paper200,page201' && r.lost === 'freighter' && r.panel === true && r.gone === 'paper,page' && r.left === null;
})());
check('with the switch off the hook answers false before it looks at anything', (() => { gs.run("location = { search: '?lostcomic=0' }"); const r = gs.run("lostComicShow(null, 'convoy', null)"); gs.run("location = { search: '' }"); return r === false; })());
check('nothing was said on the error console (the page\'s game)', gs.errors.length === 0, gs.errors.join(' | '));
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
