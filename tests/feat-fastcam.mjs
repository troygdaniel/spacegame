// smoke: Seen cinematic: one smooth camera move (src/feat_fastcam.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-fastcam.mjs   (exit code 1 on a failed check)
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ fastcam: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.fastcam') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('fastcam') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.fastcam')") === 'Seen cinematic: one smooth camera move' && J("campTuneDefault('fastcam')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?fastcam=0' }"); const a = J("campFeatureOn('fastcam')"); g.run("location = { search: '?fastcam=1' }"); const b = J("campFeatureOn('fastcam')"); g.run("location = { search: '' }"); return a === false && b === true; })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.fastcam') === false);
// ---- what it does (src/fastcam.js, asked by src/m1scene.js m1camFrame, src/campcockpitcam.js campCamEye, src/campfeel.js campFeelCamera, src/camponefightdraw.js) ----
console.log('B. the rule');
check('no battle, a cinematic at its own pace, a run with no ship of his, a battle that is over: nothing is held', J(`(() => { const u = { hp: 5 }, mk = o => Object.assign({ rvFast: true, m1cine: { on: true }, m1: { stick: 'a' }, by: { a: u } }, o); return [fastCamHolds(null), fastCamHolds(mk({ rvFast: false })), fastCamHolds(mk({ m1cine: { on: false } })), fastCamHolds(mk({ m1: { stick: '' } })), fastCamHolds(mk({ by: { a: { hp: 0 } } })), fastCamHolds(mk({ result: 'won' })), fastCamHolds(mk({}))]; })()`).join() === 'false,false,false,false,false,false,true');
const aim = J(`(() => { let R = fastCamAim(null, 'a', 0, 0, 0); const xs = []; let t = 0; const go = (x, y, n) => { for (let i = 0; i < n; i++) { t += 400; R = fastCamAim(R, 'a', x(i), y(i), t); xs.push([R.x, R.y]); } };
  go(i => 30 * Math.sin(i), i => 0, 20); const still = xs.every(p => p[0] === 0 && p[1] === 0);
  go(i => 200 + 60 * i + 150 * Math.sin(i * 1.3), i => -40 * i, 60); let back = 0; for (let i = 1; i < xs.length; i++) { if (xs[i][0] < xs[i - 1][0] - 1e-9) back++; if (xs[i][1] > xs[i - 1][1] + 1e-9) back++; }
  const other = fastCamAim(R, 'b', 5, 6, t); return { still, back, sx: R.sx, sy: R.sy, far: R.x > 2000, other: [other.x, other.y, other.sx] }; })()`);
check('the aim does not move for a weave under the dead band; once he goes it follows one way an axis only, however he weaves on the way (150 px each side); another ship is a new aim', aim.still === true && aim.back === 0 && aim.sx === 1 && aim.sy === -1 && aim.far === true && aim.other.join() === '5,6,0', aim);

