// smoke: Video opening (experiment) (src/feat_genieintro.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-genieintro.mjs   (exit code 1 on a failed check)
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ genieintro: 'table', intro: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.genieintro') === false);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('genieintro') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.genieintro')") === 'Video opening (experiment)' && J("campTuneDefault('genieintro')") === false);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?genieintro=0' }"); const a = J("campFeatureOn('genieintro')"); g.run("location = { search: '?genieintro=1' }"); const b = J("campFeatureOn('genieintro')"); g.run("location = { search: '' }"); return a === false && b === true; })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.genieintro') === false);
// ---- the video opening itself (src/genieintro.js). The element is a made-up one: what it is asked, and what the game does with what it answers ----
const P = e => J(`(() => { ${e} })()`), near = (a, b, d = 0.06) => Math.abs(a - b) <= d, src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
g.run(`
  window.__at = (q, f) => { const keep = location; location = { search: q }; try { return f(); } finally { location = keep; } };
  window.__ctx = () => { const said = []; const mk = () => new Proxy(function () {}, { get: (t, k) => (k === 'fillText' ? s => { said.push(String(s)); } : k === 'measureText' ? () => ({ width: 10 }) : k === Symbol.toPrimitive ? () => 0 : k in t ? t[k] : (...a) => mk()), set: (t, k, v) => { t[k] = v; return true; }, apply: () => mk() }); return { ctx: mk(), said }; };
  // a video element that answers as told. o: { ready (its readyState; 4), late (s after which it has its data), error, refuse ('loud': play() is refused until it is muted; 'always'), secs }
  window.__vid = o => ({ readyState: o.ready == null ? 4 : o.ready, currentTime: 0, duration: o.secs || 21.5, videoWidth: 1280, videoHeight: 720, paused: true, ended: false, muted: false, error: o.error || null, src: '', plays: 0, freed: false,
    play() { this.plays++; const me = this, ok = !(o.refuse === 'always' || (o.refuse === 'loud' && !this.muted)); return { then(a, b) { if (!ok) b(new Error('NotAllowedError')); else if (me.readyState >= 3) { me.paused = false; a(); } else me.wait = a; } }; },   // (as a browser: the promise is kept when it has data and is playing)
    got() { this.readyState = 4; if (this.wait) { const a = this.wait; this.wait = null; this.paused = false; a(); } },
    pause() { this.paused = true; }, load() {}, removeAttribute(k) { if (k === 'src') { this.src = ''; this.freed = true; } } });
  // the scene's frame loop on a made-up opening, as src/walkopening.js asks: the video's hook first, then the film's. keys: { seconds: code }; o.dur: { key: the seconds of its recording }; o.stop: s to stop at
  window.__genie = (q, o, keys) => __at(q, () => { o = o || {}; const c = __ctx(), S = OPENSTAGE; S.reset(); S.startZoom(false); localStorage.removeItem(INTROFILM.store);
    const vids = [], keepDoc = document, keepPaint = openingPaint, keepBuild = S.build, keepPlay = introVoicePlay, said = [], phases = [], done = {}, dt = 1000 / 60; let paints = 0, t = 0, last = null, src0 = null, filmFirst = null, filmT = null;
    document = { createElement: tag => { if (tag !== 'video') return keepDoc.createElement(tag); const v = __vid(o); vids.push(v); return v; } }; openingPaint = () => { paints++; }; S.build = () => true;
    const O = { film: o.nofilm ? null : introFilmNew(), map: null, m: { ctx: c.ctx, tex: { refresh() {} } }, phase: 'zoom' }, st = O.film;
    introVoicePlay = (s, key) => { said.push([key, +(s.genie ? s.genie.t : -1).toFixed(2)]); return true; };
    try { const G = genieIntroStart({}, O), v = vids[0] || null; if (v) src0 = v.src; if (G && o.dur) G.dur = k => o.dur[k] || 0;
      while (st && t < 200000) { Object.keys(keys || {}).forEach(k => { if (!done[k] && t >= +k * 1000) { done[k] = 1; if (!genieIntroKey(O, keys[k])) introFilmKey(st, keys[k]); } });
        if (v && o.late != null && t >= o.late * 1000 && v.readyState < 3) v.got();
        if (v && !v.paused && !v.ended) { v.currentTime = Math.min(v.duration, v.currentTime + dt / 1000); if (v.currentTime >= v.duration) v.ended = true; }
        const on = genieIntroFrame(O, dt) || (O.film && introFilmFrame(O, dt)); if (!on) break; t += dt;
        const ph = st.genie ? st.genie.phase + (st.genie.phase === 'end' ? ':' + st.phase : '') : 'film:' + st.phase; if (ph !== last) { last = ph; phases.push([ph, +(t / 1000).toFixed(2)]); }
        if (!st.genie && st.phase === 'cards' && filmFirst === null) { filmFirst = INTROFILM.cards[st.i].id; filmT = +st.T.toFixed(2); }
        if (o.stop != null && t >= o.stop * 1000) break; }
      return { vids: vids.length, src: src0, phases, said, caps: c.said.filter((x, i, a) => a.indexOf(x) === i), end: +(t / 1000).toFixed(2), how: st ? st.how : null, seen: introFilmSeen(), over: O.film === null, paints, filmFirst, filmT,
        v: v ? { freed: v.freed, paused: v.paused, muted: v.muted, plays: v.plays, ended: v.ended } : null, why: G ? G.why : null, plan: G ? G.plan : null, has: !!(st && 'genie' in st), music: st && st.mus ? Object.keys(st.mus).length : 0 };
    } finally { document = keepDoc; openingPaint = keepPaint; S.build = keepBuild; introVoicePlay = keepPlay; } });
`);
const ON = '?genieintro=1', DUR = { 'intro.10.a': 1.4, 'intro.10.b': 3, 'intro.15.a': 1.6, 'intro.15.b': 1.8 }, KEYS = Object.keys(DUR), X = J('GENIEINTRO'), F = J('({ out: INTROFILM.out, back: INTROFILM.back, quick: INTROFILM.quick, hint: uiText(INTROFILM.hint.key), hull: uiText(INTROFILM.hull) })'), WORDS = KEYS.map(k => J(`uiText('${k}')`));

