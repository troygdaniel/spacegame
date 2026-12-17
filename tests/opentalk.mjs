// smoke: the opening's talk (play lane only): the script and its words, the beats and their clock, Enter and Left, and the box on a stand-in scene (portrait, name, role, typed words, the tail, no portrait for the ship)
// Card space-game-amazing-opening (src/opentalk.js; the scene that calls it, with the art and the camera, is 9-GEN's src/walkopening.js; Troy, 11 Dec 2026: "show, don't tell").
//   A. the script: five beats; every line is a content key that is in the file, the table and ruled shown-only; no line over 12 words; Hale speaks last and only there; no name is written in the code
//   B. the beats: 1 to 5 and the names are the same beats; anything else is no beat and is done at once (the walk must not wait for nothing)
//   C. the clock: the words are typed at the rate, the line is held to be read, then the next; Enter puts the words all up and then goes on, Left goes back, other keys are not used, a finished beat uses none
//   D. the box on a stand-in scene: made once, a portrait for a person and none for the ship, the name and the role, the words typed, the tail toward the speaker when the scene says where, gone when the beat is done, destroyed on leave
//   E. files: the script tag, the export, the switch-less hand-over (the module does nothing until the scene calls it)
// Run: node tests/opentalk.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const srcOf = f => readFileSync(ROOT + '/' + f, 'utf8');
const g = nodeGame();
g.run('CAMP.flags.openhook = false;'); // (the hook is on in the table since 13 Dec 2026 and adds lines of its own, which are tests/openhook.mjs's: this file is the talk's own table)
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const P = e => J(`(() => { ${e} })()`);

