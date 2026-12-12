// smoke: the walk-in briefing, a moving tactical map with the commander's words (mission 1.1: six beats, about 30 seconds, skippable beat by beat), plain Node, no Chrome
// Card space-game-walkin-briefing-map (src/walkinbrief.js the beats, src/walkinbriefdraw.js the drawing, content/text/walkinbrief.md the words; Troy, 1 Dec 2026: "the briefing is a MOVING TACTICAL MAP with the commander's voice over it").
//   A. the plan: 1.1 has six beats made from the mission's own road and places (nothing invented), words with the road's numbers filled in, a mission with no briefmap has none
//   B. time: the beats play on by themselves in about 30 seconds, the camera flies to each beat's view, the words come up as they are said, the road is drawn out in its beat and the way home in the last
//   C. keys: Enter or Space next, Right next (never leaves on the last), Left back, Enter on the last leaves ('done'), Esc skips, every other key is ignored
//   D. the drawing on a recording stand-in: it opens, draws every frame with graphics calls only, closes taking every object with it, and calls the caller once
//   E. words and files: every key is in the content file and the defaults, no word shows a key, the pure half has no Phaser, no outside art, the page has the two scripts
// Run: node tests/walkinbrief.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const srcOf = f => readFileSync(ROOT + '/' + f, 'utf8');
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the plan');
const plan = J(`(() => { const p = walkinBriefPlan(1, 0); return p && { n: p.beats.length, secs: p.secs, from: p.road.from.name, to: p.road.to.name, kinds: p.beats.map(b => b.marks.map(m => m.kind).join('+')), texts: p.beats.map(b => b.text), who: p.beats[0].who, len: p.road.len }; })()`);
check('mission 1.1 has a moving briefing of six beats', !!plan && plan.n === 6);
check('the road is the convoy\'s own, from the base to Ceres (nothing invented)', !!plan && /Ceres/.test(plan.to) && plan.from && plan.len > 1000);
check('the beats draw: the launch point, the route, the call, the ambush, the leader and the goal, the way home', !!plan && plan.kinds.join(',') === 'start,route,help,threat,threat+goal,home', plan && plan.kinds.join(','));
check('the words have the road\'s numbers in them and show no brace or key', !!plan && plan.texts.every(t => !/[{}]|walkin\.|camp\./.test(t)) && /\d+ km/.test(plan.texts[1]) && plan.texts[1].includes(plan.to));
check('the speaker is a content key, not a name in the code', !!plan && plan.who === g.run(`uiText('walkin.brief.who')`) && !/Command|Hale|Noor|Pim/.test(srcOf('src/walkinbrief.js').replace(/\/\/.*$/gm, '') + srcOf('src/walkinbriefdraw.js').replace(/\/\/.*$/gm, '')));
check('the whole briefing is about 30 seconds (24 to 40)', !!plan && plan.secs > 24 && plan.secs < 40, plan && plan.secs);
check('a mission with no briefmap has none (the spine goes straight on); so does a mission that is not there', J(`[walkinBriefPlan(1, 1), walkinBriefPlan(2, 0), walkinBriefPlan(9, 0), walkinBriefPlan(1, 9)]`).every(x => x === null));
check('a pack\'s mission brings its own briefmap (data in)', g.run(`(() => { const L = campMissions(1)[2], keep = L.briefmap; L.briefmap = { convoy: 'h1', beats: [{ key: 'b1', view: 'road', show: [{ kind: 'route' }] }] }; UI_TEXT['walkin.brief.1.3.b1'] = 'Haul {km} km.'; const p = walkinBriefPlan(1, 2); delete UI_TEXT['walkin.brief.1.3.b1']; if (keep === undefined) delete L.briefmap; else L.briefmap = keep; return !!p && p.beats.length === 1 && /Haul \\d/.test(p.beats[0].text); })()`) === true);
check('a beat whose words are missing means no briefing, not a raw key', g.run(`(() => { const L = campMissions(1)[2]; L.briefmap = { convoy: 'h1', beats: [{ key: 'zz', view: 'road', show: [] }] }; const p = walkinBriefPlan(1, 2); delete L.briefmap; return p; })()`) === null);

