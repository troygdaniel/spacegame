// smoke: the briefing's map opens on the whole system and closes in on the first beat's own view (src/briefwide.js; Troy, 17 Dec 2026), plain Node, no Chrome
//   A. the switch: on in the table, the address wins, off the briefing opens to the number as before
//   B. the wide picture: made from the level's own places (the Sun, Mars, Jupiter, Saturn), the regions in order, every name a content key with words; a level that is not Sol has none
//   C. the camera: held on the whole system, then in, ending EXACTLY on the first beat's view; the later beats are as with the switch off
//   D. keys: Enter during the close-in finishes it at once and goes to the next beat (not swallowed); Esc skips
// Run: node tests/briefwide.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const src = f => readFileSync(ROOT + '/' + f, 'utf8');
const g = nodeGame({ briefwide: 'table' }), off = nodeGame();
const near = (a, b) => Math.abs(a.s / b.s - 1) < 1e-9 && Math.abs(a.cx - b.cx) < 1e-6 && Math.abs(a.cy - b.cy) < 1e-6; // (the camera's scale goes through exp(log()), as the briefing's own does: the same view to the last few bits)
const P = (m, body) => JSON.parse(m.run(`JSON.stringify((() => { ${body} })()) ?? 'null'`));

console.log('A. the switch');
check('on in the table; the address wins both ways; the page loads the file after the briefing\'s', /\n    briefwide: true,/.test(src('src/campaign.js')) && P(g, `const keep = location, r = [briefwideOn()]; location = { search: '?briefwide=0' }; r.push(briefwideOn()); CAMP.flags.briefwide = false; location = { search: '?a=1&briefwide=1' }; r.push(briefwideOn()); location = { search: '' }; r.push(briefwideOn()); CAMP.flags.briefwide = true; location = keep; return r;`).join() === 'true,false,true,false' && src('index.html').indexOf('src/briefwide.js') > src('index.html').indexOf('src/walkinbriefdraw.js'));
const run = `const p = walkinBriefPlan(1, 0), st = walkinBriefNew(p), out = []; for (let k = 0; k < 120; k++) { const v = walkinBriefNow(p, st).view; out.push([st.i, +v.s.toPrecision(9), Math.round(v.cx), Math.round(v.cy)]); walkinBriefTick(p, st, 0.1); } return out;`;
check('off, the briefing opens and plays to the number as a game with no briefwide.js at all', JSON.stringify(P(off, run)) === JSON.stringify(P(nodeGame({ replace: { 'src/briefwide.js': '' } }), run)) && P(off, `return !walkinBriefNew(walkinBriefPlan(1, 0)).wide;`));

