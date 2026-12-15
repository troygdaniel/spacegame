// smoke: the intro film (play lane only, src/introfilm.js): ON by default; eight cards in order with their text keys, Enter/Space/Right step, Left goes back, Esc skips, about 47 s left alone, once per new game before the airlock; ?intro=0 is the old start
// Troy, 15 Dec 2026: "we need an intro movie that explains the timeline... things that took place to get where we are", "the first war was with the New Rim against the Up". See docs/INTRO.md.
// Run: node tests/introfilm.mjs   (exit code 1 on a failed check). The picture is looked at in Chrome by hand; this is the words, the clock, the keys and the wiring.
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 900) + ')' : ''}`); } };
const g = nodeGame({ intro: 'table' });
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const P = e => J(`(() => { ${e} })()`);
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
g.run(`
  window.__at = (q, f) => { const keep = location; location = { search: q }; try { return f(); } finally { location = keep; } };
  window.__ctx = () => { const said = []; let calls = 0; const mk = () => new Proxy(function () {}, { get: (t, k) => (k === 'fillText' ? s => { calls++; said.push(String(s)); } : k === 'measureText' ? () => ({ width: 10 }) : k === Symbol.toPrimitive ? () => 0 : k in t ? t[k] : (...a) => { calls++; return mk(); }), set: (t, k, v) => { t[k] = v; return true; }, apply: () => mk() }); return { ctx: mk(), said, n: () => calls }; };
  // the scene's frame loop on a made-up opening: the stage's paint is counted (and runs the stage's clock, as the real one does); keys: { seconds: code }
  window.__film = (keys, step) => { const c = __ctx(), S = OPENSTAGE; S.reset(); S.startZoom(false); const O = { film: introFilmNew(), map: null, m: { ctx: c.ctx, tex: { refresh() {} } }, phase: 'zoom' };
    const keepPaint = openingPaint, keepBuild = S.build; let paints = 0, ztFilm = 0; openingPaint = (m, dt) => { paints++; S.st.zt += dt; }; S.build = () => true;
    const cards = [], dt = step || 1000 / 60; let t = 0, last = -1, done = {}, how = null, jump = 0, was = null; const st = O.film;
    try { while (t < 120000) { Object.keys(keys || {}).forEach(k => { if (!done[k] && t >= +k * 1000) { done[k] = 1; introFilmKey(st, keys[k]); } });
      const on = introFilmFrame(O, dt); if (!on) break; t += dt;
      if (st.phase === 'cards' && st.i !== last) { last = st.i; cards.push([INTROFILM.cards[st.i].id, +(t / 1000).toFixed(2)]); }
      const cam = introFilmCam(st); if (was) jump = Math.max(jump, Math.abs(cam.x - was.x), Math.abs(cam.z - was.z) * 100); was = cam;
      if (paints === 0) ztFilm = S.st.zt; }
      how = st.how;
    } finally { openingPaint = keepPaint; S.build = keepBuild; }
    return { cards, end: +(t / 1000).toFixed(2), how, film: O.film, paints, ztFilm, jump, said: c.said, seen: introFilmSeen() }; };
