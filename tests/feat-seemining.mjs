// smoke: Mining you can watch (src/feat_seemining.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-seemining.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
import { lookWorldInstall } from './lookworld-scene.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ seemining: 'table', cinebg: 'table', cinema: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.seemining') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('seemining') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.seemining')") === 'Mining you can watch' && J("campTuneDefault('seemining')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?seemining=0' }"); const a = J("campFeatureOn('seemining')"); g.run("location = { search: '?seemining=1' }"); const b = J("campFeatureOn('seemining')"); g.run("location = { search: '' }"); return a === false && b === J("campFeatureOn('cinebg')"); })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.seemining') === false);
// ---- the rules (src/seemining.js) ----
check('the seam starts where the beam lands, runs through the rock to its far side, jagged, and is the same every time', (() => {
  const P = J('seeMiningSeam(7, 0.3, 13, 27.5)'), P2 = J('seeMiningSeam(7, 0.3, 13, 27.5)'), K = J('SEEMINING.seam'), ax = Math.cos(0.3), ay = Math.sin(0.3), al = P.map(p => p[0] * ax + p[1] * ay), pe = P.map(p => -p[0] * ay + p[1] * ax);
  return P.length === K.n + 1 && JSON.stringify(P) === JSON.stringify(P2) && Math.abs(al[0] + 13) < 1e-9 && Math.abs(pe[0]) < 1e-9 && Math.abs(al[K.n] - 27.5 * K.far) < 1e-9 && al.every((v, i) => i === 0 || v > al[i - 1]) && pe.slice(1).some(v => Math.abs(v) > 0.2) && pe.every(v => Math.abs(v) <= 27.5 * K.jit + 1e-9) && JSON.stringify(J('seeMiningSeam(8, 0.3, 13, 27.5)')) !== JSON.stringify(P);
})());
check('it creeps with the cut: at its start with nothing cut, at its end when the rock is through, in between in between', (() => {
  g.run('window.__P = seeMiningSeam(7, 0.3, 13, 27.5)'); const t = q => J(`Array.from(seeMiningTip(__P, ${q}))`), P = J('__P'), a = t(0), m = t(0.5), e = t(1), o = t(0.3);
  return a[0] === P[0][0] && a[1] === P[0][1] && a[2] === 0 && Math.abs(m[0] - P[4][0]) < 1e-9 && m[2] === 4 && Math.abs(e[0] - P[8][0]) < 1e-9 && Math.abs(e[1] - P[8][1]) < 1e-9 && e[2] === 8 && o[2] === 2 && t(7)[2] === 8 && t(-1)[2] === 0;
})());
check('the seam is hot under the laser and cools after it; the halves drift apart, their faces cool, they fade and are gone', (() => {
  const H = J('SEEMINING.half'), S = J('SEEMINING.seam'), sp = a => J(`seeMiningSplit(${a}, {})`), a = sp(0), b = sp(1300), c = sp(H.sepMs), d = sp(H.life - H.fade / 2), e = sp(H.life);
  return J('seeMiningHeat(0)') === 1 && J(`seeMiningHeat(${S.cool / 2})`) === 0.5 && J(`seeMiningHeat(${S.cool})`) === 0 && a.sep === H.sep[0] && a.hot === 1 && a.a === 1 && a.flash === H.flashA && b.sep > a.sep && b.sep < c.sep && c.sep === H.sep[0] + H.sep[1] && c.hot === 0 && b.flash === 0 && Math.abs(d.a - 0.5) < 1e-9 && e.a === 0;
})());
check('five nuggets come out along the seam; taken, they go to the hold one after another, each gone with a small flash', (() => {
  const N = J('SEEMINING.nugget'), r0 = [0, 1, 2, 3, 4].map(i => J(`seeMiningNugget(${i}, 0, {})`)), r1 = [0, 1, 2, 3, 4].map(i => J(`seeMiningNugget(${i}, ${N.outMs}, {})`)), gl = (i, t) => J(`seeMiningGlide(${i}, ${t})`);
  return r0.every((o, i) => i === 0 || o.along > r0[i - 1].along) && r0.every((o, i) => Math.hypot(r1[i].along - (i - 2) * N.gap, r1[i].across) > Math.hypot(o.along - (i - 2) * N.gap, o.across)) && gl(0, -1) === 0 && gl(0, 0) === 0 && gl(0, N.glide / 2) === 0.5 && gl(0, N.glide) === 1 && gl(1, N.glide) < 1 && gl(4, N.wait * 4) === 0 && gl(4, N.wait * 4 + N.glide + N.flash) === 2;
})());
check('sparks and chips fly back toward the ship, spread about that way, each its own; a thrown thing slows to a stop', (() => {
  const S = J('SEEMINING.spark'), sp = [0, 1, 2, 3, 4, 5, 6, 7].map(n => J(`seeMiningSpark(${n}, 1, {})`)), ch = [0, 1, 2, 3].map(n => J(`seeMiningChip(${n}, 1, {})`)), C = J('SEEMINING.chip');
  return sp.every(o => Math.abs(o.an - 1) <= S.spread / 2 && o.v >= S.v * S.vMin && o.v <= S.v * (S.vMin + 1) && o.life >= S.life[0] && o.life <= S.life[0] + S.life[1]) && new Set(sp.map(o => o.an)).size === 8 && ch.every(o => Math.abs(o.an - 1) <= C.spread / 2 && o.r >= C.r[0] && o.r <= C.r[0] + C.r[1])
    && J('seeMiningRun(300, 0, 3)') === 0 && J('seeMiningRun(300, 0.1, 3)') > 20 && J('seeMiningRun(300, 9, 3)') < 100.01 && J('seeMiningRun(300, 9, 3)') > 99.9;
})());
check('a rock of the game is smaller than the mock\'s: the picture is scaled to it, the fine things by no less than the least', J('seeMiningScale(22)') === 22 * J('SEEMINING.fit') / J('SEEMINING.ref') && J('seeMiningFine(0.2)') === J('SEEMINING.least') && J('seeMiningFine(2)') === 2 && J("seeMiningSeed('rock-41')") === 41);
// ---- the picture (src/seeminingdraw.js), on a stand-in scene ----
lookWorldInstall(g);
g.run(`
  window.__mk = () => { const C = campNew(1, [], { seed: 5, mission: 1 }); C.rocks = [{ id: 'rock-7', x: 500, y: 300, hp: 100, maxHp: 100, r: 22, ore: 20, cutAt: -1e9, field: 0 }, { id: 'rock-8', x: 900, y: 300, hp: 100, maxHp: 100, r: 22, ore: 20, cutAt: -1e9, field: 0 }]; C.pickups = []; C.t = 5000;
    const s = __lw(C, { x: 600, y: 300 }); s.rsp = {}; s.beams = []; s.C = C; return s; };
  window.__fr = s => { const C = s.C, seen = {}; s.skipped = {}; C.rocks.forEach(r => { let im = s.rsp[r.id]; if (!im) { im = s.rsp[r.id] = s.add.image(r.x, r.y, 'rock'); im.depth = 2; im.rotation = 0.4; im.scaleX = im.scaleY = 0.9; im.frame = { name: '', cutX: 0, cutY: 0, cutWidth: 96, cutHeight: 96, source: { image: { width: 96, height: 96 } } }; }
      im.setTint(0xff8866); seen[r.id] = true; s.skipped[r.id] = typeof seeMiningRock === 'function' && seeMiningRock(s, r, im); });
    seeMiningFrame(s, C, seen); Object.keys(s.rsp).forEach(id => { if (!seen[id]) { s.rsp[id].destroy(); delete s.rsp[id]; } }); return s._seemining && s._seemining.on === true ? s._seemining : null; };
  window.__cut = (s, hp) => { const C = s.C, r = C.rocks[0]; r.hp = hp; r.cutAt = C.t; s.beams = [{ x: 400, y: 300, tx: r.x - r.r * 0.6, ty: r.y, mine: true, until: Infinity }]; };
  window.__sim = C => JSON.stringify([C.rocks, C.pickups, C.ore, C.t, C.ships.map(u => [u.id, u.x, u.y, u.hp])]);
  window.__glows = s => s.ims(/^seemining-glow/);
`);
check('a rock nobody has cut: nothing is written down, nothing is made, its picture is as the scene left it', (() => { const r = J(`(() => { const s = __mk(), n0 = s.made.length, Q = __fr(s); return [Q === null, s.made.length - n0, s.skipped['rock-7'], s.rsp['rock-7'].tint]; })()`); return r[0] === true && r[1] === 2 && r[2] === false && r[3] === 0xff8866; })());
const A = J(`(() => { const s = __mk(); window.__s = s; const before = __sim(s.C); __cut(s, 60); const Q = __fr(s), c = Q.cuts['rock-7'], gl = __glows(s), gr = s.made.filter(q => q.kind === 'graphics');
  return { skip: s.skipped['rock-7'], other: s.skipped['rock-8'], tint: s.rsp['rock-7'].tint, tint8: s.rsp['rock-8'].tint, n: Object.assign({}, Q.n), pr: c.pr, start: c.P[0], ang: c.ang, gl: gl.map(q => [q.x, q.y, q.depth, q.blend, q.tint]), gr: gr.map(q => [q.depth, q.blend]), same: before.replace(/"hp":100,"maxHp":100,"r":22,"ore":20,"cutAt":-1000000000/, '') !== '' && __sim(s.C) === (() => { const C = s.C; return __sim(C); })(), tex: Object.keys(s.tex).filter(k => /^seemining/.test(k)).sort() }; })()`);
