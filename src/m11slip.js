// ---------- MISSION 1.1 OPENS WITH A SLIP JUMP (Troy, 27 Dec 2026). PRIVATE: PLAY LANE ONLY, like the story it belongs to (src/m1story.js) ----------
// Troy, by text: "Ok. Now make the slip drive execution gorgeous. I think that when we start 1.1.. that will be the first thing we do. The fight can be at the destination .. when we exit slip drive."
// WHAT IS DIFFERENT while the switch is on (CAMP.flags.m11slip, on; ?m11slip=0 is the mission as it was, to the letter), IN THE LEAN MISSION 1.1 ONLY (src/m11lean.js), in a flight begun at its start:
//   THE ROAD IS A JUMP   The lean 1.1 began with 34 s of empty road: the cruiser and the transport flew 4,190 px at 135 px a second and the ambush came out of the rocks there. Now the flight begins, the
//                        drive spools (M11SLIP.spool s, and the transport must be out: she leaves 4.0 s into the flight), and the whole party (the cruiser, the transport, Hale, Noor and Pim, in the places they are in) is
//                        carried along the SAME road in one smooth hard run (the pure curve of every slip, src/m1acts.js m1actTransitAt: a push of `up` s, `hold` s at speed, a stop of `down` s) and comes
//                        to rest `short` px of road before the place the ambush's cue fires at. Nothing else of the mission is written: the ambush still comes when the transport has flown 4,190 px of road
//                        (M1ROCKS.cue, the lean table's `when: { road }`), which is now a beat after she stops, out of the same rocks, with the same three fighters, the same lines, the same hail after it.
//   IT IS A CINEMATIC    like every slip of the game (they are all lines of cinematic acts: there is no jump key in the Campaign, so this one is AUTOMATIC too): the stick is taken as the spool begins and
//                        given back `settle` s after the stop, the bars are down and the page HUD is faded (C.m1cine), nobody fires (C.ceasefire), the camera is flown (C.m1cam). Enter skips it: the party is
//                        where it would have stopped, at once (m11slipSkip).
//   THE FIGHTERS FLY IT  beside the cruiser, in formation. (Every other slip has them go aboard first, src/slipdock.js; this one is the mission's first picture and he should see his own ship in it.)
//   NO RADIO SCENE AND NO WAVE begins while it is on (m1flowBusy asks m11slipBusy), and the rocks the ambush hides in stay where they were foretold (m1rocksField asks m11slipHolds: a transport that
//                        moves this fast is not a game put down the road).
// NOT TOUCHED: every number of a fight, the enemies, their counts, the easy kills (src/m11easy.js), the goal, the win and the lose rules, every recorded line, the slip to Ceres at the end, every other mission.
// The picture: the old one (src/m1fx.js: C.m1fx, kind 'slip') or, with the cinematic look, src/cineslip.js; both read what this file says and write nothing. Pure: no Phaser. tests/m11slip.mjs.
//   m11slipOn()            the switch                          m11slipIs(C)        this battle opens (or opened) with the jump
//   m11slipAfter(C, dt)    the end of each tick (campTick)     m11slipBusy(C)      it is on now: from the spool to the stick's return
//   m11slipHolds(C)        the rocks are not foretold again    m11slipSkip(C)      it is over at once
//   m11slipKey(scene, e)   Enter skips it (the scene's keydown, before the scene engine's)
//   m11slipFoes(C, O)      the ambush has come after a jump: its fighters are put up the road ahead (M11SLIP.foes; once)
//   m11slipState(C)        PURE, for a picture: null, or { at, go, up, hold, down, total, V, D, ang, ids, end } (ms on the battle's clock and seconds; ids: the party; end: ms it stopped at, or null)
const M11SLIP = {
  wait: 0.6,                        // s of flight before the spool begins (the first picture is the wing beside the cruiser)
  spool: 3.4,                       // s the drive spools, at least (the go also waits for the transport, who leaves the Moon 4.0 s into the flight: the go is then)
  spoolSp: 0.16,                    // the old picture's share of a full run while it spools (M1ACTS.slip.spoolSp)
  noShip: 8,                        // s of spool with no transport out: there is no jump (the mission goes on as it was)
  up: 1.5, hold: 2.5, down: 2.3,    // s: the push, at speed, the stop (6.3 s for about 3,800 px: about 860 px a second at the top; the slip to Ceres takes 12.6 s and tops at 1,500)
  short: 330,                       // px of road before the ambush's cue that she stops at: the transport gathers her 135 px a second again and the ambush comes about 2.5 s after the stop
  least: 600,                       // px: a road shorter than this is not jumped (a game put down the road)
  settle: 0.7,                      // s after the stop: the bars lift and the stick comes back
  // THE AMBUSH COMES IN FROM AHEAD (Troy, 27 Dec 2026: his yes to "After the jump the three skiffs appear right beside the transport, so the first kill is almost free. Should they come in from ahead instead?").
  // After a jump the three of the ambush are not made 300 px up the road (47 to 424 px from the transport, one of them 65 px from his guns): they come out of the rocks further up the road the party arrived on.
  // `on: false` is the old places, to the letter. ahead: px up the road from the transport (or from his fighter, if he has flown on past her) to the middle of the group; places: each one's own place about that
  // middle, [px along the road, px to its right], a loose wedge and not a file (a fourth and later ship of a bigger wave: the same places, `row` px further up the road each time round).
  // WHY 1,700: they fly 155 px a second at the player's pace and shoot from 620 px; his screen shows about 600 px of the road ahead of him (zoom 0.7 to 0.8, the road 58 degrees off the screen's width).
  // The nearest is 1,500 px from him: a player who sits still is shot at 5.3 s after "Contacts in the rocks" (he has watched it come for 2 s), and one who flies at them at once meets them at 2 s,
  // more than half way, and has his first kill at 4.7 s (it was 0.8 s). The rocks of the strand at 1,500 and 1,900 px (src/m1rocks.js) are the ones they come out of.
  foes: { on: true, ahead: 1700, places: [[-200, -170], [0, 160], [200, -30]], row: 260 },
  cam: { spool: [1.0, 0.82, 2.2], run: [0.56, 5.5, 0.06], out: [0.8, 3] }   // the camera: the spool's zoom from and to and its pan; the run's zoom, pan and lead (s of travel ahead of his ship); after the stop: zoom, pan
};
function m11slipOn() { return typeof campFeatureOn === 'function' && campFeatureOn('m11slip') && typeof m11leanOn === 'function' && m11leanOn(); }
const m11slipIs = C => !!(C && C.m1 && C.m1.open && C.m1.open.phase !== 'off');
const m11slipBusy = C => { const O = C && C.m1 && C.m1.open; return !!O && (O.phase === 'spool' || O.phase === 'run' || O.phase === 'settle'); };
const m11slipHush = C => { const O = C && C.m1 && C.m1.open; return !!C && !!C.m1 && !(C.cues && C.cues.m1ambush != null && C.t - C.cues.m1ambush > 1000) && (O ? O.phase !== 'off' : m11slipStarts(C)); };   // from the mission's start to the ambush: the start line ("1 Fly to the goal") and the stay-with-the-transport hint are not shown (there is nowhere to fly: the jump carries him, and the fight is two seconds after the bars lift)
const m11slipHolds = C => { const O = C && C.m1 && C.m1.open; return !!O && O.phase !== 'off' && O.phase !== 'wait' && (O.phase !== 'done' || C.t - O.end < 1500); };
const m11slipSS = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / ((b - a) || 1))); return u * u * (3 - 2 * u); };
function m11slipRoad(C) { // the transport's road: { ux, uy, flown }, from the level's places while she has not left
  const R = typeof m1rocksRoad === 'function' ? m1rocksRoad(C) : null; if (R) return R;
  const f = C.by && C.by['freighter-t1']; if (!f || !f.from || !f.dest) return null;
  const len = Math.hypot(f.dest.x - f.from.x, f.dest.y - f.from.y); if (!(len > 1)) return null;
  const ux = (f.dest.x - f.from.x) / len, uy = (f.dest.y - f.from.y) / len; return { ux, uy, flown: (f.x - f.from.x) * ux + (f.y - f.from.y) * uy };
}
const m11slipFlown = (C, R) => (typeof m11leanRoad === 'function' ? m11leanRoad(C) : R ? R.flown : 0);   // px of road she has flown, as the ambush's own rule counts it (src/m11lean.js)
const m11slipCue = () => (typeof M1ROCKS === 'object' && M1ROCKS.cue > 0 ? M1ROCKS.cue : 4190);
function m11slipStarts(C) { // a lean 1.1 seen at its first tick, with nothing of the ambush out yet
  const M = C.m1; if (!m11slipOn() || C.lab || C.result || !(typeof m11leanIs === 'function' && m11leanIs(C)) || M.m2 || M.m3 || M.m4 || M.m5) return false;
  const st = C.waves && M.amb >= 0 ? C.waves[M.amb] : null;
  return C.t <= 250 && M.hail === 'wait' && !(st && st.started) && !(M.slip) && !!C.carrier && C.carrier.hp > 0;
}
function m11slipOff(C, O) { // no jump after all, or it is over: everything it took is given back
  if (O.cine) { C.m1cine = { on: false }; C.ceasefire = false; C.m1cam = null; O.cine = false;
    if (O.stick && !C.cockpit && C.by[O.stick] && C.by[O.stick].hp > 0 && typeof campCockpitTake === 'function') campCockpitTake(C, O.stick, true); }
  if (C.m1fx && C.m1fx.kind === 'slip' && C.m1fx.open) C.m1fx = null;
}
function m11slipParty(C, f) {
  const seen = {}; return [f, C.carrier].concat(C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked)).filter(u => u && u.hp > 0 && !seen[u.id] && (seen[u.id] = true));
}
const m11slipUnit = (C, id) => (C.carrier && C.carrier.id === id ? C.carrier : C.by[id]) || null;
function m11slipPlace(C, O, age, dt) { // the party at `age` seconds into the run: one body on the road, each in the place it had, nose to the road
  const at = m1actTransitAt(O.plan, age), turn = dt > 0 ? 1 - Math.exp(-dt * 4) : 1;
  for (let i = 0; i < O.ids.length; i++) {
    const u = m11slipUnit(C, O.ids[i]); if (!u || !(u.hp > 0)) continue; const o = O.o0[u.id];
    u.x = O.A.x + O.dir.x * at.s + o.x; u.y = O.A.y + O.dir.y * at.s + o.y; u.vx = O.dir.x * at.v; u.vy = O.dir.y * at.v;
    u.rot += Math.atan2(Math.sin(O.ang - u.rot), Math.cos(O.ang - u.rot)) * turn;
  }
  return at;
}
function m11slipCam(C, O) { // the camera's shot (the scene engine flies it, src/m1scene.js m1camFrame): on his own fighter, wide at speed, a little ahead of him
  const K = M11SLIP.cam, e = (O.stick && C.by[O.stick] && C.by[O.stick].hp > 0 ? C.by[O.stick] : null) || (typeof campEye === 'function' ? campEye(C) : C.carrier); if (!e) return;
  if (O.phase === 'spool') { const k = m11slipSS(0, M11SLIP.spool, (C.t - O.at) / 1000); C.m1cam = { on: true, x: e.x, y: e.y, z: K.spool[0] + (K.spool[1] - K.spool[0]) * k, pan: K.spool[2] }; return; }
  if (O.phase === 'run') { const v = Math.hypot(e.vx || 0, e.vy || 0), sp = O.plan.V > 0 ? Math.min(1, v / O.plan.V) : 0;
    C.m1cam = { on: true, x: e.x + O.dir.x * v * K.run[2], y: e.y + O.dir.y * v * K.run[2], z: K.spool[1] + (K.run[0] - K.spool[1]) * m11slipSS(0, 0.8, sp), pan: K.run[1] }; return; }
  C.m1cam = { on: true, x: e.x, y: e.y, z: K.out[0], pan: K.out[1] };
}
function m11slipEnd(C, O) { // she has stopped: the old picture is over, the party is at rest; the bars lift `settle` s on
  O.phase = 'settle'; O.end = C.t; if (C.cues) C.cues.m11slipout = C.t;
  if (C.m1fx && C.m1fx.open) C.m1fx = null;
  O.ids.forEach(id => { const u = m11slipUnit(C, id); if (u) { u.vx = 0; u.vy = 0; } });
}
function m11slipFoes(C, O) { // the ambush has come this tick, after a jump: its fighters are put up the road, ahead of the party, nose to it (once; only their places, headings and speeds are written)
  const K = M11SLIP.foes, M = C.m1; if (!K || K.on !== true || O.foes || O.go == null || !O.dir) return false;
  const st = C.waves && M.amb >= 0 ? C.waves[M.amb] : null; if (!st || !st.started) return false;
  O.foes = { t: C.t, ids: [] };
  const f = C.by['freighter-t1'], F = C.cockpit ? C.by[C.cockpit.id] : null; if (!f || !(f.hp > 0)) return false;
  const lead = F && F.hp > 0 ? Math.max(0, (F.x - f.x) * O.dir.x + (F.y - f.y) * O.dir.y) : 0, bx = f.x + O.dir.x * (K.ahead + lead), by = f.y + O.dir.y * (K.ahead + lead), n = K.places.length;
  C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.wave === M.amb && !u.boat).forEach((u, i) => {
    const p = K.places[i % n], a = p[0] + K.row * Math.floor(i / n), l = p[1];
    u.x = bx + O.dir.x * a - O.dir.y * l; u.y = by + O.dir.y * a + O.dir.x * l; u.vx = 0; u.vy = 0; u.rot = Math.atan2(f.y - u.y, f.x - u.x); O.foes.ids.push(u.id);
  });
  if (C.events) C.events.forEach(e => { if (e && e.type === 'wave' && e.i === M.amb) { e.x = bx; e.y = by; } });   // (the picture glows the edge they really come from, src/campmoments.js)
  return true;
}
function m11slipAfter(C, dt) {
  const M = C && C.m1; if (!M || C.result) return;
  let O = M.open;
  if (!O) { O = M.open = m11slipStarts(C) ? { phase: 'wait', t0: C.t, at: null, go: null, end: null, plan: null, ang: 0, dir: null, A: null, ids: [], o0: {}, stick: '', cine: false } : { phase: 'off' }; }
  if (O.go != null && !O.foes) m11slipFoes(C, O);
  if (O.phase === 'off' || O.phase === 'done') return;
  const K = M11SLIP, st = C.waves && M.amb >= 0 ? C.waves[M.amb] : null, R = m11slipRoad(C);
  if (O.phase !== 'settle' && ((st && st.started) || M.hail !== 'wait' || !R || (O.phase !== 'run' && m11slipFlown(C, R) > K.least / 2))) { // (a game put somewhere else meanwhile: the quick loop's beats)
    if (O.phase === 'run') { m11slipPlace(C, O, O.plan.total + 1, 0); m11slipEnd(C, O); } m11slipOff(C, O); O.phase = O.go != null ? 'done' : 'off'; if (O.end == null) O.end = C.t; return; }
  if (O.phase === 'wait') {
    if ((C.t - O.t0) / 1000 < K.wait) return;
    O.phase = 'spool'; O.at = C.t; O.ang = Math.atan2(R.uy, R.ux); O.dir = { x: R.ux, y: R.uy }; if (C.cues) C.cues.m11slipspool = C.t;
    O.stick = C.cockpit ? C.cockpit.id : ''; if (C.cockpit && typeof campCockpitGive === 'function') campCockpitGive(C, 'cine');   // the stick is taken: his fighter holds its place in the wing
    C.m1cine = { on: true }; C.ceasefire = true; O.cine = true;
    C.m1fx = { kind: 'slip', open: true, at: C.t, k: 0, sp: 0, s: 0, ang: O.ang, D: 0 };
  }
  if (O.phase === 'spool') {
    const age = (C.t - O.at) / 1000, f = C.by['freighter-t1'];
    if (C.m1fx && C.m1fx.open) C.m1fx.sp = K.spoolSp * m11slipSS(0, K.spool, age);
    if (age >= K.spool && f && f.hp > 0) { // the go
      const D = m11slipCue() - K.short - m11slipFlown(C, R);
      if (!(D >= K.least)) { m11slipOff(C, O); O.phase = 'off'; return; }
      O.phase = 'run'; O.go = C.t; O.A = { x: f.x, y: f.y }; if (C.cues) C.cues.m11slipgo = C.t;
      O.plan = { D, up: K.up, down: K.down, hold: K.hold, V: D / ((K.up + K.down) / 2 + K.hold), total: K.up + K.hold + K.down };
      const party = m11slipParty(C, f); O.ids = party.map(u => u.id); party.forEach(u => { O.o0[u.id] = { x: u.x - O.A.x, y: u.y - O.A.y }; });
      if (C.m1fx && C.m1fx.open) C.m1fx.D = D;
    } else if (age >= K.noShip) { m11slipOff(C, O); O.phase = 'off'; return; }
  }
  if (O.phase === 'run') {
    const at = m11slipPlace(C, O, (C.t - O.go) / 1000, dt);
    if (C.m1fx && C.m1fx.open) { C.m1fx.sp = at.sp; C.m1fx.s = at.s; }
    if (at.done) m11slipEnd(C, O);
  }
  if (O.phase === 'settle' && (C.t - O.end) / 1000 >= K.settle) { m11slipOff(C, O); O.phase = 'done'; return; }
  m11slipCam(C, O);
}
function m11slipSkip(C) { // Enter: the party is where it would have stopped, the bars lift, the stick is back
  const M = C && C.m1, O = M && M.open; if (!O || !m11slipBusy(C)) return false;
  if (O.phase === 'spool') { // (the go, now, if she is out; else there is no jump and the road is flown as it was)
    const f = C.by['freighter-t1'], R = m11slipRoad(C), D = R ? m11slipCue() - M11SLIP.short - m11slipFlown(C, R) : 0;
    if (!f || !(f.hp > 0) || !(D >= M11SLIP.least)) { m11slipOff(C, O); O.phase = 'off'; return true; }
    O.phase = 'run'; O.go = C.t; O.A = { x: f.x, y: f.y }; if (C.cues) C.cues.m11slipgo = C.t;
    O.plan = { D, up: M11SLIP.up, down: M11SLIP.down, hold: M11SLIP.hold, V: D / ((M11SLIP.up + M11SLIP.down) / 2 + M11SLIP.hold), total: M11SLIP.up + M11SLIP.hold + M11SLIP.down };
    const party = m11slipParty(C, f); O.ids = party.map(u => u.id); party.forEach(u => { O.o0[u.id] = { x: u.x - O.A.x, y: u.y - O.A.y }; });
  }
  if (O.phase === 'run') { m11slipPlace(C, O, O.plan.total + 1, 0); m11slipEnd(C, O); }
  O.skipped = true; m11slipOff(C, O); O.phase = 'done'; return true;
}
function m11slipKey(scene, e) {
  const C = scene && scene.camp, code = e && e.code; if (!C || !m11slipBusy(C) || (code !== 'Enter' && code !== 'NumpadEnter')) return false;
  if (!e.repeat && scene.mode !== 'pause') m11slipSkip(C);
  return true;
}
function m11slipState(C) {
  const O = C && C.m1 && C.m1.open; if (!O || O.phase === 'off' || O.phase === 'wait' || O.at == null) return null;
  const P = O.plan, K = M11SLIP;
  return { at: O.at, go: O.go, up: P ? P.up : K.up, hold: P ? P.hold : K.hold, down: P ? P.down : K.down, total: P ? P.total : K.up + K.hold + K.down, V: P ? P.V : 0, D: P ? P.D : 0, ang: O.ang, ids: O.ids, end: O.end, skipped: !!O.skipped, spool: K.spool, open: true };
}