`);
const IDS = ['spread', 'up', 'newrim', 'war', 'stenton', 'peace', 'lately', 'today'];
const md = src('content/text/intro.md'), rows = [...md.matchAll(/^\| (intro\.[\w.]+) \| (.*) \|$/gm)].map(m => [m[1], m[2]]), text = Object.fromEntries(rows);
const cards = J('INTROFILM.cards'), used = cards.flatMap(c => [c.head, ...c.lines]).concat(['intro.hint', 'intro.name.up', 'intro.name.newrim']);

console.log('A. the switch: ON in the table; the address wins');
check('the switch is ON in the table; ?intro=0 turns it off and ?intro=1 on, whatever the table says', /\n    intro: true, /.test(src('src/campaign.js')) && J('introFilmOn()') === true && P(`const r = []; r.push(__at('?x=1&intro=0', introFilmOn)); CAMP.flags.intro = false; r.push(__at('', introFilmOn)); r.push(__at('?intro=1', introFilmOn)); CAMP.flags.intro = true; return r;`).join() === 'false,false,true');
check('the page loads the file after the map intro, whose picture it draws', /<script src="src\/openmap\.js"><\/script>\n<script src="src\/introfilm\.js"><\/script>/.test(src('index.html')));
const wo = src('src/walkopening.js'), mine = wo.split('\n').filter(l => /introFilm/.test(l));
check('the scene asks in three lines, each of which does nothing while there is no film', mine.length === 3 && /^    O\.film = typeof introFilmStart === 'function' \? introFilmStart\(w, O\) : null;/.test(mine[0]) && /^      if \(O\.film && typeof introFilmKey === 'function' && introFilmKey\(O\.film, e\.code\)\) return;/.test(mine[1]) && /^    if \(O\.film && typeof introFilmFrame === 'function' && introFilmFrame\(O, dt\)\) return;/.test(mine[2]), mine.length);
check('the film is asked after the map intro in enter, and before it in the keys and the frame', wo.indexOf('O.film = typeof introFilmStart') > wo.indexOf('O.map = typeof openMapStart') && wo.indexOf('introFilmKey(O.film') < wo.indexOf('openMapKey(O.map') && wo.indexOf('introFilmFrame(O, dt)') < wo.indexOf('openMapFrame(O, dt)'));

console.log('B. the cards: their order and their words');
check('eight cards in order: the spread, the Up, the New Rim, the war, Stenton, the peace, lately, today', cards.map(c => c.id).join() === IDS.join(), cards.map(c => c.id).join());
check('Troy\'s six beats in order, with the two faction cards right before the war', cards.map(c => c.beat).join() === '1,0,0,2,3,4,5,6');
check('each card has a heading and two or three lines, under its own number: intro.N.h, .a, .b, .c', cards.every((c, i) => c.head === `intro.${i + 1}.h` && c.lines.length >= 2 && c.lines.length <= 3 && c.lines.every((k, j) => k === `intro.${i + 1}.${'abc'[j]}`)));
check('every key the film reads is a row of content/text/intro.md, every row is read, and the code\'s default is the same text', used.every(k => k in text) && rows.every(r => used.includes(r[0])) && rows.length === used.length && rows.every(r => J(`uiText(${JSON.stringify(r[0])})`) === r[1]), rows.filter(r => !used.includes(r[0])).concat(used.filter(k => !(k in text))).join());
check('curt: no line is over 14 words', cards.every(c => c.lines.every(k => text[k].split(/\s+/).length <= 14)), cards.flatMap(c => c.lines).filter(k => text[k].split(/\s+/).length > 14).join());
const all = k => cards[k].lines.map(x => text[x]).join(' ');
check('beat 1: Earth, the Moon, Mars, Ceres, the rim and its law', /Earth/.test(all(0)) && /Moon/.test(all(0)) && /Mars/.test(all(0)) && /Ceres/.test(all(0)) && /rim, the law barely reaches/.test(all(0)));
check('the factions: the Up is Earth, the Moon and Mars; the New Rim is the belt, Ceres and the miners', /Earth, the Moon and Mars/.test(all(1)) && /the Up\./.test(all(1)) && /belt, Ceres and the miners/.test(all(2)) && /New Rim/.test(all(2)));
check('beat 2: the war was the New Rim against the Up; Halon Stenton turned it; the poster\'s words', /the New Rim against the Up/.test(all(3)) && /Halon Stenton/.test(all(3)) && /STENTON STANDS FOR US/.test(all(3)));
check('beat 3: Admiral, the sealed record, plain Commander Hale, only the ship knows', /Admiral/.test(all(4)) && /record was sealed/.test(all(4)) && /plain Commander Hale/.test(all(4)) && /Only the ship knows/.test(all(4)));
check('beats 4 and 5: peace on paper, pirates and the rim miners, the fleet stretched thin; bolder raiders run outward; someone wants this war', /Peace, on paper/.test(all(5)) && /Pirates raid the rim miners/.test(all(5)) && /stretched thin/.test(all(5)) && /bolder/.test(all(6)) && /outward, away from the Sun/.test(all(6)) && /Someone wants this war/.test(all(6)));
check('beat 6: Hale, Arjun\'s cruiser, Pim and Noor, the transport from the Moon to Ceres, Vance and Blake', /Hale/.test(all(7)) && /Arjun's cruiser/.test(all(7)) && /Pim and Noor/.test(all(7)) && /transport from the Moon to Ceres/.test(all(7)) && /Vance and Blake/.test(all(7)));
const bad = /alien|free guard|drone|\bAIs?\b|\ba\.i\.|\bgate|president|mercenar|\bwon\b|victor|nineteen|\d{3,}/i;
check('nothing the game has not said: no alien, gate, drone, AI, Free Guard, President, mercenaries, who won, or a year', rows.every(r => !bad.test(r[1])) && bad.test('The aliens came'), rows.filter(r => bad.test(r[1])).join());
check('the drafts are listed (the headings, the two faction cards, who the cruiser serves, the map\'s two names) and docs/INTRO.md names every one', (() => { const d = J('INTROFILM.draft'), doc = src('docs/INTRO.md'); return d.length === 15 && d.every(k => k in text) && ['intro.2.a', 'intro.2.b', 'intro.3.a', 'intro.3.b', 'intro.6.b', 'intro.name.up', 'intro.name.newrim'].every(k => d.includes(k)) && cards.every(c => d.includes(c.head)) && d.filter(k => !/\.h$/.test(k)).every(k => doc.includes('`' + k + '`')) && rows.every(r => /\.h$|hint|name/.test(r[0]) || doc.includes(r[1])); })());
check('shown only: the voice pack has a rule for the family and lists none of it', /\{ re: \/\^intro\\\.\/, why: /.test(src('src/voicepack.js')));
check('the map wears the film\'s names: THE UP over the inner worlds, THE NEW RIM over the belt, none over the far band', P(`const c = __ctx(), st = introFilmNew(); OPENSTAGE.reset(); introFilmStep(st, 2); introFilmDraw(c.ctx, st, 0); return [c.said.includes('THE UP'), c.said.includes('THE NEW RIM'), c.said.includes('THE RIM'), c.said.includes('THE INNERS'), c.said.includes(uiText('intro.1.a')), c.said.includes(uiText('intro.hint')), c.said.includes(uiText('open.map.hint'))];`).join() === 'true,true,false,false,true,true,false');

console.log('C. the clock: left alone');
const run = P(`localStorage.removeItem(INTROFILM.store); return __film();`), secs = J('introFilmSecs()');
check('left alone the eight cards come up in order and it is over in about 45 s (' + secs + ')', run.cards.map(c => c[0]).join() === IDS.join() && Math.abs(run.end - secs) < 0.2 && secs > 40 && secs < 50 && run.how === 'done' && run.film === null, [run.end, run.how]);
check('each card stays its own time', run.cards.every((c, i) => i === 0 || Math.abs(c[1] - run.cards[i - 1][1] - cards[i - 1].s) < 0.05));
check('a slow pan: the camera never jumps (under 4 px and 0.01 of zoom a frame)', run.jump < 4, run.jump);
check('the stage\'s clock stands still under the cards; the opening\'s own picture is painted only as it comes up out of the dark', run.ztFilm === 0 && run.paints > 0 && run.paints <= Math.ceil(J('INTROFILM.back') * 60) + 2, [run.ztFilm, run.paints]);
check('calm fades: a line comes up, later lines after the first, and all go out by the card\'s end', P(`const st = introFilmNew(); const a = []; introFilmStep(st, 0.3); a.push(introFilmLineA(st, 0) > 0.3 && introFilmLineA(st, 0) < 1, introFilmLineA(st, 1) === 0); introFilmStep(st, 2); a.push(introFilmLineA(st, 0) === 1, introFilmLineA(st, 1) === 1); introFilmStep(st, INTROFILM.cards[0].s - 2.3 - 0.1); a.push(introFilmLineA(st, 0) < 0.3); return a;`).every(Boolean));
check('it comes up from dark and ends in a dip to dark, then the stage', P(`const st = introFilmNew(), a = [introFilmVeil(st)]; introFilmStep(st, 2); a.push(introFilmVeil(st)); st.i = 7; st.t = 6.99; introFilmStep(st, 0.3); introFilmStep(st, 0.3); a.push(introFilmVeil(st)); introFilmStep(st, 0.5); a.push(introFilmVeil(st)); return a.map(v => v.under + (v.a === 1 ? 1 : v.a === 0 ? 0 : 'x'));`).join() === 'map1,map0,mapx,stage1');

console.log('D. the keys');
check('the press that took the Campaign door is not the film\'s first Enter; every key is the film\'s while it is up', P(`const st = introFilmNew(); introFilmStep(st, 0.1); const a = introFilmKey(st, 'Enter'), i0 = st.i; introFilmStep(st, 0.3); const b = introFilmKey(st, 'KeyQ'); return [a, i0, b, st.i];`).join() === 'true,0,true,0');
check('Enter, NumpadEnter, Space and Right each go to the next card at once', P(`const st = introFilmNew(); introFilmStep(st, 0.5); return ['Enter', 'NumpadEnter', 'Space', 'ArrowRight'].map(k => { introFilmKey(st, k); return st.i + ':' + st.t; });`).join() === '1:0,2:0,3:0,4:0');
check('Left goes back a card, and stays on the first', P(`const st = introFilmNew(); introFilmStep(st, 0.5); introFilmKey(st, 'Enter'); introFilmKey(st, 'Enter'); introFilmKey(st, 'ArrowLeft'); const a = st.i; introFilmKey(st, 'ArrowLeft'); introFilmKey(st, 'ArrowLeft'); return [a, st.i, st.phase];`).join() === '1,0,cards');
check('Enter on the last card is the dip to dark; in the dip it is over at once', P(`const st = introFilmNew(); introFilmStep(st, 0.5); for (let i = 0; i < 7; i++) introFilmKey(st, 'Enter'); const a = [st.i, st.phase]; introFilmKey(st, 'Enter'); a.push(st.phase); introFilmKey(st, 'Enter'); a.push(st.phase); introFilmKey(st, 'Enter'); a.push(st.over, st.how); return a;`).join() === '7,cards,out,back,true,done');
const esc = P(`localStorage.removeItem(INTROFILM.store); return __film({ 3: 'Escape' });`);
check('Esc skips the whole film: a quick dip, then the opening; it is marked seen', esc.how === 'skip' && esc.end < 3 + 0.25 + 0.5 + 0.1 && esc.cards.length === 1 && esc.film === null && esc.seen === true, [esc.end, esc.how, esc.seen]);
const mash = P(`const k = {}; for (let i = 0; i < 40; i++) k[(0.3 + i * 0.08).toFixed(2)] = 'Enter'; return __film(k);`);
check('mashing Enter clears it in about a second', mash.end < 1.6 && mash.film === null, mash.end);
check('the hint names the keys the film takes', /Enter\s+next/.test(text['intro.hint']) && /Left\s+back/.test(text['intro.hint']) && /Esc\s+skip/.test(text['intro.hint']));

console.log('E. when: once per new game, before the airlock');
const fresh = `localStorage.removeItem(INTROFILM.store); campProgressSave(campProgressNew());`;
check('a new game gets the film, in the map intro\'s place; not on the title\'s Esc or Single Mission', P(`${fresh} const O = { skip: false, map: 'm' }, f = introFilmStart({ ctx: {} }, O); const O2 = { skip: true }, O3 = { skip: false }; return [!!f, f && f.i, O.map, introFilmStart({ ctx: {} }, O2), introFilmStart({ ctx: { openCut: true } }, O3)];`).join() === 'true,0,,,');
check('once: when it has run (or been skipped) it is marked seen, and the next Campaign door has no film', P(`${fresh} const a = [introFilmSeen()]; __film(); a.push(introFilmSeen(), introFilmStart({ ctx: {} }, { skip: false })); return a;`).join() === 'false,true,');
check('not seen until it ends: a film left half way (the page closed) plays again', P(`${fresh} const O = { film: introFilmNew(), m: { ctx: __ctx().ctx, tex: null } }; OPENSTAGE.reset(); const b = OPENSTAGE.build; OPENSTAGE.build = () => true; try { for (let i = 0; i < 600; i++) introFilmFrame(O, 16.67); } finally { OPENSTAGE.build = b; } return [O.film.i > 0, introFilmSeen(), !!introFilmStart({ ctx: {} }, { skip: false })];`).join() === 'true,false,true');
check('never once a mission is won; that save forgets the mark, so a campaign begun again sees it again', P(`${fresh} introFilmMark(); const won = Object.assign(campProgressNew(), { results: { '1.1': { won: true } } }); const a = [introFilmDue({}, won), introFilmSeen(), introFilmDue({}, campProgressNew())]; return a;`).join() === 'false,false,true');
check('to see it again: ?intro=1 plays it whatever the save and the mark say (but not on Esc or Single Mission)', P(`${fresh} introFilmMark(); const won = Object.assign(campProgressNew(), { results: { '1.1': { won: true } } }); return __at('?intro=1', () => [introFilmDue({}, won), introFilmDue({}, campProgressNew()), introFilmDue({ openSkip: true }, won)]);`).join() === 'true,true,false');
check('before the airlock: what follows the film is the opening\'s own first beat', P(`return [OPENING.beats[0], openHookBeats(OPENING.beats)[0]];`).join() === 'airlock,airlock');
check('a picture that cannot be drawn: no film, the opening goes on', P(`const O = { film: introFilmNew(), m: { ctx: null, tex: null } }; return [introFilmFrame(O, 16.67), O.film];`).join() === 'false,');

console.log('F. off: the old start');
check('with ?intro=0 (or the flag off) nothing is made and the map intro is left as it was: a new game gets the map', P(`${fresh} const f = () => { const O = { skip: false }; O.map = openMapStart({ ctx: {} }, O); const had = !!O.map; O.film = introFilmStart({ ctx: {} }, O); return [had, !!O.map, O.film, introFilmFrame(O, 16.67), introFilmKey(O.film, 'Enter')]; }; const a = __at('?intro=0', f); CAMP.flags.intro = false; const b = __at('', f); CAMP.flags.intro = true; return [a, b, introFilmSeen()];`).map(x => String(x)).join('|') === 'true,true,,false,false|true,true,,false,false|false');
check('off, the scene\'s other lines are the ones that were: without the three, the file is the file before the film', (() => { const base = wo.split('\n').filter(l => !/introFilm/.test(l)).join('\n'); return !/introFilm|O\.film/.test(base) && base.split('\n').length === wo.split('\n').length - 3; })());
check('the map intro\'s own picture is not changed when nobody asks: its line and hint are drawn, its names are its own', P(`const c = __ctx(), st = openMapNew(); OPENSTAGE.reset(); openMapStep(st, 1); openMapDraw(c.ctx, st, 0); return [c.said.includes('THE INNERS'), c.said.includes(uiText('open.map.1')), c.said.includes(uiText('open.map.hint')), c.said.includes('THE UP')];`).join() === 'true,true,true,false');
check('no errors in the game scripts', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\nINTROFILM FAIL: ${failed} of ${n} checks failed` : `INTROFILM OK (${n} checks)`);
process.exit(failed ? 1 : 0);
