// smoke: the avatar box and meet-the-crew (play lane only): who has a face, the box's rectangles, the plain text reveal, and the four cards of the intro with their keys
// Card space-game-meet-the-crew (src/avatarbox.js the rules; Troy, 10 Dec 2026: "top-down is not enough", the crew should be seen).
//   A. who: the eight people have a portrait and a role, a voice with no face (the miner, the mercenaries) has none, the intro is the four aboard and not the President
//   B. the box: its rectangles sit on the 1280 by 720 picture for both heights of the band, the portrait is a square at the left, the words are right of it and inside the band
//   C. the reveal: a line's words are all up before its voice ends, never slower than the floor, never a flash, and a shown prefix is a prefix
//   D. the intro: the four cards in order, Enter finishes a card's words then goes on, Left goes back, Esc skips, the last Enter ends it, a finished moment ignores keys
//   E. files: the pure half has no Phaser and no page, it has its own script tag, the flags are in the table
// Run: node tests/avatarbox.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const srcOf = f => readFileSync(ROOT + '/' + f, 'utf8');
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. who');
const ids = ['Hale', 'Noor', 'Pim', 'Arjun', 'Vance', 'Sato', 'Blake', 'President'];
const who = J(`(${JSON.stringify(ids)}).map(w => { const id = avbWho(w), p = id && avbPerson(id); return [w, id, p && p.name, p && p.role, p && p.color, p && p.intro, !!(id && CREWLOOK.BYID[id])]; })`);
check('the eight people each have an id, a name, a role and a colour', who.every(r => r[1] && r[2] && r[3] && /^#[0-9a-f]{6}$/i.test(r[4])), JSON.stringify(who));
check('every one of them is drawn by the crew look module (a portrait exists)', who.every(r => r[6]));
check('the colours are the radio scenes\' own', J(`${JSON.stringify(ids)}.every(w => avbPerson(avbWho(w)).color === M1SCENE.color[w])`));
const nofaces = J(`['Miner', 'Mercs', 'Foreman', 'Ceres', 'Raider', '', null, undefined, 'hale', 'toString', '__proto__'].map(avbWho)`);
check('a voice with no face (and a name spelt wrong, and a name from Object) has none', nofaces.every(v => v === null), JSON.stringify(nofaces));
check('the intro is the four aboard, in order: Hale, Noor, Pim, Arjun; the President is not in it', JSON.stringify(who.filter(r => r[5]).map(r => r[0])) === JSON.stringify(['Hale', 'Noor', 'Pim', 'Arjun']));
check('the four of the intro have one short line each; the others have none (they are met when they speak)', J(`AVBOX.intro.every(i => avbPerson(i).line.length > 8 && avbPerson(i).line.length <= 70) && ['vance', 'sato', 'blake', 'president'].every(i => avbPerson(i).line === '')`));
check('the President is not named in the first mission\'s intro, nor is her role told (the turn of Mission 1)', !J(`AVBOX.intro.some(i => /president/i.test(avbPerson(i).line + avbPerson(i).role))`));

console.log('B. the box');
const lays = J(`[134, 700 - 60 - 8 - 48].map(sy => avbLayout(1280, 720, sy))`);
check('every rectangle is inside the picture for the high band and the low one', lays.every(L => L.band.x - L.band.w / 2 >= 0 && L.band.x + L.band.w / 2 <= 1280 && L.band.y - L.band.h / 2 >= 0 && L.band.y + L.band.h / 2 <= 720), JSON.stringify(lays[1].band));
check('the portrait is a frame the crew look\'s shape (220 by 270) at the left of the band, inside it', lays.every(L => L.portrait.h > 60 && Math.abs(L.portrait.w / L.portrait.h - 220 / 270) < 0.02 && L.portrait.x - L.portrait.w / 2 >= L.band.x - L.band.w / 2 && L.portrait.x + L.portrait.w / 2 <= L.band.x + L.band.w / 2 && L.portrait.y - L.portrait.h / 2 >= L.band.y - L.band.h / 2 && L.portrait.y + L.portrait.h / 2 <= L.band.y + L.band.h / 2));
check('the name, the role and the words start right of the portrait, and the words end inside the band', lays.every(L => L.name.x > L.portrait.x + L.portrait.w / 2 && L.words.x > L.portrait.x + L.portrait.w / 2 && L.words.x + L.words.w <= L.band.x + L.band.w / 2 && L.words.w > 400));
check('the radio icon sits between the portrait and the name, on the name\'s row', lays.every(L => L.icon.x > L.portrait.x + L.portrait.w / 2 + 3 && L.icon.x < L.name.x && L.icon.y === L.name.y));
check('the words sit under the name inside the band', lays.every(L => L.words.y > L.name.y && L.words.y < L.band.y + L.band.h / 2));

console.log('C. the reveal');
const rate = J(`({ short: avbRate(10, 5), long: avbRate(200, 2), mid: avbRate(60, 4), nodur: avbRate(30, 0), zero: avbRate(0, 3), junk: avbRate('x', null) })`);
check('a short line over a long voice goes at the floor, a long line over a short voice at the ceiling, never a flash', rate.short === 26 && rate.long === 90, JSON.stringify(rate));
check('a middle line is all up before its voice ends (82% of its time)', 60 / rate.mid <= 4 * 0.83, JSON.stringify(rate));
check('no duration, no length and a bad value give a number inside the floor and the ceiling', [rate.nodur, rate.zero, rate.junk].every(v => v >= 26 && v <= 90));
const sh = J(`({ a: avbShown('Hello there', 5), b: avbShown('Hello', 99), c: avbShown('Hello', -3), d: avbShown(null, 4), e: avbShown('Hello', 2.9), f: avbShown('Hello', 'x') })`);
check('a shown prefix is a prefix; too many is all; none or less is nothing; a fraction rounds down', sh.a === 'Hello' && sh.b === 'Hello' && sh.c === '' && sh.d === '' && sh.e === 'He' && sh.f === '', JSON.stringify(sh));

console.log('D. the intro');
g.run(`window.__i = avbIntroNew()`);
const I = e => J(`(() => { const st = window.__i; ${e} })()`);
check('four cards in order, on the first, nothing done', JSON.stringify(I(`return { c: st.cards.map(c => c.id), i: st.i, done: st.done }`)) === JSON.stringify({ c: ['hale', 'noor', 'pim', 'arjun'], i: 0, done: null }));
check('a card whose words are not all up: Enter puts them all up, and does not move on', (() => { const r = I(`avbIntroStep(st, 0.1); const k = avbIntroKey(st, 'Enter'); return { k, i: st.i, full: avbIntroN(st) >= avbIntroCard(st).line.length }`); return r.k.used && !r.k.moved && r.i === 0 && r.full; })());
check('then Enter goes to the next card and its clock starts again', (() => { const r = I(`const k = avbIntroKey(st, 'Enter'); return { k, i: st.i, t: st.t }`); return r.k.moved && r.i === 1 && r.t === 0; })());
check('Left goes back with the card\'s words all up; Left on the first stays', (() => { const r = I(`const a = avbIntroKey(st, 'ArrowLeft'); const i1 = st.i; const b = avbIntroKey(st, 'ArrowLeft'); return { a, i1, b, i: st.i, full: avbIntroN(st) >= avbIntroCard(st).line.length }`); return r.a.moved && r.i1 === 0 && !r.b.moved && r.i === 0 && r.full; })());
check('the clock is held to a tenth of a second a frame (a stall does not skip the words)', I(`st.t = 0; avbIntroStep(st, 5); return st.t`) <= 0.1 + 1e-9);
check('Enter through every card (finish the words, then go on) ends the moment with "end"', (() => { const r = I(`for (let k = 0; k < 20 && !st.done; k++) avbIntroKey(st, 'Enter'); return { done: st.done, i: st.i }`); return r.done === 'end' && r.i === 3; })());
check('a finished moment ignores every key', (() => { const r = I(`const k = avbIntroKey(st, 'Enter'), e = avbIntroKey(st, 'Escape'); return { k, e, done: st.done, i: st.i }`); return !r.k.used && !r.e.used && r.done === 'end' && r.i === 3; })());
g.run(`window.__i = avbIntroNew()`);
check('Esc skips the whole moment with "skip" from any card, and a stray key is not used', (() => { const r = I(`const s = avbIntroKey(st, 'KeyQ'); avbIntroKey(st, 'Enter'); avbIntroKey(st, 'Enter'); const e = avbIntroKey(st, 'Escape'); return { s, e, done: st.done }`); return !r.s.used && r.e.used && r.done === 'skip'; })());
check('a moment with no one in it (no ids, or ids nobody knows) has no cards and every key does nothing', (() => { const r = J(`(() => { const st = avbIntroNew(['nobody', 'vance']); const k = avbIntroKey(st, 'Enter'); return { n: st.cards.length, used: k.used, done: st.done }; })()`); return r.n === 0 && !r.used && r.done === null; })());
check('a bad state is no state: every call is safe', J(`(() => { try { avbIntroKey(null, 'Enter'); avbIntroStep(undefined, 1); return avbIntroDone(null) === false && avbIntroCard(null) === null && avbIntroN(null) === 0; } catch (e) { return false; } })()`));

console.log('D2. the painter on a stand-in scene');
g.run(`location = { search: '?talkfoot=0' }`); // (17 Dec 2026: over the flight the box stands at the foot of the screen now, tests/talkfoot.mjs; these checks are of its old place at the top, which ?talkfoot=0 keeps)
g.run(`window.__mk = () => {
  class O { constructor(k, x, y, txt) { this.kind = k; this.x = x || 0; this.y = y || 0; this.alpha = 1; this.text = txt || ''; this.originX = 0.5; this.originY = 0.5; this.displayWidth = 100; this.displayHeight = 50; this.destroyed = false; this.style = { wordWrapWidth: 780 }; this.align = 'center'; this.tex = null; this.log = []; }
    get width() { return Math.max(10, this.text.length * 9); }
    setScrollFactor() { return this; } setDepth(d) { this.depth = d; return this; } setAlpha(a) { this.alpha = a; return this; } setOrigin(a, b) { this.originX = a; this.originY = b == null ? a : b; return this; }
    setPosition(x, y) { this.x = x; this.y = y; return this; } setDisplaySize(w, h) { this.displayWidth = w; this.displayHeight = h; return this; } setText(s) { this.text = String(s); return this; } setColor() { return this; }
    setAlign(a) { this.align = a; return this; } setWordWrapWidth(w) { this.style.wordWrapWidth = w; return this; } setTexture(k) { this.tex = k; return this; }
    getWrappedText(s) { const out = []; let row = ''; String(s).split(' ').forEach(w => { if ((row + ' ' + w).trim().length > 40) { out.push(row); row = w; } else row = (row + ' ' + w).trim(); }); out.push(row); return out; }
    clear() { this.log = []; return this; } fillStyle() { return this; } fillRect() { this.log.push('fill'); return this; } lineStyle() { return this; } strokeRect() { this.log.push('stroke'); return this; }
    setScale(k) { this.scale = k; return this; } setVisible(v) { this.visible = v; return this; } setFillStyle() { return this; }
    destroy() { this.destroyed = true; }
  }
  const objs = []; const mk = k => (x, y, a, b, c, d) => { const o = new O(k, x, y, k === 'text' ? b : ''); if (k === 'image') o.tex = a; objs.push(o); return o; };
  const texs = new Set();
  return { objs, texs, add: { rectangle: mk('rect'), text: mk('text'), graphics: mk('gfx'), image: mk('image') }, textures: { exists: k => texs.has(k), createCanvas: k => { texs.add(k); return { getContext: () => new Proxy({}, { get: (t, p) => p === 'createLinearGradient' ? () => ({ addColorStop() {} }) : (() => {}), set: () => true }), refresh() {} }; } }, camp: {} };
};`);
const P = e => J(`(() => { ${e} })()`);
g.run(`CAMP.flags.avatarbox = true; window.__sc = __mk(); window.__def = { lines: [{ who: 'Hale', text: 'Pim, we are on the clock, so fly it the way you were taught and not the way you want.' }, { who: 'Mercs', text: 'Hand over the freighter.' }, { pause: 1 }, { who: 'Pim', text: 'Copy.' }], id: 'x' }; window.__S = null;`);
check('the scene starts and the painter has made its portrait objects', P(`const ok = m1sceneStart(__sc, __def); __S = __sc.m1s; return ok && !!__S.av && __S.av.on === false && !!__S.av.role && !!__S.av.g`));
P(`__S.t = 0; __S.cur = null; m1sceneBegin(__sc, __S, __S.lines[0], false); return 1`);
const a1 = P(`const S = __S, L = S.av.L; return { on: S.av.on, bandW: S.band.displayWidth, bandX: S.band.x, nameOx: S.name.originX, nameX: S.name.x, txtOx: S.txt.originX, txtX: S.txt.x, txtAlign: S.txt.align, wrap: S.txt.style.wordWrapWidth, wantNameX: L.name.x, wantWordsX: L.words.x, wantWrap: L.words.w, img: S.av.img && S.av.img.tex, role: S.av.role.text, txt: S.txt.text, len: S.av.len, rolex: S.av.role.x }`);
check('a speaker with a face: the band is wider, the name and the words sit at the left of the box, the words wrap to the room beside the portrait', a1.on && a1.bandW === 920 && a1.nameOx === 0 && a1.nameX === a1.wantNameX && a1.txtOx === 0 && a1.txtX === a1.wantWordsX && a1.txtAlign === 'left' && a1.wrap === a1.wantWrap, JSON.stringify(a1));
check('the portrait is the person\'s, the role is told after the name, and the words wait to be typed', /^avb-[a-z0-9]+-hale$/.test(a1.img) && a1.role === 'Flight lead' && a1.rolex > a1.nameX + 20 && a1.txt === '' && a1.len > 40, JSON.stringify(a1));
const tx = e => P(`const S = __S; ${e}; avbFrame(__sc, S, 0.016); return { txt: S.txt.text, full: S.av.full, a: S.av.img.alpha, ra: S.av.role.alpha }`);
const t0 = tx(`S.cur.startT = 0; S.t = 0.5`), t1 = tx(`S.t = 1.0`), t2 = tx(`S.t = 99`);
check('the words are typed: a prefix of the whole at half a second, longer at one second, the whole at the end', t0.txt.length > 0 && t0.full.startsWith(t0.txt) && t1.txt.length > t0.txt.length && t1.full.startsWith(t1.txt) && t2.txt === t2.full, `${t0.txt.length}/${t1.txt.length}/${t2.txt.length} of ${t2.full.length}`);
check('the typed words are on the rows they will end on (the wrapped rows are joined with newlines before they are typed)', t2.full.includes('\n') && t0.full.split('\n').length === t2.full.split('\n').length);
check('while it is on, the portrait and the role are showing', t2.a === 1 && t2.ra === 1);
P(`S = __S; S.t = 0; S.cur.startT = 0; S.av.shown = -1; S.txt.setText(''); return 1`);
check('held (the pause, Space): every word is up at once', tx(`S.held = true`).txt === t2.full);
P(`__S.held = false; m1sceneBegin(__sc, __S, __S.lines[0], false, true); return 1`);
check('a line the pause stepped to (silent) has all its words up from the start', P(`return __S.txt.text === __S.av.full && __S.av.len > 0`));
const ico = P(`const a = avbIconX(__S); return a`);
check('the radio icon goes between the portrait and the name', ico && ico.x > 0 && ico.x < a1.nameX);
P(`__S.t = 3; __S.cur = null; m1sceneBegin(__sc, __S, __S.lines[1], false); return 1`);
const a2 = P(`const S = __S; avbFrame(__sc, S, 0.016); return { on: S.av.on, oldW: S.av.old.band.w, bandW: S.band.displayWidth, bandX: S.band.x, nameOx: S.name.originX, nameX: S.name.x, txtOx: S.txt.originX, txtX: S.txt.x, txtAlign: S.txt.align, wrap: S.txt.style.wordWrapWidth, imgA: S.av.img.alpha, roleA: S.av.role.alpha, txt: S.txt.text, icon: avbIconX(S) }`);
check('the next voice has no face (the mercenaries): the old band is back, centred, and the portrait is gone', !a2.on && a2.bandW === a2.oldW && a2.bandW !== 920 && a2.bandX === 640 && a2.nameOx === 0.5 && a2.nameX === 640 && a2.txtOx === 0.5 && a2.txtX === 640 && a2.txtAlign === 'center' && a2.wrap === 780 && a2.imgA === 0 && a2.roleA === 0 && a2.txt === 'Hand over the freighter.' && a2.icon === null, JSON.stringify(a2));
P(`__S.t = 6; __S.cur = null; m1sceneBegin(__sc, __S, __S.lines[3], false); __S.band.setAlpha(0); avbFrame(__sc, __S, 0.016); return 1`);
check('a silence (the band hidden): the portrait and the role go with it', P(`return __S.av.img.alpha === 0 && __S.av.role.alpha === 0 && __S.av.g.alpha === 0`));
check('a person nobody has drawn yet and ?crew=0 (no style) give the old band, with their own words, even for Hale', P(`const keep = crewLookStyle; crewLookStyle = () => null; try { __S.cur = null; m1sceneBegin(__sc, __S, __S.lines[0], false); return !__S.av.on && __S.band.displayWidth === __S.av.old.band.w && __S.txt.text === __S.lines[0].text; } finally { crewLookStyle = keep; }`));
check('the portraits are made once per person and style (a second line from Hale draws no new texture)', P(`const n = __sc.texs.size; __S.cur = null; m1sceneBegin(__sc, __S, __S.lines[0], false); return __sc.texs.size === n && n >= 1`));
check('the scene is over: every object of the box is destroyed and the scene has no box', P(`const A = __S.av, parts = [A.img, A.role, A.g]; m1sceneEnd(__sc); return parts.every(o => o.destroyed) && __S.av === null`));
check('the switch off: no box is made, and the old band works as it did', P(`CAMP.flags.avatarbox = false; const sc = __mk(); m1sceneStart(sc, { lines: [{ who: 'Hale', text: 'Copy.' }] }); const S = sc.m1s; m1sceneBegin(sc, S, S.lines[0], false); const r = !S.av && S.band.displayWidth === 100 && S.txt.text === 'Copy.' && S.name.text === 'HALE'; CAMP.flags.avatarbox = true; return r;`));

console.log('D3. the walk step and the scene');
const stepsOf = (ctx, cruiser) => J(`(() => { CAMP.flags.cruisertitle = ${cruiser}; try { return walkNew('start', ${JSON.stringify(ctx)}).steps; } finally { CAMP.flags.cruisertitle = true; } })()`).join();
g.run(`localStorage.removeItem(walkCrewKey()); CAMP.flags.meetcrew = true; CAMP.flags.avatarbox = true;`);
check('the first start has the crew between the briefing and the launch, on the old order and on the cruiser title\'s one move', stepsOf({}, false) === 'approach,readyroom,briefing,crew,launch' && stepsOf({}, true) === 'oneshot,crew,launch', stepsOf({}, false) + ' | ' + stepsOf({}, true));
check('a won mission and a retry have no crew (it is the first start only)', J(`walkNew('won', {}).steps.indexOf('crew')`) === -1 && J(`walkNew('retry', {}).steps.indexOf('crew')`) === -1);
check('a later mission, a replay or a level above the first has none', ['{"mission":1}', '{"level":2}', '{"replay":true}'].every(c => !stepsOf(JSON.parse(c), false).includes('crew')));
check('either switch off, or no style to draw (?crew=0), has none', (() => { const r = [];
  g.run(`CAMP.flags.meetcrew = false`); r.push(stepsOf({}, false)); g.run(`CAMP.flags.meetcrew = true; CAMP.flags.avatarbox = false`); r.push(stepsOf({}, false)); g.run(`CAMP.flags.avatarbox = true; window.__keepCL = crewLookStyle; crewLookStyle = () => null`); r.push(stepsOf({}, false)); g.run(`crewLookStyle = window.__keepCL`);
  return r.every(x => x === 'approach,readyroom,briefing,launch'); })());
const host = () => `(() => { const sc = __mk(), layer = { kids: [], add(o) { this.kids.push(o); return o; } }; sc.hint = { v: true, setVisible(v) { this.v = v; } }; return { scene: sc, layer, title() {} }; })()`;
g.run(`window.__h = ${host()}; window.__w = { t: 0, ctx: {}, log: [] }; WALKIN.scenes.crew.enter(__w, __h);`);
check('the scene starts with the first card up (Hale), his words waiting, and takes the keys', P(`const O = __w.crew; return !O.stub && O.st.i === 0 && O.name.text === 'HALE' && O.role.text === 'Flight lead' && O.words.text === '' && typeof __h.scene.onKey === 'function' && __h.scene.hint.v === false`));
P(`for (let i = 0; i < 12; i++) WALKIN.scenes.crew.update(__w, __h, 100); return 1`);
check('the words are typed with time, to the whole line', P(`const O = __w.crew; return O.words.text === O.full && O.full.length > 10 && O.face && /^avb-[a-z0-9]+-hale$/.test(O.face.tex)`));
P(`__h.scene.onKey({ code: 'Enter' }); return 1`);
check('Enter on a card that is all up goes to the next (Noor), with her portrait and role, words waiting', P(`const O = __w.crew; return O.st.i === 1 && O.name.text === 'NOOR' && O.role.text === 'Second seat' && O.words.text === '' && /noor$/.test(O.face.tex)`));
check('Esc ends the moment (the walk goes on), and no key is lost to the walk\'s own Esc', P(`__h.scene.onKey({ code: 'Escape' }); return WALKIN.scenes.crew.done(__w) === true && WALKIN.scenes.crew.skip(__w) === 'stay'`));
P(`WALKIN.scenes.crew.leave(__w, __h); return 1`);
check('leaving gives the keys back and tells it once: the note is kept and the next start has no crew', P(`return !('onKey' in __h.scene) && __h.scene.hint.v === true && localStorage.getItem(walkCrewKey()) === '1'`) && stepsOf({}, false) === 'approach,readyroom,briefing,launch');
check('?meetcrew=1 plays it again and keeps no note (the address of a test or of Troy, who wants to see it)', P(`const keep = walkCrewAddr; walkCrewAddr = () => '1'; try { return walkCrewDue({ level: 3, mission: 2 }) === true; } finally { walkCrewAddr = keep; }`));
check('a plain host (no Phaser, no layer) gets the stub\'s way: no error, over at once', P(`const w = { t: 0, ctx: {}, log: [] }, h = { scene: null, layer: null }; WALKIN.scenes.crew.enter(w, h); const ok = WALKIN.scenes.crew.done(w); WALKIN.scenes.crew.leave(w, h); return ok === true`));
g.run(`localStorage.removeItem(walkCrewKey());`);

console.log('D4. the briefing\'s beats');
g.run(`window.__bw = (into) => { const sc = __mk(), w = { who: sc.add.text(60, 560, 'HALE'), words: sc.add.text(60, 590, 'x'), objs: [], into: into || null }; return { sc, w }; }; window.__bi = { added: [], add(o) { this.added.push(o); } }; window.__B = __bw(__bi); window.__bs = (who) => avbBrief(__B.sc, __B.w, { who, text: 'Words.' });`);
check('a beat of someone with a face: the portrait is at the foot of the picture, the label and the words step right of it, the words get narrower', P(`const ok = __bs('Hale'), w = __B.w; return ok && w.avFace.visible === true && /^avb-[a-z0-9]+-hale$/.test(w.avFace.tex) && w.avFace.x < w.who.x && w.who.x === 160 && w.words.x === 160 && w.words.style.wordWrapWidth === 1060 && w.who.y === 560 && w.words.y === 590 && w.avFace.y > 550 && w.avFace.y < 660`));
check('the role is told after the label, and the new objects are in the briefing\'s list (they go when it closes) and in its container (the centre screen\'s scale carries them)', P(`const w = __B.w; return w.avRole.text === 'Flight lead' && w.avRole.x > w.who.x + w.who.width && [w.avFace, w.avRole, w.avFrame].every(o => w.objs.includes(o) && __bi.added.includes(o))`));
check('the next beat (Noor) reuses the same objects with her portrait and role', P(`const w = __B.w, face = w.avFace, n = w.objs.length; __bs('Noor'); return w.avFace === face && w.objs.length === n && /noor$/.test(w.avFace.tex) && w.avRole.text === 'Second seat'`));
check('a voice with no face (the mercenary): the label and words are back where the briefing had them, wide again, and the portrait is hidden', P(`const w = __B.w, ok = __bs('Mercs'); return ok === false && w.who.x === 60 && w.words.x === 60 && w.words.style.wordWrapWidth === 1160 && w.avFace.visible === false && w.avRole.visible === false && w.avFrame.visible === false`));
check('and the portrait comes back for the next speaker', P(`const w = __B.w; __bs('Pim'); return w.avFace.visible === true && w.who.x === 160 && /pim$/.test(w.avFace.tex)`));
check('with no container the portrait is the window\'s (scroll factor 0 is asked; nothing is added to a container)', P(`const b = __bw(null); const ok = avbBrief(b.sc, b.w, { who: 'Arjun' }); return ok && b.w.objs.length === 3`));
check('the switch off, ?crew=0, or a scene that cannot draw a canvas: the briefing is untouched', P(`const b = __bw(null); CAMP.flags.avatarbox = false; const a = avbBrief(b.sc, b.w, { who: 'Hale' }); CAMP.flags.avatarbox = true; const keep = crewLookStyle; crewLookStyle = () => null; const c = avbBrief(b.sc, b.w, { who: 'Hale' }); crewLookStyle = keep; const sc2 = { add: b.sc.add }; const d = avbBrief(sc2, b.w, { who: 'Hale' }); return !a && !c && !d && b.w.who.x === 60 && b.w.words.x === 60 && !b.w.avFace`));
check('a bad call is no call', P(`return avbBrief(null, null, null) === false && avbBrief(__B.sc, {}, { who: 'Hale' }) === false`));
check('the briefing painter hands the container on and tells the box at every beat', /into: into \|\| null/.test(srcOf('src/walkinbriefdraw.js')) && /avbBrief\(s, w, n\.beat\)/.test(srcOf('src/walkinbriefdraw.js')));

console.log('E. files and switches');
const src = srcOf('src/avatarbox.js'), html = srcOf('index.html');
check('the pure half names no Phaser and no scene, no document and no window', !/\bPhaser\b|\bscene\b|\bdocument\b|\bwindow\b|\.add\./.test(src.replace(/\/\/.*$/gm, '')));
check('it has its own script tag, after the radio scenes', /<script src="src\/m1scene\.js"><\/script>\s*<script src="src\/avatarbox\.js"><\/script>/.test(html));
check('the two switches are in the table of the play lane, on, with a comment', J(`CAMP.flags.avatarbox === true && CAMP.flags.meetcrew === true`) && /avatarbox: true, .*PLAY LANE ONLY/.test(srcOf('src/campaign.js')) && /meetcrew: true, .*PLAY LANE ONLY/.test(srcOf('src/campaign.js')));
check('the switch is the box\'s gate: off, no box', J(`(() => { CAMP.flags.avatarbox = false; const off = avbOn(); CAMP.flags.avatarbox = true; return off === false && avbOn() === true; })()`));
check('the crew scene has its own script tag, after the walk-in\'s one-shot, and the walk-in names it where it adds the step', /<script src="src\/walkoneshot\.js"><\/script>\s*<script src="src\/walkcrew\.js"><\/script>/.test(html) && /walkCrewDue\(c\)/.test(srcOf('src/walkin.js')));
check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\nAVATARBOX FAIL (${failed} of ${n})` : `\nAVATARBOX PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
