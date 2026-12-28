// smoke: Video opening (experiment) (src/feat_genieintro.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-genieintro.mjs   (exit code 1 on a failed check)
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ genieintro: 'table', intro: 'table', introfast: 'table', intronight: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.genieintro') === true);   // ON (Troy, 28 Dec 2026: "default")
check('the N panel has its row, in its group, with its words', J("(campTuneRow('genieintro') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.genieintro')") === 'Video opening (experiment)' && J("campTuneDefault('genieintro')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?genieintro=0' }"); const a = J("campFeatureOn('genieintro')"); g.run("location = { search: '?genieintro=1' }"); const b = J("campFeatureOn('genieintro')"); g.run("location = { search: '' }"); return a === false && b === true; })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.genieintro') === false);
// ---- the hybrid (src/genieintro.js): the film as it is, with a video for the picture of two beats. The element and the fetch are made-up ones: what they are asked, and what the game does with what they answer ----
const P = e => J(`(() => { ${e} })()`), near = (a, b, d = 0.06) => Math.abs(a - b) <= d, src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
g.run(`
  window.__at = (q, f) => { const keep = location; location = { search: q }; try { return f(); } finally { location = keep; } };
  window.__ctx = () => { const C = { vid: 0, said: [] }; const mk = () => new Proxy(function () {}, { get: (t, k) => (k === 'fillText' ? s => { C.said.push(String(s)); } : k === 'drawImage' ? a => { if (a && a.isVid === true) C.vid++; } : k === 'measureText' ? () => ({ width: 10 }) : k === Symbol.toPrimitive ? () => 0 : k in t ? t[k] : (...a) => mk()), set: (t, k, v) => { t[k] = v; return true; }, apply: () => mk() }); C.ctx = mk(); return C; };
  // a promise that answers at once (the loop below is one turn of the event loop), kept or broken
  window.__kept = v => ({ then(f) { try { const r = f ? f(v) : v; return r && r.__sp ? r : __kept(r); } catch (e) { return __broke(e); } }, catch() { return this; }, __sp: 1 });
  window.__broke = e => ({ then(f, n) { if (n) { try { return __kept(n(e)); } catch (x) { return __broke(x); } } return this; }, catch(f) { try { return __kept(f(e)); } catch (x) { return __broke(x); } }, __sp: 1 });
  // a video element that answers as told. o: { ready (its readyState; 4), late (film s after which it has its data), error, refuse ('loud': play() is refused until it is muted; 'always'), secs }
  window.__vid = o => ({ isVid: true, readyState: o.ready == null ? 4 : o.ready, currentTime: 0, duration: o.secs || 21.5, videoWidth: 1280, videoHeight: 720, paused: true, ended: false, muted: false, error: o.error || null, src: '', plays: 0, freed: false,
    play() { this.plays++; const me = this, ok = !(o.refuse === 'always' || (o.refuse === 'loud' && !this.muted)); if (ok) { me.paused = false; me.ended = false; } return ok ? __kept() : __broke(new Error('NotAllowedError')); },
    pause() { this.paused = true; }, load() {}, removeAttribute(k) { if (k === 'src') { this.src = ''; this.freed = true; } } });
  // the scene's frame loop on a made-up opening, as src/walkopening.js asks: the video's hook first, then the film's; the keys are the film's own. keys: { seconds: code }; o.dur: { key: the seconds of its recording };
  // o.fetch: 'ok' (the file, as a blob), 'missing' (404), 'refused' (the page may not fetch); o.stop: s to stop at
  window.__genie = (q, o, keys) => __at(q, () => { o = o || {}; const c = __ctx(), S = OPENSTAGE; S.reset(); S.startZoom(false); localStorage.removeItem(INTROFILM.store);
    const vids = [], asked = [], made = [], gone = [], keepDoc = document, keepPaint = openingPaint, keepBuild = S.build, keepFetch = fetch, keepURL = typeof URL === 'undefined' ? undefined : URL, done = {}, dt = 1000 / 60; let paints = 0, t = 0, last = null;
    document = { createElement: tag => { if (tag !== 'video') return keepDoc.createElement(tag); const v = __vid(o); vids.push(v); return v; } }; openingPaint = () => { paints++; }; S.build = () => true;
    fetch = u => { asked.push(String(u)); return o.fetch === 'refused' ? __broke(new Error('no fetch on this page')) : __kept({ ok: o.fetch !== 'missing', blob: () => __kept({ blob: true }) }); };
    URL = { createObjectURL: b => { made.push('blob:' + made.length); return made[made.length - 1]; }, revokeObjectURL: u => { gone.push(u); } };
    const d = o.dur || null, O = { film: o.nofilm ? null : introFilmNew(d ? k => d[k] || 0 : null), map: null, m: { ctx: c.ctx, tex: { refresh() {} } }, phase: 'zoom' }, st = O.film, beats = [];
    try { const G = genieIntroStart({}, O), v = vids[0] || null, src0 = v ? v.src : null; let B = null, vid0 = 0;
      while (st && t < 400000) { Object.keys(keys || {}).forEach(k => { if (!done[k] && t >= +k * 1000) { done[k] = 1; introFilmKey(st, keys[k]); } });
        if (v && o.late != null && t >= o.late * 1000) v.readyState = 4;
        if (v && !v.paused) { v.currentTime = Math.min(v.duration, v.currentTime + dt / 1000); if (v.currentTime >= v.duration) { v.ended = true; v.paused = true; } }
        vid0 = c.vid; const on = genieIntroFrame(O, dt) || (O.film && introFilmFrame(O, dt)); if (!on) break; t += dt;
        const id = st.phase === 'cards' ? INTROFILM.cards[st.i].id : st.phase, tag = id + ':' + st.i;
        if (tag !== last) { last = tag; B = { id, at: +(t / 1000).toFixed(2), live: false, drawn: 0, from: null, to: null, quiet: 0 }; beats.push(B); }
        const live = !!(G && G.live); if (live) { B.live = true; if (B.from === null) B.from = +v.currentTime.toFixed(2); B.to = +v.currentTime.toFixed(2); } else if (v && !v.paused) B.quiet++;   // quiet: frames the video ran while it was not the picture
        B.drawn += c.vid - vid0;
        if (o.stop != null && t >= o.stop * 1000) break; }
      return { vids: vids.length, asked, src: src0, beats, end: +(t / 1000).toFixed(2), how: st ? st.how : null, seen: introFilmSeen(), over: O.film === null, paints,
        v: v ? { freed: v.freed, paused: v.paused, muted: v.muted, plays: v.plays, ended: v.ended, src: v.src } : null, made: made.length, gone: gone.length, has: !!(st && 'genie' in st), words: c.said.filter((x, i, a) => a.indexOf(x) === i) };
    } finally { document = keepDoc; openingPaint = keepPaint; S.build = keepBuild; fetch = keepFetch; URL = keepURL; } });
`);
const ON = '?genieintro=1', DUR = { 'intro.10.a': 1.44, 'intro.10.b': 3.74, 'intro.10.c': 2.46, 'intro.15.a': 2.14, 'intro.15.b': 2.61 }, X = J('GENIEINTRO'), F = J('({ out: INTROFILM.out, back: INTROFILM.back, quick: INTROFILM.quick, ids: INTROFILM.cards.map(c => c.id), hull: uiText(INTROFILM.hull) })');
const VID = Object.keys(X.beats), by = (r, id, k = 0) => r.beats.filter(b => b.id === id)[k], ids = r => r.beats.map(b => b.id).join(), D = JSON.stringify(DUR);
// to the present day in a few seconds: Right through the eight history beats
const SKIP = n => Object.fromEntries(Array.from({ length: n }, (_, i) => [(0.5 + i * 0.3).toFixed(1), 'ArrowRight']));