console.log('B. the wide picture');
const W = P(g, `const p = walkinBriefPlan(1, 0), w = briefwidePlan(p), F = WALKINBRIEF.frame, pl = p.places; return { w, fit0: p.beats[0].fit, all: Object.keys(pl).filter(id => !pl[id].hidden).every(id => Math.abs((pl[id].x - w.view.cx) * w.view.s) <= F.w / 2 && Math.abs((pl[id].y - w.view.cy) * w.view.s) <= F.h / 2), d: ['earth', 'mars', 'luna', 'ceres', 'jupiter', 'saturn', 'uranus', 'neptune'].map(id => Math.hypot(pl[id].x - w.sun.x, pl[id].y - w.sun.y)), words: w.labels.map(l => uiText(l.key)).concat(uiText(BRIEFWIDE.names.united)) };`);
check('every place of the system is in the frame, far out of the first beat\'s view', !!W && W.all && W.w.view.s < W.fit0.s / 4, W && W.w.view.s + ' ' + W.fit0.s);
check('Earth, Mars and the Moon are in the inner worlds; Ceres and Jupiter in the old rim; Saturn and beyond in the new', !!W && W.d.slice(0, 3).every(d => d < W.w.rIn) && W.d.slice(3, 5).every(d => d > W.w.rIn && d < W.w.rSplit) && W.d.slice(5).every(d => d > W.w.rSplit && d <= W.w.rOut), W && JSON.stringify([W.d.map(Math.round), W.w.rIn, W.w.rSplit, W.w.rOut]));
check('five names, each a content key with words: the United Planets, the Inner Worlds, the Rim Republic, the old rim and the new', !!W && W.words.length === 5 && W.words.every(t => t && !/[{}]|walkin\.|intro\./.test(t)) && /UNITED/.test(W.words[4]) && /INNER/.test(W.words[0]) && /REPUBLIC/.test(W.words[1]) && /OLD/.test(W.words[2]) && /NEW/.test(W.words[3]), W && W.words.join(' | '));
check('the new words are in the content file and the defaults with the same text; no name is in the code', ['walkin.brief.lbl.inners', 'walkin.brief.lbl.oldrim'].every(k => { const m = src('content/text/walkinbrief.md').match(new RegExp('^\\| ' + k.replace(/\./g, '\\.') + ' \\| (.*) \\|$', 'm')); return m && g.run(`UI_TEXT[${JSON.stringify(k)}]`) === m[1]; }) && !/UNITED|REPUBLIC|INNER W|RIM'/.test(src('src/briefwide.js').replace(/\/\/.*$/gm, '')));
check('a level that is not Sol has no wide picture (never a guess)', P(g, `return briefwidePlan({ places: campPlaces(2) }) === null && briefwidePlan({ places: {} }) === null;`));

console.log('C. the camera');
const C = P(g, `const p = walkinBriefPlan(1, 0), st = walkinBriefNew(p), w = st.wide, f = p.beats[0].fit, at = t => { while (st.t < t - 1e-9) walkinBriefTick(p, st, 0.05); const v = walkinBriefNow(p, st).view; return { i: st.i, s: v.s, cx: v.cx, cy: v.cy, a: briefwideA(p, st) }; };
  const r = { hold: at(BRIEFWIDE.hold - 0.1), mid: at(BRIEFWIDE.hold + BRIEFWIDE.zoom / 2), end: at(BRIEFWIDE.hold + BRIEFWIDE.zoom + 0.05), f, w: w.view, len: BRIEFWIDE.zoom, beatHold: p.beats[0].hold }; while (st.i === 0 && st.t < 60) walkinBriefTick(p, st, 0.05); r.left = st.i; return r;`);
check('it is held on the whole system with the regions up, then closes in over 2 to 3 seconds', near(C.hold, C.w) && C.hold.a === 1 && C.mid.s > C.w.s && C.mid.s < C.f.s && C.len >= 2 && C.len <= 3, JSON.stringify(C.hold));
check('it ends EXACTLY on the first beat\'s own view, the regions gone, still on the first beat; then the beats play on', C.end.i === 0 && near(C.end, C.f) && C.end.a === 0 && C.left === 1, JSON.stringify(C.end));
check('from the second beat on every frame is the one of a briefing with the switch off', (() => { const tail = m => P(m, `const p = walkinBriefPlan(1, 0), st = walkinBriefNew(p), out = []; while (st.i === 0 && st.t < 60) walkinBriefTick(p, st, 0.05); for (let k = 0; k < 400; k++) { const v = walkinBriefNow(p, st), x = v.view; out.push([st.i, x.s, x.cx, x.cy, v.chars, v.route, v.home]); walkinBriefTick(p, st, 0.05); } return out;`); return JSON.stringify(tail(g)) === JSON.stringify(tail(off)); })());

console.log('D. keys');
const D = P(g, `const p = walkinBriefPlan(1, 0), f = p.beats[0].fit, go = code => { const st = walkinBriefNew(p); while (st.t < BRIEFWIDE.hold + 0.6) walkinBriefTick(p, st, 0.05); const r = walkinBriefKey(p, st, code); return { r, i: st.i, wide: !!st.wide, done: st.done, v0: st.v0, view: walkinBriefNow(p, st).view }; }; return { enter: go('Enter'), space: go('Space'), left: go('ArrowLeft'), esc: go('Escape'), f };`);
check('Enter (and Space) during the close-in finishes it at once and goes to the next beat, flown to from the first beat\'s own view', ['enter', 'space'].every(k => D[k].r === 'next' && D[k].i === 1 && !D[k].wide && near(D[k].v0, D.f) && near(D[k].view, D.f)), JSON.stringify(D.enter));
check('Esc still skips the whole briefing; Left on the first beat does nothing, the opening plays on', D.esc.r === 'skip' && D.esc.done === true && D.left.r === '' && D.left.i === 0 && D.left.wide);
check('the file is pure but its two drawing functions: no Phaser, no page, no outside art', !/Phaser|document\.|window\.|localStorage|Math\.random|textures\.|\.png|\.jpg|new Image/.test(src('src/briefwide.js').replace(/\/\/.*$/gm, '')));
check('the games logged no error', g.errors.length === 0 && off.errors.length === 0, g.errors.concat(off.errors).join(' | '));

console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