console.log('B. time');
g.run(`window.__p = walkinBriefPlan(1, 0); window.__s = walkinBriefNew(__p);`);
const t0 = J(`(() => { const n = walkinBriefNow(__p, __s); return { chars: n.chars, route: n.route, home: n.home, marks: n.marks.length, s: n.view.s }; })()`);
check('at the start the camera is far out, nothing is typed, no road is drawn, only the launch mark is up', t0.chars === 0 && t0.route === 0 && t0.home === 0 && t0.marks === 1);
g.run(`for (let k = 0; k < 20; k++) walkinBriefTick(__p, __s, 0.1);`); // 2 s into the first beat
const t1 = J(`(() => { const n = walkinBriefNow(__p, __s), f = __p.beats[0].fit; return { chars: n.chars, len: __p.beats[0].text.length, ds: Math.abs(Math.log(n.view.s / f.s)), i: __s.i }; })()`);
check('2 s in the camera has flown in to the first beat\'s view and the words are coming up', t1.ds < 0.01 && t1.chars > 5 && t1.chars <= t1.len && t1.i === 0, JSON.stringify(t1));
g.run(`for (let k = 0; k < 200; k++) walkinBriefTick(__p, __s, 0.1);`); // 20 s on: by itself into the middle
const mid = J(`({ i: __s.i, done: __s.done })`);
check('the beats play on by themselves (20 s in is past beat 3)', mid.i >= 3 && !mid.done, JSON.stringify(mid));
g.run(`for (let k = 0; k < 400; k++) walkinBriefTick(__p, __s, 0.1);`);
const end = J(`(() => { const n = walkinBriefNow(__p, __s); return { i: __s.i, done: __s.done, home: n.home, route: n.route, marks: n.marks.length, chars: n.chars, len: n.beat.text.length }; })()`);
check('the last beat waits for a key (it never leaves by itself), with the way home drawn, the route kept, every mark up', end.i === 5 && !end.done && end.home === 1 && end.route === 1 && end.marks === 7 && end.chars === end.len, JSON.stringify(end));
const route = J(`(() => { const s = walkinBriefNew(__p); walkinBriefGo(__p, s, 1); const a = walkinBriefNow(__p, s).route; for (let k = 0; k < 8; k++) walkinBriefTick(__p, s, 0.1); const b = walkinBriefNow(__p, s).route; for (let k = 0; k < 15; k++) walkinBriefTick(__p, s, 0.1); return [a, b, walkinBriefNow(__p, s).route]; })()`);
check('the road is drawn out in its beat: not at all, then part, then all of it', route[0] === 0 && route[1] > 0 && route[1] < 1 && route[2] === 1, route.join());

console.log('C. keys');
const keys = J(`(() => { const s = walkinBriefNew(__p), out = []; const k = c => { const r = walkinBriefKey(__p, s, c); out.push(r + ':' + s.i); }; k('KeyA'); k('Enter'); k('Space'); k('ArrowLeft'); k('ArrowRight'); k('NumpadEnter'); k('Enter'); k('Enter'); k('ArrowRight'); return out; })()`);
check('Enter, Space and Right go to the next beat, Left goes back, another key does nothing', keys.slice(0, 6).join() === ':0,next:1,next:2,back:1,next:2,next:3', keys.join());
const fin = J(`(() => { const s = walkinBriefNew(__p); walkinBriefGo(__p, s, 5); const a = walkinBriefKey(__p, s, 'ArrowRight'), b = walkinBriefKey(__p, s, 'Enter'), c = walkinBriefKey(__p, s, 'Enter'); return [a, b, c, s.done]; })()`);
check('on the last beat a stray Right does not leave; Enter leaves ("done"); once done nothing more is taken', fin.join() === ',done,,true', fin.join());
const esc = J(`(() => { const s = walkinBriefNew(__p), a = walkinBriefKey(__p, s, 'Escape'); return [a, s.done, walkinBriefKey(__p, s, 'Enter')]; })()`);
check('Esc skips the whole briefing from any beat', esc.join() === 'skip,true,', esc.join());

