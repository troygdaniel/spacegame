// smoke: Blasts light the rocks (src/feat_blastrocks.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-blastrocks.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
import { lookWorldInstall } from './lookworld-scene.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ blastrocks: 'table', touchrocks: 'table', cinebg: 'table', cinema: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.blastrocks') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('blastrocks') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.blastrocks')") === 'Blasts light the rocks' && J("campTuneDefault('blastrocks')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?blastrocks=0' }"); const a = J("campFeatureOn('blastrocks')"); g.run("location = { search: '?blastrocks=1' }"); const b = J("campFeatureOn('blastrocks')"); g.run("location = { search: '' }"); return a === false && b === J("campFeatureOn('touchrocks')"); })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.blastrocks') === false);
// ---- the feature's own checks: what the functions DO ----
g.run('CAMP.flags.m1deploy = false; CAMP.flags.m1story = true; CAMP.cockpit.fleetq = 1'); // (the story's 1.1 as tests/m1rocks.mjs flies it: the strand is there)
lookWorldInstall(g);
const K = J('BLASTROCKS');
console.log('B. the light of a blast');
check('it is strongest at once, a quarter half way through, and gone with the fire (0.9 s); never before the blast', J('[blastRocksK(0), blastRocksK(450), blastRocksK(899), blastRocksK(900), blastRocksK(5000), blastRocksK(-1)]').map(v => +v.toFixed(4)).join() === [K.k, K.k / 4, +(K.k * Math.pow(1 / 900, 2)).toFixed(4), 0, 0, 0].join());
check('a bigger blast reaches further, between a least and a most', J('[blastRocksReach(1.1), blastRocksReach(2.2), blastRocksReach(0.1), blastRocksReach(99), blastRocksReach(0)]').map(v => Math.round(v)).join() === [300, 600, 180, 900, 300].join());
check('a rock the blast is on takes it whole; it falls away past the rock\'s edge and is nothing at the reach', J('[blastRocksFall(1, 40, 100, 300), blastRocksFall(1, 100, 100, 300), blastRocksFall(1, 250, 100, 300), blastRocksFall(1, 400, 100, 300), blastRocksFall(1, 900, 100, 300)]').join() === '1,1,0.5,0,0');
check('the direction to the blast is a unit vector in the rock\'s own frame: a rock turned a quarter sees a blast on its right as behind its turn', J('(() => { const a = blastRocksDir(0, 30, 0), b = blastRocksDir(Math.PI / 2, 30, 0), c = blastRocksDir(0.7, 3, -4); return [a[0], a[1], Math.abs(b[0]) < 1e-9, b[1], Math.abs(Math.hypot(c[0], c[1]) - 1) < 1e-9]; })()').join() === '1,0,true,-1,true');
check('a face turned to the blast is lit, one turned away is not, and none is lit more than the most', J('(() => { const l = [1, 0]; return [blastRocksFacet({ n: [0.9, 0, 0.436] }, l, 1) > 0.8, blastRocksFacet({ n: [-0.9, 0, 0.436] }, l, 1), blastRocksFacet({ n: [0.9, 0, 0.436] }, l, 5), blastRocksFacet({ n: [0.9, 0, 0.436] }, l, 0.01), blastRocksFacet({ n: [0.9, 0, 0.436] }, l, 0.5) < blastRocksFacet({ n: [0.9, 0, 0.436] }, l, 1)]; })()').join() === 'true,0,' + K.most + ',0,true');
console.log('C. the frame, against a stand-in scene');
g.run(`window.__br = (on, age, far) => { CAMP.flags.blastrocks = on; const C = campNew(1, [], { seed: 1 }); C.lab = true; const s = __lw(C), F = m1rocksField(C); for (let i = 0; i < 40; i++) { campStep(C, 1 / 30); const q = F.rocks[4]; s.look(q.x, q.y); s.rocks(); lookWorldFrame(s, 1000 / 30); }
  const q = F.rocks[4], bx = q.x + (far ? 3000 : q.r + 60), by = q.y; s.juice.cinefx = { booms: [{ t0: blastRocksClock(s) - age, x: bx, y: by, z: 1.1 }, { t0: -1e9, x: q.x, y: q.y, z: 1 }] }; lookWorldFrame(s, 1000 / 30);
  const B = s.hud.blastrocks, G = B ? B.g : null, tris = G ? G.tris.slice() : [], gl = s.ims(/^blastrocks-glow$/);
  return { s, q, bx, tris: tris.length, a: tris.reduce((x, t) => x + t.a, 0), most: Math.max(0, ...tris.map(t => t.a)), col: tris.every(t => t.c === 0xff9646), side: tris.length ? tris.filter(t => t.x > q.x).length / tris.length : 0, near: tris.length ? tris.every(t => Math.hypot(t.x - q.x, t.y - q.y) <= q.r + 1) : true, blend: G ? G.blend : '', depth: G ? G.depth : 0, glow: gl.length, glowA: gl.length ? gl[0].alpha : 0, glowAt: gl.length ? [gl[0].x === bx, gl[0].blend] : [], made: s.made.filter(o => o.kind === 'graphics').length, facets: (touchRocksLive(s) || { list: [{ g: { tris: [] } }] }).list[0].g.tris.length }; };`);