console.log('B. off: the game without it');
const off = P(`return __genie('', { stop: 3 });`), off0 = P(`return __genie('?genieintro=0', { stop: 3 });`);
check('with the switch off no video element is made, nothing is asked for, and the film plays from its first beat', off.vids === 0 && off.src === null && off.has === false && off.filmFirst === 'drones' && off.phases[0][0] === 'film:cards' && off0.vids === 0 && off0.has === false && off0.filmFirst === 'drones', JSON.stringify([off, off0]).slice(0, 300));
check('on, but no film due (the save has seen it): no element either', P(`return __genie('${ON}', { nofilm: true });`).vids === 0);

console.log('C. the plan: the narrator\'s four lines against the video\'s length (the film\'s own plan, a group at a time)');
for (const q of ['?introfast=1', '?introfast=0']) {
  const r = P(`return __at('${q}', () => { const d = ${JSON.stringify(DUR)}; return { p: genieIntroPlan(k => d[k] || 0, 21.5), gap: introFastOn() ? INTROFILM.fast.gap : INTROFILM.voice.gap, fast: introFastOn() }; });`), L = r.p.lines;
  check(`${q}: the four lines in order, each after the one before has been said and the film's gap (${r.gap} s), the second pair not before its place in the video`,
    L.map(l => l.key).join() === KEYS.join() && L.every((l, j) => j === 0 || L[j - 1].g !== l.g || l.at >= L[j - 1].at + DUR[L[j - 1].key] + r.gap - 1e-9) && L[0].at >= X.groups[0].at && L[2].at >= X.groups[1].at && r.p.ends[0] <= L[2].at && r.p.ends[1] >= L[3].at + DUR['intro.15.b'], JSON.stringify(r.p));
  check(`${q}: lines shorter than the video: it plays out (ends at 21.5 s, nothing held)`, r.p.said < 21.5 && r.p.end === 21.5 && r.p.hold === 0, JSON.stringify(r.p));
}
const long = P(`const d = Object.assign(${JSON.stringify(DUR)}, { 'intro.15.b': 12 }); return genieIntroPlan(k => d[k] || 0, 21.5);`);
check('lines longer than the video: the last frame is held until the last line has ended', long.said > 21.5 && long.end === long.said && near(long.hold, long.said - 21.5, 1e-9) && long.said >= long.lines[3].at + 12, JSON.stringify(long));
check('a length the file does not say: the table\'s', P(`return [genieIntroPlan(null, NaN).V, genieIntroPlan(null, 0).V, genieIntroPlan(null, 30).V];`).join() === [X.take.secs, X.take.secs, 30].join());
check('a line with no recording is still shown, for the film\'s reading time', (() => { const p = P(`return genieIntroPlan(null, 21.5);`); return p.lines.length === 4 && p.lines[1].at > p.lines[0].at && p.lines[3].at > p.lines[2].at && p.end === 21.5; })());