console.log('B. off: the game without it');
const off = P(`return __genie('?genieintro=0', { dur: ${D} });`), off0 = P(`return __genie('?genieintro=0', { stop: 3 });`);
check('with the switch off no video element is made, nothing is fetched, and the film plays', off.vids === 0 && off.asked.length === 0 && off.has === false && ids(off) === F.ids.concat(['out', 'back']).join() && off0.vids === 0 && off0.asked.length === 0 && off0.has === false, JSON.stringify([off.vids, off.asked, ids(off)]).slice(0, 300));
check('on, but no film due (the save has seen it): no element, no fetch', (() => { const r = P(`return __genie('${ON}', { nofilm: true });`); return r.vids === 0 && r.asked.length === 0; })());

console.log('C. the segments and the rules (pure)');
check('the two video beats are beats of the film, and the second segment begins where the first stops and runs to the take\'s end', VID.join() === 'now,longhaul' && VID.every(id => F.ids.includes(id)) && X.beats.now.from === 0 && X.beats.longhaul.from === X.beats.now.to && X.beats.longhaul.to === null && X.beats.now.to > 0 && X.beats.now.to < X.take.secs
  && P(`return [genieIntroLen(genieIntroSeg('now'), 21.5), genieIntroLen(genieIntroSeg('longhaul'), 21.5), genieIntroLen(genieIntroSeg('longhaul'), NaN), genieIntroLen(genieIntroSeg('longhaul'), 30), genieIntroSeg('hale'), genieIntroSeg('toString')];`).join() === [X.beats.now.to, 21.5 - X.beats.now.to, X.take.secs - X.beats.now.to, 30 - X.beats.now.to, '', ''].join());