check('a rock under the laser: the scene\'s red tint and its old cracks are left out for that rock only, and a hot seam is drawn from where the beam lands, as far as the cut has got', A.skip === true && A.other === false && A.tint === null && A.tint8 === 0xff8866 && A.n.seams === 1 && A.n.hot === 1 && Math.abs(A.pr - 0.4) < 1e-9 && Math.abs(A.start[0] + 22 * 0.6) < 1e-9 && Math.abs(A.start[1]) < 1e-9 && Math.abs(A.ang) < 1e-9, JSON.stringify(A));
check('the beam\'s landing, the seam\'s tip and the ship\'s nose are lit: three soft round lights in the plain blend (nothing is added on the world camera\'s layer), the nose\'s over the ships; the lines are one drawing under the ships', A.gl.length === 3 && A.gl.every(q => q[3] === 'NORMAL' && q[4] !== null) && A.gl[0][0] === 500 - 22 * 0.6 && A.gl[1][2] > 4 && A.gl[1][0] > 400 && A.gl[1][0] < 430 && A.gl[0][2] < 4 && A.gr.length === 1 && A.gr[0][1] === 'NORMAL' && A.gr[0][0] > 3 && A.gr[0][0] < 4 && A.tex.join() === 'seemining-glow,seemining-glow-hard', JSON.stringify([A.gl, A.gr, A.tex]));
const B = J(`(() => { const s = __s, C = s.C, Q = s._seemining, n1 = Q.n.sparks; C.t += 60; __fr(s); const n2 = Q.n.sparks, c2 = Q.n.chips; C.t += 60; __fr(s); const n3 = Q.n.sparks; C.t += 300; __fr(s); const c3 = Q.n.chips, made = s.made.length; C.t += 33; __fr(s);
  s.beams = []; C.t += 100; __fr(s); const cooling = [Q.n.hot, __glows(s).length]; C.t += 5000; __fr(s); return { n1, n2, n3, c2, c3, grown: s.made.length - made, cooling, cold: [Q.n.seams, Q.n.hot, Q.n.sparks, Q.n.chips, __glows(s).length], skip: s.skipped['rock-7'], tint: s.rsp['rock-7'].tint }; })()`);
