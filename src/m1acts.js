// ---------- THE ACTS of Mission 1's new story after the hail: the cost, the jump, the President, the ship, the last word (cards space-game-night-8dec, 7-GEN; Troy, 8 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// The hail (src/m1story.js) ends in a fight; here is what comes after it, as CINEMATICS one after the other (the bars stay down, he does not have the stick, Enter skips an act, Space pauses it: the engine of src/m1scene.js and
// the cinematic's own keys). An act is a list of lines as DATA (who, text, gap, shot, do, fx: the same as every scene) and what the battle does while it is spoken:
//   cost       (about a minute into the fight, when the radio scenes of the fight are done) a torpedo comes at the transport from out of reach; Blake leaves his post and puts himself in its path; he dies. The torpedo is held off until his last
//              line so that the blast comes with the silence. The fire is held on all sides for the length of it (a ceasefire), as in the hail.
//   jump       the slip drive: the count, the streaks and the flash; in the flash the mercenaries are gone ("they did not follow")
//   president  the radio: a voice no one expected; a long silence; the crew       ship   Vance's ship is Hale's       wreck   the last word, over a still of what Arjun scanned: no cockpit, no seat, no air
// After the last act the bars lift, the stick comes back, and the mission is won the way a delivery is (the transport is delivered): the won card, the debrief, and the chain to Mission 1.2.
//   m1actsStep(C, dt)   each tick the fight is on (from m1storyStep)      m1actBegin(C, id)   an act starts      m1actDo(C, line)   a line's order (do) and effect (fx)      m1actBlock(C)   where Blake stands      m1actFinish(C)   the end
const M1ACTS = {
  costAt: 55,                                                                   // seconds into the fight (the mission's clock) when the torpedo comes, once the fight's own scenes have been said
  torp: { dist: 3000, side: 0.9, hold: 780, block: 240, life: 40000, force: 7 }, // where it comes from (px from the transport, radians off her heading), how far from Blake it is held until his last line, how far in front of her he stands, its fuel (ms), and how many seconds after its release the blast comes whatever happens
  flash: { peak: 1.5, end: 3.2 },                                               // the slip's flash: seconds after the call to its brightest (the mercenaries are taken away then) and to its end
  shots: {                                                                      // the acts' shots (like the hail's: at, z from and to, t seconds, pan); every zoom is also the hail table's `wider` share
    torp: { at: 'torp', z: [0.8, 0.8], t: 6, pan: 3 }, blake: { at: 'blake', z: [1.0, 1.3], t: 5, pan: 4 }, blake2: { at: 'blake', z: [1.3, 1.6], t: 4, pan: 4 }, blake3: { at: 'blake', z: [1.6, 1.1], t: 6, pan: 3 },
    vance: { at: 'vance', z: [1.0, 1.25], t: 6, pan: 3 }, blast: { at: 'blast', z: [0.9, 0.6], t: 8, pan: 1.5 }, sky: { at: 'carrier', z: [0.7, 0.5], t: 16, pan: 0.7 }, hale: { at: 'hale', z: [0.9, 1.15], t: 8, pan: 1.6 },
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
      { who: 'Hale', text: 'All wing, on me. We are not wasting that.', gap: 0.8, shot: 'hale' }] },
    jump: { shot: 'sky', next: 'president', lines: [
      { who: 'Arjun', text: 'Slip drive is hot. Three. Two. One.', shot: 'sky' },
      { pause: 0.3, do: 'slip' },
      { pause: 3.4 },
      { who: 'Noor', text: 'Clear. They did not follow.', shot: 'noor' }] },
    president: { shot: 'sky', next: 'ship', lines: [
      { who: 'President', text: 'This is President Reyes. One of mine died for me today. I will not forget it.', shot: 'sky' },
      { who: 'President', text: 'And I know that voice. Admiral Stenton. It has been a long time, Hale.', gap: 0.9, shot: 'hale' },
      { pause: 3.5, shot: 'hale' },
      { who: 'Pim', text: 'You are a what now, Hale?', shot: 'pim' },
      { who: 'Noor', text: 'Hale... Stenton? As in Halon Stenton? Ah. Wow. I mean, I knew you were old...', gap: 0.5, shot: 'noor' },
      { who: 'Hale', text: 'Knock it off, Noor. Madam President. Former admiral, if you recall. It is a pleasant... well, it is a... surprise.', gap: 0.8, shot: 'hale' },
      { who: 'President', text: 'I know why you left. All the more reason I picked you and your crew for this escort.', gap: 1.1, shot: 'sky' },
      { who: 'Noor', text: 'Arjun. You knew.', gap: 0.9, shot: 'noor' },
      { who: 'Arjun', text: 'Somebody had to hang on to his medals.', gap: 0.5, shot: 'sky' }] },
    ship: { shot: 'vship', next: 'wreck', lines: [
      { who: 'Vance', text: 'Admiral. I ran this past the President.', shot: 'vship' },
      { who: 'Vance', text: 'My ship is yours. She is the new mark of the one you flew in the war.', gap: 0.5 },
      { who: 'Hale', text: 'I do not fly that sort of thing anymore.', gap: 0.9, shot: 'hale' },
      { who: 'Pim', text: 'You fly every single day.', gap: 0.4, shot: 'pim' },
      { who: 'Vance', text: 'Not like this one, sir. She can lock six at once.', gap: 0.6, shot: 'vship' },
      { pause: 3.4, shot: 'window' },
      { who: 'Hale', text: 'Does she still rattle at high Gs?', shot: 'hale' },
      { who: 'Vance', text: 'No, sir. They fixed it. Because of your reports.', gap: 0.9, shot: 'vship' }] },
    wreck: { shot: 'sky', next: '', lines: [
      { who: 'Hale', text: 'Did you know who was in that freighter?', shot: 'hale' },
      { who: 'Arjun', text: 'No. The contract came through an old friend. I should have asked which one.', gap: 1.0, shot: 'sky' },
      { who: 'Arjun', text: 'One more thing. I scanned the wreckage.', gap: 1.2, do: 'still', fx: 0 },
      { who: 'Arjun', text: 'One of those ships has no cockpit. No seat. No air.', gap: 0.9, fx: 3 },
      { who: 'Hale', text: 'Remote piloted.', gap: 1.0, fx: 3 },
      { who: 'Arjun', text: 'No signal went to it. Nobody was flying it from anywhere.', gap: 0.8, fx: 4 },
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
  else if (line.do === 'slip') { C.m1fx = { kind: 'slip', at: C.t, k: 0 }; M.slipped = false; C.cues.slip = C.t; }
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
  } else if (id === 'jump') {
    const fx = C.m1fx; if (fx && fx.kind === 'slip' && !M.slipped && (C.t - fx.at) / 1000 >= M1ACTS.flash.peak) { M.slipped = true; m1actClear(C); }
    if (fx && fx.kind === 'slip' && (C.t - fx.at) / 1000 > M1ACTS.flash.end + 0.3) C.m1fx = null; // (the flash is over)
  }
}
function m1actClear(C) { // in the flash: every hostile ship and torpedo is gone, and the fire is let go
  C.ships.filter(u => u.team === 'alien' || (u.kind === 'torpedo')).forEach(u => { u.hp = 0; u.m1gone = true; delete C.by[u.id]; });
  C.ships = C.ships.filter(u => !u.m1gone); C.torpedoes.forEach(t => { t.dead = true; }); C.bullets.length = 0; C.cues.slipped = C.t;
}
function m1actResolve(C, id) { // an act that was skipped: what it was for is done at once
  const M = C.m1;
  if (id === 'cost') { if (!M.torp) m1actTorp(C); m1actBlow(C, m1actUnit(C, 'Blake')); }
  else if (id === 'jump') { if (!M.slipped) { M.slipped = true; m1actClear(C); } C.m1fx = null; }
  else if (id === 'wreck') C.m1fx = null;
}
function m1actBegin(C, id) {
  const M = C.m1, act = M1ACTS.acts[id]; if (!act) return false;
  M.act = id; M.actAt = C.t; M.shot = act.shot; M.shotAt = C.t; M.nowSeen = null;
  if (!C.m1cine || !C.m1cine.on) { // the first act: the stick is taken, the bars come in, the fire is held
    M.stick = C.cockpit ? C.cockpit.id : M.stick || '';
    if (C.cockpit && typeof campCockpitGive === 'function') campCockpitGive(C, 'cine');
    C.m1cine = { on: true };
  }
  C.ceasefire = true;
  if (id === 'cost') { const f = C.by['freighter-t1']; if (f && M.fv1 == null) { M.fv1 = f.vmax; f.vmax = 0.5; } // (the transport holds where she is for the cost and the jump: the road does not go on under the acts)
     ['Blake', 'Vance'].forEach((who, k) => { const u = m1actUnit(C, who); if (f && u && Math.hypot(u.x - f.x, u.y - f.y) > 1500) { const g = f.rot || 0, s = k ? 1 : -1; u.x = f.x + Math.cos(g) * 160 - Math.sin(g) * 110 * s; u.y = f.y + Math.sin(g) * 160 + Math.cos(g) * 110 * s; u.vx = f.vx || 0; u.vy = f.vy || 0; } }); } // (a game put down the road by the quick loop's beats has left the escorts at the base: they are set beside the transport)
  C.m1scene = { id, lines: act.lines.slice(), done: false };
  if (typeof m1scenePrep === 'function') m1scenePrep(act.lines);
  return true;
}
function m1actFinish(C) { // the last act is over: the bars lift, the stick comes back, and the transport is delivered (the mission is won as a delivery is)
  const M = C.m1; C.m1cam = null; C.m1cine = { on: false }; C.ceasefire = false; C.m1fx = null; M.act = 'done';
  if (M.stick && !C.cockpit && C.by[M.stick] && C.by[M.stick].hp > 0 && typeof campCockpitTake === 'function') campCockpitTake(C, M.stick, true);
  const f = C.by['freighter-t1'];
  if (f && f.hp > 0) { f.hp = 0; f.arrived = true; if (f.cid != null) C.lane[f.cid] = 1; C.delivered = Math.max(C.delivered || 0, 1); } // (not through the arrival: its radio line and picture are for a landing at Ceres)
}
function m1actsStep(C, dt) {
  const M = C.m1; if (M.act === 'done') return;
  if (!M.act) { // the fight is on: when its own scenes are said and a minute has passed, the cost
    const F = M.flow, sec = typeof m1flowClock === 'function' ? m1flowClock(C) : C.t / 1000;
    if (M.fightAt != null && sec >= M.fightAt + M1ACTS.costAt && F && !F.q.length && !F.cur && !(C.m1scene && !C.m1scene.done)) {
      if (m1actUnit(C, 'Blake') && C.by['freighter-t1']) m1actBegin(C, 'cost'); else m1actBegin(C, 'jump'); // (no Blake to lose: the cost is not played)
    }
    return;
  }
  const id = M.act, act = M1ACTS.acts[id], f = C.by['freighter-t1'];
  const now = C.m1scene && C.m1scene.now;
  if (now && now !== M.nowSeen) { M.nowSeen = now; if (now.shot) { M.shot = now.shot; M.shotAt = C.t; } m1actDo(C, now); if (now.do === 'close' && typeof m1storyClose === 'function') m1storyClose(C); }
  m1actTick(C, dt, id);
  if (!(typeof m1storyShotView === 'function')) return;
  const v = m1storyShotView(C); if (v) C.m1cam = v;
  if (C.m1scene && C.m1scene.done) {
    if (C.m1scene.skipped) m1actResolve(C, id);
    if (act.next) m1actBegin(C, act.next); else m1actFinish(C);
  }
}