check('a beat\'s turn: a video beat whose video can play starts it; one that cannot is the comic\'s; leaving it stops it; the film\'s ending leaves what is up', P(`const g = genieIntroNew(), r = []; [[7, 'peace', true], [8, 'now', true], [8, 'now', true], [9, 'hale', true], [8, 'now', false], [7, 'peace', true], [13, 'longhaul', true], [-1, null, true]].forEach(a => r.push(genieIntroTurn(g, a[0], a[1], a[2]) + ':' + g.live)); return r;`).join() === 'null:false,start:true,null:true,stop:false,null:false,null:false,start:true,null:true');
check('the picture is whole and never stretched: 16:9 fills the frame, anything else gets bars', P(`return [genieIntroFit(1280, 720), genieIntroFit(1920, 1080), genieIntroFit(1000, 1000), genieIntroFit(2560, 1080), genieIntroFit(0, 0)].map(r => [r.x, r.y, r.w, r.h].join());`).join('|') === '0,0,1280,720|0,0,1280,720|280,0,720,720|0,90,1280,540|0,0,1280,720');
check('the opening comes up out of full dark after a video; after Esc the film\'s own veil is already that', P(`return [genieIntroExtra(0.5, 1), +genieIntroExtra(0.25, 0.5).toFixed(4), genieIntroExtra(0.6, 0.6), genieIntroExtra(1, 1), genieIntroExtra(0, 0)];`).join() === [1, +(1 - 0.5 / 0.75).toFixed(4), 0, 0, 0].join());
check('the video\'s own sound is quiet, follows the effects\' volume, and is off with the film\'s sound', P(`return [genieIntroGain(true, 1), genieIntroGain(true, 0.5), genieIntroGain(false, 1), genieIntroGain(true)];`).join() === [X.level, X.level * 0.5, 0, X.level].join() && X.level > 0 && X.level <= 0.5);