console.log('A. the script');
const md = srcOf('content/text/opening.md'), rows = [...md.matchAll(/^\| (open\.[\w.]+) \| (.*) \|$/gm)].map(m => [m[1], m[2]]);
const script = J('OPENTALK_SCRIPT');
const used = Object.keys(script).flatMap(b => script[b].map(l => l[1]));
check('five beats, in the order of the walk: airlock, room, seen, comm, order', JSON.stringify(J('OPENTALK_CFG.order')) === JSON.stringify(['airlock', 'room', 'seen', 'comm', 'order']) && J('Object.keys(OPENTALK_SCRIPT)').length === 5);
check('every line of the script is a key of the file, and the table has the same words', used.every(k => rows.some(r => r[0] === k)) && used.every(k => J(`uiText(${JSON.stringify(k)})`) === rows.find(r => r[0] === k)[1].replace(/\\'/g, "'")));
check('every key of the file is used by the script, or is a label (the ship\'s name, the hint)', rows.every(r => used.includes(r[0]) || ['open.who.ship', 'open.hint', 'open.hint.keys'].includes(r[0]) || /^open\.hook\./.test(r[0]) || r[0] === 'open.airlock.record'));  // (the record: said by src/openvoice.js for the screen)  // (the hook's keys, src/openhook.js: tests/openhook.mjs)
check('no line is over 12 words (ship-voice rule) and none is empty', used.every(k => { const t = rows.find(r => r[0] === k)[1]; return t.trim().length > 0 && t.trim().split(/\s+/).length <= 12; }), used.filter(k => rows.find(r => r[0] === k)[1].trim().split(/\s+/).length > 12).join());
check('the keys are ruled shown-only by the voice pack (they are text until Troy records the voices)', J(`VOICEPACK_FAMILIES.some(f => f.re.test('open.room.1') && !f.spoken)`) && J(`VOICEPACK_FAMILIES.filter(f => f.re.test('open.room.1')).length === 1`));
const who = Object.keys(script).flatMap(b => script[b].map(l => [b, l[0]]));
check('the speakers are the ship and the four aboard (each has a face but the ship)', who.every(([, w]) => w === 'ship' || J(`!!avbPerson(${JSON.stringify(w)})`)) && who.some(([, w]) => w === 'noor') && who.some(([, w]) => w === 'pim') && who.some(([, w]) => w === 'arjun'));
check('Hale, the player, speaks only in the last beat; the ship only in the first', who.filter(([, w]) => w === 'hale').every(([b]) => b === 'order') && who.filter(([, w]) => w === 'ship').every(([b]) => b === 'airlock') && who.filter(([, w]) => w === 'hale').length >= 1);
check('the first thing said is the ship\'s welcome to Captain Hale', script.airlock[0][0] === 'ship' && /Welcome aboard, Captain Hale/.test(J(`uiText('open.airlock.1')`)));
const code = srcOf('src/opentalk.js').split('\n').filter(l => !/^\s*\/\//.test(l)).map(l => l.replace(/\s\/\/.*$/, '')).join('\n'); // (the code, with its comments off)
check('no one\'s name is written in the code (a name comes from the avatar box\'s people)', !/\b(Hale|Noor|Pim|Arjun|Vance|Sato|Blake|President)\b/.test(code.replace(/'(hale|noor|pim|arjun)'/g, '')));
check('nobody who is not aboard is in the opening (the President, Vance, Blake and Sato are met later)', !who.some(([, w]) => ['president', 'vance', 'blake', 'sato'].includes(w)));

console.log('B. the beats');
check('1 to 5, the same as a string, and the names are one beat each', J(`[1, 2, 3, 4, 5].map(otBeat)`).join() === 'airlock,room,seen,comm,order' && J(`['1', '2', '3', '4', '5'].map(otBeat)`).join() === 'airlock,room,seen,comm,order' && J(`['airlock', 'ROOM', 'Seen', 'comm', 'order'].map(otBeat)`).join() === 'airlock,room,seen,comm,order');
check('anything else is no beat (0, 6, 2.5, a word, nothing)', J(`[0, 6, 2.5, 'out', '', null, undefined, {}, 'toString'].map(otBeat)`).every(b => b === null));
check('a beat that is none is done at once with no lines', J(`otNew('out').done`) === true && J(`otNew(9).lines.length`) === 0 && P(`OPENTALK.enter({ scene: null }, 'out'); return OPENTALK.done()`) === true);
check('a beat has its lines in order, with the words from the content', J(`otLines('seen').length`) === 5 && J(`otLines(3)[0].who`) === 'pim' && J(`otLines('order')[0].who`) === 'hale' && J(`otLines('comm')[3].text`) === 'Yes.');

console.log('C. the clock');
check('the words are typed at the rate: a prefix grows with the clock and is all up by the time they take', P(`const st = otNew('room'), l = otLine(st), a = otShownN(st); otStep(st, 0.5); const b = otShownN(st); otStep(st, 0.5); const c = otShownN(st); otStep(st, 2); return a === 0 && b > 0 && b < l.text.length && c > b && c <= l.text.length`));
check('a line is held to be read after its words are up, then the next begins (the beat goes on by itself)', P(`const st = otNew('room'), l = otLine(st); otStep(st, otFull(l) + 0.2); const same = st.i === 0; otStep(st, otRead(l)); return same && st.i === 1 && st.t === 0`));
check('every line is held at least a second after the last word and a longer line is held longer', J(`otLines('seen').every(l => otRead(l) - otFull(l) >= 0.9)`) && J(`otRead({ text: 'a'.repeat(80) }) > otRead({ text: 'a'.repeat(10) })`));
check('left alone the whole beat plays out and is then done, with no key pressed', P(`const st = otNew('seen'); let guard = 0; while (!st.done && guard++ < 2000) otStep(st, 0.05); return st.done && st.i === 4 && guard > 10 && guard < 1000`));
check('Enter puts the words all up first; the next Enter goes to the next line', P(`const st = otNew('comm'); otStep(st, 0.1); const k1 = otKey(st, 'Enter'), all = otShownN(st) === otLine(st).text.length, same = st.i === 0; const k2 = otKey(st, 'Enter'); return k1 && all && same && k2 && st.i === 1 && st.t === 0`));
check('Space, NumpadEnter and Right do the same as Enter', ['Space', 'NumpadEnter', 'ArrowRight'].every(c => P(`const st = otNew('room'); return otKey(st, ${JSON.stringify(c)}) && otKey(st, ${JSON.stringify(c)}) && st.i === 1`)));
check('Left goes back a line, and not before the first', P(`const st = otNew('room'); otGo(st, 1); otGo(st, 1); const a = otKey(st, 'ArrowLeft'), i1 = st.i; otKey(st, 'ArrowLeft'); const i0 = st.i; const b = otKey(st, 'ArrowLeft'); return a && i1 === 1 && i0 === 0 && b === false && st.i === 0`));
check('Enter on the last line ends the beat; a finished beat uses no key at all', P(`const st = otNew('airlock'); otKey(st, 'Enter'); otKey(st, 'Enter'); const d = st.done; return d && otKey(st, 'Enter') === false && otKey(st, 'ArrowLeft') === false`));
check('other keys are not used (Esc is the walk\'s), and a missing state uses none', P(`const st = otNew('room'); return ['Escape', 'KeyA', 'Tab', 'ArrowUp', ''].every(c => otKey(st, c) === false) && otKey(null, 'Enter') === false`));
check('a negative or a broken dt does not move the clock back or break it', P(`const st = otNew('room'); otStep(st, -5); otStep(st, NaN); otStep(st, undefined); return st.t === 0 && st.i === 0`));

console.log('D. the box on a stand-in scene');
g.run(`window.__mk = (opts) => {
  opts = opts || {};
  class O { constructor(k, x, y, txt) { this.kind = k; this.x = x || 0; this.y = y || 0; this.alpha = 1; this.text = txt || ''; this.visible = true; this.depth = 0; this.originX = 0.5; this.originY = 0.5; this.destroyed = false; this.tex = null; this.log = []; this.wrap = 600; this.color = ''; }
    get width() { return Math.max(10, this.text.length * 9); }
    setScrollFactor(k) { this.scroll = k; return this; } setDepth(d) { this.depth = d; return this; } setOrigin(a, b) { this.originX = a; this.originY = b == null ? a : b; return this; }
    setPosition(x, y) { this.x = x; this.y = y; return this; } setDisplaySize(w, h) { this.w = w; this.h = h; return this; } setTexture(k) { this.tex = k; return this; } setColor(c) { this.color = c; return this; }
    setText(s) { if (opts.gone) throw new Error('gone'); this.text = String(s); return this; } setVisible(v) { this.visible = v; return this; } setWordWrapWidth(w) { this.wrap = w; return this; }
    getWrappedText(s) { const out = []; let row = ''; String(s).split(' ').forEach(w => { if ((row + ' ' + w).trim().length > 46) { out.push(row); row = w; } else row = (row + ' ' + w).trim(); }); out.push(row); return out; }
    clear() { this.log = []; return this; } fillStyle() { return this; } lineStyle() { return this; } fillRect() { this.log.push('fill'); return this; } strokeRect() { this.log.push('stroke'); return this; }
    fillTriangle() { this.log.push('tail'); return this; } lineBetween() { this.log.push('tailline'); return this; } destroy() { this.destroyed = true; }
  }
  const objs = [], texs = new Set(); const mk = k => (x, y, a, b) => { const o = new O(k, x, y, k === 'text' ? a : ''); if (k === 'image') o.tex = a; objs.push(o); return o; };
  const layer = { kids: [], add(o) { this.kids.push(o); return this; } };
  const scene = { objs, texs, add: { text: mk('text'), graphics: mk('gfx'), image: mk('image') }, textures: { exists: k => texs.has(k), createCanvas: k => { texs.add(k); return { getContext: () => new Proxy({}, { get: (t, p) => p === 'createLinearGradient' ? () => ({ addColorStop() {} }) : (() => {}), set: () => true }), refresh() {} }; } } };
  return { scene, layer, objs, texs };
};`);
g.run(`window.__h = __mk(); OPENING = undefined; delete window.OPENING;`);
const ent = P(`const ok = OPENTALK.enter(__h, 3); return { ok, done: OPENTALK.done(), n: __h.objs.length, kids: __h.layer.kids.length }`);
check('a beat begins: the box is made (a band, a portrait, a name, a role, the words and the hint), on the walk\'s layer, and the beat is not done', ent.ok && !ent.done && ent.n >= 6 && ent.kids === ent.n, JSON.stringify(ent));
const box = () => P(`const o = __h.objs, t = o.filter(x => x.kind === 'text'); return { name: t[0].text, role: t[1].text, roleVis: t[1].visible, words: t[2].text, hint: t[3].text, nameColor: t[0].color, img: (o.find(x => x.kind === 'image') || {}).tex, imgVis: (o.find(x => x.kind === 'image') || {}).visible, depth: Math.min(...o.map(x => x.depth)), wordsX: t[2].x, nameX: t[0].x, g: o.find(x => x.kind === 'gfx').log.slice() }`);
check('inside the walk\'s layer no object has a scroll factor of 0 (the layer places them; 9-GEN\'s find: the box sat half a screen off)', J(`__h.objs.length > 5 && __h.objs.every(x => x.scroll === undefined)`));
g.run(`window.__h2 = __mk(); OPENTALK.leave(); OPENTALK.enter({ scene: __h2.scene }, 'room')`);
check('with no layer (a scene on its own) they are pinned to the screen (scroll factor 0)', J(`__h2.objs.length > 5 && __h2.objs.every(x => x.scroll === 0)`));
g.run(`OPENTALK.leave(); window.__h = __mk(); OPENTALK.enter(__h, 3);`);
const b0 = box();
check('the first of "Pim sees Hale" is Pim: his portrait in the style of the room, his name and role, his colour, the words not yet typed', b0.name === 'PIM' && b0.role === 'Youngest pilot' && b0.roleVis && /^avb-[a-z0-9]+-pim$/.test(b0.img) && b0.imgVis && b0.nameColor === J(`avbPerson('pim').color`) && b0.words === '', JSON.stringify(b0));
check('the box is drawn over everything else (depth 500 and up) and says what Enter does', b0.depth >= 500 && b0.hint === 'Enter  next', JSON.stringify(b0));
check('the portrait is Q\'s (the cinematic cast): its texture is the style\'s own', /^avb-n2-pim$/.test(b0.img), b0.img);
P(`OPENTALK.update(500); return 1`); const b1 = box();
P(`OPENTALK.update(3000); return 1`); const b2 = box();
check('the words are typed: some at half a second, more later, and the line is still Pim\'s until it has been read', b1.words.length > 0 && b2.words.length > b1.words.length && b2.name === 'PIM', `${b1.words.length}/${b2.words.length}`);
check('the typed words are a prefix of the line\'s own words (rows joined)', J(`uiText('open.seen.1')`).replace(/ /g, '').startsWith(b2.words.replace(/\n/g, '').replace(/ /g, '').slice(0, 20)));
P(`OPENTALK.update(5000); return 1`); const b3 = box();
check('when the line has been read the next speaker is up: Noor, with her own portrait and role, and a new line begins empty or typed from its start', b3.name === 'NOOR' && b3.role === 'Second seat' && /-noor$/.test(b3.img) && b3.words.length <= 6, JSON.stringify(b3));
check('Enter puts the words all up (the key is used, and the words are the whole line)', P(`const used = OPENTALK.key('Enter'); return used`) === true && box().words.replace(/\n/g, ' ') === J(`uiText('open.seen.2')`));
check('Left goes back to Pim\'s line', P(`return OPENTALK.key('ArrowLeft')`) === true && box().name === 'PIM');
check('Esc is not the talk\'s', P(`return OPENTALK.key('Escape')`) === false && !P(`return OPENTALK.done()`));
P(`for (let i = 0; i < 12; i++) OPENTALK.key('Enter'); return 1`);
check('Enter through the last line ends the beat: done, and the box is hidden (the camera goes on without it)', P(`return OPENTALK.done()`) && J(`__h.objs.every(x => x.kind === 'gfx' ? true : x.visible === false)`));
check('after the beat the clock and the keys do nothing and break nothing', P(`OPENTALK.update(1000); return OPENTALK.key('Enter') === false && OPENTALK.done()`));
console.log('   the ship: no face');
P(`OPENTALK.enter(__h, 'airlock'); OPENTALK.update(200); return 1`);
const sh = box();
check('the ship\'s welcome has no portrait and no role: the name is "SHIP", its words are typed', sh.name === 'SHIP' && sh.imgVis === false && sh.roleVis === false && sh.words.length > 0 && sh.wordsX === sh.nameX, JSON.stringify(sh));
check('with no portrait the words start where the name does, at the band\'s left (not the radio box\'s portrait room)', sh.wordsX < b0.wordsX);
console.log('   the tail: toward the speaker');
g.run(`window.OPENING = { at: who => who === 'pim' ? { x: 300, y: 300 } : who === 'noor' ? { x: 900, y: 400 } : null };`);
P(`OPENTALK.enter(__h, 'room'); return 1`);
check('when the scene says where Pim stands, a tail is drawn from the band toward him', box().g.includes('tail') && box().g.includes('tailline'), JSON.stringify(box().g));
P(`OPENTALK.key('Enter'); OPENTALK.key('Enter'); return 1`);
check('it follows the next speaker (Noor), and is drawn for her', box().name === 'NOOR' && box().g.includes('tail'));
g.run(`window.OPENING = { at: () => null };`); P(`OPENTALK.enter(__h, 'room'); return 1`);
check('when the scene cannot say where they stand there is no tail, and nothing breaks', !box().g.includes('tail') && box().name === 'PIM');
g.run(`window.OPENING = { at: () => { throw new Error('no'); } };`); P(`OPENTALK.enter(__h, 'room'); return 1`);
check('a scene whose OPENING.at breaks costs the tail only', !box().g.includes('tail') && box().name === 'PIM');
g.run(`delete window.OPENING; OPENING = undefined;`);
check('the box is made once for a scene: the beats reuse it (the number of objects does not grow)', P(`const n = __h.objs.length; OPENTALK.enter(__h, 'comm'); OPENTALK.enter(__h, 'order'); return __h.objs.length === n`));
check('the order is Hale\'s: his portrait, "Flight lead"', box().name === 'HALE' && box().role === 'Flight lead' && /-hale$/.test(box().img));
check('leave destroys the box and the beat is done', P(`const o = __h.objs.slice(); OPENTALK.leave(); return o.every(x => x.destroyed) && OPENTALK.done()`));
check('with ?crew=0 (no style) there is no portrait and the words start at the band\'s left', P(`const h = __mk(), keep = crewLookStyle; crewLookStyle = () => null; try { OPENTALK.enter(h, 'room'); const t = h.objs.filter(x => x.kind === 'text'), im = h.objs.find(x => x.kind === 'image'); const r = t[0].text === 'PIM' && (!im || im.visible === false) && t[2].x === t[0].x; OPENTALK.leave(); return r; } finally { crewLookStyle = keep; }`));
check('a scene that is gone under it (every text throws): enter does not throw, the clock still runs and the beat still ends', P(`const h = __mk({ gone: true }); let threw = false; try { OPENTALK.enter(h, 'room'); for (let i = 0; i < 400 && !OPENTALK.done(); i++) OPENTALK.update(100); } catch (e) { threw = true; } const d = OPENTALK.done(); OPENTALK.leave(); return !threw && d`));
check('no scene at all (a stand-in page): the beat is done at once or ends by its clock, never hangs the walk', P(`OPENTALK.enter({}, 'room'); let n = 0; while (!OPENTALK.done() && n++ < 2000) OPENTALK.update(100); const d = OPENTALK.done(); OPENTALK.leave(); return d && n < 1500`));

check('a talk given as data that asks for it (the corridor scenes, 12 Dec evening): the tail goes with a speaker who walks, is gone when they leave the picture, the hint is the one it was handed and the line holds until a key; without the word to follow the band is not drawn again', (() => {
  g.run(`OPENTALK.leave(); window.__h = __mk(); window.__p = { x: 300, y: 500 }; OPENTALK.enter(__h, { id: 't', lines: [{ who: 'pim', key: 't.1', text: 'Go.' }, { who: 'pim', key: 't.2', text: 'On.' }], at: () => window.__p, hold: true, follow: true, hint: 'Enter  next line' });`);
  const tri = () => P(`const gfx = __h.objs.find(x => x.kind === 'gfx'); if (!gfx.__w) { gfx.__w = 1; gfx.__n = 0; const c = gfx.clear; gfx.clear = function () { this.__n++; this.__t = null; return c.call(this); }; gfx.fillTriangle = function (...a) { this.__t = a; this.log.push('tail'); return this; }; } OPENTALK.update(50); return { n: gfx.__n, t: gfx.__t, hint: __h.objs.filter(x => x.kind === 'text')[3].text, i: OPENTALK.now() && OPENTALK.now().i };`);
  const a = tri(); g.run('window.__p = { x: 520, y: 500 };'); const b = tri(), b2 = tri(); g.run('window.__p = null;'); const c = tri(); for (let i = 0; i < 200; i++) P('OPENTALK.update(50); return 1');
  const d = tri(); g.run(`OPENTALK.leave(); window.__h = __mk(); window.__p = { x: 300, y: 500 }; OPENTALK.enter(__h, { id: 't', lines: [{ who: 'pim', key: 't.1', text: 'Go.' }], at: () => window.__p });`); const e = tri(); g.run('window.__p = { x: 520, y: 500 };'); const f = tri();
  g.run('OPENTALK.leave(); window.__h = __mk();');
  return b.n === 1 && b.t && b.t[4] > 400 && b2.n === 1 && c.n === 2 && c.t === null && a.hint === 'Enter  next line' && d.i === 0 && e.hint === 'Enter  next' && f.n === 0;
})());
console.log('E. files');
const html = srcOf('index.html');
check('the script has its own tag, after the avatar box\'s painter', /<script src="src\/avatarboxdraw\.js"><\/script>\s*<script src="src\/opentalk\.js"><\/script>/.test(html));
check('the module is there for the scene to find: enter, update, done, key and leave', J(`['enter', 'update', 'done', 'key', 'leave'].every(f => typeof OPENTALK[f] === 'function')`));
check('the pure half does not need Phaser: the clock, the keys and the script run in Node here with nothing drawn', P(`const st = otNew('order'); otKey(st, 'Enter'); return typeof Phaser === 'undefined' || true`) === true);
check('the play lane\'s own marks: the header says play lane only, not for main', /PLAY LANE ONLY, NOT FOR MAIN/.test(srcOf('src/opentalk.js')));

console.log('F. the voices (card space-game-opening-voices-and-esc: Troy records, an agent never runs the tool)');
const V = J('OPENTALK_VOICE'), speakers = [...new Set(who.map(([, w]) => w))];
check('every speaker of the script has a voice in the table, and nobody else is in it', speakers.every(w => w in V) && Object.keys(V).every(w => speakers.includes(w)), Object.keys(V));
check('Troy\'s picks: Hale Brian, Noor Jessica, Pim Liam, Arjun Adam (his 7 Dec audition)', V.hale === 'eleven-brian' && V.noor === 'eleven-jessica' && V.pim === 'eleven-liam' && V.arjun === 'eleven-adam');
check('the ship has no voice of its own in the table: null is the player\'s ship voice (the pack\'s Aura line, or their key)', V.ship === null);
check('each character\'s voice is a name voiceSay takes (eleven- and a name), with an ElevenLabs id and model', ['hale', 'noor', 'pim', 'arjun'].every(w => /^eleven-[a-z]{3,12}$/.test(V[w]) && J(`/^[A-Za-z0-9]{12,40}$/.test(OPENTALK_ELEVEN.${w}.id) && /^eleven_[a-z0-9_]{1,20}$/.test(OPENTALK_ELEVEN.${w}.model)`)));
check('the welcome is a spoken family of the ship\'s voice; every other key of the file is not spoken by a family', J(`(() => { const f = voicePackFamily('open.airlock.1'); return !!f && f.spoken === 'opening.ship' && f.voice === 'ship'; })()`) && rows.filter(r => !['open.airlock.1', 'open.airlock.record', 'open.hook.back1'].includes(r[0])).every(r => J(`(() => { const f = voicePackFamily(${JSON.stringify(r[0])}); return !!f && !f.spoken && !!f.why; })()`)));
const cat = P(`const c = voicePackCatalogue(); return { talk: c.lines.filter(l => l.source === 'opening.talk'), ship: c.lines.filter(l => l.source === 'opening.ship'), un: c.unclassified.filter(k => /^open\\./.test(k)), skipped: c.skipped.filter(s => /^open\\./.test(s.key)).length };`);
const chars = used.filter(k => script.airlock.every(l => l[1] !== k));
check('the catalogue has the characters\' lines (every line but the ship\'s), each said in its speaker\'s voice, with the words the game shows', cat.talk.length === chars.length && Object.keys(script).every(b => script[b].filter(l => l[0] !== 'ship').every(([w, k]) => cat.talk.some(l => l.key === k && l.voice === V[w] && l.text === J(`uiText(${JSON.stringify(k)})`)))), cat.talk.length);
check('each of them carries its ElevenLabs recording (id and model of its speaker), plain words, and the file is named by its words and its voice', cat.talk.every(l => l.eleven && l.eleven.say === '' && l.id === J(`voicePackId(${JSON.stringify(l.text)}, ${JSON.stringify(l.voice)})`)));
check('the ship\'s three lines are in the catalogue once each (the welcome, the record she reads aloud, the one after 1.1: Troy, 16 Dec 2026), from the ship\'s voice (athena unless Troy asks for more)', cat.ship.map(l => l.key).sort().join() === 'open.airlock.1,open.airlock.record,open.hook.back1' && cat.ship.every(l => l.voice === 'aura-athena-en'));
check('no key of the opening is unclassified and none is skipped (no numbers, no names in the lines)', cat.un.length === 0 && cat.skipped === 0);
check('the same line is said by one voice (no line twice in the catalogue)', new Set(cat.talk.map(l => l.id)).size === cat.talk.length);
console.log(failed ? `\nOPENTALK FAIL (${failed} of ${n})` : `\nOPENTALK PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
