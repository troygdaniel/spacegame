// smoke: A nebula you fly through (src/feat_nebdepth.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-nebdepth.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
import { lookWorldInstall } from './lookworld-scene.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ nebdepth: 'table', cinebg: 'table', cinema: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.nebdepth') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('nebdepth') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.nebdepth')") === 'A nebula you fly through' && J("campTuneDefault('nebdepth')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?nebdepth=0' }"); const a = J("campFeatureOn('nebdepth')"); g.run("location = { search: '?nebdepth=1' }"); const b = J("campFeatureOn('nebdepth')"); g.run("location = { search: '' }"); return a === false && b === J("campFeatureOn('cinebg')"); })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.nebdepth') === false);
// ---- the feature's own checks: what the functions DO ----
lookWorldInstall(g);
const K = J('NEBDEPTH');
console.log('B. dark and subtle');
const PX = J(`(() => { const N = 40, a = nebDepthCloudPixels(N), b = cineBgNebulaPixels(N, NEBDEPTH.cloud.seed, true); let most = 0, sum = 0, sumB = 0, solid = true, over = 0; for (let i = 0; i < a.length; i += 4) { most = Math.max(most, a[i], a[i + 1], a[i + 2]); sum += a[i] + a[i + 1] + a[i + 2]; sumB += b[i] + b[i + 1] + b[i + 2]; if (a[i + 3] !== 255) solid = false; if (a[i] > b[i] * 0.42 + 1 || a[i + 1] > b[i + 1] * 0.5 + 1 || a[i + 2] > b[i + 2] * 0.52 + 1) over++; } return { most, mean: sum / (N * N * 3), share: sum / sumB, solid, over, seam: [0, 7, 21].every(y => Math.abs(a[(y * N) * 4 + 1] - a[(y * N + N - 1) * 4 + 1]) < 60) }; })()`);
check('the near gas is the wisps taken down to under half of themselves: no pixel is brighter than half white, and most of it is near black', PX.over === 0 && PX.share < 0.53 && PX.most <= 135 && PX.mean < 20, JSON.stringify(PX));
check('it is solid (laid in the plain blend it can only deepen what is behind it) and it repeats', PX.solid && PX.seam);
check('three banks: two behind the world over the stars, one over the ships; each slides at its own speed, the nearer the faster; none stronger than a third', K.banks.length === 3 && K.banks.filter(b => !b.front).length === 2 && K.banks.every((b, i) => b.a <= 0.33 && (i === 0 || b.par > K.banks[i - 1].par)) && K.banks.filter(b => !b.front).every(b => b.depth < 0 && b.depth > -8) && K.banks[2].front && K.banks[2].a <= 0.15 && K.banks[2].depth > 7.63);
check('the veils are dark teal and dark brown, and never stronger than a tenth', K.fog.colors.every(c => c[0] + c[1] + c[2] < 180) && J('(() => { const F = nebDepthFog(); let lo = 9, hi = 0; for (const f of F) for (let t = 0; t < 40; t += 0.37) { const a = nebDepthFogA(f, t); lo = Math.min(lo, a); hi = Math.max(hi, a); } return [lo, hi, F.length, F.every(f => f.x >= 0 && f.x < NEBDEPTH.fog.tile[0] && f.y >= 0 && f.y < NEBDEPTH.fog.tile[1] && f.r >= 120 && f.r <= 320), F.filter(f => f.c === 1).length]; })()').every((v, i) => [v >= 0.039, v <= 0.1001, v === K.fog.n, v === true, v > 5 && v < K.fog.n / 2][i]));
check('a layer takes its share of the view\'s move, and wraps', J('[nebDepthSlide(0, 100, 0.25, 1), nebDepthSlide(0, 100, 1.6, 0.5), nebDepthSlide(10, -100, 0.5, 1), nebDepthSlide(65530, 100, 0.25, 1)]').join() === [25, 80, 65496, 19].join());
check('a bank\'s tile is wider than the view', J('nebDepthTile(1280, 720)') >= 1280 && J('nebDepthTile(700, 1900)') >= 1900);
console.log('C. the frame, against a stand-in scene');
g.run(`window.__nd = (on, zoom) => { CAMP.flags.nebdepth = on; const C = campNew(1, [], { seed: 1 }), s = __lw(C, { zoom: zoom || 1, x: 4000, y: 2000 }); lookWorldFrame(s, 33); return s; };
window.__ndAt = s => { const N = s.hud.nebdepth; return N ? N.banks.map(L => [L.im[0].x, L.im[0].y, L.im[0].w, L.im.filter(q => q.visible).length, L.im[0].depth, L.im[0].alpha, L.im[0].blend, L.im[0].sf]) : []; };`);
const F0 = J(`(() => { const s = __nd(true, 1), a = __ndAt(s); s.look(4100, 2000); lookWorldFrame(s, 33); const b = __ndAt(s), fog = s.ims(/^nebdepth-fog-/); return { a, b, fog: fog.length, fogBlend: fog.every(q => q.blend === 'NORMAL'), fogA: Math.max(...fog.map(q => q.alpha)), fogD: fog.length ? fog[0].depth : 0, cloud: s.ims(/^nebdepth-cloud$/).length, add: s.made.filter(q => /^nebdepth/.test(q.key || '') && q.blend !== 'NORMAL').length, tex: Object.keys(s.tex).filter(k => /^nebdepth/.test(k)).sort().join() }; })()`);
check('the gas is painted once and worn by every bank; the two veil colours once each', F0.tex === 'nebdepth-cloud,nebdepth-fog-0,nebdepth-fog-1', F0.tex);
check('every bank covers the view, at its own strength, in the plain blend (nothing of this look is added light)', F0.a.length === 3 && F0.a.every((b, i) => b[3] >= 4 && Math.abs(b[5] - K.banks[i].a) < 1e-9 && b[6] === 'NORMAL' && b[4] === K.banks[i].depth) && F0.add === 0 && F0.cloud >= 12, JSON.stringify(F0.a));
check('the two banks behind are fixed to the screen under the world; the one in front is in the world, over the ships', F0.a[0][7] === 0 && F0.a[1][7] === 0 && F0.a[2][7] !== 0 && F0.a[0][4] < 0 && F0.a[2][4] > 7.63);
check('the view moves 100 px: the far bank slides 25, the nearer 50, and the one in front 160 against the view (it passes the ships)', (() => { const d = F0.a.map((b, i) => +(F0.b[i][0] - b[0]).toFixed(6)), w = F0.a[0][2]; const m = v => ((v % w) + w) % w; return m(-d[0]) === 25 && m(-d[1]) === 50 && Math.abs(m(100 - d[2]) - 160) < 1e-6; })(), JSON.stringify([F0.a.map(b => b[0]), F0.b.map(b => b[0])]));
check('veils drift over the ships: some are in the view, faint, in the plain blend, under the bank in front', F0.fog > 2 && F0.fogBlend && F0.fogA <= 0.1001 && F0.fogD > 7.63 && F0.fogD < K.banks[2].depth, JSON.stringify([F0.fog, F0.fogA]));
check('zoomed out, what is in front keeps its size on the screen (its pictures are sized up in the world by the zoom)', J(`(() => { const a = __ndAt(__nd(true, 1)), b = __ndAt(__nd(true, 0.5)); return [Math.abs(b[2][2] - a[2][2] * 2) < 1e-6, b[0][2] === a[0][2]]; })()`).every(Boolean));
check('the map up: what is in front goes, the banks behind stay', J(`(() => { const s = __nd(true, 1); s.mp = {}; lookWorldFrame(s, 33); const N = s.hud.nebdepth; return [N.banks[2].im.filter(q => q.visible).length, s.ims(/^nebdepth-fog-/).length, N.banks[0].im.filter(q => q.visible).length > 0]; })()`).join() === '0,0,true');
check('with the switch off nothing is made; turned off in flight everything is hidden, and back on it is there again', J(`(() => { const a = __nd(false, 1), n0 = a.made.filter(q => /^nebdepth/.test(q.key || '')).length; const s = __nd(true, 1); CAMP.flags.nebdepth = false; lookWorldFrame(s, 33); const n1 = s.ims(/^nebdepth/).length; CAMP.flags.nebdepth = true; lookWorldFrame(s, 33); return [n0, !!a.hud.nebdepth, n1, s.ims(/^nebdepth/).length > 12]; })()`).join() === '0,false,0,true');
check('with the backdrop off (its master) nothing is made', J(`(() => { CAMP.flags.cinebg = false; const s = __nd(true, 1), r = [s.made.length, nebDepthOn()]; CAMP.flags.cinebg = true; return r; })()`).join() === '0,false');
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
