// smoke: the opening's map intro (play lane only, src/openmap.js): ON by default since 13 Dec 2026; with ?openmap=0 the opening is as before; with it on a new game sees the four lines in order, the regions light in order, Enter steps, Esc skips, about 15 s left alone, then the opening's own first beat
// Card space-game-map-intro (Troy, 12 Dec 2026: "a quick intro.. to help understand the universe.. solar system... without giving anything away"; "want the player to have a mental model").
// Run: node tests/openmap.mjs   (exit code 1 on a failed check). The picture is looked at in Chrome by hand; this is the words, the clock, the keys and the wiring.
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const P = e => J(`(() => { ${e} })()`);
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
g.run(`
  window.__at = (q, f) => { const keep = location; location = { search: q }; try { return f(); } finally { location = keep; } };
  window.__on = f => __at('?openmap=1', f);
  window.__ctx = () => { const said = []; let calls = 0; const mk = () => new Proxy(function () {}, { get: (t, k) => (k === 'fillText' ? s => { calls++; said.push(String(s)); } : k === 'measureText' ? () => ({ width: 10 }) : k === Symbol.toPrimitive ? () => 0 : k in t ? t[k] : (...a) => { calls++; return mk(); }), set: (t, k, v) => { t[k] = v; return true; }, apply: () => mk() }); return { ctx: mk(), said, n: () => calls }; };
  // the scene's frame loop on a made-up opening: the stage's paint is counted (and runs the stage's clock, as the real one does); keys: { seconds: code }
  window.__play = (keys, step) => { const c = __ctx(), S = OPENSTAGE; S.reset(); S.startZoom(false); const O = { map: openMapNew(), m: { ctx: c.ctx, tex: { refresh() {} } }, phase: 'zoom' };
    const keepPaint = openingPaint, keepBuild = S.build; let paints = 0, ztMap = 0; openingPaint = (m, dt) => { paints++; S.st.zt += dt; }; S.build = () => true;
    const lines = [], lit = [], order = [], dt = step || 1000 / 60; let t = 0, last = -1, done = {}, how = null, firstPaint = null; const st = O.map;
    try { while (t < 60000) { Object.keys(keys || {}).forEach(k => { if (!done[k] && t >= +k * 1000) { done[k] = 1; openMapKey(st, keys[k]); } });
      const on = openMapFrame(O, dt); if (!on) break; t += dt;
      if (st.phase === 'lines' && st.i !== last) { last = st.i; lines.push([OPENMAP.lines[st.i].key, +(t / 1000).toFixed(2)]); }
      const L = openMapLit(st); ['inners', 'belt', 'rim'].forEach(id => { if (L[id] && order.indexOf(id) < 0) { order.push(id); lit.push([id, st.i, +(t / 1000).toFixed(2)]); } });
      if (paints === 0) ztMap = S.st.zt; else if (firstPaint == null) firstPaint = +(t / 1000).toFixed(2); }
      how = st.how;
    } finally { openingPaint = keepPaint; S.build = keepBuild; }
    return { lines, lit, end: +(t / 1000).toFixed(2), how, map: O.map, paints, ztMap, zt: S.st.zt, firstPaint, phase: S.st.phase, said: c.said }; };
`);
const KEYS = ['open.map.1', 'open.map.2', 'open.map.3', 'open.map.4'], WORDS = ['The slip-drive made the planets minutes apart.', 'Earth and Mars held the centre. The Rim wanted its own way.', 'There was a war. Then a peace, and one fleet to keep it.', 'That was nineteen years ago.'];