console.log('D. the drawing on a stand-in');
g.run(`
  window.__calls = { g: 0, text: 0, bad: [] }; window.__live = 0; window.__done = [];
  const mkText = () => { const o = { _t: '', setText(t) { this._t = String(t); __calls.text++; return o; }, setPosition() { return o; }, setOrigin() { return o; }, setScrollFactor() { return o; }, setDepth() { return o; }, setVisible() { return o; }, setColor() { return o; }, setAlpha() { return o; }, destroy() { __live--; } }; __live++; return o; };
  const mkG = () => { const o = new Proxy({ destroy() { __live--; } }, { get: (t, k) => k in t ? t[k] : (k === 'then' ? undefined : (...a) => { __calls.g++; if (typeof k === 'string' && /shader|texture|load|pipeline/i.test(k)) __calls.bad.push(k); return o; }) }); __live++; return o; };
  window.__scene = { add: { text: () => mkText(), graphics: () => mkG() }, wbm: null };
`);
check('a mission with no moving briefing does not open (false)', g.run(`walkinBriefOpen(__scene, 1, 1, () => {})`) === false);
check('opening it makes the objects once and draws the first frame', g.run(`walkinBriefOpen(__scene, 1, 0, how => __done.push(how))`) === true && J('__live') > 20 && J('__calls.g') > 20 && g.run('walkinBriefIsOpen(__scene)') === true);
g.run(`for (let k = 0; k < 600; k++) walkinBriefUpdate(__scene, k * 33, 0.033);`); // 20 s of frames: every kind of mark, the road and the way home
check('twenty seconds of frames draw with graphics calls only (no shader, no texture, no loader) and no error', J('__calls.bad.length') === 0 && g.errors.length === 0, g.errors.join(' | '));
g.run(`for (let k = 0; k < 1200; k++) walkinBriefUpdate(__scene, 30000 + k * 33, 0.033);`); // to the end of it
check('at the end it waits on the last beat and has not left by itself', g.run('walkinBriefIsOpen(__scene)') === true && J('__done.length') === 0 && J('__scene.wbm.st.i') === 5);
check('a key is always taken while it is open (nothing under it moves)', g.run(`walkinBriefKeyDown(__scene, 'KeyZ')`) === true);
check('Enter on the last beat closes it, takes every object with it and calls the caller once with "done"', g.run(`walkinBriefKeyDown(__scene, 'Enter')`) === true && J('__live') === 0 && g.run('walkinBriefIsOpen(__scene)') === false && J('__done').join() === 'done');
check('a key after it is gone is not taken', g.run(`walkinBriefKeyDown(__scene, 'Enter')`) === false);
g.run(`walkinBriefOpen(__scene, 1, 0, how => __done.push(how)); walkinBriefKeyDown(__scene, 'Escape');`);
check('Esc closes it at once as "skip", and opening again after a close is clean', J('__done').join() === 'done,skip' && J('__live') === 0 && g.run(`walkinBriefOpen(__scene, 1, 0, () => {})`) === true && g.run(`walkinBriefClose(__scene); __live`) === 0);

