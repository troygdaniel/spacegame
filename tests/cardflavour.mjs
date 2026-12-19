// smoke: the crew's cards with more flavour (play lane only, src/cardflavour.js): ON in the table; ?cardflavour=0 the intro film's cards exactly as they were; on, three cards' captions and Pim's and Noor's own faces, nothing else of the film moved, no new line recorded or listed
// Troy, 18 Dec 2026, by voice: "when showing the characters, have a little bit more character, more flavour... light, easy", "just little touches that don't give it away, but just a hint".
// Run: node tests/cardflavour.mjs   (exit code 1 on a failed check). The pictures are looked at in Chrome by hand; this is the switch, the captions, the clock and the wiring.
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 1200) + ')' : ''}`); } };
const g = nodeGame({ cardflavour: 'table', intro: 'table' });
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const P = e => J(`(() => { ${e} })()`);
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
g.run(`
  window.__at = (q, f) => { const keep = location; location = { search: q }; try { return f(); } finally { location = keep; } };
  window.__off = f => __at('?cardflavour=0', f);
  window.__card = id => introFilmCard({ i: INTROFILM.cards.findIndex(c => c.id === id) });
  window.__ctx = () => { const said = []; const mk = () => new Proxy(function () {}, { get: (t, k) => (k === 'fillText' || k === 'strokeText' ? s => { said.push(String(s)); } : k === 'measureText' ? s => ({ width: String(s).length * 7 }) : k === Symbol.toPrimitive ? () => 0 : k in t ? t[k] : mk()), set: () => true, apply: () => mk() }); return { ctx: mk(), said }; };
