// smoke: Camera glides back after a cinematic (src/feat_softback.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-softback.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ softback: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.softback') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('softback') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.softback')") === 'Camera glides back after a cinematic' && J("campTuneDefault('softback')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?softback=0' }"); const a = J("campFeatureOn('softback')"); g.run("location = { search: '?softback=1' }"); const b = J("campFeatureOn('softback')"); g.run("location = { search: '' }"); return a === false && b === true; })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.softback') === false);
// ---- what it does (src/softback.js, asked by src/m1scene.js m1camFrame and src/campcockpitcam.js campCamEye) ----
g.run(`CAMP.flags.cockpit = true; window.mk = () => { const C = campNew(1, [], { seed: 1 }), f = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0);
  const cam = { follows: [], stops: 0, zoom: 1, scrollX: 0, scrollY: 0, midPoint: { x: 500, y: 400 }, startFollow(o) { this._follow = o; this.follows.push(o); }, stopFollow() { this._follow = null; this.stops++; } };
  const rect = (x, y) => { const o = { x, y, gone: false, setPosition(a, b) { o.x = a; o.y = b; return o; }, destroy() { o.gone = true; } }; return o; };
  const sc = { camp: C, f, cameras: { main: cam }, add: { rectangle: rect }, sp: { [C.carrier.id]: { x: C.carrier.x, y: C.carrier.y }, [f.id]: { x: f.x, y: f.y } }, eyeId: C.carrier.id };
  CAMZOOM.want = 0.8; return sc; };
  window.shot = (sc, n) => { sc.camp.m1cam = { on: true, x: sc.camp.carrier.x + 900, y: sc.camp.carrier.y, z: 0.6, pan: 5 }; for (let i = 0; i < n; i++) m1camFrame(sc, 1000 / 60); return m1sceneState(sc).co; };`);
console.log('B. the story has the camera');
const hold = J(`(() => { const A = mk(), C = A.camp; shot(A, 30); const a = softBackHolds(A), r = campCamEye(A, C.by[A.f.id], A.sp[A.f.id], C.carrier.id), X = campCamState(A); return [a, r, X.glide === null, X.ring == null, A.cameras.main.stops]; })()`);
check('an eye change while the story flies the camera starts no glide and no ring, and does not stop the story\'s follow', hold.join() === 'true,true,true,true,0', hold);
check('a glide that still runs when the story takes the camera is ended (it would land and take the follow from the story); ?softback=0 leaves it', J(`(() => { const A = mk(); campCamState(A).glide = { id: A.f.id, from: { x: 0, y: 0 }, t: 10 }; shot(A, 2); const a = campCamState(A).glide === null; location = { search: '?softback=0' }; const B = mk(); campCamState(B).glide = { id: B.f.id, from: { x: 0, y: 0 }, t: 10 }; shot(B, 2); const b = campCamState(B).glide !== null; location = { search: '' }; return [a, b]; })()`).join() === 'true,true');
console.log('C. the story lets go');
const back = J(`(() => { const A = mk(), C = A.camp, cam = A.cameras.main, O = shot(A, 60), obj = O.obj; cam.scrollX = O.x - W / 2; cam.scrollY = O.y - H / 2; const far = Math.round(Math.hypot(O.x - C.carrier.x, O.y - C.carrier.y));
  C.m1cam = null; const n0 = cam.follows.length; m1camFrame(A, 1000 / 60); const X = campCamState(A), G = X.glide;
  return { far, gone: obj.gone, co: m1sceneState(A).co === null, snapped: cam.follows.length - n0, stops: cam.stops, id: G && G.id === C.carrier.id, from: G ? [Math.round(G.from.x - O.x), Math.round(G.from.y - O.y)] : null, want: CAMZOOM.want }; })()`);
check('the view is far from his ship: no follow is started on that frame (the old hand-over put the camera on the ship at once); the cockpit\'s glide is given the way home from where the view IS, and the zoom its own way back', back.far > 500 && back.gone && back.co && back.snapped === 0 && back.stops === 1 && back.id === true && back.from.join() === '0,0' && Math.abs(back.want - 0.8) < 1e-9, back);
const land = J(`(() => { const G = { from: { x: 900, y: 0 } }, to = { x: 0, y: 50 }; const a = campCamGlideAt(G.from, to, 0, CAMPCAM.glide), m = campCamGlideAt(G.from, to, CAMPCAM.glide / 2, CAMPCAM.glide), z = campCamGlideAt(G.from, { x: 30, y: 80 }, CAMPCAM.glide, CAMPCAM.glide); return [a.x, a.y, Math.round(m.x), z.x, z.y, z.done]; })()`);
check('that glide starts where the view was, is half way at half its time, and lands exactly on the ship where it is THEN (a ship that moved meanwhile)', land.join() === '900,0,450,30,80,true', land);
const same = J(`(() => { const A = mk(), C = A.camp, cam = A.cameras.main, e = C.carrier; shot(A, 30); C.m1cam = null; campCamState(A).glide = { id: e.id, from: { x: 1, y: 2 }, t: 120 }; m1camFrame(A, 1000 / 60); const G = campCamState(A).glide; return [G.from.x, G.t, cam._follow === null, m1sceneState(A).co === null]; })()`);
check('a glide to him that already runs (the stick came back the same tick) is kept as it is: one writer, not two', same.join() === '1,120,true,true', same);
g.run("location = { search: '?softback=0' };");
const off = J(`(() => { const A = mk(), C = A.camp, cam = A.cameras.main; shot(A, 60); const held = softBackHolds(A); C.m1cam = null; const n0 = cam.follows.length; let frames = 0; while (m1sceneState(A).co && frames < 200) { m1camFrame(A, 1000 / 60); frames++; }
  return [held, cam.follows.length - n0, cam._follow === A.sp[C.carrier.id], campCamState(A).glide === null, frames > 5]; })()`);
check('?softback=0: the story\'s camera chases the ship and hands over with a follow, as it did, and an eye change glides as it did', off.join() === 'false,1,true,true,true', off);
g.run("location = { search: '' };");
check('nothing to glide to (a ship the battle no longer has, or the hand has the view): the caller hands over as it did', J(`(() => { const A = mk(), cam = A.cameras.main, e = A.camp.carrier; const a = softBackTake(A, cam, { id: 'ghost', hp: 5 }, {}); A.panned = true; const b = softBackTake(A, cam, e, {}); return [a, b, softBackTake(null), cam.stops]; })()`).join() === 'false,false,false,0');
check('a suite that does not ask for the switch has it off', (() => { const h = nodeGame(); return h.run('softBackOn()') === false && h.run('softBackHolds({ camp: { m1cam: { on: true } } })') === false; })());
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