// ---- THE HAND-OVER TROY SAW SHAKE: the first three raiders of the lean 1.1 are dead, the hail (seen before) is run through fast, the stick comes back. Frame by frame, with a stand-in camera that
// follows as Phaser's does, the scene's own pieces called in the scene's order (m1camFrame, campStep and the fast steps, the eye, campCamFrame, campFeelCamera, the follow).
console.log('C. the hand-over after the first three raiders of 1.1, frame by frame (a seen hail, run through fast)');
const RIG = String.raw`window.rig = (opt) => {
  location = { search: opt.search || '', pathname: '/play/index.html' };
  CAMP.flags.keepstick = true; CAMP.flags.cockpit = true;
  const C = campNew(1, [], { seed: 1, pace: CAMP.pace.start }); campCockpitStartPilot(C); const meId = C.cockpit.id;
  const stub = () => { const o = new Proxy(function () {}, { get: (t, k) => (k === 'visible' ? false : k === 'active' ? true : o), apply: () => o }); return o; };
  const cam = { mid: { x: 0, y: 0 }, zoom: 1, width: 1280, height: 720, _follow: null, lerp: { x: 1, y: 1, set(a, b) { this.x = a; this.y = b; } }, followOffset: { x: 0, y: 0, set(a, b) { this.x = a; this.y = b; } }, snaps: 0, stops: 0,
    get midPoint() { return this.mid; }, get scrollX() { return this.mid.x - 640; }, set scrollX(v) { this.mid.x = v + 640; }, get scrollY() { return this.mid.y - 360; }, set scrollY(v) { this.mid.y = v + 360; },
    startFollow(o, r, lx, ly) { this._follow = o; this.lerp.set(lx == null ? 1 : lx, ly == null ? 1 : ly); this.followOffset.set(0, 0); this.mid.x = o.x; this.mid.y = o.y; this.snaps++; return this; }, stopFollow() { this._follow = null; this.stops++; return this; },
    setFollowOffset(a, b) { this.followOffset.set(a, b); return this; }, setLerp(a, b) { this.lerp.set(a, b); return this; },
    pre() { const f = this._follow; if (f) { this.mid.x += (f.x - this.followOffset.x - this.mid.x) * this.lerp.x; this.mid.y += (f.y - this.followOffset.y - this.mid.y) * this.lerp.y; } } };
  const rect = (x, y) => { const o = { x, y, setPosition(a, b) { o.x = a; o.y = b; return o; }, destroy() {} }; return o; };
  const sp = {}, sync = () => C.ships.forEach(u => { (sp[u.id] || (sp[u.id] = { x: 0, y: 0 })).x = u.x; sp[u.id].y = u.y; });
  const scene = { camp: C, cameras: { main: cam }, add: { rectangle: rect, graphics: stub, text: stub }, sp, eyeId: meId, mode: 'play', mp: {}, game: { loop: { delta: 1000 / 60 } }, _cz: { base: 1, out: null, anchor: null }, juice: null };
  CAMZOOM.want = 0.8; sync(); cam.startFollow(sp[meId], true, 1, 1);
  const eyeSync = () => { const e = campEye(C), s2 = e && sp[e.id]; if (!e || !s2 || scene.eyeId === e.id) return; const was = scene.eyeId; scene.eyeId = e.id; if (campCamEye(scene, e, s2, was)) return; cam.startFollow(s2, true, 0.12, 0.12); };
  let clock = 0; let seedr = 7; const rnd = () => (seedr = (seedr * 16807) % 2147483647) / 2147483647; let fm = opt.stepMs || 0.3; const now = () => (clock += fm);
  const rows = []; let killedAt = null, seen = 0, fastFrames = 0, giveAt = null, takeAt = null, cur = CAMZOOM.want;
  for (let f = 0; f < 60 * 120; f++) {
    const dt = 1000 / 60;
    m1camFrame(scene, dt);
    campStep(C, 1 / 60); clock = 0; if (opt.jitter) fm = 0.3 + rnd() * 1.5; const fast = !!C.rvFast; if (C.rvFast) rvstickFast(C, now); if (fast) fastFrames++;
    C.events.forEach(e => { if (e.type === 'cockpit' && killedAt != null) { if (e.stage === 'give' && giveAt == null) giveAt = f; if (e.stage === 'take' && giveAt != null && takeAt == null) takeAt = f; } }); C.events.length = 0;
    const al = C.ships.filter(u => u.team === 'alien' && u.hp > 0);
    if (killedAt == null && al.length && al.length <= 3 && C.t > 12000) { seen++; if (seen > 120) { al.forEach(u => campHurt(C, u, 1e7, meId, 0)); killedAt = f; } }
    sync(); eyeSync(); campCamFrame(scene, dt);
    campFeelCamera(scene); { const c = scene._cz; cur += (CAMZOOM.want - cur) * Math.min(1, dt / 300 * 3); c.out = c.base * cur; cam.zoom = c.out; }
    cam.pre();
    if (killedAt != null) { const me = C.by[meId]; rows.push([f, +cam.mid.x.toFixed(2), +cam.mid.y.toFixed(2), +cam.zoom.toFixed(4), +((me.x - cam.mid.x) * cam.zoom).toFixed(1), +((me.y - cam.mid.y) * cam.zoom).toFixed(1), fast ? 1 : 0, C.cockpit ? 1 : 0, cam._follow === sp[meId] ? 'me' : cam._follow ? (cam._follow === sp[C.carrier.id] ? 'cruiser' : 'story') : campCamState(scene).glide ? 'glide' : 'none']); }
    if (takeAt != null && f > takeAt + 120) break;
  }
  return { rows, killedAt, giveAt, takeAt, fastFrames, snaps: cam.snaps };
};
// what the view did between two frames: reversals per axis (a move against the way of the axis' last move, over eps px), the largest change of the view's speed in one frame (a jump), zoom turns
window.judge = (rows, a, b, eps) => { const R = rows.filter(r => r[0] >= a && r[0] <= b); let rx = 0, ry = 0, dx0 = 0, dy0 = 0, jump = 0, jumpAt = 0, zt = 0, dz0 = 0, zmin = 9, zmax = 0, pvx = null, pvy = null, far = 0, step = 0;
  for (let i = 1; i < R.length; i++) { const vx = (R[i][1] - R[i - 1][1]) * R[i][3], vy = (R[i][2] - R[i - 1][2]) * R[i][3], dz = R[i][3] - R[i - 1][3];
    if (Math.abs(vx) > eps) { if (dx0 && Math.sign(vx) !== dx0) rx++; dx0 = Math.sign(vx); } if (Math.abs(vy) > eps) { if (dy0 && Math.sign(vy) !== dy0) ry++; dy0 = Math.sign(vy); }
    if (pvx != null) { const j = Math.hypot(vx - pvx, vy - pvy); if (j > jump) { jump = j; jumpAt = R[i][0]; } } pvx = vx; pvy = vy; step = Math.max(step, Math.hypot(vx, vy));
    if (Math.abs(dz) > 1e-4) { if (dz0 && Math.sign(dz) !== dz0) zt++; dz0 = Math.sign(dz); } zmin = Math.min(zmin, R[i][3]); zmax = Math.max(zmax, R[i][3]); far = Math.max(far, Math.hypot(R[i][4], R[i][5])); }
  return { frames: R.length, reversalsX: rx, reversalsY: ry, jump: +jump.toFixed(1), jumpAt, step: +step.toFixed(1), zoomTurns: zt, zoom: [zmin, zmax], shipOffMiddle: Math.round(far) }; };`;