console.log('A. the switch: ON in the table (Troy, 13 Dec 2026: yes); the address still wins');
check('the switch is ON in the table; ?openmap=1 turns it on and ?openmap=0 off, whatever the table says (both tables are then put OFF for the rest of this file: the sections below turn the map and the hook on by the address)', /\n    openmap: true, /.test(src('src/campaign.js')) && /\n    openhook: true, /.test(src('src/campaign.js')) && J('openMapOn()') === true && J('__on(openMapOn)') === true && P(`const r = []; CAMP.flags.openmap = true; r.push(__at('', openMapOn)); r.push(__at('?x=1&openmap=0', openMapOn)); CAMP.flags.openmap = false; return r;`).join() === 'true,false');
check('the page loads the file after the stage and the hook', /<script src="src\/openstage\.js"><\/script>\n<script src="src\/openhook\.js"><\/script>\n<script src="src\/openmap\.js"><\/script>/.test(src('index.html')) && J(`typeof OPENMAP === 'object'`));

g.run('CAMP.flags.openmap = false; CAMP.flags.openhook = false;');
console.log('B. off: the opening is as before');
const wo = src('src/walkopening.js'), mine = wo.split('\n').filter(l => /openMap/.test(l));
check('off, nothing is made: no map for a new game, and a frame with no map draws nothing and gives the frame back', P(`const c = __ctx(), O = { map: openMapStart({ ctx: {} }, { skip: false }), m: { ctx: c.ctx, tex: { refresh() { throw new Error('drawn'); } } } }; return [O.map === null, openMapFrame(O, 16.67), c.n(), openMapDue({}, null), openMapKey(null, 'Enter')];`).join() === 'true,false,0,false,false');
check('the scene asks in three lines, each of which does nothing while there is no map', mine.length === 3 && /^    O\.map = typeof openMapStart === 'function' \? openMapStart\(w, O\) : null;/.test(mine[0]) && /^      if \(O\.map && typeof openMapKey === 'function' && openMapKey\(O\.map, e\.code\)\) return;/.test(mine[1]) && /^    if \(O\.map && typeof openMapFrame === 'function' && openMapFrame\(O, dt\)\) return;/.test(mine[2]), mine.join('\n'));
check('the beats, the talk and the walk\'s steps are the ones that were (the hook off: five beats; on: its seven), with the map on or off', P(`const f = () => [OPENING.beats.join(), openHookBeats(OPENING.beats).join(), otLines('airlock').map(l => l.key).join()].join('|'); const a = f(), b = __on(f), c = __at('?openhook=1', f), d = __at('?openmap=1&openhook=1', f); return [a === b, c === d, a, c];`).join('#') === 'true#true#airlock,room,seen,comm,order|airlock,room,seen,comm,order|open.airlock.1#airlock,room,seen,comm,order|airlock,window,room,poster,seen,comm,order|open.hook.ship1,open.hook.hale1,open.hook.ship2,open.airlock.1');
check('no existing word changed', J(`UI_TEXT['open.airlock.1']`) === 'Welcome aboard, Commander Hale.' && J(`UI_TEXT['open.hint']`) === 'Enter  next' && J(`UI_TEXT['open.hook.ship2']`) === 'Record sealed.');

console.log('C. the words');
const md = src('content/text/openmap.md'), rows = [...md.matchAll(/^\| (open\.map\.[\w.]+) \| (.*) \|$/gm)].map(m => [m[1], m[2]]);
check('the four lines are the brief\'s drafts, as content keys, the file and the table the same', KEYS.every((k, i) => J(`uiText('${k}')`) === WORDS[i]) && rows.length === 16 && rows.every(r => J(`UI_TEXT[${JSON.stringify(r[0])}]`) === r[1]) && J(`Object.keys(UI_TEXT).filter(k => /^open\\.map\\./.test(k)).length`) === 16);
check('the regions\' names are keys too: THE INNERS, THE BELT, THE RIM; every name on the map comes from the content', J(`OPENMAP.regions.map(r => uiText(r.key))`).join('|') === 'THE INNERS|THE BELT|THE RIM' && J(`OPENMAP.bodies.map(b => uiText(b.key))`).join() === 'Earth,Mars,Ceres,Jupiter,Saturn,Uranus,Neptune' && J(`uiText('open.map.name.sun')`) === 'Sun');
const bad = /stenton|free guard|drone|\bAIs?\b|\ba\.i\.|gate|\bwon\b|\bwin|victor|republic|new rim|admiral|hale/i;
check('nothing is given away: no Stenton, Free Guard, drones, AIs, gate, who won, Rim Republic or New Rim in any open.map text', rows.every(r => !bad.test(r[1])) && bad.test('The AI won at the gate'), rows.filter(r => bad.test(r[1])).join());
check('shown only: the voice pack rules them not spoken, and its list has none of them', J(`['open.map.1', 'open.map.rim', 'open.map.name.earth', 'open.map.hint'].every(k => { const f = voicePackFamily(k); return !!f && !f.spoken; })`) && P(`const c = voicePackCatalogue(), w = ${JSON.stringify(WORDS)}; return c.lines.filter(l => /^open\\.map\\./.test(l.key || '') || w.includes(l.text)).length;`) === 0 && J(`__on(() => { const c = voicePackCatalogue(), w = ${JSON.stringify(WORDS)}; return c.lines.filter(l => /^open\\.map\\./.test(l.key || '') || w.includes(l.text)).length; })`) === 0);