const N0 = J(`(() => { const r = __br(true, 0, false); delete r.s; delete r.q; return r; })()`), N1 = J(`(() => { const r = __br(true, 450, false); delete r.s; delete r.q; return r; })()`), N2 = J(`(() => { const r = __br(true, 901, false); delete r.s; delete r.q; return r; })()`);
check('a blast beside a rock lights that rock\'s faces in the blast\'s warm colour, added over the rock: only some of its faces, mostly the ones on the blast\'s side, none outside the rock', N0.tris > 4 && N0.tris < N0.facets && N0.col && N0.blend === 'ADD' && N0.side > 0.6 && N0.near && N0.most <= K.most + 1e-9, JSON.stringify(N0));
check('the lit faces are drawn just over the rocks and under every ship', N0.depth > 1.6 && N0.depth < 3, N0.depth);
check('the light fades with the fire: weaker half way through, nothing once it is over', N1.a < N0.a * 0.6 && N1.a > 0 && N2.tris === 0 && N2.glow === 0, JSON.stringify([N0.a, N1.a, N2.a]));
check('a faint warm wash lies round the blast while it lights a rock, and goes with it', N0.glow === 1 && Math.abs(N0.glowA - K.glow.a * K.k) < 1e-9 && N0.glowAt.join() === 'true,ADD' && N1.glowA < N0.glowA, JSON.stringify([N0.glow, N0.glowA, N1.glowA]));
check('a blast far from every rock lights nothing', J(`(() => { const r = __br(true, 0, true); return [r.tris, r.glow]; })()`).join() === '0,0');
check('with the switch off nothing is made or drawn', J(`(() => { const r = __br(false, 0, false), o = [r.tris, r.glow, r.made, !!r.s.hud.blastrocks]; CAMP.flags.blastrocks = true; return o; })()`).join() === '0,0,0,false');
check('with the painted rocks off (its master) there are no faces to light: nothing is drawn', J(`(() => { CAMP.flags.touchrocks = false; const r = __br(true, 0, false), o = [r.tris, r.glow, blastRocksOn()]; CAMP.flags.touchrocks = true; return o; })()`).join() === '0,0,false');
check('the map up: nothing of the light is drawn over it', J(`(() => { const r = __br(true, 0, false), s = r.s; s.mp = {}; lookWorldFrame(s, 33); const o = [s.hud.blastrocks.g.tris.length, s.ims(/^blastrocks-glow$/).length]; s.mp = null; lookWorldFrame(s, 33); return o.concat(s.hud.blastrocks.g.tris.length > 0); })()`).join() === '0,0,true');
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