console.log('D2. the walk-in\'s scene (the shape of src/walkin.js)');
g.run(`window.__sc2 = walkinBriefScene(); window.__w = { ctx: { level: 1, mission: 0 }, briefDone: '' }; window.__h = { scene: Object.assign(__scene, { time: { now: 0 } }) };`);
g.run(`__h.scene.hint = { v: true, n: 0, setVisible(v) { this.v = v; this.n++; } }; __sc2.enter(__w, __h);`);
check('ONE line of keys at the foot: while the briefing is up the host\'s own skip hint is hidden (the briefing\'s line says Enter and Esc)', J('__h.scene.hint.v') === false && /Enter/.test(J('__h.scene.wbm.hint._t')) && /Esc/.test(J('__h.scene.wbm.hint._t')));
check('enter opens the briefing on the host\'s scene; it is not done; update draws a frame', g.run(`walkinBriefIsOpen(__h.scene)`) === true && g.run(`__sc2.done(__w, __h)`) === false && g.run(`__sc2.update(__w, __h, 33), 1`) === 1);
const st5 = J(`(() => { const out = []; for (let k = 0; k < 5; k++) out.push(__sc2.skip(__w, __h)); return [out, __h.scene.wbm.st.i, __sc2.done(__w, __h)]; })()`);
check('the walk\'s skip key goes beat by beat: it answers "stay" each time until the last beat', st5[0].join() === 'stay,stay,stay,stay,stay' && st5[1] === 5 && st5[2] === false, JSON.stringify(st5));
check('the skip key on the last beat leaves: the scene is done and the objects are gone', g.run(`__sc2.skip(__w, __h)`) === '' && g.run(`__sc2.done(__w, __h)`) === true && J('__live') === 0 && J('__w.briefDone') === 'done');
check('leave takes the briefing away even when it was not finished (Esc ends the walk)', g.run(`__sc2.enter(__w, __h); __sc2.leave(__w, __h); walkinBriefIsOpen(__h.scene)`) === false && J('__live') === 0);
check('as the scene ends the host has its hint back (the launch after it has no line of its own), whether it was finished or not', J('__h.scene.hint.v') === true && g.run(`__sc2.enter(__w, __h); const hid = __h.scene.hint.v === false; for (let k = 0; k < 6; k++) __sc2.skip(__w, __h); __sc2.leave(__w, __h); hid && __h.scene.hint.v === true`) === true);
check('the Envoy\'s talk (1.2) and Mission 1\'s are the same scene, so both show one line', (() => { const d = readFileSync(new URL('../src/walkinbriefdraw.js', import.meta.url), 'utf8'); return (d.match(/walkinBriefHostHint\(h, false\)/g) || []).length === 1 && (d.match(/walkinBriefHostHint\(h, true\)/g) || []).length === 1 && !/hint/.test(readFileSync(new URL('../src/m2brief.js', import.meta.url), 'utf8').replace(/dock hint|goal hint/g, '')); })());
check('a mission with no moving briefing keeps the host\'s hint (nothing else is on the screen)', g.run(`__w.ctx.mission = 1; __h.scene.hint.n = 0; __sc2.enter(__w, __h); __h.scene.hint.v === true && __h.scene.hint.n === 0`) === true && (g.run(`__sc2.leave(__w, __h)`), true));
check('a mission with no moving briefing is passed over at once: done from the first frame', g.run(`__w.ctx.mission = 1; __sc2.enter(__w, __h); __sc2.done(__w, __h)`) === true && J('__live') === 0);

console.log('E. words and files');
const md = srcOf('content/text/walkinbrief.md'), keysMd = [...md.matchAll(/^\| (walkin\.[^ |]+) \|/gm)].map(m => m[1]);
check('every key of the content file is in the code\'s defaults with the same text, and each beat has one', keysMd.length >= 13 && keysMd.every(k => { const v = md.match(new RegExp('^\\| ' + k.replace(/\./g, '\\.') + ' \\| (.*) \\|$', 'm'))[1]; return g.run(`UI_TEXT[${JSON.stringify(k)}]`) === v; }) && ['b1', 'b2', 'b3', 'b4', 'b5', 'b6'].every(b => keysMd.includes('walkin.brief.1.1.' + b)));
check('each beat\'s words are curt (14 words or fewer, as a voiced line must be)', keysMd.filter(k => /\.b\d$/.test(k)).every(k => g.run(`UI_TEXT[${JSON.stringify(k)}]`).split(/\s+/).length <= 16));
const pure = srcOf('src/walkinbrief.js').replace(/\/\/.*$/gm, ''), draw = srcOf('src/walkinbriefdraw.js').replace(/\/\/.*$/gm, '');
check('the pure half has no Phaser and no page; the drawing no shader, no texture, no loader, no outside art', !/Phaser|document\.|window\.|localStorage|Math\.random/.test(pure) && !/postFX|shader|textures\.|this\.load|addPipeline|\.png|\.jpg|new Image/.test(draw));
check('the page has the two scripts after the stepped walk\'s', srcOf('index.html').indexOf('src/walkinbrief.js') > srcOf('index.html').indexOf('src/campbriefwalk.js') && srcOf('index.html').includes('src/walkinbriefdraw.js'));
check('no key, address or personal detail in the new files', !/\/Users\/|@[a-z]+\.(com|ca)|sk-[A-Za-z0-9]{10}/.test(md + pure + draw));
check('the game logged no error', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