console.log('D. when');
check('only a new game: no save, or a save with no mission won; never once one is won; never on the title\'s Esc or Single Mission', P(`return __on(() => { const won = Object.assign(campProgressNew(), { mission: 1, results: { '1.1': { score: 2400 } } }); return [openMapDue({}, null), openMapDue({}, campProgressNew()), openMapDue({}, won), openMapDue({ openSkip: true }, null), openMapDue({ openCut: true }, null)]; });`).join() === 'true,true,false,false,false');
check('the scene makes it from the save: a fresh one gets the map, one with 1.1 won gets none', P(`return __on(() => { const r = []; campProgressSave(campProgressNew()); r.push(!!openMapStart({ ctx: {} }, { skip: false })); r.push(!!openMapStart({ ctx: {} }, { skip: true })); r.push(!!openMapStart({ ctx: { openCut: true } }, { skip: false })); campProgressSave(Object.assign(campProgressNew(), { mission: 1, results: { '1.1': { score: 2400 } } })); r.push(!!openMapStart({ ctx: {} }, { skip: false })); campProgressSave(campProgressNew()); return r; });`).join() === 'true,false,false,false');

console.log('E. left alone');
const run = J('__play()');
check('the four lines come in order, 3.5 s each', run.lines.map(l => l[0]).join() === KEYS.join() && run.lines.every((l, i) => Math.abs(l[1] - 3.5 * i) < 0.06), JSON.stringify(run.lines));
check('the regions light in order: the Inners with line 1, the Rim during line 2, the Belt with line 3', run.lit.map(l => l[0] + l[1]).join() === 'inners0,rim1,belt2' && run.lit[1][2] > 3.5 + 1 && run.lit[1][2] < 7, JSON.stringify(run.lit));
check(`it is 13 to 17 s in all (${run.end} s), and it ends by itself`, run.end >= 13 && run.end <= 17 && run.how === 'done' && run.map === null, JSON.stringify(run.end));
check('the stage\'s clock stands still under the map, and the opening\'s own picture comes up out of the dark in the last part: the shot starts from its first frames', run.ztMap === 0 && run.paints > 10 && run.firstPaint > 14 && run.zt > 0 && run.zt <= 450 && run.phase === 'zoom', JSON.stringify([run.ztMap, run.paints, run.firstPaint, run.zt, run.phase]));
check('the map draws every line\'s words, the three regions, the planets\' names and the hint; nothing else is written', WORDS.every(w => run.said.includes(w)) && ['THE INNERS', 'THE BELT', 'THE RIM', 'SUN', 'EARTH', 'MARS', 'CERES', 'JUPITER', 'SATURN', 'URANUS', 'NEPTUNE', 'Enter  next     Esc  skip'].every(w => run.said.includes(w)) && [...new Set(run.said)].length === 16, [...new Set(run.said)].join('|'));
const cam = P(`const st = openMapNew(), out = [openMapCam(st)]; for (let i = 0; i < 60 * 15; i++) { openMapStep(st, 1 / 60); if (i % 60 === 59) out.push(openMapCam(st)); } return out;`);
const earth = J(`OPENMAP.bodies[0].x`), scr = (c, x) => 640 + (x - c.x) * c.z;
check('the camera starts on Earth (near the middle, close) and only ever draws back, to the whole map by the Rim\'s line', Math.abs(scr(cam[0], earth) - 640) < 120 && cam[0].z > 1.5 && cam.every((c, i) => !i || c.z <= cam[i - 1].z + 1e-9) && cam[6].z === 1 && cam[6].x === 640 && cam[14].z === 1, JSON.stringify(cam.map(c => +c.z.toFixed(2))));
check('with the whole map up every band and planet is inside the 1280 frame, the bands do not overlap, and the planets lie over the line of words', P(`const M = OPENMAP; return M.regions.every((r, i) => r.x0 > 0 && r.x1 < 1280 && (!i || r.x0 > M.regions[i - 1].x1)) && M.bodies.every(b => { const R = M.regions.find(r => r.id === b.in); return b.x - b.r > R.x0 && b.x + b.r < R.x1; }) && M.band.y1 + 60 < M.caption.y - 20 && M.band.name > 100;`));

