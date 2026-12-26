// ---------- THE ACTS of Mission 1's new story after the hail: the cost, the jump, the President, the last word (cards space-game-night-8dec, 7-GEN; Troy, 8 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// The hail (src/m1story.js) ends in a fight; here is what comes after it, as CINEMATICS one after the other (the bars stay down, he does not have the stick, Enter skips an act, Space pauses it: the engine of src/m1scene.js and
// the cinematic's own keys). An act is a list of lines as DATA (who, text, gap, shot, do, fx: the same as every scene) and what the battle does while it is spoken:
//   cost       (about a minute into the fight, when the radio scenes of the fight are done) a torpedo comes at the transport from out of reach; Blake leaves his post and puts himself in its path; he dies. The torpedo is held off until his last
//              line so that the blast comes with the silence. The fire is held on all sides for the length of it (a ceasefire), as in the hail.
//   jump       the slip drive is a FAST TRIP, not a jump (card space-game-slip-transit-soft-dock; Troy, 8 Dec 2026): the count, the engines spool, the cruiser, the transport and the wing gather speed hard along the road to Ceres, the stars streak and the belt rushes by, the
//              mercenaries fall behind and are gone ("they did not follow"), and the whole party slows and stops short of Ceres; the President's call plays on the way in and on arrival
//   president  the radio: a voice no one expected; a long silence; the crew       wreck   the last word, over a still of what Arjun scanned: the shape of a merc, and a metal nobody knows
// After the last act the bars lift, the stick comes back, and the mission is won the way a delivery is (the transport is delivered): the won card, the debrief, and the chain to Mission 1.2.
//   m1actsStep(C, dt)   each tick the fight is on (from m1storyStep)      m1actBegin(C, id)   an act starts      m1actDo(C, line)   a line's order (do) and effect (fx)      m1actBlock(C)   where Blake stands      m1actFinish(C)   the end
const M1ACTS = {
  costAt: 55,                                                                   // seconds into the fight (the mission's clock) when the torpedo comes, once the fight's own scenes have been said
  torp: { dist: 3000, side: 0.9, hold: 780, block: 240, life: 40000, force: 7 }, // where it comes from (px from the transport, radians off her heading), how far from Blake it is held until his last line, how far in front of her he stands, its fuel (ms), and how many seconds after its release the blast comes whatever happens
  slip: {                                                                       // THE SLIP TRANSIT: the party flies the rest of the road to Ceres in one smooth hard run (seconds from the go, which is the end of the count; every number here is a tune)
    spool: 3.4, spoolSp: 0.16,                                                  // the engines spool during the count: the streaks and the glow come up to this share of the full run's (seconds, share)
    up: 4.0, down: 4.6, hold: 4.0, holdMin: 0.5, vTop: [450, 1500],             // the speed gathers over `up` s (a smooth push), is held, and falls to rest over `down` s; the run aims at `hold` s at speed (the speed is the road left over that, between the two in px/s), and never less than holdMin
    stop: 520,                                                                  // px: the transport stops this far short of the place she is going to (Ceres), nose to it, the rest of the party round her
    carry: 900,                                                                 // px: the party draws in to within this of the transport while it goes (a ship that was left far behind is not left at the base)
    clear: 2600, clearAt: 6.5, brake: 0.2                                       // px: a hostile left this far behind is gone (it is off the picture); seconds after the go: every one that is left is gone; the share of its own moving a hostile keeps once she is going (it cannot keep up: "they did not follow")
  },
  shots: {                                                                      // the acts' shots (like the hail's: at, z from and to, t seconds, pan); every zoom is also the hail table's `wider` share
    torp: { at: 'torp', z: [0.8, 0.8], t: 6, pan: 3 }, blake: { at: 'blake', z: [1.0, 1.3], t: 5, pan: 4 }, blake2: { at: 'blake', z: [1.3, 1.6], t: 4, pan: 4 }, blake3: { at: 'blake', z: [1.6, 1.1], t: 6, pan: 3 },
    vance: { at: 'vance', z: [1.0, 1.25], t: 6, pan: 3 }, blast: { at: 'blast', z: [0.9, 0.6], t: 8, pan: 1.5 }, sky: { at: 'carrier', z: [0.7, 0.5], t: 16, pan: 0.7 }, hale: { at: 'hale', z: [0.9, 1.15], t: 8, pan: 1.6 },
    board: { at: 'carrier', z: [0.7, 0.7], t: 3.6, pan: 2.4 }, launch: { at: 'carrier', z: [0.5, 0.72], t: 5, pan: 2.6 },   // (the fighters go aboard before the count, src/slipdock.js: one steady view, no move in on her (Troy, 16 Dec 2026: the simple one, "not the zoomed in one"), at the zoom the next shot starts from; and come out of her at Ceres)
    spool: { at: 'carrier', z: [0.7, 0.6], t: 5, pan: 1.6 }, rush: { at: 'carrier', z: [0.55, 0.36], t: 6, pan: 3.2 }, arrive: { at: 'carrier', z: [0.38, 0.6], t: 8, pan: 2.6 }, noorgo: { at: 'noor', z: [0.8, 0.9], t: 6, pan: 4.5 },   // (the slip transit's: the camera is held close on a party that goes at hundreds of px a second, so its pan is the quick one)
    vship: { at: 'vance', z: [1.1, 0.95], t: 12, pan: 1.2 }, window: { at: 'carrier', z: [1.2, 0.7], t: 7, pan: 0.8 }, pim: { at: 'pim', z: [1.1, 1.0], t: 5, pan: 2.4 }, noor: { at: 'noor', z: [1.1, 1.25], t: 5, pan: 2.4 }
  },
  acts: {
    cost: { shot: 'torp', next: 'jump', lines: [
      { who: 'Arjun', text: "Torpedo targeting the freighter. We can't reach it in time.", shot: 'torp', do: 'torp' },
      { who: 'Blake', text: 'I can.', gap: 0.5, shot: 'blake', do: 'block' },
      { who: 'Vance', text: 'Blake. Break off.', gap: 0.7, shot: 'vance' },
      { who: 'Blake', text: 'No can do. This is a one-way trip.', gap: 0.5, shot: 'blake2' },
      { who: 'Blake', text: 'Pim. Consider us square. See you on the other side.', gap: 0.6, shot: 'blake3', do: 'go' },
      { pause: 3.2, shot: 'blast' },
      { who: 'Vance', text: '...Get her out of here. Please.', shot: 'vance' },
      { who: 'Hale', text: 'All wing, on me. We are not wasting that.', gap: 0.8, shot: 'hale', do: 'board' }] },   // (board: the fighters start for the cruiser on it, src/slipdock.js; with its switch off it is only a line)
    jump: { shot: 'spool', launch: 'launch', next: 'president', lines: [
      { who: 'Arjun', text: 'Slip drive is hot. Three. Two. One.', shot: 'spool', do: 'spool' },
      { pause: 0.3, do: 'slip', shot: 'rush' },
      { pause: 4.4, shot: 'rush' },
      { who: 'Noor', text: 'Clear. They did not follow.', shot: 'noorgo' },
      { pause: 2.6, shot: 'arrive' }] },
    president: { shot: 'arrive', next: 'wreck', lines: [
      { who: 'President', text: 'This is President Reyes. One of mine died for me today. I will not forget it.', shot: 'arrive' },
      { who: 'President', text: 'And I know that voice. Admiral Stenton. It has been a long time, Hale.', gap: 0.9, shot: 'hale' },
      { pause: 3.5, shot: 'hale' },
      { who: 'Pim', text: 'You are a what now, Hale?', shot: 'pim' },
      { who: 'Noor', text: 'Hale... Stenton? As in Halon Stenton? Wow. I mean, I knew you were old...', gap: 0.5, shot: 'noor' },
      { who: 'Hale', text: 'Knock it off, Noor. Madam President. Former admiral, if you recall. It is a pleasant... well, it is a... surprise.', gap: 0.8, shot: 'hale' },
      { who: 'President', text: 'I know why you left. All the more reason I picked you and your crew for this escort.', gap: 1.1, shot: 'sky' },
      { who: 'Noor', text: 'Arjun. You knew.', gap: 0.9, shot: 'noor' },
      { who: 'Arjun', text: 'Somebody had to hang on to his medals.', gap: 0.5, shot: 'sky' }] },
    // (the ship's offer is no longer an act of this mission: Vance gives Hale his ship in the first scene of Mission 2, src/m2story.js, so he flies her at once; Troy, 11 Dec 2026)
    wreck: { shot: 'sky', next: '', lines: [
      { who: 'Hale', text: 'Did you know who was in that freighter?', shot: 'hale' },
      { who: 'Arjun', text: 'No. The contract came through an old friend. I should have asked which one.', gap: 1.0, shot: 'sky' },
      { who: 'Arjun', text: 'One more thing. I scanned the wreckage.', gap: 1.2, do: 'still', fx: 0 },
      // (Troy, 16 Dec 2026: "it having no seat, no air.. may give it away that its ai.  maybe instead, even though it looked like a merc.. the tech/material ws not.. something odd. about that.  hale brushes it off". The missing cockpit is first said in Mission 2, by Noor)
      { who: 'Arjun', text: 'One of them looked like a merc. Same shape. Same bad paint.', gap: 0.8, fx: 1 },
      { who: 'Arjun', text: "The metal is wrong. No welds. No maker's mark. It is not on any file I have.", gap: 0.9, fx: 4 },
      { who: 'Hale', text: 'Mercs fly whatever they can steal, Arjun.', gap: 0.8, fx: 4 },
      { who: 'Arjun', text: 'Steal from who?', gap: 0.9, fx: 4 },
      { who: 'Hale', text: 'Not tonight. Take us in.', gap: 1.4, fx: 4 },
      { pause: 2.6, fx: 4 }] }
  }
};
const m1actUnit = (C, who) => typeof m1storyUnit === 'function' ? m1storyUnit(C, who) : null;
function m1actBlockPoint(C) { // where Blake stands: on the line from the transport to the torpedo, a little in front of her
  const M = C.m1, f = C.by['freighter-t1'], t = M && C.by[M.torp]; if (!f || !t) return null;
  const dx = t.x - f.x, dy = t.y - f.y, d = Math.hypot(dx, dy) || 1, K = M1ACTS.torp;
  return { x: f.x + dx / d * K.block, y: f.y + dy / d * K.block, face: Math.atan2(dy, dx) };
}
function m1actTorp(C) { // the torpedo: from out of reach, at the transport (the game's own torpedo, its fuel made long; no boat fired it)
  const M = C.m1, f = C.by['freighter-t1'], T = CAMP.torpedo.torp, K = M1ACTS.torp; if (!f) return false;
  const a = (f.rot || 0) + K.side, x = f.x + Math.cos(a) * K.dist, y = f.y + Math.sin(a) * K.dist, rot = Math.atan2(f.y - y, f.x - x), id = 'torpedo-' + (++C.torpId);
  const t = { id, kind: 'torpedo', x, y, rot, sp: 0, vx: 0, vy: 0, hp: 1e6, maxHp: 1e6, r: T.r, target: f.id, from: 'm1', fac: 'alien', life: K.life, dmg: T.dmg * C.dmgS, m1: true }; // (nothing can shoot it: it is Blake's)
  C.torpedoes.push(t); C.by[id] = t; C.torpStat.launched++; C.events.push({ type: 'torpedo', stage: 'launch', id, from: 'm1', target: f.id, x, y });
  M.torp = id; M.torpGo = false; M.goT = 0; C.cues.blaketorp = C.t; return true;
}
function m1actBlow(C, blake) { // the blast: Blake takes it (he is let die now) and the torpedo is gone
  const M = C.m1, t = C.by[M.torp];
  if (blake) { blake.deathless = false; blake.hp = Math.min(blake.hp, 1); blake.m1hold = null; }
  if (t && !t.dead) { M.blast = { x: blake ? blake.x : t.x, y: blake ? blake.y : t.y }; campTorpedoBoom(C, t, blake || null); }
  else if (blake && blake.hp > 0) { M.blast = { x: blake.x, y: blake.y }; blake.deathless = false; campHurt(C, blake, 9999); }
  M.torpDone = true; C.cues.blakedead = C.t;
}
function m1actDo(C, line) { // a line's order (do) and effect (fx), when it begins
  const M = C.m1, blake = m1actUnit(C, 'Blake');
  if (line.fx != null && C.m1fx) C.m1fx.k = line.fx;
  if (line.do === 'torp') m1actTorp(C);
  else if (line.do === 'block') { if (blake) blake.m1hold = { kind: 'block' }; C.cues.blakeram = C.t; }
  else if (line.do === 'go') { M.torpGo = true; M.goT = 0; if (blake) { blake.deathless = false; blake.hp = Math.min(blake.hp, 1); } }
  else if (line.do === 'board') { if (typeof slipdockBoard === 'function') slipdockBoard(C); }
  else if (line.do === 'spool') m1actSlipSpool(C);
  else if (line.do === 'slip') m1actSlipGo(C);
  else if (line.do === 'still') { C.m1fx = { kind: 'still', at: C.t, k: line.fx || 0 }; }
}
function m1actTick(C, dt, id) { // what the battle does while an act is spoken
  const M = C.m1, K = M1ACTS.torp;
  if (id === 'cost') {
    const t = C.by[M.torp], blake = m1actUnit(C, 'Blake'), T = CAMP.torpedo.torp; if (M.torpDone) return;
    if (M.torp && (!t || t.dead)) { if (M.torpGo) m1actBlow(C, blake); return; } // (the torpedo is gone some other way: the blast comes with his last line all the same)
    if (!t) return;
    if (!M.torpGo) { const p = m1actBlockPoint(C); if (p && Math.hypot(t.x - p.x, t.y - p.y) < K.hold) t.sp = 0; } // (held off: it drifts, the blast waits for his last line)
    else { M.goT += dt; if (blake && Math.hypot(t.x - blake.x, t.y - blake.y) < blake.r + T.fuze + 30) m1actBlow(C, blake); else if (M.goT > K.force) m1actBlow(C, blake); }
  }
}
function m1actClear(C, only) { // hostile ships and torpedoes are gone (only: a test of which; none: every one), and with the last the fire is let go: the ones left behind by the slip's run
  const gone = u => !only || only(u);
  C.ships.filter(u => (u.team === 'alien' || u.kind === 'torpedo') && gone(u)).forEach(u => { u.hp = 0; u.m1gone = true; delete C.by[u.id]; });
  C.ships = C.ships.filter(u => !u.m1gone); C.torpedoes.forEach(t => { if (!t.dead && gone(t)) t.dead = true; });
  const left = C.ships.some(u => u.team === 'alien' && u.hp > 0) || C.torpedoes.some(t => !t.dead);
  if (!left) { C.bullets.length = 0; if (C.cues.slipped == null) C.cues.slipped = C.t; }
  return left;
}
// ---------- THE SLIP: a fast trip to Ceres, not a jump (card space-game-slip-transit-soft-dock; Troy, 8 Dec 2026) ----------
// The party (the cruiser, the transport and every friendly ship near them) is carried along the road as ONE body: its place is the place it began plus the road's direction times the distance the run has made (a pure curve, m1actTransitAt: a smooth push to the top speed, held, a smooth stop), and the ships
// that were off their places are drawn in toward the transport while it goes. It is set at the END of each tick (m1actsAfter, called from campTick), after the ships' own moving, so nothing the sim does to them in that tick shows. The effects (src/m1fx.js) read the speed off C.m1fx.sp.
//   m1actTransitPlan(D)   PURE: the run for a road of D px: { D, up, down, hold, V, total }      m1actTransitAt(plan, age)   PURE: { s (px gone), v (px/s), sp (v over the top speed), done } at age seconds from the go
//   m1actSlipSpool(C)     the count begins: the engines spool (C.m1fx, nothing moves)            m1actSlipGo(C)   the go: the run is planned and begins (C.cues.slip)            m1actSlipSnap(C)   the run is over at once (a skip, the end of the acts)
const m1actSS = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / ((b - a) || 1))); return u * u * (3 - 2 * u); };
function m1actTransitPlan(D) {
  const K = M1ACTS.slip, up = K.up, down = K.down, v0 = Math.max(K.vTop[0], Math.min(K.vTop[1] * (typeof ceresfarK === 'function' ? ceresfarK() : 1), D / ((up + down) / 2 + K.hold))); // (the top speed is higher by as much as the road to Ceres is longer: src/ceresfar.js, 1 while its switch is off)
  const hold = Math.max(K.holdMin, D / v0 - (up + down) / 2), V = D > 0 ? D / ((up + down) / 2 + hold) : 0;
  return { D, up, down, hold, V, total: up + hold + down };
}
function m1actTransitAt(P, age) {
  if (age >= P.total) return { s: P.D, v: 0, sp: 0, done: true };
  const t = Math.max(0, age), d0 = P.total - P.down; let s, v;
  if (t <= P.up) { const u = t / P.up; s = P.V * P.up * (u * u * u - u * u * u * u / 2); v = P.V * u * u * (3 - 2 * u); }                                           // gathering: the speed is a smoothstep, the way gone its integral
  else if (t <= d0) { s = P.V * (P.up / 2 + (t - P.up)); v = P.V; }                                                                                                    // held
  else { const w = (t - d0) / P.down; s = P.V * (P.up / 2 + P.hold + P.down * (w - w * w * w + w * w * w * w / 2)); v = P.V * (1 - w * w * (3 - 2 * w)); }              // slowing to rest
  return { s, v, sp: P.V > 0 ? v / P.V : 0, done: false };
}
// a mission of the story may set C.m1.slipOpts = { anchor: C => the ship the party's place is that of, dest: C => where the road ends (a point), stop: px short of it, keep: true (the hostiles are not left behind: the fight is where she is going), party: C => the ships that go }; Mission 1's is the transport and her road
const m1actSlipAnchor = C => { const O = C.m1 && C.m1.slipOpts; return O && O.anchor ? O.anchor(C) : C.by['freighter-t1']; };
const m1actSlipDest = (C, f) => { const O = C.m1 && C.m1.slipOpts; return O && O.dest ? O.dest(C) : f && f.dest; };
function m1actSlipSpool(C) { // "Three. Two. One.": the engines spool: the streaks and the glow come up; nothing moves yet
  const M = C.m1, f = m1actSlipAnchor(C); if (!M || M.slip) return M && M.slip;
  const d = f && m1actSlipDest(C, f), ang = f && d ? Math.atan2(d.y - f.y, d.x - f.x) : 0;
  M.slip = { phase: 'spool', at: C.t, go: null, plan: null, ang, ids: [], o0: {}, c: {}, A: null };
  C.m1fx = { kind: 'slip', at: C.t, k: 0, sp: 0, s: 0, ang, D: 0 };
  return M.slip;
}
function m1actSlipGo(C) { // the go: the road to Ceres is the run; the party that goes is the cruiser, the transport and every friendly ship that flies
  if (C.m1 && !(C.m1.slip && C.m1.slip.go != null) && typeof slipdockWait === 'function' && slipdockWait(C)) return;   // (the fighters are still going aboard: she goes by herself when the last is in, src/slipdock.js)
  const M = C.m1, S = M.slip || m1actSlipSpool(C), K = M1ACTS.slip, O = M.slipOpts || {}, f = m1actSlipAnchor(C); if (S.go != null) return;
  S.go = C.t; M.slipped = false; C.cues.slip = C.t; S.anchor = f ? f.id : null; S.keep = !!O.keep;
  const d = f && f.hp > 0 && m1actSlipDest(C, f);
  if (!d) { S.phase = 'done'; m1actClear(C); M.slipped = true; C.m1fx = null; return; } // (no transport, no road: nothing to travel; the hostiles are gone all the same)
  const dist = Math.hypot(d.x - f.x, d.y - f.y), ang = Math.atan2(d.y - f.y, d.x - f.x), D = Math.max(0, dist - (O.stop != null ? O.stop : K.stop));
  S.ang = ang; S.dir = { x: Math.cos(ang), y: Math.sin(ang) }; S.A = { x: f.x, y: f.y }; S.plan = m1actTransitPlan(D); S.phase = 'run';
  const seen = {}, party = (O.party ? O.party(C) : [f, C.carrier].concat(C.ships.filter(u => u.team === 'earth' && u.hp > 0 && !u.docked))).filter(u => u && u.hp > 0 && !seen[u.id] && (seen[u.id] = true));   // (Mission 2's party is the cruiser and the wing only: the ships she goes to are where they are)
  S.ids = party.map(u => u.id); party.forEach(u => { const ox = u.x - S.A.x, oy = u.y - S.A.y, r = Math.hypot(ox, oy); S.o0[u.id] = { x: ox, y: oy }; S.c[u.id] = r > K.carry ? K.carry / r : 1; });
  if (C.m1fx && C.m1fx.kind === 'slip') { C.m1fx.ang = ang; C.m1fx.D = D; }
}
function m1actSlipPlace(C, S, age, dt) { // the party at `age` seconds into the run; returns the run's state there
  const K = M1ACTS.slip, at = m1actTransitAt(S.plan, age), turn = dt > 0 ? 1 - Math.exp(-dt * 4) : 1, pull = m1actSS(0, S.plan.up, age);
  if (typeof slipdockLate === 'function') slipdockLate(C, S, id => 1 - (1 - S.c[id]) * pull);
  S.ids.forEach(id => {
    const u = id === (C.carrier && C.carrier.id) ? C.carrier : C.by[id]; if (!u || !(u.hp > 0)) return;
    const o = S.o0[id], k = 1 - (1 - S.c[id]) * pull;
    u.x = S.A.x + S.dir.x * at.s + o.x * k; u.y = S.A.y + S.dir.y * at.s + o.y * k;
    u.vx = S.dir.x * at.v; u.vy = S.dir.y * at.v;
    const dr = Math.atan2(Math.sin(S.ang - u.rot), Math.cos(S.ang - u.rot)); u.rot += dr * turn;                           // (they come round to the road's heading as they gather speed)
  });
  return at;
}
function m1actsAfter(C, dt) { // the end of each tick (src/campaign.js campTick): the spool's glow, the party on its run, the hostiles left behind, the arrival
  const M = C.m1, S = M && M.slip; if (!S || S.phase === 'done') return;
  const K = M1ACTS.slip, fx = C.m1fx && C.m1fx.kind === 'slip' ? C.m1fx : null, f = S.anchor ? (C.by[S.anchor] || (C.carrier && C.carrier.id === S.anchor ? C.carrier : null)) : C.by['freighter-t1'];
  if (S.go == null) { if (fx) fx.sp = K.spoolSp * m1actSS(0, K.spool, (C.t - S.at) / 1000); return; }
  const age = (C.t - S.go) / 1000, at = m1actSlipPlace(C, S, age, dt);
  if (fx) { fx.sp = at.sp; fx.s = at.s; }
  if (!M.slipped && f && S.keep) M.slipped = true;   // (the fight is where she is going: nothing is left behind)
  if (!M.slipped && f) { // the hostiles fall behind (they keep a fifth of what they would move: they cannot keep up): each is gone once it is off the picture, and every one that is left at `clearAt`
    C.ships.forEach(u => { if (u.team !== 'alien' || !(u.hp > 0)) return; if (u.m1px != null) { u.x = u.m1px + (u.x - u.m1px) * K.brake; u.y = u.m1py + (u.y - u.m1py) * K.brake; u.vx = (u.vx || 0) * K.brake; u.vy = (u.vy || 0) * K.brake; } u.m1px = u.x; u.m1py = u.y; });
    const left = m1actClear(C, age >= K.clearAt ? null : (u => Math.hypot(u.x - f.x, u.y - f.y) > K.clear));
    if (!left) M.slipped = true;
  }
  if (at.done) { S.phase = 'done'; C.cues.slipend = C.t; if (!M.slipped) { m1actClear(C); M.slipped = true; } C.m1fx = null; S.ids.forEach(id => { const u = C.by[id] || (C.carrier && C.carrier.id === id ? C.carrier : null); if (u) { u.vx = 0; u.vy = 0; } }); }
}
function m1actSlipSnap(C) { // the run is over at once (Enter skipped the act, or the acts are over): the party is where it would have stopped, the hostiles are gone
  const M = C.m1; if (!M) return; const dock = typeof slipdockOn === 'function' && slipdockOn(); if (dock) slipdockAll(C); if (!M.slip || M.slip.go == null) m1actSlipGo(C);
  const S = M.slip; if (!S || S.phase === 'done') { if (dock) slipdockFree(C); return; }
  if (S.plan) m1actSlipPlace(C, S, S.plan.total + 1, 0);
  if (!M.slipped) { if (!S.keep) m1actClear(C); M.slipped = true; }
  S.phase = 'done'; C.cues.slipend = C.t; C.m1fx = null; S.ids.forEach(id => { const u = C.by[id] || (C.carrier && C.carrier.id === id ? C.carrier : null); if (u) { u.vx = 0; u.vy = 0; } });
  if (dock) slipdockFree(C);   // (and the fighters are out, beside her)
}
function m1actResolve(C, id) { // an act that was skipped: what it was for is done at once
  const M = C.m1;
  if (id === 'cost') { if (!M.torp) m1actTorp(C); m1actBlow(C, m1actUnit(C, 'Blake')); }
  else if (id === 'jump') m1actSlipSnap(C);
  else if (id === 'wreck') C.m1fx = null;
}
function m1actBegin(C, id) {
  const M = C.m1, act = M1ACTS.acts[id]; if (!act) return false;
  M.act = id; M.actAt = C.t; if (!(typeof slipdockHoldShot === 'function' && slipdockHoldShot(C, act.shot))) { M.shot = act.shot; M.shotAt = C.t; } M.nowSeen = null;
  if (!C.m1cine || !C.m1cine.on) { // the first act: the stick is taken, the bars come in, the fire is held
    M.stick = C.cockpit ? C.cockpit.id : M.stick || '';
    if (typeof slipdockKeep === 'function') slipdockKeep(C);
    if (C.cockpit && typeof campCockpitGive === 'function') campCockpitGive(C, 'cine');
    C.m1cine = { on: true };
  }
  C.ceasefire = true;
  if (id === 'cost') { const f = C.by['freighter-t1']; if (f && M.fv1 == null) { M.fv1 = f.vmax; f.vmax = 0.5; } // (the transport holds where she is for the cost and the jump: the road does not go on under the acts)
     ['Blake', 'Vance'].forEach((who, k) => { const u = m1actUnit(C, who); if (f && u && Math.hypot(u.x - f.x, u.y - f.y) > 1500) { const g = f.rot || 0, s = k ? 1 : -1; u.x = f.x + Math.cos(g) * 160 - Math.sin(g) * 110 * s; u.y = f.y + Math.sin(g) * 160 + Math.cos(g) * 110 * s; u.vx = f.vx || 0; u.vy = f.vy || 0; } }); } // (a game put down the road by the quick loop's beats has left the escorts at the base: they are set beside the transport)
  let lines = (typeof storyfixActLines === 'function' ? storyfixActLines(C, id, act.lines) : act.lines).slice(); if (typeof m11leanAct === 'function') lines = m11leanAct(C, id, lines); /* (the lean 1.1, src/m11lean.js: nobody died, so the President does not say one did) */ if (typeof slipdockLines === 'function') lines = slipdockLines(C, lines);   // (an act that spools the slip drive: the fighters go aboard first, src/slipdock.js)
  C.m1scene = { id, lines, done: false };   // (THE STORY FIXES, src/storyfix.js fix 4: Blake says "Consider us square" only to a Pim who pulled the boat off him)
  if (typeof m1scenePrep === 'function') m1scenePrep(act.lines);
  return true;
}
function m1actFinish(C) { // the last act is over: the bars lift, the stick comes back, and the transport is delivered (the mission is won as a delivery is)
  const M = C.m1; if (M.slip && M.slip.phase !== 'done') m1actSlipSnap(C); if (M.dock) slipdockFree(C); C.m1cam = null; C.m1cine = { on: false }; C.ceasefire = false; C.m1fx = null; M.act = 'done';
  if (M.stick && !C.cockpit && C.by[M.stick] && C.by[M.stick].hp > 0 && typeof campCockpitTake === 'function') campCockpitTake(C, M.stick, true);
  if (M.kept) slipdockPulses(C);
  const f = C.by['freighter-t1'];
  if (f && f.hp > 0) { f.hp = 0; f.arrived = true; if (f.cid != null) C.lane[f.cid] = 1; C.delivered = Math.max(C.delivered || 0, 1); } // (not through the arrival: its radio line and picture are for a landing at Ceres)
}
function m1actsStep(C, dt) {
  const M = C.m1; if (M.act === 'done') return;
  if (!M.act) { // the fight is on: when its own scenes are said and a minute has passed, the cost
    const F = M.flow, sec = typeof m1flowClock === 'function' ? m1flowClock(C) : C.t / 1000;
    if (M.fightAt != null && (typeof m1longCost === 'function' ? m1longCost(C, sec) : sec >= M.fightAt + M1ACTS.costAt) && F && !F.q.length && !F.cur && !(C.m1scene && !C.m1scene.done)) {
      if (m1actUnit(C, 'Blake') && C.by['freighter-t1']) m1actBegin(C, 'cost'); else m1actBegin(C, 'jump'); // (no Blake to lose: the cost is not played)
    }
    return;
  }
  const id = M.act, act = M1ACTS.acts[id], f = C.by['freighter-t1'];
  const now = C.m1scene && C.m1scene.now;
  if (now && now !== M.nowSeen) { M.nowSeen = now; if (now.shot && !(typeof slipdockHoldShot === 'function' && slipdockHoldShot(C, now.shot))) { M.shot = now.shot; M.shotAt = C.t; } m1actDo(C, now); if (now.do === 'close' && typeof m1storyClose === 'function') m1storyClose(C); }
  m1actTick(C, dt, id);
  if (!(typeof m1storyShotView === 'function')) return;
  const v = m1storyShotView(C); if (v) C.m1cam = v;
  if (C.m1scene && C.m1scene.done) {
    if (C.m1scene.skipped) m1actResolve(C, id); else if (M.dock && slipdockMissed(C, act)) m1actSlipSnap(C);
    if (act.next) m1actBegin(C, act.next); else m1actFinish(C);
  }
}