console.log('D. on: the film as it is, the video on its two beats');
for (const q of ['', '&introfast=0']) {
  const K = q ? JSON.stringify(SKIP(8)) : 'null', base = P(`return __genie('${q ? '?' + q.slice(1) : ''}', { dur: ${D} }, ${K});`), run = P(`return __genie('${ON}${q}', { dur: ${D} }, ${K});`), name = q ? 'the full cut' : 'the quick cut', T = by(run, 'longhaul'), N = by(run, 'now');
  check(`${name}: one element, the take fetched once when the film starts, never played before its beat`, run.vids === 1 && run.asked.join() === X.take.file && run.made === 1 && run.beats.slice(0, 8).every(b => b.quiet === 0 && b.drawn === 0), JSON.stringify([run.vids, run.asked, run.made]));
  check(`${name}: every beat of the film in the film's order, and every beat before the title begins exactly when it does with the switch off`, ids(run) === ids(base) && run.beats.slice(0, 13).every((b, i) => b.at === base.beats[i].at) && T.at === by(base, 'longhaul').at, JSON.stringify([run.beats.map(b => [b.id, b.at]), base.beats.map(b => [b.id, b.at])]).slice(0, 600));
  check(`${name}: the video is the picture of 2219 and of the title, and of no other beat (the four cards are the comic's)`, run.beats.filter(b => b.live).map(b => b.id).join() === 'now,longhaul,out,back' && run.beats.every(b => (b.drawn > 0) === (b.live && b.id !== 'back')) && ['hale', 'arjun', 'pim', 'noor'].every(id => !by(run, id).live && by(run, id).quiet === 0), JSON.stringify(run.beats));
  check(`${name}: 2219 is the first segment from 0 s and never past ${X.beats.now.to} s; the title takes up at ${X.beats.now.to} s and runs to the take's end, and the beat stays until it has`, N.from <= 0.05 && N.to <= X.beats.now.to + 0.02 && N.to > 3 && near(T.from, X.beats.longhaul.from, 0.05) && near(T.to, 21.5, 0.05) && by(run, 'out').at - T.at >= 21.5 - X.beats.longhaul.from - 0.05 && by(run, 'out').at - T.at >= by(base, 'out').at - by(base, 'longhaul').at - 0.02, JSON.stringify([N, T, by(run, 'out'), by(base, 'out')]));
  check(`${name}: the end is the film's: marked seen, ended by itself, the film gone, the opening painted, the video and its file let go`, run.seen === true && run.how === 'done' && run.over === true && run.paints > 0 && near(run.end - by(run, 'out').at, F.out + F.back, 0.1) && run.v.freed === true && run.v.paused === true && run.gone === 1, JSON.stringify([run.seen, run.how, run.over, run.end, run.v, run.gone]));
  check(`${name}: the beat's own lines are in boxes over the video, and her name is on the title`, ['intro.10.a', 'intro.10.b', 'intro.15.a', 'intro.15.b'].every(k => run.words.includes(J(`uiText('${k}')`))) && run.words.includes(J(`uiText('intro.15.h')`).toUpperCase()), JSON.stringify(run.words).slice(0, 300));
}

console.log('E. keys: the film\'s own, across comic and video beats');
const back = P(`return __genie('${ON}', { dur: ${D}, stop: 14 }, Object.assign(${JSON.stringify(SKIP(8))}, { 6: 'ArrowLeft', 7: 'ArrowRight' }));`);
check('Left from a video beat is the beat before, a comic one, and the video stops; coming back starts the segment again', ids(back).startsWith(F.ids.slice(0, 9).join() + ',peace,now') && by(back, 'now').live && by(back, 'now').to > 2 && !by(back, 'peace', 1).live && by(back, 'peace', 1).quiet === 0 && by(back, 'peace', 1).drawn === 0 && by(back, 'now', 1).live && by(back, 'now', 1).from <= 0.05, JSON.stringify(back.beats.slice(7)));
const back2 = P(`return __genie('${ON}', { dur: ${D}, stop: 12 }, Object.assign(${JSON.stringify(SKIP(13))}, { 7: 'ArrowLeft', 8: 'Enter' }));`);
check('the same on the title: Left is Noor\'s card, and the title again takes up its segment from its start', by(back2, 'longhaul').live && !by(back2, 'noor', 1).live && by(back2, 'noor', 1).quiet === 0 && by(back2, 'longhaul', 1).live && near(by(back2, 'longhaul', 1).from, X.beats.longhaul.from, 0.05), JSON.stringify(back2.beats.slice(12)));
const next = P(`return __genie('${ON}', { dur: ${D}, stop: 8 }, Object.assign(${JSON.stringify(SKIP(8))}, { 5: 'Space' }));`);
check('Enter, Space or Right on a video beat is the next beat at once, as on the film', by(next, 'now').live && near(by(next, 'hale').at, 5, 0.1) && !by(next, 'hale').live && by(next, 'hale').quiet === 0, JSON.stringify(next.beats.slice(8)));
const esc = P(`return __genie('${ON}', { dur: ${D} }, Object.assign(${JSON.stringify(SKIP(8))}, { 5: 'Escape' }));`);
check('Esc on a video beat is the film\'s own skip: marked seen, a quick dip under the video\'s frame, the opening', esc.how === 'skip' && esc.seen === true && esc.over === true && near(esc.end, 5 + F.quick + F.back, 0.1) && esc.v.freed === true && by(esc, 'out').drawn > 0, JSON.stringify([esc.beats.slice(8), esc.end]));
const escComic = P(`return __genie('${ON}', { dur: ${D} }, { 3: 'Escape' });`);
check('Esc on a comic beat: the film\'s own, and no video frame is ever drawn', escComic.how === 'skip' && escComic.seen === true && escComic.beats.every(b => b.drawn === 0 && b.quiet === 0) && escComic.v.freed === true, JSON.stringify(escComic.beats));