console.log('F. the keys');
const step = J(`__play({ 1: 'Enter', 2: 'Space', 3: 'NumpadEnter' })`);
check('Enter, Space or NumpadEnter goes to the next line at once', step.lines.map(l => l[0]).join() === KEYS.join() && Math.abs(step.lines[1][1] - 1) < 0.06 && Math.abs(step.lines[2][1] - 2) < 0.06 && Math.abs(step.lines[3][1] - 3) < 0.06, JSON.stringify(step.lines));
const mash = J(`__play({ 0.3: 'Enter', 0.45: 'Enter', 0.6: 'Enter', 0.75: 'Enter', 0.9: 'Enter', 1.05: 'Enter', 1.2: 'Enter' })`);
check(`mashing Enter clears it in about a second (${mash.end} s)`, mash.end <= 1.3 && mash.map === null, JSON.stringify(mash));
const esc = J(`__play({ 5: 'Escape' })`);
check(`Esc skips the whole intro: a quick dip and the opening begins (${esc.end} s), not the shot itself`, esc.how === 'skip' && esc.end > 5 && esc.end < 5.8 && esc.lines.length === 2 && esc.phase === 'zoom' && esc.map === null, JSON.stringify(esc));
check('the press that took the Campaign door is not the map\'s first Enter; every key is the map\'s while it is up (nothing under it moves)', P(`const st = openMapNew(); openMapStep(st, 0.1); const a = openMapKey(st, 'Enter'), i0 = st.i; openMapStep(st, 0.3); const b = openMapKey(st, 'KeyX'), i1 = st.i; openMapKey(st, 'Enter'); return [a, i0, b, i1, st.i];`).join() === 'true,0,true,0,1');

console.log('G. with the hook on, and off: the hand-over');
const h = P(`const f = () => { const r = __play(); return [r.end, r.lines.length, r.map === null, r.phase, openHookBeats(OPENING.beats)[0], otLines(openHookBeats(OPENING.beats)[0])[0].key]; }; return [__at('?openmap=1', f), __at('?openmap=1&openhook=1', f)];`);
check('the same map either way, and what follows is the opening\'s own first beat: the airlock (the old welcome; with the hook, its first line)', h[0].slice(0, 5).join() === h[1].slice(0, 5).join() && h[0][3] === 'zoom' && h[0][4] === 'airlock' && h[0][5] === 'open.airlock.1' && h[1][5] === 'open.hook.ship1', JSON.stringify(h));
check('a picture that cannot be drawn: no map, the opening goes on', P(`const O = { map: openMapNew(), m: { ctx: null, tex: null } }; return [openMapFrame(O, 16.67), O.map];`).join() === 'false,');

console.log(failed ? `OPENMAP FAIL (${failed} of ${n})` : `OPENMAP OK (${n} checks)`);
process.exit(failed ? 1 : 0);