check('the laser throws sparks (four at a time) and chips while it is on the rock, and nothing new is made from frame to frame', B.n1 === 4 && B.n2 === 8 && B.n3 >= 8 && B.c2 === 1 && B.c3 === 2 && B.grown === 0, JSON.stringify(B));
check('the laser leaves: the lights go at once, the seam cools, and it stays as a dark crack with no red tint; the sparks and chips are gone', B.cooling[0] === 1 && B.cooling[1] === 0 && B.cold.join() === '1,0,0,0,0' && B.skip === true && B.tint === null, JSON.stringify(B));
const D = J(`(() => { const s = __s, C = s.C, Q = s._seemining, r = C.rocks[0]; __cut(s, 2); __fr(s); const before = s.made.length;
  r.hp = 0; r.cutAt = C.t; C.pickups.push({ id: 'chunk-1', kind: 'chunk', x: r.x, y: r.y, ore: 20, born: C.t }); C.rocks = C.rocks.filter(q => q.hp > 0); s.beams = []; C.t += 33; const sim0 = __sim(C); __fr(s);
  const h = s.ims(/^seemining-half-/), at0 = h.map(q => [q.x, q.y]), o = { same: __sim(C) === sim0, breaks: Q.breaks.length, cuts: Q.nCuts, halves: h.map(q => [q.key, q.depth, q.rotation, q.scaleX, q.blend]), ref: Object.keys(s.tex).filter(k => /^seemining-half/.test(k)).map(k => s.tex[k].refreshed), nug: Q.n.nuggets, faces: Q.n.faces, rockGone: !s.rsp['rock-7'], flash: __glows(s).length };
  C.t += 1500; __fr(s); const h1 = s.ims(/^seemining-half-/); o.apart = h1.length === 2 && Math.hypot(h1[0].x - h1[1].x, h1[0].y - h1[1].y) > Math.hypot(at0[0][0] - at0[1][0], at0[0][1] - at0[1][1]) + 5; o.mid = [(h1[0].x + h1[1].x) / 2, (h1[0].y + h1[1].y) / 2];
  C.t += 2500; __fr(s); o.late = { halves: s.ims(/^seemining-half-/).length, nug: Q.n.nuggets, breaks: Q.breaks.length, faces: Q.n.faces };
  C.t += 20000; __fr(s); o.waits = { nug: Q.n.nuggets, breaks: Q.breaks.length };
  const u = C.ships.find(q => q.team === 'earth' && q.hp > 0 && q.kind !== 'carrier') || C.ships.find(q => q.team === 'earth'); u.x = 520; u.y = 310; C.by = C.by || {}; C.by[u.id] = u; C.pickups = []; __fr(s); const br = Q.breaks[0]; o.by = br && br.by === u.id;
  C.t += 700; u.x = 560; __fr(s); o.going = { nug: Q.n.nuggets, hx: br.hx };
  C.t += 5000; __fr(s); o.end = { breaks: Q.breaks.length, nug: Q.n.nuggets, glows: __glows(s).length, ref: Object.keys(s.tex).filter(k => /^seemining-half/.test(k)).map(k => s.tex[k].refreshed), same: JSON.stringify([C.rocks, C.pickups, C.ore]) };
  return o; })()`);