`);
const THREE = ['hale', 'pim', 'noor'], NEW = ['cardflavour.hale.b', 'cardflavour.pim.b', 'cardflavour.pim.c', 'cardflavour.noor.b'];

// ---- the switch ----
check('the switch is ON in the play lane\'s table, and the address turns it off and on', J('cardFlavourOn()') === true && J('__off(() => cardFlavourOn())') === false && J(`(CAMP.flags.cardflavour = false, __at('?cardflavour=1', () => cardFlavourOn()))`) === true && J('(CAMP.flags.cardflavour = true, cardFlavourOn())') === true);
check('a node test that has no word of it sees the film\'s own cards (the harness turns it off)', (() => { const g0 = nodeGame({ intro: 'table' }); return g0.run('cardFlavourOn()') === false && g0.run(`introFilmCard({ i: 10 }) === INTROFILM.cards[10]`) === true; })());

// ---- off: exactly as it was ----
check('off: every beat is the film\'s own object, captions and all', J('__off(() => INTROFILM.cards.every((c, i) => introFilmCard({ i }) === c))') === true);
check('off: no card asks for a face of its own', J(`__off(() => ['hale', 'pim', 'noor', 'arjun'].map(id => cardFlavourFace(__card(id), CREWLOOK.TOONS9[1], CREWLOOK.BYID[id])))`).every(x => x === null));

// ---- on: the three cards ----
const on = P(`return ['hale', 'arjun', 'pim', 'noor'].map(id => { const L = __card(id), L0 = INTROFILM.cards.find(c => c.id === id); return { id, same: L === L0, lines: L.lines, old: L0.lines, text: L.lines.map(k => uiText(k)), who: L.who, kind: L.kind, s: L.s, again: __card(id) === L }; })`);
const by = id => on.find(c => c.id === id);
check('on: Hale\'s, Pim\'s and Noor\'s cards have the flavour\'s captions, as many as before', THREE.every(id => !by(id).same && by(id).lines.length === by(id).old.length) && JSON.stringify(by('hale').lines) === JSON.stringify(['intro.11.a', 'cardflavour.hale.b']) && JSON.stringify(by('pim').lines) === JSON.stringify(['intro.13.a', 'cardflavour.pim.b', 'cardflavour.pim.c']) && JSON.stringify(by('noor').lines) === JSON.stringify(['intro.14.a', 'cardflavour.noor.b', 'intro.14.c']), JSON.stringify(on.map(c => c.lines)));
check('on: Arjun\'s card and every other beat are the film\'s own', by('arjun').same && J(`INTROFILM.cards.every((c, i) => ['hale', 'pim', 'noor'].indexOf(c.id) >= 0 || introFilmCard({ i }) === c)`) === true);
check('on: the film\'s own table is not written to (its captions and the narrator\'s list are as recorded)', THREE.every(id => by(id).old.every(k => /^intro\.\d+\.[abc]$/.test(k))) && J('INTROFILM.narr.length') === 41 && J(`INTROFILM.narr.every(k => /^intro\\./.test(k))`) === true);
check('on: the same object every time a card is asked for (the film\'s plan is kept by the beat)', THREE.every(id => by(id).again));
check('the words: the drafts, word for word', JSON.stringify(by('hale').text) === JSON.stringify(['Flies for hire.', 'Grumbles for free. Does not talk about the war.']) && JSON.stringify(by('pim').text) === JSON.stringify(['Pilot, hired by Hale. Twenty-three.', 'Turned down once. Showed up anyway.', 'Stenton is his hero. He will tell you.']) && JSON.stringify(by('noor').text) === JSON.stringify(['Pilot, hired by Hale.', 'Checks every seal twice. Then Pim\'s.', 'Says little about home.']), JSON.stringify(on.map(c => c.text)));
const words = NEW.map(k => J(`uiText('${k}')`));
check('the words: short (14 words at most), and none gives the story away', words.every(t => t.split(/\s+/).length <= 14 && !/admiral|kyle|brother|president|bodyguard|drone|gate|trap|mother/i.test(t)), JSON.stringify(words));
check('Pim\'s hint says he was turned down once, and not by whom or why', /^Turned down once\./.test(words[1]) && !/military|fleet|because|mother/i.test(words[1]));

// ---- the clock: nothing moved ----
const clock = P(`const plan = () => INTROFILM.cards.map((c, i) => { const q = introFilmPlan(introFilmCard({ i }), () => 0); return [q.s, q.at]; }); return { on: plan(), off: __off(plan), secsOn: introFilmSecs(() => 0), secsOff: __off(() => introFilmSecs(() => 0)) };`);
check('the film\'s times are the same with it on and off: every beat\'s length and every caption\'s moment', JSON.stringify(clock.on) === JSON.stringify(clock.off) && clock.secsOn === clock.secsOff, JSON.stringify(clock.on.slice(10, 14)));
check('a film stepped to Pim\'s card shows the new captions in their turn', P(`const st = introFilmNew(() => 0); st.i = INTROFILM.cards.findIndex(c => c.id === 'pim'); st.t = 0; const L = introFilmCard(st), Q = introFilmP(st); st.t = Q.at[2] + 1; return L.lines.map((k, j) => [k, introFilmLineA(st, j) > 0.99]);`).every(x => x[1] === true));

// ---- the voice: old captions are still said, new ones are text only ----
const cat = P(`const c = voicePackCatalogue(); return { lines: c.lines.filter(l => /^cardflavour\\./.test(String(l.key))).length, texts: c.lines.filter(l => ${JSON.stringify(words)}.some(w => String(l.text).indexOf(w) >= 0)).length, silent: c.silent.filter(s => /^cardflavour\\./.test(s.key)).map(s => s.key), un: c.unclassified.filter(k => /^cardflavour\\./.test(k)), narr: c.lines.filter(l => l.source === 'intro.narr').length };`);
check('no new caption is in the voice pack\'s list (nothing is recorded by accident), each is shown only by its own rule, and the narrator\'s 41 are', cat.lines === 0 && cat.texts === 0 && cat.silent.length === NEW.length && cat.un.length === 0 && cat.narr === 41, JSON.stringify(cat));
check('the family rule: cardflavour. is shown only', NEW.every(k => { const f = J(`voicePackFamily('${k}')`); return f && !f.spoken && typeof f.why === 'string' && /cardflavour/.test(f.why); }));
check('a new caption has no clip (no file is asked for), an old one on the same card still has its name said first', P(`voicePackSetIndex({ v: 1, lines: {} }); return ${JSON.stringify(NEW)}.every(k => !introVoiceHit(k));`) === true && J(`introVoiceText('intro.13.a')`) === 'Pim. Pilot, hired by Hale. Twenty-three.' && J(`introVoiceText('intro.11.a')`) === 'Captain Hale. Flies for hire.');
check('with every old caption recorded, a card\'s plan holds the said ones and gives the new ones their written gap', P(`const L = __card('noor'), q = introFilmPlan(L, k => (/^intro\\./.test(k) ? 1.5 : 0)); return q.voiced && q.at.length === 3 && q.at[1] > q.at[0] && q.at[2] > q.at[1] && isFinite(q.s);`) === true);

// ---- the faces ----
const face = P(`const st = CREWLOOK.TOONS9[1]; return ['hale', 'pim', 'noor', 'arjun'].map(id => { const f = cardFlavourFace(__card(id), st, CREWLOOK.BYID[id]); return f ? { id, own: f.p.ex === CREWLOOK.EX[id], tense: f.p.ex === CREWLOOK.EX8[id], cast8: f.st.cast8, hair: JSON.stringify(f.p.hair) === JSON.stringify(CREWLOOK.who(st, CREWLOOK.BYID[id]).hair), stSame: f.st === st } : { id, none: true }; });`);
check('Pim and Noor have the face that is their own (his grin, her raised brow), with the cast\'s own hair; the style itself is not written to', ['pim', 'noor'].every(id => { const f = face.find(x => x.id === id); return f.own && !f.tense && f.cast8 === false && f.hair && !f.stSame; }) && J('CREWLOOK.TOONS9[1].cast8') === true, JSON.stringify(face));
check('Hale keeps his grumpy face and Arjun his own: no face is asked for', face.find(x => x.id === 'hale').none === true && face.find(x => x.id === 'arjun').none === true);
check('Pim\'s own face is the eager one and Hale\'s tense one the grumpy one (the game\'s own tables)', J('CREWLOOK.EX.pim.mouth') === 'grin' && J('CREWLOOK.EX.pim.brow') === 'up' && J('CREWLOOK.EX.noor.brow') === 'one' && J('CREWLOOK.EX8.hale.mouth') === 'flat' && J('CREWLOOK.EX8.hale.brow') === 'stern');
check('the card\'s picture draws with the switch on and off, for each of the four, and writes nothing odd', P(`const run = () => ['hale', 'arjun', 'pim', 'noor'].map(id => { const c = __ctx(); try { INTROART.scenes.card(c.ctx, 1.5, __card(id)); return 'ok'; } catch (e) { return String(e && e.message); } }); return run().concat(__off(run));`).every(x => x === 'ok'));

// ---- the wiring, the content, the notes ----
const tables = src('src/contenttables.js'), md = src('content/text/cardflavour.md');
check('each new key is in the content file and the tables once, with the same words', NEW.every(k => tables.split(`'${k}':`).length === 2 && md.split(`| ${k} |`).length === 2 && md.indexOf(`| ${k} | ${J(`uiText('${k}')`)} |`) >= 0));
check('the film asks in two places and the page loads the file', /cardFlavourCard\(L\)/.test(src('src/introfilm.js')) && /cardFlavourFace\(L, st, p\)/.test(src('src/introfilm.js')) && /<script src="src\/cardflavour\.js"><\/script>/.test(src('index.html')));
check('the table\'s switch says what it is and how to turn it off', /cardflavour: true,\s+\/\/ THE CREW'S CARDS, WITH MORE FLAVOUR[^\n]*\?cardflavour=0/.test(src('src/campaign.js')));

console.log(failed ? `CARDFLAVOUR FAIL (${failed} of ${n})` : `CARDFLAVOUR OK (${n} checks)`);
process.exit(failed ? 1 : 0);