console.log('D. on: the video in the film\'s place, to the film\'s own ending');
// (the hull's name is the film's own last picture, painted by the film's frame under the dip; the video's last frame is drawn over it)
const run = P(`return __genie('${ON}', { dur: ${JSON.stringify(DUR)} });`);
check('one video element, the take\'s file, asked to play once', run.vids === 1 && run.src === X.take.file && run.v.plays === 1, JSON.stringify([run.vids, run.src, run.v]));
check('it plays at once, to the video\'s length, then the film\'s own dip and the opening: load, play, out, back', run.phases.map(p => p[0]).join() === 'play,end:out,end:back' && near(run.phases[1][1], 21.5, 0.1) && near(run.end, 21.5 + F.out + F.back, 0.15), JSON.stringify([run.phases, run.end]));
check('the end is the film\'s: marked seen, ended by itself, the film gone, the opening painted under the last of the dip', run.seen === true && run.how === 'done' && run.over === true && run.paints > 0 && run.filmFirst === null, JSON.stringify([run.seen, run.how, run.over, run.paints, run.filmFirst]));
check('the narrator says the four lines in order at the plan\'s times, in the film\'s caption boxes, under the film\'s hint', run.said.map(x => x[0]).join() === KEYS.join() && run.said.every((x, j) => near(x[1], run.plan.lines[j].at, 0.05)) && run.caps.filter(x => x !== F.hull).join('|') === [F.hint].concat(WORDS).join('|'), JSON.stringify([run.said, run.caps, run.plan.lines]));
check('the intro\'s music does not play, and the video is let go when it is over', run.music === 0 && run.v.freed === true && run.v.paused === true, JSON.stringify(run.v));
const held = P(`return __genie('${ON}', { dur: Object.assign(${JSON.stringify(DUR)}, { 'intro.15.b': 12 }) });`);
check('lines longer than the video: it stays on its last frame until the last line has ended, then ends the same way', held.v.ended === true && near(held.phases[1][1], held.plan.said, 0.1) && held.plan.said > 21.5 && held.how === 'done' && held.seen === true, JSON.stringify([held.phases, held.plan]));

console.log('E. keys: the film\'s own table');
const esc = P(`return __genie('${ON}', { dur: ${JSON.stringify(DUR)} }, { 5: 'Escape' });`);
check('Esc skips the whole thing through the film\'s own skip: marked seen, a quick dip, the opening', esc.how === 'skip' && esc.seen === true && esc.over === true && near(esc.end, 5 + F.quick + F.back, 0.1) && esc.v.freed === true && esc.said.length === 2, JSON.stringify([esc.phases, esc.end, esc.said]));
const ent = P(`return __genie('${ON}', { dur: ${JSON.stringify(DUR)} }, { 0.5: 'Enter', 1: 'Space', 1.5: 'ArrowRight', 2: 'NumpadEnter', 2.5: 'Enter' });`);
check('Enter, Space or Right: the next narrator line at once; on the last line, the end', ent.said.map(x => x[0]).join() === KEYS.join() && ent.said.every((x, j) => near(x[1], 0.5 + j * 0.5, 0.05)) && near(ent.phases[1][1], 2.5, 0.05) && ent.how === 'done' && ent.seen === true && near(ent.end, 2.5 + F.out + F.back, 0.1), JSON.stringify([ent.said, ent.phases, ent.end]));
const left = P(`return __genie('${ON}', { dur: ${JSON.stringify(DUR)} }, { 4.5: 'ArrowLeft' });`);
check('Left: the line before is said again, and the rest follow it', left.said.map(x => x[0]).join() === [KEYS[0], KEYS[1], KEYS[0], KEYS[1], KEYS[2], KEYS[3]].join() && near(left.said[2][1], 4.5, 0.05) && left.how === 'done', JSON.stringify(left.said));
const early = P(`return __genie('${ON}', { dur: ${JSON.stringify(DUR)}, stop: 1 }, { 0.1: 'Escape' });`);
check('a key in the first quarter second is not taken (the press that took the Campaign door)', early.how === null && early.phases.map(p => p[0]).join() === 'play', JSON.stringify(early.phases));

