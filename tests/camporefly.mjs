// smoke: ore taken flies to the cruiser (src/camporefly.js): OFF in the table and on where Troy plays; the motes end at the edge of her hull and never cross her; off the screen they end at its border; the HUD's number lags and always settles on the real store (spent, sold, paused, docked, over, lost, a new battle); pickups merge into one "+N"; no motes with reduced motion; the sim is the same with it on (plain Node, no Chrome)
// Run: node tests/camporefly.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const src = f => readFileSync(ROOT + '/' + f, 'utf8'), code = src('src/camporefly.js').replace(/\/\/.*$/gm, '');

console.log('A. the switch');
check('1 OFF in the table; the N panel has the row, with its words', J('CAMP.flags.oreshot') === false && J('campOreFlyOn()') === false && J(`CAMP_TUNE.rows.some(r => r.id === 'oreshot' && r.kind === 'flag' && r.flag === 'oreshot')`) === true && J(`uiText('camp.ui.tune.row.oreshot')`) === 'Ore flies to the cruiser');
check('2 ON where Troy plays, set as the ace flight is (campLanePage), and the page loads the file', /if \(typeof campLanePage === 'function' && campLanePage\(\)\) CAMP\.flags\.oreshot = true;/.test(code) && src('index.html').includes('<script src="src/camporefly.js"></script>'));
check('3 no clock, no random number, and nothing written on the battle', !/Math\.random|Date\.now|performance\.now|\.rng\b/.test(code) && !/\bC\.[a-zA-Z.]+\s*(=(?!=)|\+=|-=|\+\+|--)/.test(code));
check('4 the scene plays the old blip only with the effect off', /e\.type === 'ore'\) \{ if \(!\(typeof campOreFlyOn === 'function' && campOreFlyOn\(\)\)\) beep\(900/.test(src('src/campaignscene.js')));

console.log('B. the arcs');
const arcs = J(`(() => { const o = { end: 0, inside: 0, outline: 0, slow: 0, n: 0, start: 0 };
  for (let a = 0; a < 24; a++) for (const d of [140, 420, 1500, 5000]) { const H = campOreHull({ x: 300, y: -200, rot: a * 0.7 }, 100), th = a / 24 * 2 * Math.PI, px = H.x + Math.cos(th) * d, py = H.y + Math.sin(th) * d;
    for (const w of [-1, -0.4, 0, 0.5, 1]) { const m = { x: px, y: py, fx: 40 * Math.cos(th + w * 1.75), fy: 40 * Math.sin(th + w * 1.75), bow: w }, E = campOreEdge(H, th, w); o.n++;
      const loc = p => { const dx = p.x - H.x, dy = p.y - H.y, c = Math.cos(H.rot), s = Math.sin(H.rot); return Math.hypot((dx * c + dy * s) / H.a, (dy * c - dx * s) / H.b); };
      const e = campOreAt(m, 1, E, 1), b = campOreAt(m, 0, E, 1); o.end = Math.max(o.end, Math.hypot(e.x - E.x, e.y - E.y)); o.start = Math.max(o.start, Math.hypot(b.x - px, b.y - py)); o.outline = Math.max(o.outline, Math.abs(loc(E) - 1));
      for (let q = 0; q <= 1; q += 0.02) if (loc(campOreOut(H, campOreAt(m, q, E, 1))) < 1 - 1e-9) o.inside++;
      const v = q => { const p = campOreAt(m, q, E, 1), r = campOreAt(m, q + 0.01, E, 1); return Math.hypot(p.x - r.x, p.y - r.y); }; if (d >= 420 && !(v(0.98) > v(0.6))) o.slow++; } }
  return o; })()`);
check('5 every mote starts at the pickup and ends on her outline, from any side and any distance, whichever way she points', arcs.n === 480 && arcs.end < 1e-6 && arcs.start < 1e-6 && arcs.outline < 1e-9, JSON.stringify(arcs));
check('6 none is ever inside her outline, and they gather speed as they near her', arcs.inside === 0 && arcs.slow === 0, JSON.stringify(arcs));
check('7 the outline holds her whole picture (every corner of the cruiser\'s shape is inside it)', J(`SLOOK.K.carrier.p.every(q => Math.hypot(q[0] / CAMPOREFLY.hull[0], q[1] / CAMPOREFLY.hull[1]) < 1)`) === true);
check('8 with her off the screen the way ends at the window\'s border on her side; on the screen, or with the pickup off it too, it ends at her', J(`[campOreClip(0, 0, { x: 1000, y: 100 }, { x0: -200, y0: -100, x1: 200, y1: 100 }), campOreClip(0, 0, { x: 50, y: 20 }, { x0: -200, y0: -100, x1: 200, y1: 100 }), campOreClip(-900, 0, { x: 1000, y: 100 }, { x0: -200, y0: -100, x1: 200, y1: 100 })].map(p => [p.x, p.y, p.cut].join())`).join('|') === '200,20,true|50,20,false|1000,100,false');
check('9 three to six motes by the amount, at most two in a far view, and those smaller and at about half the strength', J('[4, 12, 20, 40, 500].map(v => campOreCount(v, 1))').join() === '3,4,5,6,6' && J('[4, 20, 500].map(v => campOreCount(v, 0.1))').join() === '2,2,2' && J('[campOreLight(1), campOreLight(0.1)].map(v => [v.a, v.r].join())').join('|') === '1,1|' + J('[CAMPOREFLY.light.a, CAMPOREFLY.light.r].join()'));

console.log('C. the number');
g.run(`CAMP.flags.oreshot = true; window.beeps = [];
  window.mk = (seed) => { const C = campNew('lab', [], { seed: seed || 3 }); C.god = true; C.events.length = 0; C.ore = 100; const d = { f: 0, l: 0 }; const G = () => { const o = { d: 0, clear() { o.d = 0; return o; }, fillStyle() { return o; }, fillCircle() { o.d++; return o; }, lineStyle() { return o; }, lineBetween() { o.d++; return o; }, strokeCircle() { return o; }, setDepth() { return o; }, setBlendMode() { return o; } }; return o; };
    const S = { camp: C, mode: 'play', add: { graphics: G }, cameras: { main: { zoom: 1, worldView: { x: -1e5, y: -1e5, width: 2e5, height: 2e5 }, shake() {} } } }; campJuiceReset(S); return S; };
  window.take = (S, n, x, y) => { const C = S.camp; C.ore = Math.min(CAMP.ore.cap, C.ore + n); campJuiceEvent(S, { type: 'ore', x: C.carrier.x + (x || 500), y: C.carrier.y + (y || 80), n, id: 'x' }); };
  window.go = (S, ms) => { for (let t = 0; t < ms; t += 16) campJuiceFrame(S, 16); };
  window.shown = S => campCruiserStatus(S.camp).ore.n;`);
check('10 the store rises at the pickup, the number shown only as the motes land, and it ends on the store', J(`(() => { const S = mk(); take(S, 12); const a = [S.camp.ore, shown(S)]; go(S, 700); a.push(shown(S)); let last = 0, up = true, seen = {}; for (let i = 0; i < 80; i++) { go(S, 16); const v = shown(S); if (v < last) up = false; last = v; seen[v] = 1; } return a.concat(shown(S), up, Object.keys(seen).length > 4, S.juice.ore.B.length); })()`).join() === '112,100,100,112,true,true,0');
check('11 it lands within 0.7 to 1.4 s from near and from very far', J(`[130, 900, 9000].every(d => { const S = mk(); take(S, 20, d, 0); go(S, 690); const a = shown(S) === 100; go(S, 900); return a && shown(S) === 120; })`) === true);
check('12 ore spent while motes are in the air: the number follows the store and settles on it', J(`(() => { const S = mk(); take(S, 12); go(S, 300); S.camp.ore -= 60; const a = shown(S); go(S, 1500); return [a, shown(S), S.camp.ore]; })()`).join() === '40,52,52');
check('13 all of it sold in the air: never under nothing, and nothing at the end', J(`(() => { const S = mk(); take(S, 12); go(S, 300); S.camp.ore = 0; const a = shown(S); go(S, 1500); return [a, shown(S)]; })()`).join() === '0,0');
const settles = `(f => { const S = mk(); take(S, 12); go(S, 300); const a = shown(S); f(S); const b = shown(S); go(S, 16); return [a, b, shown(S), S.juice.ore.B.length].join(); })`;
check('14 a pause, the dock, the end of a mission and the cruiser\'s loss: the real number at once', J(`[S => { S.mode = 'pause'; }, S => { campJuiceEvent(S, { type: 'docked', id: 'ceres' }); }, S => { campJuiceEvent(S, { type: 'end', result: 'won' }); }, S => { S.camp.result = 'lost'; }, S => { S.camp.carrier.hp = 0; }, S => { CAMP.flags.oreshot = false; }].map(f => { const r = ${settles}(f); CAMP.flags.oreshot = true; return r; })`).every(r => r === '100,112,112,0'));
check('15 a scene that starts again, and a new battle in the same scene, have none of the last one\'s ore in the air', J(`(() => { const S = mk(); take(S, 12); go(S, 200); const old = S.camp; campJuiceReset(S); const a = shown(S); take(S, 12); go(S, 100); S.camp = mk(4).camp; go(S, 16); return [a, campOreShown(old), shown(S), S.juice.ore.B.length]; })()`).join() === '112,124,100,0');
check('16 a fraction in the store is cut as it always was', J(`(() => { const S = mk(); S.camp.ore = 37.6; take(S, 20); go(S, 2000); return shown(S); })()`) === 57);
check('17 many pickups at once: the number is right, the air holds at most the cap', J(`(() => { const S = mk(); for (let i = 0; i < 40; i++) take(S, 4, 300 + i * 10); const b = S.juice.ore.B.length; go(S, 3000); return [b <= CAMPOREFLY.cap, shown(S), S.juice.ore.B.length]; })()`).join() === 'true,260,0');
check('18 an event of nothing taken (a full bay) shows nothing', J(`(() => { const S = mk(); campJuiceEvent(S, { type: 'ore', x: 0, y: 0, n: 0 }); go(S, 50); return [S.juice.ore.B.length, S.juice.ore.L]; })()`).join() === '0,');

console.log('D. the "+N"');
check('19 pickups close together are one "+N"; one long after is a new one', J(`(() => { const S = mk(); take(S, 12); go(S, 200); take(S, 20); go(S, 1400); const a = S.juice.ore.L.n; go(S, 2500); const gone = S.juice.ore.L; take(S, 6); go(S, 1200); return [a, gone, S.juice.ore.L.n]; })()`).join() === '32,,6');
check('20 it fades in, holds and fades out, rising all the while; the glow is gone before it is', J(`(() => { const G = CAMPOREFLY.gain, L = { n: 5, t0: 0, at: 0 }, A = [0, 60, 400, G.hold + G.out / 2, G.hold + G.out - 1].map(t => campOreGain(L, t)); return [A[0].a === 0, A[1].a > 0 && A[1].a < 1, A[2].a === 1, A[3].a > 0.4 && A[3].a < 0.6, A[4].a < 0.01, A[4].up > A[2].up && A[2].up > A[1].up, A[0].warm === 1, A[3].warm === 0, campOreGain(L, G.hold + G.out) === null].every(Boolean); })()`) === true);
check('21 reduced motion: no motes, the number at once, and the "+N"', J(`(() => { const keep = campMomentsStill; campMomentsStill = () => true; const S = mk(); take(S, 12); const r = [S.juice.ore.B.length, shown(S), S.juice.ore.L.n]; campMomentsStill = keep; return r; })()`).join() === '0,112,12');

console.log('E. the cost, and the sim');
check('22 idle: no layer is made and nothing is drawn; one burst draws and then the layer is cleared', J(`(() => { const S = mk(); go(S, 200); const a = !S.oreFlyG; take(S, 12); go(S, 500); const b = S.oreFlyG.d; go(S, 2000); return [a, b > 10 && b < 250, S.oreFlyG.d, S.juice.ore.drawn]; })()`).join() === 'true,true,0,false');
const fight = on => g.run(`(() => { CAMP.flags.oreshot = ${on}; const C = campNew(1, [], { seed: 9, mission: 1 }); C.god = true; const S = mk(); S.camp = C; campJuiceReset(S); const f = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter') || C.carrier; let took = 0;
  for (let i = 0; i < 30 * 60; i++) { if (i % 90 === 0) C.pickups.push({ id: 'p' + i, kind: 'chunk', x: f.x + 20, y: f.y, ore: 20, born: C.t }); campStep(C, 1 / 30); C.events.splice(0).forEach(e => { if (e.type === 'ore') took++; campJuiceEvent(S, e); }); campJuiceFrame(S, 33); campCruiserStatus(C); }
  return took + '#' + C.ore + '#' + C.ships.map(u => [u.id, u.x, u.y, u.rot, u.hp].join()).join('|') + '#' + C.rng(); })()`);
const off = fight(false), on = fight(true); g.run('CAMP.flags.oreshot = true');
check('23 a minute of 1.2 with ore taken all through it ends the same to the last digit and random number, on or off', off === on && +off.split('#')[0] >= 10, off.slice(0, 80) + ' / ' + on.slice(0, 80));
check('24 the piece is alive (it never threw) and no error was logged', J(`!CAMPJUICE.parts.find(p => p.id === 'oreshot').dead`) === true && g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