const fly = (seen, search, opt) => { const h = nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map(seen ? [['longhaul.campaign.scenes', JSON.stringify(['1.1:hail'])]] : []), quickroad: 'table', duel: 'table', m11lean: 'table', m11slip: 'table', softback: 'table', noshake: 'table', smoothcam: 'table', slipsky: 'table', fastcam: 'table' })); h.run(RIG);
  const r = JSON.parse(h.run(`(() => { try { const r = rig(Object.assign({ search: ${JSON.stringify(search)}, maxAfter: ${seen ? 120 : 0} }, ${JSON.stringify(opt || {})})); return JSON.stringify({ giveAt: r.giveAt, takeAt: r.takeAt, fastFrames: r.fastFrames, J: r.giveAt != null && r.takeAt != null ? judge(r.rows, r.giveAt - 30, r.takeAt + 60, 0.5) : null, sum: r.rows.reduce((a, x) => a + x[1] + x[2] + x[3], 0), n: r.rows.length }); } catch (x) { return JSON.stringify({ THROWS: x.message + ' ' + String(x.stack).slice(0, 300) }); } })()`)); r.errors = h.errors; return r; };
const PACES = [['24 steps a frame', {}], ['7 steps a frame', { stepMs: 1.2 }], ['an uneven handful a frame', { jitter: 1 }]];
PACES.forEach(([name, opt]) => { const r = fly(true, '', opt), j = r.J || {};
  check(name + ': the hail is run through fast and the stick comes back', !r.THROWS && r.fastFrames > 60 && r.takeAt > r.giveAt && r.errors.length === 0, r.THROWS || JSON.stringify([r.fastFrames, r.giveAt, r.takeAt, r.errors]));
  check(name + ': NO REVERSAL: from half a second before the stick is taken to a second after it is back, the view never moves against the way it last moved, on either axis', j.reversalsX === 0 && j.reversalsY === 0, JSON.stringify(j));
  check(name + ': THE ZOOM DOES NOT MOVE in that window (not out and in round the cockpit\'s closer view, not through the shots)', j.zoomTurns === 0 && j.zoom && Math.abs(j.zoom[1] - j.zoom[0]) < 1e-6, JSON.stringify(j));
  check(name + ': NO JUMP: the view\'s speed never changes by more than 25 screen px from one frame to the next, and it never goes more than 70 in a frame', j.jump <= 25 && j.step <= 70, JSON.stringify(j));
});
const old = fly(true, '?fastcam=0', { stepMs: 1.2 }), oj = old.J || {};
check('?fastcam=0, the camera as it was: the shots of the hail are flown in those seconds: the zoom turns round at least five times and goes through more than a third of itself, and the view goes back on itself', oj.zoomTurns >= 5 && oj.zoom[0] < oj.zoom[1] * 0.67 && oj.reversalsX + oj.reversalsY >= 1, JSON.stringify(oj));
const first = fly(false, '', {}), firstOff = fly(false, '?fastcam=0', {});
check('a hail seen for the FIRST time is not touched: nothing is run fast, and the view is the same to the last digit with the switch on and off', first.fastFrames === 0 && firstOff.fastFrames === 0 && first.n > 300 && first.n === firstOff.n && first.sum === firstOff.sum, JSON.stringify([first.fastFrames, first.n, firstOff.n, first.sum, firstOff.sum]));
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