console.log('F. the fallback: the film\'s own beat, per beat');
const offK = P(`return __genie('?genieintro=0', { dur: ${D} }, ${JSON.stringify(SKIP(8))});`), sameAsOff = r => ids(r) === ids(offK) && r.beats.every((b, i) => b.at === offK.beats[i].at) && r.end === offK.end && r.beats.every(b => !b.live && b.drawn === 0);
const miss = P(`return __genie('${ON}', { dur: ${D}, fetch: 'missing', ready: 0 }, ${JSON.stringify(SKIP(8))});`);
check('a missing file: every beat is the comic\'s, at the film\'s own times to the frame, and the film ends as it does', sameAsOff(miss) && miss.seen === true && miss.how === 'done' && miss.v.plays === 0, JSON.stringify([ids(miss), miss.end, offK.end]));
const never = P(`return __genie('${ON}', { dur: ${D}, ready: 0 }, ${JSON.stringify(SKIP(8))});`);
check('a video that is never ready: the same', sameAsOff(never) && never.v.plays === 0, JSON.stringify([ids(never), never.end, offK.end]));
const late = P(`return __genie('${ON}', { dur: ${D}, ready: 0, late: 6 }, ${JSON.stringify(SKIP(8))});`);
check('not ready when 2219 comes up, ready by the title: 2219 is the comic beat (nothing restarts), the title is the video', !by(late, 'now').live && by(late, 'now').drawn === 0 && by(late, 'now').at === by(offK, 'now').at && by(late, 'hale').at === by(offK, 'hale').at && by(late, 'longhaul').live && near(by(late, 'longhaul').from, X.beats.longhaul.from, 0.05) && late.how === 'done', JSON.stringify(late.beats.slice(8)));
const loud = P(`return __genie('${ON}', { dur: ${D}, refuse: 'loud', stop: 6 }, ${JSON.stringify(SKIP(8))});`), refused = P(`return __genie('${ON}', { dur: ${D}, refuse: 'always' }, ${JSON.stringify(SKIP(8))});`);
check('play() refused with sound: asked again muted, and the beat is the video', by(loud, 'now').live && by(loud, 'now').to > 1 && loud.v.muted === true, JSON.stringify([by(loud, 'now'), loud.v]));
check('play() refused even muted: the comic beats, and the film goes on to its own end', by(refused, 'now').to === by(refused, 'now').from && by(refused, 'hale').at === by(offK, 'hale').at && refused.how === 'done' && refused.seen === true && refused.end === offK.end, JSON.stringify([by(refused, 'now'), by(refused, 'hale').at, by(offK, 'hale').at, refused.how, refused.seen, refused.end, offK.end]));
const page = P(`return __genie('${ON}', { dur: ${D}, fetch: 'refused', stop: 6 }, ${JSON.stringify(SKIP(8))});`);
check('a page that may not fetch its own files: the element asks for the file itself, and the beat is the video', page.src === X.take.file && page.made === 0 && by(page, 'now').live, JSON.stringify([page.src, page.made, by(page, 'now')]));

console.log('H. the file and the wiring');
check('the take is in the repository, and its name is written in one place', existsSync(new URL('../' + X.take.file, import.meta.url)) && readdirSync(new URL('../src/', import.meta.url)).filter(f => /\.js$/.test(f) && src('src/' + f).includes(X.take.file.split('/').pop())).join() === 'genieintro.js');
check('the scene asks in three lines, each of which does nothing without the file', ['genieIntroStart', 'genieIntroFrame', 'genieIntroLeave'].every(n => { const l = src('src/walkopening.js').split('\n').filter(x => x.includes(n)); return l.length === 1 && l[0].includes(`typeof ${n} === 'function'`); }) && !src('src/walkopening.js').includes('genieIntroKey'));
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
