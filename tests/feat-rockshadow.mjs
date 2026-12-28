// smoke: Ships throw shadows on rocks (src/feat_rockshadow.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-rockshadow.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
import { lookWorldInstall } from './lookworld-scene.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ rockshadow: 'table', touchrocks: 'table', cinebg: 'table', cinema: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.rockshadow') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('rockshadow') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.rockshadow')") === 'Ships throw shadows on rocks' && J("campTuneDefault('rockshadow')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?rockshadow=0' }"); const a = J("campFeatureOn('rockshadow')"); g.run("location = { search: '?rockshadow=1' }"); const b = J("campFeatureOn('rockshadow')"); g.run("location = { search: '' }"); return a === false && b === J("campFeatureOn('touchrocks')"); })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.rockshadow') === false);
// ---- the feature's own checks: what the functions DO ----
g.run('CAMP.flags.m1deploy = false; CAMP.flags.m1story = true; CAMP.cockpit.fleetq = 1'); // (the story's 1.1 as tests/m1rocks.mjs flies it: the strand is there)
lookWorldInstall(g);
const K = J('ROCKSHADOW');
console.log('B. where a shadow falls');
check('a fighter flies 34 px above the rocks and the cruiser 90: a bigger ship is higher, between the two', J('[rockShadowHeight(54), rockShadowHeight(380), rockShadowHeight(200), rockShadowHeight(0), rockShadowHeight(5000)]').join() === '34,90,48,34,90');
check('the shadow falls away from the sun (down and to the right on the screen), as far as the ship is high', J('(() => { const p = rockShadowAt(100, 200, 380), d = Math.hypot(p[0] - 100, p[1] - 200), s = Math.hypot(CINE_LOOK.sun[0], CINE_LOOK.sun[1]); return [p[0] > 100, p[1] > 200, Math.abs(d - 90 * s) < 1e-9, Math.abs((p[0] - 100) * CINE_LOOK.sun[1] - (p[1] - 200) * CINE_LOOK.sun[0]) < 1e-9]; })()').every(Boolean));
check('it reaches a rock only when the ship\'s picture, moved there, overlaps it', J('[rockShadowFalls(0, 0, 20, { x: 100, y: 0, r: 90 }), rockShadowFalls(0, 0, 20, { x: 111, y: 0, r: 90 }), rockShadowFalls(50, 50, 1, { x: 50, y: 50, r: 30 })]').join() === 'true,false,true');
check('in the rock\'s own picture: a shadow on the rock\'s middle is at the picture\'s middle, the rock\'s turn is taken out, and a small rock\'s picture is scaled up', J('(() => { const a = rockShadowLocal({ x: 500, y: 300, rot: 1.1, s: 0.5 }, 500, 300, 0.4), b = rockShadowLocal({ x: 0, y: 0, rot: Math.PI / 2, s: 0.5 }, 10, 0, 0); return [a.x === 0 && a.y === 0, Math.abs(a.rot - (0.4 - 1.1)) < 1e-12, a.k === 2, Math.abs(b.x) < 1e-9, Math.abs(b.y + 20) < 1e-9]; })()').every(Boolean));
console.log('C. the frame, against a stand-in scene');
g.run(`window.__rs = (on) => { CAMP.flags.rockshadow = on; const C = campNew(1, [], { seed: 1 }); C.lab = true; const s = __lw(C), F = m1rocksField(C); let q = F.rocks[4]; for (let i = 0; i < 40; i++) { campStep(C, 1 / 30); s.look(q.x, q.y); s.rocks(); lookWorldFrame(s, 1000 / 30); }
  const u = C.ships.find(v => v.hp > 0), sp = s.sp[u.id], T = s.hud.touchrocks, R = T ? T.rocks[4] : null, tex = s.tex['touchrocks-4'];
  const put = (dx, dy, a) => { s.rocks(); const p = rockShadowAt(0, 0, rockShadowLen(u, sp)); sp.x = q.x + dx - p[0]; sp.y = q.y + dy - p[1]; sp.alpha = a === undefined ? 1 : a; sp.visible = true; s.ops.comp = {}; const r0 = tex ? tex.refreshed : 0; lookWorldFrame(s, 1000 / 30); const S = s.hud.rockshadow; return { cast: S ? S.cast : 0, dirty: R ? !!R.dirty : false, refreshed: tex ? tex.refreshed - r0 : 0, comp: Object.keys(s.ops.comp).sort().join(), filter: !!s.ops.sets.filter }; };
  return { s, put, key: () => s.hud.m1rocks.ims[4].key }; };`);
const A = J(`(() => { const o = __rs(true), on = o.put(0, 0), again = o.put(10, 5), edge = o.put(0, 0, 0.01), off = o.put(900, 0), after = o.put(900, 0); return { on, again, edge, off, after, key: o.key() }; })()`);
check('a ship whose shadow lies on a rock: the rock\'s own picture is made again with the shadow in it, and it stays the rock\'s picture (same key, same place)', A.on.cast === 1 && A.on.dirty && A.on.refreshed >= 1 && A.key === 'touchrocks-4', JSON.stringify(A.on));
check('the shadow is laid by masking only: the layer on its own alpha, then on the rock\'s alpha; no filter', A.on.comp === 'source-atop,source-in,source-over' && !A.on.filter, A.on.comp);
check('while the shadow is on the rock its picture follows the ship every frame', A.again.cast === 1 && A.again.refreshed >= 1);
check('a ship still unseen in its rock (all but clear) casts none, and the rock gets its clean picture back', A.edge.cast === 0 && !A.edge.dirty && A.edge.refreshed >= 1, JSON.stringify(A.edge));
check('once the ship has gone the rock is clean, and after that nothing is painted for it', A.off.cast === 0 && !A.off.dirty && A.after.refreshed === 0 && A.after.comp === '', JSON.stringify([A.off, A.after]));
check('with the switch off nothing is painted: no shadow, no copy, no scratch', J(`(() => { const o = __rs(false), r = o.put(0, 0), h = !!o.s.hud.rockshadow; CAMP.flags.rockshadow = true; return [r.cast, r.dirty, r.comp, h]; })()`).join() === '0,false,,false');
check('turned off while a shadow is on a rock: the rock gets its clean picture back', J(`(() => { const o = __rs(true), a = o.put(0, 0); CAMP.flags.rockshadow = false; const b = o.put(0, 0); CAMP.flags.rockshadow = true; return [a.dirty, b.dirty, b.cast, b.refreshed >= 1]; })()`).join() === 'true,false,0,true');
check('with the painted rocks off (its master) nothing is painted', J(`(() => { CAMP.flags.touchrocks = false; const o = __rs(true), r = o.put(0, 0), on = rockShadowOn(); CAMP.flags.touchrocks = true; return [r.cast, r.comp, on]; })()`).join() === '0,,false');
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