console.log('F. the fallback: the normal film');
const miss = P(`return __genie('${ON}', { error: { code: 4 }, ready: 0, stop: 3 });`);
check('a missing file: the video is let go at once and the film plays from its first beat, not marked seen', miss.vids === 1 && miss.why === 'error' && miss.v.freed === true && miss.has === false && miss.filmFirst === 'drones' && miss.filmT < 0.1 && miss.phases[0][0] === 'film:cards' && miss.seen === false && miss.said.length === 0, JSON.stringify(miss).slice(0, 400));
const slow = P(`return __genie('${ON}', { ready: 0, stop: 6 });`);
check(`not ready within ${X.wait} s: the film plays instead, from its own start`, slow.why === 'slow' && slow.phases.map(p => p[0]).join() === 'load,film:cards' && near(slow.phases[1][1], X.wait, 0.1) && slow.filmFirst === 'drones' && slow.filmT < 0.1 && slow.v.freed === true && slow.v.plays === 1, JSON.stringify(slow).slice(0, 400));
const late = P(`return __genie('${ON}', { ready: 0, late: 2, stop: 5 });`);
check('ready a little late (2 s): it still plays', late.why === null && late.phases.map(p => p[0]).join() === 'load,play' && near(late.phases[1][1], 2, 0.1), JSON.stringify(late.phases));
const loud = P(`return __genie('${ON}', { refuse: 'loud', stop: 3 });`), never = P(`return __genie('${ON}', { refuse: 'always', stop: 3 });`);
check('play() refused with sound: asked again muted, and it plays (never a black screen)', loud.phases.map(p => p[0]).join() === 'play' && loud.v.plays === 2 && loud.v.muted === true, JSON.stringify([loud.phases, loud.v]));
check('play() refused even muted: the normal film', never.why === 'error' && never.filmFirst === 'drones' && never.v.freed === true && never.has === false, JSON.stringify([never.phases, never.v, never.why]));

console.log('G. the frame, the dark and the sound (pure)');
check('the picture is whole and never stretched: 16:9 fills the frame, anything else gets bars', P(`return [genieIntroFit(1280, 720), genieIntroFit(1920, 1080), genieIntroFit(1000, 1000), genieIntroFit(2560, 1080), genieIntroFit(0, 0)].map(r => [r.x, r.y, r.w, r.h].join());`).join('|') === '0,0,1280,720|0,0,1280,720|280,0,720,720|0,90,1280,540|0,0,1280,720');
check('the opening comes up out of full dark after a video; after Esc the film\'s own veil is already that', P(`return [genieIntroExtra(0.5, 1), +genieIntroExtra(0.25, 0.5).toFixed(4), genieIntroExtra(0.6, 0.6), genieIntroExtra(1, 1), genieIntroExtra(0, 0)];`).join() === [1, +(1 - 0.5 / 0.75).toFixed(4), 0, 0, 0].join());
check('the video\'s own sound is quiet, follows the effects\' volume, and is off with the film\'s sound', P(`return [genieIntroGain(true, 1), genieIntroGain(true, 0.5), genieIntroGain(false, 1), genieIntroGain(true)];`).join() === [X.level, X.level * 0.5, 0, X.level].join() && X.level > 0 && X.level <= 0.5);

console.log('H. the file and the wiring');
check('the take is in the repository, and its name is written in one place', existsSync(new URL('../' + X.take.file, import.meta.url)) && readdirSync(new URL('../src/', import.meta.url)).filter(f => /\.js$/.test(f) && src('src/' + f).includes(X.take.file.split('/').pop())).join() === 'genieintro.js');
check('the scene asks in four lines, each of which does nothing without the file', ['genieIntroStart', 'genieIntroKey', 'genieIntroFrame', 'genieIntroLeave'].every(n => { const l = src('src/walkopening.js').split('\n').filter(x => x.includes(n)); return l.length === 1 && l[0].includes(`typeof ${n} === 'function'`); }));
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