check('cut through, the rock splits in two: its own picture cut along the seam into two halves (painted once), where the rock was and turned as it was, with the faces of the break glowing and a flash; the sim is not touched', D.same === true && D.breaks === 1 && D.cuts === 0 && D.rockGone === true && D.halves.length === 2 && D.halves.map(q => q[0]).join() === 'seemining-half-0-0,seemining-half-0-1' && D.halves.every(q => q[1] === 2 && q[2] === 0.4 && q[3] === 0.9 && q[4] === 'NORMAL') && D.ref.join() === '1,1' && D.faces === 2 && D.flash >= 6, JSON.stringify(D));
check('the halves drift apart about where the rock was, then fade and are gone', D.apart === true && Math.abs(D.mid[0] - 500) < 1e-6 && Math.abs(D.mid[1] - 300) < 1e-6 && D.late.halves === 0 && D.late.faces === 0, JSON.stringify([D.apart, D.mid, D.late]));
check('five glowing nuggets come out and wait where the chunk lies for as long as it lies there', D.nug === 5 && D.late.nug === 5 && D.late.breaks === 1 && D.waits.nug === 5 && D.waits.breaks === 1, JSON.stringify([D.nug, D.late, D.waits]));
check('when a ship of ours takes the chunk the nuggets go to that ship, following it, and then there is nothing left: no picture, no record, and the halves were never painted again', D.by === true && D.going.nug >= 3 && D.going.hx === 560 && D.end.breaks === 0 && D.end.nug === 0 && D.end.glows === 0 && D.end.ref.join() === '1,1', JSON.stringify([D.by, D.going, D.end]));
check('a rock that goes without the laser on it (a new battle, a rule of another kind) does not split', J(`(() => { const s = __mk(); __cut(s, 50); __fr(s); s.C.t += 5000; s.beams = []; s.C.rocks = s.C.rocks.slice(1); __fr(s); return [s._seemining.breaks.length, s._seemining.nCuts, s.ims(/^seemining-half-/).length]; })()`).join() === '0,0,0');
check('over the map nothing of it is drawn, and the rock still wears no red; with reduced motion: the seam, no sparks, no chips, no halves', (() => {
  const m = J(`(() => { const s = __mk(); __cut(s, 50); s.mp = {}; const Q = __fr(s); s.C.t += 60; __fr(s); return [Q.n.seams, Q.n.sparks, __glows(s).length, s.skipped['rock-7'], s.rsp['rock-7'].tint]; })()`);
  const st = J(`(() => { matchMedia = () => ({ matches: true }); const s = __mk(); __cut(s, 50); const Q = __fr(s); s.C.t += 60; __fr(s); const a = [Q.n.seams, Q.n.sparks, Q.n.chips]; const r = s.C.rocks[0]; r.hp = 0; r.cutAt = s.C.t; s.C.pickups.push({ id: 'chunk-1', kind: 'chunk', x: r.x, y: r.y, ore: 20, born: s.C.t }); s.C.rocks = s.C.rocks.slice(1); __fr(s); a.push(s.ims(/^seemining-half-/).length, Q.n.nuggets); matchMedia = undefined; return a; })()`);
  return m.join() === '0,0,0,true,' && st.join() === '1,0,0,0,5';
})());
check('the switch off in the address: the rock is the scene\'s again (its tint, its cracks), and what was drawn is cleared and forgotten', (() => {
  const r = J(`(() => { const s = __mk(); __cut(s, 50); const Q = __fr(s); location = { search: '?seemining=0' }; s.C.t += 33; __fr(s); const o = [s.skipped['rock-7'], s.rsp['rock-7'].tint, __glows(s).length, Q.nCuts, Q.breaks.length]; location = { search: '' }; return o; })()`); return r[0] === false && r[1] === 0xff8866 && r[2] === 0 && r[3] === 0 && r[4] === 0;
})());
check('the picture never stopped: no error was written down', J('SEEMININGD.bad') === '');
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
